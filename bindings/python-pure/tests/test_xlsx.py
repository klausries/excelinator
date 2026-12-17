# SPDX-License-Identifier: MIT OR Apache-2.0
"""The reader of `.xlsx` files, rule by rule (the comparison with Rust is in tests_rust)."""

from __future__ import annotations

import io
import pathlib
import zipfile

import openpyxl
import polars as pl
import pytest

import xlframes
from xlframes.frame import CELLS_SCHEMA
from xlframes.xlsx import CellError, WorkbookError, parse_a1, read_book
from xlframes.xlsx._cells import parse_range, rich_xml
from xlframes.xlsx._package import Limits, Package, PackageError, normalize_key, rels_part_for, resolve_target
from xlframes.xlsx._xml import Attrs, Capture, XmlError, decode, escape_attr_plain, unescape_xstring, walk

from .helpers import NS, data, rels, workbook


def cells(xlsx: bytes) -> list[tuple[object, ...]]:
    b = read_book(xlsx)
    c = b.cells
    return list(zip(c.row, c.col, c.kind, c.num, c.text, c.formula, c.style, strict=True))


def test_values_of_every_kind() -> None:
    sheet = data(
        '<row r="1"><c r="A1"><v>1.5</v></c><c r="B1" t="b"><v>1</v></c><c r="C1" t="b"><v>false</v></c>'
        '<c r="D1" t="b"><v>x</v></c><c r="E1" t="e"><v>#N/A</v></c><c r="F1" t="str"><v>a_x0041_</v></c>'
        '<c r="G1" t="str"/><c r="H1" t="inlineStr"><is><t>in</t></is></c><c r="I1" t="inlineStr"/>'
        '<c r="J1" t="s"><v>0</v></c><c r="K1"><v> </v></c><c r="L1"><v>NaN</v></c><c r="M1" t="s"/></row>'
    )
    got = cells(workbook(sheet, strings="<si><t>shared</t></si>"))
    assert got == [
        (0, 0, 1, 1.5, None, None, 0),
        (0, 1, 3, 1.0, None, None, 0),
        (0, 2, 3, 0.0, None, None, 0),
        (0, 4, 4, 0.0, "#N/A", None, 0),
        (0, 5, 2, 0.0, "aA", None, 0),
        (0, 7, 2, 0.0, "in", None, 0),
        (0, 9, 2, 0.0, "shared", None, 0),
        (0, 11, 4, 0.0, "#NUM!", None, 0),
    ]


def test_iso_dates() -> None:
    sheet = data(
        '<row r="1"><c r="A1" t="d"><v>2021-01-02</v></c><c r="B1" t="d"><v>2021-01-02T12:00:00Z</v></c>'
        '<c r="C1" t="d"><v>06:00</v></c><c r="D1" t="d"><v>not a date</v></c><c r="E1" t="d"><v> </v></c></row>'
    )
    b = read_book(workbook(sheet))
    assert b.cells.num[:3] == [44198.0, 44198.5, 0.25]
    assert b.cells.iso == [1, 2, 3, 0]
    assert b.cells.text[3] == "not a date"
    b1904 = read_book(workbook(data('<row><c t="d"><v>1904-01-02</v></c></row>'), date1904=True))
    assert b1904.cells.num == [1.0]


def test_shared_formulas_move_from_their_master() -> None:
    sheet = data(
        '<row r="1"><c r="C1"><f t="shared" ref="C1:C3" si="0">A1*B$1</f><v>1</v></c></row>'
        '<row r="2"><c r="C2"><f t="shared" si="0"/><v>2</v></c></row>'
        '<row r="3"><c r="C3"><f t="shared" si="0"/><v>3</v></c><c r="D3"><f t="shared" si="9"/></c></row>'
        '<row r="4"><c r="C4"><f t="shared" si="1">SUM(</f></c></row>'
        '<row r="5"><c r="C5"><f t="shared" si="1"/></c></row>'
        '<row r="6"><c r="A6"><f t="array" ref="A6:A7">B6:B7*2</f><v>4</v></c><c r="B6"><v>8</v></c></row>'
    )
    b = read_book(workbook(sheet))
    assert b.cells.formula == ["A1*B$1", "A2*B$1", "A3*B$1", "SUM(", "SUM(", "B6:B7*2", None]
    assert b.cells.array_ref == [None, None, None, None, None, "A6:A7", None]


