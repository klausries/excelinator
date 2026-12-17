# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the tests read the XML the objects write, through their private `_xml` and `_from_xml`)
"""Autofilters, sort states and tables of the openpyxl facade.

Expected values: what the openpyxl facade of xlcells gives for the same calls.
"""

from __future__ import annotations

import datetime as dt
import warnings

import pytest

from xlframes.openpyxl.worksheet import filters as fl
from xlframes.openpyxl.worksheet import table as tb


def test_sort_and_simple_filters() -> None:
    assert fl.SortCondition("B2:B9", True, sortBy="cellColor")._xml() == (
        '<sortCondition ref="B2:B9" descending="1" sortBy="cellColor"/>'
    )
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.SortCondition(sortBy="x")
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.SortCondition(iconSet="x")
    state = fl.SortState(ref="A1:B2", extLst=1, sortMethod="stroke")
    assert state._xml() == '<sortState sortMethod="stroke" ref="A1:B2"/>'
    assert state
    assert not fl.SortState()
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.SortState(sortMethod="x")
    assert fl.SortState._from_xml('<sortState ref="A1:A3"/>').sortCondition == []
    assert len(fl.SortState(sortCondition=[fl.SortCondition("A1")]).sortCondition) == 1
    assert fl.IconFilter(iconSet="3Arrows", iconId=1)._xml() == '<iconFilter iconSet="3Arrows" iconId="1"/>'
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.IconFilter()
    assert fl.ColorFilter(dxfId=1)._xml() == '<colorFilter dxfId="1"/>'
    assert fl.DynamicFilter(type="today", valIso=dt.date(2020, 1, 2), maxValIso="x")._xml() == (
        '<dynamicFilter type="today" valIso="2020-01-02" maxValIso="x"/>'
    )
    assert fl.DynamicFilter(type="today", valIso=dt.datetime(2020, 1, 2, 3, 4))._xml() == (
        '<dynamicFilter type="today" valIso="2020-01-02T03:04:00"/>'
    )
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.DynamicFilter()
    assert fl.Top10(top=True, val=10)._xml() == '<top10 top="1" val="10"/>'
    assert fl.DateGroupItem(year=2020, dateTimeGrouping="year")._xml() == (
        '<dateGroupItem year="2020" dateTimeGrouping="year"/>'
    )
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.DateGroupItem(year=2020)


@pytest.mark.parametrize(
    ("val", "kind", "xml"),
    [
        (" ", "BlankFilter", '<customFilter operator="notEqual" val=" "/>'),
        ("3.5", "NumberFilter", '<customFilter operator="notEqual" val="3.5"/>'),
        ("*ab*", "StringFilter", '<customFilter operator="notEqual" val="*ab*"/>'),
        ("ab*", "StringFilter", '<customFilter operator="notEqual" val="ab*"/>'),
        ("*ab", "StringFilter", '<customFilter operator="notEqual" val="*ab"/>'),
        ("a~*b", "StringFilter", '<customFilter operator="notEqual" val="a*b"/>'),
    ],
)
def test_custom_filter_convert(val: str, kind: str, xml: str) -> None:
    converted = fl.CustomFilter(operator="notEqual", val=val).convert()
    assert type(converted).__name__ == kind
    assert converted._xml() == xml


def test_custom_filters() -> None:
    assert fl.CustomFilter(val=3)._xml() == '<customFilter operator="equal" val="3"/>'
    assert fl.CustomFilter()._xml() == '<customFilter operator="equal"/>'
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.CustomFilter(operator="x")
    with pytest.raises(TypeError, match="NoneType"):
        fl.CustomFilter(operator="notEqual").convert()
    assert fl.CustomFilter(operator="lessThan", val="1e20").convert()._xml() == (
        '<customFilter operator="lessThan" val="1e+20"/>'
    )
    assert fl.NumberFilter("greaterThan", 2)._xml() == '<customFilter operator="greaterThan" val="2"/>'
    assert fl.NumberFilter("greaterThan", 2.5)._xml() == '<customFilter operator="greaterThan" val="2.5"/>'
    with pytest.raises(TypeError, match="NoneType"):
        fl.NumberFilter()._xml()
    assert fl.BlankFilter(foo=1)._xml() == '<customFilter operator="notEqual" val=" "/>'
    assert fl.StringFilter("contains", "a*b?")._xml() == '<customFilter operator="equal" val="*a~*b~?*"/>'
    assert fl.StringFilter("wildcard", "a*b", exclude=True)._xml() == '<customFilter operator="notEqual" val="a*b"/>'
    with pytest.raises(ValueError, match="Value must be one of"):
        fl.StringFilter("x")
    with pytest.raises(TypeError, match="NoneType"):
        fl.StringFilter()._xml()
    assert fl.StringFilter._guess_operator("ab*") == ("startswith", "ab")
    assert fl.StringFilter._unescape("a~?") == "a?"
    both = fl.CustomFilters(_and=True, customFilter=[fl.CustomFilter(val="1")])
    assert both._xml() == '<customFilters and="1"><customFilter operator="equal" val="1"/></customFilters>'
    loaded = fl.CustomFilters._from_xml('<customFilters and="1"/>')
    assert loaded._xml() == '<customFilters and="1"/>'
    assert loaded.customFilter == []


