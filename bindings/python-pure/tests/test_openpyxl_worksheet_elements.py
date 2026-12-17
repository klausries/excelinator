# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the tests read the XML the objects write, through their private `_xml` and `_from_xml`)
# ruff: noqa: S105, S106 - the passwords of a sheet's protection are what is tested
"""Cell ranges and the small elements of a worksheet: properties, breaks, protection, page, views, headers.

Expected values: what the openpyxl facade of xlcells gives for the same calls.
"""

from __future__ import annotations

import copy

import pytest

from xlframes.openpyxl.worksheet.cell_range import CellRange, MultiCellRange
from xlframes.openpyxl.worksheet.header_footer import HeaderFooter, HeaderFooterItem, _HeaderFooterPart, _split
from xlframes.openpyxl.worksheet.page import PageMargins, PrintOptions, PrintPageSetup
from xlframes.openpyxl.worksheet.pagebreak import Break, ColBreak, PageBreak, RowBreak
from xlframes.openpyxl.worksheet.properties import Outline, PageSetupProperties, WorksheetProperties
from xlframes.openpyxl.worksheet.protection import SheetProtection, hash_password
from xlframes.openpyxl.worksheet.views import Pane, Selection, SheetView, SheetViewList


def test_cell_range_geometry() -> None:
    r = CellRange("B2:D5")
    assert r.coord == "B2:D5"
    assert r.bounds == (2, 2, 4, 5)
    assert CellRange("B2").coord == "B2"
    assert str(CellRange("'My S'!A1:B2")) == "'My S'!A1:B2"
    assert repr(CellRange("'My S'!A1:B2")) == "<CellRange 'My S'!A1:B2>"
    assert repr(r) == "<CellRange B2:D5>"
    assert str(r) == "B2:D5"
    small = CellRange("A1:B2")
    assert list(small.rows) == [[(1, 1), (1, 2)], [(2, 1), (2, 2)]]
    assert list(small.cols) == [[(1, 1), (2, 1)], [(1, 2), (2, 2)]]
    assert list(small.cells) == [(1, 1), (1, 2), (2, 1), (2, 2)]
    assert CellRange("A1:C2").size == {"columns": 3, "rows": 2}
    assert small.top == [(1, 1), (1, 2)]
    assert small.bottom == [(2, 1), (2, 2)]
    assert small.left == [(1, 1), (2, 1)]
    assert small.right == [(1, 2), (2, 2)]
    assert dict(small) == {"min_col": 1, "min_row": 1, "max_col": 2, "max_row": 2}


def test_cell_range_errors() -> None:
    with pytest.raises(ValueError, match="1 must be greater than 3"):
        CellRange(min_col=3, min_row=1, max_col=1, max_row=1)
    with pytest.raises(ValueError, match="1 must be greater than 3"):
        CellRange(min_col=1, min_row=3, max_col=1, max_row=1)
    with pytest.raises(TypeError, match="not supported"):
        CellRange("A:B")
    with pytest.raises(ValueError, match="Invalid shift value: col_shift=-2, row_shift=0"):
        CellRange("B2").shift(-2)
    with pytest.raises(ValueError, match="different worksheets"):
        CellRange("'a'!A1").isdisjoint(CellRange("'b'!A1"))
    with pytest.raises(TypeError, match="<class 'str'>"):
        CellRange("A1").isdisjoint("A1")
    with pytest.raises(ValueError, match="Range A1:B2 doesn't intersect C3"):
        CellRange("A1:B2").intersection(CellRange("C3"))


def test_cell_range_changes_and_sets() -> None:
    r = CellRange("B2:C3")
    r.shift(1, 2)
    assert r.coord == "C4:D5"
    r.expand(right=1, down=1, left=1, up=1)
    assert r.coord == "B3:E6"
    r.shrink(right=1, bottom=1, left=1, top=1)
    assert r.coord == "C4:D5"
    a, b = CellRange("A1:B2"), CellRange("B2:C3")
    assert not a.isdisjoint(b)
    assert (a & b).coord == "B2"
    assert (a | b).coord == "A1:C3"
    assert CellRange("A1") <= a
    assert a >= CellRange("A1")
    assert CellRange("A1") < a
    assert not a < a  # noqa: PLR0124 - a proper subset of itself it is not
    assert a > CellRange("B2")
    assert not a > a  # noqa: PLR0124 - nor a proper superset
    assert CellRange("'s'!A1").issubset(CellRange("A1:A2"))
    assert "B2" in CellRange("A1:C3")
    assert a == "A1:B2"
    assert a != CellRange("'x'!A1:B2")
    assert a != 3
    assert hash(a) == hash(CellRange("A1:B2"))
    c = copy.copy(CellRange("'s'!A1"))
    assert c == CellRange("'s'!A1")


