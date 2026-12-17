# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (The facade's classes share their private state, as those of xlcells do.)
"""Tables of a workbook as dataframes (not in openpyxl).

The columns are typed by `xlframes.frame`: one type per column, as the Rust extension of
xlcells types them.
"""

from __future__ import annotations

import importlib
from collections.abc import Sequence
from typing import Protocol, runtime_checkable

import polars as pl

from ._backend import Book
from .utils import range_boundaries

__all__ = ["area_of", "as_arrow", "as_polars", "frame_of", "sheet_frame"]


@runtime_checkable
class Workbook(Protocol):
    """What this module needs of a workbook of the facade."""

    @property
    def _sheets(self) -> Sequence[object]: ...

    def to_bytes(self) -> bytes:
        """The xlsx file."""
        ...


@runtime_checkable
class Worksheet(Protocol):
    """What this module needs of a worksheet of the facade."""

    @property
    def parent(self) -> Workbook:
        """The workbook."""
        ...


def area_of(book: Book, sheet_index: int, cell_range: str | None) -> tuple[int, int, int, int] | None:
    """A range as the 0-based area of the sheet; None for the used block.

    `cell_range`: ``"A1:F40"``, whole columns ``"A:C"`` or whole rows ``"2:9"``.
    """
    if cell_range is None:
        return None
    min_col, min_row, max_col, max_row = range_boundaries(cell_range)
    if min_row is None or min_col is None:
        used = book.used_area(sheet_index)
        if used is None:
            return (1, 1, 0, 0)  # nothing: an empty frame
        if min_row is None:
            min_row, max_row = used[0] + 1, used[2] + 1
        if min_col is None:
            min_col, max_col = used[1] + 1, used[3] + 1
    if max_row is None or max_col is None:  # pragma: no cover - range_boundaries gives both ends or neither
        raise ValueError(f"{cell_range} is not a valid coordinate or range")
    return (min_row - 1, min_col - 1, max_row - 1, max_col - 1)


def frame_of(book: Book, sheet_index: int, cell_range: str | None = None, header: bool = True) -> pl.DataFrame:
    """A range of a sheet of `book` as a frame."""
    return book.frame(sheet_index, area_of(book, sheet_index, cell_range), header)


def sheet_frame(worksheet: Worksheet, cell_range: str | None = None, header: bool = True) -> pl.DataFrame:
    """The frame of a sheet of the openpyxl facade, as the workbook is now."""
    workbook = worksheet.parent
    book = Book(workbook.to_bytes())
    return frame_of(book, list(workbook._sheets).index(worksheet), cell_range, header)


def as_polars(frame: pl.DataFrame) -> pl.DataFrame:
    """The frame for Polars (it is one already)."""
    return frame


def as_arrow(frame: pl.DataFrame) -> object:
    """The frame as a pyarrow Table; pyarrow is optional and imported only here."""
    try:
        pyarrow = importlib.import_module("pyarrow")
    except ImportError:
        raise ImportError("to_arrow needs the pyarrow package (pip install pyarrow)") from None
    table: object = pyarrow.table(frame)
    return table
