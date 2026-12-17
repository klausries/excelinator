# SPDX-License-Identifier: MIT OR Apache-2.0
"""Pieces of XML the reader and the writers share (`xl_cells::write` and `xl_cells::update`, the small helpers).

Element orders of the schema, the parts that hold document properties, and string
operations on start tags as the Rust side does them: on the text, without parsing.
"""

from __future__ import annotations

from xlframes.formula import col_name
from xlframes.model import parse_usize
from xlframes.model._style import escape_attr

from ._xml import rust_trim_end, rust_trim_start, unescape_xstring

__all__ = [
    "CT_COMMENTS", "CT_PREFIX", "CT_TABLE", "CT_VML", "EXTRA_ELEMENTS", "HEADER", "NS_MAIN", "NS_REL",
    "PROPERTY_PARTS", "SHEET_ORDER", "STYLE_ORDER", "WORKBOOK_EXTRA", "WORKBOOK_ORDER", "a1", "auto_filter_xml",
    "clamp_tabs", "freeze_views_xml", "nested_attr", "root_attr", "root_tag", "set_attr", "strip_declaration",
    "with_root_attr", "without_rel_ids",
]  # fmt: skip

NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NS_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
CT_PREFIX = "application/vnd.openxmlformats-officedocument.spreadsheetml"
CT_TABLE = "application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"
CT_COMMENTS = "application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml"
CT_VML = "application/vnd.openxmlformats-officedocument.vmlDrawing"
HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'

#: Children of `<workbook>` kept as XML fragments (`Workbook::extra`).
WORKBOOK_EXTRA = (
    "fileVersion", "fileSharing", "workbookPr", "workbookProtection", "bookViews", "calcPr", "oleSize",
    "customWorkbookViews", "smartTagPr", "smartTagTypes", "webPublishing", "fileRecoveryPr", "webPublishObjects",
)  # fmt: skip

#: Order of the children of `<workbook>` (ECMA-376 part 1, 18.2.27).
WORKBOOK_ORDER = (
    "fileVersion", "fileSharing", "workbookPr", "workbookProtection", "bookViews", "sheets", "functionGroups",
    "externalReferences", "definedNames", "calcPr", "oleSize", "customWorkbookViews", "pivotCaches", "smartTagPr",
    "smartTagTypes", "webPublishing", "fileRecoveryPr", "webPublishObjects", "extLst",
)  # fmt: skip

#: Order of the children of `<worksheet>` (ECMA-376 part 1, 18.3.1.99).
SHEET_ORDER = (
    "sheetPr", "dimension", "sheetViews", "sheetFormatPr", "cols", "sheetData", "sheetCalcPr", "sheetProtection",
    "protectedRanges", "scenarios", "autoFilter", "sortState", "dataConsolidate", "customSheetViews", "mergeCells",
    "phoneticPr", "conditionalFormatting", "dataValidations", "hyperlinks", "printOptions", "pageMargins", "pageSetup",
    "headerFooter", "rowBreaks", "colBreaks", "customProperties", "cellWatches", "ignoredErrors", "smartTags",
    "drawing", "legacyDrawing", "legacyDrawingHF", "drawingHF", "picture", "oleObjects", "controls",
    "webPublishItems", "tableParts", "extLst",
)  # fmt: skip

#: The children of `<worksheet>` kept and written as XML fragments (`Sheet::extra`).
EXTRA_ELEMENTS = (
    "sheetPr", "sheetViews", "sheetFormatPr", "sheetCalcPr", "sheetProtection", "protectedRanges", "autoFilter",
    "sortState", "printOptions", "pageMargins", "pageSetup", "headerFooter", "rowBreaks", "colBreaks", "ignoredErrors",
)  # fmt: skip

#: Order of the children of `<styleSheet>`.
STYLE_ORDER = (
    "numFmts", "fonts", "fills", "borders", "cellStyleXfs", "cellXfs", "cellStyles", "dxfs", "tableStyles", "colors",
    "extLst",
)  # fmt: skip

#: Document property parts: (kind, part, relationship type, content type).
PROPERTY_PARTS = (
    ("core", "docProps/core.xml", "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties",
     "application/vnd.openxmlformats-package.core-properties+xml"),
    ("app", "docProps/app.xml", f"{NS_REL}/extended-properties",
     "application/vnd.openxmlformats-officedocument.extended-properties+xml"),
    ("custom", "docProps/custom.xml", f"{NS_REL}/custom-properties",
     "application/vnd.openxmlformats-officedocument.custom-properties+xml"),
)  # fmt: skip


