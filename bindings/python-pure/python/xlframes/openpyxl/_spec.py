# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's modules share the XML of the style objects through `_xml` and `_from`)
"""Cell formats as the writer takes them, and date serials as openpyxl converts them.

A format is the key=value description `xlframes.xlsx.compat.Writer.add_style_spec` takes (the
fields the writer knows, and the XML of each part that says more than they do); `objects`
reads one back into the style objects of the facade.
"""

from __future__ import annotations

import datetime as dt
import re

from xlframes.openpyxl._styles import (
    DEFAULT_ALIGNMENT,
    DEFAULT_BORDER,
    DEFAULT_FILL,
    DEFAULT_FONT,
    DEFAULT_PROTECTION,
    Alignment,
    Border,
    Color,
    Fill,
    Font,
    PatternFill,
    Protection,
    Side,
    _element,
)

__all__ = [
    "EPOCH_1900", "EPOCH_1904", "FORMAT_DATE_DATETIME", "FORMAT_DATE_TIME6", "FORMAT_DATE_TIMEDELTA",
    "FORMAT_DATE_YYYYMMDD2", "FORMAT_GENERAL", "PLAIN", "StyleKey", "from_serial", "is_date_format", "objects",
    "spec", "to_serial",
]  # fmt: skip

FORMAT_GENERAL = "General"
FORMAT_DATE_DATETIME = "yyyy-mm-dd h:mm:ss"
FORMAT_DATE_YYYYMMDD2 = "yyyy-mm-dd"
FORMAT_DATE_TIME6 = "h:mm:ss"
FORMAT_DATE_TIMEDELTA = "[hh]:mm:ss"

EPOCH_1900 = dt.datetime(1899, 12, 30)  # noqa: DTZ001 - Excel's dates have no time zone
EPOCH_1904 = dt.datetime(1904, 1, 1)  # noqa: DTZ001 - Excel's dates have no time zone

# openpyxl's rules for "this number format shows a date" and "... a duration": only the
# first section counts; quoted text and brackets other than [h], [m], [s] are ignored.
_STRIP = re.compile(r'".*?"|\[(?!hh?\]|mm?\]|ss?\])[^\]]*\]')
_DATE_CHAR = re.compile(r"(?<![_\\])[dmhysDMHYS]")
_TIMEDELTA_FORMAT = re.compile(r"\[hh?\](:mm(:ss(\.0*)?)?)?|\[mm?\](:ss(\.0*)?)?|\[ss?\](\.0*)?", re.IGNORECASE)

#: The format of a cell: number format, font, fill, border, alignment, protection, named
#: style (None for Normal), quotePrefix, pivotButton.
StyleKey = tuple[str, Font, Fill, Border, Alignment, Protection, str | None, bool, bool]

PLAIN: StyleKey = (
    FORMAT_GENERAL, DEFAULT_FONT, DEFAULT_FILL, DEFAULT_BORDER, DEFAULT_ALIGNMENT, DEFAULT_PROTECTION, None, False,
    False,
)  # fmt: skip
_SEP = "\x1f"
_EFFECTS = ("outline", "shadow", "condense", "extend")


def is_date_format(fmt: str) -> bool:
    """Whether a number format shows a date or time, as openpyxl decides it."""
    return _DATE_CHAR.search(_STRIP.sub("", fmt.split(";", maxsplit=1)[0])) is not None


