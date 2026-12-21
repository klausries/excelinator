# SPDX-License-Identifier: MIT OR Apache-2.0
"""A workbook as a Polars program in Python (`xl_engine::codegen`).

Its regions as dataframes and its formulas as Polars expressions, in the order of their
dependence, with a check of every result against the workbook at the end. Two ways to get a
calculated column or cell:

* **polars**: the formula written with Polars' own operations (`pl.col("qty") * pl.col("price")`).
  Readable and free of Excel, but with Polars' behaviour where Excel's differs. Only what the
  translator knows is written this way; the program's check tells whether the values are those
  of the workbook.
* **engine**: the values as the formula engine calculates them from the program's inputs
  (`wb.evaluate`), exactly as Excel does; or (`plan`) the engine's own translation written out.

The text is the Rust side's, character for character.
"""

from __future__ import annotations

import math
import re
from collections.abc import Sequence
from dataclasses import dataclass, field, replace
from typing import Literal

from xlframes.engine import Executor
from xlframes.engine._calc import deep, last_rows_of
from xlframes.engine._core import ROW, Unsupported
from xlframes.engine._ir import rust_debug
from xlframes.formula import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Bool,
    Call,
    CellRef,
    Error,
    Expr,
    FormulaError,
    Missing,
    Name,
    Number,
    Paren,
    Postfix,
    Ref,
    RefKind,
    Spaced,
    Str,
    Structured,
    Unary,
    parse,
    parse_cell_ref,
    unspaced,
)
from xlframes.regions import Region, regions
from xlframes.xlsx import Book
from xlframes.xlsx._cells import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT

from . import _plans, _pycode
from ._said import StoreError

__all__ = ["PLAN_HELPERS", "Accuracy", "Item", "Program", "lines_of", "polars_program", "polars_program_of",
           "polars_program_with", "py_str"]  # fmt: skip

#: `exact`: everything calculated by the engine; `plain`: Polars expressions wherever the
#: translator has one.
Accuracy = Literal["exact", "plain"]

#: A column or cell of a region: (index of the region, name).
Key = tuple[int, str]


@dataclass(frozen=True)
class Item:
    """How one calculated column or cell is written in the program."""

    region: str
    #: The column or cell.
    name: str
    formula: str
    #: `polars` (written with Polars' own operations), `plan` (the engine's translation,
    #: written out) or `engine` (its values asked for).
    how: str
    #: Why the engine: no translation (and what stood in the way), or asked for.
    reason: str | None
    #: The line of the program (1-based) where its statements begin.
    line: int
    #: The statement that takes the value from the engine instead (`exact[...]`).
    fallback: str
    #: A Python expression for the value as a frame, to verify against the region.
    check: str


@dataclass(frozen=True)
class Program:
    """The program: its source, its items, where the check begins, the engine's statement."""

    source: str
    items: list[Item]
    #: The line (1-based) where the check at the end begins: the last item ends before it.
    check_line: int
    #: The statement that asks the engine for its values (`exact = wb.evaluate(...)`),
    #: whether the program contains it or not.
    exact_statement: str

    def codes(self) -> list[str]:
        """The statements of each item, in the order of `items`: from its line to the next item's."""
        lines = lines_of(self.source)
        starts = sorted(i.line for i in self.items)

        def code(i: Item) -> str:
            end = min(next((s for s in starts if s > i.line), self.check_line), len(lines) + 1)
            return "\n".join(lines[i.line - 1 : end - 1]).rstrip() if 1 <= i.line < end else ""

        return [code(i) for i in self.items]


def lines_of(text: str) -> list[str]:
    r"""The lines of a text as Rust's `str::lines` gives them (`\n`, `\r\n`; no last empty line)."""
    if not text:
        return []
    parts = text.split("\n")
    if parts[-1] == "":
        parts.pop()
    return [p.removesuffix("\r") for p in parts]


# --- values while translating ------------------------------------------------------


@dataclass(frozen=True)
class _Row:
    """A Polars expression over the rows of the table at hand."""

    text: str


@dataclass(frozen=True)
class _Scalar:
    """A Python value."""

    text: str


@dataclass(frozen=True)
class _Cols:
    """Whole columns of a table (region index, column names)."""

    t: int
    names: list[str]


@dataclass(frozen=True)
class _List:
    """The single values of a range of cells, as Python values."""

    items: list[str]


_Val = _Row | _Scalar | _Cols | _List


def _ascii_lower(s: str) -> str:
    return "".join(c.lower() if c.isascii() else c for c in s)


def _ascii_upper(s: str) -> str:
    return "".join(c.upper() if c.isascii() else c for c in s)


def _ieq(a: str, b: str) -> bool:
    return _ascii_lower(a) == _ascii_lower(b)


def _unquoted(s: str) -> str:
    """The text of a string constant of a formula (given with its quotes, `""` for a quote)."""
    if len(s) >= 2 and s.startswith('"') and s.endswith('"'):
        return s[1:-1].replace('""', '"')
    return s


def py_str(s: str) -> str:
    """A Python string literal of `s`, as codegen writes it."""
    return _pycode.quote(s)


def _rust_float(text: str) -> bool:
    """Whether Rust's `str::parse::<f64>` takes the text."""
    return re.fullmatch(r"[+-]?(?:inf|infinity|nan|(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)", text,
                        re.IGNORECASE) is not None  # fmt: skip


def _rust_uint(text: str, top: int) -> int | None:
    """Rust's `str::parse` of an unsigned integer up to `top`."""
    if re.fullmatch(r"\+?[0-9]+", text) is None:
        return None
    n = int(text)
    return n if n <= top else None


KEYWORDS = (
    "false", "none", "true", "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del",
    "elif", "else", "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal",
    "not", "or", "pass", "raise", "return", "try", "while", "with", "yield", "pl", "xo", "wb", "regions", "exact",
)  # fmt: skip

#: Names the program itself uses.
_USED = (
    "results", "problems", "math", "datetime", "sum", "min", "max", "abs", "len", "str", "round", "float", "int",
    "bool", "print", "list", "dict", "name", "frame", "isinstance",
)  # fmt: skip


@dataclass
class _Idents:
    taken: set[str] = field(default_factory=set[str])

    def take(self, want: str) -> str:
        base = ""
        for ch in want.strip():
            if ch.isascii() and ch.isalnum():
                base += ch.lower()
            elif not base.endswith("_") and base:
                base += "_"
        base = base.rstrip("_")
        if not base or base[0].isdigit():
            base = "_" + base
        if base in KEYWORDS or base in _USED:
            base += "_"
        name = base
        n = 2
        while name in self.taken:
            name = f"{base}_{n}"
            n += 1
        self.taken.add(name)
        return name


@dataclass
class _Ctx:
    #: The table whose rows the expression runs over, and the row the formula is of.
    table: tuple[int, int] | None
    sheet: int
    deps: list[Key]
    #: Statements to run before the expression.
    pre: list[str]
    temp: str


@dataclass
class _Planned:
    """A calculated column or cell written as the engine's plan: statements, and what it reads."""

    lines: list[str]
    deps: list[Key]
    #: What the translation took for granted about its inputs, as conditions.
    guard: list[str]


def _u32(x: int) -> int:
    return x & 0xFFFF_FFFF


