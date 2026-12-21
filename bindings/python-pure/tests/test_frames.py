# SPDX-License-Identifier: MIT OR Apache-2.0
"""Sheets as typed frames, and the lazy frames that keep formats and formulas."""

from __future__ import annotations

import datetime as dt
import io
import pathlib

import openpyxl
import polars as pl
import pytest
from openpyxl.styles import Font, PatternFill
from polars.testing import assert_frame_equal

import xlframes as xf
from xlframes.frame._typed import Area, Moment, TypedColumn, cell_index, frame_of, moment, moment_text, number_text
from xlframes.xlsx import read_book

from .helpers import data, workbook


@pytest.fixture
def plan(tmp_path: pathlib.Path) -> pathlib.Path:
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Daten"
    ws.append(["region", "menge", "preis", "datum"])
    for row in (("Nord", 2, 10.5, dt.date(2026, 1, 2)), ("Süd", 3, 4.0, dt.date(2026, 1, 3)),
                ("Nord", 5, 1.25, dt.date(2026, 1, 4))):  # fmt: skip
        ws.append(row)
    ws["C2"].fill = PatternFill("solid", fgColor="FFFF00")
    ws["C2"].font = Font(bold=True, color="FF0000")
    ws["E1"] = "summe"
    ws["E2"] = "=B2*C2"
    ws["G10"] = "Notiz"
    path = tmp_path / "plan.xlsx"
    wb.save(path)
    return path


def test_a_sheet_as_a_lazy_frame(plan: pathlib.Path) -> None:
    lf = xf.scan_xlsx(plan, cells="A1:E4")
    assert lf.columns == ["region", "menge", "preis", "datum", "summe"]
    assert lf.collect_schema()["menge"] == pl.Int64
    assert repr(lf) == "<XlLazyFrame ['region', 'menge', 'preis', 'datum', 'summe']>"
    df = lf.collect()
    assert df.shape == (3, 5)
    assert df.height == 3
    assert df.to_polars()["datum"].to_list() == [dt.date(2026, 1, 2), dt.date(2026, 1, 3), dt.date(2026, 1, 4)]
    assert "region" in repr(df)
    assert lf.lazy_polars().collect().columns == lf.columns
    whole = xf.read_excel(plan, sheet="Daten")
    assert whole.columns[-1] == "column_7"
    assert xf.read_excel(plan, sheet=0, cells="A1:B2").to_polars().rows() == [("Nord", 2)]


def test_formats_and_formulas_travel_with_the_rows(plan: pathlib.Path) -> None:
    lf = xf.scan_xlsx(plan, cells="A1:E4")
    df = (
        lf.filter(xf.col("region") == "Nord")
        .with_columns(umsatz=xf.col("menge") * xf.col("preis"))
        .with_columns(xf.col("umsatz").look.set(bold=True, num_format="#,##0.00"))
        .sort("menge", descending=True)
        .collect()
    )
    looks = df.select(
        xf.col("preis").look.fill_color,
        xf.col("preis").look.bold,
        xf.col("preis").look.font_color,
        xf.col("preis").look.source("font_color"),
        xf.col("summe").formula,
        xf.col("umsatz").look.num_format,
        xf.col("menge").look.font_size,
    )
    assert looks.rows() == [
        (None, False, "000000", "theme 1", None, "#,##0.00", 11.0),
        ("FFFF00", True, "FF0000", "rgb FF0000", "B2*C2", "#,##0.00", 11.0),
    ]
    assert len(df.styles()) > 2


def test_writing_back_keeps_the_rest(plan: pathlib.Path, tmp_path: pathlib.Path) -> None:
    df = (
        xf.scan_xlsx(plan, cells="A1:E4")
        .filter(xf.col("region") == "Nord")
        .with_columns(umsatz=xf.col("menge") * xf.col("preis"))
        .collect()
    )
    target = tmp_path / "out.xlsx"
    df.write_xlsx(target)
    cells = xf.read_cells(target).filter(pl.col("sheet") == 0)
    got = {
        (r, c): (k, n, t, f) for r, c, k, n, t, f in cells.select("row", "col", "kind", "num", "text", "formula").rows()
    }
    assert got[(0, 5)] == (2, None, "umsatz", None)
    assert got[(1, 5)][1] == 21.0
    assert got[(2, 0)] == (2, None, "Nord", None)
    assert got[(9, 6)] == (2, None, "Notiz", None)
    assert (3, 0) not in got
    assert got[(1, 4)][3] == "B2*C2"
    again = xf.read_excel(target, cells="A1:F3")
    assert again.select(xf.col("preis").look.fill_color).to_series().to_list() == ["FFFF00", None]


def test_moved_formulas_follow_their_cells(plan: pathlib.Path) -> None:
    df = xf.scan_xlsx(plan, cells="A1:E4").sort("menge", descending=True).collect()
    out = df.write_xlsx()
    cells = xf.read_cells(out)
    assert cells.filter((pl.col("row") == 3) & (pl.col("col") == 4))["formula"].to_list() == ["B4*C4"]


