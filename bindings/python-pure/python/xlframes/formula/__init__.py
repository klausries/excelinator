# SPDX-License-Identifier: MIT OR Apache-2.0
"""Formulas: the lossless tree, its parser and printer, and reference geometry."""

from ._parse import ERRORS, MAX_COL, MAX_ROW, FormulaError, parse
from ._refs import (
    CellRef,
    col_name,
    map_cells,
    map_refs,
    parse_cell_ref,
    rebuilt,
    relative_form,
    shift_ref,
    shifted,
    to_r1c1,
)
from ._tree import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Bool,
    Call,
    Error,
    Expr,
    Missing,
    Name,
    Number,
    Paren,
    Postfix,
    Ref,
    RefKind,
    Spaced,
    Str,
    Structured,
    Unary,
    functions,
    to_text,
    unspaced,
    walk,
)


def translate_formula(formula: str, rows: int, cols: int) -> str | None:
    """A formula (without '=') moved by `rows` and `cols`: its relative references move along.

    As the Rust extension's `_xlcells.translate_formula`: `None` for text that is no formula; a
    reference that would leave the sheet becomes `#REF!`.
    """
    try:
        expr = parse(formula)
    except FormulaError:
        return None
    return to_text(shifted(expr, rows, cols))


__all__ = [
    "ERRORS", "MAX_COL", "MAX_ROW", "Apply", "Array", "Binary", "BinaryOp", "Bool", "Call", "CellRef", "Error",
    "Expr", "FormulaError", "Missing", "Name", "Number", "Paren", "Postfix", "Ref", "RefKind", "Spaced", "Str",
    "Structured", "Unary", "col_name", "functions", "map_cells", "map_refs", "parse", "parse_cell_ref", "rebuilt",
    "relative_form", "shift_ref", "shifted", "to_r1c1", "to_text", "translate_formula", "unspaced", "walk",
]  # fmt: skip
