# SPDX-License-Identifier: MIT OR Apache-2.0
"""Lookups by position, conditional aggregates, date arithmetic and `TEXT` (`xl_engine::lift::more`).

`MATCH`, `INDEX`, `LOOKUP`, wide `VLOOKUP`, `SUMIF` and its relatives, `SUMPRODUCT`, `RANK`, dates.
The methods of `impl Context` in `lift/more.rs` are its functions with `self: Context`; the free functions
of the Rust module are the module's functions of the same names.
"""

from __future__ import annotations

import functools
import math
import struct
from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass, replace
from itertools import pairwise
from typing import TYPE_CHECKING, Literal, TypeVar

import polars as pl

from xlframes.formula import (
    Binary,
    BinaryOp,
    Bool,
    Call,
    Error,
    Missing,
    Name,
    Ref,
    RefKind,
    Str,
    col_name,
    parse_cell_ref,
)
from xlframes.formula import Expr as Fx
from xlframes.model import parse_u32
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, CellColumns

from ._core import (
    BAKED_BLOCK,
    BAKED_DECISION,
    ROW,
    Block,
    Dyn,
    Key,
    Lets,
    T,
    TBool,
    TDyn,
    TNum,
    TText,
    Unsupported,
    bind,
    civil,
    column_name,
    compare_op,
    core,
    days_from_civil,
    full,
    null_num,
    null_text,
    text_as_number,
    text_column_name,
    unquote,
)
from ._exec import Executor
from ._ir import NULL, DataType, Expr, Plan, Series, col, lit, max_horizontal, min_horizontal, when

if TYPE_CHECKING:
    from ._lift import Context

__all__ = [
    "DAY_NAMES", "MONTH_NAMES", "Crit", "CritCmp", "CritEq", "CritText", "Entry", "array_number",
    "century", "ddb", "divide", "fixed_criterion", "fixed_value", "full", "gda", "halving", "inter_vdb",
    "is_number", "matches", "modulo", "present", "qualified", "regex_escape", "regex_lite", "stretches",
    "summed_number", "vdb", "weekday_index", "weekdays_before", "whole", "wildcard_regex", "windows_1252",
    "workday", "zfill",
]  # fmt: skip

#: A cell as lookups hand it on: number (NaN for an error value) and text; both None for an empty cell.
Entry = tuple[float | None, str | None]

MONTH_NAMES = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
               "November", "December")  # fmt: skip
DAY_NAMES = ("Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")

_K = TypeVar("_K")
_SeriesKind = Literal["f64", "i64", "str", "bool"]


# --- small helpers of the port (Rust's own semantics) ----------------------------------


def _series(name: str, kind: _SeriesKind, values: Iterable[float | int | str | bool | None]) -> Series:
    return Series(name=name, kind=kind, values=tuple(values))


def _bits(v: float) -> int:
    """`f64::to_bits`."""
    return int.from_bytes(struct.pack("<d", v), "little")


def _ascii_lower(s: str) -> str:
    return "".join(chr(ord(c) + 32) if "A" <= c <= "Z" else c for c in s)


def _ascii_upper(s: str) -> str:
    return "".join(chr(ord(c) - 32) if "a" <= c <= "z" else c for c in s)


def _eq_ignore_ascii_case(a: str, b: str) -> bool:
    return _ascii_lower(a) == _ascii_lower(b)


def _as_int(x: float, low: int, high: int) -> int:
    """A float cast to an integer as Rust's `as` does: toward zero, saturating, NaN as 0."""
    if math.isnan(x):
        return 0
    if math.isinf(x):
        return high if x > 0 else low
    return max(low, min(high, math.trunc(x)))


def _as_i64(x: float) -> int:
    return _as_int(x, -(2**63), 2**63 - 1)


def _as_usize(x: float) -> int:
    return _as_int(x, 0, 2**64 - 1)


def _cmp(a: float, b: float) -> int:
    """`partial_cmp(..).unwrap_or(Equal)` as -1, 0, 1."""
    if a < b:
        return -1
    if a > b:
        return 1
    return 0


def _cmp_str(a: str, b: str) -> int:
    if a < b:
        return -1
    if a > b:
        return 1
    return 0


def _dedup(values: list[_K]) -> list[_K]:
    """`Vec::dedup`: consecutive equal values once."""
    out: list[_K] = []
    for v in values:
        if not out or out[-1] != v:
            out.append(v)
    return out


def _sum(values: Iterable[float]) -> float:
    """`Iterator::sum` of f64: from -0.0, in order."""
    total = -0.0
    for v in values:
        total += v
    return total


def _product(values: Iterable[float]) -> float:
    total = 1.0
    for v in values:
        total *= v
    return total


def _fmax(a: float, b: float) -> float:
    """`f64::max`: NaN gives way to the other."""
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return max(a, b)


def _fmin(a: float, b: float) -> float:
    """`f64::min`."""
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return min(a, b)


def _powf(a: float, b: float) -> float:
    """`f64::powf`."""
    try:
        return math.pow(a, b)
    except OverflowError:
        return math.inf
    except ValueError:
        return math.inf if a == 0.0 else math.nan


def _trim_start_matches(s: str, prefix: str) -> str:
    while prefix and s.startswith(prefix):
        s = s[len(prefix) :]
    return s


def _trim_end_matches(s: str, suffix: str) -> str:
    while suffix and s.endswith(suffix):
        s = s[: -len(suffix)]
    return s


def _arity(name: str, args: Sequence[Fx], low: int, high: int) -> None:
    if not low <= len(args) <= high:
        raise Unsupported(f"{name} with {len(args)} arguments")


def _is_range(e: Fx) -> bool:
    return isinstance(e, Binary) and e.op is BinaryOp.RANGE


def _cell_ref(e: Fx) -> bool:
    return isinstance(e, Ref) and e.ref_kind is RefKind.CELL


def _missing(e: Fx | None) -> bool:
    return e is None or isinstance(core(e), Missing)


def _kinds(t: T, why: str) -> tuple[Expr | None, Expr | None]:
    """The number and the text of a value (a truth value is refused with `why`)."""
    if isinstance(t, TNum):
        return t.e, None
    if isinstance(t, TText):
        return None, t.e
    if isinstance(t, TDyn):
        return t.d.num, t.d.text
    raise Unsupported(why)


# --- helpers of `lift.rs` this part needs ------------------------------------------------


def qualified(prefix: str | None, text: str) -> str:
    """A name as formulas write it, with its sheet or workbook prefix."""
    return f"{prefix}{text}" if prefix is not None else text


def divide(lets: Lets, a: Expr, b: Expr) -> Expr:
    """Division; by zero is an error."""
    b = bind(lets, b)
    return when(b.eq(lit(0.0)), null_num(), a.div(b))


def fixed_value(ex: Executor, row: int, lets: Lets, expr: Expr) -> pl.Series:
    """A fixed expression worked out on one row (`_row` is the formula's row), after the columns it reads."""
    table = pl.DataFrame({ROW: pl.Series(ROW, [row], dtype=pl.Int64())})
    plan = Plan(steps=tuple(((n, e),) for n, e in lets), outputs=(("_v", expr),), broadcast=False)
    try:
        out = ex(plan, table)
    except (pl.exceptions.PolarsError, ValueError) as x:
        raise Unsupported(str(x)) from x
    if out.width == 0:
        raise Unsupported("no result")
    return out.to_series(out.width - 1)


# --- criteria ----------------------------------------------------------------------------


class Crit:
    """A criterion of `SUMIF` and its relatives: `CritEq`, `CritCmp` or `CritText`."""

    __slots__ = ()


@dataclass
class CritEq(Crit):
    """Equal to a value given per row (number, or text without operator or wildcard)."""

    value: T


@dataclass
class CritCmp(Crit):
    """A comparison with a number given per row."""

    op: BinaryOp
    value: Expr


@dataclass
class CritText(Crit):
    """Equal or not equal to a fixed text (lower case), wildcards allowed."""

    negate: bool
    pattern: str


@dataclass(frozen=True)
class _WantNumber:
    op: BinaryOp
    value: float


@dataclass(frozen=True)
class _WantText:
    negate: bool
    pattern: str


def wildcard_regex(pattern: str) -> str:
    """The regex of an Excel pattern with `*`, `?` and `~`."""
    out = ["(?s)^"]
    chars = iter(pattern)
    for c in chars:
        if c == "~":
            n = next(chars, None)
            out.append(regex_escape(n) if n is not None else "~")
        elif c == "*":
            out.append(".*")
        elif c == "?":
            out.append(".")
        else:
            out.append(regex_escape(c))
    out.append("$")
    return "".join(out)


def regex_lite(pattern: str) -> Callable[[str], bool]:
    """A matcher for the patterns `wildcard_regex` makes: `^`, `$`, `.`, `.*` and escapes."""
    # Tokens: a character a literal, None any one character; the flag marks `.*`.
    tokens: list[tuple[str | None, bool]] = []
    body = _trim_end_matches(_trim_start_matches(pattern, "(?s)^"), "$")
    i = 0
    while i < len(body):
        c = body[i]
        i += 1
        if c == "\\":
            tokens.append((body[i] if i < len(body) else None, False))
            i += 1 if i < len(body) else 0
        elif c == "." and i < len(body) and body[i] == "*":
            i += 1
            tokens.append((None, True))
        elif c == ".":
            tokens.append((None, False))
        else:
            tokens.append((c, False))

    def matcher(text: str) -> bool:
        t = list(text)

        @functools.cache
        def go(k: int, j: int) -> bool:
            if k == len(tokens):
                return j == len(t)
            c, star = tokens[k]
            if star:
                return any(go(k + 1, s) for s in range(j, len(t) + 1))
            if c is not None:
                return j < len(t) and t[j] == c and go(k + 1, j + 1)
            return j < len(t) and go(k + 1, j + 1)

        return go(0, 0)

    return matcher


def regex_escape(c: str) -> str:
    """A character as a regex matches it literally."""
    return f"\\{c}" if c in "\\.+*?()|[]{}^$#&-~" else c


def century(y: Expr, length: Expr) -> Expr:
    """Excel's 2-digit years: 00-29 are 2000-2029, 30-99 are 1930-1999."""
    return when(length.gt(lit(2, kind="u32")), y, when(y.lt(lit(30.0)), y.add(lit(2000.0)), y.add(lit(1900.0))))


# --- the context's methods ---------------------------------------------------------------


def entry(self: Context, sheet: int, row: int, col: int) -> Entry:
    """A cell as lookups hand it on."""
    c = self.wb.cells
    i = self.peek((sheet, row - 1, col - 1))
    if i is None:
        return None, None
    kind = c.kind[i]
    if kind == KIND_BLANK:
        return (None, "") if c.formula[i] is not None else (None, None)
    if kind in (KIND_NUMBER, KIND_BOOL):
        return c.num[i], None
    if kind == KIND_TEXT:
        return None, c.text[i] or ""
    return math.nan, None


def key(self: Context, sheet: int, row: int, col: int) -> Key:
    """A cell as a key of a lookup table."""
    c = self.wb.cells
    i = self.peek((sheet, row - 1, col - 1))
    if i is None:
        return Key("blank")
    kind = c.kind[i]
    if kind == KIND_BLANK:
        return Key("text", text="") if c.formula[i] is not None else Key("blank")
    if kind == KIND_NUMBER:
        return Key("num", num=c.num[i])
    if kind == KIND_TEXT:
        return Key("text", text=(c.text[i] or "").lower())
    return Key("other")


def guard(self: Context, reason: str, rows: Expr) -> None:
    """Rows where the translation does not hold: those cells are left to the cell evaluator."""
    rows = bind(self.lets, full(rows.fill_null(lit(value=False))))
    self.guards.append((reason, rows))


def pick(self: Context, flat: Expr, valid: Expr, entries: list[tuple[float, Entry]]) -> T:
    """Pick, per row, one of known cells by its number `flat`; where `valid` is false an error value."""
    flat = bind(self.lets, full(flat))
    any_text = any(t is not None for _, (_, t) in entries)
    entries = [(k, (n, t)) for k, (n, t) in entries if n is not None or t is not None]
    if not entries:
        number, text = null_num(), null_text()
    else:
        keys = _series("k", "f64", (e[0] for e in entries))
        numbers = _series("n", "f64", (e[1][0] for e in entries))
        texts = _series("t", "str", (e[1][1] for e in entries))
        number = flat.replace_strict(lit(keys), lit(numbers), null_num(), DataType.FLOAT64)
        text = flat.replace_strict(lit(keys), lit(texts), null_text(), DataType.STRING)
    valid = bind(self.lets, full(valid.fill_null(lit(value=False))))
    num = bind(self.lets, when(valid, number, lit(math.nan)))
    text_part = bind(self.lets, when(valid, text, null_text())) if any_text else None
    return TDyn(Dyn(num=num, text=text_part, blank=True, nan=True))


