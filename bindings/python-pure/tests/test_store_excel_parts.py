# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, ISC004, SLF001 - tables of cases, one to a line; the helpers of the module are tested
# pyright: reportPrivateUsage=false
"""The parts of a store's Excel file: Polars as Excel formulas, PivotTables as formulas, rules of a sheet as notes."""

from __future__ import annotations

import pytest

from xlframes.model._sheet import CondFormat, CondRule, Validation
from xlframes.store import _excel, _pivot_excel, _pl_excel
from xlframes.store._said import StoreError
from xlframes.xlsx import Book, SheetInfo

GOOD = [
    ('pl.col("menge") * pl.col("preis")', "=[@menge]*[@preis]"),
    ('(pl.col("a") + 1) / 2', "=([@a]+1)/2"),
    ('pl.when(pl.col("a") > 2).then(pl.lit("viel")).otherwise(pl.lit("wenig"))', '=IF([@a]>2,"viel","wenig")'),
    ('pl.when(pl.col("a") > 2).then(1).when(pl.col("a") > 1).then(2).otherwise(3)', "=IF([@a]>2,1,IF([@a]>1,2,3))"),
    ('pl.when(pl.col("a") > 2).then(1)', '=IF([@a]>2,1,"")'),
    ('pl.when(pl.col("a") > 2).then(1).otherwise(0).abs()', "=ABS(IF([@a]>2,1,0))"),
    ('pl.col("betrag").round(2).abs()', "=ABS(ROUND([@betrag],2))"), ('pl.col("b").round()', "=ROUND([@b],0)"),
    ('pl.col("name").str.to_uppercase()', "=UPPER([@name])"), ('pl.col("n").str.to_lowercase()', "=LOWER([@n])"),
    ('pl.col("n").str.len_chars()', "=LEN([@n])"), ('pl.col("n").str.strip_chars()', "=TRIM([@n])"),
    ('pl.col("n").str.contains("ab")', '=ISNUMBER(SEARCH("ab",[@n]))'),
    ('pl.col("n").str.contains("a.b", literal=True)', '=ISNUMBER(SEARCH("a.b",[@n]))'),
    ('pl.col("n").str.starts_with("x")', '=LEFT([@n],LEN("x"))="x"'),
    ('pl.col("betrag") / pl.col("betrag").sum()', "=[@betrag]/SUM(T[betrag])"),
    ('pl.col("b") / (pl.col("b") + 1)', "=[@b]/(([@b]+1))"), ('pl.col("b") / pl.col("c") * 2', "=[@b]/[@c]*2"),
    ('pl.col("b").mean() + pl.col("b").min() + pl.col("b").max() + pl.col("b").count() + pl.col("b").len()'
     ' + pl.col("b").median()', "=AVERAGE(T[b])+MIN(T[b])+MAX(T[b])+COUNT(T[b])+ROWS(T[b])+MEDIAN(T[b])"),
    ('pl.col("betrag").sum().over("region")', "=SUMIFS(T[betrag],T[region],[@region])"),
    ('pl.col("b").mean().over("r")', "=AVERAGEIFS(T[b],T[r],[@r])"), ('pl.col("b").min().over("r")', "=MINIFS(T[b],T[r],[@r])"),
    ('pl.col("b").max().over("r")', "=MAXIFS(T[b],T[r],[@r])"), ('pl.col("b").count().over("r")', "=COUNTIFS(T[r],[@r])"),
    ('pl.col("b").len().over("r")', "=COUNTIFS(T[r],[@r])"),
    ('(pl.col("a") == 1) & ~(pl.col("b") != "x")', '=AND(([@a]=1),NOT(([@b]<>"x")))'),
    ('(pl.col("a") <= 1) | (pl.col("a") >= 2) | (pl.col("a") < 0)', "=OR(OR(([@a]<=1),([@a]>=2)),([@a]<0))"),
    ('pl.col("d").dt.year()', "=YEAR([@d])"), ('pl.col("d").dt.month()', "=MONTH([@d])"), ('pl.col("d").dt.day()', "=DAY([@d])"),
    ("pl.col('a') ** 2 % 3", "=MOD([@a]^2,3)"), ('-pl.col("a") - .5 + 1_000', "=-[@a]-.5+1000"),
    ('pl.col("a").sqrt().log().exp().floor()', "=INT(EXP(LN(SQRT([@a]))))"), ('pl.col("a").log(10)', "=LOG([@a],10)"),
    ('pl.col("a").is_null()', "=ISBLANK([@a])"), ('pl.col("a").is_not_null()', "=NOT(ISBLANK([@a]))"),
    ('pl.col("a").fill_null(0).alias("x")', "=IF(ISBLANK([@a]),0,[@a])"), ("True & False", "=AND(TRUE,FALSE)"),
    ('polars.col("a\\"b")', '=[@a"b]'), ('pl.col("a").str.to_uppercase().str.len_chars()', "=LEN(UPPER([@a]))"),
]  # fmt: skip


