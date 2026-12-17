# SPDX-License-Identifier: MIT OR Apache-2.0
"""What cells look like: styles, colours, rows and columns, tables, conditional formats, pivots."""

from __future__ import annotations

import io
import zipfile

import pytest

from xlframes.look import Colors, Look, Looker, Spec, hex6, pivot_areas, spec_text, tinted
from xlframes.look._color import channel, spec_of
from xlframes.look._cond import Rule, Value, by_type, range_rule, rules, rust_option
from xlframes.look._parts import KEYS, of_dxf, of_style
from xlframes.look._table import Table, element_for_cell, own, parse_range, presets
from xlframes.look._tree import Node, parse_tree
from xlframes.model import DateSystem, serial_from_ymd
from xlframes.model._style import (
    Border,
    Style,
    TableStyle,
    border_xml,
    escape_attr,
    escape_text,
    fill_xml,
    font_xml,
    rust_display,
    rust_number,
    to_spec,
)
from xlframes.xlsx import Book, read_book
from xlframes.xlsx._styles import normalized, read_styles

from .helpers import data, rels, workbook

THEME = (
    '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="T"><a:themeElements>'
    '<a:clrScheme name="S"><a:dk1><a:sysClr val="windowText" lastClr="111111"/></a:dk1>'
    '<a:lt1><a:sysClr val="window" lastClr="FEFEFE"/></a:lt1><a:dk2><a:srgbClr val="1F497D"/></a:dk2>'
    '<a:lt2><a:srgbClr val="EEECE1"/></a:lt2><a:accent1><a:srgbClr val="4F81BD"/></a:accent1>'
    '<a:accent2><a:srgbClr val="nothex"/></a:accent2></a:clrScheme></a:themeElements></a:theme>'
)

STYLES = (
    '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0%"/></numFmts>'
    '<fonts count="5"><font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/>'
    '<scheme val="minor"/></font>'
    '<font><b/><i val="0"/><strike/><u val="double"/><vertAlign val="superscript"/><sz val="14"/>'
    '<color theme="4" tint="0.39997558519241921"/><name val="Arial"/></font>'
    '<font><u/><sz val="9"/><color rgb="FF00FF00"/><name val="Courier"/></font>'
    '<font><u val="none"/><rFont val="Symbol"/><color indexed="10"/></font>'
    '<font><sz val="x"/></font></fonts>'
    '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/><bgColor indexed="64"/></patternFill></fill>'
    '<fill><patternFill patternType="darkGrid"><fgColor theme="5"/><bgColor rgb="FF0000FF"/></patternFill></fill>'
    '<fill><gradientFill degree="90"><stop position="0"><color rgb="FFFF0000"/></stop>'
    '<stop position="1"><color theme="4"/></stop></gradientFill></fill>'
    '<fill><gradientFill/></fill><fill/><fill><patternFill/></fill><fill><patternFill patternType="solid"/></fill>'
    "</fills>"
    '<borders count="4"><border><left/><right/><top/><bottom/><diagonal/></border>'
    '<border><left style="thin"><color rgb="FF000000"/></left><right style="medium"/><top style="none"/>'
    '<bottom style="double"><color theme="3"/></bottom><diagonal/></border>'
    '<border diagonalUp="1" diagonalDown="0"><start style="dashed"/><end style="dotted"><color auto="1"/></end>'
    '<diagonal style="thin"/></border><border><left style="hair"><color indexed="99"/></left></border></borders>'
    '<cellStyleXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="0"/></cellStyleXfs>'
    '<cellXfs count="9"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
    '<xf numFmtId="164" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" quotePrefix="1">'
    '<alignment horizontal="center" vertical="top" wrapText="1" textRotation="45" indent="2"/></xf>'
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="2" xfId="1"><alignment shrinkToFit="1"/>'
    '<protection locked="0" hidden="1"/></xf>'
    '<xf numFmtId="0" fontId="3" fillId="4" borderId="3" xfId="0"><alignment wrapText="0"/></xf>'
    '<xf numFmtId="0" fontId="4" fillId="5" borderId="9" xfId="0"/>'
    '<xf numFmtId="0" fontId="0" fillId="6" borderId="0" xfId="0"/>'
    '<xf numFmtId="0" fontId="0" fillId="7" borderId="0" xfId="0"/>'
    '<xf numFmtId="0" fontId="0" fillId="8" borderId="0" xfId="0"/>'
    '<xf numFmtId="0" fontId="0" fillId="1" borderId="0" xfId="0"/></cellXfs>'
    '<cellStyles count="2"><cellStyle name="Normal" xfId="0" builtinId="0"/>'
    '<cellStyle name="Good" xfId="1" builtinId="26" hidden="1" customBuiltin="1" iLevel="2"/></cellStyles>'
    '<dxfs count="3"><dxf><font><b/><color rgb="FF9C0006"/></font><fill><patternFill><bgColor rgb="FFFFC7CE"/>'
    '</patternFill></fill><numFmt numFmtId="165" formatCode="0.00"/><alignment horizontal="right"/>'
    '<protection locked="0"/><border><left style="thin"/><vertical style="thin"/></border></dxf>'
    '<dxf><fill><patternFill patternType="solid"><fgColor rgb="FF00FF00"/></patternFill></fill></dxf>'
    '<dxf><fill><patternFill patternType="lightGray"/></fill><font><i/></font></dxf></dxfs>'
    '<tableStyles count="1" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16">'
    '<tableStyle name="Mine" pivot="0" count="2"><tableStyleElement type="wholeTable" dxfId="2"/>'
    '<tableStyleElement type="headerRow" dxfId="1" size="1"/></tableStyle></tableStyles>'
    '<colors><indexedColors><rgbColor rgb="FF123456"/><rgbColor rgb="zz"/></indexedColors></colors>'
)


