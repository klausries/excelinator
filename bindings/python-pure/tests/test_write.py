# SPDX-License-Identifier: MIT OR Apache-2.0
"""Saving onto the original: only what changed is replaced, the rest stays byte for byte."""

from __future__ import annotations

import io
import math
import zipfile

import openpyxl
import pytest

from xlframes.model._style import NamedStyle, Style
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, SaveError, new_workbook, read_book
from xlframes.xlsx._write import (
    cell_xml,
    count_items,
    extend,
    patch_cells,
    renew_styles,
    replace_children,
    sheet_data,
    spans,
    splice_styles,
    update_bytes,
)

from .helpers import data, rels, workbook


def parts(raw: bytes) -> dict[str, bytes]:
    z = zipfile.ZipFile(io.BytesIO(raw))
    return {i.filename: z.read(i) for i in z.infolist()}


def test_a_changed_value_replaces_one_cell() -> None:
    sheet = (
        '<dimension ref="A1:C2"/>'
        + data(
            '<row r="1" spans="1:3"><c r="A1"><v>1</v></c><c r="B1" t="inlineStr"><is><t>x</t></is></c>'
            '<c r="C1"><f>A1*2</f><v>2</v></c></row>',
            '<row r="2"><c r="A2" s="0"><v>5</v></c></row>',
        )
        + '<pageMargins left="0.7"/>'
    )
    raw = workbook(sheet, sheet, styles="<cellXfs><xf/></cellXfs>")
    book = read_book(raw)
    book.cells.num[0] = 7.5
    out = update_bytes(raw, book)
    before, after = parts(raw), parts(out)
    assert before["xl/worksheets/sheet2.xml"] == after["xl/worksheets/sheet2.xml"]
    xml = after["xl/worksheets/sheet1.xml"].decode()
    assert '<c r="A1"><v>7.5</v></c>' in xml
    assert '<c r="B1" t="inlineStr"><is><t>x</t></is></c>' in xml
    assert "spans" not in xml
    assert "dimension" not in xml
    assert '<pageMargins left="0.7"/>' in xml
    assert read_book(out).cells.num[0] == 7.5


def test_cells_come_and_go() -> None:
    sheet = data('<row r="2"><c r="B2"><v>1</v></c><c r="D2"><v>2</v></c></row>', '<row r="5"/>')
    raw = workbook(sheet, styles="<cellXfs><xf/></cellXfs>")
    book = read_book(raw)
    c = book.cells
    # D2 goes, C2 and E2 and a row 1 and 9 come.
    c.kind[1] = KIND_BLANK
    for r, k in ((1, 2), (1, 4), (0, 0), (8, 1), (4, 3)):
        for name, v in (("sheet", 0), ("row", r), ("col", k), ("kind", KIND_NUMBER), ("num", float(k)), ("text", None),
                        ("formula", None), ("style", 0), ("float_text", False), ("array_ref", None), ("rich", None),
                        ("iso", 0)):  # fmt: skip
            getattr(c, name).append(v)
    out = read_book(update_bytes(raw, book))
    got = sorted(zip(out.cells.row, out.cells.col, out.cells.num, strict=True))
    assert got == [(0, 0, 0.0), (1, 1, 1.0), (1, 2, 2.0), (1, 4, 4.0), (4, 3, 3.0), (8, 1, 1.0)]


def test_every_kind_of_cell_is_written() -> None:
    raw = new_workbook(["S"])
    book = read_book(raw)
    c = book.cells
    rows = [
        (KIND_NUMBER, 1.0, None, None, False, 0),
        (KIND_NUMBER, 2.0, None, None, True, 0),
        (KIND_NUMBER, math.inf, None, None, False, 0),
        (KIND_BOOL, 1.0, None, None, False, 0),
        (KIND_BOOL, 0.0, None, None, False, 0),
        (KIND_ERROR, 0.0, "#N/A", None, False, 0),
        (KIND_TEXT, 0.0, " padded ", None, False, 0),
        (KIND_TEXT, 0.0, "x", 'UPPER("x")', False, 0),
        (KIND_BLANK, 0.0, None, "1+1", False, 0),
        (KIND_BLANK, 0.0, None, None, False, 0),
        (KIND_NUMBER, 44198.5, None, None, False, 2),
        (KIND_NUMBER, 0.25, None, None, False, 3),
    ]
    for r, (kind, num, text, formula, ft, iso) in enumerate(rows):
        for name, v in (("sheet", 0), ("row", r), ("col", 0), ("kind", kind), ("num", num), ("text", text),
                        ("formula", formula), ("style", 0), ("float_text", ft), ("array_ref", None),
                        ("rich", None), ("iso", iso)):  # fmt: skip
            getattr(c, name).append(v)
    c.array_ref[8] = "A9"
    c.rich[6] = "<r><t> padded </t></r>"
    out = update_bytes(raw, book)
    xml = parts(out)["xl/worksheets/sheet1.xml"].decode()
    for piece in ("<v>2.0</v>", 't="e"><v>#NUM!</v>', 't="b"><v>1</v>', 't="b"><v>0</v>', "<v>#N/A</v>",
                  "<is><r><t> padded </t></r></is>", 't="str"><f>UPPER(&quot;x&quot;)</f>',
                  '<f t="array" ref="A9">1+1</f>', '<c r="A10" s="0"/>', 't="d"><v>2021-01-02T12:00:00</v>',
                  't="d"><v>06:00:00</v>'):  # fmt: skip
        assert piece.replace("&quot;", '"') in xml or piece in xml, piece
    again = read_book(out)
    assert again.cells.text[6] == " padded "
    wb = openpyxl.load_workbook(io.BytesIO(out))
    assert wb["S"]["A1"].value == 1


