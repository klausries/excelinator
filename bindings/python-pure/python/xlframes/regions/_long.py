# SPDX-License-Identifier: MIT OR Apache-2.0
"""Single cells as rows: the form a group of single cells has in a store (`xl_engine::long`).

Where a group of single cells is worked with it is one row with a column per cell. In a
store it is a table with a row per cell:

    name     String    the name of the cell
    cell     String    its address (B7)
    dtype    String    Int64, Float64, Boolean, String, Date, Datetime, Time, Duration;
                       Null for a cell without a value
    number   Float64   the value of a number; of a boolean 1 or 0
    text     String    the value of a text; a date or time as text (2026-01-31, 12:30:00)

To change a cell, give its row another `number` or `text`. What a row then holds is read by
its `dtype` where that fits (a text for a `Date` is a date), else by where the value is.
"""

from __future__ import annotations

import json
from collections.abc import Sequence

import polars as pl

from ._data import canon, parse_clock, parse_date, parse_datetime, parse_duration, text
from ._find import dtype_name
from ._model import RegionError
from ._text import debug, debug_list

__all__ = ["CELL", "DTYPE", "NAME", "NUMBER", "TEXT", "JsonValue", "from_values", "is_long", "merged", "to_long",
           "to_wide"]  # fmt: skip

NAME = "name"
CELL = "cell"
DTYPE = "dtype"
NUMBER = "number"
TEXT = "text"
#: A value as JSON gives it.
JsonValue = None | bool | int | float | str | list[object] | dict[str, object]


def _column(df: pl.DataFrame, name: str) -> pl.Series | None:
    return canon(df.get_column(name)) if name in df.columns else None


def is_long(df: pl.DataFrame) -> bool:
    """Whether a frame is single cells as rows: names, and values in `number` or `text`."""
    names = _column(df, NAME)
    return (
        names is not None and dtype_name(names) in ("String", "Null") and (NUMBER in df.columns or TEXT in df.columns)
    )


def _frame(columns: list[pl.Series]) -> pl.DataFrame:
    seen: set[str] = set()
    for c in columns:
        if c.name in seen:
            raise RegionError(f"the column name {debug(c.name)} is used twice")
        seen.add(c.name)
    return pl.DataFrame(columns)


def to_long(wide: pl.DataFrame, cells: Sequence[tuple[str, str]]) -> pl.DataFrame:
    """One row with a column per cell as rows; a cell the frame has no column for is a row without a value."""
    dtypes: list[str | None] = []
    numbers: list[float | None] = []
    texts: list[str | None] = []
    for name, _ in cells:
        data = _column(wide, name)
        number: float | None = None
        value: str | None = None
        kind = "Null" if data is None else dtype_name(data)
        first = None if data is None or len(data) == 0 else data[0]
        if kind in ("Int64", "Float64", "Boolean"):
            number = None if first is None else float(first)
        elif data is not None and kind != "Null":
            value = text(data, 0)
        # A column without any value is stored as text: it says nothing about the cell.
        dtypes.append(kind if number is not None or value is not None else "Null")
        numbers.append(number)
        texts.append(value)
    return pl.DataFrame(
        [
            pl.Series(NAME, [n for n, _ in cells], dtype=pl.String),
            pl.Series(CELL, [c for _, c in cells], dtype=pl.String),
            pl.Series(DTYPE, dtypes, dtype=pl.String),
            pl.Series(NUMBER, numbers, dtype=pl.Float64),
            pl.Series(TEXT, texts, dtype=pl.String),
        ]
    )


def _texts(df: pl.DataFrame, name: str) -> list[str | None]:
    data = _column(df, name)
    if data is None:
        return [None] * df.height
    return [text(data, k) for k in range(len(data))]


def _numbers(df: pl.DataFrame, name: str) -> list[float | None]:
    data = _column(df, name)
    if data is None:
        return [None] * df.height
    kind = dtype_name(data)
    if kind in ("Float64", "Int64", "Boolean"):
        return [None if v is None else float(v) for v in data.to_list()]
    if kind == "Null" or (kind == "String" and data.null_count() == len(data)):
        return [None] * len(data)
    raise RegionError(f"the column `{name}` holds {kind}: it is for numbers (text, dates and times go into `{TEXT}`)")


def _value(name: str, dtype: str, number: float | None, value: str | None) -> pl.Series:
    """The value of one row as a column of one value."""
    if value is not None:
        moment: pl.Series | None = None
        if dtype == "Date":
            d = parse_date(value)
            moment = None if d is None else pl.Series(name, [d], dtype=pl.Int32).cast(pl.Date)
        elif dtype == "Datetime":
            ms = parse_datetime(value)
            moment = None if ms is None else pl.Series(name, [ms], dtype=pl.Int64).cast(pl.Datetime("ms"))
        elif dtype == "Time":
            ns = parse_clock(value)
            moment = None if ns is None else pl.Series(name, [ns], dtype=pl.Int64).cast(pl.Time)
        elif dtype == "Duration":
            ms = parse_duration(value)
            moment = None if ms is None else pl.Series(name, [ms], dtype=pl.Int64).cast(pl.Duration("ms"))
        if moment is not None:
            return moment
        if dtype == "String" or number is None:
            return pl.Series(name, [value], dtype=pl.String)
    if number is None:
        return pl.Series(name, [None], dtype=pl.Null)
    if dtype == "Boolean":
        return pl.Series(name, [number != 0.0], dtype=pl.Boolean)
    if dtype == "Int64" and number == int(number) and abs(number) < 9e15:
        return pl.Series(name, [int(number)], dtype=pl.Int64)
    return pl.Series(name, [number], dtype=pl.Float64)


