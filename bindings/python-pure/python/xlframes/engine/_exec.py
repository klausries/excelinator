# SPDX-License-Identifier: MIT OR Apache-2.0
"""Plans of the formula engine run on Polars: every node becomes the Polars operation of its name.

The counterpart of `xlcells._polars_shim` (and of `xl_polars` on the Rust side), working on
the expression objects directly: each shared part is built once.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping, Sequence
from typing import cast

import polars as pl

from ._ir import Expr, F, Lit, Op, Plan, Series

__all__ = ["Executor", "Table", "run"]

#: An input or output table: columns by name.
Table = pl.DataFrame

# Typed by `cast`, not by an annotation: beartype refuses `pl.DataType` as a hint (its metaclass
# makes `DataType | int` print differently from what beartype expects).
_DTYPES = cast("Mapping[str, pl.DataType]", {
    "Boolean": pl.Boolean(), "Int64": pl.Int64(), "UInt32": pl.UInt32(), "Float64": pl.Float64(), "String": pl.String(),
})  # fmt: skip
_LITERALS = cast("Mapping[str, pl.DataType]", {
    "bool": pl.Boolean(), "i32": pl.Int32(), "i64": pl.Int64(), "u32": pl.UInt32(), "u64": pl.UInt64(),
    "f64": pl.Float64(), "str": pl.String(),
})  # fmt: skip
_SERIES = cast("Mapping[str, pl.DataType]", {
    "f64": pl.Float64(), "i64": pl.Int64(), "str": pl.String(), "bool": pl.Boolean(),
})  # fmt: skip

_BINARY: Mapping[Op, Callable[[pl.Expr, pl.Expr], pl.Expr]] = {
    Op.PLUS: lambda a, b: a + b,
    Op.MINUS: lambda a, b: a - b,
    Op.MULTIPLY: lambda a, b: a * b,
    Op.TRUE_DIVIDE: lambda a, b: a / b,
    Op.MODULUS: lambda a, b: a % b,
    Op.EQ: lambda a, b: a.eq(b),
    Op.NOT_EQ: lambda a, b: a.ne(b),
    Op.LT: lambda a, b: a.lt(b),
    Op.LT_EQ: lambda a, b: a.le(b),
    Op.GT: lambda a, b: a.gt(b),
    Op.GT_EQ: lambda a, b: a.ge(b),
    Op.AND: lambda a, b: a.and_(b),
    Op.OR: lambda a, b: a.or_(b),
}


#: The functions without parameters, on their arguments.
_SIMPLE: Mapping[str, Callable[[list[pl.Expr]], pl.Expr]] = {
    "not_": lambda e: e[0].not_(),
    "is_null": lambda e: e[0].is_null(),
    "is_not_null": lambda e: e[0].is_not_null(),
    "is_nan": lambda e: e[0].is_nan(),
    "is_finite": lambda e: e[0].is_finite(),
    "fill_null": lambda e: e[0].fill_null(e[1]),
    "abs": lambda e: e[0].abs(),
    "floor": lambda e: e[0].floor(),
    "ceil": lambda e: e[0].ceil(),
    "sqrt": lambda e: e[0].sqrt(),
    "exp": lambda e: e[0].exp(),
    "log": lambda e: e[0].log(e[1]),
    "pow": lambda e: e[0].pow(e[1]),
    "sum": lambda e: e[0].sum(),
    "min": lambda e: e[0].min(),
    "max": lambda e: e[0].max(),
    "product": lambda e: e[0].product(),
    "count": lambda e: e[0].count(),
    "first": lambda e: e[0].first(),
    "last": lambda e: e[0].last(),
    "reverse": lambda e: e[0].reverse(),
    "shift": lambda e: e[0].shift(e[1]),
    "filter": lambda e: e[0].filter(e[1]),
    "slice": lambda e: e[0].slice(e[1], e[2]),
    "str.to_lowercase": lambda e: e[0].str.to_lowercase(),
    "str.to_uppercase": lambda e: e[0].str.to_uppercase(),
    "str.len_chars": lambda e: e[0].str.len_chars(),
    "str.head": lambda e: e[0].str.head(e[1]),
    "str.tail": lambda e: e[0].str.tail(e[1]),
    "str.slice": lambda e: e[0].str.slice(e[1], e[2]),
    "str.strip_chars": lambda e: e[0].str.strip_chars(e[1]),
    "str.split": lambda e: e[0].str.split(e[1], literal=True),
    "str.find_literal": lambda e: e[0].str.find(e[1], literal=True),
    "list.first": lambda e: e[0].list.first(),
    "min_horizontal": lambda e: pl.min_horizontal(*e),
    "max_horizontal": lambda e: pl.max_horizontal(*e),
}


def _params(f: F) -> list[str]:
    """The parameters after the argument list, as the wire spells them (`,true` → `["true"]`)."""
    return [p.strip().strip('"') for p in f.params.split(",")[1:]] if f.params else []


def _flag(p: list[str], k: int) -> bool:
    return p[k] == "true"


def _function(f: F, e: list[pl.Expr]) -> pl.Expr:
    simple = _SIMPLE.get(f.name)
    if simple is not None:
        return simple(e)
    p = _params(f)
    if f.name == "any":
        return e[0].any(ignore_nulls=_flag(p, 0))
    if f.name == "all":
        return e[0].all(ignore_nulls=_flag(p, 0))
    if f.name == "cum_sum":
        return e[0].cum_sum(reverse=_flag(p, 0))
    if f.name == "cum_prod":
        return e[0].cum_prod(reverse=_flag(p, 0))
    if f.name == "cum_min":
        return e[0].cum_min(reverse=_flag(p, 0))
    if f.name == "cum_max":
        return e[0].cum_max(reverse=_flag(p, 0))
    if f.name == "replace_strict":
        dtype = None if p[1] == "null" else _DTYPES[p[1]]
        if _flag(p, 0):
            return e[0].replace_strict(e[1], e[2], default=e[3], return_dtype=dtype)
        return e[0].replace_strict(e[1], e[2], return_dtype=dtype)
    if f.name == "search_sorted":
        if p[0] == "left":
            return e[0].search_sorted(e[1], side="left", descending=_flag(p, 1))
        return e[0].search_sorted(e[1], side="right", descending=_flag(p, 1))
    if f.name == "gather":
        return e[0].gather(e[1], null_on_oob=_flag(p, 0))
    if f.name == "get":
        return e[0].get(e[1], null_on_oob=_flag(p, 0))
    if f.name == "str.contains":
        return e[0].str.contains(e[1], literal=False, strict=_flag(p, 0))
    if f.name == "str.replace_all":
        return e[0].str.replace_all(e[1], e[2], literal=_flag(p, 0))
    if f.name == "str.extract":
        return e[0].str.extract(e[1], group_index=int(p[0]))
    raise ValueError(f"unknown function {f.name}")


def _literal(x: Lit) -> pl.Expr:
    v = x.value
    if x.kind == "null":
        return pl.lit(None)
    if x.kind == "series" and isinstance(v, Series):
        return pl.lit(pl.Series(v.name, list(v.values), dtype=_SERIES[v.kind]))
    return pl.lit(v, dtype=_LITERALS[x.kind])


def build(roots: Sequence[Expr]) -> dict[int, pl.Expr]:
    """The Polars expressions of the nodes below `roots`, each shared part built once (by identity)."""
    done: dict[int, pl.Expr] = {}
    stack: list[tuple[Expr, bool]] = [(r, False) for r in reversed(roots)]
    while stack:
        e, ready = stack.pop()
        if id(e) in done:
            continue
        if not ready and any(id(c) not in done for c in e.args):
            stack.append((e, True))
            stack.extend((c, False) for c in reversed(e.args))
            continue
        a = [done[id(c)] for c in e.args]
        d = e.data
        if e.kind == "col" and isinstance(d, str):
            built = pl.col(d)
        elif e.kind == "lit" and isinstance(d, Lit):
            built = _literal(d)
        elif e.kind == "bin" and isinstance(d, Op):
            built = _BINARY[d](a[0], a[1])
        elif e.kind == "when":
            built = pl.when(a[0]).then(a[1]).otherwise(a[2])
        elif e.kind == "cast" and d is not None and not isinstance(d, str | Lit | Op | F):
            built = a[0].cast(_DTYPES[d.value], strict=False)
        elif e.kind == "fn" and isinstance(d, F):
            built = _function(d, a)
        else:  # pragma: no cover - the builders make no other nodes
            raise ValueError(f"a {e.kind} node holding {d!r}")
        done[id(e)] = built
    return done


def run(plan: Plan, table: Table) -> Table:
    """Run a plan on a table: the steps add columns in turn, then the outputs are taken."""
    roots = [e for step in plan.steps for _, e in step] + [e for _, e in plan.outputs]
    exprs = build(roots)
    lf = table.lazy()
    for step in plan.steps:
        lf = lf.with_columns([exprs[id(e)].alias(n) for n, e in step])
    outputs = [exprs[id(e)].alias(n) for n, e in plan.outputs]
    names = [n for n, _ in plan.outputs]
    lf = lf.with_columns(outputs).select(names) if plan.broadcast else lf.select(outputs)
    return lf.collect()


#: What runs plans: the Polars of this environment by default.
Executor = Callable[[Plan, Table], Table]
