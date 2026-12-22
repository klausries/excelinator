# SPDX-License-Identifier: MIT OR Apache-2.0
"""A workbook written as a new package (`xl_cells::write`), and the pieces saving onto an original shares.

Every part the Rust writer makes is made here the same way, character for character:
sheets with their columns, rows, merged ranges, links, validations, conditional formats,
comments, pictures, charts and tables; shared strings; the style sheet; the workbook with
its settings and names; the document properties; relationships and content types.
"""

from __future__ import annotations

from bisect import bisect_left
from collections.abc import Callable
from dataclasses import dataclass
from heapq import heappop, heappush

from xlframes.formula import MAX_COL, MAX_ROW, parse_cell_ref
from xlframes.model import parse_u32
from xlframes.model._rust import ascii_lower
from xlframes.model._sheet import ColumnInfo, DefinedName, Validation
from xlframes.model._style import escape_attr, escape_text, rust_number

from ._book import Book, SheetInfo
from ._cells import KIND_TEXT
from ._fragments import (
    CT_COMMENTS,
    CT_PREFIX,
    CT_TABLE,
    CT_VML,
    EXTRA_ELEMENTS,
    HEADER,
    NS_MAIN,
    NS_REL,
    PROPERTY_PARTS,
    SHEET_ORDER,
    WORKBOOK_EXTRA,
    WORKBOOK_ORDER,
    a1,
    auto_filter_xml,
    clamp_tabs,
    freeze_views_xml,
    root_attr,
    root_tag,
    set_attr,
    with_root_attr,
    without_rel_ids,
)
from ._opc import ContentTypes, Parts, Rels
from ._package import TargetMode
from ._write import SaveError, SharedStrings, by_sheet, cell_xml, style_sheet_parts
from ._xml import XmlError, quick_check, rust_trim

__all__ = [
    "MAX_TEXT", "SheetBody", "add_drawing_parts", "add_table_parts", "auto_filter_xml", "check_cells",
    "check_sheets", "comment_rel_types", "comments_vml", "comments_xml", "cond_formats_xml", "defined_name_xml",
    "drawing_element_xml", "dxfs_xml", "hyperlink_rels", "hyperlinks_xml", "invalid", "legacy_drawing_xml",
    "sheet_body", "sheet_xml", "validations_xml", "workbook_extra_xml", "write_bytes", "write_package",
]  # fmt: skip

#: Longest text a cell can hold, in UTF-16 code units (Excel's limit).
MAX_TEXT = 32_767


def invalid(message: str) -> SaveError:
    """The error of a workbook that cannot be written, worded as the Rust side words it."""
    return SaveError(f"invalid workbook: {message}")


def _utf16_len(s: str) -> int:
    return len(s.encode("utf-16-le")) // 2


def _check_sheet_name(name: str) -> None:
    bad = not name or _utf16_len(name) > 31 or any(c in name for c in "\\/?*[]:")
    if bad or name.startswith("'") or name.endswith("'"):
        raise invalid(f"sheet name {name!r} is not allowed")


def check_sheets(wb: Book) -> None:
    """Sheet names must be valid and unique (ignoring case)."""
    if not wb.sheets:
        raise invalid("a workbook needs at least one sheet")
    seen: list[str] = []
    for s in wb.sheets:
        _check_sheet_name(s.name)
        key = s.name.lower()
        if key in seen:
            raise invalid(f"duplicate sheet name {s.name!r}")
        seen.append(key)


def check_cells(wb: Book, order: list[int]) -> None:
    """Limits every cell must keep: grid size, known sheet and style, text length."""
    c = wb.cells
    for i in order:
        if c.sheet[i] >= len(wb.sheets):
            raise invalid(f"cell refers to sheet {c.sheet[i]} of {len(wb.sheets)}")
        if c.row[i] >= MAX_ROW or c.col[i] >= MAX_COL:
            raise invalid(f"cell ({c.row[i]}, {c.col[i]}) is outside the grid")
        text = c.text[i]
        if c.kind[i] == KIND_TEXT and text is not None and 2 * len(text) > MAX_TEXT and _utf16_len(text) > MAX_TEXT:
            raise invalid(f"cell ({c.row[i]}, {c.col[i]}): text is longer than {MAX_TEXT} characters")
        if c.style[i] >= len(wb.styles):
            raise invalid(f"cell refers to style {c.style[i]} of {len(wb.styles)}")


# --- the body of a worksheet -----------------------------------------------------------


@dataclass
class SheetBody:
    """The parts of a worksheet the model holds, as XML fragments."""

    dimension: str
    cols: str
    data: str
    merges: str


