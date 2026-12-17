# SPDX-License-Identifier: MIT OR Apache-2.0
"""Frames back into a workbook, and frames compared with what a workbook holds (`xl_engine::apply`).

`write_region` puts a frame into the cells of a region: the values of the columns that are
not calculated, row by row. A row that is an exception of its column stays what it is: a
formula of its own is kept, a plain value in a calculated column is written (where the frame
has one: no value there leaves the cell as it is).

A table may get more or fewer rows, and the sheet stays built as it was: its calculated
columns are filled down; what lies below it moves down or up with it, as when rows are
inserted or removed in Excel; ranges that end at its last row follow its new length. Where
something beside the table goes on across its end, only the columns of the table move,
unless that would tear a row below apart.

`verify` gives the cells of a region whose value in a frame differs from the one in the workbook.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, replace
from typing import Literal

import polars as pl

from xlframes.formula import FormulaError, col_name, parse, shifted, to_text
from xlframes.frame._typed import Area, cell_index, frame_of
from xlframes.model import IsoDate, is_date_format
from xlframes.model._style import Style, rust_display
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book

from ._data import canon
from ._find import CellIndex, dtype_name, region_frame
from ._model import Region, RegionColumn, RegionError
from ._rows import end_ranges, move_rows, used
from ._text import debug, debug_list

__all__ = ["Put", "check_frame", "puts", "verify", "write_region", "write_regions"]

_DAY_MS = 86_400_000


@dataclass(frozen=True)
class Put:
    """The value of a cell to be: blank, a number, a boolean, a text, or a date serial with its number format."""

    kind: Literal["blank", "number", "bool", "text", "moment"]
    num: float = 0.0
    flag: bool = False
    text: str = ""
    fmt: str = ""


_BLANK = Put("blank")


def check_frame(df: pl.DataFrame) -> None:
    """Refuse a frame with a column of a type a cell cannot hold (as the Rust engine reads frames)."""
    for s in df.iter_columns():
        canon(s)


def puts(s: pl.Series, *, date1904: bool) -> list[Put]:
    """The values of a column of a frame as cells."""
    epoch = 24_107.0 if date1904 else 25_569.0

    def serial(days: float) -> float:
        # The 1900 system counts a 29 February 1900: days before March 1900 are one less.
        v = days + epoch
        return v - 1.0 if not date1904 and v < 61.0 else v

    s = canon(s)
    kind = dtype_name(s)
    if kind == "Null":
        return [_BLANK] * len(s)
    if kind == "Boolean":
        return [_BLANK if v is None else Put("bool", flag=bool(v)) for v in s.to_list()]
    if kind == "String":
        return [_BLANK if v is None else Put("text", text=str(v)) for v in s.to_list()]
    if kind in ("Int64", "Float64"):
        values: list[float | None] = s.cast(pl.Float64).to_list()
        return [_BLANK if v is None or not math.isfinite(v) else Put("number", num=v) for v in values]
    physical: list[int | None] = s.to_physical().cast(pl.Int64).to_list()
    out: list[Put] = []
    for v in physical:
        if v is None:
            out.append(_BLANK)
        elif kind == "Date":
            out.append(Put("moment", num=serial(float(v)), fmt="yyyy-mm-dd"))
        elif kind == "Datetime":
            day, rest = divmod(v, _DAY_MS)
            out.append(Put("moment", num=serial(float(day)) + rest / 86_400_000.0, fmt="yyyy-mm-dd hh:mm:ss"))
        elif kind == "Time":
            out.append(Put("moment", num=v / 86_400e9, fmt="hh:mm:ss"))
        else:
            out.append(Put("moment", num=v / 86_400_000.0, fmt="[h]:mm:ss"))
    return out


class _Writer:
    def __init__(self, book: Book) -> None:
        self.book = book
        self.at: CellIndex = cell_index(book)
        #: The rows moved so far: sheet, columns (all if None), from which row, by how many.
        self.moves: list[tuple[int, tuple[int, int] | None, int, int]] = []
        #: Whole rows that came in and may be filled by a table beside: sheet, first, last.
        self.fresh: list[tuple[int, int, int]] = []

    def shift(self, s: int, cols: tuple[int, int] | None, from_: int, by: int) -> None:
        """Move rows (see `move_rows`) and remember it for the regions to come."""
        move_rows(self.book, s, cols, from_, by)
        self.at = cell_index(self.book)
        self.moves.append((s, cols, from_, by))
        self.fresh = [f for f in self.fresh if f[0] != s]
        if cols is None and by > 0:
            self.fresh.append((s, from_, from_ + by - 1))

    def placed(self, region: Region, since: int) -> Region:
        """A region where it lies after the rows moved so far, from the move `since` on."""
        a = region.area
        area, cells, columns = a, list(region.cells), list(region.columns)
        for s, cols, from_, by in self.moves[since:]:
            if s != a.sheet or (cols is not None and not (cols[0] <= a.first_col and a.last_col <= cols[1])):
                continue

            def place(row: int, from_: int = from_, by: int = by) -> int:
                return max(row + by, 0) if row >= from_ else row

            area = replace(area, first_row=place(area.first_row), last_row=place(area.last_row))
            cells = [c.model_copy(update={"row": place(c.row)}) for c in cells]
            columns = [
                c.model_copy(
                    update={"exceptions": tuple(e.model_copy(update={"row": place(e.row)}) for e in c.exceptions)}
                )
                for c in columns
            ]
        return region.model_copy(update={"area": area, "cells": tuple(cells), "columns": tuple(columns)})

    def cell(self, s: int, r: int, col: int, like: int | None) -> int:
        """The cell at a place, made if there is none (with the format of the row `like`)."""
        i = self.at.get((s, r, col))
        if i is not None:
            return i
        c = self.book.cells
        other = None if like is None else self.at.get((s, like, col))
        c.push(s, r, col, KIND_BLANK, 0.0, None, None, 0 if other is None else c.style[other])
        i = len(c) - 1
        self.at[(s, r, col)] = i
        return i

    def put(self, i: int, value: Put) -> None:
        c, styles = self.book.cells, self.book.styles
        style: int | None = None
        if value.kind == "moment":
            st = styles[c.style[i]] if c.style[i] < len(styles) else Style()
            if not is_date_format(st.num_format):
                st = st.model_copy(update={"num_format": value.fmt})
                style = next((k for k, x in enumerate(styles) if x == st), None)
                if style is None:
                    styles.append(st)
                    style = len(styles) - 1
        kind, num, text = {
            "blank": (KIND_BLANK, 0.0, None),
            "number": (KIND_NUMBER, value.num, None),
            "moment": (KIND_NUMBER, value.num, None),
            "bool": (KIND_BOOL, 1.0 if value.flag else 0.0, None),
            "text": (KIND_TEXT, 0.0, value.text),
        }[value.kind]
        c.kind[i], c.num[i], c.text[i] = kind, num, text
        c.formula[i] = c.array_ref[i] = c.rich[i] = None
        c.iso[i] = IsoDate.NO.value
        c.float_text[i] = False
        if style is not None:
            c.style[i] = style

    def put_formula(self, i: int, formula: str) -> None:
        self.put(i, _BLANK)
        self.book.cells.formula[i] = formula


def _current(book: Book, at: CellIndex, region: Region) -> dict[str, list[Put]]:
    """What the region's frame holds now, by column: to leave alone what does not change."""
    df = region_frame(book, region, at)
    return {s.name: puts(s, date1904=book.date1904) for s in df.iter_columns()}


