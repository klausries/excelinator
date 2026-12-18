# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# ruff: noqa: E501, FBT003 - tables of cases, one to a line; flags given as Rust's functions take them
"""`xlframes.store._plans.Mapper` on the workbooks of `golden/notes.json`: what each place of a workbook is in the data."""

from __future__ import annotations

import base64
import io
import json
import pathlib
from dataclasses import replace

import openpyxl
import pytest
from openpyxl.worksheet.table import Table
from typing_extensions import override

from xlframes.engine import _calc, run
from xlframes.engine._core import Run, Unsupported
from xlframes.engine._ir import Plan
from xlframes.formula import Ref, RefKind
from xlframes.frame._typed import Area
from xlframes.regions import Region, regions
from xlframes.store import _notes, _plans
from xlframes.store._backend import StoreError
from xlframes.store._plans import (
    Cells,
    Columns,
    Const,
    InputCell,
    InputColumn,
    InputOwn,
    InputRange,
    Mapped,
    Mapper,
    Named,
    NoNumbers,
    Numbers,
    Parsed,
    SheetCell,
    SheetRange,
    Summary,
    TableCell,
    Text,
    reads_column,
    resolve_formula,
)
from xlframes.xlsx import Book, read_book

GOLDEN = {
    c["name"]: c
    for c in json.loads((pathlib.Path(__file__).parent / "golden" / "notes.json").read_text(encoding="utf-8"))
}


def get(v: object, *path: str | int) -> object:
    """A part of a JSON value: None where there is none."""
    for p in path:
        v = _plans.json_get(v, p)
    return v


def golden(name: str) -> Book:
    return read_book(base64.b64decode(GOLDEN[name]["xlsx"]))


def mapper(book: Book, found: list[Region] | None = None, *, ex: bool = True) -> Mapper:
    found = regions(book) if found is None else found
    return Mapper.new(book, found, _plans.Context.new(book, found), run if ex else None)


def why(f: object) -> str:
    assert callable(f)
    with pytest.raises((Unsupported, StoreError)) as e:
        f()
    return e.value.why if isinstance(e.value, Unsupported) else str(e.value)


def test_what_is_not_mapped() -> None:
    book = golden("orders")
    m = mapper(book)
    orders, cells = 0, 1
    assert why(lambda: m.map(cells, "Nothing")) == "no such cell"
    assert why(lambda: m.map(cells, "Twice")) == "no formula"
    assert why(lambda: m.map(orders, "nothing")) == "no such column"
    assert why(lambda: m.map(orders, "qty")) == "no formula"
    assert why(lambda: m.map_row(orders, "nothing", 1, True)) == "no such column"
    assert why(lambda: m.map_row(orders, "qty", 1, True)) == "no formula"
    found = regions(book)
    a = found[orders].area
    found[orders] = found[orders].model_copy(
        update={"area": Area(a.sheet, a.first_row, a.first_col, a.first_row, a.last_col)}
    )
    headed = mapper(book, found)
    assert why(lambda: headed.map(orders, "amount")) == "no rows"
    assert why(lambda: headed.map_row(orders, "amount", 1, True)) == "no rows"
    assert why(lambda: mapper(book, ex=False).map(orders, "amount")) == "no engine to translate with"


def test_columns_of_a_table() -> None:
    book = golden("orders")
    m = mapper(book)
    deps: list[_plans.Key] = []
    assert why(lambda: m.column_of(0, 20, (1, 3), False, deps)) == "U is not a column of a table over these rows"
    assert m.column_of(0, 6, (1, 3), False, deps) == NoNumbers(column=(0, "empty"), text=False)
    assert m.column_of(0, 4, (1, 3), False, deps) == NoNumbers(column=(0, "label"), text=True)
    assert why(lambda: m.column_of(0, 5, (1, 3), False, deps)) == "the column mixed holds numbers and text"
    assert m.column_of(0, 4, (1, 3), True, deps) == Text((0, "label"))
    assert m.column_of(0, 3, (1, 3), False, deps) == Numbers((0, "when"))
    assert (
        why(lambda: m.column_of(0, 0, (1, 3), True, deps)) == "the column qty holds text but is not text in its frame"
    )
    assert deps == []
    found = regions(book)
    columns = tuple(c.model_copy(update={"dtype": "Huh"}) if c.name == "qty" else c for c in found[0].columns)
    found[0] = found[0].model_copy(update={"columns": columns})
    assert why(lambda: mapper(book, found).column_of(0, 0, (1, 3), False, [])) == "the column qty is of the type Huh"


