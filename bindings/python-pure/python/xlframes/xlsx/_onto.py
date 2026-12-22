# SPDX-License-Identifier: MIT OR Apache-2.0
"""A changed workbook saved onto its original file (`xl_cells::update`, all of it).

Sheets that did not change stay byte for byte as they were. In a changed sheet only what
changed is replaced inside the original XML: cells (one by one where the layout allows),
columns, merged ranges, the auto filter, elements kept as XML, conditional formats (with
their new differential formats), validations, links, pictures and charts, comments.
Sheets may be added, removed, renamed and reordered; names, workbook settings and
document properties follow. Where the original cannot take a change, the file is written
anew, and the flag of `update_bytes_report` says so.
"""

from __future__ import annotations

import dataclasses
from collections.abc import Callable

from xlframes.model import parse_u32, parse_usize
from xlframes.model._sheet import DefinedName
from xlframes.model._style import escape_attr

from ._book import Book, SheetInfo, WorkbookPart, read_package
from ._fragments import (
    CT_COMMENTS,
    CT_VML,
    HEADER,
    PROPERTY_PARTS,
    SHEET_ORDER,
    STYLE_ORDER,
    WORKBOOK_ORDER,
    auto_filter_xml,
    set_attr,
)
from ._fresh import (
    add_drawing_parts,
    check_cells,
    check_sheets,
    comment_rel_types,
    comments_vml,
    comments_xml,
    cond_formats_xml,
    defined_name_xml,
    drawing_element_xml,
    dxfs_xml,
    hyperlink_rels,
    hyperlinks_xml,
    invalid,
    legacy_drawing_xml,
    sheet_body,
    sheet_xml,
    validations_xml,
    workbook_extra_xml,
    write_bytes,
)
from ._opc import ContentTypes, Parts, Rels
from ._package import Package, PackageError, rels_part_for, resolve_target
from ._styles import read_styles
from ._write import by_sheet, extend, get_attr, patch_cells, replace_children, same_cells, spans, splice_styles
from ._xml import XmlError, decode, read_part

__all__ = ["update_bytes_report"]


def update_bytes_report(original: bytes, wb: Book, old: Book | None = None) -> tuple[bytes, bool]:
    """`wb` written with `original` (the file it was read from) as the base; false when written anew.

    `old` is `original` as `read_book` gives it, where the caller still has it unchanged.
    """
    pkg = Package(original)
    old = read_package(pkg) if old is None else old
    out = _patch(Parts(pkg), old, wb)
    if out is not None:
        return out, True
    if _look_unset(wb):
        # A workbook that says nothing of its theme, palette and table styles keeps the original's.
        wb = dataclasses.replace(
            wb, theme=old.theme, palette=old.palette, table_styles=old.table_styles,
            default_table_style=old.default_table_style, default_pivot_style=old.default_pivot_style,
        )  # fmt: skip
    return write_bytes(wb), False


def _look_unset(wb: Book) -> bool:
    return (
        wb.theme is None
        and not wb.palette
        and not wb.table_styles
        and wb.default_table_style is None
        and wb.default_pivot_style is None
    )


def _look(wb: Book) -> tuple[object, ...]:
    return wb.theme, wb.palette, wb.table_styles, wb.default_table_style, wb.default_pivot_style


def _same_extra(a: list[tuple[str, str]], b: list[tuple[str, str]]) -> bool:
    """The elements kept as XML are the same, whatever their order in the list."""
    return sorted(a) == sorted(b)


def _folder(wb_part: str) -> str:
    d, sep, _ = wb_part.rpartition("/")
    return f"{d}/" if sep else ""


def _splice_sheet(xml: str, replace: list[tuple[str, str]]) -> str | None:
    sp = spans(xml)
    if sp is None or not any(c[0] == "sheetData" for c in sp.children):
        return None
    # The dimension is optional, and stale once cells change.
    return replace_children(xml, sp, SHEET_ORDER, replace, ("dimension",))


