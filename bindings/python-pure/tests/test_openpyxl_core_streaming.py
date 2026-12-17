# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Read-only and write-only workbooks of the facade, as openpyxl's streaming modes.

Only the public names of the package are used, so that the same tests run against the facade of
xlcells; the expected values are what xlcells gives.
"""

from __future__ import annotations

import io

import pytest

import xlframes.openpyxl as xo
from xlframes.openpyxl.utils.exceptions import ReadOnlyWorkbookException, WorkbookAlreadySaved


def now(value: object) -> object:
    """A property read again (the type checker keeps no narrowing across a call)."""
    return value


def data() -> bytes:
    wb = xo.Workbook()
    ws = wb.active
    assert isinstance(ws, xo.Worksheet)
    ws.append([1, None, "x"])
    ws.append([])
    ws.append([None, 2.5])
    ws.cell(1, 1).number_format = "0.00"
    ws.cell(1, 3).font = xo.Font(b=True)
    ws.row_dimensions[5].height = 20
    ws["E9"].comment = xo.Comment("note", "me")  # type: ignore[union-attr]
    wb.create_sheet("Empty")
    return wb.to_bytes()


def read_only() -> xo.ReadOnlyWorksheet:
    ws = xo.load_workbook(io.BytesIO(data()), read_only=True).worksheets[0]
    assert isinstance(ws, xo.ReadOnlyWorksheet)
    return ws


def test_read_only_cells() -> None:
    ws = read_only()
    a1 = ws.cell(1, 1)
    assert isinstance(a1, xo.ReadOnlyCell)
    assert (a1.value, a1.coordinate, a1.column_letter, a1.internal_value) == (1, "A1", "A", 1)
    assert not a1.is_date
    assert xo.ReadOnlyCell(ws, 1, 1, None, "d").is_date
    assert a1.has_style
    assert a1.number_format == "0.00"
    assert a1.font == xo.Font(name="Calibri", sz=11, family=2, color=xo.Color(theme=1), scheme="minor")
    assert (a1.fill, a1.border, a1.alignment, a1.protection) == (
        xo.PatternFill(), xo.Border(), xo.Alignment(), xo.Protection(),
    )  # fmt: skip
    assert repr(a1) == "<ReadOnlyCell 'Sheet'.A1>"
    assert a1 == ws.cell(1, 1)
    assert (a1 == ws.cell(1, 3)) is None
    assert a1 != ws.cell(1, 3)
    with pytest.raises(AttributeError, match="Cell is read only"):
        a1.value = 2
    c1 = ws.cell(1, 3)
    assert isinstance(c1, xo.ReadOnlyCell)
    assert c1.font.b
    assert ws.cell(1, 2) is xo.EMPTY_CELL
    assert repr(xo.EMPTY_CELL) == "<EmptyCell>"
    assert ws.cell(9, 5) is xo.EMPTY_CELL
    with pytest.raises(ValueError, match="at least 1"):
        ws.cell(0, 1)
    with pytest.raises(AttributeError, match="read-only"):
        ws.cell(1, 2, "x")
    with pytest.raises(AttributeError, match="Cell is read only"):
        ws.cell(1, 1, "x")
    bare = xo.ReadOnlyCell(ws, 1, 1, None)
    bare.value = 5
    assert not bare.has_style
    assert bare.data_type == "n"
    with pytest.raises(AttributeError, match="made without a cell"):
        _ = bare.number_format
    with pytest.raises(TypeError, match="does not support item assignment"):
        ws["A1"] = 1
    with pytest.raises(AttributeError, match="has no attribute 'append'"):
        ws.append([1])


def test_read_only_rows() -> None:
    ws = read_only()
    assert (ws.min_row, ws.min_column, ws.max_row, ws.max_column) == (1, 1, 3, 3)
    assert ws.calculate_dimension() == "A1:C3"
    assert list(ws.values) == [(1, None, "x"), (None, None, None), (None, 2.5, None)]
    rows = list(ws.rows)
    assert rows[1] == (xo.EMPTY_CELL, xo.EMPTY_CELL, xo.EMPTY_CELL)
    assert len(list(ws)) == 3
    assert list(ws.iter_rows(min_row=3, max_col=2, values_only=True)) == [(None, 2.5)]
    ws.reset_dimensions()
    assert (ws.max_row, ws.max_column, ws.min_row, ws.min_column) == (None, None, 1, 1)
    assert list(ws.iter_rows(values_only=True)) == [(1, None, "x"), (), (None, 2.5)]
    with pytest.raises(ValueError, match="Worksheet is unsized"):
        ws.calculate_dimension()
    assert ws.calculate_dimension(force=True) == "A1:E9"
    assert ws.max_row == 9
    empty = xo.load_workbook(io.BytesIO(data()), read_only=True)["Empty"]
    assert isinstance(empty, xo.ReadOnlyWorksheet)
    empty.reset_dimensions()
    assert empty.calculate_dimension(force=True) == "A1:A1"


def test_read_only_workbook() -> None:
    wb = xo.load_workbook(io.BytesIO(data()), read_only=True)
    assert wb.read_only
    with pytest.raises(ReadOnlyWorkbookException, match="Cannot create new sheet in a read-only workbook"):
        wb.create_sheet()


def test_write_only() -> None:
    wb = xo.Workbook(write_only=True)
    assert wb.write_only
    assert wb.active is None
    ws = wb.create_sheet("Out")
    assert isinstance(ws, xo.WriteOnlyWorksheet)
    for name in ("cell", "iter_rows", "rows", "merge_cells"):
        with pytest.raises(AttributeError, match=f"no attribute '{name}'"):
            getattr(ws, name)
    with pytest.raises(TypeError, match="is not subscriptable"):
        ws["A1"]
    with pytest.raises(TypeError, match="does not support item assignment"):
        ws["A1"] = 1
    styled = xo.WriteOnlyCell(ws, value="styled")
    styled.font = xo.Font(b=True)
    styled.comment = xo.Comment("c", "me")
    styled.hyperlink = "http://example.com"
    plain = xo.WriteOnlyCell(ws, value="plain")
    ws.append([1, None, styled, plain])
    ws.append(x for x in (2, 3))
    ws.append(range(2))
    with pytest.raises(TypeError, match="Value must be a list, tuple, range or a generator"):
        ws.append("abc")
    assert not ws.closed
    out = io.BytesIO()
    wb.save(out)
    assert now(ws.closed)
    with pytest.raises(WorkbookAlreadySaved):
        wb.save(io.BytesIO())
    with pytest.raises(WorkbookAlreadySaved):
        ws.append([1])
    with pytest.raises(WorkbookAlreadySaved):
        ws.close()
    back = xo.load_workbook(io.BytesIO(out.getvalue()))
    values = back["Out"]
    assert list(values.values) == [(1, None, "styled", "plain"), (2, 3, None, None), (0, 1, None, None)]
    c = values["C1"]
    assert isinstance(c, xo.Cell)
    assert c.font.b
    assert c.hyperlink is not None
    empty = xo.Workbook(write_only=True)
    out = io.BytesIO()
    empty.save(out)
    assert xo.load_workbook(io.BytesIO(out.getvalue())).sheetnames == ["Sheet"]


def test_check_writable() -> None:
    from xlframes.openpyxl._streaming import check_writable  # noqa: PLC0415 - not in the package's names

    check_writable(xo.Workbook())
    with pytest.raises(ReadOnlyWorkbookException, match="Workbook is read-only"):
        check_writable(xo.load_workbook(io.BytesIO(data()), read_only=True))


def test_read_only_items() -> None:
    # Expected: what the facade of xlcells gives for the same workbook.
    ws = read_only()
    assert repr(ws["A1"]) == "<ReadOnlyCell 'Sheet'.A1>"
    assert repr(ws["A1:B1"]) == "((<ReadOnlyCell 'Sheet'.A1>, <EmptyCell>),)"
    assert ws["C9"] is xo.EMPTY_CELL
    assert repr(ws[3]) == "(<EmptyCell>, <ReadOnlyCell 'Sheet'.B3>, <EmptyCell>)"
