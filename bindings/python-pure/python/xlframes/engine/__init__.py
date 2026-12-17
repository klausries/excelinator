# SPDX-License-Identifier: MIT OR Apache-2.0
"""The formula engine: Excel formulas as column expressions, run on the Polars of this environment.

    from xlframes.engine import calculate
    book, calc = calculate(read_book(data))   # every formula worked out
    calc.computed, calc.not_computed           # how many, and what was not and why

A formula the engine does not translate keeps the value the file holds and is counted by
reason, as on the Rust side; nothing is guessed.
"""

from __future__ import annotations

from xlframes.xlsx import Book

from ._calc import ERROR_RESULT, Calculation, calculate_with, recalculation, value_of
from ._exec import Executor, run

__all__ = ["ERROR_RESULT", "Calculation", "Executor", "calculate", "recalculation", "run", "value_of"]


def calculate(book: Book, ex: Executor = run) -> tuple[Book, Calculation]:
    """Work out the formulas of a workbook; the book returned holds the new values."""
    return calculate_with(ex, book)
