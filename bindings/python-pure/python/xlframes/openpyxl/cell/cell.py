# SPDX-License-Identifier: MIT OR Apache-2.0
"""Cells and the names of cell types."""

from __future__ import annotations

import datetime as dt
import decimal

from xlframes.openpyxl._cell import Cell
from xlframes.openpyxl._objects import ArrayFormula, Hyperlink
from xlframes.openpyxl._streaming import WriteOnlyCell
from xlframes.openpyxl.styles.numbers import is_date_format
from xlframes.openpyxl.utils.cell import get_column_letter
from xlframes.openpyxl.utils.exceptions import IllegalCharacterError

__all__ = [
    "ERROR_CODES", "KNOWN_TYPES", "NUMERIC_TYPES", "STRING_TYPES", "TIME_FORMATS", "TIME_TYPES", "TYPE_BOOL",
    "TYPE_ERROR", "TYPE_FORMULA", "TYPE_FORMULA_CACHE_STRING", "TYPE_INLINE", "TYPE_NULL", "TYPE_NUMERIC",
    "TYPE_STRING", "VALID_TYPES", "ArrayFormula", "Cell", "Hyperlink", "IllegalCharacterError", "MergedCell",
    "WriteOnlyCell", "get_column_letter", "get_time_format", "get_type", "is_date_format",
]  # fmt: skip

#: Cells inside a merged range are plain empty cells here.
MergedCell = Cell

NUMERIC_TYPES = (int, float, decimal.Decimal)
TIME_TYPES = (dt.datetime, dt.date, dt.time, dt.timedelta)
TIME_FORMATS: dict[type, str] = {
    dt.datetime: "yyyy-mm-dd h:mm:ss", dt.date: "yyyy-mm-dd", dt.time: "h:mm:ss", dt.timedelta: "[hh]:mm:ss",
}  # fmt: skip
STRING_TYPES = (str, bytes)
KNOWN_TYPES = (*NUMERIC_TYPES, *TIME_TYPES, *STRING_TYPES, bool, type(None))
ERROR_CODES = ("#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A")
TYPE_STRING = "s"
TYPE_FORMULA = "f"
TYPE_NUMERIC = "n"
TYPE_BOOL = "b"
TYPE_NULL = "n"
TYPE_INLINE = "inlineStr"
TYPE_ERROR = "e"
TYPE_FORMULA_CACHE_STRING = "str"
VALID_TYPES = (
    TYPE_STRING, TYPE_FORMULA, TYPE_NUMERIC, TYPE_BOOL, TYPE_NULL, TYPE_INLINE, TYPE_ERROR, TYPE_FORMULA_CACHE_STRING,
)  # fmt: skip


def get_type(t: type, value: object) -> str | None:
    """The data type letter for a value (None if not one of the known kinds)."""
    del t
    if isinstance(value, NUMERIC_TYPES) and not isinstance(value, bool):
        return "n"
    if isinstance(value, STRING_TYPES):
        return "s"
    if isinstance(value, TIME_TYPES):
        return "d"
    if isinstance(value, ArrayFormula):
        return "f"
    return None


def get_time_format(t: type) -> str:
    """The number format openpyxl gives values of a date or time type."""
    for base in t.mro():
        if base in TIME_FORMATS:
            return TIME_FORMATS[base]
    raise ValueError(f"Could not get time format for {t!r}")