def cols_xml(sheet: SheetInfo, style_count: int) -> str:
    """`<cols>` of a sheet; empty without column attributes."""
    if not sheet.columns:
        return ""
    x = ["<cols>"]
    after = 0
    for c in sheet.columns:

        def bad(what: str, c: ColumnInfo = c) -> SaveError:
            return invalid(f"sheet {sheet.name!r}: column range {c.first}..={c.last}: {what}")

        if c.first > c.last or c.last >= MAX_COL or c.first < after:
            raise bad("out of order, overlapping or beyond the sheet")
        after = c.last + 1
        x.append(f'<col min="{c.first + 1}" max="{c.last + 1}"')
        if c.width is not None:
            if not (c.width >= 0.0 and c.width != float("inf")):
                raise bad("width not a non-negative number")
            x.append(f' width="{rust_number(c.width)}"')
        if c.style is not None:
            if c.style >= style_count:
                raise bad("unknown style")
            x.append(f' style="{c.style}"')
        if c.outline_level > 7:
            raise bad("outline level beyond 7")
        flags = (
            (c.hidden, "hidden"),
            (c.best_fit, "bestFit"),
            (c.custom_width, "customWidth"),
            (c.phonetic, "phonetic"),
        )
        x.extend(f' {name}="1"' for on, name in flags if on)
        if c.outline_level > 0:
            x.append(f' outlineLevel="{c.outline_level}"')
        if c.collapsed:
            x.append(' collapsed="1"')
        x.append("/>")
    x.append("</cols>")
    return "".join(x)


def _row_tag(sheet: SheetInfo, k: int, style_count: int) -> str:
    """The start tag of a `<row>` with its attributes, without the closing `>`."""
    a = sheet.rows[k]

    def bad(what: str) -> SaveError:
        return invalid(f"sheet {sheet.name!r}: row {a.row}: {what}")

    x = [f'<row r="{a.row + 1}"']
    if a.style is not None:
        if a.style >= style_count:
            raise bad("unknown style")
        x.append(f' s="{a.style}"')
    if a.custom_format:
        x.append(' customFormat="1"')
    if a.height is not None:
        if not (a.height >= 0.0 and a.height != float("inf")):
            raise bad("height not a non-negative number")
        x.append(f' ht="{rust_number(a.height)}"')
    if a.hidden:
        x.append(' hidden="1"')
    if a.custom_height:
        x.append(' customHeight="1"')
    if a.outline_level > 7:
        raise bad("outline level beyond 7")
    if a.outline_level > 0:
        x.append(f' outlineLevel="{a.outline_level}"')
    x.extend(f' {name}="1"' for on, name in ((a.collapsed, "collapsed"), (a.thick_top, "thickTop"),
                                             (a.thick_bot, "thickBot"), (a.phonetic, "ph")) if on)  # fmt: skip
    return "".join(x)


def _overlapping(merges: list[tuple[int, int, int, int]]) -> bool:
    """Whether any two of the ranges (first row, first column, last row, last column) share a cell."""
    # From the top down: `open_` holds the columns of the ranges reaching the row at hand, in order.
    open_: list[tuple[int, int]] = []
    ends: list[tuple[int, int, int]] = []
    for r1, c1, r2, c2 in sorted(merges):
        while ends and ends[0][0] < r1:
            _, a, b = heappop(ends)
            del open_[bisect_left(open_, (a, b))]
        at = bisect_left(open_, (c1, c2))
        if (at < len(open_) and open_[at][0] <= c2) or (at > 0 and open_[at - 1][1] >= c1):
            return True
        open_.insert(at, (c1, c2))
        heappush(ends, (r2, c1, c2))
    return False


