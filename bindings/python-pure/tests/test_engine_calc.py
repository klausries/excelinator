# SPDX-License-Identifier: MIT OR Apache-2.0
"""The calculation of whole workbooks (`engine._calc`, `engine._array`) against the Rust engine.

The golden files under `tests/golden/` are written by `tests_rust/golden_calc.py` from the Rust
engine: `calc.json` holds `recalculation` of each workbook, `calc_baseline.json` the lines the
Rust example `baseline` writes (recalculation with fixed cells baked in and as inputs, and the
report of `lift_opts`), `calc_reuse.json` what the example `reuse` prints (`reuse_check`).
"""

from __future__ import annotations

import base64
import json
import math
import pathlib
from dataclasses import replace
from typing import Protocol, TypeVar

import polars as pl
import pytest

from xlframes.engine import Executor, recalculation, run
from xlframes.engine import _calc as calc_module  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._array import Arr, VEmpty, VErr, VNum
from xlframes.engine._array import _as_u32 as as_u32  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._array import _div as div  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._array import _fmax as fmax  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._array import _fmin as fmin  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._array import _rank as rank  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._array import binary as array_binary
from xlframes.engine._calc import (
    ERROR_RESULT,
    Calculation,
    Report,
    Reuse,
    calculate_opts,
    evaluate,
    fixed_value,
    index,
    inputs,
    last_rows_of,
    lift_opts,
    recalculation_opts,
    reuse_check,
    runs_from,
    translate_program,
    translate_run,
    violated,
)
from xlframes.engine._calc import _debug_f64 as debug_f64  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._calc import _debug_value as debug_value  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._calc import _first_line as first_line  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._calc import _number as number_of  # pyright: ignore[reportPrivateUsage]
from xlframes.engine._context import Assumptions, ColumnKinds, Options, Rows
from xlframes.engine._core import MIN_RUN, Block, Run, Unsupported
from xlframes.engine._exec import Table
from xlframes.engine._ir import Plan, lit
from xlframes.engine._lift import Context
from xlframes.formula import BinaryOp, Missing, Number, Ref, RefKind
from xlframes.xlsx import KIND_NUMBER, Book, read_book

from .helpers import NS, NSR, data, workbook

GOLDEN = pathlib.Path(__file__).parent / "golden"


def _cases(name: str) -> list[dict[str, str]]:
    raw: list[dict[str, str]] = json.loads((GOLDEN / name).read_text())
    return raw


def _book(case: dict[str, str]) -> Book:
    return read_book(base64.b64decode(case["xlsx"]))


def _debug_map(m: dict[str, int]) -> str:
    """`{:?}` of a `BTreeMap<String, u64>` whose keys need no escapes."""
    return "{" + ", ".join(f"{json.dumps(k)}: {v}" for k, v in sorted(m.items())) + "}"


# --- recalculation ---------------------------------------------------------------------------

RECALC = _cases("calc.json")


@pytest.mark.parametrize("case", RECALC, ids=[c["name"] for c in RECALC])
def test_recalculation(case: dict[str, str]) -> None:
    assert recalculation(run, _book(case)) == case["rust"]


# --- the example `baseline`: recalculation in both modes, and the lift report ----------------------

BASELINE = _cases("calc_baseline.json")


def _lift_line(r: Report) -> str:
    return (
        f"lift\truns {r.runs} cells {r.run_cells} lifted {r.lifted_runs} {r.lifted_cells} mismatch "
        f"{r.mismatch_runs} {r.mismatch_cells} unsupported {_debug_map(r.unsupported)}"
    )


def _baseline(wb: Book, *, param: bool) -> str:
    opts = Options(param=param)
    return recalculation_opts(run, wb, opts) + _lift_line(lift_opts(run, wb, MIN_RUN, opts)) + "\n"


@pytest.mark.parametrize("case", BASELINE, ids=[c["name"] for c in BASELINE])
@pytest.mark.parametrize("param", [False, True], ids=["baked", "param"])
def test_baseline(case: dict[str, str], param: bool) -> None:  # noqa: FBT001
    assert _baseline(_book(case), param=param) == case["param" if param else "rust"]


