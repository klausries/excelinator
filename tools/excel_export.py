#!/usr/bin/env python3
"""Does Excel calculate what the app shows, in a file the app writes for someone who has
only Excel? (macOS, Microsoft Excel, AppleScript; build plan, stage 14)

    uv run python tools/excel_export.py [OUTDIR]

Makes a store of app/core/test/data/model.xlsx, lets it go on without its workbook,
gives it a formula column, a table that reads another and an analysis, and writes its
tables as an Excel file (`Store.to_excel`). Opens that in Excel, reads every cell of every
sheet as stored, lets Excel calculate, reads them again, and counts the cells whose value
Excel changed. Writes measure/excel_export.tsv. Excel is left as it was found: only the
file made here is opened, and closed again without saving.
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import polars as pl

import xlcells.openpyxl as xo

ROOT = Path(__file__).resolve().parents[1]


def made(out):
    store = xo.load_workbook(ROOT / "app/core/test/data/model.xlsx").to_store(out / "model.store")
    store.run()
    store.detach()
    store.set_formula("Sales", "double", "qty*2")
    store.new_table("Items", {"item": "String"})
    store.write("Items", pl.DataFrame({"item": ["item0", "item3", "none"]}))
    store.set_formula("Items", "total", "=SUMIF(Sales[item], item, Sales[double])")
    store.derive("ByItem", "Sales", group="item", values={"qty": "sum"})
    path = out / "export.xlsx"
    values = store.to_excel(path)
    return path, values


def excel(path):
    """Every cell of every sheet as Excel stores it and as it calculates it: lines of
    `pass<TAB>sheet!row,col<TAB>value<TAB>formula`."""
    script = '''
set nl to linefeed
set sep to tab
with timeout of 300 seconds
tell application "Microsoft Excel"
  set wb to open workbook workbook file name "%s"
  set out to ""
  try
    repeat with pass in {"stored", "calculated"}
      repeat with ws in worksheets of wb
        set u to used range of ws
        set vs to value of u
        set fs to formula of u
        if class of vs is not list then
          set vs to {{vs}}
          set fs to {{fs}}
        end if
        repeat with r from 1 to count of vs
          repeat with c from 1 to count of (item r of vs)
            set out to out & pass & sep & (name of ws) & "!" & r & "," & c & sep & ((item c of item r of vs) as text) & sep & ((item c of item r of fs) as text) & nl
          end repeat
        end repeat
      end repeat
      calculate full
    end repeat
    set out to out & "tables" & sep & (count of list objects of worksheet 1 of wb) & nl
  on error m
    close wb saving no
    error m
  end try
  close wb saving no
  return out
end tell
end timeout
''' % path
    out = subprocess.run(["osascript", "-"], input=script, capture_output=True, text=True, timeout=600)
    if out.returncode:
        sys.exit("Excel: " + out.stderr)
    return [line.split("\t") for line in out.stdout.replace("\r", "\n").split("\n") if line.strip()]


def main():
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(tempfile.mkdtemp(prefix="excel-export-"))
    out.mkdir(parents=True, exist_ok=True)
    # (A folder of its own each time: Excel may read only below OUTDIR, not the temporary folder.)
    path, values = made(Path(tempfile.mkdtemp(prefix="run-", dir=out)))
    print("written:", path, "values for formulas:", values)
    lines = excel(str(path))
    stored = {l[1]: l[2:] for l in lines if l[0] == "stored"}
    calculated = {l[1]: l[2:] for l in lines if l[0] == "calculated"}
    formulas = [k for k, v in stored.items() if len(v) > 1 and v[1].startswith("=")]

    def same(a, b):
        try:
            return abs(float(a.replace(",", ".")) - float(b.replace(",", "."))) <= 1e-9 * max(1.0, abs(float(a.replace(",", "."))))
        except ValueError:
            return a == b

    differ = [(k, stored[k][0], calculated.get(k, ["?"])[0]) for k in stored if not same(stored[k][0], calculated.get(k, ["?"])[0])]
    for k, a, b in differ:
        print("DIFFERENT", k, "stored", a, "Excel", b, stored[k][1] if len(stored[k]) > 1 else "")
    tables = [l[1] for l in lines if l[0] == "tables"]
    rows = [("cells", len(stored)), ("formula_cells", len(formulas)), ("different_after_excel_calculated", len(differ)), ("excel_tables_on_first_sheet", tables[0] if tables else "?"), ("columns_as_values", len(values))]
    (ROOT / "measure/excel_export.tsv").write_text("".join("{0}\t{1}\n".format(k, v) for k, v in rows))
    for k, v in rows:
        print(k, v)
    sys.exit(1 if differ else 0)


if __name__ == "__main__":
    main()
