# SPDX-License-Identifier: MIT OR Apache-2.0
"""Conditional formats whose rules have formulas: filled to each cell and decided by the engine."""

from __future__ import annotations

import pytest

from xlframes.look import Looker
from xlframes.look._cond import NO, YES, decide, formula_for, rules, rust_option
from xlframes.model._sheet import DefinedName
from xlframes.xlsx import read_book

from .helpers import data, workbook
from .test_look import RED, cf_book, rule


def test_formulas_are_filled_and_qualified() -> None:
    raw = cf_book(
        rule("B2:C5", 'type="expression" priority="1"', "<formula>AND($A2&gt;2,ROW()=3,COLUMN(),N1,Local)</formula>"),
        rule("A1:A10", 'type="cellIs" priority="2" operator="between"', "<formula>2</formula><formula>4</formula>"),
        rule("A1:A10", 'type="cellIs" priority="3" operator="notBetween"', "<formula>2</formula><formula>4</formula>"),
        rule("A1:A10", 'type="cellIs" priority="4"', "<formula>TODAY()+NOW()</formula>"),
        rule("A1:A10", 'type="cellIs" priority="5" operator="odd"', "<formula>1</formula>"),
        rule("A1:A10", 'type="cellIs" priority="6"', ""),
        rule("A1:A10", 'type="expression" priority="7"', ""),
        rule("A1:A10", 'type="expression" priority="8"', "<formula>SUM(</formula>"),
        rule("bad", 'type="expression" priority="9"', "<formula>1</formula>"),
        dxfs=f"<dxf>{RED}</dxf>",
    )
    book = read_book(raw)
    book.defined_names.append(DefinedName(name="Local", local_sheet=0, value="1"))
    r = rules(book)[0]
    assert formula_for(book, r[0], 3, 2, 46000.25) == (
        "AND('Data'!$A4>2,ROW('Data'!$C$4)=3,COLUMN('Data'!$C$4),'Data'!O3,'Data'!Local)"
    )
    a = "'Data'!$A$3"
    assert formula_for(book, r[1], 2, 0, 0.0) == f"OR(AND({a}>=(2),{a}<=(4)),AND({a}>=(4),{a}<=(2)))"
    assert formula_for(book, r[2], 2, 0, 0.0) == f"NOT(OR(AND({a}>=(2),{a}<=(4)),AND({a}>=(4),{a}<=(2))))"
    assert formula_for(book, r[3], 2, 0, 46000.25) == f"{a}=(46000+46000.25)"
    for k, why in ((4, "cellIs operator odd not understood"), (5, "no formula"),
                   (6, "expression rule without a formula"), (8, "no range")):  # fmt: skip
        with pytest.raises(ValueError, match=why):
            formula_for(book, r[k], 2, 0, 0.0)
    with pytest.raises(ValueError, match="formula not understood: ParseError"):
        formula_for(book, r[7], 2, 0, 0.0)
    for op, sign in (("equal", "="), ("notEqual", "<>"), ("greaterThan", ">"), ("lessThan", "<"),
                     ("greaterThanOrEqual", ">="), ("lessThanOrEqual", "<=")):  # fmt: skip
        r[1].attrs = [("type", "cellIs"), ("operator", op)]
        assert formula_for(book, r[1], 2, 0, 0.0) == f"{a}{sign}(2)"
    assert rust_option(None) == "None"


def test_the_engine_decides_rules() -> None:
    sheet = data(
        '<row r="1"><c r="A1"><v>1</v></c><c r="B1"><f>1/0</f></c><c r="C1" t="inlineStr"><is><t>x</t></is></c>'
        '<c r="D1"><f>A1*2</f><v>2</v></c></row>'
    )
    styles = f'<cellXfs><xf/></cellXfs><dxfs count="1"><dxf>{RED}</dxf></dxfs>'
    raw = workbook(
        sheet
        + rule("A1", 'type="expression" priority="1"', "<formula>A1=1</formula>")
        + rule("A1", 'type="expression" priority="2"', "<formula>1/0</formula>")
        + rule("A1", 'type="expression" priority="3"', '<formula>"text"</formula>')
        + rule("A1", 'type="expression" priority="4"', "<formula>INDIRECT(C1)</formula>")
        + rule("A1", 'type="expression" priority="5"', "<formula>D1=2</formula>")
        + rule("A1", 'type="expression" priority="6"', "<formula>SUM(</formula>"),
        styles=styles,
        names=["xl-look scratch"],
    )
    book = read_book(raw)
    every = rules(book)
    hits = decide(book, every, [(0, k, 0, 0) for k in range(6)], 46000.0)
    assert hits[0] == YES
    assert hits[1] == NO
    assert hits[2] == NO
    assert hits[3].state == "unknown"
    assert hits[3].why.startswith("formula not computed")
    assert hits[4] == YES
    assert hits[5].state == "unknown"
    assert decide(book, every, [(0, 5, 0, 0)], 0.0)[0].state == "unknown"
    look = Looker(book).look(0, 0, 0)
    assert look.value("fill_color") == "FF0000"
    assert look.attrs["fill_color"].certain


def test_a_rule_left_blank_is_not_decided() -> None:
    raw = workbook(
        data('<row r="1"><c r="A1"><v>1</v></c></row>')
        + rule("A1", 'type="expression" priority="1"', "<formula>Z9</formula>"),
        styles=f'<cellXfs><xf/></cellXfs><dxfs count="1"><dxf>{RED}</dxf></dxfs>',
    )
    book = read_book(raw)
    hit = decide(book, rules(book), [(0, 0, 0, 0)], 0.0)[0]
    assert hit == NO


def test_an_undecided_rule_that_stops_makes_the_rest_uncertain() -> None:
    sheet = data('<row r="1"><c r="A1"><v>1</v></c><c r="C1" t="inlineStr"><is><t>x</t></is></c></row>')
    styles = f'<cellXfs><xf/></cellXfs><dxfs count="2"><dxf>{RED}</dxf><dxf><font><b/></font></dxf></dxfs>'
    raw = workbook(
        sheet
        + rule("A1", 'type="expression" priority="1"', "<formula>INDIRECT(C1)</formula>", dxf=1)
        + rule("A1", 'type="expression" priority="2" stopIfTrue="1"', "<formula>INDIRECT(C1)</formula>", dxf=1)
        + rule("A1", 'type="expression" priority="3"', "<formula>A1=1</formula>"),
        styles=styles,
    )
    look = Looker(read_book(raw)).look(0, 0, 0)
    assert look.value("fill_color") == "FF0000"
    assert look.attrs["fill_color"].certain is False
    assert look.attrs["bold"].certain is False
    assert len(look.undecided) == 2
