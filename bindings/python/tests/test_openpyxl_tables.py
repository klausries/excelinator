"""Data alone: a store that left its workbook, with formulas written by names, columns
and tables made and named anew: all through the store of the openpyxl-like interface."""
from pathlib import Path

import pytest

pl = pytest.importorskip("polars")
import xlcells.openpyxl as xo  # noqa: E402
from xlcells._needs_engine import engine  # noqa: E402

try:
    engine("The tests of tables")
except ImportError as e:
    pytest.skip(str(e), allow_module_level=True)

DATA = Path(__file__).resolve().parents[3] / "app" / "core" / "test" / "data"


def test_a_store_leaves_its_workbook_and_takes_formulas_by_names(tmp_path):
    store = xo.load_workbook(DATA / "model.xlsx").to_store(tmp_path / "model.store")
    store.run()
    before = store.read("Sales")["amount"].to_list()
    done = store.detach()
    assert not (tmp_path / "model.store" / "workbook.xlsx").exists()
    assert [k[1] for k in done["kept"]] == ["Today"], "only what depends on the moment is left"
    assert store.read("Sales")["amount"].to_list() == before

    # A formula by bare names; a new column; a table of its own that reads the first.
    store.set_formula("Sales", "amount", "=qty*price*10")
    assert store.read("Sales")["amount"].to_list() == [20, 40, 60, 80]
    store.set_formula("Sales", "double", "amount*2")
    store.new_table("Items", {"item": "String"})
    store.write("Items", pl.DataFrame({"item": ["item0", "item3", "none"]}))
    store.set_formula("Items", "total", "=SUMIF(Sales[item], item, Sales[double])")
    assert store.read("Items")["total"].to_list() == [40, 160, 0]

    # Data changed: what looks it up follows. A column named anew: the formulas follow.
    store.patch("Sales", set=[{"row": 0, "column": "qty", "value": 5}])
    store.recalculate()
    assert store.read("Items")["total"].to_list() == [200, 160, 0]
    store.rename_column("Sales", "double", "twice")
    assert next(c for c in store.tables["Items"]["columns"] if c["name"] == "total")["logic"].replace(" ", "") == "SUMIF(Sales[item],item,Sales[twice])"
    with pytest.raises(ValueError, match="Items\\[total\\]"):
        store.drop_column("Sales", "twice")
    # A column in another place, a table under another name: the formulas follow.
    store.move_column("Sales", "twice", 0)
    assert store.read("Sales").columns == ["twice", "item", "qty", "price", "amount"]
    store.rename_table("Sales", "Orders")
    assert "Orders" in store.tables and "Sales" not in store.tables
    assert next(c for c in store.tables["Items"]["columns"] if c["name"] == "total")["logic"].replace(" ", "") == "SUMIF(Orders[item],item,Orders[twice])"
    assert store.read("Items")["total"].to_list() == [200, 160, 0]
    store.rename_table("Orders", "Sales")
    store.drop_table("Items")
    store.drop_column("Sales", "twice")
    assert store.read("Sales").columns == ["item", "qty", "price", "amount"]
    with pytest.raises(ValueError, match="prize"):
        store.set_formula("Sales", "amount", "=qty*prize")


def test_columns_of_polars_types_and_columns_that_are_polars_expressions(tmp_path):
    import datetime
    import decimal

    folder = tmp_path / "typed"
    folder.mkdir()
    made = pl.DataFrame(
        {
            "n": pl.Series([1, 2, 3], dtype=pl.Int8),
            "price": pl.Series(["1.50", "2.25", "10.00"]).cast(pl.Decimal(10, 2)),
            "kind": pl.Series(["a", "b", "a"], dtype=pl.Enum(["a", "b"])),
            "tags": pl.Series([["x"], [], ["y", "z"]], dtype=pl.List(pl.String)),
            "point": pl.Series([{"x": 1.0, "y": 2.0}] * 3, dtype=pl.Struct({"x": pl.Float64, "y": pl.Float64})),
            "at": pl.Series([datetime.datetime(2026, 7, 1, 12, 0, 0, 123456)] * 3).dt.replace_time_zone("Europe/Berlin"),
            "raw": pl.Series([b"ab", b"", None], dtype=pl.Binary),
        }
    )
    made.write_parquet(folder / "T.parquet")
    store = xo.open_store(folder)
    store.adopt()
    assert pl.read_parquet(folder / "T.parquet").equals(made), "taking a file changes nothing of it"
    columns = {c["name"]: c for c in store.tables["T"]["columns"]}
    assert [columns[c].get("polars") for c in made.columns] == ["Int8", "Decimal(10, 2)", "Enum(a, b)", "List(String)", "Struct(x: Float64, y: Float64)", "Datetime(us, Europe/Berlin)", "Binary"]

    # A value of each type is set as a cell holds it; the file keeps every type.
    store.patch("T", set=[{"row": 0, "column": "n", "value": 5}, {"row": 0, "column": "price", "value": "9.99"}, {"row": 1, "column": "kind", "value": "a"}, {"row": 1, "column": "tags", "value": '["q"]'}, {"row": 2, "column": "raw", "value": "ff00"}])
    now = pl.read_parquet(folder / "T.parquet")
    assert now.schema == made.schema
    assert now["n"].to_list() == [5, 2, 3] and now["price"][0] == decimal.Decimal("9.99") and now["tags"][1].to_list() == ["q"] and now["raw"][2] == b"\xff\x00"
    assert now["at"].equals(made["at"]), "what was not typed in is as it was, to the microsecond"
    with pytest.raises(ValueError, match="Int8"):
        store.patch("T", set=[{"row": 0, "column": "n", "value": 1000}])
    with pytest.raises(ValueError, match="kind"):
        store.patch("T", set=[{"row": 0, "column": "kind", "value": "c"}])

    # Columns that are Polars expressions, beside one that is an Excel formula.
    store.set_formula("T", "total", 'pl.col("n") * pl.col("price")')
    store.set_formula("T", "n_tags", "pl.col('tags').list.len()")
    store.set_formula("T", "hour", "pl.col('at').dt.convert_time_zone('UTC').dt.hour()")
    store.set_formula("T", "twice", "=n_tags*2")
    now = pl.read_parquet(folder / "T.parquet")
    assert now["total"].to_list() == [decimal.Decimal("49.95"), decimal.Decimal("4.50"), decimal.Decimal("30.00")]
    assert now["n_tags"].to_list() == [1, 1, 2] and now["twice"].to_list() == [2, 2, 4] and now["hour"].to_list() == [10, 10, 10]
    with pytest.raises(ValueError, match="rolling_me"):
        store.set_formula("T", "bad", "pl.col('n').rolling_meen(2)")
    assert "bad" not in pl.read_parquet(folder / "T.parquet").columns
    # Another type for a column.
    store.set_type("T", "n", "Float32")
    assert pl.read_parquet(folder / "T.parquet")["n"].dtype == pl.Float32


