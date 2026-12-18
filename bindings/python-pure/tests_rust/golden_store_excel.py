# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, FBT003 - tables and notes one to a line; flags given as Rust's functions take them
"""Golden cases of a store's Excel file and port (`xlframes.store._excel`, `_port`) written by the Rust engine.

Runs in the root environment (`xlcells_engine` installed):
`uv run python bindings/python-pure/tests_rust/golden_store_excel.py`.

Writes `bindings/python-pure/tests/golden/store_excel.json`:

- `folders`: plain directories of Parquet files with their notes (frames and notes written here
  so that every way of `excel.rs`, `pl_excel.rs` and `pivot_excel.rs` is taken), each with what
  `store_to_excel` gives for every table and for all: the columns that stay values, and the
  parts of the xlsx file;
- `ports`: the app's test workbooks, each made a store and ported by the Rust engine: the
  summary, the items and every file of the port but the workbook (Parquet files as frames).
"""

from __future__ import annotations

import base64
import io
import json
import pathlib
import tempfile
import zipfile

import polars as pl
from xlcells_engine import _engine

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "bindings" / "python-pure" / "tests" / "golden" / "store_excel.json"
DATA = ROOT / "app" / "core" / "test" / "data"

#: A table: (file, columns as (name, dtype, values), note).
Table = tuple[str, list[tuple[str, str, list[object]]], dict[str, object]]

SALES_COLUMNS: list[tuple[str, str, list[object]]] = [
    ("item", "String", ["a", "b", "a", None]),
    ("qty", "Int64", [1, 2, 3, 4]),
    ("price", "Float64", [2.5, 1.0, None, 4.0]),
    ("ok", "Boolean", [True, False, None, True]),
    ("day", "Date", ["2024-01-02", "2024-02-03", None, "1900-01-15"]),
    ("at", "Datetime", ["2024-01-02 06:30:00", None, "2024-03-01 00:00:00", "2024-03-02 12:00:00"]),
    ("clock", "Time", ["06:30:00", None, "23:59:59", "00:00:01"]),
    ("took", "Duration", [3_600_000, None, 60_000, 1]),
    ("amount", "Float64", [2.5, 2.0, None, 16.0]),
    ("double", "Int64", [2, 4, 6, 8]),
    ("poly", "Float64", [3.5, 3.0, None, 17.0]),
    ("roll", "Int64", [1, 3, 6, 10]),
    ("own", "Int64", [1, 2, 3, 4]),
    ("bad", "Int64", [1, 2, 3, 4]),
    ("wild [x]", "Int64", [1, 2, 3, 4]),
]  # fmt: skip

SALES_NOTE: dict[str, object] = {
    "region": "Sales", "kind": "table",
    "style": {"header": True, "banded": False},
    "measures": [{"name": "Umsatz", "formula": "=SUM(qty*price)"}, {"name": "Teuerster", "formula": "=MAX(price)"},
                 {"name": "Pol", "formula": 'pl.col("qty").sum()'}, {"name": "Mitte", "formula": "=MEDIAN(qty*price)"},
                 {"name": "Schnitt", "formula": "=AVERAGE(qty*price)"}],
    "row_rules": [{"when": "=qty>3", "fill": "#eeeeee", "bold": True}, {"when": "=nothing>1"}, {"fill": "#ffffff"}],
    "columns": [
        {"name": "item", "about": "Was <verkauft> & wem", "check": {"among": ["a", "b", 3, True], "unique": True,
         "required": True}, "rules": [{"kind": "duplicate", "fill": "#ffc7ce", "color": "#9c0006"}, {"kind": "glow"}]},
        {"name": "qty", "format": "0.00", "align": "right", "check": {"min": 0, "max": 100.5, "when": "=qty<1000"},
         "rules": [{"kind": "bar"}, {"kind": "bar", "fill": "#638ec6"}, {"kind": "top", "n": 2},
                   {"kind": "top", "bottom": True, "bold": True}, {"kind": "when", "when": "=[@qty]>2", "fill": "#fff2cc"},
                   {"kind": "when", "when": "=zzz>2"}, {"kind": "when", "when": "=Other[x]>2"}]},
        {"name": "price", "wrap": True, "check": {"min": 1}, "rules": [{"kind": "scale", "colors": ["#f8696b", "#63be7b"]},
         {"kind": "scale", "colors": ["#f8696b", "#ffeb84", "#63be7b"]}, {"kind": "when", "when": "=price>MAX(1,2)"},
         {"kind": "when", "when": "=Rate>1"}]},
        {"name": "ok", "check": {"max": 1, "when": "=nope>1"}},
        {"name": "day", "check": {"min": "2020-01-01", "max": "31.12.2030"}, "format": "dd.mm.yyyy"},
        {"name": "at", "check": {"max": "2030-01-01"}},
        {"name": "clock", "check": {"min": "kein Datum"}, "align": "center"},
        {"name": "took", "check": {"when": "=took>0"}},
        {"name": "amount", "logic": "=[@qty]*[@price]", "exceptions": [{"row": 2, "formula": None}]},
        {"name": "double", "formula": "qty*2"},
        {"name": "poly", "expr": 'pl.col("qty") * pl.col("price") + 1'},
        {"name": "roll", "expr": 'pl.col("qty").cum_sum()'},
        {"name": "own", "logic": "=Umsatz/qty"},
        {"name": "bad", "logic": "=qty*prize"},
        {"name": "wild [x]", "logic": "=Mitte+1"},
        {"name": "missing in frame", "logic": "=1"},
        {"rules": []},
    ],
}  # fmt: skip