def sheet_body(wb: Book, sheet: SheetInfo, mine: list[int], strings: SharedStrings | None) -> tuple[SheetBody, bool]:
    """The parts of a worksheet the model holds; true when a formula lacks its value."""
    c = wb.cells
    dimension = ""
    if mine:
        cols = [c.col[i] for i in mine]
        dimension = f'<dimension ref="{a1(c.row[mine[0]], min(cols))}:{a1(c.row[mine[-1]], max(cols))}"/>'
    style_count = max(len(wb.styles), 1)
    cols_x = cols_xml(sheet, style_count)
    x = ["<sheetData>"]
    k = 0
    last_attr: int | None = None
    needs_calc = False

    def open_row(r: int | None) -> None:
        nonlocal k, last_attr
        # Rows that only have attributes come first.
        while k < len(sheet.rows) and (r is None or sheet.rows[k].row <= r):
            a = sheet.rows[k]
            if a.row >= MAX_ROW or (last_attr is not None and last_attr >= a.row):
                raise invalid(f"sheet {sheet.name!r}: rows out of order or beyond the sheet ({a.row})")
            last_attr = a.row
            tag = _row_tag(sheet, k, style_count)
            k += 1
            if r is None or a.row < r:
                x.append(tag + "/>")
            else:
                x.append(tag + ">")
                return
        if r is not None:
            x.append(f'<row r="{r + 1}">')

    row: int | None = None
    for i in mine:
        if row != c.row[i]:
            if row is not None:
                x.append("</row>")
            row = c.row[i]
            open_row(row)
        needs_calc |= cell_xml(c, i, date1904=wb.date1904, out=x, strings=strings)
    if row is not None:
        x.append("</row>")
    open_row(None)
    x.append("</sheetData>")
    merges: list[str] = []
    if sheet.merges:
        overlap = _overlapping(sheet.merges)
        merges.append(f'<mergeCells count="{len(sheet.merges)}">')
        for n, (r1, c1, r2, c2) in enumerate(sheet.merges):
            if r1 > r2 or c1 > c2 or r2 >= MAX_ROW or c2 >= MAX_COL:
                raise invalid(f"sheet {sheet.name!r}: bad merge ({r1}, {c1}, {r2}, {c2})")
            # Excel treats overlapping merged ranges as file corruption.
            before = sheet.merges[:n] if overlap else ()
            o = next((o for o in before if r1 <= o[2] and o[0] <= r2 and c1 <= o[3] and o[1] <= c2), None)
            if o is not None:
                raise invalid(f"sheet {sheet.name!r}: merged ranges ({r1}, {c1}, {r2}, {c2}) and {o} overlap")
            merges.append(f'<mergeCell ref="{a1(r1, c1)}:{a1(r2, c2)}"/>')
        merges.append("</mergeCells>")
    return SheetBody(dimension, cols_x, "".join(x), "".join(merges)), needs_calc


# --- what a sheet holds besides cells ---------------------------------------------------


def comments_xml(sheet: SheetInfo) -> str:
    """The comments part of a sheet."""
    authors: list[str] = []
    items: list[str] = []
    for c in sheet.comments:
        if c.author not in authors:
            authors.append(c.author)
        n = authors.index(c.author)
        items.append(f'<comment ref="{escape_attr(c.cell)}" authorId="{n}"><text><t xml:space="preserve">'
                     f"{escape_text(c.text)}</t></text></comment>")  # fmt: skip
    names = "".join(f"<author>{escape_text(a)}</author>" for a in authors)
    return (
        f'{HEADER}<comments xmlns="{NS_MAIN}"><authors>{names}</authors>'
        f"<commentList>{''.join(items)}</commentList></comments>"
    )


def comments_vml(sheet: SheetInfo) -> str:
    """The drawing part that makes a sheet's comments visible (one box per comment)."""
    x = [
        (
            '<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" '
            'xmlns:x="urn:schemas-microsoft-com:office:excel">'
            '<o:shapelayout v:ext="edit"><o:idmap v:ext="edit" data="1"/></o:shapelayout>'
            '<v:shapetype id="_x0000_t202" coordsize="21600,21600" o:spt="202" path="m,l,21600r21600,l21600,xe">'
            '<v:stroke joinstyle="miter"/><v:path gradientshapeok="t" o:connecttype="rect"/></v:shapetype>'
        )
    ]
    for i, c in enumerate(sheet.comments):
        r = parse_cell_ref(c.cell)
        if r is None:
            raise invalid(f"sheet {sheet.name!r}: comment on {c.cell!r} is not on a cell")
        # Row 0 wraps around as the Rust release build's `u32` subtraction does.
        row, col = (r.row - 1) % 2**32, r.col - 1
        x.append(
            f'<v:shape id="_x0000_s{1025 + i}" type="#_x0000_t202" style="position:absolute;margin-left:59.25pt;'
            f'margin-top:1.5pt;width:108pt;height:59.25pt;z-index:{i + 1};visibility:hidden" fillcolor="#ffffe1" '
            'o:insetmode="auto"><v:fill color2="#ffffe1"/><v:shadow on="t" color="black" obscured="t"/>'
            '<v:path o:connecttype="none"/><v:textbox style="mso-direction-alt:auto"><div style="text-align:left">'
            '</div></v:textbox><x:ClientData ObjectType="Note"><x:MoveWithCells/><x:SizeWithCells/>'
            f"<x:AutoFill>False</x:AutoFill><x:Row>{row}</x:Row><x:Column>{col}</x:Column></x:ClientData></v:shape>"
        )
    x.append("</xml>")
    return "".join(x)


