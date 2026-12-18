# SPDX-License-Identifier: MIT OR Apache-2.0
"""The notes, the model and the recalculation of every workbook of the corpus, both ways.

Per file:

* notes: `xl_engine::store::notes` (the example `note_dump` of `crates/xl-polars`, built with
  `cargo build --profile quick -p xl-polars --example note_dump`) against
  `xlframes.store._notes.notes`, as text (`to_string_pretty`);
* model: `model.json` of a store made by `xlcells_engine.store_create` against
  `xlframes.store._store.model_of`, as text;
* recalculation: the Parquet files of that store, calculated again from their notes by
  `xlcells_engine.recalculate_files` and by `xlframes.store._plans.recalculate` (on the same
  files, read with Polars): the same report (done, kept, from kept) and the same frames.

Runs in the root environment:
`uv run python bindings/python-pure/tests_rust/notes_vs_rust.py [limit] [glob] [--jobs=N] [--timeout=S]
[--no-recalc]`; the glob defaults to `src-*/**/*.xlsx` (then run `lo-*/**/*.xlsx`).
"""

from __future__ import annotations

import importlib
import json
import multiprocessing
import os
import pathlib
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import traceback
from dataclasses import dataclass
from types import FrameType

import polars as pl
import xlcells_engine

from xlframes.engine import run
from xlframes.regions import regions, to_long
from xlframes.regions._data import canon
from xlframes.regions._long import is_long, to_wide
from xlframes.store import _notes, _plans
from xlframes.store._json import dumps
from xlframes.xlsx import read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
NOTE_DUMP = ROOT / "target" / "quick" / "examples" / "note_dump"

#: Files the two sides take differently on purpose, with the reason.
KNOWN: dict[str, str] = {
    "optimize06.xlsx": "the Rust binding hands frames over Arrow, which refuses a NUL in a column name: no store",
    "shared_strings01.xlsx": "the Rust binding hands frames over Arrow, which refuses a NUL in a column name: no store",
}


class Timeout(Exception):  # noqa: N818 - a signal, not an error
    """The file took longer than allowed."""


def _alarm(_signum: int, _frame: FrameType | None) -> None:
    raise Timeout


def first_diff(a: object, b: object, path: str = "") -> str | None:
    """Where two JSON values first differ, and how."""
    if isinstance(a, dict) and isinstance(b, dict):
        ka, kb = list(a), list(b)  # pyright: ignore[reportUnknownArgumentType]
        for k in ka:
            if k not in b:
                return f"{path}.{k}: only in Rust"
            got = first_diff(a[k], b[k], f"{path}.{k}")
            if got is not None:
                return got
        for k in kb:
            if k not in a:
                return f"{path}.{k}: only in Python ({str(b[k])[:120]})"
        if ka != kb:
            return f"{path}: keys in another order: {ka} / {kb}"
        return None
    if isinstance(a, list) and isinstance(b, list):
        for k, (x, y) in enumerate(zip(a, b, strict=False)):  # pyright: ignore[reportUnknownArgumentType, reportUnknownVariableType]
            got = first_diff(x, y, f"{path}[{k}]")
            if got is not None:
                return got
        if len(a) != len(b):  # pyright: ignore[reportUnknownArgumentType]
            return f"{path}: {len(a)} items / {len(b)}"  # pyright: ignore[reportUnknownArgumentType]
        return None
    if a != b or type(a) is not type(b):
        return f"{path}: {str(a)[:160]!r} / {str(b)[:160]!r}"
    return None


def note_name(notes: object, where: str) -> str:
    """The region and column a path into the notes points at."""
    try:
        k = int(where.split("[", 2)[1].split("]", 1)[0])
        region = notes[k]["region"]  # type: ignore[index]
        rest = where.split("]", 1)[1]
        if rest.startswith(".columns["):
            c = int(rest.split("[", 2)[1].split("]", 1)[0])
            return f"{region}[{notes[k]['columns'][c]['name']}]"  # type: ignore[index]
    except (IndexError, KeyError, TypeError, ValueError):
        return "?"
    return str(region)


def compare_notes(path: pathlib.Path) -> list[str]:
    """The notes of both sides."""
    got = subprocess.run([str(NOTE_DUMP), str(path), "json"], capture_output=True, check=False, timeout=600)  # noqa: S603 - our own program
    if got.returncode != 0:
        try:
            read_book(path.read_bytes())
        except ValueError:
            return []  # neither side reads it
        return [f"notes: Rust failed: {got.stderr.decode(errors='replace')[-300:]}"]
    rust_text = got.stdout.decode().rstrip("\n")
    book = read_book(path.read_bytes())
    mine = _notes.notes(run, book)
    text = dumps(mine, pretty=True)  # type: ignore[arg-type]
    if text == rust_text:
        return []
    rust = json.loads(rust_text)
    where = first_diff(rust, json.loads(text))
    if where is None:
        return [f"notes: same values, other text (numbers?): {first_text_diff(rust_text, text)}"]
    return [f"notes: {note_name(rust, where)}: {where}"]


