# SPDX-License-Identifier: MIT OR Apache-2.0
"""Both writers fed the same calls: `_xlcells.Writer` and `compat.Writer` must make the same parts.

Each corpus file is read with `_xlcells.read`, and everything it holds is replayed into both
writers the way the openpyxl facade of xlcells does it (`Workbook.to_bytes`). Then `to_bytes()`
and `to_bytes_onto(original)` are compared part by part (the zip container may differ, the
parts must not). Variants: unchanged; a few cells edited with a new format; the structure
changed (a sheet renamed, one added with links, notes, rules and a validation, one removed);
the parts of the first sheet changed (links, validations, rules with new formats, merges,
columns, frozen panes, elements kept as XML, pictures, notes) with the workbook's settings,
names and document properties.

Runs in the root environment: `uv run python bindings/python-pure/tests_rust/writer_vs_rust.py [limit] [glob]`.
"""

import io
import pathlib
import sys
import time
import zipfile
from collections.abc import Callable
from typing import Any

from xlcells import _xlcells

from xlframes.xlsx import compat

ROOT = pathlib.Path(__file__).resolve().parents[3]
COUNTS: dict[str, int] = {}


def parts(data: bytes) -> dict[str, bytes]:
    z = zipfile.ZipFile(io.BytesIO(data))
    return {i.filename.lower().replace("\\", "/"): z.read(i) for i in z.infolist() if not i.is_dir()}


def replay(w: Any, t: dict[str, Any], edit: str) -> None:  # noqa: ANN401 - either writer
    w.set_date1904(t["date1904"])
    w.set_styles(t["style_spec"])
    if t["named_styles"]:
        w.set_named_styles([(n, spec, b, h) for n, spec, b, h, _c, _l in t["named_styles"]])
    names = list(t["sheet_names"])
    order = list(range(len(names)))
    if edit == "struct":
        if len(names) > 1 and t["sheet_kind"][-1] == 0:
            order = order[:-1]  # the last sheet goes
        names[0] = names[0][:20] + " (neu)"
    index = {o: j for j, o in enumerate(order)}
    for j, o in enumerate(order):
        w.add_sheet(names[o])
        if t["sheet_kind"][o]:
            w.set_sheet_kind(j, t["sheet_kind"][o])
        w.set_sheet_origin(j, o)
    rich = dict(t["rich"])
    iso = dict(t["iso"])
    edited = set()
    if edit in ("edit", "struct"):
        num = next((i for i, k in enumerate(t["kind"]) if k == 1 and not t["formula"][i]), None)
        txt = next((i for i, k in enumerate(t["kind"]) if k == 2 and not t["formula"][i]), None)
        edited = {i for i in (num, txt) if i is not None}
    bold = None
    for i, s in enumerate(t["sheet"]):
        if s not in index:
            continue
        args = [index[s], t["row"][i], t["col"][i], t["kind"][i], t["num"][i], t["text"][i], t["formula"][i],
                t["style"][i], t["array_ref"][i], t["float_text"][i], rich.get(i), iso.get(i, 0)]  # fmt: skip
        if i in edited:
            if bold is None:
                bold = w.add_style_spec(t["style_spec"][t["style"][i]] + "\x1fb=1")
            args[7] = bold
            if args[3] == 1:
                args[4] += 1.5
                args[9], args[11] = False, 0
            else:
                args[5], args[10] = "geändert & <neu>", None
        w.write(*args)
    for s, r1, c1, r2, c2 in t["merges"]:
        if s in index:
            w.merge(index[s], r1, r2, c1, c2)
    for s, *rest in t["columns"]:
        if s in index:
            w.set_columns(index[s], *rest)
    for s, *rest in t["rows"]:
        if s in index:
            w.set_row(index[s], *rest)
    for s, ref in t["auto_filter"]:
        if s in index:
            w.set_auto_filter(index[s], ref)
    for s, attrs, f1, f2 in t["validations"]:
        if s in index:
            w.add_validation(index[s], attrs, f1, f2)
    dropped = False
    for s, start, end, size, picture, chart in t["drawings"]:
        if edit == "parts" and s == 0 and not dropped:
            dropped = True  # the first picture or chart of the first sheet goes
            continue
        if s in index:
            w.add_drawing(index[s], start, end, size, picture, chart)
    for s, where, author, text in t["comments"]:
        if s in index:
            w.add_comment(index[s], where, author, text)
    for s, xml in t["tables"]:
        if s in index:
            w.add_table(index[s], xml)
    for s, sqref, rules in t["cond_formats"]:
        if s in index:
            w.add_cond_format(index[s], sqref, rules)
    for s, cell, target, location, tooltip, display in t["hyperlinks"]:
        if s in index:
            w.add_hyperlink(index[s], cell, target, location, tooltip, display)
    for s, rows, cols in t["freeze"]:
        if s in index:
            w.set_freeze(index[s], rows, cols)
    for s, name, xml in t["extra"]:
        if s in index:
            w.set_sheet_xml(index[s], name, xml)
    for name, local, value, hidden in t["defined_names"]:
        if local < 0:
            w.add_defined_name(name, value, None, hidden)
        elif local in index:
            w.add_defined_name(name, value, index[local], hidden)
    for name, xml in t["workbook_extra"]:
        w.set_workbook_xml(name, xml)
    for kind, xml in t["properties"]:
        w.set_properties_xml(kind, xml)
    if edit == "parts":
        change_parts(w, t)
    if edit == "struct":
        j = w.add_sheet("Neu")
        w.write(j, 0, 0, 2, 0.0, "neu")
        w.write(j, 1, 1, 1, 2.5, None, 'A1&"x"', 0)
        w.add_comment(j, "B2", "Klaus", "eine Notiz")
        w.add_hyperlink(j, "A1", "https://example.org/?a=1&b=2", None, "Tipp", None)
        w.add_hyperlink(j, "A2", None, "'Neu'!B2", None, "dort")
        w.add_validation(j, [("type", "list"), ("sqref", "C1:C5")], '"a,b"', None)
        w.add_cond_format(j, "A1:B5", [([("type", "cellIs"), ("priority", "1"), ("operator", "greaterThan")],
                                         "<formula>1</formula>", "<font><b/></font>")])  # fmt: skip
        w.set_freeze(j, 1, 0)
        w.add_defined_name("Neu_Name", "'Neu'!$A$1", None, False)  # noqa: FBT003
        if t["comments"]:
            s0 = t["comments"][0][0]
            if s0 in index:
                w.add_comment(index[s0], "Z99", "Klaus", "noch eine")


