# SPDX-License-Identifier: MIT OR Apache-2.0
"""Frames as an application shows and edits them (`crates/xl-engine/src/view.rs`).

Rows as JSON records, the rows of a view (filtered, sorted), and a frame with rows changed. A
frame is a `pl.DataFrame` whose columns are the engine's kinds (`xlframes.regions._data`).
"""

from __future__ import annotations

import functools
import json
import math
from collections.abc import Callable

import polars as pl

from xlframes.regions._data import concat, parse_clock, parse_date, parse_datetime, parse_duration
from xlframes.regions._data import text as data_text
from xlframes.regions._find import dtype_name
from xlframes.regions._text import debug, debug_list, trim

from . import _json, _path
from ._backend import StoreError
from ._query import array, at, obj

__all__ = [
    "differs", "field_of", "frame_from_rows", "moved", "numbers", "patched", "profile", "rows", "rows_json", "shown",
    "summary", "taken",
]  # fmt: skip

_I64 = (-(2**63), 2**63 - 1)


def shown(x: float) -> float:
    """A number as it is shown: to 15 significant digits (7.140000000000001 is 7.14)."""
    return float(f"{x:.14e}")


def numbers(s: pl.Series) -> list[float | None]:
    """`Data::numbers`: each value as a number (truth values 0 and 1, moments their count), text none."""
    kind = dtype_name(s)
    if kind in ("Null", "String"):
        return [None] * len(s)
    return [None if v is None else float(v) for v in s.to_physical().to_list()]


def _frame(height: int, columns: list[pl.Series]) -> pl.DataFrame:
    return pl.DataFrame(columns, height=height) if columns else pl.DataFrame(height=height)


def rows_json(df: pl.DataFrame, offset: int, limit: int) -> list[object]:
    """Rows of a frame as JSON records (dates and times as text), from `offset`, at most `limit`."""
    part = df.slice(offset, limit)
    columns: list[tuple[str, list[object]]] = []
    for c in part.get_columns():
        kind = dtype_name(c)
        if kind in ("Boolean", "Int64"):
            values: list[object] = c.to_list()
        elif kind == "Float64":
            values = [None if v is None or not math.isfinite(v) else shown(v) for v in c.to_list()]
        elif kind == "Null":
            values = [None] * len(c)
        else:
            values = [data_text(c, k) for k in range(len(c))]
        columns.append((c.name, values))
    return [{n: v[k] for n, v in columns} for k in range(part.height)]


def _is_number(v: object) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool)


def _is_i64(v: object) -> bool:
    return isinstance(v, int) and not isinstance(v, bool) and _I64[0] <= v <= _I64[1]


def _json_text(v: object) -> str:
    return _json.dumps(v)  # type: ignore[arg-type]


def _moments(name: str, values: list[object], what: str, read: Callable[[str], int | None]) -> list[int | None]:
    """A date or a time given as text; what is none is said (never lost as an empty cell)."""
    out: list[int | None] = []
    for v in values:
        if v is None or (isinstance(v, str) and not trim(v)):
            out.append(None)
            continue
        got = read(v) if isinstance(v, str) else None
        if got is None:
            shown_ = v if isinstance(v, str) else _json_text(v)
            raise StoreError(f"{name}: {shown_} is no {what}")
        out.append(got)
    return out


