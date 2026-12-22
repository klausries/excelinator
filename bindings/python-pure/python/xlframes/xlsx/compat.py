# SPDX-License-Identifier: MIT OR Apache-2.0
"""The file input and output of the openpyxl-like facade of xlcells, in pure Python.

`read(data)` returns the dict the Rust extension's `_xlcells.read` returns (the columns of
`xl_compat::Table`: same keys, same lists, tuples and None), and `Writer` has the methods of
`_xlcells.Writer` with the same arguments and results. The facade could run on them unchanged.
"""

from __future__ import annotations

from bisect import bisect_left
from typing import SupportsFloat, TypedDict

from xlframes.model import is_date_format
from xlframes.model._sheet import (
    Anchor,
    ColumnInfo,
    Comment,
    CondFormat,
    CondRule,
    DefinedName,
    Drawing,
    Hyperlink,
    RowInfo,
    Validation,
)
from xlframes.model._style import NamedStyle, Style, from_spec, to_spec

from ._book import Book, SheetInfo, read_book
from ._cells import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT
from ._fresh import invalid, write_bytes
from ._onto import update_bytes_report
from ._xml import Attrs, read_part, unescape_xstring

__all__ = ["Table", "Writer", "formula_text", "read", "read_table", "read_xlsx", "rich_text",
           "table_of", "unsigned"]  # fmt: skip

#: Largest text buffer the Rust table can address.
_MAX_TEXT = 2**32 - 1
_KINDS = {"worksheet": 0, "chartsheet": 1}
_U8, _U32 = 2**8, 2**32
Point = tuple[int, int, int, int]
Rule = tuple[list[tuple[str, str]], str, str | None]


class Table(TypedDict):
    """What `read` returns, typed: the columns of the cells and the lists of the other parts."""

    sheet_names: list[str]
    date1904: bool
    sheet: list[int]
    row: list[int]
    col: list[int]
    kind: list[int]
    num: list[float]
    is_date: list[bool]
    float_text: list[bool]
    text: list[str | None]
    formula: list[str | None]
    style: list[int]
    num_format: list[str]
    style_bold: list[bool]
    style_italic: list[bool]
    rich: list[tuple[int, str]]
    iso: list[tuple[int, int]]
    array_ref: list[str | None]
    defined_names: list[tuple[str, int, str, bool]]
    hyperlinks: list[tuple[int, str, str | None, str | None, str | None, str | None]]
    auto_filter: list[tuple[int, str]]
    validations: list[tuple[int, list[tuple[str, str]], str | None, str | None]]
    cond_formats: list[tuple[int, str, list[Rule]]]
    comments: list[tuple[int, str, str, str]]
    tables: list[tuple[int, str]]
    dimensions: list[tuple[int, int, int, int, int]]
    workbook_extra: list[tuple[str, str]]
    properties: list[tuple[str, str]]
    drawings: list[tuple[int, Point, Point | None, tuple[int, int] | None, tuple[str, bytes] | None, str | None]]
    sheet_kind: list[int]
    style_spec: list[str]
    named_styles: list[tuple[str, str, int, bool, bool, int]]
    rows: list[tuple[int, int, float | None, bool, bool, int, bool, int | None, bool, bool, bool, bool]]
    freeze: list[tuple[int, int, int]]
    extra: list[tuple[int, str, str]]
    merges: list[tuple[int, int, int, int, int]]
    columns: list[tuple[int, int, int, float | None, bool, bool, bool, int, bool, int | None, bool]]


def read(data: bytes) -> dict[str, object]:
    """A workbook read into a dict of equally long columns (one entry per cell) and lists of its other parts.

    The dict `_xlcells.read` returns: the same keys, values of the same shapes.
    """
    return dict(read_table(data))


def read_table(data: bytes) -> Table:
    """`read`, typed."""
    return table_of(read_xlsx(data))


def read_xlsx(data: bytes) -> Book:
    """`read_book`, with a word of its own for the old format."""
    if data[:8] == b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1":
        raise ValueError("invalid workbook: Excel 97-2003 files (.xls) are not read by the pure Python reader")
    return read_book(bytes(data))


