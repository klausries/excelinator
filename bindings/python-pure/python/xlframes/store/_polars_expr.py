# SPDX-License-Identifier: MIT OR Apache-2.0
"""Polars expressions as they are written in Python, read into `pl.Expr` (`crates/xl-polars/src/expr.rs`).

`pl.col("revenue").rolling_mean(3).over("region")`,
`pl.when(pl.col("qty") > 10).then(pl.lit("many")).otherwise(pl.lit("few"))`,
`pl.col("name").str.to_uppercase()`, `(pl.col("a") + pl.col("b")) / 2`.

What is read: the functions of `pl` and the methods of an expression and of its `str`, `dt`,
`list`, `arr`, `struct` and `cat` named in `METHODS`, with their arguments by place or by name
as Python takes them; numbers, texts, `True`, `False`, `None`, lists; the operators
`+ - * / // % **`, the comparisons, `& | ^ ~`. A name that is not read is said, with those that
are like it. The text is read by a parser of its own, as in Rust: nothing of it is run as Python.
"""

from __future__ import annotations

import math
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Literal

import polars as pl
from polars.exceptions import PolarsError

from xlframes.regions._text import WHITESPACE, debug, is_alphabetic, is_alphanumeric

from . import _polars_reshape, _polars_types
from ._backend import StoreError
from ._polars_types import DType

__all__ = ["FUNCTIONS", "METHODS", "parse"]


@dataclass(frozen=True)
class _Pl:
    """The module `pl`."""


@dataclass(frozen=True)
class _Space:
    """The `str`, `dt`, … of an expression."""

    expr: pl.Expr
    name: str


@dataclass(frozen=True)
class _When:
    """`pl.when(…).then(…)` so far: the pairs, and a condition that waits for its value."""

    done: tuple[tuple[pl.Expr, pl.Expr], ...]
    waiting: pl.Expr | None


@dataclass(frozen=True)
class _Int:
    x: int


@dataclass(frozen=True)
class _Float:
    x: float


@dataclass(frozen=True)
class _Text:
    s: str


@dataclass(frozen=True)
class _Bool:
    b: bool


@dataclass(frozen=True)
class _None:
    pass


@dataclass(frozen=True)
class _List:
    items: tuple[V, ...]


@dataclass(frozen=True)
class _Type:
    d: DType


#: What a part of an expression is while it is read.
V = _Pl | pl.Expr | _Space | _When | _Int | _Float | _Text | _Bool | _None | _List | _Type

_I64 = (-(2**63), 2**63 - 1)


def _lit_int(x: int) -> pl.Expr:
    """A whole number as Rust's `lit(i64)` makes it: of no type of its own until it meets a column."""
    return pl.lit(x)


def _lit_float(x: float) -> pl.Expr:
    return pl.lit(x)


def _fold(done: tuple[tuple[pl.Expr, pl.Expr], ...], rest: pl.Expr) -> pl.Expr:
    for c, t in reversed(done):
        rest = pl.when(c).then(t).otherwise(rest)
    return rest


def _expr(v: V) -> pl.Expr:
    if isinstance(v, pl.Expr):
        return v
    if isinstance(v, _Int):
        return _lit_int(v.x)
    if isinstance(v, _Float):
        return _lit_float(v.x)
    if isinstance(v, _Text):
        return pl.lit(v.s)
    if isinstance(v, _Bool):
        return pl.lit(v.b)
    if isinstance(v, _None):
        return pl.lit(None)
    if isinstance(v, _When):
        if v.waiting is not None:
            raise StoreError("a `when` without its `then`")
        return _fold(v.done, pl.lit(None))
    if isinstance(v, _List):
        return pl.lit(_series(v.items))
    if isinstance(v, _Pl):
        raise StoreError("`pl` alone is no expression")
    if isinstance(v, _Space):
        raise StoreError(f"`.{v.name}` alone is no expression: a method of it is missing")
    raise StoreError(f"the type {_polars_reshape.display(v.d)} is no expression")


def _series(items: tuple[V, ...]) -> pl.Series:
    """A list of plain values as a series (for `is_in`, `replace`, …)."""
    if all(isinstance(v, _Int | _None) for v in items):
        return pl.Series("", [v.x if isinstance(v, _Int) else None for v in items], dtype=pl.Int64)
    if all(isinstance(v, _Int | _Float | _None) for v in items):
        return pl.Series("", [float(v.x) if isinstance(v, _Int | _Float) else None for v in items], dtype=pl.Float64)
    if all(isinstance(v, _Text | _None) for v in items):
        return pl.Series("", [v.s if isinstance(v, _Text) else None for v in items], dtype=pl.String)
    if all(isinstance(v, _Bool | _None) for v in items):
        return pl.Series("", [v.b if isinstance(v, _Bool) else None for v in items], dtype=pl.Boolean)
    raise StoreError(
        "a list holds numbers, or texts, or truth values, not a mixture (lists of expressions go where a function "
        "takes several, such as pl.concat_str)"
    )


