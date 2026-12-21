# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""The notes of a store's Parquet files (the notes part of `store.rs`).

Every Parquet file of a store carries a note in its file metadata (key `xlcells`): where the
data is from, and for each calculated column or cell the formula and, where the engine has
one, its translation as a plan over the data of the regions (see `_plans`). `notes` makes
them for a workbook's regions. (The model document, `kept_notes` and `note_of` are in
`_store`, beside what reads and writes them.)
"""

from __future__ import annotations

from collections.abc import Callable, Sequence

from xlframes.engine import _calc
from xlframes.engine._exec import Executor
from xlframes.formula import col_name
from xlframes.frame._typed import cell_index
from xlframes.regions import (
    NamedCell,
    Region,
    RegionColumn,
    moment_dtype,
    regions,
)
from xlframes.xlsx import Book

from . import _plans
from ._backend import StoreError

__all__ = ["format_at", "format_of_column", "notes", "notes_of"]

CellIndex = dict[tuple[int, int, int], int]


def notes(ex: Executor, wb: Book) -> list[dict[str, object]]:
    """The notes of a workbook's regions, in the order of `regions`."""
    return notes_of(ex, wb, regions(wb), guarded=False)


def format_at(wb: Book, at: CellIndex, sheet: int, row: int, col: int) -> str | None:
    """The number format of a cell, where it has one (not `General`)."""
    i = at.get((sheet, row, col))
    if i is None:
        return None
    k = wb.cells.style[i]
    if not 0 <= k < len(wb.styles):
        return None
    f = wb.styles[k].num_format
    return f if f and f != "General" else None


def format_of_column(wb: Book, at: CellIndex, r: Region, col: int) -> str | None:
    """The number format most cells of a column of a table have (a row of its own formatted otherwise is not said)."""
    rows = r.data_rows()
    if rows is None:
        return None
    count: dict[str | None, int] = {}
    for row in range(rows[0], rows[1] + 1):
        f = format_at(wb, at, r.area.sheet, row, col)
        count[f] = count.get(f, 0) + 1
    # The most cells; of as many, the first format in order (none before any).
    return min(count.items(), key=lambda fc: (-fc[1], fc[0] is not None, fc[0] or ""))[0]


def _cell(row: int, col: int) -> str:
    return f"{col_name(col + 1)}{row + 1}"


class _Plans:
    """The plans of a region, each once: the same formula in many places is one plan."""

    def __init__(self, mapper: _plans.Mapper, home: int) -> None:
        self.mapper = mapper
        self.home = home
        self.plans: list[object] = []
        self.plan_at: dict[str, int] = {}

    def planned(self, o: dict[str, object], mapped: _plans.Mapped | str) -> None:
        if isinstance(mapped, str):
            o["why"] = mapped
            return
        for key, v in self.mapper.json(self.home, mapped).items():
            if key == "plan":
                text = _plans.json_text(v)
                n = self.plan_at.get(text)
                if n is None:
                    self.plans.append(v)
                    n = self.plan_at[text] = len(self.plans) - 1
                o["plan"] = n
            else:
                o[key] = v


def _said(o: dict[str, object], logic: str | None, formula: str) -> None:
    o["formula"] = formula
    if logic is not None and logic != formula:
        o["logic"] = logic


def _try(f: Callable[[], _plans.Mapped]) -> _plans.Mapped | str:
    """A mapping, or why there is none (Rust's `Result`)."""
    try:
        return f()
    except StoreError as e:
        return str(e)


def notes_of(ex: Executor, wb: Book, found: Sequence[Region], *, guarded: bool) -> list[dict[str, object]]:
    """The notes of the regions `found`; `guarded`: plans that do not hold for every value are noted too."""
    with _calc.deep():  # a long chain of operators is walked one frame per operator
        return _notes_of(ex, wb, found, guarded=guarded)


