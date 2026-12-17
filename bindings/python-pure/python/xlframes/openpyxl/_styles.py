# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the classes of the facade read and write each other's XML through `_xml` and `_from`)
"""Cell formats with everything the file format holds.

Colours by RGB, theme, index or automatic with tint; fonts with family, scheme and effects;
pattern and gradient fills; borders with diagonals; alignment; protection. Each object reads
itself from and writes itself to its SpreadsheetML element.

Behaves like openpyxl's style objects (same names, defaults and aliases; immutable in use,
compared by value, hashable).
"""

from __future__ import annotations

import xml.etree.ElementTree as ET
from collections.abc import Iterable, Iterator
from typing import ClassVar, Self

from typing_extensions import override

__all__ = [
    "BLACK", "DEFAULT_ALIGNMENT", "DEFAULT_BORDER", "DEFAULT_FILL", "DEFAULT_FONT", "DEFAULT_PROTECTION", "Alignment",
    "Border", "Color", "Fill", "Font", "GradientFill", "PatternFill", "Protection", "Side", "Stop",
]  # fmt: skip

_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
BLACK = "00000000"

#: A number as the style objects take it (also as text, as read from a file).
Number = int | float | str


def _esc(text: object) -> str:
    return str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def _num(value: Number) -> str:
    """A number as the file writes it: 1 not 1.0."""
    number = float(value)
    return str(int(number)) if number == int(number) and abs(number) < 1e15 else repr(number)


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def _argb(value: object) -> str | None:
    """A colour as openpyxl stores it: 8 hex digits; 6 digits get the prefix 00."""
    if value is None:
        return None
    if isinstance(value, Color):
        return value.rgb
    text = str(value)
    return "00" + text if len(text) == 6 else text


def _flag(text: str | None) -> bool:
    return text not in {"0", "false", "False"}


class _Value:
    """Base of the style objects: compared and hashed by their fields."""

    _fields: ClassVar[tuple[str, ...]] = ()

    def _key(self) -> tuple[object, ...]:
        return tuple(getattr(self, f) for f in self._fields)

    @override
    def __eq__(self, other: object) -> bool:
        """Equal: of the same class with the same fields."""
        return isinstance(other, _Value) and type(other) is type(self) and self._key() == other._key()

    @override
    def __ne__(self, other: object) -> bool:
        """Not equal."""
        return not self == other

    @override
    def __hash__(self) -> int:
        """The hash of the class name and the fields."""
        return hash((type(self).__name__, *self._key()))

    @override
    def __repr__(self) -> str:
        """The class and its fields."""
        fields = ", ".join(f"{f}={getattr(self, f)!r}" for f in self._fields)
        return f"{type(self).__name__}({fields})"

    def copy(self, **changes: object) -> Self:
        """A copy with some fields changed (as openpyxl 2.x offered)."""
        new = type(self).__new__(type(self))
        new.__dict__.update(self.__dict__)
        for name, value in changes.items():
            setattr(new, name, value)
        return new

    def __iter__(self) -> Iterator[tuple[str, str]]:
        """(name, text) of the fields that are set, as openpyxl's objects give them."""
        for name in self._fields:
            value: object = getattr(self, name)
            if value is not None and not isinstance(value, _Value):
                yield name, str(value)

    def __copy__(self) -> Self:
        """A copy."""
        return self.copy()