def _json(v: JsonValue) -> str:
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


def from_values(values: Sequence[tuple[str, JsonValue]]) -> pl.DataFrame:
    """Single cells as rows from names and JSON values.

    A number is a number, true and false a boolean; a text is taken as what the cell is (a
    date for a cell that holds dates), else as text.
    """
    dtypes: list[str | None] = []
    numbers: list[float | None] = []
    texts: list[str | None] = []
    for name, v in values:
        if v is None:
            row: tuple[str | None, float | None, str | None] = ("Null", None, None)
        elif isinstance(v, bool):
            row = ("Boolean", 1.0 if v else 0.0, None)
        elif isinstance(v, int):
            row = ("Int64" if -(2**63) <= v < 2**63 else "Float64", float(v), None)
        elif isinstance(v, float):
            row = ("Float64", v, None)
        elif isinstance(v, str):
            row = (None, None, v)
        else:
            raise RegionError(f"the value of {debug(name)} must be a number, text, true, false or null, not {_json(v)}")
        dtypes.append(row[0])
        numbers.append(row[1])
        texts.append(row[2])
    return pl.DataFrame(
        [
            pl.Series(NAME, [n for n, _ in values], dtype=pl.String),
            pl.Series(DTYPE, dtypes, dtype=pl.String),
            pl.Series(NUMBER, numbers, dtype=pl.Float64),
            pl.Series(TEXT, texts, dtype=pl.String),
        ]
    )


def to_wide(long: pl.DataFrame) -> pl.DataFrame:
    """Rows of single cells as one row with a column per cell."""
    names = _texts(long, NAME)
    dtypes, numbers, texts = _texts(long, DTYPE), _numbers(long, NUMBER), _texts(long, TEXT)
    columns: list[pl.Series] = []
    for k in range(long.height):
        name = names[k]
        if name is None:
            raise RegionError(f"row {k + 1} has no name")
        columns.append(_value(name, dtypes[k] or "", numbers[k], texts[k]))
    return _frame(columns)


def merged(old: pl.DataFrame, new: pl.DataFrame, region: str) -> pl.DataFrame:
    """The rows of `old` with those of `new` in their place, by name.

    `new` is rows (names with `number` or `text`; a row keeps its `dtype` where `new` gives
    none) or one row with a column per cell. A name `old` does not have is an error.
    """
    names = _texts(old, NAME)
    place = {n: k for k, n in enumerate(names) if n is not None}

    def at(name: str) -> int:
        k = place.get(name)
        if k is None:
            have = debug_list([n for n in names if n is not None][:60])
            more = " …" if len(names) > 60 else ""
            raise RegionError(f"{debug(region)} has no cell {debug(name)}; it has {have}{more}")
        return k

    dtypes, numbers, texts = _texts(old, DTYPE), _numbers(old, NUMBER), _texts(old, TEXT)
    if is_long(new):
        other = next((c for c in new.columns if c not in (NAME, CELL, DTYPE, NUMBER, TEXT)), None)
        if other is not None:
            raise RegionError(
                f"{debug(region)} is single cells, one row each ({NAME}, {CELL}, {DTYPE}, {NUMBER}, {TEXT}); the "
                f"column {debug(other)} is none of these. To set a cell give its row another `{NUMBER}` or `{TEXT}`, "
                "or give one row with a column per cell"
            )
        given = _texts(new, NAME)
        kinds = _texts(new, DTYPE) if DTYPE in new.columns else None
        n, t = _numbers(new, NUMBER), _texts(new, TEXT)
        for k in range(new.height):
            name = given[k]
            if name is None:
                raise RegionError(f"row {k + 1} has no name")
            i = at(name)
            numbers[i] = n[k]
            texts[i] = t[k]
            kind = None if kinds is None else kinds[k]
            if kind is not None:
                dtypes[i] = kind
    else:
        if new.height != 1:
            raise RegionError(
                f"{debug(region)} is single cells: give rows with `{NAME}` and `{NUMBER}` or `{TEXT}`, or one row with "
                f"a column per cell (this frame has {new.height} rows and no `{NAME}`)"
            )
        cells = [(c, "") for c in new.columns]
        rows = to_long(new, cells)
        kinds2, n, t = _texts(rows, DTYPE), _numbers(rows, NUMBER), _texts(rows, TEXT)
        for k, (name, _) in enumerate(cells):
            i = at(name)
            numbers[i] = n[k]
            texts[i] = t[k]
            dtypes[i] = kinds2[k]
    return pl.DataFrame(
        [
            pl.Series(NAME, names, dtype=pl.String),
            pl.Series(CELL, _texts(old, CELL), dtype=pl.String),
            pl.Series(DTYPE, dtypes, dtype=pl.String),
            pl.Series(NUMBER, numbers, dtype=pl.Float64),
            pl.Series(TEXT, texts, dtype=pl.String),
        ]
    )