@dataclass
class _Args:
    """The arguments of a call: by place, and by name; what is left over is said."""

    what: str
    place: list[V]
    named: list[tuple[str, V]]
    used: int = 0
    seen: list[str] = field(default_factory=list[str])

    def take(self, k: int, name: str) -> V | None:
        for n, v in self.named:
            if n == name:
                self.seen.append(name)
                return v
        if k < len(self.place):
            self.used = max(self.used, k + 1)
            return self.place[k]
        return None

    def need(self, k: int, name: str) -> V:
        v = self.take(k, name)
        if v is None:
            raise StoreError(f"{self.what} needs `{name}`")
        return v

    def expr(self, k: int, name: str) -> pl.Expr:
        return _expr(self.need(k, name))

    def expr_or(self, k: int, name: str, default: pl.Expr) -> pl.Expr:
        v = self.take(k, name)
        return default if v is None else _expr(v)

    def whole(self, k: int, name: str, default: int | None) -> int:
        v = self.take(k, name)
        if isinstance(v, _Int):
            return v.x
        if isinstance(v, _Float) and math.isfinite(v.x) and v.x == math.trunc(v.x):
            return int(v.x)
        if v is None and default is not None:
            return default
        if v is None:
            raise StoreError(f"{self.what} needs `{name}`")
        raise StoreError(f"`{name}` of {self.what} is a whole number")

    def flag(self, k: int, name: str, *, default: bool) -> bool:
        v = self.take(k, name)
        if isinstance(v, _Bool):
            return v.b
        if v is None:
            return default
        raise StoreError(f"`{name}` of {self.what} is True or False")

    def text(self, k: int, name: str) -> str:
        v = self.need(k, name)
        if isinstance(v, _Text):
            return v.s
        raise StoreError(f"`{name}` of {self.what} is a text")

    def text_or(self, k: int, name: str, default: str) -> str:
        v = self.take(k, name)
        if isinstance(v, _Text):
            return v.s
        if v is None or isinstance(v, _None):
            return default
        raise StoreError(f"`{name}` of {self.what} is a text")

    def dtype(self, k: int, name: str) -> DType:
        v = self.need(k, name)
        if isinstance(v, _Type):
            return v.d
        raise StoreError(f"`{name}` of {self.what} is a type such as pl.Int64")

    def exprs(self) -> list[pl.Expr]:
        """All arguments by place as expressions; a list in the first place is its items, a text that column."""
        self.used = len(self.place)
        only = self.place[0] if len(self.place) == 1 else None
        items = list(only.items) if isinstance(only, _List) else list(self.place)
        return [pl.col(v.s) if isinstance(v, _Text) else _expr(v) for v in items]

    def done(self) -> None:
        """Nothing was given that the call does not take."""
        if self.used < len(self.place):
            raise StoreError(f"{self.what} takes {self.used} arguments by place, not {len(self.place)}")
        for n, _ in self.named:
            if n not in self.seen:
                raise StoreError(f"{self.what} takes no `{n}`")


def _window(a: _Args) -> tuple[int, int, bool]:
    size = a.whole(0, "window_size", None)
    got = a.take(2, "min_samples")
    if got is None:
        got = a.take(9, "min_periods")
    least = got.x if isinstance(got, _Int) else size
    return size, least, a.flag(3, "center", default=False)


def _sorted(a: _Args) -> tuple[bool, bool]:
    return a.flag(0, "descending", default=False), a.flag(1, "nulls_last", default=False)


def _unit(text: str) -> str:
    if text in ("ns", "us", "ms"):
        return text
    raise StoreError(f"{debug(text)} is no unit of time; there are ns, us and ms")


@dataclass(frozen=True)
class _Parsing:
    format: str | None
    strict: bool
    exact: bool


def _parsing(a: _Args, k: int) -> _Parsing:
    f = a.take(k, "format")
    return _Parsing(f.s if isinstance(f, _Text) else None, a.flag(9, "strict", default=True),
                    a.flag(9, "exact", default=True))  # fmt: skip


#: The methods read, as `space.name` (the space empty for those of an expression itself).
METHODS = (
    ".alias", ".cast", ".sum", ".mean", ".median", ".min", ".max", ".std", ".var", ".count", ".len", ".n_unique",
    ".null_count", ".first", ".last", ".product", ".quantile", ".mode", ".any", ".all",
    ".abs", ".sqrt", ".cbrt", ".exp", ".log", ".log10", ".log1p", ".pow", ".sign", ".round", ".round_sig_figs",
    ".floor", ".ceil", ".clip", ".sin", ".cos", ".tan", ".arcsin", ".arccos", ".arctan", ".sinh", ".cosh", ".tanh",
    ".degrees", ".radians",
    ".is_null", ".is_not_null", ".is_nan", ".is_not_nan", ".is_finite", ".is_infinite", ".is_in", ".is_between",
    ".is_duplicated", ".is_unique", ".is_first_distinct", ".is_last_distinct", ".not_", ".eq", ".ne", ".lt", ".le",
    ".gt", ".ge", ".and_", ".or_", ".xor",
    ".add", ".sub", ".mul", ".truediv", ".floordiv", ".mod", ".neg",
    ".fill_null", ".fill_nan", ".forward_fill", ".backward_fill", ".interpolate", ".replace", ".replace_strict",
    ".shift", ".diff", ".pct_change", ".cum_sum", ".cum_prod", ".cum_min", ".cum_max", ".cum_count",
    ".rolling_mean", ".rolling_sum", ".rolling_min", ".rolling_max", ".rolling_std", ".rolling_var", ".rolling_median",
    ".ewm_mean", ".rank", ".over", ".sort", ".reverse", ".skew", ".kurtosis", ".rle_id",
    ".when", ".then", ".otherwise",
    "str.len_chars", "str.len_bytes", "str.to_uppercase", "str.to_lowercase", "str.strip_chars",
    "str.strip_chars_start", "str.strip_chars_end", "str.strip_prefix", "str.strip_suffix", "str.starts_with",
    "str.ends_with", "str.contains", "str.find",
    "str.replace", "str.replace_all", "str.slice", "str.head", "str.tail", "str.split", "str.zfill", "str.pad_start",
    "str.pad_end", "str.extract", "str.extract_all", "str.count_matches", "str.reverse", "str.to_integer",
    "str.to_date", "str.to_datetime",
    "str.to_time", "str.strptime", "str.to_decimal", "str.join", "str.json_decode",
    "dt.year", "dt.month", "dt.day", "dt.hour", "dt.minute", "dt.second", "dt.millisecond", "dt.microsecond",
    "dt.nanosecond", "dt.weekday", "dt.week", "dt.ordinal_day", "dt.quarter", "dt.iso_year", "dt.is_leap_year",
    "dt.days_in_month", "dt.date",
    "dt.time", "dt.to_string", "dt.strftime", "dt.truncate", "dt.round", "dt.offset_by", "dt.month_start",
    "dt.month_end", "dt.total_days", "dt.total_hours", "dt.total_minutes", "dt.total_seconds",
    "dt.total_milliseconds", "dt.timestamp", "dt.epoch",
    "dt.cast_time_unit", "dt.replace_time_zone", "dt.convert_time_zone",
    "list.len", "list.sum", "list.mean", "list.median", "list.min", "list.max", "list.std", "list.var", "list.get",
    "list.first", "list.last", "list.join", "list.sort", "list.slice", "list.head", "list.tail", "list.contains",
    "list.arg_min", "list.arg_max", "list.to_array",
    "arr.len", "arr.sum", "arr.mean", "arr.median", "arr.min", "arr.max", "arr.std", "arr.var", "arr.get", "arr.join",
    "arr.sort", "arr.to_list", "arr.arg_min", "arr.arg_max",
    "struct.field", "cat.get_categories", "cat.len_chars", "cat.len_bytes",
)  # fmt: skip