@pytest.mark.parametrize(("expr", "formula"), GOOD)
def test_polars_as_excel(expr: str, formula: str) -> None:
    assert _pl_excel.formula(expr, "T") == formula


BAD = [
    ('pl.col("a").rolling_mean(3)', ".rolling_mean has no formula in Excel"),
    ('pl.col("a").str.extract("x")', ".str.extract has no formula in Excel"),
    ('pl.col("a").str.contains("a.b")', ".str.contains has no formula in Excel"),
    ('pl.col("a").dt.hour()', ".dt.hour has no formula in Excel"),
    ('pl.col("a").median().over("g")', "MEDIAN of a group has no formula in Excel"),
    ('pl.col("a").sum().over(pl.col("g"))', ".over takes the name of a column, in quotes"),
    ("pl.col(a)", 'Name("a") is not read here'), ("pl.col(1)", "pl.col takes the name of a column, in quotes"),
    ('pl.lit("it""s")', '"," is missing'), ("pl.col()", "pl.col takes the name of a column, in quotes"), ("pl.sum()", "pl.sum has no formula in Excel"),
    ('pl.when(pl.col("a")).then(1).then(2)', ".then after pl.when is not read"),
    ('pl.when(pl.col("a")).foo(1)', ".foo after pl.when is not read"), ('pl.col("a") +', "the expression ends too soon"),
    ('pl.col("a").abs(', "the expression ends too soon"), ('pl.col("a").round(2 3)', '"," is missing'),
    ("pl.lit()", ".lit needs its argument"), ('pl.col("a") @ 2', '"@" is not read in an expression'),
    ('pl.col("a', "a text lacks its closing quote"), ('pl.col("a").', "a name is missing after the dot"),
    ('pl.col("a")(1)', "only a function or method is called"), ("pl", "an expression stops half-way"),
    ('pl.col("a").str', "an expression stops half-way"), ("pl.col", "an expression stops half-way"),
    (")", 'Op(")") is not read here'), ('pl.col("a") 1', "the expression goes on after [@a]"),
    ("x", 'Name("x") is not read here'), ('pl.col("a").fill_null()', ".fill_null needs its argument"),
    ('pl.col("a").log(1, 2', '"," is missing'), ('(pl.col("a")', '")" is missing'),
]  # fmt: skip


@pytest.mark.parametrize(("expr", "why"), BAD)
def test_what_excel_has_not_is_said(expr: str, why: str) -> None:
    with pytest.raises(StoreError) as e:
        _pl_excel.formula(expr, "T")
    assert str(e.value) == why


NOTE = {
    "columns": [{"name": "region"}, {"name": "menge"}, {"name": "preis"}],
    "measures": [{"name": "Umsatz", "formula": "=SUMME(menge*preis)"}, {"name": "Teuerster", "formula": "=MAX(preis)"},
                 {"name": "Schnitt", "formula": "=AVERAGE(menge*preis)"}],
}  # fmt: skip


def test_a_pivot_table_as_formulas() -> None:
    steps: list[object] = [
        {"op": "source", "table": "T"},
        {"op": "group", "by": ["region"], "values": [
            {"name": "n", "how": "count"}, {"name": "summe", "column": "menge", "how": "sum"}, {"measure": "Umsatz"},
            {"measure": "Teuerster"}, {"name": "mitte", "column": "menge", "how": "median"}, {"measure": "Schnitt"},
        ]},
        {"op": "sort", "by": [{"column": "Umsatz", "desc": True}]},
    ]  # fmt: skip
    got = _pivot_excel.formulas(steps, NOTE, "T")
    assert got[:4] == [
        ("n", "COUNTIFS(T[region],[@region])"), ("summe", "SUMIFS(T[menge],T[region],[@region])"),
        ("Umsatz", "SUMPRODUCT((T[region]=[@region])*(T[menge]*T[preis]))"),
        ("Teuerster", "MAXIFS(T[preis],T[region],[@region])"),
    ]  # fmt: skip
    assert isinstance(got[4][1], StoreError)
    assert got[5] == ("Schnitt", "SUMPRODUCT((T[region]=[@region])*(T[menge]*T[preis]))/COUNTIFS(T[region],[@region])")
    whole = _pivot_excel.formulas([steps[0], {"op": "group", "values": [{"measure": "Umsatz"}, {"measure": "Schnitt"}]}],
                                  NOTE, "T")  # fmt: skip
    assert whole == [("Umsatz", "SUMPRODUCT(T[menge]*T[preis])"), ("Schnitt", "SUMPRODUCT(T[menge]*T[preis])/ROWS(T)")]
    with pytest.raises(StoreError, match="made in other steps"):
        _pivot_excel.formulas([steps[0], {"op": "filter"}, steps[1]], NOTE, "T")
    with pytest.raises(StoreError, match="made in other steps"):
        _pivot_excel.formulas([steps[0]], NOTE, "T")
    with pytest.raises(StoreError, match="does not start from a table"):
        _pivot_excel.formulas([], NOTE, "T")
    spaced = _pivot_excel.formulas([steps[0], {"op": "group", "by": ["mit Leer"], "values": []}],
                                   {"columns": [{"name": "mit Leer"}]}, "T")  # fmt: skip
    assert spaced == []


