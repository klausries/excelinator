# SPDX-License-Identifier: MIT OR Apache-2.0
"""The rarer paths of saving and of sheet frames."""

from __future__ import annotations

import datetime as dt
import io
import zipfile

import polars as pl
import pytest

import xlframes as xf
from xlframes.frame._typed import Area, frame_of
from xlframes.model._style import Border, NamedStyle, Style
from xlframes.xlsx import KIND_NUMBER, SaveError, read_book
from xlframes.xlsx._package import Relationships
from xlframes.xlsx._write import (
    by_sheet,
    cell_styles_xml,
    content_types_with,
    content_types_without,
    get_attr,
    new_rel,
    renew_styles,
    sheet_data,
    style_sheet_parts,
    update_bytes,
)

from .helpers import data, rels, workbook
from .test_look import styled_book


def test_small_helpers() -> None:
    assert get_attr("<row r='3'>", "r") == "3"
    assert get_attr('<row r="3', "r") is None
    assert get_attr("<row>", "r") is None
    book = read_book(workbook(data('<row r="1"><c r="A1"><v>1</v></c><c r="A1"><v>2</v></c></row>')))
    book.cells.sheet.append(5)
    for name, v in (("row", 0), ("col", 0), ("kind", KIND_NUMBER), ("num", 3.0), ("text", None), ("formula", None),
                    ("style", 0), ("float_text", False), ("array_ref", None), ("rich", None), ("iso", 0)):  # fmt: skip
        getattr(book.cells, name).append(v)
    assert by_sheet(book.cells, 1) == [[1]]
    named = [NamedStyle(name="N", style=Style(), builtin_id=3, i_level=1, hidden=True, custom_builtin=True)]
    assert (
        cell_styles_xml(named, 4)
        == '<cellStyle name="N" xfId="4" builtinId="3" iLevel="1" hidden="1" customBuiltin="1"/>'
    )
    parts = dict(style_sheet_parts([Style(num_format="0.0", borders=(Border(style="thin"), None, None, None),
                                          wrap=True)], []))  # fmt: skip
    assert "numFmts" in parts
    assert 'applyBorder="1"' in parts["cellXfs"]
    assert 'wrapText="1"' in parts["cellXfs"]
    assert new_rel(Relationships(items=(new_rel(Relationships(), "t", "a"),)), "t", "b").id == "rId2"
    with pytest.raises(SaveError, match="Default"):
        content_types_with(b"<Types><Default/></Types>", "x", "y")
    with pytest.raises(SaveError, match="Override"):
        content_types_without(b"<Types><Override/></Types>", "x")
    with pytest.raises(SaveError, match="root element"):
        content_types_without(b"<Other/>", "x")
    assert 'PartName="/x" ContentType="y"' in content_types_with(b"<Types/>", "x", "y")
    book = read_book(workbook(data()))
    assert "cellXfs" in renew_styles('<x:styleSheet xmlns:x="u"/>', book)


def test_rows_after_the_cells_and_heights() -> None:
    sheet = data('<row r="1"><c r="A1"><v>1</v></c></row>', '<row r="5" ht="30" customHeight="1"/>')
    book = read_book(workbook(sheet, styles="<cellXfs><xf/></cellXfs>"))
    xml = sheet_data(book, 0, [0])
    assert xml.endswith('<row r="5" ht="30" customHeight="1"/></sheetData>')


def test_other_sheets_and_prefixed_sheets_and_chains() -> None:
    prefixed = (
        '<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<x:sheetData><x:row r="1"><x:c r="A1"><x:v>1</x:v></x:c></x:row></x:sheetData></x:worksheet>'
    )
    raw = workbook(
        data(),
        workbook_xml='<workbook xmlns:r="x"><sheets><sheet name="P" r:id="rP"/><sheet name="C" r:id="rC"/>'
        "</sheets></workbook>",
        extra_rels=[("rP", "worksheet", "p.xml"), ("rC", "chartsheet", "c.xml"), ("rK", "calcChain", "../../k.xml")],
        extra_parts={"xl/p.xml": prefixed},
    )
    book = read_book(raw)
    book.cells.num[0] = 9.0
    out = update_bytes(raw, book)
    assert read_book(out).cells.num == [9.0]
    xml = zipfile.ZipFile(io.BytesIO(out)).read("xl/p.xml").decode()
    assert '<sheetData xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' in xml


def test_frames_with_formats_in_their_fonts() -> None:
    lf = xf.scan_xlsx(styled_book(), cells="A1:B1", header_rows=0)
    df = lf.with_columns(
        xf.col("column_1").look.set(bold=False, italic=True, font_color="0000FF"),
    ).collect()
    assert df.select(xf.col("column_1").look.bold, xf.col("column_1").look.italic,
                     xf.col("column_1").look.font_color).row(0) == (False, True, "0000FF")  # fmt: skip
    back = xf.read_excel(df.write_xlsx(), cells="A1:B1", header_rows=0)
    assert back.select(xf.col("column_1").look.font_color).item() == "0000FF"


