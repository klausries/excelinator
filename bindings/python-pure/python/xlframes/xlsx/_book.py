# SPDX-License-Identifier: MIT OR Apache-2.0
"""A workbook package read into its sheets, styles and cells (`xl_cells::read`, part by part)."""

from __future__ import annotations

import math
from dataclasses import dataclass, field

from xlframes.model import parse_f64, parse_u32
from xlframes.model._sheet import ColumnInfo, Comment, CondFormat, DefinedName, Drawing, Hyperlink, RowInfo, Validation
from xlframes.model._style import NamedStyle, Style, TableStyle

from ._cells import (
    KIND_BLANK,
    KIND_BOOL,
    KIND_ERROR,
    KIND_NUMBER,
    KIND_TEXT,
    CellColumns,
    SheetReader,
    StringEntry,
    parse_a1,
    rich_xml,
)
from ._extras import read_comments, read_drawings
from ._fragments import (
    EXTRA_ELEMENTS,
    PROPERTY_PARTS,
    WORKBOOK_EXTRA,
    auto_filter_xml,
    clamp_tabs,
    freeze_views_xml,
    strip_declaration,
)
from ._package import Package, PackageError, resolve_target
from ._styles import read_styles
from ._xml import Attrs, Capture, XmlError, children_raw, decode, read_part, unescape_xstring

__all__ = ["WORKBOOK_EXTRA", "Book", "External", "ExternalCell", "SheetInfo", "WorkbookError", "read_book"]

#: A cell kept of another workbook: sheet index into `External.sheets`, 0-based row and column,
#: and its value as kind (`KIND_*`), number and text (as `CellColumns` holds them).
ExternalCell = tuple[int, int, int, int, float, str | None]


class WorkbookError(ValueError):
    """A file that is no workbook this reader takes."""


@dataclass
class SheetInfo:
    """A sheet as the workbook lists it, with what its part says besides the cells."""

    name: str
    state: str = "visible"
    kind: str = "worksheet"
    rows: list[RowInfo] = field(default_factory=list[RowInfo])
    columns: list[ColumnInfo] = field(default_factory=list[ColumnInfo])
    merges: list[tuple[int, int, int, int]] = field(default_factory=list[tuple[int, int, int, int]])
    dimension: tuple[int, int, int, int] | None = None
    freeze: tuple[int, int] | None = None
    cond_formats: list[CondFormat] = field(default_factory=list[CondFormat])
    #: The XML of its table parts, in the order of `<tableParts>`.
    tables: list[str] = field(default_factory=list[str])
    hyperlinks: list[Hyperlink] = field(default_factory=list[Hyperlink])
    #: Range of the auto filter, such as `A1:D20`.
    auto_filter: str | None = None
    validations: list[Validation] = field(default_factory=list[Validation])
    comments: list[Comment] = field(default_factory=list[Comment])
    #: Pictures and charts; empty if the sheet's drawing holds anything else (shapes, groups).
    drawings: list[Drawing] = field(default_factory=list[Drawing])
    #: Children of `<worksheet>` kept as XML (name, fragment), as `EXTRA_ELEMENTS` lists them.
    extra: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])
    #: Position of the sheet in the file it was read from; None for a new sheet.
    origin: int | None = None


@dataclass
class External:
    """A workbook this one refers to (`[1]Sheet1!A1`): what the file kept of it (`xl_cells::External`)."""

    #: Where the file said the workbook is.
    target: str | None = None
    sheets: list[str] = field(default_factory=list[str])
    #: Names defined in that workbook: name and what it refers to (as written there).
    names: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])
    cells: list[ExternalCell] = field(default_factory=list[ExternalCell])


@dataclass
class Book:
    """What has been read of a workbook."""

    sheets: list[SheetInfo] = field(default_factory=list[SheetInfo])
    date1904: bool = False
    styles: list[Style] = field(default_factory=lambda: [Style()])
    named_styles: list[NamedStyle] = field(default_factory=list[NamedStyle])
    palette: list[str] = field(default_factory=list[str])
    table_styles: list[TableStyle] = field(default_factory=list[TableStyle])
    default_table_style: str | None = None
    default_pivot_style: str | None = None
    defined_names: list[DefinedName] = field(default_factory=list[DefinedName])
    cells: CellColumns = field(default_factory=CellColumns)
    theme: str | None = None
    #: Workbooks referred to, in the order the formulas count them (read only).
    externals: list[External] = field(default_factory=list[External])
    #: Children of `<workbook>` kept as XML (name, fragment), as `WORKBOOK_EXTRA` lists them.
    extra: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])
    #: Document property parts by kind (`core`, `app`, `custom`), each as XML.
    properties: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])

    @property
    def num_formats(self) -> list[str]:
        """The number format of every cell format."""
        return [s.num_format for s in self.styles]


