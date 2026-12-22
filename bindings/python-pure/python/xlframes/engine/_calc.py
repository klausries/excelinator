# SPDX-License-Identifier: MIT OR Apache-2.0
"""Runs of formulas lifted and checked, and the calculation of a workbook (`xl_engine::lift`, its end).

The port of `lift.rs` from `LiftedRun` to the end, and of `runs`, `runs_from` and `Report`
from its top: a run is translated (`translate_run`), its input frame built (`inputs`) and
evaluated (`evaluate`); `lift_opts` checks the results against the stored values,
`calculate_opts` gives every formula cell the value its translation computes, round after
round, and `recalculation` writes what it did as text, character for character as the Rust
side writes it.

The context's methods and the free functions of `lift.rs` lines 686-2845 live in `_refs`,
`_translate`, `_more` and `_array`; those modules import `fixed_value` from here, so this one
imports them (and `_lift`) only when it runs.
"""

from __future__ import annotations

import contextlib
import math
import os
import struct
import sys
import time
from collections import deque
from collections.abc import Callable, Generator, Iterator
from dataclasses import dataclass, field, replace

import polars as pl

from xlframes.formula import (
    Binary,
    BinaryOp,
    Call,
    Error,
    FormulaError,
    Missing,
    Name,
    Number,
    Paren,
    Ref,
    RefKind,
    Spaced,
    Structured,
    Unary,
    col_name,
    parse,
    parse_cell_ref,
    rebuilt,
    relative_form,
    to_text,
    walk,
)
from xlframes.formula import Expr as Fx
from xlframes.model import _rust, parse_f64, parse_u32
from xlframes.model._rust import ascii_lower, ascii_upper, place_of
from xlframes.model._sheet import DefinedName
from xlframes.model._style import rust_display
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book, CellColumns, SheetInfo

from ._context import Assumptions, Options, RangeCache
from ._core import (
    MIN_RUN,
    OWN_NUM,
    OWN_TEXT,
    ROW,
    Lets,
    Run,
    T,
    TBool,
    TDyn,
    TText,
    Unsupported,
    cell_input_name,
    column_name,
    core,
    null_num,
    null_text,
    parsed_column_name,
    range_input_name,
    text_as_number,
    text_column_name,
)
from ._deps import cyclic, graph
from ._exec import Executor, Table
from ._ir import DataType, Expr, Plan, rust_debug
from ._stamps import Stamps

__all__ = [
    "ERROR_RESULT", "MAX_ITERATED", "CalcSettings", "Calculation", "LiftedRun", "Nums", "Report", "Reuse", "Texts",
    "Translation", "calculate_opts", "calculate_with", "circular_cells", "evaluate", "fixed_value", "index", "inputs",
    "last_rows_of", "layers", "lift_opts", "lift_with", "recalculation", "recalculation_opts", "regex_lite_sheets",
    "reuse_check", "runs", "runs_from", "translate_once", "translate_program", "translate_program_in",
    "translate_run", "value_of", "violated", "with_externals",
]  # fmt: skip

#: The cells of a workbook by place: (sheet, row, column), 0-based, to the cell's index.
At = dict[tuple[int, int, int], int]


# --- Rust formatting ---------------------------------------------------------------------


def _bits(x: float) -> int:
    """`f64::to_bits`."""
    return int(struct.unpack("<Q", struct.pack("<d", x))[0])


def _debug_f64(x: float) -> str:
    """`{:?}` of an f64."""
    if math.isnan(x):
        return "NaN"
    if math.isinf(x):
        return "inf" if x > 0 else "-inf"
    return rust_debug(x)


_debug_str = _rust.debug_str


def _debug_opt_f64(x: float | None) -> str:
    return "None" if x is None else f"Some({_debug_f64(x)})"


def _debug_opt_str(x: str | None) -> str:
    return "None" if x is None else f"Some({_debug_str(x)})"


def _debug_value(c: CellColumns, i: int) -> str:
    """`{:?}` of `Cells::value(i)`."""
    k = c.kind[i]
    if k == KIND_NUMBER:
        return f"Number({_debug_f64(c.num[i])})"
    if k == KIND_TEXT:
        return f"Text({_debug_str(c.text[i] or '')})"
    if k == KIND_BOOL:
        return f"Bool({'true' if c.num[i] != 0.0 else 'false'})"
    if k == KIND_ERROR:
        return f"Error({_debug_str(c.text[i] or '')})"
    return "Blank"


_KIND_NAMES = ("Blank", "Number", "Text", "Bool", "Error")


def _debug_triple(v: tuple[int, float, str | None]) -> str:
    """`{:?}` of a value as `(Kind, f64, Option<&str>)`."""
    return f"({_KIND_NAMES[v[0]]}, {_debug_f64(v[1])}, {_debug_opt_str(v[2])})"


def _debug_map(m: dict[str, int]) -> str:
    """`{:?}` of a `BTreeMap<String, u64>`."""
    return "{" + ", ".join(f"{_debug_str(k)}: {v}" for k, v in sorted(m.items())) + "}"


def _eprint(text: str) -> None:
    print(text, file=sys.stderr)  # noqa: T201 - the Rust side's eprintln!


def _first_line(e: BaseException) -> str:
    """The first line of an executor's error, as `e.lines().next()` gives it."""
    lines = str(e).splitlines()
    return lines[0] if lines else ""


def _copy(wb: Book) -> Book:
    """`wb.clone()`: the parts the engine changes are copied, the rest shared."""
    return replace(
        wb, sheets=list(wb.sheets), defined_names=list(wb.defined_names), cells=wb.cells.copy(),
        externals=list(wb.externals),
    )  # fmt: skip


# --- runs ----------------------------------------------------------------------------------


@dataclass
class Report:
    """What lifting the runs of a workbook gave."""

    runs: int = 0
    run_cells: int = 0
    #: Runs and cells whose Polars expression reproduces every stored value.
    lifted_runs: int = 0
    lifted_cells: int = 0
    #: Translated, but at least one value differs.
    mismatch_runs: int = 0
    mismatch_cells: int = 0
    #: Not translated, by reason, in cells.
    unsupported: dict[str, int] = field(default_factory=dict[str, int])
    examples: list[str] = field(default_factory=list[str])
    #: The cells of translated runs by how workbook values went into the translation (`BAKED_*`, or-ed).
    baked: dict[int, int] = field(default_factory=dict[int, int])

    def add(self, other: Report) -> None:
        """Count `other` in."""
        self.runs += other.runs
        self.run_cells += other.run_cells
        self.lifted_runs += other.lifted_runs
        self.lifted_cells += other.lifted_cells
        self.mismatch_runs += other.mismatch_runs
        self.mismatch_cells += other.mismatch_cells
        for k, v in other.unsupported.items():
            self.unsupported[k] = self.unsupported.get(k, 0) + v
        for b, v in other.baked.items():
            self.baked[b] = self.baked.get(b, 0) + v


def runs(wb: Book) -> list[Run]:
    """The runs of a workbook, in sheet, column, row order."""
    return runs_from(wb, MIN_RUN)


def runs_from(wb: Book, min_run: int) -> list[Run]:
    """Runs of at least `min_run` cells; with 1 every formula cell is in one."""
    c = wb.cells
    cells = sorted(
        (i for i in range(len(c.row)) if c.formula[i] is not None), key=lambda i: (c.sheet[i], c.col[i], c.row[i])
    )
    out: list[Run] = []
    current: tuple[Run, str] | None = None
    for i in cells:
        text = c.formula[i] or ""
        try:
            relative = relative_form(parse(text), c.row[i] + 1, c.col[i] + 1)
        except (FormulaError, RecursionError):
            relative = f"unparsed:{c.row[i]}:{text}"
        if (
            current is not None
            and current[0].sheet == c.sheet[i]
            and current[0].col == c.col[i]
            and current[0].row + current[0].len == c.row[i]
            and current[1] == relative
        ):
            current[0].len += 1
            continue
        if current is not None and current[0].len >= min_run:
            out.append(current[0])
        current = (Run(sheet=c.sheet[i], col=c.col[i], row=c.row[i], len=1, formula=text), relative)
    if current is not None and current[0].len >= min_run:
        out.append(current[0])
    return out


# --- one run -------------------------------------------------------------------------------


@dataclass
class LiftedRun:
    """A run translated into Polars expressions over a frame with one row per sheet row.

    The frame holds the sheet row number in `_row` (1-based), the numbers of each column read
    in `s<sheet>c<column>` (columns 1-based; null where the cell is empty or holds text, NaN
    where it holds an error value) and, for the columns in `text_columns`, their text in
    `s<sheet>c<column>t` (null where there is none).
    """

    #: The result as a number; null where it is text or an error.
    expr: Expr
    #: The result as text where it is text; `None` if it never is.
    text: Expr | None
    is_bool: bool
    #: Intermediate columns `_t<n>`, to be added to the frame one after the other in this order.
    lets: Lets
    #: Conditions per row under which the translation does not hold, with the reason.
    guards: list[tuple[str, Expr]]
    columns: list[tuple[int, int]]
    text_columns: list[tuple[int, int]]
    #: Columns whose text is also given as a number (`s<sheet>c<column>p`).
    parsed_columns: list[tuple[int, int]]
    #: How values of the workbook went into the translation (`BAKED_*`, or-ed).
    baked: int
    assumptions: Assumptions
    #: Smallest and largest row offset read.
    reach: tuple[int, int]
    #: The formula reads its own column at other rows: the frame then holds `_own`/`_ownt`.
    own: tuple[int, int] | None


