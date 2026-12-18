# SPDX-License-Identifier: MIT OR Apache-2.0
"""A table where the person says it is (`xlframes.store._define`), and the data of a file built alike (`_refresh`)."""

from __future__ import annotations

import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _define, _entry, _refresh, _store
from xlframes.store._said import StoreError
from xlframes.xlsx import KIND_NUMBER, KIND_TEXT
from xlframes.xlsx._fresh import write_bytes
from xlframes.xlsx.compat import Writer

from .store_helpers import B, sales, store


def plain() -> bytes:
    """A range of values without a header of text, and a labelled one beside."""
    w = Writer()
    s = w.add_sheet("Data")
    for r in range(3):
        w.write(s, r, 0, KIND_NUMBER, num=r + 1)
        w.write(s, r, 1, KIND_NUMBER, num=(r + 1) * 10)
    w.write(s, 5, 0, KIND_TEXT, text="x")
    w.write(s, 5, 1, KIND_TEXT, text="x")
    w.write(s, 6, 0, KIND_NUMBER, num=1)
    w.write(s, 6, 1, KIND_NUMBER, num=2)
    w.write(s, 8, 0, KIND_TEXT, text="a")
    w.write(s, 9, 0, KIND_NUMBER, num=1)
    return write_bytes(w.wb)


def test_names_of_tables() -> None:
    assert _define.table_name_ok("Sales_2026")
    assert not _define.table_name_ok("A1")
    assert not _define.table_name_ok("r")
    assert not _define.table_name_ok("1x")
    assert not _define.table_name_ok("")
    assert not _define.table_name_ok("a b")
    assert not _define.table_name_ok("x" * 256)


def test_a_range_becomes_an_excel_table(tmp_path: Path) -> None:
    d = store(tmp_path)
    regions = _entry.store_define_table(str(d), "Sales", "$a$2:$d$6", "Sold")
    assert regions[0] == ("Sold", 4)
    model = _store.read_model(d)
    sold = _store.obj(_store.items(model["regions"])[0])
    assert sold is not None
    assert sold["source"] == "excel table"
    assert sold["name"] == "Sold"
    assert _define.where_is(model, "sold") == ("Sales", "A2:D6")
    assert _define.where_is(model, "x") is None
    assert _define.where_is({}, "x") is None
    # Given anew: the same part takes the new range.
    assert _entry.store_define_table(str(d), "Sales", "A2:D5", "Sold")[0] == ("Sold", 3)
    with pytest.raises(StoreError, match=r"^table_name\(A1\)"):
        _define.define_table(B, d, "Sales", "A2:D5", header=True, name="A1")
    with pytest.raises(StoreError, match=r"^tables_overlap\(A3:D6\|Sold\)"):
        _define.define_table(B, d, "Sales", "A3:D6", header=False, name="Other")
    with pytest.raises(StoreError, match=r'"ZZ" is no range of the sheet "Sales"'):
        _define.define_table(B, d, "Sales", "zz", header=True, name="Other")
    with pytest.raises(StoreError, match=r"^table_rows\(A2:D2\): A2:D2 has no row of data under its header"):
        _define.define_table(B, d, "Sales", "A2:D2", header=True, name="Other")
    with pytest.raises(StoreError, match=r"^header_empty\(B1\)"):
        _define.define_table(B, d, "Model", "A1:B2", header=True, name="Other")
    with pytest.raises(StoreError, match=r"^table_exists\(Sold\): there is an Excel table \"Sold\" on another sheet"):
        _define.define_table(B, d, "Model", "A1:B2", header=False, name="Sold")


def test_a_range_without_a_header(tmp_path: Path) -> None:
    d = store(tmp_path, plain())
    (d / ".pending").write_text("")
    assert _store.pending(d)
    regions = _define.define_table(B, d, "Data", "A1:B3", header=False, name="Numbers")
    assert ("Numbers", 3) in regions
    assert _store.read_region(B, d, "Numbers").width == 2
    with pytest.raises(StoreError, match=r'^header_twice\(x\): the label "x" stands twice'):
        _define.define_table(B, d, "Data", "A6:B7", header=True, name="Twice")
    assert ("Single", 1) in _define.define_table(B, d, "Data", "A9:A10", header=True, name="Single")