class WorkbookPart:
    """The reader of the workbook part: sheets, their relationship ids, the date system, names."""

    def __init__(self) -> None:
        self.depth = 0
        self.sheets: list[SheetInfo] = []
        self.rids: list[str] = []
        self.date1904 = False
        self.names: list[DefinedName] = []
        self.name: tuple[str, int | None, list[str], bool] | None = None
        self.external_rids: list[str] = []

    def start(self, name: str, a: Attrs, /) -> None:
        self.depth += 1
        if name == "externalReference":
            self.external_rids.append(a.get("id") or "")
        elif name == "sheet":
            state = a.get("state")
            self.sheets.append(
                SheetInfo(
                    name=unescape_xstring(a.get("name") or ""),
                    state=state if state in ("hidden", "veryHidden") else "visible",
                    origin=len(self.sheets),
                )
            )
            self.rids.append(a.get("id") or "")
        elif name == "workbookPr" and self.depth == 2:
            self.date1904 = a.get("date1904") in ("1", "true")
        elif name == "definedName":
            local = a.get("localSheetId")
            self.name = (
                unescape_xstring(a.get("name") or ""),
                parse_u32(local) if local is not None else None,
                [],
                a.get("hidden") in ("1", "true"),
            )

    def end(self, name: str, /) -> None:
        self.depth -= 1
        if name == "definedName" and self.name is not None:
            n, local, value, hidden = self.name
            self.names.append(
                DefinedName(name=n, local_sheet=local, value=unescape_xstring("".join(value)), hidden=hidden)
            )
            self.name = None

    def text(self, text: str, /) -> None:
        if self.name is not None:
            self.name[2].append(text)


class _ExternalPart:
    """The reader of an external link part: the cells another workbook is remembered by."""

    def __init__(self) -> None:
        self.out = External()
        self.sheet = 0
        self.cell: tuple[int, int, str, list[str]] | None = None
        self.in_value = False

    def start(self, name: str, a: Attrs, /) -> None:
        if name == "sheetName":
            self.out.sheets.append(unescape_xstring(a.get("val") or ""))
        elif name == "definedName":
            n, r = a.get("name"), a.get("refersTo")
            if n is not None and r is not None:
                self.out.names.append((unescape_xstring(n), unescape_xstring(r)))
        elif name == "sheetData":
            sheet_id = a.get("sheetId")
            self.sheet = (parse_u32(sheet_id) if sheet_id is not None else None) or 0
        elif name == "cell":
            r = a.get("r")
            at = parse_a1(r) if r is not None else None
            if at is not None:
                self.cell = (at[0], at[1], a.get("t") or "n", [])
        elif name == "v":
            self.in_value = True

    def end(self, name: str, /) -> None:
        if name == "v":
            self.in_value = False
        elif name == "cell" and self.cell is not None:
            row, col, ty, parts = self.cell
            self.cell = None
            v = "".join(parts)
            value: tuple[int, float, str | None]
            if ty in ("str", "s", "inlineStr"):
                value = (KIND_TEXT, 0.0, unescape_xstring(v))
            elif ty == "b":
                t = v.strip()
                value = (KIND_BOOL, 1.0 if t == "1" or t.lower() == "true" else 0.0, None)
            elif ty == "e":
                value = (KIND_ERROR, 0.0, v)
            else:
                n = parse_f64(v.strip())
                value = (KIND_NUMBER, n, None) if n is not None and math.isfinite(n) else (KIND_BLANK, 0.0, None)
            kind, num, text = value
            if kind != KIND_BLANK:
                self.out.cells.append((self.sheet, row, col, kind, num, text))

    def text(self, text: str, /) -> None:
        if self.in_value and self.cell is not None:
            self.cell[3].append(text)


