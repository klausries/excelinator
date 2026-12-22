# SPDX-License-Identifier: MIT OR Apache-2.0
"""A workbook as a store: its regions as Parquet files, a model document, the workbook (`xl_engine::store`).

```text
store/
  model.json       the regions: tables, single cells, blocks; types; logic
  workbook.xlsx    the workbook (layout, formats, formulas)
  data/<region>.parquet
  notes.json       the notes of the Parquet files, once more
```

Every Parquet file carries a note in its metadata (key `xlcells`, see `_notes`): where the
data is from and the logic of its calculated columns and cells. `run` takes what is not
calculated from the Parquet files, puts it into the workbook, calculates every formula and
writes workbook, Parquet files and model anew. The history of a store is in `_undo`, its
journal and versions in `_journal`; both are re-exported here under their Rust names.
"""

from __future__ import annotations

import contextlib
import copy
import hashlib
import os
import re
import struct
import unicodedata
from collections.abc import Callable, Sequence
from dataclasses import dataclass, field
from json import JSONDecodeError as _JsonDecodeError
from pathlib import Path
from typing import cast

import polars as pl

from xlframes.engine import Calculation
from xlframes.engine._calc import calculate_with
from xlframes.formula import FormulaError, col_name, parse, parse_cell_ref, shifted, to_text
from xlframes.frame._typed import cell_index
from xlframes.model._rust import eq_ascii
from xlframes.regions import (
    Known,
    Region,
    RegionKind,
    Stack,
    from_values,
    is_long,
    merged,
    region_frame,
    regions,
    regions_like,
    stacked,
    to_long,
    to_wide,
    unstacked,
    unstructured,
    write_regions,
)
from xlframes.regions import Member as StackMember
from xlframes.regions import stacks as stacks_of
from xlframes.regions._apply import Put, _Writer, puts  # pyright: ignore[reportPrivateUsage]
from xlframes.regions._data import parse_date
from xlframes.regions._data import text as data_text
from xlframes.regions._find import area_of
from xlframes.regions._text import debug, debug_list, is_alphanumeric, trim
from xlframes.xlsx import (
    KIND_BLANK,
    KIND_BOOL,
    KIND_ERROR,
    KIND_NUMBER,
    KIND_TEXT,
    Book,
    Package,
    PackageError,
    read_book,
    update_bytes_report,
)
from xlframes.xlsx._fresh import write_bytes

from . import _checks, _journal, _json, _notes, _pivots, _plans, _query, _said, _tables, _undo, _view
from ._backend import Backend
from ._said import StoreError

__all__ = [
    "ARRIVAL", "CATALOG", "CONNECT", "MODEL", "NOTES", "NOTE_KEY", "WORKBOOK", "RunReport", "StoreError", "add_sheet",
    "beside", "catalog", "check", "check_logic", "connect_sql", "copy_sheet", "create", "file_name", "kept_notes",
    "known_regions", "model", "note_held", "noted_files", "patch", "paths", "pending", "put", "read_frame",
    "read_model", "read_parquet", "read_region", "read_wide", "read_workbook", "recalculate", "recalculate_files",
    "recalculate_files_where", "regions_of", "rename_region", "run", "run_with", "save_found", "save_model",
    "set_cells", "set_logic", "set_model_logic", "stacks", "tables", "wide", "without_value", "workbook_of",
    "write_frame", "write_outside", "write_parquet",
]  # fmt: skip

#: The key of a Parquet file's metadata that holds its note.
NOTE_KEY = "xlcells"
MODEL = "model.json"
NOTES = "notes.json"
WORKBOOK = "workbook.xlsx"
PENDING = ".pending"
#: What a store says of the workbook it was opened from (written by its first run).
ARRIVAL = "arrival.json"
#: What a folder tells other programs that read it: every table's file with its name, kind and columns.
CATALOG = "catalog.json"
#: The tables of a folder as views of DuckDB, each reading its own file by name.
CONNECT = "connect.sql"

Json = _json.JsonValue
Obj = dict[str, object]

# --- JSON as serde_json's `Value` is read (a missing key is null) ---------------------------


def at(v: object, key: str) -> object:
    """`v[key]` of serde_json: the value, or None where there is none."""
    if isinstance(v, dict):
        return cast("Obj", v).get(key)
    return None


def text(v: object) -> str | None:
    """`as_str`."""
    return v if isinstance(v, str) else None


def items(v: object) -> list[object]:
    """`as_array().into_iter().flatten()`."""
    return cast("list[object]", v) if isinstance(v, list) else []


def is_list(v: object) -> bool:
    """Whether a value is an array (without narrowing it: what is read of it stays `object`)."""
    return isinstance(v, list)


def obj(v: object) -> Obj | None:
    """`as_object`."""
    return cast("Obj", v) if isinstance(v, dict) else None


def u64(v: object) -> int | None:
    """`as_u64`: a whole number from 0 (not a float, not a boolean)."""
    return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v < 1 << 64 else None


def read_text(path: Path) -> str | None:
    """`fs::read_to_string(path).ok()`."""
    try:
        return path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None


def _parsed(t: str | None) -> object:
    """`serde_json::from_str(t).ok()`: None where it is no JSON."""
    if t is None:
        return None
    try:
        return _json.loads(t)
    except ValueError:
        return None


def _json_error(e: ValueError) -> str:
    """A JSON error as serde_json words it (`… at line 1 column 2`)."""
    if isinstance(e, _JsonDecodeError):
        what = "expected value" if e.msg.startswith("Expecting value") else e.msg[:1].lower() + e.msg[1:]
        return f"{what} at line {e.lineno} column {e.colno}"
    return str(e)  # pragma: no cover - (json raises JSONDecodeError)


# --- what a run did -------------------------------------------------------------------------


@dataclass
class RunReport:
    """What `run` did."""

    formula_cells: int = 0
    computed: int = 0
    #: Cells the engine could not calculate, by reason.
    not_computed: list[tuple[str, int]] = field(default_factory=list[tuple[str, int]])
    #: The regions and their rows.
    regions: list[tuple[str, int]] = field(default_factory=list[tuple[str, int]])
    #: Logic taken from the model into the workbook: (region, column or cell).
    logic_changed: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])
    #: The cells not calculated (the first 50): address, formula, reason.
    uncomputed: list[tuple[str, str, str]] = field(default_factory=list[tuple[str, str, str]])
    #: Regions the store had that the workbook does not have any more, and regions it has now.
    regions_gone: list[str] = field(default_factory=list[str])
    regions_new: list[str] = field(default_factory=list[str])
    #: The workbook was written onto its old file (True), else afresh.
    kept_base: bool = False


# --- the history and the journal, by the names the Rust store has them under ---------------
# (They live in `_undo` and `_journal`; these call them, so that the three modules may be
# imported in any order.)


def put(path: Path, data: str | bytes) -> None:
    """Write a file of a store: beside its place first, then into it in one step (see `_undo.put`)."""
    _undo.put(path, data)


def beside(path: Path) -> Path:
    """Where a file is written before it takes its place."""
    return _undo.beside(path)


def note_held(
    dir_: Path, report: _plans.Recalculation, files: Sequence[tuple[Path, object]], *, derived_only: bool
) -> None:
    """The columns and cells whose plan did not hold when it last ran (see `_journal.note_held`)."""
    _journal.note_held(dir_, report, files, derived_only=derived_only)


def pending(dir_: Path) -> bool:
    """Data or logic of the store was changed since its last run."""
    return (dir_ / PENDING).exists()


def mark_pending(dir_: Path) -> None:
    """Note that data or logic changed (in a store with a model)."""
    if (dir_ / MODEL).exists():
        with contextlib.suppress(OSError):
            (dir_ / PENDING).write_bytes(b"")


def without_value(wb: Book) -> int:
    """The formula cells of a workbook that hold no value (never calculated, or an error)."""
    c = wb.cells
    return sum(1 for i in range(len(c)) if c.formula[i] and c.kind[i] in {KIND_BLANK, KIND_ERROR})


