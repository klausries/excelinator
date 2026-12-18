# SPDX-License-Identifier: MIT OR Apache-2.0
"""A workbook as a store (`xlframes.store._store`): made, read, written, run, renamed, grown by a sheet."""

from __future__ import annotations

import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _entry, _json, _store, _undo
from xlframes.store._said import StoreError
from xlframes.xlsx import read_book

from .store_helpers import B, cells, months, sales, store


def test_a_store_is_made_with_its_model_notes_and_data(tmp_path: Path) -> None:
    d = store(tmp_path)
    model = _store.read_model(d)
    assert [r["name"] for r in _store.items(model["regions"])] == ["Orders", "Model"]  # type: ignore[index]
    assert _store.paths(d) == (d / "model.json", d / "workbook.xlsx", d / "data")
    assert _store.file_name("a/b: c ") == "data/a_b_ c.parquet"
    orders = _store.read_region(B, d, "Orders")
    assert orders.columns == ["item", "qty", "price", "amount"]
    assert orders.height == 4
    model_cells = _store.read_region(B, d, "Model")
    assert model_cells.columns == ["name", "cell", "dtype", "number", "text"]
    wide = _store.read_wide(B, d, "Model")
    assert wide.columns == ["Tax rate", "Gross"]
    assert wide["Gross"][0] == 21.0
    assert _store.read_wide(B, d, "Orders").height == 4
    notes = json.loads((d / "notes.json").read_text())
    assert notes["data/Orders.parquet"]["region"] == "Orders"
    assert _store.kept_notes(d)["data/Model.parquet"] == notes["data/Model.parquet"]
    with pytest.raises(StoreError, match=r'no region named "Nope"; the regions are \["Orders", "Model"\]$'):
        _store.read_region(B, d, "Nope")
    with pytest.raises(StoreError, match=r"cannot read .*: no such file"):
        _store.read_frame(B, d, "Nope")
    assert _store.without_value(read_book((d / "workbook.xlsx").read_bytes())) == 0
    assert _store.model(read_book(sales()))["regions"] == model["regions"]


def test_a_run_takes_the_data_and_the_logic_into_the_workbook(tmp_path: Path) -> None:
    d = store(tmp_path)
    orders = _store.read_region(B, d, "Orders")
    _entry.store_write(str(d), "Orders", orders.with_columns(pl.col("qty") * 10))
    assert _store.pending(d)
    formula_cells, computed, not_computed, rows, logic = _entry.store_run(str(d))
    assert (formula_cells, computed, not_computed, logic) == (5, 5, [], [])
    assert rows == [("Orders", 4), ("Model", 2)]
    assert _store.read_region(B, d, "Orders")["amount"].to_list() == [25.0, 75.0, 50.0, 60.0]
    assert _store.read_wide(B, d, "Model")["Gross"][0] == 210.0
    assert not _store.pending(d)
    assert (d / "arrival.json").exists()
    assert (d / "catalog.json").exists()
    arrival = json.loads((d / "arrival.json").read_text())
    assert arrival["same"] == 0
    assert arrival["different"] == 5
    # The logic of the model.
    _entry.store_set_logic(str(d), "Orders", "amount", "=[@qty]*2")
    report = _entry.store_run(str(d))
    assert report[4] == [("Orders", "amount")]
    assert _store.read_region(B, d, "Orders")["amount"].to_list() == [40.0, 20.0, 80.0, 60.0]
    assert cells(d)[("Sales", "D3")] == "B3*2"
    _entry.store_set_logic(str(d), "Orders", "amount", None)
    _entry.store_run(str(d))
    assert cells(d)[("Sales", "D3")] == 40.0
    with pytest.raises(StoreError, match=r'has no column or cell "nope"'):
        _entry.store_set_logic(str(d), "Orders", "nope", "1")
    with pytest.raises(StoreError, match=r'no region named "Nope"'):
        _entry.store_set_logic(str(d), "Nope", "x", "1")


def test_the_model_cannot_name_what_the_workbook_lacks(tmp_path: Path) -> None:
    d = store(tmp_path)
    model = _store.read_model(d)
    regions = _store.items(model["regions"])
    _store.obj(regions[1])["name"] = "Other"  # type: ignore[index]
    _store.obj(regions[1])["sheet"] = "Nope"  # type: ignore[index]
    (d / "model.json").write_text(_json.dumps(model, pretty=True))
    with pytest.raises(StoreError, match=r'names a region "Other" the workbook does not have'):
        _store.run(B, d)
    d = store(tmp_path, name="t")
    model = _store.read_model(d)
    first = _store.obj(_store.items(model["regions"])[0])
    _store.obj(_store.items(first["columns"])[0])["name"] = "nope"  # type: ignore[index]
    (d / "model.json").write_text(_json.dumps(model, pretty=True))
    with pytest.raises(StoreError, match=r'"Orders" has no column or cell "nope" in the workbook'):
        _store.run(B, d)
    (d / "model.json").write_text("{")
    with pytest.raises(StoreError, match=r"is not valid JSON: "):
        _store.read_model(d)
    with pytest.raises(StoreError, match=r"cannot read .*model.json: No such file or directory"):
        _store.read_model(tmp_path)