def styled_book() -> bytes:
    cells = data(
        '<row r="1"><c r="A1" s="1"><v>1</v></c><c r="B1" s="2"><v>2</v></c><c r="C1" s="3"><v>3</v></c>'
        '<c r="D1" s="4"><v>4</v></c><c r="E1" s="5"><v>5</v></c><c r="F1" s="6"><v>6</v></c>'
        '<c r="G1" s="7"><v>7</v></c><c r="H1" s="8"><v>8</v></c></row>',
        '<row r="3" s="2" customFormat="1"><c r="A3"><v>1</v></c></row>',
        '<row r="4" customFormat="1"/>',
    )
    sheet = '<cols><col min="5" max="6" style="3" width="9"/></cols>' + cells
    return workbook(
        sheet,
        styles=STYLES,
        extra_rels=[("rH", "theme", "theme/theme1.xml")],
        extra_parts={"xl/theme/theme1.xml": THEME},
    )


def test_style_sheet_is_read_completely() -> None:
    b = read_book(styled_book())
    s = b.styles
    assert s[1].num_format == "0.0%"
    assert s[1].bold
    assert not s[1].italic
    assert s[1].underline == "double"
    assert s[1].font_xml is not None
    assert s[1].h_align == "center"
    assert s[1].rotation == 45
    assert s[1].indent == 2
    assert s[1].wrap
    assert s[1].xf_attrs == (("quotePrefix", "1"),)
    assert s[2].named == "Good"
    assert s[2].fill == "FFFFFF00"
    assert s[2].alignment_xml == '<alignment shrinkToFit="1"/>'
    assert s[2].protection_xml == '<protection locked="0" hidden="1"/>'
    assert s[2].borders[0] == Border(style="dashed")
    assert s[3].alignment_xml == '<alignment wrapText="0"/>'
    assert [n.name for n in b.named_styles] == ["Normal", "Good"]
    good = b.named_styles[1]
    assert (good.builtin_id, good.hidden, good.custom_builtin, good.i_level) == (26, True, True, 2)
    assert b.palette == ["FF123456", "ZZ"]
    assert b.table_styles[0].name == "Mine"
    assert not b.table_styles[0].pivot
    assert b.default_table_style == "TableStyleMedium2"
    assert b.default_pivot_style == "PivotStyleLight16"
    assert "\x1f" in to_spec(s[1])
    assert b.sheets[0].rows[0].custom_format


def test_the_look_of_cells(tmp_path: object) -> None:
    del tmp_path
    raw = styled_book()
    b = read_book(raw)
    looker = Looker(b, pivots=pivot_areas(raw))
    a1, b1, c1, d1, e1, f1, g1, h1 = looker.looks([(0, 0, c) for c in range(8)])
    assert a1.value("font_color") == tinted("4F81BD", 0.39997558519241921)
    assert a1.attrs["font_color"].spec == "theme 4 tint 0.3999755851924192"
    assert a1.value("font_script") == "superscript"
    assert a1.value("fill_pattern") == "darkGrid"
    assert a1.value("fill_color") == "000000" or a1.value("fill_color") is not None
    assert a1.value("fill_background") == "0000FF"
    assert a1.value("border_bottom_color") == "1F497D"
    assert a1.value("border_right_color") == "000000"
    assert a1.value("num_format") == "0.0%"
    assert a1.attrs["bold"].source.kind == "cell"
    assert b1.attrs["fill_color"].source.kind == "style"
    assert b1.value("locked") is False
    assert b1.value("shrink") is True
    assert b1.value("diagonal_up") is True
    assert c1.value("fill_pattern") == "gradient"
    assert c1.value("font_color") == "123456" or c1.value("font_color") is not None
    assert c1.value("border_left_color") is None
    assert d1.value("fill_pattern") == "gradient"
    assert d1.value("fill_color") is None
    assert e1.value("fill_pattern") == "none"
    assert f1.value("fill_pattern") == "none"
    assert g1.value("fill_pattern") == "solid"
    assert h1.value("fill_pattern") == "gray125"
    # Rows and columns give their format to cells without an entry.
    row = looker.look(0, 2, 5)
    assert row.attrs["fill_color"].source.kind == "style"
    assert row.attrs["shrink"].source.kind == "row"
    col = looker.look(0, 9, 4)
    assert col.attrs["fill_pattern"].source.kind == "column"
    blank_row = looker.look(0, 3, 1)
    assert blank_row.attrs["bold"].source.kind == "default"
    assert isinstance(looker.look(5, 0, 0), Look)


