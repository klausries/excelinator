# SPDX-License-Identifier: MIT OR Apache-2.0
"""Keys of tables and relations between them (Excel's »Beziehungen«), in the notes (`xl_engine::relations`).

`key` of a table: its columns whose values say which row it is. `relations`
(`{"name", "columns", "table", "to"}`): the values of `columns` here are the values of `to`
in `table`. A relation joins in one step, brings a column of the other table by a click (a
formula that looks it up), and says the rows whose key is in no row of the other table
(`_checks.orphans`).
"""

from __future__ import annotations

from pathlib import Path

import polars as pl

from xlframes.model._rust import eq_ascii
from xlframes.regions._data import text as _text_at
from xlframes.regions._find import dtype_name
from xlframes.regions._text import debug

from . import _backend, _plans, _store, _tables
from ._said import StoreError

__all__ = [
    "drop_relation", "joins_resolved", "lookup_column", "of", "proposed", "renamed", "set_key", "set_relation",
]  # fmt: skip

#: The noted files of a folder: path and note (as `_tables.Files`).
Files = list[tuple[Path, dict[str, object]]]
#: A note of a table (as `_tables.Note`).
Note = dict[str, object]


def at(files: Files, table: str) -> int:
    """Where the table is among the files."""
    k = next((k for k, (_, n) in enumerate(files) if n.get("region") == table), None)
    if k is None:
        raise StoreError(f"no table named {debug(table)}")
    return k


def names(v: object) -> list[str]:
    """A name, or the names of an array."""
    if isinstance(v, str):
        return [v]
    return [s for s in (_tables.text(x) for x in _tables.each(v)) if s is not None]


def unique(frame: pl.DataFrame, columns: list[str], table: str) -> None:
    """Whether the values of `columns` say which row of `frame` it is: each combination once, none empty."""
    data: list[pl.Series] = []
    for c in columns:
        if c not in frame.columns:
            raise StoreError(f"{debug(table)} has no column {debug(c)}")
        data.append(frame.get_column(c))
    seen: set[tuple[str, ...]] = set()
    for k in range(frame.height):
        values = [_text_at(d, k) for d in data]
        if any(v is None for v in values):
            raise StoreError(f"row {k + 1} of {table} has no value in {', '.join(columns)}: a key has one in every row")
        row = tuple(v for v in values if v is not None)
        if row in seen:
            raise StoreError(
                f"{', '.join(columns)} of {table} has {', '.join(row)} more than once: a key says which row it is"
            )
        seen.add(row)


def write_note(b: _backend.Backend, f: tuple[Path, Note]) -> None:
    """The file written anew with its note."""
    _store.write_parquet(b, f[0], _store.read_parquet(b, f[0]), f[1])


def set_key(b: _backend.Backend, dir_: Path, table: str, columns: list[str]) -> None:
    """The key of a table: its columns whose values say which row it is (none: no key)."""
    files = _tables.noted_files(b, dir_)
    k = at(files, table)
    if not columns:
        _tables.swap_remove(files[k][1], "key")
    else:
        unique(_store.read_parquet(b, files[k][0]), columns, table)
        files[k][1]["key"] = list[object](columns)
    write_note(b, files[k])


def set_relation(b: _backend.Backend, dir_: Path, table: str, relation: object) -> None:
    """A relation of `table` to another; `to` is the other's key where it is not given. One of that name is replaced."""
    files = _tables.noted_files(b, dir_)
    k = at(files, table)
    other = _tables.text(_tables.key(relation, "table"))
    if other is None:
        raise StoreError("a relation names the `table` it leads to")
    o = at(files, other)
    columns = names(_tables.key(relation, "columns"))
    to = names(_tables.key(relation, "to")) or names(files[o][1].get("key"))
    if not columns or not to:
        raise StoreError(f"a relation names its `columns` and the columns `to` of {other} (or {other} has a key)")
    if len(columns) != len(to):
        raise StoreError(f"{len(columns)} columns here, {len(to)} in {other}: as many on each side")
    mine, theirs = _store.read_parquet(b, files[k][0]), _store.read_parquet(b, files[o][0])
    unique(theirs, to, other)
    numbers = ("Int64", "Float64")
    for a, z in zip(columns, to, strict=True):
        if a not in mine.columns:
            raise StoreError(f"{debug(table)} has no column {debug(a)}")
        ka = dtype_name(mine.get_column(a))
        if z not in theirs.columns:  # pragma: no cover - `unique` said it first (as in Rust)
            raise StoreError(f"{debug(other)} has no column {debug(z)}")
        kz = dtype_name(theirs.get_column(z))
        if ka != kz and not (ka in numbers and kz in numbers):
            raise StoreError(f"{table}[{a}] holds {ka}, {other}[{z}] {kz}: they are not alike")
    name = _tables.text(_tables.key(relation, "name"))
    if name is None:
        name = other.lower()
    every = [r for r in _tables.each(files[k][1].get("relations")) if _tables.key(r, "name") != name]
    every.append({"name": name, "columns": list[object](columns), "table": other, "to": list[object](to)})
    files[k][1]["relations"] = every
    write_note(b, files[k])


def drop_relation(b: _backend.Backend, dir_: Path, table: str, name: str) -> None:
    """Take the relation `name` of `table` away."""
    files = _tables.noted_files(b, dir_)
    k = at(files, table)
    every = list(_tables.each(files[k][1].get("relations")))
    kept = [r for r in every if _tables.key(r, "name") != name]
    if len(kept) == len(every):
        raise StoreError(f"{debug(table)} has no relation {debug(name)}")
    files[k][1]["relations"] = kept
    write_note(b, files[k])