def index(wb: Book) -> At:
    """The cells of a workbook by place."""
    c = wb.cells
    return {(c.sheet[i], c.row[i], c.col[i]): i for i in range(len(c.row))}


#: Longest run computed by iteration (each round settles at least one more row).
MAX_ITERATED = 6_000


def translate_run(
    ex: Executor,
    param: bool,  # noqa: FBT001
    wb: Book,
    at: At,
    ranges: RangeCache,
    last_rows: list[int],
    external_from: int,
    run: Run,
    looked: RangeCache | None = None,
) -> LiftedRun:
    """Translate a run; one that reads its own earlier rows is translated for iteration.

    The entries of `ranges` it used are put into `looked`.
    """
    looked = {} if looked is None else looked
    try:
        return translate_once(ex, param, wb, at, ranges, last_rows, external_from, run, looked, recursive=False)
    except Unsupported as e:
        if e.why != "reference to its own column":
            raise
    if run.len > MAX_ITERATED:
        raise Unsupported("long column reading its own earlier rows")
    return translate_once(ex, param, wb, at, ranges, last_rows, external_from, run, looked, recursive=True)


def translate_once(
    ex: Executor,
    param: bool,  # noqa: FBT001
    wb: Book,
    at: At,
    ranges: RangeCache,
    last_rows: list[int],
    external_from: int,
    run: Run,
    looked: RangeCache,
    *,
    recursive: bool,
) -> LiftedRun:
    """One translation of a run."""
    from ._lift import Context  # noqa: PLC0415 - its parts import this module
    from ._refs import RANGE_FUNCTIONS, fixed_refs  # noqa: PLC0415 - it imports this module

    try:
        parsed = parse(run.formula)
    except (FormulaError, RecursionError):
        raise Unsupported("formula not parsed") from None
    # A defined name spelled like a cell (`NXB3`, valid in .xls with 256 columns, a cell in
    # .xlsx): the file is ambiguous, so the formula is not computed.
    if wb.defined_names:
        names = [n.name for n in wb.defined_names]
        for e in walk(parsed):
            if (
                isinstance(e, Ref)
                and e.prefix is None
                and e.ref_kind is RefKind.CELL
                and place_of(names, e.text.replace("$", "")) is not None
            ):
                raise Unsupported("defined name spelled like a cell reference")
    k = at.get((run.sheet, run.row, run.col))
    ctx = Context(
        wb=wb, at=at, ranges=ranges, sheet=run.sheet, row=run.row + 1, run_col=run.col + 1, len=run.len,
        last_rows=last_rows, ex=ex, external_from=external_from, param=param, looked=looked,
        array=k is not None and wb.cells.array_ref[k] is not None,
    )  # fmt: skip
    ctx.recursive = recursive
    # A single cell: its relative references point at fixed cells.
    if run.len == 1:
        parsed = fixed_refs(parsed)
    parsed = ctx.resolve(parsed)
    # An array formula over fixed ranges whose result is an array: worked out now.
    fixed: T | None = None
    c = core(parsed)
    if (
        ctx.array
        and not (isinstance(c, Call) and ascii_upper(c.name) in RANGE_FUNCTIONS and ascii_upper(c.name) != "INDEX")
        and ctx.is_fixed(parsed, 0)
    ):
        target = c.args[0] if isinstance(c, Call) and ascii_upper(c.name) == "INDEX" and c.args else c
        shape = ctx.shape(target)
        if shape is not None and shape[0] * shape[1] > 400:
            try:
                fixed = ctx.array_corner(parsed)
            except Unsupported as e:
                if os.environ.get("LIFT_DEBUG") is not None:
                    _eprint(f"array: {e.why}")
    # An array formula whose result is an array shows its first element in its cell.
    if (
        ctx.array
        and not (isinstance(c, Call) and ascii_upper(c.name) in RANGE_FUNCTIONS)
        and ctx.shape(parsed) is not None
    ):
        parsed = ctx.element(parsed, 0, 0)
    if fixed is not None:
        t = fixed
    else:
        found = ctx.recurrence(parsed)
        t = found if found is not None else ctx.translate(parsed)
    is_bool = isinstance(t, TBool)
    if ctx.own is not None and is_bool:
        raise Unsupported("truth values computed from the column's own earlier rows")
    expr: Expr
    text: Expr | None
    if isinstance(t, TText):
        expr, text = null_num(), t.e
    elif isinstance(t, TDyn):
        expr, text = t.d.number_part(), t.d.text
    else:
        expr, text = t.num(), None
    assumptions = ctx.assumptions()
    lets, guards = ctx.lets, ctx.guards
    ctx.lets, ctx.guards = [], []
    return LiftedRun(
        expr=expr, text=text, is_bool=is_bool, lets=lets, guards=guards, columns=sorted(ctx.columns),
        text_columns=sorted(ctx.text_columns), parsed_columns=sorted(ctx.parsed_columns), reach=ctx.reach, own=ctx.own,
        baked=ctx.baked, assumptions=assumptions,
    )  # fmt: skip


@dataclass
class Translation:
    """The translation of a column or cell of a workbook as a program takes it."""

    run: Run
    #: Steps (columns added in layers), then the outputs `_r` (the number), `_rt` (the text)
    #: and one `_g<k>` for each of `guards` (true where the translation does not hold).
    plan: Plan
    guards: list[str]
    lifted: LiftedRun


def translate_program(ex: Executor, wb: Book, run: Run) -> Translation:
    """Translate a run of `wb` for a program: fixed cells and ranges are inputs of the plan."""
    return translate_program_in(ex, wb, index(wb), last_rows_of(wb), run)


def last_rows_of(wb: Book) -> list[int]:
    """The last row (1-based) of each sheet that holds a cell."""
    last_rows = [0] * len(wb.sheets)
    c = wb.cells
    for i in range(len(c.row)):
        s = c.sheet[i]
        last_rows[s] = max(last_rows[s], c.row[i] + 1)
    return last_rows


def _plan(lifted: LiftedRun) -> Plan:
    """The steps in layers (each reads only earlier ones), then the outputs."""
    text = lifted.text if lifted.text is not None else null_text()
    steps = tuple(tuple(lifted.lets[k] for k in layer) for layer in layers(lifted.lets))
    outputs = [("_r", lifted.expr.cast(DataType.FLOAT64)), ("_rt", text.cast(DataType.STRING))]
    outputs.extend((f"_g{k}", g.cast(DataType.BOOLEAN)) for k, (_, g) in enumerate(lifted.guards))
    return Plan(steps=steps, outputs=tuple(outputs), broadcast=True)


def translate_program_in(ex: Executor, wb: Book, at: At, last_rows: list[int], run: Run) -> Translation:
    """`translate_program` with the cells of the workbook by place and `last_rows_of` it."""
    lifted = translate_run(ex, True, wb, at, {}, last_rows, len(wb.sheets), run)  # noqa: FBT003 - as Rust
    if len(lifted.lets) > 8_000:
        raise Unsupported("expression too large")
    plan = _plan(lifted)
    guards = [why for why, _ in lifted.guards]
    return Translation(run=replace(run), plan=plan, guards=guards, lifted=lifted)


# --- evaluation ----------------------------------------------------------------------------


class Nums:
    """The numbers of a result column, row by row."""

    def __init__(self, values: list[float | None]) -> None:
        """Of these values."""
        self.values = values

    def get(self, k: int) -> float | None:
        """Row `k`'s number (None past the end)."""
        return self.values[k] if 0 <= k < len(self.values) else None

    def iter(self) -> Iterator[float | None]:
        """All rows."""
        return iter(self.values)


class Texts:
    """The texts of a result column, row by row."""

    def __init__(self, values: list[str | None]) -> None:
        """Of these values."""
        self.values = values

    def get(self, k: int) -> str | None:
        """Row `k`'s text (None past the end)."""
        return self.values[k] if 0 <= k < len(self.values) else None

    def iter(self) -> Iterator[str | None]:
        """All rows."""
        return iter(self.values)


def fixed_value(ex: Executor, row: int, lets: Lets, expr: Expr) -> pl.Series:
    """A fixed expression worked out on one row (`_row` is the formula's row), after its lets.

    `Unsupported` carries the executor's own message (the Rust `Err(String)`), which the
    caller turns into `polars: <first line>`.
    """
    table = pl.DataFrame([pl.Series(ROW, [row], dtype=pl.Int64)])
    plan = Plan(steps=tuple(((n, e),) for n, e in lets), outputs=(("_v", expr),), broadcast=False)
    try:
        out = ex(plan, table)
    except Exception as e:  # noqa: BLE001 - every failure of the executor is its Err
        raise Unsupported(str(e)) from None
    if out.width == 0:
        raise Unsupported("no result")
    return out.to_series(out.width - 1)


def _bool_at(values: list[bool | None] | None, k: int) -> bool:
    """`column.and_then(|b| b.bool(k)).unwrap_or(false)`."""
    return values is not None and 0 <= k < len(values) and values[k] is True


