# SPDX-License-Identifier: MIT OR Apache-2.0
"""The store where things go wrong or are rare: errors of files and backends, notes of every kind."""

from __future__ import annotations

import json
from pathlib import Path
from typing import cast

import polars as pl
import pytest
from typing_extensions import override

from xlframes.regions import RegionError, regions, regions_like
from xlframes.store import _store
from xlframes.store._backend import Backend
from xlframes.store._polars import Polars
from xlframes.store._said import StoreError
from xlframes.xlsx import KIND_NUMBER, KIND_TEXT, read_book
from xlframes.xlsx._fresh import write_bytes
from xlframes.xlsx.compat import Writer

from .store_helpers import B, store


class Failing(Polars):
    """A backend whose files cannot be written, read or asked for their note."""

    @override
    def write_parquet(self, path: Path, frame: pl.DataFrame, note: str | None) -> None:
        del path, frame, note
        raise StoreError("disk full")

    @override
    def read_parquet(self, path: Path) -> pl.DataFrame:
        del path
        raise StoreError("broken")

    @override
    def read_note(self, path: Path) -> str | None:
        del path
        raise StoreError("broken")


def with_exceptions() -> bytes:
    """A calculated column with a row of its own formula and a row of a plain value."""
    w = Writer()
    s = w.add_sheet("S")
    for k, h in enumerate(["item", "a", "b"]):
        w.write(s, 0, k, KIND_TEXT, text=h)
    for r in range(1, 9):
        w.write(s, r, 0, KIND_TEXT, text=f"i{r}")
        w.write(s, r, 1, KIND_NUMBER, num=r)
        if r == 3:
            w.write(s, r, 2, KIND_NUMBER, num=99)
        elif r == 4:
            w.write(s, r, 2, KIND_NUMBER, num=r * 3, formula=f"B{r + 1}*3")
        else:
            w.write(s, r, 2, KIND_NUMBER, num=r * 2, formula=f"B{r + 1}*2")
    return write_bytes(w.wb)


def test_the_model_says_the_exceptions_of_a_column(tmp_path: Path) -> None:
    d = store(tmp_path, with_exceptions())
    region = _store.obj(_store.items(_store.read_model(d)["regions"])[0])
    column = _store.obj(_store.items(region["columns"])[2])  # type: ignore[index]
    assert column is not None
    assert column["exceptions"] == [
        {"row": 2, "cell": "C4"},
        {"row": 3, "cell": "C5", "logic": "[@a]*3", "formula": "B5*3"},
    ]
    table = _store.obj(_store.tables(B, d)[0])
    b = _store.obj(_store.items(table["columns"])[2])  # type: ignore[index]
    assert b is not None
    assert b["exceptions"] == [{"row": 2, "logic": None}, {"row": 3, "logic": "[@a]*3"}]
    # A plain value of a calculated column stays at its row when the rows change.
    _store.write_frame(B, d, "S", pl.DataFrame({"item": list("abcdefghi"), "a": list(range(1, 10))}))
    assert _store.read_region(B, d, "S")["b"].to_list() == [None, None, 99.0, *[None] * 6]


def test_backends_that_fail_are_said(tmp_path: Path) -> None:
    d = store(tmp_path)
    f = cast("Backend", Failing())
    with pytest.raises(StoreError, match=r"^cannot write Orders: disk full$"):
        _store.write_parquet(f, d / "data" / "Orders.parquet", pl.DataFrame({"x": [None]}), None)
    with pytest.raises(StoreError, match=r"^cannot read .*Orders.parquet: broken$"):
        _store.read_parquet(f, d / "data" / "Orders.parquet")
    assert _store.note_of(f, d, "data/Orders.parquet", {}) is None
    lines, ok = _store.check(f, d)
    assert not ok
    assert lines[0] == "Model: NOT READ: broken"


def test_files_that_are_missing_or_broken(tmp_path: Path) -> None:
    blocked = tmp_path / "file"
    blocked.write_text("")
    with pytest.raises(StoreError, match=r"^cannot make .*: "):
        _store.create(B, blocked / "s", b"", read_book(with_exceptions()), is_xlsx=True)
    d = store(tmp_path)
    (d / "workbook.xlsx").write_bytes(b"no zip")
    with pytest.raises(StoreError, match=r"workbook.xlsx: "):
        _store.read_workbook(d)
    with pytest.raises(StoreError, match=r"workbook.xlsx: "):
        _store.run(B, d)
    (d / "workbook.xlsx").unlink()
    with pytest.raises(StoreError, match=r"^cannot read .*workbook.xlsx: No such file or directory"):
        _store.read_workbook(d)
    with pytest.raises(StoreError, match=r"^cannot read .*workbook.xlsx: No such file or directory"):
        _store.run(B, d)
    (d / "notes.json").write_text("{")
    assert _store.kept_notes(d) == {}
    assert len(_store.regions_of(tmp_path, read_book(with_exceptions()))) == 1
    with pytest.raises(StoreError, match=r"^cannot read .*: No such file"):
        _store.noted_files(B, tmp_path / "none")
    assert _store.check(B, tmp_path / "none")[0][0].endswith(
        "no Parquet files (looked in " + str(tmp_path / "none") + ")"
    )