def test_filters_and_columns() -> None:
    values = fl.Filters(
        blank=True, filter=[1, "a&b"], dateGroupItem=[fl.DateGroupItem(year=2020, dateTimeGrouping="year")]
    )
    assert values._xml() == (
        '<filters blank="1"><filter val="1"/><filter val="a&amp;b"/>'
        '<dateGroupItem year="2020" dateTimeGrouping="year"/></filters>'
    )
    assert fl.Filters._from_xml('<filters blank="1"><filter val="x"/><filter val="y"/></filters>').filter == ["x", "y"]
    empty = fl.Filters._from_xml("<filters/>")
    assert (empty.filter, empty._xml()) == ([], "<filters/>")
    fc = fl.FilterColumn(col_id=2, filters=fl.Filters(), blank=True, vals=["a"])
    assert fc._xml() == (
        '<filterColumn colId="2" hiddenButton="0" showButton="1"><filters blank="1"><filter val="a"/></filters>'
        "</filterColumn>"
    )
    assert fc.col_id == 2
    fc.col_id = 4
    assert fc.colId == 4
    assert fl.FilterColumn(colId=1, blank=True, vals=["x"], extLst=1)._xml() == (
        '<filterColumn colId="1" hiddenButton="0" showButton="1"/>'
    )


def test_auto_filter() -> None:
    af = fl.AutoFilter(ref="A1:C9")
    af.add_filter_column(0, ["a", "b"], blank=True)
    af.add_sort_condition("B2:B9", descending=True)
    assert af._xml() == (
        '<autoFilter ref="A1:C9"><filterColumn colId="0" hiddenButton="0" showButton="1"><filters blank="1">'
        '<filter val="a"/><filter val="b"/></filters></filterColumn><sortState ref="A1:C9">'
        '<sortCondition ref="B2:B9" descending="1"/></sortState></autoFilter>'
    )
    assert (str(af), bool(af)) == ("$A$1:$C$9", True)
    none = fl.AutoFilter()
    assert (none._xml(), bool(none)) == ("", False)
    with pytest.raises(TypeError, match="NoneType"):
        str(none)
    loaded = fl.AutoFilter._from_xml(
        '<autoFilter ref="A1:B5"><filterColumn colId="0"><customFilters><customFilter operator="greaterThan" val="3"/>'
        "</customFilters></filterColumn></autoFilter>"
    )
    assert loaded._xml() == (
        '<autoFilter ref="A1:B5"><filterColumn colId="0" hiddenButton="0" showButton="1"><customFilters>'
        '<customFilter operator="greaterThan" val="3"/></customFilters></filterColumn></autoFilter>'
    )
    assert fl.AutoFilter._from_xml('<autoFilter ref="A1:B5"/>').filterColumn == []
    af2 = fl.AutoFilter(ref="A1:B2", sortState=fl.SortState(ref="A1:B2"), extLst=1)
    af2.add_sort_condition("A1:A2")
    assert af2._xml() == (
        '<autoFilter ref="A1:B2"><sortState ref="A1:B2"><sortCondition ref="A1:A2" descending="0"/></sortState>'
        "</autoFilter>"
    )


class _Cell:
    def __init__(self, value: object, data_type: str) -> None:
        self.value, self.data_type = value, data_type


class _Sheet:
    def __getitem__(self, key: str) -> tuple[tuple[_Cell, ...], ...]:
        del key
        return ((_Cell("Name", "s"), _Cell(2, "n"), _Cell(None, "n")),)


class _OneCellSheet:
    def __getitem__(self, key: str) -> _Cell:
        del key
        return _Cell("x", "s")


_NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'