def comment_rel_types() -> tuple[str, str]:
    """Relationship types of the two parts behind a sheet's comments."""
    return f"{NS_REL}/comments", f"{NS_REL}/vmlDrawing"


def legacy_drawing_xml(rid: str) -> str:
    """`<legacyDrawing>` pointing to the comment boxes."""
    return f'<legacyDrawing xmlns:r="{NS_REL}" r:id="{rid}"/>'


def drawing_element_xml(rid: str) -> str:
    """`<drawing>` pointing to the pictures and charts."""
    return f'<drawing xmlns:r="{NS_REL}" r:id="{rid}"/>'


_NS_XDR = "http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"
_NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main"
_NS_C = "http://schemas.openxmlformats.org/drawingml/2006/chart"
_IMAGE_TYPES = {
    "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "gif": "image/gif", "bmp": "image/bmp",
    "tif": "image/tiff", "tiff": "image/tiff", "emf": "image/x-emf", "wmf": "image/x-wmf", "svg": "image/svg+xml",
    "pct": "image/x-pict", "pict": "image/x-pict",
}  # fmt: skip


def _unused(pkg: Parts, pattern: Callable[[int], str]) -> str:
    return next((p for p in map(pattern, range(1, 1_000_000)) if not pkg.contains(p)), "")


def add_drawing_parts(pkg: Parts, folder: str, sheet: SheetInfo, sheet_rels: Rels, ct: ContentTypes) -> str:
    """The drawing part of a sheet with its pictures and charts; returns the sheet's relationship id to it."""
    part = _unused(pkg, lambda n: f"{folder}drawings/drawing{n}.xml")
    rels = Rels()
    x = [f'{HEADER}<xdr:wsDr xmlns:xdr="{_NS_XDR}" xmlns:a="{_NS_A}" xmlns:r="{NS_REL}" xmlns:c="{_NS_C}">']
    media: list[tuple[bytes, str]] = []

    def point(tag: str, p: tuple[int, int, int, int]) -> str:
        return (f"<xdr:{tag}><xdr:col>{p[0]}</xdr:col><xdr:colOff>{p[1]}</xdr:colOff><xdr:row>{p[2]}</xdr:row>"
                f"<xdr:rowOff>{p[3]}</xdr:rowOff></xdr:{tag}>")  # fmt: skip

    for i, d in enumerate(sheet.drawings):
        a = d.anchor
        if a.end is not None:
            x.append(f"<xdr:twoCellAnchor>{point('from', a.start)}{point('to', a.end)}")
            close = "</xdr:twoCellAnchor>"
        elif a.ext is not None:
            x.append(f'<xdr:oneCellAnchor>{point("from", a.start)}<xdr:ext cx="{a.ext[0]}" cy="{a.ext[1]}"/>')
            close = "</xdr:oneCellAnchor>"
        else:
            raise invalid(f"sheet {sheet.name!r}: a picture or chart needs a size or an end cell")
        n = i + 1
        if d.image is not None and d.chart is None:
            data, ext = d.image
            content_type = _IMAGE_TYPES.get(ext)
            if content_type is None:
                raise invalid(f"sheet {sheet.name!r}: picture type {ext!r} is not supported")
            # The same picture placed twice is stored once.
            target = next((m[1] for m in media if m[0] == data), None)
            if target is None:
                target = _unused(pkg, f"{folder}media/image{{}}.{ext}".format)
                pkg.set(target, data)
                if not ct.has_default(ext, ignore_case=True):
                    ct.items.insert(0, ("Default", ext, content_type))
                media.append((data, target))
            rid = rels.add(f"{NS_REL}/image", f"/{target}")
            x.append(
                f'<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="{n}" name="Image {n}"/><xdr:cNvPicPr/></xdr:nvPicPr>'
                f'<xdr:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
                '<xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>'
            )
        elif d.image is None and d.chart is not None:
            p = _unused(pkg, lambda k: f"{folder}charts/chart{k}.xml")
            pkg.set(p, d.chart.encode())
            ct.set_override(f"/{p}", "application/vnd.openxmlformats-officedocument.drawingml.chart+xml")
            rid = rels.add(f"{NS_REL}/chart", f"/{p}")
            x.append(
                f'<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="{n}" name="Chart {n}"/>'
                '<xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/>'
                f'<a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="{_NS_C}"><c:chart r:id="{rid}"/>'
                "</a:graphicData></a:graphic></xdr:graphicFrame>"
            )
        else:
            raise invalid(f"sheet {sheet.name!r}: a drawing is either a picture or a chart")
        x.append("<xdr:clientData/>")
        x.append(close)
    x.append("</xdr:wsDr>")
    pkg.set(part, "".join(x).encode())
    pkg.set_relationships(part, rels)
    ct.set_override(f"/{part}", "application/vnd.openxmlformats-officedocument.drawing+xml")
    return sheet_rels.add(f"{NS_REL}/drawing", f"/{part}")


