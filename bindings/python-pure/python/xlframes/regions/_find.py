# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a workbook holds, found for the one who is to move it elsewhere (`xl_engine::regions`).

Tables (columns under a header row), single cells (inputs and results of a model, named by
their labels) and blocks (grids of values without a header):

* Excel's own tables (list objects) are taken as they are.
* The other cells of a sheet are cut into blocks along empty rows and columns. A block whose
  first row is labels and whose columns are each either values or one formula filled down is
  a table; a grid of plain values without labels is a block; anything else is a group of
  single cells, each named by the defined name that points at it, else by the label left of
  it, else by the label above it.
* A column may have exceptions: rows that are not as the column is. A column is one formula
  filled down where that formula is in at least two rows and in two thirds of them; the other
  rows are its exceptions. A column is values where two thirds of its rows are; the rows with
  a formula are its exceptions. In a table of Excel's own a column that is neither is values,
  with every formula an exception.

The logic of a calculated column or cell is given twice: as the formula of the file, and as
that formula with its references written as Excel writes structured references
(`[@qty]*[@price]`, `SUM(Sales[amount])`, `Rate`).
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import replace

import polars as pl

from xlframes.formula import (
    Binary,
    BinaryOp,
    Expr,
    FormulaError,
    Name,
    Ref,
    RefKind,
    Structured,
    col_name,
    parse,
    parse_cell_ref,
    rebuilt,
    relative_form,
    shifted,
    to_text,
    unspaced,
)
from xlframes.frame._typed import Area, cell_index, frame_of
from xlframes.model import parse_u32
from xlframes.model._rust import eq_ascii
from xlframes.xlsx import KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book

from ._model import Known, NamedCell, Region, RegionColumn, RegionError, RegionKind, RowException
from ._text import debug, debug_list, is_alphabetic, is_alphanumeric, trim

__all__ = [
    "CellIndex", "area_of", "dtype_name", "moment_dtype", "region_frame", "regions", "regions_like", "unstructured",
    "written_cells", "written_name",
]  # fmt: skip

#: The cells of a workbook by place (sheet, row, column).
CellIndex = dict[tuple[int, int, int], int]
_VALUES = (KIND_NUMBER, KIND_BOOL, KIND_ERROR)
_MOMENTS = ("Date", "Datetime", "Time", "Duration")


def dtype_name(s: pl.Series) -> str:
    """The name of the Polars type of a column as the Rust engine gives it (`Int64`, `Datetime`, `Null`)."""
    return s.dtype.base_type().__name__


def _attr(xml: str, name: str) -> str | None:
    end = xml.find(">")
    if end < 0:
        return None
    head = xml[:end]
    at = head.find(f' {name}="')
    if at < 0:
        return None
    at += len(name) + 3
    stop = head.find('"', at)
    return None if stop < 0 else head[at:stop]


def _parse_range(text: str) -> tuple[int, int, int, int] | None:
    a, sep, b = text.partition(":")
    ra, rb = parse_cell_ref(a), parse_cell_ref(b if sep else a)
    if ra is None or rb is None:
        return None
    return (ra.row - 1, ra.col - 1, rb.row - 1, rb.col - 1)


