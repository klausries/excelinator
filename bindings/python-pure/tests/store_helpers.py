# SPDX-License-Identifier: MIT OR Apache-2.0
"""Workbooks and stores for the tests of `xlframes.store` (part B: the store, its history, define, refresh)."""

from __future__ import annotations

from pathlib import Path

from xlframes.engine import calculate
from xlframes.store import _entry
from xlframes.store._polars import Polars
from xlframes.xlsx import KIND_NUMBER, KIND_TEXT, read_book
from xlframes.xlsx._fresh import write_bytes
from xlframes.xlsx.compat import Writer

B = Polars()


def sales() -> bytes:
    """Orders (item, qty, price, amount = qty*price) under a title, and single cells on `Model`."""
    w = Writer()
    s = w.add_sheet("Sales")
    w.write(s, 0, 0, KIND_TEXT, text="Orders")
    for k, h in enumerate(["item", "qty", "price", "amount"]):
        w.write(s, 1, k, KIND_TEXT, text=h)
    for r, (item, qty, price) in enumerate([("a", 2, 1.25), ("b", 1, 7.5), ("c", 4, 1.25), ("d", 3, 2.0)], 2):
        w.write(s, r, 0, KIND_TEXT, text=item)
        w.write(s, r, 1, KIND_NUMBER, num=qty)
        w.write(s, r, 2, KIND_NUMBER, num=price)
        w.write(s, r, 3, KIND_NUMBER, num=qty * price, formula=f"B{r + 1}*C{r + 1}")
    m = w.add_sheet("Model")
    w.write(m, 0, 0, KIND_TEXT, text="Tax rate")
    w.write(m, 0, 1, KIND_NUMBER, num=0.19)
    w.write(m, 1, 0, KIND_TEXT, text="Gross")
    w.write(m, 1, 1, KIND_NUMBER, num=22.0, formula="SUM(Sales!D3:D6)")
    book, _ = calculate(w.wb)
    return write_bytes(book)


def months() -> bytes:
    """Three sheets with a table each, built alike: a stack."""
    w = Writer()
    for k, month in enumerate(["Jan", "Feb", "Mar"]):
        s = w.add_sheet(month)
        for c, h in enumerate(["item", "plan", "actual", "difference"]):
            w.write(s, 0, c, KIND_TEXT, text=h)
        for r in range(1, 4):
            w.write(s, r, 0, KIND_TEXT, text=f"item{r}")
            w.write(s, r, 1, KIND_NUMBER, num=10 * (k + 1) + r)
            w.write(s, r, 2, KIND_NUMBER, num=12.5)
            w.write(s, r, 3, KIND_NUMBER, num=0.0, formula=f"C{r + 1}-B{r + 1}")
    book, _ = calculate(w.wb)
    return write_bytes(book)


def store(tmp: Path, data: bytes | None = None, name: str = "s") -> Path:
    """A store made of a workbook (`sales` unless given)."""
    d = tmp / name
    _entry.store_create(str(d), sales() if data is None else data)
    return d


def cells(d: Path) -> dict[tuple[str, str], object]:
    """The values and formulas of a store's workbook, by sheet and address."""
    from xlframes.formula import col_name  # noqa: PLC0415 - (a light import)

    wb = read_book((d / "workbook.xlsx").read_bytes())
    c = wb.cells
    out: dict[tuple[str, str], object] = {}
    for i in range(len(c)):
        at = (wb.sheets[c.sheet[i]].name, f"{col_name(c.col[i] + 1)}{c.row[i] + 1}")
        out[at] = c.formula[i] or (c.text[i] if c.kind[i] == KIND_TEXT else c.num[i])
    return out