def _rule(kind: str, inner: str = "", dxf: str | None = None, **attrs: str) -> CondRule:
    return CondRule(attrs=(("type", kind), *attrs.items()), inner=inner, dxf=dxf)


def test_the_looks_of_a_sheet_become_notes() -> None:
    red = '<font><b/><color rgb="FF9C0006"/></font><fill><patternFill><bgColor rgb="FFFFC7CE"/></patternFill></fill>'
    sheet = SheetInfo(name="S", cond_formats=[
        CondFormat(sqref="B2:B10", rules=(
            _rule("dataBar", '<dataBar><color rgb="FF638EC6"/></dataBar>'), _rule("dataBar"),
            _rule("colorScale", '<colorScale><color rgb="FFF8696B"/><color rgb="FF63BE7B"/></colorScale>'),
            _rule("colorScale", '<colorScale><color rgb="FFF8696B"/></colorScale>'),
            _rule("duplicateValues", dxf=red), _rule("top10", rank="3", bottom="1"), _rule("top10"),
            _rule("expression", "<formula>B2&gt;C2</formula>", '<font><b val="1"/></font>'),
            _rule("expression", "<formula>B3&gt;1</formula>"), _rule("expression", "<formula>Rate&gt;1</formula>"),
            _rule("expression", "<formula>Z2&gt;1</formula>"), _rule("expression"), _rule("expression", "<formula>(</formula>"),
            _rule("cellIs", "<formula>5</formula>", operator="greaterThan"),
            _rule("cellIs", "<formula>C2</formula>", operator="notEqual"),
            _rule("cellIs", "<formula>5</formula>", operator="between"), _rule("cellIs", "<formula>C9</formula>", operator="equal"),
            _rule("aboveAverage"), _rule("duplicateValues", dxf="<font><i/></font><fill><patternFill/></fill>"),
            _rule("duplicateValues", dxf="<font><b/></font>"),
            _rule("duplicateValues", dxf='<fill><patternFill><bgColor rgb="FF00FF00"/></patternFill></fill>'),
        )),
        CondFormat(sqref="C:C", rules=(_rule("duplicateValues"),)),
        CondFormat(sqref="A2:A5 A6:A10", rules=(_rule("duplicateValues"),)),
        CondFormat(sqref="A3:A10", rules=(_rule("duplicateValues"),)),
        CondFormat(sqref="A2:B10", rules=(_rule("duplicateValues"),)),
        CondFormat(sqref="", rules=(_rule("duplicateValues"),)),
        CondFormat(sqref="1A:2B", rules=(_rule("duplicateValues"),)),
    ], validations=[
        Validation(attrs=(("type", "list"), ("allowBlank", "0"), ("sqref", "A2:A10")), formula1='"x, y,z"'),
        Validation(attrs=(("type", "list"), ("sqref", "A2:A10")), formula1="$Z$1:$Z$3"),
        Validation(attrs=(("type", "decimal"), ("sqref", "B2:B10")), formula1="1", formula2=" 2.5 "),
        Validation(attrs=(("type", "whole"), ("operator", "greaterThan"), ("sqref", "B2:B10")), formula1="3"),
        Validation(attrs=(("type", "date"), ("operator", "lessThanOrEqual"), ("sqref", "C2:C10")), formula1="45000"),
        Validation(attrs=(("type", "date"), ("operator", "greaterThanOrEqual"), ("sqref", "C2:C10")), formula1="x"),
        Validation(attrs=(("type", "decimal"), ("operator", "equal"), ("sqref", "C2:C10")), formula1="1"),
        Validation(attrs=(("type", "custom"), ("sqref", "C2:C10")), formula1="C2>B2"),
        Validation(attrs=(("type", "custom"), ("sqref", "C2:C10")), formula1="C5>1"),
        Validation(attrs=(("type", "textLength"), ("sqref", "C2:C10")), formula1="1"),
        Validation(attrs=(("type", "decimal"), ("operator", "lessThan"), ("sqref", "B3:B10")), formula1="1"),
        Validation(attrs=(("type", "decimal"),), formula1="1"),
        Validation(attrs=(("type", "decimal"), ("sqref", "E2:E10")), formula2="7"),
        Validation(attrs=(("type", "decimal"), ("operator", "lessThan"), ("sqref", "E2:E10")), formula1="x"),
        Validation(attrs=(("type", "decimal"), ("sqref", "E2:E10")), formula1="1"),
    ])  # fmt: skip
    wb = Book(sheets=[SheetInfo(name="Other"), sheet])
    note = {"sheet": "S", "ref": "A1:F10", "columns": [{"name": "a"}, {"name": "b"}, {"name": "c"}, {"x": 1}, {"name": "d"},
                                                       {"name": "e"}]}  # fmt: skip
    looks, left = _excel.taken_looks(wb, note)
    rules_b, check_b = looks["b"]
    assert rules_b == [
        {"kind": "bar", "fill": "#638ec6"}, {"kind": "bar", "fill": "#9ecae1"},
        {"kind": "scale", "colors": ["#f8696b", "#63be7b"]},
        {"kind": "duplicate", "bold": True, "color": "#9c0006", "fill": "#ffc7ce"},
        {"kind": "top", "n": 3, "bottom": True}, {"kind": "top", "n": 10, "bottom": False},
        {"kind": "when", "when": "=[@b]>[@c]", "bold": True}, {"kind": "when", "when": "=[@b]>5"},
        {"kind": "when", "when": "=[@b]<>[@c]"}, {"kind": "duplicate"},
        {"kind": "duplicate", "bold": True}, {"kind": "duplicate", "fill": "#00ff00"},
    ]  # fmt: skip
    assert check_b == {"min": 3.0, "max": 2.5}
    # (Every range of a rule must cover the column: A2:A5 A6:A10 does not.)
    assert looks["a"] == ([], {"required": True, "among": ["x", "y", "z"]})
    assert looks["c"] == ([{"kind": "duplicate"}], {"max": "2023-03-15", "when": "=[@c]>[@b]"})
    assert looks["d"] == ([], {"max": 7.0, "min": 1.0})
    assert "e" not in looks
    assert left == 42 - 23
    assert _excel.taken_looks(wb, {"sheet": "Nope"}) == ({}, 0)
    assert _excel.taken_looks(wb, {"sheet": "S", "ref": "A1"}) == ({}, 0)
    assert _excel.taken_looks(wb, {"sheet": "S", "ref": "A:C"}) == ({}, 0)
    assert _excel.taken_looks(wb, {"sheet": "S", "ref": "1:2"}) == ({}, 0)


