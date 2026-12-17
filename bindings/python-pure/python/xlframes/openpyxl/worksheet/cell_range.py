# SPDX-License-Identifier: MIT OR Apache-2.0
"""Rectangular cell ranges and lists of them (`CellRange("A1:C3")`, `MultiCellRange("A1 B2:C4")`)."""

from __future__ import annotations

from collections.abc import Iterable, Iterator
from typing import Self

from typing_extensions import override

from xlframes.openpyxl.utils.cell import get_column_letter, quote_sheetname, range_boundaries, range_to_tuple

__all__ = ["CellRange", "MultiCellRange"]


class CellRange:
    """A rectangle of cells, 1-based and inclusive, optionally on a named sheet."""

    min_col: int
    min_row: int
    max_col: int
    max_row: int
    title: str | None

    def __init__(
        self,
        range_string: str | None = None,
        min_col: int | None = None,
        min_row: int | None = None,
        max_col: int | None = None,
        max_row: int | None = None,
        title: str | None = None,
    ) -> None:
        """A range from its text (`"A1:C3"`, `"'Sheet 1'!A1:C3"`) or its bounds."""
        if range_string is not None:
            if "!" in range_string:
                title, (min_col, min_row, max_col, max_row) = range_to_tuple(range_string)
            else:
                min_col, min_row, max_col, max_row = range_boundaries(range_string)
        if min_col is None or min_row is None or max_col is None or max_row is None:
            raise TypeError("'>' not supported between instances of 'NoneType' and 'NoneType'")
        self.min_col, self.min_row, self.max_col, self.max_row, self.title = min_col, min_row, max_col, max_row, title
        if min_col > max_col:
            raise ValueError(f"{max_col} must be greater than {min_col}")
        if min_row > max_row:
            raise ValueError(f"{max_row} must be greater than {min_row}")

    # --- what it covers ----------------------------------------------------------
    @property
    def bounds(self) -> tuple[int, int, int, int]:
        """(min_col, min_row, max_col, max_row)."""
        return self.min_col, self.min_row, self.max_col, self.max_row

    @property
    def coord(self) -> str:
        """The range as text, without the sheet (`A1:C3`, `B2`)."""
        first = f"{get_column_letter(self.min_col)}{self.min_row}"
        if (self.min_col, self.min_row) == (self.max_col, self.max_row):
            return first
        return f"{first}:{get_column_letter(self.max_col)}{self.max_row}"

    @property
    def rows(self) -> Iterator[list[tuple[int, int]]]:
        """(row, column) of the cells, row by row."""
        for row in range(self.min_row, self.max_row + 1):
            yield [(row, col) for col in range(self.min_col, self.max_col + 1)]

    @property
    def cols(self) -> Iterator[list[tuple[int, int]]]:
        """(row, column) of the cells, column by column."""
        for col in range(self.min_col, self.max_col + 1):
            yield [(row, col) for row in range(self.min_row, self.max_row + 1)]

    @property
    def cells(self) -> Iterator[tuple[int, int]]:
        """(row, column) of every cell."""
        for row in range(self.min_row, self.max_row + 1):
            for col in range(self.min_col, self.max_col + 1):
                yield row, col

    @property
    def size(self) -> dict[str, int]:
        """The number of columns and rows."""
        return {"columns": self.max_col - self.min_col + 1, "rows": self.max_row - self.min_row + 1}

    @property
    def top(self) -> list[tuple[int, int]]:
        """The cells of the first row."""
        return [(self.min_row, col) for col in range(self.min_col, self.max_col + 1)]

    @property
    def bottom(self) -> list[tuple[int, int]]:
        """The cells of the last row."""
        return [(self.max_row, col) for col in range(self.min_col, self.max_col + 1)]

    @property
    def left(self) -> list[tuple[int, int]]:
        """The cells of the first column."""
        return [(row, self.min_col) for row in range(self.min_row, self.max_row + 1)]

    @property
    def right(self) -> list[tuple[int, int]]:
        """The cells of the last column."""
        return [(row, self.max_col) for row in range(self.min_row, self.max_row + 1)]

    # --- changing it ---------------------------------------------------------------
    def shift(self, col_shift: int = 0, row_shift: int = 0) -> None:
        """Move the range."""
        if self.min_col + col_shift <= 0 or self.min_row + row_shift <= 0:
            raise ValueError(f"Invalid shift value: col_shift={col_shift}, row_shift={row_shift}")
        self.min_col += col_shift
        self.max_col += col_shift
        self.min_row += row_shift
        self.max_row += row_shift

    def expand(self, right: int = 0, down: int = 0, left: int = 0, up: int = 0) -> None:
        """Grow the range."""
        self.min_col -= left
        self.min_row -= up
        self.max_col += right
        self.max_row += down

    def shrink(self, right: int = 0, bottom: int = 0, left: int = 0, top: int = 0) -> None:
        """Shrink the range."""
        self.min_col += left
        self.min_row += top
        self.max_col -= right
        self.max_row -= bottom

    # --- as sets of cells ------------------------------------------------------------
    def _check_title(self, other: object) -> CellRange:
        if not isinstance(other, CellRange):
            raise TypeError(repr(type(other)))
        if other.title not in {None, self.title} and self.title is not None:
            raise ValueError("Cannot work with ranges from different worksheets")
        return other

    def isdisjoint(self, other: object) -> bool:
        """Whether the ranges have no cell in common."""
        other = self._check_title(other)
        return (
            self.max_col < other.min_col
            or other.max_col < self.min_col
            or self.max_row < other.min_row
            or other.max_row < self.min_row
        )

    def issubset(self, other: object) -> bool:
        """Whether `other` covers this range."""
        other = self._check_title(other)
        return other._covers(self)

    def issuperset(self, other: object) -> bool:
        """Whether this range covers `other`."""
        other = self._check_title(other)
        return self._covers(other)

    def _covers(self, other: CellRange) -> bool:
        return (
            self.min_row <= other.min_row <= other.max_row <= self.max_row
            and self.min_col <= other.min_col <= other.max_col <= self.max_col
        )

    def union(self, other: object) -> CellRange:
        """The smallest range covering both."""
        other = self._check_title(other)
        return CellRange(
            min_col=min(self.min_col, other.min_col),
            min_row=min(self.min_row, other.min_row),
            max_col=max(self.max_col, other.max_col),
            max_row=max(self.max_row, other.max_row),
            title=self.title,
        )

    def intersection(self, other: CellRange) -> CellRange:
        """The cells the ranges have in common."""
        if self.isdisjoint(other):
            raise ValueError(f"Range {self} doesn't intersect {other}")
        return CellRange(
            min_col=max(self.min_col, other.min_col),
            min_row=max(self.min_row, other.min_row),
            max_col=min(self.max_col, other.max_col),
            max_row=min(self.max_row, other.max_row),
        )

    def __and__(self, other: CellRange) -> CellRange:
        """The intersection."""
        return self.intersection(other)

    def __or__(self, other: CellRange) -> CellRange:
        """The union."""
        return self.union(other)

    def __le__(self, other: CellRange) -> bool:
        """Subset."""
        return self.issubset(other)

    def __ge__(self, other: CellRange) -> bool:
        """Superset."""
        return self.issuperset(other)

    def __lt__(self, other: CellRange) -> bool:
        """Proper subset."""
        return self.issubset(other) and self != other

    def __gt__(self, other: CellRange) -> bool:
        """Proper superset."""
        return self.issuperset(other) and self != other

    def __contains__(self, coord: str) -> bool:
        """Whether a cell or range lies within."""
        return self._covers(CellRange(coord))

    @override
    def __eq__(self, other: object) -> bool:
        """The same cells on the same sheet; text is read as a range."""
        if isinstance(other, str):
            other = CellRange(other)
        return (
            isinstance(other, CellRange)
            and self.bounds == other.bounds
            and (self.title or None) == (other.title or None)
        )

    @override
    def __ne__(self, other: object) -> bool:
        """Not equal."""
        return not self == other

    @override
    def __hash__(self) -> int:
        """Hash of the bounds."""
        return hash((self.min_row, self.min_col, self.max_row, self.max_col))

    def __iter__(self) -> Iterator[tuple[str, int]]:
        """(name, value) of the bounds."""
        yield "min_col", self.min_col
        yield "min_row", self.min_row
        yield "max_col", self.max_col
        yield "max_row", self.max_row

    def __copy__(self) -> CellRange:
        """A copy."""
        return CellRange(
            min_col=self.min_col, min_row=self.min_row, max_col=self.max_col, max_row=self.max_row, title=self.title
        )

    @override
    def __str__(self) -> str:
        """The range as text, with the sheet if it has one."""
        return f"{quote_sheetname(self.title)}!{self.coord}" if self.title else self.coord

    @override
    def __repr__(self) -> str:
        """The class and the range."""
        if self.title:
            return f"<{type(self).__name__} {self.title!r}!{self.coord}>"
        return f"<{type(self).__name__} {self.coord}>"