def frame_from_rows(rows_: object, like: pl.DataFrame) -> pl.DataFrame:
    """A frame from JSON records: the columns of `like` that the records name with its types, then the others."""
    if not isinstance(rows_, list):
        raise StoreError('rows must be a list of objects, one per row: [{"column": value, …}, …]')
    records: list[object] = rows_  # pyright: ignore[reportUnknownVariableType]
    names = [n for n in like.columns if any((o := obj(r)) is not None and n in o for r in records)]
    for r in records:
        o = obj(r)
        if o is None:
            raise StoreError('every row must be an object: {"column": value, …}')
        names.extend(k for k in o if k not in names)
    columns: list[pl.Series] = []
    for name in names:
        values = [at(r, name) for r in records]
        want = dtype_name(like.get_column(name)) if name in like.columns else None

        def every(f: Callable[[object], bool], values: list[object] = values) -> bool:
            return all(v is None or f(v) for v in values)

        if want == "Date":
            got = _moments(name, values, "date (2026-01-31 or 31.1.2026)", parse_date)
            data = pl.Series(name, got, dtype=pl.Int32).cast(pl.Date)
        elif want == "Datetime":
            got = _moments(name, values, "date and time (2026-01-31 12:30 or 31.1.2026 12:30)", parse_datetime)
            data = pl.Series(name, got, dtype=pl.Int64).cast(pl.Datetime("ms"))
        elif want == "Time":
            got = _moments(name, values, "time of day (12:30 or 12:30:15)", parse_clock)
            data = pl.Series(name, got, dtype=pl.Int64).cast(pl.Time)
        elif want == "Duration":
            got = _moments(name, values, "duration (1d 2h 3m 4s)", parse_duration)
            data = pl.Series(name, got, dtype=pl.Int64).cast(pl.Duration("ms"))
        elif every(lambda v: isinstance(v, bool)) and any(isinstance(v, bool) for v in values):
            data = pl.Series(name, values, dtype=pl.Boolean)
        elif every(_is_number) and any(_is_number(v) for v in values):
            if every(_is_i64) and want != "Float64":
                data = pl.Series(name, values, dtype=pl.Int64)
            else:
                data = pl.Series(name, [None if v is None else float(v) for v in values], dtype=pl.Float64)  # type: ignore[arg-type]
        elif all(v is None for v in values):
            data = pl.Series(name, [None] * len(values), dtype=pl.Null)
        else:
            texts = [None if v is None else v if isinstance(v, str) else _json_text(v) for v in values]
            data = pl.Series(name, texts, dtype=pl.String)
        columns.append(data)
    return _frame(len(records), columns)


def _f64(t: str) -> float | None:
    """`str::parse::<f64>`: digits, a point, an exponent, `inf` and `NaN`; nothing Python adds (`1_0`)."""
    if "_" in t or not t or t != t.strip():
        return None
    try:
        return float(t)
    except ValueError:
        return None


def _lower(s: pl.Series, k: int) -> str | None:
    t = data_text(s, k)
    return None if t is None else t.lower()


def _cmp(a: float | str, b: float | str) -> int:
    return (a > b) - (a < b)  # type: ignore[operator]


def _holds(op: str, f: object, data: pl.Series) -> Callable[[int], bool]:
    """Whether a row holds a filter (see `rows`)."""
    nums = numbers(data)
    value = at(f, "value")
    number = float(value) if _is_number(value) else _f64(trim(value)) if isinstance(value, str) else None  # type: ignore[arg-type]
    text = value.lower() if isinstance(value, str) else "" if value is None else _json_text(value)
    listed = array(value)
    if op == "in":

        def is_in(k: int) -> bool:
            n, t = nums[k], _lower(data, k)
            t = t or None
            for v in listed:
                if v is None:
                    hit = t is None
                elif _is_number(v):
                    hit = n is not None and n == float(v)  # type: ignore[arg-type]
                elif isinstance(v, str):
                    hit = t == v.lower() or (n is not None and _f64(trim(v)) == n)
                else:
                    hit = t == _json_text(v)
                if hit:
                    return True
            return False

        return is_in
    if op == "empty":
        return lambda k: not _lower(data, k)
    if op == "not empty":
        return lambda k: bool(_lower(data, k))
    if op == "contains":
        return lambda k: (t := _lower(data, k)) is not None and text in t
    if op in ("=", "!=", "<", "<=", ">", ">="):

        def compare(k: int) -> bool:
            a = nums[k]
            order: int | None
            if a is not None and number is not None:
                order = None if math.isnan(a) or math.isnan(number) else _cmp(a, number)
            else:
                t = _lower(data, k)
                order = None if t is None else _cmp(t, text)
            if order is None:
                return op == "!="
            return {"=": order == 0, "!=": order != 0, "<": order < 0, "<=": order <= 0, ">": order > 0}.get(
                op, order >= 0
            )

        return compare
    raise StoreError(f"no filter {debug(op)}; there are =, !=, <, <=, >, >=, contains, empty, not empty, in")