def test_rules_of_a_row_by_names() -> None:
    assert _excel._of_row("=1+", ["a"], absolute=False) is None
    assert _excel._of_row("=ab1>2", ["AB1"], absolute=True) == "$A2>2"
    assert _excel._of_row("=C3>2", ["a"], absolute=True) == "C3>2"
    assert _excel._of_row("=[@[a]]>2", ["a"], absolute=False) == "A2>2"
    assert _excel._of_row("=[#Data]>2", ["a"], absolute=False) is None


@pytest.mark.parametrize(("x", "text"), [
    (3.0, "3"), (2.5, "2.5"), (1e20, "100000000000000000000"), (1e-7, "0.0000001"), (-0.0, "-0"), (-1e-5, "-0.00001"),
    (1.2345678901234567e19, "12345678901234567000"), (float("nan"), "NaN"), (float("inf"), "inf"), (float("-inf"), "-inf"),
])  # fmt: skip
def test_numbers_as_rust_shows_them(x: float, text: str) -> None:
    assert _excel._f64_text(x) == text


def test_places_of_a1() -> None:
    assert _excel._place("$C$3") == (2, 2)
    assert _excel._place("c") == (None, 2)
    assert _excel._place("3") is None
    assert _excel._place("A0") is None
    assert _excel._place("A+2") == (1, 0)
    assert _excel._place("A2x") is None
    assert _excel._place("AAAAAAAAA1") is None
    assert _excel._place("A99999999999") is None
    assert _excel._rust_f64("1e3") == 1000.0
    assert _excel._rust_f64("x") is None
