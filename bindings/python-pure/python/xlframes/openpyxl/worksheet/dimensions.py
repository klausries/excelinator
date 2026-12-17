# SPDX-License-Identifier: MIT OR Apache-2.0
"""Column and row dimensions and the sheet's default sizes (`ws.sheet_format`)."""

from __future__ import annotations

from collections.abc import Callable, Iterator
from typing import ClassVar, Generic, Protocol, Self, TypeVar, cast, runtime_checkable

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind
from xlframes.openpyxl._spec import FORMAT_GENERAL, PLAIN, StyleKey
from xlframes.openpyxl._styles import Alignment, Border, Fill, Font, Protection
from xlframes.openpyxl.utils import column_index_from_string, get_column_letter, range_boundaries
from xlframes.openpyxl.utils.cell import Bounds

__all__ = [
    "DEFAULT_COLUMN_WIDTH", "ColumnDimension", "Dimension", "DimensionHolder", "RowDimension", "SheetDimension",
    "SheetFormatProperties",
]  # fmt: skip

DEFAULT_COLUMN_WIDTH = 13


@runtime_checkable
class _Named(Protocol):
    """What a named style gives a row or column."""

    name: str
    number_format: str
    font: Font
    fill: Fill
    border: Border
    alignment: Alignment
    protection: Protection


class _Book(Protocol):
    def _named_style(self, value: object) -> _Named: ...


class _Sheet(Protocol):
    parent: _Book
    row_dimensions: DimensionHolder[int, RowDimension]


class SheetFormatProperties(Element):
    """The sheet's default column width and row height, and its outline levels."""

    tagname = "sheetFormatPr"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("baseColWidth", int, 8), ("defaultColWidth", float, None), ("defaultRowHeight", float, 15.0),
        ("customHeight", bool, None), ("zeroHeight", bool, None), ("thickTop", bool, None),
        ("thickBottom", bool, None), ("outlineLevelRow", int, None), ("outlineLevelCol", int, None),
    )  # fmt: skip
    baseColWidth: int | None
    defaultColWidth: float | None
    defaultRowHeight: float | None
    customHeight: bool | None
    zeroHeight: bool | None
    thickTop: bool | None
    thickBottom: bool | None
    outlineLevelRow: int | None
    outlineLevelCol: int | None


class SheetDimension(Element):
    """The used range a file states (`dimension`)."""

    tagname = "dimension"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("ref", str, None),)
    ref: str | None

    @property
    def boundaries(self) -> Bounds:
        """(min_col, min_row, max_col, max_row) of `ref`."""
        if self.ref is None:
            raise TypeError("expected string or bytes-like object, got 'NoneType'")
        return range_boundaries(self.ref)


def _base(worksheet: object) -> StyleKey:
    """The format of rows and columns without one.

    The workbook's first fonts, fills and borders with the General number format
    (openpyxl's empty style).
    """
    defaults: StyleKey = getattr(getattr(worksheet, "parent", None), "_defaults", PLAIN)
    return (FORMAT_GENERAL, *defaults[1:])


