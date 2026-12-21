# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: SLF001, PLR0913, PLR0917 - the translator's parts are tested; a region is made of its parts
# pyright: reportPrivateUsage=false
"""The Polars program of a workbook (`xlframes.store._codegen`): the Rust engine's text, character for character.

The golden file (`tests_rust/golden_program.py`) holds workbooks made so that every way of the
translator is taken, and what the Rust engine writes for each.
"""

from __future__ import annotations

import base64
import json
import pathlib

import pytest

from xlframes.engine import run
from xlframes.engine._ir import Plan, col
from xlframes.formula import Binary, BinaryOp, CellRef, Name, Number, Ref, RefKind
from xlframes.frame._typed import Area
from xlframes.model._sheet import DefinedName
from xlframes.regions import Region, RegionColumn, regions
from xlframes.store import _codegen, _plans
from xlframes.store._said import StoreError
from xlframes.xlsx import Book, SheetInfo, read_book
from xlframes.xlsx._cells import KIND_ERROR, KIND_NUMBER, KIND_TEXT

GOLDEN = json.loads((pathlib.Path(__file__).parent / "golden" / "program.json").read_text(encoding="utf-8"))
RUNS = [(c["name"], k, c, r) for c in GOLDEN for k, r in enumerate(c["runs"])]


@pytest.mark.parametrize(("name", "k", "case", "want"), RUNS, ids=[f"{n}-{k}" for n, k, _, _ in RUNS])
def test_the_program_is_the_rust_engines(name: str, k: int, case: dict[str, object], want: dict[str, object]) -> None:
    del name, k
    data = base64.b64decode(str(case["xlsx"]))
    engine = [(str(a), str(b)) for a, b in want["engine"]]  # type: ignore[attr-defined]
    p = _codegen.polars_program(read_book(data), "book.xlsx", "exact" if want["exact"] else "plain", engine, run)
    assert p.source == want["source"]
    got = [[i.region, i.name, i.formula, i.how, i.reason, i.line, i.fallback, i.check] for i in p.items]
    assert got == want["items"]
    assert (p.check_line, p.exact_statement) == (want["check_line"], want["exact_statement"])


def test_the_codes_of_the_items_are_their_lines() -> None:
    data = base64.b64decode(str(GOLDEN[0]["xlsx"]))
    p = _codegen.polars_program(read_book(data), "book.xlsx", "plain", [], run)
    codes = p.codes()
    assert len(codes) == len(p.items)
    first = p.items[0]
    assert codes[0].startswith("# Orders[c_mul]  =")
    assert codes[0].splitlines()[-1] == _codegen.lines_of(p.source)[first.line]
    # An item whose line is not in the program has no code.
    odd = _codegen.Program(source="a\nb\n", items=[first], check_line=2, exact_statement="")
    assert odd.codes() == [""]


def test_without_an_executor_the_engine_gives_the_values() -> None:
    data = base64.b64decode(str(GOLDEN[0]["xlsx"]))
    p = _codegen.polars_program(read_book(data), "book.xlsx", "plain", [], None)
    assert {i.how for i in p.items} == {"polars", "engine"}
    assert "def _num(x):" not in p.source


def test_columns_whose_polars_form_was_wrong_take_the_plan() -> None:
    data = base64.b64decode(str(GOLDEN[0]["xlsx"]))
    p = _codegen.polars_program_with(
        read_book(data), "book.xlsx", "plain", [], [("Orders", "c_text"), ("Orders", "c_mul")], run
    )
    how = {i.name: (i.how, i.reason) for i in p.items}
    assert how["c_mul"] == ("plan", "its Polars form did not give the workbook's values")


def test_lines_are_counted_as_rust_counts_them() -> None:
    assert _codegen.lines_of("") == []
    assert _codegen.lines_of("a\r\nb\n\nc") == ["a", "b", "", "c"]
    assert _codegen.lines_of("a\n") == ["a"]


def _book() -> Book:
    wb = Book(sheets=[SheetInfo(name="S")])
    c = wb.cells
    c.push(0, 0, 0, KIND_TEXT, 0.0, "a", None, 0)
    c.push(0, 0, 1, KIND_TEXT, 0.0, "b", None, 0)
    c.push(0, 1, 0, KIND_NUMBER, 1.0, None, None, 0)
    c.push(0, 1, 1, KIND_NUMBER, 0.0, None, "A2*2", 0)
    c.push(0, 2, 0, KIND_NUMBER, 2.5, None, None, 0)
    c.push(0, 2, 1, KIND_NUMBER, 0.0, None, "A3*2", 0)
    c.push(0, 5, 5, KIND_ERROR, 0.0, "#N/A", None, 0)
    c.push(0, 6, 5, KIND_NUMBER, 1e20, None, None, 0)
    c.push(0, 7, 5, KIND_NUMBER, float("nan"), None, None, 0)
    return wb


