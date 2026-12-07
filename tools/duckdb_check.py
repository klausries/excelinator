#!/usr/bin/env python3
"""Whether DuckDB reads every table of a folder of excelinator as its files hold it
(build plan, stage 29): the views of its connect.sql, each with the same rows and the
same sums of its columns of numbers as Polars reads from the file; single values as one
row. DIR is a store or a folder of data; an .xlsx is opened into a store first (in a
folder of its own beside the measurements, out/duckdb), calculated, and given an
analysis.

    uv run --with duckdb python tools/duckdb_check.py docs/demo/sales-plan.xlsx
"""
import json
import os
import shutil
import sys
from pathlib import Path

import duckdb
import polars as pl

arg = Path(sys.argv[1]).resolve()
if arg.suffix == ".xlsx":
    from xlcells import openpyxl as xo

    folder = Path(__file__).resolve().parents[1] / "out" / "duckdb" / (arg.name + ".store")
    shutil.rmtree(folder, ignore_errors=True)
    store = xo.load_workbook(arg).to_store(folder)
    store.run()
    table = next(n for n, t in store.tables.items() if t["kind"] == "table")
    columns = store.tables[table]["columns"]
    text = next((c["name"] for c in columns if c["dtype"] == "String"), None)
    number = next((c["name"] for c in columns if c["dtype"] in ("Int64", "Float64")), None)
    if text and number:
        store.derive("Je_" + text, table, group=text, values={number: "sum", "anzahl": "count"})
    arg = folder

catalog = json.loads((arg / "catalog.json").read_text())
os.chdir(arg)
con = duckdb.connect()
con.execute(Path("connect.sql").read_text())
wrong = 0
for t in catalog["tables"]:
    name, quoted = t["name"], '"' + t["name"].replace('"', '""') + '"'
    rows = con.execute(f"SELECT count(*) FROM {quoted}").fetchone()[0]
    if t["kind"] == "cells":
        same = rows == 1
        print(f"{name}\tsingle values\t{'one row' if same else f'{rows} rows'}")
    else:
        df = pl.read_parquet(t["file"])
        numbers = [c for c, dtype in df.schema.items() if dtype.is_numeric()]
        theirs = con.execute("SELECT " + ", ".join(f'sum("{c}")' for c in numbers) + f" FROM {quoted}").fetchone() if numbers else ()
        ours = [df[c].sum() for c in numbers]
        same = rows == df.height and all(abs(float(a or 0) - float(b or 0)) <= 1e-9 * max(1.0, abs(float(b or 0))) for a, b in zip(theirs, ours))
        print(f"{name}\t{rows} rows, {len(numbers)} sums\t{'same' if same else f'DIFFERENT: {list(theirs)} against {ours}, {df.height} rows'}")
    wrong += not same
print(f"{len(catalog['tables'])} tables, {wrong} different")
sys.exit(1 if wrong else 0)