def folder_tables() -> list[Table]:
    """The tables of the folder: plain, single values (long and wide), analyses, a table without rows."""
    pivot = {"source": "Sales", "group": ["item"], "values": [
        {"name": "n", "how": "count"}, {"name": "rows", "how": "count", "column": "qty"},
        {"name": "sum", "how": "sum", "column": "qty"}, {"name": "avg", "how": "mean", "column": "price"},
        {"name": "lo", "how": "min", "column": "qty"}, {"name": "hi", "how": "max", "column": "qty"},
        {"name": "mid", "how": "median", "column": "qty"}, {"measure": "Umsatz"}, {"measure": "Teuerster"},
        {"measure": "Pol"}, {"measure": "Mitte"}, {"measure": "Schnitt"}, {"measure": "Nope"}, {"name": "x", "expr": 'pl.col("qty").sum()'},
        {"name": "wild", "how": "sum", "column": "wild [x]"}, {"name": "none", "how": "sum"},
        {"name": "zz", "how": "sum", "column": "zzz"}, {"column": "qty"}, {"name": "spaced", "how": "sum", "column": "Item"},
    ], "sort": [{"column": "item", "desc": False}]}  # fmt: skip
    whole = {"steps": [{"op": "source", "table": "Sales"}, {"op": "group", "by": [], "values": [
        {"name": "n", "how": "count"}, {"name": "rows", "how": "count", "column": "qty"},
        {"name": "sum", "how": "sum", "column": "qty"}, {"name": "avg", "how": "mean", "column": "price"},
        {"name": "lo", "how": "min", "column": "qty"}, {"name": "hi", "how": "max", "column": "qty"},
        {"measure": "Umsatz"}, {"measure": "Teuerster"}, {"measure": "Mitte"}, {"measure": "Schnitt"}]},
        {"op": "head", "n": 5}]}  # fmt: skip
    group_note = {"region": "ByItem", "kind": "table", "derived": pivot, "columns": [{"name": "item"}, {"name": "n"}]}
    one = [("item", "String", ["a", "b", None])] + [(n, "Float64", [1.0, 2.0, 3.0]) for n in
           ("n", "rows", "sum", "avg", "lo", "hi", "mid", "Umsatz", "Teuerster", "Pol", "Mitte", "Schnitt", "Nope", "x", "wild",
            "none", "zz", "qty", "spaced")]  # fmt: skip
    return [
        ("Sales.parquet", SALES_COLUMNS, SALES_NOTE),
        ("ByItem.parquet", one, group_note),
        ("Whole.parquet", [("n", "Int64", [4])], {"region": "Whole", "kind": "table", "derived": whole}),
        ("Filtered.parquet", [("qty", "Int64", [2])], {"region": "Filtered", "kind": "table", "derived": {
            "steps": [{"op": "source", "table": "Sales"}, {"op": "filter", "when": 'pl.col("qty") > 1'},
                      {"op": "group", "by": ["item"], "values": [{"name": "qty", "how": "sum", "column": "qty"}]}]}}),
        ("Months.parquet", [("qty", "Int64", [2])], {"region": "Months", "kind": "table", "derived": {
            "source": "Sales", "group": ["day"], "every": {"day": "month"}, "values": [{"name": "qty", "how": "sum"}]}}),
        ("Sorted.parquet", [("qty", "Int64", [2])], {"region": "Sorted", "kind": "table", "derived": {
            "steps": [{"op": "source", "table": "Sales"}, {"op": "group", "by": [], "values": []}, {"op": "filter"}]}}),
        ("Joined.parquet", [("qty", "Int64", [2])], {"region": "Joined", "kind": "table", "derived": {
            "steps": [{"op": "join", "table": "Sales"}]}}),
        ("Lone.parquet", [("qty", "Int64", [2])], {"region": "Lone", "kind": "table", "derived": {
            "steps": [{"op": "source", "table": "Gone"}, {"op": "group", "by": []}]}}),
        ("Unsure.parquet", [("qty", "Int64", [2])], {"region": "Unsure", "kind": "table", "derived": {
            "steps": [{"op": "source", "table": "Sales"}, {"op": "group", "by": ["wild [x]"], "values": []}]}}),
        ("Model.parquet", [("name", "String", ["Rate", "Label", "When"]), ("cell", "String", ["B1", "B2", "B3"]),
                           ("dtype", "String", ["Float64", "String", "Date"]), ("number", "Float64", [0.19, None, 45000.0]),
                           ("text", "String", [None, "abc", None])],
         {"region": "Model", "kind": "cells", "columns": [{"name": "Rate", "format": "0.0%"}, {"name": "Twice", "logic": "=Rate*2"}]}),
        ("Wide.parquet", [("Rate", "Float64", [0.5]), ("Name", "String", ["x"])],
         {"region": "Wide", "kind": "cells", "columns": [{"name": "Twice", "logic": "=Rate*2"}]}),
        ("Empty.parquet", [("a", "Int64", []), ("b", "Int64", [])],
         {"region": "Empty: [1]", "kind": "table", "columns": [{"name": "b", "logic": "=[@a]*2"}]}),
        ("2024.parquet", [("a", "Int64", [1])], {"region": "2024", "kind": "table", "columns": []}),
        ("Long name that Excel cuts.parquet", [("a", "Int64", [1])],
         {"region": "Long name that Excel cuts after 31 characters", "kind": "table"}),
        ("Long name 2.parquet", [("a", "Int64", [1])],
         {"region": "Long name that Excel cuts after 31 characters too", "kind": "table"}),
    ]  # fmt: skip


