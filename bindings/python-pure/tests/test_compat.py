# SPDX-License-Identifier: MIT OR Apache-2.0
"""The compatibility layer of the openpyxl facade: `read` as the Rust extension's dict, `Writer` with its
methods, both ways of saving (a new file, onto the original)."""

from __future__ import annotations

import io
import zipfile
from collections.abc import Callable

import openpyxl
import pytest
from openpyxl.comments import Comment as OpenpyxlComment
from openpyxl.workbook.defined_name import DefinedName as OpenpyxlName
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table as OpenpyxlTable

from xlframes.model._style import Border, Style, from_spec, to_spec
from xlframes.xlsx import compat, read_book
from xlframes.xlsx._fragments import (
    auto_filter_xml,
    clamp_tabs,
    freeze_views_xml,
    nested_attr,
    root_attr,
    root_tag,
    set_attr,
    strip_declaration,
    with_root_attr,
    without_rel_ids,
)
from xlframes.xlsx._opc import ContentTypes, Parts, Rels
from xlframes.xlsx._package import Package, PackageError, TargetMode
from xlframes.xlsx._xml import XmlError, children_raw, quick_check
from xlframes.xlsx.compat import Table, Writer, read, read_table

from .helpers import NS, NSR, R, data, rels, workbook

PKG_RELS = "http://schemas.openxmlformats.org/package/2006/relationships"


def parts(raw: bytes) -> dict[str, bytes]:
    z = zipfile.ZipFile(io.BytesIO(raw))
    return {i.filename: z.read(i) for i in z.infolist() if not i.is_dir()}


def zipped(files: dict[str, str | bytes]) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for name, body in files.items():
            z.writestr(name, body.encode() if isinstance(body, str) else body)
    return out.getvalue()


def replay(w: Writer, t: Table, *, origins: bool = True) -> None:
    """Everything of a read workbook into a writer, the way the facade does it."""
    w.set_date1904(t["date1904"])
    w.set_styles(t["style_spec"])
    if t["named_styles"]:
        w.set_named_styles([(n, spec, b, h) for n, spec, b, h, _c, _l in t["named_styles"]])
    for j, name in enumerate(t["sheet_names"]):
        w.add_sheet(name)
        if t["sheet_kind"][j]:
            w.set_sheet_kind(j, t["sheet_kind"][j])
        if origins:
            w.set_sheet_origin(j, j)
    rich, iso = dict(t["rich"]), dict(t["iso"])
    for i, s in enumerate(t["sheet"]):
        w.write(
            s,
            t["row"][i],
            t["col"][i],
            t["kind"][i],
            t["num"][i],
            t["text"][i],
            t["formula"][i],
            t["style"][i],
            t["array_ref"][i],
            t["float_text"][i],
            rich.get(i),
            iso.get(i, 0),
        )
    for s, r1, c1, r2, c2 in t["merges"]:
        w.merge(s, r1, r2, c1, c2)
    for s, first, last, width, cw, hidden, fit, level, coll, style, ph in t["columns"]:
        w.set_columns(s, first, last, width, cw, hidden, fit, level, coll, style, ph)
    for s, r, ht, ch, hid, lv, col, st, cf, top, bot, ph in t["rows"]:
        w.set_row(s, r, ht, ch, hid, lv, col, st, cf, top, bot, ph)
    for s, ref in t["auto_filter"]:
        w.set_auto_filter(s, ref)
    for s, attrs, f1, f2 in t["validations"]:
        w.add_validation(s, attrs, f1, f2)
    for s, start, end, size, picture, chart in t["drawings"]:
        w.add_drawing(s, start, end, size, picture, chart)
    for s, cell, author, text in t["comments"]:
        w.add_comment(s, cell, author, text)
    for s, xml in t["tables"]:
        w.add_table(s, xml)
    for s, sqref, rules in t["cond_formats"]:
        w.add_cond_format(s, sqref, rules)
    for s, cell, target, location, tooltip, display in t["hyperlinks"]:
        w.add_hyperlink(s, cell, target, location, tooltip, display)
    for s, rows, cols in t["freeze"]:
        w.set_freeze(s, rows, cols)
    for s, name, xml in t["extra"]:
        w.set_sheet_xml(s, name, xml)
    for name, local, value, hidden in t["defined_names"]:
        w.add_defined_name(name, value, None if local < 0 else local, hidden)
    for name, xml in t["workbook_extra"]:
        w.set_workbook_xml(name, xml)
    for kind, xml in t["properties"]:
        w.set_properties_xml(kind, xml)


def load(raw: bytes) -> Writer:
    w = Writer()
    replay(w, read_table(raw))
    return w


def png() -> bytes:
    return b"\x89PNG\r\n\x1a\n" + b"\x00" * 16


def openpyxl_book() -> bytes:
    """A workbook with most of what a sheet can hold, made by openpyxl."""
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Data"
    ws["A1"] = "Name"
    ws["B1"] = 1.5
    ws["C1"] = "=B1*2"
    ws["A2"] = "x"
    ws.merge_cells("A3:B4")
    ws.column_dimensions["B"].width = 20
    ws.row_dimensions[2].height = 30
    ws.freeze_panes = "B2"
    ws.auto_filter.ref = "A1:C2"
    ws["A1"].hyperlink = "https://example.org/"
    ws["A2"].comment = OpenpyxlComment("note", "Ann")
    dv = DataValidation(type="list", formula1='"a,b"', allow_blank=True, sqref="D1:D5")
    ws.add_data_validation(dv)
    second = wb.create_sheet("Table")
    second.append(["a", "b"])
    second.append([1, 2])
    second.add_table(OpenpyxlTable(displayName="T1", ref="A1:B2"))
    wb.create_sheet("Hidden").sheet_state = "hidden"
    wb.defined_names["Total"] = OpenpyxlName("Total", attr_text="Data!$B$1")
    wb.properties.creator = "Ann"
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


# --- reading -------------------------------------------------------------------------


def test_read_has_the_keys_and_shapes_of_the_rust_dict() -> None:
    raw = openpyxl_book()
    d = read(raw)
    t = read_table(raw)
    assert d == dict(t)
    assert len(d) == 37
    assert t["sheet_names"] == ["Data", "Table", "Hidden"]
    assert t["sheet_kind"] == [0, 0, 0]
    assert t["text"][:2] == ["Name", None]
    assert t["formula"][2] == "B1*2"
    assert t["merges"] == [(0, 2, 0, 3, 1)]
    assert t["freeze"] == [(0, 1, 1)]
    assert t["auto_filter"] == [(0, "A1:C2")]
    assert t["hyperlinks"] == [(0, "A1", "https://example.org/", None, None, None)]
    assert t["comments"] == [(0, "A2", "Ann", "note")]
    assert t["validations"][0][0] == 0
    assert ("sqref", "D1:D5") in t["validations"][0][1]
    assert t["validations"][0][2] == '"a,b"'
    assert t["tables"][0][0] == 1
    assert t["tables"][0][1].startswith("<table")
    assert ("Total", -1, "Data!$B$1", False) in t["defined_names"]
    assert [k for k, _ in t["properties"]] == ["core", "app"]
    assert t["dimensions"][0] == (0, 0, 0, 3, 2)


def test_read_refuses_xls_and_too_much_text(monkeypatch: pytest.MonkeyPatch) -> None:
    with pytest.raises(ValueError, match=r"\.xls"):
        read(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"\x00" * 100)
    raw = workbook(
        data('<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>0</v></c></row>'),
        strings="<si><t>abcdef</t></si>",
    )
    monkeypatch.setattr(compat, "_MAX_TEXT", 11)
    with pytest.raises(ValueError, match="4 GiB"):
        read(raw)
    monkeypatch.setattr(compat, "_MAX_TEXT", 12)
    assert read_table(raw)["text"] == ["abcdef", "abcdef"]


def test_read_iso_rich_and_kinds() -> None:
    raw = workbook(
        data(
            '<row r="1"><c r="A1" t="d"><v>2021-01-02</v></c><c r="B1" t="inlineStr"><is><r><rPr><b/></rPr><t>x</t>'
            '</r></is></c><c r="C1" t="e"><v>#N/A</v></c><c r="D1"><f t="array" ref="D1">1</f><v>1</v></c></row>'
        ),
        workbook_xml=f"<workbook {NS} {NSR}><sheets>"
        '<sheet name="S" sheetId="1" r:id="rId1"/><sheet name="C" sheetId="2" r:id="rC"/>'
        '<sheet name="O" sheetId="3" r:id="rMissing"/></sheets></workbook>',
        extra_rels=[("rC", "chartsheet", "chartsheets/sheet1.xml")],
    )
    t = read_table(raw)
    assert t["sheet_kind"] == [0, 1, 2]
    assert t["iso"] == [(0, 1)]
    assert t["rich"] == [(1, "<r><rPr><b/></rPr><t>x</t></r>")]
    assert t["kind"] == [1, 2, 4, 1]
    assert t["text"] == [None, "x", "#N/A", None]
    assert t["array_ref"] == [None, None, None, "D1"]


