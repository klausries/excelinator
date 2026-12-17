# SPDX-License-Identifier: MIT OR Apache-2.0
"""The regions of a workbook as the Rust extension's `Book` gives them (`regions`, `region_frame`, `write`, `verify`).

The same dicts, tuples, lists and messages, so that a facade written against
`xlcells_engine.Book` runs on these functions unchanged. `found` passes regions found before
(`regions(book)`); without it they are found anew.
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import TypedDict

import polars as pl

from xlframes.xlsx import Book

from ._apply import check_frame, verify, write_region
from ._find import region_frame, regions
from ._model import Region, RegionError
from ._text import debug, debug_list

__all__ = ["ColumnTuple", "RegionDict", "find_region", "region_dicts", "region_frame_named", "verify_named",
           "write_named"]  # fmt: skip

#: (0-based row of the sheet, formula, logic) of a row that is not as its column is.
ExceptionTuple = tuple[int, str | None, str | None]
#: (name, 0-based column, dtype, formula, logic, exceptions).
ColumnTuple = tuple[str, int, str, str | None, str | None, list[ExceptionTuple]]
#: (name, row, column, dtype, formula, logic).
CellTuple = tuple[str, int, int, str, str | None, str | None]


class RegionDict(TypedDict):
    """A region as `xlcells_engine.Book.regions()` gives it."""

    name: str
    kind: str
    sheet: int
    ref: str
    has_header: bool
    source: str
    #: 0-based row of the sheet of the first data row (0 without data rows).
    first_row: int
    columns: list[ColumnTuple]
    cells: list[CellTuple]


def region_dicts(book: Book, found: Sequence[Region] | None = None) -> list[RegionDict]:
    """What the workbook holds: tables, groups of single cells and blocks, each as a dict."""
    out: list[RegionDict] = []
    for r in regions(book) if found is None else found:
        data = r.data_rows()
        out.append(
            RegionDict(
                name=r.name,
                kind=r.kind,
                sheet=r.area.sheet,
                ref=r.range(),
                has_header=r.has_header,
                source=r.source,
                first_row=0 if data is None else data[0],
                columns=[
                    (c.name, c.col, c.dtype, c.formula, c.logic, [(e.row, e.formula, e.logic) for e in c.exceptions])
                    for c in r.columns
                ],
                cells=[(c.name, c.row, c.col, c.dtype, c.formula, c.logic) for c in r.cells],
            )
        )
    return out


def find_region(book: Book, name: str, found: Sequence[Region] | None = None) -> Region:
    """The region of that name; `RegionError` naming the regions there are."""
    found = regions(book) if found is None else found
    hit = next((r for r in found if r.name == name), None)
    if hit is None:
        raise RegionError(f"no region named {debug(name)}; the regions are {debug_list(r.name for r in found)}")
    return hit


def region_frame_named(book: Book, name: str, found: Sequence[Region] | None = None) -> pl.DataFrame:
    """A region as a frame (single cells: one row, a column per cell)."""
    return region_frame(book, find_region(book, name, found))


def write_named(book: Book, name: str, frame: pl.DataFrame, found: Sequence[Region] | None = None) -> str:
    """Put a dataframe into the cells of a region (`book` changes); returns the region's range afterwards."""
    region = find_region(book, name, found)
    check_frame(frame)
    return write_region(book, region, frame).range()


def verify_named(book: Book, name: str, frame: pl.DataFrame, found: Sequence[Region] | None = None) -> pl.DataFrame:
    """The cells of a region whose value in the dataframe differs from the workbook's."""
    region = find_region(book, name, found)
    check_frame(frame)
    return verify(book, region, frame)
