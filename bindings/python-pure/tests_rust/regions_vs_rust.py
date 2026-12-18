# SPDX-License-Identifier: MIT OR Apache-2.0
"""The regions of every workbook of the corpus, both ways: the same regions, frames, writes and checks.

Per file: `xlcells_engine.Book(data).regions()` against `xlframes.regions.region_dicts`; every
`region_frame` (names, types, values); for regions (see below) a write of its own frame and of a
changed one (values changed, a row more or less), the workbooks saved and read back compared
cell by cell with what names cells (merges, tables, names, filters, formats), and `verify` of
the changed frame against the workbook as it was.

Runs in the root environment:
`uv run python bindings/python-pure/tests_rust/regions_vs_rust.py [limit] [glob] [--no-write] [--jobs=N]
[--writes=N] [--budget=N] [--timeout=S]`.

A write costs readings of the workbook (the pure-Python reader reads some 20,000 cells a second):
of a file with hundreds of regions only `--writes` (20) are written, evenly apart, and no more
than reading `--budget` (1,000,000) cells allows, one at least. A file taking longer than
`--timeout` (900 s) is stopped and counted; every minute a line tells how far the run is and
which files take long.
"""

from __future__ import annotations

import multiprocessing
import os
import pathlib
import pickle
import queue
import signal
import sys
import time
import traceback
from dataclasses import dataclass
from datetime import timedelta
from multiprocessing.context import SpawnContext
from multiprocessing.queues import Queue

import polars as pl
import xlcells_engine
from polars.testing import assert_frame_equal

from xlframes.regions import Region, region_dicts, region_frame, regions, verify_named, write_named
from xlframes.xlsx import Book, read_book
from xlframes.xlsx._write import update_bytes

ROOT = pathlib.Path(__file__).resolve().parents[3]
#: Files the two sides take differently on purpose, with the reason.
KNOWN: dict[str, str] = {
    "optimize06.xlsx": "the Rust binding hands frames over Arrow, which refuses a NUL in a column name",
    "shared_strings01.xlsx": "the Rust binding hands frames over Arrow, which refuses a NUL in a column name",
    # A bug of Rust, not of xlframes: `xl_formula::refs::col_of` adds the letters of a column up in
    # a u32 without a check, so a table name of many letters ("Customers2", "Gatherco0001") wraps
    # to a cell reference and its table is not written as structured references.
    "native_001%2F3.445385.JUGE0W31544XE42445HXDO25OHKYXFFUB.1.xls.xlsx": "Rust's col_of wraps 'Gatherco0001'",
    "ConditionalFormattingSamples.xls.xlsx": "Rust's col_of wraps 'Customers2' to a cell",
}


def edited(df: pl.DataFrame) -> pl.DataFrame:
    """The frame with its values changed (by series: a column may be named `*`, which `pl.col` takes as all)."""

    def one(c: pl.Series) -> pl.Series:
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


def resized(df: pl.DataFrame, k: int) -> pl.DataFrame:
    """The frame with a row more (even `k`) or less (odd `k`)."""
    if k % 2 == 0:
        return pl.concat([df, df.tail(1)])
    return df.head(df.height - 1) if df.height > 1 else df


def verify_both(
    rust: xlcells_engine.Book, book: Book, name: str, frame: pl.DataFrame, found: list[Region]
) -> str | None:
    try:
        a: pl.DataFrame | str = pl.DataFrame(rust.verify(name, frame))
    except ValueError as e:
        a = str(e)
    try:
        b: pl.DataFrame | str = verify_named(book, name, frame, found)
    except ValueError as e:
        b = str(e)
    if isinstance(a, str) or isinstance(b, str):
        return None if a == b else f"verify {name!r}: rust {a!r}, python {b!r}"
    try:
        assert_frame_equal(b, a, check_exact=True)
    except AssertionError as e:
        return f"verify {name!r}: {str(e)[:300]}"
    return None


def model(book: Book, rest: Book | None = None) -> list[object]:
    """What a workbook read back holds, comparable: cells with their number formats, and what names cells.

    `rest`: the workbook to take what names cells from (xlframes saves the cells onto the original
    file, not yet moved merges, tables, names, filters or formats: they are compared as the
    workbook in memory has them).
    """
    c = book.cells
    fmt = book.num_formats
    cells = sorted(
        (c.sheet[i], c.row[i], c.col[i], c.kind[i], repr(c.num[i]), c.text[i], c.formula[i], c.array_ref[i],
         fmt[c.style[i]] if c.style[i] < len(fmt) else None)
        for i in range(len(c))
    )  # fmt: skip
    sheets = [
        (s.name, s.merges, s.tables, s.auto_filter, [x.sqref for x in s.cond_formats], s.validations, s.hyperlinks,
         s.comments, [x for x in s.extra if x[0] == "autoFilter"], s.rows, [d.anchor for d in s.drawings])
        for s in (book if rest is None else rest).sheets
    ]  # fmt: skip
    return [cells, sheets, (book if rest is None else rest).defined_names]