class Color(_Value):
    """A colour: `rgb` (ARGB), `indexed` (palette), `theme` (with `tint`) or `auto`."""

    _fields = ("rgb", "indexed", "auto", "theme", "tint", "type")

    rgb: str | None
    indexed: int | None
    auto: bool | None
    theme: int | None
    tint: float
    type: str

    def __init__(
        self,
        rgb: object = BLACK,
        indexed: Number | None = None,
        auto: object = None,
        theme: Number | None = None,
        tint: Number | None = 0.0,
        index: Number | None = None,
        type: str = "rgb",
    ) -> None:
        """A colour by one of `indexed` (or `index`), `theme`, `auto` or `rgb`, in this order."""
        del type  # worked out from the other arguments, as in openpyxl
        if index is not None:
            indexed = index
        self.rgb = self.indexed = self.auto = self.theme = None
        if indexed is not None:
            self.type, self.indexed = "indexed", int(indexed)
        elif theme is not None:
            self.type, self.theme = "theme", int(theme)
        elif auto is not None:
            self.type, self.auto = "auto", bool(auto)
        else:
            self.type, self.rgb = "rgb", _argb(rgb)
        self.tint = float(tint or 0.0)

    @property
    def value(self) -> str | int | bool | None:
        """The colour in its kind: the ARGB text, the index, the theme number or the auto flag."""
        if self.type == "indexed":
            return self.indexed
        if self.type == "theme":
            return self.theme
        if self.type == "auto":
            return self.auto
        return self.rgb

    @property
    def index(self) -> str | int | bool | None:
        """As `value`."""
        return self.value

    def _xml(self, tag: str = "color") -> str:
        attr = {"rgb": ' rgb="{0}"', "indexed": ' indexed="{0}"', "theme": ' theme="{0}"', "auto": ' auto="{0}"'}[
            self.type
        ]
        value = self.value if self.type != "auto" else int(bool(self.auto))
        tint = f' tint="{_num(self.tint)}"' if self.tint else ""
        return f"<{tag}{attr.format(_esc(value))}{tint}/>"

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        a = el.attrib
        tint = float(a.get("tint", 0) or 0)
        if "indexed" in a:
            return cls(indexed=int(a["indexed"]), tint=tint)
        if "theme" in a:
            return cls(theme=int(a["theme"]), tint=tint)
        if "auto" in a:
            return cls(auto=_flag(a["auto"]), tint=tint)
        return cls(rgb=a.get("rgb", BLACK), tint=tint)


def _color(value: object) -> Color | None:
    return None if value is None else value if isinstance(value, Color) else Color(value)


class Font(_Value):
    """A font.

    Name, size, bold, italic, underline, strike, colour, vertical position (`superscript`,
    `subscript`), family, scheme, charset and the outline, shadow, condense and extend effects.
    """

    _fields = (
        "name", "charset", "family", "b", "i", "strike", "outline", "shadow", "condense", "color", "extend", "sz", "u",
        "vertAlign", "scheme",
    )  # fmt: skip
    UNDERLINE_DOUBLE = "double"
    UNDERLINE_DOUBLE_ACCOUNTING = "doubleAccounting"
    UNDERLINE_SINGLE = "single"
    UNDERLINE_SINGLE_ACCOUNTING = "singleAccounting"

    name: str | None
    sz: float | None
    b: bool
    i: bool
    u: str | None
    strike: bool | None
    color: Color | None
    vertAlign: str | None
    family: float | None
    scheme: str | None
    charset: int | None
    outline: bool | None
    shadow: bool | None
    condense: bool | None
    extend: bool | None

    def __init__(
        self,
        name: str | None = None,
        sz: Number | None = None,
        b: bool | None = None,
        i: bool | None = None,
        charset: Number | None = None,
        u: str | None = None,
        strike: bool | None = None,
        color: object = None,
        scheme: str | None = None,
        family: Number | None = None,
        size: Number | None = None,
        bold: bool | None = None,
        italic: bool | None = None,
        strikethrough: bool | None = None,
        underline: str | None = None,
        vertAlign: str | None = None,
        outline: bool | None = None,
        shadow: bool | None = None,
        condense: bool | None = None,
        extend: bool | None = None,
    ) -> None:
        """A font; `size`, `bold`, `italic`, `strikethrough` and `underline` are openpyxl's aliases."""
        self.name = name
        given = sz if sz is not None else size
        self.sz = float(given) if given is not None else None
        self.b = bool(b if b is not None else bold)
        self.i = bool(i if i is not None else italic)
        self.u = u if u is not None else underline
        self.strike = strike if strike is not None else strikethrough
        self.color = _color(color)
        self.vertAlign, self.scheme = vertAlign, scheme
        self.outline, self.shadow, self.condense, self.extend = outline, shadow, condense, extend
        self.family = float(family) if family is not None else None
        self.charset = int(charset) if charset is not None else None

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

    @property
    def strikethrough(self) -> bool | None:
        """As `strike`."""
        return self.strike

    def _xml(self, tag: str = "font") -> str:
        x: list[str] = []
        if self.b:
            x.append("<b/>")
        if self.i:
            x.append("<i/>")
        for name, value in (
            ("strike", self.strike),
            ("outline", self.outline),
            ("shadow", self.shadow),
            ("condense", self.condense),
            ("extend", self.extend),
        ):
            if value is not None:
                x.append(f"<{name}/>" if value else f'<{name} val="0"/>')
        if self.u:
            x.append("<u/>" if self.u == "single" else f'<u val="{_esc(self.u)}"/>')
        if self.vertAlign:
            x.append(f'<vertAlign val="{_esc(self.vertAlign)}"/>')
        if self.sz is not None:
            x.append(f'<sz val="{_num(self.sz)}"/>')
        if self.color is not None:
            x.append(self.color._xml())
        if self.name is not None:
            x.append(f'<name val="{_esc(self.name)}"/>')
        if self.family is not None:
            x.append(f'<family val="{_num(self.family)}"/>')
        if self.charset is not None:
            x.append(f'<charset val="{self.charset}"/>')
        if self.scheme:
            x.append(f'<scheme val="{_esc(self.scheme)}"/>')
        return "<{0}>{1}</{0}>".format(tag, "".join(x))

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        flags: dict[str, bool] = {}
        texts: dict[str, str | None] = {}
        u: str | None = None
        sz: float | None = None
        color: Color | None = None
        family: float | None = None
        charset: int | None = None
        for child in el:
            name, val = _local(child.tag), child.attrib.get("val")
            if name in {"b", "i", "strike", "outline", "shadow", "condense", "extend"}:
                flags[name] = _flag(val) if val is not None else True
            elif name == "u":
                u = val or "single"
                if u == "none":
                    u = None
            elif name == "sz":
                sz = float(_required(val))
            elif name == "color":
                color = Color._from(child)
            elif name in {"name", "vertAlign", "scheme"}:
                texts[name] = val
            elif name == "family":
                family = float(_required(val))
            elif name == "charset":
                charset = int(_required(val))
            elif name == "rFont":
                texts["name"] = val
        return cls(
            name=texts.get("name"),
            sz=sz,
            b=flags.get("b"),
            i=flags.get("i"),
            charset=charset,
            u=u,
            strike=flags.get("strike"),
            color=color,
            scheme=texts.get("scheme"),
            family=family,
            vertAlign=texts.get("vertAlign"),
            outline=flags.get("outline"),
            shadow=flags.get("shadow"),
            condense=flags.get("condense"),
            extend=flags.get("extend"),
        )