def _guards(out: Table, lifted: LiftedRun) -> list[list[bool | None] | None]:
    """The guard columns of a result, as lists (None where missing)."""
    return [out.get_column(f"_g{k}").to_list() if f"_g{k}" in out.columns else None for k in range(len(lifted.guards))]


def _own_cell(wb: Book, i: int | None) -> tuple[float | None, str | None]:
    if i is None:
        return None, None
    c = wb.cells
    k = c.kind[i]
    if k == KIND_BLANK:
        return (None, "") if c.formula[i] is not None else (None, None)
    if k in (KIND_NUMBER, KIND_BOOL):
        return c.num[i], None
    if k == KIND_TEXT:
        return None, c.text[i] or ""
    return math.nan, None


def evaluate(
    ex: Executor, frame: Table, head: int, run: Run, lifted: LiftedRun, wb: Book, at: At
) -> tuple[Nums, Texts, Table]:
    """Evaluate a lifted run over its frame.

    A run that reads its own column is evaluated again and again, its own column replaced
    by the last result, until nothing changes: the recurrence has one solution for the
    given start, so the fixed point is it, and each round settles at least the next row.
    """
    height = frame.height

    def inside(k: int) -> bool:
        return head <= k < head + run.len

    if lifted.own is not None:
        # The column's cells outside the run as they are; inside, nothing yet.
        first = run.row - head
        numbers: list[float | None] = []
        strings: list[str | None] = []
        for k in range(height):
            row = first + k
            cell = None if inside(k) or row < 0 else at.get((run.sheet, row, run.col))
            n, t = _own_cell(wb, cell)
            numbers.append(n)
            strings.append(t)
        frame = frame.with_columns(
            pl.Series(OWN_NUM, numbers, dtype=pl.Float64), pl.Series(OWN_TEXT, strings, dtype=pl.String)
        )
    rounds = run.len + 2 if lifted.own is not None else 1
    if len(lifted.lets) > 8_000:
        raise Unsupported("expression too large")
    plan = _plan(lifted)
    for _ in range(rounds):
        try:
            out = ex(plan, frame)
        except Exception as e:  # noqa: BLE001 - every failure of the executor is its Err
            raise Unsupported(f"polars: {_first_line(e)}") from None
        if (
            "_r" not in out.columns
            or "_rt" not in out.columns
            or out.get_column("_r").dtype != pl.Float64
            or out.get_column("_rt").dtype != pl.String
        ):
            raise Unsupported("polars: result type")
        values = Nums(out.get_column("_r").to_list())
        texts = Texts(out.get_column("_rt").to_list())
        if lifted.own is None:
            return values, texts, out
        # The new own column: numbers, NaN for errors, text where the result is text.
        if OWN_NUM not in frame.columns or OWN_TEXT not in frame.columns:  # pragma: no cover - added above
            raise Unsupported("own column")
        old_n: list[float | None] = frame.get_column(OWN_NUM).to_list()
        old_t: list[str | None] = frame.get_column(OWN_TEXT).to_list()
        changed = False
        numbers = []
        strings = []
        for k in range(height):
            if inside(k):
                v, s = values.get(k), texts.get(k)
                if s is not None:
                    n, t = None, s
                elif v is not None and math.isfinite(v):
                    n, t = v, None
                else:
                    n, t = math.nan, None
            else:
                n, t = old_n[k], old_t[k]
            o = old_n[k]
            if n is not None and o is not None:
                same_n = _bits(n) == _bits(o) or (math.isnan(n) and math.isnan(o))
            else:
                same_n = n is None and o is None
            if not same_n or t != old_t[k]:
                changed = True
            numbers.append(n)
            strings.append(t)
        if not changed:
            return values, texts, out
        frame = frame.with_columns(
            pl.Series(OWN_NUM, numbers, dtype=pl.Float64), pl.Series(OWN_TEXT, strings, dtype=pl.String)
        )
    raise Unsupported("iteration did not settle")


def layers(lets: Lets) -> list[list[int]]:
    """The intermediate columns grouped so that each group reads only earlier groups."""
    position = {n: k for k, (n, _) in enumerate(lets)}
    level = [0] * len(lets)
    for k, (_, e) in enumerate(lets):
        deepest = 0
        for name in e.columns():
            j = position.get(name)
            if j is not None and j < k:
                deepest = max(deepest, level[j] + 1)
        level[k] = deepest
    out: list[list[int]] = []
    for k, lv in enumerate(level):
        while len(out) <= lv:
            out.append([])
        out[lv].append(k)
    return out


def inputs(wb: Book, at: At, run: Run, lifted: LiftedRun) -> tuple[Table, int]:
    """The columns a run reads as a frame, and the number of rows before the run's first row.

    One row per sheet row from `reach[0]` rows above the run to `reach[1]` rows below it.
    """
    from ._refs import summarize  # noqa: PLC0415 - it imports this module

    c = wb.cells
    first = run.row + lifted.reach[0]
    last = run.row + run.len - 1 + lifted.reach[1]
    height = last - first + 1
    rows = range(first, last + 1)
    series: list[pl.Series] = [pl.Series(ROW, [r + 1 for r in rows], dtype=pl.Int64)]
    for sheet, column in lifted.columns:
        numbers: list[float | None] = []
        for row in rows:
            # Rows above the sheet read as empty.
            i = None if row < 0 else at.get((sheet, row, column - 1))
            if i is None:
                numbers.append(None)
                continue
            k = c.kind[i]
            numbers.append(c.num[i] if k in (KIND_NUMBER, KIND_BOOL) else math.nan if k == KIND_ERROR else None)
        series.append(pl.Series(column_name(sheet, column), numbers, dtype=pl.Float64))
    for sheet, column in lifted.text_columns:
        texts: list[str | None] = []
        for row in rows:
            i = None if row < 0 else at.get((sheet, row, column - 1))
            if i is None:
                texts.append(None)
            elif c.kind[i] == KIND_TEXT:
                texts.append(c.text[i] or "")
            elif c.kind[i] == KIND_BLANK and c.formula[i] is not None:
                # A formula without a stored value gave the empty text.
                texts.append("")
            else:
                texts.append(None)
        series.append(pl.Series(text_column_name(sheet, column), texts, dtype=pl.String))
    for sheet, column in lifted.parsed_columns:
        parsed: list[float | None] = []
        for row in rows:
            i = None if row < 0 else at.get((sheet, row, column - 1))
            is_text = i is not None and c.kind[i] == KIND_TEXT
            parsed.append(text_as_number(c.text[i] or "", date1904=wb.date1904) if i is not None and is_text else None)
        series.append(pl.Series(parsed_column_name(sheet, column), parsed, dtype=pl.Float64))
    for key, _ in lifted.assumptions.ranges:
        s = summarize(wb, at, key)
        some = s.count > 0.0
        for what, v in (
            ("s", s.sum), ("n", s.count), ("l", s.min if some else None), ("h", s.max if some else None),
            ("q", s.sum_squares),
        ):  # fmt: skip
            series.append(pl.Series(range_input_name(key, what), [v] * height, dtype=pl.Float64))
    for sheet, row, col, text in lifted.assumptions.cell_inputs:
        i = at.get((sheet, row, col))
        if text:
            value_t = (c.text[i] or "") if i is not None and c.kind[i] == KIND_TEXT else None
            series.append(pl.Series(cell_input_name(sheet, row, col, text=True), [value_t] * height, dtype=pl.String))
        else:
            value_n = c.num[i] if i is not None and c.kind[i] in (KIND_NUMBER, KIND_BOOL) else None
            series.append(pl.Series(cell_input_name(sheet, row, col, text=False), [value_n] * height, dtype=pl.Float64))
    return pl.DataFrame(series), -lifted.reach[0]


# --- other workbooks -----------------------------------------------------------------------


def with_externals(wb: Book) -> Book:
    """The workbook with what the file kept of other workbooks added as sheets named `[1]Sheet1`."""
    out = _copy(wb)
    sheet_ref = regex_lite_sheets()
    for n, ext in enumerate(wb.externals):
        # Its names, with their sheets named as the appended sheets are.
        for name, value in ext.names:
            if not value:
                continue
            # Some writers put the workbook's own index before its sheets: drop it first.
            plain: list[str] = []
            rest = value
            while (open_at := rest.find("[")) >= 0:
                close = rest.find("]", open_at)
                if close >= 0 and all("0" <= ch <= "9" for ch in rest[open_at + 1 : close]):
                    plain.append(rest[:open_at])
                    rest = rest[close + 1 :]
                else:
                    plain.append(rest[: open_at + 1])
                    rest = rest[open_at + 1 :]
            plain.append(rest)
            out.defined_names.append(
                DefinedName(name=f"[{n + 1}]!{name}", local_sheet=None, value=sheet_ref("".join(plain), n + 1))
            )
        first = len(out.sheets)
        out.sheets.extend(SheetInfo(name=f"[{n + 1}]{name}") for name in ext.sheets)
        for sheet, row, col, kind, num, text in ext.cells:
            if sheet < len(ext.sheets):
                out.cells.push(first + sheet, row, col, kind, num, text, None, 0)
    return out