class _Finder:
    def __init__(self, book: Book, at: CellIndex) -> None:
        self.book = book
        self.at = at

    def text_at(self, s: int, r: int, c: int) -> str | None:
        i = self.at.get((s, r, c))
        if i is None:
            return None
        cells = self.book.cells
        if cells.kind[i] != KIND_TEXT or cells.formula[i] is not None:
            return None
        t = cells.text[i] or ""
        return t if trim(t) else None

    def formula_at(self, s: int, r: int, c: int) -> str | None:
        i = self.at.get((s, r, c))
        f = None if i is None else self.book.cells.formula[i]
        return f or None

    def is_value(self, s: int, r: int, c: int) -> bool:
        """The cell is a value of a model: a formula, or something that is not a label."""
        if self.formula_at(s, r, c) is not None:
            return True
        i = self.at.get((s, r, c))
        return i is not None and self.book.cells.kind[i] in _VALUES

    def filled(
        self, s: int, c: int, rows: tuple[int, int], *, any_: bool
    ) -> tuple[str | None, list[RowException]] | None:
        """One formula filled down (as that of the first row), or values, and the rows not so; None for neither."""

        def form(f: str, r: int) -> str:
            try:
                return relative_form(parse(f), r + 1, c + 1)
            except FormulaError:
                return f

        span = range(rows[0], rows[1] + 1)
        forms: list[str | None] = []
        for r in span:
            f = self.formula_at(s, r, c)
            forms.append(None if f is None else form(f, r))
        n = len(forms)
        if all(f == forms[0] for f in forms):
            return (self.formula_at(s, rows[0], c), [])

        def exception(r: int) -> RowException:
            return RowException(row=r, formula=self.formula_at(s, r, c))

        # The formula most rows have (the upper one of two as frequent).
        counts: dict[str, list[int]] = {}
        for k, f in enumerate(forms):
            if f is not None:
                counts.setdefault(f, [0, k])[0] += 1
        values = sum(1 for f in forms if f is None)
        # (Not all rows are alike, so one has a formula.)
        main, (count, at) = max(counts.items(), key=lambda x: (x[1][0], -x[1][1]))
        if count >= 2 and count * 3 >= n * 2:
            # As it would be in the first row; a reference that leaves the sheet there cannot be written.
            text = self.formula_at(s, rows[0] + at, c) or ""
            if at == 0:
                first = text
            else:
                try:
                    first = to_text(shifted(parse(text), -at, 0))
                except FormulaError:
                    return None
            if at > 0 and ("#REF!" in first or form(first, rows[0]) != main):
                return None
            return (first, [exception(r) for r, f in zip(span, forms, strict=True) if f != main])
        if any_ or values * 3 >= n * 2:
            return (None, [exception(r) for r, f in zip(span, forms, strict=True) if f is not None])
        return None


def _split(cells: list[tuple[int, int]], axis: int) -> list[list[tuple[int, int]]]:
    lines = sorted({x[axis] for x in cells})
    group_of: dict[int, int] = {}
    count = 0
    prev: int | None = None
    for line in lines:
        if prev is None or prev + 1 != line:
            count += 1
        group_of[line] = count - 1
        prev = line
    groups: list[list[tuple[int, int]]] = [[] for _ in range(count)]
    for x in cells:
        groups[group_of[x[axis]]].append(x)
    return groups


def _cut(cells: list[tuple[int, int]]) -> list[list[tuple[int, int]]]:
    """Cut cells into blocks along empty rows and columns, in turn, until nothing splits."""
    out: list[list[tuple[int, int]]] = []
    stack = [cells]
    while stack:
        part = stack.pop()
        by_rows = _split(part, 0)
        if len(by_rows) > 1:
            stack.extend(reversed(by_rows))
            continue
        by_cols = _split(part, 1)
        if len(by_cols) > 1:
            stack.extend(reversed(by_cols))
            continue
        if part:
            out.append(part)
    return out


class _Names:
    """Names in the order asked for, each unique: a name taken gets `_<n>` appended."""

    def __init__(self, taken: set[str]) -> None:
        self.taken = taken

    def take(self, want: str) -> str:
        base = trim(want) or "region"
        name = base
        n = 1
        while name.lower() in self.taken:
            name = f"{base}_{n}"
            n += 1
        self.taken.add(name.lower())
        return name


def regions(book: Book) -> list[Region]:
    """The regions of a workbook, sheet by sheet, top to bottom."""
    return regions_like(book, [])


def area_of(book: Book, sheet: str, range_: str) -> Area | None:
    """The area a sheet's name and a range (`A2:D6`) name."""
    s = next((k for k, x in enumerate(book.sheets) if x.name == sheet), None)
    got = _parse_range(range_)
    if s is None or got is None:
        return None
    return Area(s, got[0], got[1], got[2], got[3])


