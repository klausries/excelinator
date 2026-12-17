# SPDX-License-Identifier: MIT OR Apache-2.0
"""References, constants and ranges of the translation (`xl_engine::lift`, its `impl Context` on references).

The free functions `range_chain`, `if_without_else`, `first_error`, `fixed_refs`, `absolute`,
`qualified`, `holds_in`, `summarize` (and the helpers `col_expr`, `divide`, `fixed_value` of the
top level of `lift.rs`), and the methods of `Context` that read references: `resolve`, `shape`,
`elements`, `across_sheets`, `sheet_of`, `constant`, `column`, `cell`, `name`, `is_fixed`,
`fixed_number`, `offset`, `gather`, `block`, `spread`, `growing`, `recurrence`, `kinds` and the
others between them. The porting convention is that of `_core`.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from typing import TYPE_CHECKING

import polars as pl

from xlframes.formula import (
    Binary,
    BinaryOp,
    Bool,
    Call,
    CellRef,
    Error,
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
    Unary,
    col_name,
    parse,
    parse_cell_ref,
    unspaced,
)
from xlframes.formula import Expr as Fx
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book

from ._context import Assumptions, ColumnKinds, Rows
from ._core import (
    BAKED_CELL,
    BAKED_DECISION,
    BAKED_RANGE,
    NA,
    OTHER,
    OWN_NUM,
    OWN_TEXT,
    ROW,
    SHEET_COLS,
    SHEET_ROWS,
    Agg,
    Block,
    Dyn,
    Info,
    Item,
    Lets,
    Spread,
    Summary,
    T,
    Target,
    TBool,
    TDyn,
    TNum,
    TText,
    Unsupported,
    bind,
    cell_input_name,
    column_name,
    column_number,
    core,
    null_num,
    null_text,
    parsed_column_name,
    range_input_name,
    terms,
    text_column_name,
    text_reads_plainly,
)
from ._exec import Executor
from ._ir import DataType, Expr, Plan, Series, col, lit, when

if TYPE_CHECKING:
    from ._lift import Context

__all__ = [
    "RANGE_FUNCTIONS", "absolute", "ascii_lower", "ascii_upper", "col_expr", "divide", "eq_ascii",
    "first_error", "fixed_refs", "fixed_value", "holds_in", "if_without_else", "qualified", "range_chain",
    "rust_trim", "summarize",
]  # fmt: skip


# --- small helpers of the Rust standard library ------------------------------------------

_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
_LOWER = "abcdefghijklmnopqrstuvwxyz"
_TO_LOWER = str.maketrans(_UPPER, _LOWER)
_TO_UPPER = str.maketrans(_LOWER, _UPPER)
#: The characters Rust's `str::trim` takes away (Unicode `White_Space`).
_RUST_WHITESPACE = "".join(
    chr(c)
    for c in (
        0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x20, 0x85, 0xA0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006,
        0x2007, 0x2008, 0x2009, 0x200A, 0x2028, 0x2029, 0x202F, 0x205F, 0x3000,
    )
)  # fmt: skip


def ascii_lower(s: str) -> str:
    """Rust's `to_ascii_lowercase`: only ASCII letters change."""
    return s.translate(_TO_LOWER)


def ascii_upper(s: str) -> str:
    """Rust's `to_ascii_uppercase`: only ASCII letters change."""
    return s.translate(_TO_UPPER)


def eq_ascii(a: str, b: str) -> bool:
    """Rust's `eq_ignore_ascii_case`."""
    return ascii_lower(a) == ascii_lower(b)


def rust_trim(s: str) -> str:
    """Rust's `str::trim` (Unicode `White_Space` at both ends)."""
    return s.strip(_RUST_WHITESPACE)


def _as_i64(v: float) -> int:
    """Rust's `v as i64`: toward zero, saturating, NaN as 0."""
    if math.isnan(v):
        return 0
    if v >= 9.223372036854775807e18:
        return 2**63 - 1
    if v <= -9.223372036854775808e18:
        return -(2**63)
    return math.trunc(v)


def _as_u32(v: int) -> int:
    """Rust's `v as u32` of an integer: its lowest 32 bits."""
    return v & 0xFFFF_FFFF


def _parse_u32(text: str) -> int | None:
    """Rust's `str::parse::<u32>`: ASCII digits after an optional `+`."""
    body = text.removeprefix("+")
    if not body or not all("0" <= c <= "9" for c in body):
        return None
    n = int(body)
    return n if n < 2**32 else None


def _sheet_prefix(name: str) -> str:
    """A sheet name as a reference prefix, quoted: `'Sheet''s'!`."""
    return "'" + name.replace("'", "''") + "'!"


def _is_range(e: Fx) -> bool:
    return isinstance(e, Binary) and e.op is BinaryOp.RANGE


def _plain_range(lhs: Fx, rhs: Fx) -> bool:
    """`(Fx::Ref { .. }, Fx::Ref { prefix: None, .. })`."""
    return isinstance(lhs, Ref) and isinstance(rhs, Ref) and rhs.prefix is None


def _cell_range(lhs: Fx, rhs: Fx) -> tuple[Ref, Ref] | None:
    """`(Fx::Ref { kind: Cell, .. }, Fx::Ref { prefix: None, kind: Cell, .. })`."""
    if (
        isinstance(lhs, Ref)
        and lhs.ref_kind is RefKind.CELL
        and isinstance(rhs, Ref)
        and rhs.prefix is None
        and rhs.ref_kind is RefKind.CELL
    ):
        return lhs, rhs
    return None


def _cell_ref_or(text: str, why: str) -> CellRef:
    r = parse_cell_ref(text)
    if r is None:
        raise Unsupported(why)
    return r


# --- helpers of the top level of lift.rs ----------------------------------------------


def col_expr(name: str) -> Expr:
    """A column (`lift::col_expr`)."""
    return col(name)


def divide(lets: Lets, a: Expr, b: Expr) -> Expr:
    """Division; by zero is an error (`lift::divide`)."""
    b = bind(lets, b)
    return when(b.eq(lit(0.0)), null_num(), a.div(b))


def fixed_value(ex: Executor, row: int, lets: Lets, expr: Expr) -> pl.Series:
    """A fixed expression worked out on one row (`lift::fixed_value`).

    `_row` is the formula's row; the intermediate columns it reads come first. Raises what the executor raises.
    """
    table = pl.DataFrame({ROW: [row]}, schema={ROW: pl.Int64})
    plan = Plan(steps=tuple(((name, e),) for name, e in lets), outputs=(("_v", expr),), broadcast=False)
    out = ex(plan, table)
    if not out.columns:
        raise ValueError("no result")
    return out.get_column(out.columns[-1])


def _f64(values: pl.Series, k: int) -> float | None:
    """`Values::f64(k)`: a number (floats and integers), else none."""
    if k >= values.len():
        return None
    if not (values.dtype.is_float() or values.dtype.is_integer()):
        return None
    v = values.to_list()[k]
    if isinstance(v, bool) or not isinstance(v, int | float):
        return None
    return float(v)


# --- free functions of references ----------------------------------------------------


def range_chain(e: Fx) -> Fx | None:
    """`A1:B1:C1` (cells of one sheet, all fixed or moving alike) as the range around them."""

    def cells(e: Fx, out: list[tuple[str | None, CellRef]]) -> bool:
        c = core(e)
        if isinstance(c, Binary) and c.op is BinaryOp.RANGE:
            return cells(c.lhs, out) and cells(c.rhs, out)
        if isinstance(c, Ref) and c.ref_kind is RefKind.CELL:
            r = parse_cell_ref(c.text)
            if r is not None:
                out.append((c.prefix, r))
                return True
            return False
        return False

    found: list[tuple[str | None, CellRef]] = []
    if not cells(e, found) or len(found) < 3:
        return None
    first = found[0]
    if any(
        (p is not None and p != first[0]) or r.abs_row != first[1].abs_row or r.abs_col != first[1].abs_col
        for p, r in found
    ):
        return None
    r1, r2 = min(x[1].row for x in found), max(x[1].row for x in found)
    c1, c2 = min(x[1].col for x in found), max(x[1].col for x in found)

    def text(r: int, c: int) -> str:
        return f"{'$' if first[1].abs_col else ''}{col_name(c)}{'$' if first[1].abs_row else ''}{r}"

    return Binary(
        op=BinaryOp.RANGE,
        op_text=":",
        lhs=Ref(prefix=first[0], ref_kind=RefKind.CELL, text=text(r1, c1)),
        rhs=Ref(prefix=None, ref_kind=RefKind.CELL, text=text(r2, c2)),
    )