def rows(df: pl.DataFrame, view: object) -> list[int]:
    """The rows of a view of a frame, in the view's order.

    A view is `{"filter": [{"column": "qty", "op": ">", "value": 2}], "search": "nor", "sort": [{"column": "qty",
    "desc": true}]}`. A field of a struct column (`order.kunde`) is filtered and sorted as a column of its own.
    """
    fields: dict[str, pl.Series] = {}
    for f in array(at(view, "filter")) + array(at(view, "sort")):
        name = at(f, "column")
        if isinstance(name, str) and name not in df.columns:
            data = field_of(df, name)
            if data is not None:
                fields[name] = data

    def column(name_: object) -> pl.Series:
        name = name_ if isinstance(name_, str) else ""
        if name in df.columns:
            return df.get_column(name)
        if name in fields:
            return fields[name]
        raise StoreError(f"no column {debug(name)}; the columns are {debug_list(df.columns)}")

    keep = list(range(df.height))
    for f in array(at(view, "filter")):
        data = column(at(f, "column"))
        op = at(f, "op")
        holds = _holds(op if isinstance(op, str) else "=", f, data)
        keep = [k for k in keep if holds(k)]
    search = at(view, "search")
    if isinstance(search, str) and search.lower():
        wanted = search.lower()
        cols = df.get_columns()
        keep = [k for k in keep if any((t := _lower(c, k)) is not None and wanted in t for c in cols)]
    # The last key first: the sort keeps the order of what it finds equal.
    for key in reversed(array(at(view, "sort"))):
        data = column(at(key, "column"))
        desc = at(key, "desc") is True
        if dtype_name(data) == "String":
            keys: list[float | str | None] = [_lower(data, k) for k in range(df.height)]
        else:
            keys = list(numbers(data))

        def order(a: int, b: int, keys: list[float | str | None] = keys, desc: bool = desc) -> int:  # noqa: FBT001
            x, y = keys[a], keys[b]
            if x is None or y is None:
                return (y is not None) - (x is not None)
            o = 0 if isinstance(x, float) and isinstance(y, float) and (math.isnan(x) or math.isnan(y)) else _cmp(x, y)
            return -o if desc else o

        keep.sort(key=functools.cmp_to_key(order))
    return keep


def field_of(df: pl.DataFrame, name: str) -> pl.Series | None:
    """The values at a path into a column of lists or structs, as a column: `order.kunde`, `order.posten[0].menge`."""
    # The longest start of the name that is a column; the rest is the path.
    starts = [k for k, c in enumerate(name) if c in ".[" and name[:k] in df.columns]
    if not starts:
        return None
    k = starts[-1]
    rest = name[k:]
    try:
        steps = _path.parse(rest.removeprefix("."))
    except StoreError:
        return None
    data = df.get_column(name[:k])
    values: list[object] = []
    for r in range(df.height):
        t = data_text(data, r)
        try:
            v: object = None if t is None else json.loads(t)
        except ValueError:
            v = None
        values.append(None if v is None else _path.get(v, steps))
    present = [v for v in values if v is not None]
    if all(_is_i64(v) for v in present):
        return pl.Series(name, values, dtype=pl.Int64)
    if all(_is_number(v) for v in present):
        return pl.Series(name, [None if v is None else float(v) for v in values], dtype=pl.Float64)  # type: ignore[arg-type]
    if all(isinstance(v, bool) for v in present):
        return pl.Series(name, values, dtype=pl.Boolean)
    texts = [None if v is None else v if isinstance(v, str) else _json_text(v) for v in values]
    return pl.Series(name, texts, dtype=pl.String)


