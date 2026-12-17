# SPDX-License-Identifier: MIT OR Apache-2.0
"""Array formulas over fixed ranges, worked out element by element at translation (`lift/array.rs`).

An array formula in a single cell (or one whose ranges are all fixed) means the same
array in every cell of its run. Unrolled into one expression per element it grows with
the size of its ranges; here the array is computed once, natively, with Excel's rules
for each element, and the aggregate around it takes the result as a fixed range.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Iterable
from dataclasses import dataclass
from typing import TYPE_CHECKING

from xlframes.formula import (
    Binary,
    BinaryOp,
    Bool,
    Call,
    Error,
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
    parse_cell_ref,
)
from xlframes.formula import Expr as Fx
from xlframes.model import parse_f64
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT

from ._core import BAKED_BLOCK, Block, Summary, T, TBool, TNum, TText, Unsupported, core, text_as_number, unquote
from ._ir import lit

if TYPE_CHECKING:
    from ._lift import Context

__all__ = [
    "ELEMENTS",
    "Arr",

    "V",
    "VBool",
    "VEmpty",
    "VErr",
    "VNum",
    "VText",
    "as_number",
    "as_text",
    "binary",
    "civil_days",
    "compare",
    "empty_as",
    "error_of",
    "linest",
    "number_text",
    "qualified",
    "truth",
]  # fmt: skip


@dataclass(frozen=True)
class VNum:
    """`V::Num`."""

    x: float


@dataclass(frozen=True)
class VText:
    """`V::Text`."""

    t: str


@dataclass(frozen=True)
class VBool:
    """`V::Bool`."""

    b: bool


@dataclass(frozen=True)
class VEmpty:
    """`V::Empty`."""


@dataclass(frozen=True)
class VErr:
    """`V::Err`."""

    e: str


#: One element of an array: what a cell can hold.
V = VNum | VText | VBool | VEmpty | VErr

#: The most elements an array formula may compute at translation.
ELEMENTS = 4_000_000

_NA = VErr("#N/A")


@dataclass
class Arr:
    """An array of `h` rows and `w` columns, row by row. A single value is 1 x 1."""

    h: int
    w: int
    v: list[V]

    @staticmethod
    def one(v: V) -> Arr:
        """A single value."""
        return Arr(1, 1, [v])

    def at(self, i: int, j: int) -> V:
        """The element at (i, j) when the array is spread to a larger size.

        A single row or column repeats, positions beyond a smaller array are #N/A.
        """
        i = 0 if self.h == 1 else i
        j = 0 if self.w == 1 else j
        if i >= self.h or j >= self.w:
            return _NA
        return self.v[i * self.w + j]


# Rust float helpers: sums fold from -0.0 in order, `min`/`max` ignore NaN, `sqrt` of a
# negative is NaN, division by zero is infinite or NaN.


def _sum(xs: Iterable[float]) -> float:
    s = -0.0
    for x in xs:
        s += x
    return s


def _fmin(a: float, b: float) -> float:
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return min(a, b)


def _fmax(a: float, b: float) -> float:
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return max(a, b)


def _sqrt(x: float) -> float:
    return math.sqrt(x) if x >= 0.0 else math.nan


def _div(a: float, b: float) -> float:
    if b != 0.0:
        return a / b
    if a == 0.0 or math.isnan(a):
        return math.nan
    return math.copysign(math.inf, a) * math.copysign(1.0, b)


def _powf(x: float, y: float) -> float:
    try:
        return math.pow(x, y)
    except (ValueError, OverflowError):
        # Only results that are not finite land here; they all become #NUM!.
        return math.nan


def _as_u32(x: float) -> int:
    """Rust `x as u32`: saturating, NaN is 0."""
    if math.isnan(x):
        return 0
    if math.isinf(x):
        return 2**32 - 1 if x > 0 else 0
    return max(0, min(int(x), 2**32 - 1))


def _ascii_upper(s: str) -> str:
    return "".join(chr(ord(c) - 32) if "a" <= c <= "z" else c for c in s)


def qualified(prefix: str | None, text: str) -> str:
    """A name as formulas write it, with its sheet or workbook prefix (`lift.rs`)."""
    return f"{prefix}{text}" if prefix is not None else text


def error_of(text: str) -> str:
    """The error value a text names; anything unknown is #N/A."""
    match _ascii_upper(text):
        case "#NULL!" | "#DIV/0!" | "#VALUE!" | "#REF!" | "#NAME?" | "#NUM!" as known:
            return known
        case _:
            return "#N/A"


