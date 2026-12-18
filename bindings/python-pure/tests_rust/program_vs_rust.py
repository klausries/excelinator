# SPDX-License-Identifier: MIT OR Apache-2.0
"""Programs, ports and Excel files of stores, both ways: the same text, items and cells.

(The Rust side takes its flags by position: `FBT003` is off here.)

Runs in the root environment (the Rust engine installed as `xlcells_engine`):

    uv run python bindings/python-pure/tests_rust/program_vs_rust.py [limit] [glob] [--exact] [--port] [--jobs=N]

`program`: for every workbook of the corpus glob, `xlcells_engine.Book(data).polars_program(...)`
against `xlframes.store._codegen.polars_program` with the executor over Polars: the source
character for character and every item (region, name, formula, how, reason, line, fallback,
check), the check line and the engine's statement. The first differing line is printed.

`--excel`: every workbook made a store by xlcells, and `store_to_excel` of it against
`xlframes.store._excel.workbook`: the same columns that stay values, and the same parts of the
xlsx file. `--scenarios`: stores of the test workbooks of the app (`app/core/test/data`) made by
xlcells' facade with what notes hold beyond a workbook (formulas by names, Polars expressions,
formats, rules, checks, words, measures, analyses), their Excel files and ports compared so.

`--port`: every workbook made a store by xlcells (`store_create`), the store copied, and each copy
ported by one side (`store_port` against `xlframes.store._port.write`): the same items, summary
and files (the Parquet files with the same frames, every other file byte for byte).
"""

# ruff: noqa: FBT003
from __future__ import annotations

import difflib
import io
import json
import multiprocessing
import pathlib
import shutil
import sys
import tempfile
import time
import traceback
import zipfile

import polars as pl
from xlcells_engine import _engine

from xlframes.engine import run
from xlframes.store import _codegen, _excel, _port, _store
from xlframes.store._polars import Polars
from xlframes.xlsx import WorkbookError, read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]

#: Files the two sides take differently on purpose, with the reason.
KNOWN: dict[str, str] = {
    "ConditionalFormattingSamples.xls.xlsx": (
        "the logic of the column Customers2[#] as `xlframes.regions` writes it: whole columns of the table where Rust"
        " keeps $A$3:$A$20 (the program writes the logic as its comment)"
    ),
}


def first_diff(a: str, b: str) -> str:
    """The first differing line of two texts, both ways."""
    la, lb = a.split("\n"), b.split("\n")
    for k, (x, y) in enumerate(zip(la, lb, strict=False)):
        if x != y:
            return f"line {k + 1}:\n      rust   {x[:400]!r}\n      python {y[:400]!r}"
    return (
        f"lengths {len(la)} (rust) and {len(lb)} (python) lines; "
        + "".join(list(difflib.unified_diff(la, lb, lineterm="", n=0))[2:5])[:400]
    )


def compare(path: str, exact: bool) -> tuple[str, str, int]:  # noqa: FBT001 - a flag of the run
    """`same`, `differs` (with the first difference), or why the file was not compared; and the items."""
    data = pathlib.Path(path).read_bytes()
    try:
        want = _engine.Book(data).polars_program("workbook.xlsx", exact, [])
    except Exception as e:
        return "rust refuses", str(e)[:200], 0
    try:
        p = _codegen.polars_program(read_book(data), "workbook.xlsx", "exact" if exact else "plain", [], run)
    except WorkbookError as e:
        return "python refuses", str(e)[:200], 0
    except Exception as e:
        where = traceback.extract_tb(e.__traceback__)[-1]
        return "python fails", f"{type(e).__name__}: {e} ({pathlib.Path(where.filename).name}:{where.lineno})", 0
    source, items, check_line, statement = want
    got_items = [(i.region, i.name, i.formula, i.how, i.reason, i.line, i.fallback, i.check) for i in p.items]
    if source != p.source:
        return "differs", "source " + first_diff(source, p.source), len(items)
    if list(items) != got_items:
        for k, (x, y) in enumerate(zip(items, got_items, strict=False)):
            if tuple(x) != y:
                return "differs", f"item {k}:\n      rust   {x!r:.600}\n      python {y!r:.600}", len(items)
        return "differs", f"items: {len(items)} rust, {len(got_items)} python", len(items)
    if (check_line, statement) != (p.check_line, p.exact_statement):
        return (
            "differs",
            f"check line or statement: {(check_line, statement)!r:.300} {(p.check_line, p.exact_statement)!r:.300}",
            len(items),
        )
    return "same", "", len(items)


