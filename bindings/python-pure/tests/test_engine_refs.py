# SPDX-License-Identifier: MIT OR Apache-2.0
"""References, fixed cells and ranges, names and OFFSET (`xlframes.engine._refs`) against the Rust engine.

Each golden case (`tests/golden/refs.json`, written by `tests_rust/golden_refs.py` with the Rust
engine) is a small workbook and the Rust engine's `recalculation` of it; the Python engine must
give the same text.
"""

from __future__ import annotations

import base64
import json
import math
import pathlib

import polars as pl
import pytest

from xlframes.engine import Executor, recalculation, run
from xlframes.engine._calc import index, last_rows_of, recalculation_opts
from xlframes.engine._context import Options
from xlframes.engine._core import NA, OTHER, Block, Info, Spread, Unsupported
from xlframes.engine._ir import Plan, lit
from xlframes.engine._lift import Context
from xlframes.engine._refs import _as_i64 as as_i64  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._refs import _cell_ref_or as cell_ref_or  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._refs import _f64 as values_f64  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._refs import _fmax as fmax  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._refs import _fmin as fmin  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._refs import _parse_u32 as parse_u32  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._refs import absolute, first_error, fixed_value, if_without_else, range_chain
from xlframes.formula import Binary, BinaryOp, Call, Error, Name, Number, Postfix, Ref, RefKind, Spaced, Unary
from xlframes.formula import Expr as Fx
from xlframes.xlsx import read_book

from .helpers import NS, NSR, data, workbook

GOLDEN = pathlib.Path(__file__).parent / "golden" / "refs.json"


def _cases() -> list[tuple[str, str, str]]:
    raw: object = json.loads(GOLDEN.read_text())
    assert isinstance(raw, list)
    out: list[tuple[str, str, str]] = []
    for item in raw:  # pyright: ignore[reportUnknownVariableType]
        assert isinstance(item, dict)
        name, xlsx, rust = item["name"], item["xlsx"], item["rust"]  # pyright: ignore[reportUnknownVariableType]
        assert isinstance(name, str)
        assert isinstance(xlsx, str)
        assert isinstance(rust, str)
        out.append((name, xlsx, rust))
    return out


CASES = _cases()


@pytest.mark.parametrize(("xlsx", "rust"), [(x, r) for _, x, r in CASES], ids=[n for n, _, _ in CASES])
def test_golden(xlsx: str, rust: str) -> None:
    assert recalculation(run, read_book(base64.b64decode(xlsx))) == rust


#: Cases whose fixed cells and ranges are worth translating as inputs of the plan as well.
PARAM = ("constants", "constants_run", "fixed_ranges", "fixed_ranges_run", "external", "external_run_fixed", "lookups")


@pytest.mark.parametrize(
    ("xlsx", "rust"), [(x, r) for n, x, r in CASES if n in PARAM], ids=[n for n, _, _ in CASES if n in PARAM]
)
def test_golden_param(xlsx: str, rust: str) -> None:
    # With `param` fixed cells and ranges are inputs of the plan, supplied with what the
    # cells hold: the values are those of the Rust engine's default translation.
    assert recalculation_opts(run, read_book(base64.b64decode(xlsx)), Options(param=True)) == rust


# --- what no workbook reaches: the expected values follow the Rust code ---------------------------


def _context(*, ex: Executor = run, row: int = 1, names: str = "") -> Context:
    """A context of one cell, H{row} of Sheet1, over A1:A3 = 1, 2, 3; `names` are `<definedName>` tags."""
    sheet = data(*(f'<row r="{r}"><c r="A{r}"><v>{r}</v></c></row>' for r in range(1, 4)))
    wb_xml = (
        f'<workbook {NS} {NSR}><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/>'
        f'<sheet name="Sheet2" sheetId="2" r:id="rId2"/></sheets><definedNames>{names}</definedNames></workbook>'
    )
    wb = read_book(workbook(sheet, data(), workbook_xml=wb_xml))
    return Context(
        wb=wb, at=index(wb), ranges={}, sheet=0, row=row, run_col=8, len=1, last_rows=last_rows_of(wb), ex=ex,
        external_from=len(wb.sheets),
    )  # fmt: skip


def _ref(text: str, prefix: str | None = None, kind: RefKind = RefKind.CELL) -> Ref:
    return Ref(prefix=prefix, ref_kind=kind, text=text)


def _range(a: Fx, b: Fx) -> Binary:
    return Binary(op=BinaryOp.RANGE, op_text=":", lhs=a, rhs=b)


def test_rust_casts() -> None:
    # `v as i64` saturates and takes NaN as 0; `str::parse::<u32>` takes a `+` and nothing else.
    assert as_i64(math.nan) == 0
    assert as_i64(1e19) == 2**63 - 1
    assert as_i64(-1e19) == -(2**63)
    assert as_i64(-2.7) == -2
    assert parse_u32("+5") == 5
    assert parse_u32("") is None
    assert parse_u32("1a") is None
    assert parse_u32("4294967295") == 2**32 - 1
    assert parse_u32("4294967296") is None


