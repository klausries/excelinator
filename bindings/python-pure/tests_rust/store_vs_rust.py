# SPDX-License-Identifier: MIT OR Apache-2.0
"""Stores made and changed both ways: the same files after every step.

Per workbook, the same operations go through `xlcells_engine.store_*` (Rust) on one copy and
through `xlframes.store._entry.store_*` (Python) on another: create, run, write, patch, run,
undo, set_cells, rename, add_sheet, define_table, refresh, run. After each step the two store
directories are compared:
- what the call gave, or the message it refused with;
- `model.json`, `notes.json`, `catalog.json`, `connect.sql`, `arrival.json`, `held.json` as text,
  `.pending` and `.undo/.version`;
- the journal, apart from times and users;
- every Parquet file: its columns, types and values, and its note;
- the workbook: every cell's value and formula, and the sheets.

Runs in the root environment:
`uv run python bindings/python-pure/tests_rust/store_vs_rust.py [limit] [glob or part of the path] [--timeout=S]
[--verbose]`.
Without a glob: the test workbooks of `bindings/python/tests`, then `corpus/src-*`, then `corpus/lo-*`.
"""

from __future__ import annotations

import contextlib
import json
import os
import pathlib
import shutil
import signal
import sys
import tempfile
import traceback
from collections.abc import Callable, Iterator
from datetime import timedelta
from types import FrameType

import polars as pl
import xlcells_engine as rs

from xlframes.store import _entry as py
from xlframes.xlsx import read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
#: Files the two sides take differently on purpose, with the reason.
KNOWN: dict[str, str] = {
    "chart_sheet_range.xlsx": "the message of the workbook writer (stage 5) quotes the sheet as Python does",
    "invalid_relationship_errors.xlsx": "the zip readers of Rust and Python word a broken file each their own way",
    "password_protected.xlsx": "no zip: the Rust binding tries it as .xls, xlframes reads xlsx only",
    "58616.xlsx": "no zip: the Rust binding tries it as .xls, xlframes reads xlsx only",
    "54764.xlsx": "the XML reader of Rust says `XML: ` before its message (stage 5)",
    "54764-2.xlsx": "the XML reader of Rust says `XML: ` before its message (stage 5)",
    "47813.xlsx": "the message of the workbook writer (stage 5) quotes the sheet as Python does",
    "native_000%2F3.1133221.NQX3R5T2QQAIKUX5NEHYJBTAPVI5KCESA.1.xls.xlsx": "the same workbook, written afresh without "
    "its external link: the engines (stage 4) take its formulas on another workbook each their own way",
}
#: Steps whose results differ by design: (step, what) -> reason.
KNOWN_STEPS: dict[tuple[str, str], str] = {}


class TookTooLongError(Exception):
    """A file took too long."""


def _alarm(_signum: int, _frame: FrameType | None) -> None:
    raise TookTooLongError


def test_books(scratch: pathlib.Path) -> Iterator[pathlib.Path]:
    """The workbooks the store tests of xlcells build."""
    sys.path.insert(0, str(ROOT / "bindings" / "python" / "tests"))
    from test_openpyxl_polars_code import book  # noqa: PLC0415  # pyright: ignore[reportMissingImports, reportUnknownVariableType]

    from test_openpyxl_store import months  # noqa: PLC0415  # pyright: ignore[reportMissingImports, reportUnknownVariableType]

    path = scratch / "book.xlsx"
    book().save(str(path))  # pyright: ignore[reportUnknownMemberType]
    yield path
    m = scratch / "months"
    m.mkdir(exist_ok=True)
    months(m)
    yield m / "months.xlsx"


def corpus() -> Iterator[pathlib.Path]:
    """The workbooks of the corpus: `src-*` first, then `lo-*`."""
    for pre in ("src-", "lo-"):
        for d in sorted((ROOT / "corpus").glob(f"{pre}*")):
            yield from sorted(d.rglob("*.xlsx"))


# --- what a store holds --------------------------------------------------------------------


def _text(p: pathlib.Path) -> str | None:
    try:
        return p.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None


def _journal(d: pathlib.Path) -> list[tuple[object, object, object]]:
    out: list[tuple[object, object, object]] = []
    for line in (_text(d / ".undo" / "journal") or "").splitlines():
        v = json.loads(line)
        out.append((v.get("version"), v.get("what"), v.get("kind")))
    return out