def test_empty_cells_are_kept_only_with_a_format() -> None:
    styles = (
        '<numFmts><numFmt numFmtId="164" formatCode="0.0_x0020_"/><numFmt numFmtId="165" formatCode=""/></numFmts>'
        '<cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="164"/><xf numFmtId="165"/><xf numFmtId="99"/>'
        "<xf/></cellXfs>"
    )
    sheet = (
        '<cols><col min="2" max="2" style="1"/><col min="2" max="3"/><col min="0" max="1"/><col min="5"/>'
        '<col min="9" max="7"/></cols>'
        + data(
            '<row r="1"><c r="A1" s="0"/><c r="B1" s="0"/><c r="C1" s="2"/><c r="D1" s="77"/></row>',
            '<row r="2" s="1" customFormat="1"><c r="A2" s="0"/></row>',
            '<row r="3" s="9" customFormat="1"><c r="A3" s="0"/></row>',
        )
    )
    b = read_book(workbook(sheet, styles=styles))
    assert b.num_formats == ["General", "mm-dd-yy", "0.0 ", "", "General", "General"]
    assert [(r, c, s) for r, c, s in zip(b.cells.row, b.cells.col, b.cells.style, strict=True)] == [
        (0, 1, 0),
        (0, 2, 2),
        (1, 0, 0),
    ]


def test_styles_skip_markup_compatibility_choices() -> None:
    styles = (
        '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
        '<mc:Choice Requires="x"><numFmts><numFmt numFmtId="164" formatCode="choice"/></numFmts></mc:Choice>'
        '<mc:Fallback><numFmts><numFmt numFmtId="164" formatCode="fallback"/></numFmts></mc:Fallback>'
        '</mc:AlternateContent><cellXfs><xf numFmtId="164"/></cellXfs>'
    )
    assert read_book(workbook(data(), styles=styles)).num_formats == ["fallback"]


def test_rich_and_phonetic_text() -> None:
    strings = (
        "<si><r><rPr><b/></rPr><t>bo</t></r><r><t>ld</t></r></si>"
        '<si><t xml:space="preserve">plain</t></si><si><t>漢</t><rPh sb="0" eb="1"><t>かん</t></rPh></si>'
    )
    sheet = data(
        '<row><c t="s"><v>0</v></c><c t="s"><v>1</v></c><c t="s"><v>2</v></c>'
        '<c t="inlineStr"><is><r><t>a</t></r><r><t>b</t></r></is></c><c t="s"><f>"x"</f><v>0</v></c></row>'
    )
    b = read_book(workbook(sheet, strings=strings))
    assert b.cells.text == ["bold", "plain", "漢", "ab", "bold"]
    assert b.cells.rich == [
        "<r><rPr><b/></rPr><t>bo</t></r><r><t>ld</t></r>",
        None,
        '<t>漢</t><rPh sb="0" eb="1"><t>かん</t></rPh>',
        "<r><t>a</t></r><r><t>b</t></r>",
        None,
    ]
    assert rich_xml("") is None


def test_positions_without_addresses_and_float_spelling() -> None:
    sheet = data("<row><c><v>1.0</v></c><c><v>2</v></c><c><v>1E2</v></c></row><row><c><v>3.5</v></c></row>")
    b = read_book(workbook(sheet))
    assert list(zip(b.cells.row, b.cells.col, strict=True)) == [(0, 0), (0, 1), (0, 2), (1, 0)]
    assert b.cells.float_text == [True, False, True, False]


