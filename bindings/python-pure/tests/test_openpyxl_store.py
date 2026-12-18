# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Stores through the facade: `wb.to_store`, `open_store`, every method of `Store`, notes, programs and ports."""

from __future__ import annotations

import pathlib

import polars as pl
import pytest

import xlframes.openpyxl as xo
from xlframes.openpyxl import _regions, _store
from xlframes.openpyxl._store import Store
from xlframes.store import _entry


def workbook() -> xo.Workbook:
    wb = xo.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Orders"
    ws.append(["item", "qty", "price", "total"])
    for row, (item, qty, price) in enumerate([("a", 2, 1.5), ("b", 3, 2.0), ("c", 1, 4.0)], start=2):
        ws.append([item, qty, price, f"=B{row}*C{row}"])
    other = wb.create_sheet("Model")
    other.append(["rate", 0.5])
    other.append(["base", 10])
    other.append(["result", "=B1*B2"])
    return wb


def months() -> xo.Workbook:
    wb = xo.Workbook()
    for k, month in enumerate(["Jan", "Feb"]):
        ws = wb.active if k == 0 else wb.create_sheet(month)
        assert ws is not None
        ws.title = month
        ws.append(["item", "plan", "actual"])
        for r in range(2):
            ws.append([f"item{r}", 10 * (k + 1) + r, 12.5])
    return wb


def test_a_store_read_written_run_and_taken_back(tmp_path: pathlib.Path) -> None:
    wb = workbook()
    store = wb.to_store(tmp_path / "s")
    assert isinstance(store, Store)
    assert list(store.regions) == ["Orders", "Model"]
    assert store.stacks == {}
    before = store.arrival
    assert before is None
    assert "Orders (table Orders!A1:D4)" in repr(store)
    assert "    total: Null  =[@qty]*[@price]" in repr(store)
    report = store.run()
    assert report["regions"] == {"Orders": 3, "Model": 3}
    assert store.arrival is not None
    assert store.read("Orders")["total"].to_list() == [3.0, 6.0, 4.0]
    assert store.values("Model") == {"rate": 0.5, "base": 10, "result": 5.0}
    with pytest.raises(ValueError, match="'Orders' is a table of 3 rows, not single cells: use read"):
        store.values("Orders")
    assert store.cell("Orders", 1, "item") == "b"
    store.write("Orders", pl.DataFrame({"item": ["x"], "qty": [4], "price": [2.5]}))
    store.run()
    assert store.read("Orders")["total"].to_list() == [10.0]
    store.patch("Orders", set=[{"row": 0, "column": "qty", "value": 5}], insert=[{"item": "y", "qty": 1}], at=0)
    store.patch("Orders", delete=[0])
    assert store.undo() is not None
    store.set_values("Model", {"rate": 2.0}, base=3)
    store.run()
    assert store.values("Model")["result"] == 6.0
    store.set_logic("Orders", "total", "=[@qty]*[@price]*rate")
    assert store.run()["logic_changed"] == [("Orders", "total")]
    with pytest.raises(KeyError, match="no region named 'Nope'"):
        store.set_logic("Nope", "x", None)
    with pytest.raises(KeyError, match="'Orders' has no column or cell 'x'"):
        store.set_logic("Orders", "x", None)
    assert store.set_cells("Model", {"B1": 1})["regions"] == {"Orders": 2, "Model": 3}
    store.rename("Model", "Inputs")
    assert "Inputs" in store.regions
    assert store.version == store.reload().version
    store.mark("v1")
    assert [v["name"] for v in store.versions()] == ["v1"]
    store.set_values("Inputs", rate=9.0)
    store.restore("v1")
    assert store.values("Inputs")["rate"] == 1
    assert store.journal(3)[0]["kind"] == "restore"
    model = store.model
    store.save_model(model)
    assert store.model == model
    assert set(store.notes) == {"Orders", "Inputs"}
    (tmp_path / "s" / "data" / "Orders.parquet").write_bytes(
        _write_plain(store.read("Orders"), tmp_path / "plain.parquet")
    )
    assert store.notes["Orders"] is not None
    assert store.workbook()["Orders"].cell(row=2, column=4).value is not None


def _write_plain(frame: pl.DataFrame, path: pathlib.Path) -> bytes:
    frame.write_parquet(path)
    return path.read_bytes()


def test_a_store_of_sheets_built_alike(tmp_path: pathlib.Path) -> None:
    store = months().to_store(tmp_path / "m")
    assert list(store.stacks) == ["stack"]
    assert "stack (stack of Jan, Feb)" in repr(store)
    store.set_logic("stack", "plan", None)
    assert store.add_sheet("Jan", "Mar") == ["Mar"]
    assert store.define_table("Mar", "A1:C3", "March") == [("Jan", 2), ("Feb", 2), ("March", 2)]


