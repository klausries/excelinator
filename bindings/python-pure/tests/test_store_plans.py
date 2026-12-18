# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# ruff: noqa: E501, FBT003 - tables of cases, one to a line; flags given as Rust's functions take them
"""The parts of `xlframes.store._plans` that need no workbook: values, summaries, plans as JSON, columns."""

from __future__ import annotations

import datetime as dt
import json
import math
import re

import polars as pl
import pytest

from xlframes.engine._core import Unsupported
from xlframes.engine._ir import NULL, DataType, Expr, Lit, Op, Plan, Series, col, lit, plan_json, when
from xlframes.formula import parse
from xlframes.store import _plans
from xlframes.store._plans import (
    _Data,
    _mixed_text,
    _put,
    _result_data,
    _row_by_row,
    _typed,
    _v_is_text,
    _v_of_json,
    number_text,
    plan_from_json,
    plan_from_value,
    reads_column,
    result_data,
    summary,
    v_num,
    v_text,
    value_at,
)


def test_values_as_a_calculation_takes_them() -> None:
    assert [v_num(x) for x in (True, False, 2.5, "x", None)] == [1.0, 0.0, 2.5, None, None]
    assert [v_text(x) for x in ("x", 1.0, None)] == ["x", None, None]
    assert [_v_is_text(x) for x in ("x", None, False, True, 0.0, 1.0)] == [True, True, True, False, True, False]
    assert [_v_of_json(x) for x in (True, "t", 3, 2.5, None, [1])] == [True, "t", 3.0, 2.5, None, None]


def test_numbers_are_written_as_python_writes_them() -> None:
    assert number_text(3.0) == "3"
    assert number_text(-0.5) == "-0.5"
    assert number_text(1.5e-7) == "1.5e-07"
    assert number_text(1.25e20) == "125000000000000000000"
    assert number_text(1.5e16) == "15000000000000000"
    assert number_text(0.0001) == "0.0001"
    assert number_text(1e300) == "1e+300"
    # Of two shortest spellings as near, Rust takes the one further from zero.
    assert number_text(2.1800003051757812) == "2.1800003051757813"
    assert number_text(-1.5e-300) == "-1.5e-300"
    assert _mixed_text(_Data("Float64", [2.1800003051757812]), 0) == "2.1800003051757813"
    assert _mixed_text(_Data("Float64", [1.25e20]), 0) == "1.25e+20"
    assert _mixed_text(_Data("Float64", [math.nan]), 0) == "nan"


def test_a_range_is_summed_up_by_its_numbers() -> None:
    column = pl.Series([1.5, None, 2.5])
    text = pl.Series(["7"])
    whole = pl.Series([2, None], dtype=pl.Int64)
    got = summary([column, text, 4.0, True, "x", None])
    assert got == (8.0, 3.0, 1.5, 4.0, 1.5 * 1.5 + 2.5 * 2.5 + 16.0)
    assert summary([]) == (0.0, 0.0, None, None, 0.0)
    assert summary([whole]) == (2.0, 1.0, 2.0, 2.0, 4.0)
    # A NaN is passed over by the smallest and the largest, as Rust's `f64::min` does.
    nan = summary([math.nan, 1.0, math.nan])
    assert nan[2:4] == (1.0, 1.0)


def test_serial_numbers_become_dates_where_the_workbook_shows_them() -> None:
    # 2026-01-31 is day 46053 of the 1900 system and day 20484 since 1970.
    assert _typed([46_053.0, None], "Date", False) == _Data("Date", [20_484, None])
    assert _typed([46_053.5], "Date", False) == _Data("Datetime", [20_484 * 86_400_000 + 43_200_000])
    assert _typed([0.5, None], "Time", False) == _Data("Time", [43_200_000_000_000, None])
    assert _typed([1.5, None], "Duration", False) == _Data("Duration", [129_600_000, None])
    assert _typed([24_107.0], "Date", True) == _Data("Date", [0])
    # Before March 1900 a serial is one ahead of the days.
    assert _typed([59.0], "Date", False) == _Data("Date", [-25_509])
    assert value_at(_typed([59.0], "Date", False).series("d"), 0, False) == 59.0
    assert _typed([None], "Datetime", False) == _Data("Datetime", [None])


