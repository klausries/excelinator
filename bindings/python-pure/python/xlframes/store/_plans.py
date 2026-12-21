# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""The engine's translation of a calculated column or cell, mapped on the data of the regions (`plans.rs`).

A translation (`engine._calc.translate_program_in`) is a plan over inputs named after places
of the workbook. `Mapper` says what each of those inputs is in the frames of the regions
(`Mapped`): a column of a table, a named cell, the numbers of a range. That mapping is used
three ways:

* the Polars program writes it out as Python (`_codegen`);
* it is kept with the data as a note (`Mapper.json`), so that the logic travels with the
  Parquet files of a store;
* `recalculate` runs the plans of such notes on the frames again, without the workbook: the
  calculation of the workbook, in the database.

The Rust enums are classes, one for each variant, and a union of them:

* `Scalar` (where a single value comes from): `Named`, `TableCell`, `SheetCell` (Rust's
  `Scalar::Sheet`), `Const`;
* `ColumnSource`: `Numbers`, `NoNumbers`, `Text`, `Parsed`;
* `RangeSource`: `Columns`, `SheetRange` (Rust's `RangeSource::Sheet`), `Cells`, `Summary`;
* `Input`: `InputColumn`, `InputOwn`, `InputCell`, `InputRange` (Rust's `Input::Column`, …).

A value as a calculation takes it (Rust's `V`) is `None`, a `bool`, a `float` or a `str`.
Where Rust gives `Err(why)`, the functions here raise the engine's `Unsupported(why)`.
`plan_from_value` (Rust's `ir::wire::plan_from_value`) reads a plan back from its JSON.
"""

from __future__ import annotations

import json
import math
from collections.abc import Callable, Iterable, Iterator, Sequence
from dataclasses import dataclass, field
from decimal import Decimal

import polars as pl

from xlframes.engine import _calc
from xlframes.engine._core import (
    ROW,
    Run,
    Unsupported,
    cell_input_name,
    column_name,
    parsed_column_name,
    range_input_name,
    text_as_number,
    text_column_name,
    text_reads_plainly,
)
from xlframes.engine._exec import Executor
from xlframes.engine._ir import DataType, Expr, F, Lit, Op, Plan, Series, plan_json
from xlframes.formula import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Call,
    FormulaError,
    Paren,
    Postfix,
    Ref,
    RefKind,
    Spaced,
    Structured,
    Unary,
    col_name,
    parse,
    parse_cell_ref,
    rebuilt,
    to_text,
    unspaced,
)
from xlframes.formula import Expr as Fx
from xlframes.frame._typed import Moment, moment_text
from xlframes.frame._typed import number_text as mixed_number_text
from xlframes.model import parse_f64
from xlframes.model._style import rust_display
from xlframes.regions import Region, RegionColumn
from xlframes.regions._data import parse_datetime
from xlframes.regions._find import dtype_name
from xlframes.regions._text import debug
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_NUMBER, KIND_TEXT, Book

from . import _backend
from ._json import JsonValue, dumps
from ._polars_types import DType

__all__ = [
    "Cells",
    "ColumnSource",
    "Columns",
    "Const",
    "Context",
    "Input",
    "InputCell",
    "InputColumn",
    "InputOwn",
    "InputRange",
    "Key",
    "Mapped",
    "Mapper",
    "Named",
    "NoNumbers",
    "Numbers",
    "Parsed",
    "RangeSource",
    "Recalculation",
    "Scalar",
    "SheetCell",
    "SheetRange",
    "Summary",
    "TableCell",
    "Text",
    "V",
    "plan_from_json",
    "plan_from_value",
    "recalculate",
    "result_data",
    "summary",
    "value_at",
]  # fmt: skip

#: A column or cell of a region: (index of the region, name).
Key = tuple[int, str]

#: A single value as a calculation takes it: dates and times are their serial numbers.
V = bool | float | str | None


def v_num(v: V) -> float | None:
    """As a number: booleans as 1 and 0; text and nothing are no number."""
    if isinstance(v, bool):
        return 1.0 if v else 0.0
    if isinstance(v, float):
        return v
    return None


def v_text(v: V) -> str | None:
    """The text of a text value."""
    return v if isinstance(v, str) else None


def _v_is_text(v: V) -> bool:
    """Whether it is still what a text input was made for: text, or nothing."""
    if isinstance(v, bool):
        return not v
    if isinstance(v, float):
        return v == 0.0
    return True


def _v_of_json(v: object) -> V:
    if isinstance(v, bool | str):
        return v
    if isinstance(v, int | float):
        return float(v)
    return None


# --- where inputs come from ----------------------------------------------------------------


@dataclass(frozen=True)
class Named:
    """A cell of a region of single cells."""

    key: Key


@dataclass(frozen=True)
class TableCell:
    """A cell of a column of a table; the row counts from the first row of its data.

    `parse`: the cell is a number in a column of mixed kinds, which is text in the data: the
    number is read from its text.
    """

    region: int
    column: str
    row: int
    parse: bool


@dataclass(frozen=True)
class SheetCell:
    """A cell of the sheet that is in no region (0-based): not data of the regions (`Scalar::Sheet`)."""

    sheet: int
    row: int
    col: int


@dataclass(frozen=True)
class Const:
    """A value that is not data (what a note keeps of a cell in no region)."""

    value: V


#: Where a single value comes from.
Scalar = Named | TableCell | SheetCell | Const


@dataclass(frozen=True)
class Numbers:
    """Its numbers (booleans as 1 and 0)."""

    key: Key


@dataclass(frozen=True)
class NoNumbers:
    """No numbers: the column held none when the translation was made, nothing at all or (`text`) text only."""

    column: Key
    text: bool


@dataclass(frozen=True)
class Text:
    """Its texts."""

    key: Key


@dataclass(frozen=True)
class Parsed:
    """Its texts as the numbers Excel reads them as (`"5"` where a number is compared); only with `guarded`."""

    key: Key


#: A column of a table as the input of a plan.
ColumnSource = Numbers | NoNumbers | Text | Parsed


@dataclass(frozen=True)
class Columns:
    """Whole columns of a table."""

    region: int
    names: tuple[str, ...]


@dataclass(frozen=True)
class SheetRange:
    """Cells of the sheet in no region (1-based, `sheet, r1, r2, c1, c2`; `RangeSource::Sheet`)."""

    sheet: int
    r1: int
    r2: int
    c1: int
    c2: int


@dataclass(frozen=True)
class Cells:
    """The cells one by one."""

    cells: tuple[Scalar, ...]


#: The sum, count, smallest, largest and sum of squares of a range's numbers.
Parts5 = tuple[float | None, float | None, float | None, float | None, float | None]


@dataclass(frozen=True)
class Summary:
    """The summary itself (what a note keeps of cells in no region)."""

    summary: Parts5


#: The cells of a fixed range.
RangeSource = Columns | SheetRange | Cells | Summary


@dataclass(frozen=True)
class InputColumn:
    """A column of a table."""

    name: str
    source: ColumnSource


@dataclass(frozen=True)
class InputOwn:
    """A cell read by a single cell's formula where a column's formula reads its row."""

    name: str
    cell: Scalar
    text: bool


@dataclass(frozen=True)
class InputCell:
    """A fixed cell: it keeps its kind (number or text), or the plan does not hold."""

    name: str
    cell: Scalar
    text: bool


@dataclass(frozen=True)
class InputRange:
    """The sum, count, smallest, largest and sum of squares of a range's numbers.

    `parts` names the inputs for those the plan reads (index, name).
    """

    index: int
    source: RangeSource
    parts: tuple[tuple[int, str], ...]


#: One input of a plan, or several (the parts of a range's summary).
Input = InputColumn | InputOwn | InputCell | InputRange


def _input_names(i: Input) -> list[str]:
    if isinstance(i, InputRange):
        return [n for _, n in i.parts]
    return [i.name]


@dataclass(frozen=True)
class Mapped:
    """A translation and where its inputs are."""

    plan: Plan
    inputs: tuple[Input, ...]
    #: The calculated columns and cells it reads.
    deps: tuple[Key, ...]
    #: The rows of the sheet it is for (0-based, first and last).
    rows: tuple[int, int]
    is_bool: bool
    #: What the plan does not hold for, each an output `_g<k>` of it that is true in the rows
    #: concerned (only with `Mapper.guarded`; else such a plan is none).
    guards: tuple[str, ...]
    #: The plan holds values of the data it was made from: it is right for that data only.
    baked: bool
    #: The columns whose values a baked plan holds.
    reads: tuple[Key, ...]


CellAt = dict[tuple[int, int, int], int]


@dataclass(frozen=True)
class Context:
    """The cells of a workbook by place, and which of them the regions name or calculate."""

    at: CellAt
    #: The last row (1-based) of each sheet that holds a cell.
    last_rows: list[int]
    cell_at: dict[tuple[int, int, int], Key]
    calculated: frozenset[Key]

    @staticmethod
    def new(wb: Book, regions: Sequence[Region]) -> Context:
        """The context of a workbook and its regions."""
        c = wb.cells
        at = {(c.sheet[i], c.row[i], c.col[i]): i for i in range(len(c.row))}
        cell_at: dict[tuple[int, int, int], Key] = {}
        calculated: set[Key] = set()
        for k, r in enumerate(regions):
            for cell in r.cells:
                cell_at[(r.area.sheet, cell.row, cell.col)] = (k, cell.name)
                if cell.formula is not None:
                    calculated.add((k, cell.name))
            for col in r.columns:
                if col.is_calculated():
                    calculated.add((k, col.name))
        return Context(at=at, last_rows=_calc.last_rows_of(wb), cell_at=cell_at, calculated=frozenset(calculated))


def _a1(row: int, col: int) -> str:
    return f"{col_name(col + 1)}{row + 1}"


def _letters(row: int, col: int) -> str:
    return _a1(row, col).rstrip("0123456789")


def reads_column(e: Fx, col: int) -> bool:
    """Whether a formula may read cells of a column (1-based) of a sheet.

    A cell or range that covers it, whole rows, or a reference that does not say (a structured one).
    """

    def column(x: Fx) -> int | None:
        u = unspaced(x)
        if isinstance(u, Ref) and u.ref_kind is RefKind.CELL:
            r = parse_cell_ref(u.text)
            return None if r is None else r.col
        return None

    def go(x: Fx) -> bool:
        return reads_column(x, col)

    if isinstance(e, Ref):
        if e.ref_kind is RefKind.CELL:
            return column(e) == col
        if e.ref_kind is RefKind.ROWS:
            return True
        ends: list[int | None] = []
        for t in e.text.split(":"):
            r = parse_cell_ref(t.replace("$", "") + "1")
            ends.append(None if r is None else r.col)
        if len(ends) == 2 and ends[0] is not None and ends[1] is not None:
            return min(ends[0], ends[1]) <= col <= max(ends[0], ends[1])
        if len(ends) == 1 and ends[0] is not None:
            return ends[0] == col
        return True
    if isinstance(e, Structured):
        return True
    if isinstance(e, Binary):
        if e.op is BinaryOp.RANGE:
            a, z = column(e.lhs), column(e.rhs)
            return min(a, z) <= col <= max(a, z) if a is not None and z is not None else True
        return go(e.lhs) or go(e.rhs)
    if isinstance(e, Call):
        return any(go(a) for a in e.args)
    if isinstance(e, Apply):
        return go(e.callee) or any(go(a) for a in e.args)
    if isinstance(e, Unary | Postfix | Paren | Spaced):
        return go(e.expr)
    if isinstance(e, Array):
        return any(go(x) for row in e.rows for x in row)
    return False


def resolve_formula(wb: Book, formula: str, sheet: int, row: int, col: int) -> str:
    """A formula of a cell with its references to tables written as the ranges they stand for.

    `tablerefs::resolve_formula`: what cannot be stays as it is; today's functions become the
    classic ones.
    """
    modern = _calc._has_modern(formula)  # noqa: SLF001 - the engine's port of `tablerefs`
    if "[" not in formula and not modern:
        return formula
    tables = _calc._tables(wb)  # noqa: SLF001 - same
    try:
        e = parse(formula.lstrip("="))
    except (FormulaError, RecursionError):
        return formula
    if not tables:
        return to_text(_calc._classic(e)) if modern else formula  # noqa: SLF001 - same
    sheets = [s.name for s in wb.sheets]
    home = next(
        (
            t
            for t in tables.values()
            if t.sheet == sheet
            and t.first_row <= row <= t.last_row
            and t.first_col <= col < t.first_col + len(t.columns)
        ),
        None,
    )
    hit = False

    def table_ref(x: Fx) -> Fx | None:
        nonlocal hit
        if not isinstance(x, Structured):
            return None
        t = tables.get(x.table.lower()) if x.table is not None else home
        if t is None:
            return None
        found = _calc._range_of(t, x.spec, sheet, row, sheets)  # noqa: SLF001 - same
        if found is not None:
            hit = True
        return found

    new = rebuilt(e, table_ref)
    if modern:
        new = _calc._classic(new)  # noqa: SLF001 - same
    return to_text(new) if hit or modern else formula


# --- the mapper ----------------------------------------------------------------------------


_NUMBER_TYPES = ("Int64", "Float64", "Boolean", "Date", "Datetime", "Time", "Duration")
_PARTS = ("s", "n", "l", "h", "q")


@dataclass
class Mapper:
    """Maps translations of a workbook on its regions."""

    wb: Book
    regions: Sequence[Region]
    at: CellAt
    last_rows: list[int]
    cell_at: dict[tuple[int, int, int], Key]
    calculated: frozenset[Key]
    ex: Executor | None
    #: Numbers in columns of mixed kinds are read from their text in the data (for notes);
    #: else from the workbook (for a program, which has it).
    mixed: bool = False
    #: Take plans that do not hold for every value (see `Mapped.guards`): for data without a
    #: workbook, where the plan is all there is and is checked as it runs.
    guarded: bool = False

    @staticmethod
    def new(wb: Book, regions: Sequence[Region], context: Context, ex: Executor | None) -> Mapper:
        """A mapper over the context of a workbook and its regions."""
        return Mapper(
            wb=wb, regions=regions, at=context.at, last_rows=context.last_rows, cell_at=context.cell_at,
            calculated=context.calculated, ex=ex,
        )  # fmt: skip

    def _calc_dep(self, key: Key, deps: list[Key]) -> None:
        if key in self.calculated and key not in deps:
            deps.append(key)

    def _kind(self, sheet: int, row: int, col: int) -> int | None:
        i = self.at.get((sheet, row, col))
        return None if i is None else self.wb.cells.kind[i]

    def scalar_of(self, sheet: int, row: int, col: int, deps: list[Key]) -> Scalar:
        """Where a cell's value is, and the calculated column or cell it is."""
        key = self.cell_at.get((sheet, row, col))
        if key is not None:
            self._calc_dep(key, deps)
            return Named(key)
        for t, region in enumerate(self.regions):
            if region.kind == "cells" or region.area.sheet != sheet:
                continue
            rows = region.data_rows()
            if rows is None:
                continue
            first, last = rows
            if not first <= row <= last:
                continue
            c = next((c for c in region.columns if c.col == col), None)
            if c is None:
                continue
            # A number in a column of mixed kinds is text in the frame: it is read from that
            # text where that gives the number back (a number or a date, not a boolean), else
            # from the workbook.
            kind = self._kind(sheet, row, col)
            mixed = c.dtype == "String" and kind in (KIND_NUMBER, KIND_BOOL)
            plain = kind == KIND_NUMBER
            if mixed and not (self.mixed and plain):
                break
            self._calc_dep((t, c.name), deps)
            return TableCell(region=t, column=c.name, row=row - first, parse=mixed)
        return SheetCell(sheet=sheet, row=row, col=col)

    def column_of(self, sheet: int, col: int, rows: tuple[int, int], text: bool, deps: list[Key]) -> ColumnSource:  # noqa: FBT001 - as Rust
        """The numbers (or `text`) of a column of the sheet (`col`, 0-based) in rows `first..=last`."""
        found = next(
            (
                (t, r)
                for t, r in enumerate(self.regions)
                if r.kind != "cells"
                and r.area.sheet == sheet
                and r.data_rows() == rows
                and any(c.col == col for c in r.columns)
            ),
            None,
        )
        if found is None:
            raise Unsupported(f"{_letters(rows[0], col)} is not a column of a table over these rows")
        t, region = found
        c = next(c for c in region.columns if c.col == col)
        key = (t, c.name)
        self._calc_dep(key, deps)

        def kinds(wanted: tuple[int, ...]) -> bool:
            return any(self._kind(sheet, r, col) in wanted for r in range(rows[0], rows[1] + 1))

        if not text:
            # Dates and times are their numbers to a formula, as in a sheet.
            if c.dtype in _NUMBER_TYPES:
                return Numbers(key)
            if c.dtype == "Null":
                return NoNumbers(column=key, text=False)
            if c.dtype == "String":
                if not kinds((KIND_NUMBER, KIND_BOOL)):
                    return NoNumbers(column=key, text=True)
                raise Unsupported(f"the column {c.name} holds numbers and text")
            raise Unsupported(f"the column {c.name} is of the type {c.dtype}")
        if c.dtype == "String":
            return Text(key)
        raise Unsupported(f"the column {c.name} holds text but is not text in its frame")

    def range_of(self, key: tuple[int, int, int, int, int], deps: list[Key]) -> RangeSource:
        """The cells of a fixed range (1-based, `sheet, r1, r2, c1, c2`)."""
        sheet, r1, r2, c1, c2 = key
        a, z = r1 - 1, r2 - 1
        found = next(
            (
                (t, r)
                for t, r in enumerate(self.regions)
                if r.kind != "cells" and r.area.sheet == sheet and r.data_rows() == (a, z)
            ),
            None,
        )
        if found is not None:
            t, region = found
            names = [c for c in region.columns if c1 - 1 <= c.col <= c2 - 1]
            if len(names) == c2 - c1 + 1:
                for c in names:
                    if c.dtype not in ("Int64", "Float64", "Boolean", "String", "Null"):
                        raise Unsupported(f"the column {c.name} is of the type {c.dtype}")
                    # Numbers in a column of mixed kinds are text in its frame.
                    if c.dtype == "String" and any(
                        self._kind(sheet, r, c.col) in (KIND_NUMBER, KIND_BOOL) for r in range(a, z + 1)
                    ):
                        raise Unsupported(f"the column {c.name} holds numbers and text")
                    self._calc_dep((t, c.name), deps)
                return Columns(region=t, names=tuple(c.name for c in names))

        def in_table(row: int, col: int) -> bool:
            for t in self.regions:
                if t.kind == "cells" or t.area.sheet != sheet:
                    continue
                d = t.data_rows()
                if d is not None and d[0] <= row <= d[1] and any(c.col == col for c in t.columns):
                    return True
            return False

        count = (r2 - r1 + 1) * (c2 - c1 + 1)
        cols = range(c1 - 1, c2)
        if count > 400:
            # Part of a table: its cells one by one, by their place in the table.
            if any(in_table(r, c) for r in range(a, z + 1) for c in cols):
                raise Unsupported("a large range over part of a table")
            if any((sheet, r, c) in self.cell_at for r in range(a, z + 1) for c in cols):
                raise Unsupported("a large range that holds named cells")
            return SheetRange(sheet=sheet, r1=r1, r2=r2, c1=c1, c2=c2)
        return Cells(tuple(self.scalar_of(sheet, r, c, deps) for r in range(a, z + 1) for c in cols))

    def map(self, k: int, name: str) -> Mapped:
        """The engine's translation of a calculated column or cell of a region, on the data of the regions.

        Where there is none, `StoreError` says why (Rust's `Err(why)`).
        """
        try:
            return self._map(k, name)
        except Unsupported as e:
            raise _backend.StoreError(e.why) from None

    def _map(self, k: int, name: str) -> Mapped:
        r = self.regions[k]
        if r.kind == "cells":
            cell = next((c for c in r.cells if c.name == name), None)
            if cell is None:
                raise Unsupported("no such cell")
            if cell.formula is None:
                raise Unsupported("no formula")
            run = Run(sheet=r.area.sheet, col=cell.col, row=cell.row, len=1, formula=cell.formula)
            return self._map_run(run, (cell.row, cell.row), single=True)
        c = next((c for c in r.columns if c.name == name), None)
        if c is None:
            raise Unsupported("no such column")
        rows = r.data_rows()
        if rows is None:
            raise Unsupported("no rows")
        first, last = rows
        if c.formula is None:
            raise Unsupported("no formula")
        # The translation takes the formula to be in every row: what it makes of the column's
        # own rows does not hold where some of them are not so.
        if c.exceptions and _reads_own(c.formula, c.col + 1):
            raise Unsupported("it reads its own column, which has rows of their own")
        run = Run(sheet=r.area.sheet, col=c.col, row=first, len=last - first + 1, formula=c.formula)
        return self._map_run(run, (first, last), single=False)

    def map_row(self, k: int, name: str, row: int, each: bool) -> Mapped:  # noqa: FBT001 - as Rust
        """`_map_row`; where there is no translation, `StoreError` says why (Rust's `Err(why)`)."""
        try:
            return self._map_row(k, name, row, each=each)
        except Unsupported as e:
            raise _backend.StoreError(e.why) from None

    def _map_row(self, k: int, name: str, row: int, *, each: bool) -> Mapped:
        """The translation of one row of a column (`row`: of the sheet, 0-based), as that of a single cell.

        Of a row with a formula of its own, or of any row of a column that has no translation as
        a whole. `each`: the column is worked out row by row, top to bottom; else its rows of
        their own are, after the column.
        """
        r = self.regions[k]
        c = next((c for c in r.columns if c.name == name), None)
        if c is None:
            raise Unsupported("no such column")
        rows = r.data_rows()
        if rows is None:
            raise Unsupported("no rows")
        first = rows[0]
        formula = c.formula_at(row, first)
        if formula is None:
            raise Unsupported("no formula")
        m = self._map_run(Run(sheet=r.area.sheet, col=c.col, row=row, len=1, formula=formula), (row, row), single=True)
        cells: list[Scalar] = []
        for i in m.inputs:
            if isinstance(i, InputOwn | InputCell):
                cells.append(i.cell)
            elif isinstance(i, InputRange) and isinstance(i.source, Cells):
                cells.extend(i.source.cells)
            elif (
                isinstance(i, InputRange)
                and isinstance(i.source, Columns)
                and i.source.region == k
                and name in i.source.names
            ):
                raise Unsupported("it reads its own column")
        if any(_later(s, k, name, c, first, row, each=each) for s in cells):
            raise Unsupported("it reads a row of its column that is worked out after it")
        return m

    def _map_run(self, run: Run, rows: tuple[int, int], *, single: bool) -> Mapped:
        if self.ex is None:
            raise Unsupported("no engine to translate with")
        ex = self.ex
        # References to tables as the ranges they stand for, from the run's first row.
        run.formula = resolve_formula(self.wb, run.formula, run.sheet, run.row, run.col)
        t = _calc.translate_program_in(ex, self.wb, self.at, self.last_rows, run)
        lifted = t.lifted
        if lifted.own is not None:
            raise Unsupported("it reads its own column at other rows")
        if t.guards and not self.guarded:
            raise Unsupported(f"rows the translation does not hold for: {t.guards[0]}")
        if lifted.reach != (0, 0):
            raise Unsupported("it reads rows above or below its own")
        if lifted.parsed_columns and not self.guarded:
            raise Unsupported("it reads text as numbers")
        a = lifted.assumptions
        if a.extents and not self.guarded:
            raise Unsupported("it depends on how far the sheet reaches")
        if any(c.error for c in a.columns):
            raise Unsupported("a column it reads holds error values")
        # What the translation took as it was must not be data of the program. (With `guarded`
        # the plan is made anew when such a value changes: see `Mapped.baked`.)
        if not self.guarded:
            for p in a.pinned:
                for row in range(p.first, p.last + 1):
                    i = self.at.get((p.sheet, row, p.col))
                    if i is not None and (self.wb.cells.kind[i] != KIND_BLANK or self.wb.cells.formula[i] is not None):
                        raise Unsupported(f"it depends on the value of {_a1(row, p.col)}")
        used: set[str] = set()
        for e in [e for step in t.plan.steps for _, e in step] + [e for _, e in t.plan.outputs]:
            used.update(e.columns())
        deps: list[Key] = []
        inputs: list[Input] = []
        for text, columns in ((False, lifted.columns), (True, lifted.text_columns)):
            for sheet, col1 in columns:
                name = text_column_name(sheet, col1) if text else column_name(sheet, col1)
                if name in used:
                    if single:
                        inputs.append(
                            InputOwn(name=name, cell=self.scalar_of(sheet, rows[0], col1 - 1, deps), text=text)
                        )
                    else:
                        inputs.append(InputColumn(name=name, source=self.column_of(sheet, col1 - 1, rows, text, deps)))
        for sheet, col1 in lifted.parsed_columns:
            name = parsed_column_name(sheet, col1)
            if name in used:  # pragma: no branch - a column parsed is read
                source = self.column_of(sheet, col1 - 1, rows, True, deps)  # noqa: FBT003 - as Rust
                if not isinstance(source, Text):  # pragma: no cover - a column read as text is text or refused
                    raise Unsupported("a column read as text is none")
                inputs.append(InputColumn(name=name, source=Parsed(source.key)))
        for sheet, row, col, text in a.cell_inputs:
            name = cell_input_name(sheet, row, col, text=text)
            if name in used:  # pragma: no branch - a cell made an input is read
                inputs.append(InputCell(name=name, cell=self.scalar_of(sheet, row, col, deps), text=text))
        for index, (key, _) in enumerate(a.ranges):
            parts = tuple((i, n) for i, w in enumerate(_PARTS) if (n := range_input_name(key, w)) in used)
            if parts:  # pragma: no branch - a range made an input is read
                inputs.append(InputRange(index=index, source=self.range_of(key, deps), parts=parts))
        given = {n for i in inputs for n in _input_names(i)}
        missing = [u for u in used if u != ROW and not u.startswith("_t") and u not in given]
        if missing:  # pragma: no cover - every column a translation reads is one of its inputs
            raise Unsupported(f"the plan reads {min(missing)}, which has no source in the program")
        reads: list[Key] = []
        if self.guarded:
            for p in a.pinned:
                found = next(
                    (
                        (t_, c.name)
                        for t_, r in enumerate(self.regions)
                        if r.area.sheet == p.sheet
                        for c in r.columns
                        if c.col == p.col
                    ),
                    None,
                )
                if found is not None and found not in reads:
                    reads.append(found)
        baked = self.guarded and bool(a.pinned or a.extents)
        return Mapped(
            plan=t.plan, inputs=tuple(inputs), deps=tuple(deps), rows=rows, is_bool=lifted.is_bool,
            guards=tuple(t.guards), baked=baked, reads=tuple(reads),
        )  # fmt: skip

    def sheet_value(self, sheet: int, row: int, col: int) -> V:
        """The value of a cell of the workbook as a calculation takes it."""
        i = self.at.get((sheet, row, col))
        if i is None:
            return None
        c = self.wb.cells
        if c.formula[i]:
            return None
        kind = c.kind[i]
        if kind == KIND_NUMBER:
            return float(c.num[i])
        if kind == KIND_BOOL:
            return c.num[i] != 0.0
        if kind == KIND_TEXT:
            return c.text[i] or ""
        return None

    def _key_json(self, home: int, key: Key) -> JsonValue:
        k, name = key
        return name if k == home else [self.regions[k].name, name]

    def _scalar_json(self, home: int, s: Scalar) -> JsonValue:
        if isinstance(s, Named):
            return self._key_json(home, s.key)
        if isinstance(s, TableCell):
            o: dict[str, object] = {"table": [self.regions[s.region].name, s.column, s.row]}
            if s.parse:
                o["parse"] = True
            return o
        if isinstance(s, SheetCell):
            return {
                "value": self.sheet_value(s.sheet, s.row, s.col),
                "at": f"{self.wb.sheets[s.sheet].name}!{_a1(s.row, s.col)}",
            }
        return {"value": s.value}

    def json(self, home: int, m: Mapped) -> dict[str, object]:
        """A mapped translation as a note: the plan and its inputs by the names of regions, columns and cells.

        The inputs are named `i0`, `i1`, … in the plan, so that the same formula in another place
        is the same plan. Cells in no region are not data of the regions: their values are kept
        in the note. `home` is the region the note is of: its own columns and cells are written by
        their name alone.
        """
        short: dict[str, str] = {}
        for i in m.inputs:
            for n in _input_names(i):
                if n not in short:
                    short[n] = f"i{len(short)}"

        # What an input is taken as is said where it is not a number.
        def with_(o: dict[str, object], how: str) -> dict[str, object]:
            if how != "number":
                o["as"] = how
            return o

        def kind(text: bool) -> str:  # noqa: FBT001 - a value
            return "text" if text else "number"

        inputs: list[object] = []
        for i in m.inputs:
            if isinstance(i, InputColumn):
                s = i.source
                if isinstance(s, Numbers):
                    key, how = s.key, "number"
                elif isinstance(s, NoNumbers):
                    key, how = s.column, "no number" if s.text else "empty"
                elif isinstance(s, Text):
                    key, how = s.key, "text"
                else:
                    key, how = s.key, "parsed"
                inputs.append(with_({"name": short[i.name], "column": self._key_json(home, key)}, how))
            elif isinstance(i, InputOwn):
                inputs.append(with_({"name": short[i.name], "own": self._scalar_json(home, i.cell)}, kind(i.text)))
            elif isinstance(i, InputCell):
                inputs.append(with_({"name": short[i.name], "cell": self._scalar_json(home, i.cell)}, kind(i.text)))
            else:
                inputs.append({"range": self._range_json(home, i.source), "parts": [[k, short[n]] for k, n in i.parts]})
        plan: object = json.loads(plan_json(m.plan))
        for node in json_list(json_get(plan, "nodes")) or []:
            one = json_list(node)
            named = json_str(json_get(one, 1))
            to = None if named is None else short.get(named)
            if one is not None and to is not None and json_get(one, 0) == "col":
                one[1] = to
        o: dict[str, object] = {
            "plan": plan,
            "inputs": inputs,
            "first_row": m.rows[0] + 1,
            "rows": m.rows[1] - m.rows[0] + 1,
        }
        if m.is_bool:
            o["bool"] = True
        if m.guards:
            o["guards"] = list(m.guards)
        if m.baked:
            o["baked"] = True
            o["reads"] = [[self.regions[k].name, name] for k, name in m.reads]
        return o

    def _range_json(self, home: int, source: RangeSource) -> dict[str, object]:
        if isinstance(source, Columns):
            return {"columns": [self.regions[source.region].name, list(source.names)]}
        if isinstance(source, Cells):
            return {"cells": [self._scalar_json(home, s) for s in source.cells]}
        if isinstance(source, SheetRange):
            sheet, r1, r2, c1, c2 = source.sheet, source.r1, source.r2, source.c1, source.c2
            values = [self.sheet_value(sheet, r, c) for r in range(r1 - 1, r2) for c in range(c1 - 1, c2)]
            return {
                "summary": list(_summary(n for v in values for n in _value_numbers(v))),
                "at": f"{self.wb.sheets[sheet].name}!{_a1(r1 - 1, c1 - 1)}:{_a1(r2 - 1, c2 - 1)}",
            }
        return {"summary": list(source.summary)}


def _reads_own(formula: str, col: int) -> bool:
    try:
        return reads_column(parse(formula), col)
    except (FormulaError, RecursionError):
        return True


def _later(s: Scalar, k: int, name: str, c: RegionColumn, first: int, row: int, *, each: bool) -> bool:  # noqa: PLR0913, PLR0917 - the closure of Rust, with what it closes over
    return (
        isinstance(s, TableCell)
        and s.region == k
        and s.column == name
        and first + s.row >= row
        and (each or c.exception(first + s.row) is not None)
    )


# --- columns as the engine has them --------------------------------------------------------


_DAY_MS = 86_400_000


@dataclass
class _Data:
    """A column as the Rust engine's `Data`: its kind (one of the nine types) and its values.

    Dates are days since 1970, datetimes and durations milliseconds, times nanoseconds.
    """

    kind: str
    values: list[object]

    def __len__(self) -> int:
        return len(self.values)

    def nulls_like(self, n: int) -> _Data:
        return _Data(self.kind, [None] * n)

    @staticmethod
    def of(s: pl.Series) -> _Data:
        kind = dtype_name(s)
        if kind in ("Date", "Datetime", "Time", "Duration"):
            return _Data(kind, s.to_physical().to_list())
        return _Data(kind, s.to_list())

    def series(self, name: str) -> pl.Series:
        dtype = _DTYPES[self.kind]
        if self.kind in ("Date", "Datetime", "Time", "Duration"):
            physical = pl.Int32 if self.kind == "Date" else pl.Int64
            return pl.Series(name, self.values, dtype=physical).cast(dtype)
        return pl.Series(name, self.values, dtype=dtype)


_DTYPES: dict[str, DType] = {
    "Null": pl.Null(), "Boolean": pl.Boolean(), "Int64": pl.Int64(), "Float64": pl.Float64(), "String": pl.String(),
    "Date": pl.Date(), "Datetime": pl.Datetime("ms"), "Time": pl.Time(), "Duration": pl.Duration("ms"),
}  # fmt: skip


def _int(v: object) -> int:
    if isinstance(v, int) and not isinstance(v, bool):
        return v
    raise TypeError(f"{v!r} is no whole number")  # pragma: no cover - the values of a column of its kind


def _serial(days: float, date1904: bool) -> float:  # noqa: FBT001 - as Rust
    """The serial number of a day (days since 1970) as a workbook counts it."""
    s = days + (24_107.0 if date1904 else 25_569.0)
    # The 1900 system counts a 29 February 1900: days before March 1900 are one less.
    return s - 1.0 if not date1904 and s < 61.0 else s


def _ms_serial(ms: int, date1904: bool) -> float:  # noqa: FBT001 - as Rust
    day, rest = divmod(ms, _DAY_MS)
    return _serial(float(day), date1904) + rest / 86_400_000.0


def _value_at(data: _Data, k: int, date1904: bool) -> V:  # noqa: FBT001 - as Rust
    v = data.values[k] if k < len(data.values) else None
    if v is None or data.kind == "Null":
        return None
    if data.kind == "Boolean":
        return bool(v)
    if data.kind in ("Int64", "Float64"):
        return float(_num(v))
    if data.kind == "String":
        return str(v)
    if data.kind == "Date":
        return _serial(float(_int(v)), date1904)
    if data.kind == "Datetime":
        return _ms_serial(_int(v), date1904)
    if data.kind == "Time":
        return _int(v) / 86_400e9
    return _int(v) / 86_400_000.0


def _num(v: object) -> float | int:
    if isinstance(v, int | float) and not isinstance(v, bool):
        return v
    raise TypeError(f"{v!r} is no number")  # pragma: no cover - the values of a column of its kind


def value_at(data: pl.Series, k: int, date1904: bool) -> V:  # noqa: FBT001 - as Rust
    """A value of a column as a calculation takes it."""
    return _value_at(_Data.of(data), k, date1904)


def _value_numbers(v: V) -> list[float]:
    return [v] if isinstance(v, float) else []


def _column_numbers(data: _Data) -> list[float]:
    if data.kind in ("Int64", "Float64"):
        return [float(_num(x)) for x in data.values if x is not None]
    return []


def _min(a: float, b: float) -> float:
    """`f64::min`: a NaN is passed over."""
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return min(a, b)


def _max(a: float, b: float) -> float:
    """`f64::max`: a NaN is passed over."""
    if math.isnan(a):
        return b
    if math.isnan(b):
        return a
    return max(a, b)


def _summary(numbers: Iterable[float]) -> Parts5:
    total, squares, count = 0.0, 0.0, 0
    least: float | None = None
    most: float | None = None
    for n in numbers:
        total += n
        squares += n * n
        count += 1
        least = n if least is None else _min(least, n)
        most = n if most is None else _max(most, n)
    return (total, float(count), least, most, squares)


def summary(parts: Iterable[pl.Series | V]) -> Parts5:
    """The sum, count, smallest, largest and sum of squares of the numbers among the parts of a range.

    What SUM, COUNT, MIN, MAX, AVERAGE and STDEV take from it. A part is a column or a single
    value; booleans and text do not count; of a column, only numbers do.
    """

    def numbers() -> Iterator[float]:
        for p in parts:
            yield from _column_numbers(_Data.of(p)) if isinstance(p, pl.Series) else _value_numbers(p)

    return _summary(numbers())


def _exponent(x: float) -> str:
    """Rust's `{:e}` of a finite number, its exponent written as Python writes it (`1.5e-07`)."""
    d = Decimal(rust_display(x)).normalize()
    sign, digits, _ = d.as_tuple()
    exp = d.adjusted()
    mantissa = str(digits[0]) + ("." + "".join(map(str, digits[1:])) if len(digits) > 1 else "")
    return f"{'-' if sign else ''}{mantissa}e{'-' if exp < 0 else '+'}{abs(exp):02}"


def number_text(x: float) -> str:
    """A number as Python writes it (`repr`): the text of a number in a column of text.

    Of two shortest spellings as near, Rust's (`rust_display`) is taken, as Rust writes it.
    """
    if x.is_integer() and abs(x) < 1e300:
        return f"{x:.0f}"
    shortest = rust_display(x)
    return shortest if -4 <= Decimal(shortest).adjusted() < 16 else _exponent(x)


def _frame_number_text(n: float) -> str:
    """`frame::number_text`: whole numbers without a fraction, others the shortest digits as Rust writes them."""
    if n.is_integer() and abs(n) < 9_007_199_254_740_992.0:
        return str(int(n))
    if not math.isfinite(n):
        return mixed_number_text(n)
    a = abs(n)
    return _exponent(n) if a >= 1e16 or a < 1e-4 else rust_display(n)


def _typed(number: list[float | None], dtype: str, date1904: bool) -> _Data:  # noqa: FBT001 - as Rust
    """Serial numbers as the dates, times or durations a workbook column shows.

    A Date column whose values have a time of day becomes a Datetime.
    """
    if dtype == "Time":
        # (`round` ties to even, as Rust's `round_ties_even`.)
        return _Data("Time", [None if n is None else round(n * 86_400e9) for n in number])
    if dtype == "Duration":
        return _Data("Duration", [None if n is None else round(n * 86_400_000.0) for n in number])

    def since_1970(x: float) -> float:
        days = math.floor(x)
        if date1904:
            return days - 24_107.0
        if days < 61.0:
            return days - 25_568.0
        return days - 25_569.0

    if dtype == "Date" and all(x == math.floor(x) for x in number if x is not None):
        return _Data("Date", [None if n is None else int(since_1970(n)) for n in number])
    return _Data(
        "Datetime",
        [
            None if x is None else int(since_1970(x) * 86_400_000.0 + round((x - math.floor(x)) * 86_400_000.0))
            for x in number
        ],
    )


def _result_data(out: pl.DataFrame, is_bool: bool, dtype: str | None, date1904: bool) -> _Data:  # noqa: FBT001 - as Rust
    for name in ("_r", "_rt"):
        if name not in out.columns:
            raise Unsupported(f"the plan gave no {name}")
    r, rt = out.get_column("_r"), out.get_column("_rt")
    number: list[float | None] = [
        x if isinstance(x, float) and math.isfinite(x) else None for x in r.cast(pl.Float64, strict=False).to_list()
    ]
    # An empty text is no value in a table (the cell looks empty).
    text: list[str | None] = [
        t if isinstance(t, str) and t else None for t in rt.cast(pl.String, strict=False).to_list()
    ]
    if is_bool:
        return _Data("Boolean", [None if x is None else x != 0.0 for x in number])
    no_text = all(t is None for t in text)
    if dtype in ("Date", "Datetime", "Time", "Duration") and no_text:
        return _typed(number, dtype, date1904)
    if not no_text:
        return _Data(
            "String",
            [t if t is not None else None if x is None else number_text(x) for t, x in zip(text, number, strict=True)],
        )
    present = [x for x in number if x is not None]
    if present and all(x.is_integer() and abs(x) < 9e15 for x in present):
        return _Data("Int64", [None if x is None else int(x) for x in number])
    return _Data("Float64", list(number))


def result_data(out: pl.DataFrame, is_bool: bool, dtype: str | None, date1904: bool) -> pl.Series:  # noqa: FBT001 - as Rust
    """A plan's values (`_r`, the numbers, and `_rt`, the text) as a column.

    Booleans, text where the formula gives text, else numbers (whole numbers as integers; an
    error is null), or dates, times and durations where `dtype` says the workbook shows them so.
    """
    return _result_data(out, is_bool, dtype, date1904).series("")


def _mixed_text(data: _Data, k: int) -> str | None:
    """A value of a column as it is in a column of mixed kinds, which is text (`frame::mixed_text`)."""
    v = data.values[k] if k < len(data.values) else None
    if v is None or data.kind == "Null":
        return None
    if data.kind == "Int64":
        return str(v)
    if data.kind == "Float64":
        return _frame_number_text(float(_num(v)))
    if data.kind == "Date":
        return moment_text(Moment("datetime", _int(v) * _DAY_MS), date_only=False)
    if data.kind == "Datetime":
        return moment_text(Moment("datetime", _int(v)), date_only=False)
    if data.kind == "Time":
        return moment_text(Moment("time", _int(v) // 1_000_000), date_only=False)
    if data.kind == "Duration":
        return moment_text(Moment("duration", _int(v)), date_only=False)
    if data.kind == "Boolean":
        return "true" if v else "false"
    return str(v)


_SAME = ("Boolean", "Int64", "Float64", "String", "Date", "Datetime", "Time", "Duration")


def _put(data: _Data, k: int, source: _Data, j: int) -> None:
    """Put the value `source[j]` into `data[k]`.

    Where the kinds differ the column becomes what holds both: numbers with fractions, else
    text (as a column of mixed kinds is in a frame).
    """
    if k >= len(data) or j >= len(source):
        return
    # A column without any value has no kind yet (it is stored as text).
    empty = data.kind == "Null" or (
        data.kind == "String" and source.kind != "String" and all(v is None for v in data.values)
    )
    if empty:
        data.kind, data.values = source.kind, [None] * len(data.values)
    if data.kind == "Null":
        return
    if data.kind == source.kind and data.kind in _SAME:
        data.values[k] = source.values[j]
        return
    if data.kind == "Float64" and source.kind == "Int64":
        b = source.values[j]
        data.values[k] = None if b is None else float(_num(b))
        return
    text = _mixed_text(source, j)
    if text is None:
        # Nothing: in whatever the column holds.
        _put(data, k, data.nulls_like(1), 0)
        return
    if data.kind == "Int64" and source.kind == "Float64":
        wider: list[object] = [None if x is None else float(_num(x)) for x in data.values]
        wider[k] = source.values[j]
        data.kind, data.values = "Float64", wider
        return
    texts: list[object] = (
        list(data.values) if data.kind == "String" else [_mixed_text(data, i) for i in range(len(data))]
    )
    texts[k] = text
    data.kind, data.values = "String", texts


# --- tables of inputs ----------------------------------------------------------------------


def _signature(t: pl.DataFrame) -> str:
    """The columns of a table and their kinds: tables with the same can be stacked."""
    kinds = {"Float64": "F", "Int64": "i", "String": "S", "Boolean": "b"}
    return "".join(
        f"{n}\x01{kinds.get(dtype_name(s), '?')}\x01" for n, s in zip(t.columns, t.get_columns(), strict=True)
    )


def _stacked(tables: Sequence[pl.DataFrame]) -> pl.DataFrame | None:
    """Tables of the same columns, one below the other.

    Made anew from the values, as Rust's `stacked` makes its vectors: Polars divides the rows of
    a frame put together from frames of one row otherwise in the last place differently.
    """
    first = tables[0]
    columns: list[pl.Series] = []
    for k, (name, dtype) in enumerate(first.schema.items()):
        values: list[object] = []
        for t in tables:
            if t.columns[k] != name or t.dtypes[k] != dtype:  # pragma: no cover - tables of one signature stack
                return None
            values.extend(t.to_series(k).to_list())
        columns.append(pl.Series(name, values, dtype=dtype))
    return pl.DataFrame(columns)


def _run(ex: Executor, plan: Plan, t: pl.DataFrame) -> pl.DataFrame | str:
    """`ex.run`: the table, or why there is none."""
    try:
        return ex(plan, t)
    except Exception as e:  # noqa: BLE001 - every failure of the executor is its Err
        return str(e)


def _walk(plan: Plan) -> Iterator[Expr]:
    seen: set[int] = set()
    stack: list[Expr] = [e for step in plan.steps for _, e in step] + [e for _, e in plan.outputs]
    while stack:
        e = stack.pop()
        if id(e) in seen:
            continue
        seen.add(id(e))
        yield e
        stack.extend(e.args)


def _is_series(e: Expr) -> bool:
    return e.kind == "lit" and isinstance(e.data, Lit) and e.data.kind == "series"


def _has_series(plan: Plan) -> bool:
    return any(_is_series(e) for e in _walk(plan))


_EACH_ROW = frozenset({
    "not_", "is_null", "is_not_null", "is_nan", "is_finite", "fill_null", "abs", "floor", "ceil", "sqrt", "exp", "log",
    "pow", "str.to_lowercase", "str.to_uppercase", "str.len_chars", "str.head", "str.tail", "str.slice",
    "str.contains", "str.replace_all", "str.strip_chars", "str.split", "str.find_literal", "str.extract",
    "list.first", "min_horizontal", "max_horizontal",
})  # fmt: skip


def _row_by_row(plan: Plan) -> bool:
    """Whether a plan works out every row from that row alone: rows of different cells can go through it together."""
    for e in _walk(plan):
        if _is_series(e):
            return False
        if e.kind == "fn" and isinstance(e.data, F) and e.data.name not in _EACH_ROW:
            return False
    return True


def _run_each(
    ex: Executor, jobs: list[tuple[Plan, pl.DataFrame]], rowwise: dict[int, bool]
) -> list[pl.DataFrame | str]:
    """Run plans on a table each; those with the same plan and the same columns go through it together."""
    out: list[pl.DataFrame | str | None] = [None] * len(jobs)
    batches: list[list[int]] = []
    batch_at: dict[tuple[int, str], int] = {}
    for i, (plan, t) in enumerate(jobs):
        pid = id(plan)
        if pid not in rowwise:
            rowwise[pid] = _row_by_row(plan)
        if t.height == 1 and rowwise[pid]:
            sig = (pid, _signature(t))
            if sig not in batch_at:
                batches.append([])
                batch_at[sig] = len(batches) - 1
            batches[batch_at[sig]].append(i)
        else:
            out[i] = _run(ex, plan, t)
    for batch in batches:
        plan = jobs[batch[0]][0]
        together = _together(ex, plan, [jobs[i][1] for i in batch])
        for k, i in enumerate(batch):
            out[i] = together.slice(k, 1) if together is not None else _run(ex, plan, jobs[i][1])
    return [o if o is not None else "not calculated" for o in out]


def _together(ex: Executor, plan: Plan, tables: list[pl.DataFrame]) -> pl.DataFrame | None:
    if len(tables) <= 1:
        return None
    every = _stacked(tables)
    if every is None:  # pragma: no cover - see `_stacked`
        return None
    got = _run(ex, plan, every)
    return got if isinstance(got, pl.DataFrame) and got.height == len(tables) else None


# --- notes read back -----------------------------------------------------------------------


def json_get(v: object, key: str | int) -> object:
    """`v[key]` of serde_json: Null where there is none."""
    if isinstance(key, str):
        if isinstance(v, dict):
            mapped: dict[str, object] = v  # pyright: ignore[reportUnknownVariableType]
            return mapped.get(key)
        return None
    items = json_list(v)
    return items[key] if items is not None and 0 <= key < len(items) else None


def json_str(v: object) -> str | None:
    return v if isinstance(v, str) else None


def json_list(v: object) -> list[object] | None:
    if isinstance(v, list):
        items: list[object] = v  # pyright: ignore[reportUnknownVariableType]
        return items
    return None


def json_u64(v: object) -> int | None:
    return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v < 2**64 else None


def _i64(v: object) -> int | None:
    return v if isinstance(v, int) and not isinstance(v, bool) and -(2**63) <= v < 2**63 else None


def _f64(v: object) -> float | None:
    return float(v) if isinstance(v, int | float) and not isinstance(v, bool) else None


def _bool(v: object) -> bool | None:
    return v if isinstance(v, bool) else None


def _wire_number(v: object) -> float | None:
    """A number as `plan_json` writes it."""
    if isinstance(v, str):
        return {"nan": math.nan, "inf": math.inf, "-inf": -math.inf}.get(v)
    return _f64(v)


def _function_of(name: str, p: list[object]) -> F | None:
    def b(k: int) -> bool | None:
        return _bool(json_get(p, k))

    def flag(x: bool) -> str:  # noqa: FBT001 - a value
        return "true" if x else "false"

    if name in _PLAIN:
        return F(name=name)
    if name in _FLAGGED:
        x = b(0)
        return None if x is None else F(name=name, params=f",{flag(x)}")
    if name == "replace_strict":
        default, d = b(0), json_get(p, 1)
        if default is None or len(p) < 2:
            return None
        if d is None:
            return F(name=name, params=f",{flag(default)},null")
        dtype = _dtype_of(json_str(d))
        return None if dtype is None else F(name=name, params=f',{flag(default)},"{dtype.value}"')
    if name == "search_sorted":
        side, descending = json_str(json_get(p, 0)), b(1)
        if side is None or descending is None:
            return None
        return F(name=name, params=f',"{"left" if side == "left" else "right"}",{flag(descending)}')
    if name == "str.extract":
        group = json_u64(json_get(p, 0))
        return None if group is None else F(name=name, params=f",{group}")
    return None


_PLAIN = frozenset({
    "not_", "is_null", "is_not_null", "is_nan", "is_finite", "fill_null", "abs", "floor", "ceil", "sqrt", "exp", "log",
    "pow", "sum", "min", "max", "product", "count", "first", "last", "reverse", "shift", "filter", "slice",
    "str.to_lowercase", "str.to_uppercase", "str.len_chars", "str.head", "str.tail", "str.slice", "str.strip_chars",
    "str.split", "str.find_literal", "list.first", "min_horizontal", "max_horizontal",
})  # fmt: skip
_FLAGGED = frozenset(
    {"any", "all", "cum_sum", "cum_prod", "cum_min", "cum_max", "gather", "get", "str.contains", "str.replace_all"}
)


def _dtype_of(name: str | None) -> DataType | None:
    return next((d for d in DataType if d.value == name), None)


def _op_of(name: str | None) -> Op | None:
    return next((o for o in Op if o.value == name), None)


def _series_of(name: str, kind: str, items: list[object]) -> Series | None:
    """A series of the wire: numbers and texts may be null, whole numbers may not."""
    if kind not in ("f64", "i64", "str", "bool"):
        return None
    values: list[float | int | str | bool | None] = []
    for v in items:
        x: float | int | str | bool | None
        if kind == "f64":
            x = _wire_number(v)
        elif kind == "i64":
            x = _i64(v)
        elif kind == "str":
            x = json_str(v)
        else:
            x = _bool(v)
        if x is None and (v is not None or kind == "i64"):
            return None
        values.append(x)
    return Series(
        name=name,
        kind="f64" if kind == "f64" else "i64" if kind == "i64" else "str" if kind == "str" else "bool",
        values=tuple(values),
    )


def _lit_of(a: list[object]) -> Lit | None:
    kind, v = json_str(json_get(a, 1)), json_get(a, 2)
    if kind == "null":
        return Lit(kind="null")
    if kind == "bool":
        x = _bool(v)
        return None if x is None else Lit(kind="bool", value=x)
    if kind in ("i32", "i64"):
        n = _i64(v)
        if n is None:
            return None
        return Lit(kind="i32", value=_wrap(n, 32, signed=True)) if kind == "i32" else Lit(kind="i64", value=n)
    if kind in ("u32", "u64"):
        n = json_u64(v)
        if n is None:
            return None
        return Lit(kind="u32", value=n % 2**32) if kind == "u32" else Lit(kind="u64", value=n)
    if kind == "f64":
        f = _wire_number(v)
        return None if f is None else Lit(kind="f64", value=f)
    if kind == "str":
        s = json_str(v)
        return None if s is None else Lit(kind="str", value=s)
    return None


def _wrap(n: int, bits: int, *, signed: bool) -> int:
    """`n as i32`: the low bits."""
    low: int = n % 2**bits
    return low - 2**bits if signed and low >= 2 ** (bits - 1) else low


def _node_of(n: object, done: list[Expr]) -> Expr | None:
    a = json_list(n)
    if a is None:
        return None

    def at(k: int) -> Expr | None:
        i = json_u64(json_get(a, k))
        return done[i] if i is not None and i < len(done) else None

    head = json_str(json_get(a, 0))
    if head == "col":
        name = json_str(json_get(a, 1))
        return None if name is None else Expr("col", name, ())
    if head == "lit":
        lit = _lit_of(a)
        return None if lit is None else Expr("lit", lit, ())
    if head == "series":
        name, kind, items = json_str(json_get(a, 1)), json_str(json_get(a, 2)), json_list(json_get(a, 3))
        if name is None or kind is None or items is None:
            return None
        s = _series_of(name, kind, items)
        return None if s is None else Expr("lit", Lit(kind="series", value=s), ())
    if head == "bin":
        x, op, y = at(2), _op_of(json_str(json_get(a, 1))), at(3)
        return None if x is None or op is None or y is None else Expr("bin", op, (x, y))
    if head == "when":
        c, x, y = at(1), at(2), at(3)
        return None if c is None or x is None or y is None else Expr("when", None, (c, x, y))
    if head == "cast":
        x, d = at(1), _dtype_of(json_str(json_get(a, 2)))
        return None if x is None or d is None else Expr("cast", d, (x,))
    if head == "fn":
        ks = json_list(json_get(a, 2))
        name = json_str(json_get(a, 1))
        if ks is None or name is None:
            return None
        args: list[Expr] = []
        for k in ks:
            i = json_u64(k)
            if i is None or i >= len(done):
                return None
            args.append(done[i])
        f = _function_of(name, a[3:])
        return None if f is None else Expr("fn", f, tuple(args))
    return None


def plan_from_value(v: object) -> Plan:
    """The plan of a JSON value as `plan_json` writes it; parts that are shared there are shared here."""
    nodes = json_list(json_get(v, "nodes"))
    if nodes is None:
        raise Unsupported("a plan has nodes")
    done: list[Expr] = []
    for k, n in enumerate(nodes):
        e = _node_of(n, done)
        if e is None:
            raise Unsupported(f"node {k} of the plan is not understood: {json_text(n)}")
        done.append(e)

    def named(x: object) -> tuple[str, Expr]:
        name = json_str(json_get(x, 0))
        if name is None:
            raise Unsupported("a named expression is [name, node]")
        i = json_u64(json_get(x, 1))
        if i is None or i >= len(done):
            raise Unsupported(f"{name}: no such node")
        return (name, done[i])

    steps_json = json_list(json_get(v, "steps"))
    if steps_json is None:
        raise Unsupported("a plan has steps")
    steps: list[tuple[tuple[str, Expr], ...]] = []
    for s in steps_json:
        items = json_list(s)
        if items is None:
            raise Unsupported("a step is a list")
        steps.append(tuple(named(x) for x in items))
    outputs_json = json_list(json_get(v, "outputs"))
    if outputs_json is None:
        raise Unsupported("a plan has outputs")
    broadcast = _bool(json_get(v, "broadcast"))
    return Plan(
        steps=tuple(steps),
        outputs=tuple(named(x) for x in outputs_json),
        broadcast=True if broadcast is None else broadcast,
    )


def plan_from_json(text: str) -> Plan:
    """The plan of the text `plan_json` writes."""
    try:
        v: object = json.loads(text)
    except json.JSONDecodeError as e:
        raise Unsupported(f"a plan is JSON: {e}") from None
    return plan_from_value(v)


def json_text(v: object) -> str:
    """serde_json's `Display` of a value read from a note."""
    return dumps(_json_value(v))


def _json_value(v: object) -> JsonValue:
    if v is None or isinstance(v, bool | int | float | str):
        return v
    items = json_list(v)
    if items is not None:
        return list(items)
    if isinstance(v, dict):
        mapped: dict[str, object] = v  # pyright: ignore[reportUnknownVariableType]
        return dict(mapped)
    raise TypeError(f"no JSON value: {v!r}")  # pragma: no cover - notes are JSON


@dataclass
class _Noted:
    plan: Plan
    inputs: list[Input]
    deps: list[Key]
    first_row: int
    rows: int
    is_bool: bool
    guards: list[str]


def _noted(v: object, plan: Plan, home: int, index: dict[str, int]) -> _Noted:
    """The mapped plan of a column or cell of a note; `plan` is its plan."""

    def key(x: object) -> Key:
        name = json_str(x)
        if name is not None:
            return (home, name)
        r, n = json_str(json_get(x, 0)), json_str(json_get(x, 1))
        if r is None or n is None:
            raise Unsupported("a column or cell is a name or [region, name]")
        k = index.get(r)
        if k is None:
            raise Unsupported(f"the region {_debug(r)} is not among the data")
        return (k, n)

    def scalar(x: object) -> Scalar:
        if isinstance(x, str) or json_list(x) is not None:
            return Named(key(x))
        t = json_list(json_get(x, "table"))
        if t is not None:
            region, column = key(json_get(x, "table"))
            row = json_u64(json_get(t, 2))
            if row is None:
                raise Unsupported("a cell of a table is [region, column, row]")
            return TableCell(region=region, column=column, row=row % 2**32, parse=json_get(x, "parse") is True)
        return Const(_v_of_json(json_get(x, "value")))

    inputs: list[Input] = []
    listed = json_list(json_get(v, "inputs"))
    if listed is None:
        raise Unsupported("a note has inputs")
    for i in listed:

        def name(i: object = i) -> str:
            n = json_str(json_get(i, "name"))
            if n is None:
                raise Unsupported("an input has a name")
            return n

        said = json_str(json_get(i, "as"))
        how = "number" if said is None else said
        if json_get(i, "column") is not None:
            c = key(json_get(i, "column"))
            sources: dict[str, ColumnSource] = {
                "number": Numbers(c), "empty": NoNumbers(column=c, text=False),
                "no number": NoNumbers(column=c, text=True), "text": Text(c), "parsed": Parsed(c),
            }  # fmt: skip
            source = sources.get(how)
            if source is None:
                raise Unsupported(f"a column as {_debug(how)} is not understood")
            inputs.append(InputColumn(name=name(), source=source))
        elif json_get(i, "own") is not None:
            inputs.append(InputOwn(name=name(), cell=scalar(json_get(i, "own")), text=how == "text"))
        elif json_get(i, "cell") is not None:
            inputs.append(InputCell(name=name(), cell=scalar(json_get(i, "cell")), text=how == "text"))
        elif json_get(i, "range") is not None:
            inputs.append(_range_input(i, index, scalar))
        else:
            raise Unsupported(f"an input of a note is not understood: {json_text(i)}")
    # What it reads: the columns and cells of its inputs.
    deps: list[Key] = []
    for i in inputs:
        if isinstance(i, InputColumn):
            s = i.source
            deps.append(s.column if isinstance(s, NoNumbers) else s.key)
        elif isinstance(i, InputOwn | InputCell):
            _scalar_deps(i.cell, deps)
        elif isinstance(i.source, Columns):
            deps.extend((i.source.region, n) for n in i.source.names)
        elif isinstance(i.source, Cells):
            for one in i.source.cells:
                _scalar_deps(one, deps)
    first_row = json_u64(json_get(v, "first_row"))
    rows = json_u64(json_get(v, "rows"))
    is_bool = _bool(json_get(v, "bool"))
    return _Noted(
        plan=plan, inputs=inputs, deps=deps, first_row=1 if first_row is None else first_row % 2**32,
        rows=1 if rows is None else rows, is_bool=bool(is_bool),
        guards=[g for g in json_list(json_get(v, "guards")) or [] if isinstance(g, str)],
    )  # fmt: skip


def _range_input(i: object, index: dict[str, int], scalar: Callable[[object], Scalar]) -> InputRange:
    r = json_get(i, "range")
    columns = json_list(json_get(r, "columns"))
    cells = json_list(json_get(r, "cells"))
    source: RangeSource
    if columns is not None:
        region = json_str(json_get(columns, 0))
        names = json_list(json_get(columns, 1))
        if region is None or names is None:
            raise Unsupported("columns are [region, [names]]")
        k = index.get(region)
        if k is None:
            raise Unsupported(f"the region {_debug(region)} is not among the data")
        source = Columns(region=k, names=tuple(n for n in names if isinstance(n, str)))
    elif cells is not None:
        source = Cells(tuple(scalar(s) for s in cells))
    else:
        s = json_list(json_get(r, "summary"))
        if s is None or len(s) != 5:
            raise Unsupported("a range is columns, cells or a summary")
        f = [_f64(x) for x in s]
        source = Summary((f[0], f[1], f[2], f[3], f[4]))
    parts_json = json_list(json_get(i, "parts"))
    if parts_json is None:
        raise Unsupported("a range has parts")
    parts: list[tuple[int, str]] = []
    for p in parts_json:
        k, n = json_u64(json_get(p, 0)), json_str(json_get(p, 1))
        if k is not None and n is not None and k < 5:
            parts.append((k, n))
    return InputRange(index=0, source=source, parts=tuple(parts))


def _scalar_deps(s: Scalar, deps: list[Key]) -> None:
    if isinstance(s, Named):
        deps.append(s.key)
    elif isinstance(s, TableCell):
        deps.append((s.region, s.column))


def _debug(s: str) -> str:
    """Rust's `{:?}` of a text."""
    return debug(s)


# --- recalculation -------------------------------------------------------------------------


@dataclass
class Recalculation:
    """What `recalculate` did.

    Not frozen: as in Rust, the callers (`_tables`, `_relations`) add to its lists.
    """

    #: Calculated again: (region, column or cell). A row of a column with a formula of its own
    #: is named `column (row n)`, n counted from 1 in the data.
    done: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])
    #: Left with the values they had: (region, column or cell, formula, why).
    kept: list[tuple[str, str, str, str]] = field(default_factory=list[tuple[str, str, str, str]])
    #: Calculated again, but from something that was left as it was (directly, or through what
    #: it reads): (region, column or cell, what was left).
    from_kept: list[tuple[str, str, str]] = field(default_factory=list[tuple[str, str, str]])
    #: Calculated, but for some rows the plan is not right for: they keep their values.
    #: (region, column, how many rows, why).
    partly: list[tuple[str, str, int, str]] = field(default_factory=list[tuple[str, str, int, str]])


#: A plan as a note has it, or why there is none.
_MaybeNoted = _Noted | str


@dataclass
class _Exc:
    """A row of a column with a formula of its own, or a plain value (`mapped` is None)."""

    #: Of the data, 0-based.
    row: int
    formula: str
    #: What the row's value is where the column is text of mixed kinds (a date).
    dtype: str | None
    mapped: _MaybeNoted | None


@dataclass
class _Item:
    """One calculated column or cell of the notes."""

    key: Key
    formula: str
    dtype: str | None
    #: The mapped plan, or why there is none; None: a column of values (with exceptions).
    mapped: _MaybeNoted | None
    #: Of a column that is worked out row by row: the rows it had when the note was made.
    rows: int | None
    #: The rows of a column that are worked out one by one, or keep their value. Top to bottom.
    exceptions: list[_Exc]

    def plans(self) -> list[_Noted]:
        """Every plan of the item: its own and those of its exceptions."""
        every = [self.mapped, *(e.mapped for e in self.exceptions)]
        return [m for m in every if isinstance(m, _Noted)]


class _Frame:
    """A frame as the engine's `Frame` while notes run: columns by name, in order."""

    def __init__(self, df: pl.DataFrame) -> None:
        self.df = df
        self.height = df.height
        self.columns: dict[str, _Data] = {}
        self.changed: list[str] = []

    def column(self, name: str) -> _Data | None:
        got = self.columns.get(name)
        if got is None and name in self.df.columns:
            got = self.columns[name] = _Data.of(self.df.get_column(name))
        return got

    def set(self, name: str, data: _Data) -> None:
        self.columns[name] = data
        if name not in self.changed:
            self.changed.append(name)

    def frame(self) -> pl.DataFrame:
        if not self.changed:
            return self.df
        return self.df.with_columns([self.columns[n].series(n) for n in self.changed])


@dataclass
class _Stale:
    """What was left as it was, or calculated from that: whole columns and cells, and single rows of columns."""

    whole: dict[Key, str] = field(default_factory=dict[Key, str])
    rows: dict[Key, dict[int, str]] = field(default_factory=dict[Key, dict[int, str]])

    def any(self, key: Key) -> str | None:
        got = self.whole.get(key)
        if got is not None:
            return got
        rows = self.rows.get(key)
        return next(iter(rows.values()), None) if rows else None

    def scalar(self, s: Scalar) -> str | None:
        if isinstance(s, Named):
            return self.any(s.key)
        if isinstance(s, TableCell):
            key = (s.region, s.column)
            got = self.whole.get(key)
            return got if got is not None else self.rows.get(key, {}).get(s.row)
        return None

    def read_by(self, m: _Noted) -> str | None:
        """What a plan reads that is stale."""
        for i in m.inputs:
            got: str | None = None
            if isinstance(i, InputColumn):
                s = i.source
                got = self.any(s.column if isinstance(s, NoNumbers) else s.key)
            elif isinstance(i, InputOwn | InputCell):
                got = self.scalar(i.cell)
            elif isinstance(i.source, Columns):
                region = i.source.region
                got = next((w for n in i.source.names if (w := self.any((region, n))) is not None), None)
            elif isinstance(i.source, Cells):
                got = next((w for s in i.source.cells if (w := self.scalar(s)) is not None), None)
            if got is not None:
                return got
        return None

    def row(self, key: Key, row: int, what: str) -> None:
        self.rows.setdefault(key, {}).setdefault(row, what)


_NUMBER_KINDS = ("Int64", "Float64", "Boolean", "Null", "Date", "Datetime", "Time", "Duration")


@dataclass
class _World:
    """The data of the regions while their notes are run."""

    names: list[str]
    single: list[bool]
    frames: list[_Frame]
    #: The values of single cells calculated in this run, before they are typed.
    fresh: dict[Key, V]
    date1904: bool

    def column(self, key: Key) -> _Data:
        k, name = key
        got = self.frames[k].column(name)
        if got is None:
            raise Unsupported(f"{self.names[k]} has no column {_debug(name)} any more")
        return got

    def scalar(self, s: Scalar) -> V:
        if isinstance(s, Named):
            if s.key in self.fresh:
                return self.fresh[s.key]
            # An empty cell counts as 0.
            v = _value_at(self.column(s.key), 0, self.date1904)
            return 0.0 if v is None else v
        if isinstance(s, TableCell):
            data = self.column((s.region, s.column))
            if s.row >= len(data):
                raise Unsupported(f"{self.names[s.region]}[{s.column}] has no row {s.row + 1} any more")
            v = _value_at(data, s.row, self.date1904)
            if isinstance(v, str) and s.parse:
                # The text of a number, or of a date as a frame writes it.
                x = _parse_f64(v)
                if x is None:
                    ms = parse_datetime(v)
                    x = None if ms is None else _ms_serial(ms, self.date1904)
                return v if x is None else x
            return v
        if isinstance(s, Const):
            return s.value
        # (A note keeps the value of such a cell: only a mapping made here has one.)
        raise Unsupported("a cell of the workbook that is not in the data")  # pragma: no cover

    def table(self, key: Key, m: _Noted) -> pl.DataFrame:
        """The input table of an item, or why its plan does not hold for the data."""
        return self.table_of(1 if self.single[key[0]] else self.frames[key[0]].height, m)

    def table_of(self, n: int, m: _Noted) -> pl.DataFrame:
        """The input table of a plan for `n` rows."""
        if n != m.rows and _has_series(m.plan):
            raise Unsupported(f"it was translated for {m.rows} rows, there are {n}")
        series = [pl.Series(ROW, [m.first_row + k for k in range(n)], dtype=pl.Int64)]

        def what(key: Key) -> str:
            return f"{self.names[key[0]]}[{key[1]}]"

        def numbers(name: str, values: list[float | None]) -> None:
            series.append(pl.Series(name, values, dtype=pl.Float64))

        def texts(name: str, values: list[str | None]) -> None:
            series.append(pl.Series(name, values, dtype=pl.String))

        for i in m.inputs:
            if isinstance(i, InputColumn):
                s = i.source
                if isinstance(s, Numbers) or (isinstance(s, NoNumbers) and not s.text):
                    c = s.key if isinstance(s, Numbers) else s.column
                    data = self.column(c)
                    if data.kind not in _NUMBER_KINDS:
                        raise Unsupported(f"{what(c)} held numbers and holds {data.kind} now")
                    if isinstance(s, Numbers):
                        # As Excel counts them: days since 1900, the time of day as a fraction.
                        numbers(i.name, [v_num(_value_at(data, k, self.date1904)) for k in range(len(data))])
                    else:
                        numbers(i.name, [None] * n)
                elif isinstance(s, NoNumbers):
                    data = self.column(s.column)
                    if data.kind != "String":
                        raise Unsupported(f"{what(s.column)} held text and holds {data.kind} now")
                    numbers(i.name, [None] * n)
                else:
                    data = self.column(s.key)
                    if data.kind != "String":
                        raise Unsupported(f"{what(s.key)} held text and holds {data.kind} now")
                    if isinstance(s, Text):
                        texts(i.name, [None if t is None else str(t) for t in data.values])
                    else:
                        numbers(
                            i.name,
                            [
                                None if t is None else text_as_number(str(t), date1904=self.date1904)
                                for t in data.values
                            ],
                        )
            elif isinstance(i, InputOwn):
                v = self.scalar(i.cell)
                if i.text:
                    texts(i.name, [v_text(v)] * n)
                else:
                    numbers(i.name, [v_num(v)] * n)
            elif isinstance(i, InputCell):
                v = self.scalar(i.cell)
                if i.text:
                    if not _v_is_text(v):
                        raise Unsupported("a cell it reads held text and holds a number now")
                    # A text cell without a value holds the empty text (a formula's "").
                    value = v_text(v) or ""
                    if not text_reads_plainly(value, date1904=self.date1904):
                        raise Unsupported(
                            f"a text it reads ({_debug(value)}) is a number to Excel, which the plan does not see"
                        )
                    texts(i.name, [value] * n)
                else:
                    x = v_num(v)
                    if x is None:
                        raise Unsupported("a cell it reads held a number and holds none now")
                    numbers(i.name, [x] * n)
            else:
                summed = self._summed(i.source)
                for k, name in i.parts:
                    numbers(name, [summed[k]] * n)
        try:
            return pl.DataFrame(series)
        except pl.exceptions.ShapeError as e:
            # (Rust's table takes columns of any length; its executor then refuses it.)
            raise Unsupported(str(e).split("\n", 1)[0]) from None

    def _summed(self, source: RangeSource) -> Parts5:
        if isinstance(source, Columns):
            columns = [self.column((source.region, c)) for c in source.names]
            return _summary(x for c in columns for x in _column_numbers(c))
        if isinstance(source, Cells):
            # A boolean is no number of a range.
            values = [self.scalar(s) for s in source.cells]
            return _summary(x for v in values for x in _value_numbers(v))
        if isinstance(source, Summary):  # pragma: no branch - a note keeps the summary of such a range
            return source.summary
        raise Unsupported("a range of the workbook that is not in the data")  # pragma: no cover - same


def _parse_f64(t: str) -> float | None:
    """Rust's `str::parse::<f64>`."""
    return parse_f64(t)


def recalculate(ex: Executor, notes: Sequence[object], frames: list[pl.DataFrame]) -> Recalculation:
    """Calculate the data of regions again from their notes (see `_store` for the form of a note).

    Every column and cell that has a plan, in the order of what reads what. `frames` are the
    regions' data in the order of `notes`; they are changed in place. What has no plan, or
    whose plan does not hold for the data any more, keeps the values it has.
    """
    with _calc.deep():  # a long chain of operators is walked one frame per operator
        return _recalculate(ex, notes, frames)


def _recalculate(ex: Executor, notes: Sequence[object], frames: list[pl.DataFrame]) -> Recalculation:
    if len(notes) != len(frames):
        raise _backend.StoreError("one note for every frame")
    names = [json_str(json_get(n, "region")) or "" for n in notes]
    index = {n: k for k, n in enumerate(names)}
    single = [json_get(n, "kind") == "cells" for n in notes]
    items = _items(notes, index)
    world = _World(
        names=list(names), single=single, frames=[_Frame(f) for f in frames], fresh={},
        date1904=any(json_get(n, "date1904") is True for n in notes),
    )  # fmt: skip
    report = Recalculation()
    partly: list[tuple[str, str, int, str]] = []
    # In the order of dependence, round by round: what reads nothing that is still to come.
    # What is left over at the end reads itself in a circle.
    place = {item.key: i for i, item in enumerate(items)}
    readers: list[list[int]] = [[] for _ in items]
    waiting = [0] * len(items)
    for i, item in enumerate(items):
        reads = sorted({j for m in item.plans() for d in m.deps if (j := place.get(d)) is not None and j != i})
        waiting[i] = len(reads)
        for j in reads:
            readers[j].append(i)
    # What was left as it was, and what was calculated from it: each with what was left.
    kept = _Stale()
    rowwise: dict[int, bool] = {}
    ready = [i for i in range(len(items)) if waiting[i] == 0]
    while ready:
        outs = _outputs(ex, items, ready, world, rowwise)
        for i in ready:
            _settle(ex, items[i], outs.pop(i, None), world, kept, report, partly, rowwise)
        following: list[int] = []
        for i in ready:
            for r in readers[i]:
                waiting[r] -= 1
                if waiting[r] == 0:
                    following.append(r)
        ready = sorted(following)
    for i, item in enumerate(items):
        if waiting[i] > 0:
            report.kept.append((names[item.key[0]], item.key[1], item.formula, "on a circular reference"))
    report.partly = partly
    for k, f in enumerate(world.frames):
        frames[k] = f.frame()
    return report


def _items(notes: Sequence[object], index: dict[str, int]) -> list[_Item]:
    items: list[_Item] = []
    shared: dict[tuple[int, int], Plan] = {}
    for k, note in enumerate(notes):
        # The mapped plan of a column, a cell or an exception: the plan is in it, or one of the
        # note's `plans` by its number.
        def mapped(c: object, k: int = k, note: object = note) -> _MaybeNoted:
            p = json_get(c, "plan")
            try:
                if p is None:
                    return json_str(json_get(c, "why")) or "no plan"
                if isinstance(p, int | float) and not isinstance(p, bool):
                    n = json_u64(p)
                    n = 2**64 - 1 if n is None else n
                    plan = shared.get((k, n))
                    if plan is None:
                        found = json_get(json_get(note, "plans"), n) if n < 2**63 else None
                        if found is None:
                            return f"the note has no plan {n}"
                        plan = shared[(k, n)] = plan_from_value(found)
                else:
                    plan = plan_from_value(p)
                return _noted(c, plan, k, index)
            except Unsupported as why:
                return why.why

        for c in json_list(json_get(note, "columns")) or []:
            name = json_str(json_get(c, "name"))
            if name is None:
                continue
            formula = json_str(json_get(c, "formula"))
            exceptions: list[_Exc] = []
            for e in json_list(json_get(c, "exceptions")) or []:
                row = json_u64(json_get(e, "row"))
                if row is None:
                    continue
                own = json_str(json_get(e, "formula"))
                exceptions.append(
                    _Exc(
                        row=row,
                        formula=own or "",
                        dtype=json_str(json_get(e, "dtype")),
                        mapped=None if own is None else mapped(e),
                    )
                )
            # A column worked out row by row: its rows are as rows of their own.
            each = json_list(json_get(c, "each"))
            for e in each or []:
                row = json_u64(json_get(e, "row"))
                if row is None:
                    continue
                exceptions.append(
                    _Exc(row=row, formula=formula or "", dtype=json_str(json_get(e, "dtype")), mapped=mapped(e))
                )
            exceptions.sort(key=lambda e: e.row)
            if formula is None and all(e.mapped is None for e in exceptions):
                continue
            main = None if each is not None or formula is None else mapped(c)
            rows = None if each is None else json_u64(json_get(c, "rows")) or 0
            items.append(
                _Item(
                    key=(k, name),
                    formula=formula or "",
                    dtype=json_str(json_get(c, "dtype")),
                    mapped=main,
                    rows=rows,
                    exceptions=exceptions,
                )
            )
    return items


def _outputs(
    ex: Executor, items: list[_Item], ready: list[int], world: _World, rowwise: dict[int, bool]
) -> dict[int, pl.DataFrame | str]:
    """The plans' results: single cells with the same plan go through it together, one row each."""
    outs: dict[int, pl.DataFrame | str] = {}
    batches: list[list[tuple[int, pl.DataFrame]]] = []
    batch_at: dict[tuple[int, str], int] = {}
    for i in ready:
        item = items[i]
        m = item.mapped
        if m is None:
            continue
        if isinstance(m, str):
            outs[i] = m
            continue
        try:
            t = world.table(item.key, m)
        except Unsupported as e:
            outs[i] = e.why
            continue
        pid = id(m.plan)
        if world.single[item.key[0]]:
            if pid not in rowwise:
                rowwise[pid] = _row_by_row(m.plan)
            if rowwise[pid]:
                sig = (pid, _signature(t))
                if sig not in batch_at:
                    batches.append([])
                    batch_at[sig] = len(batches) - 1
                batches[batch_at[sig]].append((i, t))
                continue
        outs[i] = _run(ex, m.plan, t)
    for batch in batches:
        # Without a plan the rows of the batch stay not calculated.
        plans = items[batch[0][0]].plans()
        if not plans:  # pragma: no cover - a batch is of items with a plan
            continue
        plan = plans[0].plan
        together = _together(ex, plan, [t for _, t in batch])
        for k, (i, t) in enumerate(batch):
            outs[i] = together.slice(k, 1) if together is not None else _run(ex, plan, t)
    return outs


def _settle(  # noqa: PLR0913, PLR0917 - the body of Rust's loop, with what it works on
    ex: Executor,
    item: _Item,
    out: pl.DataFrame | str | None,
    world: _World,
    kept: _Stale,
    report: Recalculation,
    partly: list[tuple[str, str, int, str]],
    rowwise: dict[int, bool],
) -> None:
    """Put an item's results into its frame, and say what was done."""
    region, name = world.names[item.key[0]], item.key[1]
    is_single = world.single[item.key[0]]
    whole = f"{region}: {name}" if is_single else f"{region}[{name}]"
    frame = world.frames[item.key[0]]
    # What the column held: for the rows that keep their value.
    old: _Data | None = None
    if item.exceptions:
        got = frame.column(name)
        old = None if got is None else _Data(got.kind, list(got.values))
    main_done = False
    if item.mapped is not None:
        why = _main(item, out if out is not None else "not calculated", world, kept, partly, whole)
        if why is None:
            main_done = True
            if isinstance(item.mapped, _Noted):  # pragma: no branch - what is done has a plan
                what = kept.read_by(item.mapped)
                if what is not None:
                    report.from_kept.append((region, name, what))
                    kept.whole[item.key] = what
            report.done.append((region, name))
        else:
            kept.whole[item.key] = whole
            report.kept.append((region, name, item.formula, why))
    if not item.exceptions:
        return
    _exceptions(ex, item, world, kept, report, rowwise, old, main_done=main_done, whole=whole)


def _main(  # noqa: PLR0913, PLR0917 - the closure of Rust, with what it closes over
    item: _Item,
    out: pl.DataFrame | str,
    world: _World,
    kept: _Stale,
    partly: list[tuple[str, str, int, str]],
    whole: str,
) -> str | None:
    """The main plan's result into the frame; why not, if it is not."""
    if isinstance(out, str):
        return out
    m = item.mapped
    if not isinstance(m, _Noted):  # pragma: no cover - an item without a plan has its reason as its output
        return m or "no plan"
    region, name = world.names[item.key[0]], item.key[1]
    is_single = world.single[item.key[0]]
    # Rows the plan does not hold for keep the values they have (the workbook's, where there is
    # one); the others are calculated. A single value it does not hold for is not calculated.
    held: list[int] = []
    held_why = ""
    for g, why in enumerate(m.guards):
        mark = f"_g{g}"
        if mark not in out.columns:
            continue
        marks = out.get_column(mark).cast(pl.Boolean, strict=False).to_list()
        rows = [k for k, x in enumerate(marks) if x is True]
        if rows:
            if is_single:
                return f"{why} (row {rows[0] + 1} and {len(rows) - 1} more)"
            if not held_why:
                held_why = why
            held.extend(rows)
    held = sorted(set(held))
    try:
        data = _result_data(out, m.is_bool, None if is_single else item.dtype, world.date1904)
        if is_single:
            world.fresh[item.key] = _value_at(data, 0, world.date1904)
            # A cell the workbook shows as a date is one in the data.
            data = _result_data(out, m.is_bool, item.dtype, world.date1904)
    except Unsupported as e:
        return e.why
    frame = world.frames[item.key[0]]
    if len(data) != frame.height:
        return f"the plan gave {len(data)} values for {frame.height} rows"
    if held:
        before = frame.column(name)
        if before is not None:
            for k in held:
                _put(data, k, before, k)
    frame.set(name, data)
    if held:
        for k in held:
            kept.row(item.key, k, f"{whole}, row {k + 1}")
        partly.append((region, name, len(held), f"{held_why} (row {held[0] + 1} and {len(held) - 1} more)"))
    return None


def _exceptions(  # noqa: PLR0913, PLR0917 - the rest of Rust's loop, with what it works on
    ex: Executor,
    item: _Item,
    world: _World,
    kept: _Stale,
    report: Recalculation,
    rowwise: dict[int, bool],
    old: _Data | None,
    *,
    main_done: bool,
    whole: str,
) -> None:
    """The exceptions of the column, into the column as it is now.

    A plain value is the one the row had; a formula of its own is worked out, first those that
    do not read the column itself (together), then the others top to bottom.
    """
    region, name = world.names[item.key[0]], item.key[1]
    frame = world.frames[item.key[0]]
    height = frame.height
    if item.rows is not None and item.rows < height:
        for row in range(item.rows, height):
            kept.row(item.key, row, f"{whole}, row {row + 1}")
        report.kept.append((
            region, f"{name} (rows {item.rows + 1} to {height})", item.formula,
            "the column is worked out row by row, and these rows are new",
        ))  # fmt: skip

    def into(row: int, source: _Data, j: int) -> None:
        c = frame.column(name)
        if c is not None:
            _put(c, row, source, j)
            frame.set(name, c)

    if main_done and old is not None:
        for e in item.exceptions:
            if e.mapped is None and e.row < height:
                into(e.row, old, e.row)

    def reads_itself(e: _Exc) -> bool:
        return isinstance(e.mapped, _Noted) and item.key in e.mapped.deps

    calculated = [e for e in item.exceptions if e.mapped is not None and e.row < height]
    after = [e for e in calculated if reads_itself(e)]
    free = [e for e in calculated if not reads_itself(e)]
    results: list[tuple[_Exc, pl.DataFrame | str]] = []
    jobs: list[tuple[Plan, pl.DataFrame]] = []
    job_of: list[_Exc] = []
    for e in free:
        got = _job(e, world)
        if isinstance(got, str):
            results.append((e, got))
        else:
            jobs.append(got)
            job_of.append(e)
    results.extend(zip(job_of, _run_each(ex, jobs, rowwise), strict=True))
    results.sort(key=lambda r: r[0].row)
    pending = iter(after)
    while True:
        for e, out in results:
            at = f"{name} (row {e.row + 1})"
            m = e.mapped if isinstance(e.mapped, _Noted) else None
            outcome: _Data | str
            if isinstance(out, str):
                outcome = out
            else:
                try:
                    outcome = _result_data(
                        out, m is not None and m.is_bool, e.dtype if e.dtype is not None else item.dtype, world.date1904
                    )
                except Unsupported as x:
                    outcome = x.why
            if isinstance(outcome, _Data):
                into(e.row, outcome, 0)
                what = None if m is None else kept.read_by(m)
                if what is not None:
                    report.from_kept.append((region, at, what))
                    kept.row(item.key, e.row, what)
                report.done.append((region, at))
            else:
                # The row keeps the value it had.
                if main_done and old is not None:
                    into(e.row, old, e.row)
                kept.row(item.key, e.row, f"{whole}, row {e.row + 1}")
                report.kept.append((region, at, e.formula, outcome))
        results = []
        following = next(pending, None)
        if following is None:
            break
        got = _job(following, world)
        results.append((following, got if isinstance(got, str) else _run(ex, got[0], got[1])))
    # Rows of another kind made the column text: where they are all booleans now (the column
    # held numbers for them before), it is a column of booleans.
    c = frame.column(name)
    if c is not None and c.kind == "String" and not (old is not None and old.kind == "String"):
        present = [t for t in c.values if t is not None]
        if present and all(t in ("true", "false") for t in present):
            frame.set(name, _Data("Boolean", [None if t is None else t == "true" for t in c.values]))


def _job(e: _Exc, world: _World) -> tuple[Plan, pl.DataFrame] | str:
    """The plan of an exception and its input table, or why there is none."""
    if e.mapped is None:  # pragma: no cover - only exceptions with a formula are worked out
        return "no formula"
    if isinstance(e.mapped, str):
        return e.mapped
    try:
        return (e.mapped.plan, world.table_of(1, e.mapped))
    except Unsupported as x:
        return x.why
