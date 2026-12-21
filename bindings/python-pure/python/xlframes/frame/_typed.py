# SPDX-License-Identifier: MIT OR Apache-2.0
"""Parts of a sheet as typed frames (`xl_engine::frame`).

One data type per column, chosen from what the cells hold: whole numbers `Int64` (unless
the file spells one as `1.0`), other numbers `Float64`, booleans `Boolean`, date serials
`Date`, `Datetime`, `Time` or `Duration` (by value and number format), text `String`. A
column of mixed kinds becomes `String`; empty cells and errors are null; a column without
any value has the type `Null`.
"""

from __future__ import annotations

import datetime as dt
import math
from dataclasses import dataclass

import polars as pl

from xlframes.model import is_date_format
from xlframes.model._style import rust_display, rust_exp
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book

__all__ = ["Area", "TypedColumn", "cell_index", "frame_of", "used_area"]


@dataclass(frozen=True)
class Area:
    """A rectangle of a sheet; rows and columns 0-based, the last ones included."""

    sheet: int
    first_row: int
    first_col: int
    last_row: int
    last_col: int


def holds(book: Book, i: int) -> bool:
    """A cell holds something a table can show: not blank, and not the empty text."""
    k = book.cells.kind[i]
    if k == KIND_BLANK:
        return False
    if k == KIND_TEXT:
        return bool(book.cells.text[i])
    return True


def used_area(book: Book, sheet: int) -> Area | None:
    """The block of cells of a sheet that hold something; None for a sheet without any."""
    c = book.cells
    rows = [c.row[i] for i in range(len(c.row)) if c.sheet[i] == sheet and holds(book, i)]
    if not rows:
        return None
    cols = [c.col[i] for i in range(len(c.row)) if c.sheet[i] == sheet and holds(book, i)]
    return Area(sheet, min(rows), min(cols), max(rows), max(cols))


def cell_index(book: Book) -> dict[tuple[int, int, int], int]:
    """The cells of a workbook by place (sheet, row, column)."""
    c = book.cells
    return {(c.sheet[i], c.row[i], c.col[i]): i for i in range(len(c.row))}


_MS_PER_DAY = 86_400_000.0
_LAST_SERIAL = 2_958_465.999_999


def _elapsed(fmt: str) -> bool:
    first = fmt.split(";", 1)[0].lower()
    return any(t in first for t in ("[h]", "[hh]", "[m]", "[mm]", "[s]", "[ss]"))


@dataclass(frozen=True)
class Moment:
    """What a date serial stands for: `datetime` (ms since 1970), `time` (ms since midnight), `duration` (ms)."""

    kind: str
    ms: int


def moment(value: float, fmt: str, *, date1904: bool) -> Moment | None:
    """What a serial stands for, by its value and number format (as openpyxl reads it)."""
    if not math.isfinite(value):
        return None
    if _elapsed(fmt):
        # Whole microseconds, of those the part below a second rounded to milliseconds.
        us = round(value * 86_400e6)
        secs = math.floor(us / 1e6)
        ms = round((us - secs * 1e6) / 1000.0)
        return Moment("duration", int(secs * 1000 + ms))
    if not 0.0 <= value <= _LAST_SERIAL:
        return None
    day = math.floor(value)
    ms = round((value - day) * _MS_PER_DAY)
    if value < 1.0 and ms < _MS_PER_DAY:
        return Moment("time", int(ms))
    # The 1900 system counts a 29 February 1900 that never was.
    if not date1904 and value < 60.0:
        day += 1
    epoch = -24_107.0 if date1904 else -25_569.0
    return Moment("datetime", int((epoch + day) * _MS_PER_DAY + ms))


def _clock(ms: int) -> str:
    s, frac = divmod(ms, 1000)
    base = f"{s // 3600:02}:{s // 60 % 60:02}:{s % 60:02}"
    return base if frac == 0 else f"{base}.{frac * 1000:06}"