def _defined(book: Book) -> dict[tuple[int, int, int], str]:
    """A defined name that points at one cell names that cell."""
    out: dict[tuple[int, int, int], str] = {}
    for d in book.defined_names:
        if d.hidden:
            continue
        sheet, bang, cell = d.value.lstrip("=").rpartition("!")
        if not bang:
            continue
        sheet = sheet.strip("'").replace("''", "'")
        s = next((k for k, x in enumerate(book.sheets) if eq_ascii(x.name, sheet)), None)
        r = parse_cell_ref(cell)
        if s is None or r is None:
            continue
        out.setdefault((s, r.row - 1, r.col - 1), d.name)
    return out


def regions_like(book: Book, known: Sequence[Known]) -> list[Region]:
    """The regions of a workbook of which some are known (see `regions`), so that they stay what they are.

    A region found where a known one of its kind begins (sheet, first row, first column) has
    its name. A table found where a known one begins, with its columns, and ending where that
    ends or a row below (a row of totals), is that table.
    """
    tables = [k.area for k in known if k.kind == "table"]
    c = book.cells
    f = _Finder(book, cell_index(book))
    # The names of the known are theirs: a region found anew gets another.
    names = _Names({k.name.lower() for k in known})
    given: set[int] = set()

    def name_of(kind: RegionKind, area: Area, want: str) -> str:
        for i, k in enumerate(known):
            same = k.kind == kind and (k.area.sheet, k.area.first_row, k.area.first_col) == (
                area.sheet, area.first_row, area.first_col,
            )  # fmt: skip
            if same and i not in given:
                given.add(i)
                return k.name
        return names.take(want)

    out: list[Region] = []
    defined = _defined(book)
    for s, sheet in enumerate(book.sheets):
        taken: list[tuple[int, int, int, int]] = []
        # Excel's own tables.
        for xml in sheet.tables:
            ref = _attr(xml, "ref")
            got = None if ref is None else _parse_range(ref)
            if got is None:
                continue
            r0, c0, r1, c1 = got
            header = _attr(xml, "headerRowCount") != "0"
            count = _attr(xml, "totalsRowCount")
            totals = (None if count is None else parse_u32(count)) or 0
            taken.append(got)
            area = Area(s, r0, c0, max(r1 - totals, 0, r0), c1)
            want = _attr(xml, "displayName")
            want = _attr(xml, "name") if want is None else want
            want = sheet.name if want is None else want
            out.append(_table_region(f, name_of("table", area, want), area, int(header), "excel table"))
        # The rest, cut into blocks.
        free = [
            (c.row[i], c.col[i])
            for i in range(len(c))
            if c.sheet[i] == s
            and (c.formula[i] or c.kind[i] in _VALUES or f.text_at(s, c.row[i], c.col[i]) is not None)
            and not any(t[0] <= c.row[i] <= t[2] and t[1] <= c.col[i] <= t[3] for t in taken)
        ]
        blocks = _cut(free)
        blocks.sort(key=lambda b: (min(x[0] for x in b), min(x[1] for x in b)))
        found: list[Region] = []
        for block in blocks:
            found.extend(_block_regions(f, defined, tables, s, block))
        # Names: the title, else the sheet's name; several of a sheet are numbered by `take`.
        out.extend(r.model_copy(update={"name": name_of(r.kind, r.area, r.name)}) for r in found)
    lookup = _Lookup(out, book)
    done: list[Region] = []
    for region in out:
        data = region.data_rows()
        columns = region.columns
        if data is not None:
            first = data[0]
            columns = tuple(
                col.model_copy(
                    update={
                        "logic": None if col.formula is None else _structured(col.formula, lookup, region, first, book),
                        "exceptions": tuple(
                            e.model_copy(
                                update={
                                    "logic": None
                                    if e.formula is None
                                    else _structured(e.formula, lookup, region, e.row, book)
                                }
                            )
                            for e in col.exceptions
                        ),
                    }
                )
                for col in columns
            )
        cells = tuple(
            cell.model_copy(
                update={
                    "logic": None if cell.formula is None else _structured(cell.formula, lookup, region, cell.row, book)
                }
            )
            for cell in region.cells
        )
        done.append(region.model_copy(update={"columns": columns, "cells": cells}))
    return done


