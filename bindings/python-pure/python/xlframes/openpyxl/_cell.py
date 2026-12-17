# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's classes share their private state, as those of xlcells do)
"""A cell of the facade, and merged ranges."""

from __future__ import annotations

import datetime as dt
import re
from collections.abc import Iterator
from typing import cast

from typing_extensions import override

from xlframes.openpyxl._look import Look
from xlframes.openpyxl._objects import ArrayFormula, Comment, Hyperlink
from xlframes.openpyxl._rich import CellRichText
from xlframes.openpyxl._spec import (
    FORMAT_DATE_DATETIME,
    FORMAT_DATE_TIME6,
    FORMAT_DATE_TIMEDELTA,
    FORMAT_DATE_YYYYMMDD2,
    FORMAT_GENERAL,
    PLAIN,
    StyleKey,
    is_date_format,
)
from xlframes.openpyxl._styles import Alignment, Border, Fill, Font, Protection
from xlframes.openpyxl.utils import coordinate_to_tuple, get_column_letter
from xlframes.openpyxl.utils.exceptions import IllegalCharacterError
from xlframes.openpyxl.worksheet.cell_range import CellRange

__all__ = ["Cell", "CellValue", "MergedCellRange", "MergedCells", "Raw"]

#: What a cell holds.
CellValue = (
    str | bool | int | float | dt.datetime | dt.date | dt.time | dt.timedelta | ArrayFormula | CellRichText | None
)
#: A cell as read: kind, number, text, formula, style index, array range, float spelling, runs XML, ISO form.
Raw = tuple[int, float, str | None, str | None, int, str | None, bool, str | None, int]

_ILLEGAL = re.compile(r"[\000-\010]|[\013-\014]|[\016-\037]")
_TAKEN = (str, bool, int, float, dt.datetime, dt.date, dt.time, dt.timedelta, ArrayFormula, CellRichText)


def _as_value(value: object) -> CellValue:
    """A value a cell takes: as it is, or a number (Decimal, numpy scalars)."""
    if value is None or isinstance(value, _TAKEN):
        return value
    try:
        return float(cast("float", value))
    except (TypeError, ValueError):
        raise ValueError(f"Cannot convert {value!r} to Excel") from None