def test_ranges() -> None:
    book = golden("orders")
    m = mapper(book)
    deps: list[_plans.Key] = []
    assert m.range_of((0, 2, 4, 1, 2), deps) == Columns(region=0, names=("qty", "price"))
    assert why(lambda: m.range_of((0, 2, 4, 4, 4), deps)) == "the column when is of the type Date"
    assert why(lambda: m.range_of((0, 2, 4, 6, 6), deps)) == "the column mixed holds numbers and text"
    assert isinstance(m.range_of((0, 2, 4, 1, 13), deps), Cells)
    assert why(lambda: m.range_of((0, 1, 300, 1, 2), deps)) == "a large range over part of a table"
    assert why(lambda: m.range_of((0, 1, 500, 12, 13), deps)) == "a large range that holds named cells"
    assert m.range_of((0, 1, 500, 27, 27), deps) == SheetRange(sheet=0, r1=1, r2=500, c1=27, c2=27)
    assert (0, "amount") in deps


def test_where_single_values_are() -> None:
    book = golden("orders")
    m = mapper(book)
    deps: list[_plans.Key] = []
    assert m.scalar_of(0, 1, 12, deps) == Named((1, "Name1"))
    assert m.scalar_of(0, 1, 0, deps) == TableCell(region=0, column="qty", row=0, parse=False)
    assert m.scalar_of(0, 1, 5, deps) == SheetCell(sheet=0, row=1, col=5)
    assert m.scalar_of(0, 2, 5, deps) == TableCell(region=0, column="mixed", row=1, parse=False)
    assert m.scalar_of(0, 1, 20, deps) == SheetCell(sheet=0, row=1, col=20)
    assert m.scalar_of(0, 9, 0, deps) == SheetCell(sheet=0, row=9, col=0)
    m.mixed = True
    assert m.scalar_of(0, 1, 5, deps) == TableCell(region=0, column="mixed", row=0, parse=True)
    assert [m.sheet_value(0, r, 25) for r in (1, 2, 3, 4, 99)] == [4.0, True, "t", None, None]


def test_a_mapping_as_a_note() -> None:
    book = golden("orders")
    m = mapper(book)
    inputs = (
        InputColumn(name="a", source=Numbers((0, "qty"))), InputColumn(name="b", source=NoNumbers(column=(0, "empty"), text=False)),
        InputColumn(name="c", source=NoNumbers(column=(0, "label"), text=True)), InputColumn(name="d", source=Text((0, "label"))),
        InputColumn(name="e", source=Parsed((0, "label"))), InputOwn(name="f", cell=TableCell(region=0, column="mixed", row=0, parse=True), text=False),
        InputCell(name="g", cell=SheetCell(sheet=0, row=1, col=25), text=False), InputCell(name="h", cell=Const("x"), text=True),
        InputCell(name="a", cell=Named((1, "Twice")), text=False),
        InputRange(index=0, source=Summary((1.0, 1.0, 1.0, 1.0, 1.0)), parts=((0, "s"),)),
        InputRange(index=1, source=SheetRange(sheet=0, r1=2, r2=4, c1=26, c2=26), parts=((1, "n"), (4, "q"))),
        InputRange(index=2, source=Columns(region=0, names=("qty",)), parts=((0, "t"),)),
        InputRange(index=3, source=Cells((Named((0, "qty")), Const(None))), parts=((0, "u"),)),
    )  # fmt: skip
    mapped = Mapped(
        plan=Plan(), inputs=inputs, deps=(), rows=(1, 3), is_bool=True, guards=("g",), baked=True, reads=((0, "qty"),)
    )
    note = m.json(1, mapped)
    assert list(note) == ["plan", "inputs", "first_row", "rows", "bool", "guards", "baked", "reads"]
    got = json.loads(_plans.json_text(note["inputs"]))
    assert got[1] == {"name": "i1", "column": ["Orders", "empty"], "as": "empty"}
    assert got[5] == {"name": "i5", "own": {"table": ["Orders", "mixed", 0], "parse": True}}
    assert got[6] == {"name": "i6", "cell": {"value": 4.0, "at": "S!Z2"}}
    assert got[8] == {"name": "i0", "cell": "Twice"}
    assert got[10] == {
        "range": {"summary": [4.0, 1.0, 4.0, 4.0, 16.0], "at": "S!Z2:Z4"},
        "parts": [[1, "i9"], [4, "i10"]],
    }
    assert got[12] == {"range": {"cells": [["Orders", "qty"], {"value": None}]}, "parts": [[0, "i12"]]}
    assert note["reads"] == [["Orders", "qty"]]


