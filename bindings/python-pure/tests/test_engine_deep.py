# SPDX-License-Identifier: MIT OR Apache-2.0
"""A long chain of operators is calculated, not refused by Python's limit of recursion."""

from __future__ import annotations

import pathlib
import sys

import xlframes.openpyxl as xo
from xlframes.engine._calc import DEPTH, deep, recalculation
from xlframes.engine._exec import run
from xlframes.xlsx import Book, SheetInfo
from xlframes.xlsx._cells import KIND_NUMBER


def test_a_chain_of_a_thousand_operators_is_calculated() -> None:
    wb = Book(sheets=[SheetInfo(name="S")])
    wb.cells.push(0, 0, 0, KIND_NUMBER, 1.0, None, None, 0)
    wb.cells.push(0, 1, 0, KIND_NUMBER, 0.0, None, "+".join(["A1"] * 1000), 0)
    # Python's own limit (the tests run with a higher one, for beartype's frames).
    before = sys.getrecursionlimit()
    sys.setrecursionlimit(1000)
    try:
        lines = recalculation(run, wb).splitlines()
    finally:
        sys.setrecursionlimit(before)
    assert "computed 1 " in lines[0]
    assert lines[1] == "0!1,0\tn 408f400000000000\t"  # 1000.0, as Rust gives it


def test_the_limit_is_raised_while_it_runs_and_given_back() -> None:
    before = sys.getrecursionlimit()
    with deep():
        assert sys.getrecursionlimit() == max(before, DEPTH)
    assert sys.getrecursionlimit() == before


def test_a_long_chain_goes_through_the_program_and_the_store(tmp_path: pathlib.Path) -> None:
    wb = xo.Workbook()
    ws = wb.active
    assert ws is not None
    ws.append(["a", "b"])
    for r in range(2, 5):
        ws.append([1, "=" + "+".join([f"A{r}"] * 1000)])
    before = sys.getrecursionlimit()
    sys.setrecursionlimit(1000)
    try:
        assert wb.to_polars_code("x.xlsx", "plain").items[0][3] == "polars"
        store = wb.to_store(str(tmp_path / "s"))
        assert store.recalculate()["done"] == [("Sheet", "b")]
    finally:
        sys.setrecursionlimit(before)