def first_text_diff(a: str, b: str) -> str:
    """The first line two texts differ in."""
    for x, y in zip(a.splitlines(), b.splitlines(), strict=False):
        if x != y:
            return f"{x.strip()[:120]!r} / {y.strip()[:120]!r}"
    return "lengths"


def frame_of(path: pathlib.Path) -> pl.DataFrame:
    """A Parquet file of the store as the engine reads it."""
    df = pl.read_parquet(path)
    return pl.DataFrame([canon(s) for s in df.get_columns()]) if df.width else df


def normal(df: pl.DataFrame) -> pl.DataFrame:
    """A frame as it is written: a column without a type is text."""
    return pl.DataFrame([s.cast(pl.String) if s.dtype == pl.Null else s for s in df.get_columns()]) if df.width else df


def change(dir_: pathlib.Path, kept: dict[str, dict[str, object]]) -> None:
    """The values of the tables changed: numbers that are not calculated doubled, plus one."""
    for f, note in kept.items():
        path = dir_ / f
        if note.get("kind") == "cells" or not path.exists():
            continue
        calculated = {c["name"] for c in note.get("columns", []) if "formula" in c or "exceptions" in c}  # type: ignore[union-attr, index]
        df = pl.read_parquet(path)
        changed = [
            (s * 2 + 1).alias(s.name) if s.name not in calculated and s.dtype in (pl.Int64, pl.Float64) else s
            for s in df.get_columns()
        ]
        if changed:
            pl.DataFrame(changed).write_parquet(path, metadata={"xlcells": json.dumps(note)})


def compare_recalc(dir_: pathlib.Path) -> list[str]:
    """The store's files calculated again on both sides, after a change of their values."""
    kept = json.loads((dir_ / "notes.json").read_text(encoding="utf-8"))
    change(dir_, kept)
    files = [dir_ / f for f in kept if (dir_ / f).exists()]
    notes = [kept[f.relative_to(dir_).as_posix()] for f in files]
    frames: list[pl.DataFrame] = []
    long: list[bool] = []
    for f, n in zip(files, notes, strict=True):
        df = frame_of(f)
        long.append(n.get("kind") == "cells" and is_long(df))
        frames.append(to_wide(df) if n.get("kind") == "cells" and is_long(df) else df)
    rust_dir = pathlib.Path(tempfile.mkdtemp(prefix="recalc-"))
    try:
        shutil.copytree(dir_ / "data", rust_dir / "data")
        try:
            done, kept_r, from_kept = xlcells_engine.recalculate_files(
                [str(rust_dir / f.relative_to(dir_)) for f in files]
            )
        except ValueError as e:
            rust_error: str | None = str(e)
        else:
            rust_error = None
        try:
            report = _plans.recalculate(run, notes, frames)
        except ValueError as e:
            return (
                []
                if rust_error is not None and str(e) == rust_error
                else [f"recalc: Python failed: {e} / {rust_error}"]
            )
        if rust_error is not None:
            return [f"recalc: Rust failed: {rust_error}"]
        out: list[str] = []
        mine = ([list(x) for x in report.done], [list(x) for x in report.kept], [list(x) for x in report.from_kept])
        theirs = ([list(x) for x in done], [list(x) for x in kept_r], [list(x) for x in from_kept])
        for what, a, b in zip(("done", "kept", "from_kept"), theirs, mine, strict=True):
            d = first_diff(a, b)
            if d is not None and what == "from_kept":
                known = rust_also(dir_, files, b)
                d = None if known is None else known or d
            if d is not None:
                out.append(d if d.startswith("known:") else f"recalc {what}: {d}")
        for f, n, frame, as_rows in zip(files, notes, frames, long, strict=True):
            theirs_df = frame_of(rust_dir / f.relative_to(dir_))
            if n.get("kind") == "cells" and is_long(theirs_df):
                theirs_df = to_wide(theirs_df)
            if as_rows:
                cells = [(c["name"], c.get("cell", "")) for c in n.get("columns", [])]
                frame = to_wide(to_long(frame, cells))  # noqa: PLW2901 - as it is written and read
            a, b = normal(theirs_df), normal(frame)
            if a.columns != b.columns or a.dtypes != b.dtypes or not a.equals(b, null_equal=True):
                out.append(f"recalc frame {n.get('region')}: {frame_diff(a, b)}")
        return out
    finally:
        shutil.rmtree(rust_dir, ignore_errors=True)


def rust_also(dir_: pathlib.Path, files: list[pathlib.Path], mine: list[list[object]]) -> str | None:
    """Whether Rust gives `mine` as what was calculated from what was kept, in one of some more runs.

    What a row of a column that was kept is said as is the one Rust's `HashMap` of the rows gives
    first, which is another from run to run; Python says the first row kept. `None`: Rust gives
    `mine` in another run; else why the difference is known, or `""` where it is not.
    """
    runs: list[list[list[object]]] = []
    for _ in range(6):
        again = pathlib.Path(tempfile.mkdtemp(prefix="recalc-"))
        try:
            shutil.copytree(dir_ / "data", again / "data")
            _, _, from_kept = xlcells_engine.recalculate_files([str(again / f.relative_to(dir_)) for f in files])
            got = [list(x) for x in from_kept]
            if got == mine:
                return None
            runs.append(got)
        finally:
            shutil.rmtree(again, ignore_errors=True)
    same_items = all([x[:2] for x in r] == [x[:2] for x in mine] for r in runs)
    if same_items and any(r != runs[0] for r in runs):
        return "known: what Rust says was kept differs from run to run (the rows of a column in a HashMap)"
    return ""


