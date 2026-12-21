# SPDX-License-Identifier: MIT OR Apache-2.0
"""The interface of openpyxl on top of xlframes, as the facade of xlcells offers it.

    from xlframes.openpyxl import Workbook, load_workbook
    wb = load_workbook("in.xlsx")
    ws = wb.active
    ws["A1"] = 42
    ws.append([1, 2, 3])
    wb.save("out.xlsx")

Covered: workbooks and sheets, cell values (numbers, text, booleans, dates and times,
formulas, array formulas, errors), number formats, fonts, fills, borders, alignment, merged
cells, column widths, row heights, frozen panes, `data_only`; conditional formats, data
validation, tables, comments, pictures, charts, defined names, printing and view settings.

A loaded workbook is saved onto its original file: what this module does not model (pivot
tables, macros, ...) stays as it was, and sheets that were not touched stay byte for byte.
Sheets can be added, removed, renamed and reordered; the others keep their content.

Not in openpyxl: `wb.calculate()` (the formula engine of xlframes), `cell.look`,
`ws.looks(...)` and `wb.looker()` (formats resolved as Excel shows them), `ws.to_polars()`.
Also regions, stores and Polars programs (`wb.regions`, `wb.to_store`, `open_store`,
`wb.to_polars_code`, `Store.to_port`, `recalculate`), worked out by `xlframes.store`.

This is a re-creation of the interface and shares no code with openpyxl.
"""

from xlframes.openpyxl import cell, chart, comments, drawing, formatting, packaging, styles, utils, workbook, worksheet
from xlframes.openpyxl._cell import Cell, MergedCellRange
from xlframes.openpyxl._load import load_workbook
from xlframes.openpyxl._objects import (
    ArrayFormula,
    Comment,
    DataValidation,
    DefinedName,
    DifferentialStyle,
    Hyperlink,
    Image,
)
from xlframes.openpyxl._rich import CellRichText
from xlframes.openpyxl._spec import (
    FORMAT_DATE_DATETIME,
    FORMAT_DATE_TIME6,
    FORMAT_DATE_TIMEDELTA,
    FORMAT_DATE_YYYYMMDD2,
    FORMAT_GENERAL,
)
from xlframes.openpyxl._store import Store
from xlframes.openpyxl._store import read_note as _read_note
from xlframes.openpyxl._store import recalculate as _recalculate
from xlframes.openpyxl._streaming import (
    EMPTY_CELL,
    EmptyCell,
    ReadOnlyCell,
    ReadOnlyWorksheet,
    WriteOnlyCell,
    WriteOnlyWorksheet,
)
from xlframes.openpyxl._styles import (
    Alignment,
    Border,
    Color,
    Fill,
    Font,
    GradientFill,
    PatternFill,
    Protection,
    Side,
    Stop,
)
from xlframes.openpyxl._workbook import Workbook
from xlframes.openpyxl._worksheet import Worksheet
from xlframes.openpyxl.formatting.formatting import ConditionalFormatting, ConditionalFormattingList
from xlframes.openpyxl.formatting.rule import CellIsRule, ColorScaleRule, DataBarRule, FormulaRule, IconSetRule, Rule
from xlframes.openpyxl.styles.named_styles import NamedStyle, NamedStyleList
from xlframes.openpyxl.utils import (
    absolute_coordinate,
    column_index_from_string,
    coordinate_to_tuple,
    get_column_letter,
    quote_sheetname,
    range_boundaries,
)
from xlframes.openpyxl.utils.exceptions import IllegalCharacterError
from xlframes.openpyxl.worksheet.cell_range import CellRange, MultiCellRange
from xlframes.xlsx import LostPartsWarning

__all__ = [
    "EMPTY_CELL", "FORMAT_DATE_DATETIME", "FORMAT_DATE_TIME6", "FORMAT_DATE_TIMEDELTA", "FORMAT_DATE_YYYYMMDD2",
    "FORMAT_GENERAL", "NOTE_KEY", "Alignment", "ArrayFormula", "Border", "Cell", "CellIsRule", "CellRange",
    "CellRichText", "Color", "ColorScaleRule", "Comment", "ConditionalFormatting", "ConditionalFormattingList",
    "DataBarRule", "DataValidation", "DefinedName", "DifferentialStyle", "EmptyCell", "Fill", "Font", "FormulaRule",
    "GradientFill", "Hyperlink", "IconSetRule", "IllegalCharacterError", "Image", "LostPartsWarning", "MergedCellRange",
    "MultiCellRange", "NamedStyle", "NamedStyleList", "PatternFill", "Protection", "ReadOnlyCell",
    "ReadOnlyWorksheet", "Rule", "Side", "Stop", "Workbook", "Worksheet", "WriteOnlyCell", "WriteOnlyWorksheet",
    "absolute_coordinate", "cell", "chart", "column_index_from_string", "comments", "coordinate_to_tuple",
    "drawing", "formatting", "get_column_letter", "load_workbook", "open", "open_store", "packaging",
    "quote_sheetname", "range_boundaries", "read_note", "recalculate", "styles", "utils", "workbook", "worksheet",
]  # fmt: skip

#: The key of a Parquet file's metadata that holds its note (see `open_store`).
NOTE_KEY = "xlcells"

#: openpyxl.open
open = load_workbook


def recalculate(paths: list[str]) -> dict[str, list[tuple[str, ...]]]:
    """Calculate Parquet files again from the notes they carry (not in openpyxl)."""
    return _recalculate(paths)


def read_note(path: str) -> object:
    """The note a Parquet file of a store carries (not in openpyxl)."""
    return _read_note(path)


def open_store(path: str) -> Store:
    """A store made by `Workbook.to_store` (not in openpyxl)."""
    return Store(path)
