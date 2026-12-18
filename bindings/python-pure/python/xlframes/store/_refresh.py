# SPDX-License-Identifier: MIT OR Apache-2.0
"""The data of a file built alike (next month's), into the tables of a store (`xl_engine::refresh`).

What the store has become (formulas, names, types, tables made from others) stays, the data
is the file's. A table's rows are replaced, the file's are added below them, or they are
matched by a key. Every column of data is checked first: it fits, it can be cast (some
values would be empty: counted), or it does not fit; then nothing is written.
"""

from __future__ import annotations

import math
import os
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import cast

import polars as pl

from xlframes.frame._typed import cell_index
from xlframes.regions import region_frame, regions
from xlframes.regions._data import parse_clock, parse_date, parse_datetime, parse_duration
from xlframes.regions._data import text as data_text
from xlframes.regions._text import debug, trim
from xlframes.xlsx import read_book

from . import _json, _said, _store, _tables, _view
from ._backend import Backend
from ._polars_types import DType
from ._said import StoreError
from ._undo import io_text

__all__ = ["Found", "How", "cast_like", "into_store", "read", "take", "text_of"]

_I64 = (-(1 << 63), (1 << 63) - 1)
_DAY_MS = 86_400_000


@dataclass(frozen=True)
class How:
    """How the rows of the file come in: `replace`, `append`, or `upsert` by the columns of `key`."""

    kind: str
    key: tuple[str, ...] = ()

    @staticmethod
    def of(how: str | None, key: Sequence[str]) -> How:
        """`How::of`."""
        h = "replace" if how is None else how
        if h in {"replace", "append"}:
            return How(h)
        if h == "upsert":
            if not key:
                raise StoreError("upsert needs `key`: the columns whose values say which row is which")
            return How("upsert", tuple(key))
        raise StoreError(f"`how` is replace, append or upsert, not {debug(h)}")


def _cp1252(x: int) -> str:
    # (The five bytes Windows-1252 leaves free stay the characters of their number, as in Rust.)
    try:
        return bytes([x]).decode("cp1252")
    except UnicodeDecodeError:
        return chr(x)


_CP1252 = [_cp1252(x) for x in range(256)]


def text_of(data: bytes) -> str:
    """The text of a file: UTF-8, else Windows-1252 (what Excel writes as »CSV« here)."""
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError:
        return "".join(_CP1252[x] for x in data)


@dataclass(frozen=True)
class Found:
    """A table of a file, by its name (empty: the file is one table) and its kind."""

    name: str
    cells: bool
    frame: pl.DataFrame


def _read_bytes(path: Path) -> bytes:
    try:
        return path.read_bytes()
    except OSError as e:
        raise StoreError(f"cannot read {path}: {io_text(e)}") from e


def read(b: Backend, path: Path) -> list[Found]:
    """The tables of a file (CSV, TSV, Parquet, an Excel file), or of all files of a folder, one after the other."""
    if path.is_dir():
        try:
            names = sorted(
                Path(e.path) for e in os.scandir(path) if Path(e.path).is_file() and not e.name.startswith((".", "~"))
            )
        except OSError as e:
            raise StoreError(f"cannot read {path}: {io_text(e)}") from e
        every: list[Found] = []
        for p in names:
            for f in read(b, p):
                k = next((k for k, a in enumerate(every) if a.name == f.name and a.cells == f.cells), None)
                if k is None:
                    every.append(f)
                elif not f.cells:
                    try:
                        joined_ = _stacked(every[k].frame, f.frame)
                    except StoreError as e:
                        raise StoreError(f"{p}: {e}") from e
                    every[k] = Found(f.name, f.cells, joined_)
                else:
                    every[k] = Found(every[k].name, every[k].cells, f.frame)
        return every
    name = path.name.lower()
    if name.endswith((".csv", ".tsv", ".txt")):
        t = text_of(_read_bytes(path))
        try:
            frame = _tables.from_csv(t)
        except StoreError as e:
            raise StoreError(f"{name}: {e}") from e
        return [Found("", cells=False, frame=frame)]
    if name.endswith(".parquet"):
        return [Found("", cells=False, frame=_store.read_parquet(b, path))]
    data = _read_bytes(path)
    try:
        wb = read_book(data)
    except ValueError as e:
        raise StoreError(f"{name}: {e}") from e
    at = cell_index(wb)
    out: list[Found] = []
    for r in regions(wb):
        cells = r.kind == "cells"
        if r.kind != "table" and not cells:
            continue
        try:
            frame = region_frame(wb, r, at)
        except ValueError as e:  # pragma: no cover - a region found can be read
            raise StoreError(str(e)) from e
        out.append(Found(r.name, cells, frame))
    return out