def _add_comment_parts(  # noqa: PLR0913 - as the Rust writer takes them
    pkg: Parts, folder: str, sheet: SheetInfo, rels: Rels, ct: ContentTypes, *, with_boxes: bool
) -> str | None:
    """The comments part of a sheet and, with boxes, the drawing that shows them; the id for `<legacyDrawing>`."""
    comments_type, vml_type = comment_rel_types()
    n = next(
        (k for k in range(1, 100_000)
         if not pkg.contains(f"{folder}comments{k}.xml") and not pkg.contains(f"{folder}drawings/vmlDrawing{k}.vml")),
        99_999,
    )  # fmt: skip
    part = f"{folder}comments{n}.xml"
    pkg.set(part, comments_xml(sheet).encode())
    ct.set_override(f"/{part}", CT_COMMENTS)
    rels.add(comments_type, f"/{part}")
    if not with_boxes:
        return None
    vml = f"{folder}drawings/vmlDrawing{n}.vml"
    pkg.set(vml, comments_vml(sheet).encode())
    if not ct.has_default("vml", ignore_case=True):
        ct.items.insert(0, ("Default", "vml", CT_VML))
    return rels.add(vml_type, f"/{vml}")


class _Ctx:
    """What one save onto the original keeps track of."""

    def __init__(self, pkg: Parts, styles_part: str | None) -> None:
        self.pkg = pkg
        self.styles_part = styles_part
        self.dxf_count: int | None = None
        self.new_dxfs: list[str] = []
        self.ct: ContentTypes | None = None

    def types(self) -> ContentTypes:
        """The content types, read when first needed."""
        if self.ct is None:
            self.ct = self.pkg.content_types()
        return self.ct

    def dxf_base(self) -> int:
        """The number of differential formats of the original style sheet (looked up once)."""
        if self.dxf_count is None:
            part = self.styles_part
            self.dxf_count = 0 if part is None else len(read_styles(self.pkg.read(part)).dxfs)
        return self.dxf_count


def _splice_workbook(  # noqa: PLR0913, PLR0917 - as the Rust writer takes them
    xml: str,
    wb: Book,
    order: list[int | None],
    added: list[str | None],
    old_count: int,
    names: list[DefinedName] | None,
) -> str | None:
    """The workbook part with its sheet list replaced, local names renumbered, tabs reset if sheets went away."""
    sp = spans(xml)
    if sp is None:
        return None
    sheets = next((c for c in sp.children if c[0] == "sheets"), None)
    if sheets is None:
        return None
    segment = xml[sheets[1] : sheets[2]]
    inner = spans(segment)
    if inner is None or len(inner.children) != old_count:
        return None
    listed = ["<sheets>"]
    for j, sheet in enumerate(wb.sheets):
        o = order[j]
        if o is None:
            listed.append(added[j] or "")
            continue
        c = inner.children[o]
        tag = set_attr(segment[c[1] : c[2]], "name", escape_attr(sheet.name))
        if tag is None:
            return None
        listed.append(tag)
    listed.append("</sheets>")

    def new_index(old: int) -> int | None:
        return next((j for j, o in enumerate(order) if o == old), None)

    removed = any(new_index(o) is None for o in range(old_count))
    replace: list[tuple[str, str]] = [("sheets", "".join(listed))]
    for name, start, end in sp.children:
        seg = xml[start:end]
        if name == "bookViews" and removed:
            # Tab numbers may now point past the end.
            v = seg
            for attr in ("activeTab", "firstSheet"):
                v = set_attr(v, attr, "0") or v
            replace.append(("bookViews", v))
        elif name == "definedNames" and names is None:
            local = _renumber_names(seg, new_index)
            if local is None:
                return None
            replace.append(("definedNames", local))
    if names is not None:
        replace.append(("definedNames", f"<definedNames>{''.join(map(defined_name_xml, names))}</definedNames>"
                        if names else ""))  # fmt: skip
    return replace_children(xml, sp, WORKBOOK_ORDER, replace, ())


def _renumber_names(seg: str, new_index: Callable[[int], int | None]) -> str | None:
    """`<definedNames>` with names local to sheets renumbered; those of removed sheets dropped."""
    inner = spans(seg)
    if inner is None:
        return None
    out = [seg[: inner.root_open_end]]
    last = inner.root_open_end
    for _, start, end in inner.children:
        out.append(seg[last:start])
        last = end
        element = seg[start:end]
        k = element.find(">")
        tag_end = k if k >= 0 else len(element)
        v = get_attr(element[:tag_end], "localSheetId")
        old = parse_usize(v) if v is not None else None
        if old is None:
            out.append(element)
            continue
        new = new_index(old)
        if new is not None:
            tag = set_attr(element[:tag_end], "localSheetId", str(new))
            if tag is None:  # pragma: no cover - the attribute was just found in this tag
                return None
            out.append(tag + element[tag_end:])
    out.append(seg[last:])
    return "".join(out)


