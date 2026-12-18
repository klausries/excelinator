# SPDX-License-Identifier: MIT OR Apache-2.0
"""What the values of a column must be (Excel's »Datenüberprüfung«), `xl_engine::checks`.

Kept in the note of its table as `check` of the column:
`{"required": true, "unique": true, "min": 0, "max": 100, "among": ["Nord", "Süd"], "when": "=menge<=bestand"}`.

- `required`: a value must be there (no empty cell, no empty text).
- `unique`: no value twice in the column.
- `min`, `max`: numbers (of a column of dates: a date, `2026-01-31`) at least, at most.
- `among`: one of these values.
- `when`: a formula of the row that is TRUE where the row is right.

What is typed in is checked hard: a change that breaks a check is refused. What is there
already, or comes in from a file, is checked soft: it stays, and the cells that break a
check are said (`violations`). A relation of the table checks too: a row whose key is in no
row of the other table is said, soft.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import cast

import polars as pl

from xlframes.regions._data import parse_date, parse_datetime
from xlframes.regions._data import text as _text_at
from xlframes.regions._find import dtype_name
from xlframes.regions._text import debug

from . import _backend, _store, _tables
from ._said import StoreError

__all__ = ["Violation", "formulas_of", "numbers", "of_rows", "of_table", "orphans", "valid", "violations"]

#: The noted files of a folder: path and note (as `_tables.Files`).
Files = list[tuple[Path, dict[str, object]]]
#: A note of a table (as `_tables.Note`).
Note = dict[str, object]


#: The values of a formula over the rows of a table (see `_tables.evaluate`).
When = Callable[[str], pl.Series]


@dataclass(frozen=True)
class Violation:
    """One cell that breaks a check: its row, its column, which check, and in words why."""

    row: int
    column: str
    rule: str
    said: str

    def json(self) -> dict[str, object]:
        """As JSON."""
        return {"row": self.row, "column": self.column, "rule": self.rule, "said": self.said}


def valid(check: object) -> None:
    """Whether a check is written as it must be (before it is kept)."""
    o = _tables.obj(check)
    if o is None:
        if check is None:
            return
        raise StoreError('a check is an object: {"required": true, "min": 0, …}')
    for k, v in o.items():
        if k in ("required", "unique") and (isinstance(v, bool) or v is None):
            continue
        if k in ("min", "max") and (_is_number(v) or isinstance(v, str) or v is None):
            continue
        if k == "among" and (bool(_tables.arr(v)) or v is None):
            continue
        if k == "when" and ((isinstance(v, str) and v.strip()) or v is None):
            continue
        if k in ("required", "unique"):
            raise StoreError(f"{k} is true or false, not {_tables.jtext(v)}")
        if k in ("min", "max"):
            raise StoreError(f"{k} is a number or a date, not {_tables.jtext(v)}")
        if k == "among":
            raise StoreError("among is a list of the values allowed")
        if k == "when":
            raise StoreError("when is a formula of the row that is TRUE where it is right")
        raise StoreError(f"{debug(k)} is no check; there are required, unique, min, max, among, when")


def _is_number(v: object) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool)


def _rust_f64(t: str) -> float | None:
    """`str::parse::<f64>`."""
    if not t or t != t.strip() or "_" in t:
        return None
    try:
        return float(t)
    except ValueError:
        return None


def number_of(data: pl.Series, bound: object) -> float | None:
    """A bound of a check as a number of the column's kind (a date as its day)."""
    kind = dtype_name(data)
    if kind == "Date" and isinstance(bound, str):
        d = parse_date(bound)
        return None if d is None else float(d)
    if kind == "Datetime" and isinstance(bound, str):
        ms = parse_datetime(bound)
        return None if ms is None else float(ms)
    if _is_number(bound):
        return float(cast("float", bound))
    if isinstance(bound, str):
        return _rust_f64(bound.strip().replace(",", "."))
    return None


def numbers(data: pl.Series) -> list[float | None]:
    """`Data::numbers`: each value as a number (truth as 0 or 1, moments by their count); none for text."""
    kind = dtype_name(data)
    if kind in ("Null", "String"):
        return [None] * len(data)
    if kind == "Boolean":
        return [None if v is None else float(v) for v in data.to_list()]
    values: list[object] = data.to_list() if kind == "Float64" else data.to_physical().to_list()
    return [None if v is None else float(cast("float", v)) for v in values]


def _shown(v: object) -> str:
    """`as_str().map_or(v.to_string(), str::to_string)`: a text as it is, anything else as JSON."""
    return v if isinstance(v, str) else _tables.jtext(v)