def test_references_to_tables_as_ranges() -> None:
    book = golden("orders")
    assert resolve_formula(book, "A1+1", 0, 1, 0) == "A1+1"
    assert resolve_formula(book, "=[@qty]*2", 0, 1, 2) == "$A2*2"
    assert resolve_formula(book, "Nothing[qty]", 0, 1, 2) == "Nothing[qty]"
    assert resolve_formula(book, "[@qty]", 0, 20, 20) == "[@qty]"
    assert resolve_formula(book, "Orders[[#Huh],[qty]]", 0, 1, 2) == "Orders[[#Huh],[qty]]"
    assert resolve_formula(book, "IFNA(Orders[qty],1)", 0, 1, 2) == "IF(ISNA($A$2:$A$4),1,$A$2:$A$4)"
    assert resolve_formula(book, "SUM([qty", 0, 1, 2) == "SUM([qty"
    plain = golden("dates")
    assert resolve_formula(plain, "IFNA(A1,1)", 0, 1, 2) == "IF(ISNA(A1),1,A1)"
    assert resolve_formula(plain, "T[a]", 0, 1, 2) == "T[a]"


def test_ranges_of_columns_that_do_not_say() -> None:
    assert reads_column(Ref(prefix=None, ref_kind=RefKind.COLUMNS, text="B"), 2)
    assert reads_column(Ref(prefix=None, ref_kind=RefKind.COLUMNS, text="1:2"), 2)


def test_rows_of_their_own_that_read_their_column() -> None:
    book = golden("exceptions")
    m = mapper(book)
    # (Row 3 of `e` reads e4, which keeps its value: the plan depends on it.)
    assert why(lambda: m.map_row(0, "e", 2, True)) == "it depends on the value of E4"
    # Of a row read after it: worked out after it where the column is worked out row by row.
    later = _Reading(
        m,
        Cells(
            (TableCell(region=0, column="e", row=2, parse=False), TableCell(region=0, column="a", row=2, parse=False))
        ),
    )
    assert why(lambda: later.map_row(0, "e", 2, True)) == "it reads a row of its column that is worked out after it"
    assert isinstance(later.map_row(0, "e", 2, False), Mapped)
    assert isinstance(later.map_row(0, "e", 4, True), Mapped)


def made(fill: object, tables: list[tuple[str, str]]) -> Book:
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "S"
    assert callable(fill)
    fill(ws)
    for name, ref in tables:
        ws.add_table(Table(displayName=name, ref=ref))
    b = io.BytesIO()
    wb.save(b)
    return read_book(b.getvalue())


def test_notes_of_plans_that_hold_for_some_values_only() -> None:
    book = golden("kinds")
    notes = _notes.notes_of(run, book, regions(book), guarded=True)
    columns = {str(get(c, "name")): c for c in _plans.json_list(notes[0]["columns"]) or []}
    assert get(columns["look"], "baked") is True
    assert get(columns["look"], "reads") == [["S", "column_1"], ["S", "column_2"]]
    assert get(columns["wild"], "guards") == ["wildcard in a lookup key"]
    assert {"name": "i2", "column": "t", "as": "parsed"} in (_plans.json_list(get(columns["txtnum"], "inputs")) or [])
    assert get(columns["txtnum"], "plan") is not None


def test_a_column_that_holds_error_values() -> None:
    def fill(ws: object) -> None:
        sheet = ws  # (openpyxl's worksheet)
        rows = [["a", "b"], [1, "=A2+1"], ["#N/A", "=A3+1"], [3, "=A4+1"]]
        for row in rows:
            sheet.append(row)  # type: ignore[attr-defined]

    book = made(fill, [("T", "A1:B4")])
    notes = _notes.notes(run, book)
    assert notes[0]["columns"][1]["why"] == "a column it reads holds error values"  # type: ignore[index]


def test_a_note_of_a_region_without_rows() -> None:
    book = golden("orders")
    found = regions(book)
    a = found[0].area
    found[0] = found[0].model_copy(update={"area": Area(a.sheet, a.first_row, a.first_col, a.first_row, a.last_col)})
    notes = _notes.notes_of(run, book, found, guarded=False)
    columns = notes[0]["columns"]
    assert isinstance(columns, list)
    assert columns[2] == {"name": "amount", "dtype": "Null", "formula": "[@qty]*[@price]", "why": "no rows"}


def test_formats_of_cells_and_columns() -> None:
    book = golden("dates")
    at = {
        (c, r, k): i for i, (c, r, k) in enumerate(zip(book.cells.sheet, book.cells.row, book.cells.col, strict=True))
    }
    assert _notes.format_at(book, at, 0, 99, 99) is None
    styled = replace(book, styles=book.styles[:1])
    assert _notes.format_at(styled, at, 0, 1, 3) is None
    found = regions(book)
    headed = found[0].model_copy(update={"area": Area(0, 0, 0, 0, 6)})
    assert _notes.format_of_column(book, at, headed, 0) is None