def file_name(region: str) -> str:
    """The file of a region, relative to the store."""
    safe = "".join(c if is_alphanumeric(c) or c in "-_ ." else "_" for c in region)
    return f"data/{trim(safe)}.parquet"


def _io(what: str, path: Path, f: Callable[[], object]) -> None:
    try:
        f()
    except OSError as e:
        raise _undo.io_err(e, what, path) from e


def _null_free(df: pl.DataFrame) -> pl.DataFrame:
    # A column without any value has no type to store: it is kept as text.
    nulls = [s.name for s in df.iter_columns() if s.dtype == pl.Null]
    return df.with_columns(pl.col(n).cast(pl.String) for n in nulls) if nulls else df


def write_parquet(b: Backend, path: Path, df: pl.DataFrame, note: object | None) -> None:
    """A frame written with its note (`write_parquet` of the Rust store)."""
    text_ = None if note is None else _json.dumps(cast("Json", note))
    try:
        b.write_parquet(path, _null_free(df), text_)
    except ValueError as e:
        raise StoreError(f"cannot write {path.stem if path.name else path}: {e}") from e


def read_parquet(b: Backend, path: Path) -> pl.DataFrame:
    """The frame of a Parquet file, its columns as the engine's kinds."""
    if not path.exists():
        raise StoreError(f"cannot read {path}: no such file")
    try:
        return b.read_parquet(path)
    except (ValueError, OSError) as e:
        raise StoreError(f"cannot read {path}: {e}") from e


def kept_notes(dir_: Path) -> Obj:
    """The notes kept in the store beside the files: file name (as in the model) → note."""
    return obj(_parsed(read_text(dir_ / NOTES))) or {}


def _own_note(b: Backend, path: Path) -> object:
    try:
        t = b.read_note(path)
    except (ValueError, OSError):
        return None
    return _parsed(t)


def note_of(b: Backend, dir_: Path, file: str, kept: Obj) -> object:
    """The note of a Parquet file of a store: its own, else the one kept beside it."""
    own = _own_note(b, dir_ / file)
    return own if own is not None else kept.get(file)


def model(wb: Book) -> Obj:
    """The model document of a workbook."""
    return model_of(wb, regions(wb))


def known(model_: object, wb: Book) -> list[Known]:
    """The regions a model names, as what is known of the workbook's regions."""
    out: list[Known] = []
    for r in items(at(model_, "regions")):
        name, kind, sheet, ref = text(at(r, "name")), text(at(r, "kind")), text(at(r, "sheet")), text(at(r, "ref"))
        if name is None or kind not in {"table", "cells", "block"} or sheet is None or ref is None:
            continue
        area = area_of(wb, sheet, ref)
        if area is None:
            continue
        out.append(Known(name=name, kind=cast("RegionKind", kind), area=area))
    return out


def known_regions(model_: object, wb: Book) -> list[Known]:
    """The regions a store's model names, as `regions_like` is told them."""
    return known(model_, wb)


def save_found(b: Backend, dir_: Path, wb: Book, data: bytes, found: Sequence[Region]) -> list[tuple[str, int]]:
    """Writes a store anew from its workbook and the regions found in it: data, notes and model."""
    return save(b, dir_, wb, data, found, [])


def regions_of(dir_: Path, wb: Book) -> list[Region]:
    """The regions of a store's workbook: they stay what they are."""
    try:
        m: object = read_model(dir_)
    except StoreError:
        return regions_like(wb, [])
    return regions_like(wb, known(m, wb))


def _address(col: int, row: int) -> str:
    return f"{col_name(col + 1)}{row + 1}"


def model_of(wb: Book, found: Sequence[Region]) -> Obj:
    """The model document of the regions `found`."""

    def item(name: str, dtype: str, logic: str | None, formula: str | None) -> Obj:
        o: Obj = {"name": name, "dtype": dtype}
        if formula is not None:
            o["logic"] = logic if logic is not None else formula
            o["formula"] = formula
        return o

    listed: list[object] = []
    for r in found:
        o: Obj = {
            "name": r.name,
            "kind": r.kind,
            "sheet": wb.sheets[r.area.sheet].name,
            "ref": r.range(),
            "source": r.source,
            "data": file_name(r.name),
        }
        if r.kind == "cells":
            cells: list[object] = []
            for cell in r.cells:
                x = item(cell.name, cell.dtype, cell.logic, cell.formula)
                x["cell"] = _address(cell.col, cell.row)
                cells.append(x)
            o["cells"] = cells
        else:
            data = r.data_rows()
            first = 0 if data is None else data[0]
            columns: list[object] = []
            for c in r.columns:
                x = item(c.name, c.dtype, c.logic, c.formula)
                if c.exceptions:
                    exceptions: list[object] = []
                    for e in c.exceptions:
                        eo: Obj = {"row": e.row - first, "cell": _address(c.col, e.row)}
                        if e.formula is not None:
                            eo["logic"] = e.logic if e.logic is not None else e.formula
                            eo["formula"] = e.formula
                        exceptions.append(eo)
                    x["exceptions"] = exceptions
                columns.append(x)
            o["columns"] = columns
        listed.append(o)
    return {
        "version": 1,
        "workbook": WORKBOOK,
        "stacks": [stack_json(s) for s in stacks_of(wb, found)],
        "about": "regions of the workbook; data/*.parquet hold their values. Change the Parquet files and the `logic` "
        "of calculated columns and cells, then run the store: the workbook, the Parquet files and this file are "
        "written anew. `formula` is the logic as the workbook has it (not read back). `exceptions` are the rows of a "
        "column (`row` from 0 in the data) that are not as the column is: a logic of their own, or a plain value in a "
        "calculated column; they stay as they are (not read back). `stacks` are tables of several sheets that are "
        "built alike (not read back): a stack is read and written by its name as one table with the column `sheet` "
        "in front.",
        "regions": listed,
    }


def stack_json(s: Stack) -> Obj:
    """A stack as the model has it."""
    return {
        "name": s.name,
        "columns": list[object](s.columns),
        "members": [{"sheet": m.sheet, "region": m.region} for m in s.members],
        "differs": [{"column": column, "logic": list[object](logic)} for column, logic in s.differs],
    }


def stacks(dir_: Path) -> list[Stack]:
    """The stacks of a store, as its model has them."""
    m = read_model(dir_)

    def name(v: object) -> str:
        return text(v) or ""

    return [
        Stack(
            name=name(at(s, "name")),
            columns=tuple(name(c) for c in items(at(s, "columns"))),
            members=tuple(
                StackMember(sheet=name(at(x, "sheet")), region=name(at(x, "region"))) for x in items(at(s, "members"))
            ),
            differs=tuple(
                (name(at(d, "column")), tuple(text(v) for v in items(at(d, "logic")))) for d in items(at(s, "differs"))
            ),
        )
        for s in items(at(m, "stacks"))
    ]


def stack_named(dir_: Path, name: str) -> Stack | None:
    """The stack of that name, if the store has one."""
    try:
        found = stacks(dir_)
    except StoreError:
        return None
    return next((s for s in found if s.name == name), None)


def _frame(wb: Book, at_: dict[tuple[int, int, int], int], r: Region) -> pl.DataFrame:
    df = region_frame(wb, r, at_)
    if r.kind == "cells":
        df = to_long(df, [(c.name, _address(c.col, c.row)) for c in r.cells])
    return df