def _required(val: str | None) -> str:
    """The `val` of an element that needs one (`float(None)` fails as in xlcells, with a TypeError)."""
    if val is None:
        raise TypeError("float() argument must be a string or a real number, not 'NoneType'")
    return val


class Fill(_Value):
    """Base of the fills."""

    tagname: ClassVar[str] = ""

    def _xml(self, tag: str = "fill") -> str:
        raise NotImplementedError(f"{type(self).__name__} is no fill to write ({tag})")

    @classmethod
    def _from(cls, el: ET.Element) -> Fill:
        for child in el:
            if _local(child.tag) == "patternFill":
                return PatternFill._from(child)
            if _local(child.tag) == "gradientFill":
                return GradientFill._from(child)
        return PatternFill()


class PatternFill(Fill):
    """A fill with a pattern (`solid`, `gray125`, `lightGrid`, ...) in two colours."""

    _fields = ("patternType", "fgColor", "bgColor")
    tagname = "patternFill"

    patternType: str | None
    fgColor: Color
    bgColor: Color

    def __init__(
        self,
        patternType: str | None = None,
        fgColor: object = BLACK,
        bgColor: object = BLACK,
        fill_type: str | None = None,
        start_color: object = None,
        end_color: object = None,
    ) -> None:
        """A pattern fill; `fill_type`, `start_color` and `end_color` are openpyxl's aliases."""
        self.patternType = fill_type if fill_type is not None else patternType
        if self.patternType == "none":
            self.patternType = None  # as openpyxl: no pattern
        self.fgColor = _color(start_color if start_color is not None else fgColor) or Color()
        self.bgColor = _color(end_color if end_color is not None else bgColor) or Color()

    @property
    def fill_type(self) -> str | None:
        """As `patternType`."""
        return self.patternType

    @property
    def start_color(self) -> Color:
        """As `fgColor`."""
        return self.fgColor

    @property
    def end_color(self) -> Color:
        """As `bgColor`."""
        return self.bgColor

    @override
    def _xml(self, tag: str = "fill") -> str:
        inner = ""
        if self.fgColor != Color():
            inner += self.fgColor._xml("fgColor")
        if self.bgColor != Color():
            inner += self.bgColor._xml("bgColor")
        kind = f' patternType="{_esc(self.patternType)}"' if self.patternType else ""
        body = f"<patternFill{kind}>{inner}</patternFill>" if inner else f"<patternFill{kind}/>"
        return f"<{tag}>{body}</{tag}>"

    @classmethod
    @override
    def _from(cls, el: ET.Element) -> PatternFill:
        colors: dict[str, Color] = {}
        for child in el:
            if _local(child.tag) in {"fgColor", "bgColor"}:
                colors[_local(child.tag)] = Color._from(child)
        return cls(
            patternType=el.attrib.get("patternType"),
            fgColor=colors.get("fgColor", BLACK),
            bgColor=colors.get("bgColor", BLACK),
        )