def frame_diff(a: pl.DataFrame, b: pl.DataFrame) -> str:
    """Where two frames first differ."""
    if a.columns != b.columns:
        return f"columns {a.columns} / {b.columns}"
    for x, y in zip(a.get_columns(), b.get_columns(), strict=True):
        if x.dtype != y.dtype:
            return f"{x.name}: type {x.dtype} / {y.dtype}"
        if len(x) != len(y):
            return f"{x.name}: {len(x)} rows / {len(y)}"
        for k, (p, q) in enumerate(zip(x.to_list(), y.to_list(), strict=True)):
            if p != q and not (p != p and q != q):  # noqa: PLR0124 - NaN is NaN
                return f"{x.name} row {k}: {p!r} / {q!r}"
    return "?"


def compare(path: pathlib.Path, *, recalc: bool) -> list[str]:
    """Everything of a file that differs."""
    data = path.read_bytes()
    out = compare_notes(path)
    store = pathlib.Path(tempfile.mkdtemp(prefix="store-"))
    try:
        try:
            xlcells_engine.store_create(str(store), data)
        except ValueError as e:
            try:
                read_book(data)
            except ValueError:
                return out  # neither side reads it
            return [*out, f"store: Rust failed: {e}"]
        book = read_book(data)
        rust_model = (store / "model.json").read_text(encoding="utf-8")
        try:
            # (The store's module needs the other parts of the store.)
            model_of = importlib.import_module("xlframes.store._store").model_of
        except ImportError:
            model_of = None
        if model_of is not None:
            mine = dumps(model_of(book, regions(book)), pretty=True)
            if mine != rust_model:
                out.append(f"model: {first_diff(json.loads(rust_model), json.loads(mine))}")
        if recalc:
            out.extend(compare_recalc(store))
    finally:
        shutil.rmtree(store, ignore_errors=True)
    return out


@dataclass(frozen=True)
class Opts:
    """How a run compares."""

    recalc: bool
    timeout: int


def one(task: tuple[pathlib.Path, Opts]) -> tuple[pathlib.Path, list[str], float]:
    """A file in a worker: what differs, and how long it took."""
    path, opts = task
    start = time.time()
    signal.signal(signal.SIGALRM, _alarm)
    signal.alarm(opts.timeout)
    try:
        got = compare(path, recalc=opts.recalc)
    except Timeout:
        got = ["timeout"]
    except Exception as e:
        got = [f"error: {type(e).__name__}: {e} {traceback.format_exc().splitlines()[-3][:200]}"]
    finally:
        signal.alarm(0)
    return path, got, time.time() - start


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    opts = Opts(recalc="--no-recalc" not in sys.argv, timeout=int(flags.get("timeout", "600")))
    limit = int(args[0]) if args else 10**9
    pattern = args[1] if len(args) > 1 else "src-*/**/*.xlsx"
    # A glob from the repository's root where it names a folder of it (`crates/**/*.xlsx`).
    base = ROOT if pattern.split("/", 1)[0] in ("crates", "bindings") else ROOT / "corpus"
    files = sorted(base.glob(pattern))[:limit]
    jobs = int(flags.get("jobs", str(os.cpu_count() or 1)))
    if not NOTE_DUMP.exists():
        print(f"build {NOTE_DUMP} first: cargo build --profile quick -p xl-polars --example note_dump")
        return 2
    start = time.time()
    bad = known = 0
    counts: dict[str, int] = {}
    with multiprocessing.get_context("spawn").Pool(jobs, maxtasksperchild=20) as pool:
        for k, (path, got, took) in enumerate(pool.imap_unordered(one, [(f, opts) for f in files]), 1):
            if got and all(g.startswith("known:") for g in got):
                known += 1
                print(f"{path.relative_to(ROOT)}: {got[0]}", flush=True)
            elif got and path.name in KNOWN:
                known += 1
                print(f"{path.relative_to(ROOT)}: known: {KNOWN[path.name]}", flush=True)
            elif got:
                bad += 1
                for g in got:
                    kind = g.split(":", 1)[0]
                    counts[kind] = counts.get(kind, 0) + 1
                print(f"{path.relative_to(ROOT)} ({took:.0f} s):", flush=True)
                for g in got[:6]:
                    print(f"  {g}", flush=True)
            if k % 100 == 0:
                print(f"-- {k}/{len(files)}, {bad} differ, {time.time() - start:.0f} s", flush=True)
    print(f"{len(files)} files, {bad} differ ({counts}), {known} known, {time.time() - start:.0f} s", flush=True)
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