def test_a_store_without_its_workbook(tmp_path: pathlib.Path) -> None:
    store = workbook().to_store(tmp_path / "s")
    store.run()
    assert store.detach()["kept"] == []
    store.new_table("Rates", {"region": "String", "rate": "Float64"})
    store.new_table("Tags", ["tag"])
    store.add_column("Orders", "region", "String")
    store.set_format("Orders", "price", '#,##0.00 "€"')
    store.set_formula("Orders", "net", "=qty*price")
    store.set_formula("Orders", "net", None)
    store.write("Rates", pl.DataFrame({"region": ["n"], "rate": [1.0]}))
    store.set_key("Rates", ["region"])
    store.set_relation("Orders", "region", "Rates", to="region", name="rate")
    store.set_relation("Orders", ["region"], "Rates")
    assert store.relations_proposed("Tags") == []
    store.lookup_column("Orders", "rate", "rate", name="its rate")
    store.drop_relation("Orders", "rate")
    store.set_measure("Orders", "Sum", "=SUM(qty)", format="0")
    store.set_column("Orders", "item", about="what")
    store.set_table("Orders", about="the orders")
    store.set_type("Orders", "qty", "Float64")
    store.rename_column("Orders", "item", "article")
    store.move_column("Orders", "article", 1)
    values: dict[str, object] = {"qty": "sum", "n": ("count", "qty"), "top": 'pl.col("price").max()'}
    store.derive("ByArticle", "Orders", group="article", values=values, sort=["article", ("qty", "desc")],
                 filter='pl.col("qty") > 0', every=None, chart={"kind": "bar"})  # fmt: skip
    store.derive("Joined", "Orders", join="Rates", on={"region": "region"})
    store.derive("Joined", "Orders", join="Rates", on="region", sort="article")
    store.derive("Stepped", steps=[{"op": "source", "table": "Orders"}], chart={"kind": "bar"})
    store.derive("Stepped", steps=[{"op": "source", "table": "Orders"}])
    store.drop_table("Joined")
    with pytest.raises(ValueError, match="truncate"):
        store.derive("Monthly", "Orders", group="article", every={"article": "month"})
    store.write("Tags", pl.DataFrame({"tag": ["t"]}))
    store.reshape("Tags", "nest", columns=["tag"], into="pair")
    assert store.cell("Tags", 0, "pair") == {"tag": "t"}
    store.add_column("Orders", "spare")
    store.drop_column("Orders", "spare")
    store.rename_table("Tags", "Labels")
    store.adopt()
    assert "Labels" in store.tables
    assert store.recalculate()["kept"] == []
    assert store.to_excel(tmp_path / "out.xlsx", "Labels") == []
    assert (tmp_path / "out.xlsx").exists()


def test_proposed_relations(tmp_path: pathlib.Path) -> None:
    store = workbook().to_store(tmp_path / "s")
    store.detach()
    store.new_table("Items", {"item": "String"})
    store.write("Items", pl.DataFrame({"item": ["a", "b", "c", "d"]}))
    store.new_table("Prices", {"price": "Float64"})
    store.new_table("Few", {"item": "String"})
    store.write("Few", pl.DataFrame({"item": ["a"]}))
    assert store.relations_proposed("Orders") == [
        {"name": "items", "columns": ["item"], "table": "Items", "to": ["item"]}
    ]
    store.set_key("Items", ["item"])
    store.set_relation("Orders", "item", "Items")
    assert store.relations_proposed("Orders") == []


def test_refresh(tmp_path: pathlib.Path) -> None:
    store = workbook().to_store(tmp_path / "s")
    pl.DataFrame({"item": ["z"], "qty": [1], "price": [1.0]}).write_csv(tmp_path / "new.csv")
    preview = store.refresh_preview(tmp_path / "new.csv", key="item", how="upsert")
    assert isinstance(preview, list)
    assert isinstance(store.refresh(tmp_path / "new.csv", how="append"), list)


def test_ports_programs_notes(tmp_path: pathlib.Path) -> None:
    wb = workbook()
    store = wb.to_store(tmp_path / "s")
    with pytest.raises(ValueError, match="accuracy is 'auto', 'plain' or 'exact', not 'x'"):
        store.to_port(tmp_path / "p", accuracy="x")
    port = store.to_port(tmp_path / "p", accuracy="plain")
    items = port["items"]
    assert isinstance(items, list)
    assert {"region", "how"} <= set(items[0])  # pyright: ignore[reportUnknownArgumentType]
    assert isinstance(port["summary"], str)
    data = str(tmp_path / "s" / "data" / "Orders.parquet")
    note = xo.read_note(data)
    assert isinstance(note, dict)
    assert note["region"] == "Orders"
    assert xo.read_note(_plain(tmp_path)) is None
    assert xo.recalculate([data, str(tmp_path / "s" / "data" / "Model.parquet")])["kept"] == []
    with pytest.raises(ValueError, match="carries no note"):
        xo.recalculate([_plain(tmp_path)])
    bad = tmp_path / "bad.parquet"
    pl.DataFrame({"a": [1]}).write_parquet(bad, metadata={"xlcells": "{not json"})
    with pytest.raises(ValueError, match="is not JSON"):
        xo.recalculate([str(bad)])
    with pytest.raises(ValueError, match="the arguments are not JSON"):
        _entry.store_change(str(tmp_path / "s"), "detach", "{nope")
    assert xo.open_store(str(tmp_path / "s")).path == str(tmp_path / "s")
    with pytest.raises(FileNotFoundError, match="is not a store"):
        xo.open_store(str(tmp_path / "p" / "port"))
    plain_dir = tmp_path / "plain"
    plain_dir.mkdir()
    pl.DataFrame({"a": [1]}).write_parquet(plain_dir / "a.parquet")
    assert Store(plain_dir).tables == {}