def test_values_of_columns() -> None:
    def at(s: pl.Series, k: int = 0, date1904: bool = False) -> _plans.V:  # noqa: FBT001, FBT002
        return value_at(s, k, date1904)

    assert at(pl.Series([None], dtype=pl.Null)) is None
    assert at(pl.Series([True])) is True
    assert at(pl.Series([3])) == 3.0
    assert at(pl.Series([2.5])) == 2.5
    assert at(pl.Series(["a"])) == "a"
    assert at(pl.Series([None], dtype=pl.Int64)) is None
    assert at(pl.Series([1]), 5) is None
    assert at(pl.Series([dt.date(2026, 1, 31)])) == 46_053.0
    assert at(pl.Series([dt.date(1904, 1, 1)]), 0, True) == 0.0
    assert at(pl.Series([dt.datetime(2026, 1, 31, 12)], dtype=pl.Datetime("ms"))) == 46_053.5
    assert at(pl.Series([dt.time(12)])) == 0.5
    assert at(pl.Series([dt.timedelta(days=1, hours=12)], dtype=pl.Duration("ms"))) == 1.5


def out(r: list[float | None], rt: list[str | None]) -> pl.DataFrame:
    return pl.DataFrame([pl.Series("_r", r, dtype=pl.Float64), pl.Series("_rt", rt, dtype=pl.String)])


def test_results_become_columns() -> None:
    with pytest.raises(Unsupported, match="the plan gave no _rt"):
        result_data(pl.DataFrame({"_r": [1.0]}), False, None, False)
    assert result_data(out([1.0, 0.0, None], [None] * 3), True, None, False).to_list() == [True, False, None]
    assert result_data(out([46_053.0], [None]), False, "Date", False).to_list() == [dt.date(2026, 1, 31)]
    texts = result_data(out([2.0, 1.5, None, None], ["a", None, None, ""]), False, "Date", False)
    assert texts.to_list() == ["a", "1.5", None, None]
    assert result_data(out([2.0, math.inf, None], [None] * 3), False, None, False).to_list() == [2, None, None]
    assert result_data(out([2.5, 1e16], [None, None]), False, None, False).to_list() == [2.5, 1e16]
    assert result_data(out([None], [None]), False, None, False).dtype == pl.Float64


def test_values_of_mixed_kinds_as_text() -> None:
    def text(kind: str, v: object) -> str | None:
        return _mixed_text(_Data(kind, [v]), 0)

    assert text("Int64", 3) == "3"
    assert text("Float64", 2.5) == "2.5"
    assert text("Date", 20_484) == "2026-01-31 00:00:00"
    assert text("Datetime", 20_484 * 86_400_000 + 1_000) == "2026-01-31 00:00:01"
    assert text("Time", 43_200_000_000_000) == "12:00:00"
    assert text("Duration", 86_400_000) == "1 day, 0:00:00"
    assert text("Boolean", True) == "true"
    assert text("Boolean", False) == "false"
    assert text("String", "x") == "x"
    assert text("Null", None) is None
    assert text("Int64", None) is None
    assert _mixed_text(_Data("Int64", []), 3) is None