def test_float_min_max() -> None:
    # `f64::min` and `f64::max`: NaN on one side gives the other.
    assert fmin(math.nan, 1.0) == 1.0
    assert fmin(1.0, math.nan) == 1.0
    assert fmax(math.nan, 1.0) == 1.0
    assert fmax(1.0, math.nan) == 1.0


def test_values_f64() -> None:
    # `Values::f64(k)`: a number (float or integer) at `k`, else none.
    assert values_f64(pl.Series([1.5]), 1) is None
    assert values_f64(pl.Series(["x"]), 0) is None
    assert values_f64(pl.Series([3]), 0) == 3.0
    assert values_f64(pl.Series([None], dtype=pl.Float64), 0) is None


def test_fixed_value_without_result() -> None:
    def nothing(_plan: Plan, _table: pl.DataFrame) -> pl.DataFrame:
        return pl.DataFrame()

    with pytest.raises(ValueError, match="no result"):
        fixed_value(nothing, 1, [], lit(1.0))


def test_bad_cell_texts() -> None:
    with pytest.raises(Unsupported, match="why"):
        cell_ref_or("1+", "why")
    # A chain with a cell that does not parse is no chain; such a cell is left as it is.
    bad = _ref("1+")
    assert range_chain(_range(_range(_ref("A1"), bad), _ref("A3"))) is None
    assert absolute(bad) is bad


def test_if_without_else_and_first_error() -> None:
    if_two = Call(name="IF", args=(_ref("A1"), _ref("A2")))
    assert if_without_else(Binary(op=BinaryOp.ADD, op_text="+", lhs=Number(text="1"), rhs=if_two))
    assert not if_without_else(Number(text="1"))
    union = Binary(op=BinaryOp.UNION, op_text=",", lhs=_ref("A1"), rhs=Error(text="#REF!"))
    assert first_error(union) == "#REF!"
    assert first_error(_ref("A1")) is None


def test_polars_error_is_a_reason() -> None:
    # What the executor raises becomes `polars: <its first line>`.
    def failing(text: str) -> Executor:
        def ex(_plan: Plan, _table: pl.DataFrame) -> pl.DataFrame:
            raise ValueError(text)

        return ex

    with pytest.raises(Unsupported, match=r"^polars: boom$"):
        _context(ex=failing("boom\nmore")).fixed_number(Number(text="1"))
    with pytest.raises(Unsupported, match=r"^polars: $"):
        _context(ex=failing("")).fixed_number(Number(text="1"))


def test_elements_and_element() -> None:
    ctx = _context()
    one = Number(text="1")
    assert ctx.elements(one) == [one]
    cells = _range(_ref("A1"), _ref("A3"))
    second = _ref("A2")
    assert ctx.element(Spaced(before=" ", expr=cells, after=""), 1, 0) == Spaced(before=" ", expr=second, after="")
    assert ctx.element(Unary(op="-", expr=cells), 1, 0) == Unary(op="-", expr=second)
    assert ctx.element(Postfix(expr=cells, op="%"), 1, 0) == Postfix(expr=second, op="%")
    with pytest.raises(Unsupported, match="range form"):
        ctx.element(_range(_ref("A1"), Name(prefix=None, text="X")), 0, 0)


def test_block() -> None:
    ctx = _context(names='<definedName name="Tab">Sheet1!$A$1:$A$3</definedName>')
    assert ctx.block(Name(prefix=None, text="Tab")) == Block(sheet=0, r1=1, r2=3, c1=1, c2=1)
    assert ctx.in_name == 0
    for text in ("A", "A:1"):
        with pytest.raises(Unsupported, match="column range form"):
            ctx.block(_ref(text, kind=RefKind.COLUMNS))


def test_spread_over_a_range_ending_in_a_deep_name() -> None:
    # A name nested eight deep is not seen as fixed, but the block it ends is found:
    # the range is a fixed one (the workbook's dependencies refuse such names before).
    chain = "".join(f'<definedName name="N_{i}">N_{i + 1}</definedName>' for i in range(8))
    ctx = _context(names=chain + '<definedName name="N_8">Sheet1!$A$3</definedName>')
    out = Spread(items=[], error=None)
    ctx.spread_one(_range(_ref("$A$1"), Name(prefix=None, text="N_0")), out)
    assert [i.kind for i in out.items] == ["fixed"]


def test_block_of() -> None:
    ctx = _context()
    assert ctx.block_of(Name(prefix=None, text="Gone")) is None
    assert ctx.block_of(_range(_ref("$A$1"), _ref("$A$3", prefix="Sheet2!"))) is None
    assert ctx.block_of(_range(_ref("$A$1", prefix="Nope!"), _ref("$A$3"))) is None
    assert ctx.block_of(_range(_ref("1+"), _ref("$A$3"))) is None
    assert ctx.block_of(_range(_ref("$A1"), _ref("$A$3"))) is None


def test_kinds_without_a_workbook_case() -> None:
    ctx = _context()
    every = Info(err=NA | OTHER, text=True)
    for text in ("A", "A:1"):
        with pytest.raises(Unsupported, match="column range form"):
            ctx.kinds(_ref(text, kind=RefKind.COLUMNS))
    assert ctx.kinds(_range(_ref("A1"), Name(prefix=None, text="X"))) == every
    assert ctx.kinds(Call(name="VLOOKUP", args=(Number(text="1"),))) == every
