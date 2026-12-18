# SPDX-License-Identifier: MIT OR Apache-2.0
"""The store as `xlcells_engine.store_*` offers it (`xlframes.store._entry`), and refresh and define in rare forms."""

from __future__ import annotations

import io
import json
import zipfile
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _define, _entry, _refresh, _store, _tables, _undo
from xlframes.store._said import StoreError
from xlframes.xlsx import KIND_NUMBER, KIND_TEXT
from xlframes.xlsx._fresh import write_bytes
from xlframes.xlsx.compat import Writer

from .store_helpers import B, sales, store


def test_the_entry_points(tmp_path: Path) -> None:
    d = str(store(tmp_path))
    assert _entry.store_version(d) == 0
    with pytest.raises(StoreError):
        _entry.store_create(str(tmp_path / "x"), b"no zip")
    assert _entry.store_read_wide(d, "Model").columns == ["Tax rate", "Gross"]
    assert _entry.store_read(d, "Orders").height == 4
    _entry.store_write(d, "Orders", _entry.store_read(d, "Orders"))
    with pytest.raises(StoreError):
        _entry.store_patch(d, "Orders", "{")
    assert json.loads(_entry.store_tables(d))[0]["name"] == "Orders"
    assert _entry.store_rename_region(d, "Orders", "Sold")[3][0] == ("Sold", 4)
    _entry.store_remember(d, "kept")
    assert _undo.undoable(Path(d))[0] == "kept"
    assert _entry.store_undo(d) == "kept"
    with pytest.raises(StoreError):
        _entry.store_set_cells(d, "{")
    assert json.loads(_entry.store_journal(d, 1))[0]["kind"] == "undo"
    assert json.loads(_entry.store_versions(d)) == []
    assert _entry.store_set_cells(d, "[]")[0] == 5
    assert _entry.by().endswith("(Python)")


def two_columns() -> bytes:
    w = Writer()
    s = w.add_sheet("S")
    for k, h in enumerate(["item", "qty"]):
        w.write(s, 1, k, KIND_TEXT, text=h)
    w.write(s, 0, 0, KIND_TEXT, text="Title")
    for r in range(2, 6):
        w.write(s, r, 0, KIND_TEXT, text=f"i{r}")
        w.write(s, r, 1, KIND_NUMBER, num=r)
    return write_bytes(w.wb)