def test_values_of_every_type_into_a_new_workbook() -> None:
    frame = pl.DataFrame(
        {
            "i": [1, None],
            "f": [1.5, 2.0],
            "b": [True, False],
            "s": ["a", "b"],
            "d": [dt.date(2026, 1, 2), dt.date(1900, 1, 1)],
            "t": [dt.datetime(2026, 1, 2, 12, 0), dt.datetime(2026, 1, 3)],
            "h": [dt.time(6, 0), dt.time(0, 0, 1)],
            "dur": [dt.timedelta(hours=36), dt.timedelta(0)],
            "n": [None, None],
        }
    )
    out = xf.from_polars(frame).collect().write_xlsx(sheet="Neu")
    back = xf.read_excel(out, sheet="Neu").to_polars()
    assert back["i"].to_list() == [1, None]
    assert back["b"].to_list() == [True, False]
    assert back["d"].to_list() == [dt.date(2026, 1, 2), dt.date(1900, 1, 1)]
    assert back["t"].to_list() == [dt.datetime(2026, 1, 2, 12, 0), dt.datetime(2026, 1, 3)]
    assert back["h"].to_list() == [dt.time(6, 0), dt.time(0, 0, 1)]
    assert back["dur"].to_list() == [dt.timedelta(hours=36), dt.timedelta(0)]
    assert back["n"].dtype == pl.Null
    wb = openpyxl.load_workbook(io.BytesIO(out))
    assert wb.sheetnames == ["Neu"]
    out_default = xf.from_polars(pl.DataFrame({"x": [1]}).lazy()).collect().write_xlsx()
    assert openpyxl.load_workbook(io.BytesIO(out_default)).sheetnames == ["Sheet1"]
    too_old = xf.from_polars(pl.DataFrame({"d": [dt.date(1800, 1, 1)]})).collect().write_xlsx()
    assert xf.read_excel(too_old).to_polars()["d"].to_list() == ["1800-01-01"]


def test_verbs_names_and_expressions(plan: pathlib.Path) -> None:
    lf = xf.scan_xlsx(plan, cells="A1:D4")
    picked = lf.select("region", (xf.col("menge") + 1).alias("mehr"), xf.col("preis"))
    assert picked.columns == ["region", "mehr", "preis"]
    renamed = lf.rename({"preis": "Preis"}).drop("datum")
    assert renamed.columns == ["region", "menge", "Preis"]
    df = renamed.collect()
    assert df.select(xf.col("Preis").look.bold).to_series().to_list() == [True, False, False]
    out = df.write_xlsx()
    assert xf.read_excel(out, cells="A1:C2").columns == ["region", "menge", "Preis"]
    e = xf.col("menge")
    calc = lf.with_columns(
        a=1 + e, b=10 - e, c=2 * e, d=e / 2, g=10 / e, h=e - 1, k=-e,
        x=(e > 2) & (e >= 3) | (e < 1) | (e <= 0) | (e != 3) | ~(e == 2),
        r=e.round(0), lst=e.is_in([2, 3]), tup=e.is_in((2,)),
    ).collect()  # fmt: skip
    assert calc.to_polars().select("a", "b", "c", "d", "g", "h", "k").row(0) == (3, 8, 4, 1.0, 5.0, 1, -2)
    assert calc.to_polars()["x"].to_list() == [True, True, True]
    joined = lf.join(lf.select("region", (xf.col("menge") * 10).alias("zehn")), on="region", how="left").unique()
    assert "zehn" in joined.collect().columns
    assert lf.head(1).collect().height == 1
    with pytest.raises(AttributeError, match="lazy_polars"):
        lf.group_by("region")
    with pytest.raises(AttributeError, match="no attribute"):
        xf.col("x").look.nothing  # noqa: B018
    with pytest.raises(ValueError, match="cannot set"):
        xf.col("x").look.set(blink=True)
    with pytest.raises(ValueError, match="no colour"):
        lf.with_columns(xf.col("preis").look.set(fill="red")).collect()


def test_formats_set_on_cells(plan: pathlib.Path) -> None:
    lf = xf.scan_xlsx(plan, cells="A1:D4")
    df = lf.with_columns(
        xf.col("preis").look.set(
            bold=False, italic=True, font_color="00FF00", fill="#ABCDEF", h_align="right", v_align="top", wrap=True
        ),
        xf.col("menge").look.set(fill=None, num_format="0.0", h_align=None, v_align=None),
    ).collect()
    got = df.select(
        xf.col("preis").look.bold,
        xf.col("preis").look.italic,
        xf.col("preis").look.font_color,
        xf.col("preis").look.fill_color,
        xf.col("preis").look.horizontal,
        xf.col("preis").look.wrap,
        xf.col("menge").look.num_format,
    )
    assert got.row(0) == (False, True, "00FF00", "ABCDEF", "right", True, "0.0")
    back = xf.read_excel(df.write_xlsx(), cells="A1:D4")
    assert back.select(xf.col("preis").look.italic).to_series().to_list() == [True, True, True]