class _Strings:
    """`<si>` items: their plain text (the runs' `<t>`, without phonetic guides) and their XML."""

    def __init__(self) -> None:
        self.out: list[StringEntry] = []
        self.raw = Capture()
        self.parts: list[str] = []
        self.in_t = False
        self.in_phonetic = False

    def start(self, name: str, a: Attrs, /) -> None:
        if self.raw.active():
            self.raw.start(name, a)
            if name == "rPh":
                self.in_phonetic = True
            elif name == "t":
                self.in_t = not self.in_phonetic
        elif name == "si":
            self.raw.begin()

    def end(self, name: str, /) -> None:
        if not self.raw.active():
            return
        if self.raw.end(name):
            self.out.append((unescape_xstring("".join(self.parts)), rich_xml(self.raw.take())))
            self.parts = []
            self.in_t = self.in_phonetic = False
        elif name == "rPh":
            self.in_phonetic = False
        elif name == "t":
            self.in_t = False

    def text(self, text: str, /) -> None:
        if self.raw.active():
            self.raw.text(text)
            if self.in_t:
                self.parts.append(text)


def read_book(data: bytes) -> Book:
    """Read a workbook from the bytes of an `.xlsx` file."""
    try:
        return read_package(Package(data))
    except (PackageError, XmlError) as e:
        raise WorkbookError(str(e)) from e


def _target(source: str, target: str) -> str:
    part = resolve_target(source, target)
    if part is None:
        raise WorkbookError(f"relationship target {target!r} leaves the package")
    return part


def _text_part(pkg: Package, part: str) -> str:
    return strip_declaration(decode(pkg.read(part)))


def _without(text: str, part: str) -> str:
    return text.replace(part, "", 1)


def read_package(pkg: Package) -> Book:
    """Read a workbook from its package (`xl_cells::read`)."""
    root = pkg.relationships("")
    wb_rel = root.first_ending("/officeDocument")
    if wb_rel is None:
        raise WorkbookError("no workbook part")
    wb_part = resolve_target("", wb_rel.target)
    if wb_part is None:
        raise WorkbookError("bad workbook target")
    rels = pkg.relationships(wb_part)
    wb_xml = decode(pkg.read(wb_part))
    w = read_part(wb_xml.encode(), WorkbookPart)
    book = Book(sheets=w.sheets, date1904=w.date1904, defined_names=w.names)

    for rid in w.external_rids:
        r = rels.by_id(rid)
        if r is not None:
            part = _target(wb_part, r.target)
            if pkg.contains(part):
                # A broken part costs the cached values, not the workbook.
                try:
                    ext = read_part(pkg.read(part), _ExternalPart).out
                except (ValueError, PackageError):
                    ext = External()
                link = pkg.relationships(part).first_ending("/externalLinkPath")
                ext.target = None if link is None else link.target
                book.externals.append(ext)
                continue
        book.externals.append(External())

    # Children of <workbook> kept as XML, unless they say no more than the model.
    plain_pr = '<workbookPr date1904="1"/>' if book.date1904 else "<workbookPr/>"
    book.extra = [(n, x) for n, x in children_raw(wb_xml, WORKBOOK_EXTRA) if not (n == "workbookPr" and x == plain_pr)]
    # Document properties; some writers leave out the relationship: the part is then found at its usual place.
    for kind, part_name, rel_type, _ in PROPERTY_PARTS:
        last = rel_type.rpartition("/")[2]
        r = next((r for r in root.items if r.rel_type == rel_type or r.rel_type.endswith(last)), None)
        by_rel = resolve_target("", r.target) if r is not None else None
        part = part_name if by_rel is None else by_rel
        if pkg.contains(part):
            book.properties.append((kind, _text_part(pkg, part)))

    theme = rels.first_ending("/theme")
    if theme is not None:
        part = _target(wb_part, theme.target)
        if pkg.contains(part):
            try:
                book.theme = _text_part(pkg, part)
            except ValueError:
                book.theme = None

    strings: list[StringEntry] = []
    ss = rels.first_ending("/sharedStrings")
    if ss is not None:
        strings = read_part(pkg.read(_target(wb_part, ss.target)), _Strings).out

    dxfs: list[str] = []
    st = rels.first_ending("/styles")
    if st is not None:
        part = _target(wb_part, st.target)
        if pkg.contains(part):
            sheet = read_styles(pkg.read(part))
            book.styles = sheet.styles
            book.named_styles = sheet.named_styles
            book.palette = sheet.palette
            book.table_styles = sheet.table_styles
            book.default_table_style = sheet.default_table_style
            book.default_pivot_style = sheet.default_pivot_style
            dxfs = sheet.dxfs

    for i, rid in enumerate(w.rids):
        rel = rels.by_id(rid)
        if rel is None:
            book.sheets[i].kind = "other"
            continue
        if not rel.rel_type.endswith("/worksheet"):
            book.sheets[i].kind = "chartsheet" if rel.rel_type.endswith("/chartsheet") else "other"
            continue
        _read_sheet(pkg, book, i, _target(wb_part, rel.target), strings, dxfs)
    # The request for recalculation the writer adds anyway (formulas without values) is
    # not kept in calcPr.
    c = book.cells
    if any(f and k == KIND_BLANK for f, k in zip(c.formula, c.kind, strict=True)):
        book.extra = [
            (n, _without(_without(x, ' fullCalcOnLoad="1"'), ' fullCalcOnLoad="true"') if n == "calcPr" else x)
            for n, x in book.extra
        ]
        book.extra = [(n, x) for n, x in book.extra if not (n == "calcPr" and x == "<calcPr/>")]
    # Tabs past the last sheet (some writers leave them after removing sheets) point to the first.
    book.extra = [(n, clamp_tabs(x, len(book.sheets)) if n == "bookViews" else x) for n, x in book.extra]
    # Likewise the plain window the writer adds for frozen panes.
    if any(s.freeze is not None for s in book.sheets):
        book.extra = [
            (n, x) for n, x in book.extra if not (n == "bookViews" and x == "<bookViews><workbookView/></bookViews>")
        ]
    return book