#: Functions that take ranges as ranges: a range among their arguments is not taken
#: cell by cell in an array formula.
RANGE_FUNCTIONS: tuple[str, ...] = (
    "SUM", "SUMPRODUCT", "COUNT", "COUNTA", "AVERAGE", "MIN", "MAX", "MINA", "MAXA", "STDEV", "STDEVP", "VAR", "VARP",
    "VLOOKUP", "HLOOKUP", "LOOKUP", "MATCH", "INDEX", "OFFSET", "SUMIF", "SUMIFS", "COUNTIF", "COUNTIFS", "AVERAGEIF",
    "AVERAGEIFS", "RANK", "ROWS", "COLUMNS", "ROW", "COLUMN", "NPV", "XNPV", "XIRR", "CORREL", "PEARSON", "AND", "OR",
    "WORKDAY", "NETWORKDAYS",
)  # fmt: skip


def if_without_else(e: Fx) -> bool:
    """Whether an `IF` without else branch is anywhere in the formula."""
    if isinstance(e, Spaced | Paren | Unary | Postfix):
        return if_without_else(e.expr)
    if isinstance(e, Binary):
        return if_without_else(e.lhs) or if_without_else(e.rhs)
    if isinstance(e, Call):
        return (eq_ascii(e.name, "IF") and len(e.args) == 2) or any(if_without_else(a) for a in e.args)
    return False


def first_error(e: Fx) -> str | None:
    """The first error value among the operands of a chain of unions and intersections."""
    c = core(e)
    if isinstance(c, Error):
        return c.text
    if isinstance(c, Binary) and c.op in (BinaryOp.UNION, BinaryOp.INTERSECT):
        found = first_error(c.lhs)
        return found if found is not None else first_error(c.rhs)
    return None


def fixed_refs(e: Fx) -> Fx:
    """Every cell reference made fixed, everywhere in a formula."""
    if isinstance(e, Ref) and e.ref_kind is RefKind.CELL:
        return absolute(e)
    if isinstance(e, Spaced):
        return Spaced(before=e.before, expr=fixed_refs(e.expr), after=e.after)
    if isinstance(e, Paren):
        return Paren(expr=fixed_refs(e.expr))
    if isinstance(e, Unary):
        return Unary(op=e.op, expr=fixed_refs(e.expr))
    if isinstance(e, Postfix):
        return Postfix(expr=fixed_refs(e.expr), op=e.op)
    if isinstance(e, Binary):
        return Binary(op=e.op, op_text=e.op_text, lhs=fixed_refs(e.lhs), rhs=fixed_refs(e.rhs))
    if isinstance(e, Call):
        return Call(name=e.name, args=tuple(fixed_refs(a) for a in e.args))
    return e


def absolute(e: Fx) -> Fx:
    """A reference with every cell fixed (`A1` becomes `$A$1`): what INDIRECT gives."""
    if isinstance(e, Ref) and e.ref_kind is RefKind.CELL:
        r = parse_cell_ref(e.text)
        if r is None:
            return e
        return Ref(prefix=e.prefix, ref_kind=RefKind.CELL, text=f"${col_name(r.col)}${r.row}")
    if isinstance(e, Binary):
        return Binary(op=e.op, op_text=e.op_text, lhs=absolute(e.lhs), rhs=absolute(e.rhs))
    if isinstance(e, Paren):
        return Paren(expr=absolute(e.expr))
    if isinstance(e, Spaced):
        return absolute(e.expr)
    return e


def qualified(prefix: str | None, text: str) -> str:
    """A name as formulas write it, with its sheet or workbook prefix."""
    return f"{prefix}{text}" if prefix is not None else text


def holds_in(
    wb: Book, at: dict[tuple[int, int, int], int], sheet: int, col: int, first: int, last: int
) -> tuple[bool, bool]:
    """Whether a column holds text, and whether it holds errors.

    The column is 1-based, the sheet rows `first..=last` 0-based.
    """
    text, error = False, False
    cells = wb.cells
    for row in range(max(first, 0), last + 1):
        i = at.get((sheet, row, col - 1))
        if i is not None:
            kind = cells.kind[i]
            if kind == KIND_TEXT or (kind == KIND_BLANK and cells.formula[i] is not None):
                text = True
            elif kind == KIND_ERROR:
                error = True
        if text and error:
            break
    return text, error


def summarize(wb: Book, at: dict[tuple[int, int, int], int], key: tuple[int, int, int, int, int]) -> Summary:
    """The numbers of a range (sheet, first row, last row, first column, last column; 1-based)."""
    sheet, r1, r2, c1, c2 = key
    total, count, low, high, squares, error = 0.0, 0.0, math.inf, -math.inf, 0.0, False
    cells = wb.cells
    for r in range(r1, r2 + 1):
        for c in range(c1, c2 + 1):
            i = at.get((sheet, r - 1, c - 1))
            if i is None:
                continue
            kind = cells.kind[i]
            if kind == KIND_NUMBER:
                v = float(cells.num[i])
                total += v
                count += 1.0
                low = _fmin(low, v)
                high = _fmax(high, v)
                squares += v * v
            elif kind == KIND_ERROR:
                error = True
    return Summary(sum=total, count=count, min=low, max=high, sum_squares=squares, error=error)


def _fmin(a: float, b: float) -> float:
    """`f64::min`: NaN on one side gives the other."""
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return min(a, b)


def _fmax(a: float, b: float) -> float:
    """`f64::max`: NaN on one side gives the other."""
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return max(a, b)


def _corner(row: int, col: int) -> CellRef:
    return CellRef(row=row, col=col, abs_row=True, abs_col=True)


# --- the methods ------------------------------------------------------------------------


def resolve(self: Context, e: Fx) -> Fx:
    """INDIRECT with a fixed text is the reference it spells.

    CHOOSE with a fixed index among references is the reference chosen. Both are put in before
    translating.
    """
    if isinstance(e, Call) and eq_ascii(e.name, "INDIRECT") and e.args and self.is_fixed(e.args[0], 0):
        args: list[Fx] = list(e.args)
        if len(args) > 1:
            v = self.fixed_number(args[1])
            if not (v is not None and v != 0.0):
                raise Unsupported("INDIRECT in R1C1 form")
        text = self.fixed_text_of(args[0])
        if text is None:
            return Error(text="#REF!")
        try:
            r = parse(rust_trim(text))
        except FormulaError:
            return Error(text="#REF!")
        c = core(r)
        if isinstance(c, Ref | Name) or _is_range(c):
            return absolute(r)
        return Error(text="#REF!")
    if (
        isinstance(e, Call)
        and eq_ascii(e.name, "CHOOSE")
        and len(e.args) > 1
        and self.is_fixed(e.args[0], 0)
        and all(isinstance(core(a), Name | Ref) or _is_range(core(a)) for a in e.args[1:])
    ):
        v = self.fixed_number(e.args[0])
        if v is not None and v >= 1.0 and _as_i64(v) < len(e.args):
            return self.resolve(e.args[_as_i64(v)])
        return Error(text="#VALUE!")
    # OFFSET with fixed arguments is the block it points at.
    if isinstance(e, Call) and eq_ascii(e.name, "OFFSET") and all(self.is_fixed(a, 0) for a in e.args):
        resolved = [self.resolve(a) for a in e.args]
        try:
            target: Target | None = self.offset(resolved)
        except Unsupported:
            target = None
        if target is not None and target.kind == "fixed" and target.block is not None:
            return self.block_fx(target.block)
        if target is not None and target.kind == "nowhere":
            return Error(text="#REF!")
        return Call(name=e.name, args=tuple(self.resolve(a) for a in e.args))
    if isinstance(e, Call):
        return Call(name=e.name, args=tuple(self.resolve(a) for a in e.args))
    if isinstance(e, Spaced):
        return Spaced(before=e.before, expr=self.resolve(e.expr), after=e.after)
    if isinstance(e, Paren):
        return Paren(expr=self.resolve(e.expr))
    if isinstance(e, Unary):
        return Unary(op=e.op, expr=self.resolve(e.expr))
    if isinstance(e, Postfix):
        return Postfix(expr=self.resolve(e.expr), op=e.op)
    if isinstance(e, Binary) and e.op is BinaryOp.RANGE:
        lc, rc = core(e.lhs), core(e.rhs)
        # Sheet!A1:Sheet!A9 is Sheet!A1:A9.
        if (
            isinstance(lc, Ref)
            and lc.prefix is not None
            and lc.ref_kind is RefKind.CELL
            and isinstance(rc, Ref)
            and rc.prefix is not None
            and rc.ref_kind is RefKind.CELL
            and eq_ascii(lc.prefix, rc.prefix)
        ):
            return Binary(
                op=BinaryOp.RANGE,
                op_text=e.op_text,
                lhs=lc,
                rhs=Ref(prefix=None, ref_kind=rc.ref_kind, text=rc.text),
            )
        # A range whose ends are names or OFFSET: the fixed block it spans.
        if not _plain_range(lc, rc) and self.is_fixed(e, 0):
            try:
                b = self.table(e)
            except Unsupported:
                return Binary(op=BinaryOp.RANGE, op_text=":", lhs=self.resolve(e.lhs), rhs=self.resolve(e.rhs))
            return self.block_fx(b) if b is not None else Error(text="#REF!")
    # A name for a range of another form (A1:OFFSET(…)): the block.
    if isinstance(e, Name):
        try:
            f = self.name(qualified(e.prefix, e.text))
        except Unsupported:
            return e
        cf = core(f)
        if (
            not isinstance(cf, Ref | Number | Str | Bool | Error)
            and not (isinstance(cf, Binary) and cf.op is BinaryOp.RANGE and _plain_range(core(cf.lhs), core(cf.rhs)))
            and self.is_fixed(f, 0)
        ):
            try:
                b = self.table(e)
            except Unsupported:
                return e
            return self.block_fx(b) if b is not None else e
        return e
    if isinstance(e, Binary):
        return Binary(op=e.op, op_text=e.op_text, lhs=self.resolve(e.lhs), rhs=self.resolve(e.rhs))
    return e