def parts_of(data: bytes) -> dict[str, bytes]:
    """The parts of a zip package by name (the compression of the two sides differs)."""
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        # (Folders as entries of their own are the store's way of writing its workbook, part B: not compared.)
        return {n: z.read(n) for n in z.namelist() if not n.endswith("/")}


def files_of(folder: pathlib.Path) -> dict[str, pathlib.Path]:
    """The files under a folder by their path relative to it."""
    return {p.relative_to(folder).as_posix(): p for p in sorted(folder.rglob("*")) if p.is_file()}


def same_files(want: pathlib.Path, got: pathlib.Path) -> str:
    """What differs between two folders: the names, or the first file that differs (empty: nothing)."""
    a, b = files_of(want), files_of(got)
    if set(a) != set(b):
        return f"files: rust only {sorted(set(a) - set(b))[:5]}, python only {sorted(set(b) - set(a))[:5]}"
    for name, path in a.items():
        if name.endswith(".parquet"):
            x, y = pl.read_parquet(path), pl.read_parquet(b[name])
            if x.schema != y.schema or not x.equals(y, null_equal=True):
                return (
                    f"{name}: frames differ\n      rust   {x.schema} {x.head(3)}\n      python {y.schema} {y.head(3)}"
                )
        elif name.endswith(".xlsx"):
            x_parts, y_parts = parts_of(path.read_bytes()), parts_of(b[name].read_bytes())
            if x_parts != y_parts:
                differing = sorted(k for k in set(x_parts) | set(y_parts) if x_parts.get(k) != y_parts.get(k))
                k = differing[0]
                x_text = x_parts.get(k, b"").decode("utf-8", "replace")
                y_text = y_parts.get(k, b"").decode("utf-8", "replace")
                return f"{name}, parts {differing[:5]}: {k} " + first_diff(x_text, y_text)
        elif path.read_bytes() != b[name].read_bytes():
            x_text = path.read_bytes().decode("utf-8", "replace")
            y_text = b[name].read_bytes().decode("utf-8", "replace")
            return f"{name}: " + first_diff(x_text, y_text)
    return ""


def compare_port(path: str, exact: bool) -> tuple[str, str, int]:  # noqa: FBT001 - a flag of the run
    """A port of the store of a workbook made by each side."""
    data = pathlib.Path(path).read_bytes()
    with tempfile.TemporaryDirectory() as tmp:
        name = pathlib.Path(path).name + ".store"
        theirs, mine = pathlib.Path(tmp, "rust", name), pathlib.Path(tmp, "python", name)
        theirs.parent.mkdir()
        try:
            _engine.store_create(str(theirs), data)
        except Exception as e:
            return "rust refuses", str(e)[:200], 0
        shutil.copytree(theirs, mine)
        try:
            items, summary = _engine.store_port(str(theirs), str(theirs.parent / "port"), exact, False, False)
        except Exception as e:
            return "rust refuses", str(e)[:200], 0
        try:
            p = _port.write(Polars(), mine, mine.parent / "port", "exact" if exact else "plain", False, None)
        except Exception as e:
            where = traceback.extract_tb(e.__traceback__)[-1]
            return "python fails", f"{type(e).__name__}: {e} ({pathlib.Path(where.filename).name}:{where.lineno})", 0
        got = [(i.region, i.name, i.formula, i.logic, i.how, i.reason, i.line) for i in p.items]
        if list(items) != got:
            for k, (x, y) in enumerate(zip(items, got, strict=False)):
                if tuple(x) != y:
                    return "differs", f"item {k}:\n      rust   {x!r:.600}\n      python {y!r:.600}", len(items)
            return "differs", f"items: {len(items)} rust, {len(got)} python", len(items)
        if summary != p.summary():
            return "differs", f"summary:\n      rust   {summary}\n      python {p.summary()}", len(items)
        why = same_files(theirs.parent / "port", mine.parent / "port")
        return ("differs", why, len(items)) if why else ("same", "", len(items))


