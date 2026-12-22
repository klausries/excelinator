# SPDX-License-Identifier: MIT OR Apache-2.0
"""The expression form of the formula engine, free of any dataframe library (`xl_engine::ir`).

The engine translates Excel formulas into column expressions built here, with Polars'
names and meaning; an executor maps every node to the Polars operation of the same name.
Expressions are shared, not copied: the same object may stand in many places of a plan,
and the plan's JSON form (`plan_json`) names each shared part once, as the Rust side does,
so that plans written by either side are the same text.
"""

from __future__ import annotations

import math
from enum import Enum
from functools import lru_cache
from typing import Literal

from pydantic import BaseModel, ConfigDict

from xlframes.model import _style

__all__ = ["NULL", "DataType", "Expr", "F", "Lit", "Op", "Plan", "Series", "col", "lit", "max_horizontal",
           "min_horizontal", "plan_json", "rust_debug", "when"]  # fmt: skip


class Op(Enum):
    """A binary operator, by its name on the wire."""

    PLUS = "+"
    MINUS = "-"
    MULTIPLY = "*"
    TRUE_DIVIDE = "/"
    MODULUS = "%"
    EQ = "=="
    NOT_EQ = "!="
    LT = "<"
    LT_EQ = "<="
    GT = ">"
    GT_EQ = ">="
    AND = "and"
    OR = "or"


class DataType(Enum):
    """A data type of a cast or of a lookup's result."""

    BOOLEAN = "Boolean"
    INT64 = "Int64"
    UINT32 = "UInt32"
    FLOAT64 = "Float64"
    STRING = "String"


class F(BaseModel):
    """A function by its Polars name, with the parameters that are no expressions (as on the wire)."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    name: str
    #: The wire's parameters after the argument list, already spelled (`,true`, `,"left",false`).
    params: str = ""


class Series(BaseModel):
    """A named list of values, as a literal (keys and values of a lookup, for example)."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    name: str
    kind: Literal["f64", "i64", "str", "bool"]
    values: tuple[float | int | str | bool | None, ...]


