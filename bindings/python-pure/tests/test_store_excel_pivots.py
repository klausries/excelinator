# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, PT018 - parts of a package and cases, one to a line
"""The pivot tables of a workbook as its parts say them (`xlframes.store._pivots`), offered as analyses."""

from __future__ import annotations

import io
import zipfile

from xlframes.store import _pivots
from xlframes.xlsx import Book, SheetInfo

R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'


def rels(*items: tuple[str, str, str]) -> str:
    body = "".join(f'<Relationship Id="{i}" Type="{R}/{t}" Target="{target}"/>' for i, t, target in items)
    return f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{body}</Relationships>'


def cache(fields: str, source: str, extra: str = "") -> str:
    return (f'<pivotCacheDefinition {NS}><cacheSource type="worksheet">{source}</cacheSource>'
            f'<cacheFields count="2">{fields}</cacheFields>{extra}</pivotCacheDefinition>')  # fmt: skip


def table(name: str, body: str) -> str:
    return f'<pivotTableDefinition {NS} name="{name}"><location ref="A3:B7"/>{body}</pivotTableDefinition>'


FIELDS = '<cacheField name="region"/><cacheField name="amount &amp; tax"/>'


def package() -> bytes:
    parts: dict[str, str | bytes] = {
        "xl/workbook.xml": (
            f'<workbook {NS} xmlns:r="{R}"><sheets><sheet name="S" r:id="rId1"/><sheet name="Gone" r:id="rId9"/>'
            '<sheet name="NoId"/><sheet name="Chart" r:id="rId3"/><sheet name="Bare" r:id="rId4"/></sheets></workbook>'
        ),
        "xl/_rels/workbook.xml.rels": rels(("rId1", "worksheet", "worksheets/sheet1.xml"),
                                           ("rId3", "chartsheet", "chartsheets/sheet1.xml"),
                                           ("rId4", "worksheet", "worksheets/sheet2.xml")),
        "xl/worksheets/_rels/sheet1.xml.rels": rels(("p1", "pivotTable", "../pivotTables/pivotTable1.xml"),
                                                    ("p2", "pivotTable", "../pivotTables/pivotTable10.xml"),
                                                    ("p3", "drawing", "../drawings/drawing1.xml")),
        "xl/worksheets/_rels/sheet2.xml.rels": b"<not xml",
        # A plain one: rows and a sum.
        "xl/pivotTables/pivotTable1.xml": table("Umsatz je Region", '<rowFields count="1"><field x="0"/></rowFields>'
                                                '<dataFields><dataField name="Summe" fld="1"/></dataFields>'),
        "xl/pivotTables/_rels/pivotTable1.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/pivotCacheDefinition1.xml")),
        "xl/pivotCache/pivotCacheDefinition1.xml": cache(FIELDS, '<worksheetSource name="Sales"/>'),
        # Columns, a calculated field, a grouped one, values shown as shares, another function.
        "xl/pivotTables/pivotTable10.xml": table("Two", '<colFields><field x="0"/></colFields><rowFields><field x="9"/>'
                                                 '<field x="-1"/><field x="a"/><field fld="1"/></rowFields>'
                                                 '<pivotFields><pivotField t="formula"/></pivotFields><dataFields>'
                                                 '<dataField fld="1" subtotal="average" showDataAs="percentOfTotal"/>'
                                                 '<dataField fld="0" subtotal="stdDev"/><dataField fld="1" subtotal="count"/>'
                                                 '<dataField fld="1" subtotal="max" showDataAs="normal"/>'
                                                 '<dataField fld="1" subtotal="min"/><dataField/></dataFields>'),
        "xl/pivotTables/_rels/pivotTable10.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/pivotCacheDefinition2.xml")),
        "xl/pivotCache/pivotCacheDefinition2.xml": cache('<cacheField name="region" formula="1"/><cacheField name="n"/>',
                                                         '<worksheetSource r:id="x"/>', "<fieldGroup/>"),
        # Filtered: a hidden item, a page field with an item, filters; from a sheet and range.
        "xl/pivotTables/pivotTable2.xml": table("Three", '<pivotFields><pivotField><items><item h="1"/></items></pivotField>'
                                                '</pivotFields><pageFields><pageField fld="0" item="1"/></pageFields><filters/>'),
        "xl/pivotTables/_rels/pivotTable2.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/pivotCacheDefinition3.xml")),
        "xl/pivotCache/pivotCacheDefinition3.xml": cache(FIELDS, '<worksheetSource sheet="Data" ref="$A$1:$B$9"/>'),
        "xl/pivotTables/pivotTable3.xml": table("Four", '<pageFields><pageField fld="0"/></pageFields>'),
        "xl/pivotTables/_rels/pivotTable3.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/pivotCacheDefinition4.xml")),
        "xl/pivotCache/pivotCacheDefinition4.xml": cache(FIELDS, '<worksheetSource sheet="Data"/>'),
        "xl/pivotTables/pivotTable4.xml": table("Five", ""),
        "xl/pivotTables/_rels/pivotTable4.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/pivotCacheDefinition5.xml")),
        "xl/pivotCache/pivotCacheDefinition5.xml": cache(FIELDS, ""),
        # Not read: no root, no cache, a cache that is not there, a part that is no text, not a pivot table.
        "xl/pivotTables/pivotTable5.xml": f"<other {NS}/>",
        "xl/pivotTables/pivotTable6.xml": table("NoCache", ""),
        "xl/pivotTables/pivotTable7.xml": table("Lost", ""),
        "xl/pivotTables/_rels/pivotTable7.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/none.xml")),
        "xl/pivotTables/pivotTable8.xml": b"\xff\xfe\x00\xd8",
        "xl/pivotTables/_rels/pivotTable9.xml.rels": b"<broken",
        "xl/pivotTables/pivotTable9.xml": table("BrokenRels", ""),
        "xl/pivotTables/pivotTable11.bin": b"",
    }  # fmt: skip
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for name, data in parts.items():
            z.writestr(name, data)
    return out.getvalue()