def _block_regions(
    f: _Finder,
    defined: dict[tuple[int, int, int], str],
    tables: list[Area],
    s: int,
    block: list[tuple[int, int]],
) -> list[Region]:
    """The regions one block of a sheet is: a table (and its totals), a block, or single cells."""
    sheet = f.book.sheets[s]
    places = set(block)
    r0, r1 = min(x[0] for x in block), max(x[0] for x in block)
    c0, c1 = min(x[1] for x in block), max(x[1] for x in block)
    columns = range(c0, c1 + 1)
    # Rows of a title above: a single text cell in a block wider than it.
    top = r0
    title: str | None = None
    width = c1 - c0 + 1

    def named_in(r: int) -> int:
        return sum(1 for col in columns if f.text_at(s, r, col) is not None)

    def labels(r: int) -> bool:
        # A row of labels and nothing else; some columns may be unnamed, as long as at least
        # two and at least half of them have a name.
        if any(f.is_value(s, r, col) for col in columns):
            return False
        n = named_in(r)
        return n == width or (n >= 2 and n * 2 >= width)

    def group(r: int, col: int) -> bool:
        # A single label that stands over some of the columns of a header row below it
        # (merged over them, or not at the left) is a group of the header, not a title.
        merged = any(m[0] <= r <= m[2] and m[1] <= col <= m[3] and m[3] > m[1] and m[3] - m[1] + 1 < width
                     for m in sheet.merges)  # fmt: skip
        return r < r1 and labels(r + 1) and f.text_at(s, r + 1, col) is not None and (merged or col > c0)

    while top < r1 and c1 > c0:
        row = [col for col in columns if (s, top, col) in f.at and (top, col) in places]
        if len(row) == 1 and f.text_at(s, top, row[0]) is not None and not group(top, row[0]):
            title = title if title is not None else f.text_at(s, top, row[0])
            top += 1
        else:
            break
    area = Area(s, top, c0, r1, c1)
    # Groups above a header row: labels only, fewer than a header row has.
    groups = (
        not labels(top)
        and r1 >= top + 3
        and named_in(top) >= 1
        and all(not f.is_value(s, top, col) for col in columns)
        and labels(top + 1)
    )
    header = labels(top) or groups
    # A second header row: labels only, and under at least two of them the column holds values
    # and no text (so that it is not the first row of the data).
    labels_below = sum(1 for col in columns if f.text_at(s, top + 1, col) is not None)
    over_values = sum(
        1
        for col in columns
        if f.text_at(s, top + 1, col) is not None
        and r1 >= top + 3
        and any(f.is_value(s, r, col) for r in range(top + 2, r1 + 1))
        and all(f.text_at(s, r, col) is None for r in range(top + 2, r1))
    )
    two = groups or (
        header
        and r1 >= top + 3
        and all(not f.is_value(s, top + 1, col) for col in columns)
        and labels_below * 2 >= width
        and over_values >= 2
    )
    h = 1 + int(two)

    def fit(last: int, *, any_: bool) -> list[list[RowException]] | None:
        # (`any_`: of a table known to be here, a column is what most of its rows are.)
        out: list[list[RowException]] = []
        for col in columns:
            got = f.filled(s, col, (top + h, last), any_=any_)
            if got is None:
                return None
            out.append(got[1])
        return out

    def any_value(first: int, last: int) -> bool:
        return any(f.is_value(s, r, col) for r in range(first, last + 1) for col in columns)

    wanted = title if title is not None else sheet.name
    # A table known to begin here ends where it is known to: with the block, or a row above
    # its end (a row of totals below it).
    known = next(
        (a.last_row for a in tables
         if header and (a.sheet, a.first_row, a.first_col, a.last_col) == (s, top, c0, c1) and a.last_row >= top + h),
        None,
    )  # fmt: skip
    if known == r1:
        full, short = fit(r1, any_=True), None
    elif known is not None and known + 1 == r1:
        full, short = None, fit(known, any_=True)
    else:
        full = fit(r1, any_=False) if header and r1 >= top + h + 1 else None
        short = fit(r1 - 1, any_=False) if header and r1 >= top + h + 2 else None

    def last_apart(columns_: list[list[RowException]]) -> bool:
        # The last row is one of its own (totals) where every value of it would be an exception.
        values = [
            bool(e) and e[-1].row == r1 for col, e in zip(columns, columns_, strict=True) if f.is_value(s, r1, col)
        ]
        return bool(values) and all(values)

    if full is not None and (short is None or not last_apart(full)):
        return [_table_region(f, wanted, area, h, "detected")]
    if short is not None:
        # A last row of its own (totals) below a table.
        table = _table_region(f, wanted, replace(area, last_row=r1 - 1), h, "detected")
        heads = {col.col: col.name for col in table.columns}
        if not any_value(r1, r1):
            return [table]
        return [table, _cells_region(f, defined, f"{wanted} totals", replace(area, first_row=r1), heads)]
    if (
        r1 > r0
        and c1 > c0
        and len(block) == (r1 - r0 + 1) * (c1 - c0 + 1)
        and all(f.is_value(s, r, col) and f.formula_at(s, r, col) is None for r, col in block)
    ):
        region = _table_region(f, wanted, replace(area, first_row=r0), 0, "detected")
        return [region.model_copy(update={"kind": "block"})]
    if any_value(r0, r1):
        return [_cells_region(f, defined, wanted, replace(area, first_row=r0), None)]
    return []