@pytest.mark.parametrize(
    ("into", "k", "source", "j", "want"),
    [
        (_Data("Int64", [1, 2]), 5, _Data("Int64", [3]), 0, _Data("Int64", [1, 2])),
        (_Data("Int64", [1, 2]), 0, _Data("Int64", [3]), 4, _Data("Int64", [1, 2])),
        (_Data("Null", [None, None]), 1, _Data("Int64", [3]), 0, _Data("Int64", [None, 3])),
        (_Data("String", [None, None]), 0, _Data("Float64", [1.5]), 0, _Data("Float64", [1.5, None])),
        (_Data("Null", [None]), 0, _Data("Null", [None]), 0, _Data("Null", [None])),
        (_Data("Float64", [1.0]), 0, _Data("Int64", [4]), 0, _Data("Float64", [4.0])),
        (_Data("Float64", [1.0]), 0, _Data("Int64", [None]), 0, _Data("Float64", [None])),
        (_Data("Int64", [1, 2]), 0, _Data("Float64", [2.5]), 0, _Data("Float64", [2.5, 2.0])),
        (_Data("Int64", [1, None]), 0, _Data("String", ["x"]), 0, _Data("String", ["x", None])),
        (_Data("String", ["a"]), 0, _Data("Int64", [3]), 0, _Data("String", ["3"])),
        (_Data("Int64", [1, 2]), 0, _Data("Boolean", [None]), 0, _Data("Int64", [None, 2])),
        (_Data("Date", [1]), 0, _Data("Date", [2]), 0, _Data("Date", [2])),
    ],
)
def test_a_value_is_put_into_a_column(into: _Data, k: int, source: _Data, j: int, want: _Data) -> None:
    _put(into, k, source, j)
    assert into == want


def every_node() -> Plan:
    """A plan with a node of every kind and a function with every kind of parameter."""
    a, b = col("a"), col("t")
    s = lit(Series(name="k", kind="f64", values=(1.0, None, math.nan, math.inf, -math.inf)))
    parts = [
        a.add(lit(1.5)).fill_null(lit(0.0)), a.flagged("cum_sum", flag=True), a.gather(lit(0), null_on_oob=False),
        a.search_sorted(lit(1.0), side="left", descending=False), a.search_sorted(lit(1.0), side="right", descending=True),
        a.replace_strict(s, s, lit(0.0), DataType.FLOAT64), a.replace_strict(s, s, None, None),
        b.str_extract(lit("x"), 1), b.str_contains(lit("x"), strict=True), when(a.eq(lit(1)), lit("x"), lit(NULL)),
        lit(1, "i32"), lit(2, "u32"), lit(3, "u64"), lit(True), lit("s"), a.cast(DataType.STRING),
        lit(Series(name="i", kind="i64", values=(1, 2))), lit(Series(name="s", kind="str", values=("a", None))),
        lit(Series(name="t", kind="str", values=("a",))), lit(Series(name="b", kind="bool", values=(True, None))),
        a.function("sum"), a.unary("abs"),
    ]  # fmt: skip
    return Plan(
        steps=((("_t0", parts[0]),),), outputs=tuple((f"o{k}", p) for k, p in enumerate(parts)), broadcast=False
    )


def test_a_plan_comes_back_from_its_json() -> None:
    plan = every_node()
    text = plan_json(plan)
    back = plan_from_json(text)
    assert plan_json(back) == text
    assert plan_from_value({"nodes": [], "steps": [], "outputs": []}).broadcast
    # Parts that are shared there are shared here.
    shared = plan_from_value(json.loads(plan_json(Plan(outputs=(("a", col("x")),) * 2))))
    assert shared.outputs[0][1] is shared.outputs[1][1]


@pytest.mark.parametrize(
    ("value", "why"),
    [
        ({}, "a plan has nodes"),
        ({"nodes": [["what"]]}, 'node 0 of the plan is not understood: ["what"]'),
        ({"nodes": []}, "a plan has steps"),
        ({"nodes": [], "steps": [1]}, "a step is a list"),
        ({"nodes": [], "steps": [[[1, 0]]]}, "a named expression is [name, node]"),
        ({"nodes": [], "steps": [[["a", 0]]]}, "a: no such node"),
        ({"nodes": [], "steps": []}, "a plan has outputs"),
    ],
)
def test_a_plan_that_is_not_understood(value: object, why: str) -> None:
    with pytest.raises(Unsupported, match=re.escape(why)):
        plan_from_value(value)