class Stop(_Value):
    """A colour at a position (0 to 1) of a gradient."""

    _fields = ("color", "position")

    color: Color | None
    position: float

    def __init__(self, color: object, position: Number) -> None:
        """A stop of a gradient."""
        self.color = _color(color)
        self.position = float(position)


class GradientFill(Fill):
    """A gradient.

    `linear` at an angle (`degree`) or `path` from the edges; `stop` is a list of colours
    (spread evenly) or of `Stop`s.
    """

    _fields = ("type", "degree", "left", "right", "top", "bottom", "stop")
    tagname = "gradientFill"

    type: str
    degree: float
    left: float
    right: float
    top: float
    bottom: float
    stop: tuple[Stop, ...]

    def __init__(
        self,
        type: str = "linear",
        degree: Number = 0,
        left: Number = 0,
        right: Number = 0,
        top: Number = 0,
        bottom: Number = 0,
        stop: Iterable[object] = (),
        fill_type: str | None = None,
    ) -> None:
        """A gradient fill; `fill_type` is openpyxl's alias of `type`."""
        self.type = fill_type if fill_type is not None else type
        self.degree, self.left, self.right = float(degree), float(left), float(right)
        self.top, self.bottom = float(top), float(bottom)
        given = list(stop)
        n = len(given)
        self.stop = tuple(
            s if isinstance(s, Stop) else Stop(s, i / (n - 1) if n > 1 else 0) for i, s in enumerate(given)
        )

    @property
    def fill_type(self) -> str:
        """As `type`."""
        return self.type

    @override
    def _xml(self, tag: str = "fill") -> str:
        attrs = f' type="{_esc(self.type)}"'
        for name, value in (
            ("degree", self.degree),
            ("left", self.left),
            ("right", self.right),
            ("top", self.top),
            ("bottom", self.bottom),
        ):
            if value:
                attrs += f' {name}="{_num(value)}"'
        stops = "".join(
            f'<stop position="{_num(s.position)}">{s.color._xml() if s.color is not None else ""}</stop>'
            for s in self.stop
        )
        return f"<{tag}><gradientFill{attrs}>{stops}</gradientFill></{tag}>"

    @classmethod
    @override
    def _from(cls, el: ET.Element) -> GradientFill:
        a = el.attrib
        stops: list[Stop] = []
        for child in el:
            if _local(child.tag) == "stop":
                colour = next((c for c in child if _local(c.tag) == "color"), None)
                stops.append(
                    Stop(
                        Color._from(colour) if colour is not None else Color(),
                        float(child.attrib.get("position", 0)),
                    )
                )
        return cls(
            type=a.get("type", "linear"),
            degree=float(a.get("degree", 0)),
            left=float(a.get("left", 0)),
            right=float(a.get("right", 0)),
            top=float(a.get("top", 0)),
            bottom=float(a.get("bottom", 0)),
            stop=stops,
        )


