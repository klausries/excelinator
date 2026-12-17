# SPDX-License-Identifier: MIT OR Apache-2.0
"""Coordinate helpers with the names and behaviour of openpyxl.utils.cell."""

from __future__ import annotations

import re
from collections.abc import Iterator

__all__ = [
    "COL_RANGE", "RANGE_EXPR", "ROW_RANGE", "SHEET_TITLE", "CellCoordinatesException", "absolute_coordinate",
    "cols_from_range", "column_index_from_string", "coordinate_from_string", "coordinate_to_tuple",
    "get_column_interval", "get_column_letter", "quote_sheetname", "range_boundaries", "range_to_tuple",
    "rows_from_range",
]  # fmt: skip

COL_RANGE = "[A-Z]{1,3}:[A-Z]{1,3}:"
ROW_RANGE = r"\d+:\d+:"
RANGE_EXPR = r"""
[$]?(?P<min_col>[A-Za-z]{1,3})?
[$]?(?P<min_row>\d+)?
(:[$]?(?P<max_col>[A-Za-z]{1,3})?
[$]?(?P<max_row>\d+)?)?
"""
SHEET_TITLE = r"""
(('(?P<quoted>([^']|'')*)')|(?P<notquoted>[^'^ ^!]*))!"""
_RANGE = re.compile("^" + RANGE_EXPR + "$", re.VERBOSE)
_SHEET_RANGE = re.compile("^" + SHEET_TITLE + "(?P<cells>" + RANGE_EXPR + ")$", re.VERBOSE)
_COORD = re.compile(r"^[$]?([A-Za-z]{1,3})[$]?(\d+)$")
_MAX_COLUMN = 18278

#: (min_col, min_row, max_col, max_row); a part a range leaves open is None.
Bounds = tuple[int | None, int | None, int | None, int | None]


class CellCoordinatesException(Exception):  # noqa: N818 - openpyxl's name
    """A coordinate that is not of the form A1."""


def get_column_letter(idx: int) -> str:
    """The letters of a column number (1 -> A)."""
    if not 1 <= idx <= _MAX_COLUMN:
        raise ValueError(f"Invalid column index {idx}")
    letters = ""
    while idx:
        idx, rem = divmod(idx - 1, 26)
        letters = chr(65 + rem) + letters
    return letters


def column_index_from_string(col: str) -> int:
    """The number of a column's letters (A -> 1)."""
    index = 0
    for ch in col.upper():
        if not "A" <= ch <= "Z":
            raise ValueError(f"{col} is not a valid column name")
        index = index * 26 + ord(ch) - 64
    if not 1 <= index <= _MAX_COLUMN or len(col) > 3:
        raise ValueError(f"{col} is not a valid column name")
    return index


def coordinate_from_string(coord_string: str) -> tuple[str, int]:
    """'B12' -> ('B', 12)."""
    m = _COORD.match(coord_string)
    if not m:
        raise CellCoordinatesException(f"Invalid cell coordinates ({coord_string})")
    column, row = m.group(1), int(m.group(2))
    if not row:
        raise CellCoordinatesException(f"There is no row 0 ({coord_string})")
    return column, row


def coordinate_to_tuple(coordinate: str) -> tuple[int, int]:
    """'B12' -> (12, 2)."""
    column, row = coordinate_from_string(coordinate)
    return row, column_index_from_string(column)


def absolute_coordinate(coord_string: str) -> str:
    """'B12' -> '$B$12', 'A1:B2' -> '$A$1:$B$2'."""
    m = _RANGE.match(coord_string)
    if not m:
        raise ValueError(f"{coord_string} is not a valid coordinate range")
    groups: tuple[str | None, ...] = m.group("min_col", "min_row", "max_col", "max_row")
    min_col, min_row, max_col, max_row = (("$" + v) if v else "" for v in groups)
    if max_col or max_row:
        return f"{min_col}{min_row}:{max_col}{max_row}"
    return min_col + min_row


def range_boundaries(range_string: str) -> Bounds:
    """(min_col, min_row, max_col, max_row) of 'A1:B2', 'A1', 'A:C' or '2:4' (missing parts None)."""
    msg = f"{range_string} is not a valid coordinate or range"
    m = _RANGE.match(range_string)
    if not m:
        raise ValueError(msg)
    min_col: str | None = m.group("min_col")
    min_row: str | None = m.group("min_row")
    sep: str | None = m.group(3)
    max_col: str | None = m.group("max_col")
    max_row: str | None = m.group("max_row")
    if sep:
        cols, rows = (min_col, max_col), (min_row, max_row)
        if not (all(cols + rows) or (all(cols) and not any(rows)) or (all(rows) and not any(cols))):
            raise ValueError(msg)
    first_col = column_index_from_string(min_col) if min_col is not None else None
    first_row = int(min_row) if min_row is not None else None
    last_col = column_index_from_string(max_col) if max_col is not None else first_col
    last_row = int(max_row) if max_row is not None else first_row
    return first_col, first_row, last_col, last_row


def full_bounds(range_string: str) -> tuple[int, int, int, int]:
    """`range_boundaries` of a range of cells (not whole rows or columns)."""
    min_col, min_row, max_col, max_row = range_boundaries(range_string)
    if min_col is None or min_row is None or max_col is None or max_row is None:
        raise ValueError(f"{range_string} is not a range of cells")
    return min_col, min_row, max_col, max_row


def range_to_tuple(range_string: str) -> tuple[str, Bounds]:
    """`'Sheet'!A1:B2` -> ('Sheet', (1, 1, 2, 2)); the sheet name as written between the quotes."""
    m = _SHEET_RANGE.match(range_string)
    if m is None:
        raise ValueError("Value must be of the form sheetname!A1:E4")
    sheet: str = m.group("quoted") or m.group("notquoted")
    cells: str = m.group("cells")
    return sheet, range_boundaries(cells)


def rows_from_range(range_string: str) -> Iterator[tuple[str, ...]]:
    """Tuples of cell names, row by row."""
    min_col, min_row, max_col, max_row = full_bounds(range_string)
    for row in range(min_row, max_row + 1):
        yield tuple(f"{get_column_letter(col)}{row}" for col in range(min_col, max_col + 1))


def cols_from_range(range_string: str) -> Iterator[tuple[str, ...]]:
    """Tuples of cell names, column by column."""
    min_col, min_row, max_col, max_row = full_bounds(range_string)
    for col in range(min_col, max_col + 1):
        yield tuple(f"{get_column_letter(col)}{row}" for row in range(min_row, max_row + 1))


def get_column_interval(start: str | int, end: str | int) -> list[str]:
    """Letters of the columns from `start` to `end` (letters or numbers), inclusive."""
    first = column_index_from_string(start) if isinstance(start, str) else start
    last = column_index_from_string(end) if isinstance(end, str) else end
    return [get_column_letter(i) for i in range(first, last + 1)]


def quote_sheetname(sheetname: str) -> str:
    """A sheet name as a formula writes it: in quotes, inner quotes doubled."""
    quoted = sheetname.replace("'", "''")
    return f"'{quoted}'"