class _ErrV(Exception):  # noqa: N818 - Rust's `Err(&'static str)` of the element helpers
    def __init__(self, e: str) -> None:
        super().__init__(e)
        self.e = e


def as_number(v: V, d1904: bool) -> float:  # noqa: FBT001 - as the Rust side
    """The number an element is in arithmetic.

    Empty is 0, a truth value 1 or 0, text that reads as a number that number. Raises `_ErrV` with the error value.
    """
    match v:
        case VNum(x):
            return x
        case VBool(b):
            return 1.0 if b else 0.0
        case VEmpty():
            return 0.0
        case VText(t):
            read = text_as_number(t, date1904=d1904)
            if read is None:
                raise _ErrV("#VALUE!")
            return read
        case VErr(e):  # pragma: no branch - the kinds of V end here
            raise _ErrV(e)


def as_text(v: V) -> str:
    """The text an element is in `&`. Raises `_ErrV` with the error value."""
    match v:
        case VNum(x):
            return number_text(x)
        case VBool(b):
            return "TRUE" if b else "FALSE"
        case VEmpty():
            return ""
        case VText(t):
            return t
        case VErr(e):  # pragma: no branch - the kinds of V end here
            raise _ErrV(e)


def number_text(x: float) -> str:
    """A number as Excel writes it in text: up to 15 significant digits, no trailing zeros."""
    if x == 0.0:
        return "0"
    if math.isfinite(x) and math.fmod(x, 1.0) == 0.0 and abs(x) < 1e15:
        return str(int(x))
    if not math.isfinite(x):
        # Rust's `{:.14E}` writes these as `NaN`, `inf`, `-inf`; there is no `E` to split at.
        m = "NaN" if math.isnan(x) else ("inf" if x > 0 else "-inf")
        return f"{m}E+00"
    digits = 15 - (math.floor(math.log10(abs(x))) + 1)
    if -300 <= digits <= 300 and abs(x) >= 1e-9 and abs(x) < 1e15:
        s = f"{x:.{max(digits, 0)}f}"
        if "." in s:
            s = s.rstrip("0").rstrip(".")
        return s
    s = f"{x:.14E}"
    m, _, e = s.partition("E")
    if "." in m:  # pragma: no branch - `{:.14E}` always writes 14 decimals
        m = m.rstrip("0").rstrip(".")
    ev = int(e)
    return f"{m}E{'-' if ev < 0 else '+'}{abs(ev):02}"


def _rank(v: V) -> int:
    match v:
        case VNum():
            return 0
        case VText():
            return 1
        case VBool():
            return 2
        case _:
            return 3


def _cmp(x: float, y: float) -> int:
    return -1 if x < y else (1 if x > y else 0)


def _cmp_text(x: str, y: str) -> int:
    return -1 if x < y else (1 if x > y else 0)


