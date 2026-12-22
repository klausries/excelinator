# SPDX-License-Identifier: MIT OR Apache-2.0
"""The shortcuts taken for speed give what the long way gives."""

from __future__ import annotations

import math
from collections.abc import Sequence

import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from xlframes.engine import run
from xlframes.engine._calc import calculate_opts, index, runs_from
from xlframes.engine._context import Options
from xlframes.engine._deps import cyclic, graph
from xlframes.engine._stamps import Stamps
from xlframes.formula import parse
from xlframes.model import parse_f64
from xlframes.model._rust import ascii_lower, ascii_upper, eq_ascii, place_of
from xlframes.xlsx import Book, compat, read_book
from xlframes.xlsx._cells import parse_a1
from xlframes.xlsx._fresh import _overlapping as overlapping  # pyright: ignore[reportPrivateUsage]
from xlframes.xlsx._write import spans
from xlframes.xlsx._xml import Attrs

from .helpers import NS, NSR, data, workbook


def _wb(rows: Sequence[Sequence[float | str]], calc: str = "", names: str = "") -> Book:
    """A workbook of one sheet: texts are formulas without a stored value, numbers are numbers."""
    xml = "".join(
        f'<row r="{r}">'
        + "".join(
            f'<c r="{chr(65 + c)}{r}">' + (f"<f>{v}</f>" if isinstance(v, str) else f"<v>{v!r}</v>") + "</c>"
            for c, v in enumerate(row)
            if v != ""
        )
        + "</row>"
        for r, row in enumerate(rows, 1)
    )
    head = f'<workbook {NS} {NSR}><sheets><sheet name="S" sheetId="1" r:id="rId1"/></sheets>'
    return read_book(workbook(data(xml), workbook_xml=f"{head}{names}{calc}</workbook>"))


def _outcome(wb: Book) -> tuple[object, ...]:
    out, calc = calculate_opts(run, wb, Options())
    c = out.cells
    values = [(c.kind[i], repr(c.num[i]), c.text[i]) for i in range(len(c.row))]
    return values, calc.rounds, calc.settled, calc.computed, calc.uncomputed, calc.not_computed


def _both(monkeypatch: pytest.MonkeyPatch, wb: Book) -> None:
    """What is left out does not show: with `LIFT_DEBUG` every run is evaluated in every round."""
    quick = _outcome(wb)
    with monkeypatch.context() as m:
        m.setenv("LIFT_DEBUG", "1")
        assert quick == _outcome(wb)


_NAMES = '<definedNames><definedName name="Part">SUMIF(S!$A$1:$A$4,1,S!$B$1)</definedName></definedNames>'
_ITERATE = '<calcPr iterate="1" iterateCount="50" iterateDelta="0.0001"/>'
_SHEETS: dict[str, tuple[Sequence[Sequence[float | str]], str, str]] = {
    # Every cell reads one that is calculated after it.
    "backwards": ([[f"B{r}*2", f"A{r + 1}+1"] for r in range(1, 6)] + [[1.0]], "", ""),
    # The sum of a block is taken in the round before the block has its values.
    "stale range": ([["SUM(C1:C3)", "SUM(C1:C3)+A1", f"D{r}+1", f"{r}*E{r}", 2.0] for r in range(1, 4)], "", ""),
    "dynamic": ([['INDIRECT("B"&amp;1)', "C1*2", "D1+1", 3.0], ["OFFSET(A1,0,1)", "A1"]], "", ""),
    # SUMIF reads as many cells as its first range has, though its last one names a single cell.
    "resized": ([["SUMIF(E1:E4,1,B1)", f"C{r}+1", f"D{r}+1", 1.0, 1.0] for r in range(1, 5)], "", ""),
    "resized name": ([["Part*2", f"C{r}+1", f"D{r}+1", 1.0] for r in range(1, 5)], "", _NAMES),
    "same shape": ([["SUMIF(E1:E4,1,B1:B4)", f"C{r}+1", f"D{r}+1", 1.0, 1.0] for r in range(1, 5)], "", ""),
    "failing": ([["FOO(B1)", "C1+1", "D1+1", 1.0], ["A1+1", "1/0", "B2+1", "IF(C2,1,2)"]], "", ""),
    "own column": ([[1.0, "C1", "D1", 2.0], *([f"A{r}+B1", f"A{r}"] for r in range(1, 6))], "", ""),
    "circle": ([["B1+1", "A1+1", "A1", 1.0], ["C1+D1"]], "", ""),
    "iterated": ([["B1/2+1", "A1/2+1", "A1+B1", "SUM(A1:C1)"], ["C1*2"]], _ITERATE, ""),
}


@pytest.mark.parametrize("name", _SHEETS)
def test_left_out_runs(monkeypatch: pytest.MonkeyPatch, name: str) -> None:
    _both(monkeypatch, _wb(*_SHEETS[name]))


_TERM = st.one_of(
    st.builds("{}{}".format, st.sampled_from("ABCD"), st.integers(1, 5)),
    st.builds("SUM({}1:{}{})".format, st.sampled_from("AB"), st.sampled_from("CD"), st.integers(1, 5)),
    st.builds("SUMIF(A1:A3,1,{}{})".format, st.sampled_from("BCD"), st.integers(1, 3)),
    st.sampled_from(["1/0", "2", "Z9", "FOO(1)"]),
)
_CELL = st.one_of(st.sampled_from([1.0, 2.5]), st.builds("{}+{}".format, _TERM, _TERM))