class Lit(BaseModel):
    """A literal: its kind on the wire and its value."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    kind: Literal["null", "bool", "i32", "i64", "u32", "u64", "f64", "str", "series"]
    value: bool | int | float | str | Series | None = None


@lru_cache(1024)
def _function(name: str, params: str) -> F:
    return F(name=name, params=params)


NodeKind = Literal["col", "lit", "bin", "fn", "when", "cast"]


class Expr:
    """A column expression; shared parts are one object."""

    __slots__ = ("args", "data", "kind")

    def __init__(self, kind: NodeKind, data: str | Lit | Op | F | DataType | None, args: tuple[Expr, ...]) -> None:
        """A node: its kind, what it holds besides its parts, and its parts."""
        self.kind = kind
        self.data = data
        self.args = args

    # --- building ------------------------------------------------------------------

    def function(self, name: str, *args: Expr, params: str = "") -> Expr:
        """A function of this expression: its Polars name, further arguments, the wire's parameters."""
        return self._f(name, *args, params=params)

    def _f(self, name: str, *args: Expr, params: str = "") -> Expr:
        return Expr("fn", _function(name, params), (self, *args))

    def _bin(self, op: Op, other: Expr) -> Expr:
        return Expr("bin", op, (self, other))

    def cast(self, dtype: DataType) -> Expr:
        """`cast(dtype)`."""
        return Expr("cast", dtype, (self,))

    def eq(self, o: Expr) -> Expr:
        """`==`."""
        return self._bin(Op.EQ, o)

    def neq(self, o: Expr) -> Expr:
        """`!=`."""
        return self._bin(Op.NOT_EQ, o)

    def lt(self, o: Expr) -> Expr:
        """`<`."""
        return self._bin(Op.LT, o)

    def lt_eq(self, o: Expr) -> Expr:
        """`<=`."""
        return self._bin(Op.LT_EQ, o)

    def gt(self, o: Expr) -> Expr:
        """`>`."""
        return self._bin(Op.GT, o)

    def gt_eq(self, o: Expr) -> Expr:
        """`>=`."""
        return self._bin(Op.GT_EQ, o)

    def and_(self, o: Expr) -> Expr:
        """`and`."""
        return self._bin(Op.AND, o)

    def or_(self, o: Expr) -> Expr:
        """`or`."""
        return self._bin(Op.OR, o)

    def add(self, o: Expr) -> Expr:
        """`+`."""
        return self._bin(Op.PLUS, o)

    def sub(self, o: Expr) -> Expr:
        """`-`."""
        return self._bin(Op.MINUS, o)

    def mul(self, o: Expr) -> Expr:
        """`*`."""
        return self._bin(Op.MULTIPLY, o)

    def div(self, o: Expr) -> Expr:
        """`/`."""
        return self._bin(Op.TRUE_DIVIDE, o)

    def rem(self, o: Expr) -> Expr:
        """`%`."""
        return self._bin(Op.MODULUS, o)

    def not_(self) -> Expr:
        """`not_`."""
        return self._f("not_")

    def is_null(self) -> Expr:
        """`is_null`."""
        return self._f("is_null")

    def is_not_null(self) -> Expr:
        """`is_not_null`."""
        return self._f("is_not_null")

    def is_nan(self) -> Expr:
        """`is_nan`."""
        return self._f("is_nan")

    def is_finite(self) -> Expr:
        """`is_finite`."""
        return self._f("is_finite")

    def fill_null(self, value: Expr) -> Expr:
        """`fill_null(value)`."""
        return self._f("fill_null", value)

    def unary(self, name: str) -> Expr:
        """A function without arguments (abs, floor, ceil, sqrt, exp, sum, min, max, product, count …)."""
        return self._f(name)

    def log(self, base: Expr) -> Expr:
        """`log(base)`."""
        return self._f("log", base)

    def pow(self, exponent: Expr) -> Expr:
        """`pow(exponent)`."""
        return self._f("pow", exponent)

    def flagged(self, name: str, *, flag: bool) -> Expr:
        """A function with one flag: any, all (ignore nulls); cum_sum, cum_prod, cum_min, cum_max (reverse)."""
        return self._f(name, params="," + _b(flag))

    def shift(self, n: Expr) -> Expr:
        """`shift(n)`."""
        return self._f("shift", n)

    def replace_strict(self, old: Expr, new: Expr, default: Expr | None, dtype: DataType | None) -> Expr:
        """`replace_strict(old, new, default, return_dtype)`."""
        args = (old, new) if default is None else (old, new, default)
        params = f",{_b(default is not None)},{'null' if dtype is None else chr(34) + dtype.value + chr(34)}"
        return self._f("replace_strict", *args, params=params)

    def search_sorted(self, element: Expr, *, side: Literal["left", "right"], descending: bool) -> Expr:
        """`search_sorted(element, side, descending)`."""
        return self._f("search_sorted", element, params=f',"{side}",{_b(descending)}')

    def gather(self, indices: Expr, *, null_on_oob: bool) -> Expr:
        """`gather(indices, null_on_oob)`."""
        return self._f("gather", indices, params="," + _b(null_on_oob))

    def get(self, index: Expr, *, null_on_oob: bool) -> Expr:
        """`get(index, null_on_oob)`."""
        return self._f("get", index, params="," + _b(null_on_oob))

    def filter(self, predicate: Expr) -> Expr:
        """`filter(predicate)`."""
        return self._f("filter", predicate)

    def slice(self, offset: Expr, length: Expr) -> Expr:
        """`slice(offset, length)`."""
        return self._f("slice", offset, length)

    def str_(self, name: str, *args: Expr) -> Expr:
        """A string function without flags: to_lowercase, to_uppercase, len_chars, head, tail, slice, strip_chars, split, find_literal."""  # noqa: E501
        return self._f("str." + name, *args)

    def str_contains(self, pattern: Expr, *, strict: bool) -> Expr:
        """`str.contains(pattern, strict)`."""
        return self._f("str.contains", pattern, params="," + _b(strict))

    def str_replace_all(self, pattern: Expr, value: Expr, *, literal: bool) -> Expr:
        """`str.replace_all(pattern, value, literal)`."""
        return self._f("str.replace_all", pattern, value, params="," + _b(literal))

    def str_extract(self, pattern: Expr, group: int) -> Expr:
        """`str.extract(pattern, group_index)`."""
        return self._f("str.extract", pattern, params=f",{group}")

    def list_first(self) -> Expr:
        """`list.first`."""
        return self._f("list.first")

    # --- reading -------------------------------------------------------------------

    def columns(self) -> list[str]:
        """The columns read, in order of first appearance (depth first)."""
        seen: set[int] = set()
        names: list[str] = []
        stack: list[Expr] = [self]
        while stack:
            e = stack.pop()
            if id(e) in seen:
                continue
            seen.add(id(e))
            if e.kind == "col" and isinstance(e.data, str):
                if e.data not in names:
                    names.append(e.data)
                continue
            stack.extend(reversed(e.args))
        return names

    def reads_columns(self) -> bool:
        """Whether a column is read anywhere."""
        return bool(self.columns())

    def size(self) -> int:
        """The number of different nodes."""
        seen: set[int] = set()
        stack: list[Expr] = [self]
        while stack:
            e = stack.pop()
            if id(e) in seen:
                continue
            seen.add(id(e))
            stack.extend(e.args)
        return len(seen)