def spec(
    number_format: str | None,
    font: Font | None,
    fill: Fill | None,
    border: Border | None,
    alignment: Alignment | None,
    protection: Protection | None = None,
    named: str | None = None,
    quote_prefix: bool = False,
    pivot_button: bool = False,
) -> str:
    """The style of a cell in the key=value form the writer takes.

    The fields the writer knows, and the XML of each part that says more than they do.
    """
    f = ["fmt=" + (number_format or FORMAT_GENERAL)]
    font = font or DEFAULT_FONT
    _font_fields(f, font)
    if isinstance(fill, PatternFill) and fill.patternType == "solid" and fill.fgColor.type == "rgb":
        f.append(f"fill={fill.fgColor.rgb}")
    plain_solid = (
        isinstance(fill, PatternFill)
        and fill.patternType == "solid"
        and fill.fgColor.type == "rgb"
        and not fill.fgColor.tint
        and fill.bgColor == Color(indexed=64)
    )
    if fill is not None and fill != DEFAULT_FILL and not plain_solid:
        f.append("fillxml=" + fill._xml())
    if border is not None:
        for key, side in (("bl", border.left), ("br", border.right), ("bt", border.top), ("bb", border.bottom)):
            if side.style:
                colour = side.color
                f.append(
                    f"{key}={side.style}" + (f":{colour.rgb}" if colour is not None and colour.type == "rgb" else "")
                )
        if border != fields_border(border):
            f.append("borderxml=" + border._xml())
    if alignment is not None:
        _alignment_fields(f, alignment)
    if protection is not None and protection != DEFAULT_PROTECTION:
        f.append("protxml=" + protection._xml())
    if quote_prefix:
        f.append("xf.quotePrefix=1")
    if pivot_button:
        f.append("xf.pivotButton=1")
    if named and named != "Normal":
        f.append("named=" + named)
    return _SEP.join(f)


def _font_fields(f: list[str], font: Font) -> None:
    if font.b:
        f.append("b=1")
    if font.i:
        f.append("i=1")
    if font.u:
        f.append("u=" + str(font.u))
    if font.strike:
        f.append("strike=1")
    if font.name and (font.name, font.sz) != ("Calibri", 11):
        f.append("font=" + font.name)
    if font.sz and (font.name or "Calibri", font.sz) != ("Calibri", 11):
        f.append(f"sz={float(font.sz)!r}")
        if not font.name:
            f.append("font=Calibri")
    if font.color is not None and font.color.type == "rgb" and font.color.rgb:
        f.append("color=" + font.color.rgb)
    if beyond_fields(font, theme_default=not any(x.startswith(("font=", "color=")) for x in f)):
        f.append("fontxml=" + font._xml())


def _alignment_fields(f: list[str], alignment: Alignment) -> None:
    if alignment.horizontal:
        f.append("h=" + alignment.horizontal)
    if alignment.vertical:
        f.append("v=" + alignment.vertical)
    if alignment.wrapText:
        f.append("wrap=1")
    if alignment.textRotation:
        f.append(f"rot={int(alignment.textRotation)}")
    if alignment.indent:
        f.append(f"indent={int(alignment.indent)}")
    plain = Alignment(
        horizontal=alignment.horizontal,
        vertical=alignment.vertical,
        wrapText=True if alignment.wrapText else None,
        textRotation=alignment.textRotation,
        indent=int(alignment.indent),
    )
    if alignment not in (plain, DEFAULT_ALIGNMENT):
        f.append("alignxml=" + alignment._xml())


def beyond_fields(font: Font, *, theme_default: bool = False) -> bool:
    """Whether a font holds more than the writer's fields say.

    Theme or indexed colour, tint, vertical position, effects, family other than Swiss,
    scheme, charset, no name or size. `theme_default`: the fields say nothing about name and
    colour, so the writer writes Excel's default font (Calibri 11, theme colour 1, minor scheme).
    """
    colour = font.color
    if font.name is None or font.sz is None:
        return True
    if theme_default:
        return not (
            colour == Color(theme=1)
            and font.scheme == "minor"
            and font.family == 2
            and not font.vertAlign
            and font.charset is None
            and font.strike is not False
            and all(getattr(font, n) is None for n in _EFFECTS)
        )
    return bool(
        (colour is not None and (colour.type != "rgb" or colour.tint))
        or font.vertAlign
        or font.scheme
        or font.charset is not None
        or any(getattr(font, n) is not None for n in _EFFECTS)
        or font.family not in {None, 2}
        or font.strike is False
    )


def _plain_side(side: Side | None) -> Side:
    if side is None or not side.style:
        return Side()
    colour = side.color if side.color is not None and side.color.type == "rgb" and not side.color.tint else None
    return Side(style=side.style, color=colour)


def fields_border(border: Border) -> Border:
    """The border the writer's fields describe: four sides with style and RGB colour."""
    return Border(
        _plain_side(border.left), _plain_side(border.right), _plain_side(border.top), _plain_side(border.bottom)
    )