def write_region(book: Book, region: Region, df: pl.DataFrame) -> Region:
    """Put a frame into the cells of a region; returns the region as it lies afterwards.

    Columns are matched by name; calculated columns and cells keep their formulas (a column of
    the frame with their name is not written). Raises `RegionError`.
    """
    return _write_with(_Writer(book), region, df)


def write_regions(book: Book, items: Sequence[tuple[Region, pl.DataFrame]]) -> list[Region]:
    """`write_region` for several regions of one workbook, in one pass over its cells."""
    w = _Writer(book)
    out: list[tuple[Region, int]] = []
    for region, df in items:
        try:
            after = _write_with(w, region, df)
        except RegionError as why:
            raise RegionError(f"{region.name}: {why}") from None
        out.append((after, len(w.moves)))
    # Where each lies in the end: what was written first may have moved with later rows.
    return [w.placed(region, since) for region, since in out]


def _write_with(w: _Writer, region: Region, df: pl.DataFrame) -> Region:
    region = w.placed(region, 0)
    s = region.area.sheet
    date1904 = w.book.date1904
    names = set(df.columns)
    if region.kind == "cells":
        if df.height != 1:
            raise RegionError(
                f"{debug(region.name)} is a group of single cells: its frame has one row, this one has {df.height}"
            )
        now = _current(w.book, w.at, region)
        for cell in region.cells:
            if cell.formula is not None or cell.name not in names:
                continue
            value = puts(df.get_column(cell.name), date1904=date1904)[0]
            got = now.get(cell.name)
            if got and got[0] == value:
                continue
            w.put(w.cell(s, cell.row, cell.col, None), value)
        return region
    first = region.area.first_row + region.header_rows
    old_rows = region.area.last_row + 1 - first
    rows = df.height
    missing = [c.name for c in region.columns if c.formula is None and c.name not in names]
    if missing and rows != old_rows:
        raise RegionError(
            f"the frame for {debug(region.name)} has {rows} rows where the region has {old_rows}, and lacks the "
            f"columns {debug_list(missing)}: with another number of rows every column that is not calculated is needed"
        )
    if region.kind == "block" and rows != old_rows:
        raise RegionError(f"{debug(region.name)} is a block of {old_rows} rows; the frame has {rows}")
    if rows == 0:
        raise RegionError(f"the frame for {debug(region.name)} has no rows: a table keeps at least one")

    # Every column with a row that holds a value: all of them, or exceptions of a calculated column.
    def holds_values(c: RegionColumn) -> bool:
        return c.formula is None or any(e.formula is None for e in c.exceptions)

    values = [
        (c, puts(df.get_column(c.name), date1904=date1904))
        for c in region.columns
        if holds_values(c) and c.name in names
    ]
    now = _current(w.book, w.at, region)
    last, cols = region.area.last_row, (region.area.first_col, region.area.last_col)

    def inside(col: int) -> bool:
        return cols[0] <= col <= cols[1]

    # More rows need room: what lies below the table moves down. Not where rows came in for a
    # table beside this one and are still empty.
    if rows > old_rows:
        more = rows - old_rows
        below = used(w.book, s, last + 1)
        free = not any(r <= last + more and any(inside(x) for x in c) for r, c in below.items())
        came_in = any(f[0] == s and f[1] <= last + 1 and last + more <= f[2] for f in w.fresh)
        if any(inside(x) for c in below.values() for x in c) and not (free and came_in):
            part = _beside(w.book, s, last, cols) and not _tears(below, cols)
            w.shift(s, cols if part else None, last + 1, more)
        end_ranges(w.book, s, cols, first, last, first + rows - 1)
    like = region.area.last_row
    for c, column in values:
        before = now.get(c.name)
        for k, value in enumerate(column):
            row = first + k
            # A row that is calculated keeps its formula (new rows of a calculated column are filled below).
            if k < old_rows:
                e = c.exception(row)
                calculated = c.formula is not None if e is None else e.formula is not None
            else:
                calculated = c.formula is not None
            # What the cell shows already stays as it is.
            if calculated or (k < old_rows and before is not None and k < len(before) and before[k] == value):
                continue
            # No value in a calculated column says nothing: the row keeps the value it has.
            if c.formula is not None and value == _BLANK:
                continue
            w.put(w.cell(s, row, c.col, like), value)
    for c in region.columns:
        if c.formula is None:
            continue
        try:
            tree = parse(c.formula)
        except FormulaError:
            continue
        for k in range(old_rows, rows):
            w.put_formula(w.cell(s, first + k, c.col, like), to_text(shifted(tree, k, 0)))
    # Fewer rows: what is left over is emptied, and what lies below the table moves up: the
    # whole rows where nothing else is in them, else the columns of the table, unless that
    # would tear rows below apart (then the rows stay, empty).
    if rows < old_rows:
        for r in range(first + rows, last + 1):
            for col in range(cols[0], cols[1] + 1):
                i = w.at.get((s, r, col))
                if i is not None:
                    w.put(i, _BLANK)
        end_ranges(w.book, s, cols, first, last, first + rows - 1)
        whole = not used(w.book, s, first + rows, last)
        below = used(w.book, s, last + 1)
        if any(inside(x) for c in below.values() for x in c) and (whole or not _tears(below, cols)):
            w.shift(s, None if whole else cols, last + 1, rows - old_rows)
    end = first + rows - 1
    return region.model_copy(
        update={
            "area": replace(region.area, last_row=end),
            "columns": tuple(
                c.model_copy(update={"exceptions": tuple(e for e in c.exceptions if e.row <= end)})
                for c in region.columns
            ),
        }
    )