def compare(a: V, b: V) -> int:
    """Excel's comparison (-1, 0, 1).

    An empty cell is 0, "" or FALSE as the other side is; numbers come before text, text
    before truth values; text compares without case.
    Raises `_ErrV` with the error value.
    """
    if isinstance(a, VErr):
        raise _ErrV(a.e)
    if isinstance(b, VErr):
        raise _ErrV(b.e)
    if isinstance(a, VEmpty) and isinstance(b, VEmpty):
        return 0
    if isinstance(a, VEmpty):
        a = empty_as(b)
    elif isinstance(b, VEmpty):
        b = empty_as(a)
    match a, b:
        case VNum(x), VNum(y):
            # NaN compares as equal (`partial_cmp(..).unwrap_or(Equal)`).
            return _cmp(x, y)
        case VText(x), VText(y):
            return _cmp_text(x.lower(), y.lower())
        case VBool(x), VBool(y):
            return _cmp(float(x), float(y))
        case _:
            return _cmp(float(_rank(a)), float(_rank(b)))


def empty_as(other: V) -> V:
    """What an empty cell is when compared with `other`."""
    match other:
        case VText():
            return VText("")
        case VBool():
            return VBool(False)  # noqa: FBT003
        case _:
            return VNum(0.0)


def truth(v: V) -> bool:
    """Whether an element counts as true in IF.

    Numbers other than 0, TRUE; empty is false; text is #VALUE!. Raises `_ErrV` with the error value.
    """
    match v:
        case VNum(x):
            return x != 0.0
        case VBool(b):
            return b
        case VEmpty():
            return False
        case VText():
            raise _ErrV("#VALUE!")
        case VErr(e):  # pragma: no branch - the kinds of V end here
            raise _ErrV(e)


def _map_num(a: Arr, f: Callable[[float], float], d1904: bool) -> Arr:  # noqa: FBT001
    """`Self::map(a, |v| match as_number(v).and_then(f) { Ok(x) => Num(x), Err(e) => Err(e) })`."""

    def one(v: V) -> V:
        try:
            return VNum(f(as_number(v, d1904)))
        except _ErrV as e:
            return VErr(e.e)

    return map_array(a, one)


def element_of(self: Context, sheet: int, row: int, col: int) -> V:
    """The value a cell holds, as an array element."""
    c = self.wb.cells
    i = self.peek((sheet, row - 1, col - 1))
    if i is None:
        return VEmpty()
    kind = c.kind[i]
    if kind == KIND_BLANK:
        return VText("") if c.formula[i] is not None else VEmpty()
    if kind == KIND_NUMBER:
        return VNum(c.num[i])
    if kind == KIND_BOOL:
        return VBool(c.num[i] != 0.0)
    if kind == KIND_TEXT:
        t = c.text[i]
        return VText(t if t is not None else "")
    if kind == KIND_ERROR:
        t = c.text[i]
        return VErr(error_of(t if t is not None else "#N/A"))
    return VEmpty()


def block_array(self: Context, b: Block) -> Arr:
    """The values of a fixed block."""
    self.not_own_cells(b)
    h, w = b.r2 - b.r1 + 1, b.c2 - b.c1 + 1
    if h * w > ELEMENTS:
        raise Unsupported("large range in an array formula")
    v = [self.element_of(b.sheet, r, c) for r in range(b.r1, b.r2 + 1) for c in range(b.c1, b.c2 + 1)]
    return Arr(h, w, v)


def zip_arrays(a: Arr, b: Arr, f: Callable[[V, V], V]) -> Arr:
    """Element by element over two arrays spread to their common size."""
    h, w = max(a.h, b.h), max(a.w, b.w)
    if h * w > ELEMENTS:
        raise Unsupported("large array formula")
    return Arr(h, w, [f(a.at(i, j), b.at(i, j)) for i in range(h) for j in range(w)])


def map_array(a: Arr, f: Callable[[V], V]) -> Arr:
    """Each element through `f`."""
    return Arr(a.h, a.w, [f(x) for x in a.v])


def fixed_array(self: Context, e: Fx) -> Arr:
    """A fixed array expression, computed now.

    Fails for anything it does not know, so the caller can fall back to the expression per element.
    """
    was = self.param
    self.param = False
    try:
        return self.fixed_array_in(e)
    finally:
        self.param = was


