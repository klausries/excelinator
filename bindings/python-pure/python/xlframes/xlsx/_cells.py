# SPDX-License-Identifier: MIT OR Apache-2.0
"""The cells of a worksheet part, read as the Rust reader (`xl_cells::read::sheet`) reads them."""

from __future__ import annotations

import math
from dataclasses import dataclass, field

from xlframes.formula import MAX_COL, FormulaError, parse, shifted, to_text
from xlframes.formula import Expr as Fx
from xlframes.model import IsoDate, iso_date, parse_f64, parse_u32
from xlframes.model._sheet import ColumnInfo, CondFormat, CondRule, Hyperlink, RowInfo, Validation

from ._xml import Attrs, Capture, unescape_xstring

__all__ = ["CellColumns", "SheetReader", "StringEntry", "parse_a1"]

#: A shared or inline string: its plain text, and its XML where it says more (runs).
StringEntry = tuple[str, str | None]

KIND_BLANK, KIND_NUMBER, KIND_TEXT, KIND_BOOL, KIND_ERROR = 0, 1, 2, 3, 4


class CellError(ValueError):
    """A cell the reader refuses (as the Rust reader refuses the whole workbook)."""


def parse_a1(s: str) -> tuple[int, int] | None:
    """A cell address such as `B3` as 0-based (row, col)."""
    i = 0
    n = len(s)
    while i < n and s[i].isascii() and s[i].isalpha():
        i += 1
    if i == 0 or i > 3:
        return None
    col = 0
    for c in s[:i].upper():
        col = col * 26 + ord(c) - 64
    row = parse_u32(s[i:]) if s[i:].isdigit() and s[i:].isascii() else None
    if row is None or row == 0 or col == 0:
        return None
    return row - 1, col - 1


def parse_range(s: str) -> tuple[int, int, int, int] | None:
    """`A1:C3` (or one cell) as 0-based (first row, first col, last row, last col)."""
    a, sep, b = s.partition(":")
    pa = parse_a1(a)
    pb = parse_a1(b) if sep else pa
    if pa is None or pb is None:
        return None
    return min(pa[0], pb[0]), min(pa[1], pb[1]), max(pa[0], pb[0]), max(pa[1], pb[1])


@dataclass
class CellColumns:
    """The cells of a workbook column by column (the `Cells` of the Rust model)."""

    sheet: list[int] = field(default_factory=list[int])
    row: list[int] = field(default_factory=list[int])
    col: list[int] = field(default_factory=list[int])
    kind: list[int] = field(default_factory=list[int])
    num: list[float] = field(default_factory=list[float])
    text: list[str | None] = field(default_factory=list[str | None])
    formula: list[str | None] = field(default_factory=list[str | None])
    style: list[int] = field(default_factory=list[int])
    float_text: list[bool] = field(default_factory=list[bool])
    array_ref: list[str | None] = field(default_factory=list[str | None])
    rich: list[str | None] = field(default_factory=list[str | None])
    iso: list[int] = field(default_factory=list[int])

    def extend(self, other: CellColumns) -> None:
        """Append the cells of `other`."""
        for name in ("sheet", "row", "col", "kind", "num", "text", "formula", "style", "float_text", "array_ref",
                     "rich", "iso"):  # fmt: skip
            getattr(self, name).extend(getattr(other, name))

    def __len__(self) -> int:
        """The number of cells."""
        return len(self.row)

    def push(  # noqa: PLR0913, PLR0917 - the columns of a cell, as `Cells::push_raw` takes them
        self, sheet: int, row: int, col: int, kind: int, num: float, text: str | None, formula: str | None, style: int
    ) -> None:
        """Append a cell from its values (`Cells::push_raw`): no rich text, no ISO date."""
        self.sheet.append(sheet)
        self.row.append(row)
        self.col.append(col)
        self.kind.append(kind)
        self.num.append(num)
        self.text.append(text)
        self.formula.append(formula)
        self.style.append(style)
        self.float_text.append(False)
        self.array_ref.append(None)
        self.rich.append(None)
        self.iso.append(0)

    def copy(self) -> CellColumns:
        """A copy whose columns can be changed without changing these."""
        return CellColumns(
            list(self.sheet), list(self.row), list(self.col), list(self.kind), list(self.num), list(self.text),
            list(self.formula), list(self.style), list(self.float_text), list(self.array_ref), list(self.rich),
            list(self.iso),
        )  # fmt: skip


