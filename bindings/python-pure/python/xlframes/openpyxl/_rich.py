# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# mypy: disable-error-code="override"
# (`+` and `+=` of rich text take any parts and check them; mypy wants list's own items only)
# (the classes of the facade read and write each other's XML through `_xml` and `_from`)
"""Text inside a cell.

The font of a formatted run (`InlineFont`), runs, phonetic guides, and formatted text
(`CellRichText` of `str` and `TextBlock` parts). Behaves like openpyxl's classes of the same
names (same constructor forms, merging of neighbours with equal formatting, `as_list`, `+`,
`+=`).
"""

from __future__ import annotations

import xml.etree.ElementTree as ET
from collections.abc import Iterable
from copy import copy
from typing import TYPE_CHECKING, Self, SupportsIndex, cast, overload

from typing_extensions import override

from ._styles import Color, Number, _color, _esc, _flag, _local, _num, _Value
from ._xstring import t_element, unescape

__all__ = ["CellRichText", "InlineFont", "PhoneticProperties", "PhoneticText", "RichText", "Text", "TextBlock"]

_FLAGS = ("b", "i", "strike", "outline", "shadow", "condense", "extend")


class InlineFont(_Value):
    """The font of a run (`<rPr>`): like `Font`, with the name in `rFont`.

    Unset attributes are None and come from the cell's font.
    """

    _fields = (
        "rFont", "charset", "family", "b", "i", "strike", "outline", "shadow", "condense", "extend", "color", "sz", "u",
        "vertAlign", "scheme",
    )  # fmt: skip
    tagname = "RPrElt"

    rFont: str | None
    charset: int | None
    family: float | None
    b: bool
    i: bool
    strike: bool | None
    outline: bool | None
    shadow: bool | None
    condense: bool | None
    extend: bool | None
    color: Color | None
    sz: float | None
    u: str | None
    vertAlign: str | None
    scheme: str | None

    def __init__(
        self,
        rFont: str | None = None,
        charset: Number | None = None,
        family: Number | None = None,
        b: bool | None = None,
        i: bool | None = None,
        strike: bool | None = None,
        outline: bool | None = None,
        shadow: bool | None = None,
        condense: bool | None = None,
        extend: bool | None = None,
        color: object = None,
        sz: Number | None = None,
        u: str | None = None,
        vertAlign: str | None = None,
        scheme: str | None = None,
    ) -> None:
        """The font of a run; what is left out comes from the cell."""
        self.rFont = rFont
        self.charset = None if charset is None else int(charset)
        self.family = None if family is None else float(family)
        self.b, self.i = bool(b), bool(i)
        self.strike, self.outline, self.shadow, self.condense, self.extend = strike, outline, shadow, condense, extend
        self.color = _color(color)
        self.sz = None if sz is None else float(sz)
        self.u, self.vertAlign, self.scheme = u, vertAlign, scheme

    @property
    def name(self) -> str | None:
        """As `rFont`."""
        return self.rFont

    @property
    def bold(self) -> bool:
        """As `b`."""
        return self.b

    @property
    def italic(self) -> bool:
        """As `i`."""
        return self.i

    @property
    def size(self) -> float | None:
        """As `sz`."""
        return self.sz

    @property
    def underline(self) -> str | None:
        """As `u`."""
        return self.u

    def _xml(self, tag: str = "rPr") -> str:
        x: list[str] = []
        if self.rFont is not None:
            x.append(f'<rFont val="{_esc(self.rFont)}"/>')
        if self.charset is not None:
            x.append(f'<charset val="{self.charset}"/>')
        if self.family is not None:
            x.append(f'<family val="{_num(self.family)}"/>')
        for name in _FLAGS:
            value: bool | None = getattr(self, name)
            if value:
                x.append(f"<{name}/>")
            elif value is not None and name not in {"b", "i"}:
                x.append(f'<{name} val="0"/>')
        if self.color is not None:
            x.append(self.color._xml())
        if self.sz is not None:
            x.append(f'<sz val="{_num(self.sz)}"/>')
        if self.u:
            x.append("<u/>" if self.u == "single" else f'<u val="{_esc(self.u)}"/>')
        if self.vertAlign:
            x.append(f'<vertAlign val="{_esc(self.vertAlign)}"/>')
        if self.scheme:
            x.append(f'<scheme val="{_esc(self.scheme)}"/>')
        return "<{0}>{1}</{0}>".format(tag, "".join(x))

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        flags: dict[str, bool] = {}
        texts: dict[str, str | None] = {}
        numbers: dict[str, float] = {}
        charset: int | None = None
        u: str | None = None
        color: Color | None = None
        for child in el:
            name, val = _local(child.tag), child.attrib.get("val")
            if name in _FLAGS:
                flags[name] = _flag(val) if val is not None else True
            elif name == "u":
                u = None if val == "none" else (val or "single")
            elif name == "color":
                color = Color._from(child)
            elif name in {"rFont", "vertAlign", "scheme"}:
                texts[name] = val
            elif name == "name":  # some writers use the element of <font>
                texts["rFont"] = val
            elif name in {"sz", "family"} and val is not None:
                numbers[name] = float(val)
            elif name == "charset" and val is not None:
                charset = int(val)
        return cls(
            rFont=texts.get("rFont"),
            charset=charset,
            family=numbers.get("family"),
            b=flags.get("b"),
            i=flags.get("i"),
            strike=flags.get("strike"),
            outline=flags.get("outline"),
            shadow=flags.get("shadow"),
            condense=flags.get("condense"),
            extend=flags.get("extend"),
            color=color,
            sz=numbers.get("sz"),
            u=u,
            vertAlign=texts.get("vertAlign"),
            scheme=texts.get("scheme"),
        )


