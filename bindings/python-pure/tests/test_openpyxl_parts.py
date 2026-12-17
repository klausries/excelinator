# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Workbook settings and document properties of the openpyxl facade.

Expected values: the same calls on the facade of xlcells (identical output, checked in the
root environment).
"""

from __future__ import annotations

import datetime as dt
import xml.etree.ElementTree as ET

import pytest

from xlframes.openpyxl.packaging import core, custom
from xlframes.openpyxl.workbook import properties, protection, views

CORE = (
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
    'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
    'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:creator>A</dc:creator><cp:lastPrinted>bad</cp:lastPrinted>'
    '<dcterms:created xsi:type="dcterms:W3CDTF">2020-01-01T10:00:00.8702135+02:00</dcterms:created>'
    '<dcterms:modified xsi:type="dcterms:W3CDTF">2020-01-01T10:00:00Z</dcterms:modified><dc:title></dc:title>'
    '<x:other xmlns:x="urn:x">o</x:other></cp:coreProperties>'
)
HEAD = (
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
    'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
    'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
)


def test_workbook_protection() -> None:
    p = protection.WorkbookProtection(workbookPassword="secret", revisionsPassword="rev", lockStructure=True)
    assert p._xml() == '<workbookProtection workbookPassword="DAA7" revisionsPassword="CC88" lockStructure="1"/>'
    assert (p.workbook_password, p.revision_password) == ("DAA7", "CC88")
    p.workbook_password = "x"  # noqa: S105 - a test password
    p.revision_password = "y"  # noqa: S105 - a test password
    assert p._xml() == '<workbookProtection workbookPassword="CEBA" revisionsPassword="CEB8" lockStructure="1"/>'
    p.set_workbook_password("AB12", already_hashed=True)
    p.set_revisions_password("CD34", already_hashed=True)
    assert p._xml() == '<workbookProtection workbookPassword="AB12" revisionsPassword="CD34" lockStructure="1"/>'
    p.workbookPassword = None
    assert p._xml() == '<workbookProtection revisionsPassword="CD34" lockStructure="1"/>'
    q = protection.WorkbookProtection.from_tree(
        ET.fromstring('<workbookProtection lockStructure="1" workbookPassword="CC1A"/>')  # noqa: S314 - our own XML
    )
    assert q.workbookPassword == "CC1A"
    assert protection.WorkbookProtection()._xml() == "<workbookProtection/>"
    assert protection.DocumentSecurity is protection.WorkbookProtection
    sharing = protection.FileSharing(readOnlyRecommended=True, userName="me")
    assert sharing._xml() == '<fileSharing readOnlyRecommended="1" userName="me"/>'


def test_settings_and_views() -> None:
    assert properties.CalcProperties()._xml() == '<calcPr calcId="124519" fullCalcOnLoad="1"/>'
    pr = properties.WorkbookProperties(codeName="ThisWorkbook", date1904=True)
    assert pr._xml() == '<workbookPr date1904="1" codeName="ThisWorkbook"/>'
    assert properties.FileVersion(appName="xl")._xml() == '<fileVersion appName="xl"/>'
    bv = views._BookViews()
    bv.workbookView = [views.BookView(activeTab=2)]
    assert bv._xml() == (
        '<bookViews><workbookView visibility="visible" minimized="0" showHorizontalScroll="1" showVerticalScroll="1" '
        'showSheetTabs="1" tabRatio="600" firstSheet="0" activeTab="2" autoFilterDateGrouping="1"/></bookViews>'
    )
    assert views.CustomWorkbookView(name="v", guid="{1}")._xml() == '<customWorkbookView name="v" guid="{1}"/>'


def test_document_properties() -> None:
    d = core.DocumentProperties(
        creator="me", title="T & <x>", created=dt.datetime(2020, 1, 2, 3, 4, 5), modified=dt.datetime(2021, 1, 1)
    )
    assert d._xml() == (
        HEAD + "<dc:creator>me</dc:creator><dc:title>T &amp; &lt;x&gt;</dc:title>"
        '<dcterms:created xsi:type="dcterms:W3CDTF">2020-01-02T03:04:05Z</dcterms:created>'
        '<dcterms:modified xsi:type="dcterms:W3CDTF">2021-01-01T00:00:00Z</dcterms:modified></cp:coreProperties>'
    )
    assert repr(d) == (
        "<DocumentProperties creator='me', title='T & <x>', created=datetime.datetime(2020, 1, 2, 3, 4, 5), "
        "modified=datetime.datetime(2021, 1, 1, 0, 0)>"
    )
    d.last_modified_by = "you"
    assert (d.last_modified_by, d.lastModifiedBy) == ("you", "you")
    e = core.DocumentProperties._from_xml(d._xml())
    assert e == d
    assert e != 1
    assert e._key(dates=False) == ("me", "T & <x>", None, None, None, None, "you", None, None, None, None, None, None)
    assert len(e._key()) == 15
    new = core.DocumentProperties()
    assert new.creator == "openpyxl"
    assert new.created is not None
    new.lastPrinted = dt.datetime(2020, 5, 5)
    assert "<cp:lastPrinted>2020-05-05T00:00:00Z</cp:lastPrinted>" in new._xml()
    setattr(new, "lastPrinted", "text")  # noqa: B010 - a value of another type, as a script may set it
    assert "<cp:lastPrinted>text</cp:lastPrinted>" in new._xml()


def test_document_properties_as_read() -> None:
    f = core.DocumentProperties._from_xml(CORE)
    assert repr(f) == (
        "<DocumentProperties creator='A', created=datetime.datetime(2020, 1, 1, 8, 0, 0, 870213), "
        "modified=datetime.datetime(2020, 1, 1, 10, 0)>"
    )
    assert f._other == ['<ns0:other xmlns:ns0="urn:x">o</ns0:other>']
    f.modified = dt.datetime(2022, 2, 2, 2, 2, 2)
    assert f._xml_onto(CORE) == CORE.replace("2020-01-01T10:00:00Z", "2022-02-02T02:02:02Z")
    f.title = "new"
    changed = f._xml_onto(CORE)
    assert changed == f._xml()
    assert "<dc:title>new</dc:title>" in changed
    assert f._xml_onto("<broken") == f._xml()
    g = core.DocumentProperties._from_xml(CORE)
    g.modified = None
    assert g._xml_onto(CORE) == (
        HEAD + '<dc:creator>A</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">2020-01-01T08:00:00Z'
        '</dcterms:created><ns0:other xmlns:ns0="urn:x">o</ns0:other></cp:coreProperties>'
    )
    tree = ET.fromstring(CORE)  # noqa: S314 - our own XML
    assert core.DocumentProperties.from_tree(tree).creator == "A"
    blank = core.DocumentProperties._from_xml(CORE.replace("2020-01-01T10:00:00Z", ""))
    assert blank.modified is not None
    assert blank.modified.year > 2020
    assert core._parse_date(None) is None
    assert core._parse_date(" ") is None
    assert core._parse_date("2020-01-01T00:00:00.5Z") == dt.datetime(2020, 1, 1, 0, 0, 0, 500000)
    assert core._parse_date("nope") is None


def test_custom_properties() -> None:
    props = custom.CustomPropertyList()
    props.append(custom.StringProperty("s", "txt"))
    props.append(custom.IntProperty("i", "42"))
    props.append(custom.FloatProperty("f", 1.5))
    props.append(custom.DateTimeProperty("d", dt.datetime(2020, 1, 1, 12)))
    props.append(custom.BoolProperty("b", "true"))
    props.append(custom.BoolProperty("b2", value=False))
    props.append(custom.LinkProperty("l", "Sheet1!A1"))
    props.append(custom.StringProperty("n", None))
    xml = props._xml()
    assert (
        '<property fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="3" name="i"><vt:i4>42</vt:i4></property>' in xml
    )
    assert "<vt:filetime>2020-01-01T12:00:00Z</vt:filetime>" in xml
    assert "<vt:bool>true</vt:bool>" in xml
    assert "<vt:bool>false</vt:bool>" in xml
    assert "<vt:r8>1.5</vt:r8>" in xml
    assert 'name="l" linkTarget="Sheet1!A1"><vt:lpwstr></vt:lpwstr>' in xml
    assert 'name="n"><vt:lpwstr></vt:lpwstr>' in xml
    assert repr(props).startswith("CustomPropertyList containing [StringProperty, name=s, value=txt, IntProperty")
    assert len(props) == 8
    assert props.names == ["s", "i", "f", "d", "b", "b2", "l", "n"]
    assert repr(props["i"]) == "IntProperty, name=i, value=42"
    assert props["i"] == custom.IntProperty("i", 42)
    assert props["i"] != "i"
    again = custom.CustomPropertyList._from_xml(xml)
    assert again == props
    assert again != []
    assert [(type(p).__name__, p.value) for p in again][3] == ("DateTimeProperty", dt.datetime(2020, 1, 1, 12))
    with pytest.raises(ValueError, match="Property with name s already exists"):
        props.append(custom.StringProperty("s", "again"))
    with pytest.raises(KeyError, match="Property with name zz not found"):
        props["zz"]
    del props["s"]
    assert props.names == ["i", "f", "d", "b", "b2", "l", "n"]
    with pytest.raises(KeyError, match="Property with name zz not found"):
        del props["zz"]
    with pytest.raises(TypeError, match="expected <class 'str'>"):
        custom.StringProperty(1, "x")
    with pytest.raises(TypeError, match=r"expected <class 'datetime\.datetime'>"):
        custom.DateTimeProperty("d", "x")
    with pytest.raises(TypeError, match="int"):
        custom.IntProperty("i", [1])
    with pytest.raises(TypeError, match="float"):
        custom.FloatProperty("f", [1])
    assert next(iter(again)).name == "s"
    assert custom._TypedProperty("x", [1]).value == [1]


def test_custom_properties_unknown() -> None:
    xml = (
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" '
        'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
        '<property fmtid="x" pid="2" name="u"><vt:blob>x</vt:blob></property><property fmtid="x" pid="3" name="e"/>'
        "<other/></Properties>"
    )
    with pytest.warns(UserWarning, match="Unknown type") as caught:
        found = custom.CustomPropertyList._from_xml(xml)
    assert [str(w.message) for w in caught] == ["Unknown type for u", "Unknown type for e"]
    assert len(found) == 0
