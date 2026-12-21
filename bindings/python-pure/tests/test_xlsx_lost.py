# SPDX-License-Identifier: MIT OR Apache-2.0
"""A file written anew says what it lost of the file it was read from."""

from __future__ import annotations

import io
import warnings
import zipfile

import polars as pl
import pytest

import xlframes.openpyxl as xo
from xlframes.openpyxl.worksheet.table import Table
from xlframes.xlsx import LostPartsWarning, lost_parts, warn_lost


def _with_parts(data: bytes, parts: dict[str, bytes]) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(data)) as src, zipfile.ZipFile(out, "w") as dst:
        for item in src.infolist():
            dst.writestr(item, src.read(item.filename))
        for name, body in parts.items():
            dst.writestr(name, body)
    return out.getvalue()


def _book() -> bytes:
    wb = xo.Workbook()
    ws = wb.active
    assert ws is not None
    ws.append(["a", "b"])
    ws.append([1, 2])
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def test_the_kinds_of_parts_are_counted() -> None:
    plain = _book()
    rich = _with_parts(plain, {"xl/vbaProject.bin": b"x", "xl/pivotTables/pivotTable1.xml": b"<p/>",
                               "xl/pivotTables/pivotTable2.xml": b"<p/>", "xl/charts/chart1.xml": b"<c/>"})  # fmt: skip
    assert lost_parts(rich, plain) == ["1 of 1 VBA macros", "2 of 2 pivot tables", "1 of 1 charts"]
    assert lost_parts(rich, rich) == []
    assert lost_parts(plain, rich) == []
    assert lost_parts(b"no zip", plain) == []
    with pytest.warns(LostPartsWarning, match="it no longer has: 1 of 1 VBA macros"):
        warn_lost(_with_parts(plain, {"xl/vbaProject.bin": b"x"}), plain)
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        warn_lost(plain, plain)


def test_a_workbook_written_anew_warns_of_what_it_lost() -> None:
    data = _with_parts(_book(), {"xl/vbaProject.bin": b"x"})
    wb = xo.load_workbook(io.BytesIO(data))
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        wb.save(io.BytesIO())  # written onto the original: nothing lost
    ws = wb.active
    assert ws is not None
    ws.add_table(Table(displayName="T", ref="A1:B2"))
    with pytest.warns(LostPartsWarning, match="VBA macros"):
        wb.save(io.BytesIO())


def test_a_region_written_anew_warns_of_what_it_lost() -> None:
    wb = xo.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Orders"
    for row in [["item", "qty"], ["a", 2], ["b", 3]]:
        ws.append(row)
    ws.add_table(Table(displayName="Orders", ref="A1:B3"))
    out = io.BytesIO()
    wb.save(out)
    wb = xo.load_workbook(io.BytesIO(_with_parts(out.getvalue(), {"xl/vbaProject.bin": b"x"})))
    orders = wb.regions["Orders"]
    longer = pl.concat([orders.to_polars(), orders.to_polars()])
    with pytest.warns(LostPartsWarning, match="VBA macros"):
        orders.write(longer)  # an Excel table made longer: the file is written anew