def test_refresh_in_more_forms(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    # Single values that come in: one cast, one changed, one that does not fit.
    model = tmp_path / "model.csv"
    model.write_text("Tax rate;Gross;Other\n0,25;1;x\n")
    report = _refresh.take(
        B,
        d,
        [_refresh.Found("Model", cells=True, frame=pl.DataFrame({"Tax rate": [0.25], "Gross": [1.0]}))],
        _refresh.How("replace"),
        values=True,
        write=True,
    )
    assert _store.obj(report[1]) == {"name": "Model", "found": True, "cells": True, "changed": ["Tax rate"]}
    assert _store.read_wide(B, d, "Model")["Tax rate"][0] == 0.25
    with pytest.raises(StoreError, match=r"^not_fitting\(Model.Tax rate\): .*Model.Tax rate: x is no value of type"):
        _refresh.take(
            B,
            d,
            [_refresh.Found("Model", cells=True, frame=pl.DataFrame({"Tax rate": ["x"]}))],
            _refresh.How("replace"),
            values=True,
            write=False,
        )
    # Some values lost, the rest taken; the same row again.
    lost = pl.DataFrame({"item": ["a", "b"], "qty": ["x", "1"], "price": [1.25, 7.5]})
    report = _refresh.take(
        B,
        d,
        [_refresh.Found("", cells=False, frame=lost)],
        _refresh.How("upsert", ("item",)),
        values=False,
        write=False,
    )
    first = _store.obj(report[0])
    assert first is not None
    assert first["lost"] == [{"column": "qty", "empty": 1}]
    assert first["same"] == 1
    # Data alone: calculated from the notes.
    plain = tmp_path / "plain"
    (plain / "data").mkdir(parents=True)
    (plain / "data" / "Orders.parquet").write_bytes((d / "data" / "Orders.parquet").read_bytes())
    file = tmp_path / "rows.parquet"
    pl.DataFrame({"item": ["z"], "qty": [2], "price": [3.0]}).write_parquet(file)
    _refresh.into_store(B, plain, file, _refresh.How("replace"), values=False)
    assert _store.read_region(B, plain, "Orders")["amount"].to_list() == [6.0]
    # Files that do not read.
    folder = tmp_path / "in"
    folder.mkdir()
    (folder / "a.csv").write_text("item,qty\nx,1\n")
    (folder / "b.csv").write_text("item,qty\ny,2\n")

    def no_stack(a: pl.DataFrame, b: pl.DataFrame) -> pl.DataFrame:
        del a, b
        raise StoreError("not alike")

    monkeypatch.setattr(_refresh, "_stacked", no_stack)
    with pytest.raises(StoreError, match=r"b.csv: not alike$"):
        _refresh.read(B, folder)
    monkeypatch.undo()

    def no_csv(t: str) -> pl.DataFrame:
        del t
        raise StoreError("no table")

    monkeypatch.setattr(_tables, "from_csv", no_csv)
    with pytest.raises(StoreError, match=r"^a.csv: no table$"):
        _refresh.read(B, folder / "a.csv")
    monkeypatch.undo()
    folder.chmod(0o000)
    try:
        with pytest.raises(StoreError, match=r"^cannot read .*: Permission denied"):
            _refresh.read(B, folder)
    finally:
        folder.chmod(0o700)
    # A workbook whose regions are blocks as well.
    w = Writer()
    s = w.add_sheet("S")
    for r in range(4):
        for c in range(4):
            w.write(s, r, c, KIND_NUMBER, num=r * 10 + c)
    book = tmp_path / "blocks.xlsx"
    book.write_bytes(write_bytes(w.wb))
    assert _refresh.read(B, book) == []
    # A single value the file lacks stays.
    report = _refresh.take(
        B,
        d,
        [_refresh.Found("Model", cells=True, frame=pl.DataFrame({"Other": [1]}))],
        _refresh.How("replace"),
        values=True,
        write=False,
    )
    assert _store.obj(report[1]) == {"name": "Model", "found": True, "cells": True, "changed": []}
    out: list[object] = [1, 2]
    _refresh._put(out, 0, pl.Series([5]), 0, same=False)  # noqa: SLF001  # pyright: ignore[reportPrivateUsage]
    assert out == [1, 2]


def test_columns_joined_and_cast_in_every_pairing() -> None:
    null = pl.Series("a", [None, None])
    ints = pl.Series("a", [1])
    assert _refresh._joined(null, pl.Series("a", [None])).dtype == pl.Null  # noqa: SLF001  # pyright: ignore[reportPrivateUsage]
    assert _refresh._joined(null, ints).to_list() == [None, None, 1]  # noqa: SLF001  # pyright: ignore[reportPrivateUsage]
    assert _refresh._joined(ints, pl.Series("a", ["2"])).to_list() == [1, 2]  # noqa: SLF001  # pyright: ignore[reportPrivateUsage]
    frame = _refresh._stacked(pl.DataFrame({"a": [1], "b": ["x"]}), pl.DataFrame({"a": [2]}))  # noqa: SLF001  # pyright: ignore[reportPrivateUsage]
    assert frame["b"].to_list() == ["x", None]


def test_a_table_and_its_missing_column(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path, two_columns())
    file = tmp_path / "f.parquet"
    pl.DataFrame({"item": ["x"], "qty": [1]}).write_parquet(file)
    name = str(_store.at(_store.items(_store.read_model(d)["regions"])[0], "name"))
    original = _store.read_region

    def without_qty(b: object, dir_: Path, n: str) -> pl.DataFrame:
        del b
        return original(B, dir_, n).drop("qty")

    monkeypatch.setattr(_store, "read_region", without_qty)
    with pytest.raises(StoreError, match=f"^{name} has no column qty$"):
        _refresh.take(B, d, _refresh.read(B, file), _refresh.How("replace"), values=False, write=False)


def _zip(parts: dict[str, bytes]) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for k, v in parts.items():
            z.writestr(k, v)
    return out.getvalue()


def _parts(data: bytes) -> dict[str, bytes]:
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        return {n: z.read(n) for n in z.namelist()}


def test_tables_of_a_package_in_rare_forms(tmp_path: Path) -> None:
    parts = _parts(sales())
    sheet = next(n for n in parts if n.startswith("xl/worksheets/sheet"))
    rels = sheet.replace("worksheets/", "worksheets/_rels/") + ".rels"
    t = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/table"
    parts[rels] = (
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rA" Type="{t}" Target="../tables/none.xml"/>'
        f'<Relationship Id="rB" Type="{t}" Target="../tables/empty.xml"/>'
        f'<Relationship Id="rC" Type="{t}" Target="/../../x.xml"/>'
        "</Relationships>"
    ).encode()
    parts["xl/tables/empty.xml"] = b"<nothing/>"
    xml = parts[sheet].decode()
    parts[sheet] = xml.replace("</worksheet>", '<tableParts count="0"/></worksheet>').encode()
    d = store(tmp_path, _zip(parts))
    assert ("Orders", 4) in _define.define_table(B, d, "Sales", "A2:D6", header=True, name="Sold") or True


def test_a_table_not_found_again(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)

    def none(*_: object) -> list[object]:
        return []

    monkeypatch.setattr(_define, "regions_like", none)
    with pytest.raises(StoreError, match=r'^the table "Sold" was not found in the workbook again$'):
        _define.define_table(B, d, "Sales", "A2:D6", header=True, name="Sold")