#: The functions of `pl` read.
FUNCTIONS = (
    "col", "lit", "when", "len", "sum", "mean", "median", "min", "max", "first", "last", "count", "n_unique",
    "concat_str", "coalesce", "max_horizontal", "min_horizontal", "sum_horizontal", "mean_horizontal", "struct",
    "concat_list", "int_range", "all_horizontal", "any_horizontal",
)  # fmt: skip


def _common(a: str, b: str) -> int:
    """How many characters two words begin with alike."""
    return next((k for k, (x, y) in enumerate(zip(a, b, strict=False)) if x != y), min(len(a), len(b)))


def _like(name: str, among: tuple[str, ...]) -> str:
    near = [m for m in among if name in m or m.lstrip(".") in name or _common(m, name) >= 4][:8]
    return f"; like it there are {', '.join(near)}" if near else ""


def _function(name: str, a: _Args) -> V:
    def one(f: Callable[[pl.Expr], pl.Expr]) -> pl.Expr:
        return f(pl.col(a.text(0, "name")))

    simple: dict[str, Callable[[pl.Expr], pl.Expr]] = {
        "sum": pl.Expr.sum, "mean": pl.Expr.mean, "median": pl.Expr.median, "min": pl.Expr.min, "max": pl.Expr.max,
        "first": pl.Expr.first, "last": pl.Expr.last, "count": pl.Expr.count, "n_unique": pl.Expr.n_unique,
    }  # fmt: skip
    if name == "col":
        e = pl.col(a.text(0, "name"))
    elif name == "lit":
        e = _expr(a.need(0, "value"))
    elif name == "when":
        return _When((), a.expr(0, "predicate"))
    elif name in ("len", "count") and not a.place:
        e = pl.len()
    elif name in simple:
        e = one(simple[name])
    elif name == "concat_str":
        sep, ignore = a.text_or(9, "separator", ""), a.flag(9, "ignore_nulls", default=False)
        e = pl.concat_str(a.exprs(), separator=sep, ignore_nulls=ignore)
    elif name == "coalesce":
        e = pl.coalesce(a.exprs())
    elif name == "max_horizontal":
        e = pl.max_horizontal(a.exprs())
    elif name == "min_horizontal":
        e = pl.min_horizontal(a.exprs())
    elif name == "sum_horizontal":
        e = pl.sum_horizontal(a.exprs(), ignore_nulls=True)
    elif name == "mean_horizontal":
        e = pl.mean_horizontal(a.exprs(), ignore_nulls=True)
    elif name == "all_horizontal":
        e = pl.all_horizontal(a.exprs())
    elif name == "any_horizontal":
        e = pl.any_horizontal(a.exprs())
    elif name == "struct":
        e = pl.struct(a.exprs())
    elif name == "concat_list":
        e = pl.concat_list(a.exprs())
    elif name == "int_range":
        first, second = a.expr(0, "start"), a.take(1, "end")
        start, end = (first, _expr(second)) if second is not None else (_lit_int(0), first)
        e = pl.int_range(start, end, a.whole(2, "step", 1), dtype=pl.Int64)
    else:
        raise StoreError(f"pl.{name} is not read here{_like(name, FUNCTIONS)}")
    a.done()
    return e


def _fill_strategy(how: str) -> str:
    if how in ("forward", "backward", "mean", "min", "max", "zero", "one"):
        return how
    raise StoreError(f"the strategy is forward, backward, mean, min, max, zero or one, not {debug(how)}")


def _ewm(x: pl.Expr, a: _Args) -> pl.Expr:
    span, alpha, com, half_life = a.take(9, "span"), a.take(9, "alpha"), a.take(9, "com"), a.take(9, "half_life")
    if isinstance(span, _Int | _Float):
        n = int(span.x)
        if n < 1:
            raise StoreError("span >= 1")  # Rust's `and_span` asserts it
        a_ = 2.0 / (n + 1.0)
    elif isinstance(alpha, _Float):
        a_ = alpha.x
    elif isinstance(com, _Int | _Float):
        a_ = 1.0 / (1.0 + float(com.x))
    elif isinstance(half_life, _Int | _Float):
        a_ = 1.0 - math.exp(-math.log(2.0) / float(half_life.x))
    else:
        raise StoreError("ewm_mean needs one of span, alpha, com, half_life (by name)")
    return x.ewm_mean(alpha=a_, adjust=True, min_samples=1, ignore_nulls=True)


def _rank(x: pl.Expr, a: _Args) -> pl.Expr:
    how = a.text_or(0, "method", "average")
    methods: dict[str, Literal["average", "min", "max", "dense", "ordinal"]] = {
        "average": "average", "min": "min", "max": "max", "dense": "dense", "ordinal": "ordinal",
    }  # fmt: skip
    if how not in methods:
        raise StoreError(f"the method of a rank is average, min, max, dense or ordinal, not {debug(how)}")
    return x.rank(methods[how], descending=a.flag(1, "descending", default=False))


def _closed(a: _Args) -> str:
    closed = a.text_or(2, "closed", "both")
    if closed not in ("both", "left", "right", "none"):
        raise StoreError(f"closed is both, left, right or none, not {debug(closed)}")
    return closed


