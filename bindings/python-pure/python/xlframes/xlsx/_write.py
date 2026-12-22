# SPDX-License-Identifier: MIT OR Apache-2.0
"""Saving a changed workbook onto its original file (`xl_cells::update`, the part for cells and styles).

Sheets whose cells did not change stay byte for byte as they were. In a changed sheet
only the changed cells are replaced inside the original XML (or, where the original is
not laid out for that, its cell data as a whole); new cell formats are appended to the
original style sheet. Everything this package does not model (charts, pictures,
comments, pivot tables, macros, themes, properties …) stays as it was.
"""

from __future__ import annotations

import io
import math
import struct
import zipfile
from dataclasses import dataclass

from xlframes.formula import MAX_COL, MAX_ROW, col_name
from xlframes.model import IsoDate, builtin_num_format_id, iso_format
from xlframes.model._style import NamedStyle, Style, escape_attr, escape_text, part_xml, rust_number

from ._book import Book, WorkbookPart, read_book
from ._cells import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, CellColumns, parse_a1
from ._package import Package, Relationship, Relationships, TargetMode, normalize_key, rels_part_for, resolve_target
from ._styles import read_styles
from ._xml import Attrs, XmlError, decode, escape_attr_plain, read_part, rust_trim, tag_end

__all__ = ["SaveError", "SharedStrings", "cell_xml", "new_workbook", "update_bytes"]


class SaveError(ValueError):
    """A workbook that cannot be saved as it stands."""


#: Order of the children of `<worksheet>` (ECMA-376 part 1, 18.3.1.99).
SHEET_ORDER = (
    "sheetPr", "dimension", "sheetViews", "sheetFormatPr", "cols", "sheetData", "sheetCalcPr", "sheetProtection",
    "protectedRanges", "scenarios", "autoFilter", "sortState", "dataConsolidate", "customSheetViews", "mergeCells",
    "phoneticPr", "conditionalFormatting", "dataValidations", "hyperlinks", "printOptions", "pageMargins", "pageSetup",
    "headerFooter", "rowBreaks", "colBreaks", "customProperties", "cellWatches", "ignoredErrors", "smartTags",
    "drawing", "legacyDrawing", "legacyDrawingHF", "drawingHF", "picture", "oleObjects", "controls",
    "webPublishItems", "tableParts", "extLst",
)  # fmt: skip

MAX_TEXT = 32_767
MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"


def _a1(row: int, col: int) -> str:
    return f"{col_name(col + 1)}{row + 1}"


class SharedStrings:
    """The shared string table being written: items (plain text, or a rich item's XML: true), references."""

    def __init__(self) -> None:
        """An empty table."""
        self.items: list[tuple[str, bool]] = []
        self.index: dict[tuple[str, bool], int] = {}
        self.refs = 0

    def add(self, key: tuple[str, bool]) -> int:
        """The number of an item, adding it if new; counts the reference."""
        self.refs += 1
        n = self.index.get(key)
        if n is None:
            n = self.index[key] = len(self.items)
            self.items.append(key)
        return n


def cell_xml(c: CellColumns, i: int, *, date1904: bool, out: list[str], strings: SharedStrings | None = None) -> bool:
    """The `<c>` of cell `i`, its text inline or in `strings`; true when its formula lacks a value."""
    out.append(f'<c r="{_a1(c.row[i], c.col[i])}"')
    formula = c.formula[i] or None
    kind = c.kind[i]
    # An empty cell of format 0 says so: in a formatted row or column it has format 0,
    # not the row's or column's (a `<c>` without `s` would be read as nothing).
    if c.style[i] != 0 or (kind == KIND_BLANK and formula is None):
        out.append(f' s="{c.style[i]}"')
    text = c.text[i] or ""
    rich = c.rich[i] if formula is None and kind == KIND_TEXT else None
    inline = False
    num = c.num[i]
    iso = iso_format(IsoDate(c.iso[i]), num, date1904=date1904) if kind == KIND_NUMBER and formula is None else None
    ty, value = "", None
    if kind == KIND_NUMBER and iso is not None:
        ty, value = "d", iso
    elif kind == KIND_NUMBER and c.float_text[i] and num.is_integer() and abs(num) < 1e16:
        value = f"{num:.1f}"
    elif kind == KIND_NUMBER and math.isfinite(num):
        value = rust_number(num)
    elif kind == KIND_NUMBER:
        ty, value = "e", "#NUM!"
    elif kind == KIND_BOOL:
        ty, value = "b", "1" if num != 0.0 else "0"
    elif kind == KIND_ERROR:
        ty, value = "e", escape_text(text)
    elif kind == KIND_TEXT and formula is not None:
        ty, value = "str", escape_text(text)
    elif kind == KIND_TEXT and strings is not None:
        ty, value = "s", str(strings.add((rich, True) if rich is not None else (text, False)))
    elif kind == KIND_TEXT:
        inline = True
        ty, value = "inlineStr", escape_text(text)
    if ty:
        out.append(f' t="{ty}"')
    if formula is None and value is None:
        out.append("/>")
        return False
    out.append(">")
    needs_calc = False
    if formula is not None:
        needs_calc = value is None
        ref = c.array_ref[i]
        if ref is not None:
            out.append(f'<f t="array" ref="{escape_attr(ref)}">{escape_text(formula)}</f>')
        else:
            out.append(f"<f>{escape_text(formula)}</f>")
    if value is not None:
        if inline and rich is not None:
            out.append(f"<is>{rich}</is>")
        elif inline:
            space = ' xml:space="preserve"' if text != rust_trim(text) else ""
            out.append(f"<is><t{space}>{value}</t></is>")
        else:
            out.append(f"<v>{value}</v>")
    out.append("</c>")
    return needs_calc