def summary(df: pl.DataFrame, rows_: list[int]) -> dict[str, object]:
    """What the columns of numbers add up to in some rows: by column its `count`, `sum`, `min` and `max`."""
    out: dict[str, object] = {}
    for c in df.get_columns():
        if dtype_name(c) not in ("Int64", "Float64"):
            continue
        nums = numbers(c)
        values = [x for k in rows_ if (x := nums[k]) is not None and math.isfinite(x)]
        if values:
            out[c.name] = {"count": len(values), "sum": shown(sum(values)),
                           "min": min(values), "max": max(values)}  # fmt: skip
    return out


def _total(t: str) -> tuple[int, float]:
    """`parse::<f64>().unwrap_or(0.0)` in the order of `total_cmp` (NaN after everything)."""
    x = _f64(t)
    x = 0.0 if x is None else x
    return (1, 0.0) if math.isnan(x) else (0, x)


def profile(df: pl.DataFrame, rows_: list[int], column: str, most: int) -> dict[str, object]:
    """What a column holds in some rows of a frame, to show beside it (see `view::profile`)."""
    bins_most = 8
    if column not in df.columns:
        raise StoreError(f"no column {debug(column)}; the columns are {debug_list(df.columns)}")
    data = df.get_column(column)
    texts = [t for k in rows_ if (t := data_text(data, k))]
    counts: dict[str, int] = {}
    for t in texts:
        counts[t] = counts.get(t, 0) + 1
    top = sorted(counts.items(), key=lambda p: (-p[1], p[0]))
    numeric = dtype_name(data) in ("Int64", "Float64")
    out: dict[str, object] = {"column": column, "kind": "number" if numeric else "text", "rows": len(rows_)}
    out |= {"count": len(texts), "empty": len(rows_) - len(texts), "distinct": len(counts)}
    if numeric:
        nums = numbers(data)
        values = [x for k in rows_ if (x := nums[k]) is not None and math.isfinite(x)]
        if values:
            lo, hi = min(values), max(values)
            out["min"] = lo
            out["max"] = hi
            out["mean"] = shown(sum(values) / len(values))
            if len(counts) > bins_most and hi > lo:
                bins = [0] * bins_most
                for x in values:
                    bins[min(int((x - lo) / (hi - lo) * bins_most), bins_most - 1)] += 1

                def edge(k: int) -> float:
                    return shown(lo + (hi - lo) * k / bins_most)

                out["bins"] = [{"from": edge(k), "to": edge(k + 1), "n": n} for k, n in enumerate(bins)]
                return out
        # (Few numbers: each as a value, in their order.)
        top.sort(key=lambda p: _total(p[0]))
    else:
        out["min"] = min(texts) if texts else None
        out["max"] = max(texts) if texts else None
    out["top"] = [{"value": value, "n": n} for value, n in top[:most]]
    return out


def differs(was: pl.DataFrame, now: pl.DataFrame, most: int) -> dict[str, object]:
    """What differs between two states of a table: the `cells`, else the rows `before` and `after`; columns too."""
    added = [n for n in now.columns if n not in was.columns]
    removed = [n for n in was.columns if n not in now.columns]
    out: dict[str, object] = {"added": added, "removed": removed, "before": was.height, "after": now.height}
    if was.height == now.height:
        cells: list[object] = []
        count = 0
        for c in now.get_columns():
            if c.name not in was.columns:
                continue
            old = was.get_column(c.name)
            if old.dtype == c.dtype and old.equals(c, null_equal=True):
                continue
            for k in range(now.height):
                before = data_text(old, k)
                if before != data_text(c, k):
                    count += 1
                    if len(cells) < most:
                        cells.append({"row": k, "column": c.name, "was": before})
        out["cells"] = cells
        out["count"] = count
    return out