def table_of(wb: Book) -> Table:
    """The columns and lists of a workbook that was read; they are its own, not to be changed."""
    c = wb.cells
    # Sum first: one shared string referenced by many cells can stand for far more text than the file holds.
    sizes: dict[int, int] = {}
    for column in (c.text, c.formula):
        total = 0
        for s in column:
            if s is not None:
                n = sizes.get(id(s))
                if n is None:
                    n = sizes[id(s)] = len(s.encode("utf-8", "surrogatepass"))
                total += n
        if total > _MAX_TEXT:
            raise invalid("the workbook's text does not fit into 4 GiB")
    sheets = wb.sheets
    dates = [is_date_format(s.num_format) for s in wb.styles]
    return {
        "sheet_names": [s.name for s in sheets],
        "date1904": wb.date1904,
        "sheet": list(c.sheet),
        "row": list(c.row),
        "col": list(c.col),
        "kind": list(c.kind),
        "num": list(c.num),
        "is_date": [k == KIND_NUMBER and dates[st] for k, st in zip(c.kind, c.style, strict=True)],
        "float_text": list(c.float_text),
        "text": [(t or "") if k in (KIND_TEXT, KIND_ERROR) else None for k, t in zip(c.kind, c.text, strict=True)],
        "formula": [f or None for f in c.formula],
        "style": list(c.style),
        "num_format": [s.num_format for s in wb.styles],
        "style_bold": [s.bold for s in wb.styles],
        "style_italic": [s.italic for s in wb.styles],
        "rich": [(i, r) for i, r in enumerate(c.rich) if r is not None],
        "iso": [(i, f) for i, f in enumerate(c.iso) if f],
        "array_ref": [a or None for a in c.array_ref],
        "defined_names": [
            (n.name, -1 if n.local_sheet is None else n.local_sheet, n.value, n.hidden) for n in wb.defined_names
        ],
        "hyperlinks": [
            (i, h.cell, h.target, h.location, h.tooltip, h.display) for i, s in enumerate(sheets) for h in s.hyperlinks
        ],
        "auto_filter": [(i, s.auto_filter) for i, s in enumerate(sheets) if s.auto_filter is not None],
        "validations": [
            (i, list(v.attrs), v.formula1, v.formula2) for i, s in enumerate(sheets) for v in s.validations
        ],
        "cond_formats": [
            (i, f.sqref, [(list(r.attrs), r.inner, r.dxf) for r in f.rules])
            for i, s in enumerate(sheets)
            for f in s.cond_formats
        ],
        "comments": [(i, m.cell, m.author, m.text) for i, s in enumerate(sheets) for m in s.comments],
        "tables": [(i, t) for i, s in enumerate(sheets) for t in s.tables],
        "dimensions": [(i, *s.dimension) for i, s in enumerate(sheets) if s.dimension is not None],
        "workbook_extra": list(wb.extra),
        "properties": list(wb.properties),
        "drawings": [
            (
                i,
                d.anchor.start,
                d.anchor.end,
                d.anchor.ext,
                None if d.image is None else (d.image[1], d.image[0]),
                d.chart,
            )
            for i, s in enumerate(sheets)
            for d in s.drawings
        ],
        "sheet_kind": [_KINDS.get(s.kind, 2) for s in sheets],
        "style_spec": [to_spec(s) for s in wb.styles],
        "named_styles": [
            (
                n.name,
                to_spec(n.style),
                -1 if n.builtin_id is None else n.builtin_id,
                n.hidden,
                n.custom_builtin,
                -1 if n.i_level is None else n.i_level,
            )
            for n in wb.named_styles
        ],
        "rows": [
            (
                i,
                r.row,
                r.height,
                r.custom_height,
                r.hidden,
                r.outline_level,
                r.collapsed,
                r.style,
                r.custom_format,
                r.thick_top,
                r.thick_bot,
                r.phonetic,
            )
            for i, s in enumerate(sheets)
            for r in s.rows
        ],
        "freeze": [(i, *s.freeze) for i, s in enumerate(sheets) if s.freeze is not None],
        "extra": [(i, n, x) for i, s in enumerate(sheets) for n, x in s.extra],
        "merges": [(i, *m) for i, s in enumerate(sheets) for m in s.merges],
        "columns": [
            (
                i,
                k.first,
                k.last,
                k.width,
                k.custom_width,
                k.hidden,
                k.best_fit,
                k.outline_level,
                k.collapsed,
                k.style,
                k.phonetic,
            )
            for i, s in enumerate(sheets)
            for k in s.columns
        ],
    }


