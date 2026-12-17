# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""What a workbook holds, for moving it elsewhere (not in openpyxl).

`wb.regions` finds the tables (columns under a header row), the groups of single cells (inputs
and results of a model, named by their labels) and the blocks (grids of values) of a workbook.
Each region gives its data as a dataframe, takes a dataframe back into its cells, and tells
where a dataframe differs from the workbook::

    orders = wb.regions["Orders"]
    df = orders.to_polars()
    orders.write(df.filter(pl.col("qty") > 0))    # the table shrinks, formulas follow
    wb.calculate()
    wb.regions["Orders"].verify(df)                # the cells that differ

Finding, typing, writing and comparing happen in `xlframes.regions`. `wb.to_polars_code`
comes with stage 6 of xlframes and raises `NotImplementedError` until then.
"""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from typing import Protocol, runtime_checkable

import polars as pl
from typing_extensions import override

from xlframes.openpyxl import _backend
from xlframes.openpyxl.utils import get_column_letter
from xlframes.regions import ColumnTuple, RegionDict

__all__ = ["Column", "Evaluation", "NamedCell", "Region", "Regions", "RowException", "evaluate", "polars_code",
           "regions_of"]  # fmt: skip


@runtime_checkable
class Titled(Protocol):
    """A worksheet of the facade, as far as this module needs it."""

    @property
    def title(self) -> str:
        """The sheet's name."""
        ...


@runtime_checkable
class Writable(Protocol):
    """A workbook of the facade, as far as this module needs it."""

    def to_bytes(self) -> bytes:
        """The xlsx file."""
        ...

    def _reload(self, data: bytes) -> None: ...

    @property
    def _sheets(self) -> Sequence[Titled]: ...


class RowException:
    """A row of a column that is not as the column is.

    `row` counts from 0 in the data, `coordinate` is its cell. `formula` (and `logic`) is the
    row's own formula; `None` for a plain value in a calculated column.
    """

    __slots__ = ("coordinate", "formula", "logic", "row")

    def __init__(self, row: int, coordinate: str, formula: str | None, logic: str | None) -> None:
        """Hold the row."""
        self.row, self.coordinate, self.formula, self.logic = row, coordinate, formula, logic

    @override
    def __repr__(self) -> str:
        """`<RowException B7 =…>`."""
        what = "value" if self.formula is None else "=" + (self.logic or self.formula)
        return f"<RowException {self.coordinate} {what}>"


class Column:
    """A column of a table or block.

    `formula` is the formula of its first data row when one formula is filled down the column,
    `logic` that formula with structured references (`[@qty]*[@price]`). `exceptions` are the
    rows that are not as the column is: with a formula of their own, or (in a calculated
    column) a plain value.
    """

    __slots__ = ("dtype", "exceptions", "formula", "letter", "logic", "name")

    def __init__(self, data: ColumnTuple, first_row: int = 0) -> None:
        """Take the column as `xlframes.regions` gives it."""
        name, col, dtype, formula, logic, exceptions = data
        self.name, self.letter, self.dtype, self.formula, self.logic = (
            name, get_column_letter(col + 1), dtype, formula, logic,
        )  # fmt: skip
        self.exceptions = [RowException(row - first_row, f"{self.letter}{row + 1}", f, lg) for row, f, lg in exceptions]

    @property
    def calculated(self) -> bool:
        """Whether one formula is filled down the column."""
        return self.formula is not None

    @override
    def __repr__(self) -> str:
        """`<Column 'qty' B Int64 =…>`."""
        rows = f" ({len(self.exceptions)} exceptions)" if self.exceptions else ""
        formula = "" if self.formula is None else " =" + (self.logic or self.formula)
        return f"<Column {self.name!r} {self.letter} {self.dtype}{formula}{rows}>"


class NamedCell:
    """A single cell with a name (from a defined name or the label beside it)."""

    __slots__ = ("coordinate", "dtype", "formula", "logic", "name")

    def __init__(self, data: tuple[str, int, int, str, str | None, str | None]) -> None:
        """Take the cell as `xlframes.regions` gives it."""
        name, row, col, dtype, formula, logic = data
        self.name, self.coordinate, self.dtype, self.formula, self.logic = (
            name, f"{get_column_letter(col + 1)}{row + 1}", dtype, formula, logic,
        )  # fmt: skip

    @property
    def calculated(self) -> bool:
        """Whether the cell holds a formula."""
        return self.formula is not None

    @override
    def __repr__(self) -> str:
        """`<NamedCell 'rate' B2 Float64 =…>`."""
        formula = "" if self.formula is None else " =" + (self.logic or self.formula)
        return f"<NamedCell {self.name!r} {self.coordinate} {self.dtype}{formula}>"


