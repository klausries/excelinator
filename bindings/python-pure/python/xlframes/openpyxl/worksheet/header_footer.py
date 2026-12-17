# SPDX-License-Identifier: MIT OR Apache-2.0
"""Headers and footers (`ws.oddHeader.center.text = "Seite &P"`, `ws.HeaderFooter`).

The text of a header uses Excel's codes: `&L`, `&C`, `&R` start the left, centre and right
part, `&"Font,Style"`, `&12` and `&KRRGGBB` set font, size and colour, `&P`, `&N`, `&D`,
`&T`, `&A`, `&F` insert page, pages, date, time, sheet and file name, `&&` is an ampersand.
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from typing import ClassVar, Self

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind, esc, local

__all__ = ["COLOR_PATTERN", "FONT_PATTERN", "SIZE_REGEX", "HeaderFooter", "HeaderFooterItem"]

FONT_PATTERN = '&"(?P<font>.+)"'
COLOR_PATTERN = "&K(?P<color>[A-F0-9]{6})"
SIZE_REGEX = r"&(?P<size>\d+\s?)"
_FORMAT = re.compile(f"{FONT_PATTERN}|{COLOR_PATTERN}|{SIZE_REGEX}")
_LONG_CODES = {
    "&[Tab]": "&A", "&[Pages]": "&N", "&[Date]": "&D", "&[Path]": "&Z", "&[Page]": "&P", "&[Time]": "&T",
    "&[File]": "&F", "&[Picture]": "&G",
}  # fmt: skip
_LONG = re.compile("|".join(re.escape(k) for k in _LONG_CODES))
_ITEMS = ("oddHeader", "oddFooter", "evenHeader", "evenFooter", "firstHeader", "firstFooter")


def _unescape_x(text: str) -> str:
    return re.sub(r"_x([0-9A-Fa-f]{4})_", lambda m: chr(int(m.group(1), 16)), text)


class _HeaderFooterPart:
    """One of the left, centre and right parts: text with font, size and colour."""

    def __init__(
        self, text: str | None = None, font: str | None = None, size: int | None = None, color: str | None = None
    ) -> None:
        self.text, self.font, self.size, self.color = text, font, size, color

    @override
    def __str__(self) -> str:
        codes: list[str] = []
        if self.font:
            codes.append(f'&"{self.font}"')
        if self.size:
            codes.append(f"&{self.size} ")
        if self.color:
            codes.append(f"&K{self.color}")
        return "".join(codes) + (self.text or "")

    def __bool__(self) -> bool:
        return bool(self.text)

    @override
    def __eq__(self, other: object) -> bool:
        return isinstance(other, _HeaderFooterPart) and (self.text, self.font, self.size, self.color) == (
            other.text,
            other.font,
            other.size,
            other.color,
        )

    __hash__: ClassVar[None]  # type: ignore[assignment]  # mutable: not hashable, as in xlcells

    @override
    def __repr__(self) -> str:
        return f"<_HeaderFooterPart text={self.text!r}>"

    @classmethod
    def from_str(cls, text: str) -> _HeaderFooterPart:
        font: str | None = None
        size: int | None = None
        color: str | None = None
        found: list[tuple[str, str, str]] = _FORMAT.findall(text)
        for f, c, s in found:
            if f:
                font = f
            if c:
                color = c
            if s:
                size = int(s)
        return cls(text=_FORMAT.sub("", text), font=font, size=size, color=color)


def _split(text: str) -> dict[str, str]:
    """Left, centre and right parts of a header text; text before any part code is the centre."""
    parts: dict[str, str] = {}
    current: str | None = None
    buf: list[str] = []
    i = 0
    while i < len(text):
        if text.startswith("&&", i):
            buf.append("&&")
            i += 2
            continue
        code = text[i : i + 2]
        if code in {"&L", "&C", "&R"}:
            if current is not None or buf:
                parts[current or "C"] = parts.get(current or "C", "") + "".join(buf)
            current, buf = code[1], []
            i += 2
            continue
        buf.append(text[i])
        i += 1
    if current is not None or buf:
        parts[current or "C"] = parts.get(current or "C", "") + "".join(buf)
    return parts


class HeaderFooterItem:
    """A header or footer: three parts."""

    def __init__(
        self,
        left: _HeaderFooterPart | None = None,
        right: _HeaderFooterPart | None = None,
        center: _HeaderFooterPart | None = None,
    ) -> None:
        """The parts; empty ones by default."""
        self.left = left if left is not None else _HeaderFooterPart()
        self.center = center if center is not None else _HeaderFooterPart()
        self.right = right if right is not None else _HeaderFooterPart()

    @property
    def centre(self) -> _HeaderFooterPart:
        """The centre part."""
        return self.center

    @centre.setter
    def centre(self, value: _HeaderFooterPart) -> None:
        self.center = value

    @override
    def __str__(self) -> str:
        """The text with Excel's codes."""
        out: list[str] = []
        for key, part in (("L", self.left), ("C", self.center), ("R", self.right)):
            if part.text is not None:
                out.append(f"&{key}{part}")
        return _LONG.sub(lambda m: _LONG_CODES[m.group(0)], "".join(out))

    def __bool__(self) -> bool:
        """Whether any part has text."""
        return any([self.left, self.center, self.right])

    @override
    def __eq__(self, other: object) -> bool:
        """The same parts."""
        return isinstance(other, HeaderFooterItem) and (self.left, self.center, self.right) == (
            other.left,
            other.center,
            other.right,
        )

    __hash__: ClassVar[None]  # type: ignore[assignment]  # mutable: not hashable, as in xlcells

    @classmethod
    def _from_text(cls, text: str) -> HeaderFooterItem:
        return _item_from_text(text)


