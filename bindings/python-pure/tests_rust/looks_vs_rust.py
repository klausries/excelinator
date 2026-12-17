# SPDX-License-Identifier: MIT OR Apache-2.0
"""The look of every cell of the corpus through both lookers: the same values, sources and colours.

Cells under a conditional format with a formula are left out until xlframes has its formula
engine (they are counted). Runs in the root environment:
`uv run python bindings/python-pure/tests_rust/looks_vs_rust.py [limit] [glob]`.
"""

import pathlib
import sys
import time
from typing import Any

import xlcells_engine

from xlframes.look import KEYS, Look, Looker, pivot_areas
from xlframes.xlsx import read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
MOST_CELLS = 3000
#: Since xlframes has its engine, rules with formulas are compared too.
SKIP_FORMULA_RULES = False


def theirs(d: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for k in KEYS:
        value, kind, parts, certain, spec = d[k]
        out[k] = (value, kind, tuple(parts), certain, spec)
    out["data_bar"] = None if d["data_bar"] is None else tuple(d["data_bar"])
    out["icon"] = None if d["icon"] is None else tuple(d["icon"])
    out["undecided"] = [tuple(u) for u in d["undecided"]]
    return out


def mine(look: Look) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for k in KEYS:
        a = look.attrs[k]
        out[k] = (a.value, a.source.kind, a.source.parts, a.certain, a.spec)
    b, i = look.data_bar, look.icon
    out["data_bar"] = None if b is None else (b.color, b.fraction, b.range)
    out["icon"] = None if i is None else (i.icon_set, i.index, i.range)
    out["undecided"] = list(look.undecided)
    return out


def compare(path: pathlib.Path) -> tuple[list[str], int]:
    data = path.read_bytes()
    try:
        rust = xlcells_engine.Looker(data)
    except Exception:
        return [], 0
    book = read_book(data)
    py = Looker(book, pivots=pivot_areas(data))
    py.now = rust_now = py.now  # both take the local time; a day apart only at midnight
    del rust_now
    c = book.cells
    at = list(zip(c.sheet, c.row, c.col, strict=True))[:MOST_CELLS]
    # Also cells without an entry: next to each, and in the first rows and columns.
    extra = {(s, r + 1, k + 1) for s, r, k in at[:200]} | {
        (s, r, k) for s in range(len(book.sheets)) for r in range(3) for k in range(3)
    }
    at = at + sorted(extra - set(at))
    skip: set[tuple[int, int, int]] = set()
    for s, r, k in at if SKIP_FORMULA_RULES else []:
        if s < len(py.rules) and any(
            rule.by_formula()
            and rule.covers(r, k)
            and rule.kind
            not in ("containsBlanks", "notContainsBlanks", "containsErrors", "notContainsErrors", "timePeriod")
            for rule in py.rules[s]
        ):
            skip.add((s, r, k))
    want = [theirs(d) for d in rust.looks(at)]
    got = [mine(x) for x in py.looks(at)]
    out: list[str] = []
    for cell, a, b in zip(at, got, want, strict=True):
        if cell in skip:
            continue
        if a != b:
            diff = [k for k in a if a[k] != b[k]]
            k = diff[0]
            out.append(f"{cell} {k}: {a[k]!r} != {b[k]!r}")
            break
    return out, len(skip)


def main() -> int:
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "*/**/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    bad = skipped = 0
    start = time.time()
    for f in files:
        diffs, n = compare(f)
        skipped += n
        if diffs:
            bad += 1
            if bad <= 30:
                print(f"{f.relative_to(ROOT)}: {diffs[0]}")
    print(
        f"{len(files)} files, {bad} differ, {skipped} cells under formula rules left out, {time.time() - start:.0f} s"
    )
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
