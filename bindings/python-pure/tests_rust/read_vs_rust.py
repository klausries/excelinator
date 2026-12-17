# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every workbook of the corpus through both `read`s: the dict of `_xlcells.read` and of `compat.read`, key by key.

Runs in the root environment (xlcells installed):
`uv run python bindings/python-pure/tests_rust/read_vs_rust.py [limit] [glob]`.
"""

import math
import pathlib
import sys
import time

from xlcells import _xlcells

from xlframes.xlsx import compat

ROOT = pathlib.Path(__file__).resolve().parents[3]
REFUSED: list[str] = []


def same(a: object, b: object) -> bool:
    if isinstance(a, float) and isinstance(b, float):
        return a == b or (math.isnan(a) and math.isnan(b))
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return type(a) is type(b) and len(a) == len(b) and all(same(x, y) for x, y in zip(a, b, strict=True))
    if isinstance(a, (bytes, bytearray)) and isinstance(b, (bytes, bytearray)):
        return bytes(a) == bytes(b)
    return type(a) is type(b) and a == b


def first_difference(a: object, b: object, path: str = "") -> str:
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)) and type(a) is type(b):
        for i, (x, y) in enumerate(zip(a, b, strict=False)):
            if not same(x, y):
                return first_difference(x, y, f"{path}[{i}]")
        return f"{path}: length {len(a)} != {len(b)}"
    return f"{path}: python {a!r:.300} rust {b!r:.300}"


def compare(path: pathlib.Path) -> str | None:
    data = path.read_bytes()
    try:
        want = _xlcells.read(data)
    except Exception as e:
        try:
            compat.read(data)
        except ValueError:
            REFUSED.append(f"{path.name}: {str(e)[:80]}")
            return None
        return f"rust refuses ({e}), python reads"
    try:
        got = compat.read(data)
    except Exception as e:
        return f"python refuses: {type(e).__name__}: {e}"
    if set(got) != set(want):
        return f"keys: {sorted(set(got) ^ set(want))}"
    for key in want:
        if not same(got[key], want[key]):
            return f"{key}{first_difference(got[key], want[key])}"
    return None


def main() -> int:
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "*/**/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    bad = 0
    start = time.time()
    for f in files:
        d = compare(f)
        if d:
            bad += 1
            if bad <= 25:
                print(f"{f.relative_to(ROOT)}: {d}")
    print(f"{len(files)} files, {bad} differ, {len(REFUSED)} refused by both, {time.time() - start:.0f} s")
    for r in REFUSED:
        print(f"  refused by both: {r}")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