def test_a_table_is_made_from_others_and_follows_them(tmp_path):
    folder = tmp_path / "data"
    folder.mkdir()
    pl.DataFrame({"region": ["north", "south", "north", "west"], "qty": [1, 2, 3, 4], "price": [2.0, 2.5, 2.0, 5.0]}).write_parquet(folder / "Orders.parquet")
    pl.DataFrame({"name": ["north", "south"], "head": ["Ann", "Bo"]}).write_parquet(folder / "Regions.parquet")
    store = xo.open_store(folder)
    store.adopt()
    store.set_formula("Orders", "amount", "qty*price")

    # Grouped, with values of each group; a calculated column of its own.
    store.derive("ByRegion", "Orders", group="region", values={"amount": "sum", "orders": "count", "dearest": ("max", "price"), "top": 'pl.col("amount").max()'})
    assert store.read("ByRegion").to_dicts() == [
        {"region": "north", "amount": 8.0, "orders": 2, "dearest": 2.0, "top": 6.0},
        {"region": "south", "amount": 5.0, "orders": 1, "dearest": 2.5, "top": 5.0},
        {"region": "west", "amount": 20.0, "orders": 1, "dearest": 5.0, "top": 20.0},
    ]
    assert store.tables["ByRegion"]["kind"] == "derived" and store.tables["ByRegion"]["derived"]["source"] == "Orders"
    store.set_formula("ByRegion", "mean", "amount/orders")
    # It follows its source.
    store.patch("Orders", set=[{"row": 0, "column": "qty", "value": 10}])
    store.recalculate()
    assert store.read("ByRegion")["amount"].to_list() == [26.0, 5.0, 20.0]
    assert store.read("ByRegion")["mean"].to_list() == [13.0, 5.0, 20.0]
    # Values without a group: one row, of all rows (a PivotTable with »Werte« only).
    store.derive("Total", "Orders", values={"amount": "sum", "orders": "count"})
    assert store.read("Total").to_dicts() == [{"amount": 51.0, "orders": 4}]
    store.drop_table("Total")

    # The rows themselves: joined with another table, filtered, sorted.
    store.derive("Rows", "Orders", join="Regions", on={"region": "name"}, filter='pl.col("qty") > 1', sort=[("amount", "desc")])
    assert store.read("Rows").select("region", "head", "amount").rows() == [("north", "Ann", 20.0), ("west", None, 20.0), ("north", "Ann", 6.0), ("south", "Bo", 5.0)]
    # Its rows are not changed in it, and what it is made from stays while it is.
    with pytest.raises(ValueError, match="made from"):
        store.patch("Rows", set=[{"row": 0, "column": "qty", "value": 1}])
    with pytest.raises(ValueError, match="ByRegion"):
        store.drop_table("Orders")
    with pytest.raises(ValueError, match="no way to take"):
        store.derive("Bad", "Orders", group="region", values={"x": ("middle", "qty")})
    assert "Bad" not in store.tables

    # Dates by month, and how the app draws it.
    import datetime
    pl.DataFrame({"day": [datetime.date(2026, 1, 5), datetime.date(2026, 1, 20), datetime.date(2026, 2, 3)], "n": [1, 2, 4]}).write_parquet(folder / "Days.parquet")
    store = xo.open_store(folder)
    store.adopt()
    store.derive("ByMonth", "Days", group="day", values={"n": "sum"}, every={"day": "month"}, sort="day", chart={"kind": "line", "x": "day", "y": "n"})
    assert store.read("ByMonth").rows() == [(datetime.date(2026, 1, 1), 3), (datetime.date(2026, 2, 1), 4)]
    assert store.tables["ByMonth"]["derived"]["chart"]["kind"] == "line"
    with pytest.raises(ValueError, match="month or year"):
        store.derive("ByWeek", "Days", group="day", values={"n": "sum"}, every={"day": "week"})