def save(  # noqa: PLR0913, PLR0917 - as in Rust
    b: Backend,
    dir_: Path,
    wb: Book,
    data: bytes,
    found: Sequence[Region],
    was: Sequence[tuple[str, object, int]],
) -> list[tuple[str, int]]:
    """Write a store: the workbook, a Parquet file with its note for each region, the notes once more, the model.

    `was`: the files as they were read before (region, note, mark of the frame); one that
    would be written as it is stays the file it is.
    """
    _io("cannot make", dir_ / "data", lambda: (dir_ / "data").mkdir(parents=True, exist_ok=True))
    path = dir_ / WORKBOOK
    _io("cannot write", path, lambda: _undo.put(path, data))
    at_ = cell_index(wb)
    notes = _notes.notes_of(b.executor(), wb, found, guarded=False)
    frames = [(note, _frame(wb, at_, r)) for r, note in zip(found, notes, strict=False)]
    # What the workbook alone worked out so far and the data alone can: in the notes before
    # anything is written, tried in memory.
    notes = _tables.lifted(b, frames)
    for r in found:
        p = dir_ / file_name(r.name)
        if p.exists() and isinstance(at(_own_note(b, p), "derived"), dict):
            free = next(
                n
                for k in range(2, 1 << 62)
                if not (dir_ / file_name(n := f"{r.name}_{k}")).exists() and not any(f.name == n for f in found)
            )
            _tables.rename_table(b, dir_, r.name, free)
    kept: Obj = {}
    rows: list[tuple[str, int]] = []
    for r, note, (_, df) in zip(found, notes, frames, strict=False):
        p = dir_ / file_name(r.name)
        # What is as it was stays the file it was (the states kept for undo share it).
        same = any(name == r.name and n == note and m == frame_mark(df) for name, n, m in was) and p.exists()
        if not same:
            write_parquet(b, p, df, note)
        kept[file_name(r.name)] = note
        rows.append((r.name, df.height))
    path = dir_ / NOTES
    _io("cannot write", path, lambda: _undo.put(path, _json.dumps(kept)))
    path_model = dir_ / MODEL
    _io("cannot write", path_model, lambda: _undo.put(path_model, _json.dumps(model_of(wb, found), pretty=True)))
    return rows


def create(b: Backend, dir_: Path, original: bytes, wb: Book, *, is_xlsx: bool) -> list[tuple[str, int]]:
    """Make a store in `dir_` from a workbook file; the regions and their rows."""
    data = original if is_xlsx else write_bytes(wb)
    return save(b, dir_, wb, data, regions(wb), [])


def paths(dir_: Path) -> tuple[Path, Path, Path]:
    """The paths of a store: (model, workbook, data directory)."""
    return dir_ / MODEL, dir_ / WORKBOOK, dir_ / "data"


def read_model(dir_: Path) -> Obj:
    """The model document of a store."""
    path = dir_ / MODEL
    try:
        t = path.read_text(encoding="utf-8")
    except OSError as e:
        raise _undo.io_err(e, "cannot read", path) from e
    try:
        v = _json.loads(t)
    except ValueError as e:
        raise StoreError(f"{path} is not valid JSON: {_json_error(e)}") from e
    o = obj(v)
    # (A model that is no object reads as one without regions, as serde_json's indexing does.)
    return o if o is not None else {}


# --- the workbook of a store, read once while its file stays as it is ----------------------

_READ: list[tuple[Path, int, Book]] = []


def _time_of(path: Path) -> int | None:
    try:
        return path.stat().st_mtime_ns
    except OSError:
        return None


def workbook_of(dir_: Path) -> Book:
    """The workbook of a store, shared (read once while its file stays as it is): do not change it."""
    path = dir_ / WORKBOOK
    time = _time_of(path)
    if time is None:
        raise StoreError(
            "this is data alone, without a workbook: what shows or changes the workbook cannot be done here"
        )
    hit = next((wb for p, t, wb in _READ if p == path and t == time), None)
    if hit is not None:
        return hit
    wb = read_workbook(dir_)[0]
    _keep_read(path, time, wb)
    return wb


def _keep_read(path: Path, time: int, wb: Book) -> None:
    _READ[:] = [(path, time, wb), *[x for x in _READ if x[0] != path]][:4]


def _workbook_to_change(dir_: Path) -> tuple[Book, bytes]:
    """The workbook of a store to change and the bytes of its file: a copy of the one read before if it is as it was."""
    path = dir_ / WORKBOOK
    try:
        data = path.read_bytes()
    except OSError as e:
        raise _undo.io_err(e, "cannot read", path) from e
    time = _time_of(path)
    k = next((k for k, (p, t, _) in enumerate(_READ) if p == path and t == time), None)
    if k is not None:
        # (Python cannot tell whether another holds it: a copy, as Rust makes one where it is shared.)
        return copy.deepcopy(_READ.pop(k)[2]), data
    return _book(path, data), data


def _book(path: Path, data: bytes) -> Book:
    try:
        return read_book(data)
    except (ValueError, KeyError) as e:
        raise StoreError(f"{path}: {e}") from e


def frame_mark(df: pl.DataFrame) -> int:
    """A mark of the values of a frame, to tell whether a table is as it was without holding a copy."""
    h = hashlib.blake2b(digest_size=8)
    h.update(str(df.height).encode())
    for s in df.iter_columns():
        h.update(s.name.encode() + b"\0" + str(s.dtype).encode() + b"\0")
        # Without numpy (Polars does not need it): the hashes as bytes, and where the values are null.
        hashes = s.hash(seed=0).to_list()
        h.update(struct.pack(f"<{len(hashes)}Q", *hashes))
        h.update(bytes(bool(n) for n in s.is_null().to_list()))
    return int.from_bytes(h.digest(), "little")


def read_workbook(dir_: Path) -> tuple[Book, bytes]:
    """The workbook of a store and the bytes of its file."""
    path = dir_ / WORKBOOK
    try:
        data = path.read_bytes()
    except OSError as e:
        raise _undo.io_err(e, "cannot read", path) from e
    return _book(path, data), data


def _region_names(m: object) -> list[str]:
    return [n for r in items(at(m, "regions")) if (n := text(at(r, "name"))) is not None]


def read_region(b: Backend, dir_: Path, name: str) -> pl.DataFrame:
    """The frame of a region of a store, from its Parquet file."""
    if not (dir_ / MODEL).exists():
        return read_parquet(b, file_of(b, dir_, name)[0])
    m = read_model(dir_)
    names = _region_names(m)
    if name not in names:
        # A stack: its tables one below the other.
        stack = stack_named(dir_, name)
        if stack is not None:
            parts = [read_parquet(b, dir_ / file_name(x.region)) for x in stack.members]
            return stacked(stack, parts)
        # A table made from others, beside the workbook's.
        own = dir_ / file_name(name)
        if own.exists():
            note = _own_note(b, own)
            if at(note, "region") == name and isinstance(at(note, "derived"), dict):
                return read_parquet(b, own)
        listed = [n for s in items(at(m, "stacks")) if (n := text(at(s, "name"))) is not None]
        more = f", the stacks {debug_list(listed)}" if listed else ""
        raise StoreError(f"no region named {debug(name)}; the regions are {debug_list(names)}{more}")
    return read_parquet(b, dir_ / file_name(name))


def read_frame(b: Backend, dir_: Path, name: str) -> pl.DataFrame:
    """The frame of a region known to be of the store, from its Parquet file."""
    return read_parquet(b, dir_ / file_name(name))


def read_wide(b: Backend, dir_: Path, name: str) -> pl.DataFrame:
    """The frame of a region with single cells as one row, a column per cell."""
    return wide(read_frame(b, dir_, name))


def wide(df: pl.DataFrame) -> pl.DataFrame:
    """Single cells as one row (a frame that is not of single cells as it is)."""
    if is_long(df):
        return to_wide(df)
    return df


def new_frame(height: int, columns: list[pl.Series]) -> pl.DataFrame:
    """`Frame::new`: every column of the height, no name twice."""
    for c in columns:
        if len(c) != height:
            raise StoreError(f"column {debug(c.name)} has {len(c)} values, not {height}")
    seen: set[str] = set()
    for c in columns:
        if c.name in seen:
            raise StoreError(f"the column name {debug(c.name)} is used twice")
        seen.add(c.name)
    return pl.DataFrame(columns) if columns else pl.DataFrame()


def _nulls_keeping(s: pl.Series, n: int, rows: list[int]) -> pl.Series:
    """`Data::nulls_keeping`: `n` empty values but at `rows`, which keep theirs."""
    keep = {r for r in rows if r < n and r < len(s)}
    values = [s[r] if r in keep else None for r in range(n)]
    return pl.Series(s.name, values, dtype=s.dtype)


