# SPDX-License-Identifier: MIT OR Apache-2.0
"""Rows of a sheet moved (`xl_engine::rows`).

Rows inserted or removed, in the whole sheet or in some of its columns, with everything that
names cells following (formulas, names, merged cells, the ranges of filters, validations,
conditional formats, tables), and ranges that follow the last row of a table.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from xlframes.formula import FormulaError, col_name, map_cells, parse, parse_cell_ref, to_text
from xlframes.formula._refs import CellRef
from xlframes.model._rust import eq_ascii
from xlframes.model._sheet import Drawing
from xlframes.xlsx import KIND_BLANK, Book

__all__ = ["end_ranges", "move_rows", "used"]


@dataclass(frozen=True)
class _Span:
    """The cells a reference names: columns and rows 0-based; `single` for one cell."""

    c1: int
    c2: int
    a: int
    z: int
    single: bool


#: The new first and last row of what a reference names, or None to leave it; `_GONE` as the
#: first row for a cell that is no more.
_Rows = Callable[[_Span], tuple[int, int] | None]
_GONE = 2**32 - 1
_NO_CELL = "#REF!"


def _text(r: CellRef, row: int) -> str:
    return f"{'$' if r.abs_col else ''}{col_name(r.col)}{'$' if r.abs_row else ''}{row + 1}"


def _pair(a: str, z: str | None, f: _Rows) -> tuple[str, str | None] | None:
    first = parse_cell_ref(a)
    if first is None:
        return None
    last = first if z is None else parse_cell_ref(z)
    if last is None or last.row < first.row:
        return None
    span = _Span(min(first.col, last.col) - 1, max(first.col, last.col) - 1, first.row - 1, last.row - 1, z is None)
    got = f(span)
    if got is None:
        return None
    if got[0] == _GONE:
        return (_NO_CELL, None)
    return (_text(first, got[0]), None if z is None else _text(last, got[1]))


def _list(text: str, f: _Rows) -> str:
    """A list of cells and ranges (`A1 C3:D9`); a cell that is no more is left out."""

    def one(t: str) -> str:
        a, sep, z = t.partition(":")
        got = _pair(a, z if sep else None, f)
        if got is None:
            return t
        return got[0] if got[1] is None else f"{got[0]}:{got[1]}"

    return " ".join(x for x in (one(t) for t in text.split(" ")) if x != _NO_CELL)


def _refs(xml: str, f: _Rows) -> str:
    """The `ref` attributes of a piece of XML (a table, a filter)."""
    out: list[str] = []
    rest = xml
    while (k := rest.find(' ref="')) >= 0:
        head, tail = rest[: k + 6], rest[k + 6 :]
        end = tail.find('"')
        end = len(tail) if end < 0 else end
        out.extend((head, _list(tail[:end], f)))
        rest = tail[end:]
    return "".join(out) + rest


def _rewrite(book: Book, sheet: int, skip: Callable[[int, int], bool], f: _Rows) -> None:
    """Everything that names cells of a sheet, with `f` applied (not the formulas of cells `skip` says yes to)."""
    name = book.sheets[sheet].name

    def formula(text: str, *, own: bool) -> str | None:
        try:
            e = parse(text)
        except FormulaError:
            return None

        def here(prefix: str | None) -> bool:
            return own if prefix is None else eq_ascii(prefix.rstrip("!").strip("'").replace("''", "'"), name)

        new = to_text(map_cells(e, lambda prefix, a, z: _pair(a, z, f) if here(prefix) else None))
        return new if new != text else None

    c = book.cells
    for i in range(len(c)):
        own = c.sheet[i] == sheet
        if own and skip(c.row[i], c.col[i]):
            continue
        t = c.formula[i]
        if t is not None and (own or "!" in t):
            new = formula(t, own=own)
            if new is not None:
                c.formula[i] = new
        r = c.array_ref[i]
        if own and r is not None:
            c.array_ref[i] = _list(r, f)
    names = book.defined_names
    for k, n in enumerate(names):
        new = formula(n.value, own=n.local_sheet == sheet)
        if new is not None:
            names[k] = n.model_copy(update={"value": new})
    s = book.sheets[sheet]
    s.auto_filter = None if s.auto_filter is None else _list(s.auto_filter, f)
    s.validations = [
        v.model_copy(update={"attrs": tuple((k, _list(x, f) if k == "sqref" else x) for k, x in v.attrs)})
        for v in s.validations
    ]
    s.hyperlinks = [h.model_copy(update={"cell": _list(h.cell, f)}) for h in s.hyperlinks]
    s.cond_formats = [x.model_copy(update={"sqref": _list(x.sqref, f)}) for x in s.cond_formats]
    s.comments = [x.model_copy(update={"cell": _list(x.cell, f)}) for x in s.comments]
    # What was on a cell that is no more goes with it.
    s.validations = [v for v in s.validations if not any(k == "sqref" and not x for k, x in v.attrs)]
    s.hyperlinks = [h for h in s.hyperlinks if h.cell]
    s.cond_formats = [x for x in s.cond_formats if x.sqref]
    s.comments = [x for x in s.comments if x.cell]
    s.tables = [_refs(xml, f) for xml in s.tables]
    s.extra = [(e, _refs(xml, f) if e == "autoFilter" else xml) for e, xml in s.extra]


_CELL_COLUMNS = ("sheet", "row", "col", "kind", "num", "text", "formula", "style", "float_text", "array_ref", "rich",
                 "iso")  # fmt: skip


def move_rows(book: Book, sheet: int, cols: tuple[int, int] | None, from_: int, by: int) -> None:
    """Move the rows of a sheet from the row `from_` on by `by` rows: down (`by` empty rows come in) or up.

    Up, the rows before `from_` go (they should be empty). With `cols`, only what lies within
    these columns moves, as when cells are inserted in Excel; else the whole rows do, with
    their heights and what is drawn on them.
    """
    if by == 0:
        return
    gone = range(max(from_ + min(by, 0), 0), from_)

    def within(c1: int, c2: int) -> bool:
        return cols is None or (cols[0] <= c1 and c2 <= cols[1])

    def place(r: int, *, end: bool) -> int:
        # Where a row is afterwards. Of a range that reaches into the rows that go, what is
        # left; a single cell there is no more (`#REF!`, as in Excel).
        if r in gone:
            return max(gone.start - 1, 0) if end else gone.start
        return r + by if r >= from_ else r

    def rows(s: _Span) -> tuple[int, int] | None:
        if not within(s.c1, s.c2):
            return None
        lost = s.a in gone if s.single else (s.a in gone and s.z in gone)
        if lost:
            return (_GONE, _GONE)
        return (place(s.a, end=False), max(place(s.z, end=True), place(s.a, end=False)))

    _rewrite(book, sheet, lambda _r, _c: False, rows)
    c = book.cells
    if gone:
        keep = [not (c.sheet[i] == sheet and within(c.col[i], c.col[i]) and c.row[i] in gone) for i in range(len(c))]
        for field in _CELL_COLUMNS:
            values: list[object] = getattr(c, field)
            values[:] = [v for v, k in zip(values, keep, strict=True) if k]
    for i in range(len(c)):
        if c.sheet[i] == sheet and within(c.col[i], c.col[i]):
            c.row[i] = place(c.row[i], end=False)
    s = book.sheets[sheet]
    s.merges = [m for m in s.merges if not (within(m[1], m[3]) and m[0] in gone)]
    s.merges = [
        (place(m[0], end=False), m[1], place(m[2], end=True), m[3]) if within(m[1], m[3]) else m for m in s.merges
    ]
    if cols is None:
        s.rows = [r.model_copy(update={"row": place(r.row, end=False)}) for r in s.rows if r.row not in gone]
        # Rows that come in are as the row above them.
        above = next((r for r in s.rows if by > 0 and r.row + 1 == from_), None)
        if above is not None:
            s.rows.extend(above.model_copy(update={"row": row}) for row in range(from_, from_ + by))
            s.rows.sort(key=lambda r: r.row)
        moved: list[Drawing] = []
        for d in s.drawings:
            a = d.anchor
            start = (a.start[0], a.start[1], place(a.start[2], end=False), a.start[3])
            end = None if a.end is None else (a.end[0], a.end[1], place(a.end[2], end=False), a.end[3])
            moved.append(d.model_copy(update={"anchor": a.model_copy(update={"start": start, "end": end})}))
        s.drawings = moved


def end_ranges(book: Book, sheet: int, cols: tuple[int, int], first: int, old: int, new: int) -> None:  # noqa: PLR0913, PLR0917 - as in Rust
    """Ranges that end at the row `old` of columns `cols` and begin above it (or at `first`) end at `new`.

    What reads the rows of a table follows its length. The formulas in the rows `first` to
    `old` of these columns stay as they are.
    """

    def inside(c1: int, c2: int) -> bool:
        return cols[0] <= c1 and c2 <= cols[1]

    def rows(s: _Span) -> tuple[int, int] | None:
        ok = not s.single and inside(s.c1, s.c2) and s.z == old and (s.a < old or s.a == first)
        return (s.a, new) if ok else None

    _rewrite(book, sheet, lambda row, col: inside(col, col) and first <= row <= old, rows)


def used(book: Book, sheet: int, first: int, last: int | None = None) -> dict[int, list[int]]:
    """The cells of a sheet that hold something (a value or a formula), by row: their columns.

    Rows `first` to `last` (None: to the end of the sheet).
    """
    c = book.cells
    out: dict[int, list[int]] = {}
    for i in range(len(c)):
        if c.sheet[i] != sheet or c.row[i] < first or (last is not None and c.row[i] > last):
            continue
        if c.kind[i] != KIND_BLANK or c.formula[i]:
            out.setdefault(c.row[i], []).append(c.col[i])
    return out