def test_sheets_of_other_kinds_and_states() -> None:
    wb = (
        f'<workbook {NS} xmlns:r="x"><workbookPr date1904="true"/><sheets><sheet name="A" r:id="rId1"/>'
        '<sheet name="B" state="hidden" r:id="rC"/><sheet name="C" state="veryHidden" r:id="rO"/>'
        '<sheet name="D" r:id="missing"/></sheets></workbook>'
    )
    xlsx = workbook(
        data(),
        workbook_xml=wb,
        extra_rels=[("rC", "chartsheet", "chartsheets/sheet1.xml"), ("rO", "dialogsheet", "x.xml")],
    )
    b = read_book(xlsx)
    assert [(s.name, s.state, s.kind) for s in b.sheets] == [
        ("A", "visible", "worksheet"),
        ("B", "hidden", "chartsheet"),
        ("C", "veryHidden", "other"),
        ("D", "visible", "other"),
    ]
    assert b.date1904


def test_theme_is_kept_as_text() -> None:
    theme = '<?xml version="1.0"?>\n<a:theme xmlns:a="x" name="T"/>'
    xlsx = workbook(
        data(), extra_rels=[("rH", "theme", "theme/theme1.xml")], extra_parts={"xl/theme/theme1.xml": theme}
    )
    assert read_book(xlsx).theme == '<a:theme xmlns:a="x" name="T"/>'
    bad = workbook(
        data(), extra_rels=[("rH", "theme", "theme/theme1.xml")], extra_parts={"xl/theme/theme1.xml": b"\xff"}
    )
    assert read_book(bad).theme is None
    plain = workbook(
        data(), extra_rels=[("rH", "theme", "theme/theme1.xml")], extra_parts={"xl/theme/theme1.xml": "<t/>"}
    )
    assert read_book(plain).theme == "<t/>"


@pytest.mark.parametrize(
    ("sheet", "message"),
    [
        (data('<row><c t="s"><v>5</v></c></row>'), "out of range"),
        (data("<row><c><v>abc</v></c></row>"), "not a number"),
        (data("<row><c><v>1_0</v></c></row>"), "not a number"),
    ],
)
def test_cells_the_reader_refuses(sheet: str, message: str) -> None:
    with pytest.raises(CellError, match=message):
        read_book(workbook(sheet))


def test_packages_the_reader_refuses() -> None:
    with pytest.raises(WorkbookError, match="not a zip"):
        read_book(b"no zip")
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("_rels/.rels", rels())
    with pytest.raises(WorkbookError, match="no workbook part"):
        read_book(out.getvalue())
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("_rels/.rels", rels(("rId1", "officeDocument", "../../x.xml")))
    with pytest.raises(WorkbookError, match="bad workbook target"):
        read_book(out.getvalue())
    escaping = workbook(data(), extra_rels=[("rS", "sharedStrings", "../../../s.xml")])
    with pytest.raises(WorkbookError, match="leaves the package"):
        read_book(escaping)
    with pytest.raises(WorkbookError, match="DOCTYPE"):
        read_book(workbook(data(), workbook_xml="<!DOCTYPE w><workbook/>"))


def test_glued_attributes_are_read_as_quick_xml_reads_them() -> None:
    wb = f'<workbook {NS} {"xmlns:r"}="x"><sheets><sheet name="A"r:id="rId1"/></sheets></workbook>'
    assert [s.name for s in read_book(workbook(data(), workbook_xml=wb)).sheets] == ["A"]
    with pytest.raises(WorkbookError):
        read_book(workbook(data(), workbook_xml='<workbook a="1"b="2"><unclosed></workbook>'))
    with pytest.raises(WorkbookError):
        read_book(workbook(data(), workbook_xml="<workbook><unclosed></workbook>"))