def _alphanumeric(c: str) -> bool:
    return c.isalpha() or c.isnumeric()


def regex_lite_sheets() -> Callable[[str, int], str]:
    """Rewrites `Sheet!` and `'Sheet'!` in a formula of another workbook to `'[n]Sheet'!`."""

    def rewrite(formula: str, n: int) -> str:
        out: list[str] = []
        chars = formula
        i = 0
        in_string = False
        while i < len(chars):
            c = chars[i]
            if c == '"':
                in_string = not in_string
                out.append(c)
                i += 1
                continue
            if in_string:
                out.append(c)
                i += 1
                continue
            if c == "'":
                # A quoted sheet name up to the closing quote (doubled quotes inside).
                j = i + 1
                name: list[str] = []
                while j < len(chars):
                    if chars[j] == "'" and chars[j + 1 : j + 2] == "'":
                        name.append("''")
                        j += 2
                    elif chars[j] == "'":
                        break
                    else:
                        name.append(chars[j])
                        j += 1
                if chars[j + 1 : j + 2] == "!":
                    out.append(f"'[{n}]{''.join(name)}'!")
                    i = j + 2
                    continue
                out.append(c)
                i += 1
                continue
            if c.isalpha() or c == "_":
                j = i
                while j < len(chars) and (_alphanumeric(chars[j]) or chars[j] in "_."):
                    j += 1
                word = chars[i:j]
                if chars[j : j + 1] == "!" and (i == 0 or not (_alphanumeric(chars[i - 1]) or chars[i - 1] == "$")):
                    out.append(f"'[{n}]{word}'!")
                    i = j + 1
                else:
                    out.append(word)
                    i = j
                continue
            out.append(c)
            i += 1
        return "".join(out)

    return rewrite


def _has_externals(wb: Book) -> bool:
    return any(e.cells or e.names for e in wb.externals)


# --- lifting -------------------------------------------------------------------------------


def lift_with(ex: Executor, original: Book, min_run: int) -> Report:
    """Lift every run of at least `min_run` cells of a workbook and check each against the stored values."""
    return lift_opts(ex, original, min_run, Options())


def _cells_of_run(at: At, c: CellColumns, run: Run, reason: str) -> list[tuple[Run, str | None]]:
    out: list[tuple[Run, str | None]] = []
    for k in range(run.len):
        i = at.get((run.sheet, run.row + k, run.col))
        if i is not None:
            out.append((Run(sheet=run.sheet, col=run.col, row=run.row + k, len=1, formula=c.formula[i] or ""), reason))
    return out


def lift_opts(ex: Executor, original: Book, min_run: int, opts: Options) -> Report:
    """`lift_with` with the translation set by `opts`."""
    wb = with_externals(original) if _has_externals(original) else original
    at = index(wb)
    c = wb.cells
    report = Report()
    ranges: RangeCache = {}
    show = os.environ.get("LIFT_SHOW")
    last_rows = last_rows_of(wb)
    # A column formula that cannot be lifted as a whole is tried cell by cell: in a
    # single cell every reference is fixed, so texts, criteria and moving tables are known.
    queue: deque[tuple[Run, str | None]] = deque((r, None) for r in runs_from(wb, min_run))
    # Cell by cell costs time per cell: at most a minute per workbook.
    started = time.monotonic()

    def may_split(run: Run) -> bool:
        return run.len > 1 and time.monotonic() - started < 60

    slow = os.environ.get("LIFT_SLOW") is not None
    last: tuple[float, str] | None = None
    while queue:
        run, parent = queue.popleft()
        if last is not None:
            t, f = last
            last = None
            if slow and (time.monotonic() - t) * 1000 > 500:
                _eprint(f"slow\t{int((time.monotonic() - t) * 1000)} ms\t={f[:200]}")
        if slow:
            last = (time.monotonic(), run.formula)
        if parent is None:
            report.runs += 1
            report.run_cells += run.len

        def refuse(reason: str, run: Run = run) -> None:
            if show is not None and show in reason:
                _eprint(f"{reason}\t{run.len}\t={run.formula[:160]}")
            report.unsupported[reason] = report.unsupported.get(reason, 0) + run.len

        if parent is not None and time.monotonic() - started >= 60:
            refuse(parent)
            continue
        try:
            lifted = translate_run(ex, opts.param, wb, at, ranges, last_rows, len(original.sheets), run)
        except Unsupported as e:
            if may_split(run):
                queue.extend(_cells_of_run(at, c, run, e.why))
            else:
                refuse(e.why)
            continue
        if os.environ.get("LIFT_DEBUG") is not None:
            _eprint(
                f"run {run.sheet}!R{run.row + 1}C{run.col + 1} len {run.len} reach ({lifted.reach[0]}, "
                f"{lifted.reach[1]}) columns {len(lifted.columns)} ={run.formula[:120]}"
            )
        report.baked[lifted.baked] = report.baked.get(lifted.baked, 0) + run.len
        try:
            frame, head = inputs(wb, at, run, lifted)
        except Unsupported as e:
            refuse(e.why)
            continue
        try:
            values, texts, out = evaluate(ex, frame, head, run, lifted, wb, at)
        except Unsupported as e:
            if may_split(run):
                queue.extend(_cells_of_run(at, c, run, e.why))
            else:
                refuse(e.why)
            continue
        # Rows the translation does not hold for go to the cell evaluator.
        uncovered: str | None = None
        for g, b in enumerate(_guards(out, lifted)):
            if b is not None and any(b[r] is True for r in range(head, min(head + run.len, len(b)))):
                uncovered = lifted.guards[g][0]
                break
        if uncovered is not None:
            if may_split(run):
                queue.extend(_cells_of_run(at, c, run, f"rows not covered: {uncovered}"))
                continue
            refuse(f"rows not covered: {uncovered}")
            continue
        wrong = 0
        unknown = 0
        for k in range(run.len):
            value, text = values.get(head + k), texts.get(head + k)
            i = at[(run.sheet, run.row + k, run.col)]
            failed = text is None and (value is None or not math.isfinite(value))
            kind = c.kind[i]
            if kind == KIND_NUMBER:
                same = (
                    text is None
                    and value is not None
                    and abs(value - c.num[i]) <= 1e-9 * max(abs(c.num[i]), 1.0)
                    and not lifted.is_bool
                )
            elif kind == KIND_BOOL:
                same = lifted.is_bool and value == c.num[i]
            elif kind == KIND_ERROR:
                same = failed
            elif kind == KIND_BLANK:
                unknown += 1
                same = True
            else:
                same = text is not None and text == c.text[i]
            if not same:
                wrong += 1
                if len(report.examples) < 8:
                    report.examples.append(
                        f"{wb.sheets[run.sheet].name}!R{run.row + k + 1}C{run.col + 1} ={run.formula}: stored "
                        f"{_debug_value(c, i)}, computed {_debug_opt_f64(value)} {_debug_opt_str(text)}"
                    )
        if unknown == run.len:
            refuse("no stored values to check against")
        elif wrong == 0:
            report.lifted_runs += 1
            report.lifted_cells += run.len
        else:
            if show is not None and show in "mismatch":
                _eprint(f"mismatch\t{run.len}\t={run.formula[:160]}")
            report.mismatch_runs += 1
            report.mismatch_cells += run.len
    return report


# --- calculation ---------------------------------------------------------------------------

#: The reason of a cell whose result is some error, the expression not telling which.
ERROR_RESULT = "the result is an error (which one the expression does not tell)"


def circular_cells(wb: Book) -> list[int]:
    """The formula cells on circular references (indices into `wb.cells`), as `calculate` finds them."""
    edges, _ = graph(wb)
    return sorted(cyclic(edges))


@dataclass(frozen=True)
class CalcSettings:
    """The workbook's calculation settings (`<calcPr>`): iteration of circular references, and precision."""

    iterate: bool = False
    count: int = 100
    delta: float = 0.001
    full_precision: bool = True

    @classmethod
    def of(cls, wb: Book) -> CalcSettings:
        """As the workbook says."""
        xml = next((x for n, x in wb.extra if n == "calcPr"), None)
        if xml is None:
            return cls()

        def attr(name: str) -> str | None:
            at = xml.find(f' {name}="')
            if at < 0:
                return None
            return xml[at + len(name) + 3 :].split('"')[0]

        iterate = attr("iterate") in ("1", "true")
        count = 100
        v = attr("iterateCount")
        c = parse_u32(v) if v is not None else None
        if c is not None:
            count = c
        delta = 0.001
        v = attr("iterateDelta")
        d = parse_f64(v) if v is not None else None
        if d is not None and math.isfinite(d) and d >= 0.0:
            delta = d
        full_precision = attr("fullPrecision") not in ("0", "false")
        return cls(iterate=iterate, count=count, delta=delta, full_precision=full_precision)


@dataclass
class Calculation:
    """What `calculate_with` did."""

    #: Formula cells.
    formula_cells: int = 0
    #: Cells given a value by a lifted expression, and of those, how many changed.
    computed: int = 0
    changed: int = 0
    #: Cells left with the value they had, by reason.
    not_computed: dict[str, int] = field(default_factory=dict[str, int])
    #: Rounds over all formulas until no value changed.
    rounds: int = 0
    #: The values settled (no value moved in the last round).
    settled: bool = False
    #: Cells on circular references worked out by iterative calculation.
    iterated: int = 0
    #: The formula cells left with the value they had, sorted, each with the reason.
    uncomputed: list[tuple[int, str]] = field(default_factory=list[tuple[int, str]])


