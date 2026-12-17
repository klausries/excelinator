# SPDX-License-Identifier: MIT OR Apache-2.0
"""The core of the translation of formulas (`xl_engine::lift`, its types and small helpers).

Porting convention (all of `engine` follows it, so that the Rust code reads across):

- Rust `Lifted<T>` (`Result<T, String>`) is a return value here, and `Err(why)` is
  `raise Unsupported(why)`; `?` is plain propagation, `match … Err(_) =>` is `except Unsupported`.
- Rust `Fx` (`xl_formula::Expr`) is `xlframes.formula.Expr`; `core(e)`, `e.unspaced()` as below.
- Rust `Expr` (`ir::Expr`) is `_ir.Expr`; `a + b` is `a.add(b)`, `a.eq(b)` stays, `when(c).then(x).otherwise(y)`
  is `when(c, x, y)`, `lit(NULL)` is `lit(NULL)`.
- Rust `T` is one of `TNum`, `TBool`, `TText`, `TDyn` with the same methods.
- `Lets` is a list of (name, expression); `bind(lets, e)` as in Rust.
- Names of functions, methods and fields are those of the Rust side.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field

from typing_extensions import override

from xlframes.formula import Binary, BinaryOp, Paren, Spaced, Unary, unspaced
from xlframes.formula import Expr as Fx
from xlframes.model import parse_f64

from ._ir import NULL, DataType, Expr, Op, col, lit, when

__all__ = [
    "BAKED_BLOCK", "BAKED_CELL", "BAKED_DECISION", "BAKED_RANGE", "MIN_RUN", "NA", "OTHER", "OWN_NUM", "OWN_TEXT",
    "ROW", "SHEET_COLS", "SHEET_ROWS", "Agg", "Block", "Dyn", "Info", "Item", "Key", "Lets", "Run", "Side", "Spread",
    "Summary", "T", "TBool", "TDyn", "TNum", "TText", "Target", "Unsupported", "balance", "bind", "cell_input_name",
    "choose", "civil", "column_name", "compare", "compare_fixed", "compare_numbers", "compare_op", "core",
    "days_from_civil", "floor_div", "full", "null_bool", "null_num", "null_text", "number_text", "parsed_column_name",
    "range_input_name", "serial", "terms", "text_as_number", "text_column_name", "text_reads_plainly",
    "two_digit_year", "unquote",
]  # fmt: skip


class Unsupported(Exception):  # noqa: N818 - the Rust side's `Err(why)`: a reason, not a failure
    """A formula (or part) the translation does not take; the message says why."""

    def __init__(self, why: str) -> None:
        """With the reason."""
        super().__init__(why)
        self.why = why


MIN_RUN = 3
SHEET_ROWS = 1_048_576
SHEET_COLS = 16_384
#: The sheet row of each frame row, 1-based.
ROW = "_row"
#: The run's own column, number and text parts, while it is computed by iteration.
OWN_NUM = "_own"
OWN_TEXT = "_ownt"
BAKED_CELL = 1
BAKED_RANGE = 2
BAKED_DECISION = 4
BAKED_BLOCK = 8
NA = 1
OTHER = 2


@dataclass
class Run:
    """A formula filled down a column: sheet, column, first row (0-based), number of rows, first formula."""

    sheet: int
    col: int
    row: int
    len: int
    formula: str


#: Intermediate columns: expressions used more than once are computed once, under a name.
Lets = list[tuple[str, Expr]]


def full(e: Expr) -> Expr:
    """An expression of literals alone, made to have the frame's rows (`more::full`)."""
    return when(col(ROW).is_not_null(), e, e)


def balance(e: Expr) -> Expr:
    """A long chain `a + b + c …` (or `*`, and, or) as a balanced tree."""
    if e.kind != "bin" or e.data not in (Op.PLUS, Op.MULTIPLY, Op.AND, Op.OR):
        return e
    op = e.data
    parts: list[Expr] = []
    stack = [e]
    while stack:
        x = stack.pop()
        if x.kind == "bin" and x.data is op:
            stack.append(x.args[1])
            stack.append(x.args[0])
        else:
            parts.append(x)
    if len(parts) < 64:
        return e

    def build(items: list[Expr]) -> Expr:
        if len(items) == 1:
            return items[0]
        mid = len(items) // 2
        return Expr("bin", op, (build(items[:mid]), build(items[mid:])))

    return build(parts)


