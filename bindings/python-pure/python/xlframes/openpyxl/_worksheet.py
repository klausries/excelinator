# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's classes share their private state, as those of xlcells do)
"""A worksheet of the facade: its cells, merged ranges, layout, printing and the things on it."""

from __future__ import annotations

import re
from collections.abc import Iterable, Iterator
from typing import TYPE_CHECKING, cast, overload

import polars as pl
from typing_extensions import override

from xlframes.openpyxl import _frames, _regions
from xlframes.openpyxl._cell import Cell, CellValue, MergedCellRange, MergedCells
from xlframes.openpyxl._look import Look
from xlframes.openpyxl._objects import (
    ArrayFormula,
    DataValidation,
    DataValidations,
    DefinedNames,
    Hyperlink,
    Image,
    LoadedChart,
)
from xlframes.openpyxl._serial import Element
from xlframes.openpyxl.chart import _Chart
from xlframes.openpyxl.formatting.formatting import ConditionalFormattingList
from xlframes.openpyxl.formula.translate import Translator
from xlframes.openpyxl.utils import (
    absolute_coordinate,
    column_index_from_string,
    coordinate_to_tuple,
    get_column_letter,
    quote_sheetname,
    range_boundaries,
)
from xlframes.openpyxl.utils.cell import full_bounds
from xlframes.openpyxl.worksheet.cell_range import CellRange
from xlframes.openpyxl.worksheet.dimensions import (
    ColumnDimension,
    DimensionHolder,
    RowDimension,
    SheetFormatProperties,
)
from xlframes.openpyxl.worksheet.filters import AutoFilter
from xlframes.openpyxl.worksheet.header_footer import HeaderFooter, HeaderFooterItem
from xlframes.openpyxl.worksheet.page import PageMargins, PrintOptions, PrintPageSetup
from xlframes.openpyxl.worksheet.pagebreak import ColBreak, RowBreak
from xlframes.openpyxl.worksheet.properties import WorksheetProperties
from xlframes.openpyxl.worksheet.protection import SheetProtection
from xlframes.openpyxl.worksheet.table import Table, TableList
from xlframes.openpyxl.worksheet.views import Pane, Selection, SheetView, SheetViewList

if TYPE_CHECKING:
    _Slice = slice[object, object, object]
else:
    _Slice = slice  # not subscriptable at run time before Python 3.14

__all__ = ["Drawing", "Worksheet"]

#: A picture or chart on a sheet.
Drawing = Image | LoadedChart | _Chart
#: A row (or column) of cells, or of their values.
Row = tuple[Cell, ...]
_PRINT_AREA = re.compile(r"^\$?[A-Za-z]{1,3}\$?\d+(:\$?[A-Za-z]{1,3}\$?\d+)?$")
_ROWS = re.compile(r"^\$?\d+:\$?\d+$")
_COLS = re.compile(r"^\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}$")
_MOST_MERGED_CELLS = 1000000


def split_refs(text: str) -> list[str]:
    """The references of a union `'A, B'!$A$1,Sheet!$B$2`, quotes respected."""
    out: list[str] = []
    buf: list[str] = []
    quoted = False
    for ch in text:
        if ch == "'":
            quoted = not quoted
        if ch == "," and not quoted:
            out.append("".join(buf))
            buf = []
        else:
            buf.append(ch)
    out.append("".join(buf))
    return out


def reads_as_cell(name: str | None) -> bool:
    """Whether a name reads as a cell or in R1C1 notation, which Excel refuses as a name."""
    m = re.fullmatch(r"([A-Za-z]{1,3})(\d+)", name or "")
    if m and column_index_from_string(m.group(1).upper()) <= 16384 and 1 <= int(m.group(2)) <= 1048576:
        return True
    return bool(re.fullmatch(r"[RrCc]|[Rr]\d*[Cc]\d*|[Rr]\d+|[Cc]\d+", name or ""))