def test_the_pivot_tables_of_a_file() -> None:
    got = _pivots.read(package())
    assert [p["name"] for p in got] == ["Umsatz je Region", "Three", "Four", "Five", "Two"]
    assert got[0] == {
        "name": "Umsatz je Region", "sheet": "S", "at": "A3:B7", "source": {"table": "Sales"}, "rows": ["region"],
        "columns": [], "values": [{"name": "Summe", "column": "amount & tax", "how": "sum"}],
    }  # fmt: skip
    assert got[1]["why"] == "filtered" and got[1]["source"] == {"sheet": "Data", "ref": "$A$1:$B$9"}
    assert got[1]["sheet"] is None
    assert (got[2]["why"], got[2]["source"]) == ("source", None)
    assert (got[3]["why"], got[3]["source"]) == ("source", None)
    two = got[4]
    assert two["why"] == "calculated" and two["sheet"] == "S"
    assert two["rows"] == ["n"] and two["columns"] == ["region"]
    assert two["values"] == [
        {"name": "mean n", "column": "n", "how": "mean"}, {"name": "stdDev region", "column": "region", "how": "stdDev"},
        {"name": "count n", "column": "n", "how": "count"}, {"name": "max n", "column": "n", "how": "max"},
        {"name": "min n", "column": "n", "how": "min"}, {"name": "sum ", "column": "", "how": "sum"},
    ]  # fmt: skip
    assert _pivots.read(b"not a zip") == []


def test_reasons_come_in_their_order() -> None:
    def one(fields: str, source: str, body: str, extra: str = "") -> object:
        parts = {
            "xl/pivotTables/pivotTable1.xml": table("P", body),
            "xl/pivotTables/_rels/pivotTable1.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/c.xml")),
            "xl/pivotCache/c.xml": cache(fields, source, extra),
        }
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w") as z:
            for name, data in parts.items():
                z.writestr(name, data)
        return _pivots.read(out.getvalue())[0].get("why")

    src = '<worksheetSource name="T"/>'
    assert one(FIELDS, src, "", "<fieldGroup/>") == "grouped"
    assert one(FIELDS, src, '<colFields><field x="0"/></colFields>') == "columns"
    assert one(FIELDS, src, "<calculatedItems/>") == "calculated"
    assert one(FIELDS, src, '<dataFields><dataField fld="1" subtotal="product"/></dataFields>') == "function product"
    assert one(FIELDS, src, '<dataFields><dataField fld="1" showDataAs="difference"/></dataFields>') == "shown_as"
    assert one(FIELDS, src, "") is None