def test_multi_cell_range() -> None:
    m = MultiCellRange("B2 A1:A3")
    assert str(m) == "A1:A3 B2"
    assert repr(MultiCellRange("A1")) == "<MultiCellRange [A1]>"
    assert m == "B2 A1:A3"
    assert m != MultiCellRange("A1")
    assert m != 3
    assert "A2" in m
    assert CellRange("A2") in m
    m.add("A2")
    assert len(m) == 2
    m.add(CellRange("C3"))
    m += "D4"
    assert [r.coord for r in m] == ["A1:A3", "B2", "C3", "D4"]
    m.remove("D4")
    m.remove(CellRange("C3"))
    assert copy.copy(m) == m
    assert bool(m)
    assert not MultiCellRange()
    assert MultiCellRange([CellRange("A1")]) == "A1"


def test_worksheet_properties() -> None:
    w = WorksheetProperties(tabColor="FF0000")
    assert w._xml() == (
        '<sheetPr><tabColor rgb="00FF0000"/><outlinePr summaryBelow="1" summaryRight="1"/><pageSetUpPr/></sheetPr>'
    )
    assert (
        WorksheetProperties()._xml()
        == '<sheetPr><outlinePr summaryBelow="1" summaryRight="1"/><pageSetUpPr/></sheetPr>'
    )

    class Colour:
        rgb = "AA00FF00"

    w.tabColor = Colour()
    assert w._xml() == (
        '<sheetPr><tabColor rgb="AA00FF00"/><outlinePr summaryBelow="1" summaryRight="1"/><pageSetUpPr/></sheetPr>'
    )
    loaded = WorksheetProperties._from_xml('<sheetPr codeName="x"><tabColor rgb="FF00FF00"/></sheetPr>')
    assert loaded._xml() == '<sheetPr codeName="x"><tabColor rgb="FF00FF00"/></sheetPr>'
    assert loaded.tabColor is not None
    assert loaded.tabColor.rgb == "FF00FF00"
    kept = WorksheetProperties(outlinePr=None, pageSetUpPr=PageSetupProperties(fitToPage=True))
    assert kept.pageSetUpPr is not None
    assert kept.pageSetUpPr.fitToPage
    outline = Outline(summaryBelow=False)
    assert WorksheetProperties(outlinePr=outline).outlinePr is outline


def test_page_breaks() -> None:
    rb = RowBreak()
    rb.append()
    rb.append(Break(id=5, man=False))
    assert rb._xml() == (
        '<rowBreaks count="2" manualBreakCount="1"><brk id="1" min="0" max="16383" man="1"/>'
        '<brk id="5" min="0" max="16383" man="0"/></rowBreaks>'
    )
    assert (len(rb), bool(rb), rb.count, rb.manualBreakCount) == (2, True, 2, 2)
    assert not RowBreak(count=3, manualBreakCount=3)
    loaded = RowBreak._from_xml(
        '<rowBreaks count="1" manualBreakCount="1" foo="x"><brk id="3" max="16383" man="1"/></rowBreaks>'
    )
    assert loaded._xml() == (
        '<rowBreaks count="1" manualBreakCount="1" foo="x"><brk id="3" min="0" max="16383" man="1"/></rowBreaks>'
    )
    assert ColBreak._from_xml('<colBreaks count="0"/>')._xml() == '<colBreaks count="0" manualBreakCount="0"/>'
    assert PageBreak is RowBreak
    assert ColBreak(brk=[Break(id=2)]).count == 1


def test_sheet_protection() -> None:
    assert hash_password("secret") == "DAA7"
    assert hash_password() == "CE4B"
    p = SheetProtection(password="abc")
    assert p._xml() == (
        '<sheetProtection selectLockedCells="0" selectUnlockedCells="0" sheet="1" objects="0" insertRows="1" '
        'insertHyperlinks="1" autoFilter="1" scenarios="0" formatColumns="1" deleteColumns="1" insertColumns="1" '
        'pivotTables="1" deleteRows="1" formatCells="1" formatRows="1" sort="1" password="CC1A"/>'
    )
    p.password = "x"
    assert (p.password, p.enabled, bool(p)) == ("CEBA", True, True)
    p.password = None
    assert _password(p) is None
    p.set_password("ABCD", already_hashed=True)
    assert _password(p) == "ABCD"
    p.disable()
    assert p._xml() == ""
    assert not p
    assert SheetProtection(sheet=True)._xml().startswith('<sheetProtection selectLockedCells="0"')


def _password(p: SheetProtection) -> str | None:
    return p.password


def _flags(s: PrintPageSetup) -> tuple[bool, bool]:
    return s.fitToPage, s.autoPageBreaks


def _setup_props(w: WorksheetProperties) -> PageSetupProperties | None:
    return w.pageSetUpPr