def test_a_model_with_regions_it_cannot_place(tmp_path: Path) -> None:
    d = store(tmp_path)
    wb = read_book((d / "workbook.xlsx").read_bytes())
    model = {"regions": [{"name": "x"}, {"name": "y", "kind": "table", "sheet": "Nope", "ref": "A1:B2"}, 3]}
    assert _store.known(model, wb) == []
    (d / "model.json").write_text("[]")
    assert _store.read_model(d) == {}
    with pytest.raises(StoreError, match=r"^the model has no regions$"):
        _store.set_model_logic(d, "Orders", "amount", None)


def test_notes_name_what_a_column_reads() -> None:
    assert _store.reads({"column": "qty"}) == "qty"
    assert _store.reads({"cell": ["Model", "Tax rate"]}) == "Model.Tax rate"
    assert _store.reads({"cell": ["Model", 3]}) is None
    assert _store.reads({"cell": "Tax rate"}) == "Tax rate"
    assert _store.reads({"range": {"columns": ["Orders", ["qty", 1, "price"]]}}) == "Orders[qty, price]"
    assert _store.reads({"range": {"columns": ["Orders", "qty"]}}) is None
    assert _store.reads({"range": {"columns": [3, ["qty"]]}}) is None
    item = _store.table_item({"name": "x", "dtype": "Float64", "expr": "pl.col('a') * 2", "about": "twice"})
    assert item == {"name": "x", "dtype": "Float64", "expr": "pl.col('a') * 2", "about": "twice",
                    "logic": "pl.col('a') * 2", "state": "calculated"}  # fmt: skip
    kept = _store.table_item({"name": "y", "dtype": "Int64", "formula": "A1", "logic": "[@a]", "inputs": [
        {"column": "a"}, {"column": "a"}, {"column": "b"}]})  # fmt: skip
    assert kept["state"] == "kept"
    assert kept["reads"] == ["a", "b"]


def test_tables_made_from_others_are_said_and_read(tmp_path: Path) -> None:
    d = store(tmp_path)
    note = {"version": 1, "region": "Big", "kind": "derived", "columns": [{"name": "qty", "dtype": "Int64"}],
            "derived": {"source": "Model"}, "failed": "why", "about": "big orders", "key": ["qty"]}  # fmt: skip
    _store.write_parquet(B, d / "data" / "Big.parquet", pl.DataFrame({"qty": [4]}), note)
    big = next(t for t in _store.tables(B, d) if _store.at(t, "name") == "Big")
    assert _store.at(big, "failed") == "why"
    assert _store.at(big, "about") == "big orders"
    assert _store.read_region(B, d, "Big")["qty"].to_list() == [4]
    with pytest.raises(StoreError, match=r'^"Big" is made from "Model": its rows are changed there'):
        _store.patch(B, d, "Big", {"delete": [0]})
    lines, ok = _store.check(B, d)
    assert ok
    assert (
        lines[0]
        == "Big: derived, 1 columns, 1 rows; 0 calculated, 0 of them without the workbook, made from other tables"
    )
    # A region whose file is a table made from others: that one is named anew, the region gets its file.
    _store.write_parquet(B, d / "data" / "Orders.parquet", pl.DataFrame({"qty": [4]}), {**note, "region": "Orders"})
    _store.save_found(B, d, read_book((d / "workbook.xlsx").read_bytes()), (d / "workbook.xlsx").read_bytes(),
                      regions(read_book((d / "workbook.xlsx").read_bytes())))  # fmt: skip
    assert (d / "data" / "Orders_2.parquet").exists()


def test_notes_that_do_not_say_what_the_file_holds(tmp_path: Path) -> None:
    d = tmp_path / "plain"
    d.mkdir()
    bad = {"version": 3, "region": "other", "kind": "x", "columns": [{"name": "a"}, {"name": "zz", "dtype": "Int64"}]}
    _store.write_parquet(B, d / "t.parquet", pl.DataFrame({"a": [1], "b": [2]}), bad)
    cells = {"version": 1, "region": "c", "kind": "cells", "columns": [{"name": "nope", "dtype": "Int64"}]}
    _store.write_parquet(B, d / "c.parquet", pl.DataFrame({"x": [1]}), cells)
    good = {"version": 1, "region": "g", "kind": "cells", "columns": [{"name": "n", "dtype": "Int64", "formula": "1",
            "plan": 0}]}  # fmt: skip
    _store.write_parquet(B, d / "g.parquet", pl.DataFrame({"name": ["n"], "dtype": ["Int64"]}), good)
    pl.DataFrame({"x": [1]}).write_parquet(d / "j.parquet", metadata={"xlcells": "{"})
    lines, ok = _store.check(B, d)
    assert not ok
    assert lines[0].startswith('c: NOT AS PROMISED: a group of single values without the column "name"')
    assert lines[1] == "g: cells, 1 values, 1 rows; 1 calculated, 1 of them without the workbook"
    assert lines[2].startswith("j: its note is NOT JSON: ")
    assert lines[3].startswith('t: NOT AS PROMISED: version 3 (1 or 2); region "other" (the file is "t")')
    assert 'the column "a" says no dtype' in lines[3]
    assert 'the file has the column "b"' in lines[3]