class Worksheet:
    """A sheet: cells by coordinate, merged ranges, layout, printing, and what lies on it."""

    def __init__(self, parent: Workbook, title: str) -> None:
        """An empty sheet of `parent`."""
        self.parent = parent
        self.title = title
        self._cells: dict[tuple[int, int], Cell] = {}
        self.merged_cells = MergedCells()
        self.column_dimensions: DimensionHolder[str, ColumnDimension] = DimensionHolder(
            self, default_factory=ColumnDimension
        )
        self.row_dimensions: DimensionHolder[int, RowDimension] = DimensionHolder(self, default_factory=RowDimension)
        self.auto_filter = AutoFilter()
        self.data_validations = DataValidations()
        self.conditional_formatting = ConditionalFormattingList()
        self.defined_names = DefinedNames()
        self._images: list[Image] = []
        self._charts: list[LoadedChart | _Chart] = []
        #: Pictures and charts in the order of the file.
        self._drawing_order: list[Drawing] | None = None
        #: Hyperlinks on ranges, kept as loaded.
        self._range_links: list[Hyperlink] = []
        self.sheet_properties = WorksheetProperties()
        self.views = SheetViewList()
        self.sheet_format = SheetFormatProperties()
        self.protection = SheetProtection()
        self.print_options = PrintOptions()
        self.page_margins = PageMargins()
        self.page_setup = PrintPageSetup(worksheet=self)
        self.HeaderFooter = HeaderFooter()
        self.row_breaks = RowBreak()
        self.col_breaks = ColBreak()
        self._print_area: list[str] | None = None
        self._print_rows: str | None = None
        self._print_cols: str | None = None
        #: Element name -> (XML as read or None, XML of the objects right after loading).
        self._loaded_extra: dict[str, tuple[str | None, str]] = {}
        #: Reserved name -> (text as read, order, text right after loading).
        self._loaded_print: dict[str, tuple[str, int, str | None]] = {}
        self._tables = TableList()
        #: (element name, XML) as read, of the elements no object here stands for.
        self._other_extra: list[tuple[str, str]] = []
        self._kind = 0
        #: Position in the file this sheet was loaded from.
        self._origin: int | None = None
        self._current_row = 0
        self._freeze_loaded: str | None = None
        #: The extent the file states (`<dimension>`): (min_col, min_row, max_col, max_row).
        self._file_dimension: tuple[int, int, int, int] | None = None
        self.sheet_state = "visible"

    # --- looks and frames (not in openpyxl) ------------------------------------
    def looks(self, cells: str | Iterable[str]) -> dict[str, Look]:
        """The looks of cells by coordinate.

        A range such as `"A1:C10"`, `"A:C"` or `"2:4"`, or coordinates; worked out together,
        which is much cheaper than cell by cell.
        """
        return self.parent.looker().looks(self, cells)

    @property
    def regions(self) -> _regions.Regions:
        """The tables, groups of single cells and blocks of this sheet by name (not in openpyxl)."""
        return self.parent._regions_of(self)

    def to_polars(self, cell_range: str | None = None, *, header: bool = True) -> pl.DataFrame:
        """The sheet, or a range of it (`"A1:F40"`, `"A:C"`, `"2:9"`), as a Polars DataFrame (not in openpyxl).

        One data type per column: whole numbers Int64, other numbers Float64, booleans, dates,
        times, text; a column of mixed kinds is text; empty cells and errors are null. With
        `header` the first row names the columns. Without a range: the block of cells that
        hold something.
        """
        return _frames.as_polars(_frames.sheet_frame(self, cell_range, header))

    def to_arrow(self, cell_range: str | None = None, *, header: bool = True) -> object:
        """As `to_polars`, as a pyarrow Table (not in openpyxl; needs pyarrow)."""
        return _frames.as_arrow(_frames.sheet_frame(self, cell_range, header))

    # --- views, printing, protection -----------------------------------------
    @property
    def sheet_view(self) -> SheetView:
        """The first view of the sheet."""
        return self.views.sheetView[0]

    @property
    def show_gridlines(self) -> bool | None:
        """Whether grid lines show."""
        return self.sheet_view.showGridLines

    @property
    def active_cell(self) -> str | None:
        """The active cell of the view."""
        return self.sheet_view.selection[0].activeCell if self.sheet_view.selection else None

    @property
    def selected_cell(self) -> str | None:
        """The selected range of the view."""
        return self.sheet_view.selection[0].sqref if self.sheet_view.selection else None

    @property
    def freeze_panes(self) -> str | None:
        """The top-left cell of the part that scrolls; None without frozen panes."""
        pane = self.sheet_view.pane
        return pane.topLeftCell if pane is not None else None

    @freeze_panes.setter
    def freeze_panes(self, cell: str | Cell | None) -> None:
        """Freeze the rows above and the columns left of `cell` ("B2", a cell, None)."""
        if cell is not None and not isinstance(cell, str):
            cell = cell.coordinate
        view = self.sheet_view
        if not cell or cell == "A1":
            view.pane = None
            return
        row, column = coordinate_to_tuple(cell)
        if row > 1 and column > 1:
            where = "bottomRight"
        elif row > 1:
            where = "bottomLeft"
        else:
            where = "topRight"
        view.pane = Pane(
            xSplit=column - 1 if column > 1 else None, ySplit=row - 1 if row > 1 else None, topLeftCell=cell,
            activePane=where, state="frozen",
        )  # fmt: skip
        current = view.selection[-1] if view.selection else Selection()
        current.pane = where
        first = (
            [
                Selection(pane="topRight", activeCell=None, sqref=None),
                Selection(pane="bottomLeft", activeCell=None, sqref=None),
            ]
            if where == "bottomRight"
            else []
        )
        view.selection = [*first, current]

    @property
    def oddHeader(self) -> HeaderFooterItem:
        """The header of odd pages."""
        return self.HeaderFooter.oddHeader

    @oddHeader.setter
    def oddHeader(self, value: HeaderFooterItem) -> None:
        self.HeaderFooter.oddHeader = value

    @property
    def oddFooter(self) -> HeaderFooterItem:
        """The footer of odd pages."""
        return self.HeaderFooter.oddFooter

    @oddFooter.setter
    def oddFooter(self, value: HeaderFooterItem) -> None:
        self.HeaderFooter.oddFooter = value

    @property
    def evenHeader(self) -> HeaderFooterItem:
        """The header of even pages."""
        return self.HeaderFooter.evenHeader

    @evenHeader.setter
    def evenHeader(self, value: HeaderFooterItem) -> None:
        self.HeaderFooter.evenHeader = value

    @property
    def evenFooter(self) -> HeaderFooterItem:
        """The footer of even pages."""
        return self.HeaderFooter.evenFooter

    @evenFooter.setter
    def evenFooter(self, value: HeaderFooterItem) -> None:
        self.HeaderFooter.evenFooter = value

    @property
    def firstHeader(self) -> HeaderFooterItem:
        """The header of the first page."""
        return self.HeaderFooter.firstHeader

    @firstHeader.setter
    def firstHeader(self, value: HeaderFooterItem) -> None:
        self.HeaderFooter.firstHeader = value

    @property
    def firstFooter(self) -> HeaderFooterItem:
        """The footer of the first page."""
        return self.HeaderFooter.firstFooter

    @firstFooter.setter
    def firstFooter(self, value: HeaderFooterItem) -> None:
        self.HeaderFooter.firstFooter = value

    @property
    def page_breaks(self) -> tuple[RowBreak, ColBreak]:
        """The row and column page breaks."""
        return (self.row_breaks, self.col_breaks)

    def set_printer_settings(self, paper_size: int | None, orientation: str | None) -> None:
        """Paper size (an Excel number, 9 is A4) and orientation ("portrait", "landscape")."""
        self.page_setup.paperSize = paper_size
        self.page_setup.orientation = orientation

    def _sheet_ref(self, ref: str) -> str:
        return f"{quote_sheetname(self.title)}!{ref}"

    @property
    def print_area(self) -> str | None:
        """The print area as a reference with the sheet name; None without one."""
        if not self._print_area:
            return None
        return ",".join(self._sheet_ref(absolute_coordinate(r)) for r in self._print_area)

    @print_area.setter
    def print_area(self, value: str | Iterable[str] | None) -> None:
        if value is None:
            self._print_area = None
            return
        parts = value.split(",") if isinstance(value, str) else value
        self._print_area = [v.split("!")[-1].replace("$", "") for v in parts]

    @property
    def print_title_rows(self) -> str | None:
        """The rows printed on every page (`$1:$3`)."""
        return self._print_rows

    @print_title_rows.setter
    def print_title_rows(self, value: str | None) -> None:
        if value is not None and not _ROWS.match(value):
            raise ValueError("Print title rows must be the form 1:3")
        self._print_rows = None if value is None else ":".join("$" + p.replace("$", "") for p in value.split(":"))

    @property
    def print_title_cols(self) -> str | None:
        """The columns printed on every page (`$A:$C`)."""
        return self._print_cols

    @print_title_cols.setter
    def print_title_cols(self, value: str | None) -> None:
        if value is not None and not _COLS.match(value):
            raise ValueError("Print title columns must be the form A:C")
        self._print_cols = (
            None if value is None else ":".join("$" + p.replace("$", "").upper() for p in value.split(":"))
        )

    @property
    def print_titles(self) -> str | None:
        """The print title rows and columns as a reference with the sheet name."""
        parts = [self._sheet_ref(t) for t in (self._print_rows, self._print_cols) if t]
        return ",".join(parts) if parts else None

    def _read_print_name(self, name: str, value: str) -> bool:
        """Take a reserved print name as read; False if it is not of a form we know."""
        parts = [p.strip() for p in split_refs(value)]
        refs = [p.split("!")[-1] for p in parts]
        if name == "_xlnm.Print_Area":
            if not all(_PRINT_AREA.match(r) for r in refs):
                return False
            self._print_area = [r.replace("$", "") for r in refs]
            return True
        rows = [r for r in refs if _ROWS.match(r)]
        cols = [r for r in refs if _COLS.match(r)]
        if len(rows) + len(cols) != len(refs) or len(rows) > 1 or len(cols) > 1:
            return False
        self._print_rows = rows[0] if rows else None
        self._print_cols = cols[0] if cols else None
        return True

    def _extra_objects(self) -> tuple[tuple[str, Element], ...]:
        return (
            ("sheetPr", self.sheet_properties), ("sheetViews", self.views), ("sheetFormatPr", self.sheet_format),
            ("sheetProtection", self.protection), ("printOptions", self.print_options),
            ("pageMargins", self.page_margins), ("pageSetup", self.page_setup), ("headerFooter", self.HeaderFooter),
            ("rowBreaks", self.row_breaks), ("colBreaks", self.col_breaks), ("autoFilter", self.auto_filter),
        )  # fmt: skip

    def _print_names(self) -> list[tuple[str, str]]:
        """The reserved names for print area and titles: (name, text)."""
        out: list[tuple[str, str]] = []
        titles = self.print_titles
        if titles:
            out.append(("_xlnm.Print_Titles", titles))
        area = self.print_area
        if area:
            out.append(("_xlnm.Print_Area", area))
        return out

    # --- single cells -------------------------------------------------------
    def cell(self, row: int, column: int, value: object = None) -> Cell:
        """The cell at `row` and `column` (from 1); with `value`, set to it."""
        if row < 1 or column < 1:
            raise ValueError("Row or column values must be at least 1")
        cell = self._cells.get((row, column))
        if cell is None:
            cell = self._cells[(row, column)] = Cell(self, row, column)
            self._current_row = max(self._current_row, row)
        if value is not None:
            cell.value = value
        return cell

    @overload
    def __getitem__(self, key: int) -> Row: ...
    @overload
    def __getitem__(self, key: str | _Slice) -> Cell | Row | tuple[Row, ...]: ...
    def __getitem__(self, key: str | int | _Slice) -> Cell | Row | tuple[Row, ...]:
        """A cell, range, column or row, as openpyxl gives them.

        A cell (`"A1"`), a range (`"A1:B2"`), a column (`"A"`, `"A:C"`) or a row (`5`, `"5"`,
        `"2:4"`, `2:4`).
        """
        return cast("Cell | Row | tuple[Row, ...]", self._item(key))

    def _item(self, key: str | int | _Slice) -> object:
        """What `ws[key]` gives (read-only sheets give their own cells)."""
        if isinstance(key, slice):
            if not all([key.start, key.stop]):
                raise IndexError(f"{key} is not a valid coordinate or range")
            key = f"{key.start}:{key.stop}"
        if isinstance(key, int):
            key = str(key)
        min_col, min_row, max_col, max_row = range_boundaries(key)
        if not any([min_col, min_row, max_col, max_row]):
            raise IndexError(f"{key} is not a valid coordinate or range")
        if min_row is None or max_row is None:
            cols: tuple[object, ...] = tuple(self.iter_cols(min_col, max_col))
            return cols[0] if min_col == max_col else cols
        if min_col is None or max_col is None:
            rows: tuple[object, ...] = tuple(self.iter_rows(min_row=min_row, max_col=self.max_column, max_row=max_row))
            return rows[0] if min_row == max_row else rows
        if ":" not in key:
            return self.cell(min_row, min_col)
        return tuple(self.iter_rows(min_row=min_row, min_col=min_col, max_row=max_row, max_col=max_col))

    def __setitem__(self, key: str, value: object) -> None:
        """Set the value of a cell."""
        cell = self[key]
        if not isinstance(cell, Cell):
            raise TypeError(f"{key} is not a single cell")
        cell.value = value

    def __delitem__(self, key: str) -> None:
        """Remove a cell."""
        self._cells.pop(coordinate_to_tuple(key), None)

    # --- extent ------------------------------------------------------------
    @property
    def min_row(self) -> int:
        """The first row with a cell; 1 for an empty sheet."""
        return min((r for r, _ in self._cells), default=1)

    @property
    def max_row(self) -> int:
        """The last row with a cell; 1 for an empty sheet."""
        return max((r for r, _ in self._cells), default=1)

    @property
    def min_column(self) -> int:
        """The first column with a cell; 1 for an empty sheet."""
        return min((c for _, c in self._cells), default=1)

    @property
    def max_column(self) -> int:
        """The last column with a cell; 1 for an empty sheet."""
        return max((c for _, c in self._cells), default=1)

    @property
    def dimensions(self) -> str:
        """The range of the cells (`A1:C10`)."""
        first, last = get_column_letter(self.min_column), get_column_letter(self.max_column)
        return f"{first}{self.min_row}:{last}{self.max_row}"

    def calculate_dimension(self) -> str:
        """As `dimensions`."""
        return self.dimensions

    # --- iteration ---------------------------------------------------------
    @overload
    def iter_rows(
        self, min_row: int | None = None, max_row: int | None = None, min_col: int | None = None,
        max_col: int | None = None, *, values_only: bool,
    ) -> Iterator[tuple[object, ...]]: ...  # fmt: skip
    @overload
    def iter_rows(
        self, min_row: int | None = None, max_row: int | None = None, min_col: int | None = None,
        max_col: int | None = None,
    ) -> Iterator[Row]: ...  # fmt: skip
    def iter_rows(
        self,
        min_row: int | None = None,
        max_row: int | None = None,
        min_col: int | None = None,
        max_col: int | None = None,
        values_only: bool = False,
    ) -> Iterator[tuple[object, ...]] | Iterator[Row]:
        """The rows of a range of cells (default: all), as cells or (`values_only`) values."""
        if values_only:
            return self._row_values(min_row, max_row, min_col, max_col)
        return self._row_cells(min_row, max_row, min_col, max_col)

    def _row_cells(
        self, min_row: int | None, max_row: int | None, min_col: int | None, max_col: int | None
    ) -> Iterator[Row]:
        if not self._cells and all(v is None for v in (min_row, max_row, min_col, max_col)):
            return
        first_row, last_row = min_row or 1, max_row or self.max_row
        first_col, last_col = min_col or 1, max_col or self.max_column
        for r in range(first_row, last_row + 1):
            yield tuple(self.cell(r, c) for c in range(first_col, last_col + 1))

    def _row_values(
        self, min_row: int | None, max_row: int | None, min_col: int | None, max_col: int | None
    ) -> Iterator[tuple[CellValue, ...]]:
        if not self._cells and all(v is None for v in (min_row, max_row, min_col, max_col)):
            return
        first_row, last_row = min_row or 1, max_row or self.max_row
        first_col, last_col = min_col or 1, max_col or self.max_column
        get = self._cells.get
        for r in range(first_row, last_row + 1):
            found = [get((r, c)) for c in range(first_col, last_col + 1)]
            yield tuple(None if c is None else c.value for c in found)

    @overload
    def iter_cols(
        self, min_col: int | None = None, max_col: int | None = None, min_row: int | None = None,
        max_row: int | None = None, *, values_only: bool,
    ) -> Iterator[tuple[object, ...]]: ...  # fmt: skip
    @overload
    def iter_cols(
        self, min_col: int | None = None, max_col: int | None = None, min_row: int | None = None,
        max_row: int | None = None,
    ) -> Iterator[Row]: ...  # fmt: skip
    def iter_cols(
        self,
        min_col: int | None = None,
        max_col: int | None = None,
        min_row: int | None = None,
        max_row: int | None = None,
        values_only: bool = False,
    ) -> Iterator[tuple[object, ...]] | Iterator[Row]:
        """The columns of a range of cells (default: all), as cells or (`values_only`) values."""
        columns = self._col_cells(min_col, max_col, min_row, max_row)
        if values_only:
            return (tuple(x.value for x in column) for column in columns)
        return columns

    def _col_cells(
        self, min_col: int | None, max_col: int | None, min_row: int | None, max_row: int | None
    ) -> Iterator[Row]:
        if not self._cells and all(v is None for v in (min_row, max_row, min_col, max_col)):
            return
        first_row, last_row = min_row or 1, max_row or self.max_row
        first_col, last_col = min_col or 1, max_col or self.max_column
        for c in range(first_col, last_col + 1):
            yield tuple(self.cell(r, c) for r in range(first_row, last_row + 1))

    @property
    def rows(self) -> Iterator[Row]:
        """All rows of cells."""
        return self.iter_rows()

    @property
    def columns(self) -> Iterator[Row]:
        """All columns of cells."""
        return self.iter_cols()

    @property
    def values(self) -> Iterator[tuple[object, ...]]:
        """All rows of values."""
        return self.iter_rows(values_only=True)

    def __iter__(self) -> Iterator[Row]:
        """All rows of cells."""
        return self.iter_rows()

    def append(self, iterable: object) -> None:
        """Add a row below the last one written; a dict maps columns to values."""
        row = self._current_row + 1
        if isinstance(iterable, dict):
            for key, value in cast("dict[object, object]", iterable).items():
                column = column_index_from_string(key) if isinstance(key, str) else int(str(key))
                self.cell(row, column).value = value
        else:
            if isinstance(iterable, (str, bytes)) or not isinstance(iterable, Iterable):
                raise TypeError(
                    "Value must be a list, tuple, range or generator, or a dict. Supplied value is "
                    + str(type(iterable))
                )
            for offset, value in enumerate(cast("Iterable[object]", iterable)):
                cell = self.cell(row, offset + 1)
                if value is not None:
                    cell.value = value.value if isinstance(value, Cell) else value
        self._current_row = row

    # --- layout ------------------------------------------------------------
    def merge_cells(
        self,
        range_string: str | None = None,
        start_row: int | None = None,
        start_column: int | None = None,
        end_row: int | None = None,
        end_column: int | None = None,
    ) -> None:
        """Merge a range (`"A1:C2"`, or by its first and last row and column)."""
        merged = MergedCellRange(*self._bounds(range_string, start_row, start_column, end_row, end_column))
        if merged not in self.merged_cells.ranges:
            self.merged_cells.ranges.append(merged)
        self._fill_merged(merged, clear=True)

    @staticmethod
    def _bounds(
        range_string: str | None, start_row: int | None, start_column: int | None, end_row: int | None,
        end_column: int | None,
    ) -> tuple[int, int, int, int]:  # fmt: skip
        if range_string is not None:
            return full_bounds(range_string)
        if start_row is None or start_column is None or end_row is None or end_column is None:
            raise TypeError("a range needs its first and last row and column")
        return start_column, start_row, end_column, end_row

    def _fill_merged(self, merged: CellRange, *, clear: bool) -> None:
        """As in openpyxl, every cell of a merged range exists and only the top-left one keeps its value."""
        if (merged.max_row - merged.min_row + 1) * (merged.max_col - merged.min_col + 1) > _MOST_MERGED_CELLS:
            return
        for r in range(merged.min_row, merged.max_row + 1):
            for c in range(merged.min_col, merged.max_col + 1):
                cell = self.cell(r, c)
                if clear and (r, c) != (merged.min_row, merged.min_col):
                    cell.value = None

    def add_image(self, img: Image, anchor: str | None = None) -> None:
        """Place a picture (at `anchor`, a cell)."""
        if anchor is not None:
            img.anchor = anchor
        self._images.append(img)

    def add_chart(self, chart: _Chart | LoadedChart, anchor: str | None = None) -> None:
        """Place a chart (at `anchor`, a cell)."""
        if anchor is not None:
            chart.anchor = anchor
        self._charts.append(chart)

    def _drawings(self) -> list[Drawing]:
        """Pictures and charts: those from the file in their order, then new ones."""
        items: list[Drawing] = [*self._images, *self._charts]
        first = [d for d in (self._drawing_order or []) if any(d is i for i in items)]
        return first + [i for i in items if not any(i is d for d in first)]

    def add_data_validation(self, data_validation: DataValidation) -> None:
        """Add a data validation."""
        self.data_validations.dataValidation.append(data_validation)

    @property
    def merged_cell_ranges(self) -> list[MergedCellRange]:
        """The merged ranges."""
        return list(self.merged_cells.ranges)

    @property
    def array_formulae(self) -> dict[str, str]:
        """Ranges of array formulas by their first cell."""
        return {c.coordinate: c._value.ref for c in self._cells.values() if isinstance(c._value, ArrayFormula)}

    @property
    def tables(self) -> TableList:
        """The tables of the sheet by name."""
        return self._tables

    def add_table(self, table: Table) -> None:
        """Add a table.

        Its name must not be taken by another table or a defined name, nor read as a cell
        (`T1`, `ABC12`) or in R1C1 notation (`R`, `C`, `R1C1`): Excel repairs a file with
        such a table name (openpyxl writes it nevertheless).
        """
        if reads_as_cell(table.name):
            raise ValueError(
                f"Table name {table.name!r} reads as a cell reference, which Excel does not allow; "
                f"use another name (e.g. {table.name!r} + 'Table')"
            )
        if self.parent._duplicate_name(table.name or ""):
            raise ValueError(f"Table with name {table.name} already exists")
        self._tables.add(table)

    # --- moving cells ---------------------------------------------------------
    # As in openpyxl: only cells move (formulas, merged ranges, row heights and column
    # widths stay), and the cells of the area involved come into being, empty ones too.
    def _move_cell(self, row: int, column: int, row_offset: int, col_offset: int, translate: bool = False) -> None:
        cell = self.cell(row, column)
        del self._cells[(row, column)]
        cell.row, cell.column = row + row_offset, column + col_offset
        cell._dirty = True
        self._cells[(cell.row, cell.column)] = cell
        if cell._hyperlink is not None:
            cell._hyperlink.ref = cell.coordinate
        if translate and cell.data_type == "f":
            if isinstance(cell._value, ArrayFormula):
                ref = CellRange(cell._value.ref)
                ref.shift(col_offset, row_offset)
                moved = Translator(cell._value.text or "", "A1").translate_formula(
                    row_delta=row_offset, col_delta=col_offset
                )
                cell._value = ArrayFormula(ref.coord, moved)
            else:
                cell._value = Translator(cast("str", cell._value), "A1").translate_formula(
                    row_delta=row_offset, col_delta=col_offset
                )

    def _move_cells(
        self, min_row: int | None = None, min_col: int | None = None, offset: int = 0, row_or_col: str = "row"
    ) -> None:
        """Move every cell from `min_row` (or `min_col`) on by `offset` rows (columns)."""
        key = 0 if row_or_col == "row" else 1
        if key == 0:
            list(self.iter_rows(min_row=min_row))
        else:
            list(self.iter_cols(min_col=min_col))
        for row, column in sorted(self._cells, key=lambda k: k[key], reverse=offset > 0):
            if (min_row and row < min_row) or (min_col and column < min_col):
                continue
            self._move_cell(row, column, offset if key == 0 else 0, offset if key == 1 else 0)

    def insert_rows(self, idx: int, amount: int = 1) -> None:
        """Insert `amount` empty rows before row `idx`."""
        self._move_cells(min_row=idx, offset=amount, row_or_col="row")
        self._current_row = self.max_row

    def insert_cols(self, idx: int, amount: int = 1) -> None:
        """Insert `amount` empty columns before column `idx`."""
        self._move_cells(min_col=idx, offset=amount, row_or_col="column")

    def delete_rows(self, idx: int, amount: int = 1) -> None:
        """Remove `amount` rows from row `idx` on; the rows below move up."""
        gutter = range(max(self.max_row + 1 - amount, idx), min(idx + amount, self.max_row) + 1)
        self._move_cells(min_row=idx + amount, offset=-amount, row_or_col="row")
        first, last = self.min_column, self.max_column
        for row in gutter:
            for col in range(first, last + 1):
                self._cells.pop((row, col), None)
        self._current_row = self.max_row if self._cells else 0

    def delete_cols(self, idx: int, amount: int = 1) -> None:
        """Remove `amount` columns from column `idx` on; the columns right of them move left."""
        gutter = range(max(self.max_column + 1 - amount, idx), min(idx + amount, self.max_column) + 1)
        self._move_cells(min_col=idx + amount, offset=-amount, row_or_col="column")
        first, last = self.min_row, self.max_row
        for col in gutter:
            for row in range(first, last + 1):
                self._cells.pop((row, col), None)

    def move_range(self, cell_range: str | CellRange, rows: int = 0, cols: int = 0, translate: bool = False) -> None:
        """Move the cells of a range by `rows` and `cols`, overwriting the cells there.

        With `translate`, the relative references of formulas move along.
        """
        if isinstance(cell_range, str):
            cell_range = CellRange(cell_range)
        if not isinstance(cell_range, CellRange):  # pyright: ignore[reportUnnecessaryIsInstance] - callers without types
            raise ValueError("Only CellRange objects can be moved")  # noqa: TRY004  # pragma: no cover - beartype refuses it before; kept for callers without it
        if not rows and not cols:
            return
        lines = sorted(cell_range.rows, reverse=rows > 0) if rows else sorted(cell_range.cols, reverse=cols > 0)
        for line in lines:
            for row, col in line:
                self._move_cell(row, col, rows, cols, translate)
        cell_range.shift(row_shift=rows, col_shift=cols)

    def unmerge_cells(
        self,
        range_string: str | None = None,
        start_row: int | None = None,
        start_column: int | None = None,
        end_row: int | None = None,
        end_column: int | None = None,
    ) -> None:
        """Split a merged range again."""
        bounds = self._bounds(range_string, start_row, start_column, end_row, end_column)
        self.merged_cells.ranges.remove(MergedCellRange(*bounds))

    @override
    def __repr__(self) -> str:
        """`<Worksheet "Sheet">`."""
        return f'<Worksheet "{self.title}">'


from xlframes.openpyxl._workbook import Workbook  # noqa: E402 - the workbook module imports this one
