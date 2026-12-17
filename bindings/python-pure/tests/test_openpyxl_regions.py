# SPDX-License-Identifier: MIT OR Apache-2.0
"""The regions of the facade: `wb.regions`, `ws.regions`, reading, writing and checking a region, `wb.evaluate`."""

from __future__ import annotations

import polars as pl
import pytest

import xlframes.openpyxl as xo
from xlframes.openpyxl import _backend
from xlframes.openpyxl._regions import Column, NamedCell, Region, RowException


def workbook() -> xo.Workbook:
    wb = xo.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Orders"
    ws.append(["item", "qty", "price", "total"])
    for row, (item, qty, price) in enumerate([("a", 2, 1.5), ("b", 3, 2.0), ("c", 1, 4.0)], start=2):
        ws.append([item, qty, price, f"=B{row}*C{row}"])
    ws["D4"] = 7
    other = wb.create_sheet("Model")
    other.append(["rate", 0.5])
    other.append(["base", 10])
    other.append(["result", "=B1*B2"])
    return wb


def test_regions_of_a_workbook_and_of_a_sheet() -> None:
    wb = workbook()
    found = wb.regions
    assert list(found) == ["Orders", "Model"]
    orders = found["Orders"]
    assert (orders.kind, orders.ref, orders.has_header, orders.source) == ("table", "A1:D4", True, "detected")
    assert orders.sheet is wb["Orders"]
    total = orders.columns[3]
    assert (total.name, total.letter, total.calculated, total.logic) == ("total", "D", True, "[@qty]*[@price]")
    assert [(e.row, e.coordinate, e.formula, e.logic) for e in total.exceptions] == [(2, "D4", None, None)]
    assert repr(total.exceptions[0]) == "<RowException D4 value>"
    assert repr(total).endswith("(1 exceptions)>")
    assert not orders.columns[0].calculated
    assert repr(orders.columns[0]) == "<Column 'item' A String>"
    assert repr(orders) == "<Region 'Orders' table Orders!A1:D4: item, qty, price, total>"
    model = found["Model"]
    assert [repr(c) for c in model.cells] == [
        "<NamedCell 'rate' B1 Float64>", "<NamedCell 'base' B2 Int64>", "<NamedCell 'result' B3 Null =rate*base>",
    ]  # fmt: skip
    assert [c.calculated for c in model.cells] == [False, False, True]
    assert repr(model) == "<Region 'Model' cells Model!A1:B3: rate, base, result>"
    assert list(wb["Model"].regions) == ["Model"]
    assert "Region 'Orders'" in repr(found)
    assert repr(xo.Workbook().regions) == "<no regions>"
    with pytest.raises(KeyError, match=r"no region named 'Nope'; the regions are \['Orders', 'Model'\]"):
        found["Nope"]


def test_a_region_read_written_and_checked() -> None:
    wb = workbook()
    orders = wb.regions["Orders"]
    df = orders.to_polars()
    assert df["qty"].to_list() == [2, 3, 1]
    with pytest.raises(ImportError, match="pyarrow"):
        orders.to_arrow()
    assert orders.write(df.filter(pl.col("qty") > 1)) is orders
    assert orders.ref == "A1:D3"
    assert wb["Orders"].cell(row=4, column=1).value is None
    wb.calculate()
    again = wb.regions["Orders"]
    assert again.verify(again.to_polars()).height == 0
    wrong = again.to_polars().with_columns(qty=pl.lit(9, pl.Int64))
    assert again.verify(wrong)["cell"].to_list() == ["Orders!B2", "Orders!B3"]
    fresh = Region(wb, _backend.Book(wb.to_bytes()).regions()[0])
    assert fresh.to_polars().height == 2


def test_evaluate_writes_frames_and_calculates() -> None:
    wb = workbook()
    out = wb.evaluate({"Orders": pl.DataFrame({"item": ["x"], "qty": [4], "price": [2.5]})})
    assert out["Orders"].to_dict(as_series=False) == {"x qty": [4], "x price": [2.5], "x total": [10]}
    assert out["Model"]["result"].to_list() == [5]
    assert out.not_computed == []
    assert wb.evaluate()["Orders"].height == 3


def test_pieces_hold_what_they_are_given() -> None:
    assert RowException(1, "B3", "=1", None).logic is None
    assert Column(("c", 0, "Int64", None, None, [])).letter == "A"
    assert NamedCell(("n", 0, 1, "Int64", None, None)).coordinate == "B1"
