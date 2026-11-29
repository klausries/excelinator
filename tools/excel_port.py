#!/usr/bin/env python3
"""Does Excel calculate what a port wrote back? (macOS, Microsoft Excel, AppleScript)

    uv run python tools/excel_port.py [--out DIR] WORKBOOK...

For each workbook: makes a store and a port of it (`Store.to_port`), changes the inputs
of the port (every number times three), runs the port's `check.py --exact` on them (the
program against the engine) and its `run.py --excel` (the way back), opens the workbook
written in Excel, lets it calculate in full and reads every formula cell. Prints where
Excel calculates otherwise than the values written in the file (Excel calculates such a
file anew when it opens it, so what it shows is never simply what was written).

Excel is left as it was found: only the workbooks made here are opened, and closed again
without saving.
"""
import argparse
import datetime
import os
import shutil
import subprocess
import sys
from pathlib import Path

import polars as pl

import xlcells.openpyxl as xo

SCRIPT = '''
set out to ""
set sep to tab
set nl to linefeed
with timeout of 600 seconds
tell application "Microsoft Excel"
  open POSIX file "%s"
  set wb to workbook "%s"
  try
    calculate full
    repeat with pass in {"calculated"}
      repeat with k from 1 to count of worksheets of wb
        set ws to worksheet k of wb
        set ur to used range of ws
        set r0 to first row index of ur
        set c0 to first column index of ur
        set fs to formula of ur
        set vs to value2 of ur
        if class of fs is not list then
          set fs to {{fs}}
          set vs to {{vs}}
        end if
        repeat with i from 1 to count of fs
          set frow to item i of fs
          set vrow to item i of vs
          if class of frow is not list then
            set frow to {frow}
            set vrow to {vrow}
          end if
          repeat with j from 1 to count of frow
            set f to item j of frow as text
            if f starts with "=" then
              set out to out & pass & sep & (name of ws) & sep & (r0 + i - 1) & sep & (c0 + j - 1) & sep & (item j of vrow as text) & sep & f & nl
            end if
          end repeat
        end repeat
      end repeat
    end repeat
  on error m
    close wb saving no
    error m
  end try
  close wb saving no
end tell
end timeout
return out
'''


def excel(path):
    """Every formula cell as Excel calculates it: {(sheet, row, column): (value, formula)}."""
    done = subprocess.run(["osascript", "-"], input=SCRIPT % (path, path.name), capture_output=True, text=True, timeout=900)
    if done.returncode:
        sys.exit("Excel: " + done.stderr)
    cells = {}
    for line in done.stdout.replace("\r", "\n").split("\n"):
        parts = line.split("\t")
        if len(parts) == 6:
            cells[(parts[1], int(parts[2]), int(parts[3]))] = (parts[4], parts[5])
    return cells


def written(path):
    """The values the file holds for its cells: {(sheet, row, column): text}."""
    wb = xo.load_workbook(path, data_only=True)
    out = {}
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                v = c.value
                if isinstance(v, datetime.datetime):
                    # As Excel's number for it (Excel gives numbers, not dates; the 1900 system).
                    v = (v - datetime.datetime(1899, 12, 30)).total_seconds() / 86400
                if v is not None:
                    out[(ws.title, c.row, c.column)] = ("TRUE" if v else "FALSE") if isinstance(v, bool) else repr(v) if isinstance(v, float) else str(v)
    return out


def same(a, b):
    if a == b:
        return True
    try:
        x, y = float(a.replace(",", ".")), float(b.replace(",", "."))
    except ValueError:
        return False
    return abs(x - y) <= 1e-9 * max(1.0, abs(x), abs(y))


def changed_inputs(data, other):
    """The inputs, every number times three."""
    other.mkdir(parents=True, exist_ok=True)
    for f in data.glob("*.parquet"):
        frame = pl.read_parquet(f)
        numbers = [c for c, t in frame.schema.items() if t.is_numeric()]
        frame.with_columns(pl.col(numbers) * 3).write_parquet(other / f.name)


def column(n):
    s = ""
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


def one(source, out):
    name = source.stem
    folder = out / name
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    book = folder / source.name
    shutil.copy(source, book)
    store = xo.load_workbook(book).to_store(folder / (source.name + ".store"))
    report = store.to_port(folder / "port")
    items = report["items"]
    print("{0}: port with {1} items ({2})".format(name, len(items), ", ".join("{0} {1}".format(sum(i["how"] == h for i in items), h) for h in ("polars", "plan", "rest"))))
    port = folder / "port"
    changed_inputs(port / "data", folder / "other")
    wrong = 0
    check = subprocess.run([sys.executable, "check.py", "--exact", "--data", str(folder / "other")], cwd=port, capture_output=True, text=True)
    summary = [line for line in check.stdout.splitlines() if line.startswith("checked:")] or [check.stderr.strip()]
    print("  check.py --exact on changed inputs:", summary[0])
    wrong += check.returncode != 0
    back = folder / (name + "-back.xlsx")
    run = subprocess.run([sys.executable, "run.py", "--data", str(folder / "other"), "--out", str(folder / "results"), "--excel", str(back)], cwd=port, capture_output=True, text=True)
    if run.returncode:
        print("  run.py failed:", run.stderr.strip())
        return wrong + 1
    cells, stored_values = excel(back), written(back)
    differ = []
    for key, (value, formula) in cells.items():
        stored = stored_values.get(key, "")
        if formula.split("(")[0].upper() in ("=TODAY", "=NOW", "=RAND", "=RANDBETWEEN"):
            continue
        if not same(stored, value):
            differ.append("    {0}!{1}{2} {3}: written {4!r}, Excel {5!r}".format(key[0], column(key[2]), key[1], formula, stored, value))
    print("  Excel: {0} formula cells, {1} calculated otherwise than written".format(len(cells), len(differ)))
    for line in differ[:20]:
        print(line)
    return wrong + len(differ)


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--out", default="out/excel-port")
    p.add_argument("workbooks", nargs="+")
    a = p.parse_args()
    out = Path(a.out).resolve()
    wrong = sum(one(Path(w).resolve(), out) for w in a.workbooks)
    print("not as expected:", wrong)
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