def test_frames_and_their_columns(tmp_path: Path) -> None:
    with pytest.raises(StoreError, match=r'^column "a" has 1 values, not 2$'):
        _store.new_frame(2, [pl.Series("a", [1])])
    with pytest.raises(StoreError, match=r'^the column name "a" is used twice$'):
        _store.new_frame(1, [pl.Series("a", [1]), pl.Series("a", [2])])
    assert _store.new_frame(0, []).shape == (0, 0)
    d = store(tmp_path)
    with pytest.raises(ValueError, match=r"Nope"):
        _store.write_frame(B, d, "Model", pl.DataFrame({"name": ["Nope"], "number": [1.0]}))
    with pytest.raises(ValueError, match=r"must be a number"):
        _store.patch(B, d, "Model", {"set": [{"name": "Tax rate", "value": {"x": 1}}]})
    _store.put(d / "x", "a")
    assert _store.beside(d / "x").name == "x.new~"


def test_checks_hold_what_is_typed_in(tmp_path: Path) -> None:
    d = store(tmp_path)
    path = d / "data" / "Orders.parquet"
    note = _store.note_of(B, d, "data/Orders.parquet", {})
    for c in _store.items(_store.at(note, "columns")):
        if _store.at(c, "name") == "qty":
            _store.obj(c)["check"] = {"min": 1}  # type: ignore[index]
    _store.write_parquet(B, path, _store.read_parquet(B, path), note)
    with pytest.raises(StoreError, match=r"Nichts wurde geändert\.$"):
        _store.patch(B, d, "Orders", {"set": [{"row": 0, "column": "qty", "value": 0}, {"row": 1, "column": "qty",
                                                                                         "value": 0}]})  # fmt: skip
    assert _store.read_region(B, d, "Orders")["qty"][0] == 2
    assert _store.patch(B, d, "Orders", {"insert": {"rows": [{"item": "e", "qty": 3}]}}) == 5


def test_regions_that_would_change_stop_a_run(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _store.write_frame(B, d, "Orders", _store.read_region(B, d, "Orders"))
    calls: list[int] = []
    found_by = regions_like

    def fewer(book: object, known: object) -> list[object]:
        calls.append(1)
        out: list[object] = list(found_by(book, known))  # type: ignore[arg-type]
        return out[:-1] if len(calls) == 2 else out

    monkeypatch.setattr(_store, "regions_like", fewer)
    with pytest.raises(StoreError, match=r'^regions_change\(\): .*\(no more: \["Model"\]; new: \[\]\)'):
        _store.run(B, d)
    # With cells typed in, the region that is no more leaves no file.
    calls.clear()
    report = _store.set_cells(B, d, [("Sales", "Z1", "1")])
    assert report.regions_gone == ["Model"]
    assert not (d / "data" / "Model.parquet").exists()


def test_set_logic_refuses_what_is_not_there(tmp_path: Path) -> None:
    wb = read_book(with_exceptions())
    found = regions(wb)
    assert found[0].kind == "table"
    with pytest.raises(StoreError, match=r'has no column "x"'):
        _store.set_logic(wb, found, found[0], "x", "1")
    with pytest.raises(StoreError, match=r'the formula "\(" is not understood'):
        _store.set_logic(wb, found, found[0], "b", "(")
    with pytest.raises(StoreError, match=r"neither a named cell"):
        _store.set_logic(wb, found, found[0], "b", "nope_name")
    empty = found[0].model_copy(update={"area": found[0].area.__class__(0, 0, 0, 0, 1), "header_rows": 1})
    with pytest.raises(StoreError, match=r"has no rows"):
        _store.set_logic(wb, found, empty, "b", "1")
    d = store(tmp_path)
    book = read_book((d / "workbook.xlsx").read_bytes())
    model = regions(book)[1]
    with pytest.raises(StoreError, match=r'has no cell "x"'):
        _store.set_logic(book, regions(book), model, "x", None)
    with pytest.raises(StoreError, match=r"neither a named cell"):
        _store.check_logic(d, "Orders", "amount", "nope_name")
    assert isinstance(RegionError("x"), ValueError)
    assert json.loads(json.dumps(_store.catalog(B, d)))["format"] == 1