def compare_excel_of(store: pathlib.Path, table: str | None) -> tuple[str, str, int]:
    """The Excel file of a store, made by each side."""
    try:
        data, values = _engine.store_to_excel(str(store), table)
    except Exception as e:
        return "rust refuses", str(e)[:200], 0
    try:
        which = _excel.Which("all") if table is None else _excel.Which("one", table)
        got, got_values = _excel.workbook(Polars(), store, which)
    except Exception as e:
        where = traceback.extract_tb(e.__traceback__)[-1]
        return "python fails", f"{type(e).__name__}: {e} ({pathlib.Path(where.filename).name}:{where.lineno})", 0
    want_values = [tuple(v) for v in json.loads(values)]
    if want_values != got_values:
        return "differs", f"values:\n      rust   {want_values}\n      python {got_values}", 0
    x_parts, y_parts = parts_of(bytes(data)), parts_of(got)
    if x_parts != y_parts:
        differing = sorted(k for k in set(x_parts) | set(y_parts) if x_parts.get(k) != y_parts.get(k))
        k = differing[0]
        x_text = x_parts.get(k, b"").decode("utf-8", "replace")
        y_text = y_parts.get(k, b"").decode("utf-8", "replace")
        return "differs", f"parts {differing[:5]}: {k} " + first_diff(x_text, y_text), 0
    return "same", "", len(want_values)


def compare_excel(path: str) -> tuple[str, str, int]:
    """The Excel file of the store of a workbook made by xlcells."""
    data = pathlib.Path(path).read_bytes()
    with tempfile.TemporaryDirectory() as tmp:
        store = pathlib.Path(tmp, pathlib.Path(path).name + ".store")
        try:
            _engine.store_create(str(store), data)
        except Exception as e:
            return "rust refuses", str(e)[:200], 0
        return compare_excel_of(store, None)


def scenarios(tmp: pathlib.Path) -> list[tuple[str, pathlib.Path]]:
    """Stores of the app's test workbooks with notes beyond a workbook, made by xlcells' facade."""
    import xlcells.openpyxl as xo  # noqa: PLC0415 - only for the scenarios

    data = ROOT / "app" / "core" / "test" / "data"
    out: list[tuple[str, pathlib.Path]] = []
    for name in ("model.xlsx", "formats.xlsx", "months.xlsx"):
        store = xo.load_workbook(data / name).to_store(tmp / f"{name}.store")
        store.run()
        out.append((f"{name} as made", tmp / f"{name}.store"))
    store = xo.load_workbook(data / "model.xlsx").to_store(tmp / "alone.store")
    store.run()
    store.detach()
    store.set_formula("Sales", "double", "qty*2")
    store.set_formula("Sales", "polars", 'pl.col("qty") * pl.col("price") + 1')
    store.set_formula("Sales", "rolling", 'pl.col("qty").cum_sum()')
    store.set_format("Sales", "qty", "0.00")
    store.set_column("Sales", "price", about="Preis je Stück", align="right", wrap=True,
                     check={"min": 0, "max": 1000, "required": True},
                     rules=[{"kind": "bar", "fill": "#9ecae1"}, {"kind": "when", "when": "=qty>2", "fill": "#fff2cc",
                            "bold": True}, {"kind": "top", "n": 2}, {"kind": "duplicate", "color": "#9c0006"},
                            {"kind": "scale", "colors": ["#f8696b", "#ffeb84", "#63be7b"]}])  # fmt: skip
    store.set_column("Sales", "item", check={"among": ["item0", "item1", "item2", "item3"], "unique": True})
    store.set_column("Sales", "qty", check={"when": "=qty<100", "min": "2020-01-01"})
    store.set_table("Sales", row_rules=[{"when": "=qty>3", "fill": "#eeeeee"}, {"when": "=nothing>1"}],
                    style={"header": True, "banded": False})  # fmt: skip
    store.set_measure("Sales", "Umsatz", "=SUM(qty*price)")
    store.set_measure("Sales", "Teuerster", "=MAX(price)")
    store.derive("ByItem", "Sales", group="item", values={"qty": "sum", "n": ("count", "qty"),
                 "avg": ("mean", "price"), "mid": ("median", "price")}, sort=["item"])  # fmt: skip
    store.derive("All", "Sales", values={"qty": "sum", "n": ("count", "qty")})
    store.derive("Big", "Sales", filter='pl.col("qty") > 1')
    measured = [{"measure": "Umsatz"}, {"measure": "Teuerster"}, {"name": "x", "expr": 'pl.col("qty").sum()'}]
    store.derive("Measured", steps=[{"op": "source", "table": "Sales"}, {"op": "group", "by": ["item"],
                 "values": measured}])  # fmt: skip
    store.new_table("Items", {"item": "String", "weird [x]": "Int64"})
    store.write("Items", pl.DataFrame({"item": ["item0", "item3"], "weird [x]": [1, 2]}))
    store.set_formula("Items", "total", "=SUMIF(Sales[item], item, Sales[double])")
    out.append(("model.xlsx alone", tmp / "alone.store"))
    return out