def test_package_rules() -> None:
    assert normalize_key("/XL\\Workbook.XML") == "xl/workbook.xml"
    assert rels_part_for("") == "_rels/.rels"
    assert rels_part_for("/xl/workbook.xml") == "xl/_rels/workbook.xml.rels"
    assert resolve_target("xl/workbook.xml", "worksheets/sheet1.xml#frag") == "xl/worksheets/sheet1.xml"
    assert resolve_target("xl/workbook.xml", "/xl/./a/../b.xml?q") == "xl/b.xml"
    assert resolve_target("workbook.xml", "../x") is None
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("a.xml", "1")
        z.writestr("A.XML", "2")
    with pytest.raises(PackageError, match="duplicate"):
        Package(out.getvalue())
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("big", b"\0" * (3 << 20))
        z.writestr("dir/", b"")
        z.writestr("_rels/.rels", "<Other/>")
        z.writestr("x/_rels/a.rels", '<Relationships><Relationship Id="1"/></Relationships>')
        z.writestr("y/_rels/b.rels", "<Relationships")
    raw = out.getvalue()
    with pytest.raises(PackageError, match="ratio"):
        Package(raw, Limits(max_ratio=500))
    p = Package(raw, Limits(max_ratio=10**6))
    assert "dir/" not in p.names
    with pytest.raises(PackageError, match="root element"):
        p.relationships("")
    with pytest.raises(PackageError, match="without Type"):
        p.relationships("x/a")
    with pytest.raises(PackageError):
        p.relationships("y/b")
    with pytest.raises(PackageError, match="no part"):
        p.read("nothing")
    for limits, message in (
        (Limits(max_entries=1), "entries"),
        (Limits(max_ratio=10**6, max_part_size=1 << 20), "declares"),
        (Limits(max_ratio=10**6, max_total_size=1 << 20), "more than"),
    ):
        with pytest.raises(PackageError, match=message):
            Package(raw, limits)


def test_a_broken_part_is_a_package_error() -> None:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("a.xml", b"<a>" * 1000)
    raw = bytearray(out.getvalue())
    start = raw.index(b"a.xml") + 5
    raw[start + 5] ^= 0xFF
    with pytest.raises(PackageError):
        Package(bytes(raw)).read("a.xml")


def test_xml_helpers() -> None:
    assert unescape_xstring("a_x000D__x000A_b") == "a\r\nb"
    assert unescape_xstring("_xD83D__xDE00_") == "😀"
    assert unescape_xstring("_x00G1_") == "_x00G1_"
    assert escape_attr_plain('<a&"\n\t\r>') == "&lt;a&amp;&quot;&#10;&#9;&#13;&gt;"
    assert decode(b"\xef\xbb\xbfa") == "a"
    assert decode("﻿b".encode("utf-16-le")[2:].join([b"\xff\xfe", b""])) == "b"
    assert decode(b"\xfe\xff\x00c") == "c"
    with pytest.raises(XmlError):
        decode(b"\xff")
    a = Attrs([("x", "1"), ("val", "0")], [False, True])
    assert a.own() == [("x", "1")]
    assert a.all() == [("x", "1"), ("val", "0")]
    assert not a.flag()
    assert Attrs([], []).flag()

    class Echo:
        def __init__(self) -> None:
            self.seen: list[str] = []

        def start(self, name: str, attrs: Attrs) -> None:
            self.seen.append(f"<{name} {attrs.all()} {attrs.own()}")

        def end(self, name: str) -> None:
            self.seen.append(f"</{name}")

        def text(self, text: str) -> None:
            self.seen.append(text)

    e = Echo()
    walk('<a:x xmlns:a="u" xmlns="v" xml:space="preserve" b:c="1" d="2">t&amp;</a:x>'.encode("utf-16"), e)
    assert e.seen == [
        (
            "<x [('a', 'u'), ('xmlns', 'v'), ('xml:space', 'preserve'), ('c', '1'), ('d', '2')] "
            "[('xml:space', 'preserve'), ('d', '2')]"
        ),
        "t&",
        "</x",
    ]
    c = Capture()
    c.begin()
    c.start("r", Attrs([("a", '"')], [False]))
    c.start("extLst", Attrs([], []))
    c.start("ext", Attrs([], []))
    c.text("hidden")
    assert not c.end("ext")
    assert not c.end("extLst")
    c.text("<&>")
    assert not c.end("r")
    c.start("e", Attrs([], []))
    assert not c.end("e")
    assert c.end("si")
    assert c.take() == '<r a="&quot;">&lt;&amp;&gt;</r><e/>'


