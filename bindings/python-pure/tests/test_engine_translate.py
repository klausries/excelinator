# SPDX-License-Identifier: MIT OR Apache-2.0
"""The translation of formulas against the Rust engine: golden cases written by `tests_rust/golden_translate.py`.

Each case is a small workbook and the text the Rust engine's `recalculation` gives for it;
the Python engine must give the same text, character for character. Pure helpers that no
workbook reaches are checked directly, with the values the Rust code gives.
"""

from __future__ import annotations

import base64
import json
import math
import pathlib
from collections.abc import Callable
from typing import Literal

import polars as pl
import pytest
from pydantic import BaseModel, ConfigDict

from xlframes.engine import recalculation, run
from xlframes.engine._calc import index, last_rows_of
from xlframes.engine._core import T, Unsupported, column_number, range_input_name, text_reads_plainly
from xlframes.engine._deps import block, cyclic, sheet_of
from xlframes.engine._ir import (
    NULL,
    DataType,
    Expr,
    Lit,
    Plan,
    Series,
    col,
    lit,
    min_horizontal,
    plan_json,
    rust_debug,
    when,
)
from xlframes.engine._lift import Context
from xlframes.engine._translate import _as_int, _horizontal, _part, _powi, col_expr  # pyright: ignore[reportPrivateUsage]
from xlframes.formula import MAX_COL, Binary, BinaryOp, Number, Ref, RefKind, Unary
from xlframes.xlsx import Book, read_book

GOLDEN = pathlib.Path(__file__).parent / "golden" / "translate.json"