# --- the structure of a part --------------------------------------------------------


@dataclass
class Spans:
    """Where the root's start tag ends, and the (local name, start, end) of its children."""

    root_open_end: int
    children: list[tuple[str, int, int]]
    #: The root has a namespace prefix (`x:worksheet`).
    prefixed: bool = False


def _end_of(xml: str, i: int) -> int:
    """The index after the `>` closing the tag that starts at `i`, quotes respected."""
    try:
        return tag_end(xml, i)
    except XmlError as e:
        raise SaveError(str(e)) from None


def _skip_special(xml: str, i: int) -> int:
    """The index after a comment, processing instruction, CDATA section or declaration at `i`."""
    for opener, closer in (("<!--", "-->"), ("<![CDATA[", "]]>"), ("<?", "?>")):
        if xml.startswith(opener, i):
            end = xml.find(closer, i + len(opener))
            if end < 0:
                raise SaveError("unclosed " + opener)
            return end + len(closer)
    return _end_of(xml, i)  # <!DOCTYPE …>


def _local(tag: str) -> str:
    name = tag[1:].split(None, 1)[0].rstrip("/>").lstrip("/")
    return name.rsplit(":", 1)[-1]


def _close_of(xml: str, tag: str, end: int) -> int:
    """The index after the end tag of the element whose start tag ends at `end`; -1 if that needs counting."""
    name = tag[1:-1].split(None, 1)[0]
    close = xml.find(f"</{name}>", end)
    # An element inside may have the same name (or one that starts like it).
    return -1 if close < 0 or xml.find(f"<{name}", end, close) >= 0 else close + len(name) + 3


def spans(xml: str, *, prefixed: bool = False) -> Spans | None:
    """The root's children; None if the root has a namespace prefix and `prefixed` does not allow it."""
    out = Spans(0, [])
    depth = 0
    current: tuple[str, int] | None = None
    # Without comments and the like, `</name` is always an end tag.
    plain = "<!" not in xml and xml.find("<?", 1) < 0
    i = xml.find("<")
    while 0 <= i < len(xml):
        nxt = xml[i + 1 : i + 2]
        if nxt in ("!", "?"):
            i = xml.find("<", _skip_special(xml, i))
            continue
        end = _end_of(xml, i)
        tag = xml[i:end]
        if nxt == "/":
            depth -= 1
            if depth == 1 and current is not None:
                out.children.append((current[0], current[1], end))
                current = None
        elif tag.endswith("/>"):
            if depth == 0:
                return None
            if depth == 1:
                out.children.append((_local(tag), i, end))
        else:
            depth += 1
            if depth == 1:
                if ":" in tag[1:].split(None, 1)[0].rstrip(">"):
                    if not prefixed:
                        return None
                    out.prefixed = True
                out.root_open_end = end
            elif depth == 2:
                close = _close_of(xml, tag, end) if plain else -1
                if close >= 0:
                    out.children.append((_local(tag), i, close))
                    depth, end = 1, close
                else:
                    current = (_local(tag), i)
        i = xml.find("<", end)
    return out


def replace_children(
    xml: str, sp: Spans, order: tuple[str, ...], replace: list[tuple[str, str]], drop: tuple[str, ...]
) -> str:
    """The part with children replaced (in schema order where new) and some dropped."""

    def rank(name: str) -> int | None:
        return order.index(name) if name in order else None

    pending = sorted(
        ((r, n, x) for n, x in replace if (r := rank(n)) is not None),
        key=lambda p: p[0],
    )
    replaced = {n for n, _ in replace}
    out: list[str] = []
    pos = 0
    last_rank = 0
    for name, start, end in sp.children:
        out.append(xml[pos:start])
        pos = end
        # Elements the schema does not list (extensions) stay where they are.
        r = rank(name)
        r = last_rank if r is None else r
        last_rank = r
        while pending and pending[0][0] < r:
            out.append(pending.pop(0)[2])
        k = next((k for k, p in enumerate(pending) if p[1] == name), None)
        if k is not None:
            out.append(pending.pop(k)[2])
        elif name not in replaced and name not in drop:
            out.append(xml[start:end])
    out.extend(p[2] for p in pending)
    out.append(xml[pos:])
    return "".join(out)


def get_attr(tag: str, name: str) -> str | None:
    for q in "\"'":
        key = f" {name}={q}"
        at = tag.find(key)
        if at >= 0:
            start = at + len(key)
            stop = tag.find(q, start)
            if stop >= 0:
                return tag[start:stop]
    return None


# --- cells ---------------------------------------------------------------------------