def write_frame(b: Backend, dir_: Path, name: str, df: pl.DataFrame) -> None:
    """Replace the frame of a region of a store (its Parquet file); `run` takes it into the workbook."""
    # A stack: every sheet's rows go to its table.
    stack = stack_named(dir_, name)
    if stack is not None:
        for region, part in unstacked(stack, df):
            write_frame(b, dir_, region, part)
        return
    old = read_region(b, dir_, name)
    path, note = file_of(b, dir_, name)
    if is_long(old):
        write_parquet(b, path, merged(old, df, name), note)
        mark_pending(dir_)
        return

    # A column the region does not have would be lost (the model and the workbook do not know it):
    # the frame is refused, with those columns named.
    unknown = [c for c in df.columns if c not in old.columns]
    if unknown:
        raise StoreError(
            f"{debug(name)} has no columns {debug_list(unknown)}: a frame written to it has only columns it has, "
            f"of {debug_list(old.columns)}"
        )

    # Columns not given stay: with their values while the rows are the same, empty when the
    # number of rows changes. A plain value in a calculated column stays at its row either way.
    def fixed(column: str) -> list[int]:
        of = next((c for c in items(at(note, "columns")) if at(c, "name") == column), None)
        return [
            r
            for e in items(at(of, "exceptions"))
            if "formula" not in (obj(e) or {}) and (r := u64(at(e, "row"))) is not None
        ]

    given = set(df.columns)
    columns: list[pl.Series] = []
    for c in old.iter_columns():
        if c.name in given:
            columns.append(df.get_column(c.name))
        elif old.height == df.height:
            columns.append(c)
        else:
            columns.append(_nulls_keeping(c, df.height, fixed(c.name)))
    write_parquet(b, path, new_frame(df.height, columns), note)
    mark_pending(dir_)


def file_of(b: Backend, dir_: Path, name: str) -> tuple[Path, object]:
    """The file of a region and its note: in a store by the region's name; else the one whose note names it."""
    if (dir_ / MODEL).exists():
        f = file_name(name)
        return dir_ / f, note_of(b, dir_, f, kept_notes(dir_))
    files = noted_files(b, dir_)
    have = [r for _, n in files if (r := text(at(n, "region"))) is not None]
    hit = next(((p, n) for p, n in files if at(n, "region") == name), None)
    if hit is None:
        raise StoreError(
            f"no table named {debug(name)} among the Parquet files of {dir_}; there are {debug_list(have)}"
        )
    return hit


def _try_file_of(b: Backend, dir_: Path, name: str) -> tuple[Path, object] | None:
    try:
        return file_of(b, dir_, name)
    except StoreError:
        return None


def patch(b: Backend, dir_: Path, region: str, change: object) -> int:
    """Change rows of a region of a store, or of a plain directory of Parquet files with notes.

    Values set, rows removed, rows added (see `_view.patched`); single cells are set by
    name. Returns the rows the region has afterwards.
    """
    hit = _try_file_of(b, dir_, region)
    if hit is not None and hit[1] is not None:
        sources = _query.sources(_query.steps_of(cast("Json", at(hit[1], "derived"))))
        if sources:
            raise StoreError(
                f"{debug(region)} is made from {debug(sources[0])}: its rows are changed there, and it follows"
            )
    old = read_region(b, dir_, region)
    if is_long(old):
        if at(change, "delete") is not None or at(change, "insert") is not None:
            msg = f"{debug(region)} is single cells: they are set by name, and none can be added or removed"
            raise StoreError(msg)
        values: list[tuple[str, Json]] = []
        for s in items(at(change, "set")):
            n = text(at(s, "name"))
            if n is None:
                raise StoreError("a change of a single cell needs `name` and `value`")
            values.append((n, cast("Json", at(s, "value"))))
        write_frame(b, dir_, region, from_values(values))
        return old.height
    new = _view.patched(old, change)
    write_frame(b, dir_, region, new)
    # What is typed in is checked hard: the rows it touched; a check broken leaves the table as it was.
    hit = _try_file_of(b, dir_, region)
    if hit is not None and hit[1] is not None:
        path, note = hit
        if any(isinstance(at(c, "check"), dict) for c in items(at(note, "columns"))):
            moved = _view.moved(old.height, change)
            touched: list[int] = []
            for s in items(at(change, "set")):
                r = u64(at(s, "row"))
                if r is not None and r < len(moved) and moved[r] is not None:
                    touched.append(cast("int", moved[r]))
            kept = {m for m in moved if m is not None}
            touched.extend(k for k in range(new.height) if k not in kept)
            touched = sorted(set(touched))

            def when(f: str) -> pl.Series:
                return _tables.evaluate(b, dir_, region, f)

            try:
                broken = _checks.violations(read_parquet(b, path), note, touched, when)
            except StoreError:
                write_frame(b, dir_, region, old)
                raise
            if broken:
                write_frame(b, dir_, region, old)
                more = f" (und {len(broken) - 1} weitere)" if len(broken) > 1 else ""
                raise StoreError(f"{broken[0].said}{more}. Nichts wurde geändert.")
    # Data alone: a row that is not as its column is goes with its row.
    if not (dir_ / WORKBOOK).exists():
        _tables.rows_moved(b, dir_, region, _view.moved(old.height, change))
    return int(new.height)


# --- what a store holds, as its notes say --------------------------------------------------


def reads(input_: object) -> str | None:
    column = text(at(input_, "column"))
    if column is not None:
        return column
    cell = at(input_, "cell")
    pair = items(cell)
    if len(pair) == 2:
        region, name = text(pair[0]), text(pair[1])
        return None if region is None or name is None else f"{region}.{name}"
    rng = items(at(at(input_, "range"), "columns"))
    if len(rng) == 2:
        region = text(rng[0])
        if region is None or not is_list(rng[1]):
            return None
        names = [n for c in items(rng[1]) if (n := text(c)) is not None]
        return f"{region}[{', '.join(names)}]"
    return text(cell)


_ITEM_KEYS = ("cell", "formula", "why", "polars", "expr", "derived", "format", "about", "align", "wrap", "check",
              "rules", "via")  # fmt: skip
_TABLE_KEYS = ("about", "style", "row_rules", "key", "relations", "measures", "query")


def table_item(c: object) -> Obj:
    o: Obj = {"name": at(c, "name"), "dtype": at(c, "dtype")}
    for key in _ITEM_KEYS:
        if at(c, key) is not None:
            o[key] = at(c, key)
    expr = text(at(c, "expr"))
    if expr is not None:
        # An expression of Polars: it is its own logic, and always worked out.
        o["logic"] = expr
        o["state"] = "calculated"
    formula = text(at(c, "formula"))
    if formula is not None:
        logic = text(at(c, "logic"))
        o["logic"] = logic if logic is not None else formula
        o["state"] = "kept" if at(c, "plan") is None and at(c, "each") is None else "calculated"
        listed = [r for i in items(at(c, "inputs")) if (r := reads(i)) is not None]
        o["reads"] = [r for k, r in enumerate(listed) if k == 0 or listed[k - 1] != r]
    if isinstance(at(c, "exceptions"), list):
        out: list[object] = []
        for e in items(at(c, "exceptions")):
            logic = text(at(e, "logic"))
            out.append({"row": at(e, "row"), "logic": logic if logic is not None else text(at(e, "formula"))})
        o["exceptions"] = out
    return o


def tables(b: Backend, dir_: Path) -> list[Json]:
    """The tables of a store or of a plain directory of Parquet files, as their notes describe them."""
    # A plan that did not hold when it last ran: the column is kept, and why is said.
    held = obj(_parsed(read_text(dir_ / _journal.HELD))) or {}
    out: list[Json] = []
    for path, note in noted_files(b, dir_):
        region = text(at(note, "region")) or ""
        columns: list[object] = []
        for c in items(at(note, "columns")):
            o = table_item(c)
            name = text(at(c, "name"))
            h = None if name is None else held.get(f"{region}\t{name}")
            part = obj(h)
            if part is not None:
                # Some rows only: they keep their values (the workbook calculates them).
                o["held_rows"] = part.get("rows")
                o["held_why"] = part.get("why")
            elif name is not None and f"{region}\t{name}" in held:
                o["state"] = "kept"
                o["why"] = h
                o["held"] = True
            columns.append(o)
        rel = path.relative_to(dir_) if path.is_relative_to(dir_) else path
        table: Obj = {
            "name": at(note, "region"),
            "kind": at(note, "kind"),
            "sheet": at(note, "sheet"),
            "ref": at(note, "ref"),
            "file": str(rel),
            "columns": columns,
        }
        for key in _TABLE_KEYS:
            if at(note, key) is not None:
                table[key] = at(note, key)
        # A table made from others: how.
        if isinstance(at(note, "derived"), dict):
            table["derived"] = at(note, "derived")
            # Why it could not be made anew (it keeps the rows it had).
            if at(note, "failed") is not None:
                table["failed"] = at(note, "failed")
        out.append(table)
    return out