class Case(BaseModel):
    """A golden case: its name, the workbook (base64) and the Rust engine's text."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    name: str
    xlsx: str
    rust: str


def _cases() -> list[Case]:
    raw: object = json.loads(GOLDEN.read_text())
    if not isinstance(raw, list):
        raise TypeError("the golden file holds a list")
    return [Case.model_validate(c) for c in raw]  # pyright: ignore[reportUnknownVariableType]


CASES = _cases()


@pytest.mark.parametrize("case", CASES, ids=[c.name for c in CASES])
def test_as_rust(case: Case) -> None:
    book = read_book(base64.b64decode(case.xlsx))
    assert recalculation(run, book) == case.rust


# --- pure helpers and defensive checks no workbook reaches ------------------------------------


def _book() -> Book:
    return read_book(base64.b64decode(next(c for c in CASES if c.name == "deps_names").xlsx))


def _context(book: Book) -> Context:
    """A context for a single cell A1 of the first sheet, as `translate_once` makes it."""
    return Context(
        wb=book, at=index(book), ranges={}, sheet=0, row=1, run_col=1, len=1, last_rows=last_rows_of(book), ex=run,
        external_from=len(book.sheets),
    )  # fmt: skip


def _why(f: Callable[[], object]) -> str:
    with pytest.raises(Unsupported) as e:
        f()
    return e.value.why


def test_translate_refusals() -> None:
    # Rust: `n.parse::<f64>().map_err(|_| "number form")`, and the same in `constant` of `call`.
    ctx = _context(_book())
    bad = Number(text="1x")
    assert _why(lambda: ctx.translate(bad)) == "number form"
    assert _why(lambda: ctx.call("ROUND", [Number(text="1"), bad])) == "ROUND digits"
    assert _why(lambda: ctx.call("ROUND", [Number(text="1"), Unary(op="-", expr=bad)])) == "ROUND digits"
    # Rust: `parse_cell_ref(a).ok_or("range form")?` for the ends of a range where one value is wanted.
    a, b = Ref(prefix=None, ref_kind=RefKind.CELL, text="A"), Ref(prefix=None, ref_kind=RefKind.CELL, text="A1")
    pair = Binary(op=BinaryOp.RANGE, op_text=":", lhs=b, rhs=a)
    assert _why(lambda: ctx.translate(pair)) == "range form"


def test_translate_helpers() -> None:
    # Rust `as i32`: toward zero, saturating, NaN as 0.
    assert _as_int(math.nan, 32) == 0
    assert _as_int(math.inf, 32) == 2**31 - 1
    assert _as_int(-math.inf, 64) == -(2**63)
    assert _as_int(1e20, 32) == 2**31 - 1
    assert _as_int(-3.7, 32) == -3
    assert _powi(10.0, -2) == 1 / 100.0
    assert _part(1) == 1
    with pytest.raises(AssertionError):
        _part(None)
    # Polars' error for an empty fold is the reason.
    assert _why(lambda: _horizontal([], smallest=True)).startswith("cannot return empty fold")
    assert col_expr("x").columns() == ["x"]


class _Bare(T):
    __slots__ = ()


def test_core_helpers() -> None:
    t = _Bare()
    for f in (t.num, t.truth, lambda: t.text([]), t.parts, lambda: t.bound([]), t.is_error):
        with pytest.raises(NotImplementedError):
            f()
    # Rust `column_number`: ASCII letters only, after any `$`.
    assert column_number("$AB") == 28
    assert column_number("A1") is None
    assert column_number("$") is None
    assert range_input_name((0, 1, 2, 3, 4), "s") == "_a0_1_2_3_4s"
    # Rust `text_reads_plainly`: both readings absent, or both present and equal.
    assert text_reads_plainly("1.5", date1904=False)
    assert text_reads_plainly("abc", date1904=False)
    assert not text_reads_plainly("50%", date1904=False)
    assert not text_reads_plainly("inf", date1904=False)
    assert not text_reads_plainly("1/2/2020", date1904=False)


def test_deps_helpers() -> None:
    book = _book()
    # Rust `sheet_of`: `strip_suffix('!')?`, quotes taken off, 3D and other workbooks are none.
    assert sheet_of(book, "Sheet1", 0) is None
    assert sheet_of(book, "'sheet2'!", 0) == 1
    assert sheet_of(book, "[1]Sheet1!", 0) is None
    assert sheet_of(book, "Sheet1:Sheet2!", 0) is None
    # Rust `block`: every `?` on the way gives none.
    assert block(book, Ref(prefix=None, ref_kind=RefKind.CELL, text="A"), 0) is None
    assert block(book, Ref(prefix=None, ref_kind=RefKind.COLUMNS, text="A"), 0) is None
    assert block(book, Ref(prefix=None, ref_kind=RefKind.COLUMNS, text="A:1"), 0) is None
    assert block(book, Ref(prefix=None, ref_kind=RefKind.ROWS, text="1:x"), 0) is None
    assert block(book, Ref(prefix=None, ref_kind=RefKind.ROWS, text="$2:3"), 0) == (0, 1, 0, 2, MAX_COL - 1)
    # Tarjan: a target that is no formula cell is passed over; a cell reading itself is a cycle.
    assert cyclic({1: [2]}) == []
    assert cyclic({1: [1]}) == [1]
    assert sorted(cyclic({1: [2], 2: [1], 3: [1]})) == [1, 2]


# --- the expression form and its JSON ----------------------------------------------------------


def test_plan_json_as_rust() -> None:
    # The Rust test `ir::tests::shared_parts_are_one_node`, character for character.
    x = col("a").add(lit(1.5))
    y = when(x.gt(lit(math.inf)), x, lit(NULL).cast(DataType.FLOAT64))
    plan = Plan(steps=((("_t0", x.flagged("cum_sum", flag=False)),),), outputs=(("_r", y),), broadcast=True)
    assert plan_json(plan) == (
        '{"nodes":[["col","a"],["lit","f64",1.5],["bin","+",0,1],["fn","cum_sum",[2],false],["lit","f64","inf"],'
        '["bin",">",2,4],["lit","null",null],["cast",6,"Float64"],["when",5,2,7]],"steps":[[["_t0",3]]],'
        '"outputs":[["_r",8]],"broadcast":true}'
    )


def test_plan_json_every_part() -> None:
    # The plan of the Rust test `ir::tests::a_plan_comes_back_from_its_text`, written by hand as the
    # Rust writer does: post-order, each object once (two `col("a")` are two nodes), series and
    # texts escaped, numbers as `{:.1}` when whole and below 1e15, else `{:?}`.
    keys = lit(Series(name="k", kind="f64", values=(1.5, None, -math.inf)))
    values = lit(Series(name="v", kind="str", values=("x", 'y\n"z"', "")))
    x = col("a").cast(DataType.FLOAT64).replace_strict(keys, values, lit("none"), DataType.STRING)
    y = when(col("b").str_contains(lit("^a.*"), strict=False), x, lit(NULL))
    z = (
        col("a").add(lit(0.1)).search_sorted(lit(3), side="right", descending=True).gt(lit(7, kind="u32"))
        .and_(lit(value=True))
    )  # fmt: skip
    plan = Plan(
        steps=((("_t0", x),), (("_t1", y.str_extract(lit("(a)"), 1)),)), outputs=(("_r", y), ("_g", z)), broadcast=False
    )
    assert plan_json(plan) == (
        '{"nodes":[["col","a"],["cast",0,"Float64"],["series","k","f64",[1.5,null,"-inf"]],'
        '["series","v","str",["x","y\\n\\"z\\"",""]],["lit","str","none"],'
        '["fn","replace_strict",[1,2,3,4],true,"String"],["col","b"],["lit","str","^a.*"],'
        '["fn","str.contains",[6,7],false],["lit","null",null],["when",8,5,9],["lit","str","(a)"],'
        '["fn","str.extract",[10,11],1],["col","a"],["lit","f64",0.1],["bin","+",13,14],["lit","i64",3],'
        '["fn","search_sorted",[15,16],"right",true],["lit","u32",7],["bin",">",17,18],["lit","bool",true],'
        '["bin","and",19,20]],"steps":[[["_t0",5]],[["_t1",12]]],"outputs":[["_r",10],["_g",21]],'
        '"broadcast":false}'
    )


def test_plan_json_values() -> None:
    # Numbers and texts as the Rust writer spells them (`num`, `text`, `series`).
    parts = [
        lit(math.nan), lit(-math.inf), lit(-0.0), lit(1e15), lit(1e16), lit(1.5e-5), lit(2.0), lit(5, kind="u64"),
        lit(-1, kind="i32"), lit("\\\r\t\x01é"),
        lit(Series(name="i", kind="i64", values=(1, None, 2))),
        lit(Series(name="f", kind="f64", values=(2, 0.5))),
        lit(Series(name="b", kind="bool", values=(True, None, False))),
    ]  # fmt: skip
    plan = Plan(outputs=tuple((f"o{k}", e) for k, e in enumerate(parts)))
    nodes = plan_json(plan).split('"nodes":[', 1)[1].split('],"steps"', 1)[0]
    assert nodes == (
        '["lit","f64","nan"],["lit","f64","-inf"],["lit","f64",-0.0],["lit","f64",1000000000000000.0],'
        '["lit","f64",1e16],["lit","f64",1.5e-5],["lit","f64",2.0],["lit","u64",5],["lit","i32",-1],'
        '["lit","str","\\\\\\r\\t\\u0001é"],["series","i","i64",[1,null,2]],["series","f","f64",[2.0,0.5]],'
        '["series","b","bool",[true,null,false]]'
    )
    assert rust_debug(1e300) == "1e300"
    assert rust_debug(0.25) == "0.25"


def test_plan_json_refuses_bad_parts() -> None:
    # Python only: the Rust types make these impossible.
    def written(e: Expr) -> str:
        return plan_json(Plan(outputs=(("_r", e),)))

    bad: tuple[tuple[Literal["f64", "i64", "str", "bool"], float | str | bool], ...] = (
        ("str", 1.0), ("bool", 1.0), ("f64", "x"), ("i64", True),
    )  # fmt: skip
    for kind, value in bad:
        with pytest.raises(TypeError):
            written(lit(Series(name="s", kind=kind, values=(value,))))
    with pytest.raises(ValueError, match="a bool literal"):
        written(Expr("lit", Lit(kind="bool", value=1), ()))
    with pytest.raises(ValueError, match="a col node"):
        written(Expr("col", None, ()))
    with pytest.raises(ValueError, match="no integer kind"):
        lit(1, kind="i8")
    with pytest.raises(ValueError, match="empty fold"):
        min_horizontal([])


def test_expr_reading() -> None:
    a = col("a")
    e = a.add(a).rem(col("b")).add(a)
    assert e.columns() == ["a", "b"]
    assert e.size() == 5
    assert not lit(1.0).reads_columns()


# --- the executor ---------------------------------------------------------------------------------


def _out(e: Expr, *, broadcast: bool = False) -> list[object]:
    table = pl.DataFrame({"a": [3.0, 1.0, 2.0], "c": [1.0, 2.0, 2.0], "s": ["ab", "xa", "b"], "b": [True, None, False]})
    got: list[object] = run(Plan(outputs=(("_r", e),), broadcast=broadcast), table)["_r"].to_list()
    return got


def test_executor_functions() -> None:
    # Each node is the Polars operation of its name (as `xl_polars` maps them on the Rust side).
    a, c, s, b = col("a"), col("c"), col("s"), col("b")
    assert _out(b.flagged("any", flag=True)) == [True]
    assert _out(b.flagged("all", flag=True)) == [False]
    assert _out(a.flagged("cum_prod", flag=False)) == [3.0, 3.0, 6.0]
    assert _out(a.flagged("cum_prod", flag=True)) == [6.0, 2.0, 2.0]
    assert _out(a.flagged("cum_min", flag=False)) == [3.0, 1.0, 1.0]
    assert _out(a.flagged("cum_max", flag=True)) == [3.0, 2.0, 2.0]
    three = lit(Series(name="k", kind="f64", values=(3.0, 1.0, 2.0)))
    names = lit(Series(name="v", kind="str", values=("x", "y", "z")))
    assert _out(a.replace_strict(three, names, None, DataType.STRING)) == ["x", "y", "z"]
    one = lit(Series(name="k", kind="f64", values=(3.0,)))
    assert _out(a.replace_strict(one, lit(Series(name="v", kind="str", values=("x",))), lit("d"), None)) == [
        "x", "d", "d",
    ]  # fmt: skip
    assert _out(c.search_sorted(lit(2.0), side="left", descending=False)) == [1]
    assert _out(c.search_sorted(lit(2.0), side="right", descending=False)) == [3]
    assert _out(a.gather(lit(Series(name="i", kind="i64", values=(2, 0))), null_on_oob=False)) == [2.0, 3.0]
    assert _out(a.get(lit(1), null_on_oob=False)) == [1.0]
    assert _out(s.str_contains(lit("^a"), strict=True)) == [True, False, False]
    assert _out(s.str_replace_all(lit("a"), lit("-"), literal=True)) == ["-b", "x-", "b"]
    assert _out(s.str_extract(lit("(a)(b)?"), 2)) == ["b", None, None]
    assert _out(a.filter(a.gt(lit(1.5)))) == [3.0, 2.0]
    assert _out(a.slice(lit(1), lit(1))) == [1.0]
    assert _out(a.shift(lit(1)), broadcast=True) == [None, 3.0, 1.0]
    with pytest.raises(ValueError, match="unknown function nope"):
        _out(a.function("nope"))