def _same(a: CellColumns, i: int, b: CellColumns, j: int) -> bool:
    return (
        a.row[i] == b.row[j]
        and a.col[i] == b.col[j]
        and a.kind[i] == b.kind[j]
        and _bits(a.num[i]) == _bits(b.num[j])
        and a.text[i] == b.text[j]
        and a.formula[i] == b.formula[j]
        and a.style[i] == b.style[j]
        and a.float_text[i] == b.float_text[j]
        and a.array_ref[i] == b.array_ref[j]
        and a.rich[i] == b.rich[j]
        and a.iso[i] == b.iso[j]
    )


def _bits(x: float) -> bytes:
    return struct.pack("<d", x)


def by_sheet(c: CellColumns, sheets: int) -> list[list[int]]:
    """The cells of each sheet in order (row, column); of cells at one place the last."""
    order = sorted(range(len(c.row)), key=lambda i: (c.sheet[i], c.row[i], c.col[i], i))
    out: list[list[int]] = [[] for _ in range(sheets)]
    last: tuple[int, int, int] | None = None
    for i in order:
        at = (c.sheet[i], c.row[i], c.col[i])
        if at[0] >= sheets:
            continue
        target = out[at[0]]
        if at == last:
            target[-1] = i
        else:
            target.append(i)
        last = at
    return out


def _check(book: Book, mine: list[int]) -> None:
    c = book.cells
    for i in mine:
        if c.row[i] >= MAX_ROW or c.col[i] >= MAX_COL:
            raise SaveError(f"cell ({c.row[i]}, {c.col[i]}) is outside the grid")
        text = c.text[i]
        if c.kind[i] == KIND_TEXT and text is not None and len(text.encode("utf-16-le")) // 2 > MAX_TEXT:
            raise SaveError(f"cell ({c.row[i]}, {c.col[i]}): text is longer than {MAX_TEXT} characters")
        if c.style[i] >= len(book.styles):
            raise SaveError(f"cell refers to style {c.style[i]} of {len(book.styles)}")


def sheet_data(book: Book, sheet: int, mine: list[int]) -> str:
    """`<sheetData>` written anew: rows with attributes, cells with inline text."""
    c = book.cells
    rows = book.sheets[sheet].rows
    style_count = max(len(book.styles), 1)
    out = ["<sheetData>"]
    k = 0
    last_attr: int | None = None

    def open_row(r: int | None) -> None:
        nonlocal k, last_attr
        # Rows that only have attributes come first.
        while k < len(rows) and (r is None or rows[k].row <= r):
            a = rows[k]
            k += 1
            if a.row >= MAX_ROW or (last_attr is not None and last_attr >= a.row):
                raise SaveError(f"sheet {book.sheets[sheet].name!r}: rows out of order or beyond the sheet ({a.row})")
            last_attr = a.row
            tag = _row_tag(a.row, a.style, a.custom_format, a.height, style_count)
            tag += "".join(
                f' {n}="1"' if on else "" for on, n in ((a.hidden, "hidden"), (a.custom_height, "customHeight"))
            )
            if a.outline_level > 0:
                tag += f' outlineLevel="{a.outline_level}"'
            tag += "".join(
                f' {n}="1"' for on, n in ((a.collapsed, "collapsed"), (a.thick_top, "thickTop"),
                                           (a.thick_bot, "thickBot"), (a.phonetic, "ph")) if on
            )  # fmt: skip
            if r is not None and a.row == r:
                out.append(tag + ">")
                return
            out.append(tag + "/>")
        if r is not None:
            out.append(f'<row r="{r + 1}">')

    row: int | None = None
    for i in mine:
        if row != c.row[i]:
            if row is not None:
                out.append("</row>")
            row = c.row[i]
            open_row(row)
        cell_xml(c, i, date1904=book.date1904, out=out)
    if row is not None:
        out.append("</row>")
    open_row(None)
    out.append("</sheetData>")
    return "".join(out)


def _row_tag(row: int, style: int | None, custom: bool, height: float | None, style_count: int) -> str:  # noqa: FBT001
    x = f'<row r="{row + 1}"'
    if style is not None:
        if style >= style_count:
            raise SaveError(f"row {row}: unknown style")
        x += f' s="{style}"'
    if custom:
        x += ' customFormat="1"'
    if height is not None:
        x += f' ht="{rust_number(height)}"'
    return x