def _region_named(found: Sequence[Region], region: str) -> Region:
    r = next((r for r in found if r.name == region), None)
    if r is None:
        raise StoreError(f"no region named {debug(region)}; the regions are {debug_list(r.name for r in found)}")
    return r


def check_logic(dir_: Path, region: str, name: str, logic: str) -> None:
    """Whether a logic (structured form) can be the formula of a column or cell of a region of the store."""
    stack = stack_named(dir_, region)
    if stack is not None:
        for m in stack.members:
            check_logic(dir_, m.region, name, logic)
        return
    wb, _ = read_workbook(dir_)
    found = regions_of(dir_, wb)
    r = _region_named(found, region)
    if r.kind == "cells":
        row = next((c.row for c in r.cells if c.name == name), None)
        have = [c.name for c in r.cells]
    else:
        data = r.data_rows()
        row = data[0] if data is not None and any(c.name == name for c in r.columns) else None
        have = [c.name for c in r.columns]
    if row is None:
        raise StoreError(f"{debug(region)} has no column or cell {debug(name)}; it has {debug_list(have)}")
    try:
        unstructured(logic, found, r, row, wb)
    except ValueError as e:
        raise StoreError(str(e)) from e


def set_logic(wb: Book, every: Sequence[Region], region: Region, item: str, logic: str | None) -> None:
    """Give a column or cell the logic (structured form) as its formula, filled down; None makes it a value again."""
    s = region.area.sheet
    if region.kind == "cells":
        cell = next((c for c in region.cells if c.name == item), None)
        if cell is None:
            raise StoreError(f"{debug(region.name)} has no cell {debug(item)}")
        targets = [(cell.row, cell.col)]
    else:
        col = next((c for c in region.columns if c.name == item), None)
        if col is None:
            raise StoreError(f"{debug(region.name)} has no column {debug(item)}")
        data = region.data_rows()
        if data is None:
            raise StoreError(f"{debug(region.name)} has no rows")
        # The rows that are exceptions of the column stay what they are.
        targets = [(r, col.col) for r in range(data[0], data[1] + 1) if col.exception(r) is None]
    if not targets:  # pragma: no cover - (a column whose every row is an exception of it)
        return
    first = None
    if logic is not None:
        try:
            formula = unstructured(logic, every, region, targets[0][0], wb)
        except ValueError as e:
            raise StoreError(str(e)) from e
        try:
            first = parse(formula)
        except FormulaError as e:  # pragma: no cover - `unstructured` gives a formula it has read
            raise StoreError(f"{debug(logic)}: {e}") from e
    c = wb.cells
    index = cell_index(wb)
    for r, column in targets:
        i = index.get((s, r, column))
        if i is None:
            c.push(s, r, column, KIND_BLANK, 0.0, None, None, 0)
            i = len(c) - 1
        c.formula[i] = None if first is None else to_text(shifted(first, r - targets[0][0], 0))
        c.array_ref[i] = None


def run(b: Backend, dir_: Path) -> RunReport:
    """Bring a store up to date: logic of the model and data of the Parquet files into the workbook, calculated."""
    return run_with(b, dir_, [])


def set_cells(b: Backend, dir_: Path, cells: Sequence[tuple[str, str, object]]) -> RunReport:
    """Set cells of a store's workbook as typed into them, and run the store with them."""
    return run_with(b, dir_, cells)


_FLOAT = re.compile(r"[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|inf|infinity|nan)", re.IGNORECASE)


def rust_f64(t: str) -> float | None:
    """`str::parse::<f64>`: no blanks, no underscores."""
    return float(t) if _FLOAT.fullmatch(t) else None


def apply_cells(wb: Book, cells: Sequence[tuple[int, int, int, object]]) -> None:
    """Set cells as typed into them (`apply::set_cells`): a formula, a number, a date, a text, a boolean."""
    w = _Writer(wb)
    for s, row, col, input_ in cells:
        i = w.cell(s, row, col, None)
        if isinstance(input_, str) and input_.startswith("=") and len(input_) > 1:
            w.put_formula(i, input_[1:])
        elif isinstance(input_, str):
            n = rust_f64(trim(input_))
            days = parse_date(input_)
            if n is not None and trim(input_):
                w.put(i, Put("number", num=n))
            elif days is not None:
                date = pl.Series([days], dtype=pl.Int32).cast(pl.Date)
                w.put(i, puts(date, date1904=wb.date1904)[0])
            elif not input_:
                w.put(i, Put("blank"))
            else:
                w.put(i, Put("text", text=input_))
        elif isinstance(input_, bool):
            w.put(i, Put("bool", flag=input_))
        elif isinstance(input_, (int, float)):
            w.put(i, Put("number", num=float(input_)))
        else:
            w.put(i, Put("blank"))


def _logic_of_model(wb: Book, wanted: Obj, found: list[Region], report: RunReport) -> None:
    for m in items(wanted.get("regions")):
        name = text(at(m, "name"))
        if name is None:
            continue
        region = next((r for r in found if r.name == name), None)
        if region is None:
            msg = (
                f"{MODEL} names a region {debug(name)} the workbook does not have; its regions are "
                f"{debug_list(r.name for r in found)} (regions cannot be added or renamed in the model)"
            )
            raise StoreError(msg)
        listed = at(m, "columns")
        for it in items(listed if is_list(listed) else at(m, "cells")):
            item = text(at(it, "name"))
            if item is None:
                continue
            have = (
                next(((c.logic, c.formula) for c in region.cells if c.name == item), None)
                if region.kind == "cells"
                else next(((c.logic, c.formula) for c in region.columns if c.name == item), None)
            )
            if have is None:
                msg = (
                    f"{MODEL}: {debug(name)} has no column or cell {debug(item)} in the workbook (columns and cells "
                    "cannot be added or renamed in the model)"
                )
                raise StoreError(msg)
            logic = text(at(it, "logic"))
            want = None if logic is None else trim(logic).lstrip("=") or None
            if want != (have[0] if have[0] is not None else have[1]):
                try:
                    set_logic(wb, found, region, item, want)
                except StoreError as e:
                    raise StoreError(f"{MODEL}, {name}[{item}]: {e}") from e
                report.logic_changed.append((name, item))


