# SPDX-License-Identifier: MIT OR Apache-2.0
"""The engine of the openpyxl facade: what the facade of xlcells asks of `xlcells_engine`, on xlframes.

`calculate`, `Looker` and `Book` answer as the Rust extension does (`bindings/python-engine`):
the same results, built on `xlframes.engine`, `xlframes.look` and `xlframes.frame`. `Book` finds
regions with `xlframes.regions`. What belongs to stage 6 of xlframes (stores, notes in Parquet
files, Polars programs) is at the end of this module, each part raising `NotImplementedError`
until it is built.
"""

from __future__ import annotations

import struct
from typing import NoReturn, TypedDict

import polars as pl

from xlframes.engine import calculate as _calculate
from xlframes.engine import recalculation as _recalculation
from xlframes.engine import run
from xlframes.frame._typed import Area, frame_of, used_area
from xlframes.look import Look, pivot_areas
from xlframes.look import Looker as _Looker
from xlframes.regions import Region, RegionDict, region_dicts, region_frame_named, regions, verify_named, write_named
from xlframes.xlsx import Book as _Book
from xlframes.xlsx import read_book, update_bytes_report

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
        return update_bytes_report(self._original, self._wb)[0]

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
        """The workbook as a Polars program (stage 6)."""
        _stage6(f"Book.polars_program({file!r}, exact={exact}, engine={engine!r})")


def recalculation(data: bytes) -> str:
    """Every formula value of a workbook removed and calculated again, as text (`xlframes.engine.recalculation`)."""
    return _recalculation(run, read_book(data))


# --- stage 6 of xlframes: regions, stores, notes in Parquet files --------------------------------
# The functions of the Rust extension the facade's stores call, with its arguments and results;
# each raises NotImplementedError until stage 6 builds it.

#: (region, name, formula, how, reason, line, fallback, check) of a calculated column or cell.
ProgramItem = tuple[str, str, str, str, str | None, int, str, str]
#: (formula cells, computed, not computed by reason, regions changed (name, rows), cells changed).
RunReport = tuple[int, int, list[tuple[str, int]], list[tuple[str, int]], list[tuple[str, str]]]
#: (done, kept, from kept) of a recalculation of Parquet files.
Recalculated = tuple[list[tuple[str, str]], list[tuple[str, str, str, str]], list[tuple[str, str, str]]]
#: (region, name, formula, how, reason, file) and line counts of a port.
PortItem = tuple[str, str, str, str | None, str, str | None, int]


def _stage6(what: str) -> NoReturn:
    raise NotImplementedError(f"{what} (xlframes stage 6)")


def store_version(dir: str) -> int:
    """The version of a store (stage 6)."""
    _stage6(f"store_version({dir!r})")


def store_create(dir: str, data: bytes) -> list[tuple[str, int]]:
    """Make a store of a workbook (stage 6)."""
    _stage6(f"store_create({dir!r}, {len(data)} bytes)")


def store_run(dir: str, seen: int | None) -> RunReport:
    """Calculate a store (stage 6)."""
    _stage6(f"store_run({dir!r}, {seen!r})")


def store_read(dir: str, name: str) -> pl.DataFrame:
    """A region of a store as a frame (stage 6)."""
    _stage6(f"store_read({dir!r}, {name!r})")


def store_read_wide(dir: str, name: str) -> pl.DataFrame:
    """A region of single cells of a store as one wide row (stage 6)."""
    _stage6(f"store_read_wide({dir!r}, {name!r})")


def store_write(dir: str, name: str, frame: pl.DataFrame, seen: int | None) -> None:
    """Write a frame into a region of a store (stage 6)."""
    _stage6(f"store_write({dir!r}, {name!r}, {frame.shape}, {seen!r})")


def store_add_sheet(dir: str, like: str, name: str, seen: int | None) -> list[str]:
    """Add a sheet built like another (stage 6)."""
    _stage6(f"store_add_sheet({dir!r}, {like!r}, {name!r}, {seen!r})")