class RichText(_Value):
    """One run: its font (`rPr`, alias `font`) and text (`t`, alias `text`)."""

    _fields = ("rPr", "t")
    tagname = "RElt"

    def __init__(self, rPr: InlineFont | None = None, t: str | None = None) -> None:
        """A run."""
        self.rPr, self.t = rPr, t

    @property
    def font(self) -> InlineFont | None:
        """As `rPr`."""
        return self.rPr

    @property
    def text(self) -> str | None:
        """As `t`."""
        return self.t


class PhoneticText(_Value):
    """A phonetic guide (`<rPh>`) over the characters sb to eb."""

    _fields = ("sb", "eb", "t")
    tagname = "rPh"

    def __init__(self, sb: int | None = None, eb: int | None = None, t: str | None = None) -> None:
        """A guide."""
        self.sb, self.eb, self.t = sb, eb, t

    @property
    def text(self) -> str | None:
        """As `t`."""
        return self.t


class PhoneticProperties(_Value):
    """The settings of phonetic guides (`<phoneticPr>`)."""

    _fields = ("fontId", "type", "alignment")
    tagname = "phoneticPr"

    def __init__(self, fontId: int | None = None, type: str | None = None, alignment: str | None = None) -> None:
        """The settings."""
        self.fontId, self.type, self.alignment = fontId, type, alignment


class Text(_Value):
    """A string item: plain text (`t`) or runs (`r`), with phonetic guides."""

    _fields = ("t", "r", "rPh", "phoneticPr")
    tagname = "text"

    def __init__(
        self,
        t: str | None = None,
        r: Iterable[RichText] = (),
        rPh: Iterable[PhoneticText] = (),
        phoneticPr: PhoneticProperties | None = None,
    ) -> None:
        """A string item."""
        self.t, self.r, self.rPh, self.phoneticPr = t, list(r), list(rPh), phoneticPr

    @property
    def plain(self) -> str | None:
        """As `t`."""
        return self.t

    @property
    def formatted(self) -> list[RichText]:
        """As `r`."""
        return self.r

    @property
    def phonetic(self) -> list[PhoneticText]:
        """As `rPh`."""
        return self.rPh

    @property
    def content(self) -> str:
        """The text without formatting."""
        return (self.t or "") + "".join(r.t or "" for r in self.r)

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        t: str | None = None
        runs: list[RichText] = []
        guides: list[PhoneticText] = []
        props: PhoneticProperties | None = None
        for child in el:
            name = _local(child.tag)
            if name == "t":
                t = unescape(child.text or "")
            elif name == "r":
                font: InlineFont | None = None
                text: str | None = None
                for part in child:
                    if _local(part.tag) == "rPr":
                        font = InlineFont._from(part)
                    elif _local(part.tag) == "t":
                        text = unescape(part.text or "")
                runs.append(RichText(font, text))
            elif name == "rPh":
                guide = next((unescape(p.text or "") for p in child if _local(p.tag) == "t"), None)
                guides.append(PhoneticText(int(child.attrib.get("sb", 0)), int(child.attrib.get("eb", 0)), guide))
            elif name == "phoneticPr":
                a = child.attrib
                props = PhoneticProperties(
                    int(a["fontId"]) if "fontId" in a else None, a.get("type"), a.get("alignment")
                )
        return cls(t, runs, guides, props)


def _run_xml(font: InlineFont | None, text: str) -> str:
    return "<r>{}{}</r>".format(font._xml() if font is not None else "", t_element(text))


class TextBlock:
    """Text in one format."""

    def __init__(self, font: object, text: object) -> None:
        """Text in a font (an `InlineFont`)."""
        if not isinstance(font, InlineFont):
            raise TypeError(f"expected InlineFont, got {font!r}")
        self.font = font
        self.text = str(text)

    @override
    def __eq__(self, other: object) -> bool:
        """The same text in the same font."""
        return isinstance(other, TextBlock) and self.text == other.text and self.font == other.font

    @override
    def __hash__(self) -> int:
        """The hash of text and font."""
        return hash((self.text, self.font))

    @override
    def __str__(self) -> str:
        """The text."""
        return self.text

    @override
    def __repr__(self) -> str:
        """The text and the font (`default` for the cell's)."""
        font = self.font if self.font != InlineFont() else "default"
        return f"{type(self).__name__} text={self.text}, font={font}"

    def __copy__(self) -> TextBlock:
        """A copy."""
        return TextBlock(self.font, self.text)