def _no(why: str) -> StoreError:
    return StoreError(why)


@dataclass
class _Gen:
    wb: Book
    regions: Sequence[Region]
    #: The Python variable of each region's frame.
    frames: list[str]
    #: The Python variable of each named cell.
    scalars: dict[Key, str]
    cell_at: dict[tuple[int, int, int], Key]
    #: Every cell of the workbook by place.
    at: dict[tuple[int, int, int], int]
    #: The last row (1-based) of each sheet that holds a cell.
    last_rows: list[int]
    calculated: set[Key]
    ex: Executor | None
    uses_round: bool = False
    uses_numbers: bool = False

    def literal(self, sheet: int, row: int, col: int) -> str:
        """The value of a cell as a Python literal (an empty cell or an error: None)."""
        i = self.at.get((sheet, row, col))
        if i is None:
            return "None"
        c = self.wb.cells
        kind, num = c.kind[i], c.num[i]
        if kind == KIND_NUMBER:
            return str(int(num)) if math.isfinite(num) and num == int(num) and abs(num) < 1e15 else rust_debug(num)
        if kind == KIND_BOOL:
            return "True" if num != 0.0 else "False"
        if kind == KIND_TEXT:
            return py_str(c.text[i] or "")
        return "None"

    def sheet_of(self, prefix: str | None, home: int) -> int:
        if prefix is None:
            return home
        n = prefix.rstrip("!").strip("'").replace("''", "'")
        for i, s in enumerate(self.wb.sheets):
            if _ieq(s.name, n):
                return i
        raise _no(f"reference to {prefix} (another workbook or an unknown sheet)")

    def dep(self, key: Key, ctx: _Ctx) -> None:
        if key in self.calculated and key not in ctx.deps:
            ctx.deps.append(key)

    def cell(self, s: int, r: CellRef, text: str, ctx: _Ctx) -> _Val:
        row, col = r.row - 1, r.col - 1
        if ctx.table is not None:
            t, own_row = ctx.table
            table = self.regions[t]
            if s == table.area.sheet and row == own_row and not r.abs_row:
                c = next((c for c in table.columns if c.col == col), None)
                if c is not None:
                    self.dep((t, c.name), ctx)
                    return _Row(f"pl.col({py_str(c.name)})")
        key = self.cell_at.get((s, row, col))
        if key is not None:
            self.dep(key, ctx)
            return _Scalar(self.scalars[key])
        # A label is its text; an empty cell counts as 0.
        cells = self.wb.cells
        i = self.at.get((s, row, col))
        if i is None:
            return _Scalar("0")
        if cells.formula[i] is None and cells.kind[i] == KIND_BLANK:
            return _Scalar("0")
        if cells.formula[i] is None and cells.kind[i] == KIND_TEXT:
            return _Scalar(py_str(cells.text[i] or ""))
        # A cell at a fixed place of a table or block: by its position in the frame.
        fixed = ctx.table is None or r.abs_row
        for t, region in enumerate(self.regions):
            if region.kind == "cells" or region.area.sheet != s:
                continue
            rows = region.data_rows()
            if rows is None:
                continue
            first, last = rows
            if not first <= row <= last:
                continue
            c = next((c for c in region.columns if c.col == col), None)
            if c is not None:
                if not fixed or (ctx.table is not None and ctx.table[0] == t):
                    raise _no(f"{text} is a cell of another row of a table")
                self.dep((t, c.name), ctx)
                return _Scalar(f"{self.frames[t]}.item({row - first}, {py_str(c.name)})")
        raise _no(f"{text} is not a cell of a region")

    def range(self, s: int, a: CellRef, z: CellRef, ctx: _Ctx) -> _Val:
        for t, table in enumerate(self.regions):
            if table.kind != "table" or table.area.sheet != s:
                continue
            rows = table.data_rows()
            if rows is None:
                continue
            first, last = rows
            if a.row - 1 == first and z.row - 1 == last:
                names = [c.name for c in table.columns if a.col - 1 <= c.col <= z.col - 1]
                if len(names) == _u32(z.col - a.col + 1):
                    for n in names:
                        self.dep((t, n), ctx)
                    return _Cols(t, names)
        # A range of single cells: their values, one by one (labels and empty cells left out).
        count = _u32(z.row - a.row + 1) * _u32(z.col - a.col + 1)
        if a.row <= z.row and a.col <= z.col and count <= 400:
            items: list[str] = []
            cells = self.wb.cells
            for row in range(a.row - 1, z.row):
                for col in range(a.col - 1, z.col):
                    key = self.cell_at.get((s, row, col))
                    if key is not None:
                        self.dep(key, ctx)
                        items.append(self.scalars[key])
                        continue
                    i = self.at.get((s, row, col))
                    if i is not None and (
                        cells.formula[i] is not None or cells.kind[i] in (KIND_NUMBER, KIND_BOOL, KIND_ERROR)
                    ):
                        raise _no("a range over cells of a table or block that is not its whole columns")
            return _List(items)
        raise _no("a range that is not whole columns of a table")

    def structured(self, table: str | None, spec: str, ctx: _Ctx) -> _Val:
        """A structured reference: `[@qty]`, `[@[unit price]]`, `Orders[amount]`, `Orders[[a]:[b]]`, `Orders`."""
        if table is not None:
            t = next((i for i, r in enumerate(self.regions) if r.kind == "table" and _ieq(r.name, table)), None)
            if t is None:
                raise _no(f"no table {table}")
        elif ctx.table is not None:
            t = ctx.table[0]
        else:
            raise _no("a structured reference outside a table")
        region = self.regions[t]

        def unescape(s: str) -> str:
            return s.replace("''", "\x01").replace("'", "").replace("\x01", "'")

        def strip(s: str) -> str:
            s = s.strip()
            return unescape(s[1:-1] if len(s) >= 2 and s.startswith("[") and s.endswith("]") else s)

        def column(name: str) -> str:
            c = next((c for c in region.columns if _ieq(c.name, name)), None)
            if c is None:
                raise _no(f"no column {name} in {region.name}")
            return c.name

        inner = (spec[1:-1] if len(spec) >= 2 and spec.startswith("[") and spec.endswith("]") else spec).strip()
        this_row: str | None = None
        if inner.startswith("@"):
            this_row = inner[1:].strip()
        elif inner.startswith("[#This Row],"):
            this_row = inner[len("[#This Row],") :].strip()
        if this_row is not None:
            if ctx.table is None or ctx.table[0] != t:
                raise _no("this row of another table")
            name = column(strip(this_row))
            self.dep((t, name), ctx)
            return _Row(f"pl.col({py_str(name)})")
        if not inner or inner == "#Data":
            names = [c.name for c in region.columns]
        elif inner.startswith("[#"):
            raise _no(f"the structured reference {spec}")
        elif "]:[" in inner:
            a, z = inner.split("]:[", 1)
            a, z = column(strip(a.lstrip("["))), column(strip(z.rstrip("]")))
            cols = region.columns
            i = next(k for k, c in enumerate(cols) if c.name == a)
            j = next(k for k, c in enumerate(cols) if c.name == z)
            names = [c.name for c in cols[min(i, j) : max(i, j) + 1]]
        else:
            names = [column(strip(inner))]
        for n in names:
            self.dep((t, n), ctx)
        return _Cols(t, names)

    def series(self, v: _Val) -> str:
        """A column as a Python expression: the Series of the table's frame."""
        if isinstance(v, _Cols):
            if len(v.names) == 1:
                return f"{self.frames[v.t]}[{py_str(v.names[0])}]"
            raise _no("several columns where one is expected")
        raise _no("a value where a column of a table is expected")

    @staticmethod
    def operand(v: _Val) -> tuple[str, bool]:
        """A value of one row or a single value: (Python text, is a Polars expression)."""
        if isinstance(v, _Row):
            return v.text, True
        if isinstance(v, _Scalar):
            return v.text, False
        if isinstance(v, _Cols):
            raise _no("whole columns where a single value is expected")
        raise _no("a range of cells where a single value is expected")

    def tr(self, e: Expr, ctx: _Ctx) -> _Val:
        match e:
            case Number(text=n):
                if not _rust_float(n):
                    raise _no(f"the number {n}")
                return _Scalar(n)
            case Str(text=s):
                return _Scalar(py_str(_unquoted(s)))
            case Bool(text=b):
                return _Scalar("True" if _ieq(b, "true") else "False")
            case Error(text=x):
                raise _no(f"the error value {x}")
            case Missing():
                raise _no("an empty argument")
            case Paren(expr=x) | Spaced(expr=x):
                return self.tr(x, ctx)
            case Ref(prefix=prefix, ref_kind=RefKind.CELL, text=text):
                sheet = self.sheet_of(prefix, ctx.sheet)
                r = parse_cell_ref(text)
                if r is None:
                    raise _no(f"the reference {text}")
                return self.cell(sheet, r, text, ctx)
            case Ref(text=text):
                raise _no(f"the whole rows or columns {text}")
            case Binary(op=BinaryOp.RANGE, lhs=lhs, rhs=rhs):
                a, z = unspaced(lhs), unspaced(rhs)
                if (
                    isinstance(a, Ref) and a.ref_kind == RefKind.CELL
                    and isinstance(z, Ref) and z.prefix is None and z.ref_kind == RefKind.CELL
                ):  # fmt: skip
                    sheet = self.sheet_of(a.prefix, ctx.sheet)
                    ra, rz = parse_cell_ref(a.text), parse_cell_ref(z.text)
                    if ra is None or rz is None:
                        raise _no("a range")
                    return self.range(sheet, ra, rz, ctx)
                raise _no("a range between other things than cells")
            case Structured(table=table, spec=spec):
                return self.structured(table, spec, ctx)
            case Name(prefix=None, text=text):
                d = next((d for d in self.wb.defined_names if _ieq(d.name, text)), None)
                if d is None:
                    raise _no(f"the name {text}")
                try:
                    target = parse(d.value.lstrip("="))
                except FormulaError:
                    raise _no(f"the name {text}") from None
                u = unspaced(target)
                if isinstance(u, Ref) or (isinstance(u, Binary) and u.op == BinaryOp.RANGE):
                    return self.tr(target, ctx)
                raise _no(f"the name {text} (not a reference)")
            case Name(text=text):
                raise _no(f"the name {text} of another workbook")
            case Unary(op=op, expr=x):
                text, row = self.operand(self.tr(x, ctx))
                text = f"(-{text})" if op == "-" else text
                return _Row(text) if row else _Scalar(text)
            case Postfix(expr=x):
                text, row = self.operand(self.tr(x, ctx))
                text = f"({text} / 100)"
                return _Row(text) if row else _Scalar(text)
            case Binary(op=op, lhs=lhs, rhs=rhs):
                return self.binary(op, lhs, rhs, ctx)
            case Call(name=name, args=args):
                return self.call(_ascii_upper(name), args, ctx)
            case Apply() | Array():
                raise _no("an array or a call of a result")
            case _:  # pragma: no cover - every kind of node has its case
                raise _no("an expression of no known kind")

    def binary(self, op: BinaryOp, lhs: Expr, rhs: Expr, ctx: _Ctx) -> _Val:
        a, ra = self.operand(self.tr(lhs, ctx))
        b, rb = self.operand(self.tr(rhs, ctx))
        row = ra or rb
        signs = {
            BinaryOp.ADD: "+", BinaryOp.SUB: "-", BinaryOp.MUL: "*", BinaryOp.DIV: "/", BinaryOp.POW: "**",
            BinaryOp.EQ: "==", BinaryOp.NE: "!=", BinaryOp.LT: "<", BinaryOp.GT: ">", BinaryOp.LE: "<=",
            BinaryOp.GE: ">=",
        }  # fmt: skip
        if op == BinaryOp.CONCAT:

            def part(x: str, is_row: bool) -> str:  # noqa: FBT001 - as Rust's closure
                return f"{x}.cast(pl.String)" if is_row else f"pl.lit({x}).cast(pl.String)"

            if row:
                return _Row(f"pl.concat_str([{part(a, ra)}, {part(b, rb)}])")
            return _Scalar(f"(str({a}) + str({b}))")
        sign = signs.get(op)
        if sign is None:
            raise _no("an intersection or union of ranges")
        # A Python value on the left of a Polars expression: Polars takes it from the right.
        text = f"(pl.lit({a}) {sign} {b})" if not ra and rb and op == BinaryOp.POW else f"({a} {sign} {b})"
        return _Row(text) if row else _Scalar(text)

    def call(self, name: str, args: tuple[Expr, ...], ctx: _Ctx) -> _Val:
        vals = [self.tr(a, ctx) for a in args]
        n = len(vals)

        def want(ok: bool) -> None:  # noqa: FBT001 - as Rust's closure
            if not ok:
                raise _no(f"{name} with {n} arguments")

        def wrap(text: str, row: bool) -> _Val:  # noqa: FBT001 - as Rust's closure
            return _Row(text) if row else _Scalar(text)

        all_cols = n > 0 and all(isinstance(v, _Cols) for v in vals)
        # Aggregates over whole columns give one value.
        if name in ("SUM", "AVERAGE", "MIN", "MAX", "COUNT", "COUNTA") and all_cols:
            want(n == 1)
            method = {"SUM": "sum", "AVERAGE": "mean", "MIN": "min", "MAX": "max"}.get(name, "count")
            return _Scalar(f"{self.series(vals[0])}.{method}()")
        # Aggregates over single values and ranges of single cells.
        if name in ("SUM", "MIN", "MAX", "AVERAGE", "COUNT") and any(isinstance(v, _List) for v in vals):
            every: list[str] = []
            for v in vals:
                if isinstance(v, _List):
                    every.extend(v.items)
                elif isinstance(v, _Scalar):
                    every.append(v.text)
                else:
                    raise _no(f"{name} over a range of cells together with a value per row")
            # Of a range Excel takes the numbers only.
            self.uses_numbers = True
            listed = f"_numbers([{', '.join(every)}])"
            return _Scalar({
                "SUM": f"sum({listed})", "MIN": f"min({listed}, default=0)", "MAX": f"max({listed}, default=0)",
                "AVERAGE": f"(sum({listed}) / len({listed}))",
            }.get(name, f"len({listed})"))  # fmt: skip
        if name in ("SUM", "MIN", "MAX"):
            want(n >= 1)
            parts = [self.operand(v) for v in vals]
            row = any(p[1] for p in parts)
            joined = ", ".join(p[0] for p in parts)
            if name == "SUM":
                return wrap(f"({' + '.join(p[0] for p in parts)})", row)
            if row:
                return _Row(f"pl.{name.lower()}_horizontal({joined})")
            return _Scalar(f"{name.lower()}({joined})")
        if name == "IF":
            want(n in (2, 3))
            c, rc = self.operand(vals[0])
            a, ra = self.operand(vals[1])
            b, rb = self.operand(vals[2]) if n == 3 else ("False", False)
            if rc or ra or rb:

                def lit(x: str, row: bool) -> str:  # noqa: FBT001 - as Rust's closure
                    return x if row else f"pl.lit({x})"

                return _Row(f"pl.when({c}).then({lit(a, ra)}).otherwise({lit(b, rb)})")
            return _Scalar(f"({a} if {c} else {b})")
        if name in ("AND", "OR"):
            want(n >= 1)
            parts = [self.operand(v) for v in vals]
            row = any(p[1] for p in parts)
            sign = (" & " if row else " and ") if name == "AND" else (" | " if row else " or ")
            items = [f"pl.lit({p[0]})" if row and not p[1] else p[0] for p in parts]
            return wrap(f"({sign.join(items)})", row)
        if name == "NOT":
            want(n == 1)
            x, row = self.operand(vals[0])
            return wrap(f"(~{x})" if row else f"(not {x})", row)
        if name in ("ABS", "SQRT", "INT", "EXP", "LN", "LOG10", "UPPER", "LOWER", "TRIM", "LEN", "ISBLANK"):
            want(n == 1)
            x, row = self.operand(vals[0])
            text = _ONE.get((name, row))
            if text is None:
                raise _no(f"{name} of a single value")
            return wrap(text.replace("{x}", x), row)
        if name == "ROUND":
            want(n == 2)
            d = unspaced(args[1])
            if not isinstance(d, Number):
                raise _no("ROUND to places that are not a fixed number")
            digits = _rust_uint(d.text, 0xFFFF_FFFF)
            if digits is None:
                raise _no("ROUND to places that are not a whole number from 0")
            x, row = self.operand(vals[0])
            if not row:
                self.uses_round = True
            if row:
                return _Row(f'{x}.round_sig_figs(15).round({digits}, mode="half_away_from_zero")')
            return _Scalar(f"_round({x}, {digits})")
        if name == "MOD":
            want(n == 2)
            b, rb = self.operand(vals[1])
            a, ra = self.operand(vals[0])
            return wrap(f"({a} % {b})", ra or rb)
        if name in ("LEFT", "RIGHT"):
            want(n in (1, 2))
            if n == 1:
                count = "1"
            elif isinstance(vals[1], _Scalar):
                count = vals[1].text
            else:
                raise _no(f"{name} with a length that varies by row")
            x, row = self.operand(vals[0])
            if name == "LEFT":
                return wrap(f"{x}.str.head({count})" if row else f"{x}[:{count}]", row)
            return wrap(f"{x}.str.tail({count})" if row else f"{x}[-{count}:]", row)
        if name == "MID":
            want(n == 3)
            start, length = vals[1], vals[2]
            if not isinstance(start, _Scalar) or not isinstance(length, _Scalar):
                raise _no("MID with a start or length that varies by row")
            x, row = self.operand(vals[0])
            s, c = start.text, length.text
            return wrap(f"{x}.str.slice({s} - 1, {c})" if row else f"{x}[{s} - 1:{s} - 1 + {c}]", row)
        # A value looked up by its key in the columns of a table.
        if name == "VLOOKUP":
            want(n == 4)
            exact = unspaced(args[3])
            if not (isinstance(exact, Bool) and _ieq(exact.text, "false")) and not (
                isinstance(exact, Number) and exact.text == "0"
            ):
                raise _no("VLOOKUP with an approximate match")
            cols = vals[1]
            if not isinstance(cols, _Cols):
                raise _no("VLOOKUP in something that is not columns of a table")
            k = unspaced(args[2])
            if not isinstance(k, Number):
                raise _no("VLOOKUP with a column number that is not fixed")
            index = _rust_uint(k.text, 2**64 - 1)
            if index is None or not 1 <= index <= len(cols.names):
                raise _no("VLOOKUP with a column number outside the table")
            return self.lookup(vals[0], cols.t, cols.names[0], cols.names[index - 1])
        if name == "INDEX":
            want(n == 2)
            values, m = vals[0], unspaced(args[1])
            if not isinstance(values, _Cols) or not isinstance(m, Call):
                raise _no("INDEX without a MATCH as its row")
            if (
                not _ieq(m.name, "MATCH") or len(m.args) != 3
                or not (isinstance(z := unspaced(m.args[2]), Number) and z.text == "0") or len(values.names) != 1
            ):  # fmt: skip
                raise _no("INDEX with something other than an exact MATCH over one column")
            # (As in Rust, what follows is never reached: the MATCH was translated with the arguments
            # above, and MATCH alone is refused.)
            key = self.tr(m.args[0], ctx)  # pragma: no cover
            keys = self.tr(m.args[1], ctx)  # pragma: no cover
            if not isinstance(keys, _Cols):  # pragma: no cover
                raise _no("MATCH in something that is not a column of a table")
            if keys.t != values.t or len(keys.names) != 1:  # pragma: no cover
                raise _no("INDEX and MATCH over different tables")
            return self.lookup(key, values.t, keys.names[0], values.names[0])  # pragma: no cover
        if name == "MATCH":
            raise _no("MATCH outside INDEX")
        if name in ("SUMIF", "COUNTIF", "AVERAGEIF"):
            return self.sumif(name, args, vals, ctx)
        raise _no(f"the function {name}")

    def sumif(self, name: str, args: tuple[Expr, ...], vals: list[_Val], ctx: _Ctx) -> _Val:
        n = len(vals)
        if not (n == 2 if name == "COUNTIF" else n in (2, 3)):
            raise _no(f"{name} with {n} arguments")
        keys = vals[0]
        if not isinstance(keys, _Cols):
            raise _no(f"{name} over something that is not a column of a table")
        if n == 3:
            v = vals[2]
            if not (isinstance(v, _Cols) and v.t == keys.t and len(v.names) == 1):
                raise _no(f"{name} with values that are not a column of the same table")
            values = v.names[0]
        else:
            values = keys.names[0]
        if len(keys.names) != 1:
            raise _no(f"{name} over several columns")
        crit_expr = unspaced(args[1])
        if isinstance(crit_expr, Str):
            c = _unquoted(crit_expr.text)
            if c.startswith(("<", ">", "=")) or "*" in c or "?" in c:
                raise _no(f"{name} with a criterion that is a comparison or a pattern")
        crit, row = self.operand(vals[1])
        frame = self.frames[keys.t]
        key = keys.names[0]
        if name == "SUMIF":
            agg, method, empty = f"pl.col({py_str(values)}).sum()", "sum()", "0"
        elif name == "COUNTIF":
            agg, method, empty = "pl.len()", "len()", "0"
        else:
            agg, method, empty = f"pl.col({py_str(values)}).mean()", "mean()", "None"
        if row:
            # Once per key, then looked up for each row.
            temp = f"{ctx.temp}_by_{_Idents().take(key)}"
            ctx.pre.append(f'{temp} = {frame}.group_by({py_str(key)}).agg({agg}.alias("_value"))')
            return _Row(f'{crit}.replace_strict({temp}[{py_str(key)}], {temp}["_value"], default={empty})')
        picked = f"{frame}.filter(pl.col({py_str(key)}) == {crit})"
        return _Scalar(f"{picked}.height" if name == "COUNTIF" else f"{picked}[{py_str(values)}].{method}")

    def lookup(self, key: _Val, t: int, keys: str, values: str) -> _Val:
        k, row = self.operand(key)
        frame = self.frames[t]
        if row:
            return _Row(f"{k}.replace_strict({frame}[{py_str(keys)}], {frame}[{py_str(values)}], default=None)")
        return _Scalar(f"{frame}.filter(pl.col({py_str(keys)}) == {k})[{py_str(values)}].first()")