def _one(book: Book, at: CellIndex, sheet: int, row: int, col: int) -> pl.Series:
    """A cell on its own as a column of one value."""
    return frame_of(book, Area(sheet, row, col, row, col), 0, at).to_series(0)


def moment_dtype(book: Book, at: CellIndex, sheet: int, row: int, col: int) -> str | None:
    """`Date`, `Datetime`, `Time` or `Duration` where a cell on its own is one of them."""
    d = dtype_name(_one(book, at, sheet, row, col))
    return d if d in _MOMENTS else None


def _table_region(f: _Finder, name: str, area: Area, header_rows: int, source: str) -> Region:
    typed = frame_of(f.book, area, header_rows, f.at)
    rows = (area.first_row + header_rows, area.last_row)
    columns: list[RegionColumn] = []
    for col, series in zip(range(area.first_col, area.last_col + 1), typed.iter_columns(), strict=False):
        got = f.filled(area.sheet, col, rows, any_=True) if rows[0] <= rows[1] else None
        formula, exceptions = (None, []) if got is None else got
        dtype = dtype_name(series)
        if dtype == "String":
            exceptions = [
                e
                if e.formula is None
                else e.model_copy(update={"dtype": moment_dtype(f.book, f.at, area.sheet, e.row, col)})
                for e in exceptions
            ]
        columns.append(
            RegionColumn(name=series.name, col=col, dtype=dtype, formula=formula, exceptions=tuple(exceptions))
        )
    return Region(
        name=name, kind="table", area=area, has_header=header_rows > 0, header_rows=header_rows, source=source,
        columns=tuple(columns),
    )  # fmt: skip


def _label(t: str) -> str:
    return trim(t).rstrip(":")