def _notes_of(ex: Executor, wb: Book, found: Sequence[Region], *, guarded: bool) -> list[dict[str, object]]:
    # (References to tables as the ranges they stand for, for the plans.)
    wb = _calc._resolved(wb)  # noqa: SLF001 - the engine's port of `tablerefs::resolved`
    at = cell_index(wb)
    context = _plans.Context.new(wb, found)
    mapper = _plans.Mapper.new(wb, found, context, ex)
    mapper.mixed = True
    mapper.guarded = guarded
    out: list[dict[str, object]] = []
    for k, r in enumerate(found):
        plans = _Plans(mapper, k)
        if r.kind == "cells":
            columns = [_cell_note(wb, at, mapper, plans, k, r, c) for c in r.cells]
        else:
            columns = [_column_note(wb, at, mapper, plans, k, r, c) for c in r.columns]
        note: dict[str, object] = {
            "version": 1, "region": r.name, "kind": r.kind, "sheet": wb.sheets[r.area.sheet].name, "ref": r.range(),
            "source": r.source, "date1904": wb.date1904, "columns": columns, "plans": plans.plans,
        }  # fmt: skip
        if r.kind == "cells":
            # The data is a row per cell (see `regions.to_long`); `columns` are the cells.
            note["form"] = "rows"
        out.append(note)
    return out


def _cell_note(  # noqa: PLR0913, PLR0917 - Rust's closure, with what it closes over
    wb: Book, at: CellIndex, mapper: _plans.Mapper, plans: _Plans, k: int, r: Region, c: NamedCell
) -> dict[str, object]:
    x: dict[str, object] = {"name": c.name, "dtype": c.dtype, "cell": _cell(c.row, c.col)}
    f = format_at(wb, at, r.area.sheet, c.row, c.col)
    if f is not None:
        x["format"] = f
    if c.formula is not None:
        _said(x, c.logic, c.formula)
        plans.planned(x, _try(lambda: mapper.map(k, c.name)))
    return x


def _column_note(  # noqa: PLR0913, PLR0917 - Rust's closure, with what it closes over
    wb: Book, at: CellIndex, mapper: _plans.Mapper, plans: _Plans, k: int, r: Region, c: RegionColumn
) -> dict[str, object]:
    d = r.data_rows()
    first = 0 if d is None else d[0]
    x: dict[str, object] = {"name": c.name, "dtype": c.dtype}
    f = format_of_column(wb, at, r, c.col)
    if f is not None:
        x["format"] = f

    def row_of(row: int, *, each: bool) -> _plans.Mapped | str:
        return _try(lambda: mapper.map_row(k, c.name, row, each))

    # A column without a translation as a whole is worked out row by row, where rows of it have one.
    each = False
    if c.formula is not None:
        _said(x, c.logic, c.formula)
        whole = _try(lambda: mapper.map(k, c.name))
        rows = [] if d is None else [row for row in range(d[0], d[1] + 1) if c.exception(row) is None]
        # (Tried on its first, middle and last row.)
        tried = [rows[0], rows[len(rows) // 2], rows[-1]] if rows else []
        each = isinstance(whole, str) and any(not isinstance(row_of(row, each=True), str) for row in tried)
        plans.planned(x, whole)
        if each:
            listed: list[object] = []
            for row in rows:
                o: dict[str, object] = {"row": row - first}
                dtype = moment_dtype(wb, at, r.area.sheet, row, c.col) if c.dtype == "String" else None
                if dtype is not None:
                    o["dtype"] = dtype
                plans.planned(o, row_of(row, each=True))
                listed.append(o)
            x["each"] = listed
            x["rows"] = 0 if d is None else d[1] - d[0] + 1
    if c.exceptions:
        exceptions: list[object] = []
        for e in c.exceptions:
            o = {"row": e.row - first}
            if e.dtype is not None:
                o["dtype"] = e.dtype
            if e.formula is not None:
                _said(o, e.logic, e.formula)
                plans.planned(o, row_of(e.row, each=each))
            exceptions.append(o)
        x["exceptions"] = exceptions
    return x
