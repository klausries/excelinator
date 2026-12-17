# SPDX-License-Identifier: MIT OR Apache-2.0
"""The rarer rules of looks: odd parts, colour scales between points, duplicates of every kind."""

from __future__ import annotations

from xlframes.look import Colors, Looker
from xlframes.look._color import spec_of
from xlframes.look._cond import percentile, range_rule, rules
from xlframes.look._parts import of_dxf, of_style
from xlframes.look._tree import Node
from xlframes.model._style import Style
from xlframes.xlsx import read_book

from .helpers import data, workbook
from .test_look import RED, cf_book, rule


def test_odd_colours_and_parts() -> None:
    assert spec_of(Node(name="c", attrs=[("theme", "x")])) is None
    p = of_dxf(
        '<dxf><alignment horizontal="left"/><protection hidden="1"/><numFmt numFmtId="1" formatCode="0"/>'
        '<fill><gradientFill><stop position="0"/></gradientFill></fill></dxf>'
    )
    assert p["horizontal"].text == "left"
    assert "vertical" not in p
    assert p["hidden"].flag is True
    assert "locked" not in p
    assert p["num_format"].text == "0"
    assert p["fill_color"].kind == "nothing"
    odd = of_style(Style(fill_xml="<oops", border_xml="<oops"))
    assert "fill_pattern" not in odd
    assert "border_left" not in odd


def test_colour_scales_between_their_points() -> None:
    raw = cf_book(
        rule("A1:A10", 'type="colorScale" priority="1"',
             '<colorScale><cfvo type="min"/><cfvo type="percentile" val="50"/><cfvo type="max"/>'
             '<color rgb="FFF8696B"/><color rgb="FFFFEB84"/><color rgb="FF63BE7B"/></colorScale>', dxf=None),
        rule("A1:A10", 'type="dataBar" priority="2"',
             '<dataBar><cfvo type="num" val="5"/><cfvo type="num" val="5"/></dataBar>', dxf=None),
        rule("A1:A10", 'type="dataBar" priority="3"', '<dataBar><cfvo type="min"/><cfvo type="max"/></dataBar>',
             dxf=None),
        rule("A1:A10", 'type="iconSet" priority="4"',
             '<iconSet iconSet="3Flags"><cfvo type="num" val="0"/><cfvo type="num" val="3"/></iconSet>', dxf=None),
        rule("A1:A10", 'type="iconSet" priority="5"', '<iconSet><cfvo type="num" val="0"/></iconSet>', dxf=None),
    )  # fmt: skip
    looker = Looker(read_book(raw))
    fills = [looker.look(0, r, 0).value("fill_color") for r in range(10)]
    assert fills[0] == "F8696B"
    assert fills[9] == "63BE7B"
    assert len(set(fills)) == 10
    bar = looker.look(0, 2, 0).data_bar
    assert bar is not None
    assert bar.fraction == 1.0
    assert bar.color is None
    icon = looker.look(0, 5, 0).icon
    assert icon is not None
    assert (icon.icon_set, icon.index) == ("3Flags", 1)
    for blank in (looker.look(0, 2, 1), looker.look(0, 40, 0)):
        assert blank.data_bar is None
        assert blank.icon is None
    assert percentile([], 0.5) == 0.0
    assert percentile([1.0, 3.0], 0.5) == 2.0


def test_duplicates_of_every_kind_and_ranks() -> None:
    sheet = (
        data(
            '<row r="1"><c r="A1"><v>1</v></c><c r="B1" t="b"><v>1</v></c><c r="C1" t="e"><v>#N/A</v></c></row>',
            '<row r="2"><c r="A2"><v>1</v></c><c r="B2" t="b"><v>0</v></c><c r="C2" t="e"><v>#N/A</v></c></row>',
        )
        + rule("A1:C2", 'type="duplicateValues" priority="1"')
        + rule("A1:C2", 'type="uniqueValues" priority="2"', dxf=1)
        + rule("A1:A2", 'type="top10" priority="3" rank="-4"', dxf=2)
        + rule("B1:B2", 'type="aboveAverage" priority="4"', dxf=2)
    )
    styles = (
        f'<cellXfs><xf/></cellXfs><dxfs count="3"><dxf>{RED}</dxf><dxf><font><b/></font></dxf>'
        "<dxf><font><i/></font></dxf></dxfs>"
    )
    looker = Looker(read_book(workbook(sheet, styles=styles)))
    a1, b1, c1, b2 = looker.looks([(0, 0, 0), (0, 0, 1), (0, 0, 2), (0, 1, 1)])
    assert a1.value("fill_color") == "FF0000"
    assert a1.value("italic") is True
    assert b1.value("bold") is True
    assert b2.value("bold") is True
    assert b1.value("italic") is False
    assert c1.value("fill_color") == "FF0000"
    r = rules(read_book(workbook(sheet, styles=styles)))[0][2]
    got = range_rule(r, (1, 1.0, None), [1.0, 1.0], [], colors=Colors(), cell=lambda _: None)
    assert got.hit is not None
    assert got.hit.state == "yes"


