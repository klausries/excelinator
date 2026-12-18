# SPDX-License-Identifier: MIT OR Apache-2.0
"""A table built anew from itself (`crates/xl-polars/src/reshape.rs`, the editor's »Umformen«).

A struct into its fields and back, a list into rows and back, a text split, columns into rows
and back. `spec` is one of

    {"op": "unnest",  "column": "adresse"}
    {"op": "nest",    "columns": ["ort", "plz"], "into": "adresse"}
    {"op": "explode", "column": "posten"}
    {"op": "explode", "column": "posten", "unnest": true}
    {"op": "implode", "by": ["nr"]}
    {"op": "split",   "column": "tags", "sep": ",", "into": "list" | "columns"}
    {"op": "unpivot", "on": ["jan", "feb"], "variable": "monat", "value": "wert"}
    {"op": "pivot",   "on": "monat", "values": "wert"}

with the rules written in the Rust module.
"""

from __future__ import annotations

import polars as pl
from polars.exceptions import PolarsError

from xlframes.regions._text import debug, debug_list

from . import _json
from ._backend import StoreError
from ._json import JsonValue
from ._polars_types import display, plain_type, polars_said

__all__ = ["display", "reshape"]


def _op(spec: dict[str, object]) -> str:
    return _json.dumps(spec.get("op"))  # type: ignore[arg-type]


def _names(spec: dict[str, object], key: str) -> list[str]:
    got = spec.get(key)
    if not isinstance(got, list) or not got:
        raise StoreError(f"{_op(spec)} needs `{key}`: a list of columns")
    items: list[object] = got  # pyright: ignore[reportUnknownVariableType]
    return [x for x in items if isinstance(x, str)]


def _name(spec: dict[str, object], key: str) -> str:
    got = spec.get(key)
    if not isinstance(got, str) or not got:
        raise StoreError(f"{_op(spec)} needs `{key}`")
    return got


def _column(df: pl.DataFrame, c: str) -> pl.Series:
    if c not in df.columns:
        raise StoreError(f"there is no column {debug(c)}; the columns are {debug_list(df.columns)}")
    return df.get_column(c)


def _frame(columns: list[pl.Series], height: int) -> pl.DataFrame:
    try:
        return pl.DataFrame(columns, height=height) if columns else pl.DataFrame(height=height)
    except PolarsError as e:
        raise StoreError(polars_said(e)) from None


def reshape(df: pl.DataFrame, spec: JsonValue) -> pl.DataFrame:
    """The table `df` built anew as `spec` says (see the module)."""
    try:
        return _reshape(df, spec if isinstance(spec, dict) else {})
    except PolarsError as e:
        raise StoreError(polars_said(e)) from None