def sheet_with(
    *extra: str, rels_items: list[tuple[str, str, str]] | None = None, parts_: dict[str, bytes | str] | None = None
) -> bytes:
    """A one-sheet workbook whose sheet holds `extra` after its cells and has relationships of its own."""
    files: dict[str, bytes | str] = dict(parts_ or {})
    if rels_items:
        files["xl/worksheets/_rels/sheet1.xml.rels"] = rels(*rels_items)
    return workbook(data('<row r="1"><c r="A1"><v>1</v></c></row>') + "".join(extra), extra_parts=files)


def test_read_links_filters_and_validations() -> None:
    raw = sheet_with(
        '<customSheetViews><customSheetView guid="g"><autoFilter ref="Z1:Z2"/></customSheetView></customSheetViews>',
        '<autoFilter ref="A1:B9"/>',
        '<dataValidations count="2"><dataValidation type="whole" sqref="A1" error="a_x000D_b"><formula1>1</formula1>'
        '<formula2>9</formula2></dataValidation><dataValidation type="list" sqref="B1"><formula1/></dataValidation>'
        "</dataValidations>",
        '<hyperlinks><hyperlink ref="A1" r:id="rL" tooltip="t_x0041_"/><hyperlink ref="B1" location="S!A1"/>'
        '<hyperlink ref="C1" r:id="rNone"/><hyperlink location="nowhere"/></hyperlinks>',
        '<extLst><ext><dataValidation type="none"/></ext></extLst>',
        rels_items=[("rL", "hyperlink", "https://example.org/")],
    )
    t = read_table(raw)
    assert t["auto_filter"] == [(0, "A1:B9")]
    assert t["validations"] == [
        (0, [("type", "whole"), ("sqref", "A1"), ("error", "a\rb")], "1", "9"),
        (0, [("type", "list"), ("sqref", "B1")], None, None),
    ]
    assert t["hyperlinks"] == [
        (0, "A1", "https://example.org/", None, "tA", None),
        (0, "B1", None, "S!A1", None, None),
        (0, "C1", None, None, None, None),
    ]
    assert ("autoFilter" in [n for _, n, _ in t["extra"]]) is False


def test_read_comments_with_phonetic_runs_and_unknown_authors() -> None:
    comments = (
        f"<comments {NS}><authors><author>A_x0042_</author></authors><commentList>"
        '<comment ref="A1" authorId="0"><text><r><t>one </t></r><rPh><t>skip</t></rPh><t>two</t></text></comment>'
        '<comment ref="B1" authorId="7"><text><t>x</t></text></comment><comment authorId="bad"><text/></comment>'
        "</commentList></comments>"
    )
    raw = sheet_with(rels_items=[("rC", "comments", "../comments1.xml")], parts_={"xl/comments1.xml": comments})
    assert read_table(raw)["comments"] == [(0, "A1", "AB", "one two"), (0, "B1", "", "x"), (0, "", "AB", "")]
    missing = sheet_with(rels_items=[("rC", "comments", "../comments9.xml")])
    assert read_table(missing)["comments"] == []


XDR = 'xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"'
A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"'
C = 'xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"'


def point(tag: str, col: str, row: str) -> str:
    return (
        f"<xdr:{tag}><xdr:col>{col}</xdr:col><xdr:colOff>5</xdr:colOff><xdr:row>{row}</xdr:row>"
        f"<xdr:rowOff>-7</xdr:rowOff></xdr:{tag}>"
    )


def drawing_book(*anchors: str, chart: str = "", extra_rels: list[tuple[str, str, str]] | None = None) -> bytes:
    xml = f"<xdr:wsDr {XDR} {A} {C} {NSR}>{''.join(anchors)}</xdr:wsDr>"
    items = [
        ("rI", "image", "../media/image1.PNG"),
        ("rK", "chart", "../charts/chart1.xml"),
        ("rX", "image", "../media/missing.png"),
        ("rN", "image", "../media/noext"),
    ]
    return sheet_with(
        '<drawing r:id="rD"/>',
        rels_items=[("rD", "drawing", "../drawings/drawing1.xml")],
        parts_={
            "xl/drawings/drawing1.xml": xml,
            "xl/drawings/_rels/drawing1.xml.rels": rels(*items, *(extra_rels or [])),
            "xl/media/image1.PNG": png(),
            "xl/media/noext": b"raw",
            "xl/charts/chart1.xml": chart or f"<c:chartSpace {C}><c:chart/></c:chartSpace>",
        },
    )


PIC = '<xdr:pic><xdr:blipFill><a:blip r:embed="{}"/></xdr:blipFill></xdr:pic><xdr:clientData/>'
FRAME = (
    '<xdr:graphicFrame><a:graphic><a:graphicData><c:chart r:id="{}"/></a:graphicData></a:graphic></xdr:graphicFrame>'
)


def test_read_pictures_and_charts() -> None:
    raw = drawing_book(
        f"<xdr:twoCellAnchor>{point('from', '1', '2')}{point('to', ' 3 ', '99999999999')}{PIC.format('rI')}"
        "</xdr:twoCellAnchor>",
        f'<xdr:oneCellAnchor>{point("from", "-4", "x")}<xdr:ext cx="10" cy="bad"/>{FRAME.format("rK")}'
        "</xdr:oneCellAnchor>",
        chart=f'<c:chartSpace {C} {NSR}><c:chart/><c:externalData r:id="r1"><c:autoUpdate val="0"/></c:externalData>'
        '<c:userShapes r:id="r2"/></c:chartSpace>',
    )
    t = read_table(raw)
    first, second = t["drawings"]
    assert first == (0, (1, 5, 2, -7), (3, 5, 99999999999 & 0xFFFFFFFF, -7), None, ("png", png()), None)
    assert second[1:4] == ((0, 5, 0, -7), None, (10, 0))
    assert second[4] is None
    assert second[5] == f"<c:chartSpace {C} {NSR}><c:chart/></c:chartSpace>"


@pytest.mark.parametrize(
    "anchor",
    [
        "<xdr:absoluteAnchor/>",  # not an anchor this model has
        f"<xdr:twoCellAnchor>{point('from', '0', '0')}<xdr:sp/></xdr:twoCellAnchor>",  # a shape
        '<xdr:oneCellAnchor><xdr:pic><xdr:blipFill><a:blip r:link="rI"/></xdr:blipFill></xdr:pic></xdr:oneCellAnchor>',
        f"<xdr:oneCellAnchor>{PIC.format('rX')}</xdr:oneCellAnchor>",  # the picture's part is missing
        f"<xdr:oneCellAnchor>{PIC.format('rI')}{FRAME.format('rK')}</xdr:oneCellAnchor>",  # both
    ],
)
def test_drawings_with_anything_else_are_left_to_the_original(anchor: str) -> None:
    assert read_table(drawing_book(anchor))["drawings"] == []


def test_drawings_that_cannot_be_read_are_left_out() -> None:
    assert read_table(drawing_book("<xdr:oneCellAnchor>", chart="x"))["drawings"] == []  # not well-formed
    raw = drawing_book(f"<xdr:oneCellAnchor>{FRAME.format('rK')}</xdr:oneCellAnchor>", chart="")
    files = parts(raw)
    files["xl/charts/chart1.xml"] = b"\xff\xfe\x00\xd8"  # no text
    assert read_table(zipped(dict(files.items())))["drawings"] == []
    blip_only = drawing_book(f"<xdr:oneCellAnchor>{PIC.format('rN')}</xdr:oneCellAnchor>")
    assert read_table(blip_only)["drawings"][0][4] == ("", b"raw")
    orphan = drawing_book('<a:blip r:embed="rI"/><c:chart r:id="rK"/>')
    assert read_table(orphan)["drawings"] == []


# --- XML pieces ----------------------------------------------------------------------


def test_children_raw_keeps_fragments_as_quick_xml_reads_them() -> None:
    xml = (
        '<?xml version="1.0"?><!-- c --><x:worksheet xmlns:x="http://main" xmlns:rel="' + R + '" '
        'xmlns:mc="urn:mc"><x:sheetPr codeName="a&amp;b&#10;c&#x41;" rel:id="r1" mc:Ignorable="y"'
        ' xmlns:z="urn:z"/><x:sheetData><x:row><x:c/></x:row></x:sheetData>'
        "<x:pageSetup>\r\n<!-- skip --><?pi x?><![CDATA[gone]]>a &gt; b > c<mc:Choice><x:i/></mc:Choice>"
        "<mc:Fallback/><x:headerFooter a='1'b=\"2\">t</x:headerFooter></x:pageSetup>"
        "<mc:AlternateContent><x:sheetPr/></mc:AlternateContent><x:printOptions/></x:worksheet>"
    )
    assert children_raw(xml, ("sheetPr", "pageSetup", "printOptions")) == [
        ("sheetPr", f'<sheetPr xmlns:r="{R}" codeName="a&amp;b&#10;cA" r:id="r1"/>'),
        ("pageSetup", '<pageSetup>\na &gt; b &gt; c<headerFooter a="1" b="2">t</headerFooter></pageSetup>'),
        ("printOptions", "<printOptions/>"),
    ]
    assert children_raw('<a:worksheet xmlns:a="urn:a"><a:sheetPr/></a:worksheet>', ("sheetPr",)) == [
        ("sheetPr", "<sheetPr/>")
    ]
    assert children_raw("<a:worksheet><a:sheetPr/></a:worksheet>", ("sheetPr",)) == []
    assert children_raw("<worksheet/>", ("sheetPr",)) == []
    assert children_raw("no xml", ("sheetPr",)) == []
    assert children_raw("<w><x><x><x/></x></x><y/></w>", ("y",)) == [("y", "<y/>")]
    assert children_raw("<w><x><x/><!-- </x> --></x><y/>", ("y",)) == [("y", "<y/>")]
    assert children_raw("<w><y><x><x/></x><z/></y>", ("y",)) == [("y", "<y><x><x/></x><z/></y>")]
    assert children_raw('<w><y a="&#13;"/></w>', ("y",)) == [("y", '<y a="_x000D_"/>')]
    assert children_raw('<w><y><p:z a="1"><q/></p:z><p:e/></y></w>', ("y",)) == [("y", "<y></y>")]