def _b(x: bool) -> str:  # noqa: FBT001 - a value
    return "true" if x else "false"


_INTEGER_KINDS: dict[str, Literal["i32", "i64", "u32", "u64"]] = {
    "i32": "i32",
    "i64": "i64",
    "u32": "u32",
    "u64": "u64",
}


class _Null:
    pass


NULL = _Null()


def lit(value: bool | int | float | str | Series | _Null, kind: str | None = None) -> Expr:  # noqa: FBT001, PYI041 - beartype takes no int for float
    """A literal; integers are `i64` and floats `f64` unless `kind` says `i32`, `u32` or `u64`."""
    if isinstance(value, _Null):
        return Expr("lit", Lit(kind="null"), ())
    if isinstance(value, Series):
        return Expr("lit", Lit(kind="series", value=value), ())
    if isinstance(value, bool):
        return Expr("lit", Lit(kind="bool", value=value), ())
    if isinstance(value, int):
        k = _INTEGER_KINDS.get(kind or "i64")
        if k is None:
            raise ValueError(f"no integer kind {kind}")
        return Expr("lit", Lit(kind=k, value=value), ())
    if isinstance(value, float):
        return Expr("lit", Lit(kind="f64", value=value), ())
    return Expr("lit", Lit(kind="str", value=value), ())


def col(name: str) -> Expr:
    """A column."""
    return Expr("col", name, ())


def _horizontal(name: str, exprs: list[Expr]) -> Expr:
    if not exprs:
        raise ValueError("cannot return empty fold because the number of output rows is unknown")
    return exprs[0].function(name, *exprs[1:])


def min_horizontal(exprs: list[Expr]) -> Expr:
    """The smallest of the expressions, row by row (nulls left out)."""
    return _horizontal("min_horizontal", exprs)


def max_horizontal(exprs: list[Expr]) -> Expr:
    """The largest of the expressions, row by row (nulls left out)."""
    return _horizontal("max_horizontal", exprs)


def when(condition: Expr, yes: Expr, no: Expr) -> Expr:
    """`when(condition).then(yes).otherwise(no)`."""
    return Expr("when", None, (condition, yes, no))


class Plan(BaseModel):
    """Columns added to an input in steps, then the outputs; `broadcast` says if outputs of one value fill a column."""

    model_config = ConfigDict(frozen=True, extra="forbid", arbitrary_types_allowed=True)

    steps: tuple[tuple[tuple[str, Expr], ...], ...] = ()
    outputs: tuple[tuple[str, Expr], ...] = ()
    broadcast: bool = True


# --- the plan as JSON ----------------------------------------------------------------


def rust_debug(x: float) -> str:
    """A number as Rust's `{:?}` writes it (`1.5`, `1e16`, `1.5e-5`, `1000000000000000.0`)."""
    return _style.rust_debug(x)


def _num(x: float) -> str:
    if math.isnan(x):
        return '"nan"'
    if math.isinf(x):
        return '"inf"' if x > 0 else '"-inf"'
    if x == math.floor(x) and abs(x) < 1e15:
        return f"{x:.1f}"
    return rust_debug(x)


def _text(s: str) -> str:
    out = ['"']
    for c in s:
        if c == '"':
            out.append('\\"')
        elif c == "\\":
            out.append("\\\\")
        elif c == "\n":
            out.append("\\n")
        elif c == "\r":
            out.append("\\r")
        elif c == "\t":
            out.append("\\t")
        elif ord(c) < 0x20:
            out.append(f"\\u{ord(c):04x}")
        else:
            out.append(c)
    out.append('"')
    return "".join(out)