def _reshape(df: pl.DataFrame, spec: dict[str, object]) -> pl.DataFrame:
    order = list(df.columns)
    op = spec.get("op")
    op = op if isinstance(op, str) else ""
    if op == "unnest":
        c = _name(spec, "column")
        s = _column(df, c)
        if not isinstance(s.dtype, pl.Struct):
            raise StoreError(f"{debug(c)} is no struct: only a struct is opened into its fields")
        fields = s.struct.unnest().get_columns()
        out: list[pl.Series] = []
        for o in order:
            if o != c:
                out.append(_column(df, o))
                continue
            for f in fields:
                taken = any(o == f.name and o != c for o in order)
                out.append(f.alias(f"{c}_{f.name}" if taken else f.name))
        return _frame(out, df.height)
    if op == "nest":
        cols = _names(spec, "columns")
        into = _name(spec, "into")
        if any(o == into and o not in cols for o in order):
            raise StoreError(f"there is a column {debug(into)} already")
        for c in cols:
            _column(df, c)
        first = next((k for k, o in enumerate(order) if o in cols), 0)
        made = df.select(pl.struct([pl.col(c) for c in cols]).alias(into))
        out = []
        for k, o in enumerate(order):
            if k == first:
                out.append(made.get_column(into))
            if o not in cols:
                out.append(_column(df, o))
        return _frame(out, df.height)
    if op == "explode":
        c = _name(spec, "column")
        d = _column(df, c).dtype
        if not isinstance(d, pl.List | pl.Array):
            raise StoreError(f"{debug(c)} is no list: only a list is opened into rows")
        inner = plain_type(d.inner)
        opened = spec.get("unnest") is True
        if opened and not isinstance(inner, pl.Struct):
            raise StoreError(
                f"{debug(c)} is a list of {display(inner)}, not of structs: there are no fields to open into columns"
            )
        rows = df.explode(c, empty_as_null=True, keep_nulls=True)
        return _reshape(rows, {"op": "unnest", "column": c}) if opened else rows
    if op == "implode":
        by = _names(spec, "by")
        for c in by:
            _column(df, c)
        others = [o for o in order if o not in by]
        if not others:
            raise StoreError("every column is a key: nothing is left to gather into lists")
        return df.lazy().group_by(by, maintain_order=True).agg([pl.col(o) for o in others]).collect().select(order)
    if op == "split":
        c = _name(spec, "column")
        sep = spec.get("sep")
        if not isinstance(sep, str) or not sep:
            raise StoreError("split needs `sep`: what the parts are separated by")
        if _column(df, c).dtype != pl.String:
            raise StoreError(f"{debug(c)} is no text: only a text is split")
        listed = df.with_columns(pl.col(c).str.split(pl.lit(sep)))
        if spec.get("into") != "columns":
            return listed
        most = listed.select(pl.col(c).list.len().max()).item()
        count = most if isinstance(most, int) else 0
        made = listed.select([pl.col(c).list.get(k, null_on_oob=True).alias(f"{c}_{k + 1}") for k in range(count)])
        out = []
        for o in order:
            if o == c:
                out.extend(made.get_columns())
            else:
                out.append(_column(df, o))
        return _frame(out, df.height)
    if op == "unpivot":
        on = _names(spec, "on")
        variable = spec.get("variable")
        variable = variable if isinstance(variable, str) else "variable"
        value = spec.get("value")
        value = value if isinstance(value, str) else "value"
        index = [o for o in order if o not in on]
        for c in on:
            _column(df, c)
        if variable in index or value in index or variable == value:
            raise StoreError(f"the columns {debug(variable)} and {debug(value)} would stand twice: other names")
        types = [_column(df, c).dtype for c in on]
        if all(t == types[0] for t in types):
            to = types[0]
        elif all(t.is_integer() for t in types):
            to = pl.Int64()
        elif all(t.is_integer() or t.is_float() for t in types):
            to = pl.Float64()
        else:
            to = pl.String()
        parts = [
            df.lazy().select([*[pl.col(i) for i in index], pl.lit(c).alias(variable), pl.col(c).cast(to).alias(value)])
            for c in on
        ]
        return pl.concat(parts).collect()
    if op == "pivot":
        key = _name(spec, "on")
        values = _name(spec, "values")
        index = [o for o in order if o not in (key, values)]
        _column(df, values)
        keyed = _column(df, key).cast(pl.String).unique(maintain_order=True)
        keys = [k for k in keyed.to_list() if k is not None]
        clash = next((k for k in keys if k in index), None)
        if clash is not None:
            raise StoreError(f"a value of {debug(key)} is {debug(clash)}, which is a column already")
        aggs = [pl.col(values).filter(pl.col(key).cast(pl.String) == pl.lit(k)).first().alias(k) for k in keys]
        if not aggs:
            raise StoreError(f"{debug(key)} has no values: no column to make")
        lf = df.lazy()
        out_lf = lf.select(aggs) if not index else lf.group_by(index, maintain_order=True).agg(aggs)
        return out_lf.collect()
    raise StoreError(
        f"{debug(op)} is no way to build a table anew; there are unnest, nest, explode, implode, split, unpivot, pivot"
    )