@pytest.mark.parametrize(
    "bad",
    ['<w a="1', "<w><y><!-- ", "<w><y>", "<w><x>", "<!DOCTYPE w><w/>", '<w><y a="&nope;"/></w>'],
)
def test_children_raw_refuses_what_is_no_xml(bad: str) -> None:
    with pytest.raises(XmlError):
        children_raw(bad, ("y",))


def test_fragment_helpers() -> None:
    assert root_tag("<?xml?><!-- c --><a b='1'>") == (17, 26)
    assert root_tag("no tag") is None
    assert root_tag("<a") is None
    assert root_attr("<a b='x&amp;y_x0041_' c=\"2\">", "b") == "x&yA"
    assert root_attr('<a b="1>', "b") is None
    assert root_attr("<a b=1>", "b") is None
    assert root_attr("none", "b") is None
    assert nested_attr('<v><w a="1"/></v>', "w", "a") == "1"
    assert nested_attr("<v/>", "w", "a") is None
    assert nested_attr("<v><w a", "w", "a") is None
    assert set_attr("<a b=\"1\" c='2'>", "c", "3") == "<a b=\"1\" c='3'>"
    assert set_attr('<a b="1>', "b", "3") is None
    assert set_attr("<a>", "b", "3") is None
    assert with_root_attr('<a b="1"/>', "b", "2") == '<a b="2"/>'
    assert with_root_attr("<a  />", "b", "2") == '<a b="2"/>'
    assert with_root_attr("<a>x</a>", "b", "2") == '<a b="2">x</a>'
    assert with_root_attr("text", "b", "2") == "text"
    views = '<bookViews><workbookView activeTab="5" firstSheet="1"/></bookViews>'
    assert clamp_tabs(views, 2) == '<bookViews><workbookView activeTab="0" firstSheet="1"/></bookViews>'
    assert clamp_tabs("<bookViews/>", 2) == "<bookViews/>"
    assert freeze_views_xml(None) is None
    assert freeze_views_xml((0, 2)) == (
        '<sheetViews><sheetView workbookViewId="0"><pane xSplit="2" topLeftCell="C1" activePane="topRight" '
        'state="frozen"/></sheetView></sheetViews>'
    )
    assert 'activePane="bottomLeft"' in (freeze_views_xml((3, 0)) or "")
    assert 'activePane="bottomRight"' in (freeze_views_xml((3, 1)) or "")
    assert auto_filter_xml(None) == ""
    assert auto_filter_xml("A1:B2") == '<autoFilter ref="A1:B2"/>'
    assert without_rel_ids(f'<pageSetup xmlns:r="{R}" r:id="rId1" a="1"/>') == '<pageSetup a="1"/>'
    assert without_rel_ids('<a r:id="x') == "<a"
    assert strip_declaration('\n <?xml version="1.0"?>\n<a/>') == "<a/>"
    assert strip_declaration("<?xml version") == ""
    assert compat.formula_text("=IF(A1;\"a;b\";{1;2});'x;y'!A1") == "IF(A1,\"a;b\",{1;2}),'x;y'!A1"
    assert compat.formula_text("SUM(}1;2)") == "SUM(}1,2)"
    assert compat.rich_text("<r><t>a</t></r><rPh><t>b</t></rPh><t>_x0043_</t>") == "aC"


def test_package_layer() -> None:
    r = Rels()
    assert r.add("t/a", "x") == "rId1"
    r.items.append(r.items[0].model_copy(update={"id": "rId2"}))
    assert r.add("t/b", "y", TargetMode.EXTERNAL) == "rId3"
    assert r.first_ending("/b") is not None
    assert r.first_ending("/c") is None
    r.remove("rId1")
    assert [x.id for x in r.items] == ["rId2", "rId3"]
    assert 'TargetMode="External"' in r.to_xml()
    ct = ContentTypes.parse(
        b'<Types><Default Extension="PNG" ContentType="i"/><Override PartName="/a" ContentType="x"/><Other/></Types>'
    )
    assert ct.has_default("png", ignore_case=True)
    assert not ct.has_default("png", ignore_case=False)
    ct.set_override("A", "y")
    ct.set_override("b", "z")
    assert ct.items[-2:] == [("Override", "/a", "y"), ("Override", "/b", "z")]
    ct.drop_override("/B")
    assert ("Override", "/b", "z") not in ct.items
    for bad in (b"<Nope/>", b"<Types><Default ContentType='x'/></Types>", b"<Types><Override PartName='/a'/></Types>"):
        with pytest.raises(PackageError):
            ContentTypes.parse(bad)
    pkg = Parts(Package(zipped({"a/": b"", "a/x.xml": b"<x/>"})))
    assert pkg.contains("A/X.xml")
    assert pkg.read("a/x.xml") == b"<x/>"
    pkg.set("/new.xml", b"1")
    pkg.set("A/x.xml", b"2")
    assert list(pkg.parts()) == ["a/x.xml", "new.xml"]
    pkg.remove("new.xml")
    with pytest.raises(PackageError):
        pkg.read("new.xml")
    assert pkg.relationships("a/x.xml").items == []
    assert parts(pkg.to_bytes()) == {"a/x.xml": b"2"}


FORMULA_ONLY = data('<row r="1"><c r="A1"><f>1</f></c></row>')


def test_read_properties_theme_and_settings() -> None:
    body = '<cp:coreProperties xmlns:cp="urn:cp"><dc:creator xmlns:dc="urn:dc">A</dc:creator></cp:coreProperties>'
    core = f'<?xml version="1.0"?>\n{body}'
    app = "<Properties/>"
    custom = "<Properties><x/></Properties>"
    raw = zipped(
        {
            "_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml"))[: -len("</Relationships>")]
            + f'<Relationship Id="p1" Type="{PKG_RELS}/metadata/core-properties" Target="docProps/core.xml"/>'
            f'<Relationship Id="p3" Type="http://purl.oclc.org/ooxml/officeDocument/relationships/custom-properties" '
            'Target="/other/custom.xml"/></Relationships>',
            "xl/workbook.xml": f'<workbook {NS} {NSR}><workbookPr date1904="true"/><bookViews>'
            '<workbookView activeTab="9"/></bookViews><sheets><sheet name="S" sheetId="1" r:id="rId1"/></sheets>'
            '<calcPr fullCalcOnLoad="1" calcId="1"/></workbook>',
            "xl/_rels/workbook.xml.rels": rels(
                ("rId1", "worksheet", "worksheets/sheet1.xml"), ("rT", "theme", "theme/theme1.xml")
            ),
            "xl/worksheets/sheet1.xml": f"<worksheet {NS}>{FORMULA_ONLY}</worksheet>",
            "xl/theme/theme1.xml": b"\xff\xfe\x00\xd8",
            "docProps/core.xml": core,
            "docProps/app.xml": app,
            "other/custom.xml": custom,
        }
    )
    t = read_table(raw)
    assert t["properties"] == [
        ("core", body),
        ("app", app),
        ("custom", custom),
    ]
    assert t["workbook_extra"] == [
        ("workbookPr", '<workbookPr date1904="true"/>'),
        ("bookViews", '<bookViews><workbookView activeTab="0"/></bookViews>'),
        ("calcPr", '<calcPr calcId="1"/>'),
    ]
    assert t["date1904"] is True


# --- writing a new file --------------------------------------------------------------


