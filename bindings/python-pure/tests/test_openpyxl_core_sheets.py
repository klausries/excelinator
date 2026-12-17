# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Cells and worksheets of the facade: values, types, formats, ranges, iteration, layout, moving cells.

Only the public names of the package are used, so that the same tests run against the facade of
xlcells (`tests_rust`-style aliasing of `xlframes.openpyxl` to `xlcells.openpyxl`); the expected
values are what xlcells gives.
"""

from __future__ import annotations

import datetime as dt
import decimal

import pytest
from typing_extensions import override

import xlframes.openpyxl as xo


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


def test_values_and_types() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    a1 = at(ws, "A1")
    a1.value = decimal.Decimal("1.5")
    assert a1.value == 1.5
    assert a1.data_type == "n"
    with pytest.raises(ValueError, match=r"Cannot convert \[1\] to Excel"):
        a1.value = [1]
    for value, kind, fmt in [
        (dt.datetime(2020, 1, 2, 3), "d", "yyyy-mm-dd h:mm:ss"), (dt.date(2020, 1, 2), "d", "yyyy-mm-dd"),
        (dt.time(3, 4), "d", "h:mm:ss"), (dt.timedelta(hours=5), "d", "[hh]:mm:ss"), (True, "b", "General"),
        ("=A2+1", "f", "General"), ("=", "s", "General"), ("text", "s", "General"),
        (xo.ArrayFormula("B1:B2", "=1"), "f", "General"), (xo.CellRichText("x"), "s", "General"),
    ]:  # fmt: skip
        c = ws.cell(10, 1)
        c.number_format = "General"
        c.value = value
        assert (c.data_type, c.number_format) == (kind, fmt), value
    kept = ws.cell(11, 1)
    kept.number_format = "0.00"
    kept.value = dt.date(2020, 1, 1)
    assert kept.number_format == "0.00"
    assert kept.is_date
    assert ws.cell(12, 1, dt.date(2020, 1, 1)).is_date
    number = ws.cell(13, 1, 5)
    number.number_format = "yyyy"
    assert number.is_date
    assert number.internal_value == 5
    assert number.encoding == "utf-8"
    assert number.base_date == dt.datetime(1899, 12, 30)
    assert (number.column_letter, number.col_idx, number.coordinate) == ("A", 1, "A13")
    assert repr(number) == "<Cell 'Sheet'.A13>"
    assert number.offset(1, 2).coordinate == "C14"
    assert number.style_id == 0
    assert number.check_string(None) is None
    assert number.check_string(b"abc") == "abc"
    assert number.check_string("x" * 40000) == "x" * 32767
    with pytest.raises(xo.IllegalCharacterError, match="cannot be used in worksheets"):
        number.check_string("a\x01")
    assert number.check_error("#N/A") == "#N/A"

    class Bad:
        @override
        def __str__(self) -> str:
            raise UnicodeDecodeError("utf-8", b"", 0, 1, "bad")

    assert number.check_error(Bad()) == "#N/A"


def test_links_comments_styles() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    c = at(ws, "B2")
    c.hyperlink = "http://example.com"
    assert c.value == "http://example.com"
    link = c.hyperlink
    assert link is not None
    assert link.ref == "B2"
    c.hyperlink = xo.Hyperlink(location="Sheet!A1")
    assert c.value == "http://example.com"
    c.hyperlink = None
    assert c.hyperlink is None
    d = at(ws, "D4")
    d.hyperlink = xo.Hyperlink(location="Sheet!A1")
    assert d.value == "Sheet!A1"
    assert not d.has_style
    d.font = xo.Font(b=True)
    assert now(d.has_style)
    assert d.style == "Normal"
    d.style = "Good"
    assert d.style == "Good"
    assert "Good" in wb.named_styles
    d.style = "Normal"
    assert d.style == "Normal"
    named = xo.NamedStyle("Mine", font=xo.Font(i=True))
    d.style = named
    assert d.font.i
    d.style = named
    assert wb.style_names.count("Mine") == 1
    with pytest.raises(ValueError, match="Nope is not a known style"):
        d.style = "Nope"
    wb._named_styles.clear()
    e = at(ws, "E5")
    assert e.style == "Normal"


def test_getitem_and_extent() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    assert list(ws.iter_rows()) == []
    assert list(ws.iter_rows(values_only=True)) == []
    assert list(ws.iter_cols()) == []
    assert ws.dimensions == "A1:A1"
    ws["B2"] = 1
    ws["C3"] = 2
    assert (ws.min_row, ws.max_row, ws.min_column, ws.max_column) == (2, 3, 2, 3)
    assert ws.calculate_dimension() == "B2:C3"
    block = ws["B2:C3"]
    assert isinstance(block, tuple)
    assert [[c.coordinate for c in row] for row in block if isinstance(row, tuple)] == [["B2", "C2"], ["B3", "C3"]]
    column = ws["B"]
    assert isinstance(column, tuple)
    assert len(column) == 3
    for key, size in (("B:C", 2), (2, 3), ("2:3", 2), (slice(2, 3), 2)):
        got = ws[key]
        assert isinstance(got, tuple)
        assert len(got) == size
    with pytest.raises(IndexError, match="is not a valid coordinate or range"):
        ws[slice(None, 2)]
    with pytest.raises(ValueError, match="is not a valid coordinate or range"):
        ws["!!"]
    with pytest.raises(ValueError, match="Row or column values must be at least 1"):
        ws.cell(0, 1)
    with pytest.raises(TypeError, match="B2:C3 is not a single cell"):
        ws["B2:C3"] = 1
    del ws["C3"]
    assert (3, 3) not in ws._cells
    del ws["Z99"]
    assert [list(r) for r in ws.iter_rows(min_row=1, max_row=2, min_col=2, max_col=3, values_only=True)] == [
        [None, None],
        [1, None],
    ]
    assert [len(c) for c in ws.iter_cols(min_row=1, max_row=1, values_only=True)] == [1, 1, 1]
    assert [len(r) for r in ws.rows] == [3, 3, 3]
    assert [len(c) for c in ws.columns] == [3, 3, 3]
    assert next(iter(ws.values)) == (None, None, None)
    assert len(list(ws)) == 3
    assert repr(ws) == '<Worksheet "Sheet">'


def test_append() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws.append([1, None, "x"])
    ws.append({"B": 2, 3: "c"})
    ws.append(range(2))
    other = xo.Workbook()
    source = sheet(other).cell(1, 1, "copied")
    ws.append((source,))
    assert [list(r) for r in ws.values] == [[1, None, "x"], [None, 2, "c"], [0, 1, None], ["copied", None, None]]
    with pytest.raises(TypeError, match="Value must be a list, tuple, range or generator, or a dict"):
        ws.append("abc")
    with pytest.raises(TypeError, match="Supplied value is <class 'int'>"):
        ws.append(5)


def test_views_and_printing() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    assert ws.show_gridlines is None
    assert ws.active_cell == "A1"
    assert ws.selected_cell == "A1"
    ws.freeze_panes = "B2"
    assert ws.freeze_panes == "B2"
    assert len(ws.sheet_view.selection) == 3
    ws.freeze_panes = at(ws, "A3")
    assert ws.freeze_panes == "A3"
    ws.freeze_panes = "C1"
    pane = ws.sheet_view.pane
    assert pane is not None
    assert pane.activePane == "topRight"
    ws.freeze_panes = "A1"
    assert now(ws.freeze_panes) is None
    ws.freeze_panes = None
    ws.sheet_view.selection = []
    assert now(ws.active_cell) is None
    assert now(ws.selected_cell) is None
    ws.freeze_panes = "B1"
    assert len(ws.sheet_view.selection) == 1
    item = ws.oddHeader
    item.center.text = "Page"
    for name in ("oddHeader", "oddFooter", "evenHeader", "evenFooter", "firstHeader", "firstFooter"):
        setattr(ws, name, item)
        assert getattr(ws, name) is item
    assert ws.page_breaks == (ws.row_breaks, ws.col_breaks)
    ws.set_printer_settings(9, "landscape")
    assert (ws.page_setup.paperSize, ws.page_setup.orientation) == (9, "landscape")
    assert ws.print_area is None
    ws.print_area = "A1:B2,Sheet!$C$3"
    assert ws.print_area == "'Sheet'!$A$1:$B$2,'Sheet'!$C$3"
    ws.print_area = ["D4"]
    assert ws.print_area == "'Sheet'!$D$4"
    ws.print_area = None
    assert now(ws.print_titles) is None
    ws.print_title_rows = "1:2"
    ws.print_title_cols = "a:b"
    assert (ws.print_title_rows, ws.print_title_cols) == ("$1:$2", "$A:$B")
    assert now(ws.print_titles) == "'Sheet'!$1:$2,'Sheet'!$A:$B"
    with pytest.raises(ValueError, match="Print title rows must be the form 1:3"):
        ws.print_title_rows = "A1"
    with pytest.raises(ValueError, match="Print title columns must be the form A:C"):
        ws.print_title_cols = "1:2"
    ws.print_title_rows = None
    ws.print_title_cols = None
    assert ws.print_titles is None


def test_layout() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws["A1"] = "keep"
    ws["B1"] = "gone"
    ws.merge_cells("A1:B2")
    ws.merge_cells("A1:B2")
    ws.merge_cells(start_row=5, start_column=1, end_row=6, end_column=2)
    assert [r.coord for r in ws.merged_cell_ranges] == ["A1:B2", "A5:B6"]
    assert repr(ws.merged_cells.ranges[0]) == "<MergedCellRange A1:B2>"
    assert at(ws, "B1").value is None
    assert "B2" in ws.merged_cells
    assert "C3" not in ws.merged_cells
    assert len(ws.merged_cells) == 2
    assert [r.coord for r in ws.merged_cells] == ["A1:B2", "A5:B6"]
    with pytest.raises(TypeError, match="a range needs its first and last row and column"):
        ws.merge_cells(start_row=1)
    ws.unmerge_cells("A1:B2")
    ws.unmerge_cells(start_row=5, start_column=1, end_row=6, end_column=2)
    assert ws.merged_cell_ranges == []
    ws.merge_cells("A10:ZZ2000")
    assert (2000, 1) not in ws._cells
    ws["C3"] = xo.ArrayFormula("C3:C4", "=1")
    assert ws.array_formulae == {"C3": "C3:C4"}
    dv = xo.DataValidation(type="whole")
    ws.add_data_validation(dv)
    assert ws.data_validations.dataValidation == [dv]


def test_tables_and_drawings() -> None:
    from xlframes.openpyxl.chart import BarChart  # noqa: PLC0415 - the chart module of the package
    from xlframes.openpyxl.worksheet.table import Table  # noqa: PLC0415 - the table module of the package

    wb = xo.Workbook()
    ws = sheet(wb)
    ws.add_table(Table(displayName="Sales", ref="A1:B3"))
    assert list(ws.tables) == ["Sales"]
    with pytest.raises(ValueError, match="Table with name SALES already exists"):
        ws.add_table(Table(displayName="SALES", ref="D1:E3"))
    with pytest.raises(ValueError, match="reads as a cell reference"):
        ws.add_table(Table(displayName="T1", ref="D1:E3"))
    with pytest.raises(ValueError, match="reads as a cell reference"):
        ws.add_table(Table(displayName="R1C1", ref="D1:E3"))
    wb.defined_names["Named"] = xo.DefinedName("Named", attr_text="Sheet!$A$1")
    with pytest.raises(ValueError, match="Table with name named already exists"):
        ws.add_table(Table(displayName="named", ref="D1:E3"))
    ws.add_table(Table(displayName="XFE1", ref="D1:E3"))
    png = b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\0\x02\0\0\0\x03" + b"\0" * 8
    picture = xo.Image(png)
    ws.add_image(picture, "C3")
    ws.add_image(xo.Image(png))
    chart = BarChart()
    ws.add_chart(chart, "E5")
    ws.add_chart(BarChart())
    assert picture.anchor == "C3"
    assert chart.anchor == "E5"
    assert len(ws._drawings()) == 4


def test_moving_cells() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    for r in range(1, 5):
        ws.append([r, f"=A{r}*2", r * 10])
    at(ws, "A2").hyperlink = "http://x"
    ws.insert_rows(2)
    assert [r[0] for r in ws.values] == [1, None, 2, 3, 4]
    assert ws._current_row == 5
    link = at(ws, "A3").hyperlink
    assert link is not None
    assert link.ref == "A3"
    ws.delete_rows(2)
    assert [r[0] for r in ws.values] == [1, 2, 3, 4]
    ws.insert_cols(1, 2)
    assert next(iter(ws.values)) == (None, None, 1, "=A1*2", 10)
    ws.delete_cols(1, 2)
    assert next(iter(ws.values)) == (1, "=A1*2", 10)
    ws.move_range("A1:B2", rows=5, cols=1, translate=True)
    assert at(ws, "C6").value == "=B6*2"
    ws["F1"] = xo.ArrayFormula("F1:F2", "=A1:A2")
    ws.move_range(xo.CellRange("F1:F1"), cols=1, translate=True)
    moved = at(ws, "G1").value
    assert isinstance(moved, xo.ArrayFormula)
    assert (moved.ref, moved.text) == ("G1:G2", "=B1:B2")
    ws.move_range("A3:A4", rows=-1)
    assert at(ws, "A2").value == 3
    ws.move_range("A1:A1")
    ws["H1"] = xo.ArrayFormula("H1:H1")
    ws.move_range("H1", rows=1, translate=True)
    lone = at(ws, "H2").value
    assert isinstance(lone, xo.ArrayFormula)
    assert lone.text == ""  # xlcells fails here (None.startswith)
    ws.delete_rows(1, 100)
    assert ws._current_row == 0


def test_frames_and_looks() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    ws.append(["a", "b"])
    ws.append([1, 2.5])
    assert ws.to_polars().to_dicts() == [{"a": 1, "b": 2.5}]
    assert ws.to_polars("A1:A2", header=False).to_dicts() == [{"column_1": "a"}, {"column_1": "1"}]
    look = at(ws, "A1").look
    assert look.font_name == "Calibri"
    assert set(ws.looks("A1:B1")) == {"A1", "B1"}


def test_edges() -> None:
    wb = xo.Workbook()
    ws = sheet(wb)
    with pytest.raises(IndexError, match=" is not a valid coordinate or range"):
        ws[""]
    ws.append([1, 2, 3])
    ws.append([4, 5, 6])
    ws.delete_cols(3)
    assert list(ws.values) == [(1, 2), (4, 5)]
    with pytest.raises(ImportError, match="pyarrow"):
        ws.to_arrow()
    assert list(ws.regions) == ["Sheet"]
    cell = xo.WriteOnlyCell(ws, value=3)
    assert cell.value == 3
