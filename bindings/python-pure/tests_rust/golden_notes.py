# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases of the notes of a workbook's regions (`xlframes.store._notes`) worked out by the Rust engine.

Runs in the root environment, with the example `note_dump` of `crates/xl-polars` built
(`cargo build --profile quick -p xl-polars --example note_dump`):
`uv run python bindings/python-pure/tests_rust/golden_notes.py`.

Writes `bindings/python-pure/tests/golden/notes.json`: small workbooks (made with openpyxl, as
base64), each with the text `xl_engine::store::notes` gives for it (`to_string_pretty`).
"""

from __future__ import annotations

import base64
import datetime as dt
import io
import json
import pathlib
import subprocess
import tempfile
from collections.abc import Callable

import openpyxl
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.table import Table
from openpyxl.worksheet.worksheet import Worksheet

ROOT = pathlib.Path(__file__).resolve().parents[3]
NOTE_DUMP = ROOT / "target" / "quick" / "examples" / "note_dump"
OUT = ROOT / "bindings" / "python-pure" / "tests" / "golden" / "notes.json"

Fill = Callable[[Worksheet], None]


def book(
    fill: Fill, tables: list[tuple[str, str]], more: Fill | None = None, names: dict[str, str] | None = None
) -> bytes:
    wb = openpyxl.Workbook()
    ws = wb.active
    if ws is None:
        raise ValueError("a workbook without a sheet")
    ws.title = "S"
    fill(ws)
    for name, ref in tables:
        ws.add_table(Table(displayName=name, ref=ref))
    if more is not None:
        more(wb.create_sheet("Other"))
    for name, ref in (names or {}).items():
        wb.defined_names[name] = DefinedName(name, attr_text=ref)
    b = io.BytesIO()
    wb.save(b)
    return b.getvalue()


def kinds(ws: Worksheet) -> None:
    """Columns of every kind read as numbers and as text; rows above, own columns, lookups, wildcards."""
    ws.append(["k", "n", "t", "own", "above", "look", "whole", "err", "txtnum", "wild", "readerr"])
    rows = [("a", 1, "x"), ("b", 2, "y"), ("c", 3, "5"), ("d", 4, "z")]
    for i, (k, n, t) in enumerate(rows, start=2):
        ws.append([
            k, n, t, f"=D{i - 1}+B{i}" if i > 2 else "=B2", f"=B{i - 1}" if i > 2 else 0,
            f"=VLOOKUP(B{i},$M$2:$N$4,2,FALSE)", "=SUM(B:B)", "=NA()" if i == 3 else 1, f"=C{i}*2",
            f"=VLOOKUP(A{i},$P$2:$Q$3,2,FALSE)", f"=H{i}+1",
        ])  # fmt: skip
    for i, (a, b) in enumerate([(1, 10), (2, 20), (3, 30)], start=2):
        ws.cell(i, 13, a)
        ws.cell(i, 14, b)
    for i, (a, b) in enumerate([("a", 1), ("b*", 2)], start=2):
        ws.cell(i, 16, a)
        ws.cell(i, 17, b)


def orders(ws: Worksheet) -> None:
    """A table with structured references, and single cells reading it, its cells and the sheet."""
    ws.append(["qty", "price", "amount", "when", "label", "mixed", "empty", "datetxt", "rank", "back", "flag"])
    data = [
        (1, 2.5, dt.date(2026, 1, 1), "x", 5),
        (3, 4.0, dt.date(2026, 1, 2), "y", "a"),
        (5, 6.0, dt.date(2026, 1, 3), "z", 7),
    ]
    for i, (q, p, d, label, m) in enumerate(data, start=2):
        ws.append([
            q, p, "=[@qty]*[@price]", d, label, m, None, f'=D{i}&""', f"=E{i}&F{i}",
            "=SUM(C2:C4)" if i != 3 else "=C3+J4", f"=A{i}>2",
        ])  # fmt: skip
    cells = {
        "M1": 2, "M2": "=SUM(Orders[amount])*M1", "M3": "=A2+Z9+F2", "M4": "=SUM(Z1:Z500)", "M5": "=SUM(A1:B300)",
        "M6": "=SUM(A2:B3)+SUM(A2:A4)+SUM(D2:D4)", "M7": "=F2*2+F4", "M8": '=E2&"!"&Z1', "M9": "=SUM(L1:M500)",
        "M10": "=M1>1", "M11": "=SUM(F2:F4)", "M12": "=SUM(G2:G4)+G2", "M13": "=SUM(E2:E4)&E2", "M14": "=SUM(Z5:Z5000)",
        "M15": "=COUNT(A2:K4)", "M16": "=Z2+Z3+Z4", "M17": "=E3&M8", "M18": "=Other!A1+Other!A2",
    }  # fmt: skip
    for k, (at, v) in enumerate(cells.items()):
        ws[f"L{k + 1}"] = f"Name{k}"
        ws[at] = v
    ws["Z2"] = 4
    ws["Z3"] = True
    ws["Z4"] = "t"
    ws["Z5"] = "=1+1"


def other(ws: Worksheet) -> None:
    ws["A1"] = 3
    ws["A2"] = "=A1*2"


def exceptions(ws: Worksheet) -> None:
    """Columns with rows of their own: plain values, formulas of their own, rows read before and after."""
    ws.append(["a", "b", "c", "d", "e", "f"])
    for i in range(2, 8):
        ws.append([
            i, f"=A{i}*2" if i != 4 else 99, f"=A{i}+1" if i != 5 else f"=C{i - 1}+B{i}",
            f"=SUM(D$1:D{i - 1})" if i > 2 else 0,
            f"=A{i}" if i != 3 else f"=E{i + 1}", f"=A{i}*3" if i != 6 else "=SUM(F2:F3)",
        ])  # fmt: skip


def dates(ws: Worksheet) -> None:
    """Dates, times and durations as numbers; a column of text dates written row by row."""
    ws.append(["d", "t", "dt", "plus", "later", "text", "mix"])
    for i in range(2, 5):
        ws.append(
            [
                dt.date(2026, 1, i),
                dt.time(i, 30),
                dt.datetime(2026, 1, i, 12),  # noqa: DTZ001 - a workbook's moments have no time zone
                f"=A{i}+1",
                f"=C{i}+T{i}",
                "x",
                f"=G{i - 1}" if i > 2 else 1,
            ]
        )
        ws.cell(i, 20, dt.timedelta(hours=i))
    ws["G3"] = dt.date(2026, 2, 1)
    ws["G4"] = "=A4"
    for i in range(2, 5):
        ws.cell(i, 4).number_format = "yyyy-mm-dd"
        ws.cell(i, 20).number_format = "[h]:mm"


CASES: dict[str, Callable[[], bytes]] = {
    "kinds": lambda: book(kinds, [("T", "A1:K5")]),
    "orders": lambda: book(orders, [("Orders", "A1:K4")], other, {"Twice": "S!$M$1"}),
    "exceptions": lambda: book(exceptions, [("E", "A1:F7")]),
    "dates": lambda: book(dates, []),
    "detected": lambda: book(exceptions, []),
}


def notes_of(data: bytes) -> str:
    with tempfile.NamedTemporaryFile(suffix=".xlsx") as f:
        f.write(data)
        f.flush()
        got = subprocess.run([str(NOTE_DUMP), f.name, "json"], capture_output=True, check=True)  # noqa: S603 - our own program
    return got.stdout.decode().rstrip("\n")


def main() -> None:
    out = []
    for name, make in CASES.items():
        data = make()
        out.append({"name": name, "xlsx": base64.b64encode(data).decode(), "notes": notes_of(data)})
    OUT.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print(f"{len(out)} cases in {OUT}")


if __name__ == "__main__":
    main()