def full_writer() -> Writer:
    """A writer given something of everything a new file can hold."""
    w = Writer()
    assert w.add_sheet("One") == 0
    assert w.add_sheet("Two") == 1
    bold = w.add_style("0.00", bold=True)
    assert w.add_style("0.00", True) == bold  # noqa: FBT003 - the Rust extension's positional flags
    assert w.add_style_spec("fmt=yyyy-mm-dd\x1fnamed=Good") == 2
    w.set_named_styles(
        [("Normal", "fmt=General", 0, False), ("Good", "fmt=General\x1fb=1", 26, False), ("Mine", "fmt=0%", -1, True)]
    )
    w.write(0, 0, 0, 2, text="  padded ")
    w.write(0, 0, 1, 1, 2.0, style=bold, float_text=True)
    w.write(0, 0, 2, 1, 1e20)
    w.write(0, 0, 3, 1, 44197.5, style=2, iso=2)
    w.write(0, 0, 4, 3, 1.0)
    w.write(0, 0, 5, 4, text="#DIV/0!")
    w.write(0, 1, 0, 0, formula="=SUM(B1;C1)")
    w.write(0, 1, 1, 2, text="", formula='A1&""')
    w.write(0, 1, 2, 1, 3.0, formula="B1*{1;2}", array_ref="C2:C3")
    w.write(0, 1, 3, 2, text="")  # an empty string: no cell
    w.write(0, 1, 4, 0, style=bold)
    w.write(0, 2, 0, 2, text="bold", rich="<r><rPr><b/></rPr><t>bold</t></r>")
    w.write(0, 2, 1, 2, text="bold", rich="<r><rPr><b/></rPr><t>bold</t></r>")
    w.write(0, 2, 2, 2, text="  padded ")
    w.write(0, 3, 0, 1, float("inf"))
    w.write(1, 0, 0, 2, text="second")
    w.merge(0, 6, 5, 1, 0)
    w.merge(0, 5, 6, 0, 1)
    w.merge(9, 0, 0, 0, 0)
    w.set_col_width(0, 3, 2560)
    w.set_col_width_chars(0, 0, 5, 12.5)
    w.set_columns(0, 2, 3, 8.0, True, True, True, 2, True, bold, True)  # noqa: FBT003
    w.set_columns(9, 0, 0)
    w.set_row_height(0, 0, 20)
    w.set_row_height(0, 0, 21.5)
    w.set_row(0, 4, 10.0, True, True, 3, True, bold, True, True, True, True)  # noqa: FBT003
    w.set_row(0, 10, style=bold, custom_format=True)
    w.set_row_height(9, 0, 1.0)
    w.set_sheet_xml(0, "pageMargins", '<pageMargins left="1" right="1" top="1" bottom="1" header="0" footer="0"/>')
    w.set_sheet_xml(0, "pageSetup", f'<pageSetup xmlns:r="{R}" r:id="rId9" orientation="landscape"/>')
    w.set_sheet_xml(0, "pageSetup", '<pageSetup orientation="portrait"/>')
    w.set_sheet_xml(0, "headerFooter", "")
    w.set_sheet_xml(1, "sheetViews", '<sheetViews><sheetView workbookViewId="0"/></sheetViews>')
    w.set_sheet_xml(1, "autoFilter", '<autoFilter ref="A1:A2"/>')
    w.set_sheet_xml(9, "x", "<x/>")
    w.set_freeze(0, 1, 1)
    w.set_freeze(1, 0, 0)
    w.set_freeze(9, 1, 1)
    w.set_auto_filter(0, "A1:F4")
    w.set_auto_filter(9, None)
    w.add_validation(0, [("type", "list"), ("sqref", "A9")], '"a<b"', "x")
    w.add_validation(9, [])
    w.add_cond_format(
        0,
        "A1:A5",
        [
            (
                [("type", "cellIs"), ("operator", "equal"), ("priority", "1")],
                "<formula>1</formula>",
                "<font><b/></font>",
            ),
            ([("priority", "2"), ("type", "expression")], "<formula>TRUE</formula>", "<font><b/></font>"),
            ([("type", "dataBar")], "", None),
        ],
    )
    w.add_cond_format(9, "A1", [])
    w.add_hyperlink(0, "A1", "https://example.org/?a&b", None, "tip", "shown")
    w.add_hyperlink(0, "B1", location="Two!A1")
    w.add_hyperlink(9, "A1")
    w.add_comment(0, "A1", "Ann", "first")
    w.add_comment(0, "$B$2", "Bob", "second")
    w.add_comment(0, "C3", "Ann", "third")
    w.add_comment(9, "A1", "x", "y")
    w.add_drawing(0, (1, 0, 1, 0), (3, 0, 5, 0), None, ("png", png()))
    w.add_drawing(0, (4, 0, 1, 0), None, (100, 200), ("png", png()))
    w.add_drawing(1, (0, 0, 0, 0), None, (10, 10), ("jpg", b"jpeg"))
    w.add_drawing(1, (2, 0, 0, 0), (3, 0, 3, 0), None, None, f"<c:chartSpace {C}/>")
    w.add_drawing(9, (0, 0, 0, 0))
    w.add_table(1, '<table xmlns="x" id="3" name="T" displayName="T" ref="A1:A2"/>')
    w.add_table(9, "<table/>")
    w.add_defined_name("Global", "One!$A$1")
    w.add_defined_name("Local", "One!$B$1", 1, True)  # noqa: FBT003
    w.set_workbook_xml("calcPr", '<calcPr calcId="9"/>')
    w.set_workbook_xml("workbookPr", "<workbookPr/>")
    w.set_workbook_xml("fileVersion", '<fileVersion appName="xl"/>')
    w.set_workbook_xml("fileVersion", "")
    w.set_workbook_xml("webPublishing", "<webPublishing/>")
    w.set_properties_xml("core", '<?xml version="1.0"?><cp:coreProperties xmlns:cp="urn:cp"/>')
    w.set_properties_xml("app", "<Properties/>")
    w.set_properties_xml("app", "")
    w.set_properties_xml("custom", "<Properties/>")
    w.set_date1904(True)
    w.set_sheet_kind(9, 1)
    return w


def test_a_new_file_holds_what_was_written() -> None:
    raw = full_writer().to_bytes()
    files = parts(raw)
    t = read_table(raw)
    assert t["sheet_names"] == ["One", "Two"]
    assert t["date1904"] is True
    assert t["text"][:2] == ["  padded ", None]
    assert t["float_text"][1] is True
    assert t["iso"] == [(3, 2)]
    assert t["formula"][6:9] == ["SUM(B1,C1)", 'A1&""', "B1*{1;2}"]
    assert t["array_ref"][8] == "C2:C3"
    assert t["rich"] == [(11, "<r><rPr><b/></rPr><t>bold</t></r>"), (12, "<r><rPr><b/></rPr><t>bold</t></r>")]
    assert t["kind"][14] == 4  # an infinite number is #NUM!
    assert t["merges"] == [(0, 5, 0, 6, 1)]
    assert t["comments"] == [(0, "A1", "Ann", "first"), (0, "$B$2", "Bob", "second"), (0, "C3", "Ann", "third")]
    assert t["hyperlinks"][0] == (0, "A1", "https://example.org/?a&b", None, "tip", "shown")
    assert len(t["drawings"]) == 4
    assert t["drawings"][3][5] == f"<c:chartSpace {C}/>"
    assert t["tables"] == [(1, '<table xmlns="x" id="3" name="T" displayName="T" ref="A1:A2"/>')]
    assert t["defined_names"] == [("Global", -1, "One!$A$1", False), ("Local", 1, "One!$B$1", True)]
    assert t["named_styles"][1][:3] == ("Good", "fmt=General\x1fb=1", 26)
    assert t["style_spec"][2] == "fmt=yyyy-mm-dd\x1fnamed=Good"
    assert t["freeze"] == [(0, 1, 1)]
    assert t["auto_filter"] == [(0, "A1:F4"), (1, "A1:A2")]
    assert [k for k, _ in t["properties"]] == ["core", "custom"]
    sst = files["xl/sharedStrings.xml"].decode()
    assert 'count="5" uniqueCount="3"' in sst
    assert '<si><t xml:space="preserve">  padded </t></si>' in sst
    sheet = files["xl/worksheets/sheet1.xml"].decode()
    assert '<c r="B1" s="1"><v>2.0</v></c><c r="C1"><v>1E20</v></c>' in sheet
    assert '<c r="D1" s="2" t="d"><v>2025-01-02T12:00:00</v></c>' in sheet  # the 1904 date system
    assert (
        '<row r="5" s="1" customFormat="1" ht="10" hidden="1" customHeight="1" outlineLevel="3" collapsed="1" '
        'thickTop="1" thickBot="1" ph="1"/>' in sheet
    )
    assert '<cfRule type="cellIs" dxfId="0" operator="equal" priority="1">' in sheet
    assert '<cfRule priority="2" type="expression" dxfId="0">' in sheet
    assert '<pageSetup orientation="portrait"/>' in sheet
    assert 'workbookPr date1904="1"' in files["xl/workbook.xml"].decode()
    assert '<calcPr calcId="9" fullCalcOnLoad="1"/>' in files["xl/workbook.xml"].decode()
    assert "<bookViews><workbookView/></bookViews>" in files["xl/workbook.xml"].decode()
    assert "xl/media/image1.png" in files
    assert "xl/media/image1.jpg" in files
    assert "xl/media/image2.png" not in files  # the same picture twice is stored once
    types = files["[Content_Types].xml"].decode()
    assert types.index('Extension="jpg"') < types.index('Extension="png"') < types.index('Extension="vml"')


