# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the style objects of the facade share their base `_Value`)
"""Named cell styles (`NamedStyle("Hervorhebung", font=Font(bold=True))`, `cell.style = "Good"`)."""

from __future__ import annotations

from typing import TYPE_CHECKING, SupportsIndex, overload

from typing_extensions import override

from xlframes.openpyxl._styles import Alignment, Border, Fill, Font, PatternFill, Protection, _Value

__all__ = ["NamedStyle", "NamedStyleList"]

if TYPE_CHECKING:
    _Slice = slice[SupportsIndex | None, SupportsIndex | None, SupportsIndex | None]
else:
    _Slice = slice  # not subscriptable at run time before Python 3.14


class NamedStyle(_Value):
    """A cell format with a name; `builtinId` marks Excel's own styles."""

    _fields = ("name", "font", "fill", "border", "alignment", "number_format", "protection", "builtinId", "hidden")

    def __init__(
        self,
        name: str = "Normal",
        font: Font | None = None,
        fill: Fill | None = None,
        border: Border | None = None,
        alignment: Alignment | None = None,
        number_format: str | None = None,
        protection: Protection | None = None,
        builtinId: int | None = None,
        hidden: object = False,
        xfId: int | None = None,
    ) -> None:
        """A named style; what is left out is the default format."""
        del xfId  # accepted as openpyxl does; the writer numbers the styles
        self.name = name
        self.font = font if font is not None else Font()
        self.fill: Fill = fill if fill is not None else PatternFill()
        self.border = border if border is not None else Border()
        self.alignment = alignment if alignment is not None else Alignment()
        self.number_format = number_format or "General"
        self.protection = protection if protection is not None else Protection()
        self.builtinId = builtinId
        self.hidden = bool(hidden)
        self._wb: object = None

    def bind(self, wb: object) -> None:
        """Tie the style to the workbook that holds it."""
        self._wb = wb

    @override
    def __repr__(self) -> str:
        """`NamedStyle('name')`."""
        return f"NamedStyle({self.name!r})"


class NamedStyleList(list[NamedStyle]):
    """The named styles of a workbook; `names` lists their names."""

    @property
    def names(self) -> list[str]:
        """The names of the styles, in order."""
        return [s.name for s in self]

    @overload
    def __getitem__(self, key: SupportsIndex) -> NamedStyle: ...
    @overload
    def __getitem__(self, key: _Slice) -> list[NamedStyle]: ...
    @overload
    def __getitem__(self, key: str) -> NamedStyle: ...
    @override
    def __getitem__(self, key: SupportsIndex | _Slice | str) -> NamedStyle | list[NamedStyle]:
        """A style by position or by name."""
        if isinstance(key, slice):
            return super().__getitem__(key)
        if not isinstance(key, str):
            return super().__getitem__(key)
        for style in self:
            if style.name == key:
                return style
        raise KeyError(f"No named style with the name {key} exists")

    @override
    def append(self, style: object) -> None:
        """Add a style whose name is not taken yet."""
        if not isinstance(style, NamedStyle):
            raise TypeError("Only NamedStyle instances can be added")
        if style.name in self.names:
            raise ValueError(f"Style {style.name} exists already")
        super().append(style)