def _patch(pkg: Parts, old: Book, wb: Book) -> bytes | None:
    n_old = len(old.styles)
    if not wb.sheets or len(wb.styles) < n_old or wb.styles[:n_old] != old.styles:
        return None
    # A changed theme, palette or table styles: the file is written anew.
    if not _look_unset(wb) and _look(wb) != _look(old):
        return None
    # Which original sheet is each sheet? Each original at most once, kinds unchanged;
    # a new sheet must be a worksheet.
    order: list[int | None] = []
    for sheet in wb.sheets:
        o = sheet.origin
        if o is not None and (o >= len(old.sheets) or o in order or old.sheets[o].kind != sheet.kind):
            return None
        if o is None and sheet.kind != "worksheet":
            return None
        order.append(o)
    structure_same = (
        len(order) == len(old.sheets)
        and all(o == j for j, o in enumerate(order))
        and all(a.name == b.name for a, b in zip(old.sheets, wb.sheets, strict=True))
    )
    if not structure_same:
        check_sheets(wb)
    new_order = by_sheet(wb.cells, len(wb.sheets))

    # Locate the parts.
    root = pkg.relationships("")
    rel = root.first_ending("/officeDocument")
    wb_part = resolve_target("", rel.target) if rel is not None else None
    if wb_part is None:  # pragma: no cover - the original was read through this relationship
        return None
    rels = pkg.relationships(wb_part)
    rel_count = len(rels.items)
    wb_xml = decode(pkg.read(wb_part))
    rids = read_part(wb_xml.encode(), WorkbookPart).rids
    if len(rids) != len(old.sheets):  # pragma: no cover - the sheets were read from these elements
        return None

    def part_of(o: int) -> str | None:
        r = rels.by_id(rids[o])
        return resolve_target(wb_part, r.target) if r is not None else None

    # New styles go behind the original ones.
    if len(wb.styles) > n_old:
        st = rels.first_ending("/styles")
        part = resolve_target(wb_part, st.target) if st is not None else None
        if part is None or not pkg.contains(part):
            return None
        xml = splice_styles(decode(pkg.read(part)), wb.styles[n_old:], wb.named_styles, prefixed=False)
        if xml is None:
            return None
        pkg.set(part, xml.encode())

    st = rels.first_ending("/styles")
    styles_part = resolve_target(wb_part, st.target) if st is not None else None
    ctx = _Ctx(pkg, styles_part if styles_part is not None and pkg.contains(styles_part) else None)
    old_order = by_sheet(old.cells, len(old.sheets))
    changed = not structure_same
    added: list[str | None] = [None] * len(wb.sheets)
    for j, sheet in enumerate(wb.sheets):
        if sheet.kind != "worksheet":
            continue
        o = order[j]
        if o is None:
            entry = _new_sheet(ctx, wb, j, wb_part, rels, wb_xml, len(old.sheets), new_order[j])
            if entry is None:
                return None
            added[j] = entry
            continue
        before = old.sheets[o]
        cells_same = before.rows == sheet.rows and same_cells(old.cells, old_order[o], wb.cells, new_order[j])
        rest_same = (
            before.merges == sheet.merges
            and before.columns == sheet.columns
            and before.auto_filter == sheet.auto_filter
            and before.validations == sheet.validations
            and before.hyperlinks == sheet.hyperlinks
            and before.cond_formats == sheet.cond_formats
            and before.comments == sheet.comments
            and before.drawings == sheet.drawings
            and _same_extra(before.extra, sheet.extra)
        )
        if cells_same and rest_same and before.tables == sheet.tables:
            continue
        if before.tables != sheet.tables:
            return None  # written anew, with the table parts of all sheets
        part = part_of(o)
        if part is None:  # pragma: no cover - the sheet was read from this part
            return None
        if not _changed_sheet(
            ctx, wb, j, part, before, old, old_order[o], new_order[j], wb_part, cells_same=cells_same
        ):
            return None
        changed = True

    # Differential formats of new conditional formatting go behind the existing ones.
    if ctx.new_dxfs:
        if ctx.styles_part is None:
            return None
        xml = decode(pkg.read(ctx.styles_part))
        sp = spans(xml)
        if sp is None:
            return None
        have = ctx.dxf_count or 0
        items = [dxfs_xml(ctx.new_dxfs)]
        found = next((c for c in sp.children if c[0] == "dxfs"), None)
        if found is not None:
            element = extend(xml[found[1] : found[2]], "dxfs", have, items).replace(
                f'count="{have + 1}"', f'count="{have + len(ctx.new_dxfs)}"', 1
            )
        else:
            element = f'<dxfs count="{len(ctx.new_dxfs)}">{items[0]}</dxfs>'
        pkg.set(ctx.styles_part, replace_children(xml, sp, STYLE_ORDER, [("dxfs", element)], ()).encode())
    names_changed = old.defined_names != wb.defined_names
    if not structure_same or names_changed:
        xml = _splice_workbook(wb_xml, wb, order, added, len(old.sheets), wb.defined_names if names_changed else None)
        if xml is None:
            return None
        pkg.set(wb_part, xml.encode())
    if old.date1904 != wb.date1904:
        return None  # every date cell would change its meaning
    if not _same_extra(old.extra, wb.extra) and not _workbook_extra(pkg, wb_part, old, wb):
        return None
    if old.properties != wb.properties and not _properties(ctx, old, wb):
        return None
    if not structure_same:
        # Sheets that are gone: their part, its relationships, the entry pointing to it.
        for o in range(len(old.sheets)):
            if o in order:
                continue
            part = part_of(o)
            if part is not None:
                pkg.remove(part)
                pkg.remove(rels_part_for(part))
                ctx.types().drop_override(part)
            rels.remove(rids[o])
    # The calculation chain lists formula cells; it is optional and now stale.
    chain = rels.first_ending("/calcChain") if changed else None
    if chain is not None:
        part = resolve_target(wb_part, chain.target)
        if part is not None:
            pkg.remove(part)
            ctx.types().drop_override(part)
        rels.remove(chain.id)
    # Written only if a relationship was added or removed, so that the part otherwise stays byte for byte.
    if len(rels.items) != rel_count or not structure_same:
        pkg.set_relationships(wb_part, rels)
    if ctx.ct is not None:
        pkg.set_content_types(ctx.ct)
    return pkg.to_bytes()