#: The functions of one value: (name, a value per row) → the text, `{x}` for the value.
_ONE: dict[tuple[str, bool], str] = {
    ("ABS", True): "{x}.abs()", ("ABS", False): "abs({x})", ("SQRT", True): "{x}.sqrt()",
    ("SQRT", False): "({x} ** 0.5)", ("INT", True): "{x}.floor()", ("INT", False): "({x} // 1)",
    ("EXP", True): "{x}.exp()", ("LN", True): "{x}.log()", ("LOG10", True): "{x}.log10()",
    ("UPPER", True): "{x}.str.to_uppercase()", ("UPPER", False): "{x}.upper()",
    ("LOWER", True): "{x}.str.to_lowercase()", ("LOWER", False): "{x}.lower()",
    ("TRIM", True): '{x}.str.strip_chars(" ")', ("TRIM", False): '{x}.strip(" ")',
    ("LEN", True): "{x}.str.len_chars()", ("LEN", False): "len({x})",
    ("ISBLANK", True): "{x}.is_null()", ("ISBLANK", False): "({x} is None)",
}  # fmt: skip


# --- the engine's plans, written out -------------------------------------------------


def _mapper(g: _Gen) -> _plans.Mapper:
    return _plans.Mapper(
        wb=g.wb, regions=g.regions, at=g.at, last_rows=g.last_rows, cell_at=g.cell_at,
        calculated=frozenset(g.calculated), ex=g.ex, mixed=False, guarded=False,
    )  # fmt: skip


