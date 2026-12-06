#!/usr/bin/env python3
"""Builds the workbooks of tests/m365: small workbooks as they are made with Microsoft 365
today, calculated and saved by Excel itself (macOS, Microsoft Excel, AppleScript).

    uv run python tools/make_m365.py [NAME ...]

Each workbook is written with openpyxl (tables with structured references, XLOOKUP and
the other functions of recent Excel, defined names, odd table names, whole columns,
running totals, wildcards, dates and number formats, a chart, conditional formats, sheets
built alike), then opened in Excel, calculated in full and saved there, so the values
stored in it are Excel's. They are the second measure beside the corpus (Enron, 2001):
small, ours, and allowed to be public.

Excel is left as it was found: only the workbooks made here are opened, saved and closed.
"""
import datetime
import os
import subprocess
import sys

from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import PatternFill
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "m365")
REGIONS = ["Nord", "Süd", "Ost", "West"]
PRODUCTS = ["Apfel", "Birne", "Kirsche", "Pflaume", "Quitte"]


def table(ws, name, ref):
    t = Table(displayName=name, ref=ref)
    t.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
    ws.add_table(t)


def orders(ws, n=12, start=1, with_amount=True):
    """A table of orders at row `start`: id, region, product, qty, price[, amount]."""
    head = ["id", "region", "product", "qty", "price"] + (["amount"] if with_amount else [])
    ws.append(head) if start == 1 else [ws.cell(row=start, column=k + 1, value=h) for k, h in enumerate(head)]
    for i in range(n):
        r = start + 1 + i
        row = [i + 1, REGIONS[i % 4], PRODUCTS[i % 5], (i * 3) % 7 + 1, round(1.5 + (i * 7) % 11 / 2, 2)]
        for k, v in enumerate(row):
            ws.cell(row=r, column=k + 1, value=v)
        if with_amount:
            ws.cell(row=r, column=6, value="=[@qty]*[@price]")
    return start + n


def rates(wb, name="Rates"):
    ws = wb.create_sheet(name)
    ws.append(["region", "rate"])
    for k, r in enumerate(REGIONS):
        ws.append([r, 1 + k / 10])
    table(ws, "RateTable", "A1:B5")
    return ws