def value_of(c: CellColumns, i: int) -> tuple[int, float, str | None]:
    """The value of a cell: (kind, number, text)."""
    return c.kind[i], c.num[i], c.text[i]


def _same_value(a: tuple[int, float, str | None], b: tuple[int, float, str | None]) -> bool:
    """`==` of two values as Rust compares them (floats by value: NaN differs from itself)."""
    return a[0] == b[0] and a[1] == b[1] and a[2] == b[2]


#: How deep a calculation may go in Python's frames. The parser holds brackets and calls to
#: 200 levels as Excel does, but a formula of 8 192 characters can chain some 2 700 operators,
#: and the walkers of its tree go down one level per operator (Rust's own stack is deeper).
DEPTH = 40_000


@contextlib.contextmanager
def deep() -> Generator[None]:
    """Python's limit of recursion raised to `DEPTH` while a calculation runs, then as it was."""
    before = sys.getrecursionlimit()
    sys.setrecursionlimit(max(before, DEPTH))
    try:
        yield
    finally:
        sys.setrecursionlimit(before)


def recalculation(ex: Executor, stored: Book) -> str:
    """Every formula value of a workbook removed and calculated again, as text."""
    return recalculation_opts(ex, stored, Options())


def recalculation_opts(ex: Executor, stored: Book, opts: Options) -> str:
    """`recalculation` with the translation set by `opts` (see `_recalculation_opts`)."""
    with deep():
        return _recalculation_opts(ex, stored, opts)


def _recalculation_opts(ex: Executor, stored: Book, opts: Options) -> str:
    """`recalculation` with the translation set by `opts`.

    A line of what happened, then one line per formula cell (`sheet!row,col`, the value,
    and the reason where it was not calculated). Cells on circular references keep their
    value, 1 % off, to start from.
    """
    blank = _copy(stored)
    on_cycle = set(circular_cells(stored))
    b = blank.cells
    for i in range(len(b.row)):
        if b.formula[i] is None:
            continue
        if i in on_cycle and b.kind[i] == KIND_NUMBER:
            b.num[i] *= 1.01
            continue
        b.kind[i] = KIND_BLANK
        b.text[i] = None
        b.num[i] = 0.0
    got, calc = calculate_opts(ex, blank, opts)
    out = [
        (
            f"calc\tcells {calc.formula_cells} computed {calc.computed} changed {calc.changed} rounds {calc.rounds} "
            f"settled {'true' if calc.settled else 'false'} iterated {calc.iterated} "
            f"why {_debug_map(calc.not_computed)}\n"
        )
    ]
    reasons = dict(calc.uncomputed)
    c = got.cells
    for i in range(len(c.row)):
        if c.formula[i] is None:
            continue
        k = c.kind[i]
        if k == KIND_BLANK:
            value = "blank"
        elif k == KIND_NUMBER:
            value = f"n {_bits(c.num[i]):016x}"
        elif k == KIND_BOOL:
            value = f"b {rust_display(c.num[i])}"
        elif k == KIND_TEXT:
            value = f"t {_debug_str(c.text[i] or '')}"
        else:
            value = f"e {c.text[i] or ''}"
        out.append(f"{c.sheet[i]}!{c.row[i]},{c.col[i]}\t{value}\t{reasons.get(i, '')}\n")
    return "".join(out)


def calculate_with(ex: Executor, original: Book) -> tuple[Book, Calculation]:
    """Calculate the formulas of a workbook with their column expressions, run by `ex`.

    Every formula cell whose expression holds gets its value, in rounds over all formulas
    until no value changes. Cells without a translation keep the value they had and are
    counted by reason.
    """
    return calculate_opts(ex, original, Options())


# --- tables and today's functions in the working copy (`tablerefs`, `modern`) -------------


@dataclass
class _Table:
    """An Excel table of a workbook, as its part says it (`tablerefs::Table`)."""

    sheet: int
    first_row: int
    first_col: int
    last_row: int
    header: int
    totals: int
    columns: list[str]


def _attr(xml: str, tag: str, name: str) -> str | None:
    """The value of an attribute of the first element named `tag` in a part."""
    start = xml.find(f"<{tag} ")
    if start < 0:
        return None
    end = xml.find(">", start)
    if end < 0:
        return None
    head = xml[start:end]
    key = f' {name}="'
    at = head.find(key)
    if at < 0:
        return None
    at += len(key)
    close = head.find('"', at)
    if close < 0:
        return None
    value = head[at:close]
    return (
        value.replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", '"')
        .replace("&apos;", "'")
    )


def _tables(wb: Book) -> dict[str, _Table]:
    """The tables of a workbook by their names (as Excel compares them: any case)."""
    out: dict[str, _Table] = {}
    for s, sheet in enumerate(wb.sheets):
        for xml in sheet.tables:
            name = _attr(xml, "table", "displayName")
            if name is None:
                name = _attr(xml, "table", "name")
            span = _attr(xml, "table", "ref")
            if name is None or span is None or ":" not in span:
                continue
            a_text, z_text = span.split(":", 1)
            a, z = parse_cell_ref(a_text), parse_cell_ref(z_text)
            if a is None or z is None:
                continue
            h = _attr(xml, "table", "headerRowCount")
            hp = parse_u32(h) if h is not None else None
            header = 1 if hp is None else hp
            tc = _attr(xml, "table", "totalsRowCount")
            tp = parse_u32(tc) if tc is not None else None
            totals = 0 if tp is None else tp
            columns: list[str] = []
            rest = xml
            while (at := rest.find("<tableColumn ")) >= 0:
                rest = rest[at:]
                n = _attr(rest, "tableColumn", "name")
                if n is not None:
                    columns.append(n)
                rest = rest[1:]
            out[name.lower()] = _Table(s, a.row - 1, a.col - 1, z.row - 1, header, totals, columns)
    return out


def _range_of(t: _Table, spec: str, sheet: int, row: int, sheets: list[str]) -> Fx | None:
    """The range a reference to a table stands for, from the cell at (sheet, row): None if not read here."""
    # `[[#This Row],[qty]]`, `[amount]`, `[#Totals]`, `[[#Data],[a]:[b]]`, `[@qty]`, `[]`.
    trimmed = spec.strip()
    inner = (trimmed[1:-1] if len(trimmed) >= 2 and trimmed[0] == "[" and trimmed[-1] == "]" else spec).strip()
    parts: list[str] = []
    depth = 0
    part: list[str] = []
    for c in inner:
        if c == "[":
            depth += 1
            if depth > 1:
                part.append(c)
        elif c == "]":
            depth -= 1
            if depth > 0:
                part.append(c)
            else:
                parts.append("".join(part))
                part = []
        elif c == "," and depth == 0:
            pass
        elif c == ":" and depth == 0:
            parts.append(":")
        elif depth > 0 or not c.isspace():
            part.append(c)
    if "".join(part).strip():
        parts.append("".join(part).strip())

    def unescape(s: str) -> str:
        return s.replace("'[", "[").replace("']", "]").replace("'#", "#").replace("''", "'").strip()

    data = (t.first_row + t.header, max(t.last_row - t.totals, 0))
    rows: tuple[int, int] | None = None
    cols: list[int] = []
    this_row = False
    for raw in parts:
        p = raw.strip()
        if p.startswith("@"):
            p = p[1:]
            this_row = True
        lower = ascii_lower(p)
        if lower in ("", ":"):
            pass
        elif lower == "#this row":
            this_row = True
        elif lower == "#data":
            rows = data
        elif lower == "#headers":
            rows = (t.first_row, t.first_row + max(t.header - 1, 0))
        elif lower == "#totals" and t.totals > 0:
            rows = (t.last_row, t.last_row)
        elif lower == "#all":
            rows = (t.first_row, t.last_row)
        else:
            wanted = ascii_lower(unescape(p))
            k = next((k for k, c in enumerate(t.columns) if ascii_lower(c) == wanted), None)
            if k is None:
                return None
            cols.append(k + t.first_col)
    if this_row:
        if sheet != t.sheet or row < data[0] or row > data[1]:
            return None
        r0, r1 = row, row
    else:
        r0, r1 = rows if rows is not None else data
    if not cols:
        c0, c1 = t.first_col, t.first_col + max(len(t.columns) - 1, 0)
    elif len(cols) == 1:
        c0 = c1 = cols[0]
    else:
        c0, c1 = min(cols[0], cols[-1]), max(cols[0], cols[-1])

    # (The own row is relative: a formula taken for a whole column moves with its rows.)
    def cell(r: int, c: int) -> str:
        return f"${col_name(c + 1)}{r + 1}" if this_row else f"${col_name(c + 1)}${r + 1}"

    prefix = None if sheet == t.sheet else "'" + sheets[t.sheet].replace("'", "''") + "'!"
    first = Ref(prefix=prefix, ref_kind=RefKind.CELL, text=cell(r0, c0))
    if (r0, c0) == (r1, c1):
        return first
    return Binary(
        op=BinaryOp.RANGE, op_text=":", lhs=first, rhs=Ref(prefix=None, ref_kind=RefKind.CELL, text=cell(r1, c1))
    )