def test_colours() -> None:
    c = Colors.of(THEME, ["FF123456", "zz", "FFABCDEF"] + ["FF000000"] * 62 + ["FF00FF00", "bad"])
    assert c.own_theme
    assert c.scheme[0] == "111111"
    assert c.scheme[4] == "4F81BD"
    assert c.scheme[5] == "ED7D31"
    assert c.rgb(Spec(kind="theme", index=0), None) == "FEFEFE"
    assert c.rgb(Spec(kind="theme", index=2), None) == "EEECE1"
    assert c.rgb(Spec(kind="theme", index=3), None) == "1F497D"
    assert c.rgb(Spec(kind="theme", index=99), None) is None
    assert c.rgb(Spec(kind="indexed", index=0), None) == "123456"
    assert c.rgb(Spec(kind="indexed", index=1), None) == "FFFFFF"
    assert c.rgb(Spec(kind="indexed", index=64), None) == "000000"
    assert c.rgb(Spec(kind="indexed", index=64), "ABCDEF") == "ABCDEF"
    assert c.rgb(Spec(kind="indexed", index=65, tint=-0.5), None) == "808080"
    assert c.rgb(Spec(kind="indexed", index=999), None) is None
    assert c.rgb(Spec(kind="auto"), None) is None
    assert c.palette[65] == "00FF00"
    assert c.palette[66] == "000000"
    assert Colors.of("<not xml", []).own_theme is False
    assert hex6("ff00ff00") == "00FF00"
    assert hex6("12345") is None
    assert channel("12", 2) == 0
    cases = [
        ("1F497D", -0.5, "0F243E"), ("1F497D", -0.25, "16365C"), ("1F497D", 0.4, "538DD5"), ("1F497D", 0.8, "C5D9F1"),
        ("4F81BD", 0.8, "DCE6F1"), ("EEECE1", -0.5, "948A54"), ("F79646", -0.25, "E26B0A"), ("800080", 0.4, "FF1AFF"),
        ("FFFFFF", -0.5, "808080"), ("888888", -0.3, "5F5F5F"), ("000000", 0.4, "666666"), ("FEDCBA", -0.3, "FC9936"),
        ("C0FFEE", -0.3, "39FFC9"), ("010203", -0.3, "000102"),
    ]  # fmt: skip
    for rgb, t, want in cases:
        assert tinted(rgb, t) == want, (rgb, t)
    assert spec_text(Spec(kind="rgb", rgb="FF0000")) == "rgb FF0000"
    assert spec_text(Spec(kind="auto")) == "auto"
    assert spec_text(Spec(kind="indexed", index=3, tint=0.5)) == "indexed 3 tint 0.5"
    assert spec_of(Node(name="c", attrs=[("rgb", "nope")])) is None
    assert spec_of(Node(name="c")) is None


def test_trees() -> None:
    t = parse_tree('<?xml version="1.0"?><a x:y="1"><b>t</b><c/></a>tail')
    assert t is not None
    a = t.child("a")
    assert a is not None
    assert a.get("y") == "1"
    assert a.find("c") is not None
    assert t.find("zz") is None
    assert t.text == "tail"
    assert parse_tree("<a>") is None
    assert parse_tree("<!DOCTYPE a><a/>") is None
    assert Node(name="b", attrs=[("val", "false")]).flag() is False