def _tears(rows: dict[int, list[int]], cols: tuple[int, int]) -> bool:
    """Moving the columns `cols` alone would tear a row apart: it holds something on both sides of an edge."""
    return any(
        (cols[0] > 0 and cols[0] - 1 in c and cols[0] in c) or (cols[1] in c and cols[1] + 1 in c)
        for c in rows.values()
    )


def _beside(book: Book, s: int, last: int, cols: tuple[int, int]) -> bool:
    """Something beside the columns `cols` goes on across the row `last`: in that row and the next."""
    got = used(book, s, last, last + 1)

    def outside(row: int) -> list[int]:
        return [c for c in got.get(row, []) if not cols[0] <= c <= cols[1]]

    return any(c in outside(last + 1) for c in outside(last))


def _cell_text(book: Book, i: int | None) -> str | None:
    if i is None:
        return None
    c = book.cells
    k = c.kind[i]
    if k == KIND_BLANK:
        return None
    if k == KIND_NUMBER:
        return rust_display(c.num[i])
    if k == KIND_BOOL:
        return "true" if c.num[i] != 0.0 else "false"
    return c.text[i]


def _close(a: float, b: float) -> bool:
    """Two numbers are the same to the 12 digits a calculation can be trusted for."""
    d = abs(a - b)
    return a == b or d <= 1e-12 * max(abs(a), abs(b), 1e-300) or d < 1e-12