def block_fx(self: Context, b: Block) -> Fx:
    """A fixed block written as a reference."""
    sheet = _sheet_prefix(self.wb.sheets[b.sheet].name)

    def cell(r: int, c: int) -> str:
        return f"${col_name(c)}${r}"

    if b.r1 == b.r2 and b.c1 == b.c2:
        return Ref(prefix=sheet, ref_kind=RefKind.CELL, text=cell(b.r1, b.c1))
    return Binary(
        op=BinaryOp.RANGE,
        op_text=":",
        lhs=Ref(prefix=sheet, ref_kind=RefKind.CELL, text=cell(b.r1, b.c1)),
        rhs=Ref(prefix=None, ref_kind=RefKind.CELL, text=cell(b.r2, b.c2)),
    )


def shape(self: Context, e: Fx) -> tuple[int, int] | None:
    """The shape (rows, columns) of the ranges an expression takes cell by cell, if any."""
    found: tuple[int, int] | None = None

    def merge(s: tuple[int, int] | None) -> None:
        nonlocal found
        if s is not None:
            # Arrays of different sizes: the larger size; a single row or column is
            # repeated, cells beyond a smaller array are #N/A.
            found = s if found is None else (max(found[0], s[0]), max(found[1], s[1]))

    if isinstance(e, Spaced | Paren | Unary | Postfix):
        merge(self.shape(e.expr))
    elif isinstance(e, Binary) and e.op is BinaryOp.RANGE:
        lc, rc = core(e.lhs), core(e.rhs)
        if not (
            isinstance(lc, Ref) and lc.ref_kind is RefKind.CELL and isinstance(rc, Ref) and rc.ref_kind is RefKind.CELL
        ):
            raise Unsupported("array formula over a range of another form")
        p, q = _cell_ref_or(lc.text, "range form"), _cell_ref_or(rc.text, "range form")
        merge((abs(p.row - q.row) + 1, abs(p.col - q.col) + 1))
    elif isinstance(e, Binary):
        merge(self.shape(e.lhs))
        merge(self.shape(e.rhs))
    elif isinstance(e, Name):
        try:
            f: Fx | None = self.name(qualified(e.prefix, e.text))
        except Unsupported:
            f = None
        if f is not None and _is_range(core(f)):
            merge(self.shape(f))
    elif isinstance(e, Call) and eq_ascii(e.name, "TRANSPOSE") and len(e.args) == 1:
        s = self.shape(e.args[0])
        merge(None if s is None else (s[1], s[0]))
    elif isinstance(e, Call) and ascii_upper(e.name) not in RANGE_FUNCTIONS:
        for a in e.args:
            merge(self.shape(a))
    return found


def elements(self: Context, e: Fx) -> list[Fx]:
    """The expression once for every cell of its ranges, row by row."""
    s = self.shape(e)
    if s is None:
        return [e]
    h, w = s
    cells, steps = 400, 20_000
    if h * w > cells or len(self.lets) > steps:
        raise Unsupported("large array formula: taken cell by cell it would be too large")
    return [self.element(e, i, j) for i in range(h) for j in range(w)]


def element(self: Context, e: Fx, i: int, j: int) -> Fx:
    """The expression at one cell (row `i`, column `j`) of its ranges."""
    if isinstance(e, Spaced):
        return Spaced(before=e.before, expr=self.element(e.expr, i, j), after=e.after)
    if isinstance(e, Paren):
        return Paren(expr=self.element(e.expr, i, j))
    if isinstance(e, Unary):
        return Unary(op=e.op, expr=self.element(e.expr, i, j))
    if isinstance(e, Postfix):
        return Postfix(expr=self.element(e.expr, i, j), op=e.op)
    if isinstance(e, Binary) and e.op is BinaryOp.RANGE:
        lc, rc = core(e.lhs), core(e.rhs)
        if not isinstance(lc, Ref) or not isinstance(rc, Ref):
            raise Unsupported("range form")
        p, q = _cell_ref_or(lc.text, "range form"), _cell_ref_or(rc.text, "range form")
        h, w = abs(p.row - q.row) + 1, abs(p.col - q.col) + 1
        i, j = (0 if h == 1 else i), (0 if w == 1 else j)
        if i >= h or j >= w:
            return Error(text="#N/A")
        row, column = min(p.row, q.row) + i, min(p.col, q.col) + j
        text = f"{'$' if p.abs_col else ''}{col_name(column)}{'$' if p.abs_row else ''}{row}"
        return Ref(prefix=lc.prefix, ref_kind=RefKind.CELL, text=text)
    if isinstance(e, Binary):
        return Binary(op=e.op, op_text=e.op_text, lhs=self.element(e.lhs, i, j), rhs=self.element(e.rhs, i, j))
    if isinstance(e, Name):
        try:
            f = self.name(qualified(e.prefix, e.text))
        except Unsupported:
            return e
        if _is_range(core(f)):
            return self.element(f, i, j)
        return e
    if isinstance(e, Call) and eq_ascii(e.name, "TRANSPOSE") and len(e.args) == 1:
        return self.element(e.args[0], j, i)
    if isinstance(e, Call) and ascii_upper(e.name) not in RANGE_FUNCTIONS:
        return Call(name=e.name, args=tuple(self.element(a, i, j) for a in e.args))
    return e


def across_sheets(self: Context, e: Fx) -> list[Fx] | None:
    """A reference over several sheets as one reference per sheet."""
    c = core(e)
    if isinstance(c, Ref) and c.prefix is not None:
        prefix = c.prefix
    elif isinstance(c, Binary) and c.op is BinaryOp.RANGE:
        lc = core(c.lhs)
        if isinstance(lc, Ref) and lc.prefix is not None:
            prefix = lc.prefix
        else:
            return None
    else:
        return None
    name = prefix.removesuffix("!")
    if len(name) >= 2 and name.startswith("'") and name.endswith("'"):
        name = name[1:-1]
    first, colon, last = name.partition(":")
    if not colon:
        return None
    if first.startswith("["):
        raise Unsupported("reference to another workbook across several sheets")

    def find(n: str) -> int:
        for k, s in enumerate(self.wb.sheets):
            if eq_ascii(s.name, n):
                return k
        raise Unsupported("reference to an unknown sheet")

    a, b = find(first), find(last)
    out: list[Fx] = []
    for k in range(min(a, b), max(a, b) + 1):
        p = _sheet_prefix(self.wb.sheets[k].name)
        if isinstance(c, Ref):
            out.append(Ref(prefix=p, ref_kind=c.ref_kind, text=c.text))
        else:
            lc = core(c.lhs)
            if not isinstance(lc, Ref):  # pragma: no cover - checked above
                raise TypeError("unreachable")
            out.append(
                Binary(op=c.op, op_text=c.op_text, lhs=Ref(prefix=p, ref_kind=lc.ref_kind, text=lc.text), rhs=c.rhs)
            )
    return out


def sheet_of(self: Context, prefix: str | None) -> int:
    """The sheet a reference names: its own without a prefix, another sheet of the workbook by name.

    Other workbooks and sheet ranges are not followed.
    """
    if prefix is None:
        return self.sheet
    name = prefix.removesuffix("!")
    if len(name) >= 2 and name.startswith("'") and name.endswith("'"):
        name = name[1:-1].replace("''", "'")
    for i, s in enumerate(self.wb.sheets):
        if eq_ascii(s.name, name):
            return i
    if name.startswith("["):
        raise Unsupported("reference to another workbook that is not kept in the file")
    if ":" in name:
        raise Unsupported("reference across several sheets")
    raise Unsupported("reference to an unknown sheet")


def assumptions(self: Context) -> Assumptions:
    """What was taken from the workbook beyond the inputs."""
    pinned: list[Rows] = []
    for sheet, row, column in sorted(self.reads):
        r = pinned[-1] if pinned else None
        if r is not None and r.sheet == sheet and r.col == column and r.last + 1 == row:
            pinned[-1] = Rows(sheet=r.sheet, col=r.col, first=r.first, last=row)
        else:
            pinned.append(Rows(sheet=sheet, col=column, first=row, last=row))
    for sheet, r1, r2, c1, c2 in sorted(self.pinned_ranges):
        pinned.extend(Rows(sheet=sheet, col=c - 1, first=r1 - 1, last=r2 - 1) for c in range(c1, c2 + 1))
    return Assumptions(
        ranges=[(k, self.range_inputs[k]) for k in sorted(self.range_inputs)],
        pinned=pinned,
        extents=sorted(self.extents),
        cell_inputs=[(s, r, c, self.cell_inputs[s, r, c]) for s, r, c in sorted(self.cell_inputs)],
        columns=[self.column_kinds[k] for k in sorted(self.column_kinds)],
    )


