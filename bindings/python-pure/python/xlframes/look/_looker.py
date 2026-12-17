# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a cell looks like, attribute by attribute, and where each attribute comes from (`xl_look::Looker`).

Excel builds a cell's look from layers, lowest first: the workbook default (the `Normal`
style); for a cell without an entry, its row's format, else its column's; a table style
(for attributes the cell's own format leaves at the default); the cell's own format
with the named style it is based on; conditional formats by priority, as far as their
rules hold.
"""

from __future__ import annotations

import datetime as dt
from collections.abc import Callable
from typing import Literal

from pydantic import BaseModel, ConfigDict

from xlframes.formula import col_name, parse_cell_ref
from xlframes.model._style import Style
from xlframes.xlsx import KIND_NUMBER, Book

from ._color import Colors, spec_text
from ._cond import BLANK, Hit, Mark, Rule, Value, by_type, numbers, range_rule, rules, value_of
from ._cond import decide as decide_by_engine
from ._parts import KEYS, NOTHING, Partial, Raw, color, of_style, text
from ._pivot import PivotArea
from ._table import ORDER, Element, Table, element_for_cell, own, presets

__all__ = ["Attr", "DataBar", "Decide", "Icon", "Look", "Looker", "Source", "now_serial"]


class _Frozen(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class Source(_Frozen):
    """Where an attribute's value comes from.

    `kind` is `default`, `style`, `cell`, `row`, `column`, `table` or `conditional`; `parts`
    names it: the style; the row number; the column letter; table, style and element; range,
    priority and rule type.
    """

    kind: Literal["default", "style", "cell", "row", "column", "table", "conditional"]
    parts: tuple[str, ...] = ()


class Attr(_Frozen):
    """One attribute of a cell's look: its value, source, whether it is certain, and a colour as stated."""

    value: str | float | bool | None
    source: Source
    certain: bool = True
    spec: str | None = None


class DataBar(_Frozen):
    """A data bar a conditional format draws in the cell."""

    color: str | None
    fraction: float
    range: str


class Icon(_Frozen):
    """An icon a conditional format shows in the cell."""

    icon_set: str
    index: int
    range: str


class Look(_Frozen):
    """What a cell looks like: every attribute of `KEYS`, a data bar, an icon, what is undecided."""

    attrs: dict[str, Attr]
    data_bar: DataBar | None = None
    icon: Icon | None = None
    undecided: tuple[tuple[str, str], ...] = ()

    def value(self, key: str) -> str | float | bool | None:
        """The value of an attribute."""
        return self.attrs[key].value


#: Decides formula rules for (sheet, rule index, row, col) targets; the formula engine gives one.
Decide = Callable[[Book, list[list[Rule]], list[tuple[int, int, int, int]], float], list[Hit]]


def now_serial(*, date1904: bool) -> float:
    """The current local time (the clock a user of Excel sees) as a serial date."""
    secs = (dt.datetime.now() - dt.datetime(1970, 1, 1)).total_seconds()  # noqa: DTZ001, DTZ005 - local time, as in Excel
    return (24107.0 if date1904 else 25569.0) + secs / 86400.0


_LOWER = str.maketrans("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz")


def _ascii_lower(s: str) -> str:
    return s.translate(_LOWER)


_DEFAULT = Source(kind="default")
_CELL = Source(kind="cell")


class Looker:
    """Works out the looks of cells of one workbook; formats and rules are read once."""

    def __init__(
        self, book: Book, *, pivots: list[list[PivotArea]] | None = None, decide: Decide | None = decide_by_engine
    ) -> None:
        """Prepare the layers of a workbook."""
        self.book = book
        self.colors = Colors.of(book.theme, book.palette)
        self.with_tables = True
        self.with_conditional = True
        self.pivots = pivots or []
        self.now = now_serial(date1904=book.date1904)
        self.decide = decide
        normal = next((n for n in book.named_styles if n.builtin_id == 0), None)
        normal = normal or next((n for n in book.named_styles if n.name == "Normal"), None)
        self.normal = of_style(normal.style) if normal is not None else of_style(Style())
        self.styles = [of_style(s) for s in book.styles]
        self.named = {n.name: of_style(n.style) for n in book.named_styles}
        mine = {t.name: own(t) for t in book.table_styles if t.table}
        self.tables: list[list[tuple[Table, tuple[str, list[Element]] | None]]] = []
        for sheet in book.sheets:
            found: list[tuple[Table, tuple[str, list[Element]] | None]] = []
            for x in sheet.tables:
                t = Table.of(x)
                if t is None:
                    continue
                elements = None
                if t.style is not None:
                    e = mine.get(t.style)
                    if e is None:
                        e = presets().get(t.style)
                    elements = None if e is None else (t.style, e)
                found.append((t, elements))
            self.tables.append(found)
        c = book.cells
        self.index = {(c.sheet[i], c.row[i], c.col[i]): i for i in range(len(c.row))}
        # A row with its own format (`customFormat`) has style 0 when it names none.
        self.row_styles: dict[tuple[int, int], int] = {}
        for s, sheet in enumerate(book.sheets):
            for row in sheet.rows:
                if row.custom_format:
                    self.row_styles.setdefault((s, row.row), row.style or 0)
        self.rules = rules(book)
        self.decided: dict[tuple[int, int, int, int], Hit] = {}
        self.decided_now = self.now
        self.ranges: dict[tuple[int, int], tuple[list[float], list[Value]]] = {}

    def look(self, sheet: int, row: int, col: int) -> Look:
        """The look of one cell (sheet index, 0-based row and column)."""
        return self.looks([(sheet, row, col)])[0]

    def looks(self, cells: list[tuple[int, int, int]]) -> list[Look]:
        """The looks of many cells; their formula rules are decided together."""
        if self.decided_now != self.now:
            self.decided.clear()
            self.decided_now = self.now
        wanted: list[tuple[int, int, int, int]] = []
        seen: set[tuple[int, int, int, int]] = set()
        for s, r, c in cells:
            if s >= len(self.rules):
                continue
            for k, rule in enumerate(self.rules[s]):
                key = (s, k, r, c)
                if not (rule.by_formula() and rule.covers(r, c)) or key in self.decided or key in seen:
                    continue
                seen.add(key)
                # Rules Excel decides by their type, not by their formula.
                i = self.index.get((s, r, c))
                value = BLANK if i is None else value_of(self.book, i)
                hit = by_type(rule, value, self.now, date1904=self.book.date1904)
                if hit is not None:
                    self.decided[key] = hit
                else:
                    wanted.append(key)
        if wanted and self.with_conditional and self.decide is not None:
            hits = self.decide(self.book, self.rules, wanted, self.now)
            self.decided.update(zip(wanted, hits, strict=True))
        return [self._resolve(s, r, c) for s, r, c in cells]

    def _format_layer(self, s: int, r: int, c: int) -> list[tuple[Raw, Source]]:
        book = self.book
        i = self.index.get((s, r, c))
        style_index: int | None
        if i is not None:
            style_index, own_source = book.cells.style[i], _CELL
        else:
            sheet = book.sheets[s] if s < len(book.sheets) else None
            row_style = self.row_styles.get((s, r))
            col = next((x for x in sheet.columns if x.first <= c <= x.last), None) if sheet is not None else None
            col_style = col.style if col is not None else None
            if row_style is not None:
                style_index, own_source = row_style, Source(kind="row", parts=(str(r + 1),))
            elif col_style is not None:
                style_index, own_source = col_style, Source(kind="column", parts=(col_name(c + 1),))
            else:
                style_index, own_source = None, _DEFAULT
        mine = self.styles[style_index] if style_index is not None and style_index < len(self.styles) else None
        base = book.styles[style_index] if style_index is not None and style_index < len(book.styles) else None
        named_name = base.named if base is not None and base.named != "Normal" else None
        named = self.named.get(named_name) if named_name is not None else None
        layer: list[tuple[Raw, Source]] = []
        for key in KEYS:
            normal = self.normal.get(key, NOTHING)
            v = mine.get(key) if mine is not None else None
            nv = named.get(key) if named is not None else None
            if v is None:
                layer.append((normal, _DEFAULT))
            elif v == normal and (nv is None or nv == v):
                layer.append((v, _DEFAULT))
            elif nv is not None and nv == v:
                layer.append((v, Source(kind="style", parts=(named_name or "",))))
            else:
                layer.append((v, own_source))
        return layer

    def _tables_layer(self, layer: list[tuple[Raw, Source]], s: int, r: int, c: int) -> None:
        if not self.with_tables or s >= len(self.tables):
            return
        for t, style in self.tables[s]:
            if not t.contains(r, c) or style is None:
                continue
            style_name, elements = style
            size_of: dict[str, int] = {}
            for x in elements:
                size_of.setdefault(x.kind, x.size)
            for kind in ORDER:
                e = next((x for x in elements if x.kind == kind), None)
                region = t.region(kind, size_of, r, c) if e is not None else None
                if e is None or region is None:
                    continue
                p = element_for_cell(e.look, region, r, c)
                for k, key in enumerate(KEYS):
                    v = p.get(key)
                    if v is not None and layer[k][1].kind in ("default", "table"):
                        layer[k] = (v, Source(kind="table", parts=(t.name, style_name, kind)))

    def _cell_number(self, s: int, text_: str) -> float | None:
        book = self.book
        prefix, bang, at = text_.rpartition("!")
        sheet = s
        if bang:
            name = prefix.strip("'").replace("''", "'")
            found = next((k for k, x in enumerate(book.sheets) if _ascii_lower(x.name) == _ascii_lower(name)), None)
            if found is None:
                return None
            sheet = found
        ref = parse_cell_ref(at.replace("$", ""))
        if ref is None or ref.row == 0 or ref.col == 0:
            return None
        i = self.index.get((sheet, ref.row - 1, ref.col - 1))
        if i is None or book.cells.kind[i] != KIND_NUMBER:
            return None
        return book.cells.num[i]

    def _range_mark(self, s: int, k: int, rule: Rule, value: Value) -> Mark:
        got = self.ranges.get((s, k))
        if got is None:
            xs = sorted(numbers(self.book, rule))
            c = self.book.cells
            every = [
                value_of(self.book, i)
                for i in range(len(c.row))
                if c.sheet[i] == rule.sheet and rule.covers(c.row[i], c.col[i])
            ]
            got = (xs, every)
            self.ranges[(s, k)] = got
        return range_rule(rule, value, got[0], got[1], colors=self.colors, cell=lambda t: self._cell_number(s, t))

    def _resolve(self, s: int, r: int, c: int) -> Look:
        layer = self._format_layer(s, r, c)
        self._tables_layer(layer, s, r, c)
        n = len(KEYS)
        certain = [True] * n
        set_by_cf = [False] * n
        undecided: list[tuple[str, str]] = []
        data_bar: DataBar | None = None
        icon: Icon | None = None
        all_uncertain = False
        i = self.index.get((s, r, c))
        value = BLANK if i is None else value_of(self.book, i)
        sheet_rules = self.rules[s] if self.with_conditional and s < len(self.rules) else []

        def apply(p: Partial, source: Source, *, sure: bool) -> None:
            for j, key in enumerate(KEYS):
                v = p.get(key)
                if v is None or set_by_cf[j]:
                    continue
                if sure:
                    layer[j] = (v, source)
                    set_by_cf[j] = True
                    # A rule above that was not decided might have set it.
                    certain[j] = certain[j] and not all_uncertain
                else:
                    certain[j] = False

        for k, rule in enumerate(sheet_rules):
            if not rule.covers(r, c):
                continue
            source = Source(kind="conditional", parts=(rule.sqref, str(rule.priority), rule.kind))
            if rule.by_formula():
                mark = Mark("hit", hit=self.decided.get((s, k, r, c), Hit("unknown", "not decided")))
            else:
                mark = self._range_mark(s, k, rule, value)
            if mark.kind == "hit" and mark.hit is not None:
                if mark.hit.state == "yes":
                    apply(rule.look, source, sure=True)
                    if rule.stop:
                        break
                elif mark.hit.state == "unknown":
                    undecided.append((rule.sqref, mark.hit.why))
                    apply(rule.look, source, sure=False)
                    if rule.stop:
                        all_uncertain = True
            elif mark.kind == "fill" and mark.fill is not None:
                apply({"fill_pattern": text("solid"), "fill_color": color(mark.fill)}, source, sure=True)
            elif mark.kind == "bar":
                if data_bar is None:
                    rgb = self.colors.rgb(mark.color, "000000") if mark.color is not None else None
                    data_bar = DataBar(color=rgb, fraction=mark.fraction, range=rule.sqref)
            elif mark.kind == "icon" and icon is None:
                icon = Icon(icon_set=mark.icon_set, index=mark.index, range=rule.sqref)
        # A pivot table's style is not worked out: what it could set is not certain.
        areas = self.pivots[s] if s < len(self.pivots) else []
        pivot = next((p for p in areas if p.area[0] <= r <= p.area[2] and p.area[1] <= c <= p.area[3]), None)
        if pivot is not None:
            undecided.append((pivot.name, f"pivot table (style {pivot.style or 'none'} not applied)"))
            for j, key in enumerate(KEYS):
                styled = key.startswith(("font_", "fill_", "border_")) or key in (
                    "bold",
                    "italic",
                    "underline",
                    "strike",
                )
                if not set_by_cf[j] and styled:
                    certain[j] = False
        attrs: dict[str, Attr] = {}
        for j, key in enumerate(KEYS):
            raw, source = layer[j]
            spec: str | None = None
            value_: str | float | bool | None
            if raw.kind == "text":
                value_ = raw.text
            elif raw.kind == "number":
                value_ = raw.number
            elif raw.kind == "flag":
                value_ = raw.flag
            elif raw.kind == "color" and raw.color is not None:
                auto = "FFFFFF" if key == "fill_background" else "000000"
                value_ = self.colors.rgb(raw.color, auto)
                spec = spec_text(raw.color)
            else:
                value_ = None
            attrs[key] = Attr(value=value_, source=source, certain=certain[j], spec=spec)
        # No fill: no fill colours, whatever a pattern's colours were.
        if attrs["fill_pattern"].value == "none":
            for key in ("fill_color", "fill_background"):
                attrs[key] = attrs[key].model_copy(update={"value": None})
        return Look(attrs=attrs, data_bar=data_bar, icon=icon, undecided=tuple(undecided))