def _cells(path: pathlib.Path) -> tuple[list[str], dict[tuple[int, int, int], tuple[object, ...]]]:
    wb = read_book(path.read_bytes())
    c = wb.cells
    cells = {
        (c.sheet[i], c.row[i], c.col[i]): (c.kind[i], c.num[i], c.text[i], c.formula[i])
        for i in range(len(c))
        if c.kind[i] != 0 or c.formula[i]
    }
    return [s.name for s in wb.sheets], cells


def _parquet(path: pathlib.Path) -> tuple[pl.DataFrame, object]:
    df = pl.read_parquet(path)
    meta = pl.read_parquet_metadata(path)
    note = meta.get("xlcells")
    return df, None if note is None else json.loads(note)


def compare(a: pathlib.Path, b: pathlib.Path) -> list[str]:
    """What differs between the store `a` (Rust) and `b` (Python)."""
    out: list[str] = []
    for name in ("model.json", "notes.json", "catalog.json", "connect.sql", "arrival.json", "held.json",
                 "sources.json", ".undo/.version"):  # fmt: skip
        x, y = _text(a / name), _text(b / name)
        if x != y:
            out.append(f"{name}: {_first_diff(x, y)}")
    if (a / ".pending").exists() != (b / ".pending").exists():
        out.append(f".pending: {(a / '.pending').exists()} / {(b / '.pending').exists()}")
    if _journal(a) != _journal(b):
        out.append(f"journal: {_journal(a)[-3:]} / {_journal(b)[-3:]}")
    fa = sorted(p.name for p in (a / "data").glob("*.parquet")) if (a / "data").is_dir() else []
    fb = sorted(p.name for p in (b / "data").glob("*.parquet")) if (b / "data").is_dir() else []
    if fa != fb:
        out.append(
            f"data files: only Rust {sorted(set(fa) - set(fb))[:5]}, only Python {sorted(set(fb) - set(fa))[:5]}"
        )
    for f in sorted(set(fa) & set(fb)):
        (x, nx), (y, ny) = _parquet(a / "data" / f), _parquet(b / "data" / f)
        if nx != ny:
            out.append(f"{f} note: {_first_diff(json.dumps(nx), json.dumps(ny))}")
        if x.schema != y.schema:
            out.append(f"{f} schema: {x.schema} / {y.schema}")
        elif not x.equals(y, null_equal=True):
            out.append(f"{f} values: {x.head(5)} / {y.head(5)}")
    wa, wb = a / "workbook.xlsx", b / "workbook.xlsx"
    if wa.exists() != wb.exists():
        out.append("workbook: there on one side only")
    elif wa.exists():
        (sa, ca), (sb, cb) = _cells(wa), _cells(wb)
        if sa != sb:
            out.append(f"sheets: {sa} / {sb}")
        if ca != cb:
            keys = sorted(set(ca) ^ set(cb) | {k for k in set(ca) & set(cb) if ca[k] != cb[k]})
            out.append(f"cells: {len(keys)} differ, first {[(k, ca.get(k), cb.get(k)) for k in keys[:3]]}")
    return out


def _first_diff(x: str | None, y: str | None) -> str:
    if x is None or y is None:
        return f"{'missing' if x is None else 'there'} / {'missing' if y is None else 'there'}"
    k = next((k for k, (p, q) in enumerate(zip(x, y, strict=False)) if p != q), min(len(x), len(y)))
    return f"at {k}: {x[max(k - 60, 0) : k + 60]!r} / {y[max(k - 60, 0) : k + 60]!r}"


# --- the steps -----------------------------------------------------------------------------


def edited(df: pl.DataFrame, calculated: set[str]) -> pl.DataFrame:
    """The frame with the values of its data columns changed."""

    def one(c: pl.Series) -> pl.Series:
        if c.name in calculated:
            return c
        d = c.dtype
        if d == pl.Int64:
            return c + 1
        if d == pl.Float64:
            return c * 2 + 0.5
        if d == pl.String:
            return c + "!"
        if d == pl.Boolean:
            return ~c
        if d == pl.Date or isinstance(d, pl.Datetime):
            return c + timedelta(days=1)
        return c

    return pl.DataFrame([one(c) for c in df.iter_columns()]) if df.width else df


def outcome(f: Callable[[], object]) -> str:
    """What a call gave, or the message it refused with."""
    try:
        v = f()
    except ValueError as e:
        if TookTooLongError.__name__ in str(e):  # the alarm came while the Rust side ran Python code
            raise TookTooLongError from e
        return f"error: {e}"
    if isinstance(v, pl.DataFrame):
        return f"frame {v.schema} {v.rows()}"
    return repr(v)