def moment_text(m: Moment, *, date_only: bool) -> str:
    """A moment as Python prints the value (`2020-01-31 00:00:00`, `12:30:00`, `1 day, 2:00:00`)."""
    if m.kind == "datetime":
        days, rest = divmod(m.ms, 86_400_000)
        d = dt.date(1970, 1, 1) + dt.timedelta(days=days)
        date = f"{d.year:04}-{d.month:02}-{d.day:02}"
        return date if date_only else f"{date} {_clock(rest)}"
    if m.kind == "time":
        return _clock(m.ms)
    days, rest = divmod(m.ms, 86_400_000)
    s, frac = divmod(rest, 1000)
    out = "" if days == 0 else (f"{days} day, " if days in (1, -1) else f"{days} days, ")
    out += f"{s // 3600}:{s // 60 % 60:02}:{s % 60:02}"
    return out + (f".{frac * 1000:06}" if frac else "")


def _whole(n: float) -> bool:
    return n == math.floor(n) and abs(n) < 9_007_199_254_740_992.0 if math.isfinite(n) else False


def number_text(n: float) -> str:
    """`frame::number_text`: whole numbers without a fraction, others the shortest digits as Rust writes them.

    Outside 1e-4 to 1e16 with an exponent as Python writes it (`1.5e-07`, `1e+16`).
    """
    if _whole(n):
        return str(int(n))
    if math.isnan(n):
        return "nan"
    if math.isinf(n):
        return "inf" if n > 0 else "-inf"
    a = abs(n)
    if a >= 1e16 or a < 1e-4:
        mantissa, _, exp = rust_exp(n).partition("e")
        e = int(exp)
        return f"{mantissa}e{'-' if e < 0 else '+'}{abs(e):02}"
    return rust_display(n)