def peek(self: Context, key: tuple[int, int, int]) -> int | None:
    """A cell by place, noted as read: its value or kind shapes what is translated."""
    self.reads.add(key)
    return self.at.get(key)


def peek_has(self: Context, key: tuple[int, int, int]) -> bool:
    """Whether a cell is there, noted as read."""
    return self.peek(key) is not None


def extent(self: Context, sheet: int) -> int:
    """The last row holding a cell of a sheet (1-based), noted as read."""
    self.extents.add(sheet)
    return self.last_rows[sheet]


def constant(self: Context, sheet: int, row: int, col: int) -> T:
    """A fixed cell."""
    self.baked |= BAKED_CELL
    cells = self.wb.cells
    if self.param:
        # A number or a text is an input of the plan; what the cell holds then is for
        # the caller to supply. Another kind is taken as it is.
        found = self.at.get((sheet, row - 1, col - 1))
        kind = None if found is None else cells.kind[found]
        text = kind == KIND_TEXT
        # A text that Excel reads as a number in another way than a plain cast does (a
        # date, a percentage) is taken as it is: the plan would read it differently.
        plain = not text or (
            found is not None and text_reads_plainly(cells.text[found] or "", date1904=self.wb.date1904)
        )
        if plain and kind in (KIND_NUMBER, KIND_BOOL, KIND_TEXT) and not sheet >= self.external_from:
            self.cell_inputs[sheet, row - 1, col - 1] = text
            name = cell_input_name(sheet, row - 1, col - 1, text=text)
            return TText(col_expr(name)) if text else TNum(col_expr(name))
    empty = TDyn(Dyn(num=null_num(), text=None, blank=True, nan=False, parsed=None))
    i = self.peek((sheet, row - 1, col - 1))
    if i is None:
        # Another workbook keeps only some of its cells in this file: an absent one is
        # unknown, not empty.
        if sheet >= self.external_from:
            raise Unsupported("cells of another workbook not kept in the file")
        return empty
    kind = cells.kind[i]
    if kind == KIND_BLANK:
        return TText(lit("")) if cells.formula[i] is not None else empty
    if kind in (KIND_NUMBER, KIND_BOOL):
        return TNum(lit(float(cells.num[i])))
    if kind == KIND_TEXT:
        return TText(lit(cells.text[i] or ""))
    return TNum(null_num())


def constant_range(self: Context, sheet: int, p: CellRef, q: CellRef) -> Summary:
    """Sum, count, minimum and maximum of the numbers in a fixed range.

    Blanks and text do not take part, as in Excel's aggregates. Looked up once per workbook.
    """
    r1, r2, c1, c2 = min(p.row, q.row), max(p.row, q.row), min(p.col, q.col), max(p.col, q.col)
    self.not_own_cells(Block(sheet=sheet, r1=r1, r2=r2, c1=c1, c2=c2))
    if sheet >= self.external_from and not any(
        (sheet, r - 1, c - 1) in self.at for r in range(r1, r2 + 1) for c in range(c1, c2 + 1)
    ):
        raise Unsupported("cells of another workbook not kept in the file")
    key = (sheet, r1, r2, c1, c2)
    known = self.ranges.get(key)
    if known is not None:
        if isinstance(known, Unsupported):
            raise Unsupported(known.why)
        return known
    result: Summary | Unsupported
    if (r2 - r1 + 1) * (c2 - c1 + 1) > 2_000_000:
        result = Unsupported("very large fixed range")
    else:
        result = summarize(self.wb, self.at, key)
    self.ranges[key] = result
    if isinstance(result, Unsupported):
        raise Unsupported(result.why)
    return result


def range_agg(self: Context, sheet: int, p: CellRef, q: CellRef) -> tuple[Agg, bool]:
    """The aggregates of a fixed range, and whether it holds an error.

    The values are constants of the expression, or (with `param`) inputs of the plan.
    """
    summary = self.constant_range(sheet, p, q)
    key = (sheet, min(p.row, q.row), max(p.row, q.row), min(p.col, q.col), max(p.col, q.col))
    if not self.param or sheet >= self.external_from:
        self.baked |= BAKED_RANGE
        self.pinned_ranges.add(key)
        return Agg.baked(summary), summary.error
    self.range_inputs[key] = summary.error

    def name(what: str) -> Expr:
        return col_expr(range_input_name(key, what))

    return Agg(name("s"), name("n"), name("l"), name("h"), name("q"), None), summary.error


def holds(self: Context, sheet: int, col: int, first: int, last: int) -> tuple[bool, bool]:
    """Whether the cells of a column in the given sheet rows (0-based, inclusive) hold text, and errors."""
    return holds_in(self.wb, self.at, sheet, col, first, last)


def column(self: Context, sheet: int, col: int, offset: int) -> Dyn:
    """A column of some sheet at a row offset from the formula's row.

    The numbers (null where empty or text, NaN where an error), and what else the rows hold.
    """
    if self.in_name > 0:
        raise Unsupported("relative reference in a defined name")
    if sheet == self.sheet and col == self.run_col:
        if offset == 0:
            raise Unsupported("circular reference: the formula reads its own cell")
        if not self.recursive:
            raise Unsupported("reference to its own column")
        lo, hi = self.own if self.own is not None else (offset, offset)
        lo, hi = min(lo, offset), max(hi, offset)
        # Only references that land inside the run can form a cycle.
        if abs(offset) < self.len:
            direction = (offset > 0) - (offset < 0)
            if self.own_dir not in (0, direction):
                raise Unsupported("circular reference: the column reads rows above and below")
            self.own_dir = direction
        if abs(offset) > 10_000:
            raise Unsupported("reference to a far row")
        self.own = (lo, hi)
        self.reach = (min(self.reach[0], offset), max(self.reach[1], offset))

        def own_at(e: Expr) -> Expr:
            return e.shift(lit(-offset))

        return Dyn(num=own_at(col_expr(OWN_NUM)), text=own_at(col_expr(OWN_TEXT)), blank=True, nan=True, parsed=None)
    if abs(offset) > 10_000:
        raise Unsupported("reference to a far row")
    first = self.row - 1 + offset
    if sheet >= self.external_from and all(
        r < 0 or not self.peek_has((sheet, r, col - 1)) for r in range(first, first + self.len)
    ):
        raise Unsupported("cells of another workbook not kept in the file")
    self.columns.add((sheet, col))
    self.reach = (min(self.reach[0], offset), max(self.reach[1], offset))
    has_text, has_error = self.holds(sheet, col, first, first + self.len - 1)
    last = first + self.len - 1
    kinds = self.column_kinds.get((sheet, col))
    if kinds is None:
        kinds = ColumnKinds(sheet=sheet, col=col, first=first, last=last, text=False, error=False)
    self.column_kinds[sheet, col] = ColumnKinds(
        sheet=sheet,
        col=col,
        first=min(kinds.first, first),
        last=max(kinds.last, last),
        text=kinds.text or has_text,
        error=kinds.error or has_error,
    )

    def at_offset(e: Expr) -> Expr:
        return e if offset == 0 else e.shift(lit(-offset))

    text: Expr | None = None
    if has_text:
        self.text_columns.add((sheet, col))
        text = at_offset(col_expr(text_column_name(sheet, col)))
    parsed: Expr | None = None
    if text is not None:
        self.parsed_columns.add((sheet, col))
        parsed = at_offset(col_expr(parsed_column_name(sheet, col)))
    num = at_offset(col_expr(column_name(sheet, col)))
    return Dyn(num=num, text=text, blank=True, nan=has_error, parsed=parsed)


def cell(self: Context, prefix: str | None, text: str) -> T:
    """A single-cell reference: a column at a row offset, or a constant."""
    sheet = self.sheet_of(prefix)
    r = _cell_ref_or(text, "reference form")
    if r.abs_row:
        if self.in_name > 0 and not r.abs_col:
            raise Unsupported("relative reference in a defined name")
        return self.constant(sheet, r.row, r.col)
    return TDyn(self.column(sheet, r.col, r.row - self.row))