def compare_scenarios() -> int:
    """The scenarios' Excel files (all tables, and each table) and ports, compared."""
    bad = 0
    with tempfile.TemporaryDirectory() as t:
        tmp = pathlib.Path(t)
        for title, store in scenarios(tmp):
            tables = [n.get("region") for _, n in _store.noted_files(Polars(), store)]
            for table in [None, *sorted(str(x) for x in tables)]:
                kind, why, n = compare_excel_of(store, table)
                print(f"{title}, Excel of {table or 'every table'}: {kind} ({n} values) {why}", flush=True)
                bad += kind != "same"
        for name in ("model.xlsx", "formats.xlsx", "months.xlsx"):
            kind, why, n = compare_port(str(ROOT / "app" / "core" / "test" / "data" / name), False)
            print(f"{name}, port: {kind} ({n} items) {why}", flush=True)
            bad += kind != "same"
    return bad


def one(args: tuple[str, str, bool]) -> tuple[str, str, str, int]:
    """Compare one file (in a worker)."""
    path, mode, exact = args
    sys.setrecursionlimit(20000)
    if mode == "port":
        kind, why, n = compare_port(path, exact)
    elif mode == "excel":
        kind, why, n = compare_excel(path)
    else:
        kind, why, n = compare(path, exact)
    return path, kind, why, n


def main() -> int:
    """Compare; print per file and the totals; exit 1 if any program differs."""
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = [a for a in sys.argv[1:] if a.startswith("--")]
    limit = int(args[0]) if args else 10**9
    pattern = args[1] if len(args) > 1 else "src-*/**/*.xlsx"
    exact = "--exact" in flags
    mode = "port" if "--port" in flags else "excel" if "--excel" in flags else "program"
    if "--scenarios" in flags:
        return 1 if compare_scenarios() else 0
    jobs = next((int(f.split("=")[1]) for f in flags if f.startswith("--jobs=")), 8)
    files = sorted(str(p) for p in (ROOT / "corpus").glob(pattern))[:limit]
    counts: dict[str, int] = {}
    items = 0
    start = time.time()
    with multiprocessing.get_context("spawn").Pool(jobs, maxtasksperchild=50) as pool:
        for path, found, why, n in pool.imap_unordered(one, [(f, mode, exact) for f in files]):
            kind = "known" if found == "differs" and pathlib.Path(path).name in KNOWN else found
            counts[kind] = counts.get(kind, 0) + 1
            items += n if kind == "same" else 0
            if kind not in ("same", "known", "rust refuses"):
                print(f"{pathlib.Path(path).relative_to(ROOT)}: {kind}: {why}", flush=True)
            done = sum(counts.values())
            if done % 50 == 0:
                print(f"... {done} of {len(files)}: {counts}; {time.time() - start:.0f} s", file=sys.stderr, flush=True)
    print(f"{len(files)} files: {counts}; {items} items the same; {time.time() - start:.0f} s")
    return 1 if counts.get("differs", 0) or counts.get("python fails", 0) else 0


if __name__ == "__main__":
    raise SystemExit(main())