def test_pivot_tables_offered_as_analyses() -> None:
    base = {"name": "P 1", "sheet": "S", "at": "A1", "rows": ["r"], "columns": [], "values": [{"how": "sum"}]}
    pivots: list[dict[str, object]] = [
        {**base, "source": {"table": "sales"}},
        {**base, "source": {"table": "Excel1"}},
        {**base, "source": {"sheet": "data", "ref": "$A$1:$B$3"}},
        {**base, "source": {"table": "Nowhere"}},
        {**base, "source": None, "why": "source"},
        {**base, "source": {"table": "Sales"}, "why": "columns"},
        {**base, "name": None, "source": {"table": "Sales"}, "rows": None},
    ]
    regions = [("Sales", "Data", "A1:B3"), ("Other", "X", "A1:A1")]
    tables = [("excel1", "DATA", "A1:B3")]
    got = _pivots.offered(pivots, regions, tables)
    spec = {"source": "Sales", "group": ["r"], "values": [{"how": "sum"}], "sort": [{"column": "r", "desc": False}]}
    assert got[0] == {**pivots[0], "table": "Sales", "as": "P_1", "spec": spec}
    assert got[1]["table"] == "Sales" and got[2]["table"] == "Sales"
    assert list(got[3]) == [*list(base), "source", "why"] and got[3]["why"] == "no_table"
    assert got[4] == pivots[4]
    assert list(got[5]) == ["name", "sheet", "at", "rows", "columns", "values", "source", "table", "why"]
    assert got[6]["as"] == "Pivot" and got[6]["spec"] == {"source": "Sales", "group": None, "values": [{"how": "sum"}],
                                                          "sort": []}  # fmt: skip


def test_names_and_tags() -> None:
    xml = '<rowFields count="1"><field x="0"/></rowFields><fields a="1"/>'
    assert _pivots.heads(xml, "field") == ['field x="0"/']
    assert _pivots.inside(xml, "rowFields") == '<field x="0"/>'
    assert _pivots.inside(xml, "colFields") == ""
    assert _pivots.inside("<a/>", "a") == ""
    assert _pivots.inside("<a>x", "a") == "x"
    assert _pivots.heads("<a", "a") == []
    assert _pivots.heads("<a b", "a") == []
    assert _pivots.attr(_pivots.heads(xml, "rowFields")[0], "count") == "1"
    assert _pivots.attr('a b="x', "b") is None
    assert (_pivots.table_name("Umsatz je Region"), _pivots.table_name("2024 (Plan)"), _pivots.table_name("--")) == (
        "Umsatz_je_Region", "_2024_Plan", "Pivot",
    )  # fmt: skip
    head = '<table xmlns="x" id="1" name="T1" ref="A1:B2"/>'
    wb = Book(sheets=[SheetInfo(name="S", tables=[head, head.replace('name="T1"', 'displayName="Shown" name="T1"'),
                                                 '<table name="NoRef"/>', "<other/>"])])  # fmt: skip
    assert _pivots.excel_tables(wb) == [("T1", "S", "A1:B2"), ("Shown", "S", "A1:B2")]


def _zip(parts: dict[str, str | bytes]) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for name, data in parts.items():
            z.writestr(name, data)
    return out.getvalue()


def test_where_they_stand_when_the_parts_are_odd() -> None:
    pivot = {
        "xl/pivotTables/pivotTable1.xml": table("P", ""),
        "xl/pivotTables/_rels/pivotTable1.xml.rels": rels(("c", "pivotCacheDefinition", "../pivotCache/c.xml")),
        "xl/pivotCache/c.xml": cache(FIELDS, '<worksheetSource name="T"/>'),
    }
    book = f'<workbook {NS} xmlns:r="{R}"><sheets><sheet name="S" r:id="rId1"/></sheets></workbook>'
    broken = _zip({**pivot, "xl/workbook.xml": book, "xl/_rels/workbook.xml.rels": b"<broken"})
    assert _pivots.read(broken)[0]["sheet"] is None
    outside = _zip({**pivot, "xl/workbook.xml": book,
                    "xl/_rels/workbook.xml.rels": rels(("rId1", "worksheet", "../../../../x.xml"))})  # fmt: skip
    assert _pivots.read(outside)[0]["sheet"] is None
    far = _zip({**pivot, "xl/workbook.xml": book, "xl/_rels/workbook.xml.rels": rels(("rId1", "worksheet", "s.xml")),
                "xl/_rels/s.xml.rels": rels(("p", "pivotTable", "../../../../p.xml"))})  # fmt: skip
    assert _pivots.read(far)[0]["sheet"] is None
