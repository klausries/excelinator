# SPDX-License-Identifier: MIT OR Apache-2.0
"""The steps a table is made by (`_query`), run on Polars (`crates/xl-polars/src/steps.rs`)."""

from __future__ import annotations

from collections.abc import Callable
from typing import Literal, cast

import polars as pl
from polars.exceptions import PolarsError

from xlframes.regions._text import debug

from . import _polars_expr, _polars_reshape, _polars_types, _query
from ._backend import StoreError
from ._polars_types import DType
from ._query import at

__all__ = ["run", "steps_of"]

#: Reads the table of a name.
Reader = Callable[[str], pl.DataFrame]

steps_of = _query.steps_of


def _names(v: object) -> list[str]:
    items: list[object] = v if isinstance(v, list) else []  # pyright: ignore[reportUnknownVariableType]
    return [x for x in items if isinstance(x, str)]


def _str(v: object) -> str | None:
    return v if isinstance(v, str) else None


def _group_values(values: object) -> list[pl.Expr]:
    """The values of a group: each as its `how` of its `column`, or an expression."""
    out: list[pl.Expr] = []
    items: list[object] = values if isinstance(values, list) else []  # pyright: ignore[reportUnknownVariableType]
    for v in items:
        name = _str(at(v, "name")) or _str(at(v, "column"))
        if name is None:
            raise StoreError("a value of a group needs a `name`")
        column = _str(at(v, "column"))

        def of(name: str = name, column: str | None = column) -> pl.Expr:
            if column is None:
                raise StoreError(f"the value {debug(name)} needs the `column` it is taken of")
            return pl.col(column)

        text = _str(at(v, "expr"))
        how = _str(at(v, "how")) or "sum"
        if text is not None:
            try:
                x = _polars_expr.parse(text)
            except StoreError as why:
                raise StoreError(f"{name} = {text}: {why}") from None
        elif how == "count":
            x = pl.len().cast(pl.Int64)
        elif how == "sum":
            x = of().sum()
        elif how == "mean":
            x = of().mean()
        elif how == "median":
            x = of().median()
        elif how == "min":
            x = of().min()
        elif how == "max":
            x = of().max()
        elif how == "n_unique":
            x = of().n_unique().cast(pl.Int64)
        elif how == "first":
            x = of().first()
        elif how == "last":
            x = of().last()
        else:
            raise StoreError(
                f"{name}: {debug(how)} is no way to take the value of a group; there are sum, mean, median, min, max, "
                "count, n_unique, first, last"
            )
        out.append(x.alias(name))
    return out


def _cast(lf: pl.LazyFrame, column: str, to: DType) -> pl.LazyFrame:
    """`col(c).strict_cast(to)`: a text to a date, a time, a moment or a list as the engine's Polars casts it."""
    schema = lf.collect_schema()
    if schema.get(column) == pl.String and isinstance(to, pl.Date | pl.Datetime | pl.Time | pl.List):
        df = lf.collect()
        return df.with_columns(_polars_types.strict_cast(df.get_column(column), to)).lazy()
    return lf.with_columns(pl.col(column).cast(to, strict=True))


def _concat(frames: list[pl.DataFrame]) -> pl.LazyFrame:
    """The rows of tables one below the other: their columns by name, what one lacks empty."""
    every = cast("list[tuple[str, pl.DataType]]", [])
    for f in frames:
        for c in f.get_columns():
            if all(n != c.name for n, _ in every):
                every.append((c.name, c.dtype))
    parts = [
        f.lazy().select([pl.col(n) if n in f.columns else pl.lit(None).cast(t).alias(n) for n, t in every])
        for f in frames
    ]
    return pl.concat(parts, how="vertical_relaxed")


def run(steps: list[object], upto: int | None, read: Reader) -> pl.DataFrame:
    """The table the steps make, reading the tables they name with `read`; of the first `upto` steps where given."""
    steps = steps[: len(steps) if upto is None else min(upto, len(steps))]
    lf: pl.LazyFrame | None = None
    try:
        for k, s in enumerate(steps):
            op = _str(at(s, "op")) or ""

            def step(why: str, k: int = k, op: str = op) -> StoreError:
                return StoreError(f"step {k + 1} ({op}): {why}")

            if op == "source":
                table = _str(at(s, "table"))
                if table is None:
                    raise step("needs `table`")
                lf = read(table).lazy()
                continue
            if lf is None:
                raise StoreError("the first step is a source")
            lf = _step(lf, s, op, step, read)
        if lf is None:
            raise StoreError("the first step is a source")
        return lf.collect()
    except PolarsError as e:
        raise StoreError(_polars_types.polars_said(e)) from None