def formula_text(text: str) -> str:
    """A formula as stored (`Formula::text`): no leading `=`; `;` between arguments becomes `,`.

    Inside string literals, quoted sheet names and array constants nothing changes.
    """
    s = text.removeprefix("=")
    out: list[str] = []
    quote: str | None = None
    braces = 0
    for ch in s:
        if quote is not None:
            if ch == quote:
                quote = None
        elif ch in "\"'":
            quote = ch
        elif ch == "{":
            braces += 1
        elif ch == "}":
            braces = max(braces - 1, 0)
        elif ch == ";" and braces == 0:
            out.append(",")
            continue
        out.append(ch)
    return "".join(out)


class _Item:
    """The text of a string item's runs (`<t>`, without phonetic guides)."""

    def __init__(self) -> None:
        self.parts: list[str] = []
        self.in_t = False
        self.in_phonetic = False

    def start(self, name: str, a: Attrs, /) -> None:
        del a
        if name == "rPh":
            self.in_phonetic = True
        elif name == "t":
            self.in_t = not self.in_phonetic

    def end(self, name: str, /) -> None:
        if name == "rPh":
            self.in_phonetic = False
        elif name == "t":
            self.in_t = False

    def text(self, text: str, /) -> None:
        if self.in_t:
            self.parts.append(text)


def rich_text(xml: str) -> str:
    """The plain text of a string item's content given as XML, as a reader sees it."""
    return unescape_xstring("".join(read_part(f"<si>{xml}</si>".encode(), _Item).parts))


def unsigned(value: object, limit: int) -> int:
    """An unsigned integer argument, refused as the Rust extension refuses one out of range."""
    if not isinstance(value, int):
        raise TypeError(f"{value!r} is not an integer")
    if value < 0 or value >= limit:
        raise OverflowError(f"{value} does not fit")
    return value


def _point(p: Point) -> Point:
    return unsigned(p[0], _U32), int(p[1]), unsigned(p[2], _U32), int(p[3])


