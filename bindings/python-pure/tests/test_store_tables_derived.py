# SPDX-License-Identifier: MIT OR Apache-2.0
"""Tables made from others, built anew, and data that leaves its workbook (`xlframes.store._tables`)."""

from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _plans, _store, _tables
from xlframes.store._said import StoreError

from .store_helpers import store
from .store_tables_common import B, call, folder, note, read

ORDERS = pl.DataFrame(
    {"region": ["north", "south", "north", "west"], "qty": [1, 2, 3, 4], "price": [2.0, 2.5, 2.0, 5.0]}
)
REGIONS = pl.DataFrame({"name": ["north", "south"], "head": ["Ann", "Bo"]})


def _orders(tmp_path: Path) -> Path:
    d = folder(tmp_path, Orders=ORDERS, Regions=REGIONS)
    call(d, "adopt")
    call(d, "set_formula", table="Orders", column="amount", formula="qty*price")
    return d


def test_a_table_made_from_another_follows_it(tmp_path: Path) -> None:
    d = _orders(tmp_path)
    values = [
        {"name": "amount", "column": "amount", "how": "sum"},
        {"name": "orders", "how": "count"},
        {"name": "top", "expr": 'pl.col("amount").max()'},
    ]
    call(d, "derive", table="ByRegion", spec={"source": "Orders", "group": ["region"], "values": values})
    assert read(d, "ByRegion")["amount"].to_list() == [8.0, 5.0, 20.0]
    call(d, "set_formula", table="ByRegion", column="mean", formula="amount/orders")
    _store.patch(B, d, "Orders", {"set": [{"row": 0, "column": "qty", "value": 10}]})
    call(d, "recalculate")
    assert read(d, "ByRegion")["mean"].to_list() == [13.0, 5.0, 20.0]
    # What it is made of is not changed in it; its own columns are.
    with pytest.raises(StoreError, match="is what"):
        call(d, "set_formula", table="ByRegion", column="amount", formula="1")
    with pytest.raises(StoreError, match="it has the columns that gives"):
        call(d, "add_column", table="ByRegion", column="x")
    call(d, "move_column", table="ByRegion", column="mean", at=0)
    assert json.loads(note(d, "ByRegion"))["order"][0] == "mean"
    call(d, "set_type", table="ByRegion", column="orders", dtype="Float64")
    assert read(d, "ByRegion")["orders"].dtype == pl.Float64
    # Made anew, of the same name; refused where it would be made from itself or is data.
    call(d, "derive", table="ByRegion", spec={"source": "Orders", "group": ["region"], "values": values[:2]})
    call(d, "derive", table="Again", spec={"source": "ByRegion"})
    with pytest.raises(StoreError, match="made from itself"):
        call(d, "derive", table="ByRegion", spec={"source": "Again"})
    with pytest.raises(StoreError, match="is a table of data"):
        call(d, "derive", table="Orders", spec={"source": "Regions"})
    with pytest.raises(StoreError, match="needs `source`"):
        call(d, "derive", table="X", spec={"group": ["a"]})
    with pytest.raises(StoreError, match="ByRegion is made from"):
        call(d, "drop_table", table="Orders")
    with pytest.raises(StoreError, match="is what ByRegion is made from"):
        call(d, "drop_column", table="Orders", column="region")
    with pytest.raises(StoreError, match="no_table"):
        call(d, "derive", table="X", spec={"source": "Nowhere"})