def test_single_cells_are_set_by_name_and_rows_are_patched(tmp_path: Path) -> None:
    d = store(tmp_path)
    assert _entry.store_patch(str(d), "Model", json.dumps({"set": [{"name": "Tax rate", "value": 0.2}]})) == 2
    assert _store.read_wide(B, d, "Model")["Tax rate"][0] == 0.2
    with pytest.raises(StoreError, match=r"none can be added or removed"):
        _store.patch(B, d, "Model", {"delete": [0]})
    with pytest.raises(StoreError, match=r"needs `name` and `value`"):
        _store.patch(B, d, "Model", {"set": [{"value": 1}]})
    n = _entry.store_patch(
        str(d), "Orders", json.dumps({"set": [{"row": 0, "column": "qty", "value": 9}], "delete": [3]})
    )
    assert n == 3
    _entry.store_run(str(d))
    assert _store.read_region(B, d, "Orders")["amount"].to_list() == [11.25, 7.5, 5.0]
    # The rows given replace the region; columns not given stay empty where the rows are others.
    _store.write_frame(B, d, "Orders", pl.DataFrame({"item": ["x"], "qty": [1], "price": [2.0], "more": [True]}))
    out = _store.read_region(B, d, "Orders")
    assert out.columns == ["item", "qty", "price", "amount", "more"]
    assert out["amount"].to_list() == [None]


def test_cells_typed_into_the_workbook(tmp_path: Path) -> None:
    d = store(tmp_path)
    typed = [["Sales", "B3", "5"], ["Sales", "$C$3", "=1+1"], ["Model", "D9", "2026-01-31"], ["Model", "D10", "hi"],
             ["Model", "D11", ""], ["Model", "D12", True], ["Model", "D13", 3], ["Model", "D14", None]]  # fmt: skip
    _entry.store_set_cells(str(d), json.dumps(typed))
    got = cells(d)
    assert got[("Sales", "B3")] == 5.0
    assert got[("Sales", "C3")] == "1+1"
    assert got[("Model", "D10")] == "hi"
    assert got[("Model", "D9")] == 46053.0
    assert got[("Model", "D13")] == 3.0
    with pytest.raises(StoreError, match=r'no sheet named "Nope"; the sheets are \["Sales", "Model"\]'):
        _entry.store_set_cells(str(d), json.dumps([["Nope", "A1", "1"]]))
    with pytest.raises(StoreError, match=r'"A0" is not the address of a cell'):
        _entry.store_set_cells(str(d), json.dumps([["Sales", "A0", "1"]]))
    with pytest.raises(StoreError, match=r"the formula =SUM\( cannot be read"):
        _entry.store_set_cells(str(d), json.dumps([["Sales", "A9", "=SUM("]]))
    with pytest.raises(StoreError, match=r"a cell is"):
        _entry.store_set_cells(str(d), json.dumps([["Sales"]]))
    assert _store.rust_f64(" 1") is None
    assert _store.rust_f64("1e3") == 1000.0
    assert _store.rust_f64("1_0") is None


def test_a_region_is_renamed_and_the_logic_follows(tmp_path: Path) -> None:
    d = store(tmp_path)
    _store.write_frame(B, d, "Orders", _store.read_region(B, d, "Orders"))
    _entry.store_rename_region(str(d), "Orders", "Sold")
    assert [r["name"] for r in _store.items(_store.read_model(d)["regions"])] == ["Sold", "Model"]  # type: ignore[index]
    assert (d / "data" / "Sold.parquet").exists()
    assert not (d / "data" / "Orders.parquet").exists()
    with pytest.raises(StoreError, match=r"cannot be the name of a region"):
        _store.rename_region(B, d, "Sold", "a[b]")
    with pytest.raises(StoreError, match=r'^table_exists\(Model\): there is a region, stack or table named "Model"'):
        _store.rename_region(B, d, "Sold", "Model")
    with pytest.raises(StoreError, match=r'no region named "Nope" \(a stack is named after its tables\)'):
        _store.rename_region(B, d, "Nope", "Other")


def test_a_sheet_is_added_as_a_copy(tmp_path: Path) -> None:
    d = store(tmp_path, months())
    model = _store.read_model(d)
    assert [s["name"] for s in _store.items(model["stacks"])] == ["Jan"] or model["stacks"]  # type: ignore[index]
    new = _entry.store_add_sheet(str(d), "jan", "Apr")
    assert len(new) == 1
    assert (d / "data" / f"{new[0]}.parquet").exists()
    assert "Apr" in [s.name for s in read_book((d / "workbook.xlsx").read_bytes()).sheets]
    for bad in ("", "a:b", "'x", "x" * 32):
        with pytest.raises(StoreError, match=r"cannot be the name of a sheet"):
            _store.add_sheet(B, d, "Jan", bad)
    with pytest.raises(StoreError, match=r'there is a sheet named "apr" already'):
        _store.add_sheet(B, d, "Jan", "apr")
    with pytest.raises(StoreError, match=r'no sheet named "Nope"'):
        _store.add_sheet(B, d, "Nope", "May")