class Writer:
    """Builds a workbook cell by cell (`xl_compat::Workbook` behind `_xlcells.Writer`)."""

    def __init__(self) -> None:
        """An empty workbook."""
        self.wb = Book(sheets=[], styles=[Style()])
        #: The merged ranges once more, to find a repeated one without a search.
        self._merged: set[tuple[int, int, int, int, int]] = set()

    def _sheet(self, sheet: int) -> SheetInfo | None:
        return self.wb.sheets[sheet] if 0 <= unsigned(sheet, 2**64) < len(self.wb.sheets) else None

    def _intern(self, style: Style) -> int:
        """The index of an equal style, adding it if new."""
        styles = self.wb.styles
        for i, s in enumerate(styles):
            if s == style:
                return i
        styles.append(style)
        return len(styles) - 1

    def add_sheet(self, name: str) -> int:
        """Add a worksheet and return its index."""
        self.wb.sheets.append(SheetInfo(name=name))
        return len(self.wb.sheets) - 1

    def add_style(self, num_format: str = "General", bold: bool = False, italic: bool = False) -> int:
        """Register a style of a number format, bold and italic; its index."""
        return self._intern(Style(num_format=num_format, bold=bold, italic=italic))

    def write(
        self,
        sheet: int,
        row: int,
        col: int,
        kind: int,
        num: SupportsFloat = 0.0,
        text: str | None = None,
        formula: str | None = None,
        style: int = 0,
        array_ref: str | None = None,
        float_text: bool = False,
        rich: str | None = None,
        iso: int = 0,
    ) -> None:
        """One cell. kind: 0 blank, 1 number, 2 text, 3 bool, 4 error; `formula` without `=`."""
        row, col, style, kind, iso = (
            unsigned(row, _U32),
            unsigned(col, _U32),
            unsigned(style, _U32),
            unsigned(kind, _U8),
            unsigned(iso, _U8),
        )
        if unsigned(sheet, 2**64) >= len(self.wb.sheets):
            raise ValueError(f"no sheet {sheet}")
        number = float(num)
        if kind > 4:
            raise ValueError(f"unknown cell kind {kind}")
        value_kind, value_num, value_text = kind, 0.0, None
        if kind == KIND_NUMBER:
            value_num = number
        elif kind in (KIND_TEXT, KIND_ERROR):
            value_text = text or ""
        elif kind == KIND_BOOL:
            value_num = 1.0 if number != 0.0 else 0.0
        stored = None if formula is None else formula_text(formula)
        if stored is None and kind == KIND_TEXT and not value_text:
            value_kind, value_text = KIND_BLANK, None  # an empty string writes a blank (styled) cell
        c = self.wb.cells
        c.push(sheet, row, col, value_kind, value_num, value_text, stored, style)
        if array_ref is not None or float_text:
            c.array_ref[-1] = array_ref
            c.float_text[-1] = bool(float_text)
        if rich is not None:
            if c.kind[-1] != KIND_TEXT:
                raise invalid("formatted runs belong to a text cell")
            plain = rich_text(rich)
            if plain != c.text[-1]:
                raise invalid(f"the runs read {plain!r}, the cell holds {c.text[-1] or ''!r}")
            c.rich[-1] = rich
        if iso != 0:
            if iso > 3:
                raise invalid(f"unknown ISO date form {iso}")
            c.iso[-1] = iso

    def merge(self, sheet: int, r1: int, r2: int, c1: int, c2: int) -> None:
        """Merge rows r1..r2 and columns c1..c2 (pyExcelerator's argument order)."""
        s = self._sheet(sheet)
        r1, r2, c1, c2 = unsigned(r1, _U32), unsigned(r2, _U32), unsigned(c1, _U32), unsigned(c2, _U32)
        if s is not None:
            m = (min(r1, r2), min(c1, c2), max(r1, r2), max(c1, c2))
            # Merging the same range again is harmless and happens in existing scripts.
            if (sheet, *m) not in self._merged:
                self._merged.add((sheet, *m))
                s.merges.append(m)

    def set_col_width(self, sheet: int, col: int, width: int) -> None:
        """The width of a column in 1/256 of a character."""
        self.set_col_width_chars(sheet, col, col, unsigned(width, _U32) / 256.0)

    def set_col_width_chars(self, sheet: int, first: int, last: int, width: SupportsFloat) -> None:
        """The width of the columns first..=last in characters."""
        self.set_columns(sheet, first, last, width, custom_width=True)

    def set_named_styles(self, styles: list[tuple[str, str, int, bool]]) -> None:
        """The named cell styles: (name, format as a style spec, builtin id or -1, hidden)."""
        self.wb.named_styles = [
            NamedStyle(name=name, style=from_spec(spec), builtin_id=builtin if 0 <= builtin < _U32 else None,
                       hidden=bool(hidden))
            for name, spec, builtin, hidden in styles
        ]  # fmt: skip

    def add_style_spec(self, spec: str) -> int:
        """Register a style from its `key=value` description (fields separated by U+001F); its index."""
        return self._intern(from_spec(spec))

    def set_styles(self, specs: list[str]) -> None:
        """Replace the style list index for index (before writing a loaded workbook)."""
        self.wb.styles = [from_spec(s) for s in specs] or [Style()]

    def set_sheet_kind(self, sheet: int, kind: int) -> None:
        """Mark a sheet as not being a worksheet (1 chart sheet, 2 other)."""
        s = self._sheet(sheet)
        kind = unsigned(kind, _U8)
        if s is not None:
            s.kind = "worksheet" if kind == 0 else "chartsheet" if kind == 1 else "other"

    def add_defined_name(self, name: str, value: str, local_sheet: int | None = None, hidden: bool = False) -> None:
        """A defined name; `local_sheet` is the index of the sheet it belongs to, None for the workbook."""
        local = None if local_sheet is None else unsigned(local_sheet, _U32)
        self.wb.defined_names.append(DefinedName(name=name, local_sheet=local, value=value, hidden=bool(hidden)))

    def add_hyperlink(
        self,
        sheet: int,
        cell: str,
        target: str | None = None,
        location: str | None = None,
        tooltip: str | None = None,
        display: str | None = None,
    ) -> None:
        """A hyperlink on a cell or range."""
        s = self._sheet(sheet)
        if s is not None:
            s.hyperlinks.append(Hyperlink(cell=cell, target=target, location=location, tooltip=tooltip,
                                          display=display))  # fmt: skip

    def set_auto_filter(self, sheet: int, range: str | None) -> None:  # noqa: A002 - the name the Rust extension gives it
        """The range of the sheet's auto filter, None for none."""
        s = self._sheet(sheet)
        if s is not None:
            s.auto_filter = range

    def add_validation(
        self, sheet: int, attrs: list[tuple[str, str]], formula1: str | None = None, formula2: str | None = None
    ) -> None:
        """A data validation; `attrs` are the attributes as written in the file (type, operator, sqref …)."""
        s = self._sheet(sheet)
        if s is not None:
            s.validations.append(
                Validation(attrs=tuple((k, v) for k, v in attrs), formula1=formula1, formula2=formula2)
            )

    def add_cond_format(
        self, sheet: int, sqref: str, rules: list[tuple[list[tuple[str, str]], str, str | None]]
    ) -> None:
        """Conditional formatting of `sqref`; each rule is (attributes, content XML, format XML or None)."""
        s = self._sheet(sheet)
        if s is not None:
            made = tuple(CondRule(attrs=tuple((k, v) for k, v in a), inner=inner, dxf=dxf) for a, inner, dxf in rules)
            s.cond_formats.append(CondFormat(sqref=sqref, rules=made))

    def add_drawing(
        self,
        sheet: int,
        start: Point,
        to: Point | None = None,
        size: tuple[int, int] | None = None,
        image: tuple[str, bytes] | None = None,
        chart: str | None = None,
    ) -> None:
        """A picture (`image` = (extension, content)) or a chart (its part as XML) at `start`, to `to` or of `size`.

        Points are (column, column offset, row, row offset), offsets and size in EMU.
        """
        s = self._sheet(sheet)
        anchor = Anchor(start=_point(start), end=None if to is None else _point(to),
                        ext=None if size is None else (int(size[0]), int(size[1])))  # fmt: skip
        picture = None if image is None else (bytes(image[1]), image[0])
        if s is not None:
            s.drawings.append(Drawing(anchor=anchor, image=picture, chart=chart))

    def add_comment(self, sheet: int, cell: str, author: str, text: str) -> None:
        """A comment on a cell."""
        s = self._sheet(sheet)
        if s is not None:
            s.comments.append(Comment(cell=cell, author=author, text=text))

    def set_workbook_xml(self, name: str, xml: str) -> None:
        """A child of `<workbook>` as XML; empty removes it."""
        self.wb.extra = [e for e in self.wb.extra if e[0] != name]
        if xml:
            self.wb.extra.append((name, xml))

    def set_properties_xml(self, kind: str, xml: str) -> None:
        """A document property part (`core`, `app`, `custom`) as XML; empty removes it."""
        self.wb.properties = [e for e in self.wb.properties if e[0] != kind]
        if xml:
            self.wb.properties.append((kind, xml))

    def add_table(self, sheet: int, xml: str) -> None:
        """A table (list object) as the XML of its table part."""
        s = self._sheet(sheet)
        if s is not None:
            s.tables.append(xml)

    def set_sheet_origin(self, sheet: int, origin: int) -> None:
        """Which sheet of the original file this sheet is (its position there)."""
        s = self._sheet(sheet)
        origin = unsigned(origin, _U32)
        if s is not None:
            s.origin = origin

    def set_row_height(self, sheet: int, row: int, height: SupportsFloat) -> None:
        """A row's height in points."""
        s = self._sheet(sheet)
        row = unsigned(row, _U32)
        base = RowInfo(row=row)
        if s is not None:
            at = bisect_left(s.rows, row, key=lambda x: x.row)
            base = s.rows[at] if at < len(s.rows) and s.rows[at].row == row else base
        self._put_row(sheet, base.model_copy(update={"height": float(height), "custom_height": True}))

    def set_row(
        self,
        sheet: int,
        row: int,
        height: SupportsFloat | None = None,
        custom_height: bool = False,
        hidden: bool = False,
        outline_level: int = 0,
        collapsed: bool = False,
        style: int | None = None,
        custom_format: bool = False,
        thick_top: bool = False,
        thick_bot: bool = False,
        phonetic: bool = False,
    ) -> None:
        """All attributes of a row (0-based), replacing what it had."""
        r = RowInfo(
            row=unsigned(row, _U32),
            height=None if height is None else float(height),
            custom_height=bool(custom_height),
            hidden=bool(hidden),
            outline_level=unsigned(outline_level, _U8),
            collapsed=bool(collapsed),
            style=None if style is None else unsigned(style, _U32),
            custom_format=bool(custom_format),
            thick_top=bool(thick_top),
            thick_bot=bool(thick_bot),
            phonetic=bool(phonetic),
        )
        self._put_row(sheet, r)

    def _put_row(self, sheet: int, r: RowInfo) -> None:
        s = self._sheet(sheet)
        if s is not None:
            at = bisect_left(s.rows, r.row, key=lambda x: x.row)
            s.rows[at : at + (at < len(s.rows) and s.rows[at].row == r.row)] = [r]

    def set_columns(
        self,
        sheet: int,
        first: int,
        last: int,
        width: SupportsFloat | None = None,
        custom_width: bool = False,
        hidden: bool = False,
        best_fit: bool = False,
        outline_level: int = 0,
        collapsed: bool = False,
        style: int | None = None,
        phonetic: bool = False,
    ) -> None:
        """All attributes of the columns first..=last (0-based), replacing what they had."""
        c = ColumnInfo(
            first=unsigned(first, _U32), last=unsigned(last, _U32), width=None if width is None else float(width),
            custom_width=bool(custom_width), hidden=bool(hidden), best_fit=bool(best_fit),
            outline_level=unsigned(outline_level, _U8), collapsed=bool(collapsed),
            style=None if style is None else unsigned(style, _U32), phonetic=bool(phonetic),
        )  # fmt: skip
        s = self._sheet(sheet)
        if s is None:
            return
        if not s.columns or s.columns[-1].last < c.first:
            s.columns.append(c)
            return
        # Ranges reaching into the new one keep their parts outside it.
        out: list[ColumnInfo] = []
        for old in s.columns:
            if old.last < c.first or old.first > c.last:
                out.append(old)
                continue
            if old.first < c.first:
                out.append(old.model_copy(update={"last": c.first - 1}))
            if old.last > c.last:
                out.append(old.model_copy(update={"first": c.last + 1}))
        out.append(c)
        s.columns = sorted(out, key=lambda k: k.first)

    def set_sheet_xml(self, sheet: int, name: str, xml: str) -> None:
        """A child of `<worksheet>` as XML; replaces earlier ones of that name, empty removes it."""
        s = self._sheet(sheet)
        if s is not None:
            s.extra = [e for e in s.extra if e[0] != name]
            if xml:
                s.extra.append((name, xml))

    def set_freeze(self, sheet: int, rows: int, cols: int) -> None:
        """Keep the first `rows` rows and `cols` columns in place when scrolling."""
        s = self._sheet(sheet)
        frozen = (unsigned(rows, _U32), unsigned(cols, _U32))
        if s is not None:
            s.freeze = None if frozen == (0, 0) else frozen

    def set_date1904(self, on: bool) -> None:
        """Use the 1904 date system."""
        self.wb.date1904 = bool(on)

    def to_bytes_onto(self, original: bytes, old: Book | None = None) -> tuple[bytes, bool]:
        """The file written onto `original` (the file it was loaded from); true when the original was kept.

        `old` is `original` as `read_book` gives it, if it is at hand.
        """
        return update_bytes_report(bytes(original), self.wb, old)

    def to_bytes(self) -> bytes:
        """The xlsx file."""
        return write_bytes(self.wb)