def test_the_older_form_of_a_table_made_from_others_is_named_anew(tmp_path: Path) -> None:
    d = _orders(tmp_path)
    call(
        d,
        "derive",
        table="Rows",
        spec={
            "source": "Orders",
            "join": {"table": "Regions", "on": [["region", "name"]]},
            "filter": 'pl.col("qty") > 1',
            "sort": [{"column": "amount", "desc": True}],
        },
    )
    call(
        d,
        "derive",
        table="ByRegion",
        spec={
            "source": "Orders",
            "group": ["region"],
            "values": [{"name": "n", "column": "qty", "how": "sum"}, {"name": "e", "expr": 'pl.col("qty").sum()'}],
            "sort": [{"column": "region"}],
        },
    )
    call(
        d, "derive", table="Grand", spec={"source": "Orders", "values": [{"name": "n", "column": "qty", "how": "sum"}]}
    )
    call(d, "derive", table="Below", spec={"source": "Rows"})
    call(d, "set_formula", table="Below", column="twice", formula="qty*2")
    assert _tables.made_from(_tables.noted_files(B, d), "Orders", "price") == []
    call(d, "rename_column", table="Orders", column="qty", to="menge")
    rows = json.loads(note(d, "Rows"))["derived"]
    assert rows["filter"] == 'pl.col("menge") > 1'
    grouped = json.loads(note(d, "ByRegion"))["derived"]
    assert grouped["values"][0]["column"] == "menge"
    assert grouped["values"][1]["expr"] == 'pl.col("menge").sum()'
    assert json.loads(note(d, "Below"))["columns"][-1]["formula"] == "menge*2"
    call(d, "rename_column", table="Orders", column="region", to="area")
    call(d, "rename_column", table="Regions", column="name", to="gebiet")
    assert json.loads(note(d, "Rows"))["derived"]["join"]["on"] == [["area", "gebiet"]]
    call(d, "rename_table", table="Regions", to="Gebiete")
    call(d, "rename_table", table="Orders", to="Auftraege")
    assert json.loads(note(d, "Rows"))["derived"]["source"] == "Auftraege"
    assert json.loads(note(d, "Rows"))["derived"]["join"]["table"] == "Gebiete"
    assert read(d, "Below")["twice"].to_list() == [8, 6, 4]


def test_steps_are_named_anew(tmp_path: Path) -> None:
    d = folder(tmp_path, Orders=ORDERS)
    call(d, "adopt")
    steps = [{"op": "source", "table": "Orders"}, {"op": "filter", "when": 'pl.col("qty") > 1'}]
    call(d, "derive", table="Some", spec={"steps": steps})
    call(
        d,
        "derive",
        table="Sel",
        spec={"steps": [{"op": "source", "table": "Orders"}, {"op": "select", "columns": ["qty", "price"]}]},
    )
    call(d, "derive", table="Next", spec={"steps": [{"op": "source", "table": "Some"}]})
    call(d, "rename_column", table="Orders", column="qty", to="menge")
    assert json.loads(note(d, "Some"))["derived"]["steps"][1]["when"] == 'pl.col("menge") > 1'
    assert "menge" in read(d, "Next").columns
    call(d, "rename_table", table="Orders", to="O")
    assert json.loads(note(d, "Some"))["derived"]["steps"][0]["table"] == "O"
    with pytest.raises(StoreError, match="is what Sel, Some is made from"):
        call(d, "drop_column", table="O", column="menge")
    with pytest.raises(StoreError, match="is what Sel is made from"):
        call(d, "drop_column", table="O", column="price")