def patch_cells(segment: str, old: CellColumns, old_idx: list[int], book: Book, new_idx: list[int]) -> str | None:
    """`<sheetData>` with only the changed cells replaced; None where the original does not allow it."""
    sp = spans(segment)
    if sp is None:
        return None
    new = book.cells
    old_at = {(old.row[i], old.col[i]): i for i in old_idx}
    out = [segment[: sp.root_open_end]]
    n = 0
    last_row: int | None = None

    def emit_rows(before: int | None) -> None:
        nonlocal n
        while n < len(new_idx) and (before is None or new.row[new_idx[n]] < before):
            r = new.row[new_idx[n]]
            out.append(f'<row r="{r + 1}">')
            while n < len(new_idx) and new.row[new_idx[n]] == r:
                cell_xml(new, new_idx[n], date1904=book.date1904, out=out)
                n += 1
            out.append("</row>")

    for name, start, end in sp.children:
        row_xml = segment[start:end]
        if name != "row":
            return None
        open_end = row_xml.find(">") + 1
        empty = row_xml[:open_end].endswith("/>")
        rv = get_attr(row_xml[:open_end], "r")
        r = int(rv) - 1 if rv is not None and rv.isdigit() and rv.isascii() and int(rv) > 0 else None
        if r is None or (last_row is not None and last_row >= r):
            return None
        last_row = r
        emit_rows(r)
        cells: list[tuple[str, int, int]] = []
        if not empty:
            cs = spans(row_xml)
            if cs is None:
                return None
            cells = cs.children
        body: list[str] = []
        modified = False
        last_col: int | None = None

        def add_new(before: int | None, r: int = r, body: list[str] = body) -> bool:
            nonlocal n
            added = False
            while n < len(new_idx) and new.row[new_idx[n]] == r and (before is None or new.col[new_idx[n]] < before):
                cell_xml(new, new_idx[n], date1904=book.date1904, out=body)
                n += 1
                added = True
            return added

        for cname, cs_, ce in cells:
            element = row_xml[cs_:ce]
            if cname != "c":
                return None
            tag_end = element.find(">")
            ref = get_attr(element[: tag_end if tag_end >= 0 else len(element)], "r")
            at = parse_a1(ref) if ref is not None else None
            if at is None or at[0] != r or (last_col is not None and last_col >= at[1]):
                return None
            col = at[1]
            last_col = col
            modified |= add_new(col)
            here = n < len(new_idx) and new.row[new_idx[n]] == r and new.col[new_idx[n]] == col
            was = old_at.get((r, col))
            shared = 't="shared"' in element or "t='shared'" in element
            if was is not None and here and _same(old, was, new, new_idx[n]):
                body.append(element)
                n += 1
            elif here:
                if shared:
                    return None
                cell_xml(new, new_idx[n], date1904=book.date1904, out=body)
                n += 1
                modified = True
            elif was is not None:
                if shared:
                    return None
                modified = True
            else:
                body.append(element)
        modified |= add_new(None)
        opened = row_xml[: open_end - 2] + ">" if empty else row_xml[:open_end]
        if modified:
            # The span hint no longer has to be right.
            v = get_attr(opened, "spans")
            if v is not None:
                opened = opened.replace(f' spans="{v}"', "", 1).replace(f" spans='{v}'", "", 1)
        out.append(opened)
        out.extend(body)
        out.append("</row>")
    emit_rows(None)
    out.append("</sheetData>")
    return "".join(out)


def same_cells(a: CellColumns, ia: list[int], b: CellColumns, ib: list[int]) -> bool:
    """Whether two lists of cells are the same, cell for cell."""
    return len(ia) == len(ib) and all(_same(a, x, b, y) for x, y in zip(ia, ib, strict=True))


# --- styles --------------------------------------------------------------------------


class _Count:
    def __init__(self) -> None:
        self.depth = 0
        self.n = 0

    def start(self, name: str, a: Attrs, /) -> None:
        del name, a
        self.depth += 1
        self.n += self.depth == 2

    def end(self, name: str, /) -> None:
        del name
        self.depth -= 1

    def text(self, text: str, /) -> None:
        del text


def count_items(segment: str) -> int:
    """The number of child elements of a container such as `<fonts>…</fonts>`."""
    return read_part(segment.encode(), _Count).n


def extend(segment: str, name: str, existing: int, items: list[str], *, namespace: bool = False) -> str:
    """The container with `items` appended and its count set.

    With `namespace` (a style sheet whose elements carry a prefix) the container says its
    namespace itself: the original items keep their prefix, the new ones are unprefixed.
    """
    a, b = segment.find(">"), segment.rfind("</")
    inner = segment[a + 1 : b] if a >= 0 and b > a and not segment.endswith("/>") else ""
    ns = f' xmlns="{MAIN_NS}"' if namespace else ""
    return f'<{name}{ns} count="{existing + len(items)}">{inner}{"".join(items)}</{name}>'


def num_formats_xml(formats: list[tuple[int, str]]) -> str:
    """`<numFmt>` elements."""
    return "".join(f'<numFmt numFmtId="{i}" formatCode="{escape_attr(code)}"/>' for i, code in formats)


def cell_styles_xml(named: list[NamedStyle], first_xf: int) -> str:
    """`<cellStyle>` elements."""
    x: list[str] = []
    for i, n in enumerate(named):
        x.append(f'<cellStyle name="{escape_attr_plain(n.name)}" xfId="{first_xf + i}"')
        if n.builtin_id is not None:
            x.append(f' builtinId="{n.builtin_id}"')
        if n.i_level is not None:
            x.append(f' iLevel="{n.i_level}"')
        if n.hidden:
            x.append(' hidden="1"')
        if n.custom_builtin:
            x.append(' customBuiltin="1"')
        x.append("/>")
    return "".join(x)


@dataclass
class StyleParts:
    """The components of a style sheet for a list of formats."""

    num_formats: list[tuple[int, str]]
    fonts: list[str]
    fills: list[str]
    borders: list[str]
    xfs: list[str]