def _call(name: str, args: list[Fx]) -> Fx:
    return Call(name=name, args=tuple(args))


def _na() -> Fx:
    return Error(text="#N/A")


def _missing(a: Fx | None) -> bool:
    """An argument left out, or not given."""
    return a is None or isinstance(a, Missing) or (isinstance(a, Spaced) and isinstance(a.expr, Missing))


def _number(a: Fx | None) -> float | None:
    """A number given as it is (`0`, `1`), for the modes of XLOOKUP and XMATCH."""
    if a is None:
        return None
    if isinstance(a, Number):
        return parse_f64(a.text)
    if isinstance(a, Spaced | Paren):
        return _number(a.expr)
    if isinstance(a, Unary) and a.op == "-":
        n = _number(a.expr)
        return None if n is None else -n
    return None


def _one_line(e: Fx) -> bool:
    """Whether a range is one column (or one row): what INDEX takes with one number."""
    if isinstance(e, Binary) and e.op is BinaryOp.RANGE:
        lhs, rhs = e.lhs, e.rhs
        if (
            isinstance(lhs, Ref)
            and lhs.ref_kind is RefKind.CELL
            and isinstance(rhs, Ref)
            and rhs.ref_kind is RefKind.CELL
        ):

            def letters(t: str) -> str:
                return ascii_upper("".join(c for c in t if c.isascii() and c.isalpha()))

            def digits(t: str) -> str:
                return "".join(c for c in t if c.isascii() and c.isdigit())

            return letters(lhs.text) == letters(rhs.text) or digits(lhs.text) == digits(rhs.text)
        return False
    if isinstance(e, Ref) and e.ref_kind is RefKind.CELL:
        return True
    if isinstance(e, Paren | Spaced):
        return _one_line(e.expr)
    return False


def _plain(name: str) -> str:
    """The name of a function without the marks the file adds (`_xlfn.`, `_xlws.`)."""
    n = ascii_upper(name)
    while n.startswith("_XLFN."):
        n = n[6:]
    while n.startswith("_XLWS."):
        n = n[6:]
    return n


def _let_name(x: Fx) -> str | None:
    if isinstance(x, Name) and x.prefix is None:
        n = ascii_lower(x.text)
        while n.startswith("_xlpm."):
            n = n[6:]
        return n
    return None


def _put(e: Fx, named: list[tuple[str, Fx]]) -> Fx:
    """The names of a LET by what they stand for."""

    def f(y: Fx) -> Fx | None:
        n = _let_name(y)
        if n is None:
            return None
        return next((Paren(expr=v) for k, v in reversed(named) if k == n), None)

    return rebuilt(e, f)


def _classic_call(x: Fx) -> Fx | None:
    if not isinstance(x, Call):
        return None
    a = [_classic(arg) for arg in x.args]
    name = _plain(x.name)
    if name == "IFS" and a and len(a) % 2 == 0:
        out = _na()
        for k in range(len(a) - 2, -1, -2):
            out = _call("IF", [a[k], a[k + 1], out])
        return out
    if name == "SWITCH" and len(a) >= 3:
        e, rest = a[0], a[1:]
        pairs, otherwise = (rest[:-1], rest[-1]) if len(rest) % 2 == 1 else (rest, None)
        out = otherwise if otherwise is not None else _na()
        for k in range(len(pairs) - 2, -1, -2):
            out = _call("IF", [Binary(op=BinaryOp.EQ, op_text="=", lhs=e, rhs=pairs[k]), pairs[k + 1], out])
        return out
    if name == "IFNA" and len(a) == 2:
        return _call("IF", [_call("ISNA", [a[0]]), a[1], a[0]])

    def at(k: int) -> Fx | None:
        return a[k] if k < len(a) else None

    if (
        name == "XMATCH"
        and 2 <= len(a) <= 4
        and (_missing(at(2)) or _number(at(2)) == 0.0)
        and (_missing(at(3)) or _number(at(3)) == 1.0)
    ):
        return _call("MATCH", [a[0], a[1], Number(text="0")])
    if (
        name == "XLOOKUP"
        and 3 <= len(a) <= 6
        and _one_line(a[2])
        and (_missing(at(4)) or _number(at(4)) == 0.0)
        and (_missing(at(5)) or _number(at(5)) == 1.0)
    ):
        found = _call("MATCH", [a[0], a[1], Number(text="0")])
        value = _call("INDEX", [a[2], found])
        otherwise = at(3)
        if otherwise is not None and not isinstance(otherwise, Missing):
            return _call("IF", [_call("ISNA", [found]), otherwise, value])
        return value
    if name == "RANK.EQ" and 2 <= len(a) <= 3:
        return _call("RANK", a)
    if name == "CONCAT" and a and all(not (isinstance(y, Binary) and y.op is BinaryOp.RANGE) for y in a):
        return _call("CONCATENATE", a)
    if name == "LET" and len(a) >= 3 and len(a) % 2 == 1:
        named: list[tuple[str, Fx]] = []
        for k in range(0, len(a) - 1, 2):
            n = _let_name(a[k])
            if n is None:
                return None
            named.append((n, _put(a[k + 1], named)))
        return _put(a[-1], named)
    return None


def _classic(e: Fx) -> Fx:
    """The formula with today's functions written as the classic ones (`modern::classic`)."""
    return rebuilt(e, _classic_call)


def _has_modern(formula: str) -> bool:
    """Whether a formula uses one of the functions `_classic` writes otherwise."""
    f = ascii_upper(formula)
    return any(n in f for n in ("IFS(", "SWITCH(", "IFNA(", "XMATCH(", "XLOOKUP(", "CONCAT(", "LET(", "RANK.EQ("))


def _resolved(wb: Book) -> Book:
    """The workbook with its formulas' references to tables written as ranges (`tablerefs::resolved`).

    Today's functions are written as the classic ones too. Cells keep their places.
    """
    all_tables = _tables(wb)
    formulas = [f for f in wb.cells.formula if f is not None]
    any_modern = any(_has_modern(f) for f in formulas)
    if (not all_tables or not any("[" in f for f in formulas)) and not any_modern:
        return wb
    sheets = [s.name for s in wb.sheets]

    def home(s: int, r: int, c: int) -> _Table | None:
        return next(
            (
                t
                for t in all_tables.values()
                if t.sheet == s and t.first_row <= r <= t.last_row and t.first_col <= c < t.first_col + len(t.columns)
            ),
            None,
        )

    out = replace(wb, cells=wb.cells.copy())
    wc = wb.cells
    for i, f in enumerate(wc.formula):
        if f is None:
            continue
        modern = _has_modern(f)
        if "[" not in f and not modern:
            continue
        try:
            e = parse(f)
        except (FormulaError, RecursionError):
            continue
        s, r, c = wc.sheet[i], wc.row[i], wc.col[i]
        hit = False

        def table_ref(x: Fx, s: int = s, r: int = r, c: int = c) -> Fx | None:
            nonlocal hit
            if not isinstance(x, Structured):
                return None
            t = all_tables.get(x.table.lower()) if x.table is not None else home(s, r, c)
            if t is None:
                return None
            found = _range_of(t, x.spec, s, r, sheets)
            if found is not None:
                hit = True
            return found

        new = rebuilt(e, table_ref)
        if modern:
            new = _classic(new)
        if hit or modern:
            out.cells.formula[i] = to_text(new)
    return out


def _traced() -> list[tuple[int, int, int]]:
    """XL_TRACE=sheet,row,col;… (0-based): cells whose values are followed round by round."""
    out: list[tuple[int, int, int]] = []
    for cell in (os.environ.get("XL_TRACE") or "").split(";"):
        v = [x for x in (parse_u32(p) for p in cell.split(",")) if x is not None]
        if len(v) == 3:
            out.append((v[0], v[1], v[2]))
    return out


#: Translations of runs (sheet, column, row), or why there is none, with the ranges they looked up.
Translated = dict[tuple[int, int, int], tuple[LiftedRun | Unsupported, RangeCache]]


def _work(
    ex: Executor,
    opts: Options,
    wb: Book,
    at: At,
    last_rows: list[int],
    external_from: int,
    all_runs: list[Run],
    done: Translated,
) -> list[Run]:
    """The runs of a workbook; those that cannot be lifted as a whole, cell by cell. Keeps translations in `done`."""
    work: list[Run] = []
    for run in all_runs:
        seen: RangeCache = {}
        try:
            lifted = translate_run(ex, opts.param, wb, at, seen, last_rows, external_from, run)
            work.append(run)
            done[run.sheet, run.col, run.row] = lifted, seen
        except Unsupported as e:
            if run.len > 1:
                for k in range(run.len):
                    i = at.get((run.sheet, run.row + k, run.col))
                    if i is not None:
                        work.append(
                            Run(sheet=run.sheet, col=run.col, row=run.row + k, len=1, formula=wb.cells.formula[i] or "")
                        )
            else:
                work.append(run)
                done[run.sheet, run.col, run.row] = e, seen
    return work