def bind(lets: Lets, e: Expr) -> Expr:
    """Give an expression a name so that using it several times does not repeat it."""
    if e.kind in ("col", "lit"):
        return e
    e = balance(e)
    # An expression of literals alone may come out with one row: give it the frame's.
    if not e.reads_columns():
        e = full(e)
    name = f"_t{len(lets)}"
    lets.append((name, e))
    return col(name)


def null_num() -> Expr:
    """A null number."""
    return lit(NULL).cast(DataType.FLOAT64)


def null_text() -> Expr:
    """A null text."""
    return lit(NULL).cast(DataType.STRING)


def null_bool() -> Expr:
    """A null truth value."""
    return lit(NULL).cast(DataType.BOOLEAN)


@dataclass
class Dyn:
    """A value whose kind is only known per row: what a cell holds, or an `IF` of two kinds."""

    num: Expr
    text: Expr | None
    blank: bool
    nan: bool
    parsed: Expr | None = None

    def number_part(self) -> Expr:
        """The number with an empty cell as 0 and an error as null; null where text."""
        n = self.num
        if self.blank:
            filled = n.fill_null(lit(0.0))
            n = when(self.text.is_null(), filled, null_num()) if self.text is not None else filled
        if self.nan:
            n = when(n.is_nan(), null_num(), n)
        return n

    def is_blank(self) -> Expr:
        """True where the cell is empty."""
        if not self.blank:
            return lit(value=False)
        if self.text is not None:
            return self.num.is_null().and_(self.text.is_null())
        return self.num.is_null()

    def is_error(self) -> Expr:
        """True where the value is an error."""
        if self.blank:
            return self.num.is_nan().fill_null(lit(value=False)) if self.nan else lit(value=False)
        none = self.num.is_null().and_(self.text.is_null()) if self.text is not None else self.num.is_null()
        return none.or_(self.num.is_finite().not_().fill_null(lit(value=False)))


class T:
    """A translated value; null stands for an error value throughout."""

    __slots__ = ()

    def can_be_text(self) -> bool:
        """Whether the value can be text."""
        return isinstance(self, TText) or (isinstance(self, TDyn) and self.d.text is not None)

    def num(self) -> Expr:
        """The value in arithmetic: text that reads as a number counts as that number."""
        raise NotImplementedError

    def truth(self) -> Expr:
        """The value as a condition."""
        raise NotImplementedError

    def text(self, lets: Lets) -> Expr:
        """The value as text, as `&` sees it: an empty cell is the empty text."""
        raise NotImplementedError

    def parts(self) -> tuple[Expr, Expr]:
        """Number part and text part, with an empty cell settled as 0."""
        raise NotImplementedError

    def bound(self, lets: Lets) -> T:
        """The same value with its parts under names."""
        raise NotImplementedError

    def is_error(self) -> Expr:
        """True where the value is an error."""
        raise NotImplementedError


@dataclass
class TNum(T):
    """A number."""

    e: Expr

    @override
    def num(self) -> Expr:
        """The number."""
        return self.e

    @override
    def truth(self) -> Expr:
        """Not zero."""
        return self.e.neq(lit(0.0))

    @override
    def text(self, lets: Lets) -> Expr:
        """As Excel writes it."""
        return number_text(lets, self.e)

    @override
    def parts(self) -> tuple[Expr, Expr]:
        """Number, no text."""
        return self.e, null_text()

    @override
    def bound(self, lets: Lets) -> T:
        """Under a name."""
        return TNum(bind(lets, self.e))

    @override
    def is_error(self) -> Expr:
        """Null or not finite."""
        return self.e.is_null().or_(self.e.is_finite().not_().fill_null(lit(value=False)))


