# SPDX-License-Identifier: MIT OR Apache-2.0
"""Move a formula to another cell (`Translator("=A1+$B$1", origin="C3").translate_formula("D5")`).

Relative references move with the formula, absolute ones stay; a reference that would
leave the sheet raises `TranslatorError`, as with openpyxl.
"""

from __future__ import annotations

from xlframes.formula import translate_formula
from xlframes.openpyxl.utils.cell import column_index_from_string, coordinate_to_tuple, get_column_letter

from .tokenizer import Token, Tokenizer

__all__ = ["Translator", "TranslatorError"]


class TranslatorError(ValueError):
    """A reference would leave the sheet."""


class Translator:
    """A formula and the cell it is written in."""

    def __init__(self, formula: str, origin: str) -> None:
        """`formula` (with its '='), as it reads in the cell `origin`."""
        self.formula = formula
        self.origin = origin

    def get_tokens(self) -> list[Token]:
        """The tokens of the formula."""
        return Tokenizer(self.formula).items

    def translate_formula(self, dest: str | None = None, row_delta: int = 0, col_delta: int = 0) -> str:
        """The formula as it reads in `dest` (or moved by the deltas)."""
        text = self.formula
        if not text.startswith("="):
            return text
        if dest is not None:
            (r0, c0), (r1, c1) = (
                coordinate_to_tuple(self.origin.split("!")[-1]),
                coordinate_to_tuple(dest.split("!")[-1]),
            )
            row_delta, col_delta = r1 - r0, c1 - c0
        moved = translate_formula(text[1:], row_delta, col_delta)
        if moved is None:
            raise TranslatorError(f"Formula cannot be read: {text}")
        if moved.count("#REF!") > text.count("#REF!"):
            raise TranslatorError("Formula out of range")
        return "=" + moved

    @staticmethod
    def translate_row(row_str: str, rdelta: int) -> str:
        """A row number moved by `rdelta`; an absolute one (`$3`) stays."""
        if row_str.startswith("$"):
            return row_str
        row = int(row_str) + rdelta
        if row <= 0:
            raise TranslatorError("Formula out of range")
        return str(row)

    @staticmethod
    def translate_col(col_str: str, cdelta: int) -> str:
        """Column letters moved by `cdelta`; absolute ones (`$C`) stay."""
        if col_str.startswith("$"):
            return col_str
        try:
            return get_column_letter(column_index_from_string(col_str) + cdelta)
        except ValueError:
            raise TranslatorError("Formula out of range") from None