def _kind(s: pl.Series) -> str:
    d = s.dtype
    for kind, dtype in (("Null", pl.Null), ("Boolean", pl.Boolean), ("Int64", pl.Int64), ("Float64", pl.Float64),
                        ("String", pl.String), ("Date", pl.Date), ("Time", pl.Time)):  # fmt: skip
        if d == dtype:
            return kind
    if isinstance(d, pl.Datetime):
        return "Datetime"
    if isinstance(d, pl.Duration):
        return "Duration"
    return str(d)  # pragma: no cover - (frames hold the engine's kinds)


def _nulls_like(s: pl.Series, n: int) -> pl.Series:
    return pl.Series(s.name, [None] * n, dtype=s.dtype)


def _stacked(a: pl.DataFrame, b: pl.DataFrame) -> pl.DataFrame:
    """Two frames of the same columns one below the other (a column the second lacks is empty there)."""
    columns: list[pl.Series] = []
    for c in a.iter_columns():
        below = cast_like(b.get_column(c.name), c)[0] if c.name in b.columns else _nulls_like(c, b.height)
        columns.append(_joined(c, below).alias(c.name))
    return _store.new_frame(a.height + b.height, columns)


def number(t: str) -> float | None:
    """A number as it is written here or as a program writes it (`1.234,5`, `1234.5`)."""
    t = trim(t)
    if not t:
        return None
    plain = _store.rust_f64(t)
    german = _store.rust_f64(t.replace(".", "").replace(",", "."))
    n = german if "," in t else (plain if plain is not None else german)
    return n if n is not None and math.isfinite(n) else None


def _series(name: str, values: list[int | None], dtype: DType) -> pl.Series:
    return pl.Series(name, values, dtype=pl.Int64).cast(dtype)


def _whole(x: float | None) -> int | None:
    if x is None or not math.isfinite(x) or x != math.trunc(x):
        return None
    return min(max(int(x), _I64[0]), _I64[1])


def _bool_of(t: str | None) -> bool | None:
    word = None if t is None else trim(t).lower()
    if word in {"true", "wahr", "1", "ja"}:
        return True
    if word in {"false", "falsch", "0", "nein"}:
        return False
    return None


def _parsed(texts: list[str | None], f: Callable[[str], int | None]) -> list[int | None]:
    return [None if t is None else f(trim(t)) for t in texts]