def name(self: Context, name: str) -> Fx:
    """The formula behind a defined name of this sheet or of the workbook."""
    names = self.wb.defined_names
    # `[1]!Name`: a name of another workbook; `Sheet!Name`: a name of that sheet.
    external = name.startswith(("[", "'["))
    if external:
        bare = name.lstrip("'")
        found = next((n for n in names if n.local_sheet is None and eq_ascii(n.name, bare)), None)
    elif "!" in name:
        sheet_text, _, local = name.rpartition("!")
        sheet = self.sheet_of(f"{sheet_text}!")
        found = next((n for n in names if n.local_sheet == sheet and eq_ascii(n.name, local)), None)
    else:
        found = next((n for n in names if n.local_sheet == self.sheet and eq_ascii(n.name, name)), None)
        if found is None:
            found = next((n for n in names if n.local_sheet is None and eq_ascii(n.name, name)), None)
    if found is None:
        if external:
            raise Unsupported("name of another workbook not kept in the file")
        raise Unsupported("unknown name")
    if self.in_name > 8:
        raise Unsupported("names nested too deep")
    try:
        return parse(found.value.removeprefix("="))
    except FormulaError:
        raise Unsupported("defined name not parsed") from None


def is_fixed(self: Context, e: Fx, depth: int) -> bool:
    """Whether an expression means the same in every cell of the run.

    It reads no cell that moves with the row.
    """
    if isinstance(e, Spaced | Paren | Postfix):
        return self.is_fixed(e.expr, depth)
    if isinstance(e, Number | Str | Bool | Error | Missing):
        return True
    if isinstance(e, Ref) and e.ref_kind is RefKind.CELL:
        r = parse_cell_ref(e.text)
        return r is not None and r.abs_row
    if isinstance(e, Name):
        if depth >= 8:
            return False
        try:
            f = self.name(qualified(e.prefix, e.text))
        except Unsupported:
            return False
        return self.is_fixed(f, depth + 1)
    if isinstance(e, Unary):
        return e.op != "@" and self.is_fixed(e.expr, depth)
    if isinstance(e, Binary):
        return self.is_fixed(e.lhs, depth) and self.is_fixed(e.rhs, depth)
    if isinstance(e, Call):
        return ascii_upper(e.name) not in (
            "ROW", "COLUMN", "RAND", "RANDBETWEEN", "NOW", "TODAY", "CELL", "INDIRECT",
        ) and all(self.is_fixed(a, depth) for a in e.args)  # fmt: skip
    return False


def fixed_number(self: Context, e: Fx) -> float | None:
    """The number a fixed expression gives, worked out now with the same rules as everything else.

    `None` if it gives an error value.
    """
    # Its value decides the translation: the cells it reads are constants, noted as read.
    was = self.param
    self.param = False
    try:
        return self.fixed_number_in(e)
    finally:
        self.param = was


def fixed_number_in(self: Context, e: Fx) -> float | None:
    """`fixed_number` with `param` off."""
    self.baked |= BAKED_DECISION
    read = len(self.columns)
    saved = self.lets
    self.lets = []
    try:
        expr = self.operand(e).num()
    finally:
        lets = self.lets
        self.lets = saved
    if len(self.columns) != read:
        raise Unsupported("fixed expression that reads the row")
    try:
        out = fixed_value(self.ex, self.row, lets, expr.cast(DataType.FLOAT64))
    except Exception as err:  # noqa: BLE001 - whatever the executor raises is the reason
        lines = str(err).splitlines()
        raise Unsupported(f"polars: {lines[0] if lines else ''}") from None
    value = _f64(out, 0)
    return value if value is not None and math.isfinite(value) else None


def anchor(self: Context, e: Fx) -> tuple[int, CellRef, CellRef]:
    """The reference an `OFFSET` starts from: a cell, a range, or a name for one."""
    c = core(e)
    if isinstance(c, Name):
        formula = self.name(qualified(c.prefix, c.text))
        self.in_name += 1
        try:
            return self.anchor(formula)
        finally:
            self.in_name -= 1
    if isinstance(c, Ref) and c.ref_kind is RefKind.CELL:
        r = _cell_ref_or(c.text, "reference form")
        if self.in_name > 0 and not (r.abs_row and r.abs_col):
            raise Unsupported("relative reference in a defined name")
        return self.sheet_of(c.prefix), r, r
    if isinstance(c, Binary) and c.op is BinaryOp.RANGE:
        pair = _cell_range(unspaced(c.lhs), unspaced(c.rhs))
        if pair is None:
            raise Unsupported("range form")
        a, b = pair
        p, q = _cell_ref_or(a.text, "range form"), _cell_ref_or(b.text, "range form")
        if self.in_name > 0 and not (p.abs_row and p.abs_col and q.abs_row and q.abs_col):
            raise Unsupported("relative reference in a defined name")
        if p.abs_row != q.abs_row:
            raise Unsupported("OFFSET from a range fixed at one end")
        return self.sheet_of(a.prefix), p, q
    raise Unsupported("OFFSET from a computed reference")


def offset(self: Context, args: Sequence[Fx]) -> Target:
    """Where `OFFSET(reference, rows, cols, [height], [width])` points.

    Offsets and sizes are cut to whole numbers as Excel does.
    """
    if not 3 <= len(args) <= 5:
        raise Unsupported(f"OFFSET with {len(args)} arguments")
    sheet, p, q = self.anchor(args[0])
    top, left = min(p.row, q.row), min(p.col, q.col)
    size = [max(p.row, q.row) - top + 1, max(p.col, q.col) - left + 1]
    for k, arg in enumerate(args[3:]):
        if isinstance(core(arg), Missing):
            continue
        if not self.is_fixed(arg, 0):
            raise Unsupported("OFFSET with a size that changes with the row")
        v = self.fixed_number(arg)
        if v is None:
            return Target(kind="nowhere")
        if math.trunc(v) < 1.0:
            raise Unsupported("OFFSET with a size below 1")
        size[k] = _as_i64(v)
    single = size == [1, 1]
    # Each offset: a number known now, or an expression per row.
    fixed: list[int | None] = [0, 0]
    moving: list[Expr | None] = [None, None]
    for k in range(2):
        arg = args[k + 1]
        if isinstance(core(arg), Missing):
            continue
        if self.is_fixed(arg, 0):
            v = self.fixed_number(arg)
            if v is None:
                return Target(kind="nowhere")
            if abs(v) > 2e6:
                return Target(kind="nowhere")
            fixed[k] = _as_i64(v)
        else:
            x = self.number(arg)
            fixed[k] = None
            moving[k] = when(x.lt(lit(0.0)), x.unary("ceil"), x.unary("floor"))
    relative = not p.abs_row
    r, c = fixed
    if r is not None and c is not None and not relative:
        r1, c1 = top + r, left + c
        if r1 < 1 or c1 < 1 or r1 + size[0] - 1 > SHEET_ROWS or c1 + size[1] - 1 > SHEET_COLS:
            return Target(kind="nowhere")
        return Target(
            kind="fixed",
            block=Block(sheet=sheet, r1=r1, r2=r1 + size[0] - 1, c1=c1, c2=c1 + size[1] - 1),
        )
    if r is not None and c is not None:
        c1 = left + c
        if c1 < 1 or c1 + size[1] - 1 > SHEET_COLS:
            return Target(kind="nowhere")
        return Target(
            kind="shifted",
            sheet=sheet,
            col=c1,
            offset=top - self.row + r,
            height=_as_u32(size[0]),
            width=_as_u32(size[1]),
        )
    if r is None and c is not None and single:
        line = left + c
        if not 1 <= line <= SHEET_COLS:
            return Target(kind="nowhere")
        rows = moving[0]
        moving[0] = None
        if rows is None:  # pragma: no cover - a row offset that is not fixed is a moving one
            raise Unsupported("OFFSET without moving rows")
        index = (
            col_expr(ROW).cast(DataType.FLOAT64).add(lit(float(top - self.row))).add(rows)
            if relative
            else lit(float(top)).add(rows)
        )
        return Target(kind="gather", sheet=sheet, vertical=True, line=line, index=index)
    if r is not None and c is None and not relative and single:
        line = top + r
        if not 1 <= line <= SHEET_ROWS:
            return Target(kind="nowhere")
        cols = moving[1]
        moving[1] = None
        if cols is None:  # pragma: no cover - a column offset that is not fixed is a moving one
            raise Unsupported("OFFSET without moving columns")
        return Target(kind="gather", sheet=sheet, vertical=False, line=line, index=lit(float(left)).add(cols))
    if r is None and c is None:
        raise Unsupported("OFFSET moving in both directions")
    if r is not None and c is None and relative:
        raise Unsupported("OFFSET moving sideways from a moving cell")
    raise Unsupported("OFFSET range that moves with a computed offset")


