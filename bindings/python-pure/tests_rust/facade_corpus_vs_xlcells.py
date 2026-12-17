# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: SLF001 - what both facades read is compared, their private state included
"""The corpus through both openpyxl facades: `xlframes.openpyxl` and `xlcells.openpyxl`.

For every file: what is read (cells with values, types and formats, merged ranges, dimensions,
views, names, validations, conditional formats, tables, comments, links, pictures, charts) must
be the same; the same edits saved by both must give the same parts (`docProps/core.xml`
carries the time of saving and is left out); `wb.calculate()` must report the same and give
the same values; `data_only=True` and `read_only=True` must read the same.

Runs in the root environment, from the root of the repository:

    uv run python bindings/python-pure/tests_rust/facade_corpus_vs_xlcells.py [limit] [glob] [workers]
"""

import collections
import io
import itertools
import multiprocessing
import os
import pathlib
import signal
import sys
import time
import traceback
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[3]
SECONDS = int(os.environ.get("FACADE_SECONDS", "240"))


class Timeout(Exception):  # noqa: N818 - a signal, not an error of the file
    """The file took longer than `SECONDS`."""


def _alarm(_signum: int, _frame: object) -> None:
    raise Timeout


def parts(data: bytes) -> dict[str, bytes]:
    z = zipfile.ZipFile(io.BytesIO(data))
    return {i.filename.lower().replace("\\", "/"): z.read(i) for i in z.infolist() if not i.is_dir()}


def xml(obj: object) -> object:
    f = getattr(obj, "_xml", None)
    return f() if f is not None else repr(obj)


def value(v: object) -> object:
    return (type(v).__name__, repr(v))


def snapshot(wb: object) -> dict[str, object]:
    out: dict[str, object] = {
        "sheetnames": wb.sheetnames,
        "epoch": wb.epoch,
        "active": wb._active,
        "names": sorted((n, d.attr_text, d.hidden) for n, d in wb.defined_names.items()),
        "named_styles": wb.named_styles,
        "props": (wb.properties.creator, wb.properties.title),  # created defaults to now
        "custom": [(p.name, repr(p.value)) for p in wb.custom_doc_props],
        "calc": xml(wb.calculation) if wb.calculation is not None else None,
        "security": xml(wb.security) if wb.security is not None else None,
        "views": [xml(v) for v in wb.views],
    }
    for ws in wb._sheets:
        cells = {}
        for (r, c), cell in sorted(ws._cells.items()):
            link = cell.hyperlink
            cells[(r, c)] = (
                value(cell._value), value(cell._cached), cell.data_type, cell.number_format, xml(cell.font),
                xml(cell.fill), xml(cell.border), xml(cell.alignment), xml(cell.protection), cell.style,
                cell.quotePrefix, cell.pivotButton, cell.has_style, cell.is_date,
                None if link is None else (link.ref, link.target, link.location, link.tooltip, link.display),
                None if cell.comment is None else (cell.comment.text, cell.comment.author),
            )  # fmt: skip
        out["sheet " + ws.title] = {
            "class": type(ws).__name__,
            "cells": cells,
            "dims": (ws.min_row, ws.max_row, ws.min_column, ws.max_column),
            "merged": [r.coord for r in ws.merged_cells.ranges],
            "cols": sorted(
                (k, d.width, d.hidden, d.outlineLevel, d.min, d.max, d.has_style)
                for k, d in ws.column_dimensions.items()
            ),
            "rows": sorted((k, d.ht, d.hidden, d.outlineLevel, d.has_style) for k, d in ws.row_dimensions.items()),
            "freeze": ws.freeze_panes,
            "print": (ws.print_area, ws.print_title_rows, ws.print_title_cols),
            "names": sorted((n, d.attr_text) for n, d in ws.defined_names.items()),
            "validations": [(dv.sqref, dv.type, dv.formula1, dv.formula2) for dv in ws.data_validations.dataValidation],
            "cf": [(str(cf.sqref), [r.type for r in cf.rules]) for cf in ws.conditional_formatting],
            "tables": sorted((n, t.ref) for n, t in ws.tables.items()),
            "filter": ws.auto_filter.ref,
            "images": [(i.anchor, i.width, i.height, i.format) for i in ws._images],
            "charts": [c.anchor for c in ws._charts],
            "extra": [(n, xml(o)) for n, o in ws._extra_objects()],
            "state": ws.sheet_state,
        }
    return out


def first_difference(a: object, b: object, where: str = "") -> str | None:
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b), key=repr):
            if k not in a or k not in b:
                return f"{where}/{k!r}: only in {'xlframes' if k in a else 'xlcells'}"
            d = first_difference(a[k], b[k], f"{where}/{k!r}")
            if d:
                return d
        return None
    if a != b:
        return f"{where}: xlframes {a!r} != xlcells {b!r}"[:600]
    return None


