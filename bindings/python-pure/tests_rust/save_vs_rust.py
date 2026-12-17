# SPDX-License-Identifier: MIT OR Apache-2.0
"""Saving onto the original, both ways: the same edits give the same parts, character for character.

The Rust side saves through the openpyxl facade of xlcells; xlframes through its own writer.
Runs in the root environment: `uv run python bindings/python-pure/tests_rust/save_vs_rust.py [limit] [glob]`.
"""

import io
import pathlib
import sys
import time
import zipfile

import xlcells.openpyxl as xo
from xlcells.openpyxl.styles import Font

from xlframes.formula import col_name
from xlframes.model._style import to_spec
from xlframes.xlsx import KIND_NUMBER, KIND_TEXT, read_book
from xlframes.xlsx._write import SaveError, update_bytes

ROOT = pathlib.Path(__file__).resolve().parents[3]


SKIPPED: list[str] = []
KEPT: list[str] = []
ANEW: list[str] = []


def parts(data: bytes) -> dict[str, bytes]:
    z = zipfile.ZipFile(io.BytesIO(data))
    return {i.filename.lower().replace("\\", "/"): z.read(i) for i in z.infolist() if not i.is_dir()}


def facade_alone(data: bytes) -> set[str]:
    """The parts the facade writes differently even without an edit (its own model, not saving)."""
    out = io.BytesIO()
    xo.load_workbook(io.BytesIO(data)).save(out)
    a, b = parts(data), parts(out.getvalue())
    return {k for k in set(a) | set(b) if a.get(k) != b.get(k)}


def compare(path: pathlib.Path) -> str | None:
    data = path.read_bytes()
    try:
        book = read_book(data)
        wb = xo.load_workbook(io.BytesIO(data))
    except Exception:
        return None
    c = book.cells
    # What the facade does besides saving: empty text is an empty cell; a cell given a value
    # takes the first format equal to its own; a number set loses its ISO spelling.
    for i in range(len(c.row)):
        if c.kind[i] == KIND_TEXT and c.text[i] == "" and c.formula[i] is None:
            c.kind[i], c.text[i], c.rich[i] = 0, None, None
    edits: list[tuple[int, int, int, object]] = []
    num = next((i for i in range(len(c.row)) if c.kind[i] == KIND_NUMBER and c.formula[i] is None), None)
    txt = next((i for i in range(len(c.row)) if c.kind[i] == KIND_TEXT and c.formula[i] is None), None)
    if num is not None:
        edits.append((c.sheet[num], c.row[num], c.col[num], c.num[num] + 1.5))
        c.num[num] += 1.5
        c.float_text[num] = False
        c.iso[num] = 0
    if txt is not None:
        edits.append((c.sheet[txt], c.row[txt], c.col[txt], "geändert & <neu>"))
        c.text[txt] = "geändert & <neu>"
        c.rich[txt] = None
    for i in (num, txt):
        if i is not None:
            c.style[i] = book.styles.index(book.styles[c.style[i]])
    if not edits:
        return None
    for s, r, k, v in edits:
        wb[book.sheets[s].name][f"{col_name(k + 1)}{r + 1}"] = v
    # A new format: the first edited cell made bold (the facade's Font replaces the whole font).
    s0, r0, k0, _ = edits[0]
    wb[book.sheets[s0].name][f"{col_name(k0 + 1)}{r0 + 1}"].font = Font(bold=True)
    out = io.BytesIO()
    try:
        wb.save(out)
    except Exception as e:
        return f"rust facade refuses: {e}"
    # The formats the Rust side appended, appended the same way here.
    try:
        theirs = read_book(out.getvalue())
    except Exception as e:
        return f"python cannot read the facade's file: {e}"
    book.styles.extend(theirs.styles[len(book.styles) :])
    at = {(theirs.cells.sheet[i], theirs.cells.row[i], theirs.cells.col[i]): theirs.cells.style[i]
          for i in range(len(theirs.cells.row))}  # fmt: skip
    first = next(i for i in range(len(c.row)) if (c.sheet[i], c.row[i], c.col[i]) == (s0, r0, k0))
    c.style[first] = at[(s0, r0, k0)]
    try:
        mine = update_bytes(data, book)
    except SaveError as e:
        return f"python refuses: {e}"
    if any(b"<x:worksheet" in v for v in parts(data).values()):
        # The Rust side writes a file with prefixed sheets anew; xlframes keeps it and puts the
        # new cell data in with its namespace. What counts is that it reads back as intended.
        def values(b: object) -> dict[tuple[int, int, int], tuple[int, float, str | None]]:
            cc = b.cells  # type: ignore[attr-defined]
            return {(cc.sheet[i], cc.row[i], cc.col[i]): (cc.kind[i], cc.num[i], cc.text[i])
                    for i in range(len(cc.row)) if cc.kind[i] != 0}  # fmt: skip

        if values(read_book(mine)) != values(book):
            return "prefixed sheet: the saved cells read back differently"
        KEPT.append(path.name)
        return None
    a, b = parts(mine), parts(out.getvalue())
    if b.get("xl/workbook.xml") != parts(data).get("xl/workbook.xml") and a.get("xl/workbook.xml") == parts(data).get(
        "xl/workbook.xml"
    ):
        # The Rust side wrote this file anew; xlframes kept it. Both must read back alike.
        again, rust = read_book(mine), read_book(out.getvalue())

        def cells(b: object) -> dict[tuple[int, int, int], tuple[object, ...]]:
            cc, st = b.cells, b.styles  # type: ignore[attr-defined]
            return {(cc.sheet[i], cc.row[i], cc.col[i]): (cc.kind[i], cc.num[i], cc.text[i], cc.formula[i],
                                                           to_spec(st[cc.style[i]]))
                    for i in range(len(cc.row)) if cc.kind[i] != 0}  # fmt: skip

        if cells(again) != cells(rust):
            return "written anew by Rust: the cells read back differently"
        ANEW.append(path.name)
        return None
    own = facade_alone(data) - {"docprops/core.xml"}
    for k in own:
        SKIPPED.append(f"{path.name}:{k}")
        a.pop(k, None)
        b.pop(k, None)
    # The facade sets the time of the change (as openpyxl does); that is not part of saving.
    a.pop("docprops/core.xml", None)
    added = any(k.startswith("docprops/") and k not in parts(data) for k in b)
    b.pop("docprops/core.xml", None)
    if added:
        # The facade adds document properties the file lacks, and so writes the content types anew.
        a.pop("[content_types].xml", None)
        b.pop("[content_types].xml", None)
    for name in sorted(set(a) | set(b)):
        if a.get(name) != b.get(name):
            x, y = a.get(name, b""), b.get(name, b"")
            at = next((i for i in range(min(len(x), len(y))) if x[i] != y[i]), min(len(x), len(y)))
            return f"{name}: python {x[max(at - 60, 0) : at + 60]!r} rust {y[max(at - 60, 0) : at + 60]!r}"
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
    print(
        f"{len(files)} files, {bad} differ, {len(SKIPPED)} parts the facade rewrites on its own left out, "
        f"{len(KEPT)} with prefixed sheets kept and read back, {len(ANEW)} written anew by Rust read back alike, "
        f"{time.time() - start:.0f} s"
    )
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