class Cell:
    """A cell: value, format, link and comment."""

    __slots__ = (
        "_cached", "_dirty", "_error", "_hyperlink", "_literal", "_raw", "_style_name", "_value", "alignment", "border",
        "column", "comment", "fill", "font", "number_format", "parent", "pivotButton", "protection", "quotePrefix",
        "row",
    )  # fmt: skip

    parent: Worksheet
    row: int
    column: int
    number_format: str
    font: Font
    fill: Fill
    border: Border
    alignment: Alignment
    protection: Protection
    _style_name: str | None
    quotePrefix: bool
    pivotButton: bool
    _hyperlink: Hyperlink | None
    comment: Comment | None
    #: The cell as read (see `Raw`); None for a cell made here.
    _raw: Raw | None
    _dirty: bool
    #: The value of a formula as read or calculated.
    _cached: CellValue
    _error: bool
    #: Text read from a file, even if it starts with "=".
    _literal: bool
    _value: CellValue

    def __init__(self, worksheet: Worksheet | None, row: int, column: int, value: object = None) -> None:
        """A cell of `worksheet` (None only for a `WriteOnlyCell` made without a sheet)."""
        self.parent = cast("Worksheet", worksheet)
        self.row = row
        self.column = column
        # A new cell has the workbook's first format (that of the file it was loaded from).
        defaults = worksheet.parent._defaults if worksheet is not None else PLAIN
        (
            self.number_format, self.font, self.fill, self.border, self.alignment, self.protection, self._style_name,
            self.quotePrefix, self.pivotButton,
        ) = defaults  # fmt: skip
        self._hyperlink = None
        self.comment = None
        self._raw = None
        self._dirty = True
        self._cached = None
        self._error = False
        self._literal = False
        self._value = None
        if value is not None:
            self.value = value

    @property
    def look(self) -> Look:
        """What the cell looks like in Excel (not in openpyxl).

        Every attribute resolved through named styles, row and column formats, table styles and
        conditional formats, each with its source. Each call works on the workbook as it is now,
        which costs writing and reading it: for many cells use `Worksheet.looks`, for cell after
        cell `Workbook.looker()`.
        """
        return self.parent.looks([self.coordinate])[self.coordinate]

    @property
    def value(self) -> CellValue:
        """The value: a number, text, boolean, date or time, formula (text with '='), or None."""
        return self._value

    @value.setter
    def value(self, value: object) -> None:
        taken = _as_value(value)
        if self.number_format == FORMAT_GENERAL:
            if isinstance(taken, dt.datetime):
                self.number_format = FORMAT_DATE_DATETIME
            elif isinstance(taken, dt.date):
                self.number_format = FORMAT_DATE_YYYYMMDD2
            elif isinstance(taken, dt.time):
                self.number_format = FORMAT_DATE_TIME6
            elif isinstance(taken, dt.timedelta):
                self.number_format = FORMAT_DATE_TIMEDELTA
        self._value = taken
        self._cached = None
        self._error = False
        self._literal = False
        self._dirty = True

    @property
    def hyperlink(self) -> Hyperlink | None:
        """The link on the cell; set an address (text) or a `Hyperlink`."""
        return self._hyperlink

    @hyperlink.setter
    def hyperlink(self, value: str | Hyperlink | None) -> None:
        if value is None:
            self._hyperlink = None
            return
        link = value if isinstance(value, Hyperlink) else Hyperlink(ref="", target=value)
        link.ref = self.coordinate
        self._hyperlink = link
        if self._value is None:
            self.value = link.target or link.location

    @property
    def column_letter(self) -> str:
        """The letters of the column."""
        return get_column_letter(self.column)

    @property
    def col_idx(self) -> int:
        """The number of the column."""
        return self.column

    @property
    def base_date(self) -> dt.datetime:
        """The workbook's epoch."""
        return self.parent.parent.epoch

    @property
    def internal_value(self) -> CellValue:
        """The value."""
        return self._value

    @property
    def encoding(self) -> str:
        """utf-8."""
        return "utf-8"

    def _style_key(self) -> StyleKey:
        return (
            self.number_format or FORMAT_GENERAL, self.font, self.fill, self.border, self.alignment, self.protection,
            self._style_name, bool(self.quotePrefix), bool(self.pivotButton),
        )  # fmt: skip

    @property
    def has_style(self) -> bool:
        """Whether the format differs from the workbook's default."""
        return self._style_key() != self.parent.parent._defaults

    @property
    def style(self) -> str:
        """The name of the named style the cell's format is based on."""
        if self._style_name:
            return self._style_name
        named = self.parent.parent._named_styles
        return named[0].name if len(named) else "Normal"

    @style.setter
    def style(self, value: object) -> None:
        """Apply a named style (its name, or a NamedStyle): the cell takes its format."""
        named = self.parent.parent._named_style(value)
        self.number_format, self.font, self.fill, self.border, self.alignment, self.protection = (
            named.number_format, named.font, named.fill, named.border, named.alignment, named.protection,
        )  # fmt: skip
        self._style_name = None if named.name == "Normal" else named.name

    @property
    def style_id(self) -> int:
        """The number of the format as read; 0 for a cell changed or made here."""
        return self._raw[4] if self._raw is not None and not self._dirty else 0

    def check_string(self, value: object) -> str | None:
        """Text as a cell takes it: at most 32,767 characters, no control characters."""
        if value is None:
            return None
        text = value.decode("utf-8") if isinstance(value, bytes) else str(value)
        text = text[:32767]
        if _ILLEGAL.search(text):
            raise IllegalCharacterError(f"{text} cannot be used in worksheets.")
        return text

    def check_error(self, value: object) -> str:
        """An error value as text."""
        try:
            return str(value)
        except UnicodeDecodeError:
            return "#N/A"

    @property
    def coordinate(self) -> str:
        """`A1`."""
        return f"{self.column_letter}{self.row}"

    @property
    def data_type(self) -> str:
        """Openpyxl's type letter: n, s, b, d, f or e."""
        v = self._value
        if self._error:
            return "e"
        if isinstance(v, bool):
            return "b"
        if isinstance(v, ArrayFormula):
            return "f"
        if isinstance(v, CellRichText):
            return "s"
        if isinstance(v, str):
            return "f" if len(v) > 1 and v.startswith("=") and not self._literal else "s"
        if isinstance(v, (dt.datetime, dt.date, dt.time, dt.timedelta)):
            return "d"
        return "n"

    @property
    def is_date(self) -> bool:
        """A date value, or a number (or nothing) with a date format, as openpyxl says."""
        return self.data_type == "d" or (self.data_type == "n" and is_date_format(self.number_format))

    def offset(self, row: int = 0, column: int = 0) -> Cell:
        """The cell `row` rows below and `column` columns right of this one."""
        return self.parent.cell(self.row + row, self.column + column)

    @override
    def __repr__(self) -> str:
        """`<Cell 'Sheet'.A1>`."""
        return f"<Cell {self.parent.title!r}.{self.coordinate}>"


class MergedCellRange(CellRange):
    """A merged range."""

    def __init__(self, min_col: int, min_row: int, max_col: int, max_row: int) -> None:
        """The range from (min_col, min_row) to (max_col, max_row)."""
        CellRange.__init__(self, min_col=min_col, min_row=min_row, max_col=max_col, max_row=max_row)

    @override
    def __repr__(self) -> str:
        """`<MergedCellRange A1:B2>`."""
        return f"<MergedCellRange {self.coord}>"


class MergedCells:
    """The merged ranges of a sheet (`ws.merged_cells`)."""

    def __init__(self) -> None:
        """No merged ranges."""
        self.ranges: list[MergedCellRange] = []

    def __iter__(self) -> Iterator[MergedCellRange]:
        """The ranges."""
        return iter(self.ranges)

    def __len__(self) -> int:
        """How many there are."""
        return len(self.ranges)

    def __contains__(self, coordinate: str) -> bool:
        """Whether a cell lies in one of the ranges."""
        row, col = coordinate_to_tuple(coordinate)
        return any(r.min_row <= row <= r.max_row and r.min_col <= col <= r.max_col for r in self.ranges)


from xlframes.openpyxl._worksheet import Worksheet  # noqa: E402 - the sheet module imports this one
