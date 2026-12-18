# SPDX-License-Identifier: MIT OR Apache-2.0
"""The formula tree, parser and reference geometry (the tests of xl-formula, ported)."""

import pytest
from hypothesis import given
from hypothesis import strategies as st

from xlframes.formula import (
    Binary,
    BinaryOp,
    Call,
    CellRef,
    FormulaError,
    Ref,
    RefKind,
    col_name,
    functions,
    parse,
    parse_cell_ref,
    relative_form,
    shifted,
    to_text,
    translate_formula,
)

ROUND_TRIP = [
    "1+2*3",
    "SUM(A1:B2, C3)",
    'IF(A1>0,"yes","no")',
    "'My Sheet'!$A$1+[1]Sheet1!B2",
    "Table1[[#This Row],[Amount]]+[@Amount]",
    "{1,2;3,4}",
    "{1,,2;,,}",
    "-A1%^2",
    "A1:A3 B2:C2",
    "SUM((A1,B2))",
    "LAMBDA(x,x+1)(5)",
    "A1#",
    "Sheet1:Sheet3!A1",
    "  1 + 2  ",
    "SUM( 1 , , 2 )",
    "#N/A",
    "Sheet1!#REF!",
    "true",
    "2024!A1",
    "$1:$3+A:C",
    "_xlfn.XLOOKUP(1,A:A,B:B)",
    "1.5E+3+.5",
]


@pytest.mark.parametrize("text", ROUND_TRIP)
def test_every_character_survives(text: str) -> None:
    assert to_text(parse(text)) == text


def test_precedence_and_kinds() -> None:
    e = parse("1+2*3")
    assert isinstance(e, Binary)
    assert e.op is BinaryOp.ADD
    assert isinstance(e.rhs, Binary)
    assert e.rhs.op is BinaryOp.MUL
    r = parse("A:C")
    assert isinstance(r, Ref)
    assert r.ref_kind is RefKind.COLUMNS
    assert functions(parse("sum(1,Max(2),SUM(3))")) == ["SUM", "MAX"]
    c = parse("SUM()")
    assert isinstance(c, Call)
    assert c.args == ()


@pytest.mark.parametrize("text", ["(", "SUM(1", '"abc', "#BAD", "{1,2", "Table[abc", "'Sheet'A1", "1+", "A1)"])
def test_what_is_no_formula(text: str) -> None:
    with pytest.raises(FormulaError):
        parse(text)


def test_cell_refs() -> None:
    assert parse_cell_ref("B12") == CellRef(col=2, row=12, abs_col=False, abs_row=False)
    assert parse_cell_ref("$AA$1") == CellRef(col=27, row=1, abs_col=True, abs_row=True)
    found = parse_cell_ref("XFD1048576")
    assert found is not None
    assert (found.col, found.row) == (16_384, 1_048_576)
    assert parse_cell_ref("12") is None
    # Past XFD, or more than three letters, is a name (a table's, say), not a cell.
    for name in ("XFE1", "Table1", "Customers2", "Gatherco0001"):
        assert parse_cell_ref(name) is None


def test_filled_down_formulas_share_a_relative_form() -> None:
    a = relative_form(parse("B2*C2+$F$1"), 2, 4)
    b = relative_form(parse("B3*C3+$F$1"), 3, 4)
    assert a == "RC[-2]*RC[-1]+R1C6"
    assert a == b
    assert a != relative_form(parse("B3*C3+$F$2"), 3, 4)


def test_ranges_and_whole_columns() -> None:
    assert relative_form(parse("SUM($A$1:A5)"), 5, 2) == "SUM(R1C1:RC[-1])"
    assert relative_form(parse("SUM(A:A)+SUM($1:3)"), 2, 3) == "SUM(C[-2]:C[-2])+SUM(R1:R[1])"
    assert relative_form(parse("Sheet2!A1"), 1, 1) == "Sheet2!RC"


def test_shifting() -> None:
    e = parse("SUM($A$1:A5)+B$2*$C3+Sheet2!D4+A:B+$1:2")
    assert to_text(shifted(e, 2, 1)) == "SUM($A$1:B7)+C$2*$C5+Sheet2!E6+B:C+$1:4"
    assert to_text(shifted(parse("A1+B2"), -1, 0)) == "#REF!+B1"
    assert to_text(shifted(parse("SUM(A1:B2)"), -1, 0)) == "SUM(#REF!)"
    assert col_name(1) == "A"
    assert col_name(27) == "AA"
    assert col_name(16_384) == "XFD"


_atoms = st.sampled_from(["1", "A1", "$B$2", '"x"', "TRUE", "#N/A", "Name1", "A:A", "1:2", "Sheet1!C3", "[@x]"])


@st.composite
def _formulas(draw: st.DrawFn, depth: int = 3) -> str:
    if depth == 0 or draw(st.booleans()):
        return draw(_atoms)
    kind = draw(st.sampled_from(["bin", "call", "paren", "unary"]))
    a = draw(_formulas(depth - 1))
    if kind == "bin":
        op = draw(st.sampled_from(["+", "-", "*", "/", "^", "&", "=", "<>", "<=", ":"]))
        return a + draw(st.sampled_from(["", " "])) + op + draw(_formulas(depth - 1))
    if kind == "call":
        return "SUM(" + a + "," + draw(_formulas(depth - 1)) + ")"
    if kind == "paren":
        return "(" + a + ")"
    return "-" + a


@given(_formulas())
def test_printing_gives_back_the_source(text: str) -> None:
    assert to_text(parse(text)) == text


def test_translate_formula() -> None:
    # Expected values: the Rust extension's `_xlcells.translate_formula` (parse, shifted, to_string).
    assert translate_formula("A1+$B$1", 2, 1) == "B3+$B$1"
    assert translate_formula("A1", -1, 0) == "#REF!"
    assert translate_formula("SUM(A1:B2", 0, 0) is None