def test_new_files_number_tables_anew_where_their_ids_do_not_do() -> None:
    w = Writer()
    w.add_sheet("S")
    w.add_table(0, '<?xml version="1.0"?><table id="2" displayName="A" ref="A1:A2"></table>')
    w.add_table(0, '<x:table xmlns:x="urn:x" id="2" displayName="B" ref="B1:B2"/>')
    w.add_table(0, '<table displayName="C" ref="C1:C2"/>')
    files = parts(w.to_bytes())
    assert files["xl/tables/table1.xml"].decode().endswith('<table id="1" displayName="A" ref="A1:A2"></table>')
    assert (
        files["xl/tables/table2.xml"].decode().endswith('<x:table xmlns:x="urn:x" id="2" displayName="B" ref="B1:B2"/>')
    )
    assert files["xl/tables/table3.xml"].decode().endswith('<table displayName="C" ref="C1:C2" id="3"/>')
    w2 = Writer()
    w2.add_sheet("S")
    w2.add_table(0, '<table id="0" displayName="A" ref="A1:A2"></tabel>')
    with pytest.raises(ValueError, match="not well-formed"):
        w2.to_bytes()


def new(*sheets: str) -> Writer:
    w = Writer()
    for name in sheets or ("S",):
        w.add_sheet(name)
    return w


@pytest.mark.parametrize(
    ("make", "message"),
    [
        (Writer, "at least one sheet"),
        (lambda: new(""), "not allowed"),
        (lambda: new("a" * 32), "not allowed"),
        (lambda: new("a/b"), "not allowed"),
        (lambda: new("'a"), "not allowed"),
        (lambda: new("a'"), "not allowed"),
        (lambda: new("A", "a"), "duplicate"),
    ],
)
def test_sheet_names_a_new_file_refuses(make: Callable[[], Writer], message: str) -> None:
    w = make()
    with pytest.raises(ValueError, match=message):
        w.to_bytes()


def refused(change: str) -> str:
    """Build a one-sheet workbook with one thing wrong; the message of the refusal."""
    w = new("S")
    if change == "kind":
        w.set_sheet_kind(0, 2)
    elif change == "grid":
        w.write(0, 1_048_576, 0, 1, 1.0)
    elif change == "stray":
        w.wb.cells.push(4, 0, 0, 1, 1.0, None, None, 0)
    elif change == "text":
        w.write(0, 0, 0, 2, text="\U0001f600" * 16_384)
    elif change == "style":
        w.write(0, 0, 0, 1, 1.0, style=5)
    elif change == "columns":
        w.set_columns(0, 3, 2)
    elif change == "width":
        w.set_columns(0, 0, 0, -1.0)
    elif change == "col style":
        w.set_columns(0, 0, 0, style=7)
    elif change == "col outline":
        w.set_columns(0, 0, 0, outline_level=8)
    elif change == "rows":
        w.set_row(0, 1_048_576)
    elif change == "row style":
        w.set_row(0, 0, style=7)
    elif change == "height":
        w.set_row(0, 0, float("nan"))
    elif change == "row outline":
        w.set_row(0, 0, outline_level=8)
    elif change == "merge":
        w.wb.sheets[0].merges.append((2, 0, 1, 0))
    elif change == "overlap":
        w.merge(0, 0, 1, 0, 1)
        w.merge(0, 1, 2, 1, 2)
    elif change == "comment":
        w.add_comment(0, "nowhere", "a", "b")
    elif change == "anchor":
        w.add_drawing(0, (0, 0, 0, 0))
    elif change == "picture":
        w.add_drawing(0, (0, 0, 0, 0), None, (1, 1), ("xyz", b""))
    elif change == "neither":
        w.add_drawing(0, (0, 0, 0, 0), None, (1, 1))
    elif change == "table root":
        w.add_table(0, "no root")
    elif change == "table name":
        w.add_table(0, "<tables/>")
    elif change == "table display":
        w.add_table(0, "<table/>")
    elif change == "table twice":
        w.add_table(0, '<table displayName="T"/>')
        w.add_table(0, '<table displayName="t"/>')
    elif change == "hidden":
        w.wb.sheets[0].state = "hidden"
    elif change == "theme":
        w.wb.theme = "no root"
    elif change == "property kind":
        w.set_properties_xml("other", "<x/>")
    elif change == "property xml":
        w.set_properties_xml("core", "<x></y>")
    else:
        w.set_properties_xml("core", "text only")
    with pytest.raises(ValueError, match=r".") as e:
        w.to_bytes()
    return str(e.value)


@pytest.mark.parametrize(
    ("change", "message"),
    [
        ("kind", "only worksheets"),
        ("grid", "outside the grid"),
        ("stray", "refers to sheet"),
        ("text", "longer than"),
        ("style", "refers to style"),
        ("columns", "out of order"),
        ("width", "width"),
        ("col style", "unknown style"),
        ("col outline", "outline level"),
        ("rows", "rows out of order"),
        ("row style", "unknown style"),
        ("height", "height"),
        ("row outline", "outline level"),
        ("merge", "bad merge"),
        ("overlap", "overlap"),
        ("comment", "not on a cell"),
        ("anchor", "size or an end cell"),
        ("picture", "not supported"),
        ("neither", "either a picture or a chart"),
        ("table root", "no root"),
        ("table name", "must be <table>"),
        ("table display", "no displayName"),
        ("table twice", "used twice"),
        ("hidden", "visible"),
        ("theme", "theme"),
        ("property kind", "unknown document property"),
        ("property xml", "XML"),
        ("property root", "no root"),
    ],
)
def test_what_a_new_file_refuses(change: str, message: str) -> None:
    assert message in refused(change)


def test_writer_arguments_are_checked_as_the_extension_checks_them() -> None:
    w = new("S")
    with pytest.raises(ValueError, match="no sheet 3"):
        w.write(3, 0, 0, 1, 1.0)
    with pytest.raises(ValueError, match="unknown cell kind"):
        w.write(0, 0, 0, 9)
    with pytest.raises(OverflowError):
        w.write(0, -1, 0, 1)
    with pytest.raises(TypeError):
        compat.unsigned(1.5, 10)  # what pyo3 refuses before the call
    with pytest.raises(ValueError, match="text cell"):
        w.write(0, 0, 0, 1, 1.0, rich="<t>x</t>")
    with pytest.raises(ValueError, match="the runs read"):
        w.write(0, 0, 0, 2, text="a", rich="<t>b</t>")
    with pytest.raises(ValueError, match="ISO date form"):
        w.write(0, 0, 0, 1, 1.0, iso=4)
    w.set_sheet_kind(0, 1)
    assert w.wb.sheets[0].kind == "chartsheet"
    w.set_sheet_kind(0, 0)
    w.set_styles([])
    assert len(w.wb.styles) == 1
    w.set_sheet_origin(0, 0)
    w.set_sheet_origin(5, 0)
    assert w.wb.sheets[0].origin == 0
    w.set_row(9, 0)


# --- saving onto the original ---------------------------------------------------------


def onto(raw: bytes, *changes: str) -> tuple[bytes, bool]:
    """`raw` loaded as the facade loads it, changed, and saved onto itself."""
    t = read_table(raw)
    w = Writer()
    replay(w, t)
    wb = w.wb
    for change in changes:
        if change == "cell":
            w.write(0, 0, 1, 1, 7.0, style=1)
        elif change == "new cell":
            w.write(0, 20, 0, 2, text="new row")
        elif change == "style":
            w.write(0, 0, 1, 1, 7.0, style=w.add_style_spec("fmt=0.000\x1fnamed=Fresh\x1fitalic=1\x1fi=1"))
        elif change == "other styles":
            w.set_styles([t["style_spec"][0] + "\x1fb=1", *t["style_spec"][1:]])
        elif change == "theme":
            wb.theme = "<a:theme xmlns:a='urn:a'/>"
        elif change == "rows":
            w.set_row(0, 30, 33.0)
        elif change == "columns":
            w.set_columns(0, 9, 9, 3.0)
        elif change == "merges":
            w.merge(0, 30, 31, 0, 0)
        elif change == "filter":
            w.set_auto_filter(0, "A1:A3")
        elif change == "filter extra":
            w.set_auto_filter(1, "B1:B3")
        elif change == "extra":
            w.set_sheet_xml(0, "printOptions", '<printOptions gridLines="1"/>')
            w.set_sheet_xml(0, "pageSetup", "")
        elif change == "cond":
            w.add_cond_format(
                0, "B1", [([("type", "expression"), ("priority", "9")], "<formula>1</formula>", "<font><i/></font>")]
            )
        elif change == "validation":
            wb.sheets[0].validations = []
        elif change == "links":
            w.add_hyperlink(0, "C9", "https://new.example/")
        elif change == "internal link":
            w.add_hyperlink(0, "C9", None, "Two!A1")
        elif change == "drawings":
            wb.sheets[0].drawings = wb.sheets[0].drawings[:1]
        elif change == "no drawings":
            wb.sheets[0].drawings = []
        elif change == "comments":
            w.add_comment(0, "D9", "Cy", "more")
        elif change == "no comments":
            wb.sheets[0].comments = []
        elif change == "tables":
            wb.sheets[1].tables = []
        elif change == "names":
            w.add_defined_name("More", "One!$C$3")
        elif change == "no names":
            wb.defined_names = []
        elif change == "date1904":
            w.set_date1904(not t["date1904"])
        elif change == "settings":
            w.set_workbook_xml("calcPr", '<calcPr calcId="10"/>')
            w.set_workbook_xml("fileSharing", '<fileSharing readOnlyRecommended="1"/>')
        elif change == "properties":
            w.set_properties_xml("core", "<cp:coreProperties xmlns:cp='urn:cp'><x/></cp:coreProperties>")
            w.set_properties_xml("custom", "")
            w.set_properties_xml("app", "<Properties><y/></Properties>")
        elif change == "rename":
            wb.sheets[0].name = "Renamed"
        elif change == "reorder":
            wb.sheets.reverse()
            for i in range(len(wb.cells.sheet)):
                wb.cells.sheet[i] = len(wb.sheets) - 1 - wb.cells.sheet[i]
        elif change == "remove first":
            wb.sheets.pop(0)
            keep = [i for i, s in enumerate(wb.cells.sheet) if s != 0]
            for col in (
                "sheet",
                "row",
                "col",
                "kind",
                "num",
                "text",
                "formula",
                "style",
                "float_text",
                "array_ref",
                "rich",
                "iso",
            ):
                values = getattr(wb.cells, col)
                setattr(wb.cells, col, [values[i] for i in keep])
            wb.cells.sheet = [s - 1 for s in wb.cells.sheet]
            for n in list(wb.defined_names):
                if n.local_sheet is not None:
                    wb.defined_names.remove(n)
                    wb.defined_names.append(n.model_copy(update={"local_sheet": n.local_sheet - 1}))
        elif change == "add":
            j = w.add_sheet("Added")
            w.write(j, 0, 0, 2, text="added")
            w.add_comment(j, "A1", "Ann", "on a new sheet")
            w.add_hyperlink(j, "A1", "https://added.example/")
            w.add_drawing(j, (0, 0, 0, 0), None, (5, 5), ("png", png()))
            w.add_cond_format(j, "A1", [([("type", "expression")], "<formula>1</formula>", "<font><u/></font>")])
        elif change == "add table":
            j = w.add_sheet("Added")
            w.add_table(j, '<table displayName="New" ref="A1:A2"/>')
        elif change == "add chart sheet":
            w.set_sheet_kind(w.add_sheet("C"), 1)
        elif change == "origin twice":
            wb.sheets[1].origin = 0
        elif change == "origin beyond":
            wb.sheets[1].origin = 9
        elif change == "kind":
            w.set_sheet_kind(1, 2)
        else:
            raise AssertionError(change)
    return w.to_bytes_onto(raw)