def test_an_analysis_stands_beside_the_workbook_and_follows_it(tmp_path):
    store = xo.load_workbook(DATA / "model.xlsx").to_store(tmp_path / "model.store")
    store.run()
    store.derive("ByItem", "Sales", group="item", values={"qty": "sum"})
    assert (tmp_path / "model.store" / "workbook.xlsx").exists(), "the workbook stays"
    assert store.tables["ByItem"]["derived"]["source"] == "Sales"
    assert store.read("ByItem")["qty"].to_list() == [1, 2, 3, 4]
    store.set_formula("ByItem", "double", "qty*2")
    store.patch("Sales", set=[{"row": 0, "column": "qty", "value": 5}])
    store.run()
    assert store.read("ByItem")["double"].to_list() == [10, 4, 6, 8]
    # The workbook's tables are the workbook's.
    with pytest.raises(Exception, match="has_workbook"):
        store.set_formula("Sales", "double", "qty*2")


def test_the_tables_go_to_someone_who_has_only_excel(tmp_path):
    store = xo.load_workbook(DATA / "model.xlsx").to_store(tmp_path / "model.store")
    store.run()
    store.detach()
    store.set_formula("Sales", "double", "qty*2")
    values = store.to_excel(tmp_path / "out.xlsx")
    assert ("Sales", "amount", "rows with formulas or values of their own") in values
    wb = xo.load_workbook(tmp_path / "out.xlsx")
    assert wb["Sales"]["E1"].value == "double"
    assert wb["Sales"]["E2"].value == "=B2*2"
    back = wb.to_store(tmp_path / "back.store")
    back.run()
    assert back.read("Sales")["double"].to_list() == store.read("Sales")["double"].to_list()
    store.to_excel(tmp_path / "one.xlsx", "Sales")
    assert xo.load_workbook(tmp_path / "one.xlsx").sheetnames == ["Sales"]


def test_the_number_formats_of_the_workbook_are_in_the_notes(tmp_path):
    store = xo.load_workbook(DATA / "formats.xlsx").to_store(tmp_path / "formats.store")
    store.run()
    columns = {c["name"]: c for c in store.tables["Sales"]["columns"]}
    assert columns["price"]["format"] == '#,##0.00 "€"' and "format" not in columns["item"]
    store.detach()
    store.set_format("Sales", "qty", "0.00")
    assert {c["name"]: c.get("format") for c in store.tables["Sales"]["columns"]}["qty"] == "0.00"
    store.to_excel(tmp_path / "out.xlsx")
    assert xo.load_workbook(tmp_path / "out.xlsx")["Sales"]["D2"].number_format == "0.00"


def test_versions_come_back_and_the_journal_says_what_was_done(tmp_path):
    store = xo.load_workbook(DATA / "model.xlsx").to_store(tmp_path / "model.store")
    store.run()
    store.mark("Anfang")
    store.patch("Sales", set=[{"row": 0, "column": "qty", "value": 9}])
    store.restore("Anfang")
    assert store.read("Sales")["qty"].to_list()[0] == 1
    assert [v["name"] for v in store.versions()] == ["Anfang"]
    assert [j["kind"] for j in store.journal(3)] == ["restore", "change", "change"]
    store.undo()
    assert store.read("Sales")["qty"].to_list()[0] == 9
    assert store.journal(1)[0]["kind"] == "undo"


def test_new_data_comes_in_below_or_matched_by_a_key(tmp_path):
    store = xo.load_workbook(DATA / "model.xlsx").to_store(tmp_path / "model.store")
    store.run()
    (tmp_path / "more.csv").write_text("item;qty;price\nitem9;9;1\n", encoding="utf-8")
    seen = store.refresh_preview(tmp_path / "more.csv", how="append")
    assert (seen[0]["new"], seen[0]["after"]) == (1, 5)
    store.refresh(tmp_path / "more.csv", how="append")
    assert store.read("Sales")["item"].to_list()[-1] == "item9"
    (tmp_path / "fix.csv").write_text("item;qty;price\nitem0;7;2\n", encoding="utf-8")
    done = store.refresh(tmp_path / "fix.csv", how="upsert", key="item")
    assert (done[0]["changed"], done[0]["new"]) == (1, 0)
    assert store.read("Sales")["qty"].to_list()[0] == 7
    (tmp_path / "bad.csv").write_text("item;qty;price\nx;viel;1\n", encoding="utf-8")
    with pytest.raises(ValueError, match="not_fitting"):
        store.refresh(tmp_path / "bad.csv", how="append")