def _cells_region(
    f: _Finder, defined: dict[tuple[int, int, int], str], name: str, area: Area, heads: dict[int, str] | None
) -> Region:
    """The values of an area as single cells; `heads`: the names of the columns of the table above."""
    s = area.sheet
    cells: list[NamedCell] = []
    labels: list[tuple[str | None, str | None]] = []
    for r in range(area.first_row, area.last_row + 1):
        for col in range(area.first_col, area.last_col + 1):
            if not f.is_value(s, r, col):
                continue
            left = next(
                (t for x in range(col - 1, area.first_col - 1, -1) if (t := f.text_at(s, r, x)) is not None), None
            )
            head = None if heads is None else heads.get(col)
            above = head if head is not None and not head.startswith("column_") else None
            if above is None:
                above = next(
                    (t for x in range(r - 1, area.first_row - 1, -1) if (t := f.text_at(s, x, col)) is not None), None
                )
            dtype = dtype_name(_one(f.book, f.at, s, r, col))
            cells.append(NamedCell(name="", row=r, col=col, dtype=dtype, formula=f.formula_at(s, r, col)))
            labels.append((None if left is None else _label(left), None if above is None else _label(above)))
    # The label to the left names the cell; where it names several, the label above is added.
    names = _Names(set())
    named: list[NamedCell] = []
    for k, cell in enumerate(cells):
        left, above = labels[k]
        shared = (
            left is not None
            and sum(1 for lab, other in zip(labels, cells, strict=True) if lab[0] == left and other.row == cell.row) > 1
        )
        want = defined.get((s, cell.row, cell.col))
        if want is None:
            if left is not None and above is not None and shared:
                want = f"{left} {above}"
            elif left is not None:
                want = left
            elif above is not None:
                want = above
            else:
                want = f"{col_name(cell.col + 1)}{cell.row + 1}"
        named.append(cell.model_copy(update={"name": names.take(want)}))
    return Region(
        name=name, kind="cells", area=area, has_header=False, header_rows=0, source="detected", cells=tuple(named)
    )


class _Lookup:
    """Where the cells of regions lie, to write references to them by name."""

    def __init__(self, regions: Sequence[Region], book: Book) -> None:
        #: (sheet, column) -> (region index, column name, first data row, last data row).
        self.columns: dict[tuple[int, int], list[tuple[int, str, int, int]]] = {}
        self.tables = [r.name for r in regions]
        for k, r in enumerate(regions):
            data = r.data_rows()
            if r.kind == "table" and data is not None:
                for col in r.columns:
                    self.columns.setdefault((r.area.sheet, col.col), []).append((k, col.name, data[0], data[1]))
        #: The cells that can be written by name, each with that spelling.
        self.cells = {(s, r, c): name for s, r, c, name in written_cells(regions, book)}


def written_name(name: str) -> str:
    """The name of a cell as written in logic: itself if plain, else with `_` for other signs (`Tax_rate`)."""
    if _plain_name(name):
        return name
    out: list[str] = []
    for ch in trim(name):
        if is_alphanumeric(ch) or ch == ".":
            out.append(ch)
        elif out and out[-1] != "_":
            out.append("_")
    text = "".join(out).rstrip("_")
    return text if text and is_alphabetic(text[0]) else f"_{text}"


def written_cells(regions: Sequence[Region], book: Book) -> list[tuple[int, int, int, str]]:
    """The cells of all regions that can be written by name: (sheet, row, column, spelling).

    A spelling that would stand for two cells, a table or a defined name is left out (such a
    cell is written by its address).
    """
    cells = [(r.area.sheet, c.row, c.col, written_name(c.name)) for r in regions for c in r.cells]
    count: dict[str, int] = {}
    for x in cells:
        key = x[3].lower()
        count[key] = count.get(key, 0) + 1

    def taken(n: str) -> bool:
        return any(r.kind == "table" and eq_ascii(r.name, n) for r in regions) or any(
            eq_ascii(d.name, n) for d in book.defined_names
        )

    return [x for x in cells if _plain_name(x[3]) and count[x[3].lower()] == 1 and not taken(x[3])]


def _plain_name(n: str) -> bool:
    """A name as Excel accepts it without quoting: letters, digits, `_` and `.`, not a cell."""
    return (
        bool(n)
        and (is_alphabetic(n[0]) or n[0] == "_")
        and all(is_alphanumeric(ch) or ch in "_." for ch in n[1:])
        and parse_cell_ref(n) is None
    )