def table_ids_usable(wb: Book) -> bool:
    """Whether the tables keep their ids: all have one, and no two the same."""
    seen: set[int] = set()
    for s in wb.sheets:
        for t in s.tables:
            v = root_attr(t, "id")
            n = parse_u32(v) if v is not None else None
            if n is None or n == 0 or n in seen:
                return False
            seen.add(n)
    return True


def add_table_parts(  # noqa: PLR0913, PLR0917 - as the Rust writer takes them
    pkg: Parts,
    folder: str,
    sheet: SheetInfo,
    sheet_rels: Rels,
    ct: ContentTypes,
    next_id: list[int] | None,
    names: list[str],
) -> str:
    """The table parts of a sheet; with `next_id` the ids are numbered from it. Returns `<tableParts>`."""
    if not sheet.tables:
        return ""
    x = [f'<tableParts xmlns:r="{NS_REL}" count="{len(sheet.tables)}">']
    for table in sheet.tables:

        def bad(what: str) -> SaveError:
            return invalid(f"sheet {sheet.name!r}: table: {what}")

        at = root_tag(table)
        if at is None:
            raise bad("no root element")
        s, e = at
        tag = table[s:e]
        stops = [k for k in (tag.find(" ", 1), tag.find(">", 1), tag.find("/", 1)) if k >= 0]
        name_end = min(stops) if stops else len(tag)
        if tag[1:name_end].rsplit(":", 1)[-1] != "table":
            raise bad("the root element must be <table>")
        name = root_attr(table, "displayName")
        if name is None:
            raise bad("no displayName")
        if any(ascii_lower(n) == ascii_lower(name) for n in names):
            raise bad(f"the name {name!r} is used twice")
        names.append(name)
        try:
            quick_check(table)
        except XmlError as err:
            raise bad(f"not well-formed: {err}") from err
        if next_id is not None:
            n = next_id[0]
            next_id[0] += 1
            new = set_attr(tag, "id", str(n))
            if new is None:
                close = "/>" if tag.endswith("/>") else ">"
                new = f'{tag[:-1].rstrip("/")} id="{n}"{close}'
            tag = new
        part = _unused(pkg, lambda k: f"{folder}tables/table{k}.xml")
        pkg.set(part, f"{HEADER}{tag}{table[e:]}".encode())
        ct.set_override(f"/{part}", CT_TABLE)
        rid = sheet_rels.add(f"{NS_REL}/table", f"/{part}")
        x.append(f'<tablePart r:id="{rid}"/>')
    x.append("</tableParts>")
    return "".join(x)


def dxf_id(dxfs: list[str], base: int, dxf: str) -> int:
    """The number of a differential format in `dxfs`, adding it if new."""
    if dxf in dxfs:
        return base + dxfs.index(dxf)
    dxfs.append(dxf)
    return base + len(dxfs) - 1


def cond_formats_xml(sheet: SheetInfo, dxfs: list[str], base: int) -> str:
    """The `<conditionalFormatting>` elements; new formats are added to `dxfs` after `base` existing ones."""
    x: list[str] = []
    for c in sheet.cond_formats:
        x.append(f'<conditionalFormatting sqref="{escape_attr(c.sqref)}">')
        for r in c.rules:
            x.append("<cfRule")
            for k, v in r.attrs:
                x.append(f' {k}="{escape_attr(v)}"')
                # The schema wants the format right after the type.
                if k == "type" and r.dxf is not None:
                    x.append(f' dxfId="{dxf_id(dxfs, base, r.dxf)}"')
            x.append(f">{r.inner}</cfRule>")
        x.append("</conditionalFormatting>")
    return "".join(x)


def dxfs_xml(dxfs: list[str]) -> str:
    """`<dxf>` elements."""
    return "".join(f"<dxf>{d}</dxf>" for d in dxfs)


def _validation_xml(v: Validation) -> str:
    x = ["<dataValidation", *(f' {k}="{escape_attr(val)}"' for k, val in v.attrs), ">"]
    if v.formula1 is not None:
        x.append(f"<formula1>{escape_text(v.formula1)}</formula1>")
    if v.formula2 is not None:
        x.append(f"<formula2>{escape_text(v.formula2)}</formula2>")
    x.append("</dataValidation>")
    return "".join(x)


