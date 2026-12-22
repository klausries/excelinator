# SPDX-License-Identifier: MIT OR Apache-2.0
"""Cell formats as the reader keeps them (`xl_cells::Style`), and how the writer spells their parts.

A format has fields for what most files say (bold, a solid fill, thin borders …) and,
where a part of the file says more (theme colours, tints, gradients, diagonal borders,
font families), the XML of that part, which is written in place of the fields.
"""

from __future__ import annotations

import math
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from ._numbers import parse_f64, parse_u32

__all__ = ["Border", "NamedStyle", "Style", "TableStyle", "border_xml", "escape_attr", "escape_text", "fill_xml",
           "font_xml", "from_spec", "part_xml", "rust_display", "rust_number", "to_spec"]  # fmt: skip


class _Frozen(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class Border(_Frozen):
    """One side of a border: its style (`thin`, `double` …) and colour as ARGB."""

    style: str
    color: str | None = None


class Style(_Frozen):
    """A cell format."""

    num_format: str = "General"
    bold: bool = False
    italic: bool = False
    underline: str | None = None
    strike: bool = False
    font_name: str | None = None
    font_size: float | None = None
    font_color: str | None = None
    fill: str | None = None
    borders: tuple[Border | None, Border | None, Border | None, Border | None] = (None, None, None, None)
    h_align: str | None = None
    v_align: str | None = None
    wrap: bool = False
    rotation: int = Field(default=0, ge=0)
    indent: int = Field(default=0, ge=0)
    font_xml: str | None = None
    fill_xml: str | None = None
    border_xml: str | None = None
    alignment_xml: str | None = None
    protection_xml: str | None = None
    xf_attrs: tuple[tuple[str, str], ...] = ()
    named: str | None = None


class NamedStyle(_Frozen):
    """A named cell style (`Normal`, `Good`, one of the file's own)."""

    name: str
    style: Style
    builtin_id: int | None = None
    hidden: bool = False
    custom_builtin: bool = False
    i_level: int | None = None


class TableStyle(_Frozen):
    """A table style of the file: its elements as (type, stripe size, differential format XML)."""

    name: str
    table: bool = True
    pivot: bool = True
    elements: tuple[tuple[str, int | None, str], ...] = ()


def rust_number(n: float) -> str:
    """A number as the Rust writer spells it (`Display`, or `{:E}` outside 1e-5 to 1e16)."""
    if math.isnan(n):
        return "NaN"
    if math.isinf(n):
        return "inf" if n > 0 else "-inf"
    a = abs(n)
    if a != 0.0 and not 1e-5 <= a < 1e16:
        return rust_exp(n, "E")
    return rust_display(n)


def _shortest(n: float) -> Decimal:
    """The shortest digits that give `n` back, of two as near the one Rust takes (a finite `n`)."""
    shortest = Decimal(repr(n))
    # Of two shortest spellings exactly as far from the number, Python takes the even last
    # digit, Rust the one further from zero (`0.5 + 2**-17` is `0.5000076293945313` in Rust).
    step = Decimal(1).scaleb(shortest.as_tuple().exponent)  # type: ignore[arg-type]
    up = shortest.copy_abs() + step
    if (Decimal(n).copy_abs() - shortest.copy_abs()) * 2 == step and float(up) == abs(n):
        shortest = up.copy_sign(shortest)
    return shortest


def rust_display(n: float) -> str:
    """A number as Rust's `Display` writes it: the shortest digits, never an exponent."""
    if math.isnan(n):
        return "NaN"
    if math.isinf(n):
        return "inf" if n > 0 else "-inf"
    text = repr(n)
    if "e" not in text and len(text) <= 16:  # at most 15 digits: no two spellings are equally near
        return text.removesuffix(".0")
    text = format(_shortest(n), "f")
    if "." in text:
        text = text.rstrip("0").rstrip(".")
    return text


def rust_exp(n: float, mark: str = "e") -> str:
    """A finite number as Rust's `{:e}` (or `{:E}`) writes it: `1.5e-7`, `1e16`, `-2.25E3`."""
    d = _shortest(n).normalize()
    sign, digits, _ = d.as_tuple()
    rest = "".join(map(str, digits[1:]))
    mantissa = str(digits[0]) + ("." + rest if rest else "")
    return f"{'-' if sign else ''}{mantissa}{mark}{d.adjusted()}"


def rust_debug(n: float) -> str:
    """A number as Rust's `{:?}` writes it: `1.5`, `2.0`, `1e16`, `1.5e-5` (NaN and infinities as `repr`)."""
    if not math.isfinite(n):
        return repr(n)
    a = abs(n)
    if a != 0.0 and not 1e-4 <= a < 1e16:
        return rust_exp(n)
    text = rust_display(n)
    return text if "." in text else text + ".0"


def _looks_like_escape(s: str, i: int) -> bool:
    return (
        i + 6 < len(s)
        and s[i] == "_"
        and s[i + 1] == "x"
        and s[i + 6] == "_"
        and all(c in "0123456789abcdefABCDEF" for c in s[i + 2 : i + 6])
    )


def escape_text(s: str) -> str:
    """Element content escaped, with `_xHHHH_` for what XML cannot carry (`xml::escape_text`)."""
    out: list[str] = []
    for i, c in enumerate(s):
        if c == "&":
            out.append("&amp;")
        elif c == "<":
            out.append("&lt;")
        elif c == ">":
            out.append("&gt;")
        elif c == "_" and _looks_like_escape(s, i):
            out.append("_x005F_")
        elif c in "\t\n":
            out.append(c)
        elif ord(c) < 0x20 or c in "￾￿":
            out.append(f"_x{ord(c):04X}_")
        else:
            out.append(c)
    return "".join(out)


def escape_attr(s: str) -> str:
    """An attribute value escaped as the Rust writer does it (`xml::escape_attr`)."""
    return escape_text(s).replace('"', "&quot;").replace("\n", "&#10;").replace("\t", "&#9;")


def _color(c: str) -> str:
    return f'<color rgb="{escape_attr(c)}"/>'


def font_xml(s: Style) -> str:
    """The `<font>` the writer makes of the fields."""
    x = ["<font>"]
    if s.bold:
        x.append("<b/>")
    if s.italic:
        x.append("<i/>")
    if s.strike:
        x.append("<strike/>")
    if s.underline == "single":
        x.append("<u/>")
    elif s.underline is not None:
        x.append(f'<u val="{escape_attr(s.underline)}"/>')
    x.append(f'<sz val="{rust_number(11.0 if s.font_size is None else s.font_size)}"/>')
    # No font given: Excel's own default (the theme's body font in the theme's text colour).
    theme_font = s.font_name is None and s.font_color is None
    if s.font_color is not None:
        x.append(_color(s.font_color))
    elif theme_font:
        x.append('<color theme="1"/>')
    x.append(f'<name val="{escape_attr("Calibri" if s.font_name is None else s.font_name)}"/>')
    if s.font_name is None:
        x.append('<family val="2"/>')
    if theme_font:
        x.append('<scheme val="minor"/>')
    x.append("</font>")
    return "".join(x)


def fill_xml(s: Style) -> str:
    """The `<fill>` the writer makes of the fields."""
    if s.fill is not None:
        return (
            f'<fill><patternFill patternType="solid"><fgColor rgb="{escape_attr(s.fill)}"/>'
            '<bgColor indexed="64"/></patternFill></fill>'
        )
    return '<fill><patternFill patternType="none"/></fill>'


def border_xml(s: Style) -> str:
    """The `<border>` the writer makes of the fields."""
    x = ["<border>"]
    for name, side in zip(("left", "right", "top", "bottom"), s.borders, strict=True):
        if side is None:
            x.append(f"<{name}/>")
        else:
            color = "" if side.color is None else _color(side.color)
            x.append(f'<{name} style="{escape_attr(side.style)}">{color}</{name}>')
    x.append("<diagonal/></border>")
    return "".join(x)


_SIDES = ("bl", "br", "bt", "bb")


def to_spec(s: Style) -> str:
    """The style as `key=value` fields separated by U+001F (`Style::to_spec` of the Rust side)."""
    f = [f"fmt={s.num_format}"]

    def put(k: str, v: str | None) -> None:
        if v is not None:
            f.append(f"{k}={v}")

    put("b", "1" if s.bold else None)
    put("i", "1" if s.italic else None)
    put("u", s.underline)
    put("strike", "1" if s.strike else None)
    put("font", s.font_name)
    put("sz", None if s.font_size is None else rust_display(s.font_size))
    put("color", s.font_color)
    put("fill", s.fill)
    for k, b in zip(_SIDES, s.borders, strict=True):
        put(k, None if b is None else (b.style if b.color is None else f"{b.style}:{b.color}"))
    put("h", s.h_align)
    put("v", s.v_align)
    put("wrap", "1" if s.wrap else None)
    put("rot", str(s.rotation) if s.rotation else None)
    put("indent", str(s.indent) if s.indent else None)
    put("fontxml", s.font_xml)
    put("fillxml", s.fill_xml)
    put("borderxml", s.border_xml)
    put("alignxml", s.alignment_xml)
    put("protxml", s.protection_xml)
    for k, v in s.xf_attrs:
        put(f"xf.{k}", v)
    put("named", s.named)
    return "\x1f".join(f)


def from_spec(spec: str) -> Style:
    """The inverse of `to_spec` (`Style::from_spec`); unknown keys are ignored."""
    fields: dict[str, object] = {}
    borders: list[Border | None] = [None, None, None, None]
    xf: list[tuple[str, str]] = []
    texts = {"u": "underline", "font": "font_name", "color": "font_color", "fill": "fill", "h": "h_align",
             "v": "v_align", "fontxml": "font_xml", "fillxml": "fill_xml", "borderxml": "border_xml",
             "alignxml": "alignment_xml", "protxml": "protection_xml", "named": "named"}  # fmt: skip
    flags = {"b": "bold", "i": "italic", "strike": "strike", "wrap": "wrap"}
    for field in spec.split("\x1f"):
        k, sep, v = field.partition("=")
        if not sep:
            continue
        if k == "fmt":
            fields["num_format"] = v
        elif k in flags:
            fields[flags[k]] = v == "1"
        elif k in texts:
            fields[texts[k]] = v
        elif k == "sz":
            fields["font_size"] = parse_f64(v)
        elif k in ("rot", "indent"):
            fields["rotation" if k == "rot" else "indent"] = parse_u32(v) or 0
        elif k.startswith("xf."):
            xf.append((k[3:], v))
        elif k in _SIDES:
            style, colon, color = v.partition(":")
            borders[_SIDES.index(k)] = Border(style=style, color=color if colon else None)
    fields["borders"] = (borders[0], borders[1], borders[2], borders[3])
    fields["xf_attrs"] = tuple(xf)
    return Style.model_validate(fields)


def part_xml(s: Style) -> tuple[str, str, str]:
    """The font, fill and border as written: the XML kept where there is some, else the fields'."""
    return (
        font_xml(s) if s.font_xml is None else s.font_xml,
        fill_xml(s) if s.fill_xml is None else s.fill_xml,
        border_xml(s) if s.border_xml is None else s.border_xml,
    )