def _series(s: Series) -> str:
    def one(v: float | int | str | bool | None, /) -> str:  # noqa: FBT001, PYI041 - a value of the series; beartype takes no int for float
        if v is None:
            return "null"
        if s.kind == "str":
            if not isinstance(v, str):
                raise TypeError(f"{v!r} in a str series")
            return _text(v)
        if s.kind == "bool":
            if not isinstance(v, bool):
                raise TypeError(f"{v!r} in a bool series")
            return _b(v)
        if isinstance(v, str | bool):
            raise TypeError(f"{v!r} in a {s.kind} series")
        return str(v) if s.kind == "i64" and isinstance(v, int) else _num(float(v))

    return f'["series",{_text(s.name)},"{s.kind}",[{",".join(one(v) for v in s.values)}]]'


def _lit(x: Lit) -> str:
    v = x.value
    if x.kind == "null":
        return '["lit","null",null]'
    if x.kind == "series" and isinstance(v, Series):
        return _series(v)
    if x.kind == "bool" and isinstance(v, bool):
        return f'["lit","bool",{_b(v)}]'
    if x.kind in ("i32", "i64", "u32", "u64") and isinstance(v, int) and not isinstance(v, bool):
        return f'["lit","{x.kind}",{v}]'
    if x.kind == "f64" and isinstance(v, float | int) and not isinstance(v, bool):
        return f'["lit","f64",{_num(float(v))}]'
    if x.kind == "str" and isinstance(v, str):
        return f'["lit","str",{_text(v)}]'
    raise ValueError(f"a {x.kind} literal holding {v!r}")


class _Writer:
    def __init__(self) -> None:
        self.index: dict[int, int] = {}
        self.keep: list[Expr] = []
        self.nodes: list[str] = []

    def node(self, root: Expr) -> int:
        # Iterative post-order: deep expressions do not exhaust the stack.
        stack: list[tuple[Expr, bool]] = [(root, False)]
        while stack:
            e, ready = stack.pop()
            if id(e) in self.index:
                continue
            if not ready and any(id(c) not in self.index for c in e.args):
                stack.append((e, True))
                stack.extend((c, False) for c in reversed(e.args))
                continue
            self.index[id(e)] = len(self.nodes)
            self.nodes.append(self._spell(e))
            # Kept so that no address is reused while the plan is written.
            self.keep.append(e)
        return self.index[id(root)]

    def _spell(self, e: Expr) -> str:
        def at(x: Expr) -> int:
            return self.index[id(x)]

        d = e.data
        if e.kind == "col" and isinstance(d, str):
            return f'["col",{_text(d)}]'
        if e.kind == "lit" and isinstance(d, Lit):
            return _lit(d)
        if e.kind == "bin" and isinstance(d, Op):
            return f'["bin","{d.value}",{at(e.args[0])},{at(e.args[1])}]'
        if e.kind == "when":
            return f'["when",{at(e.args[0])},{at(e.args[1])},{at(e.args[2])}]'
        if e.kind == "cast" and isinstance(d, DataType):
            return f'["cast",{at(e.args[0])},"{d.value}"]'
        if e.kind == "fn" and isinstance(d, F):
            return f'["fn","{d.name}",[{",".join(str(at(a)) for a in e.args)}]{d.params}]'
        raise ValueError(f"a {e.kind} node holding {d!r}")


def plan_json(plan: Plan) -> str:
    """The plan as JSON, shared parts named once (the Rust side's `plan_json`, character for character)."""
    w = _Writer()
    steps = [[(n, w.node(e)) for n, e in step] for step in plan.steps]
    outputs = [(n, w.node(e)) for n, e in plan.outputs]

    def named(items: list[tuple[str, int]]) -> str:
        return "[" + ",".join(f"[{_text(n)},{k}]" for n, k in items) + "]"

    return (
        '{"nodes":[' + ",".join(w.nodes) + '],"steps":[' + ",".join(named(s) for s in steps) + '],"outputs":'
        + named(outputs) + f',"broadcast":{_b(plan.broadcast)}}}'
    )  # fmt: skip