@dataclass
class TBool(T):
    """A truth value."""

    e: Expr

    @override
    def num(self) -> Expr:
        """1 or 0."""
        return self.e.cast(DataType.FLOAT64)

    @override
    def truth(self) -> Expr:
        """Itself."""
        return self.e

    @override
    def text(self, lets: Lets) -> Expr:
        """TRUE or FALSE."""
        return when(bind(lets, self.e).is_null(), null_text(), when(self.e, lit("TRUE"), lit("FALSE")))

    @override
    def parts(self) -> tuple[Expr, Expr]:
        """Not taken with text."""
        raise Unsupported("truth value mixed with text")

    @override
    def bound(self, lets: Lets) -> T:
        """Under a name."""
        return TBool(bind(lets, self.e))

    @override
    def is_error(self) -> Expr:
        """Null."""
        return self.e.is_null()


@dataclass
class TText(T):
    """A text."""

    e: Expr

    @override
    def num(self) -> Expr:
        """Cast to a number."""
        return self.e.cast(DataType.FLOAT64)

    @override
    def truth(self) -> Expr:
        """Not taken."""
        raise Unsupported("text as a condition")

    @override
    def text(self, lets: Lets) -> Expr:
        """Itself."""
        del lets
        return self.e

    @override
    def parts(self) -> tuple[Expr, Expr]:
        """No number, the text."""
        return null_num(), self.e

    @override
    def bound(self, lets: Lets) -> T:
        """Under a name."""
        return TText(bind(lets, self.e))

    @override
    def is_error(self) -> Expr:
        """Null."""
        return self.e.is_null()


@dataclass
class TDyn(T):
    """A value of a kind known per row."""

    d: Dyn

    @override
    def num(self) -> Expr:
        """Text that reads as a number counts as that number."""
        d = self.d
        if d.text is None:
            return d.number_part()
        as_number = d.parsed if d.parsed is not None else d.text.cast(DataType.FLOAT64)
        return when(d.text.is_not_null(), as_number, d.number_part())

    @override
    def truth(self) -> Expr:
        """Not zero; text gives null."""
        d = self.d
        if d.text is None:
            return d.number_part().neq(lit(0.0))
        return when(d.text.is_not_null(), null_bool(), d.number_part().neq(lit(0.0)))

    @override
    def text(self, lets: Lets) -> Expr:
        """As `&` sees it."""
        d = self.d
        n = when(d.num.is_nan(), null_num(), d.num) if d.nan else d.num
        s = number_text(lets, n)
        if d.text is not None:
            s = when(d.text.is_not_null(), d.text, s)
        if d.blank:
            s = when(d.is_blank(), lit(""), s)
        return s

    @override
    def parts(self) -> tuple[Expr, Expr]:
        """Number part and text part."""
        return self.d.number_part(), self.d.text if self.d.text is not None else null_text()

    @override
    def bound(self, lets: Lets) -> T:
        """Under names."""
        d = self.d
        return TDyn(
            Dyn(
                num=bind(lets, d.num),
                text=None if d.text is None else bind(lets, d.text),
                blank=d.blank,
                nan=d.nan,
                parsed=None if d.parsed is None else bind(lets, d.parsed),
            )
        )

    @override
    def is_error(self) -> Expr:
        """As the cell says."""
        return self.d.is_error()


def number_text(lets: Lets, e: Expr) -> Expr:
    """A number as Excel writes it into text: 15 significant digits, whole numbers without a fraction."""
    e = bind(lets, e)
    magnitude = e.unary("abs").log(lit(10.0)).unary("floor")
    scale = bind(lets, lit(10.0).pow(lit(14.0).sub(magnitude)))
    rounded = e.unary("abs").mul(scale).add(lit(0.5)).unary("floor").div(scale)
    rounded = when(e.lt(lit(0.0)), lit(0.0).sub(rounded), rounded)
    usable = e.is_finite().and_(e.neq(lit(0.0))).and_(scale.is_finite())
    e = bind(lets, when(usable, rounded, e))
    whole = e.eq(e.unary("floor")).and_(e.unary("abs").lt(lit(1e15)))
    return when(whole, e.cast(DataType.INT64).cast(DataType.STRING), e.cast(DataType.STRING))