def run_with(b: Backend, dir_: Path, cells: Sequence[tuple[str, str, object]]) -> RunReport:
    """`run`, with cells typed in (see `set_cells`)."""
    wanted = read_model(dir_)
    wb, data = _workbook_to_change(dir_)
    report = RunReport()
    # 1. Logic the model states differently from the workbook.
    hints = known(wanted, wb)
    found = regions_like(wb, hints)
    _logic_of_model(wb, wanted, found, report)
    # 2. The data: what is not calculated, from the Parquet files.
    frames: list[tuple[Region, pl.DataFrame]] = []
    was: list[tuple[str, object, int]] = []
    # (The regions as found above, unless logic was set into the workbook since.)
    for region in found if not report.logic_changed else regions_like(wb, hints):
        path = dir_ / file_name(region.name)
        if path.exists():
            df = read_parquet(b, path)
            was.append((region.name, _own_note(b, path), frame_mark(df)))
            if region.kind == "cells":
                try:
                    df = wide(df)
                except ValueError as e:
                    raise StoreError(f"{region.name}: {e}") from e
            frames.append((region, df))
    # Where the regions lie afterwards: they stay what they are, by name and by kind.
    placed = [Known.of(r) for r in write_regions(wb, frames)]
    typed: list[tuple[int, int, int, object]] = []
    for sheet, address, input_ in cells:
        s = next((k for k, x in enumerate(wb.sheets) if eq_ascii(x.name, sheet)), None)
        if s is None:
            msg = f"no sheet named {debug(sheet)}; the sheets are {debug_list(x.name for x in wb.sheets)}"
            raise StoreError(msg)
        cell = parse_cell_ref(address.replace("$", ""))
        if cell is None or cell.row < 1:
            raise StoreError(f"{debug(address)} is not the address of a cell; write it like B7")
        if isinstance(input_, str) and input_.startswith("=") and len(input_) > 1:
            try:
                parse(input_[1:])
            except FormulaError as e:
                raise StoreError(f"{sheet}!{address}: the formula ={input_[1:]} cannot be read: {e}") from e
        typed.append((s, cell.row - 1, cell.col - 1, input_))
    apply_cells(wb, typed)
    # 3. Calculate, and write everything anew.
    done, calc = calculate_with(b.executor(), wb)
    report.formula_cells = calc.formula_cells
    report.computed = calc.computed
    report.not_computed = sorted(calc.not_computed.items())
    c = done.cells
    report.uncomputed = [
        (f"{done.sheets[c.sheet[i]].name}!{_address(c.col[i], c.row[i])}", c.formula[i] or "", why)
        for i, why in calc.uncomputed[:50]
    ]
    # What would be no region any more, and what would be one now: the sheet reads differently.
    after = regions_like(done, placed)
    before_ = _region_names(wanted)
    report.regions_gone = [n for n in before_ if not any(r.name == n for r in after)]
    report.regions_new = [r.name for r in after if r.name not in before_]
    if not cells and pending(dir_) and (report.regions_gone or report.regions_new):
        msg = (
            "with this data the workbook would not be built as it was: its regions would be others (no more: "
            f"{debug_list(report.regions_gone)}; new: {debug_list(report.regions_new)}). A table that gets more or "
            "fewer rows moves what lies below it, and here that joins or tears apart what lies beside or below it. "
            "Nothing was changed; give the table another number of rows, or make room for it in the workbook"
        )
        raise StoreError(_said.said("regions_change", [], msg))
    # The first run after the file was opened: what the engine calculates against what Excel stored.
    if not (dir_ / ARRIVAL).exists():
        with contextlib.suppress(OSError):
            _undo.put(dir_ / ARRIVAL, _json.dumps(arrival(wb, done, calc, data, after), pretty=True))
    out, report.kept_base = update_bytes_report(data, done)
    report.regions = save(b, dir_, done, out, after, was)
    write_outside(b, dir_)
    # (Rust keeps `done` as the workbook read next; here the next reading reads the file:
    # the cells of `done` are not in the order of a file read.)
    # What is no region any more (after cells were typed into) leaves no file behind.
    for gone in report.regions_gone:
        with contextlib.suppress(OSError):
            (dir_ / file_name(gone)).unlink()
    for name in (PENDING, _journal.HELD):
        with contextlib.suppress(OSError):
            (dir_ / name).unlink()
    # The tables made from the workbook's (analyses) follow them.
    _tables.rederive(b, dir_)
    return report


def _value(book: Book, i: int) -> tuple[str, object]:
    """`Cells::value`: the value of a cell as (kind, value)."""
    c = book.cells
    kind = c.kind[i]
    if kind == KIND_NUMBER:
        return "number", c.num[i]
    if kind == KIND_TEXT:
        return "text", c.text[i] or ""
    if kind == KIND_ERROR:
        return "error", c.text[i] or ""
    if kind == KIND_BOOL:
        return "bool", c.num[i] != 0.0
    return "blank", None


def shown_value(v: tuple[str, object]) -> object:
    """A value as `arrival` shows it."""
    return v[1]


def _part_names(data: bytes) -> list[str]:
    try:
        return list(Package(data).names)
    except PackageError:
        return []


def arrival(stored: Book, done: Book, calc: Calculation, data: bytes, found: Sequence[Region]) -> Obj:
    """What the engine calculates against what Excel stored in the file, and what the file holds besides."""
    left = {i for i, _ in calc.uncomputed}
    index = cell_index(done)
    same, open_ = 0, 0
    differ: list[object] = []
    s, d = stored.cells, done.cells
    for i in range(len(s)):
        if s.formula[i] is None:
            continue
        k = index.get((s.sheet[i], s.row[i], s.col[i]))
        if k is None:
            continue
        was, now = _value(stored, i), _value(done, k)
        if k in left or was[0] == "blank":
            open_ += 1
            continue
        if was[0] == "number" and now[0] == "number":
            x, y = cast("float", was[1]), cast("float", now[1])
            agree = x == y or abs(x - y) <= 1e-9 * max(abs(x), abs(y))
        else:
            agree = was == now
        if agree:
            same += 1
        else:
            name = f"{done.sheets[d.sheet[k]].name}!{_address(d.col[k], d.row[k])}"
            differ.append({"cell": name, "excel": shown_value(was), "here": shown_value(now)})
    names = _part_names(data)

    def count(pre: str) -> int:
        return sum(1 for n in names if n.lstrip("/").startswith(pre))

    functions: list[object] = [
        {"why": why, "cells": n} for why, n in sorted(calc.not_computed.items()) if why.startswith("function ")
    ]
    return {
        "same": same,
        "different": len(differ),
        "first_different": differ[:20],
        "not_compared": open_,
        "charts": count("xl/charts/chart"),
        "pivots": count("xl/pivotTables/pivotTable"),
        # Each pivot table: what it is made from, and whether it can be an analysis here.
        "pivot_tables": _pivots.offered(
            _pivots.read(data),
            [(r.name, done.sheets[r.area.sheet].name, r.range()) for r in found],
            _pivots.excel_tables(stored),
        ),
        "macros": any(n.endswith("vbaProject.bin") for n in names),
        "queries": count("xl/queryTables/") + count("xl/connections.xml"),
        "functions": functions,
    }


def copy_sheet(wb: Book, from_: int, name: str) -> int:
    """A copy of a sheet as the last sheet of `wb`: cells, formats, merged ranges, sizes, rules. Returns its index."""
    to = len(wb.sheets)
    sheet = copy.deepcopy(wb.sheets[from_])
    sheet.name = name
    sheet.origin = None
    sheet.tables.clear()
    sheet.drawings.clear()
    # A code name is unique in a workbook.
    extra: list[tuple[str, str]] = []
    for element, xml in sheet.extra:
        if element == "sheetPr":
            k = xml.find(' codeName="')
            if k >= 0:
                end = xml.find('"', k + 11)
                if end >= 0:
                    xml = xml[:k] + xml[end + 1 :]  # noqa: PLW2901 - the element changed
        extra.append((element, xml))
    sheet.extra = extra
    wb.sheets.append(sheet)
    c = wb.cells
    for i in [i for i in range(len(c)) if c.sheet[i] == from_]:
        c.push(to, c.row[i], c.col[i], c.kind[i], c.num[i], c.text[i], c.formula[i], c.style[i])
        n = len(c) - 1
        c.float_text[n] = c.float_text[i]
        c.array_ref[n] = c.array_ref[i]
        c.rich[n] = c.rich[i]
        c.iso[n] = c.iso[i]
    return to


_SHEET_BAD = "[]:*?/\\"