def test_a_table_made_from_others_that_cannot_be_made_keeps_its_rows(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    d = _orders(tmp_path)
    call(d, "derive", table="Some", spec={"source": "Orders"})
    real = B.derive

    def failing(spec: str, sources: list[tuple[str, Path]], path: Path, n: str) -> tuple[bool, str]:
        if "Orders" in spec and path.name == "Some.parquet":
            raise StoreError("cannot be made")
        return real(spec, sources, path, n)

    monkeypatch.setattr(B, "derive", failing)
    _store.patch(B, d, "Orders", {"set": [{"row": 0, "column": "qty", "value": 3}]})
    call(d, "recalculate")
    assert json.loads(note(d, "Some"))["failed"] == "cannot be made"
    assert read(d, "Some").height == 4


def test_dates_by_month_and_a_measure_format(tmp_path: Path) -> None:
    days = pl.DataFrame({"day": [dt.date(2026, 1, 5), dt.date(2026, 1, 20), dt.date(2026, 2, 3)], "n": [1, 2, 4]})
    d = folder(tmp_path, Days=days)
    call(d, "adopt")
    call(d, "set_measure", table="Days", name="Summe", formula="=SUMME(n)", format="0.0")
    call(d, "set_measure", table="Days", name="Plain", formula="=MAX(n)")
    call(d, "set_measure", table="Days", name="Other", formula="=MIN(n)", format="0")
    call(
        d,
        "derive",
        table="ByMonth",
        spec={
            "steps": [
                {"op": "source", "table": "Days"},
                {
                    "op": "group",
                    "by": ["day"],
                    "every": {"day": "month"},
                    "values": [
                        {"measure": "Summe"},
                        {"measure": "Plain"},
                        {"measure": "Other", "name": "o"},
                        {"name": "m", "column": "n", "how": "max"},
                    ],
                },
                {"op": "sort", "by": [{"column": "day"}]},
            ]
        },
    )
    call(d, "derive", table="ByMonth", spec=json.loads(note(d, "ByMonth"))["derived"])
    columns = {c["name"]: c for c in json.loads(note(d, "ByMonth"))["columns"]}
    assert columns["Summe"]["format"] == "0.0"
    assert "format" not in columns["Plain"]
    assert read(d, "ByMonth").rows() == [
        (dt.date(2026, 1, 1), 3, 2, 1, 2),
        (dt.date(2026, 2, 1), 4, 4, 4, 4),
    ]
    with pytest.raises(StoreError, match="no measure"):
        call(
            d,
            "derive",
            table="X",
            spec={
                "steps": [{"op": "source", "table": "Days"}, {"op": "group", "by": [], "values": [{"measure": "Nope"}]}]
            },
        )
    _tables.measure_formats(B, d, "Nowhere")


def test_single_values_make_no_table(tmp_path: Path) -> None:
    d = folder(tmp_path, C=pl.DataFrame({"rate": [0.5]}), T=pl.DataFrame({"a": [1, 2]}))
    call(d, "adopt")
    n = json.loads(note(d, "C"))
    n["kind"] = "cells"
    B.write_parquet(d / "C.parquet", pl.read_parquet(d / "C.parquet"), json.dumps(n))
    with pytest.raises(StoreError, match="derive_cells"):
        call(d, "derive", table="X", spec={"source": "C"})
    # A formula of single values reads the others, and of a table the single values.
    call(d, "set_formula", table="C", column="twice", formula="=rate*2")
    call(d, "set_formula", table="T", column="b", formula="=a*rate")
    assert read(d, "T")["b"].to_list() == [0.5, 1.0]


def test_a_table_is_built_anew(tmp_path: Path) -> None:
    d = folder(
        tmp_path,
        S=pl.DataFrame(
            {
                "nr": [1, 2],
                "adresse": pl.Series(
                    [{"ort": "Köln", "nr": 5}, None], dtype=pl.Struct({"ort": pl.String, "nr": pl.Int64})
                ),
            }
        ),
        L=pl.DataFrame({"nr": [1, 2, 3], "tags": [["a", "b"], [], ["c"]]}),
        P=pl.DataFrame({"region": ["Nord", "Süd"], "jan": [1, 3], "feb": [2, None]}),
        N=pl.DataFrame({"name": ["Ada,Lovelace", "Kim"]}),
    )
    call(d, "adopt")
    call(d, "reshape", table="S", spec={"op": "unnest", "column": "adresse"})
    assert read(d, "S").columns == ["nr", "ort", "adresse_nr"]
    call(d, "reshape", table="S", spec={"op": "nest", "columns": ["ort", "adresse_nr"], "into": "adresse"})
    assert json.loads(note(d, "S"))["columns"][1]["polars"].startswith("Struct")
    call(d, "reshape", table="L", spec={"op": "explode", "column": "tags"})
    call(d, "reshape", table="L", spec={"op": "implode", "by": ["nr"]})
    call(d, "reshape", table="P", spec={"op": "unpivot", "on": ["jan", "feb"], "variable": "monat", "value": "wert"})
    call(d, "reshape", table="P", spec={"op": "pivot", "on": "monat", "values": "wert"})
    call(d, "reshape", table="N", spec={"op": "split", "column": "name", "sep": ",", "into": "columns"})
    assert read(d, "N").columns == ["name_1", "name_2"]
    with pytest.raises(StoreError, match="no way to build"):
        call(d, "reshape", table="N", spec={"op": "turn"})
    with pytest.raises(StoreError, match="no_column"):
        call(d, "reshape", table="P", spec={"op": "unpivot", "on": ["nope"]})
    call(d, "set_formula", table="P", column="sum", formula="jan+feb")
    with pytest.raises(StoreError, match="is calculated"):
        call(d, "reshape", table="P", spec={"op": "unpivot", "on": ["sum"]})
    with pytest.raises(StoreError, match=r"read by P\[sum\]"):
        call(d, "reshape", table="P", spec={"op": "unpivot", "on": ["jan"]})
    call(d, "derive", table="Q", spec={"source": "N", "group": ["name_1"], "values": [{"name": "n", "how": "count"}]})
    with pytest.raises(StoreError, match="is what Q is made from"):
        call(d, "reshape", table="N", spec={"op": "explode", "column": "name_1"})
    # A row of its own: rows that change would not know it any more.
    n = json.loads(note(d, "L"))
    n["columns"][0]["exceptions"] = [{"row": 0}]
    B.write_parquet(d / "L.parquet", pl.read_parquet(d / "L.parquet"), json.dumps(n))
    with pytest.raises(StoreError, match="keep a value or formula of their own"):
        call(d, "reshape", table="L", spec={"op": "explode", "column": "tags"})


def test_data_leaves_its_workbook(tmp_path: Path) -> None:
    d = store(tmp_path)
    _store.run(B, d)
    call(
        d,
        "derive",
        table="ByItem",
        spec={"source": "Orders", "group": ["item"], "values": [{"name": "qty", "column": "qty", "how": "sum"}]},
    )
    assert _tables.is_derived(B, d, "ByItem")
    call(d, "set_formula", table="ByItem", column="double", formula="qty*2")
    with pytest.raises(StoreError, match="has_workbook"):
        call(d, "set_formula", table="Orders", column="double", formula="qty*2")
    _store.patch(B, d, "Orders", {"set": [{"row": 0, "column": "qty", "value": 5}]})
    done = call(d, "detach")
    assert not (d / "workbook.xlsx").exists()
    assert ("Orders", "amount") in done.done
    sales = json.loads(note(d, "Orders"))
    assert next(c for c in sales["columns"] if c["name"] == "amount")["formula"].replace(" ", "") in (
        "qty*price",
        "[@qty]*[@price]",
    )
    call(d, "set_formula", table="Orders", column="double", formula="qty*2")
    assert read(d, "ByItem")["double"].to_list()[0] == 10


def test_detach_keeps_what_it_cannot_translate(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _store.run(B, d)
    n = json.loads(note(d, "Orders"))
    amount = next(c for c in n["columns"] if c["name"] == "amount")
    amount["exceptions"] = [{"row": 1, "logic": "[@qty]*3"}, {"row": 2}]
    amount["format"] = "0.00"
    B.write_parquet(d / "data" / "Orders.parquet", pl.read_parquet(d / "data" / "Orders.parquet"), json.dumps(n))
    real = _tables.planned

    def failing(b: object, items: object, table: str, column: str, written: str) -> tuple[dict[str, object], object]:
        if column == "Gross":
            raise StoreError("not translated")
        return real(b, items, table, column, written)  # type: ignore[arg-type]

    monkeypatch.setattr(_tables, "planned", failing)
    call(d, "detach")
    model = json.loads(note(d, "Model"))
    gross = next(c for c in model["columns"] if c["name"] == "Gross")
    assert gross["why"] == "not translated"
    assert "plan" not in gross
    sales = next(c for c in json.loads(note(d, "Orders"))["columns"] if c["name"] == "amount")
    assert sales["exceptions"][0]["row"] == 1
    assert sales["format"] == "0.00"


def test_a_plan_that_gives_other_values_than_the_workbook_is_not_taken(tmp_path: Path) -> None:
    d = store(tmp_path)
    _store.run(B, d)
    frame = pl.read_parquet(d / "data" / "Orders.parquet").with_columns(pl.Series("amount", [1.0, 2.0, 3.0, 4.0]))
    B.write_parquet(d / "data" / "Orders.parquet", frame, B.read_note(d / "data" / "Orders.parquet"))
    (d / ".pending").unlink(missing_ok=True)
    call(d, "detach")
    amount = next(c for c in json.loads(note(d, "Orders"))["columns"] if c["name"] == "amount")
    assert amount["why"].startswith("its translation gives other values than the workbook (row 1")


def test_values_compared_as_two_calculations_give_them() -> None:
    a = pl.Series([1.0, None, 3.0, float("nan")])
    b = pl.Series([1.0 + 1e-12, None, 4.0, float("nan")])
    assert [_tables.same_at(a, b, r) for r in range(4)] == [True, True, False, False]
    assert _tables.same_at(pl.Series([1]), pl.Series([1.0]), 0)
    assert _tables.same_at(pl.Series(["x"]), pl.Series(["x"]), 0)
    assert not _tables.same_at(pl.Series(["x"]), pl.Series([1]), 0)


def test_plans_tried_beside_a_workbook(tmp_path: Path) -> None:
    d = _orders(tmp_path)
    call(d, "set_formula", table="Regions", column="total", formula="=SUMIF(Orders[region], name, Orders[amount])")
    items = _tables.read_all(B, _tables.noted_files(B, d))
    total = _tables.objects(items[1][0]["columns"])[2]
    total["logic"] = total["formula"]
    del total["plan"]
    notes = _tables.lifted(B, items)
    assert "plan" in _tables.objects(notes[1]["columns"])[2]
    # One that cannot be translated, and one whose values are not the data's.
    total["formula"] = total["logic"] = "=nope*2"
    assert _tables.tried_plans(B, items, lambda c: _tables.key(c, "name") == "total")[1][0][1] == "total"
    total["formula"] = total["logic"] = "=SUMIF(Orders[region], name, Orders[qty])"
    failed = _tables.tried_plans(B, items, lambda c: _tables.key(c, "name") == "total")[1]
    assert failed[0][2].startswith("its translation gives other values")


def test_plans_that_fail_together_are_tried_alone(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = _orders(tmp_path)
    items = _tables.read_all(B, _tables.noted_files(B, d))
    notes = [n for n, _ in items]
    real = _plans.recalculate
    calls: list[int] = []

    def once_failing(ex: object, ns: object, frames: list[pl.DataFrame]) -> object:
        calls.append(1)
        if len(calls) == 1:
            raise StoreError("together not")
        return real(ex, ns, frames)  # type: ignore[arg-type]

    monkeypatch.setattr(_plans, "recalculate", once_failing)
    assert _tables.differing(B, items, notes, [(0, "amount")]) == []
    calls.clear()

    def always_failing(_ex: object, _ns: object, _frames: list[pl.DataFrame]) -> object:
        raise StoreError("never")

    monkeypatch.setattr(_plans, "recalculate", always_failing)
    assert _tables.differing(B, items, notes, [(0, "amount")]) == [(0, "amount", "never")]
    monkeypatch.setattr(_plans, "recalculate", real)
    assert _tables.differing(B, items, notes, [(0, "nope")]) == [(0, "nope", "the plan gave no column")]


def test_data_that_cannot_be_read_as_it_is(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = _orders(tmp_path)
    items = _tables.read_all(B, _tables.noted_files(B, d))
    items[0][0]["kind"] = "cells"

    def failing(_f: pl.DataFrame) -> pl.DataFrame:
        raise StoreError("no")

    monkeypatch.setattr(_store, "wide", failing)

    def long(_f: pl.DataFrame) -> bool:
        return True

    monkeypatch.setattr(_tables, "is_long", long)
    assert _tables.differing(B, items, [n for n, _ in items], [(0, "amount")]) == [
        (0, "amount", "the data cannot be read as it is")
    ]


def test_a_workbook_that_cannot_be_calculated_keeps_its_data(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    (d / ".pending").write_text("")

    def failing(_b: object, _d: Path) -> object:
        raise StoreError("broken")

    monkeypatch.setattr(_store, "run", failing)
    with pytest.raises(StoreError, match="cannot be: broken"):
        call(d, "detach")


def test_detach_without_a_workbook_to_read(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _store.run(B, d)

    def failing(_d: Path) -> object:
        raise StoreError("no workbook")

    monkeypatch.setattr(_store, "workbook_of", failing)
    call(d, "detach")
    assert not (d / "workbook.xlsx").exists()
