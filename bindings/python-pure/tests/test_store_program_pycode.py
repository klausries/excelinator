# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, FBT003 - tables of cases, one to a line; flags given as Rust's functions take them
"""Plans as Python source (`xlframes.store._pycode`): every node as the Rust side writes it, and the text runs."""

from __future__ import annotations

import polars as pl
import pytest

from xlframes.engine._exec import run
from xlframes.engine._ir import NULL, DataType, Expr, Lit, Plan, Series, col, lit, max_horizontal, min_horizontal, when
from xlframes.store._pycode import plan_python, quote
from xlframes.store._said import StoreError


def test_shared_parts_are_variables() -> None:
    # The Rust side's test, character for character.
    x = col("a").add(lit(1.5))
    y = when(x.gt(lit(0.0)), x, lit(NULL).cast(DataType.FLOAT64))
    plan = Plan(steps=((("_t0", x.flagged("cum_sum", flag=False)),),), outputs=(("_r", y),), broadcast=True)
    assert "\n".join(plan_python(plan, "df", "out", "_x")) == (
        '_x0 = (pl.col("a") + pl.lit(1.5))\ndf = df.with_columns(\n    _x0.cum_sum(reverse=False).alias("_t0"),\n)\n'
        "out = df.with_columns(\n    pl.when((_x0 > pl.lit(0.0))).then(_x0).otherwise(pl.lit(None).cast(pl.Float64, "
        'strict=False)).alias("_r"),\n).select("_r")'
    )


def test_deep_chains_get_variables() -> None:
    e = col("a")
    for _ in range(200):
        e = when(e.gt(lit(1.0)), e.add(lit(1.0)), lit(0.0))
    lines = plan_python(Plan(outputs=(("_r", e),)), "df", "out", "_x")
    assert max(line.count("(") for line in lines) < 150


def test_a_plan_without_outputs_is_refused() -> None:
    with pytest.raises(StoreError, match="without outputs"):
        plan_python(Plan(), "df", "out", "_x")


def _code(e: Expr) -> str:
    lines = plan_python(Plan(outputs=(("_r", e),)), "df", "out", "_x")
    return lines[-2].strip().removesuffix('.alias("_r"),')