def _column_spec(name: str) -> str:
    # In a structured reference `[`, `]`, `#` and `'` are escaped by an apostrophe.
    return "".join(f"'{ch}" if ch in "[]#'" else ch for ch in name)


def _sheet_of(book: Book, home: Region, prefix: str | None) -> int | None:
    if prefix is None:
        return home.area.sheet
    n = prefix.rstrip("!").strip("'").replace("''", "'")
    return next((k for k, x in enumerate(book.sheets) if eq_ascii(x.name, n)), None)


def _structured(formula: str, lookup: _Lookup, home: Region, row: int, book: Book) -> str | None:
    """A formula of a cell (`row` 0-based) of `home` with its references written by name; None if not parsed."""
    try:
        e = parse(formula)
    except FormulaError:
        return None

    def whole_columns(x: Binary) -> Expr:
        lhs, rhs = unspaced(x.lhs), unspaced(x.rhs)
        if not (
            isinstance(lhs, Ref)
            and lhs.ref_kind is RefKind.CELL
            and isinstance(rhs, Ref)
            and rhs.ref_kind is RefKind.CELL
        ):
            return x
        s = _sheet_of(book, home, lhs.prefix)
        a, z = parse_cell_ref(lhs.text), parse_cell_ref(rhs.text)
        if s is None or rhs.prefix is not None or a is None or z is None:
            return x
        first, last = lookup.columns.get((s, a.col - 1)), lookup.columns.get((s, z.col - 1))
        if first is None or last is None:
            return x
        for k, name, r0, r1 in first:
            end = next((y[1] for y in last if y[0] == k), None)
            if end is None or a.row - 1 != r0 or z.row - 1 != r1:
                continue
            table = lookup.tables[k]
            if not _plain_name(table):
                continue
            spec = f"[{_column_spec(name)}]" if name == end else f"[[{_column_spec(name)}]:[{_column_spec(end)}]]"
            return Structured(table=table, spec=spec)
        return x

    def cell(x: Ref) -> Expr:
        s, r = _sheet_of(book, home, x.prefix), parse_cell_ref(x.text)
        if s is None or r is None:
            return x
        # A column of the own row of the own table.
        if s == home.area.sheet and r.row - 1 == row and not r.abs_row and home.kind == "table":
            col = next((c for c in home.columns if c.col == r.col - 1), None)
            if col is not None:
                spec = col.name if _plain_name(col.name) else f"[{_column_spec(col.name)}]"
                return Structured(table=None, spec=f"[@{spec}]")
        name = lookup.cells.get((s, r.row - 1, r.col - 1))
        return x if name is None else Name(prefix=None, text=name)

    def go(x: Expr) -> Expr | None:
        if isinstance(x, Binary) and x.op is BinaryOp.RANGE:
            return whole_columns(x)
        if isinstance(x, Ref) and x.ref_kind is RefKind.CELL:
            return cell(x)
        return None

    return to_text(rebuilt(e, go))


