# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every formula of the corpus through both parsers: same acceptance, same text, same moves.

Runs in the root environment (xlcells installed): `uv run python bindings/python-pure/tests_rust/formulas_vs_rust.py`.
"""

import pathlib
import sys

from xlcells import _xlcells

from xlframes.formula import FormulaError, parse, shifted, to_text

ROOT = pathlib.Path(__file__).resolve().parents[3]


def main() -> int:
    """Compare; print the first differences; exit 1 if there are any."""
    seen: set[str] = set()
    files = sorted((ROOT / "corpus").glob("*/**/*.xlsx"))
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else len(files)
    bad = 0
    for f in files[:limit]:
        try:
            t = _xlcells.read(f.read_bytes())
        except Exception:
            continue
        for formula in t["formula"]:
            if formula is None or formula in seen:
                continue
            seen.add(formula)
            for dr, dc in ((0, 0), (1, 0), (-3, 2), (5, -1)):
                want = _xlcells.translate_formula(formula, dr, dc)
                try:
                    got: str | None = to_text(shifted(parse(formula), dr, dc))
                except FormulaError:
                    got = None
                if got != want:
                    bad += 1
                    if bad <= 20:
                        print(f"{f.name}: {formula!r} ({dr},{dc}): rust {want!r} python {got!r}")
    print(f"{len(seen)} formulas, {bad} differences")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
