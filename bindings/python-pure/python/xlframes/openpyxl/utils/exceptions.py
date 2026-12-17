# SPDX-License-Identifier: MIT OR Apache-2.0
"""The exceptions of openpyxl's `utils.exceptions`."""

from __future__ import annotations

from .cell import CellCoordinatesException

__all__ = [
    "CellCoordinatesException", "IllegalCharacterError", "InvalidFileException", "NamedRangeException",
    "ReadOnlyWorkbookException", "SheetTitleException", "WorkbookAlreadySaved",
]  # fmt: skip


class IllegalCharacterError(ValueError):
    """Text with control characters a cell cannot hold."""


class NamedRangeException(Exception):  # noqa: N818 - openpyxl's name
    """Error for badly formatted named ranges."""


class SheetTitleException(Exception):  # noqa: N818 - openpyxl's name
    """Error for bad sheet names."""


class InvalidFileException(Exception):  # noqa: N818 - openpyxl's name
    """Error for trying to open a file that is not an xlsx file."""


class ReadOnlyWorkbookException(Exception):  # noqa: N818 - openpyxl's name
    """Error for trying to modify a read-only workbook."""


class WorkbookAlreadySaved(Exception):  # noqa: N818 - openpyxl's name
    """Error when the sheets of a write-only workbook are saved a second time."""