def choose(lets: Lets, condition: Expr, yes: T, no: T) -> T:
    """`IF`: the condition picks a branch; an error in the condition is the result."""
    c = bind(lets, condition)

    def pick(a: Expr, b: Expr, null: Expr) -> Expr:
        return when(c.is_null(), null, when(c, a, b))

    if isinstance(yes, TBool) and isinstance(no, TBool):
        return TBool(pick(yes.e, no.e, null_bool()))
    if isinstance(yes, TText) and isinstance(no, TText):
        return TText(pick(yes.e, no.e, null_text()))
    if not yes.can_be_text() and not no.can_be_text():
        return TNum(pick(yes.num(), no.num(), null_num()))
    (an, at), (bn, bt) = yes.parts(), no.parts()
    num, text = bind(lets, pick(an, bn, null_num())), bind(lets, pick(at, bt, null_text()))
    return TDyn(Dyn(num=num, text=text, blank=False, nan=False))


def compare_op(op: BinaryOp, a: Expr, b: Expr) -> Expr:
    """A comparison of two expressions of one kind."""
    if op is BinaryOp.EQ:
        return a.eq(b)
    if op is BinaryOp.NE:
        return a.neq(b)
    if op is BinaryOp.LT:
        return a.lt(b)
    if op is BinaryOp.GT:
        return a.gt(b)
    if op is BinaryOp.LE:
        return a.lt_eq(b)
    if op is BinaryOp.GE:
        return a.gt_eq(b)
    raise AssertionError(op)  # pragma: no cover - comparisons only


def compare_numbers(lets: Lets, op: BinaryOp, a: Expr, b: Expr) -> Expr:
    """Numbers compared as Excel does: equal when they agree to about 15 significant digits."""
    a, b = bind(lets, a), bind(lets, b)
    scale = when(a.unary("abs").gt(b.unary("abs")), a.unary("abs"), b.unary("abs"))
    close = bind(lets, a.sub(b).unary("abs").lt_eq(scale.mul(lit(3.552713678800501e-15))))
    if op is BinaryOp.EQ:
        return a.eq(b).or_(close)
    if op is BinaryOp.NE:
        return a.neq(b).and_(close.not_())
    if op is BinaryOp.LT:
        return a.lt(b).and_(close.not_())
    if op is BinaryOp.GT:
        return a.gt(b).and_(close.not_())
    if op is BinaryOp.LE:
        return a.lt_eq(b).or_(close)
    if op is BinaryOp.GE:
        return a.gt_eq(b).or_(close)
    raise AssertionError(op)  # pragma: no cover - comparisons only


def compare_fixed(op: BinaryOp, *, less: bool) -> Expr:
    """What a comparison gives when the left side sorts before (`less`) or after the right."""
    if op is BinaryOp.EQ:
        return lit(value=False)
    if op is BinaryOp.NE:
        return lit(value=True)
    if op in (BinaryOp.LT, BinaryOp.LE):
        return lit(value=less)
    return lit(value=not less)


@dataclass
class Side:
    """One side of a comparison: its number, its text in lower case, where it is an empty cell."""

    num: Expr
    text: Expr | None
    blank: Expr | None


def side(lets: Lets, t: T) -> Side:
    """One side of a comparison."""
    if isinstance(t, TText):
        return Side(null_num(), bind(lets, t.e.str_("to_lowercase")), None)
    if isinstance(t, TDyn):
        d = t.d
        return Side(
            bind(lets, d.number_part()),
            None if d.text is None else bind(lets, d.text.str_("to_lowercase")),
            bind(lets, d.is_blank()) if d.blank else None,
        )
    return Side(bind(lets, t.num()), None, None)