def tables_structured(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    table(ws, "Orders", "A1:F%d" % last)
    ws["H1"], ws["I1"] = "Total", "=SUM(Orders[amount])"
    ws["H2"], ws["I2"] = "Mean qty", "=AVERAGE(Orders[qty])"
    ws["H3"], ws["I3"] = "Rows", "=ROWS(Orders[#Data])"


def xlookup(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    ws["G1"] = "rate"
    ws["H1"] = "net"
    for r in range(2, last + 1):
        ws["G%d" % r] = "=_xlfn.XLOOKUP([@region],RateTable[region],RateTable[rate],0)"
        ws["H%d" % r] = "=[@amount]*[@rate]"
    table(ws, "Orders", "A1:H%d" % last)
    rates(wb)


def xmatch_index(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    ws["G1"] = "rate"
    for r in range(2, last + 1):
        ws["G%d" % r] = "=INDEX(RateTable[rate],_xlfn.XMATCH([@region],RateTable[region]))"
    table(ws, "Orders", "A1:G%d" % last)
    rates(wb)


def ifna_vlookup(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    ws["G1"] = "rate"
    for r in range(2, last + 1):
        ws["G%d" % r] = "=_xlfn.IFNA(VLOOKUP(B%d,Rates!$A$2:$B$4,2,FALSE),0)" % r
    table(ws, "Orders", "A1:G%d" % last)
    rates(wb)


def ifs_switch(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    ws["G1"], ws["H1"] = "size", "code"
    for r in range(2, last + 1):
        ws["G%d" % r] = '=_xlfn.IFS([@qty]>=6,"groß",[@qty]>=3,"mittel",TRUE,"klein")'
        ws["H%d" % r] = '=_xlfn.SWITCH([@region],"Nord","N","Süd","S","Ost","O","W")'
    table(ws, "Orders", "A1:H%d" % last)


def maxifs_minifs(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    table(ws, "Orders", "A1:F%d" % last)
    s = wb.create_sheet("Summary")
    s.append(["region", "max", "min", "count", "sum"])
    for k, reg in enumerate(REGIONS, 2):
        s.append([reg, "=_xlfn.MAXIFS(Orders[amount],Orders[region],A%d)" % k, "=_xlfn.MINIFS(Orders[amount],Orders[region],A%d)" % k,
                  "=COUNTIFS(Orders[region],A%d,Orders[qty],\">2\")" % k, "=SUMIFS(Orders[amount],Orders[region],A%d)" % k])
    table(s, "Summary", "A1:E5")


def textjoin(wb):
    ws = wb.active
    ws.title = "People"
    ws.append(["first", "last", "city", "full", "label"])
    people = [("Anna", "Berg", "Köln"), ("Ben", "Roth", "Bonn"), ("Cora", "Wolf", "Kiel"), ("Dirk", "Hahn", "Ulm")]
    for r, (f, l, c) in enumerate(people, 2):
        ws.append([f, l, c, '=_xlfn.CONCAT([@first]," ",[@last])', '=_xlfn.TEXTJOIN(", ",TRUE,[@last],[@first],[@city])'])
    table(ws, "People", "A1:E5")
    ws["G1"], ws["H1"] = "all cities", '=_xlfn.TEXTJOIN(";",TRUE,People[city])'


def let(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    ws["G1"] = "gross"
    for r in range(2, last + 1):
        ws["G%d" % r] = "=_xlfn.LET(_xlpm.n,[@qty]*[@price],_xlpm.t,0.19,_xlpm.n*(1+_xlpm.t))"
    table(ws, "Orders", "A1:G%d" % last)


def defined_names(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws, with_amount=False)
    ws["F1"], ws["G1"] = "net", "gross"
    for r in range(2, last + 1):
        ws["F%d" % r] = "=D%d*E%d*Factor" % (r, r)
        ws["G%d" % r] = "=F%d*(1+TaxRate)" % r
    p = wb.create_sheet("Parameters")
    p["A1"], p["B1"] = "Factor", 1.1
    p["A2"], p["B2"] = "Tax rate", 0.19
    p["A3"], p["B3"] = "Total net", "=SUM(Prices)"
    wb.defined_names["Factor"] = DefinedName("Factor", attr_text="Parameters!$B$1")
    wb.defined_names["TaxRate"] = DefinedName("TaxRate", attr_text="0.19")
    wb.defined_names["Prices"] = DefinedName("Prices", attr_text="Orders!$F$2:$F$%d" % last)


def odd_table_names(wb):
    ws = wb.active
    ws.title = "Umsätze"
    last = orders(ws)
    ws["I1"], ws["J1"] = "Summe", "=SUM(Umsätze_2024[amount])"
    s = wb.create_sheet("Q1")
    s.append(["region", "target"])
    for k, reg in enumerate(REGIONS):
        s.append([reg, 10 + k])
    table(s, "Sales.Q1", "A1:B5")
    ws["G1"] = "target"
    for r in range(2, last + 1):
        ws["G%d" % r] = "=VLOOKUP([@region],Sales.Q1[#Data],2,FALSE)"
    table(ws, "Umsätze_2024", "A1:G%d" % last)


def whole_columns(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws, with_amount=False)
    ws["F1"] = "amount"
    for r in range(2, last + 1):
        ws["F%d" % r] = "=D%d*E%d" % (r, r)
    ws["H1"], ws["I1"] = "region", "sum"
    for k, reg in enumerate(REGIONS, 2):
        ws["H%d" % k], ws["I%d" % k] = reg, "=SUMIF(B:B,H%d,F:F)" % k
    ws["H7"], ws["I7"] = "count", "=COUNTA(A:A)-1"


def running_total(wb):
    ws = wb.active
    ws.title = "Ledger"
    ws.append(["day", "amount", "balance"])
    for i in range(12):
        r = i + 2
        ws.append([datetime.date(2026, 1, i + 1), (i * 37) % 50 - 20, "=SUM($B$2:B%d)" % r])
        ws["A%d" % r].number_format = "DD.MM.YYYY"
    table(ws, "Ledger", "A1:C13")


def wildcard(wb):
    ws = wb.active
    ws.title = "Find"
    ws.append(["key", "found"])
    for r, key in enumerate(["Ap*", "B?rne", "*sche", "Pf*", "~*none"], 2):
        ws.append([key, "=IFERROR(VLOOKUP(A%d,Products!$A$2:$B$6,2,FALSE),\"-\")" % r])
    p = wb.create_sheet("Products")
    p.append(["product", "price"])
    for k, name in enumerate(PRODUCTS):
        p.append([name, 1 + k])
    ws["D1"], ws["E1"] = "count A*", '=COUNTIF(Products!A2:A6,"*e")'


def dates(wb):
    ws = wb.active
    ws.title = "Dates"
    ws.append(["start", "months", "end", "month end", "weekday", "label"])
    for i in range(8):
        r = i + 2
        ws.append([datetime.date(2026, 1 + i, 15), i % 4 + 1, "=_xlfn.EDATE(A%d,B%d)" % (r, r), "=EOMONTH(A%d,0)" % r, "=WEEKDAY(A%d,2)" % r, '=YEAR(A%d)*100+MONTH(A%d)' % (r, r)])
        for c in "ACD":
            ws["%s%d" % (c, r)].number_format = "DD.MM.YYYY"
    table(ws, "Dates", "A1:F9")


def formats(wb):
    ws = wb.active
    ws.title = "Prices"
    ws.append(["product", "net", "tax", "gross", "share"])
    for r, name in enumerate(PRODUCTS, 2):
        ws.append([name, 1000 + r * 123.45, "=Parameters!$B$1", "=[@net]*(1+[@tax])", "=[@gross]/SUM([gross])"])
        ws["B%d" % r].number_format = '#,##0.00 "€"'
        ws["C%d" % r].number_format = "0%"
        ws["D%d" % r].number_format = '#,##0.00 "€"'
        ws["E%d" % r].number_format = "0.0%"
    table(ws, "Prices", "A1:E6")
    p = wb.create_sheet("Parameters")
    p["A1"], p["B1"] = "Tax rate", 0.19
    p["B1"].number_format = "0%"
    p["A2"], p["B2"] = "Total gross", "=SUM(Prices[gross])"
    p["B2"].number_format = '#,##0.00 "€"'
    p["A3"], p["B3"] = "As of", datetime.date(2026, 1, 31)
    p["B3"].number_format = "DD.MM.YYYY"
    p["A4"], p["B4"] = "Items", "=ROWS(Prices[#Data])"
    p["B4"].number_format = "#,##0"


def dynamic_arrays(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    table(ws, "Orders", "A1:F%d" % last)
    ws["H1"] = "regions"
    ws["H2"] = "=_xlfn.UNIQUE(Orders[region])"
    ws["J1"] = "big"
    ws["J2"] = "=_xlfn._xlws.FILTER(Orders[id],Orders[amount]>10)"
    ws["L1"] = "sorted"
    ws["L2"] = "=_xlfn._xlws.SORT(Orders[amount],1,-1)"


def chart(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    table(ws, "Orders", "A1:F%d" % last)
    c = BarChart()
    c.title = "Amount"
    c.add_data(Reference(ws, min_col=6, min_row=1, max_row=last), titles_from_data=True)
    c.set_categories(Reference(ws, min_col=1, min_row=2, max_row=last))
    ws.add_chart(c, "H2")


def rules(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    table(ws, "Orders", "A1:F%d" % last)
    ws.conditional_formatting.add("F2:F%d" % last, CellIsRule(operator="greaterThan", formula=["10"], fill=PatternFill(bgColor="FFFFC7CE", fill_type="solid")))
    dv = DataValidation(type="list", formula1='"Nord,Süd,Ost,West"')
    dv.add("B2:B%d" % last)
    ws.add_data_validation(dv)
    ws["H1"], ws["I1"] = "Total", "=SUBTOTAL(109,Orders[amount])"


def cross_sheet(wb):
    ws = wb.active
    ws.title = "Input"
    ws["A1"], ws["B1"] = "price", 12.5
    ws["A2"], ws["B2"] = "qty", 8
    c = wb.create_sheet("Calc")
    c["A1"], c["B1"] = "net", "=Input!B1*Input!B2"
    c["A2"], c["B2"] = "gross", "=B1*1.19"
    c["A3"], c["B3"] = "rounded", "=ROUND(B2,0)"
    o = wb.create_sheet("Out")
    o["A1"], o["B1"] = "result", "=Calc!B3"
    o["A2"], o["B2"] = "check", '=IF(Calc!B2>100,"over","under")'


def sheets_alike(wb):
    first = True
    for month in ["Jan", "Feb", "Mär"]:
        ws = wb.active if first else wb.create_sheet()
        first = False
        ws.title = month
        ws.append(["product", "qty", "price", "amount"])
        for r, name in enumerate(PRODUCTS, 2):
            ws.append([name, (r * len(month)) % 9 + 1, 2 + r, "=B%d*C%d" % (r, r)])
        ws["A8"], ws["D8"] = "Total", "=SUM(D2:D6)"
    s = wb.create_sheet("Quarter")
    s["A1"], s["B1"] = "Quarter", "=Jan!D8+Feb!D8+'Mär'!D8"


def finance(wb):
    ws = wb.active
    ws.title = "Loan"
    rows = [("Principal", 20000), ("Rate", 0.045), ("Years", 5), ("Monthly", "=-PMT(B2/12,B3*12,B1)"), ("Total paid", "=B4*B3*12"), ("Interest", "=B5-B1"), ("Rounded", "=ROUNDUP(B6,-1)")]
    for r, (k, v) in enumerate(rows, 1):
        ws["A%d" % r], ws["B%d" % r] = k, v


def shares(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    ws["G1"] = "share"
    ws["H1"] = "rank"
    for r in range(2, last + 1):
        ws["G%d" % r] = "=[@amount]/SUM([amount])"
        ws["H%d" % r] = "=_xlfn.RANK.EQ([@amount],[amount])"
        ws["G%d" % r].number_format = "0.0%"
    table(ws, "Orders", "A1:H%d" % last)


def sumproduct(wb):
    ws = wb.active
    ws.title = "Orders"
    last = orders(ws)
    table(ws, "Orders", "A1:F%d" % last)
    ws["H1"], ws["I1"] = "weighted", "=SUMPRODUCT(Orders[qty],Orders[price])/SUM(Orders[qty])"
    ws["H2"], ws["I2"] = "north", '=SUMPRODUCT((Orders[region]="Nord")*Orders[amount])'


BUILDERS = {f.__name__: f for f in [tables_structured, xlookup, xmatch_index, ifna_vlookup, ifs_switch, maxifs_minifs, textjoin, let, defined_names,
                                    odd_table_names, whole_columns, running_total, wildcard, dates, formats, dynamic_arrays, chart, rules, cross_sheet,
                                    sheets_alike, finance, shares, sumproduct]}


def stored_form(wb):
    """Formulas inside a table say [@col] and [col] as one types them; the file holds
    Table[[#This Row],[col]] and Table[col]."""
    import re
    from openpyxl.utils.cell import range_boundaries
    for ws in wb.worksheets:
        for t in ws.tables.values():
            c1, r1, c2, r2 = range_boundaries(t.ref)
            for row in ws.iter_rows(min_row=r1, max_row=r2, min_col=c1, max_col=c2):
                for cell in row:
                    if isinstance(cell.value, str) and cell.value.startswith("="):
                        f = re.sub(r"\[@([^\]]+)\]", lambda m: "%s[[#This Row],[%s]]" % (t.displayName, m.group(1)), cell.value)
                        f = re.sub(r"(?<![\w\],\[])\[(?![#\[])([^\]]+)\]", lambda m: "%s[%s]" % (t.displayName, m.group(1)), f)
                        cell.value = f


def excel(paths):
    """Excel opens each workbook, calculates it in full and saves it. Returns those it could not."""
    failed = []
    for p in paths:
        script = 'with timeout of 120 seconds\ntell application "Microsoft Excel"\n  set wb to open workbook workbook file name "%s"\n  calculate full\n  save wb\n  close wb saving no\nend tell\nend timeout\n' % p
        out = subprocess.run(["osascript", "-"], input=script, capture_output=True, text=True, timeout=300)
        if out.returncode:
            failed.append((os.path.basename(p), out.stderr.strip()))
    return failed


def main():
    names = sys.argv[1:] or list(BUILDERS)
    os.makedirs(OUT, exist_ok=True)
    paths = []
    for name in names:
        wb = Workbook()
        BUILDERS[name](wb)
        stored_form(wb)
        path = os.path.abspath(os.path.join(OUT, name + ".xlsx"))
        wb.save(path)
        paths.append(path)
    failed = excel(paths)
    for name, why in failed:
        print("NOT SAVED BY EXCEL %s: %s" % (name, why))
    print("calculated and saved by Excel: %d of %d workbooks in %s" % (len(paths) - len(failed), len(paths), os.path.abspath(OUT)))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