def test_addresses() -> None:
    assert parse_a1("B3") == (2, 1)
    assert parse_a1("b3") == (2, 1)
    for bad in ("", "3", "ABCD1", "A0", "A", "A1x", "A٣"):
        assert parse_a1(bad) is None
    assert parse_range("C3:A1") == (0, 0, 2, 2)
    assert parse_range("B2") == (1, 1, 1, 1)
    assert parse_range("B2:") is None


def test_read_cells_gives_the_long_table(tmp_path: pathlib.Path) -> None:
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws["A1"] = 1
    ws["B1"] = "x"
    ws["C1"] = "=A1*2"
    ws["A2"] = True
    ws["B2"] = 45000
    ws["B2"].number_format = "yyyy-mm-dd"
    path = tmp_path / "a.xlsx"
    wb.save(path)
    frame = xlframes.read_cells(path)
    assert frame.schema == CELLS_SCHEMA
    assert frame.select("row", "col", "kind", "num", "text", "formula", "is_date").rows() == [
        (0, 0, 1, 1.0, None, None, False),
        (0, 1, 2, None, "x", None, False),
        (0, 2, 0, None, None, "A1*2", False),
        (1, 0, 3, 1.0, None, None, False),
        (1, 1, 1, 45000.0, None, None, True),
    ]
    same = [xlframes.read_cells(path.read_bytes()), xlframes.read_cells(io.BytesIO(path.read_bytes()))]
    for f in same:
        assert f.equals(frame)
    assert isinstance(frame, pl.DataFrame)


def test_the_rest_of_a_sheet_part() -> None:
    sheet = (
        '<cols><col min="1" max="1" style="9"/></cols>\n'
        + data(
            '\n  <row r="1"><c r="A1" t="inlineStr"><is><t>a</t><rPh><t>b</t></rPh><t>c</t></is></c></row>\n',
            '<row r="2"><c r="A2" s="0"/></row>',
        )
        + '<mergeCells><mergeCell ref="A1:B2"/><mergeCell ref="bad"/></mergeCells>'
    )
    xlsx = workbook(sheet)
    b = read_book(xlsx)
    assert b.cells.text == ["ac"]
    p = Package(xlsx)
    assert p.relationships("xl/worksheets/sheet1.xml").items == ()
    odd = workbook(
        data(),
        extra_parts={
            "_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml")).replace(
                "</Relationships>", "<Other/></Relationships>"
            )
        },
    )
    assert read_book(odd).sheets[0].name == "Sheet1"


def test_odd_but_well_formed_parts() -> None:
    sheet = data('<row><foo/><c r="A1"> <extLst/><v>1<b/></v><f>A2</f></c><c r="B1"><c r="C1"><v>2</v></c></c></row>')
    styles = '<numFmts><numFmt formatCode="x"/></numFmts><cellXfs><xf/></cellXfs>'
    b = read_book(workbook(sheet, strings="<si><t>a</t>b</si>tail", styles=styles))
    assert b.cells.formula == ["A2", None]
    assert b.cells.num == [1.0, 2.0]
    missing = workbook(
        data(),
        extra_rels=[("rH", "theme", "theme/none.xml"), ("rT", "styles", "none.xml")],
    )
    got = read_book(missing)
    assert got.theme is None
    assert got.num_formats == ["General"]