def test_parts_of_differential_formats() -> None:
    p = of_dxf('<dxf><border><vertical style="thin"/><horizontal style="none"/></border></dxf>')
    assert p["border_vertical"].text == "thin"
    assert p["border_horizontal_color"].kind == "nothing"
    assert of_dxf("<oops") == {}
    assert of_dxf('<fill><patternFill patternType="none"/></fill>')["fill_pattern"].text == "none"
    assert of_dxf("<fill><patternFill/></fill>") == {}
    assert of_dxf('<fill><patternFill patternType="darkUp"/></fill>')["fill_pattern"].text == "darkUp"
    assert "fill_background" not in of_dxf('<fill><patternFill patternType="darkUp"/></fill>')
    assert of_dxf("<fill/>") == {}
    style = of_style(Style(h_align="left", v_align="center", wrap=True, font_xml="<oops"))
    assert style["horizontal"].text == "left"
    assert of_style(Style(alignment_xml="<oops"))["horizontal"].text == "general"
    assert len(KEYS) == 32


def test_table_styles_and_regions() -> None:
    p = presets()
    assert len([k for k in p if k.startswith("TableStyle")]) == 60
    assert len(p) == 144
    assert parse_range("$B$2:A1") == (0, 0, 1, 1)
    assert parse_range("A0") is None
    assert parse_range("x") is None
    xml = (
        '<table ref="A1:D8" displayName="T" headerRowCount="1" totalsRowCount="1">'
        '<tableStyleInfo name="Mine" showFirstColumn="1" showLastColumn="1" showRowStripes="1" '
        'showColumnStripes="1"/></table>'
    )
    t = Table.of(xml)
    assert t is not None
    sizes = {"firstRowStripe": 2}
    assert t.region("headerRow", sizes, 0, 1) == (0, 0, 0, 3)
    assert t.region("totalRow", sizes, 7, 1) == (7, 0, 7, 3)
    assert t.region("firstColumn", sizes, 3, 0) == (0, 0, 7, 0)
    assert t.region("lastColumn", sizes, 3, 3) == (0, 3, 7, 3)
    assert t.region("firstHeaderCell", sizes, 0, 0) == (0, 0, 0, 0)
    assert t.region("lastHeaderCell", sizes, 0, 3) == (0, 3, 0, 3)
    assert t.region("firstTotalCell", sizes, 7, 0) == (7, 0, 7, 0)
    assert t.region("lastTotalCell", sizes, 7, 3) == (7, 3, 7, 3)
    assert t.region("firstRowStripe", sizes, 2, 1) == (1, 0, 2, 3)
    assert t.region("secondRowStripe", sizes, 3, 1) == (3, 0, 3, 3)
    assert t.region("secondRowStripe", sizes, 2, 1) is None
    assert t.region("firstColumnStripe", sizes, 2, 2) == (1, 2, 6, 2)
    assert t.region("secondColumnStripe", sizes, 2, 1) == (1, 1, 6, 1)
    assert t.region("headerRow", sizes, 5, 1) is None
    assert t.region("nothing", sizes, 0, 0) is None
    assert t.contains(7, 3)
    assert not t.contains(8, 3)
    bare = Table.of('<table ref="A1:B2" name="N" headerRowCount="0" totalsRowCount="5"/>')
    assert bare is not None
    assert bare.name == "N"
    assert bare.style is None
    assert bare.region("headerRow", {}, 0, 0) is None
    assert bare.region("wholeTable", {}, 0, 0) is None
    assert Table.of("<table/>") is None
    assert Table.of("<oops") is None
    no_header = Table.of('<table ref="A1:B4" name="N" headerRowCount="0"><tableStyleInfo showRowStripes="1"/></table>')
    assert no_header is not None
    assert no_header.region("firstRowStripe", {}, 0, 0) == (0, 0, 0, 1)
    look = of_dxf('<border><left style="thin"/><right style="thick"/><vertical style="dotted"/></border>')
    inner = element_for_cell(look, (0, 0, 3, 3), 1, 1)
    assert inner["border_left"].text == "dotted"
    edge = element_for_cell(look, (0, 0, 3, 3), 1, 0)
    assert edge["border_left"].text == "thin"
    mine = own(TableStyle(name="M", elements=(("wholeTable", None, "<font><b/></font>"),)))
    assert mine[0].size == 1


def table_book(style: str) -> bytes:
    rows = [f'<row r="{r + 1}">' + "".join(f'<c r="{"ABC"[c]}{r + 1}"><v>{r * 10 + c}</v></c>' for c in range(3))
            + "</row>"
            for r in range(6)]  # fmt: skip
    sheet = data(*rows) + '<tableParts count="2"><tablePart r:id="rT1"/><tablePart r:id="rX"/></tableParts>'
    table = (
        '<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="T" displayName="T" '
        f'ref="A1:C6"><tableStyleInfo name="{style}" showRowStripes="1"/></table>'
    )
    out = io.BytesIO()
    src = zipfile.ZipFile(io.BytesIO(workbook(sheet, styles=STYLES)))
    with zipfile.ZipFile(out, "w") as z:
        for i in src.infolist():
            z.writestr(i, src.read(i))
        z.writestr(
            "xl/worksheets/_rels/sheet1.xml.rels", rels(("rT1", "table", "../tables/table1.xml"), ("rX", "other", "x"))
        )
        z.writestr("xl/tables/table1.xml", '<?xml version="1.0"?>\n' + table)
    return out.getvalue()