def gather(self: Context, sheet: int, vertical: bool, line: int, index: Expr) -> T:  # noqa: FBT001 - as in Rust
    """The cell of a fixed column (or row) at a position computed per row.

    The cells of that line are known, so picking one is a replacement of positions by values.
    """
    if vertical and sheet == self.sheet and line == self.run_col:
        raise Unsupported("reference to its own column")
    c = self.wb.cells
    length = self.extent(sheet) if vertical else SHEET_COLS
    keys: list[float] = []
    numbers: list[float | None] = []
    texts: list[str | None] = []
    for k in range(1, length + 1):
        row, column = (k, line) if vertical else (line, k)
        i = self.peek((sheet, row - 1, column - 1))
        if i is None:
            continue
        kind = c.kind[i]
        number: float | None
        text: str | None
        if kind == KIND_BLANK:
            if c.formula[i] is None:
                continue
            number, text = None, ""
        elif kind in (KIND_NUMBER, KIND_BOOL):
            number, text = float(c.num[i]), None
        elif kind == KIND_TEXT:
            number, text = None, c.text[i] or ""
        else:
            number, text = math.nan, None
        if (
            not vertical
            and sheet == self.sheet
            and column == self.run_col
            and row >= self.row
            and row < self.row + self.len
        ):
            raise Unsupported("reference to its own column")
        keys.append(float(k))
        numbers.append(number)
        texts.append(text)
    any_text = any(t is not None for t in texts)
    index = bind(self.lets, index)
    limit = SHEET_ROWS if vertical else SHEET_COLS
    valid = bind(self.lets, index.is_not_null().and_(index.gt_eq(lit(1.0))).and_(index.lt_eq(lit(float(limit)))))
    # A position without a cell is an empty cell; a position outside the sheet is #REF!.
    if not keys:
        number_e, text_e = null_num(), null_text()
    else:
        old = Series(name="k", kind="f64", values=tuple(keys))
        number_e = index.replace_strict(
            lit(old), lit(Series(name="n", kind="f64", values=tuple(numbers))), null_num(), DataType.FLOAT64
        )
        text_e = index.replace_strict(
            lit(old), lit(Series(name="t", kind="str", values=tuple(texts))), null_text(), DataType.STRING
        )
    num = bind(self.lets, when(valid, number_e, lit(math.nan)))
    text_part = bind(self.lets, when(valid, text_e, null_text())) if any_text else None
    return TDyn(Dyn(num=num, text=text_part, blank=True, nan=True, parsed=None))


def block(self: Context, e: Fx) -> Block:
    """The fixed block a lookup searches.

    A range fixed in its rows, whole columns (as far as the sheet holds cells), or a name for one of
    these.
    """
    c = core(e)
    if isinstance(c, Name):
        formula = self.name(qualified(c.prefix, c.text))
        self.in_name += 1
        try:
            return self.block(formula)
        finally:
            self.in_name -= 1
    if isinstance(c, Binary) and c.op is BinaryOp.RANGE:
        pair = _cell_range(unspaced(c.lhs), unspaced(c.rhs))
        if pair is None:
            raise Unsupported("range form")
        a, b = pair
        sheet = self.sheet_of(a.prefix)
        p, q = _cell_ref_or(a.text, "range form"), _cell_ref_or(b.text, "range form")
        if not (p.abs_row and q.abs_row):
            raise Unsupported("lookup table that moves with the row")
        if self.in_name > 0 and not (p.abs_col and q.abs_col):
            raise Unsupported("relative reference in a defined name")
        # As written: rows past the last cell are empty, but they are part of the block
        # (COUNTIF of empty cells counts them). Very tall blocks are cut at the last cell.
        # (Only then does the translation depend on how far the sheet reaches.)
        r2 = max(p.row, q.row)
        if r2 - min(p.row, q.row) > 100_000:
            r2 = max(min(r2, max(self.extent(sheet), 1)), min(p.row, q.row))
        return Block(sheet=sheet, r1=min(p.row, q.row), r2=r2, c1=min(p.col, q.col), c2=max(p.col, q.col))
    if isinstance(c, Ref) and c.ref_kind is RefKind.COLUMNS:
        sheet = self.sheet_of(c.prefix)
        a_text, colon, b_text = c.text.partition(":")
        if not colon:
            raise Unsupported("column range form")
        c1, c2 = column_number(a_text), column_number(b_text)
        if c1 is None or c2 is None:
            raise Unsupported("column range form")
        return Block(sheet=sheet, r1=1, r2=max(self.extent(sheet), 1), c1=min(c1, c2), c2=max(c1, c2))
    raise Unsupported("lookup table form")


def rows_item(self: Context, out: Spread, sheet: int, col: int, offset: int) -> None:
    """One column of an aggregate's range at a row offset: errors poison the result."""
    d = self.column(sheet, col, offset)
    if d.nan:
        out.poison(d.num.is_nan().fill_null(lit(value=False)))
        out.items.append(Item(kind="rows", rows=when(d.num.is_nan(), null_num(), d.num)))
    else:
        out.items.append(Item(kind="rows", rows=d.num))


def spread(self: Context, args: Sequence[Fx]) -> Spread:
    """The arguments of an aggregate."""
    out = Spread(items=[], error=None)
    for arg in args:
        self.spread_one(arg, out)
    if not out.items:
        raise Unsupported("aggregate without arguments")
    return out


def spread_fixed(self: Context, out: Spread, sheet: int, p: CellRef, q: CellRef) -> None:
    agg, error = self.range_agg(sheet, p, q)
    if error:
        out.poison(lit(value=True))
    out.items.append(Item(kind="fixed", fixed=agg))


def spread_one(self: Context, arg: Fx, out: Spread) -> None:
    """One argument of an aggregate, into `out`."""
    # Sheet1:Sheet3!A1 is A1 on each sheet from the first to the last.
    each = self.across_sheets(arg)
    if each is not None:
        for one in each:
            self.spread_one(one, out)
        return
    u = unspaced(arg)
    c = core(arg)
    # Parentheses around a reference leave it a reference; a union gives each of its parts.
    if isinstance(u, Paren) and (isinstance(core(u.expr), Name | Ref | Paren) or _is_range(core(u.expr))):
        self.spread_one(u.expr, out)
    elif isinstance(c, Binary) and c.op is BinaryOp.UNION:
        self.spread_one(c.lhs, out)
        self.spread_one(c.rhs, out)
    elif isinstance(u, Name):
        formula = self.name(qualified(u.prefix, u.text))
        self.in_name += 1
        try:
            self.spread_one(formula, out)
        finally:
            self.in_name -= 1
    elif isinstance(u, Call) and eq_ascii(u.name, "OFFSET"):
        target = self.offset(u.args)
        if target.kind == "nowhere":
            out.poison(lit(value=True))
            out.items.append(Item(kind="rows", rows=null_num()))
        elif target.kind == "fixed" and target.block is not None:
            b = target.block
            self.spread_fixed(out, b.sheet, _corner(b.r1, b.c1), _corner(b.r2, b.c2))
        elif target.kind == "shifted":
            if target.height * target.width > 400:
                raise Unsupported("large moving range")
            if self.row + target.offset < 1:
                out.poison(lit(value=True))
                out.items.append(Item(kind="rows", rows=null_num()))
            else:
                for r in range(target.height):
                    for k in range(target.width):
                        self.rows_item(out, target.sheet, target.col + k, target.offset + r)
        elif target.kind == "gather" and target.index is not None:  # pragma: no branch - the four kinds, as in Rust
            # Text and empty cells do not take part, an error is the result.
            t = self.gather(target.sheet, target.vertical, target.line, target.index)
            if not isinstance(t, TDyn):  # pragma: no cover - gather gives a cell
                raise AssertionError("gather gives a cell")
            d = t.d
            out.poison(d.num.is_nan().fill_null(lit(value=False)))
            out.items.append(Item(kind="rows", rows=when(d.num.is_nan(), null_num(), d.num)))
    elif isinstance(u, Binary) and u.op is BinaryOp.RANGE and _cell_range(unspaced(u.lhs), unspaced(u.rhs)) is None:
        # A chain A1:B1:C1 is the block around its cells; ends given by names or
        # OFFSET are fixed blocks.
        chain = range_chain(arg)
        if chain is not None:
            self.spread_one(chain, out)
            return
        b2 = self.table(arg)
        if b2 is None:
            out.poison(lit(value=True))
            out.items.append(Item(kind="rows", rows=null_num()))
        else:
            self.spread_fixed(out, b2.sheet, _corner(b2.r1, b2.c1), _corner(b2.r2, b2.c2))
    elif isinstance(u, Binary) and u.op is BinaryOp.RANGE:
        pair = _cell_range(unspaced(u.lhs), unspaced(u.rhs))
        if pair is None:  # pragma: no cover - checked above
            raise Unsupported("range form")
        ra, rb = pair
        sheet = self.sheet_of(ra.prefix)
        p, q = _cell_ref_or(ra.text, "range form"), _cell_ref_or(rb.text, "range form")
        c1, c2 = min(p.col, q.col), max(p.col, q.col)
        if p.abs_row and q.abs_row:
            if self.in_name > 0 and not (p.abs_col and q.abs_col):
                raise Unsupported("relative reference in a defined name")
            self.spread_fixed(out, sheet, p, q)
        elif not p.abs_row and not q.abs_row:
            # A block that moves with the row: every cell of it is a column at an offset.
            r1, r2 = min(p.row, q.row), max(p.row, q.row)
            if (r2 - r1 + 1) * (c2 - c1 + 1) > 400:
                raise Unsupported("large moving range")
            for r in range(r1, r2 + 1):
                for k in range(c1, c2 + 1):
                    self.rows_item(out, sheet, k, r - self.row)
        else:
            # Fixed at one end: the range grows with the row.
            anchor, moving = (p.row, q.row) if p.abs_row else (q.row, p.row)
            if moving < anchor:
                raise Unsupported("range that grows upwards")
            for k in range(c1, c2 + 1):
                self.growing(out, sheet, k, anchor, moving - self.row)
    elif isinstance(u, Ref) and u.ref_kind is RefKind.CELL:
        cr = _cell_ref_or(u.text, "reference form")
        if cr.abs_row:
            # A fixed cell: text and empty cells do not take part.
            sheet = self.sheet_of(u.prefix)
            if self.in_name > 0 and not cr.abs_col:
                raise Unsupported("relative reference in a defined name")
            self.spread_fixed(out, sheet, cr, cr)
        else:
            sheet = self.sheet_of(u.prefix)
            self.rows_item(out, sheet, cr.col, cr.row - self.row)
    elif self.array and self.shape(arg) is not None:
        # An array over fixed ranges: computed now, element by element.
        if self.is_fixed(arg, 0):
            try:
                summary: Summary | None = self.array_summary(arg)
            except Unsupported:
                summary = None
            if summary is not None:
                if summary.error:
                    out.poison(lit(value=True))
                out.items.append(Item(kind="fixed", fixed=Agg.baked(summary)))
                return
        # An array formula: the expression is taken cell by cell over its ranges.
        if if_without_else(arg) and not self.summing:
            raise Unsupported("array of IF without an else branch outside SUM")
        for element in self.elements(arg):
            if len(self.lets) > 6_000:
                raise Unsupported("large array formula: taken cell by cell it would be too large")
            t = self.translate(element)
            if isinstance(t, TNum):
                e = bind(self.lets, t.e)
                out.poison(e.is_null())
                out.items.append(Item(kind="rows", rows=e))
            elif isinstance(t, TBool | TText):
                # Truth values and text in an array take no part.
                pass
            elif isinstance(t, TDyn):  # pragma: no branch - T has these four kinds
                d = t.d
                out.poison(d.is_error())
                number = when(d.text.is_null(), d.num, null_num()) if d.text is not None else d.num
                out.items.append(Item(kind="rows", rows=when(number.is_nan(), null_num(), number)))
    else:
        value = self.translate(arg).num()
        out.poison(value.is_null())
        out.items.append(Item(kind="rows", rows=value))