def style_parts(  # noqa: PLR0913, PLR0917 - the parts of a style sheet, as the Rust writer takes them
    styles: list[Style],
    fonts: list[str],
    fills: list[str],
    borders: list[str],
    base: tuple[int, int, int],
    known: list[tuple[int, str]],
    named: list[tuple[str, int]] | None,
) -> StyleParts:
    """`<xf>` elements for `styles`, with the fonts, fills and borders they need appended after `base`."""
    num_formats: list[tuple[int, str]] = []
    next_format = max(max((f[0] + 1 for f in known), default=164), 164)
    xfs: list[str] = []

    def intern(items: list[str], xml: str, at: int) -> int:
        if xml in items:
            return at + items.index(xml)
        items.append(xml)
        return at + len(items) - 1

    default_font, default_fill, default_border = part_xml(Style())
    for s in styles:
        font_x, fill_x, border_x = part_xml(s)
        font = intern(fonts, font_x, base[0])
        fill = intern(fills, fill_x, base[1])
        border = intern(borders, border_x, base[2])
        fmt = builtin_num_format_id(s.num_format)
        if fmt is None:
            found = next((f for f in [*known, *num_formats] if f[1] == s.num_format), None)
            if found is not None:
                fmt = found[0]
            else:
                num_formats.append((next_format, s.num_format))
                fmt = next_format
                next_format += 1
        x = [f'<xf numFmtId="{fmt}" fontId="{font}" fillId="{fill}" borderId="{border}"']
        if named is not None:
            xf_id = next((m[1] for m in named if m[0] == s.named), 0) if s.named is not None else 0
            x.append(f' xfId="{xf_id}"')
        if fmt != 0:
            x.append(' applyNumberFormat="1"')
        if font_x != default_font:
            x.append(' applyFont="1"')
        if fill_x != default_fill:
            x.append(' applyFill="1"')
        if border_x != default_border:
            x.append(' applyBorder="1"')
        aligned = s.alignment_xml is not None or s.h_align is not None or s.v_align is not None or s.wrap
        aligned = aligned or s.rotation != 0 or s.indent != 0
        if aligned:
            x.append(' applyAlignment="1"')
        if s.protection_xml is not None:
            x.append(' applyProtection="1"')
        x.extend(f' {k}="{escape_attr(v)}"' for k, v in s.xf_attrs)
        inner: list[str] = []
        if s.alignment_xml is not None:
            inner.append(s.alignment_xml)
        elif aligned:
            inner.append("<alignment")
            if s.h_align is not None:
                inner.append(f' horizontal="{escape_attr(s.h_align)}"')
            if s.v_align is not None:
                inner.append(f' vertical="{escape_attr(s.v_align)}"')
            if s.rotation != 0:
                inner.append(f' textRotation="{s.rotation}"')
            if s.wrap:
                inner.append(' wrapText="1"')
            if s.indent != 0:
                inner.append(f' indent="{s.indent}"')
            inner.append("/>")
        if s.protection_xml is not None:
            inner.append(s.protection_xml)
        x.append("/>" if not inner else ">" + "".join(inner) + "</xf>")
        xfs.append("".join(x))
    return StyleParts(num_formats, fonts, fills, borders, xfs)


def splice_styles(xml: str, new: list[Style], named: list[NamedStyle], *, prefixed: bool = True) -> str | None:
    """The style sheet with `new` formats appended (and the named styles they use that it lacks).

    None where it cannot take them: lists missing, or (unless `prefixed`) a root with a namespace prefix.
    """
    sp = spans(xml, prefixed=prefixed)
    if sp is None:
        return None
    ns = sp.prefixed

    def find(name: str) -> tuple[str, int, int] | None:
        return next((c for c in sp.children if c[0] == name), None)

    fonts, fills, borders, cell_xfs = find("fonts"), find("fills"), find("borders"), find("cellXfs")
    if fonts is None or fills is None or borders is None or cell_xfs is None:
        return None

    def seg(c: tuple[str, int, int]) -> str:
        return xml[c[1] : c[2]]

    base = (count_items(seg(fonts)), count_items(seg(fills)), count_items(seg(borders)))
    sheet = read_styles(xml.encode())
    known = sheet.num_formats
    ids = list(sheet.style_xf_ids)
    added: list[NamedStyle] = []
    for s in new:
        if s.named is not None and not any(i[0] == s.named for i in ids):
            style = next((m for m in named if m.name == s.named), NamedStyle(name=s.named, style=Style()))
            ids.append((s.named, sheet.style_xf_count + len(added)))
            added.append(style)
    if added and (find("cellStyleXfs") is None or find("cellStyles") is None):
        return None
    extra = style_parts([n.style for n in added], [], [], [], base, known, None)
    parts = style_parts(new, list(extra.fonts), list(extra.fills), list(extra.borders), base,
                        [*known, *extra.num_formats], ids)  # fmt: skip
    new_formats = [*extra.num_formats, *parts.num_formats]
    out = [xml[: sp.root_open_end]]
    formats_el = find("numFmts")
    if formats_el is None and new_formats:
        xmlns = f' xmlns="{MAIN_NS}"' if ns else ""
        out.append(f'<numFmts{xmlns} count="{len(new_formats)}">{num_formats_xml(new_formats)}</numFmts>')
    pos = sp.root_open_end
    for c in sp.children:
        out.append(xml[pos : c[1]])
        pos = c[2]
        name = c[0]
        if name == "numFmts":
            out.append(extend(seg(c), "numFmts", count_items(seg(c)), [num_formats_xml(new_formats)], namespace=ns))
        elif name == "fonts":
            out.append(extend(seg(c), "fonts", base[0], parts.fonts, namespace=ns))
        elif name == "fills":
            out.append(extend(seg(c), "fills", base[1], parts.fills, namespace=ns))
        elif name == "borders":
            out.append(extend(seg(c), "borders", base[2], parts.borders, namespace=ns))
        elif name == "cellStyleXfs" and added:
            out.append(extend(seg(c), "cellStyleXfs", count_items(seg(c)), extra.xfs, namespace=ns))
        elif name == "cellXfs":
            out.append(extend(seg(c), "cellXfs", count_items(seg(c)), parts.xfs, namespace=ns))
        elif name == "cellStyles" and added:
            first = sheet.style_xf_count
            items = [cell_styles_xml([n], first + i) for i, n in enumerate(added)]
            out.append(extend(seg(c), "cellStyles", count_items(seg(c)), items, namespace=ns))
        else:
            out.append(seg(c))
    out.append(xml[pos:])
    text = "".join(out)
    # `extend` counted the number formats as one item; set the real count.
    if formats_el is not None:
        have = count_items(seg(formats_el))
        xmlns = f' xmlns="{MAIN_NS}"' if ns else ""
        text = text.replace(
            f'<numFmts{xmlns} count="{have + 1}">', f'<numFmts{xmlns} count="{have + len(new_formats)}">', 1
        )
    return text


