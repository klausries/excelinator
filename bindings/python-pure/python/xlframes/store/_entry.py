# SPDX-License-Identifier: MIT OR Apache-2.0
"""The store as the Python binding of the Rust engine offers it (`bindings/python-engine/src/lib.rs`, `store_*`).

The same names, arguments and results as `xlcells_engine.store_*`, so that the facade
(`xlframes.openpyxl`) can call these where it called the Rust extension. Every change goes
through the one door (`changed`: held alone, refused if the store is not at `seen`, kept as
a step of its history and signed); a reading waits while another program changes the store.
"""

from __future__ import annotations

from collections.abc import Callable
from functools import cache
from pathlib import Path
from typing import TypeVar, cast

import polars as pl

from xlframes.xlsx import Book, read_book

from . import _backend, _codegen, _define, _excel, _journal, _json, _plans, _port, _refresh, _store, _tables, _undo
from ._polars import Polars

__all__ = [
    "PortTuple",
    "ProgramTuple",
    "Recalculated",
    "RunTuple",
    "polars_program",
    "read_note",
    "recalculate_files",
    "store_add_sheet",
    "store_change",
    "store_create",
    "store_define_table",
    "store_journal",
    "store_mark",
    "store_patch",
    "store_port",
    "store_read",
    "store_read_wide",
    "store_recalculate",
    "store_refresh",
    "store_remember",
    "store_rename_region",
    "store_restore",
    "store_run",
    "store_save_model",
    "store_set_cells",
    "store_set_logic",
    "store_tables",
    "store_to_excel",
    "store_undo",
    "store_version",
    "store_versions",
    "store_write",
]  # fmt: skip

T = TypeVar("T")

#: What `store_run` returns: (formula cells, computed, not computed by reason, regions and rows, logic changed).
RunTuple = tuple[int, int, list[tuple[str, int]], list[tuple[str, int]], list[tuple[str, str]]]


@cache
def backend() -> Polars:
    """The backend over Polars (one for the process)."""
    return Polars()


def by() -> str:
    """Who changes a store from Python: the person at this machine."""
    return f"{_undo.user()} (Python)".strip()


def _changing(dir_: str, seen: int | None, what: str, f: Callable[[Path], T]) -> T:
    d = Path(dir_)
    return _undo.changed(d, by(), seen, what, lambda: f(d))


def _reading(dir_: str, f: Callable[[Path], T]) -> T:
    d = Path(dir_)
    return _undo.guarded(d, _undo.Access.READ, "", None, lambda: f(d))


def _run_tuple(r: _store.RunReport) -> RunTuple:
    return r.formula_cells, r.computed, r.not_computed, r.regions, r.logic_changed


def store_save_model(dir_: str, model: str, seen: int | None = None) -> None:
    """Write a changed model document of a store (the JSON text of an object), as one change of the store."""
    _changing(dir_, seen, "model", lambda d: _store.save_model(d, model))


def store_set_logic(dir_: str, region: str, name: str, logic: str | None, seen: int | None = None) -> None:
    """Give a column or cell of a store's model its logic (None: plain data again)."""
    _changing(dir_, seen, f"logic of {region}[{name}]", lambda d: _store.set_model_logic(d, region, name, logic))


def store_version(dir_: str) -> int:
    """How often a store has changed."""
    return _undo.version(Path(dir_))


def store_create(dir_: str, data: bytes) -> list[tuple[str, int]]:
    """Make a store in a directory from a workbook file; the regions and their rows."""
    try:
        wb = read_book(data)
    except ValueError as e:
        raise _store.StoreError(str(e)) from e
    return _store.create(backend(), Path(dir_), data, wb, is_xlsx=True)


def store_run(dir_: str, seen: int | None = None) -> RunTuple:
    """Bring a store up to date."""
    return _run_tuple(_changing(dir_, seen, "run", lambda d: _store.run(backend(), d)))


def store_read(dir_: str, name: str) -> pl.DataFrame:
    """The frame of a region of a store (single cells: a row per cell)."""
    return _reading(dir_, lambda d: _store.read_region(backend(), d, name))


def store_read_wide(dir_: str, name: str) -> pl.DataFrame:
    """The frame of a region with single cells as one row, a column per cell."""
    return _reading(dir_, lambda d: _store.read_wide(backend(), d, name))


def store_write(dir_: str, name: str, frame: pl.DataFrame, seen: int | None = None) -> None:
    """Replace the frame of a region of a store."""
    _changing(dir_, seen, f"data of {name}", lambda d: _store.write_frame(backend(), d, name, frame))