class _Reading(Mapper):
    """A mapper whose every translation reads the given ranges."""

    def __init__(self, base: Mapper, *ranges: _plans.RangeSource) -> None:
        super().__init__(
            **{k: getattr(base, k) for k in ("wb", "regions", "at", "last_rows", "cell_at", "calculated", "ex")}
        )
        self.ranges = ranges

    @override
    def _map_run(self, run: object, rows: tuple[int, int], *, single: bool) -> Mapped:
        inputs = tuple(InputRange(index=k, source=r, parts=((0, f"r{k}"),)) for k, r in enumerate(self.ranges))
        return Mapped(plan=Plan(), inputs=inputs, deps=(), rows=rows, is_bool=False, guards=(), baked=False, reads=())


def test_a_row_of_its_own_that_reads_its_whole_column() -> None:
    m = mapper(golden("exceptions"))
    own = Columns(region=0, names=("a", "f"))
    assert (
        why(lambda: _Reading(m, Columns(region=1, names=("f",)), own).map_row(0, "f", 5, False))
        == "it reads its own column"
    )
    assert isinstance(
        _Reading(m, Columns(region=0, names=("a",)), Summary((None, None, None, None, None))).map_row(0, "f", 5, False),
        Mapped,
    )


def test_what_a_column_translation_does_not_take() -> None:
    def fill(ws: object) -> None:
        rows = [["a", "run", "look"], *[[k, f"=B{k}+A{k + 1}", f"=VLOOKUP(A{k + 1},M:N,2,FALSE)"] for k in range(1, 4)]]
        for row in rows:
            ws.append(row)  # type: ignore[attr-defined]
        for k in range(1, 4):
            ws.cell(k, 13, k)  # type: ignore[attr-defined]
            ws.cell(k, 14, k * 10)  # type: ignore[attr-defined]
        ws["Z9"] = "#N/A"  # type: ignore[index]

    book = made(fill, [("T", "A1:C4")])
    columns = _plans.json_list(_notes.notes(run, book)[0]["columns"]) or []
    assert [get(c, "why") for c in columns] == [
        None,
        "it reads its own column at other rows",
        "it depends on how far the sheet reaches",
    ]
    assert mapper(book).sheet_value(0, 8, 25) is None


def test_what_rows_of_mixed_kinds_are() -> None:
    book = golden("dates")
    c = book.cells
    at = {(s, r, k): i for i, (s, r, k) in enumerate(zip(c.sheet, c.row, c.col, strict=True))}
    # The cell e3 holds a date of its own (as a workbook calculated would have it).
    e3, a2 = at[(0, 2, 4)], at[(0, 1, 0)]
    c.kind[e3], c.num[e3], c.style[e3] = c.kind[a2], 46_000.0, c.style[a2]
    found = regions(book)
    columns = tuple(x.model_copy(update={"dtype": "String"}) if x.name == "later" else x for x in found[0].columns)
    found[0] = found[0].model_copy(update={"columns": columns})
    note = _notes.notes_of(run, book, found, guarded=False)[0]["columns"]
    assert [get(e, "dtype") for e in _plans.json_list(get(note, 4, "each")) or []] == [None, "Date", None]
    book = golden("exceptions")
    found = regions(book)
    b = found[0].columns[1]
    found[0] = found[0].model_copy(
        update={
            "columns": (
                found[0].columns[0],
                b.model_copy(
                    update={"exceptions": tuple(e.model_copy(update={"dtype": "Date"}) for e in b.exceptions)}
                ),
                *found[0].columns[2:],
            )
        }
    )
    note = _notes.notes_of(run, book, found, guarded=False)[0]["columns"]
    assert isinstance(note, list)
    assert note[1]["exceptions"] == [{"row": 2, "dtype": "Date"}]


def test_a_formula_that_does_not_parse_reads_any_column() -> None:
    assert _plans._reads_own("SUM(", 1)  # noqa: SLF001 - a helper of the module


def test_a_single_value_that_reads_its_own_row(monkeypatch: pytest.MonkeyPatch) -> None:
    # (The engine translates a single cell's own row as cells; a translation with columns, as
    # one of a column has them, is read as the cells of the row.)
    book = golden("orders")
    m = mapper(book)
    column = Run(sheet=0, col=8, row=1, len=3, formula="A2*2")
    translated = _calc.translate_program_in(run, book, m.at, m.last_rows, column)

    def translate(*_: object) -> _calc.Translation:
        return translated

    monkeypatch.setattr(_calc, "translate_program_in", translate)
    got = m._map_run(Run(sheet=0, col=8, row=1, len=1, formula="A2*2"), (1, 1), single=True)  # noqa: SLF001
    assert got.inputs == (
        InputOwn(name="s0c1", cell=TableCell(region=0, column="qty", row=0, parse=False), text=False),
    )