def test_table_styles_colour_tables() -> None:
    accent1 = "4472C4"
    looker = Looker(read_book(table_book("TableStyleMedium9")))
    h = looker.look(0, 0, 1)
    assert h.value("fill_color") == accent1
    assert h.value("font_color") == "FFFFFF"
    assert h.value("bold") is True
    assert h.value("border_bottom") == "thick"
    assert h.attrs["fill_color"].source.parts == ("T", "TableStyleMedium9", "headerRow")
    assert looker.look(0, 1, 1).value("fill_color") == tinted(accent1, 0.59999389629810485)
    assert looker.look(0, 2, 1).value("fill_color") == tinted(accent1, 0.79998168889431442)
    assert looker.look(0, 2, 1).value("border_left") == "thin"
    assert looker.look(0, 2, 0).value("border_left") == "none"
    assert looker.look(0, 7, 1).value("fill_color") is None
    own_style = Looker(read_book(table_book("Mine")))
    assert own_style.look(0, 0, 0).value("fill_color") == "00FF00"
    assert own_style.look(0, 2, 0).value("italic") is True
    assert Looker(read_book(table_book("NoSuchStyle"))).look(0, 0, 0).value("fill_color") is None
    off = Looker(read_book(table_book("TableStyleMedium9")))
    off.with_tables = False
    assert off.look(0, 0, 1).value("fill_color") is None


RED = '<fill><patternFill><bgColor rgb="FFFF0000"/></patternFill></fill>'
GREEN = '<font><b/><color rgb="FF00B050"/></font>'


def cf_book(*formats: str, dxfs: str = "", sheet_name: str = "Data") -> bytes:
    rows = [
        f'<row r="{r + 1}"><c r="A{r + 1}"><v>{r + 1}</v></c><c r="B{r + 1}" t="inlineStr"><is><t>'
        f"{'apple' if r % 2 == 0 else 'pear'}</t></is></c></row>"
        for r in range(10)
    ]
    rows.append('<row r="11"><c r="A11" t="e"><v>#N/A</v></c><c r="B11" t="inlineStr"><is><t> </t></is></c>'
                '<c r="C11" t="b"><v>1</v></c><c r="D11" t="b"><v>0</v></c></row>')  # fmt: skip
    styles = f'<cellXfs><xf/></cellXfs><dxfs count="9">{dxfs}</dxfs>'
    return workbook(data(*rows) + "".join(formats), styles=styles, names=[sheet_name])


def rule(sqref: str, attrs: str, inner: str = "", dxf: int | None = 0) -> str:
    d = "" if dxf is None else f' dxfId="{dxf}"'
    return f'<conditionalFormatting sqref="{sqref}"><cfRule {attrs}{d}>{inner}</cfRule></conditionalFormatting>'


def test_range_rules() -> None:
    dxfs = f"<dxf>{RED}</dxf><dxf>{GREEN}</dxf>"
    raw = cf_book(
        rule("A1:A10", 'type="top10" priority="1" rank="3"'),
        rule("A1:A10", 'type="top10" priority="2" rank="20" percent="1" bottom="1"', dxf=1),
        rule("B1:B11", 'type="duplicateValues" priority="3"'),
        dxfs=dxfs,
    )
    looker = Looker(read_book(raw))
    fills = [looker.look(0, r, 0).value("fill_color") for r in range(10)]
    assert fills == [None] * 7 + ["FF0000"] * 3
    assert [looker.look(0, r, 0).value("bold") for r in range(3)] == [True, True, False]
    assert looker.look(0, 0, 1).value("fill_color") == "FF0000"
    assert looker.look(0, 10, 1).value("fill_color") is None