def base() -> bytes:
    w = full_writer()
    w.set_date1904(False)
    w.wb.cells.kind[14] = 1  # no infinite number: what the original holds reads back as it was
    w.wb.cells.num[14] = 1.0
    return w.to_bytes()


def test_an_unchanged_workbook_keeps_every_part() -> None:
    raw = base()
    out, kept = onto(raw)
    assert kept
    assert parts(out) == parts(raw)


@pytest.mark.parametrize(
    "changes",
    [
        ("cell",),
        ("new cell",),
        ("style",),
        ("rows",),
        ("columns",),
        ("merges",),
        ("filter",),
        ("filter extra",),
        ("extra",),
        ("cond",),
        ("validation",),
        ("links",),
        ("internal link",),
        ("drawings",),
        ("no drawings",),
        ("comments",),
        ("no comments",),
        ("names",),
        ("no names",),
        ("settings",),
        ("properties",),
        ("rename",),
        ("reorder",),
        ("remove first",),
        ("add",),
        ("cell", "cond", "add"),
    ],
)
def test_changes_saved_onto_the_original(changes: tuple[str, ...]) -> None:
    raw = base()
    out, kept = onto(raw, *changes)
    assert kept
    want = Writer()
    replay(want, read_table(out), origins=False)
    again, kept_again = onto(out)
    assert kept_again
    assert parts(again) == parts(out)


@pytest.mark.parametrize(
    "changes",
    [("other styles",), ("theme",), ("tables",), ("date1904",), ("add table",), ("origin twice",), ("origin beyond",)],
)
def test_changes_that_write_the_file_anew(changes: tuple[str, ...]) -> None:
    raw = base()
    out, kept = onto(raw, *changes)
    assert not kept
    assert read_table(out)["sheet_names"]


def test_saving_onto_refuses_what_a_new_file_refuses() -> None:
    raw = base()
    with pytest.raises(ValueError, match="only worksheets"):
        onto(raw, "add chart sheet")
    with pytest.raises(ValueError, match="only worksheets"):
        onto(raw, "kind")
    w = load(raw)
    w.wb.sheets = []
    with pytest.raises(ValueError, match="at least one sheet"):
        w.to_bytes_onto(raw)
    w = load(raw)
    w.wb.sheets[0].drawings = []
    w.write(0, 0, 0, 1, 1.0, style=99)
    with pytest.raises(ValueError, match="refers to style"):
        w.to_bytes_onto(raw)


TYPES = (
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    '<Default Extension="xml" ContentType="application/xml"/></Types>'
)
STYLES = (
    '<fonts count="1"><font/></fonts><fills count="1"><fill/></fills><borders count="1"><border/></borders>'
    '<cellXfs count="1"><xf/></cellXfs>'
)
CELL = data('<row r="1"><c r="A1"><v>1</v></c></row>')


def original(
    *sheets: str,
    styles: str | None = None,
    workbook_xml: str | None = None,
    extra_rels: list[tuple[str, str, str]] | None = None,
    extra_parts: dict[str, bytes | str] | None = None,
) -> bytes:
    """A hand-made workbook with content types, for the paths saving onto it takes."""
    files: dict[str, bytes | str] = {"[Content_Types].xml": TYPES, **(extra_parts or {})}
    return workbook(
        *(sheets or (CELL,)), styles=styles, workbook_xml=workbook_xml, extra_rels=extra_rels, extra_parts=files
    )


def save(raw: bytes, change: Callable[[Writer], object]) -> tuple[bytes, bool]:
    w = load(raw)
    change(w)
    return w.to_bytes_onto(raw)


def edit_cell(w: Writer) -> None:
    w.write(0, 0, 0, 1, 2.0)


def new_style(w: Writer) -> None:
    w.write(0, 0, 0, 1, 1.0, style=w.add_style_spec("fmt=0.0"))


def new_rule(w: Writer) -> None:
    w.add_cond_format(0, "A1", [([("type", "expression")], "<formula>1</formula>", "<font><b/></font>")])


def rename(w: Writer) -> None:
    w.wb.sheets[0].name = "Other"


def test_originals_that_cannot_take_the_change_are_written_anew() -> None:
    plain = original()
    assert save(plain, new_style) == (save(plain, new_style)[0], False)  # no style sheet to append to
    assert not save(plain, new_rule)[1]  # no style sheet for the rule's format
    prefixed_styles = original(
        extra_parts={
            "xl/styles.xml": f'<s:styleSheet xmlns:s="{NS[7:-1]}">'
            + STYLES.replace("<", "<s:").replace("<s:/", "</s:")
            + "</s:styleSheet>"
        },
        extra_rels=[("rT", "styles", "styles.xml")],
    )
    assert not save(prefixed_styles, new_style)[1]
    assert not save(prefixed_styles, new_rule)[1]
    no_data = original("<dimension ref='A1'/>")
    assert not save(no_data, edit_cell)[1]
    prefixed_sheet = original(
        extra_parts={
            "xl/worksheets/sheet1.xml": f'<x:worksheet xmlns:x="{NS[7:-1]}">'
            '<x:sheetData><x:row r="1"><x:c r="A1"><x:v>1</x:v></x:c></x:row></x:sheetData>'
            "</x:worksheet>"
        }
    )
    assert not save(prefixed_sheet, edit_cell)[1]
    prefixed_book = original(
        workbook_xml=f'<w:workbook xmlns:w="{NS[7:-1]}" {NSR}><w:sheets>'
        '<w:sheet name="S" sheetId="1" r:id="rId1"/></w:sheets></w:workbook>'
    )
    assert not save(prefixed_book, rename)[1]
    assert not save(prefixed_book, lambda w: w.set_workbook_xml("calcPr", "<calcPr/>"))[1]
    nested = original(
        workbook_xml=f'<workbook {NS} {NSR}><x><sheets><sheet name="S" sheetId="1" r:id="rId1"/>'
        "</sheets></x></workbook>"
    )
    assert not save(nested, rename)[1]
    odd_list = original(
        workbook_xml=f'<workbook {NS} {NSR}><sheets><sheet name="S" sheetId="1" r:id="rId1"/><x/></sheets></workbook>'
    )
    assert not save(odd_list, rename)[1]
    no_name = original(
        workbook_xml=f'<workbook {NS} {NSR}><sheets><sheet sheetId="1" r:id="rId1"/></sheets></workbook>'
    )
    assert not save(no_name, rename)[1]
    prefixed_names = original(
        workbook_xml=f'<workbook {NS} {NSR}><sheets><sheet name="S" sheetId="1" r:id="rId1"/>'
        f'</sheets><x:definedNames xmlns:x="{NS[7:-1]}"><x:definedName name="N">S!A1'
        "</x:definedName></x:definedNames></workbook>"
    )
    assert not save(prefixed_names, rename)[1]