def validations_xml(sheet: SheetInfo) -> str:
    """`<dataValidations>`; empty without any."""
    if not sheet.validations:
        return ""
    body = "".join(_validation_xml(v) for v in sheet.validations)
    return f'<dataValidations count="{len(sheet.validations)}">{body}</dataValidations>'


def hyperlinks_xml(sheet: SheetInfo, ids: list[str | None]) -> str:
    """`<hyperlinks>`; `ids[i]` is the relationship id of link `i` if it has an external target."""
    if not sheet.hyperlinks:
        return ""
    x = [f'<hyperlinks xmlns:r="{NS_REL}">']
    for h, rid in zip(sheet.hyperlinks, ids, strict=False):
        x.append(f'<hyperlink ref="{escape_attr(h.cell)}"')
        if rid is not None:
            x.append(f' r:id="{rid}"')
        x.extend(f' {k}="{escape_attr(v)}"' for k, v in (("location", h.location), ("tooltip", h.tooltip),
                                                         ("display", h.display)) if v is not None)  # fmt: skip
        x.append("/>")
    x.append("</hyperlinks>")
    return "".join(x)


def hyperlink_rels(sheet: SheetInfo, rels: Rels) -> list[str | None]:
    """Relationships for the external targets of a sheet's hyperlinks."""
    return [
        None if h.target is None else rels.add(f"{NS_REL}/hyperlink", h.target, TargetMode.EXTERNAL)
        for h in sheet.hyperlinks
    ]


def defined_name_xml(n: DefinedName) -> str:
    """One `<definedName>`."""
    local = "" if n.local_sheet is None else f' localSheetId="{n.local_sheet}"'
    hidden = ' hidden="1"' if n.hidden else ""
    return f'<definedName name="{escape_attr(n.name)}"{local}{hidden}>{escape_text(n.value)}</definedName>'


def sheet_xml(  # noqa: PLR0913, PLR0917 - the pieces of a worksheet, as the Rust writer takes them
    sheet: SheetInfo,
    body: SheetBody,
    link_ids: list[str | None],
    cond_formats: str,
    drawing: str | None,
    legacy: str | None,
    table_parts: str,
) -> str:
    """A complete worksheet part from its pieces, in the order of the schema."""

    def extra(name: str) -> str | None:
        return next((without_rel_ids(x) for n, x in sheet.extra if n == name), None)

    parts: list[tuple[str, str]] = [("dimension", body.dimension)]
    views = extra("sheetViews")
    if views is not None:
        parts.append(("sheetViews", views))
    else:
        frozen = freeze_views_xml(sheet.freeze)
        if frozen is not None:
            parts.append(("sheetViews", frozen))
    parts.append(("cols", body.cols))
    parts.append(("sheetData", body.data))
    flt = extra("autoFilter")
    parts.append(("autoFilter", auto_filter_xml(sheet.auto_filter) if flt is None else flt))
    parts.append(("mergeCells", body.merges))
    parts.append(("conditionalFormatting", cond_formats))
    parts.append(("dataValidations", validations_xml(sheet)))
    parts.append(("hyperlinks", hyperlinks_xml(sheet, link_ids)))
    if drawing is not None:
        parts.append(("drawing", drawing_element_xml(drawing)))
    if legacy is not None:
        parts.append(("legacyDrawing", legacy_drawing_xml(legacy)))
    parts.append(("tableParts", table_parts))
    parts.extend(
        (n, without_rel_ids(x)) for n, x in sheet.extra if n not in ("sheetViews", "autoFilter") and n in EXTRA_ELEMENTS
    )
    rank = {n: k for k, n in enumerate(SHEET_ORDER)}
    parts.sort(key=lambda p: rank.get(p[0], len(SHEET_ORDER)))
    return f'{HEADER}<worksheet xmlns="{NS_MAIN}">{"".join(p for _, p in parts)}</worksheet>'