@pytest.mark.parametrize(
    "node",
    [
        "x", ["col"], ["lit", "bool", 1], ["lit", "i32", "x"], ["lit", "u32", -1], ["lit", "f64", "x"], ["lit", "str", 1],
        ["lit", "huh", 1], ["series", "s"], ["series", "s", "f64", ["x"]], ["series", "s", "i64", [None]],
        ["series", "s", "str", [1]], ["series", "s", "bool", [1]], ["series", "s", "huh", []], ["bin", "^", 0, 0],
        ["when", 0, 0, 9], ["cast", 0, "Huh"], ["fn", "abs", 0], ["fn", 1, [0]], ["fn", "abs", [9]], ["fn", "huh", [0]],
        ["fn", "any", [0]], ["fn", "replace_strict", [0], True], ["fn", "replace_strict", [0], True, "Huh"],
        ["fn", "replace_strict", [0], 1, None], ["fn", "search_sorted", [0], "left"], ["fn", "str.extract", [0], -1],
    ],
)  # fmt: skip
def test_a_node_that_is_not_understood(node: object) -> None:
    with pytest.raises(Unsupported, match="node 1 of the plan is not understood"):
        plan_from_value({"nodes": [["col", "a"], node], "steps": [], "outputs": []})


def test_plans_are_json() -> None:
    with pytest.raises(Unsupported, match="a plan is JSON"):
        plan_from_json("{")
    lits = plan_from_value({"nodes": [["lit", "i32", 2**31], ["lit", "u32", 2**32 + 1]], "steps": [], "outputs": []})
    assert lits.steps == ()


def test_plans_that_work_row_by_row() -> None:
    a = col("a")
    assert _row_by_row(Plan(outputs=(("_r", a.unary("abs").add(lit(1.0))),)))
    assert not _row_by_row(Plan(outputs=(("_r", a.function("sum")),)))
    assert not _row_by_row(Plan(outputs=(("_r", lit(Series(name="s", kind="i64", values=(1,)))),)))
    shared = a.add(a)
    assert _row_by_row(Plan(outputs=(("_r", shared), ("_rt", shared))))


@pytest.mark.parametrize(
    ("formula", "col", "reads"),
    [
        ("A1+1", 1, True), ("B1+1", 1, False), ("1:1", 5, True), ("A:C", 2, True), ("A:C", 4, False), ("$B:$B", 2, True),
        ("A1:C1", 2, True), ("A1:C1", 4, False), ("A1:X", 1, True), ("Orders[qty]", 9, True), ("SUM(A1,B1)", 2, True),
        ("-A1", 1, True), ("A1%", 1, True), ("(A1)", 1, True), ("{1,2;3,4}", 1, False), ("LAMBDA(x,x)(A1)", 1, True),
        ('"x"', 1, False), ("Name", 1, False), ("A1 + B1", 2, True), ("1:1:B1", 2, True),
    ],
)  # fmt: skip
def test_whether_a_formula_reads_a_column(formula: str, col: int, reads: bool) -> None:  # noqa: FBT001
    assert reads_column(parse(formula), col) == reads


def test_reads_column_of_ranges_spelled_otherwise() -> None:
    # A range of columns that does not name two columns, and one that names a name.
    assert reads_column(parse("A:A"), 1)
    assert reads_column(parse("A1:Name"), 3)


def test_the_kinds_of_a_column_round_trip() -> None:
    for s in [
        pl.Series("x", [None, None], dtype=pl.Null), pl.Series("x", [True, None]), pl.Series("x", [1, None]),
        pl.Series("x", [1.5, None]), pl.Series("x", ["a", None]), pl.Series("x", [dt.date(2026, 1, 1), None]),
        pl.Series("x", [dt.datetime(2026, 1, 1, 1), None], dtype=pl.Datetime("ms")), pl.Series("x", [dt.time(1), None]),
        pl.Series("x", [dt.timedelta(hours=1), None], dtype=pl.Duration("ms")),
    ]:  # fmt: skip
        assert _Data.of(s).series("x").equals(s)


def test_lit_kinds() -> None:
    assert Lit(kind="null").value is None
    assert Expr("bin", Op.PLUS, (col("a"), col("b"))).columns() == ["a", "b"]
    assert _result_data(out([1.0], ["x"]), False, None, False) == _Data("String", ["x"])