def fixed_array_in(self: Context, e: Fx) -> Arr:
    """`fixed_array` without the parameter switch."""
    self.baked |= BAKED_BLOCK
    d1904 = self.wb.date1904
    match e:
        case Spaced(expr=expr) | Paren(expr=expr):
            return self.fixed_array(expr)
        case Number(text=x):
            n = parse_f64(x)
            if n is None:
                raise Unsupported("number form")
            return Arr.one(VNum(n))
        case Str(text=s):
            return Arr.one(VText(unquote(s)))
        case Bool(text=b):
            return Arr.one(VBool(_ascii_upper(b) == "TRUE"))
        case Error(text=t):
            return Arr.one(VErr(error_of(t)))
        case Ref(prefix=prefix, ref_kind=RefKind.CELL, text=text):
            r = parse_cell_ref(text)
            if r is None:
                raise Unsupported("reference form")
            if not r.abs_row or (self.in_name > 0 and not r.abs_col):
                raise Unsupported("array over a moving reference")
            sheet = self.sheet_of(prefix)
            return self.block_array(Block(sheet, r.row, r.row, r.col, r.col))
        case Ref() | Binary(op=BinaryOp.RANGE):
            blk = self.table(e)
            return self.block_array(blk) if blk is not None else Arr.one(VErr("#REF!"))
        case Name(prefix=prefix, text=text):
            formula = self.name(qualified(prefix, text))
            self.in_name += 1
            try:
                return self.fixed_array(formula)
            finally:
                self.in_name -= 1
        case Unary(op="-", expr=expr):
            return _map_num(self.fixed_array(expr), lambda x: -x, d1904)
        case Unary(op="+", expr=expr):
            return self.fixed_array(expr)
        case Postfix(expr=expr, op="%"):
            return _map_num(self.fixed_array(expr), lambda x: x / 100.0, d1904)
        case Binary(op=BinaryOp.INTERSECT | BinaryOp.UNION):
            raise Unsupported("array expression form")
        case Binary(op=op, lhs=lhs, rhs=rhs):
            left, right = self.fixed_array(lhs), self.fixed_array(rhs)
            return zip_arrays(left, right, lambda x, y: binary(op, x, y, d1904))
        case Call(name=name, args=args):
            return self.fixed_call(_ascii_upper(name), args)
        case _:
            raise Unsupported("array expression form")