def store_add_sheet(dir_: str, like: str, name: str, seen: int | None = None) -> list[str]:
    """Add a sheet to a store's workbook as a copy of another; the regions of the new sheet."""
    return _changing(dir_, seen, f"sheet {name}", lambda d: _store.add_sheet(backend(), d, like, name))


def store_define_table(  # noqa: PLR0913, PLR0917 - as the binding takes them
    dir_: str,
    sheet: str,
    range_: str,
    name: str,
    header: bool = True,  # noqa: FBT001, FBT002 - as the binding takes it
    seen: int | None = None,
) -> list[tuple[str, int]]:
    """Make a range of a sheet a table; the regions with their rows afterwards."""
    return _changing(
        dir_,
        seen,
        f"table {name}",
        lambda d: _define.define_table(backend(), d, sheet, range_, header=header, name=name),
    )


def store_patch(dir_: str, name: str, patch: str, seen: int | None = None) -> int:
    """Change rows of a region of a store: a patch as JSON; the rows the region has afterwards."""
    try:
        change = _json.loads(patch)
    except ValueError as e:
        raise _store.StoreError(str(e)) from e
    return _changing(dir_, seen, f"rows of {name}", lambda d: _store.patch(backend(), d, name, change))


def store_tables(dir_: str) -> str:
    """The tables of a store, as JSON."""
    return _json.dumps(_reading(dir_, lambda d: cast("_json.JsonValue", _store.tables(backend(), d))))


def store_rename_region(dir_: str, region: str, name: str, seen: int | None = None) -> RunTuple:
    """Give a region of a store another name and run the store."""
    report = _changing(dir_, seen, f"name of {region}", lambda d: _store.rename_region(backend(), d, region, name))
    return _run_tuple(report)


def store_remember(dir_: str, what: str) -> None:
    """Keep the state of a store as it is, to come back to with `store_undo`."""
    _undo.remember(Path(dir_), what)


def store_undo(dir_: str, seen: int | None = None) -> str | None:
    """Bring back the state before the last change kept; what was undone, or None."""
    d = Path(dir_)
    return _undo.guarded(d, _undo.Access.ALONE, by(), seen, lambda: _undo.undo(d))


def store_refresh(  # noqa: PLR0913, PLR0917 - as the binding takes them
    dir_: str,
    file: str,
    how: str,
    key: list[str],
    values: bool,  # noqa: FBT001 - as the binding takes it
    write: bool,  # noqa: FBT001 - as the binding takes it
    seen: int | None = None,
) -> str:
    """The data of a file built alike into a store's tables; what it did by table, as JSON."""
    h = _refresh.How.of(how, key)
    path = Path(file)
    if write:
        report = _changing(
            dir_, seen, f"data from {path.name}", lambda d: _refresh.into_store(backend(), d, path, h, values=values)
        )
    else:
        report = _reading(
            dir_,
            lambda d: _refresh.take(backend(), d, _refresh.read(backend(), path), h, values=values, write=False),
        )
    return _json.dumps(cast("_json.JsonValue", report))


def store_journal(dir_: str, most: int) -> str:
    """What was done to a store, the last first (JSON)."""
    return _json.dumps(_reading(dir_, lambda d: cast("_json.JsonValue", _journal.journal_of(d, most))))


def store_versions(dir_: str) -> str:
    """The versions of a store kept under a name (JSON)."""
    return _json.dumps(_reading(dir_, lambda d: cast("_json.JsonValue", _journal.versions(d))))


def store_mark(dir_: str, name: str) -> None:
    """Keep the store as it is under a name."""
    d = Path(dir_)
    _undo.guarded(d, _undo.Access.ALONE, by(), None, lambda: _journal.mark(d, name, by()))


def store_restore(dir_: str, name: str, seen: int | None = None) -> None:
    """Bring back a version kept under a name, as a change (undo takes it back)."""
    d = Path(dir_)
    _undo.changed(d, by(), seen, f"version {name}", lambda: _journal.restore(d, name))


