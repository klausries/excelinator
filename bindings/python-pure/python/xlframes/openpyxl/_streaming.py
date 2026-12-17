# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's classes share their private state, as those of xlcells do)
"""Read-only and write-only workbooks, as openpyxl's `load_workbook(read_only=True)` and `Workbook(write_only=True)`.

The facade holds a whole workbook in memory as columns in either case (compact enough for
large files); these classes give the behaviour of openpyxl's streaming worksheets: read-only
cells that refuse new values and fill gaps with `EMPTY_CELL`, and write-only sheets that take
whole rows with `append` and can be saved once.
"""

from __future__ import annotations

import inspect
from collections.abc import Iterable, Iterator
from typing import ClassVar, cast

from typing_extensions import override

from xlframes.openpyxl._cell import Cell
from xlframes.openpyxl._spec import is_date_format
from xlframes.openpyxl._styles import Alignment, Border, Fill, Font, Protection
from xlframes.openpyxl._worksheet import Worksheet
from xlframes.openpyxl.utils.cell import get_column_letter
from xlframes.openpyxl.utils.exceptions import ReadOnlyWorkbookException, WorkbookAlreadySaved

__all__ = [
    "EMPTY_CELL", "EmptyCell", "ReadOnlyCell", "ReadOnlyWorksheet", "WriteOnlyCell", "WriteOnlyWorksheet",
    "check_writable", "make_read_only", "make_write_only",
]  # fmt: skip

_COMPARED = ("parent", "row", "column", "_value", "data_type", "_style_id")
_HIDDEN = frozenset({
    "cell", "iter_rows", "iter_cols", "rows", "columns", "values", "insert_rows", "delete_rows", "insert_cols",
    "delete_cols", "move_range", "merge_cells", "unmerge_cells",
})  # fmt: skip
_SAVED = "Workbook has already been saved and cannot be modified or saved anymore."


class ReadOnlyCell:
    """A cell of a read-only sheet: value, type and format, nothing to change."""

    __slots__ = ("_cell", "_style_id", "_value", "column", "data_type", "parent", "row")

    def __init__(
        self,
        sheet: Worksheet,
        row: int,
        column: int,
        value: object,
        data_type: str = "n",
        style_id: int = 0,
        _cell: Cell | None = None,
    ) -> None:
        """A cell of `sheet` with its value; `_cell` is the cell it shows."""
        self.parent = sheet
        self._value: object = None
        self.row = row
        self.column = column
        self.data_type = data_type
        self.value = value
        self._style_id = style_id
        self._cell = _cell

    @override
    def __eq__(self, other: object) -> bool | None:  # type: ignore[override]  # openpyxl's: True or None
        """True when place, value, type and format are the same; None otherwise (as openpyxl)."""
        return all(getattr(self, a) == getattr(other, a, None) for a in _COMPARED) or None

    @override
    def __ne__(self, other: object) -> bool:
        """Not equal."""
        return not self.__eq__(other)

    __hash__ = None  # type: ignore[assignment]  # compared by value, as in openpyxl

    @override
    def __repr__(self) -> str:
        """`<ReadOnlyCell 'Sheet'.A1>`."""
        return f"<ReadOnlyCell {self.parent.title!r}.{self.coordinate}>"

    @property
    def coordinate(self) -> str:
        """`A1`."""
        return f"{get_column_letter(self.column)}{self.row}"

    @property
    def column_letter(self) -> str:
        """The letters of the column."""
        return get_column_letter(self.column)

    @property
    def has_style(self) -> bool:
        """Whether the cell has a format other than the first."""
        return self._style_id != 0

    def _source(self) -> Cell:
        if self._cell is None:
            raise AttributeError("a read-only cell made without a cell has no format")
        return self._cell

    @property
    def number_format(self) -> str:
        """The number format."""
        return self._source().number_format

    @property
    def font(self) -> Font:
        """The font."""
        return self._source().font

    @property
    def fill(self) -> Fill:
        """The fill."""
        return self._source().fill

    @property
    def border(self) -> Border:
        """The border."""
        return self._source().border

    @property
    def alignment(self) -> Alignment:
        """The alignment."""
        return self._source().alignment

    @property
    def protection(self) -> Protection:
        """The protection."""
        return self._source().protection

    @property
    def is_date(self) -> bool:
        """A date value, or a number with a date format."""
        return self.data_type == "d" or (self.data_type == "n" and is_date_format(self.number_format))

    @property
    def internal_value(self) -> object:
        """The value."""
        return self._value

    @property
    def value(self) -> object:
        """The value; it can be set only while there is none."""
        return self._value

    @value.setter
    def value(self, value: object) -> None:
        if self._value is not None:
            raise AttributeError("Cell is read only")
        self._value = value