def test_saving_onto_workbooks_of_other_kinds_of_sheets() -> None:
    chart = original(
        CELL,
        workbook_xml=f'<workbook {NS} {NSR}><sheets><sheet name="S" sheetId="1" r:id="rId1"/>'
        '<sheet name="C" sheetId="6" r:id="rC"/><sheet name="O" sheetId="4" r:id="rO"/></sheets></workbook>',
        extra_rels=[("rC", "chartsheet", "chartsheets/sheet1.xml")],
    )
    out, kept = save(chart, edit_cell)
    assert kept
    assert read_table(out)["sheet_kind"] == [0, 1, 2]

    def drop_other_add_sheet(w: Writer) -> None:
        w.wb.sheets.pop(2)
        w.add_sheet("New")

    out, kept = save(chart, drop_other_add_sheet)
    assert kept
    assert b'sheetId="7"' in parts(out)["xl/workbook.xml"]  # 1 + 3 + 2 is taken
    only_chart = zipped(
        {
            "[Content_Types].xml": TYPES,
            "_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml")),
            "xl/workbook.xml": f'<workbook {NS} {NSR}><sheets><sheet name="C" sheetId="1" r:id="rC"/></sheets>'
            "</workbook>",
            "xl/_rels/workbook.xml.rels": rels(("rC", "chartsheet", "chartsheets/sheet1.xml")),
        }
    )
    with pytest.raises(ValueError, match="only worksheets"):
        save(only_chart, lambda w: w.add_sheet("New"))


def remove_last(w: Writer) -> None:
    """The last sheet goes; the names stay as they were (a local name of it is dropped on saving)."""
    w.wb.sheets.pop()
    keep = [i for i, s in enumerate(w.wb.cells.sheet) if s < len(w.wb.sheets)]
    for col in (
        "sheet",
        "row",
        "col",
        "kind",
        "num",
        "text",
        "formula",
        "style",
        "float_text",
        "array_ref",
        "rich",
        "iso",
    ):
        values = getattr(w.wb.cells, col)
        setattr(w.wb.cells, col, [values[i] for i in keep])


def test_names_tabs_and_the_calculation_chain_follow_the_sheets() -> None:
    raw = original(
        CELL,
        CELL,
        workbook_xml=f'<workbook {NS} {NSR}><bookViews><workbookView activeTab="1"/></bookViews>'
        '<sheets><sheet name="A" sheetId="1" r:id="rId1"/><sheet name="B" sheetId="2" r:id="rId2"/></sheets>'
        '<definedNames><definedName name="L" localSheetId="1">B!A1</definedName><definedName name="M" '
        'localSheetId="0">A!A1</definedName><definedName name="G">A!A1</definedName></definedNames>'
        "</workbook>",
        extra_rels=[("rK", "calcChain", "calcChain.xml")],
        extra_parts={"xl/calcChain.xml": "<calcChain/>"},
    )
    out, kept = save(raw, remove_last)
    assert kept
    book = parts(out)["xl/workbook.xml"].decode()
    assert 'activeTab="0"' in book
    assert '<definedName name="L"' not in book
    assert '<definedName name="M" localSheetId="0">' in book
    assert "xl/calcChain.xml" not in parts(out)
    out, kept = save(raw, edit_cell)
    assert kept
    assert "xl/calcChain.xml" not in parts(out)
    gone = original(
        CELL,
        CELL,
        workbook_xml=f'<workbook {NS} {NSR}><sheets><sheet name="A" sheetId="1" r:id="rId1"/>'
        '<sheet name="B" sheetId="2" r:id="rMissing"/></sheets></workbook>',
        extra_rels=[("rK", "calcChain", "../../calcChain.xml")],
    )
    out, kept = save(gone, remove_last)
    assert kept
    assert read_table(out)["sheet_names"] == ["A"]
    out, kept = save(gone, lambda w: w.add_sheet("Plain"))
    assert kept
    assert b"Plain" in parts(out)["xl/workbook.xml"]


def links_and_shapes(*, button: bool = True) -> bytes:
    """An original whose sheet has links, a drawing with shapes and comments (with a form control)."""
    control = '<x:ClientData ObjectType="Button"/>' if button else ""
    vml = f'<xml><x:ClientData ObjectType="Note"/>{control}</xml>'
    comments = (
        f'<comments {NS}><authors><author>A</author></authors><commentList><comment ref="A1" authorId="0">'
        "<text><t>n</t></text></comment></commentList></comments>"
    )
    drawing = f"<xdr:wsDr {XDR}><xdr:twoCellAnchor><xdr:sp/></xdr:twoCellAnchor></xdr:wsDr>"
    return original(
        CELL + '<hyperlinks><hyperlink ref="A1" location="S!A2"/></hyperlinks><drawing r:id="rD"/>'
        '<legacyDrawing r:id="rV"/>',
        extra_parts={
            "xl/worksheets/_rels/sheet1.xml.rels": rels(
                ("rD", "drawing", "../drawings/drawing1.xml"),
                ("rC", "comments", "../comments1.xml"),
                ("rV", "vmlDrawing", "../drawings/vml1.vml"),
            ),
            "xl/drawings/drawing1.xml": drawing,
            "xl/comments1.xml": comments,
            "xl/drawings/vml1.vml": vml,
        },
    )


def test_links_drawings_and_comments_saved_onto_what_the_original_has() -> None:
    raw = links_and_shapes()
    out, kept = save(raw, lambda w: w.add_hyperlink(0, "B1", None, "S!B2"))
    assert kept
    assert b"rId" not in parts(out)["xl/worksheets/sheet1.xml"].split(b"<hyperlinks")[1].split(b"</hyperlinks>")[0]
    with pytest.raises(ValueError, match="drawing with shapes"):
        save(raw, lambda w: w.add_drawing(0, (0, 0, 0, 0), None, (1, 1), ("png", png())))
    out, kept = save(raw, lambda w: w.add_comment(0, "B2", "B", "more"))
    assert kept
    assert parts(out)["xl/drawings/vml1.vml"] == parts(raw)["xl/drawings/vml1.vml"]  # it holds a button too
    out, kept = save(raw, lambda w: setattr(w.wb.sheets[0], "comments", []))
    assert kept
    assert "xl/drawings/vml1.vml" in parts(out)


def test_comments_saved_onto_sheets_with_and_without_boxes() -> None:
    notes_only = links_and_shapes(button=False)
    out, kept = save(notes_only, lambda w: setattr(w.wb.sheets[0], "comments", []))
    assert kept
    assert "xl/drawings/vml1.vml" not in parts(out)
    assert b"legacyDrawing" not in parts(out)["xl/worksheets/sheet1.xml"]
    out, kept = save(notes_only, lambda w: w.add_comment(0, "C3", "A", "x"))
    assert kept
    assert b"C3" not in parts(notes_only)["xl/drawings/vml1.vml"]
    assert b"<x:Row>2</x:Row>" in parts(out)["xl/drawings/vml1.vml"]
    plain = original()
    out, kept = save(plain, lambda w: w.add_comment(0, "A1", "A", "x"))
    assert kept
    assert b'Extension="vml"' in parts(out)["[Content_Types].xml"]
    assert b"legacyDrawing" in parts(out)["xl/worksheets/sheet1.xml"]
    lost = original(
        CELL,
        extra_parts={
            "xl/worksheets/_rels/sheet1.xml.rels": rels(
                ("rC", "comments", "../../../../c.xml"), ("rV", "vmlDrawing", "../drawings/none.vml")
            )
        },
    )
    out, kept = save(lost, lambda w: w.add_comment(0, "A1", "A", "x"))
    assert kept
    out, kept = save(lost, lambda w: w.add_validation(0, [("sqref", "A1")]))
    assert kept


def test_pictures_replaced_with_the_charts_only_they_used() -> None:
    raw = drawing_book(
        f"<xdr:oneCellAnchor>{FRAME.format('rK')}</xdr:oneCellAnchor>",
        extra_rels=[("rZ", "chart", "../../../../../x.xml")],
    )
    raw = original(extra_parts={**{k: v for k, v in parts(raw).items() if k != "[Content_Types].xml"}})
    out, kept = save(raw, lambda w: setattr(w.wb.sheets[0], "drawings", []))
    assert kept
    assert "xl/charts/chart1.xml" not in parts(out)
    assert "xl/drawings/drawing1.xml" not in parts(out)


ONE_SHEET = '<sheet name="S" sheetId="1" r:id="rId1"/>'


def property_book(root: str, files: dict[str, str]) -> bytes:
    return zipped(
        {
            "[Content_Types].xml": TYPES,
            "_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml"))[: -len("</Relationships>")]
            + root
            + "</Relationships>",
            "xl/workbook.xml": f"<workbook {NS} {NSR}><sheets>{ONE_SHEET}</sheets></workbook>",
            "xl/_rels/workbook.xml.rels": rels(("rId1", "worksheet", "worksheets/sheet1.xml")),
            "xl/worksheets/sheet1.xml": f"<worksheet {NS}>{CELL}</worksheet>",
            **files,
        }
    )


def core_rel(target: str) -> str:
    return f'<Relationship Id="p1" Type="{PKG_RELS}/metadata/core-properties" Target="{target}"/>'