def fixed_call(self: Context, name: str, args: tuple[Fx, ...]) -> Arr:
    """A function over fixed arrays."""
    d1904 = self.wb.date1904

    def arity(lo: int, hi: int) -> None:
        if not lo <= len(args) <= hi:
            raise Unsupported(f"{name} with {len(args)} arguments")

    def number_fn(f: Callable[[float], float]) -> Arr:
        a = self.fixed_array(args[0])
        return _map_num(a, f, d1904)

    def given(k: int) -> Fx | None:
        """`args.get(k)` when it is not an omitted argument."""
        if k < len(args) and not isinstance(core(args[k]), Missing):
            return args[k]
        return None

    match name:
        case "IF":
            arity(2, 3)
            cond = self.fixed_array(args[0])
            yes = self.fixed_array(args[1])
            if len(args) > 2:
                third = given(2)
                no = self.fixed_array(third) if third is not None else Arr.one(VNum(0.0))
            else:
                no = Arr.one(VBool(False))  # noqa: FBT003
            h, w = max(cond.h, yes.h, no.h), max(cond.w, yes.w, no.w)
            if h * w > ELEMENTS:
                raise Unsupported("large array formula")

            # An empty branch gives 0.
            def pick(a: V) -> V:
                return VNum(0.0) if isinstance(a, VEmpty) else a

            v: list[V] = []
            for i in range(h):
                for j in range(w):
                    try:
                        t = truth(cond.at(i, j))
                    except _ErrV as err:
                        v.append(VErr(err.e))
                        continue
                    v.append(pick(yes.at(i, j)) if t else pick(no.at(i, j)))
            return Arr(h, w, v)
        case "ROWS" | "COLUMNS":
            arity(1, 1)
            a = self.fixed_array(args[0])
            return Arr.one(VNum(float(a.h if name == "ROWS" else a.w)))
        case "OFFSET":
            target = self.offset(args)
            if target.kind == "fixed" and target.block is not None:
                return self.block_array(target.block)
            if target.kind == "nowhere":
                return Arr.one(VErr("#REF!"))
            raise Unsupported("OFFSET that moves in an array")
        case "YEAR" | "MONTH" | "DAY":
            arity(1, 1)
            part = 0 if name == "YEAR" else (1 if name == "MONTH" else 2)

            def ymd_part(x: float) -> float:
                s = math.floor(x) + (1462.0 if d1904 else 0.0) if math.isfinite(x) else x
                if not 0.0 <= s < 2_958_466.0:
                    raise _ErrV("#NUM!")
                # Serial 0 is 0 January 1900, serial 60 the 29 February 1900 that never was.
                if s == 0.0:
                    ymd = (1900, 1, 0)
                elif s == 60.0:
                    ymd = (1900, 2, 29)
                else:
                    days = int(s) - 25_568 if s < 60.0 else int(s) - 25_569
                    ymd = civil_days(days)
                return float(ymd[part])

            return number_fn(ymd_part)
        case "ABS":
            arity(1, 1)
            return number_fn(abs)
        case "INT":
            arity(1, 1)
            return number_fn(lambda x: float(math.floor(x)) if math.isfinite(x) else x)
        case "NOT":
            arity(1, 1)
            a = self.fixed_array(args[0])

            def negate(x: V) -> V:
                if isinstance(x, VText):
                    return VErr("#VALUE!")
                try:
                    return VBool(not truth(x))
                except _ErrV as err:
                    return VErr(err.e)

            return map_array(a, negate)
        case "ISNUMBER" | "ISTEXT" | "ISBLANK" | "ISERROR" | "ISNA" | "ISERR" | "ISLOGICAL" | "ISNONTEXT":
            arity(1, 1)
            a = self.fixed_array(args[0])

            def test(x: V) -> V:
                match name:
                    case "ISNUMBER":
                        r = isinstance(x, VNum)
                    case "ISTEXT":
                        r = isinstance(x, VText)
                    case "ISNONTEXT":
                        r = not isinstance(x, VText)
                    case "ISBLANK":
                        r = isinstance(x, VEmpty)
                    case "ISERROR":
                        r = isinstance(x, VErr)
                    case "ISNA":
                        r = isinstance(x, VErr) and x.e == "#N/A"
                    case "ISERR":
                        r = isinstance(x, VErr) and x.e != "#N/A"
                    case _:
                        r = isinstance(x, VBool)
                return VBool(r)

            return map_array(a, test)
        case "SUM" | "COUNT" | "MAX" | "MIN" | "AVERAGE":
            total, count, lo, hi = 0.0, 0.0, math.inf, -math.inf
            first_error: str | None = None
            for arg in args:
                # A truth value or text written directly as an argument counts; in a range or array it does not.
                direct = not isinstance(core(arg), Ref | Name | Call | Binary)
                arr = self.fixed_array(arg)
                for x in arr.v:
                    n: float | None = None
                    match x:
                        case VNum(num):
                            n = num
                        case VBool(truth_value) if direct:
                            n = 1.0 if truth_value else 0.0
                        case VText(written) if direct:
                            n = text_as_number(written, date1904=d1904)
                            if n is None and first_error is None:
                                first_error = "#VALUE!"
                        case VErr(error_value):
                            if first_error is None:
                                first_error = error_value
                        case _:
                            pass
                    if n is not None:
                        total += n
                        count += 1.0
                        lo = _fmin(lo, n)
                        hi = _fmax(hi, n)
            if name == "COUNT":
                return Arr.one(VNum(count))
            if first_error is not None:
                return Arr.one(VErr(first_error))
            if name == "SUM":
                return Arr.one(VNum(total))
            if name == "MAX":
                return Arr.one(VNum(hi if count > 0.0 else 0.0))
            if name == "MIN":
                return Arr.one(VNum(lo if count > 0.0 else 0.0))
            return Arr.one(VNum(total / count) if count > 0.0 else VErr("#DIV/0!"))
        case "INDEX":
            arity(2, 3)
            a = self.fixed_array(args[0])

            def at(k: int) -> float | None:
                x = given(k)
                if x is None:
                    return 0.0
                got = self.fixed_array(x)
                try:
                    n = as_number(got.v[0], d1904)
                except _ErrV:
                    return None
                return float(math.trunc(n)) if math.isfinite(n) else n

            r0, c0 = at(1), at(2)
            if r0 is None or c0 is None:
                return Arr.one(VErr("#VALUE!"))
            r, c = r0, c0
            # A single row or column takes one number as the position along it.
            if len(args) == 2 and a.h == 1:
                r, c = 1.0, r
            if r < 0.0 or c < 0.0 or r > a.h or c > a.w:
                return Arr.one(VErr("#REF!"))
            ri, ci = _as_u32(r), _as_u32(c)
            rows = list(range(a.h)) if ri == 0 else [ri - 1]
            cols = list(range(a.w)) if ci == 0 else [ci - 1]
            return Arr(len(rows), len(cols), [a.at(i, j) for i in rows for j in cols])
        case "TRUE" | "FALSE":
            arity(0, 0)
            return Arr.one(VBool(name == "TRUE"))
        case "LINEST":
            arity(1, 4)
            y = self.fixed_array(args[0])
            xa = given(1)
            xs = self.fixed_array(xa) if xa is not None else None

            def flag(k: int, default: bool) -> bool:  # noqa: FBT001
                fa = given(k)
                if fa is None:
                    return default
                got = self.fixed_array(fa)
                try:
                    return truth(got.v[0])
                except _ErrV:
                    raise Unsupported("LINEST flag") from None

            constant = flag(2, True)  # noqa: FBT003
            stats = flag(3, False)  # noqa: FBT003
            return linest(y, xs, constant, stats)
        case _:
            raise Unsupported(f"{name} in an array formula")


