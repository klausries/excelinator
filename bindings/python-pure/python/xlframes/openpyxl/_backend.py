# SPDX-License-Identifier: MIT OR Apache-2.0
"""The engine of the openpyxl facade: what the facade of xlcells asks of `xlcells_engine`, on xlframes.

`calculate`, `Looker` and `Book` answer as the Rust extension does (`bindings/python-engine`):
the same results, built on `xlframes.engine`, `xlframes.look` and `xlframes.frame`. `Book` finds
regions with `xlframes.regions`. Stores, notes in Parquet files and Polars programs (the
`store_*` functions at the end) come from `xlframes.store`.
"""

from __future__ import annotations

import struct
from typing import TypedDict

import polars as pl

from xlframes.engine import calculate as _calculate
from xlframes.engine import recalculation as _recalculation
from xlframes.engine import run
from xlframes.frame._typed import Area, frame_of, used_area
from xlframes.look import Look, pivot_areas
from xlframes.look import Looker as _Looker
from xlframes.regions import Region, RegionDict, region_dicts, region_frame_named, regions, verify_named, write_named
from xlframes.store import _entry
from xlframes.xlsx import Book as _Book
from xlframes.xlsx import read_book, update_bytes_report, warn_lost

__all__ = ["Book", "CalcResult", "Looker", "calculate", "recalculation"]

#: A cell that got a value: (sheet, row, col, kind, num, text), 0-based.
CellValue = tuple[int, int, int, int, float, str | None]


class CalcResult(TypedDict):
    """What `calculate` returns, as the dict of the Rust extension."""

    values: list[CellValue]
    formula_cells: int
    computed: int
    changed: int
    settled: bool
    rounds: int
    not_computed: list[tuple[str, int]]


def _bits(x: float) -> bytes:
    return struct.pack("<d", x)


def calculate(data: bytes) -> CalcResult:
    """Calculate the formulas of a workbook file.

    Returns the formula cells whose value changed as (sheet, row, col, kind, num, text), and
    what happened: formula cells, computed, changed, settled, rounds, and the cells not
    computed by reason (sorted by reason).
    """
    before = read_book(data)
    out, calc = _calculate(before)
    b, c = before.cells, out.cells
    values: list[CellValue] = []
    for i in range(len(c)):
        if c.formula[i] is None or (
            b.kind[i] == c.kind[i] and _bits(b.num[i]) == _bits(c.num[i]) and b.text[i] == c.text[i]
        ):
            continue
        values.append((c.sheet[i], c.row[i], c.col[i], c.kind[i], c.num[i], c.text[i]))
    return {
        "values": values,
        "formula_cells": calc.formula_cells,
        "computed": calc.computed,
        "changed": calc.changed,
        "settled": calc.settled,
        "rounds": calc.rounds,
        "not_computed": sorted(calc.not_computed.items()),
    }


class Looker:
    """The looks of the cells of one workbook file, read once: what is worked out for one call serves the next."""

    def __init__(self, data: bytes) -> None:
        """Read the file, with its pivot tables."""
        self._inner = _Looker(read_book(data), pivots=pivot_areas(data))

    def looks(self, cells: list[tuple[int, int, int]]) -> list[Look]:
        """The looks of cells given as (sheet, row, col), 0-based."""
        return self._inner.looks(cells)