def _scalar_code(g: _Gen, s: _plans.Scalar) -> str:
    """A cell's value as a Python value."""
    if isinstance(s, _plans.Named):
        return g.scalars[s.key]
    if isinstance(s, _plans.TableCell):
        return f"{g.frames[s.region]}.item({s.row}, {py_str(s.column)})"
    if isinstance(s, _plans.SheetCell):
        return f"_cell(wb, {py_str(g.wb.sheets[s.sheet].name)}, {s.row}, {s.col})"
    # A value that is not data: what a note keeps, never in a program (`Mapper.mixed` is off).
    v = s.value  # pragma: no cover
    if v is None:  # pragma: no cover
        return "None"  # pragma: no cover
    if isinstance(v, bool):  # pragma: no cover
        return "True" if v else "False"  # pragma: no cover
    if isinstance(v, str):  # pragma: no cover
        return py_str(v)  # pragma: no cover
    return rust_debug(v)  # pragma: no cover


def _range_code(g: _Gen, source: _plans.RangeSource) -> str:
    """The values of a fixed range as a Python list."""
    if isinstance(source, _plans.Columns):
        return "[" + ", ".join(f"{g.frames[source.region]}[{py_str(c)}]" for c in source.names) + "]"
    if isinstance(source, _plans.SheetRange):
        name = py_str(g.wb.sheets[source.sheet].name)
        return f"_range(wb, {name}, {source.r1}, {source.r2}, {source.c1}, {source.c2})"
    if isinstance(source, _plans.Cells):  # pragma: no branch - a summary is what a note keeps, never in a program
        return "[" + ", ".join(_scalar_code(g, s) for s in source.cells) + "]"
    return "[]"  # pragma: no cover