a, b, c, d = col("a"), col("b"), col("s"), col("l")
CASES: list[tuple[Expr, str]] = [
    (a.sub(b), '(pl.col("a") - pl.col("b"))'), (a.mul(b), '(pl.col("a") * pl.col("b"))'),
    (a.div(b), '(pl.col("a") / pl.col("b"))'), (a.rem(b), '(pl.col("a") % pl.col("b"))'),
    (a.eq(b), '(pl.col("a") == pl.col("b"))'), (a.neq(b), '(pl.col("a") != pl.col("b"))'),
    (a.lt(b), '(pl.col("a") < pl.col("b"))'), (a.lt_eq(b), '(pl.col("a") <= pl.col("b"))'),
    (a.gt_eq(b), '(pl.col("a") >= pl.col("b"))'),
    (a.gt(b).and_(a.lt(b)).or_(a.eq(b)), '(((pl.col("a") > pl.col("b")) & (pl.col("a") < pl.col("b"))) | (pl.col("a") == pl.col("b")))'),
    (a.gt(b).not_(), '(pl.col("a") > pl.col("b")).not_()'), (a.is_null(), 'pl.col("a").is_null()'),
    (a.is_not_null(), 'pl.col("a").is_not_null()'), (a.is_nan(), 'pl.col("a").is_nan()'),
    (a.is_finite(), 'pl.col("a").is_finite()'), (a.fill_null(lit(0.0)), 'pl.col("a").fill_null(pl.lit(0.0))'),
    (a.unary("abs"), 'pl.col("a").abs()'), (a.unary("floor"), 'pl.col("a").floor()'),
    (a.unary("ceil"), 'pl.col("a").ceil()'), (a.unary("sqrt"), 'pl.col("a").sqrt()'),
    (a.unary("exp"), 'pl.col("a").exp()'), (a.log(lit(10.0)), 'pl.col("a").log(pl.lit(10.0))'),
    (a.pow(lit(2.0)), 'pl.col("a").pow(pl.lit(2.0))'), (a.unary("sum"), 'pl.col("a").sum()'),
    (a.unary("min"), 'pl.col("a").min()'), (a.unary("max"), 'pl.col("a").max()'),
    (a.unary("product"), 'pl.col("a").product()'), (a.unary("count"), 'pl.col("a").count()'),
    (a.unary("first"), 'pl.col("a").first()'), (a.unary("last"), 'pl.col("a").last()'),
    (a.unary("reverse"), 'pl.col("a").reverse()'),
    (a.gt(b).flagged("any", flag=True), '(pl.col("a") > pl.col("b")).any(ignore_nulls=True)'),
    (a.gt(b).flagged("all", flag=False), '(pl.col("a") > pl.col("b")).all(ignore_nulls=False)'),
    (a.flagged("cum_prod", flag=True), 'pl.col("a").cum_prod(reverse=True)'),
    (a.flagged("cum_min", flag=False), 'pl.col("a").cum_min(reverse=False)'),
    (a.flagged("cum_max", flag=False), 'pl.col("a").cum_max(reverse=False)'),
    (a.shift(lit(1, "i64")), 'pl.col("a").shift(pl.lit(1, dtype=pl.Int64))'),
    (c.replace_strict(lit(Series(name="k", kind="str", values=("x", None))), lit(Series(name="v", kind="f64", values=(1.0, None))), lit(0.0), DataType.FLOAT64),
     'pl.col("s").replace_strict(pl.lit(pl.Series("k", ["x", None], dtype=pl.String)), pl.lit(pl.Series("v", [1.0, None], dtype=pl.Float64)), default=pl.lit(0.0), return_dtype=pl.Float64)'),
    (c.replace_strict(lit(Series(name="k", kind="i64", values=(1, 2))), lit(Series(name="v", kind="bool", values=(True, False))), None, None),
     'pl.col("s").replace_strict(pl.lit(pl.Series("k", [1, 2], dtype=pl.Int64)), pl.lit(pl.Series("v", [True, False], dtype=pl.Boolean)))'),
    (a.search_sorted(b, side="left", descending=False), 'pl.col("a").search_sorted(pl.col("b"), side="left", descending=False)'),
    (a.search_sorted(b, side="right", descending=True), 'pl.col("a").search_sorted(pl.col("b"), side="right", descending=True)'),
    (a.gather(lit(0, "u32"), null_on_oob=True), 'pl.col("a").gather(pl.lit(0, dtype=pl.UInt32), null_on_oob=True)'),
    (a.get(lit(0, "u64"), null_on_oob=False), 'pl.col("a").get(pl.lit(0, dtype=pl.UInt64), null_on_oob=False)'),
    (a.filter(a.gt(lit(1, "i32"))), 'pl.col("a").filter((pl.col("a") > pl.lit(1, dtype=pl.Int32)))'),
    (a.slice(lit(0, "i64"), lit(2, "u32")), 'pl.col("a").slice(pl.lit(0, dtype=pl.Int64), pl.lit(2, dtype=pl.UInt32))'),
    (c.str_("to_lowercase"), 'pl.col("s").str.to_lowercase()'), (c.str_("to_uppercase"), 'pl.col("s").str.to_uppercase()'),
    (c.str_("len_chars"), 'pl.col("s").str.len_chars()'), (c.str_("head", lit(2, "i64")), 'pl.col("s").str.head(pl.lit(2, dtype=pl.Int64))'),
    (c.str_("tail", lit(2, "i64")), 'pl.col("s").str.tail(pl.lit(2, dtype=pl.Int64))'),
    (c.str_("slice", lit(0, "i64"), lit(1, "i64")), 'pl.col("s").str.slice(pl.lit(0, dtype=pl.Int64), pl.lit(1, dtype=pl.Int64))'),
    (c.str_contains(lit("a"), strict=False), 'pl.col("s").str.contains(pl.lit("a"), literal=False, strict=False)'),
    (c.str_replace_all(lit("a"), lit("b"), literal=True), 'pl.col("s").str.replace_all(pl.lit("a"), pl.lit("b"), literal=True)'),
    (c.str_("strip_chars", lit(" ")), 'pl.col("s").str.strip_chars(pl.lit(" "))'),
    (c.str_("split", lit(",")).list_first(), 'pl.col("s").str.split(pl.lit(","), literal=True).list.first()'),
    (c.str_("find_literal", lit("q")), 'pl.col("s").str.find(pl.lit("q"), literal=True)'),
    (c.str_extract(lit("(a)"), 1), 'pl.col("s").str.extract(pl.lit("(a)"), group_index=1)'),
    (min_horizontal([a, b]), 'pl.min_horizontal(pl.col("a"), pl.col("b"))'),
    (max_horizontal([a, b]), 'pl.max_horizontal(pl.col("a"), pl.col("b"))'),
    (a.cast(DataType.BOOLEAN).cast(DataType.INT64).cast(DataType.UINT32).cast(DataType.STRING),
     'pl.col("a").cast(pl.Boolean, strict=False).cast(pl.Int64, strict=False).cast(pl.UInt32, strict=False).cast(pl.String, strict=False)'),
    (lit(True).and_(lit(False)), "(pl.lit(True) & pl.lit(False))"),
    (lit(float("nan")).add(lit(float("inf"))).add(lit(float("-inf"))), '((pl.lit(float("nan")) + pl.lit(float("inf"))) + pl.lit(float("-inf")))'),
    (lit(1e20).add(lit(0.1)).add(lit(-0.0)), "((pl.lit(1e20) + pl.lit(0.1)) + pl.lit(-0.0))"),
    (lit('a"\\\n\r\t\x01b'), 'pl.lit("a\\"\\\\\\n\\r\\t\\x01b")'),
    (Expr("lit", Lit(kind="f64", value=2), ()), "pl.lit(2.0)"),
]  # fmt: skip


@pytest.mark.parametrize(("e", "text"), CASES)
def test_every_node_is_written_as_the_rust_side_writes_it(e: Expr, text: str) -> None:
    assert _code(e) == text


def test_a_big_series_and_its_values_get_a_variable() -> None:
    big = lit(Series(name="k", kind="f64", values=tuple(float(k) for k in range(9))))
    lines = plan_python(Plan(outputs=(("_r", col("a").add(big.unary("sum"))),)), "df", "out", "_x")
    assert lines[0] == '_x0 = pl.lit(pl.Series("k", [0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0], dtype=pl.Float64))'


def test_the_text_runs_as_the_plan_does() -> None:
    x = col("a").add(lit(1.5))
    step = (("_t", x.mul(lit(2.0))),)
    plan = Plan(steps=(step,), outputs=(("_r", col("_t").add(x)), ("_s", c.str_("to_uppercase"))), broadcast=True)
    df = pl.DataFrame({"a": [1.0, 2.0], "s": ["x", "y"]})
    scope: dict[str, object] = {"pl": pl, "df": df}
    exec("\n".join(plan_python(plan, "df", "out", "_x")), scope)  # noqa: S102 - the text the program runs
    assert scope["out"].equals(run(plan, df))  # type: ignore[attr-defined]


def test_quotes_are_written_as_the_rust_side_writes_them() -> None:
    assert quote('a"b\x1f') == '"a\\"b\\x1f"'