# --- the example `reuse`: translations of one workbook run on changed data ------------------------

REUSE = _cases("calc_reuse.json")


def _reuse_lines(name: str, r: Reuse) -> list[str]:
    def pct(n: int) -> str:
        return f"{100.0 * n / max(r.cells, 1):5.1f}"

    out = [
        "",
        f"{name}: {r.cells} translated cells",
        f"  right on the changed data      {r.ok:>9} {pct(r.ok)} %",
        f"  assumption violated (expected) {r.violated:>9} {pct(r.violated)} %",
        f"  WRONG, assumptions hold        {r.wrong:>9} {pct(r.wrong)} %",
        f"  could not be evaluated         {r.failed:>9} {pct(r.failed)} %",
        f"  (cells the calculation left alone, not compared: {r.left})",
    ]
    out += [f"      violated: {why}: {n}" for why, n in sorted(r.why_violated.items())]
    out += [f"      {e}" for e in r.examples[:60]]
    return out


def _reuse(old: Book) -> str:
    """What the example prints for one workbook: its numbers that are not formulas times 1.37."""
    baked, param = Reuse(), Reuse()
    done = 0
    left_out = 0
    if any(e.cells or e.names for e in old.externals):
        left_out = 1
    else:
        changed = replace(old, cells=old.cells.copy())
        c = changed.cells
        for i in range(len(c.row)):
            if c.formula[i] is None and c.kind[i] == KIND_NUMBER:
                c.num[i] *= 1.37
        data, calc = calculate_opts(run, changed, Options())
        if calc.settled and all(not k.startswith("circular reference") for k in calc.not_computed):
            left = {i for i, _ in calc.uncomputed}
            baked.add(reuse_check(run, old, data, left, Options()))
            param.add(reuse_check(run, old, data, left, Options(param=True)))
            done = 1
        else:
            left_out = 1
    lines = [f"workbooks {done} (left out: {left_out})"]
    lines += _reuse_lines("fixed cells baked in", baked) + _reuse_lines("fixed cells as inputs", param)
    return "\n".join(lines) + "\n"


@pytest.mark.parametrize("case", REUSE, ids=[c["name"] for c in REUSE])
def test_reuse(case: dict[str, str]) -> None:
    assert _reuse(_book(case)) == case["rust"]


# --- what the engine writes to stderr when asked ---------------------------------------------------

TRACES: list[dict[str, str | bool | dict[str, str]]] = json.loads((GOLDEN / "calc_traces.json").read_text())


