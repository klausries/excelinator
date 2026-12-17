# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""The tokenizer and translator of formulas of the openpyxl facade.

Expected values: the same calls on the facade of xlcells (output identical, checked in the root
environment).
"""

from __future__ import annotations

import re

import pytest

from xlframes.openpyxl.formula import Tokenizer
from xlframes.openpyxl.formula.tokenizer import Token, TokenizerError
from xlframes.openpyxl.formula.translate import Translator, TranslatorError

TOKENS: list[tuple[str, list[tuple[str, str, str]], str, str | None]] = [
    ("", [], "", None),
    ("plain text", [("plain text", "LITERAL", "")], "plain text", "LITERAL  plain text:"),
    (
        "=SUM(A1:B2)*2",
        [
            ("SUM(", "FUNC", "OPEN"),
            ("A1:B2", "OPERAND", "RANGE"),
            (")", "FUNC", "CLOSE"),
            ("*", "OPERATOR-INFIX", ""),
            ("2", "OPERAND", "NUMBER"),
        ],
        "=SUM(A1:B2)*2",
        "FUNC OPEN SUM(:",
    ),
    (
        "=1.5E+3-2e-1",
        [("1.5E+3", "OPERAND", "NUMBER"), ("-", "OPERATOR-INFIX", ""), ("2e-1", "OPERAND", "NUMBER")],
        "=1.5E+3-2e-1",
        "OPERAND NUMBER 1.5E+3:",
    ),
    (
        '="a""b"&\'My Sheet\'!A1',
        [('"a""b"', "OPERAND", "TEXT"), ("&", "OPERATOR-INFIX", ""), ("'My Sheet'!A1", "OPERAND", "RANGE")],
        '="a""b"&\'My Sheet\'!A1',
        'OPERAND TEXT "a""b":',
    ),
    (
        "=Table1[[#This Row],[Amount]]",
        [("Table1[[#This Row],[Amount]]", "OPERAND", "RANGE")],
        "=Table1[[#This Row],[Amount]]",
        "OPERAND RANGE Table1[[#This Row],[Amount]]:",
    ),
    ("=#N/A", [("#N/A", "OPERAND", "ERROR")], "=#N/A", "OPERAND ERROR #N/A:"),
    ("=Sheet1!#REF!", [("Sheet1!#REF!", "OPERAND", "RANGE")], "=Sheet1!#REF!", "OPERAND RANGE Sheet1!#REF!:"),
    (
        "={1,2;3,4}",
        [
            ("{", "ARRAY", "OPEN"),
            ("1", "OPERAND", "NUMBER"),
            (",", "SEP", "ARG"),
            ("2", "OPERAND", "NUMBER"),
            (";", "SEP", "ROW"),
            ("3", "OPERAND", "NUMBER"),
            (",", "SEP", "ARG"),
            ("4", "OPERAND", "NUMBER"),
            ("}", "ARRAY", "CLOSE"),
        ],
        "={1,2;3,4}",
        "ARRAY OPEN {:",
    ),
    (
        "=(A1,B2)",
        [
            ("(", "PAREN", "OPEN"),
            ("A1", "OPERAND", "RANGE"),
            (",", "OPERATOR-INFIX", ""),
            ("B2", "OPERAND", "RANGE"),
            (")", "PAREN", "CLOSE"),
        ],
        "=(A1,B2)",
        "PAREN OPEN (:",
    ),
    (
        "=IF(A1>=2,TRUE,FALSE)",
        [
            ("IF(", "FUNC", "OPEN"),
            ("A1", "OPERAND", "RANGE"),
            (">=", "OPERATOR-INFIX", ""),
            ("2", "OPERAND", "NUMBER"),
            (",", "SEP", "ARG"),
            ("TRUE", "OPERAND", "LOGICAL"),
            (",", "SEP", "ARG"),
            ("FALSE", "OPERAND", "LOGICAL"),
            (")", "FUNC", "CLOSE"),
        ],
        "=IF(A1>=2,TRUE,FALSE)",
        "FUNC OPEN IF(:",
    ),
    (
        "=-A1%",
        [("-", "OPERATOR-PREFIX", ""), ("A1", "OPERAND", "RANGE"), ("%", "OPERATOR-POSTFIX", "")],
        "=-A1%",
        "OPERATOR-PREFIX  -:",
    ),
    (
        "=A1 +\n B1",
        [
            ("A1", "OPERAND", "RANGE"),
            (" ", "WHITE-SPACE", ""),
            ("+", "OPERATOR-INFIX", ""),
            ("\n", "WHITE-SPACE", ""),
            ("B1", "OPERAND", "RANGE"),
        ],
        "=A1 +\nB1",
        "OPERAND RANGE A1:",
    ),
    (
        "=A1<>B1",
        [("A1", "OPERAND", "RANGE"), ("<>", "OPERATOR-INFIX", ""), ("B1", "OPERAND", "RANGE")],
        "=A1<>B1",
        "OPERAND RANGE A1:",
    ),
    (
        "=A1<=-B1",
        [
            ("A1", "OPERAND", "RANGE"),
            ("<=", "OPERATOR-INFIX", ""),
            ("-", "OPERATOR-PREFIX", ""),
            ("B1", "OPERAND", "RANGE"),
        ],
        "=A1<=-B1",
        "OPERAND RANGE A1:",
    ),
    (
        "=SUM((1))-(2)+3",
        [
            ("SUM(", "FUNC", "OPEN"),
            ("(", "PAREN", "OPEN"),
            ("1", "OPERAND", "NUMBER"),
            (")", "PAREN", "CLOSE"),
            (")", "FUNC", "CLOSE"),
            ("-", "OPERATOR-INFIX", ""),
            ("(", "PAREN", "OPEN"),
            ("2", "OPERAND", "NUMBER"),
            (")", "PAREN", "CLOSE"),
            ("+", "OPERATOR-INFIX", ""),
            ("3", "OPERAND", "NUMBER"),
        ],
        "=SUM((1))-(2)+3",
        "FUNC OPEN SUM(:",
    ),
    (
        "=F(1)-2",
        [
            ("F(", "FUNC", "OPEN"),
            ("1", "OPERAND", "NUMBER"),
            (")", "FUNC", "CLOSE"),
            ("-", "OPERATOR-INFIX", ""),
            ("2", "OPERAND", "NUMBER"),
        ],
        "=F(1)-2",
        "FUNC OPEN F(:",
    ),
    (
        "=1+-+2",
        [
            ("1", "OPERAND", "NUMBER"),
            ("+", "OPERATOR-INFIX", ""),
            ("-", "OPERATOR-PREFIX", ""),
            ("+", "OPERATOR-PREFIX", ""),
            ("2", "OPERAND", "NUMBER"),
        ],
        "=1+-+2",
        "OPERAND NUMBER 1:",
    ),
    (
        "=A1 B1",
        [("A1", "OPERAND", "RANGE"), (" ", "WHITE-SPACE", ""), ("B1", "OPERAND", "RANGE")],
        "=A1 B1",
        "OPERAND RANGE A1:",
    ),
    (
        "=ROUND(1;2)",
        [
            ("ROUND(", "FUNC", "OPEN"),
            ("1", "OPERAND", "NUMBER"),
            (";", "SEP", "ROW"),
            ("2", "OPERAND", "NUMBER"),
            (")", "FUNC", "CLOSE"),
        ],
        "=ROUND(1;2)",
        "FUNC OPEN ROUND(:",
    ),
    ("=a:'b c'!d", [("a:'b c'!d", "OPERAND", "RANGE")], "=a:'b c'!d", "OPERAND RANGE a:'b c'!d:"),
]

ERRORS: list[tuple[str, type[Exception], str]] = [
    ('="abc', TokenizerError, 'Reached end of formula while parsing string in ="abc'),
    ("='abc", TokenizerError, "Reached end of formula while parsing link in ='abc"),
    ("=[1", TokenizerError, "Encountered unmatched '[' in =[1"),
    ("=#BAD", TokenizerError, "Invalid error code at position 1 in '=#BAD'"),
    ("=A1)", IndexError, "pop from empty list"),
    ("=(1}", TokenizerError, "Mismatched ( and { pair in '=(1}'"),
    ("=A{1}", TokenizerError, "Unexpected character at position 2 in '=A{1}'"),
    ("=A1#N/A", TokenizerError, "Unexpected character at position 3 in '=A1#N/A'"),
]


@pytest.mark.parametrize(("formula", "tokens", "rendered", "first"), TOKENS)
def test_tokens(formula: str, tokens: list[tuple[str, str, str]], rendered: str, first: str | None) -> None:
    t = Tokenizer(formula)
    assert [(x.value, x.type, x.subtype) for x in t.items] == tokens
    assert t.render() == rendered
    assert (repr(t.items[0]) if t.items else None) == first


@pytest.mark.parametrize(("formula", "error", "message"), ERRORS)
def test_errors(formula: str, error: type[Exception], message: str) -> None:
    with pytest.raises(error, match=re.escape(message)):
        Tokenizer(formula)


def test_helpers() -> None:
    t = Tokenizer("=1E+2")
    t.offset, t.token = 3, list("1E")
    assert t.check_scientific_notation()
    assert t.token == ["1", "E", "+"]
    assert t.offset == 4
    t.offset = 1
    assert not t.check_scientific_notation()
    t.token = []
    t.assert_empty_token()
    t.token = ["a"]
    with pytest.raises(TokenizerError, match=re.escape("Unexpected character at position 1 in '=1E+2'")):
        t.assert_empty_token()
    t.assert_empty_token(can_follow=("a",))
    made = [
        Token.make_subexp("(", func=True),
        Token.make_subexp("F(").get_closer(),
        Token.make_subexp("{").get_closer(),
    ]
    made.append(Token.make_subexp("(").get_closer())
    assert [(k.value, k.type, k.subtype) for k in made] == [
        ("(", "FUNC", "OPEN"), (")", "FUNC", "CLOSE"), ("}", "ARRAY", "CLOSE"), (")", "PAREN", "CLOSE"),
    ]  # fmt: skip
    t.offset = 1
    t._parse()  # a second parse is a no-op
    assert len(t.items) == 1


def test_translate() -> None:
    tt = Translator("=A1+$B$1+B$2", "C3")
    assert tt.translate_formula("D5") == "=B3+$B$1+C$2"
    assert tt.translate_formula(row_delta=1, col_delta=1) == "=B2+$B$1+C$2"
    assert Translator("x", "A1").translate_formula("B2") == "x"
    assert Translator("=Sheet!A1", "Sheet!B2").translate_formula("Sheet!B3") == "=Sheet!A2"
    with pytest.raises(TranslatorError, match="Formula out of range"):
        Translator("=A1", "A1").translate_formula(row_delta=-1)
    with pytest.raises(TranslatorError, match=re.escape("Formula cannot be read: =SUM(")):
        Translator("=SUM(", "A1").translate_formula(row_delta=1)
    assert Translator("=#REF!+A2", "A1").translate_formula(row_delta=-1) == "=#REF!+A1"
    assert Translator.translate_row("$3", 2) == "$3"
    assert Translator.translate_row("3", 2) == "5"
    assert Translator.translate_col("$C", 2) == "$C"
    assert Translator.translate_col("C", 2) == "E"
    with pytest.raises(TranslatorError, match="Formula out of range"):
        Translator.translate_row("1", -1)
    with pytest.raises(TranslatorError, match="Formula out of range"):
        Translator.translate_col("A", -1)
    assert [x.value for x in Translator("=A1+1", "A1").get_tokens()] == ["A1", "+", "1"]