def store_set_cells(dir_: str, cells: str, seen: int | None = None) -> RunTuple:
    """Set cells of a store's workbook as typed into them (`[[sheet, address, input], …]` as JSON) and run it."""
    try:
        listed = _json.loads(cells)
    except ValueError as e:
        raise _store.StoreError(str(e)) from e
    typed: list[tuple[str, str, object]] = []
    for c in _store.items(listed):
        parts = _store.items(c)
        sheet, address = (_store.text(parts[0]), _store.text(parts[1])) if len(parts) == 3 else (None, None)
        if sheet is None or address is None:
            raise _store.StoreError("a cell is [sheet, address, input]")
        typed.append((sheet, address, parts[2]))
    sheet = typed[0][0] if typed else ""
    report = _changing(dir_, seen, f"cells of {sheet}", lambda d: _store.set_cells(backend(), d, typed))
    return _run_tuple(report)


#: What a recalculation returns: (done, kept, from kept).
Recalculated = tuple[list[tuple[str, str]], list[tuple[str, str, str, str]], list[tuple[str, str, str]]]
#: How a column or cell is ported: (region, name, formula, logic, how, reason, line).
PortTuple = tuple[str, str, str, str | None, str, str | None, int]
#: How a column or cell is written in a program: (region, name, formula, how, reason, line, fallback, check).
ProgramTuple = tuple[str, str, str, str, str | None, int, str, str]


def _recalculated(r: _plans.Recalculation) -> Recalculated:
    return r.done, r.kept, r.from_kept


def store_recalculate(dir_: str, seen: int | None = None) -> Recalculated:
    """Calculate the data of a store again from the notes of its Parquet files, without the workbook."""
    return _recalculated(_changing(dir_, seen, "recalculate", lambda d: _store.recalculate(backend(), d)))


def store_change(dir_: str, op: str, args: str, seen: int | None = None) -> Recalculated:
    """A change of tables without a workbook: its name and its arguments as JSON."""
    try:
        parsed = _json.loads(args)
    except ValueError as e:
        msg = f"the arguments are not JSON: {e}"
        raise _store.StoreError(msg) from e
    return _recalculated(_changing(dir_, seen, op, lambda d: _tables.call(backend(), d, op, parsed)))


def read_note(path: str) -> str | None:
    """The note a Parquet file carries (JSON), if any."""
    return backend().read_note(Path(path))


def recalculate_files(paths: list[str]) -> Recalculated:
    """Calculate Parquet files again from the notes they carry."""
    b = backend()
    files: list[tuple[Path, object]] = []
    for p in paths:
        note = b.read_note(Path(p))
        if note is None:
            msg = (
                f'{p} carries no note (file metadata "{_backend.NOTE_KEY}"): it was not written by a store, '
                "or written anew by a tool that dropped it"
            )
            raise _store.StoreError(msg)
        try:
            files.append((Path(p), _json.loads(note)))
        except ValueError as e:
            msg = f"the note of {p} is not JSON: {e}"
            raise _store.StoreError(msg) from e
    return _recalculated(_store.recalculate_files(b, files))


def store_to_excel(dir_: str, table: str | None = None) -> tuple[bytes, str]:
    """The tables of a store as an Excel file of their own, and where it has values for formulas (JSON)."""
    which = _excel.Which("all") if table is None else _excel.Which("one", table)
    data, values = _reading(dir_, lambda d: _excel.workbook(backend(), d, which))
    return data, _json.dumps([list(v) for v in values])


def store_port(
    dir_: str,
    dest: str,
    exact: bool = False,  # noqa: FBT001, FBT002 - as the binding takes them
    replace: bool = False,  # noqa: FBT001, FBT002 - as the binding takes them
    check: bool = False,  # noqa: FBT001, FBT002 - as the binding takes them
) -> tuple[list[PortTuple], str]:
    """The store as a Python project on Polars in `dest`; how every column and cell is ported, and how far."""
    accuracy: _codegen.Accuracy = "exact" if exact else "plain"
    p = _port.write(backend(), Path(dir_), Path(dest), accuracy, replace, _port.differing if check else None)
    return [(i.region, i.name, i.formula, i.logic, i.how, i.reason, i.line) for i in p.items], p.summary()


def polars_program(
    wb: Book,
    file: str,
    exact: bool = False,  # noqa: FBT001, FBT002 - as the binding takes them
    engine: list[tuple[str, str]] | None = None,
) -> tuple[str, list[ProgramTuple], int, str]:
    """The workbook as a Polars program: source, items, the line of the check, the engine's statement."""
    accuracy: _codegen.Accuracy = "exact" if exact else "plain"
    p = _codegen.polars_program(wb, file, accuracy, engine or [], backend().executor())
    items = [(i.region, i.name, i.formula, i.how, i.reason, i.line, i.fallback, i.check) for i in p.items]
    return p.source, items, p.check_line, p.exact_statement
