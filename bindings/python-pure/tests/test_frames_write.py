# SPDX-License-Identifier: MIT OR Apache-2.0
"""Writing sheet frames back: room around the table, replaced formulas, header rows, dropped columns, joins."""

from __future__ import annotations

import io
from decimal import Decimal

import openpyxl
import polars as pl
import pytest
from openpyxl.styles import Font

import xlframes as xf


def _book(*, footnote: bool = True, right: bool = True) -> bytes:
    """Two header rows (`Gruppe` over `region`), three data rows, a formula column, notes around it."""
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "D"
    ws.append(["Gruppe", None, None])
    ws.append(["region", "menge", "summe"])
    ws.append(["Nord", 1, "=B3*2"])
    ws.append(["Sued", 2, "=B4*2"])
    ws.append(["Nord", 3, "=B5*2"])
    if footnote:
        ws["A8"] = "Fußnote unter der Tabelle"
    if right:
        ws["E3"] = "rechts daneben"
    other = wb.create_sheet("Mein 'Blatt'")
    other["A1"] = "=D!A3"
    b = io.BytesIO()
    wb.save(b)
    return b.getvalue()


def _cells(data: bytes, sheet: int = 0) -> dict[tuple[int, int], tuple[str | None, float | None, str | None]]:
    """Each cell of a sheet as (text, number, formula)."""
    cells = xf.read_cells(data).filter(pl.col("sheet") == sheet)
    return {(r, c): (t, n, f) for r, c, t, n, f in cells.select("row", "col", "text", "num", "formula").rows()}


def test_a_growing_table_refuses_to_cover_cells_around_it() -> None:
    lf = xf.scan_xlsx(_book(), cells="A2:C5")
    doubled = lf.with_columns(menge=pl.concat_list(pl.col("menge"), pl.col("menge"))).explode("menge")
    with pytest.raises(ValueError, match="outside its area that hold something: A8;"):
        doubled.collect().write_xlsx()
    wider = lf.with_columns(neu=xf.col("menge") * 2, mehr=xf.col("menge") * 3)
    with pytest.raises(ValueError, match="hold something: E3;"):
        wider.collect().write_xlsx()
    # Growing into empty cells (or cells with a format only) is fine.
    wb = openpyxl.load_workbook(io.BytesIO(_book(footnote=False)))
    ws = wb["D"]
    ws["A7"].font = Font(bold=True)
    b = io.BytesIO()
    wb.save(b)
    out = xf.scan_xlsx(b.getvalue(), cells="A2:C5").with_columns(
        menge=pl.concat_list(pl.col("menge"), pl.col("menge"))
    ).explode("menge").collect().write_xlsx()  # fmt: skip
    got = _cells(out)
    assert [got[r, 0][0] for r in range(2, 8)] == ["Nord", "Nord", "Sued", "Sued", "Nord", "Nord"]
    assert len(xf.read_cells(out).filter((pl.col("sheet") == 0) & (pl.col("row") == 6) & (pl.col("col") == 0))) == 1


def test_the_message_names_the_first_covered_cells() -> None:
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.append(["a", "b", "c", "d"])
    ws.append([1, 2, 3, 4])
    for k in "ABCD":
        ws[f"{k}4"] = "unten"
    b = io.BytesIO()
    wb.save(b)
    lf = xf.scan_xlsx(b.getvalue(), cells="A1:D2").with_columns(
        a=pl.concat_list(pl.col("a"), pl.col("a"), pl.col("a"))
    ).explode("a")  # fmt: skip
    with pytest.raises(ValueError, match="A4, B4, C4, D4; make room"):
        lf.collect().write_xlsx()
    wide = xf.scan_xlsx(b.getvalue(), cells="A1:B2").with_columns(
        a=pl.concat_list(*[pl.col("a")] * 3)
    ).explode("a")  # fmt: skip
    with pytest.raises(ValueError, match="A4, B4; make room"):
        wide.collect().write_xlsx()
    for k in "EFG":
        ws[f"{k}4"] = "unten"
    b = io.BytesIO()
    wb.save(b)
    full = xf.scan_xlsx(b.getvalue(), cells="A1:D2").with_columns(
        e=pl.lit(1), f=pl.lit(1), g=pl.lit(1), a=pl.concat_list(*[pl.col("a")] * 3)
    ).explode("a")  # fmt: skip
    with pytest.raises(ValueError, match="A4, B4, C4, D4, E4 and 2 more"):
        full.collect().write_xlsx()


def test_a_column_given_new_values_loses_its_formula() -> None:
    lf = xf.scan_xlsx(_book(), cells="A2:C5")
    df = lf.with_columns(summe=xf.col("menge") * 100).collect()
    assert df.select(xf.col("summe").formula).to_series().to_list() == [None, None, None]
    got = _cells(df.write_xlsx())
    assert [got[r, 2] for r in (2, 3, 4)] == [(None, 100.0, None), (None, 200.0, None), (None, 300.0, None)]
    # An expression of its own name, or a bare column, keeps the formula.
    for kept in (
        lf.with_columns(pl.col("summe")),
        lf.with_columns(summe=pl.col("summe")),
        lf.with_columns(pl.lit("B3*3").alias("summe·f"), summe=xf.col("menge")),
    ):
        assert kept.collect().select(xf.col("summe").formula).to_series().null_count() == 0
    by_alias = lf.with_columns((xf.col("menge") + 1).alias("summe"), neu=pl.lit(1)).collect()
    assert by_alias.select(xf.col("summe").formula).to_series().to_list() == [None, None, None]
    assert _cells(by_alias.write_xlsx())[2, 2] == (None, 2.0, None)