def workbook_extra_xml(wb: Book, *, needs_calc: bool) -> list[tuple[str, str]]:
    """The children of `<workbook>` other than the sheet list and the names, with what the model says applied."""
    out = [(n, x) for n, x in wb.extra if n in WORKBOOK_EXTRA and n not in ("workbookPr", "bookViews", "calcPr")]

    def extra(name: str) -> str | None:
        return next((x for n, x in wb.extra if n == name), None)

    pr = extra("workbookPr")
    if pr is not None:
        given = root_attr(pr, "date1904") in ("1", "true")
        out.append(
            ("workbookPr", pr if given == wb.date1904 else with_root_attr(pr, "date1904", "1" if wb.date1904 else "0"))
        )
    elif wb.date1904:
        out.append(("workbookPr", '<workbookPr date1904="1"/>'))
    views = extra("bookViews")
    if views is not None:
        out.append(("bookViews", clamp_tabs(views, len(wb.sheets))))
    elif any(s.freeze is not None for s in wb.sheets):
        out.append(("bookViews", "<bookViews><workbookView/></bookViews>"))
    calc = extra("calcPr")
    if calc is not None:
        out.append(("calcPr", with_root_attr(calc, "fullCalcOnLoad", "1") if needs_calc else calc))
    elif needs_calc:
        out.append(("calcPr", '<calcPr fullCalcOnLoad="1"/>'))
    return out


def styles_xml(wb: Book, dxfs: list[str]) -> str:
    """The style sheet written anew: formats, named styles, differential formats, table styles, palette."""
    x = [f'{HEADER}<styleSheet xmlns="{NS_MAIN}">', *(p for _, p in style_sheet_parts(wb.styles, wb.named_styles))]
    # The table styles' formats follow those of the conditional formats.
    every = list(dxfs)
    styles_x: list[str] = []
    for t in wb.table_styles:
        attrs = f' name="{escape_attr(t.name)}"' + ("" if t.pivot else ' pivot="0"') + ("" if t.table else ' table="0"')
        styles_x.append(f'<tableStyle{attrs} count="{len(t.elements)}">')
        for kind, size, dxf in t.elements:
            stripe = "" if size is None else f' size="{size}"'
            styles_x.append(f'<tableStyleElement type="{escape_attr(kind)}"{stripe} dxfId="{len(every)}"/>')
            every.append(dxf)
        styles_x.append("</tableStyle>")
    if every:
        x.append(f'<dxfs count="{len(every)}">{dxfs_xml(every)}</dxfs>')
    attrs = ""
    if wb.default_table_style is not None:
        attrs += f' defaultTableStyle="{escape_attr(wb.default_table_style)}"'
    if wb.default_pivot_style is not None:
        attrs += f' defaultPivotStyle="{escape_attr(wb.default_pivot_style)}"'
    if wb.table_styles or attrs:
        x.append(f'<tableStyles count="{len(wb.table_styles)}"{attrs}>{"".join(styles_x)}</tableStyles>')
    if wb.palette:
        colors = "".join(f'<rgbColor rgb="{escape_attr(c)}"/>' for c in wb.palette)
        x.append(f"<colors><indexedColors>{colors}</indexedColors></colors>")
    x.append("</styleSheet>")
    return "".join(x)


# --- the package -------------------------------------------------------------------------