def _step(now: pl.LazyFrame, s: object, op: str, step: Callable[[str], StoreError], read: Reader) -> pl.LazyFrame:
    if op == "join":
        other = _str(at(s, "table"))
        if other is None:
            raise step("needs `table`")
        on = [(a, b) for p in _query.array(at(s, "on"))
              if (a := _str(at(p, 0))) is not None and (b := _str(at(p, 1))) is not None]  # fmt: skip
        if not on:
            raise step(
                f"joined with {debug(other)}, the table needs `on`: pairs of columns [its own, that of {other}] "
                "whose values are the same"
            )
        theirs = [r for _, r in on]
        right = read(other).lazy().unique(subset=theirs, keep="first", maintain_order=True)
        how: Literal["inner", "left"] = "inner" if at(s, "how") == "inner" else "left"
        return now.join(
            right, left_on=[m for m, _ in on], right_on=theirs, how=how, suffix=f"_{other}", maintain_order="left"
        )
    if op == "filter":
        text = _str(at(s, "when")) or ""
        try:
            return now.filter(_polars_expr.parse(text))
        except StoreError as why:
            raise step(f"{text}: {why}") from None
    if op == "add":
        name, text = _str(at(s, "name")) or "", _str(at(s, "expr")) or ""
        try:
            return now.with_columns(_polars_expr.parse(text).alias(name))
        except StoreError as why:
            raise step(f"{name} = {text}: {why}") from None
    if op == "select":
        return now.select([pl.col(c) for c in _names(at(s, "columns"))])
    if op == "drop":
        return now.collect().drop(_names(at(s, "columns")), strict=False).lazy()
    if op == "rename":
        columns = at(s, "columns")
        mapped: dict[str, object] = columns if isinstance(columns, dict) else {}  # pyright: ignore[reportUnknownVariableType]
        return now.rename({k: v for k, v in mapped.items() if isinstance(v, str)}, strict=True)
    if op == "cast":
        c, to = _str(at(s, "column")) or "", _str(at(s, "dtype")) or ""
        try:
            dtype = _polars_types.type_of(to)
        except StoreError as why:
            raise step(str(why)) from None
        return _cast(now, c, dtype)
    if op == "group":
        by = _names(at(s, "by"))
        values = _group_values(at(s, "values"))
        keys: list[pl.Expr] = []
        for g in by:
            every = _str(at(at(s, "every"), g))
            if every is None:
                keys.append(pl.col(g))
            elif every == "month":
                keys.append(pl.col(g).dt.truncate("1mo").alias(g))
            elif every == "year":
                keys.append(pl.col(g).dt.truncate("1y").alias(g))
            else:
                raise step(f"{g} every {debug(every)}: dates are grouped by month or year")
        if not by:
            return now if not values else now.select(values)
        return now.group_by(keys, maintain_order=True).agg(values)
    if op in ("unnest", "nest", "explode", "implode", "split", "unpivot", "pivot"):
        try:
            return _polars_reshape.reshape(now.collect(), s).lazy()  # type: ignore[arg-type]
        except StoreError as why:
            raise step(str(why)) from None
    if op == "sort":
        order = [(key, at(x, "desc") is True) for x in _query.array(at(s, "by"))
                 if (key := _str(at(x, "column"))) is not None]  # fmt: skip
        if not order:
            return now
        return now.sort(
            [key for key, _ in order], descending=[d for _, d in order], nulls_last=True, maintain_order=True
        )
    if op == "unique":
        cols = _names(at(s, "columns"))
        return now.unique(subset=cols or None, keep="first", maintain_order=True)
    if op == "head":
        rows = at(s, "n")
        return now.head(rows if isinstance(rows, int) and not isinstance(rows, bool) and rows >= 0 else 10)
    if op == "concat":
        frames = [now.collect()] + [read(t) for t in _names(at(s, "tables"))]
        try:
            return _concat(frames).collect().lazy()
        except PolarsError as why:
            raise step(_polars_types.polars_said(why)) from None
    raise step(f"{debug(op)} is no step")