def _zone(v: V | None) -> str | None:
    return v.s if isinstance(v, _Text) else None


_ROLLING: dict[str, Callable[[pl.Expr, int, int, bool], pl.Expr]] = {
    "rolling_mean": lambda x, n, m, c: x.rolling_mean(n, min_samples=m, center=c),
    "rolling_sum": lambda x, n, m, c: x.rolling_sum(n, min_samples=m, center=c),
    "rolling_min": lambda x, n, m, c: x.rolling_min(n, min_samples=m, center=c),
    "rolling_max": lambda x, n, m, c: x.rolling_max(n, min_samples=m, center=c),
    "rolling_std": lambda x, n, m, c: x.rolling_std(n, min_samples=m, center=c),
    "rolling_var": lambda x, n, m, c: x.rolling_var(n, min_samples=m, center=c),
    "rolling_median": lambda x, n, m, c: x.rolling_median(n, min_samples=m, center=c),
}
_CUMULATIVE: dict[str, Callable[[pl.Expr, bool], pl.Expr]] = {
    "cum_sum": lambda x, r: x.cum_sum(reverse=r),
    "cum_prod": lambda x, r: x.cum_prod(reverse=r),
    "cum_min": lambda x, r: x.cum_min(reverse=r),
    "cum_max": lambda x, r: x.cum_max(reverse=r),
    "cum_count": lambda x, r: x.cum_count(reverse=r),
}
_TOTAL: dict[str, Callable[[pl.Expr, bool], pl.Expr]] = {
    "total_days": lambda x, f: x.dt.total_days(fractional=f),
    "total_hours": lambda x, f: x.dt.total_hours(fractional=f),
    "total_minutes": lambda x, f: x.dt.total_minutes(fractional=f),
    "total_seconds": lambda x, f: x.dt.total_seconds(fractional=f),
    "total_milliseconds": lambda x, f: x.dt.total_milliseconds(fractional=f),
}


def _plain(x: pl.Expr, name: str, a: _Args) -> pl.Expr | None:
    """The methods of an expression itself; None where `name` is none of them."""
    unary: dict[str, Callable[[pl.Expr], pl.Expr]] = {
        "sum": pl.Expr.sum, "mean": pl.Expr.mean, "median": pl.Expr.median, "min": pl.Expr.min, "max": pl.Expr.max,
        "count": pl.Expr.count, "len": pl.Expr.len, "n_unique": pl.Expr.n_unique, "null_count": pl.Expr.null_count,
        "first": pl.Expr.first, "last": pl.Expr.last, "product": pl.Expr.product, "abs": pl.Expr.abs,
        "sqrt": pl.Expr.sqrt, "cbrt": pl.Expr.cbrt, "exp": pl.Expr.exp, "log1p": pl.Expr.log1p, "sign": pl.Expr.sign,
        "floor": pl.Expr.floor, "ceil": pl.Expr.ceil, "sin": pl.Expr.sin, "cos": pl.Expr.cos, "tan": pl.Expr.tan,
        "arcsin": pl.Expr.arcsin, "arccos": pl.Expr.arccos, "arctan": pl.Expr.arctan, "sinh": pl.Expr.sinh,
        "cosh": pl.Expr.cosh, "tanh": pl.Expr.tanh, "degrees": pl.Expr.degrees, "radians": pl.Expr.radians,
        "is_null": pl.Expr.is_null, "is_not_null": pl.Expr.is_not_null, "is_nan": pl.Expr.is_nan,
        "is_not_nan": pl.Expr.is_not_nan, "is_finite": pl.Expr.is_finite, "is_infinite": pl.Expr.is_infinite,
        "is_duplicated": pl.Expr.is_duplicated, "is_unique": pl.Expr.is_unique,
        "is_first_distinct": pl.Expr.is_first_distinct, "is_last_distinct": pl.Expr.is_last_distinct,
        "not_": pl.Expr.not_, "forward_fill": pl.Expr.forward_fill, "backward_fill": pl.Expr.backward_fill,
        "interpolate": pl.Expr.interpolate, "reverse": pl.Expr.reverse, "rle_id": pl.Expr.rle_id,
    }  # fmt: skip
    binary: dict[str, Callable[[pl.Expr, pl.Expr], pl.Expr]] = {
        "eq": pl.Expr.eq, "ne": pl.Expr.ne, "lt": pl.Expr.lt, "le": pl.Expr.le, "gt": pl.Expr.gt, "ge": pl.Expr.ge,
        "and_": pl.Expr.and_, "or_": pl.Expr.or_, "xor": pl.Expr.xor, "add": pl.Expr.add, "sub": pl.Expr.sub,
        "mul": pl.Expr.mul, "truediv": pl.Expr.truediv, "floordiv": pl.Expr.floordiv, "mod": pl.Expr.mod,
    }  # fmt: skip
    if name in unary:
        return unary[name](x)
    if name in binary:
        return binary[name](x, a.expr(0, "other"))
    if name in _ROLLING:
        size, least, center = _window(a)
        return _ROLLING[name](x, size, least, center)
    if name in _CUMULATIVE:
        return _CUMULATIVE[name](x, a.flag(0, "reverse", default=False))
    if name == "alias":
        return x.alias(a.text(0, "name"))
    if name == "cast":
        to = a.dtype(0, "dtype")
        return x.cast(to, strict=a.flag(1, "strict", default=True))
    if name in ("std", "var"):
        ddof = a.whole(0, "ddof", 1)
        return x.std(ddof) if name == "std" else x.var(ddof)
    if name == "quantile":
        return x.quantile(a.expr(0, "quantile"), interpolation="linear")
    if name == "mode":
        return x.mode(maintain_order=True)
    if name in ("any", "all"):
        ignore = a.flag(0, "ignore_nulls", default=True)
        return x.any(ignore_nulls=ignore) if name == "any" else x.all(ignore_nulls=ignore)
    if name == "log":
        return x.log(a.expr_or(0, "base", _lit_float(math.e)))
    if name == "log10":
        return x.log(_lit_float(10.0))
    if name == "pow":
        return x.pow(a.expr(0, "exponent"))
    if name == "round":
        return x.round(a.whole(0, "decimals", 0))
    if name == "round_sig_figs":
        return x.round_sig_figs(a.whole(0, "digits", None))
    if name == "clip":
        lo, hi = a.take(0, "lower_bound"), a.take(1, "upper_bound")
        if lo is None and hi is None:
            return x
        return x.clip(None if lo is None else _expr(lo), None if hi is None else _expr(hi))
    if name == "is_in":
        # A list of values is one collection to look in (not a value per row).
        got = a.need(0, "other")
        other = pl.lit(_series(got.items)).implode() if isinstance(got, _List) else _expr(got)
        return x.is_in(other, nulls_equal=a.flag(1, "nulls_equal", default=False))
    if name == "is_between":
        closed = _closed(a)
        return x.is_between(a.expr(0, "lower_bound"), a.expr(1, "upper_bound"), closed)  # type: ignore[arg-type]
    if name == "neg":
        return _lit_int(0) - x
    if name == "fill_null":
        how = a.take(1, "strategy")
        if isinstance(how, _Text):
            return x.fill_null(strategy=_fill_strategy(how.s))  # type: ignore[arg-type]
        return x.fill_null(a.expr(0, "value"))
    if name == "fill_nan":
        return x.fill_nan(a.expr(0, "value"))
    if name == "replace":
        return x.replace(a.expr(0, "old"), a.expr(1, "new"))
    if name == "replace_strict":
        old, new = a.expr(0, "old"), a.expr(1, "new")
        default = a.take(2, "default")
        given = a.take(3, "return_dtype")
        dtype = given.d if isinstance(given, _Type) else None
        if default is None:
            return x.replace_strict(old, new, return_dtype=dtype)
        return x.replace_strict(old, new, default=_expr(default), return_dtype=dtype)
    if name == "shift":
        fill = a.take(1, "fill_value")
        n = a.expr_or(0, "n", _lit_int(1))
        return x.shift(n) if fill is None else x.shift(n, fill_value=_expr(fill))
    if name == "diff":
        return x.diff(a.expr_or(0, "n", _lit_int(1)), null_behavior="ignore")
    if name == "pct_change":
        return x.pct_change(a.expr_or(0, "n", _lit_int(1)))
    if name == "ewm_mean":
        return _ewm(x, a)
    if name == "rank":
        return _rank(x, a)
    if name == "over":
        return x.over(a.exprs())
    if name == "sort":
        descending, nulls_last = _sorted(a)
        return x.sort(descending=descending, nulls_last=nulls_last)
    if name == "skew":
        return x.skew(bias=a.flag(0, "bias", default=True))
    if name == "kurtosis":
        return x.kurtosis(fisher=a.flag(0, "fisher", default=True), bias=a.flag(1, "bias", default=True))
    return None