def test_layers_of_odd_workbooks() -> None:
    sheet = (
        data('<row r="1" customFormat="0" ht="20"><c r="A1"><v>1</v></c></row>')
        + ('<tableParts count="2"><tablePart r:id="t1"/><tablePart r:id="t2"/></tableParts>')
        + rule("A1", 'type="dataBar" priority="1"', '<dataBar><cfvo type="min"/><cfvo type="max"/></dataBar>', dxf=None)
        + rule("A1", 'type="dataBar" priority="2"', '<dataBar><cfvo type="min"/><cfvo type="max"/></dataBar>', dxf=None)
        + rule("A1", 'type="iconSet" priority="3"', '<iconSet><cfvo type="num" val="0"/></iconSet>', dxf=None)
        + rule("A1", 'type="iconSet" priority="4"', '<iconSet><cfvo type="num" val="0"/></iconSet>', dxf=None)
    )
    import io  # noqa: PLC0415
    import zipfile  # noqa: PLC0415

    from .helpers import rels  # noqa: PLC0415

    src = zipfile.ZipFile(io.BytesIO(workbook(sheet, styles="<cellXfs><xf/></cellXfs>")))
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for i in src.infolist():
            z.writestr(i, src.read(i))
        z.writestr("xl/worksheets/_rels/sheet1.xml.rels", rels(("t1", "table", "../tables/t1.xml"),
                                                                ("t2", "table", "../tables/t2.xml")))  # fmt: skip
        z.writestr("xl/tables/t1.xml", "<table/>")
        z.writestr("xl/tables/t2.xml", '<table ref="A1:B3" name="T"/>')
    book = read_book(out.getvalue())
    looker = Looker(book)
    assert len(looker.tables[0]) == 1
    look = looker.look(0, 0, 0)
    assert look.data_bar is not None
    assert look.icon is not None
    assert book.sheets[0].rows[0].height == 20.0


def test_range_rules_skip_what_is_no_number() -> None:
    from xlframes.look._cond import value_key  # noqa: PLC0415

    r = rules(read_book(cf_book(rule("A1:A10", 'type="colorScale" priority="1"'))))[0][0]
    for kind in ("colorScale", "dataBar", "iconSet", "duplicateValues"):
        r.kind = kind
        got = range_rule(
            r, (2, 0.0, "x" if kind != "duplicateValues" else ""), [], [], colors=Colors(), cell=lambda _: None
        )
        assert got.hit is not None
        assert got.hit.state == "no"
    assert value_key((3, 1.0, None)) == "btrue"
    assert value_key((3, 0.0, None)) == "bfalse"
    assert value_key((4, 0.0, None)) == "e"
    assert value_key((0, 0.0, None)) is None


def test_more_of_the_workbook_part() -> None:
    wb = (
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="x"><sheets>'
        '<sheet name="S" r:id="rId1"/></sheets><definedNames><definedName name="N_x0041_" localSheetId="0" '
        'hidden="1">S!$A$1</definedName><definedName name="G">1+_x0032_</definedName></definedNames></workbook>'
    )
    sheet = (
        '<sheetViews><sheetView><pane xSplit="1" ySplit="2" state="frozen"/></sheetView></sheetViews>'
        + data()
        + '<tableParts count="1"><tablePart/></tableParts>'
    )
    b = read_book(workbook(sheet, workbook_xml=wb))
    assert [(n.name, n.local_sheet, n.value, n.hidden) for n in b.defined_names] == [
        ("NA", 0, "S!$A$1", True),
        ("G", None, "1+2", False),
    ]
    assert b.sheets[0].freeze == (2, 1)
    for pane, want in (('xSplit="1e99" ySplit="nan"', (0, 2**32 - 1)), ('xSplit="-3"', None)):
        s = f'<sheetViews><sheetView><pane {pane} state="frozenSplit"/></sheetView></sheetViews>' + data()
        assert read_book(workbook(s)).sheets[0].freeze == want


