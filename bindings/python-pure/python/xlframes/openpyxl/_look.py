# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (The facade's classes share their private state, as those of xlcells do.)
"""What a cell looks like, attribute by attribute, and where each attribute comes from.

Not in openpyxl. Every attribute of the look has its value resolved as Excel shows it
(colours as ``RRGGBB``, theme colours and tints worked out) and a source: the workbook
default, a named cell style, the cell's own format, the row's or column's format, a table
style or a conditional format. See `xlframes.look` for the rules.
"""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from typing import Protocol, runtime_checkable

from typing_extensions import override

from xlframes.look import Look as _Look

from ._backend import Looker as _Looker
from .utils import coordinate_to_tuple, get_column_letter, range_boundaries

__all__ = ["ATTRIBUTES", "DataBar", "Icon", "Look", "Looker", "Source"]

ATTRIBUTES = (
    "font_name", "font_size", "bold", "italic", "underline", "strike", "font_color", "font_script",
    "fill_pattern", "fill_color", "fill_background",
    "border_left", "border_left_color", "border_right", "border_right_color", "border_top", "border_top_color",
    "border_bottom", "border_bottom_color", "border_diagonal", "border_diagonal_color", "diagonal_up", "diagonal_down",
    "horizontal", "vertical", "wrap", "rotation", "indent", "shrink", "num_format", "locked", "hidden",
)  # fmt: skip

#: The value of an attribute.
Value = str | float | bool | None


@runtime_checkable
class Workbook(Protocol):
    """What a looker needs of a workbook of the facade."""

    @property
    def _sheets(self) -> Sequence[object]: ...

    def to_bytes(self) -> bytes:
        """The xlsx file."""
        ...


@runtime_checkable
class Worksheet(Protocol):
    """What a looker needs of a worksheet of the facade."""

    @property
    def max_row(self) -> int:
        """The last row."""
        ...

    @property
    def max_column(self) -> int:
        """The last column."""
        ...


@runtime_checkable
class CellLike(Protocol):
    """What a looker needs of a cell of the facade."""

    @property
    def parent(self) -> Worksheet:
        """The worksheet."""
        ...

    @property
    def coordinate(self) -> str:
        """`A1`."""
        ...


class Source:
    """Where an attribute's value comes from.

    ``kind`` is ``default``, ``style``, ``cell``, ``row``, ``column``, ``table`` or
    ``conditional``; ``name`` the style's name, the row number, the column letter, the
    table's name or the conditional format's range; ``detail`` for a table its style and
    element (``TableStyleMedium9``, ``headerRow``), for a conditional format the rule's
    priority and type. ``certain`` is false where a conditional format whose rule could
    not be decided might set the attribute. ``spec`` is a colour as the file states it
    (``theme 4 tint 0.6``).
    """

    __slots__ = ("certain", "detail", "kind", "name", "spec")

    def __init__(self, kind: str, parts: Sequence[str], certain: bool, spec: str | None) -> None:
        """A source from its kind and parts."""
        self.kind = kind
        self.name = parts[0] if parts else None
        self.detail = tuple(parts[1:])
        self.certain = certain
        self.spec = spec

    @override
    def __eq__(self, other: object) -> bool:
        """Equal to a source of the same kind and parts, or to the text of its kind."""
        if isinstance(other, str):
            return self.kind == other
        return isinstance(other, Source) and (self.kind, self.name, self.detail) == (
            other.kind,
            other.name,
            other.detail,
        )

    @override
    def __hash__(self) -> int:
        """The hash of kind and parts."""
        return hash((self.kind, self.name, self.detail))

    @override
    def __repr__(self) -> str:
        """`<Source table Table1 TableStyleMedium9 headerRow>`."""
        extra = "" if self.name is None else " " + " ".join((self.name, *self.detail))
        doubt = "" if self.certain else " (uncertain)"
        return f"<Source {self.kind}{extra}{doubt}>"


class DataBar:
    """A data bar a conditional format draws in the cell."""

    __slots__ = ("color", "fraction", "range")

    def __init__(self, color: str | None, fraction: float, range: str | None) -> None:
        """The bar's colour, its length as a fraction of the cell, and the range of its format."""
        self.color, self.fraction, self.range = color, fraction, range

    @override
    def __repr__(self) -> str:
        """`<DataBar 638EC6 0.500>`."""
        return f"<DataBar {self.color} {self.fraction:.3f}>"