if TYPE_CHECKING:
    _Slice = slice[SupportsIndex | None, SupportsIndex | None, SupportsIndex | None]
else:
    _Slice = slice  # not subscriptable at run time before Python 3.14

#: A part of rich text: text, text in a font, or a number (which openpyxl lets in too).
Part = str | TextBlock | int | float


def _part(value: object) -> Part:
    if not isinstance(value, (str, TextBlock, int, float)):
        raise TypeError(f"Illegal CellRichText element {value}")
    return value


class CellRichText(list[Part]):
    """A rich text string: a list of `str` and `TextBlock` parts.

    Built from a list, a tuple, several arguments, or one part.
    """

    def __init__(self, *args: object) -> None:
        """Rich text of the parts given."""
        if len(args) == 1:
            arg = args[0]
            if isinstance(arg, (list, tuple)):
                parts = CellRichText._check_rich_text(cast("Iterable[object]", arg))
            else:
                parts = [CellRichText._check_element(arg)]
        else:
            parts = CellRichText._check_rich_text(args)
        super().__init__(parts)

    @classmethod
    def _check_element(cls, value: object) -> Part:
        return _part(value)

    @classmethod
    def _check_rich_text(cls, rich_text: Iterable[object]) -> list[Part]:
        return [CellRichText._check_element(t) for t in rich_text]

    @classmethod
    def from_tree(cls, node: ET.Element) -> CellRichText | tuple[str]:
        """From a string item (`<si>` or `<is>` element)."""
        text = Text._from(node)
        if text.t:
            return (text.t,)
        parts: list[Part] = []
        for r in text.r:
            t = r.t or ""
            parts.append(TextBlock(r.rPr, t) if r.rPr is not None else t)
        return cls(parts)

    def _opt(self) -> Self:
        """Merge neighbours with the same format; drop empty parts."""
        out: list[Part] = []
        for t in self:
            if (isinstance(t, str) and not t) or (isinstance(t, TextBlock) and not t.text):
                continue
            if out and type(out[-1]) is type(t):
                last = out[-1]
                if isinstance(t, str) and isinstance(last, str):
                    out[-1] = last + t
                    continue
                if isinstance(t, TextBlock) and isinstance(last, TextBlock) and last.font == t.font:
                    out[-1] = TextBlock(t.font, last.text + t.text)
                    continue
            out.append(t)
        super().__setitem__(slice(None), out)
        return self

    @override
    def __iadd__(self, arg: Iterable[object]) -> Self:
        """Add parts and merge."""
        parts = CellRichText._check_rich_text(list(arg))
        super().__iadd__([copy(e) for e in parts])
        return self._opt()

    @override
    def __add__(self, arg: Iterable[object]) -> CellRichText:  # pyright: ignore[reportIncompatibleMethodOverride] - see above
        """New rich text of both, merged."""
        return CellRichText([copy(e) for e in [*self, *arg]])._opt()

    @overload
    def __setitem__(self, index: SupportsIndex, value: Part) -> None: ...
    @overload
    def __setitem__(self, index: _Slice, value: Iterable[Part]) -> None: ...
    @override
    def __setitem__(self, index: SupportsIndex | _Slice, value: object) -> None:
        """Set a part (checked), then merge."""
        part = CellRichText._check_element(value)
        if isinstance(index, slice):
            if not isinstance(part, str):
                raise TypeError("must assign iterable to extended slice")
            super().__setitem__(index, list(part))
        else:
            super().__setitem__(index, part)
        self._opt()

    @override
    def append(self, arg: object) -> None:
        """Add a part (checked)."""
        super().append(CellRichText._check_element(arg))

    @override
    def extend(self, arg: Iterable[object]) -> None:
        """Add parts (checked)."""
        super().extend(CellRichText._check_rich_text(arg))

    @override
    def __repr__(self) -> str:
        """`CellRichText([...])`."""
        return "CellRichText([{}])".format(", ".join(repr(s) for s in self))

    @override
    def __str__(self) -> str:
        """The text without formatting."""
        return "".join(str(s) for s in self)

    def as_list(self) -> list[str]:
        """The parts as plain strings."""
        return [str(s) for s in self]

    def _xml(self) -> str:
        """The content of the string item: one run per part."""
        return "".join(_run_xml(p.font if isinstance(p, TextBlock) else None, str(p)) for p in self)


def _from_xml(xml: str) -> str | CellRichText:  # pyright: ignore[reportUnusedFunction] - the loader uses it
    """The value openpyxl gives a string item with `rich_text=True`.

    A plain `str` when it holds no runs or one unformatted run, else `CellRichText`.
    """
    node = ET.fromstring(  # noqa: S314 - runs the reader of xlframes took out of a file it parsed
        f'<si xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">{xml}</si>'
    )
    value = CellRichText.from_tree(node)
    if isinstance(value, tuple):
        return value[0]  # plain text
    if len(value) == 0:
        return ""
    first = value[0]
    if len(value) == 1 and isinstance(first, str):
        return first
    return value