def store_define_table(
    dir: str, sheet: str, range: str, name: str, header: bool, seen: int | None
) -> list[tuple[str, int]]:
    """Make a range of a store's sheet a table (stage 6)."""
    _stage6(f"store_define_table({dir!r}, {sheet!r}, {range!r}, {name!r}, {header!r}, {seen!r})")


def store_patch(dir: str, name: str, patch: str, seen: int | None) -> int:
    """Change rows of a region (stage 6)."""
    _stage6(f"store_patch({dir!r}, {name!r}, {patch!r}, {seen!r})")


def store_tables(dir: str) -> str:
    """The tables of a store as JSON (stage 6)."""
    _stage6(f"store_tables({dir!r})")


def store_to_excel(dir: str, table: str | None) -> tuple[bytes, str]:
    """A store (or one table) as an Excel file (stage 6)."""
    _stage6(f"store_to_excel({dir!r}, {table!r})")


def store_rename_region(dir: str, region: str, name: str, seen: int | None) -> RunReport:
    """Rename a region (stage 6)."""
    _stage6(f"store_rename_region({dir!r}, {region!r}, {name!r}, {seen!r})")


def store_undo(dir: str, seen: int | None) -> str | None:
    """Undo the last change of a store (stage 6)."""
    _stage6(f"store_undo({dir!r}, {seen!r})")


def store_refresh(dir: str, file: str, how: str, key: list[str], values: bool, write: bool, seen: int | None) -> str:
    """Refresh a region from a file (stage 6)."""
    _stage6(f"store_refresh({dir!r}, {file!r}, {how!r}, {key!r}, {values!r}, {write!r}, {seen!r})")


def store_journal(dir: str, most: int) -> str:
    """The journal of a store as JSON (stage 6)."""
    _stage6(f"store_journal({dir!r}, {most!r})")


def store_versions(dir: str) -> str:
    """The marked versions of a store as JSON (stage 6)."""
    _stage6(f"store_versions({dir!r})")


def store_mark(dir: str, name: str) -> None:
    """Mark the version of a store (stage 6)."""
    _stage6(f"store_mark({dir!r}, {name!r})")


def store_restore(dir: str, name: str, seen: int | None) -> None:
    """Go back to a marked version (stage 6)."""
    _stage6(f"store_restore({dir!r}, {name!r}, {seen!r})")


def store_set_cells(dir: str, cells: str, seen: int | None) -> RunReport:
    """Set cells of a store's sheets (stage 6)."""
    _stage6(f"store_set_cells({dir!r}, {cells!r}, {seen!r})")


def store_set_logic(dir: str, region: str, name: str, logic: str | None, seen: int | None) -> None:
    """Set the logic of a calculated column or cell (stage 6)."""
    _stage6(f"store_set_logic({dir!r}, {region!r}, {name!r}, {logic!r}, {seen!r})")


def store_recalculate(dir: str, seen: int | None) -> Recalculated:
    """Recalculate the Parquet files of a store from their notes (stage 6)."""
    _stage6(f"store_recalculate({dir!r}, {seen!r})")


def store_change(dir: str, op: str, args: str, seen: int | None) -> Recalculated:
    """Change the model of a store (stage 6)."""
    _stage6(f"store_change({dir!r}, {op!r}, {args!r}, {seen!r})")


def store_port(dir: str, dest: str, exact: bool, replace: bool, check: bool) -> tuple[list[PortItem], str]:
    """The store as a Python project on Polars (stage 6)."""
    _stage6(f"store_port({dir!r}, {dest!r}, {exact!r}, {replace!r}, {check!r})")


def recalculate_files(paths: list[str]) -> Recalculated:
    """Calculate Parquet files again from their notes (stage 6)."""
    _stage6(f"recalculate_files({paths!r})")


def read_note(path: str) -> str | None:
    """The note of a Parquet file (stage 6)."""
    _stage6(f"read_note({path!r})")