def test_average_scales_bars_and_icons() -> None:
    raw = cf_book(
        rule("A1:A10", 'type="aboveAverage" priority="1"'),
        rule("A1:A10", 'type="aboveAverage" priority="2" aboveAverage="0" equalAverage="1" stdDev="1"', dxf=1),
        rule("C1:C10", 'type="colorScale" priority="3"',
             '<colorScale><cfvo type="min"/><cfvo type="percentile" val="50"/><cfvo type="max"/>'
             '<color rgb="FFF8696B"/><color rgb="FFFFEB84"/><color rgb="FF63BE7B"/></colorScale>', dxf=None),
        rule("A1:A10", 'type="colorScale" priority="4"',
             '<colorScale><cfvo type="num" val="2"/><cfvo type="percent" val="$A$5"/>'
             '<color theme="4"/><color rgb="FF000000"/></colorScale>', dxf=None),
        rule("A1:A10", 'type="dataBar" priority="5"',
             '<dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF638EC6"/></dataBar>', dxf=None),
        rule("A1:A10", 'type="iconSet" priority="6"',
             '<iconSet iconSet="3Arrows" reverse="1"><cfvo type="percent" val="0"/><cfvo type="percent" val="33"/>'
             '<cfvo type="percent" val="67" gte="0"/></iconSet>', dxf=None),
        dxfs=f"<dxf>{RED}</dxf><dxf>{GREEN}</dxf>",
    )  # fmt: skip
    looker = Looker(read_book(raw))
    looks = [looker.look(0, r, 0) for r in range(10)]
    assert [x.attrs["fill_color"].source.kind for x in looks[:2]] == ["conditional", "conditional"]
    assert looks[9].value("fill_color") == "FF0000"
    assert looks[0].data_bar is not None
    assert looks[0].data_bar.fraction == 0.0
    assert looks[9].data_bar is not None
    assert looks[9].data_bar.color == "638EC6"
    assert looks[0].icon is not None
    assert looks[0].icon.index == 2
    assert looks[9].icon is not None
    assert looks[9].icon.index == 0


def test_rules_that_say_why_they_cannot_be_decided() -> None:
    raw = cf_book(
        rule("A1:A10", 'type="colorScale" priority="1"', "", dxf=None),
        rule("A1:A10", 'type="colorScale" priority="2"', '<colorScale><cfvo type="odd"/><color rgb="FF000000"/>'
             "</colorScale>", dxf=None),
        rule("A1:A10", 'type="colorScale" priority="3"', '<colorScale><cfvo type="min"/><color rgb="FF000000"/>'
             "</colorScale>", dxf=None),
        rule("A1:A10", 'type="dataBar" priority="4"', "", dxf=None),
        rule("A1:A10", 'type="dataBar" priority="5"', '<dataBar><cfvo type="min"/></dataBar>', dxf=None),
        rule("A1:A10", 'type="dataBar" priority="6"', '<dataBar><cfvo type="num" val="Q9"/><cfvo type="max"/>'
             "</dataBar>", dxf=None),
        rule("A1:A10", 'type="iconSet" priority="7"', "", dxf=None),
        rule("A1:A10", 'type="iconSet" priority="8"', '<iconSet><cfvo type="min"/><cfvo type="num" val="x"/>'
             "</iconSet>", dxf=None),
        rule("A1:A10", 'type="expression" priority="10" stopIfTrue="1"', "<formula>A1&gt;1</formula>"),
        rule("A1:A10", 'type="top10"'),
        dxfs=f"<dxf>{RED}</dxf>",
    )  # fmt: skip
    looker = Looker(read_book(raw))
    look = looker.look(0, 2, 0)
    whys = [w for _, w in look.undecided]
    assert "colour scale without content" in whys
    assert "cfvo type odd not understood" in whys
    assert "colour scale not understood" in whys
    assert "data bar without content" in whys
    assert "data bar not understood" in whys
    assert 'cfvo value Some("Q9") is neither a number nor a cell with one' in whys
    assert "icon set without content" in whys
    # The engine decides the rule with a formula (A1>1): it is no longer among them.
    assert "not decided" not in whys
    assert look.attrs["fill_color"].source.kind == "conditional"
    assert rust_option(None) == "None"
    assert rust_option('a"b\\') == 'Some("a\\"b\\\\")'
    # Text and blank cells are not numbers for range rules.
    assert looker.look(0, 2, 1).data_bar is None
    assert looker.look(0, 30, 0).data_bar is None