STYLE_ORDER = (
    "numFmts", "fonts", "fills", "borders", "cellStyleXfs", "cellXfs", "cellStyles", "dxfs", "tableStyles", "colors",
    "extLst",
)  # fmt: skip


def style_sheet_parts(styles: list[Style], named: list[NamedStyle]) -> list[tuple[str, str]]:
    """The children of a style sheet written anew for `styles` (the Rust writer's `styles_xml`).

    Formats, fonts, fills, borders, the named styles' formats, the cell formats and the
    named styles, as (element name, XML).
    """
    default = Style()
    gray = '<fill><patternFill patternType="gray125"/></fill>'
    listed = named or [NamedStyle(name="Normal", style=Style(), builtin_id=0)]
    names = [(n.name, i) for i, n in enumerate(listed)]
    font0, fill0, border0 = part_xml(default)
    base = style_parts([n.style for n in listed], [font0], [fill0, gray], [border0], (0, 0, 0), [], None)
    p = style_parts(styles or [default], base.fonts, base.fills, base.borders, (0, 0, 0), base.num_formats, names)
    every = [*base.num_formats, *p.num_formats]
    out: list[tuple[str, str]] = []
    if every:
        out.append(("numFmts", f'<numFmts count="{len(every)}">{num_formats_xml(every)}</numFmts>'))
    out.append(("fonts", f'<fonts count="{len(p.fonts)}">{"".join(p.fonts)}</fonts>'))
    out.append(("fills", f'<fills count="{len(p.fills)}">{"".join(p.fills)}</fills>'))
    out.append(("borders", f'<borders count="{len(p.borders)}">{"".join(p.borders)}</borders>'))
    out.append(("cellStyleXfs", f'<cellStyleXfs count="{len(base.xfs)}">{"".join(base.xfs)}</cellStyleXfs>'))
    out.append(("cellXfs", f'<cellXfs count="{len(p.xfs)}">{"".join(p.xfs)}</cellXfs>'))
    out.append(("cellStyles", f'<cellStyles count="{len(listed)}">{cell_styles_xml(listed, 0)}</cellStyles>'))
    return out


def renew_styles(xml: str | None, book: Book) -> str:
    """A style sheet with the formats written anew, for one that cannot take appended formats.

    What else it holds (differential formats, table styles, colours, extensions) stays.
    """
    fresh = style_sheet_parts(book.styles, book.named_styles)
    if xml is None:
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            f'<styleSheet xmlns="{MAIN_NS}">{"".join(x for _, x in fresh)}</styleSheet>'
        )
    sp = spans(xml)
    if sp is None:
        # An empty `<styleSheet/>` (or one whose root has a prefix and lacks the lists): anew.
        return renew_styles(None, book)
    if not sp.children:
        # (Replacing children places what is new before the first one; here there is none.)
        at = sp.root_open_end
        return xml[:at] + "".join(x for _, x in fresh) + xml[at:]
    drop = tuple(n for n, _ in fresh)
    return replace_children(xml, sp, STYLE_ORDER, fresh, drop)


# --- the package ---------------------------------------------------------------------


def rels_xml(rels: Relationships) -> str:
    """A relationships part as the Rust side writes it."""
    esc = _esc_opc
    body = "".join(
        f'<Relationship Id="{esc(r.id)}" Type="{esc(r.rel_type)}" Target="{esc(r.target)}"'
        + (' TargetMode="External"' if r.target_mode is TargetMode.EXTERNAL else "")
        + "/>"
        for r in rels.items
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{body}</Relationships>'
    )