def edit_and_save(module: object, data: bytes) -> bytes:
    wb = module.load_workbook(io.BytesIO(data))
    ws = wb.worksheets[0]
    ws["A1"] = "changed & <new>"
    ws["B2"] = 12.5
    ws["B2"].font = module.Font(bold=True)
    ws["C3"].comment = None
    ws.append([1, "x", "=1+1", None, True])
    ws.column_dimensions["B"].width = 21.5
    ws.row_dimensions[3].height = 30
    ws.merge_cells("H20:I21")
    ws.freeze_panes = "B2"
    extra = wb.create_sheet("Extra")
    extra["A1"] = "=SUM(1,2)"
    extra.append(["a", 2.5, None, "=A1&B1"])
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def calc(module: object, data: bytes) -> tuple[object, object]:
    wb = module.load_workbook(io.BytesIO(data))
    report = wb.calculate()
    values = {(ws.title, k): value(c._cached) for ws in wb._sheets for k, c in ws._cells.items() if c.data_type == "f"}
    return report, values


def attempt(f: object) -> tuple[str, object]:
    try:
        return "ok", f()
    except Timeout:
        raise
    except Exception as e:
        return "error", f"{type(e).__name__}: {e}"[:300]


def outcome(result: tuple[str, object], done: str) -> object:
    return result[1] if result[0] == "error" else done


def compare(path_text: str) -> tuple[str, list[str]]:
    import xlcells.openpyxl as xo  # noqa: PLC0415 - in the worker

    import xlframes.openpyxl as xf  # noqa: PLC0415 - in the worker

    path = pathlib.Path(path_text)
    data = path.read_bytes()
    found: list[str] = []
    signal.signal(signal.SIGALRM, _alarm)
    signal.alarm(SECONDS)
    try:
        for mode in ({}, {"data_only": True}, {"rich_text": True}):
            a = attempt(lambda m=mode: snapshot(xf.load_workbook(io.BytesIO(data), **m)))
            b = attempt(lambda m=mode: snapshot(xo.load_workbook(io.BytesIO(data), **m)))
            if a[0] != b[0]:
                found.append(f"read {mode}: xlframes {outcome(a, 'reads')}, xlcells {outcome(b, 'reads')}")
                if mode == {}:
                    return "read-differs", found
                continue
            if a[0] == "error":
                return "both-refuse", [f"{a[1]} | {b[1]}"]
            d = first_difference(a[1], b[1])
            if d:
                found.append(f"read {mode}: {d}")
        ro = attempt(
            lambda: [
                list(itertools.islice(ws.values, 200))
                for ws in xf.load_workbook(io.BytesIO(data), read_only=True).worksheets
            ]
        )
        rr = attempt(
            lambda: [
                list(itertools.islice(ws.values, 200))
                for ws in xo.load_workbook(io.BytesIO(data), read_only=True).worksheets
            ]
        )
        if repr(ro) != repr(rr):
            found.append(f"read_only: {repr(ro)[:200]} != {repr(rr)[:200]}")
        sa = attempt(lambda: edit_and_save(xf, data))
        sb = attempt(lambda: edit_and_save(xo, data))
        if sa[0] != sb[0]:
            found.append(f"save: xlframes {outcome(sa, 'saves')}, xlcells {outcome(sb, 'saves')}")
        elif sa[0] == "ok":
            pa, pb = parts(sa[1]), parts(sb[1])
            pa.pop("docprops/core.xml", None)
            pb.pop("docprops/core.xml", None)
            diff = [k for k in sorted(set(pa) | set(pb)) if pa.get(k) != pb.get(k)]
            if diff:
                found.append(f"save: parts differ {diff[:6]}")
        signal.alarm(SECONDS)
        ca = attempt(lambda: calc(xf, data))
        cb = attempt(lambda: calc(xo, data))
        if ca[0] != cb[0]:
            found.append(f"calculate: xlframes {outcome(ca, 'calculates')}, xlcells {outcome(cb, 'calculates')}")
        elif ca[0] == "ok":
            d = first_difference(ca[1][0], cb[1][0], "report")
            if d:
                found.append(f"calculate: {d}")
            d = first_difference(ca[1][1], cb[1][1], "values")
            if d:
                found.append(f"calculate: {d}")
    except Timeout:
        return "timeout", found
    except Exception:
        return "crash", [*found, traceback.format_exc()[-800:]]
    finally:
        signal.alarm(0)
    return ("differs" if found else "same"), found


def main() -> int:
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9
    pattern = sys.argv[2] if len(sys.argv) > 2 else "src-*/**/*.xls[xm]"
    workers = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    files = sorted(str(p) for p in (ROOT / "corpus").glob(pattern))[:limit]
    counts: collections.Counter[str] = collections.Counter()
    start = time.time()
    with multiprocessing.get_context("spawn").Pool(workers, maxtasksperchild=20) as pool:
        for path, (status, notes) in zip(files, pool.imap(compare, files, chunksize=1), strict=True):
            counts[status] += 1
            if status not in {"same", "both-refuse"}:
                print(f"{pathlib.Path(path).relative_to(ROOT)}: {status}")
                for n in notes:
                    print("   ", n)
            sys.stdout.flush()
    print(f"{len(files)} files in {time.time() - start:.0f} s: {dict(counts)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