def test_table() -> None:
    style = tb.TableStyleInfo(name="TableStyleMedium9", showRowStripes=True)
    t = tb.Table(displayName="T1", ref="A1:C4", tableStyleInfo=style, extLst=1)
    assert t._xml() == (
        f'<table {_NS} id="1" displayName="T1" ref="A1:C4" name="T1" headerRowCount="1">'
        '<tableStyleInfo name="TableStyleMedium9" showRowStripes="1"/></table>'
    )
    assert (t.path, t.name, t.column_names) == ("/xl/tables/table1.xml", "T1", [])
    with pytest.raises(ValueError, match="Table names cannot have spaces"):
        tb.Table(displayName="a b")
    with pytest.raises(ValueError, match="Value must be one of"):
        tb.Table(tableType="x")
    with pytest.warns(UserWarning, match="column headings must be strings"):
        t._prepare(_Sheet())
    assert t._xml() == (
        f'<table {_NS} id="1" displayName="T1" ref="A1:C4" name="T1" headerRowCount="1"><autoFilter ref="A1:C4"/>'
        '<tableColumns count="3"><tableColumn id="1" name="Name"/><tableColumn id="2" name="2"/>'
        '<tableColumn id="3" name="None"/></tableColumns><tableStyleInfo name="TableStyleMedium9" showRowStripes="1"/>'
        "</table>"
    )
    t._prepare(_Sheet())
    assert t.column_names == ["Name", "2", "None"]
    single = tb.Table(displayName="T2", ref="A1")
    with pytest.warns(UserWarning, match="Column headings are missing"):
        single._prepare(_OneCellSheet())
    assert single.column_names == ["Column1"]
    plain = tb.Table(displayName="T3", ref="A1:B2", headerRowCount=0, tableType="worksheet")
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        plain._prepare(_OneCellSheet())
    assert plain._xml() == (
        f'<table {_NS} id="1" displayName="T3" ref="A1:B2" name="T3" tableType="worksheet" headerRowCount="0">'
        '<tableColumns count="2"><tableColumn id="1" name="Column1"/><tableColumn id="2" name="Column2"/>'
        "</tableColumns></table>"
    )
    with pytest.raises(TypeError, match="NoneType"):
        tb.Table(displayName="T4")._prepare(_OneCellSheet())
    filtered = tb.Table(displayName="T5", ref="A1:A2", autoFilter=fl.AutoFilter(ref="A1:A2"))
    filtered._initialise_columns()
    assert filtered.autoFilter is not None


def test_loaded_table() -> None:
    xml = (
        f'<table {_NS} id="3" name="Tb" displayName="Tb" ref="A1:B3" totalsRowShown="0"><autoFilter ref="A1:B3"/>'
        '<sortState ref="A2:B3"/><tableColumns count="2"><tableColumn id="1" name="a_x000A_b"/>'
        '<tableColumn id="2" name="c" totalsRowFunction="sum"><calculatedColumnFormula>A2*2</calculatedColumnFormula>'
        '</tableColumn></tableColumns><tableStyleInfo name="TableStyleLight1" showRowStripes="1"/>'
        "<extLst><ext/></extLst></table>"
    )
    t = tb.Table._from_table_xml(xml)
    assert t._spec() == xml
    assert t.column_names == ["a\nb", "c"]
    formula = t.tableColumns[1].calculatedColumnFormula
    assert formula is not None
    assert formula.attr_text == "A2*2"
    t.tableColumns[0].name = "z\nq"
    assert '<tableColumn id="1" name="z_x000A_q"/>' in t._spec()
    assert t.tableColumns[0].name == "z\nq"
    nameless = tb.TableColumn(id=1)
    assert nameless._xml() == '<tableColumn id="1"/>'
    loaded_nameless = tb.TableColumn._from_xml('<tableColumn id="1" extra="y"/>')
    assert loaded_nameless.name is None
    assert tb.Table._from_xml('<table id="1" displayName="E" ref="A1"/>')._xml() == (
        f'<table {_NS} id="1" displayName="E" ref="A1" headerRowCount="1"/>'
    )
    assert tb.Table._from_xml('<table id="1" displayName="E" ref="A1"/>')._spec().startswith("<table")
    with pytest.raises(ValueError, match="Value must be one of"):
        tb.TableColumn(totalsRowFunction="x", extLst=1)


def test_table_parts() -> None:
    f = tb.TableFormula(array=True, attr_text="SUM(A1)")
    assert f._xml("calculatedColumnFormula") == '<calculatedColumnFormula array="1">SUM(A1)</calculatedColumnFormula>'
    f.attr_text = "B1"
    assert f.text == "B1"
    assert tb.XMLColumnProps(mapId=1)._xml() == '<xmlColumnPr mapId="1"/>'
    t = tb.Table(displayName="T1", ref="A1:C4")
    tables = tb.TableList()
    tables.add(t)
    assert tables.get("T1") is t
    assert tables.get(table_range="A1:C4") is t
    assert tables.get(table_range="Z1") is None
    assert tables.items() == [("T1", "A1:C4")]
    assert list(tables) == ["T1"]
    with pytest.raises(TypeError, match="You can only add tables"):
        tables.add(1)
    parts = tb.TablePartList(count=3, tablePart=[1])
    parts.append(2)
    assert (parts.count, bool(parts), bool(tb.TablePartList()), parts.tagname) == (2, True, False, "tableParts")
    assert (len(tb.TABLESTYLES), len(tb.PIVOTSTYLES), tb.TABLESTYLES[-1]) == (60, 84, "TableStyleDark11")