def taken(df: pl.DataFrame, rows_: list[int]) -> pl.DataFrame:
    """The rows of a frame in another order or a part of them."""
    return _frame(len(rows_), [c.gather(rows_) for c in df.get_columns()])


def _u64(v: object) -> int | None:
    return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v < 2**64 else None


def patched(df: pl.DataFrame, patch: object) -> pl.DataFrame:
    """A frame with rows changed: `{"set": [...], "delete": [3], "insert": {"at": 1, "rows": [...]}}` (see Rust)."""
    n = df.height

    def row_of(v: object) -> int:
        r = _u64(v)
        if r is None or r >= n:
            raise StoreError(f"row {_json_text(v)} is not a row of the table: it has the rows 0 to {max(n - 1, 0)}")
        return r

    def known(name: str) -> None:
        if name not in df.columns:
            raise StoreError(f"no column {debug(name)}; the columns are {debug_list(df.columns)}")

    gone = {row_of(v) for v in array(at(patch, "delete"))}
    sets: dict[tuple[int, str], object] = {}
    for s in array(at(patch, "set")):
        name = at(s, "column")
        if not isinstance(name, str):
            raise StoreError("a change needs `row`, `column` and `value`")
        known(name)
        key = (row_of(at(s, "row")), name)
        o = obj(s)
        if o is not None and "path" in o:
            # A change inside a value of lists and structs (JSON in its cell): `path` and what is done there;
            # several on one cell follow each other.
            before = sets[key] if key in sets else data_text(df.get_column(name), key[0])
            if isinstance(before, str):
                try:
                    parsed: object = json.loads(before)
                except ValueError:
                    msg = f"row {key[0]} of {debug(name)} holds no list or struct: {debug(before)}"
                    raise StoreError(msg) from None
            else:
                parsed = before
            try:
                changed = _path.change(parsed, s)
            except StoreError as why:
                raise StoreError(f"row {key[0]} of {debug(name)}: {why}") from None
            value: object = None if changed is None else _json_text(changed)
        else:
            value = at(s, "value")
        sets[key] = value
    new = array(at(at(patch, "insert"), "rows"))
    for r in new:
        for name in obj(r) or {}:
            known(name)
    where = _u64(at(at(patch, "insert"), "at"))
    put = n if where is None else min(where, n)
    # The rows to be: one there is (by its number), or a new one.
    order: list[int | tuple[object]] = []
    for k in range(n + 1):
        if k == put:
            order.extend((r,) for r in new)
        if k < n and k not in gone:
            order.append(k)
    columns: list[pl.Series] = []
    for c in df.get_columns():

        def one(v: object, c: pl.Series = c) -> pl.Series:
            f = frame_from_rows([{c.name: v}], df)
            return f.get_columns()[0] if f.width else pl.Series(c.name, [None], dtype=pl.Null)

        parts: list[pl.Series] = []
        run: list[int] = []
        for src in order:
            if isinstance(src, int):
                if (src, c.name) not in sets:
                    run.append(src)
                    continue
                v = sets[(src, c.name)]
            else:
                v = at(src[0], c.name)
            parts.append(c.gather(run))
            run = []
            parts.append(one(v))
        parts.append(c.gather(run))
        columns.append(concat(parts, c.name))
    return _frame(len(order), columns)


def moved(n: int, patch: object) -> list[int | None]:
    """Where the rows of a frame of `n` rows are after a patch: for each, its number then, or None if deleted."""
    gone = {r for v in array(at(patch, "delete")) if (r := _u64(v)) is not None}
    new = len(array(at(at(patch, "insert"), "rows")))
    where = _u64(at(at(patch, "insert"), "at"))
    put = n if where is None else min(where, n)
    out: list[int | None] = []
    nxt = 0
    for k in range(n):
        if k == put:
            nxt += new
        if k in gone:
            out.append(None)
        else:
            out.append(nxt)
            nxt += 1
    return out