def unstructured(logic: str, regions: Sequence[Region], home: Region, row: int, book: Book) -> str:
    """The inverse of the structured form: logic as the formula of the cell (`row` 0-based) of `home`.

    `[@column]`, `Table[column]` (or, in a column of a table, the bare name of a column of it)
    and the names of single cells are written in A1 notation. Names that are neither a table
    nor a named cell stay as they are (defined names). Raises `RegionError` with the reason.
    """
    text = trim(logic).lstrip("=")
    try:
        e = parse(text)
    except FormulaError as err:
        raise RegionError(
            f"the formula {debug(logic)} is not understood (at character {err.pos + 1}: {err.message})"
        ) from None

    def sheet_prefix(s: int) -> str:
        return "'" + book.sheets[s].name.replace("'", "''") + "'!"

    def strip(s: str) -> str:
        s = trim(s)
        inner = s[1:-1] if len(s) >= 2 and s.startswith("[") and s.endswith("]") else s
        return inner.replace("''", "\x01").replace("'", "").replace("\x01", "'")

    def column(t: Region, name: str) -> int:
        got = next((c.col for c in t.columns if eq_ascii(c.name, name)), None)
        if got is None:
            have = debug_list(c.name for c in t.columns)
            raise RegionError(f"{debug(t.name)} has no column {debug(name)}; its columns are {have}")
        return got

    def own_row(col: int) -> Ref:
        return Ref(prefix=None, ref_kind=RefKind.CELL, text=f"{col_name(col + 1)}{row + 1}")

    def table_ref(table: str | None, spec: str) -> Expr:
        inner = trim(spec[1:-1] if len(spec) >= 2 and spec.startswith("[") and spec.endswith("]") else spec)
        if inner.startswith("@"):
            if table is not None or home.kind != "table":
                raise RegionError(
                    f"{spec} stands for the own row of a table: it can only be used in a column of that table"
                )
            return own_row(column(home, strip(inner[1:])))
        if table is None:
            raise RegionError(f"{spec} needs the name of its table (Table{spec})")
        t = next((r for r in regions if r.kind == "table" and eq_ascii(r.name, table)), None)
        if t is None:
            have = debug_list(r.name for r in regions if r.kind == "table")
            raise RegionError(f"there is no table {debug(table)}; the tables are {have}")
        data = t.data_rows()
        if data is None:
            raise RegionError(f"the table {debug(table)} has no rows")
        if not inner:
            c0, c1 = t.area.first_col, t.area.last_col
        elif "]:[" in inner:
            a, _, z = inner.partition("]:[")
            c0, c1 = column(t, strip(a.lstrip("["))), column(t, strip(z.rstrip("]")))
        else:
            c0 = c1 = column(t, strip(inner))

        def at(r: int, c: int) -> str:
            return f"${col_name(c + 1)}${r + 1}"

        return Binary(
            op=BinaryOp.RANGE,
            op_text=":",
            lhs=Ref(prefix=sheet_prefix(t.area.sheet), ref_kind=RefKind.CELL, text=at(data[0], min(c0, c1))),
            rhs=Ref(prefix=None, ref_kind=RefKind.CELL, text=at(data[1], max(c0, c1))),
        )

    problem: list[str] = []

    def go(x: Expr) -> Expr | None:
        if isinstance(x, Structured):
            try:
                return table_ref(x.table, x.spec)
            except RegionError as why:
                if not problem:
                    problem.append(str(why))
                return None
        if not isinstance(x, Name) or x.prefix is not None:
            return None
        # In a column of a table, the bare name of one of its columns is that column in the own row.
        if home.kind == "table":
            col = next((c for c in home.columns if eq_ascii(c.name, x.text)), None)
            if col is not None:
                return own_row(col.col)
        if any(eq_ascii(d.name, x.text) for d in book.defined_names):
            return None
        cells = written_cells(regions, book)
        hit = next((c for c in cells if eq_ascii(c[3], x.text)), None)
        if hit is not None:
            return Ref(prefix=sheet_prefix(hit[0]), ref_kind=RefKind.CELL, text=f"${col_name(hit[2] + 1)}${hit[1] + 1}")
        if not problem:
            names = debug_list(c[3] for c in cells[:40])
            more = f" and {len(cells) - 40} more" if len(cells) > 40 else ""
            problem.append(
                f"{debug(x.text)} is neither a named cell nor a defined name. Cells are written by their name with _ "
                f"for spaces and signs; the cells that can be written so are {names}{more}. Any cell can be written "
                "by its address (Sheet!$B$1)."
            )
        return None

    out = rebuilt(e, go)
    if problem:
        raise RegionError(problem[0])
    return to_text(out)


def region_frame(book: Book, region: Region, at: CellIndex | None = None) -> pl.DataFrame:
    """A region as a frame: a table or block as its columns; single cells as one row with a column per cell."""
    at = cell_index(book) if at is None else at
    if region.kind != "cells":
        return frame_of(book, region.area, region.header_rows, at)
    columns = [_one(book, at, region.area.sheet, c.row, c.col).alias(c.name) for c in region.cells]
    return pl.DataFrame(columns)