def test_document_properties_saved_onto_the_original() -> None:
    def set_core(w: Writer) -> None:
        w.set_properties_xml("core", "<core/>")

    def drop_core(w: Writer) -> None:
        w.set_properties_xml("core", "")

    kept_decl = property_book(
        core_rel("docProps/core.xml"),
        {"docProps/core.xml": "<?xml version='1.0'?><!--c--><old/>", "docProps/app.xml": "<app/>"},
    )
    out, kept = save(kept_decl, set_core)
    assert kept
    assert parts(out)["docProps/core.xml"] == b"<?xml version='1.0'?><!--c--><core/>"
    bare = property_book(core_rel("docProps/core.xml"), {"docProps/core.xml": "<?xml version='1.0'?>"})
    assert read_table(bare)["properties"] == [("core", "")]
    out, kept = save(bare, set_core)
    assert kept
    assert parts(out)["docProps/core.xml"] == b"<core/>"
    missing = property_book(core_rel("docProps/none.xml"), {})
    out, kept = save(missing, set_core)
    assert kept
    assert parts(out)["docProps/none.xml"].startswith(b"<?xml version=")
    outside = property_book(core_rel("../../core.xml"), {"docProps/core.xml": "<old/>"})
    assert not save(outside, set_core)[1]
    out, kept = save(outside, drop_core)
    assert kept
    assert b"core-properties" not in parts(out)["_rels/.rels"]
    unlinked = property_book("", {"docProps/core.xml": "<old/>"})
    out, kept = save(unlinked, drop_core)
    assert kept
    assert parts(out)["docProps/core.xml"] == b"<old/>"  # (not linked, so not removed)
    out, kept = save(unlinked, set_core)
    assert kept
    assert parts(out)["docProps/core.xml"].endswith(b"<core/>")
    out, kept = save(kept_decl, lambda w: w.set_properties_xml("app", "<app2/>"))
    assert kept
    assert parts(out)["docProps/core.xml"] == parts(kept_decl)["docProps/core.xml"]


def test_externals_and_small_rest() -> None:
    ext = (
        f'<externalLink {NS}><externalBook {NSR} r:id="rP"><sheetNames><sheetName val="X_x0041_"/></sheetNames>'
        '<definedNames><definedName name="N" refersTo="X!A1"/><definedName name="M"/></definedNames>'
        '<sheetDataSet><sheetData sheetId="0"><row r="1"><cell r="A1" t="s"><v>t</v></cell><cell r="B1" t="b">'
        '<v>true</v></cell><cell r="C1" t="e"><v>#N/A</v></cell><cell r="D1"><v>2</v></cell><cell r="E1"><v>x</v>'
        '</cell><cell r="bad"/><cell r="F1" t="b"><v>0</v></cell> </row></sheetData></sheetDataSet>'
        "</externalBook></externalLink>"
    )
    raw = workbook(
        CELL,
        workbook_xml=f'<workbook {NS} {NSR}><sheets><sheet name="S" sheetId="1" r:id="rId1"/></sheets>'
        '<externalReferences><externalReference r:id="rE"/><externalReference r:id="rBroken"/>'
        '<externalReference r:id="rGone"/><externalReference r:id="rNone"/></externalReferences></workbook>',
        extra_rels=[
            ("rE", "externalLink", "externalLinks/externalLink1.xml"),
            ("rBroken", "externalLink", "externalLinks/externalLink2.xml"),
            ("rGone", "externalLink", "externalLinks/externalLink3.xml"),
        ],
        extra_parts={
            "xl/externalLinks/externalLink1.xml": ext,
            "xl/externalLinks/externalLink2.xml": "<x>",
            "xl/externalLinks/_rels/externalLink1.xml.rels": rels(("rP", "externalLinkPath", "other.xlsx")),
        },
    )
    book = read_book(raw)
    assert [e.target for e in book.externals] == ["other.xlsx", None, None, None]
    assert book.externals[0].sheets == ["XA"]
    assert book.externals[0].names == [("N", "X!A1")]
    assert [c[3] for c in book.externals[0].cells] == [2, 3, 4, 1, 3]
    assert len(book.cells) == 1


def test_the_last_rare_paths() -> None:
    # Drawings: an unsupported anchor first, its size, picture and end point belong to no picture.
    lone = (
        "<xdr:absoluteAnchor> <xdr:ext cx='1' cy='1'/><xdr:to><xdr:col>1</xdr:col></xdr:to>"
        "<xdr:pic><a:blip r:embed='rI'/></xdr:pic></xdr:absoluteAnchor>"
    )
    assert read_table(drawing_book(lone))["drawings"] == []
    # XML pieces.
    with pytest.raises(XmlError):
        children_raw("<w><y", ("y",))
    with pytest.raises(XmlError, match="character reference"):
        children_raw('<w><y a="&#xZZ;"/></w>', ("y",))
    assert children_raw("<w><!-- c --><?p?><y/></w>", ("y",)) == [("y", "<y/>")]
    quick_check("text &amp; more <a/><b>open")
    for bad in ("a & b", "&nope;", '<a x="1" x="2"/>', "</a>", '<a x="&bad;"/>'):
        with pytest.raises(XmlError):
            quick_check(bad)
    # A new file: views, calculation, two sheets of comments.
    w = new("A", "B")
    w.set_workbook_xml("bookViews", '<bookViews><workbookView activeTab="4"/></bookViews>')
    w.write(0, 0, 0, 0, formula="1+1")
    w.add_comment(0, "A1", "a", "b")
    w.add_comment(1, "A1", "a", "b")
    w.add_validation(0, [("sqref", "A1")])
    files = parts(w.to_bytes())
    book = files["xl/workbook.xml"].decode()
    assert '<bookViews><workbookView activeTab="0"/></bookViews>' in book
    assert '<calcPr fullCalcOnLoad="1"/>' in book
    assert files["[Content_Types].xml"].decode().count('Extension="vml"') == 1
    assert len(w.wb.cells) == 1


def look_book() -> bytes:
    styles = (
        STYLES + '<dxfs count="1"><dxf><font><b/></font></dxf></dxfs><tableStyles count="2" defaultTableStyle="T"'
        ' defaultPivotStyle="P"><tableStyle name="T" pivot="0" count="1"><tableStyleElement type="wholeTable" '
        'dxfId="0"/></tableStyle><tableStyle name="P" table="0" count="1"><tableStyleElement '
        'type="firstRowStripe" size="2" dxfId="0"/></tableStyle></tableStyles><colors><indexedColors>'
        '<rgbColor rgb="FF000000"/></indexedColors></colors>'
    )
    table = '<table id="1" displayName="T1" ref="A1:A2"/>'
    return original(
        CELL + '<tableParts count="1"><tablePart r:id="rT"/></tableParts>',
        styles=styles,
        extra_parts={
            "xl/worksheets/_rels/sheet1.xml.rels": rels(("rT", "table", "../tables/table1.xml")),
            "xl/tables/table1.xml": table,
        },
    )


def drop_tables(w: Writer) -> None:
    w.wb.sheets[0].tables = []


def test_a_file_written_anew_keeps_the_look_of_its_original() -> None:
    raw = look_book()
    out, kept = save(raw, drop_tables)
    assert not kept
    styles = parts(out)["xl/styles.xml"].decode()
    assert '<tableStyles count="2" defaultTableStyle="T" defaultPivotStyle="P">' in styles
    assert '<tableStyle name="T" pivot="0" count="1">' in styles
    assert '<tableStyleElement type="firstRowStripe" size="2" dxfId="1"/>' in styles
    assert '<colors><indexedColors><rgbColor rgb="FF000000"/></indexedColors></colors>' in styles
    out, kept = save(raw, new_rule)
    assert kept
    assert '<dxfs count="2">' in parts(out)["xl/styles.xml"].decode()
    plain = original(styles=STYLES)
    out, kept = save(plain, new_rule)
    assert kept
    assert '<dxfs count="1"><dxf><font><b/></font></dxf></dxfs>' in parts(out)["xl/styles.xml"].decode()
    out, kept = save(plain, lambda w: w.add_drawing(0, (0, 0, 0, 0), None, (2, 2), ("png", png())))
    assert kept
    assert read_table(out)["drawings"][0][4] == ("png", png())


def test_a_style_spec_reads_back_as_the_style_it_came_from() -> None:
    full = Style(num_format="0.00", bold=True, italic=True, underline="double", strike=True, font_name="Arial",
                 font_size=11.5, font_color="FF0000FF", fill="FFFFFF00",
                 borders=(Border(style="thin", color="FF000000"), Border(style="thick"), None, None),
                 h_align="center", v_align="top", wrap=True, rotation=45, indent=2, font_xml="<font/>",
                 fill_xml="<fill/>", border_xml="<border/>", alignment_xml="<alignment/>",
                 protection_xml="<protection/>", xf_attrs=(("quotePrefix", "1"),), named="Good")  # fmt: skip
    assert from_spec(to_spec(full)) == full
    assert from_spec(to_spec(Style())) == Style()
    assert from_spec("no equals sign\x1fzz=unknown\x1frot=x") == Style()
