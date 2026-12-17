# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a region of a workbook is: its kind, area, columns or named cells (`xl_engine::regions`, types)."""

from __future__ import annotations

import bisect
from typing import Literal

from pydantic import BaseModel, ConfigDict

from xlframes.formula import FormulaError, col_name, parse, shifted, to_text
from xlframes.frame._typed import Area

__all__ = ["Known", "NamedCell", "Region", "RegionColumn", "RegionError", "RegionKind", "RowException"]

#: `table`: columns under a header row; `cells`: single cells with names; `block`: a grid of
#: values without a header.
RegionKind = Literal["table", "cells", "block"]


class RegionError(ValueError):
    """What cannot be done with a region, said as the Rust engine says it."""


class _Frozen(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class RowException(_Frozen):
    """A row of a column that is not as the column is: a formula of its own, or a plain value."""

    #: 0-based row of the sheet.
    row: int
    #: None: a plain value (or nothing).
    formula: str | None
    logic: str | None = None
    #: What the row's own formula gives where the column is text of mixed kinds and the row
    #: is not: `Date`, `Datetime`, `Time` or `Duration`.
    dtype: str | None = None


class RegionColumn(_Frozen):
    """A column of a table or block."""

    name: str
    #: 0-based column of the sheet.
    col: int
    #: The Polars data type of the column (`Int64`, `String`, `Date`, ...).
    dtype: str
    #: The formula of the first data row, when one formula is filled down the column.
    formula: str | None
    #: That formula with structured references.
    logic: str | None = None
    #: The rows that are not as the column is, top to bottom.
    exceptions: tuple[RowException, ...] = ()

    def is_calculated(self) -> bool:
        """The column, or some of its rows, are calculated."""
        return self.formula is not None or any(e.formula is not None for e in self.exceptions)

    def exception(self, row: int) -> RowException | None:
        """The exception at a row of the sheet."""
        k = bisect.bisect_left(self.exceptions, row, key=lambda e: e.row)
        return self.exceptions[k] if k < len(self.exceptions) and self.exceptions[k].row == row else None

    def formula_at(self, row: int, first: int) -> str | None:
        """The formula of a row of the sheet as the region has it: the column's moved there, or the row's own."""
        e = self.exception(row)
        if e is not None:
            return e.formula
        if self.formula is None:
            return None
        try:
            return to_text(shifted(parse(self.formula), row - first, 0))
        except FormulaError:
            return self.formula


class NamedCell(_Frozen):
    """A single cell with a name."""

    name: str
    row: int
    col: int
    dtype: str
    formula: str | None
    logic: str | None = None


class Region(_Frozen):
    """A table, a group of single cells or a block of a workbook."""

    #: Unique in the workbook.
    name: str
    kind: RegionKind
    #: The whole region, the header row included.
    area: Area
    has_header: bool
    #: The rows of the header: 0, 1, or 2 where a second row of labels lies under the first.
    header_rows: int
    #: `excel table` or `detected`.
    source: str
    #: Of a table or block.
    columns: tuple[RegionColumn, ...] = ()
    #: Of a group of single cells.
    cells: tuple[NamedCell, ...] = ()

    def data_rows(self) -> tuple[int, int] | None:
        """First and last data row (0-based) of a table or block; None without data rows."""
        first = self.area.first_row + self.header_rows
        return (first, self.area.last_row) if first <= self.area.last_row else None

    def range(self) -> str:
        """The range in A1 notation (`A1:F40`)."""
        a = self.area
        return f"{col_name(a.first_col + 1)}{a.first_row + 1}:{col_name(a.last_col + 1)}{a.last_row + 1}"


class Known(_Frozen):
    """What is known of a region before the regions are found: its name, kind and area."""

    name: str
    kind: RegionKind
    area: Area

    @staticmethod
    def of(region: Region) -> Known:
        """What a region found is known as."""
        return Known(name=region.name, kind=region.kind, area=region.area)