class Region:
    """A table, a group of single cells or a block of a workbook.

    `kind` is `table`, `cells` or `block`; `ref` its range (`"A1:F40"`); `sheet` the worksheet;
    `source` is `excel table` or `detected`. A table or block has `columns`, a group of single
    cells has `cells`.
    """

    def __init__(self, workbook: Writable, data: RegionDict, book: _backend.Book | None = None) -> None:
        """Take the region as `xlframes.regions` gives it."""
        self._workbook = workbook
        # The workbook as it was when the regions were found, shared by the regions of one `wb.regions`.
        self._snapshot = book
        self.name, self.kind, self.ref = data["name"], data["kind"], data["ref"]
        self.has_header, self.source = data["has_header"], data["source"]
        self.sheet = workbook._sheets[data["sheet"]]
        self.columns = [Column(c, data["first_row"]) for c in data["columns"]]
        self.cells = [NamedCell(c) for c in data["cells"]]

    def _book(self) -> _backend.Book:
        if self._snapshot is None:
            self._snapshot = _backend.Book(self._workbook.to_bytes())
        return self._snapshot

    def to_polars(self) -> pl.DataFrame:
        """The region as a Polars DataFrame.

        A table or block as its columns, single cells as one row with a column per cell.
        Calculated columns hold the values the workbook has for them. A region shows the
        workbook as it was when `wb.regions` was asked for (and what was written through
        regions since); after changing cells directly, ask for `wb.regions` again.
        """
        return self._book().region_frame(self.name)

    def to_arrow(self) -> object:
        """The region as a pyarrow Table (needs pyarrow)."""
        from xlframes.openpyxl._frames import as_arrow  # noqa: PLC0415 - pyarrow is optional

        return as_arrow(self.to_polars())

    def write(self, frame: pl.DataFrame) -> Region:
        """Put a Polars DataFrame into the region's cells, columns matched by name.

        Calculated columns keep their formulas and are filled down; a table may get more or
        fewer rows, and formulas that read its whole columns follow. The values of formulas
        are stale until `wb.calculate()`. The workbook is changed in place.
        """
        book = self._book()
        self.ref = book.write(self.name, frame)
        self._workbook._reload(book.to_bytes())
        return self

    def verify(self, frame: pl.DataFrame) -> pl.DataFrame:
        """The cells whose value in the frame differs from the workbook's.

        A Polars DataFrame with the columns region, cell, column, row, expected (the
        workbook's) and actual; empty when all agree.
        """
        return self._book().verify(self.name, frame)

    @override
    def __repr__(self) -> str:
        """`<Region 'Orders' table Sheet1!A1:F40: qty, price>`."""
        names: Iterable[str] = (c.name for c in self.columns) if self.columns else (c.name for c in self.cells)
        return f"<Region {self.name!r} {self.kind} {self.sheet.title}!{self.ref}: {', '.join(names)}>"


class Regions(dict[str, Region]):
    """The regions of a workbook (or of one sheet) by name, in sheet order."""

    @override
    def __getitem__(self, name: str) -> Region:
        """The region of that name; a KeyError naming the regions there are."""
        try:
            return super().__getitem__(name)
        except KeyError:
            raise KeyError(f"no region named {name!r}; the regions are {list(self)}") from None

    @override
    def __repr__(self) -> str:
        """One line per region."""
        return "\n".join(repr(r) for r in self.values()) or "<no regions>"


def regions_of(workbook: Writable, worksheet: object = None) -> Regions:
    """The regions of a workbook (or of one sheet) by name."""
    book = _backend.Book(workbook.to_bytes())
    found = Regions()
    for data in book.regions():
        region = Region(workbook, data, book)
        if worksheet is None or region.sheet is worksheet:
            found[region.name] = region
    return found


class Evaluation(dict[str, pl.DataFrame]):
    """The regions of a workbook as dataframes after a calculation, by name.

    `not_computed` lists what the engine could not calculate, as (reason, cells).
    """

    not_computed: list[tuple[str, int]]

    def __init__(self) -> None:
        """Empty, nothing left out."""
        super().__init__()
        self.not_computed = []


def evaluate(workbook: Writable, frames: dict[str, pl.DataFrame] | None = None) -> Evaluation:
    """The regions as frames after putting `frames` into their cells and calculating."""
    book = _backend.Book(workbook.to_bytes())
    for name, frame in (frames or {}).items():
        book.write(name, frame)
    _cells, _computed, not_computed = book.calculate()
    out = Evaluation()
    for data in book.regions():
        out[data["name"]] = book.region_frame(data["name"])
    out.not_computed = list(not_computed)
    return out


def polars_code(workbook: Writable, path: str = "workbook.xlsx", accuracy: str = "auto") -> object:
    """The workbook as a Polars program in Python (xlframes stage 6)."""
    return _backend.Book(workbook.to_bytes()).polars_program(path, accuracy == "exact", [])