def _new_sheet(  # noqa: PLR0913, PLR0917 - what adding a sheet needs
    ctx: _Ctx, wb: Book, j: int, wb_part: str, rels: Rels, wb_xml: str, old_count: int, mine: list[int]
) -> str | None:
    """A new sheet: its own part, relationship, content type; returns its entry for the sheet list."""
    pkg = ctx.pkg
    sheet = wb.sheets[j]
    check_cells(wb, mine)
    body, _ = sheet_body(wb, sheet, mine, None)
    folder = _folder(wb_part)
    n = next((k for k in range(1, 100_000) if not pkg.contains(f"{folder}worksheets/sheet{k}.xml")), None)
    if n is None:  # pragma: no cover - a package of 100 000 sheets
        return None
    part = f"{folder}worksheets/sheet{n}.xml"
    sheet_rels = Rels()
    link_ids = hyperlink_rels(sheet, sheet_rels)
    cond = cond_formats_xml(sheet, ctx.new_dxfs, ctx.dxf_base())
    legacy = None
    if sheet.comments:
        legacy = _add_comment_parts(pkg, folder, sheet, sheet_rels, ctx.types(), with_boxes=True)
    drawing = add_drawing_parts(pkg, folder, sheet, sheet_rels, ctx.types()) if sheet.drawings else None
    if sheet.tables:
        return None  # table ids and names are checked against the whole workbook when writing anew
    pkg.set(part, sheet_xml(sheet, body, link_ids, cond, drawing, legacy, "").encode())
    if sheet_rels.items:
        pkg.set_relationships(part, sheet_rels)
    # Same relationship vocabulary (transitional or strict) as the existing sheets.
    kind = next((r.rel_type for r in rels.items if r.rel_type.endswith("/worksheet")), None)
    if kind is None:
        return None
    rid = rels.add(kind, f"worksheets/sheet{n}.xml")
    ctx.types().set_override(f"/{part}", "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml")
    # The relationships namespace is declared on the element itself.
    namespace = kind.removesuffix("/worksheet")
    taken = [parse_u32(t.split('"', 1)[0]) for t in wb_xml.split('sheetId="')[1:]]
    sheet_id = 1 + old_count + j
    while sheet_id in taken:
        sheet_id += 1
    return f'<sheet xmlns:r="{namespace}" name="{escape_attr(sheet.name)}" sheetId="{sheet_id}" r:id="{rid}"/>'