def write_package(wb: Book) -> Parts:
    """The workbook as a new package."""
    check_sheets(wb)
    for s in wb.sheets:
        if s.kind != "worksheet":
            raise invalid(f"sheet {s.name!r}: only worksheets can be written to a new file")
    c = wb.cells
    order = by_sheet(c, len(wb.sheets))
    stray = [i for i in range(len(c.row)) if c.sheet[i] >= len(wb.sheets)]
    check_cells(wb, [i for mine in order for i in mine] + stray)

    pkg = Parts()
    # Reserve the first entry: readers that sniff the file type expect it there.
    pkg.set("[Content_Types].xml", b"")
    ct = ContentTypes([
        ("Default", "rels", "application/vnd.openxmlformats-package.relationships+xml"),
        ("Default", "xml", "application/xml"),
    ])  # fmt: skip
    ct.set_override("/xl/workbook.xml", f"{CT_PREFIX}.sheet.main+xml")
    ct.set_override("/xl/styles.xml", f"{CT_PREFIX}.styles+xml")
    ct.set_override("/xl/sharedStrings.xml", f"{CT_PREFIX}.sharedStrings+xml")
    root = Rels()
    root.add(f"{NS_REL}/officeDocument", "xl/workbook.xml")
    pkg.set_relationships("", root)

    dxfs: list[str] = []
    sst = SharedStrings()
    needs_calc = False
    next_id: list[int] | None = None if table_ids_usable(wb) else [1]
    table_names: list[str] = []
    wb_rels = Rels()
    sheets_xml: list[str] = []
    for si, sheet in enumerate(wb.sheets):
        body, calc = sheet_body(wb, sheet, order[si], sst)
        needs_calc |= calc
        sheet_rels = Rels()
        link_ids = hyperlink_rels(sheet, sheet_rels)
        legacy = None
        n = si + 1
        if sheet.comments:
            pkg.set(f"xl/comments{n}.xml", comments_xml(sheet).encode())
            pkg.set(f"xl/drawings/vmlDrawing{n}.vml", comments_vml(sheet).encode())
            comments_type, vml_type = comment_rel_types()
            sheet_rels.add(comments_type, f"../comments{n}.xml")
            legacy = sheet_rels.add(vml_type, f"../drawings/vmlDrawing{n}.vml")
            ct.set_override(f"/xl/comments{n}.xml", CT_COMMENTS)
            if not ct.has_default("vml", ignore_case=False):
                ct.items.insert(0, ("Default", "vml", CT_VML))
        drawing = add_drawing_parts(pkg, "xl/", sheet, sheet_rels, ct) if sheet.drawings else None
        tables = add_table_parts(pkg, "xl/", sheet, sheet_rels, ct, next_id, table_names)
        x = sheet_xml(sheet, body, link_ids, cond_formats_xml(sheet, dxfs, 0), drawing, legacy, tables)
        part = f"xl/worksheets/sheet{n}.xml"
        if sheet_rels.items:
            pkg.set_relationships(part, sheet_rels)
        ct.set_override(f"/{part}", f"{CT_PREFIX}.worksheet+xml")
        rid = wb_rels.add(f"{NS_REL}/worksheet", f"worksheets/sheet{n}.xml")
        state = "" if sheet.state == "visible" else f' state="{sheet.state}"'
        sheets_xml.append(f'<sheet name="{escape_attr(sheet.name)}" sheetId="{n}"{state} r:id="{rid}"/>')
        pkg.set(part, x.encode())
    if all(s.state != "visible" for s in wb.sheets):
        raise invalid("at least one sheet must be visible")

    items: list[str] = []
    for item, rich in sst.items:
        if rich:
            items.append(f"<si>{item}</si>")
        else:
            space = ' xml:space="preserve"' if item != rust_trim(item) else ""
            items.append(f"<si><t{space}>{escape_text(item)}</t></si>")
    pkg.set(
        "xl/sharedStrings.xml",
        (
            f'{HEADER}<sst xmlns="{NS_MAIN}" count="{sst.refs}" uniqueCount="{len(sst.items)}">{"".join(items)}</sst>'
        ).encode(),
    )
    pkg.set("xl/styles.xml", styles_xml(wb, dxfs).encode())
    if wb.theme is not None:
        at = root_tag(wb.theme)
        if at is None:
            raise invalid("theme: no root element")
        pkg.set("xl/theme/theme1.xml", f"{HEADER}{wb.theme[at[0] :]}".encode())
        ct.set_override("/xl/theme/theme1.xml", "application/vnd.openxmlformats-officedocument.theme+xml")
        wb_rels.add(f"{NS_REL}/theme", "theme/theme1.xml")

    parts = workbook_extra_xml(wb, needs_calc=needs_calc)
    parts.append(("sheets", f"<sheets>{''.join(sheets_xml)}</sheets>"))
    if wb.defined_names:
        parts.append(
            ("definedNames", f"<definedNames>{''.join(map(defined_name_xml, wb.defined_names))}</definedNames>")
        )
    rank = {n: k for k, n in enumerate(WORKBOOK_ORDER)}
    parts.sort(key=lambda p: rank.get(p[0], len(WORKBOOK_ORDER)))
    children = "".join(p for _, p in parts)
    pkg.set("xl/workbook.xml", f'{HEADER}<workbook xmlns="{NS_MAIN}" xmlns:r="{NS_REL}">{children}</workbook>'.encode())

    root = pkg.relationships("")
    for kind, xml in wb.properties:
        spec = next((p for p in PROPERTY_PARTS if p[0] == kind), None)
        if spec is None:
            raise invalid(f"unknown document property part {kind!r}")
        try:
            quick_check(xml)
        except XmlError as err:
            raise invalid(f"document properties {kind!r}: XML: {err}") from err
        at = root_tag(xml)
        if at is None:
            raise invalid(f"document properties {kind!r}: no root element")
        _, part, rel_type, content_type = spec
        pkg.set(part, f"{HEADER}{xml[at[0] :]}".encode())
        ct.set_override(f"/{part}", content_type)
        root.add(rel_type, part)
    pkg.set_relationships("", root)
    wb_rels.add(f"{NS_REL}/styles", "styles.xml")
    wb_rels.add(f"{NS_REL}/sharedStrings", "sharedStrings.xml")
    pkg.set_relationships("xl/workbook.xml", wb_rels)
    pkg.set_content_types(ct)
    return pkg


def write_bytes(wb: Book) -> bytes:
    """The workbook as the bytes of a new `.xlsx` file."""
    return write_package(wb).to_bytes()