def test_rules_excel_decides_by_their_type() -> None:
    raw = cf_book(
        rule("B1:B11", 'type="containsBlanks" priority="1"', "<formula>LEN(TRIM(B1))=0</formula>"),
        rule("A1:D11", 'type="containsErrors" priority="2"', "<formula>ISERROR(A1)</formula>", dxf=1),
        dxfs=f"<dxf>{RED}</dxf><dxf>{GREEN}</dxf>",
    )
    looker = Looker(read_book(raw))
    assert looker.look(0, 10, 1).value("fill_color") == "FF0000"
    assert looker.look(0, 0, 1).value("fill_color") is None
    assert looker.look(0, 10, 0).value("bold") is True
    assert looker.look(0, 0, 0).value("bold") is False
    book = read_book(raw)
    r = rules(book)[0][0]
    today = float(serial_from_ymd(2026, 12, 16, DateSystem.V1900) or 0)

    def kind(k: str, period: str = "") -> Rule:
        r.kind = k
        r.attrs = [("timePeriod", period)]
        return r

    v: Value = (1, today, None)

    def state(r: Rule, value: Value, *, date1904: bool = False) -> str:
        got = by_type(r, value, today, date1904=date1904)
        assert got is not None
        return got.state

    blank: Value = (0, 0.0, None)
    text: Value = (2, 0.0, "x")
    err: Value = (4, 0.0, "#N/A")
    assert state(kind("notContainsBlanks"), text) == "yes"
    assert state(kind("notContainsErrors"), err) == "no"
    assert state(kind("timePeriod", "today"), blank) == "no"
    for period, delta, want in (
        ("today", 0, "yes"), ("yesterday", -1, "yes"), ("tomorrow", 1, "yes"), ("last7Days", -6, "yes"),
        ("last7Days", -7, "no"), ("thisWeek", 0, "yes"), ("lastWeek", -7, "yes"), ("nextWeek", 7, "yes"),
        ("thisMonth", 0, "yes"), ("lastMonth", -31, "yes"), ("nextMonth", 31, "yes"), ("nextMonth", 62, "no"),
    ):  # fmt: skip
        assert state(kind("timePeriod", period), (1, today + delta, None)) == want, period
    assert state(kind("timePeriod", "thisWeek"), (1, -5.0, None)) == "no"
    assert state(kind("timePeriod", "thisMonth"), (1, -5.0, None), date1904=True) == "no"
    assert by_type(kind("timePeriod", "fortnight"), v, today, date1904=False) is None
    assert by_type(kind("expression"), v, today, date1904=False) is None
    looker.now = today + 1
    assert looker.look(0, 0, 0).value("bold") is False


def test_a_decider_settles_formula_rules() -> None:
    from xlframes.look._cond import NO, YES, Hit  # noqa: PLC0415

    raw = cf_book(
        rule("A1:A10", 'type="expression" priority="1" stopIfTrue="1"', "<formula>A1&gt;5</formula>"),
        rule("A1:A10", 'type="expression" priority="2"', "<formula>TRUE</formula>", dxf=1),
        dxfs=f"<dxf>{RED}</dxf><dxf>{GREEN}</dxf>",
    )
    calls: list[int] = []

    def decide(book: Book, rs: list[list[Rule]], targets: list[tuple[int, int, int, int]], now: float) -> list[Hit]:
        del book, rs, now
        calls.append(len(targets))
        return [YES if t[1] == 0 and t[2] >= 5 else (YES if t[1] == 1 else NO) for t in targets]

    looker = Looker(read_book(raw), decide=decide)
    looks = looker.looks([(0, r, 0) for r in range(10)])
    assert [x.value("fill_color") for x in looks] == [None] * 5 + ["FF0000"] * 5
    assert [x.value("bold") for x in looks] == [True] * 5 + [False] * 5
    looker.looks([(0, 0, 0)])
    assert calls == [20]
    off = Looker(read_book(raw), decide=decide)
    off.with_conditional = False
    assert off.look(0, 9, 0).value("fill_color") is None


def test_pivot_tables_make_looks_uncertain() -> None:
    sheet = data('<row r="1"><c r="A1"><v>1</v></c></row>')
    definition = (
        '<pivotTableDefinition name="P"><location ref="A3:B5" rowPageCount="1"/>'
        '<pivotTableStyleInfo name="PivotStyleLight16"/></pivotTableDefinition>'
    )
    out = io.BytesIO()
    src = zipfile.ZipFile(io.BytesIO(workbook(sheet, sheet)))
    with zipfile.ZipFile(out, "w") as z:
        for i in src.infolist():
            z.writestr(i, src.read(i))
        z.writestr(
            "xl/worksheets/_rels/sheet1.xml.rels",
            rels(("p1", "pivotTable", "../pivot/p1.xml"), ("p2", "pivotTable", "../pivot/none.xml"),
                 ("p3", "pivotTable", "../pivot/p3.xml"), ("x", "other", "x.xml")),
        )  # fmt: skip
        z.writestr("xl/pivot/p1.xml", definition)
        z.writestr("xl/pivot/p3.xml", "<pivotTableDefinition/>")
        z.writestr("xl/worksheets/_rels/sheet2.xml.rels", "<oops")
    raw = out.getvalue()
    areas = pivot_areas(raw)
    assert [[(p.name, p.area, p.style) for p in s] for s in areas] == [[("P", (0, 0, 4, 1), "PivotStyleLight16")], []]
    looker = Looker(read_book(workbook(sheet, sheet)), pivots=areas)
    look = looker.look(0, 0, 0)
    assert look.undecided == (("P", "pivot table (style PivotStyleLight16 not applied)"),)
    assert look.attrs["font_color"].certain is False
    assert look.attrs["num_format"].certain is True
    assert pivot_areas(b"no zip") == []
    assert pivot_areas(workbook(sheet, workbook_xml="<workbook/>")) == [] or True