def _changed_sheet(  # noqa: PLR0913, PLR0917 - what saving one sheet onto its part needs
    ctx: _Ctx,
    wb: Book,
    j: int,
    part: str,
    before: SheetInfo,
    old: Book,
    old_idx: list[int],
    mine: list[int],
    wb_part: str,
    *,
    cells_same: bool,
) -> bool:
    """Replace what changed in the part of an existing sheet; false where the original does not allow it."""
    pkg = ctx.pkg
    sheet = wb.sheets[j]
    check_cells(wb, mine)
    xml = decode(pkg.read(part))
    replace: list[tuple[str, str]] = []
    # Prefer replacing single cells; write all cell data anew only if that is not possible.
    data = None
    if not cells_same and before.rows == sheet.rows:
        sp = spans(xml)
        seg = next((c for c in sp.children if c[0] == "sheetData"), None) if sp is not None else None
        if seg is not None:
            data = patch_cells(xml[seg[1] : seg[2]], old.cells, old_idx, wb, mine)
    anew = not cells_same and data is None
    body, _ = sheet_body(wb, sheet, mine if anew else [], None)
    if not cells_same:
        replace.append(("sheetData", body.data if data is None else data))
    if before.columns != sheet.columns:
        replace.append(("cols", body.cols))
    if before.merges != sheet.merges:
        replace.append(("mergeCells", body.merges))
    if before.auto_filter != sheet.auto_filter and not any(n == "autoFilter" for n, _ in sheet.extra):
        replace.append(("autoFilter", auto_filter_xml(sheet.auto_filter)))
    # Elements kept as XML: the ones that changed, came or went.
    for name in sorted({n for n, _ in before.extra} | {n for n, _ in sheet.extra}):
        old_x = [x for n, x in before.extra if n == name]
        new_x = [x for n, x in sheet.extra if n == name]
        if old_x != new_x:
            replace.append((name, "".join(new_x)))
    if before.cond_formats != sheet.cond_formats:
        replace.append(("conditionalFormatting", cond_formats_xml(sheet, ctx.new_dxfs, ctx.dxf_base())))
    if before.validations != sheet.validations:
        replace.append(("dataValidations", validations_xml(sheet)))
    if before.hyperlinks != sheet.hyperlinks:
        # New relationships for the addresses; the old ones stay behind unused.
        sheet_rels = pkg.relationships(part)
        ids = hyperlink_rels(sheet, sheet_rels)
        if any(i is not None for i in ids):
            pkg.set_relationships(part, sheet_rels)
        replace.append(("hyperlinks", hyperlinks_xml(sheet, ids)))
    folder = _folder(wb_part)
    if before.drawings != sheet.drawings:
        replace.append(("drawing", _drawings(ctx, part, sheet, before, folder)))
    if before.comments != sheet.comments:
        element = _comments(ctx, part, sheet, folder)
        if element is not None:
            replace.append(("legacyDrawing", element))
    xml_out = _splice_sheet(xml, replace)
    if xml_out is None:
        return False
    pkg.set(part, xml_out.encode())
    return True


def _drawings(ctx: _Ctx, part: str, sheet: SheetInfo, before: SheetInfo, folder: str) -> str:
    """The sheet's pictures and charts written anew; the old drawing goes with the charts only it used."""
    pkg = ctx.pkg
    sheet_rels = pkg.relationships(part)
    ct = ctx.types()
    r = sheet_rels.first_ending("/drawing")
    if r is not None:
        if not before.drawings:
            raise invalid(f"sheet {sheet.name!r} has a drawing with shapes; pictures and charts cannot be added to it")
        p = resolve_target(part, r.target)
        if p is not None:  # pragma: no branch - the pictures were read through this relationship
            for c in pkg.relationships(p).items:
                if not c.rel_type.endswith("/chart"):
                    continue
                chart = resolve_target(p, c.target)
                if chart is not None:
                    pkg.remove(chart)
                    pkg.remove(rels_part_for(chart))
                    ct.drop_override(chart)
            pkg.remove(p)
            pkg.remove(rels_part_for(p))
            ct.drop_override(p)
        sheet_rels.remove(r.id)
    element = "" if not sheet.drawings else drawing_element_xml(add_drawing_parts(pkg, folder, sheet, sheet_rels, ct))
    pkg.set_relationships(part, sheet_rels)
    return element