def compare(lets: Lets, op: BinaryOp, a: T, b: T) -> Expr:
    """Excel's comparison: numbers by value, text without case, numbers before text, empty as 0 or ""."""
    sa, sb = side(lets, a), side(lets, b)
    result = compare_numbers(lets, op, sa.num, sb.num)

    def against(text: Expr, other: Side, *, text_is_left: bool) -> Expr:
        fixed = compare_fixed(op, less=not text_is_left)
        if other.blank is not None:
            empty = compare_op(op, text, lit("")) if text_is_left else compare_op(op, lit(""), text)
            decided = when(other.blank, empty, fixed)
        else:
            decided = fixed
        return when(other.num.is_null(), null_bool(), decided)

    if sb.text is not None:
        result = when(sb.text.is_not_null(), against(sb.text, sa, text_is_left=False), result)
    if sa.text is not None:
        result = when(sa.text.is_not_null(), against(sa.text, sb, text_is_left=True), result)
    if sa.text is not None and sb.text is not None:
        both = sa.text.is_not_null().and_(sb.text.is_not_null())
        result = when(both, compare_op(op, sa.text, sb.text), result)
    return result


@dataclass(frozen=True)
class Summary:
    """The numbers of a fixed range in the form the aggregates need."""

    sum: float
    count: float
    min: float
    max: float
    sum_squares: float
    error: bool


@dataclass
class Agg:
    """The aggregates of a fixed range as expressions: constants, or inputs of the plan."""

    sum: Expr
    count: Expr
    min: Expr
    max: Expr
    sum_squares: Expr
    empty: bool | None

    @classmethod
    def baked(cls, s: Summary) -> Agg:
        """From the numbers themselves."""
        return cls(lit(s.sum), lit(s.count), lit(s.min), lit(s.max), lit(s.sum_squares), s.count == 0.0)


@dataclass
class Item:
    """An argument of an aggregate: `rows` (a value per row), `fixed` (a range) or `growing` (running)."""

    kind: str
    rows: Expr | None = None
    fixed: Agg | None = None
    sum: Expr | None = None
    count: Expr | None = None
    max: Expr | None = None
    min: Expr | None = None


@dataclass
class Spread:
    """The arguments of an aggregate, and where one of them holds an error."""

    items: list[Item] = field(default_factory=list[Item])
    error: Expr | None = None

    def poison(self, e: Expr) -> None:
        """An error in these rows."""
        self.error = e if self.error is None else self.error.or_(e)

    def guard(self, result: Expr) -> Expr:
        """The result, null where an argument is an error."""
        return result if self.error is None else when(self.error, null_num(), result)


@dataclass(frozen=True)
class Block:
    """A fixed block of cells; rows and columns 1-based, inclusive."""

    sheet: int
    r1: int
    r2: int
    c1: int
    c2: int


@dataclass(frozen=True)
class Key:
    """A key of a lookup table: `blank`, `num` (number), `text` (lower case) or `other`."""

    kind: str
    num: float = 0.0
    text: str = ""


@dataclass(frozen=True)
class Info:
    """The kinds of error value an expression can give (`err` bits NA, OTHER) and whether it can be text."""

    err: int = 0
    text: bool = False

    def join(self, o: Info) -> Info:
        """Of either."""
        return Info(self.err | o.err, self.text or o.text)

    def arithmetic(self) -> Info:
        """Of an operation that converts its operands to numbers."""
        return Info(self.err | (OTHER if self.text else 0), text=False)


@dataclass
class Target:
    """Where an `OFFSET` points: `fixed` (block), `shifted`, `gather` or `nowhere`."""

    kind: str
    block: Block | None = None
    sheet: int = 0
    col: int = 0
    offset: int = 0
    height: int = 0
    width: int = 0
    vertical: bool = False
    line: int = 0
    index: Expr | None = None


def column_number(letters: str) -> int | None:
    """The number of a column's letters (`$` allowed in front)."""
    letters = letters.lstrip("$")
    if not letters or not all(c.isascii() and c.isalpha() for c in letters):
        return None
    n = 0
    for c in letters.upper():
        n = n * 26 + ord(c) - 64
    return n


def range_input_name(r: tuple[int, int, int, int, int], what: str) -> str:
    """The input column of an aggregate (`s`, `n`, `l`, `h`, `q`) of a fixed range."""
    sheet, r1, r2, c1, c2 = r
    return f"_a{sheet}_{r1}_{r2}_{c1}_{c2}{what}"