def _first_table(model: dict[str, object]) -> dict[str, object] | None:
    for r in model.get("regions", []):  # type: ignore[attr-defined]
        if isinstance(r, dict) and r.get("kind") == "table":
            return r  # pyright: ignore[reportUnknownVariableType]
    return None


def steps(
    src: pathlib.Path, scratch: pathlib.Path
) -> Iterator[tuple[str, Callable[[str], object], Callable[[str], object]]]:
    """The steps of a file: (name, Rust call, Python call), each taking the store's directory."""
    data = src.read_bytes()
    yield "create", lambda d: rs.store_create(d, data), lambda d: py.store_create(d, data)
    yield "run", rs.store_run, py.store_run
    # What the steps change is chosen from the Rust store as it is after its first run.
    state: dict[str, object] = {}

    def look(d: str) -> None:
        model = json.loads(pathlib.Path(d, "model.json").read_text(encoding="utf-8"))
        table = _first_table(model)
        state["model"], state["table"] = model, table

    def table() -> dict[str, object] | None:
        t = state.get("table")
        return t if isinstance(t, dict) else None  # pyright: ignore[reportUnknownVariableType]

    def write(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            if side is rs:
                look(d)
            t = table()
            if t is None:
                return "no table"
            name = str(t["name"])
            calculated = {str(c["name"]) for c in t.get("columns", []) if "logic" in c}  # type: ignore[attr-defined]
            df = edited(pl.DataFrame(rs.store_read(d, name)) if side is rs else py.store_read(d, name), calculated)
            state["edited"] = df
            return rs.store_write(d, name, df) if side is rs else py.store_write(d, name, df)

        return go

    yield "write", write(rs), write(py)
    yield "run", rs.store_run, py.store_run

    def patch(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            t = table()
            if t is None:
                return "no table"
            name = str(t["name"])
            df = pl.DataFrame(rs.store_read(d, name)) if side is rs else py.store_read(d, name)
            col = next(
                (
                    c
                    for c in df.iter_columns()
                    if c.dtype in {pl.Int64, pl.Float64, pl.String}
                    and c.name not in {str(x["name"]) for x in t.get("columns", []) if "logic" in x}
                ),  # type: ignore[attr-defined]
                None,
            )
            if col is None or df.height == 0:
                return "nothing to patch"
            value: object = 7 if col.dtype == pl.Int64 else 1.5 if col.dtype == pl.Float64 else "x"
            change = json.dumps({"set": [{"row": 0, "column": col.name, "value": value}], "delete": [df.height - 1]})
            return rs.store_patch(d, name, change) if side is rs else py.store_patch(d, name, change)

        return go

    yield "patch", patch(rs), patch(py)
    yield "run", rs.store_run, py.store_run
    yield "undo", rs.store_undo, py.store_undo

    def cells(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            t = table()
            if t is None:
                return "no table"
            first = str(t["ref"]).split(":")[0]
            col = first.rstrip("0123456789")
            row = int(first[len(col) :]) + 1
            typed = json.dumps([[t["sheet"], f"{col}{row}", "5"]])
            return rs.store_set_cells(d, typed) if side is rs else py.store_set_cells(d, typed)

        return go

    yield "set_cells", cells(rs), cells(py)

    def rename(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            t = table()
            if t is None:
                return "no table"
            name = str(t["name"])
            return (
                rs.store_rename_region(d, name, name + "X")
                if side is rs
                else py.store_rename_region(d, name, name + "X")
            )

        return go

    yield "rename", rename(rs), rename(py)

    def add(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            t = table()
            sheet = str(t["sheet"]) if t is not None else read_book(data).sheets[0].name
            return rs.store_add_sheet(d, sheet, "Copy1") if side is rs else py.store_add_sheet(d, sheet, "Copy1")

        return go

    yield "add_sheet", add(rs), add(py)

    def define(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            model = json.loads(pathlib.Path(d, "model.json").read_text(encoding="utf-8"))
            t = next((r for r in model["regions"] if r["kind"] == "table" and r["source"] == "detected"), None)
            if t is None:
                return "no detected table"
            if side is rs:
                return rs.store_define_table(d, t["sheet"], t["ref"], "Defined_t")
            return py.store_define_table(d, t["sheet"], t["ref"], "Defined_t")

        return go

    yield "define_table", define(rs), define(py)

    def refresh(side: object) -> Callable[[str], object]:
        def go(d: str) -> object:
            df = state.get("edited")
            if not isinstance(df, pl.DataFrame):
                return "nothing to refresh with"
            file = scratch / "refresh.parquet"
            if side is rs:
                df.write_parquet(file)
            if side is rs:
                return rs.store_refresh(d, str(file), "append", [], False, True)  # noqa: FBT003
            return py.store_refresh(d, str(file), "append", [], False, True)  # noqa: FBT003

        return go

    yield "refresh", refresh(rs), refresh(py)
    yield "run", rs.store_run, py.store_run
    yield "mark", lambda d: rs.store_mark(d, "v1"), lambda d: py.store_mark(d, "v1")
    yield "undo", rs.store_undo, py.store_undo
    yield "restore", lambda d: rs.store_restore(d, "v1"), lambda d: py.store_restore(d, "v1")
    yield (
        "versions",
        lambda d: [v["name"] for v in json.loads(rs.store_versions(d))],
        lambda d: [v["name"] for v in json.loads(py.store_versions(d))],
    )
    yield "tables", lambda d: json.loads(rs.store_tables(d)), lambda d: json.loads(py.store_tables(d))
    yield "set_logic", (lambda d: _logic(rs, d)), (lambda d: _logic(py, d))
    yield "run", rs.store_run, py.store_run


def _logic(side: object, d: str) -> object:
    model = json.loads(pathlib.Path(d, "model.json").read_text(encoding="utf-8"))
    for r in model["regions"]:
        for c in r.get("columns", r.get("cells", [])):
            if "logic" in c:
                logic = "=" + str(c["logic"]) + "+0"
                if side is rs:
                    return rs.store_set_logic(d, r["name"], c["name"], logic)
                return py.store_set_logic(d, r["name"], c["name"], logic)
    return "no logic"


def one(src: pathlib.Path, scratch: pathlib.Path, *, verbose: bool) -> list[str]:
    """The differences of one workbook, step by step."""
    a, b = scratch / "rust", scratch / "python"
    for d in (a, b):
        shutil.rmtree(d, ignore_errors=True)
    out: list[str] = []
    for k, (name, r, p) in enumerate(steps(src, scratch)):
        x, y = outcome(lambda r=r: r(str(a))), outcome(lambda p=p: p(str(b)))
        if verbose:
            print(f"  {k} {name}: {x[:100]}")
        if x != y:
            out.append(f"{k} {name}: result {x[:300]!r} / {y[:300]!r}")
        out.extend(f"{k} {name}: {d}" for d in compare(a, b))
        if out:
            break
    return out


def main() -> None:
    """Run over the workbooks; print the differences and a count."""
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    flags = [x for x in sys.argv[1:] if x.startswith("--")]
    limit = int(args[0]) if args else 10**9
    pattern = args[1] if len(args) > 1 else None
    timeout = next((int(f.split("=")[1]) for f in flags if f.startswith("--timeout=")), 300)
    verbose = "--verbose" in flags
    os.environ.setdefault("XL_LOCK_WAIT", "5")
    with tempfile.TemporaryDirectory() as t:
        scratch = pathlib.Path(t)
        files = list(test_books(scratch)) + list(corpus())
        if pattern:
            files = [f for f in files if f.match(pattern) or pattern in str(f)]
        files = files[:limit]
        signal.signal(signal.SIGALRM, _alarm)
        same = differ = known = failed = timeouts = 0
        for f in files:
            print(f.name, flush=True) if verbose else None
            work = scratch / "work"
            shutil.rmtree(work, ignore_errors=True)
            work.mkdir()
            signal.alarm(timeout)
            try:
                found: list[str] | None = one(f, work, verbose=verbose)
            except TookTooLongError:
                timeouts += 1
                print(f"TIMEOUT {f.relative_to(ROOT) if f.is_relative_to(ROOT) else f.name} (more than {timeout} s)")
                found = None
            except Exception:
                found = [traceback.format_exc(limit=8)]
            finally:
                signal.alarm(0)
            if found is None:
                pass
            elif not found:
                same += 1
            elif f.name in KNOWN:
                known += 1
            else:
                differ += 1
                print(f"DIFF {f.relative_to(ROOT) if f.is_relative_to(ROOT) else f.name}")
                for line in found:
                    print(f"  {line[:1500]}")
            with contextlib.suppress(OSError):
                shutil.rmtree(work)
        failed = 0
        counts = f"{same} the same, {differ} differ, {known} known, {failed} failed, {timeouts} timeouts"
        print(f"{len(files)} files: {counts}")


if __name__ == "__main__":
    main()