def _plan_step(g: _Gen, k: int, name: str) -> _Planned:
    """The statements of the engine's plan for a calculated column or cell of a region."""
    m = _mapper(g).map(k, name)
    r = g.regions[k]
    n = m.rows[1] - m.rows[0] + 1
    guard: list[str] = []
    before: list[str] = []
    columns: list[str] = []
    for put in m.inputs:
        if isinstance(put, _plans.InputColumn):

            def frame(key: Key) -> str:
                return f"{g.frames[key[0]]}[{py_str(key[1])}]"

            source = put.source
            if isinstance(source, _plans.Numbers):
                guard.append(f"_numeric({frame(source.key)})")
                code = f"{frame(source.key)}.cast(pl.Float64)"
            elif isinstance(source, _plans.NoNumbers):
                guard.append(
                    f"{frame(source.column)}.dtype == pl.String" if source.text else f"_numeric({frame(source.column)})"
                )
                code = f'pl.Series("", [None] * {n}, dtype=pl.Float64)'
            elif isinstance(source, _plans.Text):
                guard.append(f"{frame(source.key)}.dtype == pl.String")
                code = frame(source.key)
            else:  # pragma: no cover - not made for programs: see `Mapper.guarded`
                code = f"{frame(source.key)}.cast(pl.Float64, strict=False)"
            columns.append(f"    {code}.alias({py_str(put.name)}),")
        elif isinstance(put, _plans.InputOwn):
            v = _scalar_code(g, put.cell)
            code = (
                f'pl.Series("", [_text({v})], dtype=pl.String)' if put.text
                else f'pl.Series("", [_num({v})], dtype=pl.Float64)'
            )  # fmt: skip
            columns.append(f"    {code}.alias({py_str(put.name)}),")
        elif isinstance(put, _plans.InputCell):
            v = _scalar_code(g, put.cell)
            guard.append(f"_is_text({v})" if put.text else f"_num({v}) is not None")
            columns.append(
                f'    pl.lit(_text({v}) or "", dtype=pl.String).alias({py_str(put.name)}),' if put.text
                else f"    pl.lit(_num({v}), dtype=pl.Float64).alias({py_str(put.name)}),"
            )  # fmt: skip
        else:
            before.append(f"_a{put.index} = _summary({_range_code(g, put.source)})")
            columns.extend(
                f"    pl.lit(_a{put.index}[{i}], dtype=pl.Float64).alias({py_str(part)})," for i, part in put.parts
            )
    code_lines = _pycode.plan_python(m.plan, "_in", "_out", "_x")
    lines = before
    with_columns = "" if not columns else ".with_columns(\n" + "\n".join(columns) + "\n)"
    lines.append(f"_in = pl.DataFrame({{{py_str(ROW)}: range({m.rows[0] + 1}, {m.rows[1] + 2})}}){with_columns}")
    lines.extend(code_lines)
    is_bool = "True" if m.is_bool else "False"
    if r.kind == "cells":
        lines.append(f"{g.scalars[k, name]} = _scalar(_out, {is_bool})")
    else:
        # A column the workbook shows as dates or times is one here, not serial numbers.
        dtype = next((c.dtype for c in r.columns if c.name == name), None)
        typed = ""
        if dtype in ("Date", "Datetime", "Time", "Duration"):
            typed = f", {py_str(dtype)}{', True' if g.wb.date1904 else ''}"
        lines.append(
            f"{g.frames[k]} = {g.frames[k]}.with_columns(_result(_out, {is_bool}{typed}).alias({py_str(name)}))"
        )
    return _Planned(lines=lines, deps=list(m.deps), guard=sorted(set(guard)))