@pytest.mark.parametrize("case", TRACES, ids=[str(c["name"]) for c in TRACES])
def test_traces(
    case: dict[str, str | bool | dict[str, str]], monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    env, xlsx, lift = case["env"], case["xlsx"], case["lift"]
    assert isinstance(env, dict)
    assert isinstance(xlsx, str)
    for k, v in env.items():
        monkeypatch.setenv(k, v)
    wb = read_book(base64.b64decode(xlsx))
    if lift:
        lift_opts(run, wb, MIN_RUN, Options())
    else:
        recalculation(run, wb)
    assert capsys.readouterr().err == case["rust"]


# --- direct tests: what no workbook reaches (expected values follow the Rust code) -----------------


def _xlsx(cells: dict[str, str], *, sheets: int = 1, calc_pr: str = "") -> Book:
    """A workbook from cell XML by place (`<v>`, `t=...` written out by the caller), on sheet 1."""
    rows: dict[int, list[str]] = {}
    for ref, body in cells.items():
        row = int("".join(ch for ch in ref if ch.isdigit()))
        rows.setdefault(row, []).append(f'<c r="{ref}"{body}</c>')
    sheet = data(*(f'<row r="{r}">{"".join(rows[r])}</row>' for r in sorted(rows)))
    extra = [sheet] + [data()] * (sheets - 1)
    if not calc_pr:
        return read_book(workbook(*extra))
    names = "".join(f'<sheet name="Sheet{i + 1}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i in range(sheets))
    wb_xml = f"<workbook {NS} {NSR}><sheets>{names}</sheets>{calc_pr}</workbook>"
    return read_book(workbook(*extra, workbook_xml=wb_xml))


def _num(v: float) -> str:
    return f"><v>{v!r}</v>"


def _fx(f: str, v: float | None = None) -> str:
    return f"><f>{f}</f>" + ("" if v is None else f"<v>{v!r}</v>")


def _ctx(wb: Book, sheet: int = 0, row: int = 1, col: int = 26, length: int = 1) -> Context:
    return Context(
        wb=wb,
        at=index(wb),
        ranges={},
        sheet=sheet,
        row=row,
        run_col=col,
        len=length,
        last_rows=last_rows_of(wb),
        ex=run,
        external_from=len(wb.sheets),
    )


def _cell(text: str) -> Ref:
    return Ref(prefix=None, ref_kind=RefKind.CELL, text=text)


def test_float_helpers() -> None:
    # `f64::min`/`max` take the other side of a NaN; division by zero is infinite or NaN.
    assert fmin(math.nan, 1.0) == 1.0
    assert fmin(1.0, math.nan) == 1.0
    assert fmax(math.nan, 2.0) == 2.0
    assert fmax(2.0, math.nan) == 2.0
    assert math.isnan(div(0.0, 0.0))
    assert math.isnan(div(math.nan, 0.0))
    assert div(1.0, 0.0) == math.inf
    assert div(-1.0, 0.0) == -math.inf
    assert div(1.0, -0.0) == -math.inf
    # `x as u32` saturates, NaN is 0.
    assert as_u32(math.nan) == 0
    assert as_u32(math.inf) == 2**32 - 1
    assert as_u32(-math.inf) == 0
    assert as_u32(3.9) == 3
    # Empty and error values rank after truth values (`_ => 3`); other operators give #VALUE!.
    assert rank(VEmpty()) == 3
    assert rank(VErr("#N/A")) == 3
    assert array_binary(BinaryOp.RANGE, VNum(1.0), VNum(2.0), False) == VErr("#VALUE!")  # noqa: FBT003


def test_array_forms() -> None:
    wb = _xlsx({"A1": _num(1.0), "A2": _num(2.0), "A3": _num(3.0)})
    ctx = _ctx(wb)
    # A cell of a kind the model does not know is empty.
    wb.cells.kind[0] = 9
    assert ctx.element_of(0, 1, 1) == VEmpty()
    wb.cells.kind[0] = KIND_NUMBER
    for e, why in (
        (Number(text="1x"), "number form"),
        (_cell("1A"), "reference form"),
        (Missing(), "array expression form"),
    ):
        with pytest.raises(Unsupported) as got:
            ctx.fixed_array(e)
        assert got.value.why == why
    with pytest.raises(Unsupported) as got:
        ctx.block_array(Block(0, 1, 1_048_576, 1, 4))
    assert got.value.why == "large range in an array formula"
    # OFFSET as the array formula meets it (the translation resolves fixed ones before).
    zero, one, two = Number(text="0"), Number(text="1"), Number(text="2")
    got_arr = ctx.fixed_call("OFFSET", (_cell("$A$1"), one, zero, two, one))
    assert got_arr == Arr(2, 1, [VNum(2.0), VNum(3.0)])
    assert ctx.fixed_call("OFFSET", (_cell("$A$1"), Number(text="-5"), zero)) == Arr.one(VErr("#REF!"))
    with pytest.raises(Unsupported) as got:
        ctx.fixed_call("OFFSET", (_cell("A1"), one, zero))
    assert got.value.why == "OFFSET that moves in an array"


def test_debug_forms() -> None:
    assert debug_f64(math.nan) == "NaN"
    assert debug_f64(math.inf) == "inf"
    assert debug_f64(-math.inf) == "-inf"
    wb = _xlsx(
        {
            "A1": _num(1.5),
            "A2": ' t="inlineStr"><is><t>a"b</t></is>',
            "A3": ' t="b"><v>1</v>',
            "A4": ' t="b"><v>0</v>',
            "A5": ' t="e"><v>#N/A</v>',
            "A6": "><f>1</f>",
        }
    )
    got = [debug_value(wb.cells, i) for i in range(6)]
    assert got == ["Number(1.5)", 'Text("a\\"b")', "Bool(true)", "Bool(false)", 'Error("#N/A")', "Blank"]
    assert first_line(ValueError("")) == ""
    assert first_line(ValueError("one\ntwo")) == "one"
    assert number_of(None) is None


def test_report_and_reuse_add() -> None:
    a = Report(runs=1, run_cells=2, lifted_runs=1, lifted_cells=2, unsupported={"x": 1}, baked={0: 2})
    b = Report(runs=2, run_cells=3, mismatch_runs=1, mismatch_cells=3, unsupported={"x": 2, "y": 1}, baked={0: 1, 8: 2})
    a.add(b)
    assert (a.runs, a.run_cells, a.lifted_runs, a.lifted_cells, a.mismatch_runs, a.mismatch_cells) == (3, 5, 1, 2, 1, 3)
    assert a.unsupported == {"x": 3, "y": 1}
    assert a.baked == {0: 3, 8: 2}
    r = Reuse(cells=2, ok=1, examples=["a"] * 59, why_violated={"v": 1})
    r.add(
        Reuse(
            cells=3,
            ok=1,
            violated=1,
            wrong=1,
            failed=1,
            untranslated=2,
            left=1,
            examples=["b", "c"],
            why_violated={"v": 2, "w": 1},
        )
    )
    assert (r.cells, r.ok, r.violated, r.wrong, r.failed, r.untranslated, r.left) == (5, 2, 1, 1, 1, 2, 1)
    assert r.why_violated == {"v": 3, "w": 1}
    # At most 60 examples are kept.
    assert r.examples == ["a"] * 59 + ["b"]


_V = TypeVar("_V")
_V_co = TypeVar("_V_co", covariant=True)


class _Returns(Protocol[_V_co]):
    def __call__(self, *args: object) -> _V_co: ...


def _const(value: _V) -> _Returns[_V]:
    """A stand-in for a function of the engine that gives `value` whatever it is called with."""

    def f(*_: object) -> _V:
        return value

    return f


def _fails(plan: Plan, table: Table) -> Table:
    del plan, table
    raise ValueError("boom\nmore")


def _empty(plan: Plan, table: Table) -> Table:
    del plan, table
    return pl.DataFrame()


def _int_result(plan: Plan, table: Table) -> Table:
    del plan
    return pl.DataFrame(
        {"_r": [1] * table.height, "_rt": [None] * table.height}, schema={"_r": pl.Int64, "_rt": pl.String}
    )


def _restless() -> Executor:
    """An executor whose numbers move a little every time it runs."""
    calls = [0]

    def ex(plan: Plan, table: Table) -> Table:
        calls[0] += 1
        out = run(plan, table)
        return out.with_columns(pl.col("_r") + float(calls[0]))

    return ex


_DOWN = {
    "A1": _num(1.0),
    "A2": _num(2.0),
    "A3": _num(3.0),
    "Z1": _num(10.0),
    "B1": _fx("A1*$Z$1"),
    "B2": _fx("A2*$Z$1"),
    "B3": _fx("A3*$Z$1"),
    "C1": _num(0.0),
    "C2": _fx("C1*C1+A2"),
    "C3": _fx("C2*C2+A3"),
}


def test_translations(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = _xlsx(_DOWN)
    at, last = index(wb), last_rows_of(wb)
    # A column reading its own earlier rows is computed by iteration up to a length (6 000 in Rust).
    own = Run(sheet=0, col=2, row=1, len=2, formula="C1*C1+A2")
    assert translate_run(run, False, wb, at, {}, last, 1, own).own is not None  # noqa: FBT003
    monkeypatch.setattr(calc_module, "MAX_ITERATED", 1)
    with pytest.raises(Unsupported) as got:
        translate_run(run, False, wb, at, {}, last, 1, own)  # noqa: FBT003
    assert got.value.why == "long column reading its own earlier rows"
    # For a program, fixed cells are inputs of the plan: run on the workbook's inputs it gives the values.
    column = Run(sheet=0, col=1, row=0, len=3, formula="A1*$Z$1")
    tr = translate_program(run, wb, column)
    frame, head = inputs(wb, at, tr.run, tr.lifted)
    assert head == 0
    assert run(tr.plan, frame).get_column("_r").to_list() == [10.0, 20.0, 30.0]
    assert tr.guards == []
    # Too many intermediate columns.
    lifted = translate_run(run, False, wb, at, {}, last, 1, column)  # noqa: FBT003
    huge = replace(lifted, lets=[("_t0", lit(0.0))] * 8_001)
    with pytest.raises(Unsupported) as got:
        evaluate(run, frame, head, column, huge, wb, at)
    assert got.value.why == "expression too large"
    monkeypatch.setattr(calc_module, "translate_run", _const(huge))
    with pytest.raises(Unsupported) as got:
        translate_program(run, wb, column)
    assert got.value.why == "expression too large"


def test_evaluation_failures() -> None:
    wb = _xlsx(_DOWN)
    at, last = index(wb), last_rows_of(wb)
    assert fixed_value(run, 5, [], lit(1.0)).to_list() == [1.0]
    for ex, why in ((_fails, "boom\nmore"), (_empty, "no result")):
        with pytest.raises(Unsupported) as got:
            fixed_value(ex, 5, [], lit(1.0))
        assert got.value.why == why
    column = Run(sheet=0, col=1, row=0, len=3, formula="A1*$Z$1")
    lifted = translate_run(run, False, wb, at, {}, last, 1, column)  # noqa: FBT003
    frame, head = inputs(wb, at, column, lifted)
    for ex, why in ((_fails, "polars: boom"), (_int_result, "polars: result type")):
        with pytest.raises(Unsupported) as got:
            evaluate(ex, frame, head, column, lifted, wb, at)
        assert got.value.why == why
    # The own column's iteration has `len + 2` rounds to settle.
    own = Run(sheet=0, col=2, row=1, len=2, formula="C1*C1+A2")
    lifted = translate_run(run, False, wb, at, {}, last, 1, own)  # noqa: FBT003
    frame, head = inputs(wb, at, own, lifted)
    with pytest.raises(Unsupported) as got:
        evaluate(_restless(), frame, head, own, lifted, wb, at)
    assert got.value.why == "iteration did not settle"


class _Clock:
    """`time.monotonic` that stands still for the first calls, then jumps 100 s on."""

    def __init__(self, still: int) -> None:
        self.calls = 0
        self.still = still

    def monotonic(self) -> float:
        self.calls += 1
        return 0.0 if self.calls <= self.still else 100.0


_FOO = {
    "A1": _num(1.0),
    "A2": _num(2.0),
    "A3": _num(3.0),
    "B1": _fx("FOO(A1)", 1),
    "B2": _fx("FOO(A2)", 1),
    "B3": _fx("FOO(A3)", 1),
}


def test_lift_slow_and_out_of_time(monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]) -> None:
    # Started, the run taken, split: then a minute has passed; its cells are refused with its reason.
    monkeypatch.setenv("LIFT_SLOW", "1")
    monkeypatch.setattr(calc_module, "time", _Clock(3))
    r = lift_opts(run, _xlsx(_FOO), MIN_RUN, Options())
    assert (r.runs, r.run_cells, r.unsupported) == (1, 3, {"function FOO": 3})
    assert capsys.readouterr().err == "slow\t100000 ms\t=FOO(A1)\n"


def test_lift_failures(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = _xlsx({**_DOWN, "B1": _fx("A1*$Z$1", 10), "B2": _fx("A2*$Z$1", 20), "B3": _fx("A3*$Z$1", 30)})
    # Evaluation fails: the run is tried cell by cell, and each cell fails alike.
    r = lift_opts(_fails, wb, MIN_RUN, Options())
    assert (r.runs, r.run_cells, r.lifted_runs, r.unsupported) == (1, 3, 0, {"polars: boom": 3})

    # The input frame cannot be built (the Rust side's `Err`): refused as a whole.
    def no_inputs(*_: object) -> tuple[Table, int]:
        raise Unsupported("no inputs")

    with monkeypatch.context() as m:
        m.setattr(calc_module, "inputs", no_inputs)
        r = lift_opts(run, wb, MIN_RUN, Options())
    assert r.unsupported == {"no inputs": 3}
    # A run over a row without a cell: split, the cells there are.
    with monkeypatch.context() as m:
        m.setattr(calc_module, "runs_from", _const([Run(sheet=0, col=1, row=0, len=4, formula="FOO(A1)")]))
        r = lift_opts(run, _xlsx(_FOO), MIN_RUN, Options())
    assert (r.runs, r.run_cells, r.unsupported) == (1, 4, {"function FOO": 3})


def test_recalculation_shows_errors(monkeypatch: pytest.MonkeyPatch) -> None:
    # A formula cell left with an error value is written `e` and its text (no calculation leaves one).
    wb = _xlsx({"A1": ' t="e"><f>1/0</f><v>#N/A</v>'})
    monkeypatch.setattr(calc_module, "calculate_opts", _const((wb, Calculation())))
    got = recalculation(run, wb)
    assert got == "calc\tcells 0 computed 0 changed 0 rounds 0 settled false iterated 0 why {}\n0!0,0\te #N/A\t\n"


def _reason(calc: Calculation, wb: Book, ref: tuple[int, int, int]) -> str | None:
    i = index(wb)[ref]
    return next((why for j, why in calc.uncomputed if j == i), None)


def test_calculation_defensive(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = _xlsx(
        {
            "A1": _num(1.0),
            "B1": _fx("A1*2"),
            "B3": _fx("A3*2"),
            "C1": _fx("B1+1"),
            "D1": _fx("FOO(1)"),
            "D3": _fx("FOO(3)"),
        }
    )
    real = runs_from(wb, 1)
    # Runs over rows without cells: what is there is computed, the rest has no cell to tell.
    phantom = [
        Run(sheet=0, col=1, row=0, len=3, formula="A1*2"),
        Run(sheet=0, col=3, row=0, len=3, formula="FOO(1)"),
        Run(sheet=0, col=9, row=5, len=1, formula="FOO(1)"),
        *[r for r in real if r.col == 2],
    ]
    with monkeypatch.context() as m:
        m.setattr(calc_module, "runs_from", _const(phantom))
        got, calc = calculate_opts(run, wb, Options())
    assert got.cells.num[index(got)[0, 0, 1]] == 2.0
    assert _reason(calc, wb, (0, 0, 3)) == "function FOO"
    assert _reason(calc, wb, (0, 0, 2)) is None
    # A formula cell no run covers is not calculated, nor what reads it.
    with monkeypatch.context() as m:
        m.setattr(calc_module, "runs_from", _const([r for r in real if r.col == 2]))
        _, calc = calculate_opts(run, wb, Options())
    assert _reason(calc, wb, (0, 0, 1)) == "not taken into the calculation (no run covers it)"
    assert _reason(calc, wb, (0, 0, 2)) == "reads a cell not computed"
    # A reader of an error result without a formula of its own does not ask which error it is.
    wb = _xlsx({"A1": _num(0.0), "B1": _fx("1/A1")})
    a1, b1 = index(wb)[0, 0, 0], index(wb)[0, 0, 1]
    with monkeypatch.context() as m:
        m.setattr(calc_module, "graph", _const(({a1: [b1]}, list[int]())))
        _, calc = calculate_opts(run, wb, Options())
    assert calc.uncomputed == [(b1, ERROR_RESULT)]


_EXTERNAL = (
    f'<externalLink {NS}><externalBook {NSR} r:id="rId1"><sheetNames><sheetName val="Data"/></sheetNames>'
    '<sheetDataSet><sheetData sheetId="0"><row r="1"><cell r="A1"><v>5</v></cell><cell r="B1"><v>6</v></cell>'
    "</row></sheetData></sheetDataSet></externalBook></externalLink>"
)


def test_calculation_on_other_workbooks(monkeypatch: pytest.MonkeyPatch) -> None:
    # Runs on the sheets of another workbook (none are, as formulas are not kept there) do not count.
    sheet = data('<row r="1"><c r="A1"><f>[1]Data!A1*2</f></c></row>')
    wb = read_book(
        workbook(
            sheet,
            workbook_xml=(
                f'<workbook {NS} {NSR}><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>'
                '<externalReferences><externalReference r:id="rE"/></externalReferences></workbook>'
            ),
            extra_rels=[("rE", "externalLink", "externalLinks/externalLink1.xml")],
            extra_parts={"xl/externalLinks/externalLink1.xml": _EXTERNAL},
        )
    )
    real = runs_from(wb, 1)
    extra = [Run(sheet=1, col=0, row=0, len=1, formula="2*3"), Run(sheet=1, col=1, row=0, len=1, formula="FOO()")]
    with monkeypatch.context() as m:
        m.setattr(calc_module, "runs_from", _const(real + extra))
        got, calc = calculate_opts(run, wb, Options())
    assert (calc.computed, calc.uncomputed) == (1, [])
    assert calc.not_computed == {"function FOO": 1}
    # The other workbook's cell, given 6 in the first round, is read in the second.
    assert got.cells.num[0] == 12.0


def _violated(a: Assumptions, old: dict[str, str], new: dict[str, str]) -> str | None:
    wb, other = _xlsx(old), _xlsx(new)
    return violated(a, wb, index(wb), other, index(other))


def test_violated() -> None:
    one, two = {"A1": _num(1.0)}, {"A1": _num(2.0)}
    text, error = {"A1": ' t="inlineStr"><is><t>x</t></is>'}, {"A1": ' t="e"><v>#N/A</v>'}
    pinned = Assumptions(pinned=[Rows(sheet=0, col=0, first=0, last=1)])
    assert _violated(pinned, one, one) is None
    assert _violated(pinned, one, two) == "a value read while translating changed"
    assert _violated(pinned, one, {"B1": _num(1.0)}) == "a value read while translating changed"
    assert _violated(pinned, {"B1": _num(1.0)}, one) == "a value read while translating changed"
    extents = Assumptions(extents=[0])
    assert _violated(extents, one, two) is None
    assert _violated(extents, one, {**one, "A2": _num(1.0)}) == "the extent of a sheet changed"
    number_in, text_in = Assumptions(cell_inputs=[(0, 0, 0, False)]), Assumptions(cell_inputs=[(0, 0, 0, True)])
    assert _violated(number_in, one, two) is None
    assert _violated(number_in, one, text) == "a fixed cell changed its kind"
    assert _violated(number_in, one, {"B1": _num(1.0)}) == "a fixed cell changed its kind"
    assert _violated(text_in, text, text) is None
    assert _violated(number_in, one, error) == "a fixed cell changed its kind"
    ranges = Assumptions(ranges=[((0, 1, 2, 1, 1), False)])
    assert _violated(ranges, one, two) is None
    assert _violated(ranges, one, error) == "a fixed range changed its errors"
    kinds = Assumptions(columns=[ColumnKinds(sheet=0, col=1, first=0, last=1, text=False, error=False)])
    assert _violated(kinds, one, two) is None
    assert _violated(kinds, one, text) == "a column holds a kind it did not"
    assert _violated(kinds, one, error) == "a column holds a kind it did not"
    allowed = Assumptions(columns=[ColumnKinds(sheet=0, col=1, first=0, last=1, text=True, error=True)])
    assert _violated(allowed, one, text) is None


_OLD = {
    "A1": _num(1.0),
    "A2": _num(2.0),
    "A3": _num(3.0),
    "G1": ' t="inlineStr"><is><t>a</t></is>',
    "G2": ' t="inlineStr"><is><t>b*</t></is>',
    "G3": ' t="inlineStr"><is><t>a</t></is>',
    "H1": ' t="inlineStr"><is><t>a</t></is>',
    "H2": ' t="inlineStr"><is><t>b</t></is>',
    "B1": _fx("A1*2", 2),
    "B2": _fx("A2*2", 4),
    "B3": _fx("A3*2", 6),
    "C1": ' t="b"><f>A1&gt;1</f><v>0</v>',
    "C2": ' t="b"><f>A2&gt;1</f><v>1</v>',
    "C3": ' t="b"><f>A3&gt;1</f><v>1</v>',
    "D1": _fx("1/(A1-2)", -1),
    "D2": ' t="e"><f>1/(A2-2)</f><v>#DIV/0!</v>',
    "D3": _fx("1/(A3-2)", 1),
    "E1": _fx("FOO(A1)", 1),
    "E2": _fx("FOO(A2)", 1),
    "E3": _fx("FOO(A3)", 1),
    "F1": _fx("MATCH(G1,$H$1:$H$2,0)", 1),
    "F2": _fx("MATCH(G2,$H$1:$H$2,0)", 2),
    "F3": _fx("MATCH(G3,$H$1:$H$2,0)", 1),
    "I1": ' t="str"><f>"x"&amp;A1</f><v>x1</v>',
    "I2": ' t="str"><f>"x"&amp;A2</f><v>x2</v>',
    "I3": ' t="str"><f>"x"&amp;A3</f><v>x3</v>',
}


def test_reuse_check() -> None:
    old = _xlsx(_OLD)
    # The same values but: B2 wrong, B3 gone, C1 and D1 left alone, C2 a number, D3 blank, I3 other text.
    new = _xlsx(
        {
            **{k: v for k, v in _OLD.items() if k != "B3"},
            "B2": _fx("A2*2", 5),
            "C2": _fx("A2&gt;1", 1),
            "D3": _fx("1/(A3-2)"),
            "I3": ' t="str"><f>"x"&amp;A3</f><v>y</v>',
        }
    )
    left = {index(new)[0, 0, 2], index(new)[0, 0, 3]}
    r = reuse_check(run, old, new, left, Options())
    # B: B1 right, B2 wrong, B3 gone; C: C1 left, C2 wrong (a number for a truth value), C3 right;
    # D: D1 left, D2 an error as computed, D3 blank (right); E: not translated; F: F2 a wildcard
    # (left to the cell evaluator), the others right; I: two right, I3 wrong.
    assert (r.cells, r.ok, r.violated, r.wrong, r.failed, r.untranslated, r.left) == (15, 8, 0, 3, 1, 3, 2)
    assert r.examples == [
        "Sheet1!R2C2 =A1*2: new Number(5.0), computed Some(4.0) None",
        "Sheet1!R2C3 =A1>1: new Number(1.0), computed Some(1.0) None",
        'Sheet1!R3C9 ="x"&A1: new Text("y"), computed None Some("x3")',
    ]
    # Where the plans cannot be run, every translated cell failed (the lookup, which runs one while
    # translating, is not translated).
    r = reuse_check(_fails, old, new, left, Options())
    assert (r.cells, r.failed, r.untranslated) == (12, 12, 6)
    # Assumptions violated: the difference is expected.
    pinned = {**_OLD, "Z1": _num(2.0), "J1": _fx("A1*$Z$1", 2), "J2": _fx("A2*$Z$1", 4), "J3": _fx("A3*$Z$1", 6)}
    changed = {**pinned, "Z1": _num(3.0), "J1": _fx("A1*$Z$1", 3), "J2": _fx("A2*$Z$1", 6), "J3": _fx("A3*$Z$1", 7)}
    r = reuse_check(run, _xlsx(pinned), _xlsx(changed), set(), Options())
    assert (r.violated, r.why_violated) == (3, {"a value read while translating changed": 3})


def test_reuse_keeps_sixty_examples() -> None:
    old = _xlsx(
        {**{f"A{r}": _num(float(r)) for r in range(1, 62)}, **{f"B{r}": _fx(f"A{r}*2", 2 * r) for r in range(1, 62)}}
    )
    new = _xlsx(
        {**{f"A{r}": _num(float(r)) for r in range(1, 62)}, **{f"B{r}": _fx(f"A{r}*2", 1) for r in range(1, 62)}}
    )
    r = reuse_check(run, old, new, set(), Options())
    assert (r.cells, r.wrong, len(r.examples)) == (61, 61, 60)