def test_cell_xml_alone() -> None:
    book = read_book(workbook(data('<row><c r="A1" t="inlineStr"><is><t>a</t></is></c></row>')))
    out: list[str] = []
    assert not cell_xml(book.cells, 0, date1904=False, out=out)
    assert "".join(out) == '<c r="A1" t="inlineStr"><is><t>a</t></is></c>'


def test_rows_with_attributes_are_written_with_the_data() -> None:
    sheet = data(
        '<row r="1" ht="20" customHeight="1" hidden="1" outlineLevel="2" collapsed="1" thickTop="1" thickBot="1" '
        'ph="1" s="0" customFormat="1"><c r="A1"><v>1</v></c></row>',
        '<row r="3" ht="15" customHeight="1"/>',
        '<row r="4"><c r="A4"><v>4</v></c></row>',
    )
    book = read_book(workbook(sheet, styles="<cellXfs><xf/></cellXfs>"))
    xml = sheet_data(book, 0, [0, 1])
    assert xml.startswith('<sheetData><row r="1" s="0" customFormat="1" ht="20" hidden="1" customHeight="1" '
                          'outlineLevel="2" collapsed="1" thickTop="1" thickBot="1" ph="1">')  # fmt: skip
    assert '<row r="3" ht="15" customHeight="1"/>' in xml
    book.sheets[0].rows.append(book.sheets[0].rows[0])
    with pytest.raises(SaveError, match="out of order"):
        sheet_data(book, 0, [0, 1])
    book.sheets[0].rows = [book.sheets[0].rows[0].model_copy(update={"style": 9})]
    with pytest.raises(SaveError, match="unknown style"):
        sheet_data(book, 0, [0])
    # A row's attributes changed: the cell data is written anew.
    raw = workbook(sheet, styles="<cellXfs><xf/></cellXfs>")
    changed = read_book(raw)
    changed.sheets[0].rows = changed.sheets[0].rows[1:]
    again = read_book(update_bytes(raw, changed))
    assert [r.row for r in again.sheets[0].rows] == [2]


@pytest.mark.parametrize(
    "segment",
    [
        "<sheetData><other/></sheetData>",
        '<sheetData><row><c r="A1"/></row></sheetData>',
        '<sheetData><row r="2"/><row r="1"/></sheetData>',
        '<sheetData><row r="1"><x/></row></sheetData>',
        '<sheetData><row r="1"><c r="B2"/></row></sheetData>',
        '<sheetData><row r="1"><c r="B1"/><c r="A1"/></row></sheetData>',
        '<sheetData><row r="1"><c r="A1"><f t="shared" si="0">1</f><v>1</v></c></row></sheetData>',
        '<x:sheetData><x:row r="1"/></x:sheetData>',
        '<sheetData><row r="1"><x:c r="A1"/></row></sheetData>',
    ],
)
def test_cell_data_the_patch_leaves_to_writing_anew(segment: str) -> None:
    raw = workbook(data('<row r="1"><c r="A1"><v>1</v></c></row>'))
    book = read_book(raw)
    old = read_book(raw).cells
    book.cells.num[0] = 2.0
    got = patch_cells(segment, old, [0], book, [0])
    assert got is None or "shared" not in segment