@dataclass
class _Step:
    """One statement block of the program for a calculated column or cell."""

    key: Key
    formula: str
    logic: str | None
    #: The Polars form: statements before, and the expression; or why there is none.
    polars: tuple[list[str], _Row | _Scalar] | str
    #: The engine's plan, written out (where the Polars form is missing); or why it cannot be.
    plan: _Planned | str | None
    deps: list[Key]


def polars_program(
    wb: Book, file: str, accuracy: Accuracy, engine: Sequence[tuple[str, str]], ex: Executor | None
) -> Program:
    """The program for a workbook.

    `file` is the path the program loads the workbook from; `engine` names columns and cells
    (region, name) to be left to the engine. With `ex`, what has no Polars form is written as
    the engine's own translation (`plan`) where that can be mapped on the program's data;
    without it, or where it cannot, the program asks the engine for the values.
    """
    return polars_program_with(wb, file, accuracy, engine, [], ex)


def polars_program_with(  # noqa: PLR0913, PLR0917 - as Rust's
    wb: Book,
    file: str,
    accuracy: Accuracy,
    engine: Sequence[tuple[str, str]],
    plan_only: Sequence[tuple[str, str]],
    ex: Executor | None,
) -> Program:
    """As `polars_program`; `plan_only` names columns and cells whose Polars form is not to be written."""
    return polars_program_of(wb, regions(wb), file, accuracy, engine, plan_only, ex)


def _entries(g: _Gen, k: int, r: Region) -> list[tuple[str, str, str | None, tuple[int, int] | None, int,
                                                       list[tuple[int, str]]]]:  # fmt: skip
    """(name, formula, logic, the table and first row of a column, rows that are exceptions with a formula
    of their own, rows that hold a plain value instead of the column's formula: (row, the value as Python)).
    """  # noqa: D205
    if r.kind == "cells":
        return [(c.name, c.formula, c.logic, None, 0, []) for c in r.cells if c.formula is not None]
    rows = r.data_rows()
    out: list[tuple[str, str, str | None, tuple[int, int] | None, int, list[tuple[int, str]]]] = []
    for c in r.columns:
        if not c.is_calculated():
            continue
        formula = (
            c.formula if c.formula is not None else f"(values; {len(c.exceptions)} rows have a formula of their own)"
        )
        # Rows with a plain value are written as that value where the column has a formula.
        values: list[tuple[int, str]] = []
        if c.formula is not None:
            values = [(e.row, g.literal(r.area.sheet, e.row, c.col)) for e in c.exceptions if e.formula is None]
        own = len(c.exceptions) - len(values)
        out.append((c.name, formula, c.logic, None if rows is None else (k, rows[0]), own, values))
    return out


def _translated(g: _Gen, formula: str, ctx: _Ctx) -> _Row | _Scalar:
    try:
        e = parse(formula)
    except FormulaError:
        raise _no("the formula is not understood") from None
    v = g.tr(e, ctx)
    if isinstance(v, _Cols):
        raise _no("whole columns as a result")
    if isinstance(v, _List):
        raise _no("a range of cells as a result")
    if isinstance(v, _Row) and ctx.table is None:  # pragma: no cover - (as in Rust) only a table's row gives one
        raise _no("a value per row in a single cell")
    return v


def _step(  # noqa: PLR0913, PLR0917 - what a step is made of
    g: _Gen,
    k: int,
    r: Region,
    entry: tuple[str, str, str | None, tuple[int, int] | None, int, list[tuple[int, str]]],
    accuracy: Accuracy,
    engine: Sequence[tuple[str, str]],
    plan_only: Sequence[tuple[str, str]],
) -> _Step:
    name, formula, logic, table, exceptions, values = entry
    deps: list[Key] = []
    pre: list[str] = []
    temp = "_" + _Idents().take(name)
    asked = any(reg == r.name and n == name for reg, n in engine)
    polars: _Row | _Scalar | str
    if accuracy == "exact":
        polars = "exact values asked for"
    elif asked:
        polars = "left to the engine"
    elif any(reg == r.name and n == name for reg, n in plan_only):
        polars = "its Polars form did not give the workbook's values"
    elif exceptions > 0:
        polars = f"{exceptions} rows of the column are exceptions (a formula or value of their own)"
    else:
        try:
            polars = _translated(g, formula, _Ctx(table=table, sheet=r.area.sheet, deps=deps, pre=pre, temp=temp))
        except StoreError as why:
            polars = str(why)
    # The rows with a plain value: that value, the column's formula in the others.
    if table is not None and values and not isinstance(polars, str):
        if isinstance(polars, _Row):
            index = "pl.int_range(pl.len())"
            cases = "".join(
                f"{'pl.when' if i == 0 else '.when'}({index} == {row - table[1]}).then(pl.lit({value}))"
                for i, (row, value) in enumerate(values)
            )
            polars = _Row(f"{cases}.otherwise({polars.text})")
        else:
            # Only a formula translated row by row: one that comes out as one value (a reference
            # to the row above taken as a fixed cell) is not that column.
            polars = f"{len(values)} rows hold a value of their own, and the column's formula is not one per row"
    plan: _Planned | str | None = None
    if isinstance(polars, str) and not asked and exceptions == 0 and not values and g.ex is not None:
        try:
            plan = _plan_step(g, k, name)
            deps = list(plan.deps)
        except (StoreError, Unsupported) as why:  # (the mapper says why as the engine does)
            plan = str(why)
    return _Step(
        key=(k, name), formula=formula, logic=logic, polars=polars if isinstance(polars, str) else (pre, polars),
        plan=plan, deps=deps,
    )  # fmt: skip


def _order(steps: list[_Step]) -> list[int]:
    """Dependence order (what cannot be ordered, a circle, keeps its place at the end)."""
    done: set[Key] = set()
    order: list[int] = []
    left = list(range(len(steps)))
    while left:
        ready = [i for i in left if all(d in done or d == steps[i].key for d in steps[i].deps)]
        if not ready:
            for i in left:
                steps[i].polars = "on a circular reference"
                steps[i].plan = "on a circular reference"
            order.extend(left)
            break
        for i in ready:
            done.add(steps[i].key)
            order.append(i)
            left.remove(i)
    return order


def _strip(s: str) -> str:
    return s[1:-1] if s.startswith("(") and s.endswith(")") and len(s) >= 2 and _balanced(s[1:-1]) else s


def polars_program_of(  # noqa: PLR0913, PLR0917 - as Rust's
    wb: Book,
    found: Sequence[Region],
    file: str,
    accuracy: Accuracy,
    engine: Sequence[tuple[str, str]],
    plan_only: Sequence[tuple[str, str]],
    ex: Executor | None,
) -> Program:
    """As `polars_program_with`, for the regions `found` of the workbook: a store's have the names it gave them."""
    with deep():  # a long chain of operators is walked one frame per operator
        return _program_of(wb, found, file, accuracy, engine, plan_only, ex)


