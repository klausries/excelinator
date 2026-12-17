# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Formats as the writer takes them, date serials, and the objects on a sheet besides cells.

Expected values: `tests/golden/openpyxl_spec.json` holds what the facade of xlcells
(`_spec`, `_objects`, `_from_serial`, `_to_serial`) gives for the same cases, run in the root
environment; the other values are those of the same calls on xlcells.
"""

from __future__ import annotations

import datetime as dt
import io
import json
import pathlib
import struct
from typing import cast

import pytest

from xlframes.openpyxl import _objects, _spec
from xlframes.openpyxl._styles import (
    Alignment,
    Border,
    Color,
    Fill,
    Font,
    GradientFill,
    PatternFill,
    Protection,
    Side,
    Stop,
)
from xlframes.openpyxl.styles.numbers import NumberFormat

GOLDEN = json.loads((pathlib.Path(__file__).parent / "golden" / "openpyxl_spec.json").read_text())

Case = tuple[
    str | None, Font | None, Fill | None, Border | None, Alignment | None, Protection | None, str | None, bool, bool
]


def now(value: object) -> object:
    """A property read again (the type checker keeps no narrowing across a call)."""
    return value


def _c(*parts: object) -> Case:
    """A case of `spec`: the arguments given, the rest at their defaults."""
    full = (*parts, *(None, None, False, False)[len(parts) - 5 :])
    return cast("Case", full)


CASES: dict[str, Case] = {
    "plain": _c(None, None, None, None, None),
    "full": _c(
        "0.00",
        Font(name="Arial", sz=12, b=True, i=True, u="single", strike=True, color="FFFF0000"),
        PatternFill(fill_type="solid", fgColor="FFFFFF00"),
        Border(left=Side("thin", "FF000000"), right=Side("thick")),
        Alignment(horizontal="center", vertical="top", wrapText=True, textRotation=45, indent=2),
        Protection(locked=False),
        "Good",
        True,
        True,
    ),
    "size": _c(
        "General",
        Font(sz=14),
        PatternFill(fill_type="solid", fgColor="FFFFFF00", bgColor=Color(indexed=64)),
        Border(left=Side("thin", Color(theme=3)), diagonal=Side("thin"), diagonalUp=True),
        Alignment(shrinkToFit=True),
        Protection(),
        "Normal",
    ),
    "theme": _c(
        "General",
        Font(name="Calibri", sz=11, color=Color(theme=1), scheme="minor", family=2),
        GradientFill(stop=[Stop("FF000000", 0), Stop("FFFFFFFF", 1)]),
        None,
        Alignment(),
        None,
    ),
    "themefont": _c(
        "General", Font(name="Arial", sz=10, color=Color(theme=4, tint=0.5)), PatternFill(), Border(), None
    ),
    "effects": _c(
        "General",
        Font(name="Arial", sz=10, vertAlign="superscript", outline=True, family=3, charset=0, strike=False),
        None,
        None,
        None,
    ),
    "strikefalse": _c(
        "General",
        Font(name="Calibri", sz=11, color=Color(theme=1), scheme="minor", family=2, strike=False),
        None,
        None,
        None,
    ),
    "nocolor": _c(
        "General", Font(name="Arial", sz=11), PatternFill(fill_type="solid", fgColor=Color(theme=2)), None, None
    ),
    "tint": _c(
        "General",
        Font(name="Arial", sz=11, color=Color(rgb="FF00FF00", tint=0.2)),
        PatternFill(fill_type="solid", fgColor=Color(rgb="FF00FF00", tint=0.3), bgColor=Color(indexed=64)),
        None,
        None,
    ),
}
DESCS = [
    "fmt=General",
    "fmt=0.00\x1fb=1\x1fsz=12.0\x1fnoequals",
    "font=Arial\x1fcolor=FFFF0000\x1fi=1\x1fu=double\x1fstrike=1",
    "fill=FFFFFF00\x1fbl=thin:FF000000\x1fbb=double\x1fh=center\x1fwrap=1\x1frot=90\x1findent=1",
    (
        'fontxml=<font><b/><sz val="9"/><name val="Arial"/></font>\x1f'
        'fillxml=<fill><patternFill patternType="gray125"/></fill>\x1f'
        'borderxml=<border><left style="thin"/></border>\x1f'
        'alignxml=<alignment shrinkToFit="1"/>\x1f'
        'protxml=<protection locked="0"/>\x1fnamed=X\x1fxf.quotePrefix=1\x1fxf.pivotButton=true'
    ),
    "v=top",
]
SERIALS = [
    (0.5, False, "General"), (1.5, False, "[h]:mm"), (1.000001, False, "[mm]:ss"), (1.0, False, "yyyy"),
    (61.25, False, "d"), (1.0, True, "d"), (-0.0000001, False, "h:mm"),
]  # fmt: skip
MOMENTS: list[tuple[dt.datetime | dt.date | dt.time | dt.timedelta, bool]] = [
    (dt.timedelta(hours=36), False), (dt.time(6, 0, 0, 500000), False), (dt.date(1900, 1, 1), False),
    (dt.datetime(1900, 3, 1, 12), False), (dt.datetime(1904, 1, 2), True),
    (dt.datetime(2020, 1, 1, tzinfo=dt.UTC), False),
]  # fmt: skip


@pytest.mark.parametrize("name", list(CASES))
def test_spec(name: str) -> None:
    assert _spec.spec(*CASES[name]) == GOLDEN["spec"][name]


def test_objects() -> None:
    assert [repr(_spec.objects(d)) for d in DESCS] == GOLDEN["objects"]


def test_serials() -> None:
    assert [repr(_spec.from_serial(*a)) for a in SERIALS] == GOLDEN["from_serial"]
    assert [repr(_spec.to_serial(*a)) for a in MOMENTS] == GOLDEN["to_serial"]


def test_fields() -> None:
    assert _spec.beyond_fields(Font())
    assert _spec.is_date_format("yyyy;0")
    assert not _spec.is_date_format('"d"0;yyyy')
    assert not _spec.is_date_format('0.00"d"')
    assert _spec._plain_side(None) == Side()
    border = Border(left=Side("thin", Color(rgb="FF000000", tint=0.1)))
    assert _spec.fields_border(border).left == Side("thin")


def _png(width: int, height: int) -> bytes:
    return b"\x89PNG\r\n\x1a\n" + b"\0\0\0\rIHDR" + struct.pack(">II", width, height) + b"\0" * 8


def test_pictures(tmp_path: pathlib.Path) -> None:
    assert _objects.image_info(_png(3, 4)) == ("png", 3, 4)
    assert _objects.image_info(b"GIF89a" + struct.pack("<HH", 5, 6)) == ("gif", 5, 6)
    assert _objects.image_info(b"BM" + b"\0" * 16 + struct.pack("<ii", 7, -8)) == ("bmp", 7, 8)
    jpeg = (
        b"\xff\xd8" + b"\x00" + b"\xff\xe0\x00\x04ab" + b"\xff\xc0\x00\x11\x08" + struct.pack(">HH", 9, 10) + b"\0" * 6
    )
    assert _objects.image_info(jpeg) == ("jpeg", 10, 9)
    with pytest.raises(ValueError, match="not a PNG, JPEG, GIF or BMP picture"):
        _objects.image_info(b"\xff\xd8" + b"\0" * 20)
    with pytest.raises(ValueError, match="not a PNG"):
        _objects.image_info(b"nothing")
    path = tmp_path / "p.png"
    path.write_bytes(_png(10, 20))
    by_name = _objects.Image(str(path))
    assert (by_name.format, by_name.width, by_name.height) == ("png", 10, 20)
    by_file = _objects.Image(io.BytesIO(_png(1, 2)))
    assert by_file._data() == _png(1, 2)
    picture = _objects.Image(bytearray(_png(2, 3)))
    assert picture._drawing() == ((0, 0, 0, 0), None, (2 * 9525, 3 * 9525), ("png", _png(2, 3)), None)

    class Anchor:
        coordinate = "C4"

    picture.anchor = Anchor()
    spec = picture._drawing()
    assert spec[0] == (2, 0, 3, 0)
    picture._loaded = (spec, ((2, 5, 3, 5), None, None, ("png", b"x"), None))
    assert picture._drawing()[0] == (2, 5, 3, 5)
    picture.width = 5
    assert picture._drawing()[0] == (2, 0, 3, 0)


def test_loaded_charts() -> None:
    chart = _objects.LoadedChart(((1, 10, 2, 20), (3, 30, 5, 50), None, None, "<c/>"))
    assert chart.anchor == "B3"
    assert chart._drawing()[0] == (1, 10, 2, 20)
    chart.anchor = "D10"
    assert chart._drawing() == ((3, 10, 9, 20), (5, 30, 12, 50), None, None, "<c/>")
    sized = _objects.LoadedChart(((0, 0, 0, 0), None, (5, 5), None, "<c/>"))
    sized.anchor = "B2"
    assert sized._drawing() == ((1, 0, 1, 0), None, (5, 5), None, "<c/>")


def test_comments_links_names() -> None:
    note = _objects.Comment("text", "me")
    assert note.content == "text"
    assert note == _objects.Comment("text", "me", 10.0, 20.0)
    assert note != _objects.Comment("text", "you")
    assert note != "text"
    assert repr(note) == "Comment: text by me"
    link = _objects.Hyperlink(ref="A1", target="http://x", id="rId1")
    assert link._key() == ("A1", "http://x", None, None, None)
    name = _objects.DefinedName("n", attr_text="'It''s'!$A$1,Other!B2,7", hidden=1, extra=1)
    assert name.value == name.attr_text
    assert name.hidden is True
    assert list(name.destinations) == [("It's", "$A$1"), ("Other", "B2")]
    assert list(_objects.DefinedName("m").destinations) == []
    names = _objects.DefinedNames()
    names.add(name)
    names.add(_objects.DefinedName())
    assert list(names) == ["n", ""]


def test_validations() -> None:
    dv = _objects.DataValidation(type="list", formula1='"a,b"', sqref="A1 B2", allow_blank=True, showDropDown=True)
    assert dv.allowBlank
    assert dv.allow_blank
    assert dv.hide_drop_down
    dv.allow_blank = False
    assert not now(dv.allowBlank)
    dv.add("C3")

    class Place:
        coordinate = "D4"

    dv.add(Place())
    assert dv.sqref == "A1 B2 C3 D4"
    assert dv._attrs() == [("type", "list"), ("showDropDown", "1"), ("sqref", "A1 B2 C3 D4")]
    assert _objects.DataValidation(sqref="").sqref == ""
    assert _objects.DataValidation(sqref=["A1", "B1"]).sqref == "A1 B1"
    assert dv._spec() == (dv._attrs(), '"a,b"', None)
    attrs = [("type", "whole"), ("allowBlank", "true"), ("sqref", "A1"), ("imeMode", "off"), ("showErrorMessage", "0")]
    loaded = _objects.DataValidation._load(attrs, "1", "10")
    assert loaded._extra == [("imeMode", "off")]
    assert loaded._spec() == (attrs, "1", "10")
    loaded.formula2 = "20"
    assert loaded._spec() == ([("type", "whole"), ("allowBlank", "1"), ("imeMode", "off"), ("sqref", "A1")], "1", "20")
    holder = _objects.DataValidations()
    holder.dataValidation.append(dv)
    assert holder.count == 1


def test_differential_style() -> None:
    dxf = _objects.DifferentialStyle(
        font=Font(b=True), numFmt=NumberFormat(164, 'a"&'), fill=PatternFill(fill_type="solid", fgColor="FFFF0000"),
        alignment=Alignment(horizontal="left"), border=Border(left=Side("thin")), protection=Protection(hidden=True),
    )  # fmt: skip
    xml = dxf._xml()
    assert '<numFmt numFmtId="164" formatCode="a&quot;&amp;"/>' in xml
    again = _objects.DifferentialStyle._load(xml + "<extLst/>")
    assert again._xml() == xml
    assert again.numFmt is not None
    assert again.numFmt.formatCode == 'a"&'
    assert _objects.DifferentialStyle()._xml() == ""
    assert _objects.DifferentialStyle._load('<numFmt formatCode="0"/>').numFmt is not None


def test_array_formula() -> None:
    f = _objects.ArrayFormula("A1:A3", "=B1:B3*2")
    assert f == _objects.ArrayFormula("A1:A3", "=B1:B3*2")
    assert f != _objects.ArrayFormula("A1:A3")
    assert f != "A1:A3"
    assert repr(f) == "ArrayFormula('A1:A3', '=B1:B3*2')"