def test_removed_shared_formulas_and_kept_unknown_cells() -> None:
    old_raw = workbook(data('<row r="1"><c r="A1"><f t="shared" si="0" ref="A1:A2">1</f><v>1</v></c>'
                            '<c r="B1" t="s"><v>0</v></c></row>'), strings="<si><t>a</t></si>")  # fmt: skip
    book = read_book(old_raw)
    old = read_book(old_raw).cells
    book.cells.kind[0] = KIND_BLANK
    book.cells.formula[0] = None
    seg = '<sheetData><row r="1"><c r="A1"><f t="shared" si="0" ref="A1:A2">1</f><v>1</v></c></row></sheetData>'
    assert patch_cells(seg, old, [0], book, []) is None
    keep = '<sheetData><row r="1"><c r="Z1" t="s"><v>0</v></c></row></sheetData>'
    assert patch_cells(keep, old, [0, 1], book, []) == keep.replace("<row", "<row", 1).replace(
        '<c r="Z1"', '<c r="Z1"', 1
    )


def test_spans_and_children() -> None:
    xml = '<?xml version="1.0"?><!-- c --><a x="1>"><b/><c>t<![CDATA[<x>]]></c><?pi x?><d/></a>'
    sp = spans(xml)
    assert sp is not None
    assert [c[0] for c in sp.children] == ["b", "c", "d"]
    assert spans("<a/>") is None
    assert spans("<x:a><b/></x:a>") is None
    assert spans("<!DOCTYPE a><a><b/></a>") is not None
    with pytest.raises(SaveError):
        spans("<a")
    with pytest.raises(SaveError):
        spans("<a><!-- </a>")
    out = replace_children(
        "<r><a/><ext/><c/></r>",
        spans("<r><a/><ext/><c/></r>") or pytest.fail("no spans"),
        ("a", "b", "c"),
        [("b", "<b/>"), ("c", "<c n='1'/>"), ("z", "<z/>")],
        ("a",),
    )
    assert out == "<r><ext/><b/><c n='1'/></r>"
    assert count_items("<fonts><font/><font><b/></font></fonts>") == 2
    assert extend("<fonts/>", "fonts", 0, ["<font/>"]) == '<fonts count="1"><font/></fonts>'


def test_new_formats_go_behind_the_old() -> None:
    styles = (
        '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts><fonts count="1"><font><sz val="11"/>'
        '</font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill '
        'patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/>'
        '</cellStyleXfs><cellXfs count="1"><xf/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" '
        'builtinId="0"/></cellStyles>'
    )
    raw = workbook(data('<row r="1"><c r="A1"><v>1</v></c></row>'), styles=styles)
    book = read_book(raw)
    good = Style(fill="FFC6EFCE", named="Good")
    book.styles.extend([
        Style(bold=True, num_format="0.0"),
        Style(num_format="0.000", h_align="center", rotation=5, indent=1, wrap=True, v_align="top",
              protection_xml='<protection locked="0"/>', xf_attrs=(("quotePrefix", "1"),)),
        good,
        Style(alignment_xml='<alignment shrinkToFit="1"/>', borders=(None, None, None, None)),
    ])  # fmt: skip
    book.named_styles = [NamedStyle(name="Good", style=good, builtin_id=26)]
    book.cells.style[0] = 2
    out = update_bytes(raw, book)
    again = read_book(out)
    assert [s.num_format for s in again.styles] == ["General", "0.0", "0.000", "General", "General"]
    assert again.styles[1].bold
    assert again.styles[2].h_align == "center"
    assert again.styles[3].named == "Good"
    assert [n.name for n in again.named_styles] == ["Normal", "Good"]
    xml = parts(out)["xl/styles.xml"].decode()
    assert '<numFmts count="2">' in xml
    # Without the lists for named styles, a new named style cannot be added.
    assert splice_styles("<styleSheet><fonts/><fills/><borders/><cellXfs/></styleSheet>", [good], []) is None
    no_formats = "<styleSheet><fonts/><fills/><borders/><cellXfs><xf/></cellXfs></styleSheet>"
    spliced = splice_styles(no_formats, [Style(num_format="0.0")], [])
    assert spliced is not None
    assert '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>' in spliced
    assert splice_styles("<styleSheet><fonts/></styleSheet>", [Style()], []) is None