def _same(book: Book, i: int | None, value: Put, mixed: list[str | None] | None, k: int) -> bool:
    c = book.cells
    kind = KIND_BLANK if i is None else c.kind[i]
    if value.kind == "blank":
        if kind in (KIND_BLANK, KIND_ERROR):
            return True
        if kind == KIND_TEXT and i is not None:
            return not c.text[i]
        return False
    if i is None:
        return False
    if kind == KIND_NUMBER and value.kind in ("number", "moment"):
        return _close(c.num[i], value.num)
    if kind == KIND_BOOL and value.kind == "bool":
        return (c.num[i] != 0.0) == value.flag
    if kind == KIND_TEXT and value.kind == "text":
        return c.text[i] is not None and c.text[i] == value.text
    # A column of mixed kinds is text in a frame.
    if kind in (KIND_NUMBER, KIND_BOOL) and value.kind == "text":
        got = None if mixed is None or k >= len(mixed) else mixed[k]
        return got is not None and got == value.text
    return False


def verify(book: Book, region: Region, df: pl.DataFrame, at: CellIndex | None = None) -> pl.DataFrame:
    """The cells of a region whose value in the frame differs from the one in the workbook.

    A frame with the columns `region`, `cell`, `column`, `row` (of the frame, 0-based),
    `expected` (the workbook's value) and `actual` (the frame's), both as text. Columns are
    matched by name; a column the frame lacks is not compared. Empty when all agree.
    """
    at = cell_index(book) if at is None else at
    out: tuple[list[str], list[str], list[str], list[int], list[str], list[str]] = ([], [], [], [], [], [])
    s = region.area.sheet
    first = region.area.first_row + region.header_rows
    targets: list[tuple[str, int, list[int]]]
    if region.kind == "cells":
        targets = [(c.name, c.col, [c.row]) for c in region.cells]
    else:
        targets = [(c.name, c.col, list(range(first, region.area.last_row + 1))) for c in region.columns]
    names = set(df.columns)
    for name, col, rows in targets:
        if name not in names:
            continue
        series = df.get_column(name)
        if len(series) != len(rows):
            raise RegionError(f"the frame has {len(series)} rows where {debug(region.name)} has {len(rows)}")
        got = puts(series, date1904=book.date1904)
        mixed: list[str | None] | None = None
        for k, (r, value) in enumerate(zip(rows, got, strict=True)):
            i = at.get((s, r, col))
            if (
                mixed is None
                and value.kind == "text"
                and i is not None
                and book.cells.kind[i] in (KIND_NUMBER, KIND_BOOL)
            ):
                typed = frame_of(book, Area(s, rows[0], col, rows[-1], col), 0, at).to_series(0)
                mixed = typed.to_list() if typed.dtype == pl.String else []
            if _same(book, i, value, mixed, k):
                continue
            actual = {
                "blank": "",
                "number": rust_display(value.num),
                "moment": rust_display(value.num),
                "bool": "true" if value.flag else "false",
                "text": value.text,
            }[value.kind]
            out[0].append(region.name)
            out[1].append(f"{book.sheets[s].name}!{col_name(col + 1)}{r + 1}")
            out[2].append(name)
            out[3].append(k)
            out[4].append(_cell_text(book, i) or "")
            out[5].append(actual)
    return pl.DataFrame(
        {"region": out[0], "cell": out[1], "column": out[2], "row": out[3], "expected": out[4], "actual": out[5]},
        schema={"region": pl.String, "cell": pl.String, "column": pl.String, "row": pl.Int64, "expected": pl.String,
                "actual": pl.String},
    )  # fmt: skip