def growing(self: Context, out: Spread, sheet: int, col: int, anchor: int, offset: int) -> None:
    """A column from a fixed sheet row down to the formula's row plus `offset`."""
    if self.in_name > 0:
        raise Unsupported("relative reference in a defined name")
    if sheet == self.sheet and col == self.run_col:
        if offset >= 0:
            raise Unsupported("circular reference: the formula reads its own cell")
        if not self.recursive:
            raise Unsupported("reference to its own column")
        # The column's own rows above, as found so far by the iteration.
        if self.own_dir > 0:
            raise Unsupported("circular reference: the column reads rows above and below")
        self.own_dir = -1
        lowest = anchor - self.row
        lo, hi = self.own if self.own is not None else (lowest, offset)
        self.own = (min(lo, lowest), max(hi, offset))
        self.reach = (min(self.reach[0], lowest), max(self.reach[1], offset))
        raw = when(col_expr(ROW).gt_eq(lit(anchor)), col_expr(OWN_NUM), null_num())
        total = raw.fill_null(lit(0.0)).flagged("cum_sum", flag=False).shift(lit(-offset))
        out.poison(total.is_nan().fill_null(lit(value=False)))
        count = raw.is_not_null().cast(DataType.FLOAT64).flagged("cum_sum", flag=False).shift(lit(-offset))
        seen = raw.is_not_null().cast(DataType.FLOAT64).flagged("cum_sum", flag=False).gt(lit(0.0))
        high = when(seen, raw.fill_null(lit(-math.inf)).flagged("cum_max", flag=False), null_num()).shift(lit(-offset))
        low = when(seen, raw.fill_null(lit(math.inf)).flagged("cum_min", flag=False), null_num()).shift(lit(-offset))
        out.items.append(Item(kind="growing", sum=total, count=count, max=high, min=low))
        return
    last = self.row - 1 + offset + self.len - 1
    if last - anchor > 1_000_000:
        raise Unsupported("very large growing range")
    self.columns.add((sheet, col))
    self.reach = (min(self.reach[0], anchor - self.row), max(self.reach[1], offset))
    _, has_error = self.holds(sheet, col, anchor - 1, last)
    raw = when(col_expr(ROW).gt_eq(lit(anchor)), col_expr(column_name(sheet, col)), null_num())

    def at_offset(e: Expr) -> Expr:
        return e if offset == 0 else e.shift(lit(-offset))

    total = at_offset(raw.fill_null(lit(0.0)).flagged("cum_sum", flag=False))
    if has_error:
        # An error stays in the range from its row on.
        out.poison(total.is_nan().fill_null(lit(value=False)))
    count = at_offset(raw.is_not_null().cast(DataType.FLOAT64).flagged("cum_sum", flag=False))
    # Empty cells take no part: they count as -inf (+inf) until a number has come.
    seen = raw.is_not_null().cast(DataType.FLOAT64).flagged("cum_sum", flag=False).gt(lit(0.0))
    high = at_offset(when(seen, raw.fill_null(lit(-math.inf)).flagged("cum_max", flag=False), null_num()))
    low = at_offset(when(seen, raw.fill_null(lit(math.inf)).flagged("cum_min", flag=False), null_num()))
    out.items.append(Item(kind="growing", sum=total, count=count, max=high, min=low))


def recurrence(self: Context, e: Fx) -> T | None:
    """A formula that continues the cell above it.

    `=C1+B2` filled down is a running total, `=C1*B2` a running product. `None` if the formula is not of
    that form.
    """

    def is_previous(x: Fx) -> bool:
        c = core(x)
        if not (isinstance(c, Ref) and c.ref_kind is RefKind.CELL):
            return False
        try:
            same = self.sheet_of(c.prefix) == self.sheet
        except Unsupported:
            same = False
        if not same:
            return False
        r = parse_cell_ref(c.text)
        return r is not None and not r.abs_row and r.col == self.run_col and r.row + 1 == self.row

    e = core(e)
    # (the step, whether steps multiply)
    step: Expr
    multiply: bool
    every = terms(e)
    if is_previous(e):
        step, multiply = lit(0.0), False
    elif every is not None:
        previous = [i for i in range(len(every)) if not every[i][0] and is_previous(every[i][1])]
        if len(previous) != 1:
            return None
        total = lit(0.0)
        for i, (negative, term) in enumerate(every):
            if i != previous[0]:
                value = self.translate(term).num()
                total = total.sub(value) if negative else total.add(value)
        step, multiply = total, False
    elif isinstance(e, Binary) and e.op in (BinaryOp.MUL, BinaryOp.DIV):
        if is_previous(e.lhs):
            other = self.translate(e.rhs).num()
            step = divide(self.lets, lit(1.0), other) if e.op is BinaryOp.DIV else other
            multiply = True
        elif e.op is BinaryOp.MUL and is_previous(e.rhs):
            step, multiply = self.translate(e.lhs).num(), True
        else:
            return None
    else:
        return None
    step = bind(self.lets, step)
    # The cell above the run starts it off.
    if self.row < 2:  # pragma: no cover - a previous cell is above row 1 (in Rust: no underflow of u32)
        start = 0.0
    else:
        above = self.peek((self.sheet, self.row - 2, self.run_col - 1))
        if above is None:
            start = 0.0
        else:
            kind = self.wb.cells.kind[above]
            if kind == KIND_BLANK:
                start = 0.0
            elif kind in (KIND_NUMBER, KIND_BOOL):
                start = float(self.wb.cells.num[above])
            else:
                return None
    first = lit(self.row)
    inside = col_expr(ROW).gt_eq(first)
    neutral = 1.0 if multiply else 0.0
    steps = when(inside, step.fill_null(lit(neutral)), lit(neutral))
    begin = when(col_expr(ROW).eq(first), lit(start), lit(neutral))
    running = (
        begin.mul(steps).flagged("cum_prod", flag=False)
        if multiply
        else begin.add(steps).flagged("cum_sum", flag=False)
    )
    # An error in a step stays in every row after it.
    broken = when(inside, step.is_null().cast(DataType.FLOAT64), lit(0.0)).flagged("cum_sum", flag=False).gt(lit(0.0))
    return TNum(when(broken, null_num(), running))


def serial_days(self: Context, serial: Expr) -> tuple[Expr, Expr, Expr]:
    """Excel's serial day number as days since 1970-01-01; null where there is no such day.

    The second value marks serial 0 and the day 1900-02-29 that Excel counts although it never was.
    """
    s = bind(self.lets, serial.unary("floor"))
    if self.wb.date1904:
        days = when(s.lt(lit(0.0)), null_num(), s.sub(lit(24_107.0)))
        return days, lit(value=False), lit(value=False)
    days = when(s.lt(lit(0.0)), null_num(), when(s.lt(lit(61.0)), s.sub(lit(25_568.0)), s.sub(lit(25_569.0))))
    return days, s.eq(lit(0.0)), s.eq(lit(60.0))