class _Types:
    def __init__(self) -> None:
        self.root: str | None = None
        self.items: list[tuple[str, str, str]] = []

    def start(self, name: str, a: Attrs, /) -> None:
        if self.root is None:
            self.root = name
            return
        ct = a.get("ContentType")
        if name == "Default":
            ext = a.get("Extension")
            if ext is None or ct is None:
                raise SaveError("[Content_Types].xml: <Default> without Extension or ContentType")
            self.items.append(("Default", ext, ct))
        elif name == "Override":
            part = a.get("PartName")
            if part is None or ct is None:
                raise SaveError("[Content_Types].xml: <Override> without PartName or ContentType")
            self.items.append(("Override", part, ct))

    def end(self, name: str, /) -> None:
        del name

    def text(self, text: str, /) -> None:
        del text


def _esc_opc(s: str) -> str:
    return (
        s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
        .replace("\n", "&#10;").replace("\r", "&#13;").replace("\t", "&#9;")
    )  # fmt: skip


_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
_STYLES_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"


def new_rel(rels: Relationships, rel_type: str, target: str) -> Relationship:
    n = len(rels.items) + 1
    while rels.by_id(f"rId{n}") is not None:
        n += 1
    return Relationship(id=f"rId{n}", rel_type=rel_type, target=target, target_mode=TargetMode.INTERNAL)


def _types(data: bytes) -> list[tuple[str, str, str]]:
    t = read_part(data, _Types)
    if t.root != "Types":
        raise SaveError("[Content_Types].xml: root element is not <Types>")
    return t.items


def _types_xml(items: list[tuple[str, str, str]]) -> str:
    body = "".join(
        f'<{kind} {"Extension" if kind == "Default" else "PartName"}="{_esc_opc(a)}" ContentType="{_esc_opc(b)}"/>'
        for kind, a, b in items
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        f'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">{body}</Types>'
    )


def content_types_without(data: bytes, part: str) -> str:
    """[Content_Types].xml without the override of a part, written as the Rust side writes it."""
    key = normalize_key(part)
    return _types_xml([x for x in _types(data) if not (x[0] == "Override" and normalize_key(x[1]) == key)])


def content_types_with(data: bytes, part: str, content_type: str) -> str:
    """[Content_Types].xml with the override of a part set."""
    items = _types(data)
    key = normalize_key(part)
    for k, x in enumerate(items):
        if x[0] == "Override" and normalize_key(x[1]) == key:
            items[k] = ("Override", x[1], content_type)
            return _types_xml(items)
    return _types_xml([*items, ("Override", "/" + part.lstrip("/"), content_type)])


def update_bytes(original: bytes, book: Book) -> bytes:
    """`book` (read from `original` and changed in its cells and formats) saved onto `original`."""
    pkg = Package(original)
    old = read_book(original)
    if len(book.sheets) != len(old.sheets) or [s.name for s in book.sheets] != [s.name for s in old.sheets]:
        raise SaveError("sheets added, removed, renamed or moved are not saved onto the original yet")
    if len(book.styles) < len(old.styles) or book.styles[: len(old.styles)] != old.styles:
        raise SaveError("the formats the file has must stay; new ones go behind them")
    root = pkg.relationships("")
    rel = root.first_ending("/officeDocument")
    wb_part = resolve_target("", rel.target) if rel is not None else None
    if wb_part is None:  # pragma: no cover - the workbook was read from these bytes
        raise SaveError("no workbook part")
    rels = pkg.relationships(wb_part)
    rids = read_part(pkg.read(wb_part), WorkbookPart).rids
    changes: dict[str, bytes] = {}
    content_types: str | None = None
    if len(book.styles) > len(old.styles):
        st = rels.first_ending("/styles")
        part = resolve_target(wb_part, st.target) if st is not None else None
        if part is None or not pkg.contains(part):
            # No style sheet: one is added (the Rust side writes such a file anew).
            dir_ = wb_part.rpartition("/")[0]
            part = f"{dir_}/styles.xml" if dir_ else "styles.xml"
            changes[part] = renew_styles(None, book).encode()
            new_rels = Relationships(items=(*rels.items, new_rel(rels, f"{_REL}/styles", "styles.xml")))
            rels = new_rels
            changes[rels_part_for(wb_part)] = rels_xml(rels).encode()
            if pkg.contains("[Content_Types].xml"):
                content_types = content_types_with(pkg.read("[Content_Types].xml"), part, _STYLES_TYPE)
        else:
            xml = decode(pkg.read(part))
            spliced = splice_styles(xml, book.styles[len(old.styles) :], book.named_styles)
            changes[part] = (spliced if spliced is not None else renew_styles(xml, book)).encode()
    old_order = by_sheet(old.cells, len(old.sheets))
    new_order = by_sheet(book.cells, len(book.sheets))
    changed = False
    for j, sheet in enumerate(book.sheets):
        if sheet.kind != "worksheet":
            continue
        before = old.sheets[j]
        if before.rows == sheet.rows and same_cells(old.cells, old_order[j], book.cells, new_order[j]):
            continue
        r = rels.by_id(rids[j])
        part = resolve_target(wb_part, r.target) if r is not None else None
        if part is None:  # pragma: no cover - a worksheet was read from its part
            raise SaveError(f"sheet {sheet.name!r} has no part")
        _check(book, new_order[j])
        xml = decode(pkg.read(part))
        sp = spans(xml, prefixed=True)
        if sp is None or not any(c[0] == "sheetData" for c in sp.children):
            raise SaveError(f"sheet {sheet.name!r} is not laid out for saving onto")
        data = None
        if before.rows == sheet.rows and not sp.prefixed:
            seg = next(c for c in sp.children if c[0] == "sheetData")
            data = patch_cells(xml[seg[1] : seg[2]], old.cells, old_order[j], book, new_order[j])
        if data is None:
            data = sheet_data(book, j, new_order[j])
        if sp.prefixed:
            # The sheet names its namespace with a prefix (the Rust side writes such a file anew):
            # the new cell data says its namespace itself, everything else stays.
            data = data.replace("<sheetData>", f'<sheetData xmlns="{MAIN_NS}">', 1)
        changes[part] = replace_children(xml, sp, SHEET_ORDER, [("sheetData", data)], ("dimension",)).encode()
        changed = True
    if changed:
        # The calculation chain lists formula cells; it is optional and now stale.
        chain = rels.first_ending("/calcChain")
        if chain is not None:
            part = resolve_target(wb_part, chain.target)
            if part is not None:
                changes[part] = b""
                base = pkg.read("[Content_Types].xml") if content_types is None else content_types.encode()
                content_types = content_types_without(base, part)
            rels = Relationships(items=tuple(x for x in rels.items if x.id != chain.id))
            changes[rels_part_for(wb_part)] = rels_xml(rels).encode()
    if content_types is not None:
        changes["[Content_Types].xml"] = content_types.encode()
    return _repack(pkg, changes)