def position(self: Context, key: T, keys: Sequence[Key], mode: int) -> Expr:
    """The 1-based position of `key` among `keys`; null where it is not found (`mode` as in MATCH)."""
    by_number, by_text = _kinds(key.bound(self.lets), "lookup of a truth value")
    # Excel matches text keys with wildcards in exact lookups.
    if by_text is not None and mode == 0:
        self.guard("wildcard in a lookup key", by_text.str_contains(lit(r"[*?~]"), strict=False))
    by_text = None if by_text is None else bind(self.lets, by_text.str_("to_lowercase"))
    found: list[tuple[Expr, Expr]] = []
    if mode == 0:
        numbers0: list[tuple[float, float]] = []
        texts0: list[tuple[str, float]] = []
        seen_n: set[int] = set()
        seen_t: set[str] = set()
        for at_key, k in enumerate(keys):
            if k.kind == "num" and _bits(k.num + 0.0) not in seen_n:
                seen_n.add(_bits(k.num + 0.0))
                numbers0.append((k.num + 0.0, at_key + 1.0))
            elif k.kind == "text" and k.text not in seen_t:
                seen_t.add(k.text)
                texts0.append((k.text, at_key + 1.0))
        if by_number is not None and numbers0:
            old = _series("k", "f64", (x[0] for x in numbers0))
            new = _series("p", "f64", (x[1] for x in numbers0))
            found.append((by_number.is_not_null(), full(by_number).replace_strict(lit(old), lit(new), null_num(), DataType.FLOAT64)))  # fmt: skip  # noqa: E501
        if by_text is not None and texts0:
            old = _series("k", "str", (x[0] for x in texts0))
            new = _series("p", "f64", (x[1] for x in texts0))
            found.append((by_text.is_not_null(), full(by_text).replace_strict(lit(old), lit(new), null_num(), DataType.FLOAT64)))  # fmt: skip  # noqa: E501
    else:
        ascending = mode > 0
        # Excel halves through the keys and compares only keys of the kind sought;
        # taken here as: among the keys of that kind (in order), the last not above
        # (not below) the value. Other cells (empty, errors, the other kind) are passed over.
        numbers = [(i + 1.0, k.num) for i, k in enumerate(keys) if k.kind == "num"]
        texts = [(i + 1.0, k.text) for i, k in enumerate(keys) if k.kind == "text"]
        sorted_numbers = all((a[1] <= b[1]) if ascending else (a[1] >= b[1]) for a, b in pairwise(numbers))
        sorted_texts = all((a[1] <= b[1]) if ascending else (a[1] >= b[1]) for a, b in pairwise(texts))
        if not sorted_numbers or not sorted_texts:
            if not ascending:
                raise Unsupported("approximate lookup in keys that are not in order")
            # Keys out of order: Excel's halving search still gives an answer. As a
            # function of the value it changes only at the keys, so it is worked out
            # here for every stretch between keys and looked up by stretch.
            found_out: list[tuple[Expr, Expr]] = []
            if by_number is not None and numbers:
                values = [x[1] for x in numbers]
                positions = [x[0] for x in numbers]
                cuts = _dedup(sorted(values))

                def halve(x: float, values: list[float] = values, positions: list[float] = positions) -> float | None:
                    i = halving(values, lambda v: _cmp(v, x))
                    return None if i is None else positions[i]

                found_out.append((by_number.is_not_null(), stretches(by_number, cuts, halve)))
            if by_text is not None and texts:
                tvalues = [x[1] for x in texts]
                tpositions = [x[0] for x in texts]
                tcuts = _dedup(sorted(tvalues))

                def halve_text(s: str) -> float | None:
                    i = halving(tvalues, lambda v: _cmp_str(v, s))
                    return None if i is None else tpositions[i]

                # Text stretches: at each key and just after it ("key" + a char above all).
                points: list[tuple[str, float | None]] = [("", halve_text(""))]
                points.extend((c, halve_text(c)) for c in tcuts)
                # Index of the last cut not above the value, 0 if none.
                at = (
                    lit(_series("c", "str", tcuts))
                    .search_sorted(full(by_text), side="right", descending=False)
                    .cast(DataType.FLOAT64)
                )
                exact_cut = full(by_text).replace_strict(
                    lit(_series("k", "str", tcuts)), lit(_series("o", "f64", [1.0] * len(tcuts))), lit(0.0),
                    DataType.FLOAT64,
                )  # fmt: skip
                # Between cuts the answer is the one at the lower cut, unless the halving
                # differs between a key and the values just above it.
                between: list[float | None] = []
                at_cut: list[float | None] = []
                for i, c in enumerate(tcuts):
                    at_cut.append(points[i + 1][1])
                    between.append(halve_text(c + "\U0010ffff"))
                idx = _series("i", "f64", (float(i) for i in range(1, len(tcuts) + 1)))
                on = full(at).replace_strict(lit(idx), lit(_series("a", "f64", at_cut)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501
                off = full(at).replace_strict(lit(idx), lit(_series("b", "f64", between)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501
                first = points[0][1]
                below = lit(first) if first is not None else null_num()
                p = when(at.eq(lit(0.0)), below, when(exact_cut.eq(lit(1.0)), on, off))
                found_out.append((by_text.is_not_null(), p))
            result = null_num()
            for applies, p in found_out:
                result = when(applies, p, result)
            return bind(self.lets, result)

        # The position among the keys of a kind, mapped to the position in the table.
        def place(found_at: Expr, positions: list[float]) -> Expr:
            n = len(positions)
            k = _series("k", "f64", (float(i) for i in range(1, n + 1)))
            return full(found_at).replace_strict(lit(k), lit(_series("p", "f64", positions)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501

        if by_number is not None and numbers:
            n = float(len(numbers))
            nsorted = [x[1] for x in numbers]
            if ascending:
                at = lit(_series("k", "f64", nsorted)).search_sorted(full(by_number), side="right", descending=False).cast(DataType.FLOAT64)  # fmt: skip  # noqa: E501
            else:
                nsorted.reverse()
                at = lit(n).sub(lit(_series("k", "f64", nsorted)).search_sorted(full(by_number), side="left", descending=False).cast(DataType.FLOAT64))  # fmt: skip  # noqa: E501
            found.append((by_number.is_not_null(), place(at, [x[0] for x in numbers])))
        if by_text is not None and texts:
            n = float(len(texts))
            tsorted = [x[1] for x in texts]
            if ascending:
                at = lit(_series("k", "str", tsorted)).search_sorted(full(by_text), side="right", descending=False).cast(DataType.FLOAT64)  # fmt: skip  # noqa: E501
            else:
                tsorted.reverse()
                at = lit(n).sub(lit(_series("k", "str", tsorted)).search_sorted(full(by_text), side="left", descending=False).cast(DataType.FLOAT64))  # fmt: skip  # noqa: E501
            found.append((by_text.is_not_null(), place(at, [x[0] for x in texts])))
        found = [(a, when(p.lt_eq(lit(0.0)), null_num(), p)) for a, p in found]
    result = null_num()
    for applies, p in found:
        result = when(applies, p, result)
    return bind(self.lets, result)


def is_na_entry(self: Context, b: Block, k: float) -> bool:
    """Whether the cell numbered `k` (row by row from 1) of a block holds #N/A."""
    w = b.c2 - b.c1 + 1
    kk = _as_int(k, 0, 2**32 - 1) - 1
    r, c = b.r1 + kk // w, b.c1 + kk % w
    i = self.peek((b.sheet, r - 1, c - 1))
    if i is None:
        return False
    text = self.wb.cells.text[i]
    return self.wb.cells.kind[i] == KIND_ERROR and text is not None and _eq_ignore_ascii_case(text, "#N/A")


def kept(self: Context, b: Block) -> None:
    """A block of another workbook must be in the file's cache."""
    if b.sheet < self.external_from:
        return
    found = any(
        self.peek_has((b.sheet, r - 1, c - 1))
        for r in range(b.r1, min(b.r2, b.r1 + 100_000) + 1)
        for c in range(b.c1, b.c2 + 1)
    )
    if not found:
        raise Unsupported("cells of another workbook not kept in the file")


def line_keys(self: Context, b: Block, vertical: bool, which: int) -> list[Key]:  # noqa: FBT001 - as in Rust
    """The keys of one row or column of a block (1-based index within the block)."""
    if vertical:
        return [self.key(b.sheet, r, b.c1 + which - 1) for r in range(b.r1, b.r2 + 1)]
    return [self.key(b.sheet, b.r1 + which - 1, c) for c in range(b.c1, b.c2 + 1)]


def block_entries(self: Context, b: Block) -> list[tuple[float, Entry]]:
    """The cells of a block numbered row by row from 1."""
    h, w = b.r2 - b.r1 + 1, b.c2 - b.c1 + 1
    if h * w > 4_000_000:
        # Mostly empty (whole rows, A1:XFD999): only the cells the file holds.
        c = self.wb.cells
        out: list[tuple[float, Entry]] = []
        for i in range(len(c.sheet)):
            if c.sheet[i] == b.sheet and b.r1 <= c.row[i] + 1 <= b.r2 and b.c1 <= c.col[i] + 1 <= b.c2:
                r, cc = c.row[i] + 1 - b.r1, c.col[i] + 1 - b.c1
                e = self.entry(b.sheet, c.row[i] + 1, c.col[i] + 1)
                if e[0] is not None or e[1] is not None:
                    out.append((float(r * w + cc) + 1.0, e))
        if len(out) > 4_000_000:  # pragma: no cover - more than four million filled cells in one block
            raise Unsupported("very large table")
        out.sort(key=lambda x: x[0])
        return out
    out = []
    for r in range(h):
        for c2 in range(w):
            e = self.entry(b.sheet, b.r1 + r, b.c1 + c2)
            if e[0] is not None or e[1] is not None:
                out.append((float(r * w + c2) + 1.0, e))
    return out


def lookup_at(self: Context, key: T, b: Block, index: Expr, vertical: bool, exact: bool) -> T:  # noqa: FBT001
    """VLOOKUP / HLOOKUP through a position, for any column index."""
    return self.lookup_in(key, b, index, vertical=vertical, exact=exact, window=None)


def moving_table(self: Context, e: Fx) -> tuple[Block, Expr, Expr] | None:
    """A lookup table with one end fixed and the other moving with the row."""
    c = core(e)
    if not (isinstance(c, Binary) and c.op is BinaryOp.RANGE):
        return None
    lhs, rhs = core(c.lhs), core(c.rhs)
    if not (_cell_ref(lhs) and isinstance(rhs, Ref) and rhs.prefix is None and rhs.ref_kind is RefKind.CELL):
        return None
    assert isinstance(lhs, Ref)  # noqa: S101 - narrowed above
    p, q = parse_cell_ref(lhs.text), parse_cell_ref(rhs.text)
    if p is None or q is None:
        raise Unsupported("range form")
    if p.abs_row == q.abs_row or self.in_name > 0:
        return None
    sheet = self.sheet_of(lhs.prefix)
    fixed, moving = (p.row, q.row) if p.abs_row else (q.row, p.row)
    offset = moving - self.row
    first, last = moving, moving + self.len - 1
    r1 = max(min(fixed, first), 1)
    r2 = max(fixed, last)
    block = Block(sheet, r1, r2, min(p.col, q.col), max(p.col, q.col))
    self.not_own_cells(block)
    here = col(ROW).cast(DataType.FLOAT64).add(lit(float(offset)))
    lo = when(here.lt(lit(float(fixed))), here, lit(float(fixed))).sub(lit(r1 - 1.0))
    hi = when(here.gt(lit(float(fixed))), here, lit(float(fixed))).sub(lit(r1 - 1.0))
    return block, bind(self.lets, lo), bind(self.lets, hi)


def lookup_in(
    self: Context,
    key: T,
    b: Block,
    index: Expr,
    *,
    vertical: bool,
    exact: bool,
    window: tuple[Expr, Expr] | None,
) -> T:
    """VLOOKUP in the rows `window` (first and last position, per row) of a block."""
    self.kept(b)
    keys = self.line_keys(b, vertical, 1)
    if b.sheet >= self.external_from and all(k == Key("blank") for k in keys):
        raise Unsupported("cells of another workbook not kept in the file")
    key = key.bound(self.lets)
    key_error = bind(self.lets, key.is_error())
    pos = self.position(key, keys, 0 if exact else 1)
    if window is not None:
        lo, hi = window
        if exact:
            # With every key once, the first equal key in the window is the one found.
            seen: set[tuple[str, int | str]] = set()
            for k in keys:
                if k.kind == "num":
                    ident: tuple[str, int | str] = ("n", _bits(k.num + 0.0))
                elif k.kind == "text":
                    ident = ("t", k.text)
                else:
                    continue
                if ident in seen:
                    raise Unsupported("lookup table that moves with the row, with repeated keys")
                seen.add(ident)
            pos = when(pos.gt_eq(lo).and_(pos.lt_eq(hi)), pos, null_num())
        else:
            # The last key not above the value in the window: the last one found
            # overall, held to the window's end, moved back to a key of the same kind.
            kinds = [1 if k.kind == "num" else 2 if k.kind == "text" else 0 for k in keys]
            held = bind(self.lets, when(pos.gt(hi), hi, pos))

            def back_map(kind: int) -> list[float | None]:
                last: float | None = None
                out: list[float | None] = []
                for p, k in enumerate(kinds):
                    if k == kind:
                        last = p + 1.0
                    out.append(last)
                return out

            numbers = back_map(1)
            texts = back_map(2)
            # Which kind the key found has decides the list used.
            positions = _series("p", "f64", (float(p) for p in range(1, len(keys) + 1)))
            kind_at = _series("k", "f64", (float(k) for k in kinds))
            kind_found = full(pos).replace_strict(lit(positions), lit(kind_at), null_num(), DataType.FLOAT64)
            by_n = full(held).replace_strict(lit(positions), lit(_series("a", "f64", numbers)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501
            by_t = full(held).replace_strict(lit(positions), lit(_series("b", "f64", texts)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501
            moved = bind(self.lets, when(kind_found.eq(lit(2.0)), by_t, by_n))
            pos = when(moved.gt_eq(lo), moved, null_num())
        pos = bind(self.lets, pos)
    h, w = b.r2 - b.r1 + 1, b.c2 - b.c1 + 1
    index = bind(self.lets, index.unary("floor"))
    width = float(w if vertical else h)
    # An error as the key is the result, whatever a sorted search would land on.
    valid = pos.is_not_null().and_(key_error.not_()).and_(index.gt_eq(lit(1.0))).and_(index.lt_eq(lit(width)))
    if vertical:
        flat = pos.sub(lit(1.0)).mul(lit(float(w))).add(index)
    else:
        flat = index.sub(lit(1.0)).mul(lit(float(w))).add(pos)
    flat = bind(self.lets, flat)
    entries = self.block_entries(b)
    # Which results are #N/A: the key not found, or a #N/A cell picked; an error in
    # the key is the key's own (filled in by the caller, see `last_na`).
    na_cells = [k for k, (n, _) in entries if n is not None and math.isnan(n) and self.is_na_entry(b, k)]
    if not na_cells:
        picked_na = lit(value=False)
    else:
        ones = _series("o", "f64", [1.0] * len(na_cells))
        picked_na = (
            full(flat)
            .replace_strict(lit(_series("k", "f64", na_cells)), lit(ones), lit(0.0), DataType.FLOAT64)
            .eq(lit(1.0))
        )
    in_range = index.gt_eq(lit(1.0)).and_(index.lt_eq(lit(width)))
    na = pos.is_null().and_(in_range).or_(valid.and_(picked_na))
    self.last_na = (key_error, bind(self.lets, na.fill_null(lit(value=False))))
    return self.pick(flat, valid, entries)


def table(self: Context, e: Fx) -> Block | None:
    """A block given by a reference, a name, or a range whose ends are fixed cells; None for `#REF!`."""
    self.baked |= BAKED_BLOCK
    c = core(e)
    if isinstance(c, Error):
        return None
    if isinstance(c, Name):
        formula = self.name(qualified(c.prefix, c.text))
        if isinstance(core(formula), Error):
            return None
        self.in_name += 1
        try:
            return self.table(formula)
        finally:
            self.in_name -= 1
    if isinstance(c, Ref) and c.ref_kind is RefKind.CELL:
        r = parse_cell_ref(c.text)
        if r is None:
            raise Unsupported("reference form")
        if not r.abs_row:
            raise Unsupported("lookup table that moves with the row")
        sheet = self.sheet_of(c.prefix)
        return Block(sheet, r.row, r.row, r.col, r.col)
    if (
        isinstance(c, Binary)
        and c.op is BinaryOp.RANGE
        and not (isinstance(core(c.lhs), Ref) and isinstance(core(c.rhs), Ref))
    ):
        # Both ends are looked at before either is found missing (as Rust's `(a?, b?)`).
        a = self.table(c.lhs)
        b = self.table(c.rhs)
        if a is None or b is None:
            return None
        if a.sheet != b.sheet:
            raise Unsupported("range across sheets")
        return Block(a.sheet, min(a.r1, b.r1), max(a.r2, b.r2), min(a.c1, b.c1), max(a.c2, b.c2))
    if isinstance(c, Ref) and c.ref_kind is RefKind.ROWS:
        sheet = self.sheet_of(c.prefix)
        if ":" not in c.text:
            raise Unsupported("row range form")
        ta, tb = c.text.split(":", 1)

        def row(t: str) -> int:
            v = parse_u32(t.lstrip("$"))
            if v is None:
                raise Unsupported("row range form")
            return v

        r1, r2 = row(ta), row(tb)
        cells = self.wb.cells
        last_col = max((cc + 1 for cc, s in zip(cells.col, cells.sheet, strict=False) if s == sheet), default=1)
        last_row = max(self.extent(sheet), 1)
        return Block(sheet, min(r1, r2), min(max(r1, r2), last_row), 1, last_col)
    if (
        isinstance(c, Call)
        and _eq_ignore_ascii_case(c.name, "CHOOSE")
        and len(c.args) > 1
        and self.is_fixed(c.args[0], 0)
    ):
        v = self.fixed_number(c.args[0])
        if v is not None and v >= 1.0 and _as_usize(v) < len(c.args):
            return self.table(c.args[_as_usize(v)])
        return None
    if isinstance(c, Call) and _eq_ignore_ascii_case(c.name, "OFFSET"):
        target = self.offset(c.args)
        if target.kind == "fixed" and target.block is not None:
            return target.block
        if target.kind == "nowhere":
            return None
        raise Unsupported("lookup table that moves with the row")
    return self.block(c)


def call_more(self: Context, name: str, args: Sequence[Fx]) -> T:
    """The functions of this part, by name (upper case)."""
    if name == "MATCH":
        return self.more_match(name, args)
    if name == "INDEX":
        return self.more_index(name, args)
    if name == "LOOKUP":
        return self.more_lookup(name, args)
    if name in ("ROW", "COLUMN"):
        return self.more_row(name, args)
    if name in ("ROWS", "COLUMNS"):
        _arity(name, args, 1, 1)
        b = self.table(args[0])
        if b is None:
            return TNum(null_num())
        return TNum(lit(float(b.r2 - b.r1 + 1 if name == "ROWS" else b.c2 - b.c1 + 1)))
    if name == "SUMPRODUCT":
        return self.more_sumproduct(args)
    if name in ("SUMIF", "COUNTIF", "AVERAGEIF", "SUMIFS", "COUNTIFS", "AVERAGEIFS"):
        return self.conditional(name, args)
    if name in ("RANK", "RANK.EQ"):
        return self.more_rank(name, args)
    if name == "COUNTA":
        return self.more_counta(args)
    if name in ("EDATE", "EOMONTH"):
        return self.more_edate(name, args)
    if name in ("WORKDAY", "NETWORKDAYS"):
        return self.more_workday(name, args)
    if name == "YEARFRAC":
        return self.more_yearfrac(name, args)
    if name == "TEXT":
        return self.more_text(name, args)
    if name == "DOLLAR":
        return self.more_dollar(name, args)
    if name == "DATEVALUE":
        _arity(name, args, 1, 1)
        t = self.translate(args[0])
        if isinstance(t, TText):
            text = t.e
        elif isinstance(t, TDyn) and t.d.text is not None:
            text = t.d.text
        else:
            return TNum(null_num())
        text = bind(self.lets, text.str_("strip_chars", lit(NULL)))
        return TNum(self.date_value(text))
    if name in ("PMT", "PV", "FV"):
        return self.more_pmt(name, args)
    if name == "SLN":
        _arity(name, args, 3, 3)
        cost, salvage = self.number(args[0]), self.number(args[1])
        life = self.number(args[2])
        return TNum(divide(self.lets, cost.sub(salvage), life))
    if name == "NPV":
        return self.more_npv(args)
    if name in ("XNPV", "XIRR"):
        return self.more_xnpv(name, args)
    if name in ("CORREL", "PEARSON"):
        return self.more_correl(name, args)
    if name in ("MAXA", "MINA"):
        return self.more_maxa(name, args)
    if name in ("DSUM", "DCOUNT", "DAVERAGE", "DMAX", "DMIN", "DCOUNTA", "DPRODUCT"):
        return self.more_database(name, args)
    if name == "SUBTOTAL":
        return self.more_subtotal(args)
    if name == "PRODUCT":
        return self.more_product(args)
    if name == "IRR":
        return self.more_irr(name, args)
    if name in ("SUMSQ", "AVERAGEA"):
        return self.more_sumsq(name, args)
    if name == "TRIM":
        _arity(name, args, 1, 1)
        s = self.string(args[0])
        return TText(s.str_("strip_chars", lit(" ")).str_replace_all(lit(" {2,}"), lit(" "), literal=False))
    if name == "CHAR":
        _arity(name, args, 1, 1)
        n = self.number(args[0]).unary("floor")
        codes = _series("k", "f64", (float(c) for c in range(1, 256)))
        chars = _series("v", "str", (windows_1252(c) for c in range(1, 256)))
        return TText(full(n).replace_strict(lit(codes), lit(chars), null_text(), DataType.STRING))
    if name == "ADDRESS":
        return self.more_address(name, args)
    if name == "CELL":
        return self.more_cell(name, args)
    if name in ("NORMDIST", "NORM.DIST", "NORMSDIST", "NORM.S.DIST"):
        return self.more_normdist(name, args)
    if name in ("IPMT", "PPMT"):
        return self.more_ipmt(name, args)
    if name == "GROWTH":
        return self.more_growth(name, args)
    if name in ("PERCENTILE", "PERCENTILE.INC"):
        return self.more_percentile(name, args)
    if name in ("VDB", "DDB"):
        return self.more_vdb(name, args)
    if name == "DDE":
        raise Unsupported("live data link (DDE): the value comes from another program")
    if name in ("TODAY", "NOW", "RAND", "RANDBETWEEN", "RANDARRAY"):
        raise Unsupported(
            "volatile function: the value depends on the moment or on chance; it cannot be checked against the file"
        )
    if name == "TABLE":
        raise Unsupported("data table: each cell recalculates the model with another input")
    raise Unsupported(f"function {name}")


def more_match(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 3)
    # Left out: 1 (sorted); written but empty (`MATCH(x,r,)`): 0, exact.
    if len(args) < 3:
        mode = 1
    else:
        a = core(args[2])
        if isinstance(a, Missing):
            mode = 0
        else:
            if not self.is_fixed(a, 0):
                raise Unsupported("MATCH with a computed kind of match")
            v = self.fixed_number(a)
            if v is None:
                return TNum(null_num())
            mode = 1 if v > 0.0 else -1 if v < 0.0 else 0
    key = self.translate(args[0])
    b = self.table(args[1])
    if b is None:
        return TNum(null_num())
    self.kept(b)
    vertical = b.c1 == b.c2
    if not vertical and b.r1 != b.r2:
        return TNum(null_num())
    keys = self.line_keys(b, vertical, 1)
    key = key.bound(self.lets)
    key_error = bind(self.lets, key.is_error())
    pos = self.position(key, keys, mode)
    self.last_na = (key_error, pos.is_null())
    return TNum(pos)


def more_index(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 4)
    if len(args) == 4:
        raise Unsupported("INDEX with an area number")
    b = self.table(args[0])
    if b is None:
        return TNum(null_num())
    self.kept(b)
    h, w = b.r2 - b.r1 + 1, b.c2 - b.c1 + 1

    def given(k: int) -> Expr | None:
        if k < len(args) and not isinstance(core(args[k]), Missing):
            return self.number(args[k]).unary("floor")
        return None

    first = given(1)
    second = given(2)
    if first is not None and second is not None:
        row, column = first, second
    elif first is not None and second is None and h == 1:
        row, column = lit(1.0), first
    elif first is not None and second is None and w == 1:
        row, column = first, lit(1.0)
    elif first is None and second is not None and h == 1:
        row, column = lit(1.0), second
    else:
        raise Unsupported("INDEX of a whole row or column")
    # 0 asks for a whole row or column; in a cell that is the one in the formula's
    # own row or column (implicit intersection), if the block has it.
    if b.r1 <= self.row <= b.r2 or self.len > 1:
        own_row = col(ROW).cast(DataType.FLOAT64).sub(lit(b.r1 - 1.0))
    else:
        own_row = lit(math.nan)
    own_col = lit(float(self.run_col - b.c1 + 1)) if b.c1 <= self.run_col <= b.c2 else lit(math.nan)
    row = when(row.eq(lit(0.0)), own_row, row)
    column = when(column.eq(lit(0.0)), own_col, column)
    row, column = bind(self.lets, row), bind(self.lets, column)
    valid = (
        row.gt_eq(lit(1.0))
        .and_(row.lt_eq(lit(float(h))))
        .and_(column.gt_eq(lit(1.0)))
        .and_(column.lt_eq(lit(float(w))))
    )
    flat = row.sub(lit(1.0)).mul(lit(float(w))).add(column)
    entries = self.block_entries(b)
    return self.pick(flat, valid, entries)


def more_lookup(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 3)
    key = self.translate(args[0])
    b = self.table(args[1])
    if b is None:
        return TNum(null_num())
    h, w = b.r2 - b.r1 + 1, b.c2 - b.c1 + 1
    if len(args) > 2:
        rb = self.table(args[2])
        if rb is None:
            return TNum(null_num())
        if h != 1 and w != 1:
            raise Unsupported("LOOKUP in a table with a result vector")
        keys, result = self.line_keys(b, w == 1, 1), rb
    else:
        vertical = h >= w
        last = w if vertical else h
        keys = self.line_keys(b, vertical, 1)
        if vertical:
            rb = replace(b, c1=b.c1 + last - 1, c2=b.c1 + last - 1)
        else:
            rb = replace(b, r1=b.r1 + last - 1, r2=b.r1 + last - 1)
        result = rb
    pos = self.position(key, keys, 1)
    entries = self.block_entries(result)
    count = float((result.r2 - result.r1 + 1) * (result.c2 - result.c1 + 1))
    valid = pos.is_not_null().and_(pos.lt_eq(lit(count)))
    return self.pick(pos, valid, entries)


def more_row(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 0, 1)
    rows = name == "ROW"
    if not args:
        return TNum(col(ROW).cast(DataType.FLOAT64) if rows else lit(float(self.run_col)))
    a = core(args[0])
    if isinstance(a, Ref) and a.ref_kind is RefKind.CELL:
        r = parse_cell_ref(a.text)
        if r is None:
            raise Unsupported("reference form")
        if rows:
            if r.abs_row:
                return TNum(lit(float(r.row)))
            return TNum(col(ROW).cast(DataType.FLOAT64).add(lit(float(r.row) - float(self.row))))
        return TNum(lit(float(r.col)))
    b = self.table(a)
    if b is None:
        return TNum(null_num())
    return TNum(lit(float(b.r1 if rows else b.c1)))


def more_sumproduct(self: Context, args: Sequence[Fx]) -> T:
    if not args:
        raise Unsupported("SUMPRODUCT without arguments")
    lists: list[list[T]] = []
    for a in args:
        c = core(a)
        plain = isinstance(c, Ref | Name) or _is_range(c)
        if plain:
            lists.append(self.cells_of(a))
        else:
            # An expression over ranges, cell by cell (SUMPRODUCT takes arrays).
            lists.append([self.translate(element) for element in self.elements(a)])
    n = len(lists[0])
    if any(len(lst) != n for lst in lists):
        return TNum(null_num())
    total = lit(0.0)
    error: Expr | None = None
    for k in range(n):
        product = lit(1.0)
        for lst in lists:
            value, err = array_number(self.lets, lst[k])
            product = product.mul(value)
            error = err if error is None else error.or_(err)
        total = total.add(product)
    error_e = bind(self.lets, error if error is not None else lit(value=False))
    return TNum(when(error_e, null_num(), total))


def more_rank(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 3)
    x = self.number(args[0])
    b = self.table(args[1])
    if b is None:
        return TNum(null_num())
    self.not_own_cells(b)
    if len(args) > 2:
        a = args[2]
        if not self.is_fixed(a, 0):
            raise Unsupported("RANK with a computed order")
        v = self.fixed_number(a)
        ascending = v is not None and v != 0.0
    else:
        ascending = False
    values: list[float] = []
    for r in range(b.r1, b.r2 + 1):
        for c in range(b.c1, b.c2 + 1):
            num, text = self.entry(b.sheet, r, c)
            if num is not None and text is None:
                if math.isnan(num):
                    return TNum(null_num())
                values.append(num)
    values.sort()
    n = float(len(values))
    distinct = _dedup(values)
    x = bind(self.lets, full(x))
    ones = _series("o", "f64", [1.0] * len(distinct))
    member = x.replace_strict(lit(_series("v", "f64", distinct)), lit(ones), null_num(), DataType.FLOAT64)
    member = member.is_not_null()
    ordered = lit(_series("v", "f64", values))
    if ascending:
        rank = ordered.search_sorted(x, side="left", descending=False).cast(DataType.FLOAT64).add(lit(1.0))
    else:
        rank = lit(n).sub(ordered.search_sorted(x, side="right", descending=False).cast(DataType.FLOAT64)).add(lit(1.0))
    return TNum(when(member.fill_null(lit(value=False)), rank, null_num()))


def table_some(self: Context, a: Fx) -> bool:
    try:
        return self.table(a) is not None
    except Unsupported:
        return False


def more_counta(self: Context, args: Sequence[Fx]) -> T:
    count = lit(0.0)
    for a in args:
        c = core(a)
        fixed_kind = (
            _is_range(c)
            or isinstance(c, Name)
            or (isinstance(c, Ref) and c.ref_kind in (RefKind.COLUMNS, RefKind.ROWS))
        )
        if fixed_kind and self.is_fixed(a, 0) and self.table_some(a):
            # A fixed range: its cells that are not empty, counted now.
            b = self.table(a)
            if b is None:  # pragma: no cover - as just found
                raise AssertionError("unreachable")
            self.not_own_cells(b)
            cells = self.wb.cells

            def held_cell(i: int, cells: CellColumns = cells) -> bool:
                return cells.kind[i] != KIND_BLANK or cells.formula[i] is not None

            if (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1) <= 200_000:
                held = 0
                for r in range(b.r1, b.r2 + 1):
                    for cc in range(b.c1, b.c2 + 1):
                        i = self.peek((b.sheet, r - 1, cc - 1))
                        if i is not None and held_cell(i):
                            held += 1
            else:
                held = sum(
                    1
                    for i in range(len(cells.sheet))
                    if cells.sheet[i] == b.sheet
                    and b.r1 <= cells.row[i] + 1 <= b.r2
                    and b.c1 <= cells.col[i] + 1 <= b.c2
                    and held_cell(i)
                )
            count = count.add(lit(float(held)))
        elif isinstance(c, Ref | Name) or _is_range(c):
            for cell in self.cells_of(a):
                count = count.add(present(cell))
        else:
            count = count.add(lit(1.0))
    return TNum(count)


def more_edate(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 2)
    start = self.number(args[0]).unary("floor")
    start = bind(self.lets, start)
    months = self.number(args[1])
    months = bind(self.lets, whole(months))
    y, m, d = self.ymd(start)
    target = m.add(months)
    if name == "EOMONTH":
        days = days_from_civil(self.lets, y, target.add(lit(1.0)), lit(1.0)).sub(lit(1.0))
    else:
        first = days_from_civil(self.lets, y, target, lit(1.0))
        first = bind(self.lets, first)
        nxt = days_from_civil(self.lets, y, target.add(lit(1.0)), lit(1.0))
        length = nxt.sub(first)
        day = when(d.gt(length), length, d)
        days = first.add(day).sub(lit(1.0))
    serial = self.serial_of(days)
    serial = bind(self.lets, serial)
    return TNum(when(start.lt(lit(0.0)).or_(serial.lt(lit(0.0))), null_num(), serial))


def more_workday(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 3)
    holidays: list[float] = []
    if len(args) > 2:
        b = self.table(args[2])
        if b is None:
            return TNum(null_num())
        days: list[float] = []
        for r in range(b.r1, b.r2 + 1):
            for c in range(b.c1, b.c2 + 1):
                num, text = self.entry(b.sheet, r, c)
                if num is not None and text is None and math.isnan(num):
                    return TNum(null_num())
                if num is not None and text is None:
                    days.append(float(math.floor(num)))
                elif num is None and text is None:
                    pass
                else:
                    raise Unsupported("holiday that is text")
        # Only holidays on weekdays move anything.
        days = [d for d in days if weekday_index(d) < 5]
        days.sort()
        holidays = _dedup(days)
    start = self.number(args[0]).unary("floor")
    start = bind(self.lets, start)
    second = self.number(args[1])
    if name == "NETWORKDAYS":
        end = bind(self.lets, second.unary("floor"))
        lo = bind(self.lets, when(start.lt_eq(end), start, end))
        hi = bind(self.lets, when(start.lt_eq(end), end, start))
        count = weekdays_before(hi.add(lit(1.0))).sub(weekdays_before(lo))
        if holidays:
            h = lit(_series("h", "f64", holidays))
            count = count.sub(
                h.search_sorted(full(hi), side="right", descending=False)
                .cast(DataType.FLOAT64)
                .sub(h.search_sorted(full(lo), side="left", descending=False).cast(DataType.FLOAT64))
            )
        signed = when(start.lt_eq(end), count, lit(0.0).sub(count))
        return TNum(when(start.lt(lit(0.0)).or_(end.lt(lit(0.0))), null_num(), signed))
    n = bind(self.lets, whole(second))
    result = bind(self.lets, workday(start, n))
    if holidays:
        hs = lit(_series("h", "f64", holidays))

        def before(x: Expr, side: Literal["left", "right"]) -> Expr:
            return hs.search_sorted(full(x), side=side, descending=False).cast(DataType.FLOAT64)

        # Each round moves on past the holidays the last step went over.
        frm = start
        for _ in range(min(len(holidays), 60) + 1):
            forward = n.gt_eq(lit(0.0))
            passed = when(
                forward,
                before(result, "right").sub(before(frm, "right")),
                before(frm, "left").sub(before(result, "left")),
            )
            passed = bind(self.lets, passed)
            step = when(forward, passed, lit(0.0).sub(passed))
            frm = result
            result = bind(self.lets, workday(result, step))
    return TNum(when(start.lt(lit(0.0)).or_(result.lt(lit(0.0))), null_num(), result))


def more_yearfrac(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 3)
    if len(args) < 3:
        basis = 0
    elif self.is_fixed(args[2], 0):
        v = self.fixed_number(args[2])
        if v is None:
            return TNum(null_num())
        basis = _as_i64(v)
    else:
        raise Unsupported("YEARFRAC with a computed basis")
    a = self.number(args[0]).unary("floor")
    b = self.number(args[1]).unary("floor")
    a, b = bind(self.lets, a), bind(self.lets, b)
    s = bind(self.lets, when(a.lt_eq(b), a, b))
    e = bind(self.lets, when(a.lt_eq(b), b, a))
    if basis in (0, 4):
        y1, m1, d1 = self.ymd(s)
        y2, m2, d2 = self.ymd(e)
        if basis == 4:
            d1, d2 = when(d1.eq(lit(31.0)), lit(30.0), d1), when(d2.eq(lit(31.0)), lit(30.0), d2)
        else:

            def last_feb(y: Expr, m: Expr, d: Expr) -> Expr:
                march = days_from_civil(self.lets, y, lit(3.0), lit(1.0))
                feb = days_from_civil(self.lets, y, lit(2.0), lit(1.0))
                return m.eq(lit(2.0)).and_(d.eq(march.sub(feb)))

            f1 = last_feb(y1, m1, d1)
            f2 = last_feb(y2, m2, d2)
            f1, f2 = bind(self.lets, f1), bind(self.lets, f2)
            both31 = d1.eq(lit(31.0)).and_(d2.eq(lit(31.0)))
            nd1 = when(both31, lit(30.0),
                  when(d1.eq(lit(31.0)), lit(30.0),
                  when(d1.eq(lit(30.0)).and_(d2.eq(lit(31.0))), d1,
                  when(f1.and_(f2), lit(30.0),
                  when(f1, lit(30.0), d1)))))  # fmt: skip
            nd2 = when(both31, lit(30.0),
                  when(d1.eq(lit(31.0)), d2,
                  when(d1.eq(lit(30.0)).and_(d2.eq(lit(31.0))), lit(30.0),
                  when(f1.and_(f2), lit(30.0), d2))))  # fmt: skip
            d1, d2 = nd1, nd2
        value = y2.sub(y1).mul(lit(360.0)).add(m2.sub(m1).mul(lit(30.0))).add(d2.sub(d1)).div(lit(360.0))
    elif basis == 2:
        value = e.sub(s).div(lit(360.0))
    elif basis == 3:
        value = e.sub(s).div(lit(365.0))
    else:
        raise Unsupported(f"YEARFRAC basis {basis}")
    return TNum(when(a.lt(lit(0.0)).or_(b.lt(lit(0.0))), null_num(), value))


def more_text(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 2)
    f = core(args[1])
    if not isinstance(f, Str):
        raise Unsupported("TEXT with a computed format")
    fmt = unquote(f.text)
    value = self.translate(args[0]).bound(self.lets)
    original: Expr | None = None
    if isinstance(value, TText):
        original = value.e
    elif isinstance(value, TDyn) and value.d.text is not None:
        original = value.d.text
    x = bind(self.lets, value.num())
    numeric = "0" in fmt or "#" in fmt
    formatted = self.number_format(x, fmt) if numeric else self.date_text(x, fmt)
    dates = not numeric
    # Text that is no number stays as it is.
    result = when(x.is_null().and_(original.is_not_null()), original, formatted) if original is not None else formatted
    return TText(when(x.lt(lit(0.0)), null_text(), result) if dates else result)


def more_dollar(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 1, 2)
    if len(args) < 2:
        decimals = 2
    elif self.is_fixed(args[1], 0):
        v = self.fixed_number(args[1])
        if v is None:
            return TText(null_text())
        if not (math.isfinite(v) and 0 <= math.trunc(v) <= 15):
            raise Unsupported("DOLLAR with negative or many decimals")
        decimals = math.trunc(v)
    else:
        raise Unsupported("DOLLAR with computed decimals")
    x = self.number(args[0])
    pattern = "$#,##0" if decimals == 0 else f"$#,##0.{'0' * decimals}"
    shown = self.number_format(x.unary("abs"), pattern)
    rounded_zero = x.unary("abs").mul(lit(10.0**decimals)).add(lit(0.5)).unary("floor").eq(lit(0.0))
    return TText(when(x.lt(lit(0.0)).and_(rounded_zero.not_()), lit("(").add(shown).add(lit(")")), shown))


def more_pmt(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 3, 5)
    rate = self.number(args[0])
    n = self.number(args[1])
    third = self.number(args[2])
    fourth = lit(0.0) if _missing(args[3] if len(args) > 3 else None) else self.number(args[3])
    if _missing(args[4] if len(args) > 4 else None):
        kind = lit(0.0)
    else:
        k = self.number(args[4])
        kind = when(k.neq(lit(0.0)), lit(1.0), lit(0.0))
    growth = bind(self.lets, lit(1.0).add(rate).pow(n))
    zero = rate.eq(lit(0.0))
    if name == "PMT":
        # PMT of rate, nper, pv, fv and type.
        value = when(
            zero,
            lit(0.0).sub(third.add(fourth).div(n)),
            lit(0.0).sub(
                rate.mul(fourth.add(third.mul(growth))).div(lit(1.0).add(rate.mul(kind)).mul(growth.sub(lit(1.0))))
            ),
        )
    elif name == "PV":
        # PV of rate, nper, pmt, fv and type.
        value = when(
            zero,
            lit(0.0).sub(fourth.add(third.mul(n))),
            lit(0.0).sub(
                fourth.add(third.mul(lit(1.0).add(rate.mul(kind))).mul(growth.sub(lit(1.0))).div(rate)).div(growth)
            ),
        )
    else:
        # FV of rate, nper, pmt, pv and type.
        value = when(
            zero,
            lit(0.0).sub(fourth.add(third.mul(n))),
            lit(0.0).sub(
                fourth.mul(growth).add(third.mul(lit(1.0).add(rate.mul(kind))).mul(growth.sub(lit(1.0))).div(rate))
            ),
        )
    return TNum(when(value.is_finite(), value, null_num()))


def more_npv(self: Context, args: Sequence[Fx]) -> T:
    if len(args) < 2:
        raise Unsupported("NPV without values")
    rate = self.number(args[0])
    rate = bind(self.lets, rate)
    values: list[T] = []
    for a in args[1:]:
        values.extend(self.cells_of(a))
    total = lit(0.0)
    error = lit(value=False)
    position = lit(0.0)
    for v in values:
        # Empty cells and text are passed over; each number counts one period.
        counts = bind(self.lets, is_number(v).cast(DataType.FLOAT64))
        position = bind(self.lets, position.add(counts))
        number, err = array_number(self.lets, v)
        total = total.add(counts.mul(number).div(lit(1.0).add(rate).pow(position)))
        error = error.or_(err)
    return TNum(when(error.or_(rate.eq(lit(-1.0))), null_num(), total))


def more_xnpv(self: Context, name: str, args: Sequence[Fx]) -> T:
    rest: Fx | None
    if name == "XNPV":
        _arity(name, args, 3, 3)
        values_e, dates_e, rest = args[1], args[2], args[0]
    else:
        _arity(name, args, 2, 3)
        values_e, dates_e, rest = args[0], args[1], (args[2] if len(args) > 2 else None)
    values = self.cells_of(values_e)
    dates = self.cells_of(dates_e)
    if len(values) != len(dates) or not values:
        return TNum(null_num())
    error = lit(value=False)
    v: list[Expr] = []
    d: list[Expr] = []
    for x, t in zip(values, dates, strict=True):
        xn, xe = bind(self.lets, x.num()), x.is_error()
        tn = t.num()
        tn = bind(self.lets, tn.unary("floor"))
        error = error.or_(xe).or_(xn.is_null()).or_(tn.is_null()).or_(t.is_error())
        v.append(xn)
        d.append(tn)
    error = bind(self.lets, error)
    spans = [t.sub(d[0]).div(lit(365.0)) for t in d]
    span = [bind(self.lets, s) for s in spans]

    def npv(lets: Lets, r: Expr) -> tuple[Expr, Expr]:
        r = bind(lets, r)
        f, g = lit(0.0), lit(0.0)
        for x, t in zip(v, span, strict=True):
            disc = lit(1.0).add(r).pow(lit(0.0).sub(t))
            f = f.add(x.mul(disc))
            g = g.sub(t.mul(x).mul(disc).div(lit(1.0).add(r)))
        return bind(lets, f), bind(lets, g)

    if name == "XNPV":
        if rest is None:  # pragma: no cover - XNPV has three arguments: the rate is always there
            raise Unsupported("XNPV without a rate")
        rate = self.number(rest)
        f, _ = npv(self.lets, rate)
        return TNum(when(error.or_(rate.lt_eq(lit(-1.0))), null_num(), f))
    # Newton's method from the guess (0.1), as Excel; no settling is #NUM!.
    r = self.number(rest) if rest is not None else lit(0.1)
    last = r
    for _ in range(60):
        f, g = npv(self.lets, r)
        last = bind(self.lets, r)
        r = bind(self.lets, last.sub(f.div(g)))
    settled = r.sub(last).unary("abs").lt(lit(1e-9).mul(r.unary("abs").add(lit(1e-9))))
    return TNum(when(error.or_(settled.not_().fill_null(lit(value=True))).or_(r.is_finite().not_()), null_num(), r))


def more_correl(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 2)
    xs, ys = self.cells_of(args[0]), self.cells_of(args[1])
    if len(xs) != len(ys):
        return TNum(null_num())
    pairs: list[tuple[Expr, Expr, Expr]] = []
    error = lit(value=False)
    for x, y in zip(xs, ys, strict=True):
        both = bind(self.lets, is_number(x).and_(is_number(y)))
        error = error.or_(x.is_error()).or_(y.is_error())
        xv = bind(self.lets, when(both, x.num(), lit(0.0)))
        yv = bind(self.lets, when(both, y.num(), lit(0.0)))
        pairs.append((both.cast(DataType.FLOAT64), xv, yv))

    def fold(k: int) -> Expr:
        acc = lit(0.0)
        for p in pairs:
            acc = acc.add(p[k])
        return acc

    n = bind(self.lets, fold(0))
    mx = bind(self.lets, fold(1).div(n))
    my = bind(self.lets, fold(2).div(n))
    sxy, sxx, syy = lit(0.0), lit(0.0), lit(0.0)
    for m, xv, yv in pairs:
        dx, dy = xv.sub(mx).mul(m), yv.sub(my).mul(m)
        sxy = sxy.add(dx.mul(dy))
        sxx = sxx.add(dx.mul(dx))
        syy = syy.add(dy.mul(dy))
    denominator = bind(self.lets, sxx.mul(syy).pow(lit(0.5)))
    bad = error.or_(denominator.eq(lit(0.0))).or_(n.lt(lit(1.0)))
    return TNum(when(bad, null_num(), sxy.div(denominator)))


def more_maxa(self: Context, name: str, args: Sequence[Fx]) -> T:
    items: list[Expr] = []
    for a in args:
        for cell in self.cells_of(a):
            if isinstance(cell, TDyn):
                d = cell.d
                text = d.text.is_not_null() if d.text is not None else lit(value=False)
                value = when(text, lit(0.0), d.num)
            elif isinstance(cell, TText):
                value = lit(0.0)
            else:
                value = cell.num()
            items.append(value)
    if not items:
        raise Unsupported(f"{name} without arguments")
    error = lit(value=False)
    for x in items:
        error = error.or_(x.is_nan().fill_null(lit(value=False)))
    try:
        combined = max_horizontal(items) if name == "MAXA" else min_horizontal(items)
    except ValueError as x:  # pragma: no cover - items is not empty (checked above)
        raise Unsupported(str(x)) from x
    return TNum(when(error, null_num(), combined.fill_null(lit(0.0))))


def more_database(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 3, 3)
    db = self.table(args[0])
    if db is None:
        return TNum(null_num())
    criteria = self.table(args[2])
    if criteria is None:
        return TNum(null_num())
    self.not_own_cells(db)
    self.not_own_cells(criteria)
    rows = self.database_rows(db, criteria)
    if rows is None:
        return TNum(null_num())
    # Per field (column of the database): the result over the rows that meet the criteria.
    by_index: list[tuple[float, float | None]] = []
    by_header: list[tuple[str, float | None]] = []
    for c in range(db.c1, db.c2 + 1):
        numbers: list[float] = []
        count = 0.0
        error = False
        for r in rows:
            num, text = self.entry(db.sheet, r, c)
            if num is not None and text is None and math.isnan(num):
                error = True
            elif num is not None and text is None:
                numbers.append(num)
                count += 1.0
            elif num is None and text is not None:
                count += 1.0
        value: float | None = None
        if name == "DSUM" and not error:
            value = _sum(numbers)
        elif name == "DCOUNT":
            value = float(len(numbers))
        elif name == "DCOUNTA":
            value = count
        elif name == "DAVERAGE" and not error and numbers:
            value = _sum(numbers) / len(numbers)
        elif name == "DMAX" and not error:
            top = -math.inf
            for x in numbers:
                top = _fmax(top, x)
            value = top if math.isfinite(top) else 0.0
        elif name == "DMIN" and not error:
            low = math.inf
            for x in numbers:
                low = _fmin(low, x)
            value = low if math.isfinite(low) else 0.0
        elif name == "DPRODUCT" and not error:
            value = 0.0 if not numbers else _product(numbers)
        by_index.append((float(c - db.c1 + 1), value))
        k = self.key(db.sheet, db.r1, c)
        if k.kind == "text" and not any(h == k.text for h, _ in by_header):
            by_header.append((k.text, value))
    field = self.translate(args[1]).bound(self.lets)
    fn_, ft = _kinds(field, "database field that is a truth value")
    result = null_num()
    if fn_ is not None:
        keys = _series("k", "f64", (x[0] for x in by_index))
        vals = _series("v", "f64", (x[1] for x in by_index))
        looked = full(fn_.unary("floor")).replace_strict(lit(keys), lit(vals), null_num(), DataType.FLOAT64)
        result = when(fn_.is_not_null(), looked, result)
    if ft is not None and by_header:
        keys = _series("k", "str", (x[0] for x in by_header))
        vals = _series("v", "f64", (x[1] for x in by_header))
        looked = full(ft.str_("to_lowercase").str_("strip_chars", lit(NULL))).replace_strict(
            lit(keys), lit(vals), null_num(), DataType.FLOAT64
        )
        result = when(ft.is_not_null(), looked, result)
    return TNum(bind(self.lets, result))


def more_subtotal(self: Context, args: Sequence[Fx]) -> T:
    if len(args) < 2:
        raise Unsupported("SUBTOTAL without values")
    if not self.is_fixed(args[0], 0):
        raise Unsupported("SUBTOTAL with a computed function number")
    v = self.fixed_number(args[0])
    code = None if v is None else _as_i64(v)
    functions = {1: "AVERAGE", 2: "COUNT", 3: "COUNTA", 4: "MAX", 5: "MIN", 6: "PRODUCT", 7: "STDEV",
                 8: "STDEVP", 9: "SUM", 10: "VAR", 11: "VARP"}  # fmt: skip
    if code is not None and 101 <= code <= 111:
        raise Unsupported("SUBTOTAL that leaves out hidden rows")
    if code is None or code not in functions:
        return TNum(null_num())
    function = functions[code]
    # SUBTOTAL leaves out rows a filter hides (with every function number);
    # which hidden rows a filter hid the file does not say: refuse them all.
    for a in args[1:]:
        t = self.table(a)
        sheet, span = (t.sheet, (t.r1, t.r2)) if t is not None else (self.sheet, None)
        hidden = 0 <= sheet < len(self.wb.sheets) and any(
            r.hidden and (span is None or (r.row + 1 >= span[0] and r.row < span[1]))
            for r in self.wb.sheets[sheet].rows
        )
        if hidden:
            raise Unsupported("SUBTOTAL over hidden rows (a filter leaves them out)")
    # SUBTOTAL passes over cells that hold SUBTOTAL themselves: a fixed range
    # with such cells is taken as its other cells one by one.
    refs: list[Fx] = []
    for a in args[1:]:
        if not self.holds_subtotal(a):
            refs.append(a)
            continue
        b = self.table(a)
        if b is None:  # pragma: no cover - `table` found every argument above (hidden rows), as a block
            raise Unsupported("SUBTOTAL over cells that hold SUBTOTAL")
        # The stretches of each column between SUBTOTAL cells, as ranges.
        sheet_name = "'" + self.wb.sheets[b.sheet].name.replace("'", "''") + "'!"

        def cell(c: int, r: int) -> Ref:
            return Ref(prefix=None, ref_kind=RefKind.CELL, text=f"${col_name(c)}${r}")

        def stretch(c: int, frm: int, to: int, sheet_name: str = sheet_name) -> Fx:
            text = cell(c, frm).text
            lhs = Ref(prefix=sheet_name, ref_kind=RefKind.CELL, text=text)
            return Binary(op=BinaryOp.RANGE, op_text=":", lhs=lhs, rhs=cell(c, to))

        before = len(refs)
        for c in range(b.c1, b.c2 + 1):
            start: int | None = None
            for r in range(b.r1, b.r2 + 2):
                if r > b.r2:
                    skip = True
                else:
                    i = self.peek((b.sheet, r - 1, c - 1))
                    f = None if i is None else self.wb.cells.formula[i]
                    skip = f is not None and "SUBTOTAL(" in _ascii_upper(f)
                if not skip and start is None:
                    start = r
                elif skip and start is not None:
                    refs.append(stretch(c, start, r - 1))
                    start = None
        if len(refs) - before > 5_000:
            raise Unsupported("SUBTOTAL over a large range with SUBTOTAL cells")
    if not refs:
        return TNum(lit(0.0))
    inner = Call(name=function, args=tuple(refs))
    return self.translate(inner)


def more_product(self: Context, args: Sequence[Fx]) -> T:
    product = lit(1.0)
    error = lit(value=False)
    found = lit(value=False)
    for a in args:
        for cell in self.cells_of(a):
            n = is_number(cell)
            n = bind(self.lets, n)
            error = error.or_(cell.is_error())
            product = product.mul(when(n, cell.num(), lit(1.0)))
            found = found.or_(n)
    return TNum(when(error, null_num(), when(found, product, lit(0.0))))


def more_irr(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 1, 2)
    values = self.cells_of(args[0])
    v: list[tuple[Expr, Expr]] = []
    error = lit(value=False)
    for x in values:
        error = error.or_(x.is_error())
        n = bind(self.lets, is_number(x))
        value = bind(self.lets, when(n, x.num(), lit(0.0)))
        v.append((n, value))
    # Periods count numbers only.
    periods: list[Expr] = []
    t = lit(0.0)
    for n, _ in v:
        periods.append(t)
        t = bind(self.lets, t.add(n.cast(DataType.FLOAT64)))
    r = self.number(args[1]) if len(args) > 1 else lit(0.1)
    last = r
    for _ in range(60):
        rr = bind(self.lets, r)
        f, g = lit(0.0), lit(0.0)
        for (n, xv), p in zip(v, periods, strict=True):
            disc = lit(1.0).add(rr).pow(lit(0.0).sub(p))
            xx = when(n, xv, lit(0.0))
            f = f.add(xx.mul(disc))
            g = g.sub(p.mul(xx).mul(disc).div(lit(1.0).add(rr)))
        last = rr
        r = bind(self.lets, rr.sub(f.div(g)))
    settled = r.sub(last).unary("abs").lt(lit(1e-9).mul(r.unary("abs").add(lit(1e-9))))
    return TNum(when(error.or_(settled.not_().fill_null(lit(value=True))).or_(r.is_finite().not_()), null_num(), r))


def more_sumsq(self: Context, name: str, args: Sequence[Fx]) -> T:
    total = lit(0.0)
    count = lit(0.0)
    error = lit(value=False)
    for a in args:
        c = core(a)
        reference = isinstance(c, Ref | Name) or _is_range(c)
        for cell in self.cells_of(a):
            error = error.or_(cell.is_error())
            if name == "SUMSQ":
                n = bind(self.lets, is_number(cell))
                v = when(n, cell.num(), lit(0.0))
                total = total.add(v.mul(v))
            else:
                # AVERAGEA: text in a reference counts as 0, empty cells not at all.
                if isinstance(cell, TDyn):
                    d = cell.d
                    text = d.text.is_not_null() if d.text is not None else lit(value=False)
                    n = bind(self.lets, is_number(cell))
                    value, counts = when(n, d.num, lit(0.0)), n.or_(text).cast(DataType.FLOAT64)
                elif isinstance(cell, TText) and reference:
                    value, counts = lit(0.0), lit(1.0)
                else:
                    value, counts = cell.num(), lit(1.0)
                total = total.add(value)
                count = count.add(counts)
    result = total if name == "SUMSQ" else divide(self.lets, total, count)
    return TNum(when(error, null_num(), result))


def more_address(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 5)
    row = self.number(args[0]).unary("floor")
    column = self.number(args[1]).unary("floor")
    if _missing(args[2] if len(args) > 2 else None):
        kind = 1
    else:
        a = core(args[2])
        if not self.is_fixed(a, 0):
            raise Unsupported("ADDRESS with a computed kind")
        v = self.fixed_number(a)
        kind = 0 if v is None else _as_i64(v)
    if len(args) > 3 and not isinstance(core(args[3]), Missing):
        a = args[3]
        if not self.is_fixed(a, 0):
            raise Unsupported("ADDRESS in R1C1 form")
        v = self.fixed_number(a)
        if v is not None and v == 0.0:
            raise Unsupported("ADDRESS in R1C1 form")
    if not 1 <= kind <= 4:
        return TText(null_text())
    row, column = bind(self.lets, row), bind(self.lets, column)
    numbers = _series("k", "f64", (float(c) for c in range(1, 16_385)))
    names = _series("v", "str", (col_name(c) for c in range(1, 16_385)))
    letters = full(column).replace_strict(lit(numbers), lit(names), null_text(), DataType.STRING)

    def dollar(on: bool) -> Expr:  # noqa: FBT001
        return lit("$" if on else "")

    text = (
        dollar(kind in (1, 3)).add(letters).add(dollar(kind <= 2)).add(row.cast(DataType.INT64).cast(DataType.STRING))
    )
    if len(args) > 4 and not isinstance(core(args[4]), Missing):
        sheet = self.string(args[4])
        quoted = when(
            sheet.str_contains(lit(r"[^A-Za-z0-9_.]"), strict=False),
            lit("'").add(sheet.str_replace_all(lit("'"), lit("''"), literal=True)).add(lit("'")),
            sheet,
        )
        text = quoted.add(lit("!")).add(text)
    valid = (
        row.gt_eq(lit(1.0))
        .and_(row.lt_eq(lit(1_048_576.0)))
        .and_(column.gt_eq(lit(1.0)))
        .and_(column.lt_eq(lit(16_384.0)))
    )
    return TText(when(valid, text, null_text()))


def more_cell(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 1, 2)
    a0 = core(args[0])
    if not isinstance(a0, Str):
        raise Unsupported("CELL with a computed kind of information")
    info = _ascii_lower(unquote(a0.text))
    if len(args) < 2:
        raise Unsupported("CELL about the cell last changed")
    r = args[1]
    rc = core(r)
    if not (isinstance(rc, Ref) and rc.ref_kind is RefKind.CELL):
        raise Unsupported("CELL of a range")
    c = parse_cell_ref(rc.text)
    if c is None:  # pragma: no cover - the parser makes a cell reference only of a valid cell
        raise Unsupported("reference form")
    if c.abs_row:
        rows = lit(float(c.row))
    else:
        rows = col(ROW).cast(DataType.FLOAT64).add(lit(float(c.row) - float(self.row)))
    cols = c.col
    if info == "col":
        return TNum(lit(float(cols)))
    if info == "row":
        return TNum(rows)
    if info == "address" and rc.prefix is not None:
        # On another sheet the address names the workbook file too.
        raise Unsupported('CELL("address") of another sheet names the file')
    if info == "address":
        return TText(lit(f"${col_name(cols)}$").add(rows.cast(DataType.INT64).cast(DataType.STRING)))
    if info == "contents":
        return self.translate(r)
    if info == "filename":
        raise Unsupported('CELL("filename"): the value is where the file was stored')
    raise Unsupported(f'CELL("{info}")')


def more_normdist(self: Context, name: str, args: Sequence[Fx]) -> T:
    standard = name.startswith(("NORMS", "NORM.S"))
    if standard:
        _arity(name, args, 1, 2)
        if len(args) < 2:
            cumulative = True
        elif self.is_fixed(args[1], 0):
            v = self.fixed_number(args[1])
            cumulative = v is not None and v != 0.0
        else:
            raise Unsupported("NORMSDIST with a computed kind")
        x, mean, sd = self.number(args[0]), lit(0.0), lit(1.0)
    else:
        _arity(name, args, 4, 4)
        a = core(args[3])
        if isinstance(a, Bool):
            cumulative = _eq_ignore_ascii_case(a.text, "TRUE")
        elif isinstance(a, Call) and not a.args:
            cumulative = _eq_ignore_ascii_case(a.name, "TRUE")
        elif self.is_fixed(a, 0):
            v = self.fixed_number(a)
            cumulative = v is not None and v != 0.0
        else:
            raise Unsupported("NORMDIST with a computed kind")
        x = self.number(args[0])
        mean = self.number(args[1])
        sd = self.number(args[2])
    sd = bind(self.lets, sd)
    z = bind(self.lets, x.sub(mean).div(sd))
    if cumulative:
        value = self.normal_cdf(z)
    else:
        value = lit(0.0).sub(z.mul(z).div(lit(2.0))).unary("exp").div(sd.mul(lit(math.sqrt(2.0 * math.pi))))
    return TNum(when(sd.lt_eq(lit(0.0)), null_num(), value))


def more_ipmt(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 4, 6)
    rate = self.number(args[0])
    per = self.number(args[1])
    n = self.number(args[2])
    pv = self.number(args[3])
    fv = lit(0.0) if _missing(args[4] if len(args) > 4 else None) else self.number(args[4])
    if _missing(args[5] if len(args) > 5 else None):
        kind = lit(0.0)
    else:
        k = self.number(args[5])
        kind = when(k.neq(lit(0.0)), lit(1.0), lit(0.0))
    rate = bind(self.lets, rate)
    per = bind(self.lets, per)
    n = bind(self.lets, n)
    pv = bind(self.lets, pv)
    fv = bind(self.lets, fv)
    kind = bind(self.lets, kind)

    def growth(k: Expr) -> Expr:
        return lit(1.0).add(rate).pow(k)

    pmt = bind(
        self.lets,
        when(
            rate.eq(lit(0.0)),
            lit(0.0).sub(pv.add(fv).div(n)),
            lit(0.0).sub(
                rate.mul(fv.add(pv.mul(growth(n)))).div(lit(1.0).add(rate.mul(kind)).mul(growth(n).sub(lit(1.0))))
            ),
        ),
    )

    # The balance after k periods (FV of the loan so far).
    def balance(k: Expr, t: Expr) -> Expr:
        return lit(0.0).sub(
            pv.mul(growth(k)).add(pmt.mul(lit(1.0).add(rate.mul(t))).mul(growth(k).sub(lit(1.0))).div(rate))
        )

    interest = when(
        kind.eq(lit(0.0)),
        balance(per.sub(lit(1.0)), lit(0.0)).mul(rate),
        when(per.eq(lit(1.0)), lit(0.0), balance(per.sub(lit(2.0)), lit(1.0)).sub(pmt).mul(rate)),
    )
    interest = bind(self.lets, when(rate.eq(lit(0.0)), lit(0.0), interest))
    value = interest if name == "IPMT" else pmt.sub(interest)
    bad = per.lt(lit(1.0)).or_(per.gt(n))
    return TNum(when(bad, null_num(), value))


def more_growth(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 1, 3)
    ys = self.cells_of(args[0])
    if len(args) > 1 and not isinstance(core(args[1]), Missing):
        xs = self.cells_of(args[1])
    else:
        xs = [TNum(lit(float(k))) for k in range(1, len(ys) + 1)]
    if len(xs) != len(ys) or not ys:
        return TNum(null_num())
    if len(args) < 3:
        raise Unsupported("GROWTH without new x")
    new_x = self.number(args[2])
    error = lit(value=False)
    pts: list[tuple[Expr, Expr]] = []
    for x, y in zip(xs, ys, strict=True):
        error = error.or_(x.is_error()).or_(y.is_error()).or_(is_number(x).not_()).or_(is_number(y).not_())
        yv = bind(self.lets, y.num())
        error = error.or_(yv.lt_eq(lit(0.0)))
        ly = bind(self.lets, when(yv.gt(lit(0.0)), yv.log(lit(math.e)), lit(0.0)))
        pts.append((bind(self.lets, x.num()), ly))
    n = float(len(pts))
    sx = lit(0.0)
    for p in pts:
        sx = sx.add(p[0])
    mx = bind(self.lets, sx.div(lit(n)))
    sy = lit(0.0)
    for p in pts:
        sy = sy.add(p[1])
    my = bind(self.lets, sy.div(lit(n)))
    sxy, sxx = lit(0.0), lit(0.0)
    for xv, ly in pts:
        dx = xv.sub(mx)
        sxy = sxy.add(dx.mul(ly.sub(my)))
        sxx = sxx.add(dx.mul(dx))
    slope = bind(self.lets, sxy.div(sxx))
    value = my.sub(slope.mul(mx)).add(slope.mul(new_x)).unary("exp")
    return TNum(when(error.fill_null(lit(value=True)), null_num(), value))


def more_percentile(self: Context, name: str, args: Sequence[Fx]) -> T:
    _arity(name, args, 2, 2)
    b = self.table(args[0])
    if b is None:
        return TNum(null_num())
    self.not_own_cells(b)
    values: list[float] = []
    for r in range(b.r1, b.r2 + 1):
        for c in range(b.c1, b.c2 + 1):
            num, text = self.entry(b.sheet, r, c)
            if num is not None and text is None and math.isnan(num):
                return TNum(null_num())
            if num is not None and text is None:
                values.append(num)
    if not values:
        return TNum(null_num())
    values.sort()
    k = self.number(args[1])
    k = bind(self.lets, k)
    h = bind(self.lets, k.mul(lit(len(values) - 1.0)))
    i = bind(self.lets, h.unary("floor"))
    idx = [float(v) for v in range(len(values))]
    nxt = [values[min(v + 1, len(values) - 1)] for v in range(len(values))]
    at = full(i).replace_strict(lit(_series("i", "f64", idx)), lit(_series("v", "f64", values)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501
    after = full(i).replace_strict(lit(_series("i", "f64", idx)), lit(_series("w", "f64", nxt)), null_num(), DataType.FLOAT64)  # fmt: skip  # noqa: E501
    at = bind(self.lets, at)
    value = at.add(h.sub(i).mul(after.sub(at)))
    return TNum(when(k.lt(lit(0.0)).or_(k.gt(lit(1.0))), null_num(), value))


def more_vdb(self: Context, name: str, args: Sequence[Fx]) -> T:
    # Worked out at translation from fixed arguments (in a single cell every
    # reference is fixed): the method loops over periods.
    _arity(name, args, 5 if name == "VDB" else 4, 7 if name == "VDB" else 5)
    v: list[float | None] = []
    for a in args:
        if isinstance(core(a), Missing):
            v.append(None)
            continue
        if not self.is_fixed(a, 0):
            raise Unsupported(f"{name} with arguments that change with the row")
        x = self.fixed_number(a)
        if x is None:
            return TNum(null_num())
        v.append(x)

    def get(k: int, d: float) -> float:
        x = v[k] if k < len(v) else None
        return d if x is None else x

    if name == "DDB":
        value = ddb(get(0, 0.0), get(1, 0.0), get(2, 0.0), get(3, 0.0), get(4, 2.0))
    else:
        value = vdb(get(0, 0.0), get(1, 0.0), get(2, 0.0), get(3, 0.0), get(4, 0.0), get(5, 2.0),
                    no_switch=get(6, 0.0) != 0.0)  # fmt: skip
    return TNum(lit(value) if value is not None else null_num())


def cells_of(self: Context, e: Fx) -> list[T]:
    """The cells of a reference, one translated value per cell, row by row."""
    # Read as values that go into the translation: the cells are constants, noted as read.
    was = self.param
    self.param = False
    try:
        return self.cells_of_in(e)
    finally:
        self.param = was


def cells_of_in(self: Context, e: Fx) -> list[T]:
    """`cells_of`, with the cells read as constants."""
    self.baked |= BAKED_BLOCK
    c = core(e)
    if isinstance(c, Binary) and c.op is BinaryOp.RANGE:
        lhs, rhs = core(c.lhs), core(c.rhs)
        if _cell_ref(lhs) and _cell_ref(rhs) and isinstance(rhs, Ref) and rhs.prefix is None:
            assert isinstance(lhs, Ref)  # noqa: S101 - narrowed above
            sheet = self.sheet_of(lhs.prefix)
            p, q = parse_cell_ref(lhs.text), parse_cell_ref(rhs.text)
            if p is None or q is None:  # pragma: no cover - the parser makes cell references only of valid cells
                raise Unsupported("range form")
            if p.abs_row != q.abs_row:
                raise Unsupported("range fixed at one end in an array function")
            r1, r2, c1, c2 = min(p.row, q.row), max(p.row, q.row), min(p.col, q.col), max(p.col, q.col)
            if (r2 - r1 + 1) * (c2 - c1 + 1) > 2_000:
                raise Unsupported("large range in an array function")
            if p.abs_row:
                self.not_own_cells(Block(sheet, r1, r2, c1, c2))
            return [
                self.constant(sheet, r, cc) if p.abs_row else TDyn(self.column(sheet, cc, r - self.row))
                for r in range(r1, r2 + 1)
                for cc in range(c1, c2 + 1)
            ]
    if isinstance(c, Ref) and c.ref_kind is RefKind.CELL:
        return [self.translate(e)]
    if isinstance(c, Name | Ref | Error) or (isinstance(c, Binary) and c.op is BinaryOp.RANGE):
        b = self.table(e)
        if b is None:
            return [TNum(null_num())]
        if (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1) > 2_000:
            raise Unsupported("large range in an array function")
        self.not_own_cells(b)
        return [self.constant(b.sheet, r, cc) for r in range(b.r1, b.r2 + 1) for cc in range(b.c1, b.c2 + 1)]
    # resolve() has already made every OFFSET whose block is fixed (or nowhere) that block (or #REF!);
    # for the others table() raises. Kept as in Rust.
    if isinstance(c, Call) and _eq_ignore_ascii_case(c.name, "OFFSET"):  # pragma: no cover - see above
        b = self.table(e)
        if b is None:
            return [TNum(null_num())]
        return [self.constant(b.sheet, r, cc) for r in range(b.r1, b.r2 + 1) for cc in range(b.c1, b.c2 + 1)]
    return [self.translate(e)]


def holds_subtotal(self: Context, e: Fx) -> bool:
    """Whether the cells of a reference (over all the run's rows) hold a SUBTOTAL formula."""
    c = core(e)
    blocks: list[Block]
    if isinstance(c, Binary) and c.op is BinaryOp.RANGE and _cell_ref(core(c.lhs)) and _cell_ref(core(c.rhs)):
        lhs, rhs = core(c.lhs), core(c.rhs)
        assert isinstance(lhs, Ref) and isinstance(rhs, Ref)  # noqa: PT018, S101 - narrowed above
        sheet = self.sheet_of(lhs.prefix)
        p, q = parse_cell_ref(lhs.text), parse_cell_ref(rhs.text)
        if p is None or q is None:
            raise Unsupported("range form")
        r1, r2 = min(p.row, q.row), max(p.row, q.row)
        if not p.abs_row or not q.abs_row:
            r2 += self.len - 1
        r1 = max(r1, 1)
        blocks = [Block(sheet, r1, r2, min(p.col, q.col), max(p.col, q.col))]
    elif isinstance(c, Ref) and c.ref_kind is RefKind.CELL:
        return False
    else:
        b = self.table(e)
        if b is None:
            return False
        blocks = [b]
    for b in blocks:
        if (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1) > 4_000_000:
            raise Unsupported("very large range")
        for r in range(b.r1, b.r2 + 1):
            for cc in range(b.c1, b.c2 + 1):
                i = self.peek((b.sheet, r - 1, cc - 1))
                if i is not None:
                    f = self.wb.cells.formula[i]
                    if f is not None and "SUBTOTAL(" in _ascii_upper(f):
                        return True
    return False


def not_own_cells(self: Context, b: Block) -> None:
    """A fixed block must not hold the run's own cells: their stored values are what is to be computed."""
    first, last = self.row, self.row + self.len - 1
    if b.sheet == self.sheet and b.c1 <= self.run_col <= b.c2 and b.r1 <= last and first <= b.r2:
        raise Unsupported("fixed range that holds the formula's own cells")


def ymd(self: Context, serial: Expr) -> tuple[Expr, Expr, Expr]:
    """Year, month and day of a serial day number (from 1 March 1900 on)."""
    # Excel's own calendar: serial 0 is the 0th of January 1900, serial 60 the
    # 29th of February 1900, which never was.
    days, zero, leap = self.serial_days(serial)
    days = bind(self.lets, days)
    zero, leap = bind(self.lets, zero), bind(self.lets, leap)
    y, m, d = civil(self.lets, days)

    def pick(z: float, lp: float, v: Expr) -> Expr:
        return when(zero, lit(z), when(leap, lit(lp), v))

    return pick(1900.0, 1900.0, y), pick(1.0, 2.0, m), pick(0.0, 29.0, d)


def serial_of(self: Context, days: Expr) -> Expr:
    """The serial day number of a day count since 1970-01-01 (from 1 March 1900 on)."""
    if self.wb.date1904:
        return days.add(lit(24_107.0))
    # Up to 28 February 1900 Excel's count is one behind.
    return when(days.lt(lit(-25_508.0)), days.add(lit(25_568.0)), days.add(lit(25_569.0)))


def date_text(self: Context, x: Expr, fmt: str) -> Expr:
    """A date written out by a format such as `mm/dd/yyyy` or `ddd`."""
    lower = _ascii_lower(fmt)
    if any(c in lower for c in '0#?@["\\;%.ea') or not lower:
        raise Unsupported("TEXT with a format other than a date")
    # The value to the second (as Excel shows it), then day and time of day.
    seconds = bind(self.lets, x.mul(lit(86_400.0)).add(lit(0.5)).unary("floor"))
    serial = bind(self.lets, seconds.div(lit(86_400.0)).unary("floor"))
    of_day = bind(self.lets, seconds.sub(serial.mul(lit(86_400.0))))
    hour = bind(self.lets, of_day.div(lit(3600.0)).unary("floor"))
    minute = bind(self.lets, of_day.sub(hour.mul(lit(3600.0))).div(lit(60.0)).unary("floor"))
    second = bind(self.lets, of_day.sub(hour.mul(lit(3600.0))).sub(minute.mul(lit(60.0))))
    y, m, d = self.ymd(serial)
    y, m, d = bind(self.lets, y), bind(self.lets, m), bind(self.lets, d)
    weekday = bind(
        self.lets,
        serial.sub(lit(1.0))
        .sub(serial.sub(lit(1.0)).div(lit(7.0)).unary("floor").mul(lit(7.0)))
        .add(lit(5.0 if self.wb.date1904 else 0.0)),
    )
    weekday = bind(self.lets, weekday.sub(weekday.div(lit(7.0)).unary("floor").mul(lit(7.0))))

    def int_text(e: Expr) -> Expr:
        return e.cast(DataType.INT64).cast(DataType.STRING)

    def two(e: Expr) -> Expr:
        return when(e.lt(lit(10.0)), lit("0").add(int_text(e)), int_text(e))

    def names(e: Expr, items: Sequence[str], *, short: bool, start: float) -> Expr:
        keys = _series("k", "f64", (i + start for i in range(len(items))))
        values = _series("v", "str", (n[:3] if short else n for n in items))
        return full(e).replace_strict(lit(keys), lit(values), null_text(), DataType.STRING)

    out: Expr | None = None
    chars = list(lower)
    original = list(fmt)
    i = 0
    # m right after h (or before s) is minutes.
    after_hour = False

    def minutes_follow(frm: int) -> bool:
        return next((ch for ch in chars[frm:] if ch.isalpha()), None) == "s"

    while i < len(chars):
        c = chars[i]
        n = 1
        while i + n < len(chars) and chars[i + n] == c:
            n += 1
        minutes = c == "m" and (after_hour or minutes_follow(i + n))
        if c.isalpha():
            after_hour = c == "h"
        if c == "m" and n == 1 and minutes:
            piece = int_text(minute)
        elif c == "m" and n == 2 and minutes:
            piece = two(minute)
        elif c == "h" and n == 1:
            piece = int_text(hour)
        elif c == "h":
            piece = two(hour)
        elif c == "s" and n == 1:
            piece = int_text(second)
        elif c == "s":
            piece = two(second)
        elif c == "m" and n == 1:
            piece = int_text(m)
        elif c == "m" and n == 2:
            piece = two(m)
        elif c == "m" and n == 3:
            piece = names(m, MONTH_NAMES, short=True, start=1.0)
        elif c == "m" and n == 4:
            piece = names(m, MONTH_NAMES, short=False, start=1.0)
        elif c == "m" and n == 5:
            piece = names(m, MONTH_NAMES, short=False, start=1.0).str_("head", lit(1))
        elif c == "d" and n == 1:
            piece = int_text(d)
        elif c == "d" and n == 2:
            piece = two(d)
        elif c == "d" and n == 3:
            piece = names(weekday, DAY_NAMES, short=True, start=0.0)
        elif c == "d":
            piece = names(weekday, DAY_NAMES, short=False, start=0.0)
        elif c == "y" and n in (1, 2):
            piece = two(y.sub(y.div(lit(100.0)).unary("floor").mul(lit(100.0))))
        elif c == "y":
            piece = int_text(y)
        elif not c.isalnum():
            piece = lit((original[i] if i < len(original) else c) * n)
        else:
            raise Unsupported("TEXT with a format other than a date")
        out = piece if out is None else out.add(piece)
        i += n
    return out if out is not None else lit("")


def number_format(self: Context, x: Expr, fmt: str) -> Expr:
    """A number written by a format of digit places (`0`, `#`), a decimal point, commas, `%` and literals."""
    if any(c in fmt for c in ';"\\?Ee[@*_'):
        raise Unsupported("TEXT with a format of another kind")
    percent = fmt.count("%")
    if "." in fmt:
        int_pattern, frac_pattern = fmt.split(".", 1)
    else:
        int_pattern, frac_pattern = fmt, ""
    if "," in frac_pattern:
        raise Unsupported("TEXT with a format of another kind")
    decimals = sum(1 for c in frac_pattern if c in "0#")
    grouping = "," in int_pattern
    x = bind(self.lets, x.mul(lit(100.0**percent)))
    scale = 10.0**decimals
    scaled = x.unary("abs").mul(lit(scale))
    rounded = bind(self.lets, scaled.add(lit(0.5)).add(scaled.mul(lit(2e-15))).unary("floor"))
    whole_part = bind(self.lets, rounded.div(lit(scale)).unary("floor"))
    fraction = bind(self.lets, rounded.sub(whole_part.mul(lit(scale))))

    def int_text(e: Expr) -> Expr:
        return e.cast(DataType.INT64).cast(DataType.STRING)

    def pad(e: Expr, width: int) -> Expr:
        return zfill(int_text(e), width)

    # The digits of the whole part, grouped by thousands where asked.
    if grouping:
        groups: list[Expr] = []
        for k in range(5):
            g = bind(
                self.lets,
                whole_part.div(lit(1000.0**k))
                .unary("floor")
                .sub(whole_part.div(lit(1000.0 ** (k + 1))).unary("floor").mul(lit(1000.0))),
            )
            groups.append(g)
        # Built from the top: the leading group plain, the others padded to three digits.
        built = lit("")
        for top in reversed(range(5)):
            t = int_text(groups[top])
            for k in reversed(range(top)):
                t = t.add(lit(",")).add(pad(groups[k], 3))
            if top == 0:
                here = lit(value=True)
            else:
                here = whole_part.div(lit(1000.0**top)).unary("floor").gt_eq(lit(1.0))
            higher = whole_part.div(lit(1000.0 ** (top + 1))).unary("floor").gt_eq(lit(1.0))
            built = when(here.and_(higher.not_()), t, built)
        digits = bind(self.lets, built)
    else:
        digits = bind(self.lets, int_text(whole_part))
    places = list(int_pattern)
    zeros = sum(1 for c in places if c == "0")
    holders = [k for k in range(len(places)) if places[k] in "0#"]
    inner_literals = bool(holders) and any(c not in "0#," for c in places[holders[0] : holders[-1] + 1])
    out: list[str] = []
    pieces: list[Expr] = []

    def flush() -> None:
        if out:
            pieces.append(lit("".join(out)))
            out.clear()

    if inner_literals:
        if grouping:
            raise Unsupported("TEXT with a format of another kind")
        # Fill the places from the right; the leftmost takes what is left. A whole part
        # of 0 has no digits: `#` places stay empty, `0` places show 0.
        digits = bind(self.lets, when(whole_part.eq(lit(0.0)), lit(""), digits))
        length = bind(self.lets, digits.str_("len_chars").cast(DataType.INT64))
        count = len(holders)
        for k, c in enumerate(places):
            if k in holders:
                pos = holders.index(k)
                flush()
                from_right = count - pos  # 1 = last place
                zero = lit("0" if c == "0" else "")
                if pos == 0:
                    take = length.sub(lit(count - 1))
                    piece = when(take.gt(lit(0)), digits.str_("head", take), zero)
                else:
                    at = length.sub(lit(from_right))
                    piece = when(at.gt_eq(lit(0)), digits.str_("slice", at, lit(1, kind="u64")), zero)
                pieces.append(piece)
            else:
                out.append(c)
    else:
        first = holders[0] if holders else None
        for k, c in enumerate(places):
            if k == first:
                flush()
                # At least as many digits as there are 0 places; none for a whole 0 without them.
                shown = zfill(digits, zeros) if zeros > 0 else when(whole_part.eq(lit(0.0)), lit(""), digits)
                pieces.append(shown)
            elif c not in "0#,":
                out.append(c)
    if decimals > 0:
        out.append(".")
        flush()
        pieces.append(pad(fraction, decimals))
    out.extend(c for c in frac_pattern if c not in "0#")
    flush()
    body: Expr | None = None
    for p in pieces:
        body = p if body is None else body.add(p)
    if body is None:  # pragma: no cover - a format with 0 or # gives a piece: digits or decimals
        body = lit("")
    negative = x.lt(lit(0.0)).and_(rounded.gt(lit(0.0)))
    return when(negative, lit("-").add(body), body)


def normal_cdf(self: Context, z: Expr) -> Expr:
    """The standard normal distribution function, to about 15 digits."""
    z = bind(self.lets, z)
    x = bind(self.lets, z.unary("abs").div(lit(math.sqrt(2.0))))
    # erf(x) = 2/sqrt(pi) * sum (-1)^n x^(2n+1) / (n! (2n+1))
    x2 = bind(self.lets, x.mul(x))
    term = x
    total = x
    for n in range(1, 61):
        term = bind(self.lets, term.mul(lit(0.0).sub(x2)).div(lit(float(n))))
        total = total.add(term.div(lit(2.0 * n + 1.0)))
    erf_small = bind(self.lets, total.mul(lit(2.0 / math.sqrt(math.pi))))
    # erfc(x) = exp(-x^2)/sqrt(pi) / (x + (1/2)/(x + 1/(x + (3/2)/(x + ...))))
    t = x
    for k in range(80, 0, -1):
        t = bind(self.lets, x.add(lit(k / 2.0).div(t)))
    erfc_large = bind(self.lets, lit(0.0).sub(x2).unary("exp").div(lit(math.sqrt(math.pi)).mul(t)))
    half = bind(self.lets, when(x.lt(lit(2.0)), lit(1.0).sub(erf_small), erfc_large).div(lit(2.0)))
    return when(z.lt(lit(0.0)), half, lit(1.0).sub(half))


def date_value(self: Context, text: Expr) -> Expr:
    """DATEVALUE of a text: `m/d/y`, `y-m-d` and `d-mon-y`; the day without the time."""
    lower = bind(self.lets, text.str_("to_lowercase"))

    def group(pattern: str, k: int) -> Expr:
        return lower.str_extract(lit(pattern), k)

    def number(e: Expr) -> Expr:
        return e.cast(DataType.FLOAT64)

    mdy = r"^(\d{1,2})[/-](\d{1,2})[/-](\d{1,4})$"
    ymd = r"^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$"
    dmy = r"^(\d{1,2})[- ]([a-z]{3,9})[- ](\d{1,4})$"

    def month_of(e: Expr) -> Expr:
        keys = _series("k", "str", (_ascii_lower(n[:3]) for n in MONTH_NAMES))
        values = _series("v", "f64", (float(v) for v in range(1, 13)))
        return full(e.str_("head", lit(3))).replace_strict(lit(keys), lit(values), null_num(), DataType.FLOAT64)

    m1, d1, y1t = number(group(mdy, 1)), number(group(mdy, 2)), group(mdy, 3)
    y1 = century(number(y1t), y1t.str_("len_chars"))
    y2, m2, d2 = number(group(ymd, 1)), number(group(ymd, 2)), number(group(ymd, 3))
    d3, m3, y3t = number(group(dmy, 1)), month_of(group(dmy, 2)), group(dmy, 3)
    y3 = century(number(y3t), y3t.str_("len_chars"))
    y = bind(self.lets, when(y1.is_not_null(), y1, when(y2.is_not_null(), y2, y3)))
    m = bind(self.lets, when(m1.is_not_null(), m1, when(m2.is_not_null(), m2, m3)))
    d = bind(self.lets, when(d1.is_not_null(), d1, when(d2.is_not_null(), d2, d3)))
    days = days_from_civil(self.lets, y, m, d)
    days = bind(self.lets, days)
    # The date must exist: going back to year, month and day gives the same.
    by, bm, bd = civil(self.lets, days)
    exists = by.eq(y).and_(bm.eq(m)).and_(bd.eq(d)).and_(m.gt_eq(lit(1.0))).and_(m.lt_eq(lit(12.0)))
    serial = self.serial_of(days)
    serial = bind(self.lets, serial)
    return when(exists.fill_null(lit(value=False)).and_(serial.lt_eq(lit(2_958_465.0))), serial, null_num())


def conditional(self: Context, name: str, args: Sequence[Fx]) -> T:
    """SUMIF, COUNTIF, AVERAGEIF and the IFS forms."""
    plural = name.endswith("IFS")
    counting = name.startswith("COUNT")
    if plural:
        if counting:
            rest = list(args)
        else:
            if not args:
                raise Unsupported("IFS without arguments")
            rest = list(args[1:])
        if not rest or len(rest) % 2 != 0:
            raise Unsupported(f"{name} with {len(args)} arguments")
        pairs = [(rest[k], rest[k + 1]) for k in range(0, len(rest), 2)]
        values = None if counting else args[0]
    elif counting and len(args) == 2:
        pairs, values = [(args[0], args[1])], None
    elif not counting and len(args) == 2:
        pairs, values = [(args[0], args[1])], args[0]
    elif not counting and len(args) == 3:
        pairs, values = [(args[0], args[1])], args[2]
    else:
        raise Unsupported(f"{name} with {len(args)} arguments")
    result = self.conditional_growing(name, pairs, values)
    if result is not None:
        return result
    result = self.conditional_table(name, pairs, values)
    if result is not None:
        return result
    lists: list[list[T]] = []
    crits: list[Crit] = []
    for rng, crit in pairs:
        lists.append(self.cells_of(rng))
        crits.append(self.criterion(crit))
    n = len(lists[0])
    # The values summed: a range of the same size (SUMIF takes the size of its first range).
    summed: list[T] | None = None
    if values is not None:
        lst = self.cells_of(values)
        if len(lst) != n:
            if plural:
                return TNum(null_num())
            # SUMIF sums the block of the first range's size from the sum range's corner.
            total_b = self.table(values)
            if total_b is None:
                return TNum(null_num())
            range_b = self.table(pairs[0][0])
            if range_b is None:
                return TNum(null_num())
            corner = Block(total_b.sheet, total_b.r1, total_b.r1 + (range_b.r2 - range_b.r1), total_b.c1,
                           total_b.c1 + (range_b.c2 - range_b.c1))  # fmt: skip
            self.not_own_cells(corner)
            summed = [
                self.constant(corner.sheet, r, c)
                for r in range(corner.r1, corner.r2 + 1)
                for c in range(corner.c1, corner.c2 + 1)
            ]
        else:
            summed = lst
    if any(len(lst) != n for lst in lists):
        return TNum(null_num())
    total, count = lit(0.0), lit(0.0)
    error: Expr | None = None
    for k in range(n):
        every: Expr | None = None
        for lst, cr in zip(lists, crits, strict=True):
            m = matches(lst[k], cr)
            every = m if every is None else every.and_(m)
        if every is None:  # pragma: no cover - every form has at least one pair
            raise Unsupported(f"{name} without conditions")
        hit = bind(self.lets, every.fill_null(lit(value=False)))
        if summed is not None:
            # Only numbers are summed (and averaged); an error among them is the result.
            number, is_error = summed_number(summed[k])
            count = count.add(hit.and_(is_number(summed[k])).cast(DataType.FLOAT64))
            total = total.add(when(hit, number, lit(0.0)))
            e = hit.and_(is_error)
            error = e if error is None else error.or_(e)
    if summed is None:
        count = lit(0.0)
        for k in range(n):
            every = None
            for lst, cr in zip(lists, crits, strict=True):
                m = matches(lst[k], cr)
                every = m if every is None else every.and_(m)
            if every is None:  # pragma: no cover - every form has at least one pair
                raise Unsupported(f"{name} without conditions")
            count = count.add(every.fill_null(lit(value=False)).cast(DataType.FLOAT64))
    count = bind(self.lets, count)
    if counting:
        out = count
    elif name.startswith("AVERAGE"):
        out = divide(self.lets, total, count)
    else:
        out = total
    return TNum(when(error, null_num(), out) if error is not None else out)


def growing_column(self: Context, e: Fx) -> tuple[T, int, int] | None:
    """One column from a fixed row down to the formula's row (plus an offset)."""
    c = core(e)
    if not (isinstance(c, Binary) and c.op is BinaryOp.RANGE):
        return None
    lhs, rhs = core(c.lhs), core(c.rhs)
    if not (_cell_ref(lhs) and isinstance(rhs, Ref) and rhs.prefix is None and rhs.ref_kind is RefKind.CELL):
        return None
    assert isinstance(lhs, Ref)  # noqa: S101 - narrowed above
    p, q = parse_cell_ref(lhs.text), parse_cell_ref(rhs.text)
    if p is None or q is None:
        raise Unsupported("range form")
    if p.abs_row == q.abs_row:
        return None
    if p.col != q.col:
        raise Unsupported("growing range of several columns in a conditional aggregate")
    sheet = self.sheet_of(lhs.prefix)
    anchor, moving = (p.row, q.row) if p.abs_row else (q.row, p.row)
    if moving < anchor or self.in_name > 0 or (sheet == self.sheet and p.col == self.run_col):
        raise Unsupported("growing range of another form in a conditional aggregate")
    offset = moving - self.row
    last = self.row - 1 + offset + self.len - 1
    self.columns.add((sheet, p.col))
    self.reach = (min(self.reach[0], anchor - self.row), max(self.reach[1], offset))
    has_text, has_error = self.holds(sheet, p.col, anchor - 1, last)
    text: Expr | None = None
    if has_text:
        self.text_columns.add((sheet, p.col))
        text = col(text_column_name(sheet, p.col))
    cell = TDyn(Dyn(num=col(column_name(sheet, p.col)), text=text, blank=True, nan=has_error))
    return cell, anchor, offset


def conditional_growing(self: Context, name: str, pairs: Sequence[tuple[Fx, Fx]], values: Fx | None) -> T | None:
    """Conditional aggregates over ranges that grow with the row, with fixed criteria: running sums."""
    columns: list[tuple[tuple[T, int, int], Crit]] = []
    for rng, crit in pairs:
        g = self.growing_column(rng)
        if g is None:
            return None
        if not self.is_fixed(crit, 0):
            raise Unsupported("criterion per row over a growing range")
        columns.append((g, self.criterion(crit)))
    summed: tuple[T, int, int] | None = None
    if values is not None:
        summed = self.growing_column(values)
        if summed is None:
            raise Unsupported("growing ranges of different forms")
    anchor, offset = columns[0][0][1], columns[0][0][2]
    if any((a, o) != (anchor, offset) for (_, a, o), _ in columns) or (
        summed is not None and (summed[1], summed[2]) != (anchor, offset)
    ):
        raise Unsupported("growing ranges of different forms")
    inside = col(ROW).gt_eq(lit(anchor))
    hit = inside
    for (cell, _, _), cr in columns:
        hit = hit.and_(matches(cell, cr).fill_null(lit(value=False)))
    hit = bind(self.lets, hit)

    def at_offset(e: Expr) -> Expr:
        return e if offset == 0 else e.shift(lit(-offset))

    def running(e: Expr) -> Expr:
        return at_offset(e.flagged("cum_sum", flag=False))

    error: Expr | None
    if summed is not None:
        cell = summed[0]
        number, is_error = summed_number(cell)
        count = running(hit.and_(is_number(cell)).cast(DataType.FLOAT64))
        total = running(when(hit, number, lit(0.0)))
        error = running(hit.and_(is_error).cast(DataType.FLOAT64)).gt(lit(0.0))
    else:
        count, total, error = running(hit.cast(DataType.FLOAT64)), lit(0.0), None
    count = bind(self.lets, count)
    if name.startswith("COUNT"):
        result = count
    elif name.startswith("AVERAGE"):
        result = divide(self.lets, total, count)
    else:
        result = total
    return TNum(when(error, null_num(), result) if error is not None else result)


def conditional_table(self: Context, name: str, pairs: Sequence[tuple[Fx, Fx]], values: Fx | None) -> T | None:
    """SUMIF and its relatives over a fixed range with one criterion that is a value per row."""
    if len(pairs) != 1:
        return None

    def plain(e: Fx) -> bool:
        c = core(e)
        return (
            _is_range(c)
            or isinstance(c, Name | Call)
            or (isinstance(c, Ref) and c.ref_kind in (RefKind.COLUMNS, RefKind.ROWS))
        )

    if not plain(pairs[0][0]) or (values is not None and not plain(values)):
        return None
    try:
        rng = self.table(pairs[0][0])
    except Unsupported:
        return None
    if rng is None:
        return None
    summed: Block | None = None
    if values is not None:
        try:
            summed = self.table(values)
        except Unsupported:
            return None
        if summed is None:
            return None
    h, w = rng.r2 - rng.r1 + 1, rng.c2 - rng.c1 + 1
    # The size as written: rows past the sheet's last cell are empty but count.
    written = h * w
    c = core(pairs[0][0])
    if isinstance(c, Binary) and c.op is BinaryOp.RANGE:
        lhs, rhs = core(c.lhs), core(c.rhs)
        if _cell_ref(lhs) and _cell_ref(rhs) and isinstance(lhs, Ref) and isinstance(rhs, Ref):
            p, q = parse_cell_ref(lhs.text), parse_cell_ref(rhs.text)
            if p is not None and q is not None:  # pragma: no branch - `table` parsed both ends above
                written = (abs(p.row - q.row) + 1) * (abs(p.col - q.col) + 1)
    # A small range with a criterion that varies goes the way of an expression per row;
    # a fixed criterion is worked out now, whatever the size.
    if written <= 400 and not self.is_fixed(pairs[0][1], 0):
        return None
    if h * w > 4_000_000:
        raise Unsupported("very large range in a conditional aggregate")
    self.not_own_cells(rng)
    if summed is not None:
        self.not_own_cells(summed)
    if self.is_fixed(pairs[0][1], 0):
        beyond = float(max(written - h * w, 0))
        return self.conditional_fixed(name, rng, summed, pairs[0][1], beyond)
    crit = self.criterion(pairs[0][1])
    if not isinstance(crit, CritEq):
        return None
    value = crit.value
    # Per key: sum of the numbers summed, count of matches, count of numbers summed, error.
    by_number: dict[int, tuple[float, list[float | bool]]] = {}
    by_text: dict[str, list[float | bool]] = {}
    for r in range(h):
        for cc in range(w):
            key = self.key(rng.sheet, rng.r1 + r, rng.c1 + cc)
            if key.kind == "num":
                v0 = key.num + 0.0
                slot = by_number.setdefault(_bits(v0), (v0, [0.0, 0.0, 0.0, False]))[1]
            elif key.kind == "text":
                slot = by_text.setdefault(key.text, [0.0, 0.0, 0.0, False])
            else:
                continue
            slot[1] = float(slot[1]) + 1.0
            if summed is not None:
                num, text = self.entry(summed.sheet, summed.r1 + r, summed.c1 + cc)
                if num is not None and text is None:
                    if math.isnan(num):
                        slot[3] = True
                    else:
                        slot[0] = float(slot[0]) + num
                        slot[2] = float(slot[2]) + 1.0
    counting = name.startswith("COUNT")
    averaging = name.startswith("AVERAGE")

    def result_of(x: list[float | bool]) -> float | None:
        s, n, k, err = float(x[0]), float(x[1]), float(x[2]), bool(x[3])
        if err and not counting:
            return None
        if counting:
            return n
        if averaging:
            return s / k if k > 0.0 else None
        return s

    missing = None if averaging else 0.0

    def missing_lit() -> Expr:
        return lit(missing) if missing is not None else null_num()

    vn, vt = _kinds(value.bound(self.lets), "criterion that is a truth value")
    result = missing_lit()
    if vn is not None and by_number:
        keys = _series("k", "f64", (v for v, _ in by_number.values()))
        vals = _series("v", "f64", (result_of(s) for _, s in by_number.values()))
        looked = full(vn).replace_strict(lit(keys), lit(vals), missing_lit(), DataType.FLOAT64)
        result = when(vn.is_not_null(), looked, result)
    if vt is not None and by_text:
        keys = _series("k", "str", by_text.keys())
        vals = _series("v", "f64", (result_of(s) for s in by_text.values()))
        looked = full(vt.str_("to_lowercase")).replace_strict(lit(keys), lit(vals), missing_lit(), DataType.FLOAT64)
        result = when(vt.is_not_null(), looked, result)
    return TNum(bind(self.lets, result))


def database_rows(self: Context, db: Block, criteria: Block) -> list[int] | None:
    """The rows of a database (below its header row) that meet a criteria range."""

    def header(c: int) -> str | None:
        k = self.key(db.sheet, db.r1, c)
        return k.text.strip() if k.kind == "text" else None

    conditions: list[list[tuple[int, str, float | None]]] = []
    for r in range(criteria.r1 + 1, criteria.r2 + 1):
        row: list[tuple[int, str, float | None]] = []
        for c in range(criteria.c1, criteria.c2 + 1):
            number, text = self.entry(criteria.sheet, r, c)
            if number is None and (text is None or not text):
                continue
            k = self.key(criteria.sheet, criteria.r1, c)
            label = k.text if k.kind == "text" else None
            column = (
                next((j for j in range(db.c1, db.c2 + 1) if header(j) == label.strip()), None)
                if label is not None
                else None
            )
            # A condition under a label the database does not have: #VALUE!.
            if column is None:
                return None
            if number is not None and math.isnan(number):
                raise Unsupported("criterion that is an error")
            row.append((column, text or "", number))
        conditions.append(row)

    def meets(r: int, cond: tuple[int, str, float | None]) -> bool:
        column, text, number = cond
        n, t = self.entry(db.sheet, r, column)
        if number is not None:
            return n is not None and n == number
        s = text.lstrip()
        op, rest = next(((o, s[len(o) :]) for o in ("<=", ">=", "<>", "<", ">", "=") if s.startswith(o)), ("", s))
        v = text_as_number(rest, date1904=False) if rest.strip() else None
        if v is not None:
            if n is None or math.isnan(n):
                return op == "<>"
            x = n
            if op == "<":
                return x < v
            if op == ">":
                return x > v
            if op == "<=":
                return x <= v
            if op == ">=":
                return x >= v
            if op == "<>":
                return x != v
            return x == v
        cell = None if t is None else t.lower()
        pattern = rest.lower()
        if op in ("", "="):
            # Text alone matches what begins with it; with = only what equals it.
            whole_pattern = f"{pattern}*" if not op else pattern
            re = regex_lite(wildcard_regex(whole_pattern))
            if cell is not None:
                return re(cell)
            if op == "=":
                return not pattern and n is None
            return False
        if op == "<>":
            if cell is not None:
                return not regex_lite(wildcard_regex(pattern))(cell)
            return not (not pattern and n is None)
        raise Unsupported("criterion ordering text")

    out: list[int] = []
    for r in range(db.r1 + 1, db.r2 + 1):
        found = not conditions
        for row in conditions:
            if all(meets(r, cond) for cond in row):
                found = True
                break
        if found:
            out.append(r)
    return out


def conditional_fixed(self: Context, name: str, rng: Block, summed: Block | None, crit: Fx, beyond: float) -> T:
    """SUMIF and its relatives over a fixed range with a fixed criterion: worked out now."""
    try:
        number = self.fixed_number(crit)
    except Unsupported:
        number = None
    if isinstance(core(crit), Str):
        text = self.fixed_text_of(crit)
    else:
        text = self.fixed_text_of(crit) if number is None else None
    # What a cell must be: a number compared, a text pattern, or empty.
    want: _WantNumber | _WantText
    if text is not None:
        fc = fixed_criterion(text)
        if isinstance(fc, CritCmp):
            rest = text.lstrip().lstrip("<>=")
            v = text_as_number(rest, date1904=False)
            if v is None:  # pragma: no cover - `fixed_criterion` read the same number
                raise Unsupported("criterion form")
            want = _WantNumber(fc.op, v)
        elif isinstance(fc, CritText):
            want = _WantText(fc.negate, fc.pattern)
        else:  # pragma: no cover - `fixed_criterion` gives no `CritEq`
            raise Unsupported("criterion form")
    elif number is not None:
        want = _WantNumber(BinaryOp.EQ, number)
    else:
        # An empty cell as criterion counts as 0.
        want = _WantNumber(BinaryOp.EQ, 0.0)
    matcher = (
        regex_lite(wildcard_regex(want.pattern))
        if isinstance(want, _WantText) and any(c in want.pattern for c in "*?~")
        else None
    )
    h, w = rng.r2 - rng.r1 + 1, rng.c2 - rng.c1 + 1
    total, count, numbers, error = 0.0, 0.0, 0.0, False
    for r in range(h):
        for c in range(w):
            n, t = self.entry(rng.sheet, rng.r1 + r, rng.c1 + c)
            if isinstance(want, _WantNumber):
                op, v = want.op, want.value
                hit = False
                if n is not None and not math.isnan(n):
                    x = n
                    if op is BinaryOp.LT:
                        hit = x < v
                    elif op is BinaryOp.GT:
                        hit = x > v
                    elif op is BinaryOp.LE:
                        hit = x <= v
                    elif op is BinaryOp.GE:
                        hit = x >= v
                    elif op is BinaryOp.NE:
                        hit = x != v
                    else:
                        hit = x == v
                hit = hit or (op is BinaryOp.NE and (n is None or math.isnan(n)))
            else:
                pattern = want.pattern
                if t is not None and not pattern:
                    found = not t
                elif t is None and not pattern:
                    found = n is None
                elif t is not None:
                    found = matcher(t.lower()) if matcher is not None else t.lower() == pattern
                else:
                    found = False
                hit = found != want.negate
            if not hit:
                continue
            count += 1.0
            if summed is not None:
                sn, st = self.entry(summed.sheet, summed.r1 + r, summed.c1 + c)
                if sn is not None and st is None:
                    if math.isnan(sn):
                        error = True
                    else:
                        total += sn
                        numbers += 1.0
    # Cells past the sheet's last row are empty: they count where an empty cell meets the criterion.
    empty_meets = want.op is BinaryOp.NE if isinstance(want, _WantNumber) else (not want.pattern) != want.negate
    if empty_meets:
        count += beyond
    value: float | None
    if name.startswith("COUNT"):
        value = count
    elif error:
        value = None
    elif name.startswith("AVERAGE"):
        value = total / numbers if numbers > 0.0 else None
    else:
        value = total
    return TNum(lit(value) if value is not None else null_num())


def criterion(self: Context, e: Fx) -> Crit:
    """A criterion: fixed text such as `">5"` or `"ab*"`, or a value given per row."""
    # An operator joined to a value per row: ">"&A2.
    c = core(e)
    if isinstance(c, Binary) and c.op is BinaryOp.CONCAT:
        lhs = core(c.lhs)
        if isinstance(lhs, Str):
            ops = {">": BinaryOp.GT, "<": BinaryOp.LT, ">=": BinaryOp.GE, "<=": BinaryOp.LE, "=": BinaryOp.EQ,
                   "<>": BinaryOp.NE}  # fmt: skip
            op = ops.get(unquote(lhs.text))
            if op is not None and not self.is_fixed(c.rhs, 0):
                value = self.translate(c.rhs)
                if value.can_be_text():
                    raise Unsupported("criterion comparing with text per row")
                return CritCmp(op, value.num())
    if self.is_fixed(e, 0):
        if isinstance(c, Str):
            return fixed_criterion(unquote(c.text))
        fixed = self.fixed_text(e)
        if fixed is not None:
            return fixed_criterion(fixed)
    value = self.translate(e).bound(self.lets)
    if isinstance(value, TBool):
        raise Unsupported("criterion that is a truth value")
    text: Expr | None = None
    if isinstance(value, TText):
        text = value.e
    elif isinstance(value, TDyn) and value.d.text is not None:
        text = value.d.text
    if text is not None:
        # Operators, wildcards, numbers written as text and the empty text mean more than equality.
        special = text.str_contains(lit(r"^\s*([<>=]|$)|[*?~]|^\s*[-+]?(\d|\.\d)"), strict=False)
        self.guard("criterion with an operator, wildcard or number as text", special)
    # An empty cell as criterion counts as 0.
    if isinstance(value, TDyn) and value.d.blank:
        d = value.d
        num = bind(self.lets, when(d.is_blank(), lit(0.0), d.num))
        value = TDyn(Dyn(num=num, text=d.text, blank=False, nan=d.nan, parsed=d.parsed))
    return CritEq(value)


def fixed_text_of(self: Context, e: Fx) -> str | None:
    """The text of a fixed expression (a string literal as it stands); None if it is a number."""
    c = core(e)
    if isinstance(c, Str):
        return unquote(c.text)
    return self.fixed_text(e)


def fixed_text(self: Context, e: Fx) -> str | None:
    """The text a fixed expression gives; None if it is a number."""
    # Read as values that go into the translation: the cells are constants, noted as read.
    was = self.param
    self.param = False
    try:
        return self.fixed_text_in(e)
    finally:
        self.param = was


def fixed_text_in(self: Context, e: Fx) -> str | None:
    """`fixed_text`, with the cells read as constants."""
    self.baked |= BAKED_DECISION
    saved = self.lets
    self.lets = []
    read = (len(self.columns), len(self.text_columns))
    failure: Unsupported | None = None
    translated: T | None = None
    try:
        translated = self.translate(e)
    except Unsupported as x:
        failure = x
    if (len(self.columns), len(self.text_columns)) != read:
        self.lets = saved
        raise Unsupported("fixed expression that reads the row")
    lets = self.lets
    self.lets = saved
    if failure is not None:
        raise failure
    t = translated
    if t is None or not t.can_be_text():
        return None
    if isinstance(t, TText):
        expr = t.e
    elif isinstance(t, TDyn) and t.d.text is not None:
        expr = t.d.text
    else:  # pragma: no cover - `can_be_text` above
        return None
    out = fixed_value(self.ex, self.row, lets, expr.cast(DataType.STRING))
    if out.dtype != pl.String or out.len() == 0:  # pragma: no cover - a cast to text on one row
        return None
    first = out[0]
    return first if isinstance(first, str) else None


# --- free functions ----------------------------------------------------------------------


def halving(keys: Sequence[_K], cmp: Callable[[_K], int]) -> int | None:
    """Excel's halving search for the last key not above a value: `cmp(key)` compares a key with the value."""
    lo, hi = 0, len(keys) - 1
    found: int | None = None
    while lo <= hi:
        mid = (lo + hi) // 2
        if cmp(keys[mid]) <= 0:
            found = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return found


def stretches(x: Expr, cuts: Sequence[float], at: Callable[[float], float | None]) -> Expr:
    """A function of a number that changes only at `cuts` (ascending), given by `at`, looked up per row."""
    n = len(cuts)
    below = at(cuts[0] - 1.0 - abs(cuts[0]))
    on: list[float | None] = []
    between: list[float | None] = []
    for i in range(n):
        on.append(at(cuts[i]))
        nxt = (cuts[i] + cuts[i + 1]) / 2.0 if i + 1 < n else cuts[i] + 1.0 + abs(cuts[i])
        between.append(at(nxt))
    x = full(x)
    index = lit(_series("c", "f64", cuts)).search_sorted(x, side="right", descending=False).cast(DataType.FLOAT64)
    ones = _series("o", "f64", [1.0] * n)
    is_cut = x.replace_strict(lit(_series("c", "f64", cuts)), lit(ones), lit(0.0), DataType.FLOAT64)
    idx = _series("i", "f64", (float(i) for i in range(1, n + 1)))
    at_cut = full(index).replace_strict(lit(idx), lit(_series("a", "f64", on)), null_num(), DataType.FLOAT64)
    after = full(index).replace_strict(lit(idx), lit(_series("b", "f64", between)), null_num(), DataType.FLOAT64)
    return when(
        index.eq(lit(0.0)), lit(below) if below is not None else null_num(), when(is_cut.eq(lit(1.0)), at_cut, after)
    )


def whole(x: Expr) -> Expr:
    """A count Excel takes as a whole number: cut toward zero, at 15 significant digits."""
    hair = x.unary("abs").mul(lit(2e-15))
    return when(x.lt(lit(0.0)), x.sub(hair).unary("ceil"), x.add(hair).unary("floor"))


def gda(value: float, rest: float, period: float, per: float, factor: float) -> float:
    """Declining balance for one period (LibreOffice's ScGetGDA, as Excel)."""
    rate = factor / period
    if rate >= 1.0:
        rate = 1.0
        old = value if per == 1.0 else 0.0
    else:
        old = value * _powf(1.0 - rate, per - 1.0)
    new = value * _powf(1.0 - rate, per)
    g = old - rest if new < rest else old - new
    return _fmax(g, 0.0)


def ddb(cost: float, salvage: float, life: float, period: float, factor: float) -> float | None:
    """DDB."""
    if cost < 0.0 or salvage < 0.0 or factor <= 0.0 or salvage > cost or period <= 0.0 or period > life:
        return None
    return gda(cost, salvage, life, period, factor)


def inter_vdb(cost: float, salvage: float, life: float, life1: float, period: float, factor: float) -> float:
    """The declining balance switching to straight line, up to `period`."""
    total = 0.0
    int_end = float(math.ceil(period)) if math.isfinite(period) else period
    loop_end = _as_i64(int_end)
    rest = cost - salvage
    now_sln = False
    sln = 0.0
    for i in range(1, loop_end + 1):
        if not now_sln:
            d = gda(cost, salvage, life, float(i), factor)
            sln = rest / (life1 - float(i - 1))
            if sln > d:
                term = sln
                now_sln = True
            else:
                term = d
                rest -= d
        else:
            term = sln
        total += term * (period + 1.0 - int_end) if i == loop_end else term
    return total


def vdb(
    cost: float, salvage: float, life: float, start: float, end: float, factor: float, *, no_switch: bool
) -> float | None:
    """VDB: the declining balance switching to straight line, from start to end."""
    if start < 0.0 or end < start or end > life or cost < 0.0 or salvage > cost or factor <= 0.0:
        return None
    int_start = float(math.floor(start)) if math.isfinite(start) else start
    int_end = float(math.ceil(end)) if math.isfinite(end) else end
    total = 0.0
    if no_switch:
        s, e = _as_i64(int_start) + 1, _as_i64(int_end)
        for i in range(s, e + 1):
            term = gda(cost, salvage, life, float(i), factor)
            if i == s:
                term *= _fmin(end, int_start + 1.0) - start
            elif i == e:
                term *= end + 1.0 - int_end
            total += term
    else:
        if start != int_start and factor > 1.0 and start >= life / 2.0:
            part = start - life / 2.0
            start = life / 2.0
            end -= part
        # The depreciation up to the end less that up to the start.
        total = inter_vdb(cost, salvage, life, life, end, factor) - inter_vdb(cost, salvage, life, life, start, factor)
    return total if math.isfinite(total) else None


_HIGH = (
    0x20AC, 0x81, 0x201A, 0x0192, 0x201E, 0x2026, 0x2020, 0x2021, 0x02C6, 0x2030, 0x0160, 0x2039, 0x0152, 0x8D,
    0x017D, 0x8F, 0x90, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2013, 0x2014, 0x02DC, 0x2122, 0x0161, 0x203A,
    0x0153, 0x9D, 0x017E, 0x0178,
)  # fmt: skip


def windows_1252(code: int) -> str:
    """The character of a code in the Windows character set (Excel's CHAR)."""
    c = _HIGH[code - 128] if 128 <= code < 160 else code
    if 0xD800 <= c <= 0xDFFF or c > 0x10FFFF or c < 0:
        return ""
    return chr(c)


def zfill(s: Expr, width: int) -> Expr:
    """Text padded with zeros on the left to at least `width` characters."""
    if width == 0:
        return s
    length = s.str_("len_chars").cast(DataType.INT64)
    missing = lit(width).sub(length)
    return when(length.lt(lit(width)), lit("0" * width).str_("head", missing).add(s), s)


def weekday_index(serial: float) -> int:
    """Weekday of a serial day number, Monday 0 to Sunday 6 (serial 2 is a Monday)."""
    a = serial - 2.0
    r = math.fmod(a, 7.0) if math.isfinite(a) else math.nan
    if r < 0.0:
        r += 7.0
    return _as_i64(r)


def modulo(e: Expr, m: float) -> Expr:
    """`e` modulo `m`, never negative."""
    return e.sub(e.div(lit(m)).unary("floor").mul(lit(m)))


def weekdays_before(x: Expr) -> Expr:
    """Weekdays from serial 2 (a Monday) up to the day before `x`."""
    t = x.sub(lit(2.0))
    rest = modulo(t, 7.0)
    return t.div(lit(7.0)).unary("floor").mul(lit(5.0)).add(when(rest.gt(lit(5.0)), lit(5.0), rest))


def workday(start: Expr, n: Expr) -> Expr:
    """The workday `n` workdays after (before, if negative) `start`, without holidays."""
    w = modulo(start.sub(lit(2.0)), 7.0)  # Monday 0
    forward = n.gt(lit(0.0))
    # From a weekend day count from the Friday before (forward) or the Monday after.
    base_forward = when(w.gt_eq(lit(5.0)), start.sub(w.sub(lit(4.0))), start)
    base_back = when(w.gt_eq(lit(5.0)), start.add(lit(7.0).sub(w)), start)
    k = n.unary("abs")
    weeks = k.div(lit(5.0)).unary("floor")
    rest = k.sub(weeks.mul(lit(5.0)))
    wf = modulo(base_forward.sub(lit(2.0)), 7.0)
    wb = modulo(base_back.sub(lit(2.0)), 7.0)
    ahead = base_forward.add(weeks.mul(lit(7.0))).add(rest).add(when(wf.add(rest).gt_eq(lit(5.0)), lit(2.0), lit(0.0)))
    back = base_back.sub(weeks.mul(lit(7.0))).sub(rest).sub(when(wb.sub(rest).lt(lit(0.0)), lit(2.0), lit(0.0)))
    return when(n.eq(lit(0.0)), start, when(forward, ahead, back))


def present(t: T) -> Expr:
    """1 where a cell is not empty."""
    if isinstance(t, TDyn):
        d = t.d
        n = d.num.is_not_null()
        found = n.or_(d.text.is_not_null()) if d.text is not None else n
        return found.cast(DataType.FLOAT64)
    return lit(1.0)


def array_number(lets: Lets, t: T) -> tuple[Expr, Expr]:
    """A cell as a number in SUMPRODUCT: text and empty count as 0; and whether it is an error."""
    if isinstance(t, TNum):
        e = bind(lets, t.e)
        return e.fill_null(lit(0.0)), e.is_null()
    if isinstance(t, TBool | TText):
        return lit(0.0), lit(value=False)
    if isinstance(t, TDyn):
        d = t.d
        error = d.is_error()
        n = d.num
        return when(n.is_finite().fill_null(lit(value=False)), n, lit(0.0)), error
    raise AssertionError(t)  # pragma: no cover - the four kinds only


def summed_number(t: T) -> tuple[Expr, Expr]:
    """The number SUMIF adds for a cell (only numbers count) and whether it is an error."""
    if isinstance(t, TNum):
        return t.e.fill_null(lit(0.0)), t.e.is_null()
    if isinstance(t, TBool | TText):
        return lit(0.0), lit(value=False)
    if isinstance(t, TDyn):
        d = t.d
        n = d.num
        text = d.text.is_not_null() if d.text is not None else lit(value=False)
        return when(n.is_finite().fill_null(lit(value=False)).and_(text.not_()), n, lit(0.0)), d.is_error()
    raise AssertionError(t)  # pragma: no cover - the four kinds only


def is_number(t: T) -> Expr:
    """Whether a cell holds a number."""
    if isinstance(t, TNum):
        return t.e.is_not_null()
    if isinstance(t, TBool | TText):
        return lit(value=False)
    if isinstance(t, TDyn):
        d = t.d
        n = d.num.is_finite().fill_null(lit(value=False))
        return n.and_(d.text.is_null()) if d.text is not None else n
    raise AssertionError(t)  # pragma: no cover - the four kinds only


def fixed_criterion(text: str) -> Crit:
    """A criterion written as text: `">5"`, `"<>a*"`, `"abc"`."""
    t = text.lstrip()
    op: BinaryOp | None
    for prefix, o in ((">=", BinaryOp.GE), ("<=", BinaryOp.LE), ("<>", BinaryOp.NE), (">", BinaryOp.GT),
                      ("<", BinaryOp.LT), ("=", BinaryOp.EQ)):  # fmt: skip
        if t.startswith(prefix):
            op, rest = o, t[len(prefix) :]
            break
    else:
        op, rest = None, text
    v = text_as_number(rest, date1904=False) if rest.strip() else None
    if v is not None:
        return CritCmp(op if op is not None else BinaryOp.EQ, lit(v))
    if op is None or op is BinaryOp.EQ:
        return CritText(negate=False, pattern=rest.lower())
    if op is BinaryOp.NE:
        return CritText(negate=True, pattern=rest.lower())
    raise Unsupported("criterion ordering text")


def matches(cell: T, crit: Crit) -> Expr:
    """Whether a cell meets a criterion."""
    num: Expr | None = None
    text: Expr | None = None
    blank: Expr | None = None
    if isinstance(cell, TNum):
        num = cell.e
    elif isinstance(cell, TText):
        text = cell.e
    elif isinstance(cell, TDyn):
        num, text, blank = cell.d.num, cell.d.text, cell.d.is_blank()
    number = None if num is None else when(num.is_finite().fill_null(lit(value=False)), num, null_num())
    if isinstance(crit, CritCmp):
        # "<>5" is met by every cell that is not the number 5, empty and text ones too.
        if number is not None:
            return compare_op(crit.op, number, crit.value).fill_null(lit(value=crit.op is BinaryOp.NE))
        return lit(value=crit.op is BinaryOp.NE)
    if isinstance(crit, CritText):
        pattern = crit.pattern
        lower = None if text is None else text.str_("to_lowercase")
        if not pattern:
            # "" or "=" matches empty cells (and the empty text).
            empty_text = lower.eq(lit("")) if lower is not None else lit(value=False)
            hit = blank.or_(empty_text) if blank is not None else empty_text
        elif any(c in pattern for c in "*?~"):
            regex = lit(wildcard_regex(pattern))
            hit = lower.str_contains(regex, strict=False) if lower is not None else lit(value=False)
        else:
            hit = lower.eq(lit(pattern)) if lower is not None else lit(value=False)
        hit = hit.fill_null(lit(value=False))
        return hit.not_() if crit.negate else hit
    if isinstance(crit, CritEq):
        value = crit.value
        vn: Expr | None = None
        vt: Expr | None = None
        if isinstance(value, TNum):
            vn = value.e
        elif isinstance(value, TText):
            vt = value.e
        elif isinstance(value, TDyn):
            vn, vt = value.d.num, value.d.text
        if number is not None and vn is not None:
            by_number = number.eq(vn).fill_null(lit(value=False))
        else:
            by_number = lit(value=False)
        if text is not None and vt is not None:
            by_text = text.str_("to_lowercase").eq(vt.str_("to_lowercase")).fill_null(lit(value=False))
        else:
            by_text = lit(value=False)
        return by_number.or_(by_text)
    raise AssertionError(crit)  # pragma: no cover - the three kinds only