def _program_of(  # noqa: PLR0913, PLR0917 - as Rust's
    wb: Book,
    found: Sequence[Region],
    file: str,
    accuracy: Accuracy,
    engine: Sequence[tuple[str, str]],
    plan_only: Sequence[tuple[str, str]],
    ex: Executor | None,
) -> Program:
    idents = _Idents()
    frames = [idents.take(r.name) for r in found]
    c = wb.cells
    at = {(c.sheet[i], c.row[i], c.col[i]): i for i in range(len(c))}
    g = _Gen(wb=wb, regions=found, frames=frames, scalars={}, cell_at={}, at=at, last_rows=last_rows_of(wb),
             calculated=set(), ex=ex)  # fmt: skip
    for k, r in enumerate(found):
        for cell in r.cells:
            key = (k, cell.name)
            g.scalars[key] = idents.take(cell.name)
            g.cell_at[r.area.sheet, cell.row, cell.col] = key
            if cell.formula is not None:
                g.calculated.add(key)
        for col in r.columns:
            if col.is_calculated():
                g.calculated.add((k, col.name))
    # Translate everything; the order comes from what reads what.
    steps = [
        _step(g, k, r, entry, accuracy, engine, plan_only) for k, r in enumerate(found) for entry in _entries(g, k, r)
    ]
    order = _order(steps)

    def planned(s: _Step) -> _Planned | None:
        return s.plan if isinstance(s.plan, _Planned) else None

    uses_engine = any(isinstance(s.polars, str) and not ((p := planned(s)) is not None and not p.guard) for s in steps)
    uses_plan = any(isinstance(s.polars, str) and planned(s) is not None for s in steps)
    src = (
        f'"""{_pycode.doc(file)} as a Polars program (written by xlcells).\n\nThe regions of the workbook'
        " are loaded as dataframes, every calculated column and cell\nis worked out again, and the results are compared"
        ' with the workbook at the end.\n"""\n'
        "import polars as pl\n\nimport xlcells.openpyxl as xo\n\n"
    )
    uses_value = False
    body: list[str] = [
        f"wb = xo.load_workbook({py_str(file)})\nregions = wb.regions\n\n# --- data: what is not calculated ---\n"
    ]
    for k, r in enumerate(found):
        var = frames[k]
        sheet = wb.sheets[r.area.sheet].name
        calculated = [py_str(col.name) for col in r.columns if col.formula is not None]
        # strict=False: data without the calculated columns (a ported project's inputs) is fine too.
        drop = f".drop({', '.join(calculated)}, strict=False)" if calculated else ""
        body.append(
            f"{var} = regions[{py_str(r.name)}].to_polars(){drop}  # {r.kind} {_pycode.comment(sheet)}!{r.range()}\n"
        )
        for cell in r.cells:
            if cell.formula is None:
                body.append(f"{g.scalars[k, cell.name]} = _value({var}[{py_str(cell.name)}][0])\n")
                uses_value = True
    inputs = ", ".join(f"{py_str(r.name)}: {frames[k]}" for k, r in enumerate(found))
    exact_statement = f"exact = wb.evaluate({{{inputs}}})"
    if uses_engine:
        body.append(f"\n# The formula engine's values for these inputs: exactly Excel's.\n{exact_statement}\n")
    body.append("\n# --- logic: calculated columns and cells, in the order of their dependence ---\n")
    items: list[Item] = []
    text = "".join(body)
    body = [text]
    count = len(lines_of(text))
    for i in order:
        step = steps[i]
        k, name = step.key
        r = found[k]
        var = frames[k]
        is_cell = r.kind == "cells"
        title = f"{r.name}: {name}" if is_cell else f"{r.name}[{name}]"
        # A name with a line break would end the comment (and what follows would be code).
        title = _pycode.comment(title)
        line = count + 1
        if is_cell:
            scalar = g.scalars[step.key]
            fallback = f"{scalar} = _value(exact[{py_str(r.name)}][{py_str(name)}][0])"
            check = f"pl.DataFrame({{{py_str(name)}: [{scalar}]}}, strict=False)"
        else:
            fallback = f"{var} = {var}.with_columns(exact[{py_str(r.name)}][{py_str(name)}])"
            check = f"{var}.select({py_str(name)})"
        logic = _pycode.comment(step.logic if step.logic is not None else step.formula)
        out = [f"# {title}  ={logic}\n"]
        how: str
        reason: str | None
        if not isinstance(step.polars, str):
            pre, value = step.polars
            out.extend(p + "\n" for p in pre)
            if isinstance(value, _Scalar) and is_cell:
                out.append(f"{g.scalars[step.key]} = {_strip(value.text)}\n")
            elif isinstance(value, _Scalar):
                out.append(f"{var} = {var}.with_columns(pl.lit({_strip(value.text)}).alias({py_str(name)}))\n")
            else:
                out.append(f"{var} = {var}.with_columns({_wrap_for_alias(_strip(value.text))}.alias({py_str(name)}))\n")
            how, reason = "polars", None
        elif isinstance(step.plan, _Planned):
            why = step.polars
            out.append(f"#   by the engine's translation: {_pycode.comment(why)}\n")
            p = step.plan
            # What the translation took for granted is checked: if it does not hold any more,
            # the engine's values are taken.
            indent = "    " if p.guard else ""
            if p.guard:
                out.append(f"if {' and '.join(p.guard)}:  # what the translation was made for\n")
            out.extend(indent + part + "\n" for ln in p.lines for part in ln.split("\n"))
            if p.guard:
                out.append(f"else:\n    {fallback}\n")
            how, reason = "plan", why
        else:
            why = step.polars
            if isinstance(step.plan, str):
                why = f"{why}; no translation by the engine to write out: {step.plan}"
            out.append(f"#   by the engine: {_pycode.comment(why)}\n")
            out.append(fallback + "\n")
            uses_value |= is_cell
            how, reason = "engine", why
        items.append(Item(region=r.name, name=name, formula=step.formula, how=how, reason=reason, line=line,
                          fallback=fallback, check=check))  # fmt: skip
        chunk = "".join(out)
        body.append(chunk)
        count += chunk.count("\n")
    check_line = count + 2
    body.append("\n# --- check: every value against the workbook ---\nresults = {\n")
    for k, r in enumerate(found):
        if r.kind == "cells":
            fields = ", ".join(f"{py_str(cell.name)}: [{g.scalars[k, cell.name]}]" for cell in r.cells)
            body.append(f"    {py_str(r.name)}: pl.DataFrame({{{fields}}}, strict=False),\n")
        else:
            body.append(f"    {py_str(r.name)}: {frames[k]},\n")
    body.append(
        "}\nproblems = pl.concat([regions[name].verify(frame) for name, frame in results.items()])\n"
        'print(problems if problems.height else "every value as in the workbook")\n'
    )
    if g.uses_round:
        src += _ROUND
    # The engine's values of single cells go through `_value`: it is always there.
    if uses_value or steps:
        at_import = src.find("import polars")
        src = src[:at_import] + "import datetime\n\n" + src[at_import:]
        src += _VALUE
    if uses_plan:
        src += PLAN_HELPERS
    if g.uses_numbers:
        src += _NUMBERS
    # The lines of the items count from the top of the whole program.
    offset = len(lines_of(src)) + 1
    items = [replace(i, line=i.line + offset) for i in items]
    return Program(source=src + "\n" + "".join(body), items=items, check_line=check_line + offset,
                   exact_statement=exact_statement)  # fmt: skip


