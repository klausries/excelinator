# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Workbooks of the facade: sheets, names, named styles, writing and reading back, calculating, saving.

Only the public names of the package (and its subpackages) are used, so that the same tests run
against the facade of xlcells; the expected values are what xlcells gives.
"""

from __future__ import annotations

import datetime as dt
import io
import pathlib
from collections.abc import Callable

import pytest

import xlframes.openpyxl as xo
from xlframes.openpyxl.formatting.rule import CellIsRule
from xlframes.openpyxl.packaging.custom import StringProperty
from xlframes.openpyxl.workbook.protection import WorkbookProtection
from xlframes.openpyxl.worksheet.table import Table

PNG = b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\0\x02\0\0\0\x03" + b"\0" * 8


def now(value: object) -> object:
    """A property read again (the type checker keeps no narrowing across a call)."""
    return value


def sheet(wb: xo.Workbook) -> xo.Worksheet:
    ws = wb.active
    assert isinstance(ws, xo.Worksheet)
    return ws


def at(ws: xo.Worksheet, ref: str) -> xo.Cell:
    c = ws[ref]
    assert isinstance(c, xo.Cell)
    return c


def again(wb: xo.Workbook, **kw: bool) -> xo.Workbook:
    return xo.load_workbook(io.BytesIO(wb.to_bytes()), **kw)


def test_sheets_and_names() -> None:
    wb = xo.Workbook()
    assert (wb.read_only, wb.data_only, wb.write_only) == (False, False, False)
    assert wb.excel_base_date == dt.datetime(1899, 12, 30)
    assert wb.code_name is None
    wb.code_name = "ThisWorkbook"
    assert wb.code_name == "ThisWorkbook"
    first = sheet(wb)
    second = wb.create_sheet("Sheet")
    assert second.title == "Sheet1"
    third = wb.create_sheet("Front", 0)
    assert wb.sheetnames == ["Front", "Sheet", "Sheet1"]
    assert wb.get_sheet_names() == wb.sheetnames
    assert wb.get_sheet_by_name("Sheet") is first
    assert wb.get_index(first) == 1
    assert "Front" in wb
    assert list(wb) == [third, first, second]
    wb.move_sheet("Front", 2)
    assert wb.sheetnames == ["Sheet", "Sheet1", "Front"]
    wb.move_sheet(third, -2)
    with pytest.raises(KeyError, match="Worksheet Nope does not exist"):
        wb["Nope"]
    wb.active = 2
    assert wb.active is second
    wb.active = first
    assert wb.index(first) == 1
    wb.remove_sheet(second)
    del wb["Front"]
    assert wb.sheetnames == ["Sheet"]
    assert wb.worksheets == [first]
    assert wb.chartsheets == []
    wb.create_named_range("Total", first, "$A$1")
    wb.create_named_range("Const", value="42", scope=None)
    assert wb.defined_names["Total"].attr_text == "'Sheet'!$A$1"
    assert wb.defined_names["Const"].attr_text == "42"
    wb.close()
    wb.remove(first)
    assert now(wb.active) is None
    wb.create_sheet()
    for _ in range(3):
        wb.create_sheet("X")
    assert wb.sheetnames[-3:] == ["X", "X1", "X2"]


def test_copy_worksheet() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws["A1"] = "v"
    at(ws, "A1").font = xo.Font(b=True)
    ws.merge_cells("B2:C3")
    ws.row_dimensions[2].height = 30
    ws.column_dimensions["B"].width = 20
    ws.print_title_rows = "1:1"
    ws.freeze_panes = "B2"
    loaded = again(wb)
    source = sheet(loaded)
    copy = loaded.copy_worksheet(source)
    assert copy.title == "Sheet Copy"
    assert at(copy, "A1").value == "v"
    assert at(copy, "A1").font.b
    assert [r.coord for r in copy.merged_cells.ranges] == ["B2:C3"]
    assert copy.row_dimensions[2].height == 30
    assert copy.column_dimensions["B"].width == 20
    assert copy.freeze_panes == "B2"
    assert copy.print_title_rows == "$1:$1"
    other = xo.Workbook()
    with pytest.raises(ValueError, match="Cannot copy between worksheets from different workbooks"):
        other.copy_worksheet(source)
    with pytest.raises(ValueError, match="read-only or write-only"):
        xo.Workbook(write_only=True).copy_worksheet(source)


def test_round_trip() -> None:
    wb = xo.Workbook(iso_dates=True)
    ws = sheet(wb)
    ws["A1"] = "text"
    ws["A2"] = 2
    ws["A3"] = 2.5
    ws["A4"] = True
    ws["A5"] = dt.datetime(2020, 1, 2, 3, 4, 5)
    ws["A6"] = dt.date(2020, 1, 2)
    ws["A7"] = dt.time(3, 4, 5)
    ws["A8"] = "=A2*2"
    ws["A9"] = xo.ArrayFormula("A9:A10", "=A2:A3*2")
    ws["A11"] = xo.CellRichText("rich")
    ws["A12"] = xo.CellRichText()
    at(ws, "A12").font = xo.Font(b=True)
    ws["A13"] = xo.CellRichText()
    at(ws, "B1").font = xo.Font(i=True)
    ws["B2"] = dt.timedelta(hours=30)
    at(ws, "C1").comment = xo.Comment("note", "me")
    at(ws, "C2").comment = xo.Comment("other", None)
    at(ws, "C3").hyperlink = "http://example.com"
    ws.auto_filter.ref = "A1:A13"
    ws.add_data_validation(xo.DataValidation(type="whole", sqref="D1:D5"))
    ws.add_image(xo.Image(PNG), "E1")
    ws.add_table(Table(displayName="Tab", ref="G1:H3"))
    ws["G1"], ws["H1"] = "a", "b"
    ws.conditional_formatting.add("A2:A3", CellIsRule(operator="greaterThan", formula=["1"], font=xo.Font(b=True)))
    ws.defined_names["Local"] = xo.DefinedName("Local", attr_text="Sheet!$A$1")
    wb.defined_names["Global"] = xo.DefinedName("Global", attr_text="Sheet!$A$2", hidden=True)
    ws.freeze_panes = "B2"
    ws.print_area = "A1:B2"
    ws.print_title_rows = "1:1"
    ws.column_dimensions["B"].width = 15
    ws.column_dimensions["C"].outlineLevel = 2
    ws.column_dimensions["D"].font = xo.Font(b=True)
    ws.row_dimensions[3].height = 25
    ws.row_dimensions[4].outlineLevel = 1
    ws.row_dimensions[5].font = xo.Font(i=True)
    ws.page_margins.left = 1.0
    wb.security = WorkbookProtection(lockStructure=True)
    wb.custom_doc_props.append(StringProperty("Owner", "me"))
    wb.properties.title = "Title"
    style = xo.NamedStyle("Highlight", font=xo.Font(b=True))
    wb.add_named_style(style)
    at(ws, "B3").style = "Highlight"
    second = wb.create_sheet("Two")
    second["A1"] = 1
    wb.active = 1
    back = again(wb)
    bs = back["Sheet"]
    values = [at(bs, f"A{r}").value for r in range(1, 12)]
    assert values == [
        "text", 2, 2.5, True, dt.datetime(2020, 1, 2, 3, 4, 5), dt.date(2020, 1, 2), dt.time(3, 4, 5), "=A2*2",
        xo.ArrayFormula("A9:A10", "=A2:A3*2"), None, "rich",
    ]  # fmt: skip
    assert at(bs, "B2").value == dt.timedelta(hours=30)
    assert at(bs, "B1").font.i
    comment = at(bs, "C1").comment
    assert comment is not None
    assert (comment.text, comment.author) == ("note", "me")
    assert bs.auto_filter.ref == "A1:A13"
    assert len(bs._images) == 1
    assert list(bs.tables) == ["Tab"]
    assert len(bs.conditional_formatting) == 1
    assert bs.defined_names["Local"].attr_text == "Sheet!$A$1"
    assert back.defined_names["Global"].hidden
    assert bs.freeze_panes == "B2"
    assert (bs.print_area, bs.print_title_rows) == ("'Sheet'!$A$1:$B$2", "$1:$1")
    assert bs.column_dimensions["B"].width == 15
    assert bs.row_dimensions[3].height == 25
    assert bs.sheet_format.outlineLevelRow == 1
    assert bs.sheet_format.outlineLevelCol == 2
    assert back.security is not None
    assert back.custom_doc_props.names == ["Owner"]
    assert back.properties.title == "Title"
    assert "Highlight" in back.named_styles
    assert at(bs, "B3").style == "Highlight"
    assert back.active is back["Two"]
    # Saved again untouched, and with changes on what was read.
    assert again(back)["Sheet"]["A1"] is not None
    at(bs, "A1").value = "changed"
    at(bs, "A2").font = xo.Font(u="single")
    bs.column_dimensions["B"].width = 30
    bs.row_dimensions[3].height = 40
    bs.print_title_rows = "2:2"
    bs.page_margins.left = 2.0
    back.properties.title = "Other"
    back.custom_doc_props.append(StringProperty("More", "x"))
    style.font = xo.Font(i=True)
    thrice = again(back)
    ts = thrice["Sheet"]
    assert at(ts, "A1").value == "changed"
    assert at(ts, "A2").font.u == "single"
    assert ts.column_dimensions["B"].width == 30
    assert ts.print_title_rows == "$2:$2"
    assert thrice.properties.title == "Other"
    bs.print_title_rows = None
    bs.print_area = None
    assert again(back)["Sheet"].print_area is None


def test_cells_as_written() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws["A1"] = "=1/0"
    at(ws, "A2").font = xo.Font(b=True)
    ws["A3"] = 1
    at(ws, "A3").value = None
    second = again(wb)
    assert at(sheet(second), "A1").data_type == "f"
    assert (3, 1) not in sheet(second)._cells


def test_calculate() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws.append([2, "=A1*3", '=A1&"x"', "=A1>1", "=FOO(1)", "=B1"])
    ws["G1"] = xo.ArrayFormula("G1:G1", "=A1+1")
    loaded = again(wb)
    report = loaded.calculate()
    assert report["formula_cells"] == 6
    assert "not_computed" in report
    assert loaded.calculation is not None
    assert loaded.calculation.fullCalcOnLoad
    ls = sheet(loaded)
    assert [at(ls, c)._cached for c in ("B1", "C1", "D1", "G1")] == [6, "2x", True, 3]
    assert at(ls, "B1")._raw is not None
    fresh = xo.Workbook()
    sheet(fresh)["A1"] = "=1+1"
    sheet(fresh)["A2"] = "=FOO()"
    fresh.calculation = None
    fresh.calculate()
    assert at(sheet(fresh), "A1")._cached == 2
    assert now(fresh.calculation) is not None
    with pytest.raises(ValueError, match="data_only=True has no formulas"):
        again(wb, data_only=True).calculate()


def test_save(tmp_path: pathlib.Path) -> None:
    wb = xo.Workbook()
    sheet(wb)["A1"] = 1
    path = tmp_path / "out.xlsx"
    wb.save(path)
    wb.save(str(path))
    buffer = io.BytesIO()
    wb.save(buffer)
    assert buffer.getvalue()[:2] == b"PK"
    assert at(sheet(xo.load_workbook(path)), "A1").value == 1
    assert at(sheet(xo.open(str(path))), "A1").value == 1
    with pytest.raises(TypeError, match="Workbook is read-only"):
        xo.load_workbook(path, read_only=True).save(io.BytesIO())


def test_reload_keeps_objects() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws["A1"] = 1
    loaded = again(wb)
    kept = sheet(loaded)
    other = xo.Workbook()
    sheet(other)["A1"] = 2
    other.create_sheet("More")
    loaded._reload(other.to_bytes())
    assert sheet(loaded) is kept
    assert at(kept, "A1").value == 2
    assert at(kept, "A1").parent is kept
    assert loaded["More"].parent is loaded


def test_stage6_entry_points(tmp_path: pathlib.Path) -> None:
    wb = xo.Workbook()
    calls: list[Callable[[], object]] = [
        lambda: wb.to_store(tmp_path),
        wb.to_polars_code,
        lambda: xo.open_store(str(tmp_path)),
        lambda: xo.read_note(str(tmp_path / "x.parquet")),
        lambda: xo.recalculate([str(tmp_path / "x.parquet")]),
    ]
    for call in calls:
        with pytest.raises(NotImplementedError, match="stage 6"):
            call()
    assert xo.NOTE_KEY == "xlcells"


def test_views_written() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws.sheet_view.zoomScale = 150
    assert xo.load_workbook(wb.to_bytes()).active is not None
    other = xo.Workbook()
    os_ = sheet(other)
    os_.freeze_panes = "B2"
    os_.sheet_view.selection = []
    back = sheet(xo.load_workbook(other.to_bytes()))
    assert back.freeze_panes == "B2"
    os_.column_dimensions["B"].font = xo.Font(b=True)
    os_.column_dimensions["D"].font = xo.Font(b=True)
    os_.row_dimensions[2].font = xo.Font(b=True)
    assert sheet(xo.load_workbook(other.to_bytes())).column_dimensions["D"].font.b


def test_calculate_settings() -> None:
    wb = xo.Workbook()
    sheet(wb)["A1"] = "=1+1"
    assert wb.calculate()["not_computed"] == {}
    sheet(wb)["A2"] = "=FOO()"
    assert wb.calculation is not None
    wb.calculation.fullCalcOnLoad = False
    wb.calculate()
    assert wb.calculation.fullCalcOnLoad
