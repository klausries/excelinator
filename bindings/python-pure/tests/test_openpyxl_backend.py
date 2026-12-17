# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""The engine of the openpyxl facade, its frames and its looks: as the Rust extension answers.

Expected values: `xlcells_engine.calculate`, `Book`, `Looker` and the facade of xlcells
(`ws.looks`, `ws[...].look`) on the same workbooks, run in the root environment.
"""

from __future__ import annotations

import sys
import types
from collections.abc import Callable

import polars as pl
import pytest

from xlframes.openpyxl import _backend, _frames, _look
from xlframes.xlsx.compat import Writer


def book() -> bytes:
    w = Writer()
    s = w.add_sheet("Data")
    w.add_sheet("Empty")
    bold = w.add_style_spec("fmt=General\x1fb=1\x1ffill=FFFFFF00")
    w.write(s, 0, 0, 2, 0.0, "x", None, bold)
    w.write(s, 0, 1, 2, 0.0, "y")
    w.write(s, 1, 0, 1, 2.0)
    w.write(s, 1, 1, 1, 3.0)
    w.write(s, 2, 0, 1, 4.0)
    w.write(s, 2, 1, 1, 0.0, None, "A3*2")  # changes to 8
    w.write(s, 3, 0, 1, 5.0)
    w.write(s, 3, 1, 1, 10.0, None, "A4*2")  # stays 10
    w.write(s, 4, 1, 1, 0.0, None, 'CUBEVALUE("x")')  # not computed
    return w.to_bytes()


def cf_book() -> bytes:
    w = Writer()
    s = w.add_sheet("S")
    for r in range(3):
        w.write(s, r, 0, 1, float(r + 1))
        w.write(s, r, 1, 1, float(r + 1))
    bar = '<dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF638EC6"/></dataBar>'
    icons = (
        '<iconSet iconSet="3Arrows"><cfvo type="percent" val="0"/><cfvo type="percent" val="33"/>'
        '<cfvo type="percent" val="67"/></iconSet>'
    )
    w.add_cond_format(s, "A1:A3", [([("type", "dataBar"), ("priority", "1")], bar, None)])
    w.add_cond_format(s, "B1:B3", [([("type", "iconSet"), ("priority", "2")], icons, None)])
    return w.to_bytes()


def test_calculate() -> None:
    assert _backend.calculate(book()) == {
        "values": [(0, 2, 1, 1, 8.0, None)],
        "formula_cells": 3,
        "computed": 2,
        "changed": 1,
        "settled": True,
        "rounds": 2,
        "not_computed": [("function CUBEVALUE", 1)],
    }


def test_recalculation() -> None:
    assert _backend.recalculation(book()) == (
        'calc\tcells 3 computed 2 changed 2 rounds 2 settled true iterated 0 why {"function CUBEVALUE": 1}\n'
        "0!2,1\tn 4020000000000000\t\n0!3,1\tn 4024000000000000\t\n0!4,1\tblank\tfunction CUBEVALUE\n"
    )


def test_book() -> None:
    b = _backend.Book(book())
    assert b.sheet_names == ["Data", "Empty"]
    assert b.used_area(0) == (0, 0, 4, 1)
    assert b.used_area(1) is None
    whole = b.frame(0)
    assert whole.columns == ["x", "y"]
    assert whole.dtypes == [pl.Int64, pl.Int64]
    assert whole.to_dict(as_series=False) == {"x": [2, 4, 5, None], "y": [3, 0, 10, 0]}
    plain = b.frame(0, None, has_header=False)
    assert plain.columns == ["column_1", "column_2"]
    assert plain.dtypes == [pl.String, pl.String]
    assert plain.height == 5
    part = b.frame(0, (1, 0, 2, 1), has_header=True)
    assert part.to_dict(as_series=False) == {"2": [4], "3": [0]}
    assert b.frame(0, (2, 0, 1, 1)).shape == (0, 0)
    assert b.frame(1).shape == (0, 0)
    with pytest.raises(ValueError, match="no sheet 2; the workbook has 2 sheets"):
        b.frame(2)
    assert b.calculate() == (3, 2, [("function CUBEVALUE", 1)])
    again = _backend.Book(b.to_bytes())
    assert again.frame(0).to_dict(as_series=False)["y"] == [3, 8, 10, 0]


def test_stage6() -> None:
    b = _backend.Book(book())
    frame = pl.DataFrame({"a": [1]})
    calls: list[Callable[[], object]] = [
        lambda: b.polars_program("w.xlsx"),
        lambda: _backend.store_version("d"),
        lambda: _backend.store_create("d", b"x"),
        lambda: _backend.store_run("d", None),
        lambda: _backend.store_read("d", "T"),
        lambda: _backend.store_read_wide("d", "T"),
        lambda: _backend.store_write("d", "T", frame, 1),
        lambda: _backend.store_add_sheet("d", "A", "B", None),
        lambda: _backend.store_define_table("d", "S", "A1:B2", "T", True, None),
        lambda: _backend.store_patch("d", "T", "{}", None),
        lambda: _backend.store_tables("d"),
        lambda: _backend.store_to_excel("d", None),
        lambda: _backend.store_rename_region("d", "T", "U", None),
        lambda: _backend.store_undo("d", None),
        lambda: _backend.store_refresh("d", "f", "replace", [], False, True, None),
        lambda: _backend.store_journal("d", 5),
        lambda: _backend.store_versions("d"),
        lambda: _backend.store_mark("d", "v1"),
        lambda: _backend.store_restore("d", "v1", None),
        lambda: _backend.store_set_cells("d", "[]", None),
        lambda: _backend.store_set_logic("d", "T", "c", None, None),
        lambda: _backend.store_recalculate("d", None),
        lambda: _backend.store_change("d", "op", "{}", None),
        lambda: _backend.store_port("d", "p", False, False, True),
        lambda: _backend.recalculate_files(["a.parquet"]),
        lambda: _backend.read_note("a.parquet"),
    ]
    for call in calls:
        with pytest.raises(NotImplementedError, match=r"\(xlframes stage 6\)$"):
            call()


class FakeBook:
    def __init__(self, data: bytes) -> None:
        self.data = data
        self._sheets: list[object] = []

    def to_bytes(self) -> bytes:
        return self.data


class FakeSheet:
    def __init__(self, parent: FakeBook, max_row: int, max_column: int) -> None:
        self.parent = parent
        self.max_row = max_row
        self.max_column = max_column


class FakeCell:
    def __init__(self, parent: FakeSheet, coordinate: str) -> None:
        self.parent = parent
        self.coordinate = coordinate


def test_frames() -> None:
    wb = FakeBook(book())
    ws, empty = FakeSheet(wb, 5, 2), FakeSheet(wb, 1, 1)
    wb._sheets.extend([ws, empty])
    assert _frames.sheet_frame(ws).shape == (4, 2)
    assert _frames.sheet_frame(ws, "A2:B3").to_dict(as_series=False) == {"2": [4], "3": [0]}
    assert _frames.sheet_frame(ws, "B:B", header=False).to_dict(as_series=False) == {
        "column_1": ["y", "3", "0", "10", "0"]
    }
    assert _frames.sheet_frame(ws, "3:4").to_dict(as_series=False) == {"4": [5], "0": [10]}
    assert _frames.sheet_frame(empty, "A:A").shape == (0, 0)
    b = _backend.Book(book())
    assert _frames.area_of(b, 0, None) is None
    assert _frames.frame_of(b, 0, "A1:A2").to_dict(as_series=False) == {"x": [2]}
    frame = pl.DataFrame({"a": [1]})
    assert _frames.as_polars(frame) is frame


def test_as_arrow(monkeypatch: pytest.MonkeyPatch) -> None:
    frame = pl.DataFrame({"a": [1]})
    monkeypatch.setitem(sys.modules, "pyarrow", None)
    with pytest.raises(ImportError, match=r"to_arrow needs the pyarrow package \(pip install pyarrow\)"):
        _frames.as_arrow(frame)
    fake = types.ModuleType("pyarrow")
    fake.table = lambda f: ("table", f)  # type: ignore[attr-defined]  # a stand-in for pyarrow.table
    monkeypatch.setitem(sys.modules, "pyarrow", fake)
    assert _frames.as_arrow(frame) == ("table", frame)


def test_looks() -> None:
    wb = FakeBook(book())
    ws = FakeSheet(wb, 5, 2)
    wb._sheets.append(ws)
    looker = _look.Looker(wb)
    a1 = looker.look(FakeCell(ws, "A1"))
    assert repr(a1) == "<Look font Calibri 11.0 bold, fill FFFF00>"
    assert a1.bold is True
    assert a1.fill_color == "FFFF00"
    assert repr(a1.fill_color_source) == "<Source cell>"
    assert a1.fill_color_source == "cell"
    src = a1.source("fill_color")
    assert src.spec == "rgb FFFF00"
    assert src.certain
    assert src.name is None
    assert src.detail == ()
    assert hash(src) == hash(_look.Source("cell", (), certain=False, spec=None))
    assert src == _look.Source("cell", [], certain=True, spec=None)
    assert src != _look.Source("row", ["2"], certain=True, spec=None)
    assert src != 3
    assert repr(_look.Source("table", ["T1", "TableStyleMedium9", "headerRow"], certain=False, spec=None)) == (
        "<Source table T1 TableStyleMedium9 headerRow (uncertain)>"
    )
    assert a1.items()[0] == ("font_name", "Calibri", a1.source("font_name"))
    assert len(a1.items()) == len(_look.ATTRIBUTES)
    assert "bold_source" in dir(a1)
    assert "items" in dir(a1)
    with pytest.raises(AttributeError, match="nothing"):
        _ = a1.nothing
    with pytest.raises(AttributeError, match="nothing_source"):
        _ = a1.nothing_source
    assert a1.data_bar is None
    assert a1.icon is None
    assert a1.undecided == []
    b2 = looker.looks(ws, ["B2"])["B2"]
    assert repr(b2) == "<Look font Calibri 11.0, fill None>"
    assert list(looker.looks(ws, "A1:B1")) == ["A1", "B1"]
    assert list(looker.looks(ws, "A:A")) == ["A1", "A2", "A3", "A4", "A5"]
    assert list(looker.looks(ws, "2:2")) == ["A2", "B2"]


def test_bars_and_icons() -> None:
    wb = FakeBook(cf_book())
    ws = FakeSheet(wb, 3, 2)
    wb._sheets.append(ws)
    looks = _look.Looker(wb).looks(ws, ["A2", "B3", "A1"])
    bar = looks["A2"].data_bar
    assert bar is not None
    assert repr(bar) == "<DataBar 638EC6 0.500>"
    assert bar.range == "A1:A3"
    assert repr(looks["A1"].data_bar) == "<DataBar 638EC6 0.000>"
    icon = looks["B3"].icon
    assert icon is not None
    assert repr(icon) == "<Icon 3Arrows 2>"
    assert (icon.set, icon.index, icon.range) == ("3Arrows", 2, "B1:B3")
    assert looks["B3"].data_bar is None
