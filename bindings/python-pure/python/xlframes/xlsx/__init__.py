# SPDX-License-Identifier: MIT OR Apache-2.0
"""Reading and writing `.xlsx` files: the only part of xlframes that touches the file format."""

from ._book import Book, SheetInfo, WorkbookError, read_book
from ._cells import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, CellColumns, CellError, parse_a1
from ._lost import LostPartsWarning, lost_parts, warn_lost
from ._onto import update_bytes_report
from ._package import Package, PackageError, resolve_target
from ._write import SaveError, new_workbook, update_bytes
from ._xml import decode, unescape_xstring

__all__ = [
    "KIND_BLANK", "KIND_BOOL", "KIND_ERROR", "KIND_NUMBER", "KIND_TEXT", "Book", "CellColumns", "CellError",
    "LostPartsWarning", "Package", "PackageError", "SaveError", "SheetInfo", "WorkbookError", "decode", "lost_parts",
    "new_workbook", "parse_a1", "read_book", "resolve_target", "unescape_xstring", "update_bytes",
    "update_bytes_report", "warn_lost",
]  # fmt: skip
