# SPDX-License-Identifier: MIT OR Apache-2.0
"""Lookups, conditional aggregates and database functions of `_more.py` against the Rust engine's results.

The cases in `golden/more_lookup.json` come from `tests_rust/golden_more_lookup.py`; each holds a workbook
and the Rust engine's recalculation dump, which the pure engine must give exactly. The helpers that no
workbook reaches are checked directly, with the values the Rust code's logic gives.
"""

from __future__ import annotations

import base64
import json
import pathlib

import polars as pl
import pytest

from xlframes.engine import recalculation, run
from xlframes.engine._calc import index, last_rows_of
from xlframes.engine._core import Block, TBool, TNum, Unsupported
from xlframes.engine._ir import Expr, Plan, lit
from xlframes.engine._lift import Context
from xlframes.engine._more import CritCmp, CritEq, fixed_value, matches
from xlframes.formula import Binary, BinaryOp, Name, Number, Ref, RefKind
from xlframes.formula import Expr as Fx
from xlframes.xlsx import read_book

from .helpers import NS, NSR, data, workbook

GOLDEN = pathlib.Path(__file__).parent / "golden" / "more_lookup.json"
CASES: list[dict[str, str]] = json.loads(GOLDEN.read_text(encoding="utf-8"))


@pytest.mark.parametrize("case", CASES, ids=[c["name"] for c in CASES])
def test_like_rust(case: dict[str, str]) -> None:
    book = read_book(base64.b64decode(case["xlsx"]))
    assert recalculation(run, book) == case["rust"]


# --- what no workbook reaches: the expected values follow the Rust code ---------------------------


def _context(*, sheet_xml: str = "", names: str = "", row: int = 1, length: int = 1) -> Context:
    """A context of a run in H{row} (`length` rows) of Sheet1, A1:A3 = 1, 2, 1 unless `sheet_xml` is given."""
    rows = sheet_xml or data(*(f'<row r="{r}"><c r="A{r}"><v>{2 - r % 2}</v></c></row>' for r in range(1, 4)))
    wb_xml = (
        f'<workbook {NS} {NSR}><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>'
        f"<definedNames>{names}</definedNames></workbook>"
    )
    wb = read_book(workbook(rows, workbook_xml=wb_xml))
    return Context(
        wb=wb, at=index(wb), ranges={}, sheet=0, row=row, run_col=8, len=length, last_rows=last_rows_of(wb), ex=run,
        external_from=len(wb.sheets),
    )  # fmt: skip


def _ref(text: str, kind: RefKind = RefKind.CELL) -> Ref:
    return Ref(prefix=None, ref_kind=kind, text=text)


def _range(a: Fx, b: Fx) -> Binary:
    return Binary(op=BinaryOp.RANGE, op_text=":", lhs=a, rhs=b)


def _value(e: Expr) -> object:
    """An expression worked out on one row."""
    return fixed_value(run, 1, [], e).to_list()[0]


def test_fixed_value_failures_are_reasons() -> None:
    # `ex.run(..)?` and `columns.pop().ok_or("no result")`.
    def failing(_plan: Plan, _table: pl.DataFrame) -> pl.DataFrame:
        raise pl.exceptions.ComputeError("boom")

    def nothing(_plan: Plan, _table: pl.DataFrame) -> pl.DataFrame:
        return pl.DataFrame()

    with pytest.raises(Unsupported, match=r"^boom$"):
        fixed_value(failing, 1, [], lit(1.0))
    with pytest.raises(Unsupported, match=r"^no result$"):
        fixed_value(nothing, 1, [], lit(1.0))


def test_references_that_do_not_parse() -> None:
    # The parser makes no such references; the Rust code answers them with these reasons.
    ctx = _context()
    bad = _ref("1+")
    with pytest.raises(Unsupported, match=r"^reference form$"):
        ctx.table(bad)
    with pytest.raises(Unsupported, match=r"^reference form$"):
        ctx.more_row("ROW", [bad])
    for method in (ctx.moving_table, ctx.growing_column, ctx.holds_subtotal):
        with pytest.raises(Unsupported, match=r"^range form$"):
            method(_range(bad, _ref("A3")))
    # `split_once(':')` and `parse::<u32>` of a row range.
    with pytest.raises(Unsupported, match=r"^row range form$"):
        ctx.table(_ref("3", RefKind.ROWS))
    with pytest.raises(Unsupported, match=r"^row range form$"):
        ctx.table(_ref("x:3", RefKind.ROWS))


def test_moving_table_inside_a_name() -> None:
    # Inside a defined name a range fixed at one end is no moving table.
    ctx = _context()
    ctx.in_name = 1
    assert ctx.moving_table(_range(_ref("$A$1"), _ref("B1"))) is None


def test_na_entry_of_an_empty_cell() -> None:
    # A cell the file does not hold is no #N/A.
    assert not _context().is_na_entry(Block(0, 5, 6, 1, 2), 3.0)


def test_holds_subtotal_over_the_run() -> None:
    # A range that moves with the row reaches as far as the run's last row: A1:A2 over a run of 3 reads A1:A4.
    sheet = data(*(f'<row r="{r}"><c r="A{r}"><v>{r}</v></c></row>' for r in range(1, 4)),
                 '<row r="4"><c r="A4"><f>SUBTOTAL(9,A1:A3)</f></c></row>')  # fmt: skip
    ctx = _context(sheet_xml=sheet, length=3)
    assert ctx.holds_subtotal(_range(_ref("$A$1"), _ref("A2")))
    assert not _context(sheet_xml=sheet).holds_subtotal(_range(_ref("$A$1"), _ref("A2")))


def test_conditional_table_over_a_range_with_a_name_at_one_end() -> None:
    # A range not of two cells is counted as the block it spans: COUNTIF(A1:X, 1) with X = A3 is 2.
    ctx = _context(names='<definedName name="X">Sheet1!$A$3</definedName>')
    result = ctx.conditional_table(
        "COUNTIF", [(_range(_ref("$A$1"), Name(prefix=None, text="X")), Number(text="1"))], None
    )
    assert isinstance(result, TNum)
    assert _value(result.e) == 2.0


def test_fixed_text_that_reads_the_row() -> None:
    # A relative cell in a run of several rows reads a column: no fixed text.
    with pytest.raises(Unsupported, match=r"^fixed expression that reads the row$"):
        _context(length=3).fixed_text(_ref("A1"))


def test_matches_truth_values() -> None:
    # A truth value is neither number nor text: it meets no equality, and "<>1" only as not equal.
    truth = TBool(lit(value=True))
    assert _value(matches(truth, CritEq(TNum(lit(1.0))))) is False
    assert _value(matches(truth, CritCmp(BinaryOp.NE, lit(1.0)))) is True
    assert _value(matches(TNum(lit(1.0)), CritEq(truth))) is False