def cell_input_name(sheet: int, row: int, col: int, *, text: bool) -> str:
    """The input column of a fixed cell (0-based; `t` for a text)."""
    return f"_k{'t' if text else ''}{sheet}r{row}c{col}"


def column_name(sheet: int, col: int) -> str:
    """The input column of a sheet column."""
    return f"s{sheet}c{col}"


def parsed_column_name(sheet: int, col: int) -> str:
    """The input column of what the texts of a sheet column read as."""
    return f"s{sheet}c{col}p"


def text_column_name(sheet: int, col: int) -> str:
    """The input column of the texts of a sheet column."""
    return f"s{sheet}c{col}t"


MONTHS = ("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")


def serial(year: int, month: int, day: int, *, date1904: bool) -> float | None:
    """Day count of a calendar date as Excel numbers it (1900 system from 1 March 1900)."""
    if not 1 <= month <= 12 or not 1 <= day <= 31:
        return None
    y = year - 1 if month <= 2 else year
    era = y // 400
    yoe = y - era * 400
    doy = (153 * (month - 3 if month > 2 else month + 9) + 2) // 5 + day - 1
    days = era * 146_097 + yoe * 365 + yoe // 4 - yoe // 100 + doy - 719_468
    z = days + 719_468
    era2 = z // 146_097
    doe = z - era2 * 146_097
    yoe2 = (doe - doe // 1460 + doe // 36_524 - doe // 146_096) // 365
    doy2 = doe - (365 * yoe2 + yoe2 // 4 - yoe2 // 100)
    mp = (5 * doy2 + 2) // 153
    d = doy2 - (153 * mp + 2) // 5 + 1
    m = mp + 3 if mp < 10 else mp - 9
    if (yoe2 + era2 * 400 + (1 if m <= 2 else 0), m, d) != (year, month, day):
        return None
    s = days + 24_107 if date1904 else days + 25_569
    return float(s) if s >= 61 or (date1904 and s >= 0) else None


def two_digit_year(y: int, digits: int) -> int:
    """A year written with two digits, as Excel reads it."""
    if digits > 2:
        return y
    return 2000 + y if y < 30 else 1900 + y


def text_as_number(text: str, *, date1904: bool) -> float | None:
    """What Excel reads a text as in arithmetic (US settings): a number, a percentage, or a date."""
    t = text.strip()
    if not t:
        return None

    def plain(s: str) -> float | None:
        ok = all((c.isdigit() and c.isascii()) or c in "+-.eE" for c in s)
        if ok and any(c.isdigit() and c.isascii() for c in s):
            v = parse_f64(s)
            return v if v is not None and math.isfinite(v) else None
        return None

    v = plain(t)
    if v is not None:
        return v
    if t.endswith("%"):
        v = plain(t[:-1])
        if v is not None:
            return v / 100.0
    lower = "".join(c.lower() if c.isascii() else c for c in t)

    def number(s: str) -> tuple[int, int] | None:
        body = s[1:] if s[:1] in "+-" and s else s
        if not body or not all("0" <= c <= "9" for c in body):
            return None
        n = int(s)
        return (n, len(s)) if -(2**63) <= n < 2**63 else None

    def month_of(s: str) -> int | None:
        return next((i + 1 for i, m in enumerate(MONTHS) if len(s) >= 3 and s.startswith(m)), None)

    parts = lower.replace("/", "-").split("-")
    if len(parts) == 3:
        a, b, c = number(parts[0]), number(parts[1]), number(parts[2])
        if a is not None and b is not None and c is not None:
            if a[1] == 4:
                return serial(a[0], b[0], c[0], date1904=date1904)
            return serial(two_digit_year(c[0], c[1]), a[0], b[0], date1904=date1904)
        m = month_of(parts[1])
        if a is not None and m is not None and c is not None:
            return serial(two_digit_year(c[0], c[1]), m, a[0], date1904=date1904)
    words = [w for w in lower.replace(",", " ").split(" ") if w]
    if len(words) == 3:
        m, d, y = month_of(words[0]), number(words[1]), number(words[2])
        if m is not None and d is not None and y is not None:
            return serial(two_digit_year(y[0], y[1]), m, d[0], date1904=date1904)
    return None


def text_reads_plainly(text: str, *, date1904: bool) -> bool:
    """Whether a text is in arithmetic what a plain cast of it to a number gives."""
    a, b = text_as_number(text, date1904=date1904), parse_f64(text)
    if a is None and b is None:
        return True
    return a is not None and b is not None and a == b


def unquote(literal: str) -> str:
    """The text of a string literal."""
    inner = literal[1:-1] if len(literal) >= 2 and literal.startswith('"') and literal.endswith('"') else literal
    return inner.replace('""', '"')


def terms(e: Fx) -> list[tuple[bool, Fx]] | None:
    """The terms of a chain `a + b - c …` with their signs (true: subtracted)."""
    if not isinstance(e, Binary) or e.op not in (BinaryOp.ADD, BinaryOp.SUB):
        return None
    out: list[tuple[bool, Fx]] = [(e.op is BinaryOp.SUB, e.rhs)]
    left: Fx = e.lhs
    while True:
        u = unspaced(left)
        if not (isinstance(u, Binary) and u.op in (BinaryOp.ADD, BinaryOp.SUB)):
            break
        out.append((u.op is BinaryOp.SUB, u.rhs))
        left = u.lhs
    out.append((False, left))
    out.reverse()
    return out


def core(e: Fx) -> Fx:
    """Without spaces, parentheses and a leading plus."""
    while True:
        if isinstance(e, Spaced | Paren) or (isinstance(e, Unary) and e.op == "+"):
            e = e.expr
        else:
            return e


def floor_div(a: Expr, b: float) -> Expr:
    """`(a / b).floor()`."""
    return a.div(lit(b)).unary("floor")


def civil(lets: Lets, days: Expr) -> tuple[Expr, Expr, Expr]:
    """Year, month and day of a day count since 1970-01-01."""
    z = bind(lets, days.add(lit(719_468.0)))
    era = bind(lets, floor_div(z, 146_097.0))
    doe = bind(lets, z.sub(era.mul(lit(146_097.0))))
    yoe = bind(
        lets,
        floor_div(doe.sub(floor_div(doe, 1460.0)).add(floor_div(doe, 36_524.0)).sub(floor_div(doe, 146_096.0)), 365.0),
    )
    doy = bind(lets, doe.sub(lit(365.0).mul(yoe).add(floor_div(yoe, 4.0)).sub(floor_div(yoe, 100.0))))
    mp = bind(lets, floor_div(lit(5.0).mul(doy).add(lit(2.0)), 153.0))
    day = doy.sub(floor_div(lit(153.0).mul(mp).add(lit(2.0)), 5.0)).add(lit(1.0))
    month = bind(lets, when(mp.lt(lit(10.0)), mp.add(lit(3.0)), mp.sub(lit(9.0))))
    year = yoe.add(era.mul(lit(400.0))).add(when(month.lt_eq(lit(2.0)), lit(1.0), lit(0.0)))
    return year, month, day


def days_from_civil(lets: Lets, year: Expr, month: Expr, day: Expr) -> Expr:
    """Day count since 1970-01-01 of a year, month (carried into the year) and day (counted on)."""
    month = bind(lets, month)
    carry = bind(lets, floor_div(month.sub(lit(1.0)), 12.0))
    m = bind(lets, month.sub(lit(1.0)).sub(carry.mul(lit(12.0))).add(lit(1.0)))
    y = bind(lets, year.add(carry).sub(when(m.lt_eq(lit(2.0)), lit(1.0), lit(0.0))))
    era = bind(lets, floor_div(y, 400.0))
    yoe = bind(lets, y.sub(era.mul(lit(400.0))))
    shifted = when(m.gt(lit(2.0)), m.sub(lit(3.0)), m.add(lit(9.0)))
    doy = floor_div(lit(153.0).mul(shifted).add(lit(2.0)), 5.0).add(day).sub(lit(1.0))
    doe = yoe.mul(lit(365.0)).add(floor_div(yoe, 4.0)).sub(floor_div(yoe, 100.0)).add(doy)
    return era.mul(lit(146_097.0)).add(doe).sub(lit(719_468.0))