def _str(x: pl.Expr, name: str, a: _Args) -> pl.Expr | None:
    s = x.str
    if name in ("len_chars", "len_bytes", "to_uppercase", "to_lowercase", "reverse"):
        return {"len_chars": s.len_chars, "len_bytes": s.len_bytes, "to_uppercase": s.to_uppercase,
                "to_lowercase": s.to_lowercase, "reverse": s.reverse}[name]()  # fmt: skip
    if name in ("strip_chars", "strip_chars_start", "strip_chars_end"):
        chars = a.expr_or(0, "characters", pl.lit(None))
        return {"strip_chars": s.strip_chars, "strip_chars_start": s.strip_chars_start,
                "strip_chars_end": s.strip_chars_end}[name](chars)  # fmt: skip
    if name in ("strip_prefix", "starts_with"):
        return s.strip_prefix(a.expr(0, "prefix")) if name == "strip_prefix" else s.starts_with(a.expr(0, "prefix"))
    if name in ("strip_suffix", "ends_with"):
        return s.strip_suffix(a.expr(0, "suffix")) if name == "strip_suffix" else s.ends_with(a.expr(0, "suffix"))
    if name in ("contains", "find"):
        pattern = a.expr(0, "pattern")
        literal = a.flag(1, "literal", default=False)
        if literal:
            return s.contains(pattern, literal=True) if name == "contains" else s.find(pattern, literal=True)
        strict = a.flag(2, "strict", default=True)
        return s.contains(pattern, strict=strict) if name == "contains" else s.find(pattern, strict=strict)
    if name in ("replace", "replace_all"):
        pattern, value, literal = a.expr(0, "pattern"), a.expr(1, "value"), a.flag(2, "literal", default=False)
        return (
            s.replace(pattern, value, literal=literal)
            if name == "replace"
            else s.replace_all(pattern, value, literal=literal)
        )
    if name == "slice":
        return s.slice(a.expr(0, "offset"), a.expr_or(1, "length", pl.lit(None)))
    if name in ("head", "tail"):
        n = a.expr(0, "n")
        return s.head(n) if name == "head" else s.tail(n)
    if name == "split":
        return s.split(a.expr(0, "by"))
    if name == "zfill":
        return s.zfill(a.expr(0, "length"))
    if name in ("pad_start", "pad_end"):
        length = a.expr(0, "length")
        fill = (a.text_or(1, "fill_char", " ") or " ")[0]
        return s.pad_start(length, fill) if name == "pad_start" else s.pad_end(length, fill)
    if name == "extract":
        return s.extract(a.expr(0, "pattern"), a.whole(1, "group_index", 1))
    if name == "extract_all":
        return s.extract_all(a.expr(0, "pattern"))
    if name == "count_matches":
        return s.count_matches(a.expr(0, "pattern"), literal=a.flag(1, "literal", default=False))
    if name == "to_integer":
        return s.to_integer(base=a.expr_or(9, "base", _lit_int(10)), strict=a.flag(9, "strict", default=True))
    if name == "to_date":
        p = _parsing(a, 0)
        return s.to_date(p.format, strict=p.strict, exact=p.exact, cache=True)
    if name == "to_datetime":
        tu = a.take(9, "time_unit")
        unit = _unit(tu.s) if isinstance(tu, _Text) else None
        zone = _zone(a.take(9, "time_zone"))
        p = _parsing(a, 0)
        return s.to_datetime(p.format, time_unit=unit, time_zone=zone, strict=p.strict, exact=p.exact,  # type: ignore[arg-type]
                             cache=True, ambiguous="raise")  # fmt: skip
    if name == "to_time":
        p = _parsing(a, 0)
        return s.to_time(p.format, strict=p.strict, cache=True)
    if name == "strptime":
        dtype = a.dtype(0, "dtype")
        p = _parsing(a, 1)
        return s.strptime(dtype, p.format, strict=p.strict, exact=p.exact, cache=True, ambiguous="raise")  # type: ignore[arg-type]
    if name == "to_decimal":
        return s.to_decimal(scale=a.whole(9, "scale", 2))
    if name == "join":
        return s.join(a.text_or(0, "delimiter", ""), ignore_nulls=a.flag(1, "ignore_nulls", default=True))
    if name == "json_decode":
        return s.json_decode(a.dtype(0, "dtype"))
    return None