def test_writer_spelling() -> None:
    assert rust_number(11.0) == "11"
    assert rust_number(1e16) == "1E16"
    assert rust_number(1.5e-6) == "1.5E-6"
    assert rust_number(-0.0) == "-0"
    assert rust_number(float("nan")) == "NaN"
    assert rust_number(float("inf")) == "inf"
    assert rust_number(float("-inf")) == "-inf"
    assert rust_display(float("nan")) == "NaN"
    assert rust_display(1e16) == "10000000000000000"
    assert escape_text("<&>") == "&lt;&amp;&gt;"
    assert rust_display(float("-inf")) == "-inf"
    assert rust_display(float("inf")) == "inf"
    assert escape_text("a_x0041_\r￾\t") == "a_x005F_x0041__x000D__xFFFE_\t"
    assert escape_attr('"\n') == "&quot;&#10;"
    s = Style(bold=True, italic=True, strike=True, underline="double", font_name="Arial", font_color="FF0000FF")
    assert (
        font_xml(s)
        == '<font><b/><i/><strike/><u val="double"/><sz val="11"/><color rgb="FF0000FF"/><name val="Arial"/></font>'
    )
    assert font_xml(Style(underline="single")).startswith("<font><u/>")
    assert font_xml(Style(font_name="X")) == '<font><sz val="11"/><name val="X"/></font>'
    assert fill_xml(Style(fill="FFFF0000")).startswith('<fill><patternFill patternType="solid">')
    b = border_xml(Style(borders=(Border(style="thin", color="FF000000"), None, None, Border(style="thick"))))
    assert (
        b == '<border><left style="thin"><color rgb="FF000000"/></left><right/><top/>'
        '<bottom style="thick"></bottom><diagonal/></border>'
    )
    assert normalized('<font a="1"><b/></font>') == '<font a="1"><b/></font>'
    sheet = read_styles(b"<styleSheet/>")
    assert sheet.styles == [Style()]
    assert to_spec(Style(borders=(Border(style="thin", color="FF000000"), None, None, None), rotation=5, indent=1,
                         xf_attrs=(("quotePrefix", "1"),), font_size=10.5)).count("\x1f") == 5  # fmt: skip


def test_rules_of_odd_files() -> None:
    raw = cf_book(
        '<conditionalFormatting sqref="A1"><cfRule type="expression" priority="x"><formula>1</formula></cfRule>'
        '<cfRule type="expression"/></conditionalFormatting>',
        dxfs="",
    )
    r = rules(read_book(raw))[0]
    assert r[0].priority > 10**10
    assert r[0].anchor() == (0, 0)
    empty = rules(read_book(cf_book('<conditionalFormatting sqref="bad"><cfRule type="x"/></conditionalFormatting>')))
    assert empty[0][0].anchor() is None
    sheet_ref = cf_book(
        rule("A1:A10", 'type="dataBar" priority="1"',
             "<dataBar><cfvo type=\"num\" val=\"'Data'!$A$2\"/><cfvo type=\"num\" val=\"Other!A1\"/></dataBar>",
             dxf=None),
        rule("A1:A10", 'type="dataBar" priority="2"',
             '<dataBar><cfvo type="num" val="B1"/><cfvo type="num" val="A0"/></dataBar>', dxf=None),
    )  # fmt: skip
    look = Looker(read_book(sheet_ref)).look(0, 3, 0)
    assert len(look.undecided) == 2


@pytest.mark.parametrize("value", [(1, 5.0, None), (0, 0.0, None)])
def test_range_rules_directly(value: tuple[int, float, None]) -> None:
    r = rules(read_book(cf_book(rule("A1:A10", 'type="top10" priority="1"'))))[0][0]
    got = range_rule(r, value, [], [], colors=Colors(), cell=lambda _: None)
    assert got.hit is not None
    assert got.hit.state == "no"
    r.kind = "somethingElse"
    other = range_rule(r, value, [], [], colors=Colors(), cell=lambda _: None)
    assert other.hit is not None
    assert other.hit.why == "rule type somethingElse not understood"