def calculate_opts(ex: Executor, original: Book, opts: Options) -> tuple[Book, Calculation]:
    """`calculate_with` with the translation set by `opts`."""
    with deep():
        return _calculate_opts(ex, original, opts)


def _calculate_opts(ex: Executor, original: Book, opts: Options) -> tuple[Book, Calculation]:
    max_rounds_base = 64
    out = _copy(original)
    # References to tables as the ranges they stand for (the formulas of `out` stay as written).
    original = _resolved(original)
    calc = Calculation()
    wb = with_externals(original) if _has_externals(original) else _copy(original)
    at = index(wb)
    own_cells = len(original.cells.row)
    all_runs = runs_from(wb, 1)
    calc.formula_cells = sum(r.len for r in all_runs)
    settings = CalcSettings.of(original)
    # With precision as displayed every result is rounded to its number format: not modelled.
    if not settings.full_precision:
        calc.not_computed["precision as displayed (results rounded to their format)"] = calc.formula_cells
        calc.uncomputed = [
            (i, "precision as displayed") for i in range(own_cells) if original.cells.formula[i] is not None
        ]
        return out, calc
    # Cells on a cycle: with iterative calculation they are worked out by repetition until
    # no value moves by more than the workbook's delta, else they are left alone.
    edges, dynamic = graph(original)
    on_cycle = set(cyclic(edges))
    last_rows = last_rows_of(wb)
    external_from = len(original.sheets)
    # Runs that cannot be lifted as a whole are tried cell by cell once, as in `lift`.
    # What was translated for that holds as long as no value it read has changed.
    done: Translated = {}
    work = _work(ex, opts, wb, at, last_rows, external_from, all_runs, done)
    cells = [[i for k in range(r.len) if (i := at.get((r.sheet, r.row + k, r.col))) is not None] for r in work]
    stamps = Stamps(wb, work, cells, edges, dynamic)
    # Per run: until when (on the clock of the stamps) what it last gave holds, and what that was.
    last: list[tuple[int, RangeCache, dict[tuple[int, int, int], str]] | None] = [None] * len(work)
    reasons: dict[tuple[int, int, int], str] = {}
    computed: set[int] = set()
    traced = _traced()
    # Traces tell of every evaluation: then nothing is left out.
    reuse = not traced and os.environ.get("LIFT_DEBUG") is None
    # Cells whose value still changed in the last round.
    changed_last: list[int] = []
    max_rounds = max_rounds_base + settings.count if settings.iterate else max_rounds_base
    # Iteration starts from the values the cells have; one without a value starts at 0.
    wc = wb.cells
    if settings.iterate:
        for i in on_cycle:
            if wc.kind[i] == KIND_BLANK:
                wc.kind[i] = KIND_NUMBER
                wc.num[i] = 0.0
                stamps.change(i)
    for round_ in range(1, max_rounds + 1):
        calc.rounds = round_
        moved = False
        cycle_change = 0.0
        changed_last.clear()
        reasons.clear()
        ranges: RangeCache = {}
        began = stamps.clock
        for at_run, run in enumerate(work):
            before = last[at_run]
            if reuse and before is not None and not stamps.changed_since(at_run, before[0]):
                # Nothing it reads has changed: it would give the same again.
                ranges.update(before[1])
                reasons.update(before[2])
                continue
            looked: RangeCache = {}
            failed: dict[tuple[int, int, int], str] = {}
            known = len(ranges)

            def fail(
                why: str, run: Run = run, round_: int = round_, failed: dict[tuple[int, int, int], str] = failed
            ) -> None:
                if any(t[0] == run.sheet and t[2] == run.col and run.row <= t[1] < run.row + run.len for t in traced):
                    _eprint(f"round {round_} fail {run.sheet}:{run.row}:{run.col}: {why}")
                for k in range(run.len):
                    failed[(run.sheet, run.row + k, run.col)] = why
                reasons.update(failed)

            first = done.pop((run.sheet, run.col, run.row), None)
            if not reuse or stamps.changed_since(at_run, 0):
                first = None
            try:
                if first is None:
                    lifted = translate_run(ex, opts.param, wb, at, ranges, last_rows, external_from, run, looked)
                else:
                    translated, looked = first
                    ranges.update(looked)
                    if isinstance(translated, Unsupported):
                        raise translated
                    lifted = translated
                frame, head = inputs(wb, at, run, lifted)
                values, texts, frame_out = evaluate(ex, frame, head, run, lifted, wb, at)
            except Unsupported as e:
                fail(e.why)
                continue
            finally:
                # A range summed up earlier in the round may be older than this run.
                own_ranges = first is not None or len(ranges) - known == len(looked)
                last[at_run] = stamps.clock if own_ranges else began, looked, failed
            guards = _guards(frame_out, lifted)
            for k in range(run.len):
                key = (run.sheet, run.row + k, run.col)
                found_i = at.get(key)
                if found_i is None:
                    continue
                i = found_i
                t, v = texts.get(head + k), values.get(head + k)
                if key in traced:
                    _eprint(
                        f"round {round_} reached ({key[0]}, {key[1]}, {key[2]}): text {_debug_opt_str(t)} "
                        f"value {_debug_opt_f64(v)}"
                    )
                # A row the translation does not hold for keeps its value.
                uncovered = next((g for g, b in enumerate(guards) if _bool_at(b, head + k)), None)
                if uncovered is not None:
                    reasons[key] = failed[key] = f"rows not covered: {lifted.guards[uncovered][0]}"
                    continue
                new: tuple[int, float, str | None]
                if t is not None:
                    new = (KIND_TEXT, 0.0, t)
                elif v is not None and math.isfinite(v) and lifted.is_bool:
                    new = (KIND_BOOL, 1.0 if v != 0.0 else 0.0, None)
                elif v is not None and math.isfinite(v):
                    new = (KIND_NUMBER, 0.0 if v == 0.0 else v, None)
                else:
                    # An error: which one the expression does not say. Readers see an
                    # error (as they would in Excel); the cell keeps its own value.
                    reasons[key] = failed[key] = ERROR_RESULT
                    if wc.kind[i] != KIND_ERROR:
                        if i in on_cycle:
                            cycle_change = math.inf
                        else:
                            moved = True
                        changed_last.append(i)
                        stamps.change(i)
                        wc.kind[i] = KIND_ERROR
                        wc.num[i] = 0.0
                        wc.text[i] = "#VALUE!"
                    continue
                old = value_of(wc, i)
                if key in traced:
                    _eprint(
                        f"round {round_} ({key[0]}, {key[1]}, {key[2]}): {_debug_triple(old)} -> {_debug_triple(new)}"
                    )
                same = old[0] == new[0] and _bits(old[1]) == _bits(new[1]) and old[2] == new[2]
                computed.add(i)
                if not same:
                    numbers = old[0] == KIND_NUMBER and new[0] == KIND_NUMBER
                    if i in on_cycle:
                        step = abs(new[1] - old[1]) if numbers else math.inf
                        cycle_change = max(cycle_change, step)
                    elif not (
                        settings.iterate and numbers and abs(new[1] - old[1]) <= 1e-12 * max(abs(new[1]), abs(old[1]))
                    ):
                        # While iterating, cells after a cycle follow its last digits round
                        # after round; that is no movement of their own.
                        moved = True
                    changed_last.append(i)
                    stamps.change(i)
                    wc.kind[i], wc.num[i], wc.text[i] = new
                    wc.rich[i] = None
                    wc.iso[i] = 0
        # Settled: nothing off the cycles moved, and on them (when iterating) nothing by more
        # than the delta. We go on to a thousandth of the delta (within the same count), so
        # that the result does not depend on how far off the start was.
        cycles_still = settings.iterate and cycle_change > settings.delta / 1000.0
        if os.environ.get("XL_CYCLES") is not None and settings.iterate:
            _eprint(
                f"round {round_}: moved {'true' if moved else 'false'}, largest change on cycles "
                f"{rust_display(cycle_change)}"
            )
        if not moved and not cycles_still:
            calc.settled = True
            break
    # Not to be trusted: cells on a cycle, cells not computed, and every cell that reads one
    # of them; a cell that reads cells only known when evaluated as soon as any cell is not computed.
    bad: dict[int, str] = {}
    for key, why in reasons.items():
        at_key = at.get(key)
        if at_key is not None:
            bad[at_key] = why
    if not (settings.iterate and calc.settled):
        why = (
            f"circular reference that does not settle within {settings.count} iterations"
            if settings.iterate
            else "circular reference"
        )
        for i in on_cycle:
            bad[i] = why
    # A formula cell no run covers was never calculated: its readers must not trust it.
    covered = [False] * len(wc.row)
    for run in work:
        for k in range(run.len):
            at_cell = at.get((run.sheet, run.row + k, run.col))
            if at_cell is not None:
                covered[at_cell] = True
    for i in range(own_cells):
        if original.cells.formula[i] and not covered[i]:
            bad.setdefault(i, "not taken into the calculation (no run covers it)")
    # Values that still moved after the last round are not final, nor is what reads them.
    if not calc.settled:
        for i in changed_last:
            bad.setdefault(i, f"not settled after {max_rounds_base} rounds")
    readers: dict[int, list[int]] = {}
    for reader, targets in edges.items():
        for target in targets:
            readers.setdefault(target, []).append(reader)

    # An error result does not spoil its readers: they see an error either way, unless
    # they ask which error it is.
    def kind_of_error(i: int) -> bool:
        f = original.cells.formula[i]
        if f is None:
            return False
        f = ascii_upper(f)
        return any(n in f for n in ("ISNA(", "IFNA(", "ERROR.TYPE(", "ISERR("))

    spread: set[int] = set()

    def readers_of(i: int) -> Iterator[int]:
        """The cells that read cell `i`; those that read it with a whole block only the first time."""
        for r in readers.get(i, []):
            if r >= 0:
                yield r
            elif r not in spread:
                spread.add(r)
                yield from readers.get(r, [])

    queue = [i for i, why in bad.items() if why != ERROR_RESULT]
    for i, why in list(bad.items()):
        if why == ERROR_RESULT:
            for r in readers_of(i):
                if kind_of_error(r) and r not in bad:
                    bad[r] = "asks which error a cell has"
                    queue.append(r)
    spread.clear()
    if bad:
        for i in dynamic:
            if i not in bad:
                bad[i] = "reads cells known only when evaluated"
                queue.append(i)
    while queue:
        i = queue.pop()
        for r in readers_of(i):
            # An error result that read a cell not computed is no error we know of: it may be
            # one only because that cell had no value. It spoils its readers too.
            if bad.get(r, ERROR_RESULT) == ERROR_RESULT:
                bad[r] = "reads a cell not computed"
                queue.append(r)
    if os.environ.get("XL_CYCLES") is not None:
        counts: dict[str, int] = {}
        for i in on_cycle:
            w = bad.get(i, "computed")
            counts[w] = counts.get(w, 0) + 1
        _eprint(
            f"cells on cycles: {len(on_cycle)} (settled {'true' if calc.settled else 'false'}, rounds {calc.rounds}): "
            f"{_debug_map(counts)}"
        )
        oc = original.cells
        for i in sorted(on_cycle)[:12]:
            _eprint(
                f"  {original.sheets[oc.sheet[i]].name}!{col_name(oc.col[i] + 1)}{oc.row[i] + 1} = "
                f"{oc.formula[i] or ''} "
                f": start {_debug_value(oc, i)}, now {_debug_value(wc, i)}"
            )
    for key in traced:
        for run in work:
            if run.sheet == key[0] and run.col == key[2] and run.row <= key[1] < run.row + run.len:
                _eprint(f"trace ({key[0]}, {key[1]}, {key[2]}): run from row {run.row} len {run.len}: {run.formula}")
        ti = at.get(key)
        tb = bad.get(ti) if ti is not None else None
        _eprint(
            f"trace ({key[0]}, {key[1]}, {key[2]}): reason {_debug_opt_str(reasons.get(key))}, bad {_debug_opt_str(tb)}"
        )
    for i, why in bad.items():
        computed.discard(i)
        calc.not_computed[why] = calc.not_computed.get(why, 0) + 1
        if i < own_cells:
            calc.uncomputed.append((i, why))
    calc.uncomputed.sort()
    o = out.cells
    for i in computed:
        if i >= own_cells:
            continue
        calc.computed += 1
        if i in on_cycle:
            calc.iterated += 1
        if not _same_value(value_of(wc, i), value_of(o, i)):
            calc.changed += 1
            o.kind[i] = wc.kind[i]
            o.num[i] = wc.num[i]
            o.text[i] = wc.text[i]
            o.rich[i] = None
            o.iso[i] = 0
    return out, calc