class Dimension:
    """A row or column range.

    Hidden, outline level, collapsed, and a format for its empty cells (`font`, `fill`,
    `border`, `alignment`, `protection`, `number_format`).
    """

    _fields: ClassVar[tuple[str, ...]] = ("hidden", "outlineLevel", "collapsed")

    def __init__(
        self,
        index: int | str,
        hidden: bool,
        outlineLevel: int | None,
        collapsed: bool,
        worksheet: object,
        visible: bool = True,
        style: StyleKey | None = None,
    ) -> None:
        """A row or column of `worksheet`."""
        del visible
        self.parent = worksheet
        self.index = index
        self.hidden = bool(hidden)
        self.outlineLevel = outlineLevel
        self.collapsed = bool(collapsed)
        (
            self.number_format,
            self.font,
            self.fill,
            self.border,
            self.alignment,
            self.protection,
            self._style_name,
            self.quotePrefix,
            self.pivotButton,
        ) = style if style is not None else _base(worksheet)
        #: (state right after loading, attributes as read).
        self._loaded: tuple[tuple[object, ...], tuple[object, ...]] | None = None

    @property
    def outline_level(self) -> int | None:
        """The outline level."""
        return self.outlineLevel

    @outline_level.setter
    def outline_level(self, value: int | None) -> None:
        self.outlineLevel = value

    def _style_key(self) -> StyleKey:
        return (
            self.number_format or FORMAT_GENERAL,
            self.font,
            self.fill,
            self.border,
            self.alignment,
            self.protection,
            self._style_name,
            bool(self.quotePrefix),
            bool(self.pivotButton),
        )

    @property
    def has_style(self) -> bool:
        """Whether the format differs from the workbook's default.

        (openpyxl looks at the format's numbers in the file instead: a copy of the default
        under another number counts there.)
        """
        return self._style_key() != _base(self.parent)

    @property
    def style(self) -> str:
        """The name of the named style the format is based on."""
        if self._style_name:
            return self._style_name
        return "Normal"

    @style.setter
    def style(self, value: object) -> None:
        named = cast("_Sheet", self.parent).parent._named_style(value)  # pyright: ignore[reportPrivateUsage]
        self.number_format, self.font, self.fill, self.border, self.alignment, self.protection = (
            named.number_format,
            named.font,
            named.fill,
            named.border,
            named.alignment,
            named.protection,
        )
        self._style_name = None if named.name == "Normal" else named.name

    @property
    def visible(self) -> bool:
        """Not hidden."""
        return not self.hidden

    def __iter__(self) -> Iterator[tuple[str, str]]:
        """(name, text) of the attributes that are set."""
        for key in self._fields:
            value: object = getattr(self, key, None)
            if value:
                yield key, str(value) if not isinstance(value, bool) else "1"

    @override
    def __repr__(self) -> str:
        """The class and the attributes that are set."""
        return f"<{type(self).__name__} Instance, Attributes={dict(self)}>"

    def __copy__(self) -> Self:
        """A copy with the same attributes."""
        new = type(self).__new__(type(self))
        new.__dict__.update(self.__dict__)
        return new


class RowDimension(Dimension):
    """A row (`ws.row_dimensions[5]`).

    Height in points (`ht`, alias `height`), thick top and bottom borders, and what all
    dimensions have.
    """

    _fields: ClassVar[tuple[str, ...]] = (
        *Dimension._fields, "ht", "customFormat", "customHeight", "s", "thickBot", "thickTop",
    )  # fmt: skip

    def __init__(
        self,
        worksheet: object,
        index: int = 0,
        ht: float | int | None = None,  # noqa: PYI041 - beartype takes no int for float
        customHeight: bool | None = None,
        s: StyleKey | None = None,
        customFormat: bool | None = None,
        hidden: bool = False,
        outlineLevel: int | None = 0,
        outline_level: int | None = None,
        collapsed: bool = False,
        visible: bool | None = None,
        height: float | int | None = None,  # noqa: PYI041 - beartype takes no int for float
        r: int | None = None,
        spans: str | None = None,
        thickBot: bool | None = None,
        thickTop: bool | None = None,
        **kw: object,
    ) -> None:
        """Row `index` (alias `r`) of `worksheet`."""
        del customHeight, customFormat, spans, kw
        if r is not None:
            index = r
        if height is not None:
            ht = height
        if visible is not None:
            hidden = not visible
        level = outlineLevel if outline_level is None else outline_level
        self.ht = None if ht is None else float(ht)
        self.thickBot, self.thickTop = thickBot, thickTop
        Dimension.__init__(self, index, hidden, level, collapsed, worksheet, style=s)

    @property
    def r(self) -> int | str:
        """The row number."""
        return self.index

    @r.setter
    def r(self, value: int) -> None:
        self.index = value

    @property
    def height(self) -> float | None:
        """The height in points."""
        return self.ht

    @height.setter
    def height(self, value: float | int | None) -> None:  # noqa: PYI041 - beartype takes no int for float
        self.ht = None if value is None else float(value)

    @property
    def customFormat(self) -> bool:
        """Whether the row has a format of its own."""
        return self.has_style

    @property
    def customHeight(self) -> bool:
        """Whether the row has a height of its own."""
        return self.ht is not None

    @property
    def s(self) -> int | None:
        """1 where the row has a format of its own."""
        return 1 if self.has_style else None

    def _state(self) -> tuple[object, ...]:
        return (
            self.ht,
            self.hidden,
            self.outlineLevel or 0,
            self.collapsed,
            self._style_key(),
            bool(self.thickTop),
            bool(self.thickBot),
        )

    def _is_plain(self) -> bool:
        return (
            self.ht is None
            and not self.hidden
            and not self.outlineLevel
            and not self.collapsed
            and not self.has_style
            and not self.thickTop
            and not self.thickBot
        )


