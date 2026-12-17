# SPDX-License-Identifier: MIT OR Apache-2.0
"""`from xlframes.openpyxl.workbook import Workbook`."""

from __future__ import annotations

import importlib
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from xlframes.openpyxl._workbook import Workbook

__all__ = ["Workbook"]


def __getattr__(name: str) -> object:
    """`Workbook`, taken from the workbook module when asked for (that module imports this package)."""
    if name == "Workbook":
        workbook: object = importlib.import_module("xlframes.openpyxl._workbook").Workbook
        return workbook
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
