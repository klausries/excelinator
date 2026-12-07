#!/usr/bin/env python3
"""The test workbook of a pivot table (tests/m365/pivot.xlsx): an Excel table »Umsatz« and
a pivot table »Umsatz je Region« over it (rows: region, values: the sum of amount and the
count of rows), as the parts of the file say it; its cells hold what Excel would show.
Build plan, stage 27. openpyxl writes the workbook; the pivot's parts are put in after.

    uv run python tools/make_pivot.py
"""
import io
import zipfile
from pathlib import Path

from openpyxl import Workbook
from openpyxl.worksheet.table import Table, TableStyleInfo

out = Path(__file__).resolve().parents[1] / "tests/m365/pivot.xlsx"
rows = [("Nord", "Apfel", 10, 1), ("Süd", "Birne", 20, 2), ("Nord", "Birne", 5, 3), ("Ost", "Apfel", 7, 1), ("Süd", "Apfel", 3, 2)]
wb = Workbook()
ws = wb.active
ws.title = "Daten"
ws.append(["region", "product", "amount", "qty"])
for r in rows:
    ws.append(list(r))
t = Table(displayName="Umsatz", ref="A1:D6")
t.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
ws.add_table(t)
pv = wb.create_sheet("Pivot")
pv.append(["Zeilenbeschriftungen", "Summe von amount", "Anzahl von qty"])
sums = {}
for region, _, amount, _ in rows:
    s, n = sums.get(region, (0, 0))
    sums[region] = (s + amount, n + 1)
for region in sorted(sums):
    pv.append([region, sums[region][0], sums[region][1]])
pv.append(["Gesamtergebnis", sum(a for _, _, a, _ in rows), len(rows)])
buf = io.BytesIO()
wb.save(buf)

regions = sorted({r[0] for r in rows})
products = sorted({r[1] for r in rows})
cache = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<pivotCacheDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" refreshOnLoad="1" saveData="0" recordCount="5">'
    '<cacheSource type="worksheet"><worksheetSource name="Umsatz"/></cacheSource>'
    '<cacheFields count="4">'
    '<cacheField name="region" numFmtId="0"><sharedItems count="%d">%s</sharedItems></cacheField>'
    '<cacheField name="product" numFmtId="0"><sharedItems count="%d">%s</sharedItems></cacheField>'
    '<cacheField name="amount" numFmtId="0"><sharedItems containsSemiMixedTypes="0" containsString="0" containsNumber="1" containsInteger="1"/></cacheField>'
    '<cacheField name="qty" numFmtId="0"><sharedItems containsSemiMixedTypes="0" containsString="0" containsNumber="1" containsInteger="1"/></cacheField>'
    "</cacheFields></pivotCacheDefinition>"
) % (len(regions), "".join('<s v="%s"/>' % r for r in regions), len(products), "".join('<s v="%s"/>' % p for p in products))
table = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<pivotTableDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" name="Umsatz je Region" cacheId="1" '
    'dataCaption="Werte" applyNumberFormats="0" applyBorderFormats="0" applyFontFormats="0" applyPatternFormats="0" applyAlignmentFormats="0" applyWidthHeightFormats="1">'
    '<location ref="A1:C5" firstHeaderRow="1" firstDataRow="1" firstDataCol="1"/>'
    '<pivotFields count="4"><pivotField axis="axisRow" showAll="0"><items count="%d">%s<item t="default"/></items></pivotField>'
    '<pivotField showAll="0"/><pivotField dataField="1" showAll="0"/><pivotField dataField="1" showAll="0"/></pivotFields>'
    '<rowFields count="1"><field x="0"/></rowFields>'
    '<dataFields count="2"><dataField name="Summe von amount" fld="2" baseField="0" baseItem="0"/>'
    '<dataField name="Anzahl von qty" fld="3" subtotal="count" baseField="0" baseItem="0"/></dataFields>'
    "</pivotTableDefinition>"
) % (len(regions) + 1, "".join('<item x="%d"/>' % k for k in range(len(regions))))
rels_table = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotCacheDefinition" Target="../pivotCache/pivotCacheDefinition1.xml"/>'
    "</Relationships>"
)
src = zipfile.ZipFile(io.BytesIO(buf.getvalue()))
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for item in src.infolist():
        data = src.read(item.filename)
        if item.filename == "[Content_Types].xml":
            data = data.decode().replace(
                "</Types>",
                '<Override PartName="/xl/pivotTables/pivotTable1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotTable+xml"/>'
                '<Override PartName="/xl/pivotCache/pivotCacheDefinition1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.pivotCacheDefinition+xml"/></Types>',
            ).encode()
        if item.filename == "xl/workbook.xml":
            data = data.decode().replace("</workbook>", '<pivotCaches><pivotCache xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" cacheId="1" r:id="rIdPivotCache1"/></pivotCaches></workbook>').encode()
        if item.filename == "xl/_rels/workbook.xml.rels":
            data = data.decode().replace(
                "</Relationships>",
                '<Relationship Id="rIdPivotCache1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotCacheDefinition" Target="pivotCache/pivotCacheDefinition1.xml"/></Relationships>',
            ).encode()
        z.writestr(item, data)
    z.writestr("xl/pivotTables/pivotTable1.xml", table)
    z.writestr("xl/pivotTables/_rels/pivotTable1.xml.rels", rels_table)
    z.writestr("xl/pivotCache/pivotCacheDefinition1.xml", cache)
    # The sheet the pivot table stands on refers to it.
    z.writestr(
        "xl/worksheets/_rels/sheet2.xml.rels",
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/pivotTable" Target="../pivotTables/pivotTable1.xml"/>'
        "</Relationships>",
    )
print("written:", out)