def violations(frame: pl.DataFrame, note: object, only: Sequence[int] | None, when: When | None) -> list[Violation]:
    """The cells of `frame` (the table `note` says) that break a check, in the rows `only` (all where None)."""
    out: list[Violation] = []
    rows = list(range(frame.height)) if only is None else list(only)
    for entry in _tables.each(_tables.key(note, "columns")):
        check = _tables.key(entry, "check")
        name = _tables.text(_tables.key(entry, "name"))
        if name is None or _tables.obj(check) is None or name not in frame.columns:
            continue
        data = frame.get_column(name)
        nums = numbers(data)

        def txt(k: int, data: pl.Series = data) -> str | None:
            t = _text_at(data, k)
            return t or None

        def push(row: int, rule: str, said: str, name: str = name) -> None:
            out.append(Violation(row, name, rule, said))

        if _tables.key(check, "required") is True:
            for k in rows:
                if txt(k) is None:
                    push(k, "required", f"{name}: ein Wert muss da sein (Zeile {k + 1})")
        if _tables.key(check, "unique") is True:
            seen: dict[str, int] = {}
            for k in range(frame.height):
                t = txt(k)
                if t is not None:
                    seen[t] = seen.get(t, 0) + 1
            for k in rows:
                t = txt(k)
                if t is not None and seen.get(t, 0) > 1:
                    push(k, "unique", f"{name}: »{t}« steht mehr als einmal (Zeile {k + 1})")
        for bound_key, below in (("min", True), ("max", False)):
            bound = number_of(data, _tables.key(check, bound_key))
            if bound is None:
                continue
            for k in rows:
                x = nums[k] if k < len(nums) else None
                if x is not None and ((below and x < bound) or (not below and x > bound)):
                    shown = _shown(_tables.key(check, bound_key))
                    word = "kleiner" if below else "größer"
                    push(k, bound_key, f"{name}: {txt(k) or ''} ist {word} als {shown} (Zeile {k + 1})")
        among = _tables.arr(_tables.key(check, "among"))
        if among is not None:
            allowed = [_shown(v).lower() for v in among]
            for k in rows:
                t = txt(k)
                if t is not None and t.lower() not in allowed:
                    listed = ", ".join(_shown(v) for v in among)
                    push(k, "among", f"{name}: »{t}« ist keiner der erlaubten Werte ({listed}) (Zeile {k + 1})")
        formula = _tables.text(_tables.key(check, "when"))
        if formula is not None and when is not None:
            truth = when(formula)
            held = numbers(truth)
            logical = dtype_name(truth) == "Boolean"
            values: list[object] = truth.to_list() if logical else []
            for k in rows:
                if logical:
                    v = values[k] if k < len(values) else None
                    ok = True if v is None else bool(v)
                else:
                    x = held[k] if k < len(held) else None
                    ok = x is None or x != 0.0
                if not ok:
                    push(k, "when", f"{name}: die Regel {formula} gilt nicht (Zeile {k + 1})")
    return out


def of_table(b: _backend.Backend, dir_: Path, table: str) -> list[Violation]:
    """Every cell of a table that breaks a check, and every row whose key is in no row of a related table."""
    files = _tables.noted_files(b, dir_)
    found = next(((p, n) for p, n in files if n.get("region") == table), None)
    if found is None:
        raise StoreError(f"no table named {debug(table)}")
    path, note = found
    checked = any(_tables.obj(_tables.key(c, "check")) is not None for c in _tables.each(note.get("columns")))
    related = bool(_tables.arr(note.get("relations")))
    if not checked and not related:
        return []
    frame = _store.read_parquet(b, path)

    def when(f: str) -> pl.Series:
        return _tables.evaluate(b, dir_, table, f)

    return of_rows(b, files, note, frame, when)


def of_rows(b: _backend.Backend, files: Files, note: Note, frame: pl.DataFrame, when: When) -> list[Violation]:
    """What breaks the checks and relations of a table whose rows and note are given."""
    out = violations(frame, note, None, when)
    for r in _tables.each(note.get("relations")):
        out.extend(orphans(b, files, frame, r))
    return out


def formulas_of(note: object) -> list[str]:
    """The formulas a page of a table works out over all its rows: of its checks and of the rules that mark it."""
    out: list[str] = []
    columns = _tables.each(_tables.key(note, "columns"))
    checks = [_tables.text(_tables.key(_tables.key(c, "check"), "when")) for c in columns]
    rules = [r for c in columns for r in _tables.each(_tables.key(c, "rules"))] + list(
        _tables.each(_tables.key(note, "row_rules"))
    )
    for f in [*checks, *(_tables.text(_tables.key(r, "when")) for r in rules)]:
        if f is not None and f not in out:
            out.append(f)
    return out


def orphans(b: _backend.Backend, files: Files, frame: pl.DataFrame, relation: object) -> list[Violation]:
    """The rows whose key (the columns of a relation) is in no row of the other table."""
    other = _tables.text(_tables.key(relation, "table")) or ""
    path = next((p for p, n in files if n.get("region") == other), None)
    if path is None:
        return []
    theirs = _store.read_parquet(b, path)
    mine = [s for s in (_tables.text(x) for x in _tables.each(_tables.key(relation, "columns"))) if s is not None]
    to = [s for s in (_tables.text(x) for x in _tables.each(_tables.key(relation, "to"))) if s is not None]

    def row_key(f: pl.DataFrame, columns: list[str], k: int) -> tuple[str, ...] | None:
        out: list[str] = []
        for n in columns:
            t = _text_at(f.get_column(n), k) if n in f.columns else None
            if t is None:
                return None
            out.append(t)
        return tuple(out)

    known = {v for v in (row_key(theirs, to, k) for k in range(theirs.height)) if v is not None}
    name = _tables.text(_tables.key(relation, "name")) or other
    out: list[Violation] = []
    for k in range(frame.height):
        v = row_key(frame, mine, k)
        if v is None or v in known:
            continue
        said = (
            f"{', '.join(mine)}: »{', '.join(v)}« steht in keiner Zeile von {other} (Beziehung {name}, Zeile {k + 1})"
        )
        out.append(Violation(k, mine[0] if mine else "", "relation", said))
    return out