def a1(row: int, col: int) -> str:
    """A 0-based (row, col) as an A1 reference."""
    return f"{col_name(col + 1)}{row + 1}"


def strip_declaration(text: str) -> str:
    """A part's text without its XML declaration (and the whitespace before its root)."""
    t = rust_trim_start(text)
    if t.startswith("<?xml"):
        _, sep, rest = t[5:].partition("?>")
        return rust_trim_start(rest) if sep else ""
    return t


def root_tag(xml: str) -> tuple[int, int] | None:
    """The start tag of a fragment's root element: (start, end) offsets."""
    start = 0
    while True:
        start = xml.find("<", start)
        if start < 0:
            return None
        if xml[start + 1 : start + 2] in ("?", "!"):
            start += 1
            continue
        end = xml.find(">", start)
        return None if end < 0 else (start, end + 1)


def root_attr(xml: str, name: str) -> str | None:
    """The value of an attribute of a fragment's root element."""
    at = root_tag(xml)
    if at is None:
        return None
    tag = xml[at[0] : at[1]]
    for q in "\"'":
        key = f" {name}={q}"
        k = tag.find(key)
        if k < 0:
            continue
        start = k + len(key)
        stop = tag.find(q, start)
        if stop < 0:
            continue
        raw = tag[start:stop]
        raw = raw.replace("&quot;", '"').replace("&apos;", "'").replace("&lt;", "<").replace("&gt;", ">")
        return unescape_xstring(raw.replace("&amp;", "&"))
    return None


def nested_attr(xml: str, name: str, attr: str) -> str | None:
    """The value of an attribute on the first element `name` inside a fragment."""
    start = xml.find(f"<{name}")
    if start < 0:
        return None
    end = xml.find(">", start)
    return None if end < 0 else root_attr(xml[start : end + 1], attr)


def set_attr(tag: str, name: str, value: str) -> str | None:
    """A start tag with the value of an attribute replaced; None if it is not there."""
    for q in "\"'":
        key = f" {name}={q}"
        k = tag.find(key)
        if k >= 0:
            start = k + len(key)
            stop = tag.find(q, start)
            if stop < 0:
                return None
            return tag[:start] + value + tag[stop:]
    return None


def with_root_attr(xml: str, name: str, value: str) -> str:
    """A fragment with an attribute of its root set (or added)."""
    at = root_tag(xml)
    if at is None:
        return xml
    s, e = at
    tag = xml[s:e]
    new = set_attr(tag, name, value)
    if new is None:
        close = len(tag) - 2 if tag.endswith("/>") else len(tag) - 1
        new = f'{rust_trim_end(tag[:close])} {name}="{value}"{tag[close:]}'
    return xml[:s] + new + xml[e:]


def clamp_tabs(x: str, sheets: int) -> str:
    """Workbook views whose active or first tab lies past the last sheet point to the first."""
    out = x
    for a in ("activeTab", "firstSheet"):
        v = nested_attr(x, "workbookView", a)
        t = parse_usize(v) if v is not None else None
        if t is not None and t >= sheets:
            out = out.replace(f'{a}="{t}"', f'{a}="0"', 1)
    return out


def freeze_views_xml(freeze: tuple[int, int] | None) -> str | None:
    """The sheet view for frozen panes (rows, columns), as the writer spells it."""
    if freeze is None:
        return None
    rows, cols = freeze
    pane = "topRight" if rows == 0 else "bottomLeft" if cols == 0 else "bottomRight"
    x = ['<sheetViews><sheetView workbookViewId="0"><pane']
    if cols > 0:
        x.append(f' xSplit="{cols}"')
    if rows > 0:
        x.append(f' ySplit="{rows}"')
    x.append(f' topLeftCell="{a1(rows, cols)}" activePane="{pane}" state="frozen"/></sheetView></sheetViews>')
    return "".join(x)


def auto_filter_xml(auto_filter: str | None) -> str:
    """`<autoFilter>` of a range; empty without one."""
    return "" if auto_filter is None else f'<autoFilter ref="{escape_attr(auto_filter)}"/>'


def without_rel_ids(xml: str) -> str:
    """A fragment without its references to relationships (for a part that has none)."""
    out: list[str] = []
    rest = xml
    while True:
        i = rest.find(' r:id="')
        if i < 0:
            break
        out.append(rest[:i])
        after = rest[i + 7 :]
        j = after.find('"')
        rest = after[j + 1 :] if j >= 0 else ""
    out.append(rest)
    return "".join(out).replace(f' xmlns:r="{NS_REL}"', "")