def first_diff(a: list[object], b: list[object]) -> str:
    for part, (x, y) in enumerate(zip(a, b, strict=True)):
        if x != y:
            if isinstance(x, list) and isinstance(y, list):
                for k, (u, v) in enumerate(zip(x, y, strict=False)):
                    if u != v:
                        return f"part {part} item {k}: {str(u)[:200]} != {str(v)[:200]}"
                return f"part {part}: {len(x)} != {len(y)} items"
            return f"part {part}"
    return ""


def write_both(data: bytes, fresh: bytes, name: str, frame: pl.DataFrame, found: list[Region]) -> str | None:
    """Write `frame` into the region `name` both ways; what differs.

    `fresh`: the workbook `data` as read, pickled (unpickling is some 25 times faster than reading);
    `found`: its regions.
    """
    rust = xlcells_engine.Book(data)
    try:
        want: str | None = rust.write(name, frame)
        want_err = None
    except ValueError as e:
        want, want_err = None, str(e)
    book: Book = pickle.loads(fresh)  # noqa: S301 - pickled by `compare` from the same file
    try:
        got: str | None = write_named(book, name, frame, found)
        got_err = None
    except ValueError as e:
        got, got_err = None, str(e)
    if (want, want_err) != (got, got_err):
        return f"write {name!r}: rust {want or want_err!r}, python {got or got_err!r}"
    if want is None:
        return None
    try:
        saved = bytes(rust.to_bytes())
    except ValueError:
        # The Rust writer refuses what the file already held (a text over 32767 characters,
        # rows beyond the sheet): only the ranges are compared then.
        return None
    a, b = model(read_book(saved)), model(read_book(update_bytes(data, book)), book)
    if a != b:
        return f"write {name!r}: workbooks differ, {first_diff(a, b)}"
    return None


def spread(n: int, k: int) -> list[int]:
    """`k` of the indices `0..n`, evenly apart, the first and last among them (all if `n <= k`)."""
    if n <= k:
        return list(range(n))
    if k <= 1:
        return [0][:k]
    return sorted({round(i * (n - 1) / (k - 1)) for i in range(k)})