def test_the_data_of_a_file_comes_in(tmp_path: Path) -> None:
    d = store(tmp_path)
    file = tmp_path / "next.csv"
    file.write_text("item;qty;price\ne;5;1,5\nf;6;2\n", encoding="utf-8")
    preview = json.loads(_entry.store_refresh(str(d), str(file), "replace", [], False, False))  # noqa: FBT003 - as the binding takes them
    assert preview[0]["before"] == 4
    assert preview[0]["after"] == 2
    assert _store.read_region(B, d, "Orders").height == 4
    report = json.loads(_entry.store_refresh(str(d), str(file), "append", [], False, True))  # noqa: FBT003 - as the binding takes them
    assert report[0]["after"] == 6
    assert _store.read_region(B, d, "Orders")["amount"].to_list()[-2:] == [7.5, 12.0]
    upsert = tmp_path / "up.parquet"
    pl.DataFrame({"item": ["a", "z"], "qty": [9, 1], "price": [1.0, 1.0], "note": ["n", "m"]}).write_parquet(upsert)
    report = json.loads(_entry.store_refresh(str(d), str(upsert), "upsert", ["item"], False, True))  # noqa: FBT003 - as the binding takes them
    assert report[0]["changed"] == 1
    assert report[0]["new"] == 1
    assert report[0]["more"] == ["note"]
    with pytest.raises(StoreError, match=r"upsert needs `key`"):
        _refresh.How.of("upsert", [])
    with pytest.raises(StoreError, match=r'`how` is replace, append or upsert, not "x"'):
        _refresh.How.of("x", [])
    assert _refresh.How.of(None, []) == _refresh.How("replace")
    with pytest.raises(StoreError, match=r'Orders: the key "nope" is no column of data'):
        _refresh.take(B, d, _refresh.read(B, upsert), _refresh.How.of("upsert", ["nope"]), values=False, write=False)


def test_a_file_that_does_not_fit(tmp_path: Path) -> None:
    d = store(tmp_path)
    other = tmp_path / "other.parquet"
    pl.DataFrame({"x": [1]}).write_parquet(other)
    with pytest.raises(StoreError, match=r'^not_alike\(\|"Orders": the file has no column "item", "qty", "price"\)'):
        _refresh.take(B, d, _refresh.read(B, other), _refresh.How("replace"), values=False, write=False)
    bad = tmp_path / "bad.parquet"
    pl.DataFrame({"item": ["a"], "qty": ["many"], "price": [1.0]}).write_parquet(bad)
    with pytest.raises(StoreError, match=r"^not_fitting\(Orders\[qty\]\): the file does not fit"):
        _refresh.take(B, d, _refresh.read(B, bad), _refresh.How("replace"), values=False, write=False)
    # Single values come by their name.
    book = tmp_path / "book.xlsx"
    book.write_bytes(sales())
    found = _refresh.read(B, book)
    assert [f.name for f in found] == ["Orders", "Model"]
    report = _refresh.take(B, d, found, _refresh.How("replace"), values=True, write=True)
    assert _store.obj(report[1]) == {"name": "Model", "found": True, "cells": True, "changed": []}


def test_a_folder_of_files_is_one_after_the_other(tmp_path: Path) -> None:
    folder = tmp_path / "in"
    folder.mkdir()
    (folder / "a.csv").write_text("item,qty\nx,1\n")
    (folder / "b.csv").write_text("item,qty\ny,2.5\n")
    (folder / ".hidden.csv").write_text("nope")
    found = _refresh.read(B, folder)
    assert len(found) == 1
    assert found[0].frame["item"].to_list() == ["x", "y"]
    assert _refresh.text_of(b"\x80 \x81 caf\xe9") == "€ \x81 café"
    assert _refresh.text_of("ä".encode()) == "ä"


def test_values_are_cast_as_the_column_takes_them() -> None:
    def cast(values: list[object], like: pl.Series) -> tuple[list[object], int]:
        out, lost = _refresh.cast_like(pl.Series("v", values), like)
        return out.to_list(), lost

    ints, floats = pl.Series([1], dtype=pl.Int64), pl.Series([1.0])
    assert cast(["1.234,0", "2", "x", None], ints) == ([1234, 2, None, None], 1)
    assert cast([1.0, 1.5], ints) == ([1, None], 1)
    assert cast([1, 2], floats) == ([1.0, 2.0], 0)
    assert cast(["1,5", " "], floats) == ([1.5, None], 0)
    assert cast(["ja", "Falsch", "?"], pl.Series([True])) == ([True, False, None], 1)
    days = pl.Series([0], dtype=pl.Int32).cast(pl.Date)
    assert cast(["2026-01-31"], days)[1] == 0
    moments = pl.Series([0], dtype=pl.Int64).cast(pl.Datetime("ms"))
    assert cast(["2026-01-31 10:00"], moments)[1] == 0
    assert (
        _refresh.cast_like(pl.Series([86_400_000 * 2], dtype=pl.Int64).cast(pl.Datetime("ms")), days)[0][0] is not None
    )
    assert _refresh.cast_like(pl.Series([2], dtype=pl.Int32).cast(pl.Date), moments)[0][0] is not None
    assert cast(["10:30"], pl.Series([0], dtype=pl.Int64).cast(pl.Time))[1] == 0
    assert cast(["1d"], pl.Series([0], dtype=pl.Int64).cast(pl.Duration("ms")))[1] == 0
    assert cast([1], pl.Series(["a"])) == (["1"], 0)
    assert cast([1], pl.Series([None])) == ([1], 0)
    assert _refresh.number("") is None
    assert _refresh.number("inf") is None
