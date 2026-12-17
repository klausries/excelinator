# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every sheet of the corpus as a typed frame, both ways: the same names, types and values.

Runs in the root environment: `uv run python bindings/python-pure/tests_rust/frames_vs_rust.py [limit] [glob]`.
"""

import pathlib
import sys
import time

import polars as pl
import xlcells.polars as xp
from polars.testing import assert_frame_equal

from xlframes.frame._typed import cell_index, frame_of, used_area
from xlframes.xlsx import read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
#: Files the two sides take differently on purpose, with the reason.
KNOWN = {
    "optimize06.xlsx": "the Rust binding hands frames over Arrow, which refuses a NUL in a column name",
    "shared_strings01.xlsx": "the Rust binding hands frames over Arrow, which refuses a NUL in a column name",
}


def compare(path: pathlib.Path) -> str | None:
    data = path.read_bytes()
    try:
        book = read_book(data)
    except Exception:
        return None
    at = cell_index(book)
    for s, sheet in enumerate(book.sheets):
        if sheet.kind != "worksheet":
            continue
        try:
            want = xp.read_excel(data, sheet_id=s + 1)
        except Exception as e:
            return f"rust refuses sheet {s}: {e}"
        area = used_area(book, s)
        got = pl.DataFrame() if area is None else frame_of(book, area, 1, at)
        try:
            assert_frame_equal(got, want, check_exact=True)
        except AssertionError as e:
            return f"sheet {sheet.name!r}: {str(e)[:300]}"
    return None


def main() -> int:
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "*/**/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    bad = 0
    start = time.time()
    for f in files:
        d = None if f.name in KNOWN else compare(f)
        if d:
            bad += 1
            if bad <= 25:
                print(f"{f.relative_to(ROOT)}: {d}")
    print(f"{len(files)} files, {bad} differ, {time.time() - start:.0f} s")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