class EmptyCell:
    """A cell a read-only sheet does not have."""

    __slots__ = ()
    value: ClassVar[None] = None
    is_date: ClassVar[bool] = False
    font: ClassVar[None] = None
    border: ClassVar[None] = None
    fill: ClassVar[None] = None
    number_format: ClassVar[None] = None
    alignment: ClassVar[None] = None
    data_type: ClassVar[str] = "n"

    @override
    def __repr__(self) -> str:
        """`<EmptyCell>`."""
        return "<EmptyCell>"


EMPTY_CELL = EmptyCell()


def _readonly(ws: Worksheet, cell: Cell) -> ReadOnlyCell:
    raw = cell._raw
    return ReadOnlyCell(
        ws, cell.row, cell.column, cell.value, cell.data_type, raw[4] if raw is not None else 0, _cell=cell
    )


class ReadOnlyWorksheet(Worksheet):
    """A sheet of a workbook loaded with `read_only=True`.

    Cells and rows come as `ReadOnlyCell` (gaps as `EMPTY_CELL`, or None with `values_only`),
    and nothing can be set.
    """

    #: The extent worked out by `calculate_dimension(force=True)`; False after `reset_dimensions`.
    _ro_max: tuple[int, int, int, int] | bool | None = None

    # The extent as the file states it (`<dimension>`), as openpyxl reads it; without one
    # the sheet is unsized until calculate_dimension(force=True).
    def _extent(self) -> tuple[int, int, int, int] | None:
        if self._ro_max is False:
            return None
        if isinstance(self._ro_max, tuple):
            return self._ro_max
        return self._file_dimension

    @property
    @override
    def max_row(self) -> int | None:  # type: ignore[override]  # openpyxl's: None for an unsized sheet
        """The last row the file states; None for an unsized sheet."""
        extent = self._extent()
        return extent[3] if extent else None

    @property
    @override
    def max_column(self) -> int | None:  # type: ignore[override]  # openpyxl's: None for an unsized sheet
        """The last column the file states; None for an unsized sheet."""
        extent = self._extent()
        return extent[2] if extent else None

    @property
    @override
    def min_row(self) -> int:
        """The first row the file states; 1 for an unsized sheet."""
        extent = self._extent()
        return extent[1] if extent else 1

    @property
    @override
    def min_column(self) -> int:
        """The first column the file states; 1 for an unsized sheet."""
        extent = self._extent()
        return extent[0] if extent else 1

    @override
    def calculate_dimension(self, force: bool = False) -> str:
        """The range of the sheet; an unsized sheet raises unless `force` works it out from the cells."""
        max_column, max_row = self.max_column, self.max_row
        if not max_column or not max_row:
            if not force:
                raise ValueError("Worksheet is unsized, use calculate_dimension(force=True)")
            cells = self._cells
            self._ro_max = (
                min((c for _, c in cells), default=1), min((r for r, _ in cells), default=1),
                max((c for _, c in cells), default=1), max((r for r, _ in cells), default=1),
            )  # fmt: skip
            max_column, max_row = self._ro_max[2], self._ro_max[3]
        first = get_column_letter(self.min_column)
        return f"{first}{self.min_row}:{get_column_letter(max_column)}{max_row}"

    def reset_dimensions(self) -> None:
        """Forget the extent: rows then end at their last cell."""
        self._ro_max = False

    @override
    def cell(self, row: int, column: int, value: object = None) -> ReadOnlyCell | EmptyCell:  # type: ignore[override]  # openpyxl's read-only cells
        """The cell at `row` and `column`, read-only; `EMPTY_CELL` where the file has none."""
        if row < 1 or column < 1:
            raise ValueError("Row or column values must be at least 1")
        found = self._cells.get((row, column))
        if found is None or found._raw is None:
            if value is not None:
                raise AttributeError("'EmptyCell' object attribute 'value' is read-only")
            return EMPTY_CELL
        cell = _readonly(self, found)
        if value is not None:
            cell.value = value
        return cell

    @override
    def __getitem__(self, key: object) -> object:  # type: ignore[override]  # read-only cells
        """A read-only cell, range, column or row, as openpyxl gives them."""
        return self._item(cast("str", key))

    @override
    def __setitem__(self, key: str, value: object) -> None:
        """Refused: the sheet is read-only."""
        raise TypeError("'ReadOnlyWorksheet' object does not support item assignment")

    @override
    def iter_rows(  # type: ignore[override]  # openpyxl's read-only rows
        self,
        min_row: int | None = None,
        max_row: int | None = None,
        min_col: int | None = None,
        max_col: int | None = None,
        values_only: bool = False,
    ) -> Iterator[tuple[object, ...]]:
        """The rows of the sheet as the file has them, read-only."""
        filler = None if values_only else EMPTY_CELL
        first_col, first_row = min_col or 1, min_row or 1
        last_col = max_col or self.max_column
        wanted_last = max_row or self.max_row
        by_row: dict[int, list[tuple[int, Cell]]] = {}
        for (r, c), cell in self._cells.items():
            if cell._raw is not None:  # cells of the file (not made for a comment or a merged range)
                by_row.setdefault(r, []).append((c, cell))
        # As openpyxl: rows end with the last row the file has (with cells or attributes).
        # (Trailing rows of empty cells without format, which the facade does not keep, are not given.)
        file_last = max([*by_row, *(int(k) for k in self.row_dimensions)], default=0)
        last = min(wanted_last, file_last) if wanted_last is not None else max(by_row, default=0)
        for r in range(first_row, last + 1):
            cells = dict(by_row.get(r, ()))
            if last_col is None:
                if not cells:
                    yield ()
                    continue
                width = max(cells) + 1 - first_col
            else:
                width = last_col + 1 - first_col
            out: list[object] = []
            for c in range(first_col, first_col + width):
                found = cells.get(c)
                if found is None:
                    out.append(filler)
                else:
                    out.append(found.value if values_only else _readonly(self, found))
            yield tuple(out)

    @property
    @override
    def rows(self) -> Iterator[tuple[object, ...]]:  # type: ignore[override]  # read-only cells
        """All rows, read-only."""
        return self.iter_rows()

    @property
    @override
    def values(self) -> Iterator[tuple[object, ...]]:
        """All rows of values."""
        return self.iter_rows(values_only=True)

    @override
    def __iter__(self) -> Iterator[tuple[object, ...]]:  # type: ignore[override]  # read-only cells
        """All rows, read-only."""
        return self.iter_rows()

    @override
    def append(self, iterable: object) -> None:
        """Refused: the sheet is read-only."""
        raise AttributeError("'ReadOnlyWorksheet' object has no attribute 'append'")