def of(note: object, name: str) -> dict[str, object] | None:
    """The relation `name` of the table `note` says."""
    found = next((r for r in _tables.each(_tables.key(note, "relations")) if _tables.key(r, "name") == name), None)
    return None if found is None else _tables.obj(_tables.clone(found)) or {}


def lookup_column(  # noqa: PLR0913, PLR0917 - as the Rust function
    b: _backend.Backend, dir_: Path, table: str, relation: str, column: str, name: str | None
) -> _plans.Recalculation:
    """A column of the table at the other end of a relation, beside the rows of `table`: a formula that looks it up."""
    files = _tables.noted_files(b, dir_)
    k = at(files, table)
    r = of(files[k][1], relation)
    if r is None:
        raise StoreError(f"{debug(table)} has no relation {debug(relation)}")
    mine, to, other = names(r.get("columns")), names(r.get("to")), _tables.text(r.get("table")) or ""
    if not mine or not to or len(mine) != 1:
        raise StoreError(f"the relation {relation} has a key of several columns: a column is brought over one column")
    m, t = mine[0], to[0]
    # Its own name where the table has no column of it yet, else the other table's behind it.
    taken = any(
        n is not None and eq_ascii(n, column)
        for n in (_tables.text(_tables.key(c, "name")) for c in _tables.each(files[k][1].get("columns")))
    )
    if name is None:
        name = f"{column}_{other}" if taken else column
    formula = f"INDEX({other}[{column}],MATCH([@{m}],{other}[{t}],0))"
    done = _tables.set_formula(b, dir_, table, name, formula)
    files = _tables.noted_files(b, dir_)
    k = at(files, table)
    entry = next((c for c in _tables.objects(_tables.slot(files[k][1], "columns")) if c.get("name") == name), None)
    if entry is not None:  # pragma: no branch - set_formula made it
        entry["via"] = relation
    write_note(b, files[k])
    return done


def proposed(b: _backend.Backend, dir_: Path, table: str) -> list[object]:
    """Relations that could be: a column whose values are all values of the key (or a unique column) of another."""
    files = _tables.noted_files(b, dir_)
    k = at(files, table)
    mine = _store.read_parquet(b, files[k][0])
    had = [n for r in _tables.each(files[k][1].get("relations")) for n in names(_tables.key(r, "columns"))]
    out: list[object] = []
    for j, (path, note) in enumerate(files):
        if j == k or note.get("kind") == "cells" or _tables.obj(note.get("derived")) is not None:
            continue
        theirs = _store.read_parquet(b, path)
        keys = names(note.get("key"))
        if len(keys) != 1:
            keys = [c for c in theirs.columns if _unique(theirs, c)]
        for c_key in keys:
            if c_key not in theirs.columns:
                continue
            t = theirs.get_column(c_key)
            values = {v for v in (_text_at(t, r) for r in range(theirs.height)) if v is not None}
            for c in mine.iter_columns():
                kind = dtype_name(c)
                if c.name in had or kind != dtype_name(t) or kind == "Float64":
                    continue
                present = [v for v in (_text_at(c, r) for r in range(mine.height)) if v is not None]
                keyed = c.name == c_key and files[k][1].get("key") == [c_key]
                if present and all(v in values for v in present) and not keyed:
                    region = _tables.text(note.get("region")) or ""
                    out.append(
                        {"name": region.lower(), "columns": [c.name], "table": note.get("region"), "to": [c_key]}
                    )
    return out


def _unique(frame: pl.DataFrame, column: str) -> bool:
    try:
        unique(frame, [column], "")
    except StoreError:
        return False
    return True


def renamed(b: _backend.Backend, dir_: Path, table: str, column: str | None, from_: str, to: str) -> None:  # noqa: PLR0913, PLR0917 - as the Rust function
    """Keys and relations as tables and columns are named now: after a table, or a column of `table`, is named anew."""
    files = _tables.noted_files(b, dir_)
    for f in files:
        home = _tables.text(f[1].get("region")) or ""
        changed = False

        def swap(v: object) -> bool:
            a = _tables.arr(v)
            hit = False
            for i, x in enumerate(a or []):
                if a is not None and x == from_:
                    a[i] = to
                    hit = True
            return hit

        if column is not None and home == table:
            changed |= swap(_tables.slot(f[1], "key"))
        for r in _tables.objects(_tables.slot(f[1], "relations")):
            if column is None:
                if r.get("table") == from_:
                    r["table"] = to
                    changed = True
            elif home == table:
                changed |= swap(_tables.slot(r, "columns"))
            elif r.get("table") == table:
                changed |= swap(_tables.slot(r, "to"))
        if changed:
            write_note(b, f)


def joins_resolved(files: Files, steps: list[object]) -> list[object]:
    """The steps of a query with each join by a relation written as the join it is, from the relations of its source."""
    source = (_tables.text(_tables.key(steps[0], "table")) if steps else None) or ""
    note = next((n for _, n in files if n.get("region") == source), None)
    out: list[object] = []
    for s in steps:
        name = _tables.text(_tables.key(s, "relation"))
        if name is None or _tables.key(s, "op") != "join":
            out.append(s)
            continue
        r = of(note, name)
        if r is None:
            raise StoreError(f"{debug(source)} has no relation {debug(name)}")
        on: list[object] = [[a, z] for a, z in zip(names(r.get("columns")), names(r.get("to")), strict=False)]
        made = _tables.obj(_tables.clone(s)) or {}
        made["table"] = r.get("table")
        made["on"] = on
        out.append(made)
    return out