_DT_PLAIN = ("year", "month", "day", "hour", "minute", "second", "millisecond", "microsecond", "nanosecond",
             "weekday", "week", "ordinal_day", "quarter", "iso_year", "is_leap_year", "days_in_month", "date", "time",
             "month_start", "month_end")  # fmt: skip


def _dt(x: pl.Expr, name: str, a: _Args) -> pl.Expr | None:
    d = x.dt
    if name in _DT_PLAIN:
        method: Callable[[], pl.Expr] = getattr(d, name)
        return method()
    if name in _TOTAL:
        return _TOTAL[name](x, a.flag(9, "fractional", default=False))
    if name in ("to_string", "strftime"):
        return d.to_string(a.text_or(0, "format", "iso"))
    if name in ("truncate", "round"):
        every = a.expr_or(0, "every", pl.lit("1d"))
        return d.truncate(every) if name == "truncate" else d.round(every)
    if name == "offset_by":
        return d.offset_by(a.expr(0, "by"))
    if name in ("timestamp", "epoch"):
        return d.timestamp(_unit(a.text_or(0, "time_unit", "us")))  # type: ignore[arg-type]
    if name == "cast_time_unit":
        return d.cast_time_unit(_unit(a.text(0, "time_unit")))  # type: ignore[arg-type]
    if name == "replace_time_zone":
        return d.replace_time_zone(_zone(a.take(0, "time_zone")), ambiguous="raise", non_existent="raise")
    if name == "convert_time_zone":
        return d.convert_time_zone(a.text(0, "time_zone"))
    return None


_LIST_PLAIN = ("len", "sum", "mean", "median", "min", "max", "first", "last", "arg_min", "arg_max")
_ARR_PLAIN = ("len", "sum", "mean", "median", "min", "max", "arg_min", "arg_max", "to_list")


def _list(x: pl.Expr, name: str, a: _Args) -> pl.Expr | None:
    ls = x.list
    if name in _LIST_PLAIN:
        method: Callable[[], pl.Expr] = getattr(ls, name)
        return method()
    if name in ("std", "var"):
        ddof = a.whole(0, "ddof", 1)
        return ls.std(ddof) if name == "std" else ls.var(ddof)
    if name == "get":
        return ls.get(a.expr(0, "index"), null_on_oob=a.flag(1, "null_on_oob", default=True))
    if name == "join":
        return ls.join(a.expr_or(0, "separator", pl.lit("")), ignore_nulls=a.flag(1, "ignore_nulls", default=True))
    if name == "sort":
        descending, nulls_last = _sorted(a)
        return ls.sort(descending=descending, nulls_last=nulls_last)
    if name == "slice":
        return ls.slice(a.expr(0, "offset"), a.expr_or(1, "length", pl.lit(None)))
    if name in ("head", "tail"):
        n = a.expr_or(0, "n", _lit_int(5))
        return ls.head(n) if name == "head" else ls.tail(n)
    if name == "contains":
        return ls.contains(a.expr(0, "item"), nulls_equal=a.flag(1, "nulls_equal", default=True))
    if name == "to_array":
        return ls.to_array(a.whole(0, "width", None))
    return None


def _arr(x: pl.Expr, name: str, a: _Args) -> pl.Expr | None:
    ar = x.arr
    if name in _ARR_PLAIN:
        method: Callable[[], pl.Expr] = getattr(ar, name)
        return method()
    if name in ("std", "var"):
        ddof = a.whole(0, "ddof", 1)
        return ar.std(ddof) if name == "std" else ar.var(ddof)
    if name == "get":
        return ar.get(a.expr(0, "index"), null_on_oob=a.flag(1, "null_on_oob", default=True))
    if name == "join":
        return ar.join(a.expr_or(0, "separator", pl.lit("")), ignore_nulls=a.flag(1, "ignore_nulls", default=True))
    if name == "sort":
        descending, nulls_last = _sorted(a)
        return ar.sort(descending=descending, nulls_last=nulls_last)
    return None


def _other(x: pl.Expr, space: str, name: str, a: _Args) -> pl.Expr | None:
    if (space, name) == ("struct", "field"):
        return x.struct.field(a.text(0, "name"))
    if (space, name) == ("cat", "get_categories"):
        # The Polars of this environment (2.x) has given it up; the categories a column holds, in their order.
        return x.cast(pl.String).unique(maintain_order=True)
    if space == "cat" and name in ("len_chars", "len_bytes"):
        method: Callable[[], pl.Expr] = getattr(x.cat, name)
        return method()
    return None


_SPACES: dict[str, Callable[[pl.Expr, str, _Args], pl.Expr | None]] = {
    "": _plain, "str": _str, "dt": _dt, "list": _list, "arr": _arr,
}  # fmt: skip