def scan(self: Context, sheet: int, c1: int, c2: int, r1: int, r2: int) -> Info:
    """Error kinds and text found in a block of cells (rows 0-based, inclusive)."""
    r1, r2 = max(r1, 0), max(r2, -1)
    if max(r2 - r1 + 1, 0) * _as_u32(c2 - c1 + 1) > 2_000_000:
        return Info(err=NA | OTHER, text=True)
    err, text = 0, False
    cells = self.wb.cells
    for r in range(r1, r2 + 1):
        for c in range(c1, c2 + 1):
            i = self.peek((sheet, r, c - 1))
            if i is None:
                continue
            kind = cells.kind[i]
            if kind == KIND_ERROR:
                t = cells.text[i]
                err |= NA if t is not None and eq_ascii(t, "#N/A") else OTHER
            elif kind == KIND_TEXT or (kind == KIND_BLANK and cells.formula[i] is not None):
                text = True
    return Info(err=err, text=text)


def block_of(self: Context, e: Fx) -> Block | None:
    """The fixed block a reference or name stands for, if it is one (for `kinds`)."""
    c = core(e)
    if isinstance(c, Name):
        try:
            f = self.name(qualified(c.prefix, c.text))
        except Unsupported:
            return None
        return self.block_of(f)
    if isinstance(c, Binary) and c.op is BinaryOp.RANGE:
        pair = _cell_range(core(c.lhs), core(c.rhs))
        if pair is None:
            return None
        a, b = pair
        try:
            sheet = self.sheet_of(a.prefix)
        except Unsupported:
            return None
        p, q = parse_cell_ref(a.text), parse_cell_ref(b.text)
        if p is None or q is None:
            return None
        if p.abs_row and q.abs_row:
            return Block(
                sheet=sheet, r1=min(p.row, q.row), r2=max(p.row, q.row), c1=min(p.col, q.col), c2=max(p.col, q.col)
            )
        return None
    return None


def kinds(self: Context, e: Fx) -> Info:
    """Which error values an expression can give.

    An over-estimate: `ISNA` and `ISERR` are only translated where it leaves no doubt which of the two an
    error is.
    """
    length = self.len - 1
    any_info = Info(err=NA | OTHER, text=True)
    if isinstance(e, Spaced | Paren):
        return self.kinds(e.expr)
    if isinstance(e, Number | Bool):
        return Info()
    if isinstance(e, Str):
        return Info(err=0, text=True)
    if isinstance(e, Error):
        return Info(err=NA if eq_ascii(e.text, "#N/A") else OTHER, text=False)
    if isinstance(e, Ref) and e.ref_kind is RefKind.CELL:
        sheet = self.sheet_of(e.prefix)
        r = _cell_ref_or(e.text, "reference form")
        if r.abs_row:
            return self.scan(sheet, r.col, r.col, r.row - 1, r.row - 1)
        return self.scan(sheet, r.col, r.col, r.row - 1, r.row - 1 + length)
    if isinstance(e, Ref) and e.ref_kind is RefKind.COLUMNS:
        sheet = self.sheet_of(e.prefix)
        a_text, colon, b_text = e.text.partition(":")
        if not colon:
            raise Unsupported("column range form")
        c1, c2 = column_number(a_text), column_number(b_text)
        if c1 is None or c2 is None:
            raise Unsupported("column range form")
        return self.scan(sheet, min(c1, c2), max(c1, c2), 0, self.extent(sheet) - 1)
    if isinstance(e, Binary) and e.op is BinaryOp.RANGE:
        pair = _cell_range(unspaced(e.lhs), unspaced(e.rhs))
        if pair is None:
            return any_info
        a, b = pair
        sheet = self.sheet_of(a.prefix)
        p, q = _cell_ref_or(a.text, "range form"), _cell_ref_or(b.text, "range form")
        c1, c2 = min(p.col, q.col), max(p.col, q.col)
        lo, hi = min(p.row, q.row) - 1, max(p.row, q.row) - 1
        if p.abs_row and q.abs_row:
            return self.scan(sheet, c1, c2, lo, hi)
        if not p.abs_row and not q.abs_row:
            return self.scan(sheet, c1, c2, lo, hi + length)
        anchor = (p.row if p.abs_row else q.row) - 1
        moving = (q.row if p.abs_row else p.row) - 1
        return self.scan(sheet, c1, c2, min(anchor, moving), max(anchor, moving) + length)
    if isinstance(e, Name):
        return self.kinds(self.name(qualified(e.prefix, e.text)))
    if isinstance(e, Unary | Postfix):
        return self.kinds(e.expr).arithmetic()
    if isinstance(e, Binary):
        ka, kb = self.kinds(e.lhs), self.kinds(e.rhs)
        if e.op is BinaryOp.CONCAT:
            return Info(err=ka.err | kb.err, text=True)
        if e.op in (BinaryOp.EQ, BinaryOp.NE, BinaryOp.LT, BinaryOp.GT, BinaryOp.LE, BinaryOp.GE):
            return Info(err=ka.err | kb.err, text=False)
        if e.op in (BinaryOp.DIV, BinaryOp.POW):
            return Info(err=ka.arithmetic().err | kb.arithmetic().err | OTHER, text=False)
        return Info(err=ka.arithmetic().err | kb.arithmetic().err, text=False)
    if isinstance(e, Call):
        return self.call_kinds(e, any_info)
    return any_info


def call_kinds(self: Context, e: Call, any_info: Info) -> Info:
    """`kinds` of a function call."""
    name = ascii_upper(e.name)
    args = e.args
    every = Info()
    each: list[Info] = []
    for a in args:
        ki = self.kinds(a)
        every = every.join(ki)
        each.append(ki)
    if name == "NA":
        return Info(err=NA, text=False)
    if name in (
        "ISERROR",
        "ISERR",
        "ISNA",
        "ISNUMBER",
        "ISTEXT",
        "ISNONTEXT",
        "ISBLANK",
        "COUNT",
        "TRUE",
        "FALSE",
        "PI",
    ):
        return Info()
    if name == "IFERROR":
        return each[1] if len(each) > 1 else any_info
    if name == "IF":
        return Info(err=every.err, text=any(k.text for k in each[1:]))
    if name in ("SUM", "MIN", "MAX"):
        return Info(err=every.err | (OTHER if any(isinstance(core(a), Str) for a in args) else 0), text=False)
    if name == "AVERAGE":
        return Info(err=every.err | OTHER, text=False)
    if name in ("AND", "OR", "NOT"):
        return Info(err=every.err | (OTHER if every.text else 0), text=False)
    if name in ("ABS", "INT", "SIGN", "EXP", "ROUND", "ROUNDUP", "ROUNDDOWN", "TRUNC", "N"):
        return every.arithmetic()
    if name == "CHOOSE":
        return Info(err=every.err | OTHER, text=every.text)
    if name in ("VLOOKUP", "HLOOKUP", "MATCH", "LOOKUP"):
        if len(args) < 2:
            return any_info
        table = args[1]
        # A result picked from a known column: only that column's errors.
        third = core(args[2]) if len(args) > 2 else None
        picked: int | None
        if name in ("VLOOKUP", "HLOOKUP") and isinstance(third, Number):
            picked = _parse_u32(third.text)
        elif name == "MATCH":
            picked = 0
        else:
            picked = None
        found = self.block_of(table)
        if picked == 0:
            t = Info()
        elif picked is not None and found is not None:
            b = found
            k = picked
            if name == "VLOOKUP":
                line = Block(sheet=b.sheet, r1=b.r1, r2=b.r2, c1=b.c1 + k - 1, c2=b.c1 + k - 1)
                inside = k <= b.c2 - b.c1 + 1
            else:
                line = Block(sheet=b.sheet, r1=b.r1 + k - 1, r2=b.r1 + k - 1, c1=b.c1, c2=b.c2)
                inside = k <= b.r2 - b.r1 + 1
            t = (
                self.scan(line.sheet, line.c1, line.c2, line.r1 - 1, line.r2 - 1)
                if inside
                else Info(err=OTHER, text=False)
            )
        else:
            t = self.kinds(table)
        rest = Info()
        for k_info in each[2:]:
            rest = rest.join(k_info)
        return Info(err=NA | each[0].err | t.err | rest.err | (OTHER if picked is None else 0), text=t.text)
    if name == "CONCATENATE":
        return Info(err=every.err, text=True)
    # The cell pointed at is not followed here.
    if name == "OFFSET":
        return any_info
    # Everything else may also raise #VALUE!, #NUM! and the like.
    return Info(err=every.err | OTHER, text=name in ("LEFT", "RIGHT", "MID", "UPPER", "LOWER"))