def _repack(pkg: Package, changes: dict[str, bytes]) -> bytes:
    """The package with parts replaced (an empty body removes the part), deterministic and deflated."""
    keys = {normalize_key(k): v for k, v in changes.items()}
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
        done: set[str] = set()
        for name in pkg.names:
            key = normalize_key(name)
            body = keys.get(key)
            done.add(key)
            if body is not None and not body:
                continue
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, pkg.read(name) if body is None else body)
        for key, body in keys.items():
            if key not in done and body:
                info = zipfile.ZipInfo(key, date_time=(1980, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(info, body)
    return out.getvalue()


def new_workbook(sheet_names: list[str]) -> bytes:
    """An `.xlsx` with empty sheets of these names: the base new workbooks are saved onto."""
    if not sheet_names:
        raise SaveError("a workbook needs a sheet")
    for name in sheet_names:
        if not name or len(name) > 31 or any(ch in name for ch in "[]:*?/\\") or name.startswith("'"):
            raise SaveError(f"{name!r} is no sheet name Excel takes")
    if len({n.lower() for n in sheet_names}) != len(sheet_names):
        raise SaveError("sheet names must differ (Excel ignores case)")
    rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    sheets = "".join(
        f'<sheet name="{escape_attr(n)}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i, n in enumerate(sheet_names)
    )
    workbook = (
        f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="{MAIN_NS}" xmlns:r="{rel}">'
        f"<sheets>{sheets}</sheets></workbook>"
    )
    sheet_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"
    overrides = "".join(
        f'<Override PartName="/xl/worksheets/sheet{i + 1}.xml" ContentType="{sheet_type}"/>'
        for i in range(len(sheet_names))
    )
    types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        f'<Override PartName="/xl/styles.xml" ContentType="{_STYLES_TYPE}"/>{overrides}</Types>'
    )
    items = [
        Relationship(id=f"rId{i + 1}", rel_type=f"{rel}/worksheet", target=f"worksheets/sheet{i + 1}.xml",
                     target_mode=TargetMode.INTERNAL)
        for i in range(len(sheet_names))
    ]  # fmt: skip
    items.append(Relationship(id=f"rId{len(sheet_names) + 1}", rel_type=f"{rel}/styles", target="styles.xml",
                              target_mode=TargetMode.INTERNAL))  # fmt: skip
    root = Relationships(items=(Relationship(id="rId1", rel_type=f"{rel}/officeDocument", target="xl/workbook.xml",
                                             target_mode=TargetMode.INTERNAL),))  # fmt: skip
    sheet = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        f'<worksheet xmlns="{MAIN_NS}"><sheetData/></worksheet>'
    )
    parts = {
        "[Content_Types].xml": types,
        "_rels/.rels": rels_xml(root),
        "xl/workbook.xml": workbook,
        "xl/_rels/workbook.xml.rels": rels_xml(Relationships(items=tuple(items))),
        "xl/styles.xml": renew_styles(None, Book(sheets=[])),
        **{f"xl/worksheets/sheet{i + 1}.xml": sheet for i in range(len(sheet_names))},
    }
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for name, body in parts.items():
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, body.encode())
    return out.getvalue()