def _method(x: pl.Expr, space: str, name: str, a: _Args) -> V:
    found = _SPACES.get(space)
    e = found(x, name, a) if found is not None else _other(x, space, name, a)
    if e is None:
        full = f"{space}.{name}"
        shown = f".{name}" if not space else full
        raise StoreError(f"the method {shown} is not read here{_like(full, METHODS)}")
    a.done()
    return e


_SIMPLE_TYPES = ("Boolean", "Int8", "Int16", "Int32", "Int64", "Int128", "UInt8", "UInt16", "UInt32", "UInt64",
                 "Float32", "Float64", "Binary", "Date", "Time", "Null", "Categorical", "Datetime", "Duration",
                 "Decimal", "List", "Array", "Struct", "Enum")  # fmt: skip


def _dtype(name: str, a: _Args | None) -> _Type | None:
    """A type as `pl` names it (`pl.Int64`, `pl.Utf8`), or with arguments (`pl.List(pl.Int64)`); None: no type."""
    if name in ("Utf8", "String"):
        simple = "String"
    elif name in _SIMPLE_TYPES:
        simple = name
    else:
        return None
    if a is None:
        return _Type(_polars_types.type_of("Decimal(38, 2)" if simple == "Decimal" else simple))

    def text(v: V) -> str:
        if isinstance(v, _Text):
            return v.s
        if isinstance(v, _Int):
            return str(v.x)
        if isinstance(v, _Type):
            return _polars_types.type_text(v.d)
        if isinstance(v, _List):
            return ", ".join(x.s for x in v.items if isinstance(x, _Text))
        raise StoreError(f"pl.{name} takes units, zones, numbers and types")

    parts = [text(v) for v in a.place] + [text(v) for _, v in a.named]
    return _Type(_polars_types.type_of(f"{simple}({', '.join(parts)})"))


_SYMBOLS = ("**", "//", "==", "!=", "<=", ">=", "(", ")", "[", "]", ",", ".", "+", "-", "*", "/", "%", "<", ">", "&",
            "|", "^", "~", "=")  # fmt: skip


@dataclass(frozen=True)
class _Name:
    s: str


@dataclass(frozen=True)
class _Sym:
    s: str


_Tok = _Name | _Int | _Float | _Text | _Sym


def _tokens(text: str) -> list[tuple[_Tok, int]]:
    c = text
    out: list[tuple[_Tok, int]] = []
    i = 0
    while i < len(c):
        at = i
        ch = c[i]
        nxt = c[i + 1] if i + 1 < len(c) else ""
        if ch in WHITESPACE:
            i += 1
        elif ch in "rR" and nxt in ('"', "'"):
            # A raw text (r'\d+'): what stands between the quotes, as it stands.
            end = c.find(nxt, i + 2)
            if end < 0:
                raise StoreError(f"the text that begins at character {at + 1} does not end")
            out.append((_Text(c[i + 2 : end]), at))
            i = end + 1
        elif is_alphabetic(ch) or ch == "_":
            while i < len(c) and (is_alphanumeric(c[i]) or c[i] == "_"):
                i += 1
            out.append((_Name(c[at:i]), at))
        elif ("0" <= ch <= "9") or (ch == "." and "0" <= nxt <= "9"):
            while i < len(c) and (("0" <= c[i] <= "9") or c[i] in "_.eE" or (c[i] in "-+" and c[i - 1] in "eE")):
                i += 1
            t = c[at:i].replace("_", "")
            out.append((_number(t), at))
        elif ch in "\"'":
            quote = ch
            s: list[str] = []
            i += 1
            while True:
                if i >= len(c):
                    raise StoreError(f"the text that begins at character {at + 1} does not end")
                q = c[i]
                if q == quote:
                    break
                if q == "\\":
                    i += 1
                    e = c[i] if i < len(c) else "\\"
                    s.append({"n": "\n", "t": "\t"}.get(e, e))
                else:
                    s.append(q)
                i += 1
            i += 1
            out.append((_Text("".join(s)), at))
        else:
            rest = c[i : i + 2]
            sym = next((s for s in _SYMBOLS if rest.startswith(s)), None)
            if sym is None:
                raise StoreError(f"{_char_debug(ch)} at character {at + 1} is not understood")
            i += len(sym)
            out.append((_Sym(sym), at))
    return out


def _char_debug(ch: str) -> str:
    """A character as Rust's `{:?}` writes it: `'#'`."""
    return f"'{debug(ch)[1:-1]}'"  # (no quote comes here: a quote begins a text)


def _rust_float(t: str) -> float | None:
    """`str::parse::<f64>` of a number made of digits, points and an exponent; None where it is none."""
    mantissa, _, exponent = t.replace("E", "e").partition("e")
    if "e" in t.lower() and (not exponent or not exponent.lstrip("+-").isdigit() or exponent[1:].count("+-")):
        return None
    if mantissa.count(".") > 1 or mantissa in ("", "."):
        return None
    return float(t)


def _number(t: str) -> _Int | _Float:
    if any(x in t for x in ".eE"):
        got = _rust_float(t)
        if got is None:
            raise StoreError(f"{debug(t)} is no number")
        return _Float(got)
    x = int(t)
    if not _I64[0] <= x <= _I64[1]:
        raise StoreError(f"{debug(t)} is no whole number")
    return _Int(x)


