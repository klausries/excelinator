# SPDX-License-Identifier: MIT OR Apache-2.0
"""The rarer rules of the formula parser and of reference geometry."""

from __future__ import annotations

import pytest

from xlframes.formula import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Error,
    FormulaError,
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
    map_cells,
    parse,
    parse_cell_ref,
    relative_form,
    shift_ref,
    shifted,
    to_r1c1,
    to_text,
    unspaced,
    walk,
)

MORE = [
    "(A1)(1)",
    "T[a'[b]+T[[#Headers],[a]]",
    "$A:$B",
    "A:B1",
    "[1]!Name",
    "'It''s'!A1",
    "Sheet1!$1:$2",
    "SUM(A1 :B2)",
    "{1;2}",
    "{-1, 2 }",
    "A1# ",
    "@A1:A3",
    "X1:XFD1",
    "SUM((A1,B1),C1)",
    "R[1]",
]


@pytest.mark.parametrize("text", MORE)
def test_more_forms_survive(text: str) -> None:
    assert to_text(parse(text)) == text


@pytest.mark.parametrize(
    "text",
    [
        "(" * 201 + "1" + ")" * 201,
        "§",
        "'Sheet",
        "[1",
        "['a",
        "[a",
        ".",
        "$",
        "T[a",
        "SUM(1;2)",
        "{1,2",
        "{1:}",
        "#",
        "Sheet1!",
        '"',
        "['C:\\x\\[y].xlsx]Sheet1!A1",
        "1e5+1E+",
    ],
)
def test_refused(text: str) -> None:
    with pytest.raises(FormulaError) as e:
        parse(text)
    assert e.value.pos >= 0
    assert e.value.message


def test_long_chains_print_and_move_without_recursion() -> None:
    text = "+".join(["A1"] * 5000)
    e = parse(text)
    assert to_text(e) == text
    assert to_text(shifted(e, 1, 0)) == "+".join(["A2"] * 5000)


def test_shapes_of_trees() -> None:
    e = parse("(A1)(1)")
    assert isinstance(e, Apply)
    assert isinstance(e.callee, Paren)
    assert isinstance(parse("A1#"), Postfix)
    assert isinstance(parse("Sheet1!#REF!"), Error)
    assert isinstance(parse("T[a]"), Structured)
    assert isinstance(parse("[a]"), Structured)
    assert isinstance(parse("Name1"), Name)
    assert isinstance(parse("A1:B1 C1"), Binary)
    i = parse("A1 B1")
    assert isinstance(i, Binary)
    assert i.op is BinaryOp.INTERSECT
    assert i.op_text == " "
    s = parse(" 1 ")
    assert isinstance(s, Spaced)
    assert isinstance(unspaced(s), Number)
    a = parse("{1,,2}")
    assert isinstance(a, Array)
    assert isinstance(a.rows[0][1], Missing)
    u = parse("-+1")
    assert isinstance(u, Unary)
    assert isinstance(u.expr, Unary)
    assert isinstance(parse('"a""b"'), Str)
    assert isinstance(parse("A:B1"), Binary)
    big = parse('LAMBDA(x,x)(1)+{1}+-A1%+(B1)+"s"')
    kinds = {type(x).__name__ for x in walk(big)}
    assert {"Apply", "Array", "Unary", "Postfix", "Paren", "Str", "Call"} <= kinds
    assert functions(big) == ["LAMBDA"]


def test_geometry_of_odd_references() -> None:
    assert parse_cell_ref("A") is None
    assert parse_cell_ref("$A$x") is None
    assert parse_cell_ref("A99999999999") is None
    assert to_r1c1(RefKind.CELL, "nope", 1, 1) is None
    assert to_r1c1(RefKind.COLUMNS, "A", 1, 1) is None
    assert to_r1c1(RefKind.COLUMNS, "A:1", 1, 1) is None
    assert to_r1c1(RefKind.ROWS, "1:x", 1, 1) is None
    assert to_r1c1(RefKind.ROWS, "$1:2", 2, 1) == "R1:R"
    assert shift_ref(RefKind.CELL, "nope", 1, 1) is None
    assert shift_ref(RefKind.COLUMNS, "A", 1, 1) is None
    assert shift_ref(RefKind.COLUMNS, "A:1", 1, 1) is None
    assert shift_ref(RefKind.COLUMNS, "A:B", 0, -1) is None
    assert shift_ref(RefKind.ROWS, "1", 1, 1) is None
    assert shift_ref(RefKind.ROWS, "1:+x", 1, 1) is None
    assert shift_ref(RefKind.ROWS, "1:2", -1, 0) is None
    assert shift_ref(RefKind.ROWS, "1:2", 1, 0) == "2:3"
    assert shift_ref(RefKind.CELL, "XFD1", 0, 1) is None
    e = Ref(prefix=None, ref_kind=RefKind.CELL, text="bad")
    assert relative_form(e, 1, 1) == "bad"
    assert to_text(shifted(e, 1, 1)) == "#REF!"
    every = parse("LAMBDA(x,x)(A1)+{B1}+-C1%+(D1)+ E1 +SUM(F1:G2)")
    moved = shifted(every, 1, 0)
    assert to_text(moved) == "LAMBDA(x,x)(A2)+{B2}+-C2%+(D2)+ E2 +SUM(F2:G3)"


def test_cells_mapped() -> None:
    e = parse("SUM(Sheet1!A1:B2)+C3+D4:E5+A:A")

    def f(prefix: str | None, first: str, last: str | None) -> tuple[str, str | None] | None:
        del prefix
        if first == "C3":
            return None
        if first == "D4":
            return ("X1", None)
        return (first.lower(), None if last is None else last.lower())

    assert to_text(map_cells(e, f)) == "SUM(Sheet1!a1:b2)+C3+D4:E5+A:A"
    assert prefix_seen(e) == ["Sheet1!", None, None]


def prefix_seen(e: object) -> list[str | None]:
    seen: list[str | None] = []

    def f(prefix: str | None, first: str, last: str | None) -> tuple[str, str | None] | None:
        del first, last
        seen.append(prefix)
        return None

    assert not isinstance(e, str)
    map_cells(parse("SUM(Sheet1!A1:B2)+C3+D4:E5+A:A"), f)
    return seen


def test_last_corners_of_the_grammar() -> None:
    with pytest.raises(FormulaError, match="expected '\\)'"):
        parse("(1")
    assert to_text(parse("['a]b'x]S!A1")) == "['a]b'x]S!A1"
    assert isinstance(parse("[a b]"), Structured)
    with pytest.raises(FormulaError):
        parse("['a")

    def f(prefix: str | None, first: str, last: str | None) -> tuple[str, str | None] | None:
        del prefix, last
        return (first + "x", None)

    assert to_text(map_cells(parse("INDEX(A:A,1):B2"), f)) == "INDEX(A:A,1):B2x"