def _read_sheet(  # noqa: PLR0913, PLR0917 - what the reader of a sheet needs
    pkg: Package, book: Book, i: int, part: str, strings: list[StringEntry], dxfs: list[str]
) -> None:
    raw = pkg.read(part)
    xml = decode(raw)
    count = len(book.styles)

    def make() -> SheetReader:
        return SheetReader(i, strings, count, CellColumns(), date1904=book.date1904, dxfs=dxfs)

    reader = read_part(raw, make)
    book.cells.extend(reader.cells)
    info = book.sheets[i]
    info.rows = reader.rows
    info.columns = reader.columns
    info.merges = reader.merges
    info.dimension = reader.dimension
    info.freeze = reader.freeze
    info.cond_formats = reader.finished_cond_formats()
    info.auto_filter = reader.auto_filter
    info.validations = reader.finished_validations()
    # A sheet view or filter that says no more than the frozen panes or the filter range is not kept twice.
    views, flt = freeze_views_xml(info.freeze), auto_filter_xml(info.auto_filter)
    info.extra = [
        (n, x)
        for n, x in children_raw(xml, EXTRA_ELEMENTS)
        if not ((n == "sheetViews" and x == views) or (n == "autoFilter" and x == flt))
    ]
    # External hyperlink addresses and the comments live behind the sheet's relationships.
    sheet_rels = pkg.relationships(part)
    links: list[Hyperlink] = []
    for h in reader.hyperlinks:
        r = sheet_rels.by_id(h.target) if h.target is not None else None
        links.append(h.model_copy(update={"target": None if r is None else r.target}))
    info.hyperlinks = links
    dr = sheet_rels.first_ending("/drawing")
    drawing = resolve_target(part, dr.target) if dr is not None else None
    if drawing is not None and pkg.contains(drawing):
        info.drawings = read_drawings(pkg, drawing)
    cm = sheet_rels.first_ending("/comments")
    comments = resolve_target(part, cm.target) if cm is not None else None
    if comments is not None and pkg.contains(comments):
        info.comments = read_comments(pkg.read(comments))
    # Tables in the order of the sheet's <tableParts>.
    for tid in reader.table_parts:
        r = sheet_rels.by_id(tid)
        if r is None or not r.rel_type.endswith("/table"):
            continue
        table_part = resolve_target(part, r.target)
        if table_part is not None and pkg.contains(table_part):
            info.tables.append(_text_part(pkg, table_part))