def _balanced(s: str) -> bool:
    depth = 0
    quote = False
    prev = " "
    for ch in s:
        if ch == '"' and prev != "\\":
            quote = not quote
        elif ch == "(" and not quote:
            depth += 1
        elif ch == ")" and not quote:
            depth -= 1
            if depth < 0:
                return False
        prev = ch
    return depth == 0


def _wrap_for_alias(s: str) -> str:
    """An expression that `.alias` can follow: a sum or comparison needs its brackets."""
    depth = 0
    quote = False
    bare = False
    prev = " "
    for ch in s:
        if ch == '"' and prev != "\\":
            quote = not quote
        elif ch in "([" and not quote:
            depth += 1
        elif ch in ")]" and not quote:
            depth -= 1
        elif ch == " " and not quote and depth == 0:
            bare = True
        prev = ch
    return f"({s})" if bare or s.startswith(("-", "~")) else s


# --- the helpers the program needs (the Rust side's text) -------------------------------

_ROUND = '''
def _round(x, digits=0):
    """Round halves away from zero, as Excel does."""
    q = 10 ** digits
    return (float(f"{abs(x) * q:.15g}") + 0.5) // 1 / q * (1 if x >= 0 else -1)


'''

_VALUE = '''
def _value(x):
    """A cell's value for a calculation, as Excel takes it: an empty cell counts as 0,
    a date or time as its serial number (days since 1899-12-30)."""
    if x is None:
        return 0
    if isinstance(x, datetime.datetime):
        days = (x - datetime.datetime(1899, 12, 30)) / datetime.timedelta(days=1)
        return days - 1 if days < 61 else days  # Excel counts a 29 February 1900
    if isinstance(x, datetime.date):
        days = (x - datetime.date(1899, 12, 30)).days
        return days - 1 if days < 61 else days
    if isinstance(x, datetime.time):
        return (x.hour * 3600 + x.minute * 60 + x.second + x.microsecond / 1e6) / 86400
    if isinstance(x, datetime.timedelta):
        return x / datetime.timedelta(days=1)
    return x

'''

_NUMBERS = '''
def _numbers(values):
    """The numbers among values: what SUM, MIN, MAX, AVERAGE and COUNT take from a range."""
    return [v for v in values if isinstance(v, (int, float)) and not isinstance(v, bool)]

'''

PLAN_HELPERS = '''
def _num(x):
    """A cell's value as the engine takes a number: booleans as 1 and 0, dates and times
    as serial numbers; text and empty cells are no number."""
    if isinstance(x, bool):
        return 1.0 if x else 0.0
    if isinstance(x, (int, float)):
        return float(x)
    if isinstance(x, (datetime.datetime, datetime.date, datetime.time, datetime.timedelta)):
        return float(_value(x))
    return None


def _text(x):
    """A cell's value as the engine takes text."""
    return x if isinstance(x, str) else None


def _is_text(x):
    """Whether a cell still holds what a text input was made for: text, or nothing (an
    empty cell is 0 in the program)."""
    return isinstance(x, str) or not x


def _numeric(column):
    """Whether a column of a frame holds numbers (or booleans, or nothing)."""
    return column.dtype.is_numeric() or column.dtype in (pl.Boolean, pl.Null)


def _cell(wb, sheet, row, col):
    """A cell of the workbook that is in no table (0-based row and column)."""
    value = wb[sheet].cell(row=row + 1, column=col + 1).value
    return None if isinstance(value, str) and value.startswith("=") else value


def _range(wb, sheet, r1, r2, c1, c2):
    """The values of a range of the workbook (1-based), row by row."""
    return [v for row in wb[sheet].iter_rows(min_row=r1, max_row=r2, min_col=c1, max_col=c2, values_only=True) for v in row]


def _summary(values):
    """The sum, count, smallest, largest and sum of squares of the numbers among values
    (cells and columns): what SUM, COUNT, MIN, MAX, AVERAGE and STDEV take from a range.
    Booleans and text do not count."""
    numbers = []
    for v in values:
        if isinstance(v, pl.Series):
            numbers.extend(x for x in v.drop_nulls().to_list() if isinstance(x, (int, float)) and not isinstance(x, bool))
        elif not isinstance(v, (bool, str)) and v is not None:
            n = _num(v)
            if n is not None:
                numbers.append(n)
    total = squares = 0.0
    for n in numbers:
        total += n
        squares += n * n
    return (total, float(len(numbers)), min(numbers, default=None), max(numbers, default=None), squares)


def _typed(number, dtype, date1904):
    """Serial numbers as the dates, times or durations a workbook column shows (a Date
    column whose values have a time of day becomes a Datetime)."""
    if dtype == "Time":
        return (number * 86_400e9).round().cast(pl.Int64).cast(pl.Time)
    if dtype == "Duration":
        return (number * 86_400_000).round().cast(pl.Int64).cast(pl.Duration("ms"))
    days = number.floor()
    # The 1900 system counts a 29 February 1900: before March 1900 a serial is one ahead.
    epoch = 24_107 if date1904 else 25_569
    since_1970 = days - epoch if date1904 else pl.select(pl.when(days < 61).then(days - (epoch - 1)).otherwise(days - epoch)).to_series()
    fraction = number - days
    if dtype == "Date" and not (fraction.drop_nulls() != 0).any():
        return since_1970.cast(pl.Int32).cast(pl.Date)
    return (since_1970 * 86_400_000 + (fraction * 86_400_000).round()).cast(pl.Int64).cast(pl.Datetime("ms"))


def _result(out, is_bool=False, dtype=None, date1904=False):
    """The plan's values as a column: booleans, text where the formula gives text, else
    numbers (whole numbers as integers; an error is null), or dates, times and durations
    where `dtype` says the workbook shows the column so."""
    number, text = out["_r"], out["_rt"]
    number = pl.select(pl.when(number.is_finite()).then(number)).to_series()
    # An empty text is no value in a table (the cell looks empty).
    text = pl.select(pl.when(text != "").then(text)).to_series()
    if is_bool:
        return number.cast(pl.Boolean)
    if dtype in ("Date", "Datetime", "Time", "Duration") and text.null_count() == text.len():
        return _typed(number, dtype, date1904)
    if text.null_count() < text.len():
        shown = [None if n is None else (str(int(n)) if n == int(n) else repr(n)) for n in number.to_list()]
        return pl.Series([t if t is not None else s for t, s in zip(text.to_list(), shown)], dtype=pl.String)
    present = number.drop_nulls()
    if present.len() and (present == present.floor()).all() and present.abs().max() < 9e15:
        return number.cast(pl.Int64)
    return number


def _scalar(out, is_bool=False):
    """The value of a plan that works out one cell."""
    return _result(out, is_bool).to_list()[0]

'''  # noqa: E501
