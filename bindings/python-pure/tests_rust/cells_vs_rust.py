# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every workbook of the corpus through both readers: the same cells, column by column.

Runs in the root environment (xlcells installed):
`uv run python bindings/python-pure/tests_rust/cells_vs_rust.py [limit] [glob]`.
"""

import math
import pathlib
import sys
import time
from typing import Any

from xlcells import _xlcells

from xlframes.model._style import to_spec
from xlframes.xlsx import Book, WorkbookError, read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
#: Files the two sides take differently on purpose, with the reason.
KNOWN = {
    "poc-shared-strings.xlsx": (
        "the Rust binding refuses more than 4 GiB of cell text in one table; Python shares the strings"
    ),
}
COLUMNS = ("sheet", "row", "col", "kind", "num", "text", "formula", "style", "float_text", "array_ref")


def _same(a: object, b: object) -> bool:
    if isinstance(a, float) and isinstance(b, float):
        return a == b or (math.isnan(a) and math.isnan(b))
    return a == b


def compare_parts(got: Book, want: dict[str, Any]) -> list[str]:
    """Styles, named styles and the parts of the sheets besides the cells."""
    out: list[str] = []
    specs = [to_spec(x) for x in got.styles]
    if specs != want["style_spec"]:
        i = next(i for i, (a, b) in enumerate(zip([*specs, ""], [*want["style_spec"], ""], strict=False)) if a != b)
        out.append(f"style {i}: {specs[i : i + 1]!r} != {want['style_spec'][i : i + 1]!r}")
    named = [
        (
            n.name,
            to_spec(n.style),
            -1 if n.builtin_id is None else n.builtin_id,
            n.hidden,
            n.custom_builtin,
            -1 if n.i_level is None else n.i_level,
        )
        for n in got.named_styles
    ]
    if named != [tuple(x) for x in want["named_styles"]]:
        out.append(f"named styles {named[:2]} != {want['named_styles'][:2]}")
    rows = [
        (
            i,
            r.row,
            r.height,
            r.custom_height,
            r.hidden,
            r.outline_level,
            r.collapsed,
            r.style,
            r.custom_format,
            r.thick_top,
            r.thick_bot,
            r.phonetic,
        )
        for i, sh in enumerate(got.sheets)
        for r in sh.rows
    ]
    if rows != [tuple(x) for x in want["rows"]]:
        out.append("rows")
    cols = [
        (
            i,
            k.first,
            k.last,
            k.width,
            k.custom_width,
            k.hidden,
            k.best_fit,
            k.outline_level,
            k.collapsed,
            k.style,
            k.phonetic,
        )
        for i, sh in enumerate(got.sheets)
        for k in sh.columns
    ]
    if cols != [tuple(x) for x in want["columns"]]:
        out.append(f"columns {cols[:2]} != {want['columns'][:2]}")
    cf = [
        (i, f.sqref, [([*r.attrs], r.inner, r.dxf) for r in f.rules])
        for i, sh in enumerate(got.sheets)
        for f in sh.cond_formats
    ]
    theirs = [
        (s, q, [([tuple(a) for a in attrs], inner, dxf) for attrs, inner, dxf in rules])
        for s, q, rules in want["cond_formats"]
    ]
    if cf != theirs:
        out.append(f"cond formats {cf[:1]} != {theirs[:1]}")
    tables = [(i, x) for i, sh in enumerate(got.sheets) for x in sh.tables]
    if tables != [tuple(x) for x in want["tables"]]:
        out.append("tables")
    merges = [(i, *m) for i, sh in enumerate(got.sheets) for m in sh.merges]
    if merges != [tuple(x) for x in want["merges"]]:
        out.append("merges")
    freeze = [(i, *sh.freeze) for i, sh in enumerate(got.sheets) if sh.freeze is not None]
    if freeze != [tuple(x) for x in want["freeze"]]:
        out.append("freeze")
    dims = [(i, *sh.dimension) for i, sh in enumerate(got.sheets) if sh.dimension is not None]
    if dims != [tuple(x) for x in want["dimensions"]]:
        out.append(f"dimensions {dims[:2]} != {want['dimensions'][:2]}")
    names = [(n.name, -1 if n.local_sheet is None else n.local_sheet, n.value, n.hidden) for n in got.defined_names]
    if names != [tuple(x) for x in want["defined_names"]]:
        out.append("defined names")
    return out


def compare(path: pathlib.Path) -> list[str]:
    """What differs between the two readers for one file (empty when nothing)."""
    data = path.read_bytes()
    rust_error = ""
    try:
        want = _xlcells.read(data)
    except Exception as e:
        want = None
        rust_error = str(e)
    try:
        got = read_book(data)
    except (WorkbookError, ValueError) as e:
        if want is None:
            return []
        return [f"python refuses: {e}"]
    if want is None:
        return [f"rust refuses ({rust_error}), python reads"]
    out: list[str] = []
    if [s.name for s in got.sheets] != want["sheet_names"]:
        out.append(f"sheet names {[s.name for s in got.sheets]} != {want['sheet_names']}")
    if got.date1904 != want["date1904"]:
        out.append("date1904")
    if got.num_formats != want["num_format"]:
        out.append(f"num formats {got.num_formats[:5]} != {want['num_format'][:5]}")
    out.extend(compare_parts(got, want))
    c = got.cells
    if len(c.row) != len(want["row"]):
        out.append(f"{len(c.row)} cells != {len(want['row'])}")
        return out
    for name in COLUMNS:
        mine = getattr(c, name)
        theirs = want[name]
        if name == "array_ref":
            theirs = [None if v == "" else v for v in theirs]
        if name == "float_text":
            theirs = [bool(v) for v in theirs]
        for i, (a, b) in enumerate(zip(mine, theirs, strict=True)):
            if not _same(a, b):
                out.append(f"{name} at cell {i} ({c.sheet[i]}!{c.row[i]},{c.col[i]}): {a!r} != {b!r}")
                break
    rich = dict(want["rich"])
    mine_rich = {i: x for i, x in enumerate(c.rich) if x is not None}
    if rich != mine_rich:
        diff = sorted(set(rich.items()) ^ set(mine_rich.items()))[:1]
        out.append(f"rich {diff}")
    iso = dict(want["iso"])
    mine_iso = {i: x for i, x in enumerate(c.iso) if x}
    if iso != mine_iso:
        out.append("iso")
    return out


def main() -> int:
    """Compare; print the differences; exit 1 if there are any."""
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "*/**/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    bad = 0
    start = time.time()
    for f in files:
        diffs = [] if f.name in KNOWN else compare(f)
        if diffs:
            bad += 1
            if bad <= 30:
                print(f"{f.relative_to(ROOT)}: {'; '.join(diffs[:3])}")
    print(f"{len(files)} files, {bad} differ, {time.time() - start:.0f} s")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