# --- translations on other data ------------------------------------------------------------


@dataclass
class Reuse:
    """How translations made on one workbook hold on another (see `reuse_check`)."""

    #: Formula cells of the runs that were translated.
    cells: int = 0
    #: Cells whose value the old translation gives on the new data, as the new workbook has it.
    ok: int = 0
    #: The same, with the assumptions of the translation violated by the new data.
    violated: int = 0
    #: Cells where the assumptions hold and the value is not the new workbook's: a fault.
    wrong: int = 0
    #: Cells of runs the plan could not be evaluated for on the new data.
    failed: int = 0
    #: Cells of runs not translated at all.
    untranslated: int = 0
    #: Cells the calculation of the new data left with their value: not compared.
    left: int = 0
    examples: list[str] = field(default_factory=list[str])
    #: The first assumption violated, by reason, in cells.
    why_violated: dict[str, int] = field(default_factory=dict[str, int])

    def add(self, o: Reuse) -> None:
        """Count `o` in."""
        self.cells += o.cells
        self.ok += o.ok
        self.violated += o.violated
        self.wrong += o.wrong
        self.failed += o.failed
        self.untranslated += o.untranslated
        self.left += o.left
        for k, v in o.why_violated.items():
            self.why_violated[k] = self.why_violated.get(k, 0) + v
        self.examples.extend(o.examples[: max(0, 60 - len(self.examples))])


def violated(a: Assumptions, old: Book, old_at: At, data: Book, data_at: At) -> str | None:
    """The first assumption of a translation made on `old` that does not hold on `data`."""
    from ._refs import holds_in, summarize  # noqa: PLC0415 - it imports this module

    def same(key: tuple[int, int, int]) -> bool:
        i, j = old_at.get(key), data_at.get(key)
        if i is None and j is None:
            return True
        if i is None or j is None:
            return False
        x, y = old.cells, data.cells
        return x.kind[i] == y.kind[j] and _bits(x.num[i]) == _bits(y.num[j]) and x.text[i] == y.text[j]

    for r in a.pinned:
        if any(not same((r.sheet, row, r.col)) for row in range(r.first, r.last + 1)):
            return "a value read while translating changed"

    def extent(wb: Book, sheet: int) -> int:
        c = wb.cells
        return max((c.row[i] + 1 for i in range(len(c.row)) if c.sheet[i] == sheet), default=0)

    if any(extent(old, s) != extent(data, s) for s in a.extents):
        return "the extent of a sheet changed"
    for sheet, row, col, text in a.cell_inputs:
        j = data_at.get((sheet, row, col))
        kind = data.cells.kind[j] if j is not None else None
        if (kind == KIND_TEXT) != text or kind not in (KIND_NUMBER, KIND_BOOL, KIND_TEXT):
            return "a fixed cell changed its kind"
    for key, error in a.ranges:
        if summarize(data, data_at, key).error != error:
            return "a fixed range changed its errors"
    for k in a.columns:
        text, error = holds_in(data, data_at, k.sheet, k.col, k.first, k.last)
        if (text and not k.text) or (error and not k.error):
            return "a column holds a kind it did not"
    return None


def reuse_check(ex: Executor, old: Book, data: Book, left: set[int], opts: Options) -> Reuse:
    """Do translations made on `old` hold on `data` (the layout and formulas of `old`, other values)?

    Every run of `old` is translated once, its plan is run on the inputs of `data`, and what
    it gives is compared with `data`'s values. Where the translation's assumptions are
    violated by `data` a difference is expected and counted apart; elsewhere it is a fault.
    Cells of `data` in `left` are not compared.
    """
    out = Reuse()
    at, data_at = index(old), index(data)
    last_rows = last_rows_of(old)
    external_from = len(old.sheets)
    work = _work(ex, opts, old, at, last_rows, external_from, runs_from(old, 1), {})
    d = data.cells
    for run in work:
        cells = run.len
        try:
            lifted = translate_run(ex, opts.param, old, at, {}, last_rows, external_from, run)
        except Unsupported:
            out.untranslated += cells
            continue
        out.cells += cells
        try:
            frame, head = inputs(data, data_at, run, lifted)
            values, texts, table = evaluate(ex, frame, head, run, lifted, data, data_at)
        except Unsupported:
            out.failed += cells
            continue
        broken = violated(lifted.assumptions, old, at, data, data_at)
        guards = _guards(table, lifted)
        for k in range(run.len):
            i = data_at.get((run.sheet, run.row + k, run.col))
            if i is None:
                continue
            if i in left:
                out.left += 1
                continue
            # A row the translation does not hold for is left to the cell evaluator.
            if any(_bool_at(b, head + k) for b in guards):
                out.failed += 1
                continue
            value, text = values.get(head + k), texts.get(head + k)
            failed = text is None and (value is None or not math.isfinite(value))
            kind = d.kind[i]
            if kind == KIND_NUMBER:
                same = (
                    text is None
                    and value is not None
                    and abs(value - d.num[i]) <= 1e-9 * max(abs(d.num[i]), 1.0)
                    and not lifted.is_bool
                )
            elif kind == KIND_BOOL:
                same = lifted.is_bool and value == d.num[i]
            elif kind == KIND_ERROR:
                same = failed
            elif kind == KIND_BLANK:
                same = True
            else:
                same = text is not None and text == d.text[i]
            if broken is None and same:
                out.ok += 1
            elif broken is None:
                out.wrong += 1
                if len(out.examples) < 60:
                    out.examples.append(
                        f"{old.sheets[run.sheet].name}!R{run.row + k + 1}C{run.col + 1} ={run.formula}: new "
                        f"{_debug_value(d, i)}, computed {_debug_opt_f64(value)} {_debug_opt_str(text)}"
                    )
            else:
                out.violated += 1
                out.why_violated[broken] = out.why_violated.get(broken, 0) + 1
    return out