class Side(_Value):
    """One line of a border: its style (`thin`, `double`, ...) and colour."""

    _fields = ("style", "color")

    style: str | None
    color: Color | None

    def __init__(self, style: str | None = None, color: object = None, border_style: str | None = None) -> None:
        """A line; `border_style` is openpyxl's alias of `style`."""
        self.style = style if style is not None else border_style
        self.color = _color(color)

    @property
    def border_style(self) -> str | None:
        """As `style`."""
        return self.style

    def _xml(self, tag: str) -> str:
        attrs = f' style="{_esc(self.style)}"' if self.style else ""
        return f"<{tag}{attrs}>{self.color._xml()}</{tag}>" if self.color is not None else f"<{tag}{attrs}/>"

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        colour = next((c for c in el if _local(c.tag) == "color"), None)
        style = el.attrib.get("style")
        return cls(style=None if style == "none" else style, color=Color._from(colour) if colour is not None else None)


class Border(_Value):
    """The lines around (and across) a cell."""

    _fields = (
        "left", "right", "top", "bottom", "diagonal", "vertical", "horizontal", "diagonalUp", "diagonalDown", "outline",
        "start", "end",
    )  # fmt: skip
    _SIDES = ("start", "end", "left", "right", "top", "bottom", "diagonal", "vertical", "horizontal")

    left: Side
    right: Side
    top: Side
    bottom: Side
    diagonal: Side
    vertical: Side | None
    horizontal: Side | None
    start: Side | None
    end: Side | None
    diagonalUp: bool
    diagonalDown: bool
    outline: bool
    diagonal_direction: object

    def __init__(
        self,
        left: Side | None = None,
        right: Side | None = None,
        top: Side | None = None,
        bottom: Side | None = None,
        diagonal: Side | None = None,
        diagonal_direction: object = None,
        vertical: Side | None = None,
        horizontal: Side | None = None,
        diagonalUp: object = False,
        diagonalDown: object = False,
        outline: object = True,
        start: Side | None = None,
        end: Side | None = None,
    ) -> None:
        """A border; missing sides are empty lines."""
        self.left, self.right, self.top, self.bottom = left or Side(), right or Side(), top or Side(), bottom or Side()
        self.diagonal = diagonal or Side()
        self.vertical, self.horizontal, self.start, self.end = vertical, horizontal, start, end
        self.diagonalUp, self.diagonalDown, self.outline = bool(diagonalUp), bool(diagonalDown), bool(outline)
        self.diagonal_direction = diagonal_direction

    def _xml(self, tag: str = "border") -> str:
        attrs = ""
        if self.diagonalUp:
            attrs += ' diagonalUp="1"'
        if self.diagonalDown:
            attrs += ' diagonalDown="1"'
        if not self.outline:
            attrs += ' outline="0"'
        sides = (
            ("left", self.left),
            ("right", self.right),
            ("top", self.top),
            ("bottom", self.bottom),
            ("diagonal", self.diagonal),
        )
        inner = "".join(side._xml(name) for name, side in sides)
        inner += "".join(
            side._xml(name)
            for name, side in (("vertical", self.vertical), ("horizontal", self.horizontal))
            if side is not None
        )
        return f"<{tag}{attrs}>{inner}</{tag}>"

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        sides: dict[str, Side] = {}
        for child in el:
            name = _local(child.tag)
            if name in cls._SIDES:
                sides[{"start": "left", "end": "right"}.get(name, name)] = Side._from(child)
        a = el.attrib
        return cls(
            left=sides.get("left"),
            right=sides.get("right"),
            top=sides.get("top"),
            bottom=sides.get("bottom"),
            diagonal=sides.get("diagonal"),
            vertical=sides.get("vertical"),
            horizontal=sides.get("horizontal"),
            diagonalUp=_flag(a.get("diagonalUp", "0")),
            diagonalDown=_flag(a.get("diagonalDown", "0")),
            outline=_flag(a.get("outline", "1")),
        )