_DTYPES = {"String": pl.String, "Int64": pl.Int64, "Float64": pl.Float64, "Boolean": pl.Boolean}


def series(name: str, dtype: str, values: list[object]) -> pl.Series:
    """A column of a table as the spec says it."""
    if dtype == "Date":
        return pl.Series(name, values, dtype=pl.String).str.to_date()
    if dtype == "Datetime":
        return pl.Series(name, values, dtype=pl.String).str.to_datetime("%Y-%m-%d %H:%M:%S", time_unit="ms")
    if dtype == "Time":
        return pl.Series(name, values, dtype=pl.String).str.to_time("%H:%M:%S")
    if dtype == "Duration":
        return pl.Series(name, values, dtype=pl.Int64).cast(pl.Duration("ms"))
    return pl.Series(name, values, dtype=_DTYPES[dtype])


def write_folder(folder: pathlib.Path, tables: list[Table]) -> None:
    """The Parquet files of a folder, each with its note."""
    folder.mkdir(parents=True, exist_ok=True)
    for file, columns, note in tables:
        frame = pl.DataFrame([series(*c) for c in columns])
        frame.write_parquet(folder / file, metadata={"xlcells": json.dumps(note)})


def parts(data: bytes) -> dict[str, str]:
    """The parts of an xlsx file as text."""
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        return {n: z.read(n).decode("utf-8") for n in z.namelist()}


def frame_b64(path: pathlib.Path) -> str:
    """A Parquet file's frame as Arrow IPC in base64 (written anew: the bytes of the two sides differ)."""
    out = io.BytesIO()
    pl.read_parquet(path).write_ipc(out)
    return base64.b64encode(out.getvalue()).decode()


def main() -> None:
    """Write the golden file."""
    folders: list[dict[str, object]] = []
    with tempfile.TemporaryDirectory() as t:
        tmp = pathlib.Path(t)
        tables = folder_tables()
        write_folder(tmp / "folder", tables)
        names = sorted({str(n["region"]) for _, _, n in tables})
        runs: list[dict[str, object]] = []
        for table in [None, *names, "Nowhere"]:
            try:
                data, values = _engine.store_to_excel(str(tmp / "folder"), table)
            except ValueError as e:
                runs.append({"table": table, "error": str(e)})
                continue
            runs.append({"table": table, "values": json.loads(values), "parts": parts(bytes(data))})
        folders.append({"name": "folder", "tables": [list(x) for x in tables], "runs": runs})
        ports: list[dict[str, object]] = []
        for name in ("model.xlsx", "formats.xlsx", "months.xlsx"):
            store = tmp / name / f"{name}.store"
            store.parent.mkdir()
            data = (DATA / name).read_bytes()
            _engine.store_create(str(store), data)
            items, summary = _engine.store_port(str(store), str(tmp / name / "port"), False, False, False)
            files: dict[str, str] = {}
            for p in sorted((tmp / name / "port").rglob("*")):
                rel = p.relative_to(tmp / name / "port").as_posix()
                if p.is_dir() or rel == "workbook.xlsx":
                    continue
                files[rel] = frame_b64(p) if rel.endswith(".parquet") else p.read_text(encoding="utf-8")
            ports.append({"name": name, "xlsx": base64.b64encode(data).decode(), "items": [list(i) for i in items],
                          "summary": summary, "files": files})  # fmt: skip
    OUT.write_text(
        json.dumps({"folders": folders, "ports": ports}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"{OUT.relative_to(ROOT)}: {len(folders)} folders, {len(ports)} ports")


if __name__ == "__main__":
    main()