def test_frames_without_a_sheet_and_odd_values() -> None:
    lf = xf.from_polars(pl.DataFrame({"a": [1, 2], "f": ["x", "y"]}))
    assert lf.select("a").columns == ["a"]
    assert lf.rename({"a": "b"}).columns == ["b", "f"]
    df = lf.collect()
    assert df.lazy().columns == ["a", "f"]
    old = xf.from_polars(pl.DataFrame({"t": [dt.datetime(1800, 1, 1)]})).collect().write_xlsx()
    assert xf.read_excel(old).to_polars()["t"].to_list() == ["1800-01-01 00:00:00"]


def test_formulas_that_cannot_be_read_move_as_they_are() -> None:
    sheet = data(
        '<row r="1"><c r="A1" t="inlineStr"><is><t>x</t></is></c></row>',
        '<row r="2"><c r="A2"><f>SUM(</f><v>1</v></c></row>',
        '<row r="3"><c r="A3"><v>0</v></c></row>',
    )
    lf = xf.scan_xlsx(workbook(sheet))
    out = lf.sort("x").collect().write_xlsx()
    assert xf.read_cells(out).filter(pl.col("formula").is_not_null())["formula"].to_list() == ["SUM("]


def test_header_rows_with_dates_and_errors() -> None:
    sheet = data(
        '<row r="1"><c r="A1" s="1"><v>46000</v></c><c r="B1" t="e"><v>#N/A</v></c><c r="C1" s="1"><v>46000.5</v>'
        "</c></row>",
        '<row r="2"><c r="A2"><v>1</v></c><c r="B2"><v>2</v></c><c r="C2"><v>3</v></c></row>',
    )
    book = read_book(workbook(sheet, styles='<cellXfs><xf/><xf numFmtId="14"/></cellXfs>'))
    assert frame_of(book, Area(0, 0, 0, 1, 2), 1).columns == ["2025-12-09", "column_2", "2025-12-09 12:00:00"]
    assert frame_of(book, Area(0, 0, 0, 1, 2), 2).columns == ["2025-12-09 1", "2", "2025-12-09 12:00:00 3"]
    assert rels() is not None


def test_the_last_corners() -> None:
    from xlframes.model import IsoDate, iso_format  # noqa: PLC0415
    from xlframes.xlsx._write import patch_cells  # noqa: PLC0415

    assert iso_format(IsoDate.DATE, 44198.0, date1904=False) == "2021-01-02"
    assert iso_format(IsoDate.NO, 1.0, date1904=False) is None
    assert iso_format(IsoDate.TIME, 1.25, date1904=False) == "1900-01-01T06:00:00"
    book = read_book(workbook(data()))
    assert sheet_data(book, 0, []) == "<sheetData></sheetData>"
    raw = workbook(data('<row r="1"><c r="A1"><v>1</v></c></row>'))
    b = read_book(raw)
    assert patch_cells('<sheetData><row r="1"><c r="A1"/><x:c/></row></sheetData>', b.cells, [0], b, [0]) is None
    assert patch_cells('<sheetData><row r="1"><x:c r="A1"/></row></sheetData>', b.cells, [0], b, [0]) is not None
    assert cell_styles_xml([NamedStyle(name="M", style=Style())], 0) == '<cellStyle name="M" xfId="0"/>'
    assert "wrapText" not in dict(style_sheet_parts([Style(h_align="left")], []))["cellXfs"]
    one = content_types_with(b'<Types><Override PartName="/x" ContentType="a"/></Types>', "x", "b")
    assert one.count('PartName="/x"') == 1
    assert 'ContentType="b"' in one
    assert "Other" not in content_types_with(
        b'<Types><Other/><Override PartName="/y" ContentType="a"/><Override PartName="/x" ContentType="a"/></Types>',
        "x",
        "b",
    )
    assert new_rel(Relationships(items=(new_rel(Relationships(), "t", "a").model_copy(update={"id": "rId2"}),)),
                    "t", "b").id == "rId3"  # fmt: skip
    assert patch_cells('<sheetData><x:row r="1"><c r="A1"/></x:row></sheetData>', b.cells, [0], b, [0]) is None
    rows = read_book(workbook(data('<row r="2" s="0" customFormat="1"/>'), styles="<cellXfs><xf/></cellXfs>"))
    assert sheet_data(rows, 0, []) == '<sheetData><row r="2" s="0" customFormat="1"/></sheetData>'
    unused = read_book(raw)
    unused.styles.append(Style(bold=True))
    assert read_book(update_bytes(raw, unused)).styles[-1].bold
    assert content_types_with(b'<Types><Override PartName="/y" ContentType="a"/><Default Extension="e" '
                              b'ContentType="t"/></Types>', "x", "b").count("Override") == 2  # fmt: skip
    nothing = workbook(data(), styles="<cellXfs><xf/></cellXfs>")
    nb = read_book(nothing)
    assert update_bytes(nothing, nb)
    with pytest.raises(SaveError, match="Default"):
        content_types_with(b'<Types><Default Extension="x"/></Types>', "x", "y")