def objects(description: str) -> StyleKey:
    """The format of a style description; the XML of a part where the description has it."""
    d = dict(field.split("=", 1) for field in description.split(_SEP) if "=" in field)

    def side(key: str) -> Side:
        if key not in d:
            return Side()
        style, _, colour = d[key].partition(":")
        return Side(style=style, color=colour or None)

    font: Font
    if "fontxml" in d:
        font = Font._from(_element(d["fontxml"]))
    elif not any(k in d for k in ("b", "i", "u", "strike", "font", "sz", "color")):
        font = DEFAULT_FONT
    else:
        # As the writer writes it: without name and colour, Excel's default (theme) font.
        theme = "font" not in d and "color" not in d
        font = Font(
            name=d.get("font", "Calibri"),
            sz=float(d["sz"]) if "sz" in d else 11,
            b="b" in d,
            i="i" in d,
            u=d.get("u"),
            strike=True if "strike" in d else None,
            color=Color(theme=1) if theme else d.get("color"),
            family=2 if "font" not in d else None,
            scheme="minor" if theme else None,
        )
    fill: Fill
    if "fillxml" in d:
        fill = Fill._from(_element(d["fillxml"]))
    elif "fill" in d:
        fill = PatternFill(fill_type="solid", fgColor=d["fill"], bgColor=Color(indexed=64))
    else:
        fill = DEFAULT_FILL
    if "borderxml" in d:
        border = Border._from(_element(d["borderxml"]))
    elif any(k in d for k in ("bl", "br", "bt", "bb")):
        border = Border(side("bl"), side("br"), side("bt"), side("bb"))
    else:
        border = DEFAULT_BORDER
    if "alignxml" in d:
        alignment = Alignment._from(_element(d["alignxml"]))
    elif any(k in d for k in ("h", "v", "wrap", "rot", "indent")):
        alignment = Alignment(
            horizontal=d.get("h"),
            vertical=d.get("v"),
            wrap_text=True if "wrap" in d else None,
            text_rotation=int(d.get("rot", 0)),
            indent=int(d.get("indent", 0)),
        )
    else:
        alignment = DEFAULT_ALIGNMENT
    protection = Protection._from(_element(d["protxml"])) if "protxml" in d else DEFAULT_PROTECTION
    return (
        d.get("fmt", FORMAT_GENERAL), font, fill, border, alignment, protection, d.get("named"),
        d.get("xf.quotePrefix") in {"1", "true"}, d.get("xf.pivotButton") in {"1", "true"},
    )  # fmt: skip


def from_serial(value: float, date1904: bool, number_format: str) -> dt.datetime | dt.time | dt.timedelta:
    """A date serial as datetime, time or timedelta, the way openpyxl converts it."""
    if _TIMEDELTA_FORMAT.search(number_format.split(";", maxsplit=1)[0]):
        td = dt.timedelta(days=value)
        if td.microseconds:  # openpyxl rounds durations to milliseconds
            td = dt.timedelta(seconds=td.total_seconds() // 1, microseconds=round(td.microseconds, -3))
        return td
    day, fraction = divmod(value, 1)
    diff = dt.timedelta(milliseconds=round(fraction * 86400000))
    if 0 <= value < 1 and diff.days == 0:
        mins, seconds = divmod(diff.seconds, 60)
        hours, mins = divmod(mins, 60)
        return dt.time(hours, mins, seconds, diff.microseconds)
    if not date1904 and 0 < value < 60:
        day += 1
    return (EPOCH_1904 if date1904 else EPOCH_1900) + dt.timedelta(days=day) + diff


def to_serial(value: dt.datetime | dt.date | dt.time | dt.timedelta, date1904: bool) -> float:
    """Serial number of a datetime, date, time or timedelta."""
    if isinstance(value, dt.timedelta):
        return value.total_seconds() / 86400
    if isinstance(value, dt.time):
        return (value.hour * 3600 + value.minute * 60 + value.second + value.microsecond / 1e6) / 86400
    moment = value if isinstance(value, dt.datetime) else dt.datetime(value.year, value.month, value.day)  # noqa: DTZ001 - Excel's dates have no time zone
    delta = moment.replace(tzinfo=None) - (EPOCH_1904 if date1904 else EPOCH_1900)
    serial = delta.days + (delta.seconds + delta.microseconds / 1e6) / 86400
    if not date1904 and 0 < serial <= 60:
        serial -= 1
    return serial