def make_read_only(ws: Worksheet) -> ReadOnlyWorksheet:
    """Turn a loaded worksheet into a read-only one."""
    object.__setattr__(ws, "__class__", ReadOnlyWorksheet)
    assert isinstance(ws, ReadOnlyWorksheet)  # noqa: S101 - set just above
    return ws


class WriteOnlyWorksheet(Worksheet):
    """A sheet of a `Workbook(write_only=True)`: rows go in with `append`, and the sheet is saved once."""

    _wo_saved = False

    @override
    def __getattribute__(self, name: str) -> object:
        """The attributes of a sheet, except those for reading and changing cells."""
        if name in _HIDDEN:
            raise AttributeError(f"'WriteOnlyWorksheet' object has no attribute {name!r}")
        return object.__getattribute__(self, name)

    @override
    def __getitem__(self, key: object) -> object:  # type: ignore[override]  # refused on a write-only sheet
        """Refused: a write-only sheet gives no cells."""
        raise TypeError("'WriteOnlyWorksheet' object is not subscriptable")

    @override
    def __setitem__(self, key: str, value: object) -> None:
        """Refused: a write-only sheet takes rows only."""
        raise TypeError("'WriteOnlyWorksheet' object does not support item assignment")

    @property
    def closed(self) -> bool:
        """Whether the sheet was saved."""
        return self._wo_saved

    @override
    def append(self, iterable: object) -> None:
        """Add a row: a list, tuple, range or generator of values or cells.

        (`WriteOnlyCell` for a value with format, comment or link.)
        """
        if self.closed:
            raise WorkbookAlreadySaved(_SAVED)
        if not inspect.isgenerator(iterable) and not isinstance(iterable, (list, tuple, range)):
            raise TypeError(f"Value must be a list, tuple, range or a generator Supplied value is {type(iterable)}")
        index = self._current_row + 1
        row = list(cast("Iterable[object]", iterable))
        for column, value in enumerate(row, 1):
            if value is None:
                continue
            target = Worksheet.cell(self, index, column)
            if isinstance(value, Cell):
                target.value = value.value
                target.number_format, target.font, target.fill = value.number_format, value.font, value.fill
                target.border, target.alignment, target.protection = value.border, value.alignment, value.protection
                target._style_name, target.quotePrefix, target.pivotButton = (
                    value._style_name, value.quotePrefix, value.pivotButton,
                )  # fmt: skip
                target.comment = value.comment
                if value.hyperlink is not None:
                    target.hyperlink = value.hyperlink
            else:
                target.value = value
        self._current_row = index

    def close(self) -> None:
        """Mark the sheet saved; it takes no more rows."""
        if self.closed:
            raise WorkbookAlreadySaved(_SAVED)
        self._wo_saved = True


def make_write_only(ws: Worksheet) -> WriteOnlyWorksheet:
    """Turn a new worksheet into a write-only one."""
    object.__setattr__(ws, "__class__", WriteOnlyWorksheet)
    assert isinstance(ws, WriteOnlyWorksheet)  # noqa: S101 - set just above
    return ws


def WriteOnlyCell(ws: Worksheet | None = None, value: object = None) -> Cell:
    """A cell for `append` on a write-only sheet, with format, comment or link."""
    return Cell(worksheet=ws, row=1, column=1, value=value)


def check_writable(wb: object) -> None:
    """Raise for a read-only workbook."""
    if getattr(wb, "read_only", False):
        raise ReadOnlyWorkbookException("Workbook is read-only")
