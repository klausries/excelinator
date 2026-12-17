# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Reading files into the facade: what the writer of xlframes puts into a file, read back.

The files are made with `xlframes.xlsx.compat.Writer` (the writer the facade saves through),
so that every kind of cell and part the reader passes on can be put in. Expected values: the
facade of xlcells on the same files.
"""

from __future__ import annotations

import datetime as dt
import io

import pytest

import xlframes.openpyxl as xo
from xlframes.openpyxl import _cell, _load, _workbook
from xlframes.openpyxl.workbook.properties import CalcProperties
from xlframes.openpyxl.worksheet.properties import WorksheetProperties
from xlframes.xlsx.compat import Writer

from . import helpers

PNG = b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\0\x02\0\0\0\x03" + b"\0" * 8
CHART = (
    '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart><c:plotArea>'
    "<c:layout/></c:plotArea></c:chart></c:chartSpace>"
)


def at(ws: xo.Worksheet, ref: str) -> xo.Cell:
    c = ws[ref]
    assert isinstance(c, xo.Cell)
    return c


def made() -> bytes:
    w = Writer()
    s = w.add_sheet("Data")
    w.add_sheet("Other")
    date = w.add_style_spec("fmt=yyyy-mm-dd")
    span = w.add_style_spec("fmt=[h]:mm")
    bold = w.add_style_spec("fmt=General\x1fb=1")
    w.write(s, 0, 0, 1, 2.0)
    w.write(s, 0, 1, 1, 2.0, float_text=True)
    w.write(s, 0, 2, 1, 45000.5, style=date)
    w.write(s, 0, 3, 1, 1e300, style=date)
    w.write(s, 0, 4, 1, 1.25, style=span)
    w.write(s, 1, 0, 1, 45000.25, iso=1)
    w.write(s, 1, 1, 1, 45000.25, iso=2)
    w.write(s, 1, 2, 1, 0.25, iso=3)
    w.write(s, 1, 3, 1, 1e300, iso=1)
    w.write(s, 1, 4, 1, 0.5, iso=1)
    w.write(s, 1, 5, 1, 0.5, iso=2)
    w.write(s, 2, 0, 3, 1.0)
    w.write(s, 2, 1, 4, 0.0, "#N/A")
    w.write(s, 2, 2, 2, 0.0, "", 'A1&""')
    w.write(s, 2, 3, 4, 0.0, "#DIV/0!", "1/0")
    w.write(s, 2, 4, 1, 3.0, None, "A1+1", bold)
    w.write(s, 2, 5, 0, 0.0)
    w.write(s, 3, 0, 2, 0.0, "runs", None, 0, None, rich="<r><rPr><b/></rPr><t>ru</t></r><r><t>ns</t></r>")
    w.write(s, 3, 1, 2, 0.0, "=not a formula")
    w.write(s, 3, 2, 1, 4.0, None, "A1*2", 0, "C4:C5")
    w.write(s, 4, 0, 1, 1.0, iso=1)
    w.write(s, 4, 1, 1, 1.0, None, "1", iso=1)
    w.merge(s, 5, 6, 0, 1)
    w.add_defined_name("_xlnm.Print_Area", "Data!$A$1:$B$2", 0)
    w.add_defined_name("_xlnm.Print_Titles", "Data!$1:$1,Data!$A:$A", 0)
    w.add_defined_name("_xlnm.Print_Area", "Other!A1", 1, hidden=True)
    w.add_defined_name("_xlnm.Print_Titles", "Other!$1:$1,Other!$2:$2", 1)
    w.add_defined_name("_xlnm.Print_Area", "Other!$A:$A", 1)
    w.add_defined_name("Global", "Data!$A$1")
    w.add_defined_name("Local", "Data!$B$1", 0)
    w.set_auto_filter(s, "A1:E3")
    w.add_drawing(s, (6, 0, 0, 0), None, (95250, 95250), ("png", PNG), None)
    w.add_drawing(s, (6, 0, 5, 0), (7, 0, 6, 0), None, ("png", PNG), None)
    w.add_drawing(s, (8, 0, 0, 0), (10, 0, 5, 0), None, ("emf", b"not a known picture"), None)
    w.add_drawing(s, (8, 0, 8, 0), (12, 0, 20, 0), None, None, CHART)
    w.add_comment(s, "A1", "me", "note")
    w.add_comment(s, "J9", "you", "on an empty cell")
    w.add_hyperlink(s, "A1", "http://example.com")
    w.add_hyperlink(s, "A2:B2", None, "Other!A1")
    w.add_hyperlink(s, "Z9", "http://example.org")
    w.add_validation(s, [("type", "whole"), ("sqref", "A1")], "1", "9")
    w.set_row(s, 0, 30.0, True, False, 1, False, bold, True)
    w.set_row(s, 1, None, False, True, 0, False, bold, False)
    w.set_columns(s, 0, 1, 20.0, True, False, False, 1, False, bold)
    w.set_columns(s, 2, 2, 12.0, True)
    w.set_freeze(s, 1, 1)
    w.set_freeze(1, 2, 0)
    w.set_sheet_xml(s, "phoneticPr", '<phoneticPr fontId="1"/>')
    w.set_sheet_xml(s, "pageMargins", '<pageMargins left="0.5" right="0.7"/>')
    w.set_sheet_xml(s, "pageSetup", '<pageSetup paperSize="9"/>')
    w.set_sheet_xml(1, "sheetViews", '<sheetViews><sheetView workbookViewId="0"/></sheetViews>')
    w.set_workbook_xml("fileVersion", '<fileVersion appName="xl"/>')
    w.set_workbook_xml("workbookPr", '<workbookPr codeName="Book"/>')
    w.set_workbook_xml("workbookProtection", '<workbookProtection lockStructure="1"/>')
    w.set_workbook_xml("calcPr", '<calcPr calcId="1"/>')
    w.set_workbook_xml("bookViews", '<bookViews><workbookView activeTab="1"/></bookViews>')
    w.set_properties_xml("app", "<Properties><Application>X</Application></Properties>")
    w.set_named_styles(
        [("Normal", "fmt=General", 0, False), ("Normal", "fmt=0", -1, False), ("Mine", "fmt=0.0", -1, True)]
    )
    return w.to_bytes()


def test_values_as_read() -> None:
    wb = xo.load_workbook(made())
    ws = wb["Data"]
    assert [at(ws, c).value for c in ("A1", "B1", "C1", "D1", "E1")] == [
        2, 2.0, dt.datetime(2023, 3, 15, 12), "#VALUE!", dt.timedelta(hours=30),
    ]  # fmt: skip
    assert at(ws, "D1").data_type == "e"
    assert [at(ws, c).value for c in ("A2", "B2", "C2", "D2", "E2", "F2")] == [
        dt.datetime(2023, 3, 15, 6), dt.datetime(2023, 3, 15, 6), dt.time(6), 1e300, dt.time(12), dt.time(12),
    ]  # fmt: skip
    assert [at(ws, c).value for c in ("A3", "B3", "C3", "D3", "E3", "F3")] == [
        True, "#N/A", '=A1&""', "=1/0", "=A1+1", None,
    ]  # fmt: skip
    assert at(ws, "B3").data_type == "e"
    assert [at(ws, c)._cached for c in ("C3", "D3", "E3")] == [None, "#DIV/0!", 3]
    assert at(ws, "A4").value == "runs"
    assert at(ws, "B4").value == "=not a formula"
    assert at(ws, "B4").data_type == "s"
    assert at(ws, "C4").value == xo.ArrayFormula("C4:C5", "=A1*2")
    assert at(ws, "B5").value == "=1"
    assert at(ws, "E3").style_id == 3
    rich = xo.load_workbook(made(), rich_text=True)["Data"]
    assert isinstance(at(rich, "A4").value, xo.CellRichText)
    values = xo.load_workbook(made(), data_only=True)["Data"]
    assert [at(values, c).value for c in ("C3", "D3", "E3", "B5")] == [None, "#DIV/0!", 3, 1]


def test_parts_as_read() -> None:
    wb = xo.load_workbook(io.BytesIO(made()))
    ws, other = wb["Data"], wb["Other"]
    assert [r.coord for r in ws.merged_cells.ranges] == ["A6:B7"]
    assert ws.print_area == "'Data'!$A$1:$B$2"
    assert (ws.print_title_rows, ws.print_title_cols) == ("$1:$1", "$A:$A")
    assert sorted(other.defined_names) == ["_xlnm.Print_Area", "_xlnm.Print_Titles"]
    assert wb.defined_names["Global"].attr_text == "Data!$A$1"
    assert ws.defined_names["Local"].attr_text == "Data!$B$1"
    assert ws.auto_filter.ref == "A1:E3"
    assert [(i.anchor, i.width) for i in ws._images] == [("G1", 10), ("G6", 2)]
    assert [c.anchor for c in ws._charts] == ["I1", "I9"]
    assert len(ws._drawings()) == 4
    note = at(ws, "A1").comment
    assert note is not None
    assert note.text == "note"
    assert at(ws, "J9").comment is not None
    link = at(ws, "A1").hyperlink
    assert link is not None
    assert link.target == "http://example.com"
    assert [h.ref for h in ws._range_links] == ["A2:B2", "Z9"]
    assert ws.data_validations.count == 1
    assert ws.row_dimensions[1].height == 30
    assert ws.row_dimensions[2].hidden
    assert ws.column_dimensions["A"].width == 20
    assert ws.freeze_panes == "B2"
    assert other.freeze_panes is None
    assert ws._other_extra == [
        ("pageMargins", '<pageMargins left="0.5" right="0.7"/>'), ("pageSetup", '<pageSetup paperSize="9"/>'),
    ]  # fmt: skip
    assert ws.page_margins.right == 0.7
    assert ws.page_setup.paperSize == 9
    assert wb.code_name == "Book"
    assert wb.security is not None
    assert wb.calculation is not None
    assert wb.active is other
    assert wb._loaded_props["app"][1] is None
    assert wb.named_styles == ["Normal", "Mine"]
    assert ws._file_dimension is not None


def test_saved_as_read() -> None:
    data = made()
    wb = xo.load_workbook(data)
    ws = wb["Data"]
    assert wb._original == data
    again = xo.load_workbook(wb.to_bytes())
    assert again["Data"].print_title_cols == "$A:$A"
    ws._images[0].width = 20
    ws._charts[1].anchor = "K20"
    at(ws, "A1").font = xo.Font(b=True)
    ws.page_margins.right = 1.0
    ws.sheet_view.zoomScale = 150
    ws.column_dimensions["A"].width = 25
    ws.column_dimensions["C"].font = xo.Font(b=True)
    ws.column_dimensions["D"].font = xo.Font(b=True)
    ws.row_dimensions[1].height = 10
    ws.row_dimensions[7].hidden = True
    ws.column_dimensions["Z"].width = None
    _ = ws.row_dimensions[30]
    wb.properties.title = "Changed"
    wb.views[0].firstSheet = 1
    other = wb["Other"]
    other.print_title_rows = "1:2"
    third = xo.load_workbook(wb.to_bytes())
    assert third["Data"]._images[0].width == 20
    assert third["Data"]._charts[1].anchor == "K20"
    assert third.properties.title == "Changed"


def _refuse(xml: str) -> object:
    raise ValueError(xml)


def test_files_without_parts(monkeypatch: pytest.MonkeyPatch) -> None:
    w = Writer()
    s = w.add_sheet("Only")
    w.write(s, 0, 0, 1, 1.0)
    w.set_workbook_xml("calcPr", '<calcPr calcId="1"/>')
    w.set_sheet_xml(s, "sheetPr", '<sheetPr codeName="x"/>')
    w.set_properties_xml("core", "<cp:coreProperties/>")
    w.set_properties_xml(
        "custom",
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" '
        'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
        '<property name="a" fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="2"><vt:i4>x</vt:i4></property>'
        "</Properties>",
    )
    data = w.to_bytes()
    monkeypatch.setattr(CalcProperties, "_from_xml", _refuse)
    monkeypatch.setattr(WorksheetProperties, "_from_xml", _refuse)
    wb = xo.load_workbook(data)
    monkeypatch.undo()
    assert wb.calculation is None
    assert wb._other_wb_extra == [("calcPr", '<calcPr calcId="1"/>')]
    assert wb["Only"].sheet_properties.codeName is None
    assert wb._loaded_props["core"][1] is None
    assert wb._loaded_props["custom"][1] is None
    out = xo.load_workbook(wb.to_bytes())
    assert at(out["Only"], "A1").value == 1
    plain = Writer()
    plain.add_sheet("S")
    bare = xo.load_workbook(plain.to_bytes())
    assert bare.named_styles == ["Normal"]
    assert xo.load_workbook(bare.to_bytes()).sheetnames == ["S"]
    bare.properties.title = "now with properties"
    assert xo.load_workbook(bare.to_bytes()).properties.title == "now with properties"


ISO = [(45000.25, 1), (45000.25, 2), (0.25, 3), (1e300, 1), (0.5, 1), (0.5, 2)]


def test_xls_and_errors() -> None:
    with pytest.raises(ValueError, match=r"\.xls"):
        xo.load_workbook(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"\0" * 100)
    assert _load._formula("A1", None) == "=A1"
    assert _load._value(0, 0.0, None, 0, False, date_format=None, date1904=False) == (None, False)
    iso = [_load._value(1, n, None, f, False, date_format=None, date1904=False) for n, f in ISO]
    assert iso == [
        (dt.date(2023, 3, 15), False), (dt.datetime(2023, 3, 15, 6), False), (dt.time(6), False), ("#VALUE!", True),
        (dt.time(12), False), (dt.time(12), False),
    ]  # fmt: skip


def test_content_of_odd_values() -> None:
    wb = xo.Workbook()
    ws = wb.create_sheet("S")
    c = ws.cell(1, 1)
    assert _workbook._cell_content(xo.CellRichText("r"), c, None, date1904=False) == (2, 0.0, "r")
    c._style_name = "Normal"
    assert isinstance(c, _cell.Cell)
    assert "S" in xo.load_workbook(wb.to_bytes()).sheetnames


def test_chartsheets_and_other_parts() -> None:
    wbx = (
        f'<workbook {helpers.NS} {helpers.NSR}><sheets><sheet name="S" sheetId="1" r:id="rId1"/>'
        '<sheet name="Ch" sheetId="2" r:id="rC"/></sheets></workbook>'
    )
    data = helpers.workbook(
        helpers.data('<row r="1"><c r="A1"><v>1</v></c></row>') + '<sheetCalcPr fullCalcOnLoad="1"/>',
        workbook_xml=wbx,
        extra_rels=[("rC", "chartsheet", "chartsheets/sheet1.xml")],
        extra_parts={
            "xl/chartsheets/sheet1.xml": f'<chartsheet {helpers.NS}><sheetViews><sheetView workbookViewId="0"/>'
            "</sheetViews></chartsheet>"
        },
    )
    ro = xo.load_workbook(data, read_only=True)
    assert isinstance(ro["S"], xo.ReadOnlyWorksheet)
    assert not isinstance(ro["Ch"], xo.ReadOnlyWorksheet)
    wb = xo.load_workbook(data)
    assert wb.chartsheets == [wb["Ch"]]
    assert ("sheetCalcPr", '<sheetCalcPr fullCalcOnLoad="1"/>') in wb["S"]._other_extra
    again = xo.load_workbook(wb.to_bytes())
    assert again.sheetnames == ["S", "Ch"]
    assert ("sheetCalcPr", '<sheetCalcPr fullCalcOnLoad="1"/>') in again["S"]._other_extra
    assert _load._value(1, 1.25, None, 3, False, date_format=None, date1904=False) == (dt.time(6), False)
