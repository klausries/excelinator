# SPDX-License-Identifier: MIT OR Apache-2.0
"""The workbook as one long table, a row per cell: the lossless view."""

from __future__ import annotations

import os
from typing import Protocol, runtime_checkable

import polars as pl

from xlframes.model import is_date_format
from xlframes.xlsx import KIND_BOOL, KIND_NUMBER, read_book

__all__ = ["CELLS_SCHEMA", "Source", "read_bytes", "read_cells"]


@runtime_checkable
class Readable(Protocol):
    """A binary file, or anything else that gives bytes from `read()`."""

    def read(self) -> bytes:
        """All the bytes."""
        ...


#: A workbook: a path, its bytes, or a binary file.
Source = str | os.PathLike[str] | bytes | bytearray | Readable

#: The columns of `read_cells`; the first ten are those of `xlcells.polars.read_cells`.
CELLS_SCHEMA = pl.Schema(
    {
        "sheet": pl.UInt32,
        "sheet_name": pl.String,
        "row": pl.UInt32,
        "col": pl.UInt32,
        "kind": pl.UInt8,
        "num": pl.Float64,
        "text": pl.String,
        "formula": pl.String,
        "is_date": pl.Boolean,
        "num_format": pl.String,
        "style": pl.UInt32,
        "float_text": pl.Boolean,
        "array_ref": pl.String,
        "rich": pl.String,
    }
)


def read_bytes(source: Source) -> bytes:
    """The bytes of a workbook given as a path, bytes or a binary file."""
    if isinstance(source, bytes | bytearray):
        return bytes(source)
    if isinstance(source, str | os.PathLike):
        with open(source, "rb") as f:  # noqa: PTH123
            return f.read()
    return source.read()


def read_cells(source: Source) -> pl.DataFrame:
    """The workbook as one long table, a row per cell; rows and columns count from 0.

    `kind` is 0 empty, 1 number, 2 text, 3 boolean, 4 error. `num` holds numbers and
    booleans; `text` holds text and error literals; `formula` has no leading `=`. A date
    is a number whose format shows a date (`is_date`). `style` is the index of the cell
    format; `rich` is the XML of text with formatted runs.
    """
    book = read_book(read_bytes(source))
    c = book.cells
    names = [s.name for s in book.sheets]
    formats = book.num_formats
    dated = [is_date_format(f) for f in formats]
    return pl.DataFrame(
        {
            "sheet": c.sheet,
            "sheet_name": [names[s] for s in c.sheet],
            "row": c.row,
            "col": c.col,
            "kind": c.kind,
            "num": [n if k in (KIND_NUMBER, KIND_BOOL) else None for n, k in zip(c.num, c.kind, strict=True)],
            "text": c.text,
            "formula": c.formula,
            "is_date": [k == KIND_NUMBER and dated[s] for k, s in zip(c.kind, c.style, strict=True)],
            "num_format": [formats[s] for s in c.style],
            "style": c.style,
            "float_text": c.float_text,
            "array_ref": c.array_ref,
            "rich": c.rich,
        },
        schema=CELLS_SCHEMA,
    )