def test_normalized_parts_and_odd_styles() -> None:
    from xlframes.xlsx._styles import normalized, read_styles  # noqa: PLC0415

    assert normalized('<fill a="1"><patternFill><fgColor rgb="1"/></patternFill>t</fill>') == (
        '<fill a="1"><patternFill><fgColor rgb="1"/></patternFill>t</fill>'
    )
    sheet = read_styles(
        b'<styleSheet xmlns:mc="m"><mc:AlternateContent><mc:Choice Requires="x">text<fonts/></mc:Choice>'
        b'</mc:AlternateContent><borders><border><left style="thin"/><diagonal><color rgb="FF000000"/></diagonal>'
        b'<top><color rgb="FF000000"/></top></border></borders><cellXfs><xf borderId="0"/></cellXfs></styleSheet>'
    )
    assert sheet.styles[0].borders[0] is not None


def test_pivots_of_odd_packages() -> None:
    import io  # noqa: PLC0415
    import zipfile  # noqa: PLC0415

    from xlframes.look import pivot_areas  # noqa: PLC0415

    from .helpers import rels  # noqa: PLC0415

    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("_rels/.rels", rels())
    assert pivot_areas(out.getvalue()) == []
    wb = '<workbook xmlns:r="x"><sheets><sheet name="A"/><sheet name="B" r:id="rId1"/></sheets></workbook>'
    raw = workbook(data(), workbook_xml=wb)
    src = zipfile.ZipFile(io.BytesIO(raw))
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for i in src.infolist():
            z.writestr(i, src.read(i))
        z.writestr("xl/worksheets/_rels/sheet1.xml.rels", rels(("p", "pivotTable", "../p.xml")))
        z.writestr("xl/p.xml", '<pivotTableDefinition name="Q"><location ref="B2:C3"/></pivotTableDefinition>')
    assert [[(p.name, p.area, p.style) for p in s] for s in pivot_areas(out.getvalue())] == [
        [],
        [("Q", (1, 1, 2, 2), None)],
    ]


def test_column_stripes_alternate() -> None:
    from xlframes.look._table import Table  # noqa: PLC0415

    t = Table.of('<table ref="A1:D4" name="T"><tableStyleInfo showColumnStripes="1"/></table>')
    assert t is not None
    assert t.region("secondColumnStripe", {}, 2, 0) is None
    assert t.region("firstColumnStripe", {}, 2, 1) is None


def test_pretty_printed_parts_and_missing_tables() -> None:
    import io  # noqa: PLC0415
    import zipfile  # noqa: PLC0415

    from xlframes.model import DateSystem, weekday  # noqa: PLC0415
    from xlframes.xlsx._styles import normalized, read_styles  # noqa: PLC0415

    from .helpers import rels  # noqa: PLC0415

    assert weekday(0, DateSystem.V1904) == 6
    assert weekday(-1, DateSystem.V1904) is None
    assert normalized("<a>t<b/></a>") == "<a>t<b/></a>"
    sheet = read_styles(
        b"<styleSheet>\n  <fonts>\n    <font>\n      <b/>\n    </font>\n  </fonts>\n  <dxfs>\n    <dxf>\n"
        b'      <font><b/></font>\n    </dxf>\n  </dxfs>\n  <cellXfs><xf fontId="0"/></cellXfs>\n</styleSheet>'
    )
    assert sheet.styles[0].bold
    assert sheet.dxfs == ["\n      <font><b/></font>\n    "]
    wb = '<workbook xmlns:r="x">\n <sheets>\n  <sheet name="S" r:id="rId1"/>\n </sheets>\n</workbook>'
    sheet_xml = data() + '<tableParts count="1"><tablePart r:id="t"/></tableParts>'
    src = zipfile.ZipFile(io.BytesIO(workbook(sheet_xml, workbook_xml=wb)))
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for i in src.infolist():
            z.writestr(i, src.read(i))
        z.writestr("xl/worksheets/_rels/sheet1.xml.rels", rels(("t", "table", "../tables/missing.xml")))
    assert read_book(out.getvalue()).sheets[0].tables == []
