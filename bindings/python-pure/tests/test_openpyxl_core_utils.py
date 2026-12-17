# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""The helpers of the facade: coordinates, dates, XML escapes, declared elements, the shim modules.

Expected values: the facade of xlcells (`xlcells.openpyxl.utils`, `_xstring`, `_serial`) on the
same input, run in the root environment.
"""

from __future__ import annotations

import datetime as dt
import decimal
import importlib
import xml.etree.ElementTree as ET
from typing import ClassVar

import pytest

from xlframes.openpyxl import _serial, _xstring
from xlframes.openpyxl.utils import cell as uc
from xlframes.openpyxl.utils import datetime as ud
from xlframes.openpyxl.utils import formulas


def test_columns_and_coordinates() -> None:
    assert uc.get_column_letter(28) == "AB"
    with pytest.raises(ValueError, match="Invalid column index 0"):
        uc.get_column_letter(0)
    assert uc.column_index_from_string("ab") == 28
    with pytest.raises(ValueError, match="A1 is not a valid column name"):
        uc.column_index_from_string("A1")
    with pytest.raises(ValueError, match="ABCD is not a valid column name"):
        uc.column_index_from_string("ABCD")
    assert uc.coordinate_from_string("$B$12") == ("B", 12)
    with pytest.raises(uc.CellCoordinatesException, match="Invalid cell coordinates"):
        uc.coordinate_from_string("B")
    with pytest.raises(uc.CellCoordinatesException, match="There is no row 0"):
        uc.coordinate_from_string("B0")
    assert uc.coordinate_to_tuple("C4") == (4, 3)


def test_ranges() -> None:
    assert uc.absolute_coordinate("B12") == "$B$12"
    assert uc.absolute_coordinate("A1:B2") == "$A$1:$B$2"
    assert uc.absolute_coordinate("A:B") == "$A:$B"
    with pytest.raises(ValueError, match="not a valid coordinate range"):
        uc.absolute_coordinate("A1-B2")
    assert uc.range_boundaries("A1:C3") == (1, 1, 3, 3)
    assert uc.range_boundaries("B:D") == (2, None, 4, None)
    assert uc.range_boundaries("2:4") == (None, 2, None, 4)
    assert uc.range_boundaries("C5") == (3, 5, 3, 5)
    with pytest.raises(ValueError, match="A1: is not a valid coordinate or range"):
        uc.range_boundaries("A1:")
    with pytest.raises(ValueError, match="is not a valid coordinate or range"):
        uc.range_boundaries("A1!")
    assert uc.full_bounds("A1:B2") == (1, 1, 2, 2)
    with pytest.raises(ValueError, match="A:B is not a range of cells"):
        uc.full_bounds("A:B")
    assert uc.range_to_tuple("'My ''Sheet'!A1:B2") == ("My ''Sheet", (1, 1, 2, 2))
    assert uc.range_to_tuple("Data!C3") == ("Data", (3, 3, 3, 3))
    with pytest.raises(ValueError, match="sheetname!A1:E4"):
        uc.range_to_tuple("A1:B2")
    assert list(uc.rows_from_range("A1:B2")) == [("A1", "B1"), ("A2", "B2")]
    assert list(uc.cols_from_range("A1:B2")) == [("A1", "A2"), ("B1", "B2")]
    assert uc.get_column_interval("B", "D") == ["B", "C", "D"]
    assert uc.get_column_interval(2, 3) == ["B", "C"]
    assert uc.quote_sheetname("It's") == "'It''s'"


def test_formulae() -> None:
    assert "SUM" in formulas.FORMULAE
    assert formulas.validate("=SUM(A1)+if(B1,1,2)")
    assert not formulas.validate("=XLOOKUP(A1,B:B,C:C)")


def test_iso_texts() -> None:
    assert ud.to_ISO8601(dt.date(2024, 2, 3)) == "2024-02-03"
    assert ud.to_ISO8601(dt.datetime(2024, 2, 3, 4, 5, 6)) == "2024-02-03T04:05:06"
    assert ud.to_ISO8601(dt.datetime(2024, 2, 3, 4, 5, 6, 7000)) == "2024-02-03T04:05:06.007"
    assert ud.to_ISO8601(dt.time(4, 5, 6, 120000)) == "04:05:06.120"
    assert ud.from_ISO8601("") is None
    assert ud.from_ISO8601(None) is None
    assert ud.from_ISO8601("2024-02-03") == dt.date(2024, 2, 3)
    assert ud.from_ISO8601("10:20") == dt.time(10, 20)
    assert ud.from_ISO8601("10:20:30.5") == dt.time(10, 20, 30, 500000)
    assert ud.from_ISO8601("2024-02-03T10:20:30Z") == dt.datetime(2024, 2, 3, 10, 20, 30)
    assert ud.from_ISO8601("PT1H30M") == dt.timedelta(hours=1, minutes=30)
    assert ud.from_ISO8601("PT2.5S") == dt.timedelta(seconds=2.5)
    with pytest.raises(ValueError, match="Invalid datetime value xyz"):
        ud.from_ISO8601("xyz")


def test_serials() -> None:
    assert ud.to_excel(dt.time(12)) == 0.5
    assert ud.to_excel(dt.timedelta(days=1, hours=6)) == 1.25
    assert ud.to_excel(dt.date(1900, 1, 1)) == 1
    assert ud.to_excel(dt.datetime(1900, 3, 1, 12)) == 61.5
    assert ud.to_excel(dt.date(1904, 1, 2), epoch=ud.MAC_EPOCH) == 1
    assert ud.from_excel(None) is None
    assert ud.from_excel(1.5, timedelta=True) == dt.timedelta(days=1, hours=12)
    assert ud.from_excel(0.1234567, timedelta=True) == dt.timedelta(seconds=10666, microseconds=659000)
    assert ud.from_excel(0.25) == dt.time(6)
    assert ud.from_excel(1.0) == dt.datetime(1900, 1, 1)
    assert ud.from_excel(61.0) == dt.datetime(1900, 3, 1)
    assert ud.from_excel(1.0, epoch=ud.MAC_EPOCH) == dt.datetime(1904, 1, 2)
    assert ud.days_to_time(dt.timedelta(seconds=3725, microseconds=5)) == dt.time(1, 2, 5, 5)
    assert ud.timedelta_to_days(dt.timedelta(hours=12)) == 0.5
    assert ud.time_to_days(dt.datetime(2020, 1, 1, 6)) == 0.25


def test_xstring() -> None:
    text = "a&b<c>d_x0041_\t\n\r\x01￾"
    assert _xstring.escape_text(text) == "a&amp;b&lt;c&gt;d_x005F_x0041_\t\n_x000D__x0001__xFFFE_"
    assert _xstring.escape_controls("_x0041_\t￿") == "_x005F_x0041__x0009__xFFFF_"
    assert _xstring.unescape("plain") == "plain"
    assert _xstring.unescape("a_x0041__xD83D__xDE00_") == "aA\U0001f600"
    assert _xstring.t_element(" x ") == '<t xml:space="preserve"> x </t>'
    assert _xstring.t_element("x") == "<t>x</t>"


class _Child(_serial.Element):
    tagname = "child"
    _attrs: ClassVar[tuple[tuple[str, _serial.Kind, object], ...]] = (("v", int, None),)


class _Text(_serial.TextElement):
    tagname = "note"


class _Parent(_serial.Element):
    tagname = "parent"
    _attrs: ClassVar[tuple[tuple[str, _serial.Kind, object], ...]] = (
        ("flag", bool, None), ("count", int, 0), ("size", float, None), ("id", str, None), ("name", str, None),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[_serial.Element]], ...]] = (
        ("item", _Child), ("one", _Child), ("note", _Text),
    )  # fmt: skip
    _lists: ClassVar[tuple[str, ...]] = ("item",)
    _xml_names: ClassVar[dict[str, str]] = {"id": "r:id"}
    _child_tags: ClassVar[dict[str, str]] = {"one": "single"}


def test_values_as_text() -> None:
    assert _serial.esc('a&"<>', quote=False) == 'a&amp;"&lt;&gt;'
    assert _serial.local("{ns}tag") == "tag"
    assert _serial.to_text(bool, 0) == "0"
    assert _serial.to_text(float, 2.5) == "2.5"
    assert _serial.to_text(float, "3.0") == "3"
    assert _serial.to_text(float, decimal.Decimal("1.25")) == "1.25"
    assert _serial.to_text(str, 7) == "7"
    assert _serial.from_text(int, "2.0") == 2
    assert _serial.from_text(int, "3") == 3
    assert _serial.from_text(float, "1.5") == 1.5
    assert _serial.from_text(bool, "true")
    assert _serial.from_text(str, "x") == "x"


def test_elements() -> None:
    p = _Parent(True, 2, size=1.5)
    assert (p.flag, p.count, p.size) == (True, 2, 1.5)  # type: ignore[attr-defined]
    with pytest.raises(TypeError, match="too many arguments"):
        _Parent(1, 2, 3, 4, 5, 6, 7, 8, 9)
    with pytest.raises(TypeError, match="unexpected keyword argument 'nope'"):
        _Parent(nope=1)
    assert p == _Parent(flag=True, count=2, size=1.5)
    assert p != _Parent()
    assert p != "x"
    assert repr(p) == "<_Parent flag=True count=2 size=1.5>"
    assert dict(p) == {"flag": "1", "count": "2", "size": "1.5"}
    p.id = "rId1"  # type: ignore[attr-defined]
    p.item = [_Child(v=1), "not an element"]  # type: ignore[attr-defined]
    p.one = _Child(v=2)  # type: ignore[attr-defined]
    p._other["extra"] = "e&"
    p._other_children.append("<x/>")
    xml = p._xml()
    assert xml == (
        '<parent flag="1" count="2" size="1.5" r:id="rId1" extra="e&amp;" xmlns:r="'
        + _serial.NS_REL
        + '"><item v="1"/><single v="2"/><x/></parent>'
    )
    assert _Parent()._xml("other") == '<other count="0"/>'
    assert _Parent()._is_empty()
    assert not p._is_empty()
    assert _Text()._xml() == ""
    assert _serial.Element()._text_value() == ""


def test_elements_from_xml() -> None:
    xml = (
        f'<parent xmlns="{_serial.NS_MAIN}" xmlns:r="{_serial.NS_REL}" xmlns:o="urn:other" flag="1" count="x" '
        'size="2" r:id="rId3" r:other="z" o:skip="1" free="f">'
        '<item v="1"/><item v="2"/><single v="3"/><note>hi</note><o:item v="9"/><unknown/></parent>'
    )
    p = _Parent._from_xml(xml)
    assert (p.flag, p.count, p.size, p.id) == (True, 0, 2.0, "rId3")  # type: ignore[attr-defined]
    assert p._other == {"count": "x", "r:other": "z", "free": "f"}
    assert [c.v for c in p.item] == [1, 2]  # type: ignore[attr-defined]
    assert p.one.v == 3  # type: ignore[attr-defined]
    assert p.note.text == "hi"  # type: ignore[attr-defined]
    assert len(p._other_children) == 2
    plain = _Parent._from_element(ET.Element("parent"))
    assert plain.count == 0  # type: ignore[attr-defined]
    empty = _Text._from_element(ET.Element("note"))
    assert empty.text == ""


def test_shim_modules() -> None:
    from xlframes.openpyxl import (  # noqa: PLC0415 - the shims themselves are under test
        _cell,
        _objects,
        _streaming,
        _workbook,
        _worksheet,
    )
    from xlframes.openpyxl.cell import read_only  # noqa: PLC0415
    from xlframes.openpyxl.drawing import image  # noqa: PLC0415
    from xlframes.openpyxl.workbook import defined_name, workbook  # noqa: PLC0415
    from xlframes.openpyxl.worksheet import (  # noqa: PLC0415
        _read_only,
        _write_only,
        datavalidation,
        formula,
        hyperlink,
        worksheet,
    )

    assert read_only.EMPTY_CELL is _streaming.EMPTY_CELL
    assert image.Image is _objects.Image
    assert defined_name.DefinedName is _objects.DefinedName
    assert workbook.Workbook is _workbook.Workbook
    assert _read_only.ReadOnlyWorksheet is _streaming.ReadOnlyWorksheet
    assert _write_only.WriteOnlyWorksheet is _streaming.WriteOnlyWorksheet
    assert datavalidation.DataValidation is _objects.DataValidation
    assert formula.ArrayFormula is _objects.ArrayFormula
    assert hyperlink.Hyperlink is _objects.Hyperlink
    assert worksheet.Worksheet is _worksheet.Worksheet
    package = importlib.import_module("xlframes.openpyxl.workbook")
    assert package.Workbook is _workbook.Workbook
    with pytest.raises(AttributeError, match="has no attribute 'Nope'"):
        _ = package.Nope
    assert _cell.Cell is importlib.import_module("xlframes.openpyxl.cell").Cell


def test_cell_types() -> None:
    from xlframes.openpyxl.cell import cell  # noqa: PLC0415

    assert cell.get_type(int, 1) == "n"
    assert cell.get_type(bool, True) is None
    assert cell.get_type(str, b"x") == "s"
    assert cell.get_type(dt.date, dt.date(2020, 1, 1)) == "d"
    assert cell.get_type(cell.ArrayFormula, cell.ArrayFormula("A1", "=1")) == "f"
    assert cell.get_type(list, []) is None
    assert cell.get_time_format(dt.datetime) == "yyyy-mm-dd h:mm:ss"
    assert cell.get_time_format(dt.date) == "yyyy-mm-dd"
    with pytest.raises(ValueError, match="Could not get time format for <class 'int'>"):
        cell.get_time_format(int)