@settings(max_examples=40, deadline=None)
@given(st.lists(st.lists(_CELL, min_size=1, max_size=4), min_size=1, max_size=5), st.booleans())
def test_left_out_runs_of_any_sheet(rows: list[list[float | str]], iterate: bool) -> None:  # noqa: FBT001
    with pytest.MonkeyPatch.context() as m:
        _both(m, _wb(rows, _ITERATE if iterate else ""))


def test_stamps() -> None:
    wb = _wb([["B1+1", 1.0], ["FOO(", 2.0], ["SUM(A1:A2)"]])
    work = runs_from(wb, 1)
    at = index(wb)
    cells = [[at[r.sheet, r.row, r.col]] for r in work]
    edges, dynamic = graph(wb)
    stamps = Stamps(wb, [*work, work[0]], [*cells, []], edges, dynamic)
    assert not stamps.changed_since(0, 0)
    a1 = at[0, 0, 0]
    stamps.change(a1)
    # A1 is read with the block A1:A2; a formula that is none may read anything.
    assert [stamps.changed_since(k, 0) for k in range(4)] == [False, True, True, False]
    assert not stamps.changed_since(2, stamps.clock)


def test_blocks_are_shared() -> None:
    edges, dynamic = graph(_wb([["1+1", "SUM(A1:A2)"], ["2+2", "SUM(A1:A2)"], ["SUM(A3:A4)", "A1"]]))
    assert not dynamic
    assert [n for n in edges if n < 0] == [-1]
    # A3 reads itself; the block is no cell and is not named.
    assert len(cyclic(edges)) == 1


def _slow_overlap(merges: list[tuple[int, int, int, int]]) -> bool:
    return any(
        a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]
        for n, a in enumerate(merges)
        for b in merges[:n]
    )


_RECT = st.tuples(st.integers(0, 9), st.integers(0, 9), st.integers(0, 3), st.integers(0, 3)).map(
    lambda t: (t[0], t[1], t[0] + t[2], t[1] + t[3])
)


@given(st.lists(_RECT, max_size=8))
def test_overlapping(merges: list[tuple[int, int, int, int]]) -> None:
    assert overlapping(merges) == _slow_overlap(merges)


def test_spans_of_nested_elements() -> None:
    xml = "<a><b><b/>x</b><c><cc/></c><d>1</d><e/></a>"
    found = spans(xml)
    assert found is not None
    assert [(n, xml[s:e]) for n, s, e in found.children] == [
        ("b", "<b><b/>x</b>"), ("c", "<c><cc/></c>"), ("d", "<d>1</d>"), ("e", "<e/>"),
    ]  # fmt: skip


def test_spans_with_a_comment() -> None:
    # Where a comment may hold tags, the depth is counted.
    xml = "<a><!-- </b> --><b><c><d>1</d></c></b><e/></a>"
    found = spans(xml)
    assert found is not None
    assert [(n, xml[s:e]) for n, s, e in found.children] == [("b", "<b><c><d>1</d></c></b>"), ("e", "<e/>")]


def test_elements_out_of_place() -> None:
    # A value and a text beside the cells say nothing; of a row given twice the first counts.
    xml = data(
        '<row r="2" ht="20" customHeight="1"><v>9</v><is></is><c r="A2"><v>1</v></c></row>'
        '<row r="1" ht="30" customHeight="1"/>'
    )
    book = read_book(workbook(xml))
    assert [(r.row, r.height) for r in book.sheets[0].rows] == [(1, 20.0)]
    assert book.cells.num == [1.0]


def test_ascii_case() -> None:
    assert (ascii_lower("ÄB"), ascii_upper("äb")) == ("Äb", "äB")
    assert eq_ascii("ab", "AB")
    assert eq_ascii("äB", "äb")
    assert not eq_ascii("Ä", "ä")
    names = ["One", "ÄB", "one"]
    assert [place_of(names, n) for n in ("ONE", "Äb", "äb")] == [0, 1, None]


def test_formulas_beyond_ascii() -> None:
    assert parse("Größe+Ü1") is parse("Größe+Ü1")


@pytest.mark.parametrize(
    ("text", "value"), [("12", 12.0), ("-1.5e3", -1500.0), (".5", 0.5), ("1_0", None), ("", None), ("٣", None)]
)
def test_numbers(text: str, value: float | None) -> None:
    assert parse_f64(text) == value


def test_infinite_numbers() -> None:
    n = parse_f64("inf")
    assert n is not None
    assert math.isinf(n)


def test_cell_names() -> None:
    assert (parse_a1("B3"), parse_a1("3B")) == ((2, 1), None)


def test_attributes() -> None:
    a = Attrs(["r", "A1", "s", "2"])
    assert list(a.names()) == ["r", "s"]
    assert (a.get("s"), a.get("t")) == ("2", None)


def test_columns_and_rows_in_any_order() -> None:
    w = compat.Writer()
    s = w.add_sheet("S")
    for first, last in ((0, 1), (4, 9), (2, 2), (5, 6)):
        w.set_columns(s, first, last, width=float(first + 1))
    for row in (3, 1, 3):
        w.set_row(s, row, height=float(row))
    for _ in range(2):
        w.merge(s, 0, 1, 0, 1)
    sheet = compat.read_xlsx(w.to_bytes()).sheets[0]
    assert [(c.first, c.last, c.width) for c in sheet.columns] == [
        (0, 1, 1.0), (2, 2, 3.0), (4, 4, 5.0), (5, 6, 6.0), (7, 9, 5.0),
    ]  # fmt: skip
    assert [r.row for r in sheet.rows] == [1, 3]
    assert sheet.merges == [(0, 0, 1, 1)]
