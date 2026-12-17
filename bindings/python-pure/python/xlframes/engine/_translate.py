# SPDX-License-Identifier: MIT OR Apache-2.0
"""The translation of a formula and of the functions of `lift.rs` (`Context::translate`, `call` and helpers).

A port of `crates/xl-engine/src/lift.rs` (the `impl Context` methods `translate`, `operand`,
`number`, `string`, `call`, and the free functions `col_expr`, `divide`, `near_zero`). Functions
not handled here go on to `call_more` (`_more`); references, constants and ranges come from `_refs`.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from functools import reduce
from typing import TYPE_CHECKING, TypeVar

from xlframes.formula import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Bool,
    Call,
    CellRef,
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
    Structured,
    Unary,
    col_name,
    parse_cell_ref,
)
from xlframes.formula import Expr as Fx
from xlframes.model import parse_f64

from ._core import (
    NA,
    OTHER,
    Dyn,
    Lets,
    T,
    TBool,
    TDyn,
    TNum,
    TText,
    Unsupported,
    bind,
    choose,
    civil,
    compare,
    core,
    days_from_civil,
    floor_div,
    null_bool,
    null_num,
    null_text,
    terms,
    text_as_number,
    unquote,
)
from ._ir import DataType, Expr, col, lit, max_horizontal, min_horizontal, when
from ._refs import first_error, qualified

if TYPE_CHECKING:
    from ._lift import Context

__all__ = ["col_expr", "divide", "near_zero"]

#: The arity check of `call`: raises unless the number of arguments is within the bounds.
_Arity = Callable[[int, int], None]


def _upper(s: str) -> str:
    """Rust `to_ascii_uppercase`."""
    return "".join(chr(ord(c) - 32) if "a" <= c <= "z" else c for c in s)


def _lower(s: str) -> str:
    """Rust `to_ascii_lowercase`."""
    return "".join(chr(ord(c) + 32) if "A" <= c <= "Z" else c for c in s)


def _eq_ignore_ascii_case(a: str, b: str) -> bool:
    """Rust `eq_ignore_ascii_case`."""
    return _lower(a) == _lower(b)


def _as_int(v: float, bits: int) -> int:
    """Rust `v as i32` / `v as i64`: toward zero, saturating, NaN as 0."""
    if math.isnan(v):
        return 0
    lo, hi = -(1 << (bits - 1)), (1 << (bits - 1)) - 1
    if v == math.inf:
        return hi
    if v == -math.inf:
        return lo
    return max(lo, min(hi, int(v)))


def _powi(x: float, n: int) -> float:
    """Rust `f64::powi`: repeated squaring, the reciprocal for a negative power."""
    r = 1.0
    m = abs(n)
    while True:
        if m & 1:
            r *= x
        m >>= 1
        if m == 0:
            break
        x *= x
    return 1.0 / r if n < 0 else r


class _MissingPartError(AssertionError):
    """A variant without its part: cannot happen (the Rust enum carries it)."""


_P = TypeVar("_P")


def _part(x: _P | None) -> _P:
    """The part a variant carries (`Item`, `Target`): always there, as in the Rust enum."""
    if x is None:
        raise _MissingPartError
    return x


def _is_ref_error(e: Fx) -> bool:
    """`Fx::Error(e) if e == "#REF!"`."""
    return isinstance(e, Error) and e.text == "#REF!"


def _horizontal(exprs: list[Expr], *, smallest: bool) -> Expr:
    """`min_horizontal` / `max_horizontal`, their error as the reason."""
    try:
        return min_horizontal(exprs) if smallest else max_horizontal(exprs)
    except ValueError as e:
        raise Unsupported(str(e)) from None


def translate(self: Context, e: Fx) -> T:
    """A formula as a value per row."""
    if isinstance(e, Spaced | Paren):
        return self.translate(e.expr)
    if isinstance(e, Number):
        v = parse_f64(e.text)
        if v is None:
            raise Unsupported("number form")
        return TNum(lit(v))
    if isinstance(e, Bool):
        return TBool(lit(value=_eq_ignore_ascii_case(e.text, "TRUE")))
    if isinstance(e, Str):
        return TText(lit(unquote(e.text)))
    if isinstance(e, Error):
        return TNum(null_num())
    if isinstance(e, Ref):
        if e.ref_kind is RefKind.CELL:
            return self.cell(e.prefix, e.text)
        raise Unsupported("whole row or column")
    if isinstance(e, Name):
        formula = self.name(qualified(e.prefix, e.text))
        self.in_name += 1
        try:
            result = self.translate(formula)
        finally:
            self.in_name -= 1
        return result
    if isinstance(e, Structured):
        raise Unsupported("table reference")
    if isinstance(e, Unary):
        if e.op == "-":
            return TNum(lit(0.0).sub(self.translate(e.expr).num()))
        if e.op == "+":
            return self.translate(e.expr)
        raise Unsupported("implicit intersection")
    if isinstance(e, Postfix):
        return TNum(self.translate(e.expr).num().div(lit(100.0)))
    if isinstance(e, Binary):
        return self.binary(e)
    if isinstance(e, Call):
        # A reference to deleted cells as an argument: Excel and LibreOffice disagree on
        # what functions make of it (COUNTA counts it or fails), so it is not computed.
        if any(_is_ref_error(core(a)) for a in e.args):
            raise Unsupported("reference to deleted cells (#REF!) as an argument")
        return self.call(_upper(e.name), e.args)
    if isinstance(e, Apply):
        raise Unsupported("lambda")
    if isinstance(e, Array):
        raise Unsupported("array constant")
    # What is left is an argument left out: it reads as an empty cell, 0 in numbers, "" in text.
    return TDyn(Dyn(num=null_num(), text=None, blank=True, nan=False, parsed=None))


def binary(self: Context, e: Binary) -> T:
    """The binary operations of `translate`."""
    op, lhs, rhs = e.op, e.lhs, e.rhs
    cl, cr = core(lhs), core(rhs)
    if (
        op is BinaryOp.RANGE
        and isinstance(cl, Ref)
        and cl.ref_kind is RefKind.CELL
        and isinstance(cr, Ref)
        and cr.prefix is None
        and cr.ref_kind is RefKind.CELL
    ):
        # A range where one value is wanted: the cell in the formula's own row (a
        # column of cells) or own column (a row of cells); otherwise #VALUE!.
        if self.array:
            raise Unsupported("range in an array formula where one value is wanted")
        prefix = cl.prefix
        sheet = self.sheet_of(prefix)
        p, q = parse_cell_ref(cl.text), parse_cell_ref(cr.text)
        if p is None or q is None:
            raise Unsupported("range form")
        c1, c2 = min(p.col, q.col), max(p.col, q.col)
        if p == q:
            # A1:A1 is the cell A1.
            return self.translate(lhs)
        if c1 == c2:
            if p.abs_row != q.abs_row:
                raise Unsupported("range fixed at one end where one value is wanted")
            r1, r2 = min(p.row, q.row), max(p.row, q.row)
            first = r1 - self.row
            last = r2 - (self.row + self.len - 1) if p.abs_row else r2 - self.row
            if first <= 0 and last >= 0:
                # A single cell: the cell in its row, as a fixed reference (also inside a name).
                if self.len == 1:
                    text = f"${col_name(c1)}${self.row}"
                    return self.translate(Ref(prefix=prefix, ref_kind=RefKind.CELL, text=text))
                return TDyn(self.column(sheet, c1, 0))
            if p.abs_row:
                raise Unsupported("range where one value is wanted, partly beside the formula's rows")
            return TNum(null_num())
        if p.row == q.row:
            if c1 <= self.run_col <= c2:
                r = CellRef(col=self.run_col, row=p.row, abs_col=p.abs_col, abs_row=p.abs_row)
                text = f"{'$' if r.abs_col else ''}{col_name(r.col)}{'$' if r.abs_row else ''}{r.row}"
                return self.translate(Ref(prefix=prefix, ref_kind=RefKind.CELL, text=text))
            return TNum(null_num())
        return TNum(null_num())
    # An error value in a union or intersection is the result (the first one).
    if op in (BinaryOp.UNION, BinaryOp.INTERSECT) and first_error(e) is not None:
        return self.translate(Error(text=first_error(e) or ""))
    if op in (BinaryOp.RANGE, BinaryOp.UNION, BinaryOp.INTERSECT):
        raise Unsupported("range outside a function")
    if op is BinaryOp.CONCAT:
        a, b = self.translate(lhs), self.translate(rhs)
        return TText(a.text(self.lets).add(b.text(self.lets)))
    chain = terms(e)
    if chain is not None:
        # A chain a + b - c ... is taken as one sum, so that every term
        # appears once in the sum and once in the scale it is judged against.
        total: Expr | None = None
        sizes: list[Expr] = []
        for negative, term in chain:
            value = bind(self.lets, self.operand(term).num())
            sizes.append(value.unary("abs"))
            if total is None:
                total = lit(0.0).sub(value) if negative else value
            else:
                total = total.sub(value) if negative else total.add(value)
        if total is None:  # pragma: no cover - `terms` gives two terms at least (Rust: the same let-else)
            raise Unsupported("a sum without terms")
        return TNum(near_zero(total, sizes))
    arithmetic = op in (BinaryOp.MUL, BinaryOp.DIV, BinaryOp.POW)
    if arithmetic:
        a, b = self.operand(lhs), self.operand(rhs)
    else:
        a, b = self.translate(lhs), self.translate(rhs)
    if op is BinaryOp.MUL:
        return TNum(a.num().mul(b.num()))
    if op is BinaryOp.DIV:
        return TNum(divide(self.lets, a.num(), b.num()))
    if op is BinaryOp.POW:
        return TNum(a.num().pow(b.num()))
    return TBool(compare(self.lets, op, a, b))


def operand(self: Context, e: Fx) -> T:
    """An operand of arithmetic: text written out in the formula reads as the number or date it spells, or is an error."""  # noqa: E501
    c = core(e)
    if isinstance(c, Str):
        v = text_as_number(unquote(c.text), date1904=self.wb.date1904)
        return TNum(null_num() if v is None else lit(v))
    return self.translate(e)


def number(self: Context, a: Fx) -> Expr:
    """An argument as a number, under a name if it is more than a column."""
    value = self.operand(a).num()
    return bind(self.lets, value)


def string(self: Context, a: Fx) -> Expr:
    """An argument as text."""
    value = self.translate(a)
    return value.text(self.lets)


def call(self: Context, name: str, args: Sequence[Fx]) -> T:
    """A function call; `name` in upper case."""

    def arity(low: int, high: int) -> None:
        if not low <= len(args) <= high:
            raise Unsupported(f"{name} with {len(args)} arguments")

    def constant(a: Fx, what: str) -> float:
        c = core(a)
        if isinstance(c, Missing):
            return 0.0
        if isinstance(c, Number):
            v = parse_f64(c.text)
            if v is None:
                raise Unsupported(f"{name} {what}")
            return v
        if isinstance(c, Unary) and c.op == "-":
            inner = core(c.expr)
            if isinstance(inner, Number):
                v = parse_f64(inner.text)
                if v is None:
                    raise Unsupported(f"{name} {what}")
                return -v
            raise Unsupported(f"{name} with computed {what}")
        raise Unsupported(f"{name} with computed {what}")

    if name in ("SUM", "COUNT", "AVERAGE"):
        outer = self.summing
        self.summing = name == "SUM"
        try:
            spread = self.spread(args)
        finally:
            self.summing = outer
        total, count = lit(0.0), lit(0.0)
        for item in spread.items:
            if item.kind == "rows":
                rows = _part(item.rows)
                total = total.add(rows.fill_null(lit(0.0)))
                count = count.add(rows.is_not_null().cast(DataType.FLOAT64))
            elif item.kind == "fixed":
                fixed = _part(item.fixed)
                total = total.add(fixed.sum)
                count = count.add(fixed.count)
            else:
                total = total.add(_part(item.sum))
                count = count.add(_part(item.count))
        if name == "SUM":
            return TNum(spread.guard(total))
        if name == "COUNT":
            # COUNT counts numbers and passes over errors.
            return TNum(count)
        return TNum(spread.guard(divide(self.lets, total, count)))
    if name in ("STDEV", "STDEV.S", "STDEVP", "STDEV.P", "VAR", "VAR.S", "VARP", "VAR.P"):
        population = name.endswith(("P", ".P"))
        root = name.startswith("STDEV")
        spread = self.spread(args)
        total, count = lit(0.0), lit(0.0)
        for item in spread.items:
            if item.kind == "rows":
                rows = _part(item.rows)
                total = total.add(rows.fill_null(lit(0.0)))
                count = count.add(rows.is_not_null().cast(DataType.FLOAT64))
            elif item.kind == "fixed":
                fixed = _part(item.fixed)
                total = total.add(fixed.sum)
                count = count.add(fixed.count)
            else:
                raise Unsupported(f"{name} over a growing range")
        count = bind(self.lets, count)
        quotient = divide(self.lets, total, count)
        mean = bind(self.lets, quotient)
        # The sum of squared deviations, taken from the mean as Excel does.
        squares = lit(0.0)
        for item in spread.items:
            if item.kind == "rows":
                rows = _part(item.rows)
                d = rows.sub(mean)
                squares = squares.add(when(rows.is_null(), lit(0.0), d.mul(d)))
            else:
                f = _part(item.fixed)
                squares = squares.add(f.sum_squares).sub(lit(2.0).mul(mean).mul(f.sum)).add(f.count.mul(mean).mul(mean))
        denominator = count if population else count.sub(lit(1.0))
        enough = count.gt_eq(lit(1.0)) if population else count.gt_eq(lit(2.0))
        variance = when(enough, squares.div(denominator), null_num())
        variance = when(variance.lt(lit(0.0)), lit(0.0), variance)
        return TNum(spread.guard(variance.pow(lit(0.5)) if root else variance))
    # Blank cells do not take part; all blank gives 0.
    if name in ("MIN", "MAX"):
        smallest = name == "MIN"
        spread = self.spread(args)
        exprs: list[Expr] = []
        for item in spread.items:
            if item.kind == "rows":
                exprs.append(_part(item.rows))
            elif item.kind == "fixed":
                agg = _part(item.fixed)
                if agg.empty is True:
                    continue
                exprs.append(agg.min if smallest else agg.max)
            else:
                exprs.append(_part(item.min) if smallest else _part(item.max))
        if not exprs:
            # No number at all: 0, unless an error among the arguments is the result.
            return TNum(spread.guard(lit(0.0)))
        combined = _horizontal(exprs, smallest=smallest)
        return TNum(spread.guard(combined.fill_null(lit(0.0))))
    if name == "ABS":
        arity(1, 1)
        return TNum(self.number(args[0]).unary("abs"))
    if name == "INT":
        arity(1, 1)
        return TNum(self.number(args[0]).unary("floor"))
    if name == "SIGN":
        arity(1, 1)
        x = self.number(args[0])
        return TNum(x.gt(lit(0.0)).cast(DataType.FLOAT64).sub(x.lt(lit(0.0)).cast(DataType.FLOAT64)))
    if name == "SQRT":
        arity(1, 1)
        x = self.number(args[0])
        return TNum(when(x.lt(lit(0.0)), null_num(), x.pow(lit(0.5))))
    if name in ("LN", "LOG10"):
        arity(1, 1)
        x = self.number(args[0])
        base = math.e if name == "LN" else 10.0
        return TNum(when(x.lt_eq(lit(0.0)), null_num(), x.log(lit(base))))
    if name == "EXP":
        arity(1, 1)
        return TNum(self.number(args[0]).unary("exp"))
    if name == "POWER":
        arity(2, 2)
        x = self.number(args[0])
        return TNum(x.pow(self.number(args[1])))
    if name == "MOD":
        arity(2, 2)
        n, d = self.number(args[0]), self.number(args[1])
        result = n.sub(d.mul(n.div(d).unary("floor")))
        return TNum(when(d.eq(lit(0.0)), null_num(), result))
    if name in ("ROUND", "ROUNDUP", "ROUNDDOWN", "TRUNC"):
        arity(1 if name == "TRUNC" else 2, 2)
        digits = constant(args[1], "digits") if len(args) > 1 else 0.0
        scale = _powi(10.0, _as_int(digits, 32))
        x = self.number(args[0])
        # Excel rounds halves away from zero.
        # It also sees 8.255 as 8.255 although the binary number is a hair below:
        # values are taken at 15 significant digits.
        scaled = x.unary("abs").mul(lit(scale))
        hair = scaled.mul(lit(2e-15))
        if name == "ROUND":
            whole = scaled.add(lit(0.5)).add(hair).unary("floor")
        elif name == "ROUNDUP":
            whole = scaled.sub(hair).unary("ceil")
        else:
            whole = scaled.add(hair).unary("floor")
        magnitude = whole.div(lit(scale))
        return TNum(when(x.lt(lit(0.0)), lit(0.0).sub(magnitude), magnitude))
    if name == "IF":
        arity(2, 3)
        condition = self.translate(args[0]).truth()
        yes = self.translate(args[1])
        no = self.translate(args[2]) if len(args) > 2 else TBool(lit(value=False))
        try:
            return choose(self.lets, condition, yes, no)
        except Unsupported as err:
            # A truth value in one branch, text in the other: with a fixed condition the
            # branch is known now.
            if err.why != "truth value mixed with text" or not self.is_fixed(args[0], 0):
                raise
            v = self.fixed_number(args[0])
            if v is None:
                raise
            if v != 0.0:
                return self.translate(args[1])
            return self.translate(args[2]) if len(args) > 2 else TBool(lit(value=False))
    if name == "IFERROR":
        arity(2, 2)
        value = self.translate(args[0]).bound(self.lets)
        instead = self.translate(args[1])
        return choose(self.lets, value.is_error(), instead, value)
    if name in ("VLOOKUP", "HLOOKUP"):
        return self.lookup(name, args, arity)
    if name == "OFFSET":
        target = self.offset(args)
        if target.kind == "nowhere":
            return TNum(null_num())
        if target.kind == "fixed":
            b = _part(target.block)
            if b.r1 == b.r2 and b.c1 == b.c2:
                return self.constant(b.sheet, b.r1, b.c1)
        if target.kind == "shifted" and target.height == 1 and target.width == 1:
            if self.row + target.offset < 1:
                return TNum(null_num())
            return TDyn(self.column(target.sheet, target.col, target.offset))
        if target.kind == "gather":
            return self.gather(target.sheet, vertical=target.vertical, line=target.line, index=_part(target.index))
        raise Unsupported("OFFSET range outside an aggregate")
    if name in ("FIND", "SEARCH"):
        arity(2, 3)
        search = name == "SEARCH"
        pattern = self.string(args[0])
        if search:
            # SEARCH reads * ? ~ as wildcards: only for patterns written out.
            p = core(args[0])
            if not (isinstance(p, Str) and not any(c in unquote(p.text) for c in "*?~")):
                raise Unsupported("SEARCH with wildcards or a computed pattern")
        text = self.string(args[1])
        start = self.number(args[2]).unary("floor") if len(args) > 2 else lit(1.0)
        if search:
            pattern, text = pattern.str_("to_lowercase"), text.str_("to_lowercase")
        text = bind(self.lets, text)
        pattern = bind(self.lets, pattern)
        rest = bind(self.lets, text.str_("slice", start.sub(lit(1.0)).cast(DataType.INT64), lit(40_000)))
        found = bind(self.lets, rest.str_("find_literal", pattern))
        # The position is counted in bytes; the text before it gives the characters.
        before = rest.str_("split", pattern).list_first().str_("len_chars")
        chars = when(pattern.str_("len_chars").eq(lit(0, kind="u32")), lit(0.0), before.cast(DataType.FLOAT64))
        position = chars.add(start)
        valid = start.gt_eq(lit(1.0)).and_(start.lt_eq(text.str_("len_chars").cast(DataType.FLOAT64)))
        return TNum(when(found.is_not_null().and_(valid), position, null_num()))
    if name == "ISERROR":
        arity(1, 1)
        return TBool(self.translate(args[0]).is_error())
    # #N/A against the other errors: only where the argument cannot give both.
    if name in ("ISERR", "ISNA"):
        return self.is_na(name, args, arity)
    if name == "ISNUMBER":
        arity(1, 1)
        t = self.translate(args[0]).bound(self.lets)
        if isinstance(t, TNum):
            return TBool(t.e.is_not_null().and_(t.e.is_finite().fill_null(lit(value=False))))
        if isinstance(t, TDyn):
            n = t.d.num
            return TBool(n.is_not_null().and_(n.is_finite().fill_null(lit(value=False))))
        return TBool(lit(value=False))
    if name in ("ISTEXT", "ISNONTEXT"):
        arity(1, 1)
        t = self.translate(args[0])
        if isinstance(t, TText):
            is_text = t.e.is_not_null()
        elif isinstance(t, TDyn) and t.d.text is not None:
            is_text = t.d.text.is_not_null()
        else:
            is_text = lit(value=False)
        return TBool(is_text if name == "ISTEXT" else is_text.not_())
    if name == "ISBLANK":
        arity(1, 1)
        t = self.translate(args[0])
        return TBool(t.d.is_blank() if isinstance(t, TDyn) else lit(value=False))
    if name == "N":
        arity(1, 1)
        t = self.translate(args[0])
        if isinstance(t, TText):
            return TNum(lit(0.0))
        if isinstance(t, TDyn):
            cell = t.d
            if cell.text is not None:
                return TNum(when(cell.text.is_not_null(), lit(0.0), cell.number_part()))
            return TNum(cell.number_part())
        return TNum(t.num())
    if name == "NA":
        arity(0, 0)
        return TNum(null_num())
    if name in ("TRUE", "FALSE"):
        arity(0, 0)
        return TBool(lit(value=name == "TRUE"))
    if name == "PI":
        arity(0, 0)
        return TNum(lit(math.pi))
    if name in ("AND", "OR"):
        items: list[Expr] = []
        for a in args:
            truth = self.translate(a).truth()
            items.append(bind(self.lets, truth))
        if not items:
            raise Unsupported(f"{name} without arguments")
        # An error in any argument is the result.
        error = reduce(lambda x, y: x.or_(y), [e.is_null() for e in items])
        joined = reduce((lambda x, y: x.and_(y)) if name == "AND" else (lambda x, y: x.or_(y)), items)
        return TBool(when(error, null_bool(), joined))
    if name == "NOT":
        arity(1, 1)
        return TBool(self.translate(args[0]).truth().not_())
    if name == "CHOOSE":
        if len(args) < 2:
            raise Unsupported("CHOOSE without values")
        index = bind(self.lets, self.number(args[0]).unary("floor"))
        # Outside 1..n is an error.
        chosen: T = TNum(null_num())
        for i in range(len(args) - 1, 0, -1):
            value = self.translate(args[i])
            here = when(index.is_null(), lit(value=False), index.eq(lit(float(i))))
            chosen = choose(self.lets, here, value, chosen)
        return chosen
    if name == "CONCATENATE":
        if not args:
            raise Unsupported("CONCATENATE without arguments")
        joined_text: Expr | None = None
        for a in args:
            piece = self.translate(a).text(self.lets)
            joined_text = piece if joined_text is None else joined_text.add(piece)
        if joined_text is None:  # pragma: no cover - the arguments are not empty (Rust: the same let-else)
            raise Unsupported("CONCATENATE without arguments")
        return TText(joined_text)
    if name == "LEN":
        arity(1, 1)
        return TNum(self.string(args[0]).str_("len_chars").cast(DataType.FLOAT64))
    if name in ("UPPER", "LOWER"):
        arity(1, 1)
        s = self.string(args[0])
        return TText(s.str_("to_uppercase") if name == "UPPER" else s.str_("to_lowercase"))
    if name in ("LEFT", "RIGHT"):
        arity(1, 2)
        s = self.string(args[0])
        if len(args) > 1:
            count = bind(self.lets, self.number(args[1]).unary("floor"))
        else:
            count = lit(1.0)
        cut = s.str_("head" if name == "LEFT" else "tail", count.cast(DataType.INT64))
        # Nothing for a count of 0, an error for a negative one.
        return TText(when(count.lt(lit(0.0)), null_text(), when(count.eq(lit(0.0)), lit(""), cut)))
    if name == "MID":
        arity(3, 3)
        s = self.string(args[0])
        start = bind(self.lets, self.number(args[1]).unary("floor"))
        count = bind(self.lets, self.number(args[2]).unary("floor"))
        cut = s.str_("slice", start.sub(lit(1.0)).cast(DataType.INT64), count.cast(DataType.INT64))
        return TText(when(start.lt(lit(1.0)).or_(count.lt(lit(0.0))), null_text(), cut))
    if name == "EXACT":
        arity(2, 2)
        s = self.string(args[0])
        return TBool(s.eq(self.string(args[1])))
    if name == "VALUE":
        arity(1, 1)
        return TNum(self.number(args[0]))
    if name in ("YEAR", "MONTH", "DAY"):
        arity(1, 1)
        serial = self.number(args[0])
        days, zero, leap = self.serial_days(serial)
        y, m, d = civil(self.lets, days)
        # Serial 0 reads as the 0th of January 1900, serial 60 as 29 February 1900.
        if name == "YEAR":
            part, at_zero, at_leap = y, 1900.0, 1900.0
        elif name == "MONTH":
            part, at_zero, at_leap = m, 1.0, 2.0
        else:
            part, at_zero, at_leap = d, 0.0, 29.0
        return TNum(when(zero, lit(at_zero), when(leap, lit(at_leap), part)))
    if name == "WEEKDAY":
        arity(1, 2)
        kind = constant(args[1], "type") if len(args) > 1 else 1.0
        kept = self.number(args[0]).unary("floor").add(lit(1462.0 if self.wb.date1904 else 0.0))
        serial = bind(self.lets, kept)
        lets = self.lets

        # Excel's own count of days, the day that never was included: serial 1 is a Sunday.
        def modulo(e: Expr) -> Expr:
            e = bind(lets, e)
            return e.sub(floor_div(e, 7.0).mul(lit(7.0)))

        k = _as_int(kind, 64)
        if k == 1:
            day = modulo(serial.sub(lit(1.0))).add(lit(1.0))
        elif k == 2:
            day = modulo(serial.sub(lit(2.0))).add(lit(1.0))
        elif k == 3:
            day = modulo(serial.sub(lit(2.0)))
        else:
            raise Unsupported("WEEKDAY type")
        return TNum(when(serial.lt(lit(0.0)), null_num(), day))
    if name == "DATE":
        arity(3, 3)
        kept = self.number(args[0]).unary("floor")
        year = bind(self.lets, kept)
        month = self.number(args[1]).unary("floor")
        day = self.number(args[2]).unary("floor")
        # Years below 1900 count from 1900.
        year = when(year.lt(lit(1900.0)), year.add(lit(1900.0)), year)
        kept = days_from_civil(self.lets, year, month, day)
        days = bind(self.lets, kept)
        if self.wb.date1904:
            serial = days.add(lit(24_107.0))
        else:
            # Up to 28 February 1900 Excel's count is one behind.
            serial = when(days.lt(lit(-25_508.0)), days.add(lit(25_568.0)), days.add(lit(25_569.0)))
        serial = bind(self.lets, serial)
        return TNum(when(serial.lt(lit(0.0)), null_num(), serial))
    return self.call_more(name, args)


def lookup(self: Context, name: str, args: Sequence[Fx], arity: _Arity) -> T:
    """`VLOOKUP` and `HLOOKUP` (an arm of `call`)."""
    arity(3, 4)
    key = self.translate(args[0]).bound(self.lets)
    # The kind of match: fixed, or per row (both are computed and one taken).
    exact: bool | None
    a = core(args[3]) if len(args) > 3 else None
    if a is None:
        exact = False
    elif isinstance(a, Missing):
        exact = True
    elif isinstance(a, Bool):
        exact = _eq_ignore_ascii_case(a.text, "FALSE")
    elif isinstance(a, Number):
        exact = parse_f64(a.text) == 0.0
    elif (
        isinstance(a, Call)
        and not a.args
        and (_eq_ignore_ascii_case(a.name, "TRUE") or _eq_ignore_ascii_case(a.name, "FALSE"))
    ):
        exact = _eq_ignore_ascii_case(a.name, "FALSE")
    elif self.is_fixed(a, 0):
        v = self.fixed_number(a)
        if v is None:
            return TNum(null_num())
        exact = v == 0.0
    else:
        exact = None
    if name == "VLOOKUP":
        moving = self.moving_table(args[1])
        if moving is not None:
            table, lo, hi = moving
            index = self.number(args[2])
            if exact is not None:
                return self.lookup_in(key, table, index, vertical=True, exact=exact, window=(lo, hi))
            raise Unsupported("VLOOKUP in a moving table with a computed kind of match")
    block = self.table(args[1])
    if block is None:
        # The table is #REF!: so is the result, unless the key is an error itself.
        key_error = key.is_error()
        self.last_na = (key_error, lit(value=False))
        return TNum(null_num())
    index = self.number(args[2])
    vertical = name == "VLOOKUP"
    if exact is not None:
        return self.lookup_at(key, block, index, vertical=vertical, exact=exact)
    approximate = self.translate(args[3]).truth()
    index = bind(self.lets, index)
    found_a = self.lookup_at(key, block, index, vertical=vertical, exact=False)
    found_e = self.lookup_at(key, block, index, vertical=vertical, exact=True)
    return choose(self.lets, approximate, found_a, found_e)


def is_na(self: Context, name: str, args: Sequence[Fx], arity: _Arity) -> T:
    """`ISERR` and `ISNA` (an arm of `call`)."""
    arity(1, 1)
    self.last_na = None
    value = self.translate(args[0])

    # A lookup knows which of its errors are #N/A.
    # Through ABS, INT, a sign or parentheses an error stays the same error.
    def peel(e: Fx) -> Fx:
        c = core(e)
        if isinstance(c, Unary) and c.op in ("-", "+"):
            return peel(c.expr)
        if isinstance(c, Call) and len(c.args) == 1 and _upper(c.name) in ("ABS", "INT"):
            return peel(c.args[0])
        return c

    peeled = peel(args[0])
    taken = _last_na(self)
    self.last_na = None
    if isinstance(peeled, Call) and taken is not None:
        key_error, na = taken
        inner = peeled.args
        if _upper(peeled.name) in ("VLOOKUP", "HLOOKUP", "MATCH") and inner:
            key_kinds = self.kinds(inner[0]).err
            has_na, has_other = key_kinds & NA != 0, key_kinds & OTHER != 0
            if has_na and has_other:
                raise Unsupported(f"{name} over a lookup key with errors of several kinds")
            key_na = lit(value=True) if has_na else lit(value=False)
            na = when(key_error, key_na, na)
            na = bind(self.lets, na)
            return TBool(na if name == "ISNA" else value.is_error().and_(na.not_()))
    kinds = self.kinds(args[0]).err
    wanted, other = (NA, OTHER) if name == "ISNA" else (OTHER, NA)
    if kinds & wanted != 0 and kinds & other != 0:
        raise Unsupported(f"{name} over errors of several kinds")
    return TBool(value.is_error() if kinds & wanted != 0 else lit(value=False))


def _last_na(self: Context) -> tuple[Expr, Expr] | None:
    """What the last lookup left (read through a call: the translation above may have set it)."""
    return self.last_na


def col_expr(name: str) -> Expr:
    """A column."""
    return col(name)


def divide(lets: Lets, a: Expr, b: Expr) -> Expr:
    """Division; by zero is an error."""
    b = bind(lets, b)
    return when(b.eq(lit(0.0)), null_num(), a.div(b))


def near_zero(result: Expr, sizes: list[Expr]) -> Expr:
    """Excel and LibreOffice take a sum or difference as exactly 0 when it is vanishingly small against its terms.

    (The rounding noise of binary arithmetic.)
    """
    scale = _horizontal(sizes, smallest=False)
    return when(result.unary("abs").lt(scale.mul(lit(3.6e-15))), lit(0.0), result)