def _cast(data: pl.Series, like: str, have: str, texts: list[str | None]) -> pl.Series:
    name = data.name
    if like in {"Null", have}:
        return data
    if like == "Int64":
        if have == "Float64":
            return pl.Series(name, [_whole(x) for x in cast("list[float | None]", data.to_list())], dtype=pl.Int64)
        return pl.Series(
            name,
            [
                x if (x := _whole(number(t) if t is not None else None)) is not None and abs(x) < 9e15 else None
                for t in texts
            ],
            dtype=pl.Int64,
        )
    if like == "Float64":
        if have == "Int64":
            return data.cast(pl.Float64)
        return pl.Series(name, [None if t is None else number(t) for t in texts], dtype=pl.Float64)
    if like == "Boolean":
        return pl.Series(name, [_bool_of(t) for t in texts], dtype=pl.Boolean)
    if like == "Date":
        if have == "Datetime":
            ms = cast("list[int | None]", data.to_physical().to_list())
            return _series(name, [None if x is None else x // _DAY_MS for x in ms], pl.Date())
        return _series(name, _parsed(texts, parse_date), pl.Date())
    if like == "Datetime":
        if have == "Date":
            days = cast("list[int | None]", data.to_physical().to_list())
            return _series(name, [None if x is None else x * _DAY_MS for x in days], pl.Datetime("ms"))
        return _series(name, _parsed(texts, parse_datetime), pl.Datetime("ms"))
    if like == "Time":
        return _series(name, _parsed(texts, parse_clock), pl.Time())
    if like == "Duration":
        return _series(name, _parsed(texts, parse_duration), pl.Duration("ms"))
    return pl.Series(name, texts, dtype=pl.String)


def cast_like(data: pl.Series, like: pl.Series) -> tuple[pl.Series, int]:
    """The values of `data` as the type of `like` takes them, and how many values would be empty for it."""
    n = len(data)
    texts = [data_text(data, k) for k in range(n)]
    out = _cast(data, _kind(like), _kind(data), texts)
    had = sum(1 for t in texts if t is not None and trim(t))
    has = sum(1 for k in range(n) if data_text(out, k) is not None)
    return out, max(had - has, 0)


def _joined(a: pl.Series, b: pl.Series) -> pl.Series:
    """Two columns of one type, one below the other."""
    ka, kb = _kind(a), _kind(b)
    if ka == "Null" and kb == "Null":
        return pl.Series(a.name, [None] * (len(a) + len(b)), dtype=pl.Null)
    if ka == "Null":
        return _joined(_nulls_like(b, len(a)).alias(a.name), b)
    if ka == kb:
        return pl.concat([a, b.alias(a.name)])
    return _joined(a, cast_like(b, a)[0])


def _put(data: list[object], at: int, from_: pl.Series, k: int, *, same: bool) -> None:
    if same:
        data[at] = from_[k]


def into_store(b: Backend, dir_: Path, file: Path, how: How, *, values: bool) -> list[object]:
    """A file taken into the store as one change, and the store calculated after it; what it did, by table."""
    found = read(b, file)
    report = take(b, dir_, found, how, values=values, write=True)
    if _store.paths(dir_)[1].exists():
        _store.run(b, dir_)
    else:
        _tables.recalculate(b, dir_)
    return report


class _Taking:
    def __init__(self) -> None:
        self.report: list[object] = []
        self.used: list[int] = []
        self.wrong: list[str] = []
        #: (Where: `Table[column]`, for the words of a program that shows it.)
        self.wrong_at: list[str] = []
        self.writes: list[tuple[str, pl.DataFrame]] = []
        self.sets: list[tuple[str, object]] = []


def _single_values(b: Backend, dir_: Path, t: _Taking, name: str, file: pl.DataFrame, typed: list[str]) -> None:  # noqa: PLR0913, PLR0917 - its part of `take`
    now = _store.wide(_store.read_region(b, dir_, name))
    changed: list[object] = []
    for c in typed:
        if c not in file.columns or c not in now.columns:
            continue
        f, old = file.get_column(c), now.get_column(c)
        v, lost = cast_like(f, old)
        if lost > 0:
            t.wrong.append(f"{name}.{c}: {data_text(f, 0) or ''} is no value of type {_kind(old)}")
            t.wrong_at.append(f"{name}.{c}")
            continue
        if data_text(v, 0) != data_text(old, 0):
            row = _view.rows_json(_store.new_frame(1, [v.alias(c)]), 0, 1)
            value = _store.at(_store.items(row)[0], c)
            t.sets.append((name, {"name": c, "value": value}))
            changed.append(c)


def _upsert(
    key: tuple[str, ...], typed: list[str], name: str, mine: pl.DataFrame, incoming: pl.DataFrame
) -> tuple[pl.DataFrame, int, int, int, int]:
    missing = next((c for c in key if c not in typed), None)
    if missing is not None:
        raise StoreError(f"{name}: the key {debug(missing)} is no column of data of the table")

    def key_of(f: pl.DataFrame, r: int) -> str:
        return "\x01".join(data_text(f.get_column(c), r) or "" if c in f.columns else "" for c in key)

    at: dict[str, int] = {}
    for r in range(mine.height):
        at.setdefault(key_of(mine, r), r)
    out = {c.name: list[object](c.to_list()) for c in mine.iter_columns()}
    changed, same, added, matched = 0, 0, list[int](), set[int]()
    for r in range(incoming.height):
        row = at.get(key_of(incoming, r))
        if row is None:
            added.append(r)
            continue
        matched.add(row)
        differs = any(
            c.name in incoming.columns and data_text(incoming.get_column(c.name), r) != _text_at(mine, out, c.name, row)
            for c in mine.iter_columns()
        )
        if differs:
            # (`incoming` has the columns of `mine`: those of data of the table.)
            for c in mine.iter_columns():
                x = incoming.get_column(c.name)
                _put(out[c.name], row, x, r, same=x.dtype == c.dtype)
            changed += 1
        else:
            same += 1
    kept = _store.new_frame(mine.height, [pl.Series(c.name, out[c.name], dtype=c.dtype) for c in mine.iter_columns()])
    below = _store.new_frame(len(added), [c.gather(added) for c in incoming.iter_columns()])
    return _stacked(kept, below), len(added), changed, same, mine.height - len(matched)


def _text_at(mine: pl.DataFrame, out: dict[str, list[object]], column: str, row: int) -> str | None:
    s = pl.Series(column, [out[column][row]], dtype=mine.get_column(column).dtype)
    return data_text(s, 0)


def take(b: Backend, dir_: Path, found: Sequence[Found], how: How, *, values: bool, write: bool) -> list[object]:  # noqa: PLR0913 - as in Rust
    """What taking a file in would do (`write`: whether it is done), for each table of the store."""
    t = _Taking()
    for table in _store.tables(b, dir_):
        kind = _store.at(table, "kind")
        if not (kind == "table" or (values and kind == "cells")) or _store.at(table, "derived") is not None:
            continue
        name = _store.text(_store.at(table, "name")) or ""
        cells = kind == "cells"
        listed = _store.items(_store.at(table, "columns"))
        typed = [n for c in listed if _store.at(c, "logic") is None and (n := _store.text(_store.at(c, "name")))]

        def lacks(f: pl.DataFrame, typed: list[str] = typed) -> list[str]:
            return [c for c in typed if c not in f.columns]

        def free(k: int, cells: bool = cells) -> bool:  # noqa: FBT001 - (bound here)
            return k not in t.used and found[k].cells == cells

        alike = [k for k in range(len(found)) if free(k) and not lacks(found[k].frame)]
        same = next((k for k in range(len(found)) if free(k) and found[k].name == name), None)
        # (A file with one table is meant as that table: what it lacks is said. Single values
        # are found by the name of their region only.)
        guess: int | None = None
        if not cells:
            guess = alike[0] if len(alike) == 1 else (0 if len(found) == 1 and free(0) else None)
        k = same if same is not None else guess
        if k is None:
            t.report.append({"name": name, "found": False})
            continue
        file = found[k].frame
        current = _store.read_region(b, dir_, name)
        if cells:
            # Single values: each by its name (those the file has), cast to its type.
            before = len(t.sets)
            _single_values(b, dir_, t, name, file, typed)
            changed: list[object] = [_store.at(s, "name") for _, s in t.sets[before:]]
            t.used.append(k)
            t.report.append({"name": name, "found": True, "cells": True, "changed": changed})
            continue
        missing = lacks(file)
        if missing:
            t.report.append({"name": name, "found": True, "missing": list[object](missing)})
            continue
        t.used.append(k)
        # Each column of data as the table's type takes the file's values.
        columns: list[pl.Series] = []
        lost: list[object] = []
        for c in typed:
            if c not in current.columns:
                raise StoreError(f"{name} has no column {c}")
            like = current.get_column(c)
            f = file.get_column(c)
            data, empty = cast_like(f, like)
            had = sum(1 for r in range(file.height) if (v := data_text(f, r)) is not None and trim(v))
            if empty > 0 and empty == had:
                t.wrong.append(f"{name}[{c}]: no value of the file is of type {_kind(like)}")
                t.wrong_at.append(f"{name}[{c}]")
            elif empty > 0:
                lost.append({"column": c, "empty": empty})
            columns.append(data.alias(c))
        incoming = _store.new_frame(file.height, columns)
        mine = current.select(typed)
        names = {_store.at(o, "name") for o in listed}
        more: list[object] = [c for c in file.columns if c not in names]
        if how.kind == "replace":
            after, new, changed_, unchanged, here = incoming, incoming.height, 0, 0, current.height
        elif how.kind == "append":
            after, new, changed_, unchanged, here = _stacked(mine, incoming), incoming.height, 0, 0, current.height
        else:
            after, new, changed_, unchanged, here = _upsert(how.key, typed, name, mine, incoming)
        t.report.append({
            "name": name, "found": True, "before": current.height, "after": after.height, "new": new,
            "changed": changed_, "same": unchanged, "here": here, "more": more, "lost": lost,
        })  # fmt: skip
        t.writes.append((name, after))
    if t.wrong:
        msg = f"the file does not fit: {'; '.join(t.wrong)}; nothing was taken"
        raise StoreError(_said.said("not_fitting", [", ".join(t.wrong_at)], msg))
    if not t.used:
        why: list[str] = []
        for r in t.report:
            m = _store.at(r, "missing")
            shown = _json.dumps(cast("_json.JsonValue", _store.at(r, "name")))
            if _store.is_list(m):
                listed_ = ", ".join(_json.dumps(cast("_json.JsonValue", c)) for c in _store.items(m))
                why.append(f"{shown}: the file has no column {listed_}")
            else:
                why.append(f"{shown}: no table of the file has its columns")
        text = "; ".join(why)
        raise StoreError(_said.said("not_alike", ["", text], f"the file is not built like this data ({text})"))
    if write:
        for name, frame in t.writes:
            _store.write_frame(b, dir_, name, frame)
        for name, s in t.sets:
            _store.patch(b, dir_, name, {"set": [s]})
    return t.report