def array_corner(self: Context, e: Fx) -> T:
    """The first element of a fixed array, as the formula's cell shows it."""
    a = self.fixed_array(e)
    match a.v[0]:
        case VNum(x):
            return TNum(lit(x))
        case VEmpty():
            return TNum(lit(0.0))
        case VBool(b):
            return TBool(lit(value=b))
        case VText(t):
            return TText(lit(t))
        case VErr(err):  # pragma: no branch - the kinds of V end here
            return self.translate(Error(text=err))


def array_summary(self: Context, e: Fx) -> Summary:
    """The numbers of a fixed array, as an aggregate takes them.

    Text, truth values and empty elements do not take part, an error is the result.
    """
    a = self.fixed_array(e)
    total, count, lo, hi, squares, error = 0.0, 0.0, math.inf, -math.inf, 0.0, False
    for v in a.v:
        match v:
            case VNum(x):
                total += x
                count += 1.0
                lo = _fmin(lo, x)
                hi = _fmax(hi, x)
                squares += x * x
            case VErr():
                error = True
            case _:
                pass
    return Summary(total, count, lo, hi, squares, error)


def civil_days(days: int) -> tuple[int, int, int]:
    """Year, month and day of a day count since 1970-01-01."""
    z = days + 719_468
    era = z // 146_097
    doe = z - era * 146_097
    yoe = (doe - doe // 1460 + doe // 36_524 - doe // 146_096) // 365
    doy = doe - (365 * yoe + yoe // 4 - yoe // 100)
    mp = (5 * doy + 2) // 153
    d = doy - (153 * mp + 2) // 5 + 1
    m = mp + 3 if mp < 10 else mp - 9
    return yoe + era * 400 + (1 if m <= 2 else 0), m, d


def binary(op: BinaryOp, a: V, b: V, d1904: bool) -> V:  # noqa: FBT001
    """One element of a binary operation."""

    def arith(f: Callable[[float, float], float]) -> V:
        try:
            x = as_number(a, d1904)
        except _ErrV as e:
            return VErr(e.e)
        try:
            y = as_number(b, d1904)
        except _ErrV as e:
            return VErr(e.e)
        try:
            r = f(x, y)
        except _ErrV as e:
            return VErr(e.e)
        return VNum(r) if math.isfinite(r) else VErr("#NUM!")

    def cmp(want: Callable[[int], bool]) -> V:
        try:
            return VBool(want(compare(a, b)))
        except _ErrV as e:
            return VErr(e.e)

    def div(x: float, y: float) -> float:
        if y == 0.0:
            raise _ErrV("#DIV/0!")
        return x / y

    def pow_(x: float, y: float) -> float:
        if x == 0.0 and y == 0.0:
            raise _ErrV("#NUM!")
        return _powf(x, y)

    match op:
        case BinaryOp.ADD:
            return arith(lambda x, y: x + y)
        case BinaryOp.SUB:
            return arith(lambda x, y: x - y)
        case BinaryOp.MUL:
            return arith(lambda x, y: x * y)
        case BinaryOp.DIV:
            return arith(div)
        case BinaryOp.POW:
            return arith(pow_)
        case BinaryOp.CONCAT:
            try:
                x = as_text(a)
            except _ErrV as e:
                return VErr(e.e)
            try:
                y = as_text(b)
            except _ErrV as e:
                return VErr(e.e)
            return VText(x + y)
        case BinaryOp.EQ:
            return cmp(lambda o: o == 0)
        case BinaryOp.NE:
            return cmp(lambda o: o != 0)
        case BinaryOp.LT:
            return cmp(lambda o: o < 0)
        case BinaryOp.GT:
            return cmp(lambda o: o > 0)
        case BinaryOp.LE:
            return cmp(lambda o: o <= 0)
        case BinaryOp.GE:
            return cmp(lambda o: o >= 0)
        case _:
            return VErr("#VALUE!")


def _numbers(a: Arr) -> list[float] | None:
    out: list[float] = []
    for v in a.v:
        if not isinstance(v, VNum):
            return None
        out.append(v.x)
    return out


def linest(y: Arr, x: Arr | None, constant: bool, stats: bool) -> Arr:  # noqa: FBT001
    """LINEST by least squares (Householder QR).

    Coefficients from the last x to the first, then the intercept; with `stats` four more
    rows of statistics, as Excel lays them out.
    """
    if y.w != 1:
        raise Unsupported("LINEST over a row of y values")
    n = y.h
    ys = _numbers(y)
    if ys is None:
        return Arr.one(VErr("#VALUE!"))
    if x is None:
        k, xs = 1, [float(i) for i in range(1, n + 1)]
    elif x.h == n:
        got = _numbers(x)
        if got is None:
            return Arr.one(VErr("#VALUE!"))
        k, xs = x.w, got
    else:
        raise Unsupported("LINEST with x values of another shape")
    p = k + (1 if constant else 0)
    if n < max(p, 1):
        return Arr.one(VErr("#NUM!"))
    # Design matrix, column-major: the x columns, then a column of ones.
    a: list[list[float]] = [[xs[i * k + j] for i in range(n)] for j in range(k)]
    if constant:
        a.append([1.0] * n)
    # With an intercept the columns are centred first (as Excel does), which keeps the
    # problem well conditioned.
    if constant:
        y_mean = _sum(ys) / n
        x_means = [_sum(a[j]) / n for j in range(k)]
    else:
        y_mean, x_means = 0.0, [0.0] * k
    q: list[list[float]] = [[v - x_means[j] for v in a[j]] for j in range(k)]
    b: list[float] = [v - y_mean for v in ys]
    r: list[list[float]] = [[0.0] * k for _ in range(k)]
    for j in range(k):
        # The part of the column below the rows already settled.
        norm = _sqrt(_sum(v * v for v in q[j][j:]))
        scale = 0.0
        for v in a[j]:
            scale = _fmax(scale, abs(v))
        scale = _fmax(scale, 1e-300)
        if norm <= 1e-12 * scale * math.sqrt(n):
            raise Unsupported("LINEST with x columns that depend on each other")
        alpha = -norm if q[j][j] > 0.0 else norm
        hv = list(q[j])
        for i in range(min(j, len(hv))):
            hv[i] = 0.0
        hv[j] -= alpha
        vv = _sum(t * t for t in hv)
        if vv > 0.0:  # pragma: no branch - hv[j] is q[j][j] moved away from 0 by the norm
            for column in q[j:]:
                d = _sum(s * t for s, t in zip(hv, column, strict=False)) * 2.0 / vv
                for i, vi in enumerate(hv[: len(column)]):
                    column[i] -= d * vi
            d = _sum(s * t for s, t in zip(hv, b, strict=False)) * 2.0 / vv
            for i, vi in enumerate(hv[: len(b)]):
                b[i] -= d * vi
        for i in range(j + 1):
            r[i][j] = q[j][i]
    # Back substitution.
    m = [0.0] * k
    for i in reversed(range(k)):
        s = _sum(r[i][j] * m[j] for j in range(i + 1, k))
        m[i] = _div(b[i] - s, r[i][i])
    intercept = y_mean - _sum(m[j] * x_means[j] for j in range(k)) if constant else 0.0
    w = k + 1
    out: list[V] = [_NA] * (5 * w if stats else w)
    for j in range(k):
        out[k - 1 - j] = VNum(m[j])
    out[k] = VNum(intercept)
    if stats:
        fitted = [intercept + _sum(m[j] * xs[i * k + j] for j in range(k)) for i in range(n)]
        sse = _sum((ys[i] - fitted[i]) * (ys[i] - fitted[i]) for i in range(n))
        ssreg = _sum((f - y_mean) * (f - y_mean) for f in fitted) if constant else _sum(f * f for f in fitted)
        df = float(n) - float(p)
        sey = _sqrt(sse / df) if df > 0.0 else math.nan
        # (R^T R)^-1 diagonal: from R^-1.
        rinv = [[0.0] * k for _ in range(k)]
        for c in range(k):
            for i in reversed(range(c + 1)):
                s = _sum(r[i][j] * rinv[j][c] for j in range(i + 1, c + 1))
                rinv[i][c] = _div((1.0 if i == c else 0.0) - s, r[i][i])
        var = [_sum(rinv[i][c] * rinv[i][c] for c in range(k)) for i in range(k)]

        def num(x: float) -> V:
            return VNum(x) if math.isfinite(x) else VErr("#NUM!")

        for j in range(k):
            out[w + k - 1 - j] = num(_sqrt(var[j]) * sey)
        if constant:
            # Variance of the intercept: 1/n plus x^T (Xc^T Xc)^-1 x.
            quad = 0.0
            for i in range(k):
                for j in range(k):
                    cov = _sum(rinv[i][c] * rinv[j][c] for c in range(k))
                    quad += x_means[i] * cov * x_means[j]
            out[w + k] = num(sey * _sqrt(1.0 / n + quad))
        else:
            out[w + k] = _NA
        r2 = math.nan if ssreg + sse == 0.0 else ssreg / (ssreg + sse)
        out[2 * w] = num(r2)
        out[2 * w + 1] = num(sey)
        v1 = float(k)
        out[3 * w] = VErr("#NUM!") if sse == 0.0 else num(_div(ssreg / v1, _div(sse, df)))
        out[3 * w + 1] = num(df)
        out[4 * w] = num(ssreg)
        out[4 * w + 1] = num(sse)
    return Arr(5 if stats else 1, w, out)
