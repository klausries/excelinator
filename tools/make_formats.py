#!/usr/bin/env python3
"""The test workbook of number formats (app/core/test/data/formats.xlsx): a table whose
columns are shown as amounts in euros, percents, thousands and dates, and single values
of all three in one column. Build plan, stage 17.

    uv run python tools/make_formats.py
"""
import datetime
from pathlib import Path

from openpyxl import Workbook
from openpyxl.worksheet.table import Table, TableStyleInfo

out = Path(__file__).resolve().parents[1] / "app/core/test/data/formats.xlsx"
wb = Workbook()
ws = wb.active
ws.title = "Sales"
ws.append(["item", "price", "share", "qty", "due", "total"])
rows = [("a", 19.9, 0.132, 1234, datetime.date(2026, 1, 31)), ("b", 5.5, 0.25, 20, datetime.date(2026, 2, 15)), ("c", 1250, 0.618, 99, datetime.date(2026, 3, 1))]
for r, (item, price, share, qty, due) in enumerate(rows, 2):
    ws.append([item, price, share, qty, due, "=B{0}*D{0}".format(r)])
    ws["B%d" % r].number_format = '#,##0.00 "€"'
    ws["C%d" % r].number_format = "0.0%"
    ws["D%d" % r].number_format = "#,##0"
    ws["E%d" % r].number_format = "dd.mm.yyyy"
    ws["F%d" % r].number_format = '#,##0.00 "€"'
t = Table(displayName="Sales", ref="A1:F4")
t.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
ws.add_table(t)
m = wb.create_sheet("Model")
m.append(["Tax rate", 0.19])
m.append(["Fee", 1234.5])
m.append(["Due", datetime.date(2026, 1, 31)])
m["B1"].number_format = "0%"
m["B2"].number_format = '#,##0.00 "€"'
m["B3"].number_format = "dd.mm.yyyy"
wb.save(out)
print("written:", out)