def _item_from_text(text: str) -> HeaderFooterItem:
    parts = {k: _HeaderFooterPart.from_str(v) for k, v in _split(_unescape_x(text)).items()}
    return HeaderFooterItem(left=parts.get("L"), center=parts.get("C"), right=parts.get("R"))


class HeaderFooter(Element):
    """The headers and footers of a sheet."""

    tagname = "headerFooter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("differentOddEven", bool, None), ("differentFirst", bool, None), ("scaleWithDoc", bool, None),
        ("alignWithMargins", bool, None),
    )  # fmt: skip
    _ITEMS: ClassVar[tuple[str, ...]] = _ITEMS
    differentOddEven: bool | None
    differentFirst: bool | None
    scaleWithDoc: bool | None
    alignWithMargins: bool | None
    oddHeader: HeaderFooterItem
    oddFooter: HeaderFooterItem
    evenHeader: HeaderFooterItem
    evenFooter: HeaderFooterItem
    firstHeader: HeaderFooterItem
    firstFooter: HeaderFooterItem

    def __init__(
        self,
        differentOddEven: bool | None = None,
        differentFirst: bool | None = None,
        scaleWithDoc: bool | None = None,
        alignWithMargins: bool | None = None,
        **items: HeaderFooterItem | None,
    ) -> None:
        """The flags and the items by name (`oddHeader`, ...); empty items by default."""
        Element.__init__(
            self,
            differentOddEven=differentOddEven,
            differentFirst=differentFirst,
            scaleWithDoc=scaleWithDoc,
            alignWithMargins=alignWithMargins,
        )
        for name in self._ITEMS:
            setattr(self, name, items.pop(name, None) or HeaderFooterItem())
        if items:
            raise TypeError(f"unexpected keyword argument {next(iter(items))!r}")

    def _item(self, name: str) -> HeaderFooterItem:
        item: HeaderFooterItem = getattr(self, name)
        return item

    @override
    def _key(self) -> tuple[object, ...]:
        return Element._key(self) + tuple(str(self._item(n)) for n in self._ITEMS)

    @override
    def _inner_xml(self) -> str:
        out: list[str] = []
        for name in self._ITEMS:
            text = str(self._item(name))
            if text:
                out.append(f"<{name}>{esc(text, quote=False)}</{name}>")
        return "".join(out) + "".join(self._other_children)

    def __bool__(self) -> bool:
        """Whether a flag is set or an item has text."""
        return any(getattr(self, a[0]) for a in self._attrs) or any(self._item(n) for n in self._ITEMS)

    @override
    def _is_empty(self) -> bool:
        return not self and not self._other

    @classmethod
    @override
    def _from_element(cls, el: ET.Element) -> Self:
        obj = super()._from_element(el)
        for name in cls._ITEMS:
            setattr(obj, name, HeaderFooterItem())
        keep: list[str] = []
        for child in el:
            name = local(child.tag)
            if name in cls._ITEMS:
                setattr(obj, name, _item_from_text(child.text or ""))
            else:
                keep.append(ET.tostring(child, encoding="unicode"))
        obj._other_children = keep
        return obj