class MultiCellRange:
    """Several ranges, as in `sqref="A1:B2 D4"`."""

    def __init__(self, ranges: str | Iterable[CellRange] = ()) -> None:
        """Ranges from text (separated by spaces) or range objects."""
        if isinstance(ranges, str):
            ranges = [CellRange(r) for r in ranges.split()]
        self.ranges = set(ranges)

    def add(self, coord: str | CellRange) -> None:
        """Add a range unless it is covered already."""
        if coord not in self:
            self.ranges.add(coord if isinstance(coord, CellRange) else CellRange(coord))

    def __iadd__(self, coord: str | CellRange) -> Self:
        """Add a range."""
        self.add(coord)
        return self

    def remove(self, coord: str | CellRange) -> None:
        """Remove a range."""
        if not isinstance(coord, CellRange):
            coord = CellRange(coord)
        self.ranges.remove(coord)

    def __contains__(self, coord: str | CellRange) -> bool:
        """Whether one of the ranges covers a cell or range."""
        if isinstance(coord, str):
            coord = CellRange(coord)
        return any(coord <= r for r in self.ranges)

    def sorted(self) -> list[CellRange]:
        """The ranges by column, then row."""
        return sorted(self.ranges, key=lambda r: (r.min_col, r.min_row, r.max_col, r.max_row))

    def __iter__(self) -> Iterator[CellRange]:
        """The ranges, sorted."""
        return iter(self.sorted())

    def __len__(self) -> int:
        """The number of ranges."""
        return len(self.ranges)

    def __bool__(self) -> bool:
        """Whether there are ranges."""
        return bool(self.ranges)

    @override
    def __eq__(self, other: object) -> bool:
        """The same ranges; text is read as ranges."""
        if isinstance(other, str):
            other = MultiCellRange(other)
        return isinstance(other, MultiCellRange) and self.ranges == other.ranges

    @override
    def __ne__(self, other: object) -> bool:
        """Not equal."""
        return not self == other

    __hash__: None  # type: ignore[assignment]  # mutable: not hashable, as in xlcells

    def __copy__(self) -> MultiCellRange:
        """A copy with copies of the ranges."""
        return MultiCellRange({r.__copy__() for r in self.ranges})

    @override
    def __str__(self) -> str:
        """The ranges separated by spaces."""
        return " ".join(str(r) for r in self.sorted())

    @override
    def __repr__(self) -> str:
        """The class and the ranges."""
        return f"<MultiCellRange [{self}]>"