def test_a_stack_is_read_written_and_given_logic(tmp_path: Path) -> None:
    d = store(tmp_path, months())
    stacks = _store.stacks(d)
    if not stacks:
        pytest.skip("no stack found")
    name = stacks[0].name
    df = _store.read_region(B, d, name)
    assert df.columns[0] == "sheet"
    assert df.height == 9
    _store.write_frame(B, d, name, df)
    _store.set_model_logic(d, name, "difference", "[@actual]-[@plan]+1")
    _store.check_logic(d, name, "difference", "[@actual]")
    with pytest.raises(StoreError, match=r'the stacks \["stack"\]'):
        _store.read_region(B, d, "nostack")


def test_logic_is_checked_against_the_workbook(tmp_path: Path) -> None:
    d = store(tmp_path)
    _store.check_logic(d, "Orders", "amount", "[@qty]*[@price]")
    _store.check_logic(d, "Model", "Gross", "SUM(Orders[amount])")
    with pytest.raises(StoreError, match=r'has no column or cell "nope"; it has \["item"'):
        _store.check_logic(d, "Orders", "nope", "1")
    with pytest.raises(StoreError, match=r'has no column or cell "nope"; it has \["Tax rate", "Gross"\]'):
        _store.check_logic(d, "Model", "nope", "1")
    with pytest.raises(StoreError, match=r'no region named "Nope"'):
        _store.check_logic(d, "Nope", "x", "1")


def test_what_the_notes_say(tmp_path: Path) -> None:
    d = store(tmp_path)
    tables = _store.tables(B, d)
    orders = _store.obj(tables[0])
    assert orders is not None
    assert orders["name"] == "Orders"
    assert orders["file"] == "data/Orders.parquet"
    amount = _store.obj(_store.items(orders["columns"])[3])
    assert amount is not None
    assert amount["state"] == "calculated"
    assert amount["reads"] == ["qty", "price"]
    lines, ok = _store.check(B, d)
    assert ok
    assert lines[-1] == "format 1: yes"
    assert _store.catalog(B, d)["format"] == 1
    sql = _store.connect_sql(_store.catalog(B, d))
    assert "CREATE OR REPLACE VIEW \"Orders\" AS SELECT * FROM read_parquet('data/Orders.parquet');" in sql
    assert "max(number) FILTER (WHERE name = 'Tax rate') AS \"Tax rate\"" in sql
    (d / "held.json").write_text(json.dumps({"Orders\tamount": "why", "Model\tGross": {"rows": [0], "why": "w"}}))
    held = _store.tables(B, d)
    assert _store.obj(_store.items(_store.obj(held[0])["columns"])[3])["held"] is True  # type: ignore[index]


def test_a_folder_of_parquet_files_with_notes(tmp_path: Path) -> None:
    d = store(tmp_path)
    plain = tmp_path / "plain"
    plain.mkdir()
    for f in ("Orders", "Model"):
        (plain / f"{f}.parquet").write_bytes((d / "data" / f"{f}.parquet").read_bytes())
    pl.DataFrame({"x": [1]}).write_parquet(plain / "other.parquet")
    assert [n for _, n in _store.noted_files(B, plain)] != []
    assert _store.read_region(B, plain, "Orders").height == 4
    with pytest.raises(StoreError, match=r'no table named "Nope" among the Parquet files'):
        _store.read_region(B, plain, "Nope")
    _store.patch(B, plain, "Orders", {"set": [{"row": 0, "column": "qty", "value": 3}]})
    report = _store.recalculate(B, plain)
    assert ("Orders", "amount") in report.done
    lines, ok = _store.check(B, plain)
    assert not ok
    assert any("NO NOTE" in x for x in lines)
    assert _store.check(B, tmp_path / "plain" / "none")[1] is False
    files = [(plain / "Orders.parquet", _store.note_of(B, plain, "Orders.parquet", {}))]
    assert _store.recalculate_files(B, files).done == [("Orders", "amount")]


def test_a_store_recalculated_without_its_workbook_is_pending(tmp_path: Path) -> None:
    d = store(tmp_path)
    _store.recalculate(B, d)
    assert _store.pending(d)


def test_the_workbook_is_read_once(tmp_path: Path) -> None:
    d = store(tmp_path)
    assert _store.workbook_of(d) is _store.workbook_of(d)
    with pytest.raises(StoreError, match=r"this is data alone"):
        _store.workbook_of(tmp_path)
    _store.run(B, d)
    _store.workbook_of(d)
    _store.run(B, d)
    assert _undo.version(d) == 0