@dataclass
class _Master:
    expr: Fx | None
    text: str
    row: int
    col: int


@dataclass
class _Cell:
    row: int
    col: int
    ty: str
    style: int
    explicit_style: bool
    value: list[str] = field(default_factory=list[str])
    formula: list[str] = field(default_factory=list[str])
    has_value: bool = False
    has_formula: bool = False
    has_inline: bool = False
    shared: int | None = None
    array_ref: str | None = None
    inline_text: list[str] = field(default_factory=list[str])
    in_t: bool = False
    in_phonetic: bool = False
    inline_xml: Capture = field(default_factory=Capture)


_NONE, _V, _F, _IS = 0, 1, 2, 3


def rich_xml(xml: str) -> str | None:
    """The XML of a string item's content, if it is more than one plain `<t>`."""
    starts = sum(1 for i, c in enumerate(xml) if c == "<" and not xml.startswith("/", i + 1))
    plain = starts == 1 and xml.startswith("<t") and xml[2:3] in (">", " ", "/")
    return None if plain or not xml else xml


class SheetReader:
    """Receives the events of a worksheet part and appends its cells."""

    def __init__(  # noqa: PLR0913
        self,
        index: int,
        strings: list[StringEntry],
        style_count: int,
        cells: CellColumns,
        *,
        date1904: bool,
        dxfs: list[str] | None = None,
    ) -> None:
        """Read sheet `index` into `cells`."""
        self.index = index
        self.strings = strings
        self.style_count = style_count
        self.cells = cells
        self.date1904 = date1904
        self.masters: dict[int, _Master] = {}
        self.next_row = 0
        self.next_col = 0
        self.cell: _Cell | None = None
        self.inside = _NONE
        self.in_data = False
        self.row_formatted = False
        self.columns: list[ColumnInfo] = []
        self.rows: list[RowInfo] = []
        self.merges: list[tuple[int, int, int, int]] = []
        self.dimension: tuple[int, int, int, int] | None = None
        self.freeze: tuple[int, int] | None = None
        self.cond_formats: list[tuple[str, list[CondRule]]] = []
        self.table_parts: list[str] = []
        self.dxfs = dxfs or []
        self.in_ext = False
        self.in_cf = False
        self.in_table_parts = False
        self.rule = Capture()
        self.rule_head: tuple[tuple[tuple[str, str], ...], str | None] | None = None
        #: Hyperlinks; `target` holds the relationship id until the caller resolves it.
        self.hyperlinks: list[Hyperlink] = []
        self.auto_filter: str | None = None
        #: Data validations as (attributes, formula1, formula2) while they are read.
        self.validations: list[tuple[tuple[tuple[str, str], ...], list[str] | None, list[str] | None]] = []
        self.in_validation = False
        self.formula_slot = 0
        #: Inside a custom sheet view (or after a table part): an `<autoFilter>` there is not the sheet's.
        self.depth_auto = 0

    # --- events ------------------------------------------------------------------

    def start(self, name: str, a: Attrs, /) -> None:
        """An element starts."""
        if self.rule.active():
            self.rule.start(name, a)
            return
        c = self.cell
        if c is not None and self.inside == _IS:
            self._inline_start(c, name, a)
            return
        if name == "extLst":
            self.in_ext = True
        elif name in ("customSheetView", "tablePart"):
            self.depth_auto += 1
        if self.in_data:
            self._start_data(name, a)
            return
        if name == "sheetData":
            self.in_data = True
        elif name == "col":
            self._column(a)
        elif name == "mergeCell":
            r = parse_range(a.get("ref") or "")
            if r is not None:
                self.merges.append(r)
        elif name == "dimension" and self.dimension is None:
            self.dimension = parse_range(a.get("ref") or "")
        elif name == "pane" and a.get("state") in ("frozen", "frozenSplit") and self.freeze is None:
            self._pane(a)
        elif name == "conditionalFormatting" and not self.in_ext:
            self.cond_formats.append((a.get("sqref") or "", []))
            self.in_cf = True
        elif name == "cfRule" and self.in_cf:
            dxf_id = a.get("dxfId")
            n = parse_u32(dxf_id) if dxf_id is not None else None
            dxf = self.dxfs[n] if n is not None and n < len(self.dxfs) else None
            self.rule_head = (tuple((k, v) for k, v in a.all() if k != "dxfId"), dxf)
            self.rule.begin()
        elif name == "tableParts":
            self.in_table_parts = True
        elif name == "tablePart" and self.in_table_parts:
            rid = a.get("id")
            if rid is not None:
                self.table_parts.append(rid)
        else:
            self._start_more(name, a)

    def _start_more(self, name: str, a: Attrs) -> None:
        if name == "autoFilter" and self.depth_auto == 0:
            self.auto_filter = a.get("ref")
        elif name == "dataValidation" and not self.in_ext:
            self.validations.append((tuple((k, unescape_xstring(v)) for k, v in a.all()), None, None))
            self.in_validation = True
        elif name in ("formula1", "formula2") and self.in_validation:
            self.formula_slot = 1 if name == "formula1" else 2
        elif name == "hyperlink":
            ref = a.get("ref")
            if ref is not None:
                text = {k: unescape_xstring(v) if (v := a.get(k)) is not None else None
                        for k in ("location", "tooltip", "display")}  # fmt: skip
                self.hyperlinks.append(Hyperlink(cell=ref, target=a.get("id"), **text))

    def _pane(self, a: Attrs) -> None:
        def n(k: str) -> int:
            v = a.get(k)
            f = parse_f64(v) if v is not None else None
            if f is None or math.isnan(f):
                return 0
            # Rust's `as u32`: saturating at both ends.
            return 2**32 - 1 if f >= 2**32 else max(int(f), 0)

        frozen = (n("ySplit"), n("xSplit"))
        self.freeze = None if frozen == (0, 0) else frozen

    def _start_data(self, name: str, a: Attrs) -> None:
        c = self.cell
        if name == "row":
            r = a.get("r")
            n = parse_u32(r) if r is not None else None
            if n is not None:
                self.next_row = max(n - 1, 0)
            self.next_col = 0
            row_style_text = a.get("s")
            row_style = parse_u32(row_style_text) if row_style_text is not None else None
            if row_style is not None and row_style >= self.style_count:
                row_style = None
            custom = a.get("customFormat") in ("1", "true")
            self.row_formatted = custom and (row_style or 0) != 0
            self._row(a, row_style, custom=custom)
        elif name == "c":
            ref = a.get("r")
            at = parse_a1(ref) if ref is not None else None
            row, col = at if at is not None else (self.next_row, self.next_col)
            self.next_col = col + 1
            given = a.get("s")
            style = parse_u32(given) if given is not None else None
            self.cell = _Cell(
                row=row, col=col, ty=a.get("t") or "n", style=style or 0, explicit_style=given is not None
            )
        elif c is not None and self.inside == _NONE:
            if name == "v":
                self.inside = _V
                c.has_value = True
            elif name == "f":
                self.inside = _F
                c.has_formula = True
                t = a.get("t")
                if t == "shared":
                    si = a.get("si")
                    c.shared = parse_u32(si) if si is not None else None
                elif t == "array":
                    c.array_ref = a.get("ref")
            elif name == "is":
                self.inside = _IS
                c.has_inline = True
                c.inline_xml.begin()

    def _inline_start(self, c: _Cell, name: str, a: Attrs) -> None:
        c.inline_xml.start(name, a)
        if name == "rPh":
            c.in_phonetic = True
        elif name == "t":
            c.in_t = not c.in_phonetic

    def end(self, name: str, /) -> None:
        """An element ends."""
        if self.rule.active():
            if self.rule.end(name) and self.rule_head is not None and self.cond_formats:
                attrs, dxf = self.rule_head
                self.cond_formats[-1][1].append(CondRule(attrs=attrs, inner=self.rule.take(), dxf=dxf))
            return
        c = self.cell
        if c is not None and self.inside == _IS:
            if name == "is":
                self.inside = _NONE
                return
            c.inline_xml.end(name)
            if name == "rPh":
                c.in_phonetic = False
            elif name == "t":
                c.in_t = False
            return
        if name == "extLst":
            self.in_ext = False
        elif name == "conditionalFormatting":
            self.in_cf = False
        elif name == "tableParts":
            self.in_table_parts = False
        elif name == "customSheetView":
            self.depth_auto = max(self.depth_auto - 1, 0)
        elif name == "dataValidation":
            self.in_validation = False
        elif name in ("formula1", "formula2"):
            self.formula_slot = 0
        if not self.in_data:
            return
        if name == "sheetData":
            self.in_data = False
        elif name == "row":
            self.next_row += 1
        elif name == "c":
            self.inside = _NONE
            if c is not None:
                self.cell = None
                self._finish(c)
        elif name in ("v", "f") and c is not None:
            self.inside = _NONE

    def text(self, t: str, /) -> None:
        """Character data."""
        if self.rule.active():
            self.rule.text(t)
            return
        if self.formula_slot and self.validations:
            attrs, f1, f2 = self.validations[-1]
            if self.formula_slot == 1:
                self.validations[-1] = (attrs, [*(f1 or []), t], f2)
            else:
                self.validations[-1] = (attrs, f1, [*(f2 or []), t])
        c = self.cell
        if c is None:
            return
        if self.inside == _V:
            c.value.append(t)
        elif self.inside == _F:
            c.formula.append(t)
        elif self.inside == _IS:
            if c.in_t:
                c.inline_text.append(t)
            c.inline_xml.text(t)

    # --- parts -------------------------------------------------------------------

    def _row(self, a: Attrs, style: int | None, *, custom: bool) -> None:
        def flag(k: str) -> bool:
            return a.get(k) in ("1", "true")

        ht = a.get("ht")
        height = parse_f64(ht) if ht is not None else None
        level = a.get("outlineLevel")
        lv = parse_u32(level) if level is not None else None
        row = RowInfo(
            row=self.next_row,
            height=height if height is not None and math.isfinite(height) and height >= 0.0 else None,
            custom_height=flag("customHeight"),
            hidden=flag("hidden"),
            outline_level=min(lv, 7) if lv is not None and lv < 256 else 0,
            collapsed=flag("collapsed"),
            style=style,
            custom_format=custom,
            thick_top=flag("thickTop"),
            thick_bot=flag("thickBot"),
            phonetic=flag("ph"),
        )
        if row != RowInfo(row=self.next_row) and (not self.rows or self.rows[-1].row < self.next_row):
            self.rows.append(row)

    def _column(self, a: Attrs) -> None:
        lo, hi = a.get("min"), a.get("max")
        first = parse_u32(lo) if lo is not None else None
        last = parse_u32(hi) if hi is not None else None
        if first is None or last is None:
            return
        last = min(last, MAX_COL)
        if first < 1 or last < first:
            return
        if self.columns and not self.columns[-1].last < first - 1:
            return

        def flag(k: str) -> bool:
            return a.get(k) in ("1", "true")

        def num(k: str) -> int | None:
            v = a.get(k)
            return parse_u32(v) if v is not None else None

        style = num("style")
        if style is not None and style >= self.style_count:
            style = None
        w = a.get("width")
        width = parse_f64(w) if w is not None else None
        level = num("outlineLevel")
        col = ColumnInfo(
            first=first - 1,
            last=last - 1,
            width=width if width is not None and math.isfinite(width) and width >= 0.0 else None,
            custom_width=flag("customWidth"),
            hidden=flag("hidden"),
            best_fit=flag("bestFit"),
            outline_level=min(level, 7) if level is not None and level < 256 else 0,
            collapsed=flag("collapsed"),
            style=style,
            phonetic=flag("phonetic"),
        )
        if col != ColumnInfo(first=first - 1, last=last - 1):
            self.columns.append(col)

    def finished_validations(self) -> list[Validation]:
        """The data validations of the sheet."""
        return [
            Validation(attrs=attrs, formula1=None if f1 is None else "".join(f1),
                       formula2=None if f2 is None else "".join(f2))
            for attrs, f1, f2 in self.validations
        ]  # fmt: skip

    def finished_cond_formats(self) -> list[CondFormat]:
        """The conditional formats of the sheet."""
        return [CondFormat(sqref=q, rules=tuple(r)) for q, r in self.cond_formats]

    def _formatted(self, col: int) -> bool:
        return self.row_formatted or any(k.first <= col <= k.last and (k.style or 0) != 0 for k in self.columns)

    def _formula(self, c: _Cell) -> str | None:
        raw = "".join(c.formula)
        formula = unescape_xstring(raw) if c.has_formula and raw else None
        if c.shared is None:
            return formula
        if formula is not None:
            try:
                expr: Fx | None = parse(formula)
            except FormulaError:
                expr = None
            self.masters[c.shared] = _Master(expr=expr, text=formula, row=c.row, col=c.col)
            return formula
        m = self.masters.get(c.shared)
        if m is None:
            return None
        if m.expr is None:
            return m.text
        return to_text(shifted(m.expr, c.row - m.row, c.col - m.col))

    def _value(self, c: _Cell) -> tuple[int, float, str | None, str | None, IsoDate]:
        value = "".join(c.value)
        ty = c.ty
        if ty == "s":
            i = parse_u32(value.strip())
            if i is not None and i < len(self.strings):
                text, rich = self.strings[i]
                return KIND_TEXT, 0.0, text, rich, IsoDate.NO
            if c.has_value and value.strip():
                raise CellError(f"shared string index {value!r} out of range")
            return KIND_BLANK, 0.0, None, None, IsoDate.NO
        if ty == "str":
            if c.has_value:
                return KIND_TEXT, 0.0, unescape_xstring(value), None, IsoDate.NO
            return KIND_BLANK, 0.0, None, None, IsoDate.NO
        if ty == "inlineStr":
            if not c.has_inline:
                return KIND_BLANK, 0.0, None, None, IsoDate.NO
            return KIND_TEXT, 0.0, unescape_xstring("".join(c.inline_text)), rich_xml(c.inline_xml.take()), IsoDate.NO
        if ty == "b":
            v = value.strip()
            if v in ("1", "true"):
                return KIND_BOOL, 1.0, None, None, IsoDate.NO
            if v in ("0", "false"):
                return KIND_BOOL, 0.0, None, None, IsoDate.NO
            return KIND_BLANK, 0.0, None, None, IsoDate.NO
        if ty == "e":
            return KIND_ERROR, 0.0, value, None, IsoDate.NO
        if ty == "d":
            got = iso_date(value, date1904=self.date1904)
            if got is not None:
                return KIND_NUMBER, got[0], None, None, got[1]
            if not value.strip():
                return KIND_BLANK, 0.0, None, None, IsoDate.NO
            return KIND_TEXT, 0.0, value, None, IsoDate.NO
        v = value.strip()
        if not v:
            return KIND_BLANK, 0.0, None, None, IsoDate.NO
        n = parse_f64(v)
        if n is None:
            raise CellError(f"not a number: {v!r}")
        if math.isfinite(n):
            return KIND_NUMBER, n, None, None, IsoDate.NO
        # Not a value Excel can hold; some writers emit NaN or INF.
        return KIND_ERROR, 0.0, "#NUM!", None, IsoDate.NO

    def _finish(self, c: _Cell) -> None:
        formula = self._formula(c)
        kind, num, text, rich, iso = self._value(c)
        style = c.style if c.style < self.style_count else 0
        if kind == KIND_BLANK and formula is None and style == 0 and not (c.explicit_style and self._formatted(c.col)):
            return
        out = self.cells
        out.sheet.append(self.index)
        out.row.append(c.row)
        out.col.append(c.col)
        out.kind.append(kind)
        out.num.append(num)
        out.text.append(text)
        out.formula.append(formula)
        out.style.append(style)
        out.array_ref.append(c.array_ref if formula is not None else None)
        out.rich.append(rich if formula is None else None)
        out.iso.append(iso.value)
        raw = "".join(c.value)
        whole = kind == KIND_NUMBER and num == int(num) and abs(num) < 1e16
        out.float_text.append(whole and any(ch in raw for ch in ".eE"))