def _plain(tmp_path: pathlib.Path) -> str:
    path = tmp_path / "plain.parquet"
    pl.DataFrame({"a": [1]}).write_parquet(path)
    return str(path)


def test_polars_code() -> None:
    wb = workbook()
    wb.calculate()
    with pytest.raises(ValueError, match="accuracy is 'auto'"):
        wb.to_polars_code(accuracy="x")
    plain = wb.to_polars_code("w.xlsx", accuracy="plain")
    assert "import xlframes.openpyxl as xo" in plain
    assert "(written by xlframes)" in plain
    assert [i[3] for i in plain.items] == ["polars", "polars"]
    assert "Orders[total] =B2*C2: polars" in plain.summary()
    exact = wb.to_polars_code("w.xlsx", accuracy="exact")
    assert {i[3] for i in exact.items} == {"plan"}
    auto = wb.to_polars_code("w.xlsx")
    assert [i[3] for i in auto.items] == ["polars", "polars"]


def test_polars_code_leaves_what_differs_to_the_engine(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = workbook()
    wb.calculate()
    real = _entry.polars_program

    def broken(book: object, file: str, exact: bool = False, engine: list[tuple[str, str]] | None = None) -> object:  # noqa: FBT001, FBT002
        source, items, check_line, statement = real(book, file, exact, engine)  # type: ignore[arg-type]
        if engine:
            return source, items, check_line, statement
        # The first item's check expression gives another value, the second's statements fail.
        first = (*items[0][:7], "pl.DataFrame({'total': [0.0, 0.0, 0.0]})")
        second = items[1]
        lines = source.splitlines()
        lines[second[5] - 1] = "raise RuntimeError('no')"
        return "\n".join(lines), [first, second], check_line, statement

    monkeypatch.setattr(_entry, "polars_program", broken)
    auto = wb.to_polars_code("w.xlsx")
    reasons = {i[1]: i[4] for i in auto.items}
    assert reasons["total"] == "its Polars form does not give the workbook's value"
    assert reasons["result"] == "its Polars form fails: RuntimeError: no"


def test_polars_code_takes_what_the_engine_gives(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = workbook()
    wb.calculate()
    real = _entry.polars_program

    def asked(book: object, file: str, exact: bool = False, engine: list[tuple[str, str]] | None = None) -> object:  # noqa: FBT001, FBT002
        source, items, check_line, statement = real(book, file, exact, engine)  # type: ignore[arg-type]
        # Items left to the engine are taken from it, as the program does.
        return source, [(*i[:3], "engine", "asked for", *i[5:]) for i in items], check_line, statement

    monkeypatch.setattr(_entry, "polars_program", asked)
    assert [i[3:] for i in wb.to_polars_code("w.xlsx").items] == [("engine", "asked for")] * 2


def test_polars_code_that_cannot_load_is_exact(monkeypatch: pytest.MonkeyPatch) -> None:
    wb = workbook()
    real = _entry.polars_program

    def unloadable(book: object, file: str, exact: bool = False, engine: list[tuple[str, str]] | None = None) -> object:  # noqa: FBT001, FBT002
        source, items, check_line, statement = real(book, file, exact, engine)  # type: ignore[arg-type]
        return "raise RuntimeError('no data')\n" + source, items, check_line, statement

    monkeypatch.setattr(_entry, "polars_program", unloadable)
    assert {i[3] for i in wb.to_polars_code("w.xlsx").items} == {"plan"}


def test_workbook_is_looked_up_when_asked_for() -> None:
    assert _store.__getattr__("Workbook") is xo.Workbook
    with pytest.raises(AttributeError, match="Nope"):
        _store.__getattr__("Nope")


def test_polars_code_item_text() -> None:
    code = _regions.PolarsCode("x = 1")
    code.items = [("R", "n", "A1", "engine", "why")]
    assert code.summary() == "R[n] =A1: engine (why)"


def test_json_helpers() -> None:
    with pytest.raises(TypeError, match="not a JSON object"):
        _store._dict([])
    with pytest.raises(TypeError, match="not a JSON list"):
        _store._list({})
    assert _store._list(None) == []