def test_sheets_and_areas(plan: pathlib.Path) -> None:
    raw = workbook(data(), data('<row r="1"><c r="A1" t="inlineStr"><is><t>a</t></is></c></row>'), names=["Leer", "S"])
    assert xf.scan_xlsx(raw, sheet="Leer").columns == []
    assert xf.read_excel(raw, sheet=1).columns == ["a"]
    with pytest.raises(ValueError, match="no sheet named"):
        xf.scan_xlsx(raw, sheet="X")
    with pytest.raises(ValueError, match="no sheet 5"):
        xf.scan_xlsx(raw, sheet=5)
    with pytest.raises(ValueError, match="no range"):
        xf.scan_xlsx(plan, cells="nonsense")
    chart_first = workbook(
        data(),
        workbook_xml='<workbook xmlns:r="x"><sheets><sheet name="C" r:id="rC"/><sheet name="W" r:id="rId1"/></sheets>'
        "</workbook>",
        extra_rels=[("rC", "chartsheet", "c.xml")],
    )
    assert xf.scan_xlsx(chart_first).columns == []
    assert xf.scan_xlsx(workbook(data(), workbook_xml="<workbook/>")).columns == []


def test_typed_columns() -> None:
    sheet = data(
        '<row r="1"><c r="A1" t="inlineStr"><is><t>a</t></is></c><c r="B1" t="b"><v>1</v></c><c r="C1"><v>3</v></c>'
        '<c r="D1" s="1"><v>2.5</v></c><c r="E1" t="e"><v>#N/A</v></c><c r="F1"><v>1.0</v></c></row>',
        '<row r="2"><c r="A2"><v>1</v></c><c r="B2" t="b"><v>0</v></c><c r="C2"><v>1.5</v></c><c r="D2" s="2">'
        '<v>0.5</v></c><c r="F2"><v>2</v></c><c r="G2" s="3"><v>1.5</v></c><c r="H2" s="1"><v>1</v></c>'
        '<c r="I2" s="1"><v>-1</v></c></row>',
        '<row r="3"><c r="A3" t="b"><v>1</v></c><c r="B3"><v>1</v></c><c r="C3" s="1"><v>2</v></c><c r="D3" s="1">'
        '<v>3</v></c><c r="H3" t="e"><v>#REF!</v></c><c r="I3" s="1"><v>2</v></c></row>',
    )
    styles = '<cellXfs><xf/><xf numFmtId="14"/><xf numFmtId="20"/><xf numFmtId="46"/></cellXfs>'
    book = read_book(workbook(sheet, styles=styles))
    at = cell_index(book)
    frame = frame_of(book, Area(0, 0, 0, 2, 8), 0, at)
    assert frame.dtypes == [pl.String, pl.String, pl.Float64, pl.Float64, pl.Null, pl.Float64, pl.Duration("ms"),
                            pl.Date, pl.Int64]  # fmt: skip
    assert frame["column_1"].to_list() == ["a", "1", "true"]
    assert frame["column_4"].to_list() == [2.5, 0.5, 3.0]
    assert frame["column_9"].to_list() == [None, -1, 2]
    headed = frame_of(book, Area(0, 0, 0, 2, 2), 1)
    assert headed.columns == ["a", "True", "3"]
    two = frame_of(book, Area(0, 0, 0, 2, 1), 2)
    assert two.columns == ["a 1", "True False"]
    assert moment(float("nan"), "d", date1904=False) is None
    assert moment(-1.0, "d", date1904=False) is None
    assert moment(1.0, "d", date1904=True) == Moment("datetime", (-24107 + 1) * 86_400_000)
    assert moment_text(Moment("duration", 86_400_000 * 2 + 1500), date_only=False) == "2 days, 0:00:01.500000"
    assert moment_text(Moment("duration", -86_400_000), date_only=False) == "-1 day, 0:00:00"
    assert moment_text(Moment("time", 1500), date_only=False) == "00:00:01.500000"
    assert number_text(1.5e22) == "1.5e+22"
    assert number_text(float("inf")) == "inf"
    assert number_text(float("-inf")) == "-inf"
    assert number_text(float("nan")) == "nan"
    assert number_text(1.5e-7) == "1.5e-07"  # an exponent below zero, as Python writes it
    assert number_text(0.5 + 2**-17) == "0.5000076293945313"  # of two as near, the one Rust takes
    assert TypedColumn(book, [None]).series("x").dtype == pl.Null
    merged = workbook(
        data('<row r="1"><c r="A1" t="inlineStr"><is><t>Top</t></is></c></row>',
             '<row r="2"><c r="A2" t="inlineStr"><is><t>x</t></is></c><c r="B2" t="inlineStr"><is><t>x</t></is></c>'
             "</row>", '<row r="3"><c r="A3"><v>1</v></c><c r="B3"><v>2</v></c></row>')
        + '<mergeCells><mergeCell ref="A1:B1"/></mergeCells>'
    )  # fmt: skip
    mb = read_book(merged)
    assert frame_of(mb, Area(0, 0, 0, 2, 1), 2).columns == ["Top x", "Top x_1"]
    assert_frame_equal(frame_of(mb, Area(0, 0, 0, 0, 0), 1), pl.DataFrame({"Top": []}, schema={"Top": pl.Null}))