@dataclass
class TypedColumn:
    """The cells of one column in the rows asked for."""

    book: Book
    cells: list[int | None]

    def moment_of(self, i: int) -> Moment | None:
        """The moment a date cell stands for."""
        c, styles = self.book.cells, self.book.styles
        if c.kind[i] != KIND_NUMBER or c.style[i] >= len(styles):
            return None
        fmt = styles[c.style[i]].num_format
        if not is_date_format(fmt):
            return None
        return moment(c.num[i], fmt, date1904=self.book.date1904)

    def present(self) -> list[int]:
        """The cells that count for the type: errors do not (they are null in any type)."""
        return [i for i in self.cells if i is not None and self.book.cells.kind[i] != KIND_ERROR]

    def series(self, name: str) -> pl.Series:
        """The column as a Polars series of its type."""
        c = self.book.cells
        present = self.present()
        if not present:
            return pl.Series(name, [None] * len(self.cells), dtype=pl.Null)
        kinds = {c.kind[i] for i in present}
        if kinds == {KIND_NUMBER}:
            got = self._moments(name, present)
            if got is not None:
                return got
            # Whole numbers are integers, unless the file spells one as a float (`1.0`).
            if all(_whole(c.num[i]) and not c.float_text[i] for i in present):
                return pl.Series(name, [self._num_int(i) for i in self.cells], dtype=pl.Int64)
            return pl.Series(name, [self._num(i) for i in self.cells], dtype=pl.Float64)
        if kinds == {KIND_BOOL}:
            values = [None if i is None or c.kind[i] != KIND_BOOL else c.num[i] != 0.0 for i in self.cells]
            return pl.Series(name, values, dtype=pl.Boolean)
        return pl.Series(name, [None if i is None else self.text(i, header=False) for i in self.cells], dtype=pl.String)

    def _num(self, i: int | None) -> float | None:
        c = self.book.cells
        return c.num[i] if i is not None and c.kind[i] == KIND_NUMBER else None

    def _num_int(self, i: int | None) -> int | None:
        n = self._num(i)
        return None if n is None else int(n)

    def _moments(self, name: str, present: list[int]) -> pl.Series | None:
        moments = [self.moment_of(i) for i in present]
        if any(m is None for m in moments):
            return None
        kinds = {m.kind for m in moments if m is not None}

        def per_row() -> list[int | None]:
            out: list[int | None] = []
            for i in self.cells:
                m = self.moment_of(i) if i is not None else None
                out.append(None if m is None else m.ms)
            return out

        if kinds == {"datetime"} and all(m is not None and m.ms % 86_400_000 == 0 for m in moments):
            days = [None if v is None else v // 86_400_000 for v in per_row()]
            return pl.Series(name, days, dtype=pl.Int32).cast(pl.Date)
        if kinds == {"datetime"}:
            return pl.Series(name, per_row(), dtype=pl.Int64).cast(pl.Datetime("ms"))
        if kinds == {"time"}:
            ns = [None if v is None else v * 1_000_000 for v in per_row()]
            return pl.Series(name, ns, dtype=pl.Int64).cast(pl.Time)
        if kinds == {"duration"}:
            return pl.Series(name, per_row(), dtype=pl.Int64).cast(pl.Duration("ms"))
        return None

    def text(self, i: int, *, header: bool) -> str | None:
        """A cell as text, for a column of mixed kinds (or as a column's name, with `header`)."""
        c = self.book.cells
        k = c.kind[i]
        if k in (KIND_BLANK, KIND_ERROR):
            return None
        if k == KIND_TEXT:
            return c.text[i]
        if k == KIND_BOOL:
            yes = c.num[i] != 0.0
            return ("True" if yes else "False") if header else ("true" if yes else "false")
        m = self.moment_of(i)
        if m is not None:
            return moment_text(m, date_only=header and m.kind == "datetime" and m.ms % 86_400_000 == 0)
        return number_text(c.num[i])


def frame_of(
    book: Book, area: Area, header_rows: int, at: dict[tuple[int, int, int], int] | None = None
) -> pl.DataFrame:
    """An area of a sheet as a frame, with `header_rows` rows of names above the data.

    A column without a name is `column_<n>`, a name used before gets `_<n>` appended; with
    several header rows the labels from top to bottom are joined with a space, and a
    label merged over several columns names each.
    """
    at = cell_index(book) if at is None else at
    rows = area.last_row + 1 - area.first_row
    cols = area.last_col + 1 - area.first_col

    def cell(r: int, k: int) -> int | None:
        i = at.get((area.sheet, area.first_row + r, area.first_col + k))
        return i if i is not None and holds(book, i) else None

    grid = [[cell(r, k) for k in range(cols)] for r in range(rows)]
    first = min(header_rows, rows)
    merges = book.sheets[area.sheet].merges
    used: set[str] = set()
    columns: list[pl.Series] = []
    for k in range(cols):
        typed = TypedColumn(book, [grid[r][k] for r in range(first, rows)])
        parts: list[str] = []
        for h in range(first):
            row, col = area.first_row + h, area.first_col + k
            i = grid[h][k]
            if i is None:
                m = next((m for m in merges if m[0] <= row <= m[2] and m[1] <= col <= m[3] and m[1] < m[3]), None)
                if (
                    m is not None
                    and m[0] >= area.first_row
                    and m[1] >= area.first_col
                    and m[0] - area.first_row < first
                ):
                    i = grid[m[0] - area.first_row][m[1] - area.first_col]
            label = typed.text(i, header=True) if i is not None else None
            label = label.strip() if label is not None else None
            if label and (not parts or parts[-1] != label):
                parts.append(label)
        if first == 1:
            i0 = grid[0][k]
            got = typed.text(i0, header=True) if i0 is not None else None
            name = got or f"column_{k + 1}"
        else:
            name = " ".join(parts) if parts else f"column_{k + 1}"
        base, n = name, 1
        while name in used:
            name = f"{base}_{n}"
            n += 1
        used.add(name)
        columns.append(typed.series(name))
    return pl.DataFrame(columns, schema=[(s.name, s.dtype) for s in columns]) if columns else pl.DataFrame()