def test_literals_of_cells_are_python() -> None:
    wb = _book()
    p = _codegen.polars_program(wb, "x.xlsx", "plain", [], None)
    assert [i.how for i in p.items] == ["polars"]
    g = _gen(wb)
    assert g.literal(0, 1, 0) == "1"
    assert g.literal(0, 2, 0) == "2.5"
    assert g.literal(0, 0, 0) == '"a"'
    assert g.literal(0, 5, 5) == "None"
    assert g.literal(0, 6, 5) == "1e20"
    assert g.literal(0, 7, 5) == "nan"
    assert g.literal(0, 9, 9) == "None"


def _gen(wb: Book) -> _codegen._Gen:
    found = regions(wb)
    c = wb.cells
    at = {(c.sheet[i], c.row[i], c.col[i]): i for i in range(len(c))}
    return _codegen._Gen(
        wb=wb, regions=found, frames=["s"] * len(found), scalars={}, cell_at={}, at=at, last_rows=[0], calculated=set(),
        ex=None,
    )  # fmt: skip


def test_what_the_parser_never_gives_is_refused_too() -> None:
    g = _gen(_book())
    ctx = _codegen._Ctx(table=None, sheet=0, deps=[], pre=[], temp="_t")
    with pytest.raises(StoreError, match="the number x"):
        g.tr(Number(text="x"), ctx)
    with pytest.raises(StoreError, match="a value where a column"):
        g.series(_codegen._Scalar("1"))


def test_identifiers_are_python_names() -> None:
    ids = _codegen._Idents()
    assert [ids.take(w) for w in ("Tax rate", "Tax rate", "2024", "", "sum", "pl", "Über")] == [
        "tax_rate", "tax_rate_2", "_2024", "_", "sum_", "pl_", "ber",
    ]  # fmt: skip


def test_brackets_are_kept_where_alias_needs_them() -> None:
    assert _codegen._wrap_for_alias('pl.col("a b")') == 'pl.col("a b")'
    assert _codegen._wrap_for_alias("a + b") == "(a + b)"
    assert _codegen._wrap_for_alias("-a") == "(-a)"
    assert _codegen._wrap_for_alias('f(" \\" ")') == 'f(" \\" ")'
    assert _codegen._strip("(a) + (b)") == "(a) + (b)"
    assert _codegen._strip("(a + b)") == "a + b"
    assert not _codegen._balanced(")(")
    assert _codegen._balanced('")"')


def test_rust_number_forms() -> None:
    assert _codegen._rust_float("1.5E+3")
    assert not _codegen._rust_float("1_0")
    assert _codegen._rust_uint("+3", 10) == 3
    assert _codegen._rust_uint("11", 10) is None
    assert _codegen._rust_uint("-1", 10) is None


def _region(
    name: str, kind: str, sheet: int, rows: tuple[int, int], header: int, cols: list[tuple[str, int]]
) -> Region:
    a = Area(sheet, rows[0], 0, rows[1], 5)
    columns = tuple(RegionColumn(name=n, col=c, dtype="Int64", formula=None) for n, c in cols)
    return Region(name=name, kind=kind, area=a, has_header=header > 0, header_rows=header, source="detected",  # type: ignore[arg-type]
                  columns=columns)  # fmt: skip


def test_cells_and_ranges_beside_the_regions() -> None:
    wb = _book()
    g = _gen(wb)
    g.regions = [
        _region("Head", "table", 0, (0, 0), 1, [("a", 0)]),  # no data rows
        _region("Low", "block", 0, (8, 9), 0, [("x", 0)]),  # other rows
        _region("Mid", "block", 0, (5, 7), 0, [("m", 0)]),  # the row, another column
        _region("Other", "table", 1, (0, 3), 1, [("y", 0)]),  # another sheet
        _region("Body", "table", 0, (0, 2), 1, [("a", 0), ("b", 1)]),
    ]
    g.frames = ["head", "low", "mid", "other", "body"]
    ctx = _codegen._Ctx(table=None, sheet=0, deps=[], pre=[], temp="_t")
    cell = CellRef(col=1, row=2, abs_col=True, abs_row=True)
    assert g.cell(0, cell, "$A$2", ctx) == _codegen._Scalar('body.item(0, "a")')
    with pytest.raises(StoreError, match="F7 is not a cell of a region"):
        g.cell(0, CellRef(col=6, row=7, abs_col=False, abs_row=False), "F7", ctx)
    whole = g.range(
        0, CellRef(col=1, row=2, abs_col=False, abs_row=False), CellRef(col=2, row=3, abs_col=False, abs_row=False), ctx
    )
    assert whole == _codegen._Cols(4, ["a", "b"])