def change_parts(w: Any, t: dict[str, Any]) -> None:  # noqa: ANN401 - either writer
    """Change what the first sheet holds besides cells, and the workbook's settings."""
    if not t["sheet_kind"] or t["sheet_kind"][0] != 0:
        return
    w.add_hyperlink(0, "XFA1", "https://parts.example/")
    w.add_validation(0, [("type", "whole"), ("sqref", "XFA2")], "1", "9")
    w.add_cond_format(0, "XFA3", [([("type", "expression"), ("priority", "99")], "<formula>TRUE</formula>",
                                   '<fill><patternFill><bgColor rgb="FF00FF00"/></patternFill></fill>')])  # fmt: skip
    w.merge(0, 1048570, 1048571, 0, 1)
    w.set_columns(0, 16380, 16380, 5.5)
    w.set_freeze(0, 2, 0)
    w.set_sheet_xml(0, "printOptions", '<printOptions gridLines="1"/>')
    w.set_auto_filter(0, "XFB1:XFB9")
    w.add_comment(0, "XFC1", "Parts", "a note")
    w.set_workbook_xml("calcPr", '<calcPr calcId="191029"/>')
    w.add_defined_name("PartsName", "'x'!$A$1", 0, False)  # noqa: FBT003 - the extension's positional flag
    w.set_properties_xml("custom", '<Properties xmlns="urn:custom"><property name="x"/></Properties>')


def outcome(f: Callable[[], Any]) -> tuple[str, Any]:
    try:
        return "ok", f()
    except Exception as e:
        return "error", f"{type(e).__name__}: {e}"


def diff_parts(mine: bytes, theirs: bytes) -> str | None:
    a, b = parts(mine), parts(theirs)
    for name in sorted(set(a) | set(b)):
        if a.get(name) != b.get(name):
            if name not in a or name not in b:
                return f"{name}: only in {'python' if name in a else 'rust'}"
            x, y = a[name], b[name]
            at = next((i for i in range(min(len(x), len(y))) if x[i] != y[i]), min(len(x), len(y)))
            return f"{name}: python {x[max(at - 80, 0) : at + 80]!r} rust {y[max(at - 80, 0) : at + 80]!r}"
    return None


def compare(path: pathlib.Path, edit: str) -> str | None:
    data = path.read_bytes()
    try:
        t = _xlcells.read(data)
    except Exception:
        return None
    rust, mine = _xlcells.Writer(), compat.Writer()
    r1 = outcome(lambda: replay(rust, t, edit))
    m1 = outcome(lambda: replay(mine, t, edit))
    if r1[0] != m1[0]:
        return f"replay: rust {r1} python {m1}"
    if r1[0] == "error":
        return None
    for what, rf, mf in (
        ("to_bytes", rust.to_bytes, mine.to_bytes),
        ("to_bytes_onto", lambda: rust.to_bytes_onto(data), lambda: mine.to_bytes_onto(data)),
    ):
        r, m = outcome(rf), outcome(mf)
        if r[0] != m[0]:
            return f"{what}: rust {r[0]} {str(r[1])[:200]} / python {m[0]} {str(m[1])[:200]}"
        COUNTS[f"{edit} {what} {r[0]}"] = COUNTS.get(f"{edit} {what} {r[0]}", 0) + 1
        if r[0] == "error":
            continue
        rb, mb = (r[1], m[1]) if what == "to_bytes" else (r[1][0], m[1][0])
        if what == "to_bytes_onto":
            if r[1][1] != m[1][1]:
                return f"{what}: kept rust {r[1][1]} python {m[1][1]}"
            COUNTS[f"{edit} kept {r[1][1]}"] = COUNTS.get(f"{edit} kept {r[1][1]}", 0) + 1
        d = diff_parts(mb, rb)
        if d:
            return f"{what}: {d}"
    return None


def main() -> int:
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "*/**/*.xlsx"
    edits = sys.argv[3].split(",") if len(sys.argv) > 3 else ["same", "edit", "struct", "parts"]
    files = sorted((ROOT / "corpus").glob(pattern))[:limit]
    bad = 0
    start = time.time()
    for f in files:
        for edit in edits:
            d = compare(f, edit)
            if d:
                bad += 1
                if bad <= 25:
                    print(f"{f.relative_to(ROOT)} [{edit}]: {d}")
                break
    print(f"{len(files)} files, {bad} differ, {time.time() - start:.0f} s")
    print(", ".join(f"{k}: {v}" for k, v in sorted(COUNTS.items())))
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