class ColumnDimension(Dimension):
    """A column or range of columns (`ws.column_dimensions["B"]`).

    `min` and `max` give the range, from 1: width in characters, best fit (alias
    `auto_size`), and what all dimensions have. Without a width set it reads as 13, as in
    openpyxl, but none is written.
    """

    _fields: ClassVar[tuple[str, ...]] = (*Dimension._fields, "width", "bestFit", "customWidth", "style", "min", "max")

    def __init__(
        self,
        worksheet: object,
        index: str = "A",
        width: float | int | None = None,  # noqa: PYI041 - beartype takes no int for float
        bestFit: bool = False,
        hidden: bool = False,
        outlineLevel: int | None = 0,
        outline_level: int | None = None,
        collapsed: bool = False,
        style: StyleKey | None = None,
        min: int | None = None,
        max: int | None = None,
        customWidth: bool = False,
        visible: bool | None = None,
        auto_size: bool | None = None,
    ) -> None:
        """Column `index` (letters) of `worksheet`."""
        del customWidth
        self._width = None if width is None else float(width)
        self.min, self.max = min, max
        if visible is not None:
            hidden = not visible
        self.bestFit = bool(bestFit if auto_size is None else auto_size)
        level = outlineLevel if outline_level is None else outline_level
        Dimension.__init__(self, index, hidden, level, collapsed, worksheet, style=style)

    @property
    def width(self) -> float | int:
        """The width in characters (13 where none is set)."""
        return DEFAULT_COLUMN_WIDTH if self._width is None else self._width

    @width.setter
    def width(self, value: float | int | None) -> None:  # noqa: PYI041 - beartype takes no int for float
        self._width = None if value is None else float(value)

    @property
    def auto_size(self) -> bool:
        """Best fit."""
        return self.bestFit

    @auto_size.setter
    def auto_size(self, value: object) -> None:
        self.bestFit = bool(value)

    @property
    def customWidth(self) -> bool:
        """Whether a width is set."""
        return self._width is not None and bool(self._width)

    def reindex(self) -> None:
        """Set the range to the column of `index` if it has none."""
        if not all([self.min, self.max]):
            self.min = self.max = column_index_from_string(str(self.index))

    @property
    def range(self) -> str:
        """The columns as text (`B:D`)."""
        if self.min is None or self.max is None:
            raise TypeError("'<=' not supported between instances of 'int' and 'NoneType'")
        return f"{get_column_letter(self.min)}:{get_column_letter(self.max)}"

    def _state(self) -> tuple[object, ...]:
        return (
            self._width,
            self.bestFit,
            self.hidden,
            self.outlineLevel or 0,
            self.collapsed,
            self._style_key(),
            self.min,
            self.max,
        )

    def _is_plain(self) -> bool:
        return (
            self._width is None
            and not self.bestFit
            and not self.hidden
            and not self.outlineLevel
            and not self.collapsed
            and not self.has_style
        )


_K = TypeVar("_K", int, str)
_D = TypeVar("_D", bound=Dimension)


class DimensionHolder(dict[_K, _D], Generic[_K, _D]):
    """The row or column dimensions of a sheet by row number or column letter.

    A missing one is made on first use. `group` puts rows or columns into an outline group.
    """

    def __init__(
        self, worksheet: object, reference: str = "index", default_factory: Callable[[object, _K], _D] | None = None
    ) -> None:
        """The dimensions of `worksheet`; `default_factory` makes missing ones."""
        del reference
        super().__init__()
        self.worksheet = worksheet
        self.max_outline: int | None = None
        self.default_factory: Callable[[object, _K], _D] | None = default_factory

    def __missing__(self, key: _K) -> _D:
        """Make the dimension of `key`."""
        if self.default_factory is None:
            raise TypeError("'NoneType' object is not callable")
        value = self.default_factory(self.worksheet, key)
        self[key] = value
        return value

    def group(self, start: _K, end: _K | None = None, outline_level: int = 1, hidden: bool = False) -> None:
        """Group the rows or columns `start` to `end` at `outline_level`."""
        if end is None:
            end = start
        if self.default_factory is ColumnDimension:
            new_dim = cast("ColumnDimension", self[start])
            new_dim.outline_level = outline_level
            new_dim.hidden = hidden
            first, last = column_index_from_string(str(start)), column_index_from_string(str(end))
            doomed = {get_column_letter(index) for index in range(first + 1, last + 1)}
            for key in [k for k in self if str(k) in doomed]:
                del self[key]
            new_dim.min, new_dim.max = first, last
        else:
            for row in range(int(start), int(end) + 1):
                dim = cast("_Sheet", self.worksheet).row_dimensions[row]
                dim.outline_level = outline_level
                dim.hidden = hidden


Dimension.__module__ = ColumnDimension.__module__