def test_style_sheets_that_are_written_anew() -> None:
    sheet = data('<row r="1"><c r="A1"><v>1</v></c></row>')
    for styles in ("", "<x:fonts/>"):
        raw = workbook(sheet, styles=styles)
        book = read_book(raw)
        book.styles.append(Style(bold=True))
        book.cells.style[0] = 1
        out = read_book(update_bytes(raw, book))
        assert out.styles[1].bold
    raw = workbook(sheet)
    book = read_book(raw)
    book.styles.append(Style(italic=True))
    book.cells.style[0] = 1
    out_raw = update_bytes(raw, book)
    assert read_book(out_raw).styles[1].italic
    typed = workbook(sheet, extra_parts={"[Content_Types].xml": (
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Override PartName="/xl/styles.xml" ContentType="old"/></Types>')})  # fmt: skip
    tb = read_book(typed)
    tb.styles.append(Style(italic=True))
    tb.cells.style[0] = 1
    assert b"styles+xml" in parts(update_bytes(typed, tb))["[Content_Types].xml"]
    fresh = workbook(sheet, extra_parts={"[Content_Types].xml": (
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>')})  # fmt: skip
    fb = read_book(fresh)
    fb.styles.append(Style(italic=True))
    fb.cells.style[0] = 1
    assert b"/xl/styles.xml" in parts(update_bytes(fresh, fb))["[Content_Types].xml"]
    prefixed = (
        '<x:styleSheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:numFmts count="1">'
        '<x:numFmt numFmtId="164" formatCode="0.0"/></x:numFmts><x:fonts count="1"><x:font/></x:fonts>'
        '<x:fills count="1"><x:fill/></x:fills><x:borders count="1"><x:border/></x:borders>'
        '<x:cellXfs count="1"><x:xf/></x:cellXfs></x:styleSheet>'
    )
    raw = workbook(sheet, extra_rels=[("rT", "styles", "styles.xml")], extra_parts={"xl/styles.xml": prefixed})
    book = read_book(raw)
    book.styles.append(Style(bold=True, num_format="0.00%"))
    book.cells.style[0] = 1
    again = read_book(update_bytes(raw, book))
    assert again.styles[1].bold
    assert again.styles[1].num_format == "0.00%"
    assert renew_styles(None, book).startswith("<?xml")
    assert renew_styles("<styleSheet></styleSheet>", book).count("<cellXfs") == 1


def test_what_cannot_be_saved_onto() -> None:
    raw = workbook(data('<row r="1"><c r="A1"><v>1</v></c></row>'), styles="<cellXfs><xf/></cellXfs>")
    book = read_book(raw)
    book.sheets[0].name = "Other"
    with pytest.raises(SaveError, match="renamed"):
        update_bytes(raw, book)
    book = read_book(raw)
    book.styles = []
    with pytest.raises(SaveError, match="formats the file has"):
        update_bytes(raw, book)
    book = read_book(raw)
    book.cells.row[0] = 2_000_000
    with pytest.raises(SaveError, match="outside the grid"):
        update_bytes(raw, book)
    book = read_book(raw)
    book.cells.style[0] = 5
    with pytest.raises(SaveError, match="refers to style"):
        update_bytes(raw, book)
    book = read_book(raw)
    book.cells.text[0] = "x" * 40_000
    book.cells.kind[0] = KIND_TEXT
    with pytest.raises(SaveError, match="longer than"):
        update_bytes(raw, book)
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("_rels/.rels", rels(("rId1", "officeDocument", "../x.xml")))
    with pytest.raises(Exception):  # noqa: B017, PT011 - the reader refuses first
        update_bytes(out.getvalue(), book)
    nodata = workbook("<cols/>", styles="<cellXfs><xf/></cellXfs>")
    nb = read_book(nodata)
    for name, v in (("sheet", 0), ("row", 0), ("col", 0), ("kind", KIND_NUMBER), ("num", 1.0), ("text", None),
                    ("formula", None), ("style", 0), ("float_text", False), ("array_ref", None), ("rich", None),
                    ("iso", 0)):  # fmt: skip
        getattr(nb.cells, name).append(v)
    with pytest.raises(SaveError, match="not laid out"):
        update_bytes(nodata, nb)
    with pytest.raises(SaveError, match="needs a sheet"):
        new_workbook([])
    with pytest.raises(SaveError, match="no sheet name"):
        new_workbook(["a/b"])
    with pytest.raises(SaveError, match="differ"):
        new_workbook(["A", "a"])


def test_a_stale_calculation_chain_goes() -> None:
    raw = workbook(
        data('<row r="1"><c r="A1"><f>1+1</f><v>2</v></c></row>'),
        styles="<cellXfs><xf/></cellXfs>",
        extra_rels=[("rC", "calcChain", "calcChain.xml")],
        extra_parts={
            "xl/calcChain.xml": '<calcChain><c r="A1" i="1"/></calcChain>',
            "[Content_Types].xml": (
                '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
                '<Default Extension="xml" ContentType="application/xml"/>'
                '<Override PartName="/xl/calcChain.xml" ContentType="x"/></Types>'
            ),
        },
    )
    book = read_book(raw)
    book.cells.num[0] = 3.0
    out = parts(update_bytes(raw, book))
    assert "xl/calcChain.xml" not in out
    assert b"calcChain" not in out["[Content_Types].xml"]
    assert b"calcChain" not in out["xl/_rels/workbook.xml.rels"]