def test_page_setup() -> None:
    ps = PrintPageSetup(orientation="landscape", id="rId1")
    assert ps._xml() == (
        '<pageSetup orientation="landscape" r:id="rId1" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>'
    )
    assert (ps.fitToPage, ps.autoPageBreaks, ps.sheet_properties) == (False, False, None)
    with pytest.raises(AttributeError, match="pageSetUpPr"):
        ps.fitToPage = True

    class Sheet:
        def __init__(self) -> None:
            self.sheet_properties = WorksheetProperties()

    sheet = Sheet()
    ws_setup = PrintPageSetup(worksheet=sheet)
    assert _flags(ws_setup) == (False, False)
    ws_setup.fitToPage = True
    ws_setup.autoPageBreaks = True
    assert _flags(ws_setup) == (True, True)
    sheet.sheet_properties.pageSetUpPr = None
    assert _flags(ws_setup) == (False, False)
    ws_setup.autoPageBreaks = False
    assert _setup_props(sheet.sheet_properties) is not None
    loaded = PrintPageSetup._from_xml('<pageSetup paperSize="9"/>')
    assert loaded.sheet_properties is None
    assert loaded.paperSize == 9
    assert PageMargins(left=1)._xml() == (
        '<pageMargins left="1" right="0.75" top="1" bottom="1" header="0.5" footer="0.5"/>'
    )
    assert PrintOptions(gridLines=True)._xml() == '<printOptions gridLines="1"/>'


def test_views() -> None:
    assert SheetViewList()._xml() == (
        '<sheetViews><sheetView workbookViewId="0"><selection activeCell="A1" sqref="A1"/></sheetView></sheetViews>'
    )
    view = SheetView(selection=(Selection(),), pane=Pane(xSplit=1, topLeftCell="B1"))
    assert view._xml() == (
        '<sheetView workbookViewId="0"><pane xSplit="1" topLeftCell="B1" activePane="topLeft" state="split"/>'
        '<selection activeCell="A1" sqref="A1"/></sheetView>'
    )
    listed = SheetView(selection=[Selection(sqref="B2")])
    assert listed.selection[0].sqref == "B2"
    loaded = SheetViewList._from_xml('<sheetViews><sheetView workbookViewId="0"/></sheetViews>')
    assert loaded.active.selection == []
    assert SheetViewList._from_xml("<sheetViews/>")._xml() == (
        '<sheetViews><sheetView workbookViewId="0"><selection activeCell="A1" sqref="A1"/></sheetView></sheetViews>'
    )
    two = SheetViewList._from_xml(
        '<sheetViews><sheetView workbookViewId="0"><selection sqref="C3"/><selection sqref="D4"/></sheetView>'
        "</sheetViews>"
    )
    assert [s.sqref for s in two.active.selection] == ["C3", "D4"]
    assert SheetViewList(sheetView=[SheetView(zoomScale=80)]).active.zoomScale == 80


def test_header_footer() -> None:
    h = HeaderFooter()
    h.oddHeader.center.text = "Page &[Page] of &N"
    h.oddHeader.left = _HeaderFooterPart("L", font="Arial,Bold", size=12, color="FF0000")
    assert h._xml() == (
        '<headerFooter><oddHeader>&amp;L&amp;"Arial,Bold"&amp;12 &amp;KFF0000L&amp;CPage &amp;P of &amp;N'
        "</oddHeader></headerFooter>"
    )
    assert (bool(h), h._is_empty(), str(h.oddHeader)) == (True, False, '&L&"Arial,Bold"&12 &KFF0000L&CPage &P of &N')
    empty = HeaderFooter()
    assert (empty._xml(), bool(empty), empty._is_empty()) == ("<headerFooter/>", False, True)
    assert bool(HeaderFooter(differentFirst=True))
    loaded = HeaderFooter._from_xml(
        '<headerFooter differentFirst="1"><oddHeader>&amp;L&amp;"Arial,Bold"&amp;12 left&amp;CMid &amp;&amp; x'
        "&amp;R&amp;KFF0000right</oddHeader><firstFooter>plain_x0041_</firstFooter><foo/></headerFooter>"
    )
    assert loaded._xml() == (
        '<headerFooter differentFirst="1"><oddHeader>&amp;L&amp;"Arial,Bold"&amp;12 left&amp;CMid &amp;&amp; x'
        "&amp;R&amp;KFF0000right</oddHeader><firstFooter>&amp;CplainA</firstFooter><foo /></headerFooter>"
    )
    assert loaded.oddHeader.left == _HeaderFooterPart("left", font="Arial,Bold", size=12)
    assert loaded.oddHeader.right.color == "FF0000"
    assert repr(loaded.oddHeader.left) == "<_HeaderFooterPart text='left'>"
    assert loaded.oddHeader.left != "left"
    assert loaded == HeaderFooter._from_xml(loaded._xml())
    item = HeaderFooterItem._from_text("&Ca&Cb")
    assert str(item) == "&Cab"
    item.centre = _HeaderFooterPart("c")
    assert item.centre.text == "c"
    assert item == HeaderFooterItem(center=_HeaderFooterPart("c"))
    assert item != "c"
    assert not HeaderFooterItem()
    with pytest.raises(TypeError, match="unexpected keyword argument 'foo'"):
        HeaderFooter(foo=HeaderFooterItem())
    given = HeaderFooter(oddFooter=HeaderFooterItem(right=_HeaderFooterPart("r")))
    assert str(given.oddFooter) == "&Rr"


def test_split() -> None:
    assert _split("") == {}
    assert _split("x&Ly&Rz") == {"C": "x", "L": "y", "R": "z"}
    assert _split("&L&Ca") == {"L": "", "C": "a"}