class Alignment(_Value):
    """Where content sits in a cell.

    Horizontal and vertical alignment, rotation, wrap, shrink to fit, indent, reading order.
    """

    _fields = (
        "horizontal", "vertical", "textRotation", "wrapText", "shrinkToFit", "indent", "relativeIndent",
        "justifyLastLine", "readingOrder",
    )  # fmt: skip

    horizontal: str | None
    vertical: str | None
    textRotation: int
    wrapText: bool | None
    shrinkToFit: bool | None
    indent: float
    relativeIndent: float
    justifyLastLine: bool | None
    readingOrder: float

    def __init__(
        self,
        horizontal: str | None = None,
        vertical: str | None = None,
        textRotation: Number | None = 0,
        wrapText: bool | None = None,
        shrinkToFit: bool | None = None,
        indent: Number | None = 0,
        relativeIndent: Number | None = 0,
        justifyLastLine: bool | None = None,
        readingOrder: Number | None = 0,
        text_rotation: Number | None = None,
        wrap_text: bool | None = None,
        shrink_to_fit: bool | None = None,
        mergeCell: object = None,
    ) -> None:
        """An alignment; `text_rotation`, `wrap_text` and `shrink_to_fit` are openpyxl's aliases."""
        del mergeCell  # accepted and ignored, as openpyxl does
        self.horizontal, self.vertical = horizontal, vertical
        self.textRotation = int(text_rotation if text_rotation is not None else textRotation or 0)
        self.wrapText = wrap_text if wrap_text is not None else wrapText
        self.shrinkToFit = shrink_to_fit if shrink_to_fit is not None else shrinkToFit
        self.indent, self.relativeIndent = float(indent or 0), float(relativeIndent or 0)
        self.readingOrder = float(readingOrder or 0)
        self.justifyLastLine = justifyLastLine

    @property
    def text_rotation(self) -> int:
        """As `textRotation`."""
        return self.textRotation

    @property
    def wrap_text(self) -> bool | None:
        """As `wrapText`."""
        return self.wrapText

    @property
    def shrink_to_fit(self) -> bool | None:
        """As `shrinkToFit`."""
        return self.shrinkToFit

    def _xml(self, tag: str = "alignment") -> str:
        attrs = ""
        for name in self._fields:
            value: object = getattr(self, name)
            if value is None or (name in {"textRotation", "indent", "relativeIndent", "readingOrder"} and not value):
                continue
            if isinstance(value, bool):
                text = "1" if value else "0"
            elif isinstance(value, (int, float)):
                text = _num(value)
            else:
                text = _esc(value)
            attrs += f' {name}="{text}"'
        return f"<{tag}{attrs}/>"

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        flags: dict[str, bool] = {}
        numbers: dict[str, float] = {}
        texts: dict[str, str] = {}
        rotation = 0
        for key, value in el.attrib.items():
            if key in {"wrapText", "shrinkToFit", "justifyLastLine"}:
                flags[key] = _flag(value)
            elif key == "textRotation":
                rotation = int(float(value))
            elif key in {"indent", "relativeIndent", "readingOrder"}:
                numbers[key] = float(value)
            elif key in {"horizontal", "vertical"}:
                texts[key] = value
        return cls(
            horizontal=texts.get("horizontal"),
            vertical=texts.get("vertical"),
            textRotation=rotation,
            wrapText=flags.get("wrapText"),
            shrinkToFit=flags.get("shrinkToFit"),
            indent=numbers.get("indent", 0),
            relativeIndent=numbers.get("relativeIndent", 0),
            justifyLastLine=flags.get("justifyLastLine"),
            readingOrder=numbers.get("readingOrder", 0),
        )


class Protection(_Value):
    """Whether a cell is locked and its formula hidden when the sheet is protected."""

    _fields = ("locked", "hidden")

    locked: bool
    hidden: bool

    def __init__(self, locked: object = True, hidden: object = False) -> None:
        """Locked (default) and not hidden."""
        self.locked, self.hidden = bool(locked), bool(hidden)

    def _xml(self, tag: str = "protection") -> str:
        return f'<{tag} locked="{int(self.locked)}" hidden="{int(self.hidden)}"/>'

    @classmethod
    def _from(cls, el: ET.Element) -> Self:
        return cls(locked=_flag(el.attrib.get("locked", "1")), hidden=_flag(el.attrib.get("hidden", "0")))


def _element(xml: str) -> ET.Element:  # pyright: ignore[reportUnusedFunction] - for the other modules
    return ET.fromstring(xml)  # noqa: S314 - XML the reader of xlframes or this package wrote


# Excel's (and openpyxl's) default: the theme's body font in the theme's text colour.
DEFAULT_FONT = Font(name="Calibri", sz=11, family=2, color=Color(theme=1), scheme="minor")
DEFAULT_FILL = PatternFill()
DEFAULT_BORDER = Border()
DEFAULT_ALIGNMENT = Alignment()
DEFAULT_PROTECTION = Protection()