def _comments(ctx: _Ctx, part: str, sheet: SheetInfo, folder: str) -> str | None:
    """The sheet's comments written anew; returns the `<legacyDrawing>` to put in (empty: remove), if any."""
    pkg = ctx.pkg
    sheet_rels = pkg.relationships(part)
    ct = ctx.types()
    # The old comments part goes; a new one is written.
    r = sheet_rels.first_ending("/comments")
    if r is not None:
        p = resolve_target(part, r.target)
        if p is not None:
            pkg.remove(p)
            ct.drop_override(p)
        sheet_rels.remove(r.id)
    # The drawing part may also hold form controls; it is only rewritten or removed when it
    # holds nothing but comment boxes.
    old_vml = sheet_rels.first_ending("/vmlDrawing")
    vml_part = resolve_target(part, old_vml.target) if old_vml is not None else None
    if vml_part is not None and not pkg.contains(vml_part):
        vml_part = None
    only_notes = True
    if vml_part is not None:
        text = pkg.read(vml_part).decode("utf-8", errors="replace")
        only_notes = text.count("ObjectType=") == text.count('ObjectType="Note"')
    element: str | None = None
    if sheet.comments:
        if vml_part is not None:
            _add_comment_parts(pkg, folder, sheet, sheet_rels, ct, with_boxes=False)
            if only_notes:
                pkg.set(vml_part, comments_vml(sheet).encode())
        else:
            rid = _add_comment_parts(pkg, folder, sheet, sheet_rels, ct, with_boxes=True)
            element = None if rid is None else legacy_drawing_xml(rid)
    elif old_vml is not None and vml_part is not None and only_notes:
        pkg.remove(vml_part)
        sheet_rels.remove(old_vml.id)
        element = ""
    pkg.set_relationships(part, sheet_rels)
    return element


def _workbook_extra(pkg: Parts, wb_part: str, old: Book, wb: Book) -> bool:
    """Children of `<workbook>` kept as XML: the ones that changed, came or went."""
    xml = decode(pkg.read(wb_part))
    sp = spans(xml)
    if sp is None:
        return False
    now = workbook_extra_xml(wb, needs_calc=False)
    replace: list[tuple[str, str]] = []
    for name in sorted({n for n, _ in old.extra} | {n for n, _ in wb.extra}):
        old_x = [x for n, x in old.extra if n == name]
        new_x = [x for n, x in wb.extra if n == name]
        if old_x != new_x:
            replace.append((name, "".join(x for n, x in now if n == name)))
    pkg.set(wb_part, replace_children(xml, sp, WORKBOOK_ORDER, replace, ()).encode())
    return True


def _declaration(original: str) -> str:
    """What stands before the root of a part (its declaration, comments); the standard header if nothing."""
    i = original.find("<")
    if i < 0:
        return HEADER
    at = i
    while original.startswith(("<?", "<!"), at):
        e = original.find(">", at)
        nxt = original.find("<", e) if e >= 0 else -1
        if nxt < 0:
            break
        at = nxt
    return original[:at]


def _properties(ctx: _Ctx, old: Book, wb: Book) -> bool:
    """Document properties that changed, came or went."""
    pkg = ctx.pkg
    root = pkg.relationships("")
    root_count = len(root.items)
    for kind, part_name, rel_type, content_type in PROPERTY_PARTS:
        before = next((x for k, x in old.properties if k == kind), None)
        now = next((x for k, x in wb.properties if k == kind), None)
        if before == now:
            continue
        last = rel_type.rpartition("/")[2]
        existing = next((r for r in root.items if r.rel_type == rel_type or r.rel_type.endswith(last)), None)
        if existing is not None and now is not None:
            part = resolve_target("", existing.target)
            if part is None:
                return False
            # The original's declaration (and anything before its root) stays.
            try:
                original = decode(pkg.read(part))
            except (PackageError, XmlError):
                original = ""
            pkg.set(part, f"{_declaration(original)}{now}".encode())
        elif existing is not None:
            ct = ctx.types()
            part = resolve_target("", existing.target)
            if part is not None:
                pkg.remove(part)
                ct.drop_override(part)
            root.remove(existing.id)
        elif now is not None:
            # A part at the usual place without a relationship is taken over.
            pkg.set(part_name, f"{HEADER}{now}".encode())
            ctx.types().set_override(f"/{part_name}", content_type)
            root.add(rel_type, part_name)
    if len(root.items) != root_count:
        pkg.set_relationships("", root)
    return True