def add_sheet(b: Backend, dir_: Path, like: str, name: str) -> list[str]:
    """Add a sheet to a store's workbook as a copy of the sheet `like`; the regions of the new sheet."""
    wb, data = read_workbook(dir_)
    have = [s.name for s in wb.sheets]
    from_ = next((k for k, s in enumerate(have) if eq_ascii(s, like)), None)
    if from_ is None:
        raise StoreError(f"no sheet named {debug(like)}; the sheets are {debug_list(have)}")
    name = trim(name)
    if not name or len(name) > 31 or any(c in _SHEET_BAD for c in name) or name.startswith("'") or name.endswith("'"):
        msg = (
            f"{debug(name)} cannot be the name of a sheet: 1 to 31 characters, none of [ ] : * ? / \\, no ' at "
            "either end"
        )
        raise StoreError(msg)
    if any(eq_ascii(s, name) for s in have):
        raise StoreError(f"there is a sheet named {debug(name)} already; the sheets are {debug_list(have)}")
    hints = known(read_model(dir_), wb)
    before_ = {r.name for r in regions_like(wb, hints)}
    to = copy_sheet(wb, from_, name)
    found = regions_like(wb, hints)
    gone = next((n for n in before_ if not any(r.name == n for r in found)), None)
    if gone is not None:
        raise StoreError(f"with a sheet {debug(name)} the region {debug(gone)} would not be what it is")
    # (`xl_cells::update_bytes` is the bytes of `update_bytes_report`.)
    out = update_bytes_report(data, wb)[0]
    path = dir_ / WORKBOOK
    _io("cannot write", path, lambda: _undo.put(path, out))
    # The data and notes of the new sheet's regions; those of the others stay.
    index = cell_index(wb)
    every = _notes.notes_of(b.executor(), wb, found, guarded=False)
    kept = kept_notes(dir_)
    new: list[str] = []
    for r, note in zip(found, every, strict=False):
        if r.area.sheet != to:
            continue
        write_parquet(b, dir_ / file_name(r.name), _frame(wb, index, r), note)
        kept[file_name(r.name)] = note
        new.append(r.name)
    path_notes = dir_ / NOTES
    _io("cannot write", path_notes, lambda: _undo.put(path_notes, _json.dumps(kept)))
    # The model: what it says of the regions it has stays (logic may be changed there).
    wanted = read_model(dir_)
    fresh = model_of(wb, found)
    listed = wanted.get("regions")
    if isinstance(listed, list):
        cast("list[object]", listed).extend(r for r in items(fresh["regions"]) if text(at(r, "name")) in new)
    wanted["stacks"] = fresh["stacks"]
    path_model = dir_ / MODEL
    _io("cannot write", path_model, lambda: _undo.put(path_model, _json.dumps(cast("Json", wanted), pretty=True)))
    return new


def _bad_region_name(name: str) -> bool:
    return not name or len(name) > 60 or any(unicodedata.category(c) == "Cc" or c in "[]!'\"" for c in name)


def rename_region(b: Backend, dir_: Path, region: str, name: str) -> RunReport:
    """Give a region of a store another name: its data, the notes and the logic that names it follow."""
    name = trim(name)
    if _bad_region_name(name):
        raise StoreError(f"{debug(name)} cannot be the name of a region: 1 to 60 characters, none of [ ] ! ' \"")
    if pending(dir_):
        run(b, dir_)
    m = read_model(dir_)

    def taken(listed: object) -> bool:
        return any(
            (n := text(at(x, "name"))) is not None and (eq_ascii(n, name) or eq_ascii(file_name(n), file_name(name)))
            for x in items(listed)
        )

    analysis = not eq_ascii(name, region) and (dir_ / file_name(name)).exists()
    if taken(m.get("regions")) or taken(m.get("stacks")) or analysis:
        msg = f"there is a region, stack or table named {debug(name)} already"
        raise StoreError(_said.said("table_exists", [name], msg))
    # The model anew, from the workbook read with the new name.
    wb, _ = read_workbook(dir_)
    hints = known(m, wb)
    k = next((k for k, h in enumerate(hints) if h.name == region), None)
    if k is None:
        msg = (
            f"no region named {debug(region)} (a stack is named after its tables); the regions are "
            f"{debug_list(h.name for h in hints)}"
        )
        raise StoreError(msg)
    hints[k] = hints[k].model_copy(update={"name": name})
    fresh = model_of(wb, regions_like(wb, hints))
    from_, to = dir_ / file_name(region), dir_ / file_name(name)
    _io("cannot rename", from_, lambda: from_.rename(to))
    path = dir_ / MODEL
    _io("cannot write", path, lambda: _undo.put(path, _json.dumps(cast("Json", fresh), pretty=True)))
    # The tables made from it name it as it is named now.
    for p, note in noted_files(b, dir_):
        derived = obj(at(note, "derived"))
        if derived is None:
            continue
        hit = False
        if derived.get("source") == region:
            derived["source"] = name
            hit = True
        join = obj(derived.get("join"))
        if join is not None and join.get("table") == region:
            join["table"] = name
            hit = True
        if hit:
            write_parquet(b, p, read_parquet(b, p), note)
    return run(b, dir_)


def recalculate_files(b: Backend, files: Sequence[tuple[Path, object]]) -> _plans.Recalculation:
    """Calculate the data of Parquet files again from their notes, without a workbook; files written anew."""
    return recalculate_files_where(b, files, lambda _: True)


def recalculate_files_where(
    b: Backend, files: Sequence[tuple[Path, object]], write: Callable[[object], bool]
) -> _plans.Recalculation:
    """`recalculate_files`, writing only the files whose note `write` takes (all are read).

    `_plans.recalculate` works on the list of frames in place, as the Rust one works on its
    `&mut Vec<Frame>`.
    """
    notes = [n for _, n in files]
    # Single cells are rows in the files, and one row with a column per cell to the plans.
    frames: list[pl.DataFrame] = []
    rows: list[bool] = []
    for path, note in files:
        df = read_parquet(b, path)
        cells = at(note, "kind") == "cells"
        rows.append(cells and is_long(df))
        if cells:
            try:
                df = wide(df)
            except ValueError as e:
                raise StoreError(f"{path}: {e}") from e
        frames.append(df)
    report = _plans.recalculate(b.executor(), notes, frames)
    done: list[tuple[str, str]] = report.done
    changed_ = {r for r, _ in done}
    for (path, note), frame, as_rows in zip(files, frames, rows, strict=False):
        region = text(at(note, "region"))
        if region is None or region not in changed_ or not write(note):
            continue
        if as_rows:
            cells_ = [
                (n, text(at(c, "cell")) or "")
                for c in items(at(note, "columns"))
                if (n := text(at(c, "name"))) is not None
            ]
            write_parquet(b, path, to_long(frame, cells_), note)
        else:
            write_parquet(b, path, frame, note)
    return report


def noted_files(b: Backend, dir_: Path) -> list[tuple[Path, object]]:
    """The Parquet files of a store, or of a plain directory, that have a note, with it."""
    kept = kept_notes(dir_)
    # A store has its files in `data`; a plain directory holds them itself.
    sub = "data/" if (dir_ / "data").is_dir() else ""
    data = dir_ / sub if sub else dir_
    try:
        entries = [e.name for e in os.scandir(data)]
    except OSError as e:
        raise _undo.io_err(e, "cannot read", data) from e
    names = list(kept)
    names.extend(sorted(f"{sub}{n}" for n in entries if n.endswith(".parquet") and f"{sub}{n}" not in kept))
    out: list[tuple[Path, object]] = []
    for n in names:
        if not (dir_ / n).exists():
            continue
        note = note_of(b, dir_, n, kept)
        if note is not None:
            out.append((dir_ / n, note))
    return out


def catalog(b: Backend, dir_: Path) -> Obj:
    """The catalog of a folder: `{"format": 1, "tables": [{"name", "kind", "file", "columns"}]}`."""
    listed: list[object] = []
    for path, note in noted_files(b, dir_):
        file = path.relative_to(dir_).as_posix() if path.is_relative_to(dir_) else ""
        columns: list[object] = [{"name": at(c, "name"), "dtype": at(c, "dtype")} for c in items(at(note, "columns"))]
        listed.append({"name": at(note, "region"), "kind": at(note, "kind"), "file": file, "columns": columns})
    return {"format": 1, "tables": listed}


