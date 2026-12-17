# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every workbook of a corpus glob recalculated by both engines: the same values, cell by cell.

Runs in the root environment (the Rust engine installed as `xlcells_engine`):
`uv run python bindings/python-pure/tests_rust/calc_vs_rust.py [limit] [glob]`, the glob under `corpus/`.

Both sides write `recalculation` as text: a line of what happened, then one line per formula
cell (`sheet!row,col`, the value, the reason where it was not calculated). Per file the cells
the Rust side computes are counted: computed by Python with the same value (good), with
another value (BAD), or not computed (not yet); the first differing lines are printed.
"""

import pathlib
import sys
import time
import traceback

from xlcells_engine import _engine

from xlframes.engine._calc import recalculation
from xlframes.engine._exec import run
from xlframes.xlsx import WorkbookError, read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
#: How many differing lines to show per file.
SHOWN = 3


def cells(text: str) -> tuple[str, dict[str, tuple[str, str]]]:
    """The summary line and, per cell, its value and reason (empty when computed)."""
    lines = text.splitlines()
    head = lines[0] if lines else ""
    out: dict[str, tuple[str, str]] = {}
    for line in lines[1:]:
        place, value, reason = [*line.split("\t", 2), "", ""][:3]
        out[place] = (value, reason)
    return head, out


def compare(path: pathlib.Path) -> tuple[int, int, int, int, list[str]] | str:
    """Good, bad, not yet, and Python computing what Rust does not, with the first differences.

    A text when the file could not be compared: why.
    """
    data = path.read_bytes()
    try:
        want = _engine.recalculation(data)
    except Exception as e:
        return f"rust refuses: {e}"
    try:
        got = recalculation(run, read_book(data))
    except WorkbookError as e:
        return f"python refuses: {e}"
    except Exception as e:
        where = traceback.extract_tb(e.__traceback__)[-1]
        return f"python fails: {type(e).__name__}: {e} ({pathlib.Path(where.filename).name}:{where.lineno})"
    want_head, theirs = cells(want)
    got_head, mine = cells(got)
    good = bad = not_yet = extra = 0
    shown: list[str] = []
    for place, (value, reason) in theirs.items():
        my_value, my_reason = mine.get(place, ("missing", "missing"))
        if reason:
            if not my_reason:
                extra += 1
            continue
        if my_reason:
            not_yet += 1
            if len(shown) < SHOWN:
                shown.append(f"not yet {place}: rust {value}; python {my_value} ({my_reason})")
        elif my_value == value:
            good += 1
        else:
            bad += 1
            shown.insert(0, f"BAD {place}: rust {value}; python {my_value}")
    if set(mine) != set(theirs):
        shown.insert(0, f"cells differ: {len(mine)} python, {len(theirs)} rust")
    if want_head != got_head and shown:
        shown.append(f"rust   {want_head}")
        shown.append(f"python {got_head}")
    return good, bad, not_yet, extra, shown[: SHOWN + 2]


def main() -> int:
    """Compare; print per file and the totals; exit 1 if any value differs."""
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "src-rust_xlsxwriter/tests/input/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    totals = [0, 0, 0, 0]
    failed = 0
    start = time.time()
    for f in files:
        result = compare(f)
        if isinstance(result, str):
            failed += 1
            print(f"{f.relative_to(ROOT)}: {result[:300]}")
            continue
        good, bad, not_yet, extra, shown = result
        for k, n in enumerate((good, bad, not_yet, extra)):
            totals[k] += n
        if bad or not_yet or extra or shown:
            print(f"{f.relative_to(ROOT)}: good {good} BAD {bad} not yet {not_yet} python only {extra}")
            for line in shown:
                print(f"    {line[:300]}")
    good, bad, not_yet, extra = totals
    print(
        f"{len(files)} files ({failed} not compared): good {good}, BAD {bad}, not yet {not_yet}, "
        f"python only {extra}; {time.time() - start:.0f} s"
    )
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