def test_references_the_parser_never_gives_are_refused() -> None:
    g = _gen(_book())
    ctx = _codegen._Ctx(table=None, sheet=0, deps=[], pre=[], temp="_t")
    bad = Ref(prefix=None, ref_kind=RefKind.CELL, text="1A")
    good = Ref(prefix=None, ref_kind=RefKind.CELL, text="A1")
    with pytest.raises(StoreError, match="the reference 1A"):
        g.tr(bad, ctx)
    with pytest.raises(StoreError, match="a range"):
        g.tr(Binary(op=BinaryOp.RANGE, op_text=":", lhs=good, rhs=bad), ctx)
    assert _codegen._unquoted("plain") == "plain"


def test_a_defined_name_that_is_no_formula() -> None:
    wb = _book()
    wb.defined_names.append(DefinedName(name="Broken", local_sheet=None, value="=1+"))
    g = _gen(wb)
    ctx = _codegen._Ctx(table=None, sheet=0, deps=[], pre=[], temp="_t")
    with pytest.raises(StoreError, match=r"^the name broken$"):
        g.tr(Name(prefix=None, text="broken"), ctx)


def test_cells_of_the_own_row_of_a_single_cell(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = _book()
    found = regions(wb)
    mapped = _plans.Mapped(
        plan=Plan(outputs=(("_r", col("a")), ("_rt", col("t")))), deps=(), rows=(1, 1), is_bool=True, guards=(),
        baked=False, reads=(),
        inputs=(_plans.InputOwn(name="a", cell=_plans.SheetCell(sheet=0, row=1, col=0), text=False),
                _plans.InputOwn(name="t", cell=_plans.SheetCell(sheet=0, row=0, col=0), text=True)),
    )  # fmt: skip

    class Fixed:
        def map(self, k: int, name: str) -> _plans.Mapped:
            del k, name
            return mapped

    def fixed(_: _codegen._Gen) -> Fixed:
        return Fixed()

    monkeypatch.setattr(_codegen, "_mapper", fixed)
    g = _gen(wb)
    g.regions, g.frames = found, ["s"]
    planned = _codegen._plan_step(g, 0, "b")
    assert planned.lines[0] == (
        '_in = pl.DataFrame({"_row": range(2, 3)}).with_columns(\n'
        '    pl.Series("", [_num(_cell(wb, "S", 1, 0))], dtype=pl.Float64).alias("a"),\n'
        '    pl.Series("", [_text(_cell(wb, "S", 0, 0))], dtype=pl.String).alias("t"),\n)'
    )
    assert planned.lines[-1] == 's = s.with_columns(_result(_out, True).alias("b"))'


def test_a_name_never_becomes_code() -> None:
    # A workbook is input from anyone: a sheet or a column may be named so that, written as it
    # is into a comment or a docstring, it would end the line and run (as the Rust test).
    wb = Book(sheets=[SheetInfo(name='S\nopen("PWNED", "w")\r#\u2028x\x85')])
    c = wb.cells
    for k, h in enumerate(["a", "b\u2028open(1)", "c"]):
        c.push(0, 0, k, KIND_TEXT, 0.0, h, None, 0)
    for r in range(1, 4):
        c.push(0, r, 0, KIND_NUMBER, float(r), None, None, 0)
        c.push(0, r, 1, KIND_NUMBER, 0.0, None, f"A{r + 1}*2", 0)
        c.push(0, r, 2, KIND_TEXT, 0.0, "", f'TEXT(A{r + 1},"0")', 0)
    p = _codegen.polars_program(wb, 'C:\\Users\\me\\"x".xlsx', "plain", [], None)
    lines = p.source.splitlines()
    assert lines == p.source.split("\n")[:-1], "no other line break than \\n"
    assert not any(line.lstrip().startswith("open(") for line in lines), p.source
    assert lines[0].startswith('"""C:/Users/me/\'x\'.xlsx as a Polars program')
    assert 'xo.load_workbook("C:\\\\Users\\\\me\\\\\\"x\\".xlsx")' in p.source
    compile(p.source, "program.py", "exec")
