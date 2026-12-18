# SPDX-License-Identifier: MIT OR Apache-2.0
"""Rare paths of the store, its history, `define` and `refresh`: files that fail, notes of every form."""

from __future__ import annotations

import contextlib
import json
from collections.abc import Callable
from pathlib import Path

import polars as pl
import pytest
from typing_extensions import override

from xlframes.engine import Calculation
from xlframes.regions import regions, regions_like
from xlframes.store import _checks, _define, _journal, _refresh, _store, _undo
from xlframes.store._polars import Polars
from xlframes.store._said import StoreError
from xlframes.xlsx import KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book, SheetInfo, read_book
from xlframes.xlsx._fresh import write_bytes
from xlframes.xlsx.compat import Writer

from .store_helpers import B, sales, store


def no_copies(*_: object) -> None:
    raise OSError(28, "No space left on device")


def test_copies_that_fail_are_said(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _undo.remember(d, "first")
    _journal.mark(d, "v", "me")
    _undo.changed(d, "me", None, "own", lambda: None)
    monkeypatch.setattr(_undo, "copy_all", no_copies)
    calls: list[tuple[str, Callable[[], object]]] = [
        ("cannot keep a copy in", lambda: _undo.remember(d, "x")),
        ("cannot keep a copy in", lambda: _journal.mark(d, "w", "me")),
        ("cannot keep a copy in", lambda: _journal.keep_outside(B, d)),
        ("cannot keep a copy in", lambda: _undo.tried(d, lambda _: 1)),
        ("cannot bring back", lambda: _journal.restore(d, "v")),
        ("cannot bring back", lambda: _undo.bring_back(d, d / ".undo")),
    ]
    for what, call in calls:
        with pytest.raises(StoreError, match=f"^{what} .*: No space left on device \\(os error 28\\)$"):
            call()
    _journal.keep_own(d)  # (nothing kept, nothing said)
    monkeypatch.undo()
    assert _undo.intact(tmp_path)
    (d / ".undo" / ".door").unlink()
    _undo.hold(d, _undo.Access.READ, "").release()


def test_files_that_cannot_be_removed_or_made(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    with pytest.raises(StoreError, match=r"^cannot read "):
        _undo.empty_but_history(tmp_path / "none")
    d = tmp_path / "d"
    d.mkdir()
    (d / "f").write_text("x")
    monkeypatch.setattr(Path, "unlink", no_copies)
    with pytest.raises(StoreError, match=r"^cannot remove .*f: No space left"):
        _undo.empty_but_history(d)
    monkeypatch.undo()
    blocked = tmp_path / "file"
    blocked.write_text("")
    with pytest.raises(StoreError, match=r"^cannot make "):
        _undo.opened(blocked / "s", "me", "open", lambda _: 1)
    # A file of a list that is gone meanwhile, a folder that cannot be read.
    out: list[str] = []
    _undo.list_files(tmp_path / "none", tmp_path, out)
    (d / "link").symlink_to(tmp_path / "gone")
    _undo.list_files(d, d, out)
    assert out == ["f\t1\t" + str((d / "f").stat().st_mtime_ns) + "\n"]
    (d / ".undo" / "0").mkdir(parents=True)
    (d / ".undo" / "0" / ".files").write_text("a\tb\n")
    assert _undo.kept_bytes(d) == 0


def test_files_from_outside_that_cannot_be_taken_back(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _undo.changed(d, "me", None, "own", lambda: None)
    (d / "data" / "Orders.parquet").unlink()
    pl.DataFrame({"x": [1]}).write_parquet(d / "data" / "Orders.parquet")
    import shutil  # noqa: PLC0415

    monkeypatch.setattr(shutil, "copyfile", no_copies)
    with pytest.raises(StoreError, match=r"^cannot bring back .*Orders.parquet"):
        _journal.discard_outside(d)


def test_a_holder_released_twice_and_a_door_held(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = tmp_path / "d"
    d.mkdir()
    _undo.hold(d, _undo.Access.ALONE, "x").release()
    import fcntl  # noqa: PLC0415
    import os  # noqa: PLC0415

    door = os.open(d / ".undo" / ".door", os.O_RDWR)
    fcntl.flock(door, fcntl.LOCK_EX)
    monkeypatch.setenv("XL_LOCK_WAIT", "0.05")
    try:
        with pytest.raises(StoreError, match=r"^held\("):
            _undo.hold(d, _undo.Access.READ, "reader")
    finally:
        os.close(door)


def test_the_model_and_its_regions_in_rare_forms(tmp_path: Path) -> None:
    d = store(tmp_path)
    model = _store.read_model(d)
    regions_ = _store.items(model["regions"])
    regions_.append({"kind": "table"})
    first = _store.obj(regions_[0])
    _store.items(first["columns"]).append({"dtype": "Int64"})  # type: ignore[index]
    (d / "model.json").write_text(json.dumps(model))
    _store.run(B, d)
    # Logic of single cells, and logic that cannot be.
    _store.set_model_logic(d, "Model", "Gross", "=SUM(Orders[qty])")
    _store.run(B, d)
    assert _store.read_wide(B, d, "Model")["Gross"][0] == 10.0
    _store.set_model_logic(d, "Orders", "amount", "nope_name")
    with pytest.raises(StoreError, match=r"^model.json, Orders\[amount\]: .*neither a named cell"):
        _store.run(B, d)
    _store.set_model_logic(d, "Orders", "amount", "[@qty]")
    (d / "data" / "Model.parquet").unlink()
    _store.run(B, d)
    model = _store.read_model(d)
    _store.obj(_store.items(model["regions"])[0])["columns"] = 3  # type: ignore[index]
    (d / "model.json").write_text(json.dumps(model))
    with pytest.raises(StoreError, match=r'^"Orders" has no columns$'):
        _store.set_model_logic(d, "Orders", "amount", None)


def test_single_cells_that_do_not_read_as_one_row(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)

    def broken(_: pl.DataFrame) -> pl.DataFrame:
        raise StoreError("no row")

    monkeypatch.setattr(_store, "to_wide", broken)
    with pytest.raises(StoreError, match=r"^Model: no row$"):
        _store.run(B, d)
    files = _store.noted_files(B, d)
    with pytest.raises(StoreError, match=r"Model.parquet: no row$"):
        _store.recalculate_files(B, files)


def test_arrival_tells_values_of_every_kind() -> None:
    w = Writer()
    s = w.add_sheet("S")
    w.write(s, 0, 0, KIND_TEXT, text="a", formula='"a"')
    w.write(s, 0, 1, KIND_BOOL, num=1, formula="TRUE")
    w.write(s, 0, 2, KIND_ERROR, text="#DIV/0!", formula="1/0")
    w.write(s, 0, 3, KIND_NUMBER, num=1, formula="1")
    w.write(s, 0, 4, KIND_NUMBER, num=1)
    wb = w.wb
    done = Book(sheets=wb.sheets, cells=wb.cells.copy())
    done.cells.text[0] = "b"
    out = _store.arrival(wb, done, Calculation(not_computed={"function X": 1, "other": 2}), b"no zip", regions(wb))
    assert out["same"] == 3
    assert out["different"] == 1
    assert out["functions"] == [{"why": "function X", "cells": 1}]
    assert out["first_different"] == [{"cell": "S!A1", "excel": "a", "here": "b"}]
    assert _store.arrival(wb, Book(sheets=wb.sheets), Calculation(), b"", [])["same"] == 0


def test_a_sheet_copied_loses_its_code_name() -> None:
    wb = read_book(sales())
    code = ("sheetPr", '<sheetPr codeName="Tabelle1" filterMode="0"/>')
    wb.sheets[0].extra = [code, ("sheetPr", '<sheetPr codeName="x'),
                          ("sheetPr", "<sheetPr/>"), ("other", "<x/>")]  # fmt: skip
    to = _store.copy_sheet(wb, 0, "Copy")
    assert wb.sheets[to].extra[0] == ("sheetPr", '<sheetPr filterMode="0"/>')
    assert wb.sheets[to].extra[1] == ("sheetPr", '<sheetPr codeName="x')
    assert isinstance(wb.sheets[to], SheetInfo)
    assert wb.sheets[to].origin is None


def test_a_sheet_that_would_change_a_region(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    calls: list[int] = []
    found_by = regions_like

    def fewer(book: object, known: object) -> list[object]:
        calls.append(1)
        out: list[object] = list(found_by(book, known))  # type: ignore[arg-type]
        return [r for r in out if getattr(r, "name", "") != "Model"] if len(calls) == 2 else out

    monkeypatch.setattr(_store, "regions_like", fewer)
    with pytest.raises(StoreError, match=r'^with a sheet "Copy" the region "Model" would not be what it is$'):
        _store.add_sheet(B, d, "Sales", "Copy")
    monkeypatch.undo()
    (d / "model.json").write_text("{}")
    assert _store.add_sheet(B, d, "Sales", "Copy") == ["Orders_1"]


def test_tables_made_from_a_region_follow_its_name(tmp_path: Path) -> None:
    d = store(tmp_path)
    note = {"version": 1, "region": "Big", "kind": "derived", "columns": [{"name": "qty", "dtype": "Int64"}],
            "derived": {"source": "Orders", "join": {"table": "Orders", "on": ["qty"]}}}  # fmt: skip
    _store.write_parquet(B, d / "data" / "Big.parquet", pl.DataFrame({"qty": [4]}), note)
    other = {**note, "region": "Other", "derived": {"source": "Model"}}
    _store.write_parquet(B, d / "data" / "Other.parquet", pl.DataFrame({"qty": [4]}), other)
    with contextlib.suppress(ValueError):  # (what the tables made from others then do is theirs)
        _store.rename_region(B, d, "Orders", "Sold")
    assert any(_store.at(t, "name") == "Big" for t in _store.tables(B, d))
    derived = _store.at(_store.note_of(B, d, "data/Big.parquet", {}), "derived")
    assert _store.at(derived, "source") == "Sold"
    assert _store.at(_store.at(derived, "join"), "table") == "Sold"


def test_patches_in_rare_forms(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    plain = tmp_path / "plain"
    plain.mkdir()
    with pytest.raises(StoreError, match=r'no table named "Nope"'):
        _store.patch(B, plain, "Nope", {})
    # A table with a `derived` that reads nothing; a region whose file has no note.
    note: dict[str, object] = {"version": 1, "region": "Free", "kind": "derived", "derived": {}}
    note["columns"] = [{"name": "x", "dtype": "Int64"}]
    _store.write_parquet(B, d / "data" / "Free.parquet", pl.DataFrame({"x": [1]}), note)
    assert _store.patch(B, d, "Free", {"delete": [0]}) == 0
    (d / "notes.json").unlink()
    _store.read_region(B, d, "Orders").write_parquet(d / "data" / "Orders.parquet")
    assert _store.patch(B, d, "Orders", {"delete": [0]}) == 3
    # A check that cannot be worked out leaves the table as it was.
    d = store(tmp_path, name="t")
    path = d / "data" / "Orders.parquet"
    note2 = _store.note_of(B, d, "data/Orders.parquet", {})
    _store.obj(_store.items(_store.at(note2, "columns"))[1])["check"] = {"when": "=qty>0"}  # type: ignore[index]
    _store.write_parquet(B, path, _store.read_parquet(B, path), note2)
    assert _store.patch(B, d, "Orders", {"set": [{"row": 0, "column": "qty", "value": 1}], "delete": [0]}) == 3

    def fails(*_: object) -> list[object]:
        raise StoreError("cannot check")

    monkeypatch.setattr(_checks, "violations", fails)
    with pytest.raises(StoreError, match=r"^cannot check$"):
        _store.patch(B, d, "Orders", {"delete": [0]})
    assert _store.read_region(B, d, "Orders").height == 3


def test_a_region_beside_a_loose_file_and_one_without_rows(tmp_path: Path) -> None:
    d = store(tmp_path)
    pl.DataFrame({"x": [1]}).write_parquet(d / "data" / "Loose.parquet")
    with pytest.raises(StoreError, match=r'no region named "Loose"'):
        _store.read_region(B, d, "Loose")
    w = Writer()
    s = w.add_sheet("S")
    for k, h in enumerate(["item", "a", "b"]):
        w.write(s, 0, k, KIND_TEXT, text=h)
    for r in range(1, 4):
        w.write(s, r, 0, KIND_TEXT, text=f"i{r}")
        if r != 2:
            w.write(s, r, 1, KIND_NUMBER, num=r)
        w.write(s, r, 2, KIND_NUMBER, num=r)
    wb = read_book(write_bytes(w.wb))
    found = regions(wb)
    _store.set_logic(wb, found, found[0], "a", "[@b]*2")
    assert sum(1 for f in wb.cells.formula if f) == 3


def test_catalogs_in_rare_forms(tmp_path: Path) -> None:
    sql = _store.connect_sql({"tables": [{"name": "x"}, {"name": "c", "file": "c.parquet", "kind": "cells",
                                          "columns": [{"dtype": "Int64"}]}]})  # fmt: skip
    assert "CREATE" not in sql
    _store.write_outside(B, tmp_path / "none")
    assert not (tmp_path / "none").exists()


class HalfFailing(Polars):
    """A backend whose notes cannot be read."""

    @override
    def read_note(self, path: Path) -> str | None:
        del path
        raise StoreError("no note here")


def test_a_note_that_cannot_be_read(tmp_path: Path) -> None:
    d = store(tmp_path)
    lines, ok = _store.check(HalfFailing(), d)
    assert not ok
    assert lines[0] == "Model: its note is NOT READ: no note here"


def test_define_in_rare_forms(tmp_path: Path) -> None:
    assert _define.attr('<x a="1"', "b") is None
    assert _define.attr('<x a="1', "a") is None
    assert _define.heads("<t a><t b", "t") == ["<t a", "<t b"]
    d = store(tmp_path)
    with pytest.raises(StoreError, match=r'^"A1:B2" is no range of the sheet "Nope"'):
        _define.define_table(B, d, "Nope", "A1:B2", header=False, name="T")


def test_refresh_in_rare_forms(tmp_path: Path) -> None:
    with pytest.raises(StoreError, match=r"^cannot read .*none.csv: No such file"):
        _refresh.read(B, tmp_path / "none.csv")
    bad = tmp_path / "bad.xlsx"
    bad.write_bytes(b"no zip")
    with pytest.raises(StoreError, match=r"^bad.xlsx: "):
        _refresh.read(B, bad)
    folder = tmp_path / "in"
    folder.mkdir()
    (folder / "a.xlsx").write_bytes(sales())
    (folder / "b.xlsx").write_bytes(sales())
    found = _refresh.read(B, folder)
    assert [(f.name, f.frame.height) for f in found] == [("Orders", 8), ("Model", 1)]
    joined = _refresh.cast_like(pl.Series([None, None]), pl.Series([1]))
    assert joined[1] == 0
    d = store(tmp_path)
    empty = tmp_path / "empty.parquet"
    pl.DataFrame({"x": [1]}).write_parquet(empty)
    with pytest.raises(StoreError, match=r"^not_alike\("):
        _refresh.take(B, d, [*_refresh.read(B, empty), *_refresh.read(B, empty)], _refresh.How("replace"),
                      values=False, write=False)  # fmt: skip