def test_header_rows_stay_as_they_were() -> None:
    lf = xf.scan_xlsx(_book(right=False), cells="A1:C5", header_rows=2)
    assert lf.columns == ["Gruppe region", "menge", "summe"]
    got = _cells(lf.collect().write_xlsx())
    assert got[0, 0][0] == "Gruppe"
    assert got[1, 0][0] == "region"
    assert got[1, 1][0] == "menge"
    neu = _cells(lf.with_columns(neu=xf.col("menge") * 2).collect().write_xlsx())
    assert neu[1, 3][0] == "neu"
    assert (0, 3) not in neu
    assert xf.read_excel(lf.with_columns(neu=pl.lit(1)).collect().write_xlsx(), cells="A1:D5",
                         header_rows=2).columns[-1] == "neu"  # fmt: skip
    with pytest.raises(ValueError, match=r"'menge' was renamed to 'Menge'.*2 header rows"):
        lf.rename({"menge": "Menge"}).collect().write_xlsx()
    # Without header rows nothing is written above the data, not even for a new column.
    bare = xf.scan_xlsx(_book(right=False), cells="A3:C5", header_rows=0)
    out = _cells(bare.rename({"column_1": "r"}).with_columns(neu=pl.lit(7)).collect().write_xlsx())
    assert out[1, 0][0] == "region"
    assert out[2, 0][0] == "Nord"
    assert out[2, 3][1] == 7.0
    assert (1, 3) not in out


def test_dropped_columns_that_formulas_read_are_refused() -> None:
    data = _book()
    lf = xf.scan_xlsx(data, cells="A2:C5")
    with pytest.raises(ValueError, match=r"still read: C3 \(=B3\*2\), C4 \(=B4\*2\), C5 \(=B5\*2\);"):
        lf.drop("menge").collect().write_xlsx()
    with pytest.raises(ValueError, match="still read: Mein 'Blatt'!A1"):
        lf.drop("region").collect().write_xlsx()
    # A column no formula reads goes, header included.
    gone = _cells(lf.drop("summe").collect().write_xlsx())
    assert (2, 2) not in gone
    assert (1, 2) not in gone


@pytest.mark.parametrize(
    ("formula", "refused"),
    [
        ("SUM(B:B)", True),
        ("SUM($B$1:$B$3)", True),
        ("SUM(3:3)", True),
        ("SUM(B7:B9)", False),
        ("SUM(A1:A9)", False),
        ("C3", False),
        ("Andere!B3", False),
        ("'Mein ''Blatt'''!B3", False),
        ("SUM(", False),
        ("SUM(B3 : B3)", True),
        ("SUM(A1:A2:A3)", False),
        ("SUM(INDEX(A:A,1):A3)", False),
    ],
)
def test_what_reads_a_dropped_column(formula: str, refused: bool) -> None:  # noqa: FBT001
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.append(["a", "b", "c", "d"])
    ws.append([1, 2, 3, 4])
    ws.append([1, 2, 3, 4])
    ws["F1"] = "=" + formula
    wb.create_sheet("Andere")
    b = io.BytesIO()
    wb.save(b)
    lf = xf.scan_xlsx(b.getvalue(), cells="A1:D3").drop("b", "d")
    if refused:
        with pytest.raises(ValueError, match="F1"):
            lf.collect().write_xlsx()
    else:
        assert (1, 1) not in _cells(lf.collect().write_xlsx())


def test_many_readers_are_counted() -> None:
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.append(["a", "b"])
    for i in range(7):
        ws.append([i, f"=A{i + 2}"])
    b = io.BytesIO()
    wb.save(b)
    with pytest.raises(ValueError, match="B6 \\(=A6\\) and 2 more"):
        xf.scan_xlsx(b.getvalue(), cells="A1:B8").drop("a").collect().write_xlsx()


def test_decimals_are_written_as_numbers() -> None:
    frame = pl.DataFrame({"d": [Decimal("1.25"), None]}, schema={"d": pl.Decimal(10, 2)})
    out = xf.from_polars(frame).collect().write_xlsx()
    assert _cells(out)[1, 0] == (None, 1.25, None)


def test_a_joined_frame_brings_values_only() -> None:
    data = _book(right=False)
    a = xf.scan_xlsx(data, cells="A2:C5")
    b = xf.scan_xlsx(data, cells="A2:C5").with_columns(xf.col("menge").look.set(bold=True))
    for other in (b, b.collect()):
        j = a.join(other, on="region").filter(xf.col("menge") == xf.col("menge_right")).sort("menge")
        assert j.columns == ["region", "menge", "summe", "menge_right", "summe_right"]
        df = j.collect()
        assert df.select(xf.col("menge_right").look.bold).to_series().to_list() == [False, False, False]
        assert df.select(xf.col("menge").look.bold).to_series().to_list() == [False, False, False]
        got = _cells(df.write_xlsx())
        assert got[1, 3][0] == "menge_right"
        assert got[2, 3][1] == 1.0
    assert a.join(b.plan().select("region"), on="region").collect().height == 5
    plain = a.join(other=pl.LazyFrame({"region": ["Nord"], "ziel": [5]}), on="region", how="full", coalesce=True)
    df = plain.sort("region").collect()
    assert df.height == 3
    assert _cells(df.write_xlsx())[2, 3][1] == 5.0
    extra = a.join(pl.LazyFrame({"region": ["West"]}), on="region", how="full", coalesce=True).sort("region")
    written = _cells(extra.collect().write_xlsx())
    assert written[5, 0][0] == "West"