class Book:
    """A workbook file read for its frames and calculation (the Rust extension's `Book`)."""

    def __init__(self, data: bytes) -> None:
        """Read the file."""
        self._wb: _Book = read_book(data)
        self._original = data
        self._regions: list[Region] | None = None

    @property
    def sheet_names(self) -> list[str]:
        """The names of the sheets."""
        return [s.name for s in self._wb.sheets]

    def used_area(self, sheet: int) -> tuple[int, int, int, int] | None:
        """The used block of a sheet as (first row, first column, last row, last column), 0-based."""
        a = used_area(self._wb, sheet)
        return None if a is None else (a.first_row, a.first_col, a.last_row, a.last_col)

    def frame(self, sheet: int, area: tuple[int, int, int, int] | None = None, has_header: bool = True) -> pl.DataFrame:
        """An area of a sheet (first row, first col, last row, last col; default the used block) as a frame."""
        if sheet >= len(self._wb.sheets):
            raise ValueError(f"no sheet {sheet}; the workbook has {len(self._wb.sheets)} sheets")
        header = 1 if has_header else 0
        if area is None:
            used = used_area(self._wb, sheet)
            return pl.DataFrame() if used is None else frame_of(self._wb, used, header)
        r0, c0, r1, c1 = area
        if r0 <= r1 and c0 <= c1:
            return frame_of(self._wb, Area(sheet, r0, c0, r1, c1), header)
        return pl.DataFrame()

    def calculate(self) -> tuple[int, int, list[tuple[str, int]]]:
        """Calculate the formulas; returns (formula cells, computed, not computed by reason)."""
        self._wb, calc = _calculate(self._wb)
        self._regions = None
        return calc.formula_cells, calc.computed, sorted(calc.not_computed.items())

    def to_bytes(self) -> bytes:
        """The workbook as an xlsx file, written onto the file it was read from (as the Rust extension)."""
        data, kept = update_bytes_report(self._original, self._wb)
        if not kept:
            warn_lost(self._original, data)
        return data

    # --- regions ---------------------------------------------------------------------
    def _found(self) -> list[Region]:
        if self._regions is None:
            self._regions = regions(self._wb)
        return self._regions

    def regions(self) -> list[RegionDict]:
        """What the workbook holds: tables, groups of single cells and blocks, each as a dict."""
        return region_dicts(self._wb, self._found())

    def region_frame(self, name: str) -> pl.DataFrame:
        """A region as a frame (single cells: one row, a column per cell)."""
        return region_frame_named(self._wb, name, self._found())

    def write(self, name: str, frame: pl.DataFrame) -> str:
        """Put a frame into the cells of a region; returns the region's range afterwards."""
        after = write_named(self._wb, name, frame, self._found())
        self._regions = None
        return after

    def verify(self, name: str, frame: pl.DataFrame) -> pl.DataFrame:
        """The cells of a region whose value in the frame differs from the workbook's."""
        return verify_named(self._wb, name, frame, self._found())

    def polars_program(
        self, file: str, exact: bool = False, engine: list[tuple[str, str]] | None = None
    ) -> tuple[str, list[ProgramItem], int, str]:
        """The workbook as a Polars program (`xl_engine::codegen::polars_program`)."""
        return _entry.polars_program(self._wb, file, exact, engine)


def recalculation(data: bytes) -> str:
    """Every formula value of a workbook removed and calculated again, as text (`xlframes.engine.recalculation`)."""
    return _recalculation(run, read_book(data))


# --- stores, notes in Parquet files, programs: xlframes.store ---------------------------------
# The functions of the Rust extension the facade's stores call, with its arguments and results.

ProgramItem = _entry.ProgramTuple
RunReport = _entry.RunTuple
Recalculated = _entry.Recalculated
PortItem = _entry.PortTuple

store_version = _entry.store_version
store_create = _entry.store_create
store_run = _entry.store_run
store_read = _entry.store_read
store_read_wide = _entry.store_read_wide
store_write = _entry.store_write
store_add_sheet = _entry.store_add_sheet
store_define_table = _entry.store_define_table
store_patch = _entry.store_patch
store_tables = _entry.store_tables
store_to_excel = _entry.store_to_excel
store_rename_region = _entry.store_rename_region
store_remember = _entry.store_remember
store_undo = _entry.store_undo
store_refresh = _entry.store_refresh
store_journal = _entry.store_journal
store_versions = _entry.store_versions
store_mark = _entry.store_mark
store_restore = _entry.store_restore
store_set_cells = _entry.store_set_cells
store_set_logic = _entry.store_set_logic
store_save_model = _entry.store_save_model
store_recalculate = _entry.store_recalculate
store_change = _entry.store_change
store_port = _entry.store_port
recalculate_files = _entry.recalculate_files
read_note = _entry.read_note