class Icon:
    """An icon a conditional format shows in the cell."""

    __slots__ = ("index", "range", "set")

    def __init__(self, set: str, index: int, range: str | None) -> None:
        """The icon set, the icon's index in it, and the range of its format."""
        self.set, self.index, self.range = set, index, range

    @override
    def __repr__(self) -> str:
        """`<Icon 3Arrows 2>`."""
        return f"<Icon {self.set} {self.index}>"


class Look:
    """The look of one cell.

    ``look.fill_color`` is the colour, ``look.fill_color_source`` (or
    ``look.source("fill_color")``) where it comes from.
    """

    def __init__(self, data: _Look) -> None:
        """The look from what `xlframes.look` worked out."""
        self._values: dict[str, Value] = {}
        self._sources: dict[str, Source] = {}
        for key in ATTRIBUTES:
            a = data.attrs[key]
            self._values[key] = a.value
            self._sources[key] = Source(a.source.kind, a.source.parts, a.certain, a.spec)
        bar, icon = data.data_bar, data.icon
        self.data_bar = DataBar(bar.color, bar.fraction, bar.range) if bar is not None else None
        self.icon = Icon(icon.icon_set, icon.index, icon.range) if icon is not None else None
        self.undecided = [tuple(u) for u in data.undecided]

    def __getattr__(self, name: str) -> object:
        """An attribute's value (`look.bold`) or source (`look.bold_source`)."""
        values: dict[str, Value] = self.__dict__.get("_values", {})
        if name in values:
            return values[name]
        if name.endswith("_source") and name[:-7] in values:
            sources: dict[str, Source] = self.__dict__["_sources"]
            return sources[name[:-7]]
        raise AttributeError(name)

    def source(self, attribute: str) -> Source:
        """Where an attribute comes from."""
        return self._sources[attribute]

    def items(self) -> list[tuple[str, Value, Source]]:
        """(attribute, value, source) for every attribute."""
        return [(k, self._values[k], self._sources[k]) for k in ATTRIBUTES]

    @override
    def __dir__(self) -> list[str]:
        """The attributes, their sources and the methods."""
        return [*ATTRIBUTES, *(k + "_source" for k in ATTRIBUTES), "data_bar", "icon", "undecided", "source", "items"]

    @override
    def __repr__(self) -> str:
        """`<Look font Calibri 11.0 bold, fill FFFF00>`."""
        v = self._values
        bold = " bold" if v["bold"] else ""
        return f"<Look font {v['font_name']} {v['font_size']}{bold}, fill {v['fill_color']}>"


class Looker:
    """The looks of a workbook as it is when this is made (``wb.looker()``).

    The workbook is written and read once, and what is worked out for one cell serves the
    next: for looks asked one after the other (``looker.look(cell)`` in a loop) this is
    what keeps each from costing a whole workbook. Later changes to the workbook are not
    seen; make a new one after them.
    """

    def __init__(self, workbook: Workbook) -> None:
        """Write the workbook and read it for its looks."""
        self._workbook = workbook
        self._inner = _Looker(workbook.to_bytes())

    def look(self, cell: CellLike) -> Look:
        """The look of a cell (``ws["B3"]``)."""
        return self.looks(cell.parent, [cell.coordinate])[cell.coordinate]

    def looks(self, sheet: Worksheet, cells: str | Iterable[str]) -> dict[str, Look]:
        """The looks of cells of a sheet by coordinate.

        `cells`: a range (``"A1:C10"``; whole columns ``"A:C"`` and rows ``"2:4"`` as far as the
        sheet has cells) or coordinates.
        """
        if isinstance(cells, str):
            min_col, min_row, max_col, max_row = range_boundaries(cells)
            if min_row is None or max_row is None:
                min_row, max_row = 1, sheet.max_row
            if min_col is None or max_col is None:
                min_col, max_col = 1, sheet.max_column
            coords = [
                get_column_letter(c) + str(r) for r in range(min_row, max_row + 1) for c in range(min_col, max_col + 1)
            ]
        else:
            coords = list(cells)
        index = list(self._workbook._sheets).index(sheet)
        at: list[tuple[int, int, int]] = []
        for c in coords:
            row, col = coordinate_to_tuple(c)
            at.append((index, row - 1, col - 1))
        return {c: Look(d) for c, d in zip(coords, self._inner.looks(at), strict=True)}