def compare(path: pathlib.Path, *, write: bool, writes: int = 10**9, budget: int = 10**12) -> str | None:
    """What differs for one file.

    `writes`: how many of its regions are written at most (evenly apart); `budget`: how many
    cells may be read in writing (a region costs about 9 readings of the workbook: up to three
    frames, each saved by both sides and read back, the original read once more on saving).
    """
    data = path.read_bytes()
    try:
        book = read_book(data)
    except Exception:
        return None
    try:
        rust = xlcells_engine.Book(data)
        want = rust.regions()
    except Exception as e:
        return f"rust refuses: {e}"
    found = regions(book)
    got = region_dicts(book, found)
    if got != want:
        for x, y in zip(want, got, strict=False):
            if x != y:
                return f"regions differ: rust {str(x)[:400]}\n    python {str(y)[:400]}"
        return f"regions differ: rust {len(want)}, python {len(got)}"
    frames: list[pl.DataFrame] = []
    for r in found:
        theirs = pl.DataFrame(rust.region_frame(r.name))
        mine = region_frame(book, r)
        try:
            assert_frame_equal(mine, theirs, check_exact=True)
        except AssertionError as e:
            return f"frame {r.name!r}: {str(e)[:300]}"
        frames.append(mine)
    if not write:
        return None
    fresh = pickle.dumps(book)
    cells = max(1, len(book.cells))
    for k in spread(len(found), max(1, min(writes, budget // (9 * cells)))):
        r, df = found[k], frames[k]
        new = edited(df)
        frames_ = [df, new] if r.kind != "table" else [df, new, resized(new, k)]
        for frame in frames_:
            d = verify_both(rust, book, r.name, frame, found) or write_both(data, fresh, r.name, frame, found)
            if d:
                return d
    return None


def one(f: pathlib.Path, opts: Opts) -> str | None:
    try:
        return None if f.name in KNOWN else compare(f, write=opts.write, writes=opts.writes, budget=opts.budget)
    except Exception as e:
        where = traceback.extract_tb(e.__traceback__)[-1]
        return f"raised {type(e).__name__} at {pathlib.Path(where.filename).name}:{where.lineno}: {str(e)[:300]}"


def worker(n: int, tasks: Queue[pathlib.Path | None], done: Queue[tuple[int, str | None]], opts: Opts) -> None:
    """Process `n`: take files until `None`, tell what each gave."""
    while (f := tasks.get()) is not None:
        done.put((n, one(f, opts)))


@dataclass(frozen=True)
class Opts:
    """The options of a run."""

    write: bool
    writes: int
    budget: int
    timeout: float
    jobs: int


class Slot:
    """A process comparing one file at a time, the file it has and since when."""

    def __init__(self, ctx: SpawnContext, n: int, done: Queue[tuple[int, str | None]], opts: Opts) -> None:
        """Start process `n`, its results going to `done`."""
        self.tasks: Queue[pathlib.Path | None] = ctx.Queue()
        self.proc = ctx.Process(target=worker, args=(n, self.tasks, done, opts), daemon=True)
        self.proc.start()
        self.file: pathlib.Path | None = None
        self.since = 0.0

    def give(self, f: pathlib.Path | None) -> None:
        """Hand it a file (`None`: stop)."""
        self.file, self.since = f, time.time()
        self.tasks.put(f)


def run(files: list[pathlib.Path], opts: Opts) -> tuple[int, int]:
    """Compare the files with `opts.jobs` processes; (files that differ, files stopped).

    A file over `opts.timeout` seconds is stopped (its process killed and replaced) and
    counted. Prints what differs as it comes, and every 60 s how far the run is and which
    files take long.
    """
    ctx = multiprocessing.get_context("spawn")
    done: Queue[tuple[int, str | None]] = ctx.Queue()
    todo = list(reversed(files))
    slots = [Slot(ctx, n, done, opts) for n in range(min(opts.jobs, len(files)))]
    bad = slow = finished = 0
    start = last = time.time()

    def finish(f: pathlib.Path, d: str | None) -> None:
        nonlocal bad, finished
        finished += 1
        if d:
            bad += 1
            if bad <= 60:
                print(f"{f.relative_to(ROOT)}: {d}", flush=True)

    try:
        for slot in slots:
            slot.give(todo.pop())
        while finished < len(files):
            try:
                n, d = done.get(timeout=5)
            except queue.Empty:
                pass
            else:
                slot = slots[n]
                if slot.file is not None:
                    finish(slot.file, d)
                    slot.file = None
                    if todo:
                        slot.give(todo.pop())
            now = time.time()
            for n, slot in enumerate(slots):
                if slot.file is not None and now - slot.since > opts.timeout:
                    slot.proc.kill()
                    slot.proc.join()
                    slow += 1
                    finished += 1
                    print(f"{slot.file.relative_to(ROOT)}: timeout after {opts.timeout:.0f} s", flush=True)
                    slots[n] = Slot(ctx, n, done, opts)
                    if todo:
                        slots[n].give(todo.pop())
            if now - last >= 60:
                last = now
                busy = sorted((s for s in slots if s.file is not None), key=lambda s: s.since)[:3]
                late = ", ".join(f"{s.file.name} {now - s.since:.0f} s" for s in busy if s.file is not None)
                print(f"... {finished}/{len(files)} files, {bad} differ, {slow} timeouts, {now - start:.0f} s; {late}",
                      flush=True)  # fmt: skip
        for slot in slots:
            slot.give(None)
        for slot in slots:
            slot.proc.join(timeout=10)
    finally:
        # Stopped from outside too (SIGTERM, Ctrl-C): no process is left behind.
        for slot in slots:
            slot.proc.kill()
    return bad, slow


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    opts = Opts(
        write="--no-write" not in sys.argv,
        writes=int(flags.get("writes", "20")),
        budget=int(flags.get("budget", "1000000")),
        timeout=float(flags.get("timeout", "900")),
        jobs=int(flags.get("jobs", str(os.cpu_count() or 1))),
    )
    limit = int(args[0]) if args else 10**9
    pattern = args[1] if len(args) > 1 else "src-*/**/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    start = time.time()
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    bad, slow = run(files, opts)
    print(f"{len(files)} files, {bad} differ, {slow} timeouts, {time.time() - start:.0f} s", flush=True)
    return 1 if bad or slow else 0


if __name__ == "__main__":
    raise SystemExit(main())