class _Parser:
    def __init__(self, t: list[tuple[_Tok, int]]) -> None:
        self.t = t
        self.i = 0

    def peek(self) -> _Tok | None:
        return self.t[self.i][0] if self.i < len(self.t) else None

    def at(self) -> str:
        if self.i < len(self.t):
            return f"at character {self.t[self.i][1] + 1}"
        return "at the end"

    def sym(self, s: str) -> bool:
        if self.peek() == _Sym(s):
            self.i += 1
            return True
        return False

    def expect(self, s: str) -> None:
        if not self.sym(s):
            raise StoreError(f"a {debug(s)} is missing {self.at()}")

    def rank(self, ops: tuple[str, ...], nxt: Callable[[], V]) -> V:
        """Operators of one rank, joined from the left."""
        left = nxt()
        while True:
            p = self.peek()
            op = p.s if isinstance(p, _Sym) and p.s in ops else None
            if op is None:
                return left
            self.i += 1
            a, b = _expr(left), _expr(nxt())
            left = _binary(op, a, b)

    # As Python ranks them: a comparison binds less than `|`, `^`, `&`.
    def compare(self) -> V:
        return self.rank(("==", "!=", "<=", ">=", "<", ">"), self.or_)

    def or_(self) -> V:
        return self.rank(("|",), self.xor)

    def xor(self) -> V:
        return self.rank(("^",), self.and_)

    def and_(self) -> V:
        return self.rank(("&",), self.sum)

    def sum(self) -> V:
        return self.rank(("+", "-"), self.product)

    def product(self) -> V:
        return self.rank(("//", "*", "/", "%"), self.unary)

    def unary(self) -> V:
        if self.sym("-"):
            v = self.unary()
            if isinstance(v, _Int):
                return _Int(-v.x)
            if isinstance(v, _Float):
                return _Float(-v.x)
            return _lit_int(0) - _expr(v)
        if self.sym("+"):
            return self.unary()
        if self.sym("~"):
            return _expr(self.unary()).not_()
        base = self.postfix()
        if self.sym("**"):
            return _expr(base).pow(_expr(self.unary()))
        return base

    def args(self, what: str) -> _Args:
        place: list[V] = []
        named: list[tuple[str, V]] = []
        while not self.sym(")"):
            p = self.peek()
            after = self.t[self.i + 1][0] if self.i + 1 < len(self.t) else None
            if isinstance(p, _Name) and after == _Sym("="):
                self.i += 2
                named.append((p.s, self.compare()))
            else:
                place.append(self.compare())
            if not self.sym(","):
                self.expect(")")
                break
        return _Args(what, place, named)

    def postfix(self) -> V:
        p = self.peek()
        v: V
        if isinstance(p, _Int | _Float | _Text):
            self.i += 1
            v = p
        elif isinstance(p, _Name):
            self.i += 1
            names: dict[str, V] = {"pl": _Pl(), "polars": _Pl(), "True": _Bool(b=True), "False": _Bool(b=False),
                                   "None": _None()}  # fmt: skip
            if p.s not in names:
                raise StoreError(f"{debug(p.s)} is not understood: a column is written pl.col({debug(p.s)})")
            v = names[p.s]
        elif p == _Sym("("):
            self.i += 1
            v = self.compare()
            self.expect(")")
        elif p == _Sym("["):
            self.i += 1
            items: list[V] = []
            while not self.sym("]"):
                items.append(self.compare())
                if not self.sym(","):
                    self.expect("]")
                    break
            v = _List(tuple(items))
        else:
            raise StoreError(f"an expression is missing {self.at()}")
        while self.sym("."):
            n = self.peek()
            if not isinstance(n, _Name):
                raise StoreError(f"a name is missing after the point {self.at()}")
            self.i += 1
            v = self.member(v, n.s, called=self.sym("("))
        return v

    def member(self, v: V, name: str, *, called: bool) -> V:
        if isinstance(v, _Pl) and not called:
            d = _dtype(name, None)
            if d is None:
                raise StoreError(f"pl.{name} is no type; a function is called: pl.{name}(…)")
            return d
        if isinstance(v, _Pl):
            a = self.args(f"pl.{name}")
            d = _dtype(name, a)
            return d if d is not None else _function(name, a)
        if isinstance(v, pl.Expr) and not called:
            if name in ("str", "dt", "list", "arr", "struct", "cat"):
                return _Space(v, name)
            raise StoreError(f".{name} is called with brackets: .{name}(…)")
        if isinstance(v, pl.Expr):
            return _method(v, "", name, self.args(f".{name}"))
        if isinstance(v, _Space) and called:
            return _method(v.expr, v.name, name, self.args(f".{v.name}.{name}"))
        if isinstance(v, _When) and called:
            a = self.args(f".{name}")
            if name == "then" and v.waiting is not None:
                return _When((*v.done, (v.waiting, a.expr(0, "statement"))), None)
            if v.waiting is None and name == "when":
                return _When(v.done, a.expr(0, "predicate"))
            if v.waiting is None and name == "otherwise":
                return _fold(v.done, a.expr(0, "statement"))
            if v.waiting is None:
                # Any other method is one of the expression the `when` is so far.
                return _method(_expr(_When(v.done, None)), "", name, a)
            raise StoreError(f"after pl.when(…) comes .then(…), not .{name}")
        raise StoreError(f".{name} {self.at()} has nothing it is a method of")


def _binary(op: str, a: pl.Expr, b: pl.Expr) -> pl.Expr:
    ops: dict[str, Callable[[pl.Expr, pl.Expr], pl.Expr]] = {
        "==": pl.Expr.eq, "!=": pl.Expr.ne, "<": pl.Expr.lt, "<=": pl.Expr.le, ">": pl.Expr.gt, ">=": pl.Expr.ge,
        "|": pl.Expr.or_, "^": pl.Expr.xor, "&": pl.Expr.and_, "+": pl.Expr.add, "-": pl.Expr.sub,
        "*": pl.Expr.mul,
        # As in Python: a division of whole numbers gives a fraction.
        "/": pl.Expr.truediv, "//": pl.Expr.floordiv, "%": pl.Expr.mod,
    }  # fmt: skip
    return ops[op](a, b)


def _left_over(p: _Parser) -> None:
    raise StoreError(f"what stands {p.at()} is not understood")


def parse(text: str) -> pl.Expr:
    """The expression a text writes (see the module)."""
    p = _Parser(_tokens(text))
    try:
        v = p.compare()
        if p.i < len(p.t):
            _left_over(p)
        return _expr(v)
    except StoreError:
        raise
    except (PolarsError, ValueError, TypeError, AttributeError) as e:
        # What Polars refuses while the expression is built (Rust says it where it is run).
        raise StoreError(_polars_types.polars_said(e) or type(e).__name__) from None