def connect_sql(catalog_: object) -> str:
    """The views of DuckDB for a catalog: a table as its file reads; single values as one row."""

    def ident(s: str) -> str:
        return '"' + s.replace('"', '""') + '"'

    def quoted(s: str) -> str:
        return "'" + s.replace("'", "''") + "'"

    out = (
        "-- The tables of this folder as views of DuckDB (see catalog.json and docs/FORMAT.md).\n"
        "-- In this folder: duckdb -init connect.sql\n"
        "-- Each view reads its own file; never read the folder as a whole (.undo/ is private).\n"
    )
    for t in items(at(catalog_, "tables")):
        name, file = text(at(t, "name")), text(at(t, "file"))
        if name is None or file is None:
            continue
        read = f"read_parquet({quoted(file)})"
        if at(t, "kind") == "cells":
            columns: list[str] = []
            for c in items(at(t, "columns")):
                n = text(at(c, "name"))
                if n is None:
                    continue
                of = "number" if text(at(c, "dtype")) in {"Int64", "Float64", "Boolean"} else "text"
                columns.append(f"max({of}) FILTER (WHERE name = {quoted(n)}) AS {ident(n)}")
            if columns:
                out += f"CREATE OR REPLACE VIEW {ident(name)} AS SELECT {', '.join(columns)} FROM {read};\n"  # noqa: S608 - names quoted
        else:
            out += f"CREATE OR REPLACE VIEW {ident(name)} AS SELECT * FROM {read};\n"  # noqa: S608 - names quoted
    return out


def write_outside(b: Backend, dir_: Path) -> None:
    """Writes the catalog and the views of DuckDB into the folder, where they would say another than they do."""
    try:
        c = catalog(b, dir_)
    except StoreError:
        return
    for name, t in ((CATALOG, _json.dumps(cast("Json", c), pretty=True)), (CONNECT, connect_sql(c))):
        path = dir_ / name
        if read_text(path) != t:
            with contextlib.suppress(OSError):
                _undo.put(path, t)


def recalculate(b: Backend, dir_: Path) -> _plans.Recalculation:
    """Calculate the data of a store again from the notes of its Parquet files; the workbook is not touched."""
    # Data alone: its plans may hold values of the data and are made anew where it changed.
    if not (dir_ / WORKBOOK).exists():
        return _tables.recalculate(b, dir_)
    report = _tables.recalculate(b, dir_)
    mark_pending(dir_)
    return report


def set_model_logic(dir_: Path, region: str, name: str, logic: str | None) -> None:
    """Change the logic of a column or cell in the model document (None: plain data again)."""
    # A stack: the column of every sheet's table.
    stack = stack_named(dir_, region)
    if stack is not None:
        for member in stack.members:
            set_model_logic(dir_, member.region, name, logic)
        return
    m = read_model(dir_)
    names = _region_names(m)
    listed = m.get("regions")
    if not is_list(listed):
        raise StoreError("the model has no regions")
    r = next((obj(r) for r in items(listed) if at(r, "name") == region), None)
    if r is None:
        raise StoreError(f"no region named {debug(region)}; the regions are {debug_list(names)}")
    key = "cells" if is_list(r.get("cells")) else "columns"
    entries = r.get(key)
    if not is_list(entries):
        raise StoreError(f"{debug(region)} has no {key}")
    have = [n for i in items(entries) if (n := text(at(i, "name"))) is not None]
    it = next((i for i in items(entries) if at(i, "name") == name), None)
    if it is None:
        raise StoreError(f"{debug(region)} has no column or cell {debug(name)}; it has {debug_list(have)}")
    o = cast("Obj", it)  # (found by its name: an object)
    if logic is not None:
        o["logic"] = trim(logic).lstrip("=")
    else:
        o.pop("logic", None)
    path = dir_ / MODEL
    _io("cannot write", path, lambda: _undo.put(path, _json.dumps(cast("Json", m), pretty=True)))
    mark_pending(dir_)


def save_model(dir_: Path, model: str) -> None:
    """Write a changed model document (`model.json`, the JSON text of an object) as the store writes it.

    `run` takes the logic changed there into the workbook.
    """
    try:
        m = _json.loads(model)
    except ValueError as e:
        raise StoreError(f"the model is not JSON: {e}") from None
    if not isinstance(m, dict):
        raise StoreError("the model is no JSON object")
    path = dir_ / MODEL
    _io("cannot write", path, lambda: _undo.put(path, _json.dumps(m, pretty=True)))
    mark_pending(dir_)


def _display(v: object) -> str:
    """A JSON value as Rust's `{}` writes it."""
    return _json.dumps(cast("Json", v))


def _check_note(name: str, frame: pl.DataFrame, note: object) -> tuple[list[str], str]:
    wrong: list[str] = []
    if u64(at(note, "version")) not in {1, 2}:
        wrong.append(f"version {_display(at(note, 'version'))} (1 or 2)")
    if text(at(note, "region")) != name:
        wrong.append(f"region {_display(at(note, 'region'))} (the file is {debug(name)})")
    kind = text(at(note, "kind")) or ""
    if kind not in {"table", "block", "cells", "derived"}:
        wrong.append(f"kind {debug(kind)} (table, block, cells or derived)")
    columns = items(at(note, "columns"))
    listed = [n for c in columns if (n := text(at(c, "name"))) is not None]
    if kind == "cells":
        wrong.extend(
            f"a group of single values without the column {debug(need)}"
            for need in ("name", "dtype")
            if need not in frame.columns
        )
        named: list[str] = []
        if "name" in frame.columns:
            s = frame.get_column("name")
            named = [t for k in range(frame.height) if (t := data_text(s, k)) is not None]
        n = next((n for n in listed if n not in named), None)
        if n is not None:
            wrong.append(f"the note names the value {debug(n)}, which the file has no row of")
    else:
        n = next((n for n in listed if n not in frame.columns), None)
        if n is not None:
            wrong.append(f"the note names the column {debug(n)}, which the file does not have")
        n = next((n for n in frame.columns if n not in listed), None)
        if n is not None:
            wrong.append(f"the file has the column {debug(n)}, which the note does not name")
    c = next((c for c in columns if text(at(c, "dtype")) is None), None)
    if c is not None:
        wrong.append(f"the column {_display(at(c, 'name'))} says no dtype")
    if wrong:
        return wrong, ""
    calculated = sum(1 for c in columns if isinstance(at(c, "formula"), str) or isinstance(at(c, "expr"), str))
    planned = sum(
        1
        for c in columns
        if u64(at(c, "plan")) is not None or isinstance(at(c, "expr"), str) or isinstance(at(c, "each"), list)
    )
    made = ", made from other tables" if isinstance(at(note, "derived"), dict) else ""
    things, height = ("values", 1) if kind == "cells" else ("columns", frame.height)
    return [], (
        f"{name}: {kind}, {len(listed)} {things}, {height} rows; {calculated} calculated, {planned} of them "
        f"without the workbook{made}"
    )


def check(b: Backend, dir_: Path) -> tuple[list[str], bool]:
    """Whether a folder is a store of format 1 as other programs read it: the lines to show, and whether all holds."""
    out: list[str] = []
    ok = True
    data = dir_ / "data"
    home = data if data.is_dir() else dir_
    try:
        files = sorted(Path(e.path) for e in os.scandir(home) if e.name.endswith(".parquet") and e.name != ".parquet")
    except OSError:
        files = []
    if not files:
        return [f"{dir_}: no Parquet files (looked in {home})"], False
    for path in files:
        name = path.stem
        try:
            frame = b.read_parquet(path)
        except (ValueError, OSError) as e:
            ok = False
            out.append(f"{name}: NOT READ: {e}")
            continue
        try:
            t = b.read_note(path)
        except (ValueError, OSError) as e:
            ok = False
            out.append(f"{name}: its note is NOT READ: {e}")
            continue
        if t is None:
            ok = False
            out.append(f"{name}: NO NOTE (key {debug(NOTE_KEY)}): written by another program, no table yet")
            continue
        try:
            note: object = _json.loads(t)
        except ValueError as e:
            ok = False
            out.append(f"{name}: its note is NOT JSON: {_json_error(e)}")
            continue
        wrong, line = _check_note(name, frame, note)
        if wrong:
            ok = False
            out.append(f"{name}: NOT AS PROMISED: {'; '.join(wrong)}")
        else:
            out.append(line)
    out.append("format 1: yes" if ok else "format 1: no")
    return out, ok
