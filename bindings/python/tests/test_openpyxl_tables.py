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


def test_a_value_deep_inside_lists_and_structs_is_changed_at_a_path(tmp_path):
    folder = tmp_path / "nested"
    folder.mkdir()
    order = pl.Struct({"kunde": pl.String, "posten": pl.List(pl.Struct({"menge": pl.Int64, "sku": pl.String}))})
    made = pl.DataFrame({"nr": [10, 11], "bestellung": pl.Series([{"kunde": "Kim", "posten": [{"menge": 1, "sku": "a"}, {"menge": 2, "sku": "b"}]}, {"kunde": "Lu", "posten": []}], dtype=order)})
    made.write_parquet(folder / "orders.parquet")
    store = xo.open_store(folder)
    store.adopt()

    store.patch("orders", set=[{"row": 0, "column": "bestellung", "path": "posten[1].menge", "value": 7}])
    store.patch("orders", set=[{"row": 1, "column": "bestellung", "path": "posten", "insert": 0, "value": {"menge": 3, "sku": "c"}}])
    store.patch("orders", set=[{"row": 0, "column": "bestellung", "path": "posten", "remove": 0}])
    now = pl.read_parquet(folder / "orders.parquet")
    assert now.schema == made.schema, "the type stays"
    assert now["nr"].equals(made["nr"])
    assert store.cell("orders", 0, "bestellung") == {"kunde": "Kim", "posten": [{"menge": 7, "sku": "b"}]}
    assert store.cell("orders", 1, "bestellung")["posten"] == [{"menge": 3, "sku": "c"}]
    with pytest.raises(ValueError, match="row 0"):
        store.patch("orders", set=[{"row": 0, "column": "bestellung", "path": "posten[3].menge", "value": 1}])
    with pytest.raises(ValueError):
        store.patch("orders", set=[{"row": 0, "column": "bestellung", "path": "posten[0].menge", "value": "viele"}])
    assert pl.read_parquet(folder / "orders.parquet").equals(now), "a refused change writes nothing"


def test_a_column_says_what_it_holds_and_takes_a_type_its_values_do_not_all_fit(tmp_path):
    folder = tmp_path / "about"
    folder.mkdir()
    pl.DataFrame({"menge": ["3", "viele"]}).write_parquet(folder / "T.parquet")
    store = xo.open_store(folder)
    store.adopt()
    store.set_column("T", "menge", about="Stück je Bestellung", align="right")
    column = store.tables["T"]["columns"][0]
    assert (column["about"], column["align"]) == ("Stück je Bestellung", "right")
    store.set_column("T", "menge", align=None)
    assert "align" not in store.tables["T"]["columns"][0]
    with pytest.raises(ValueError, match="align"):
        store.set_column("T", "menge", align="oben")
    store.set_table("T", about="Bestellungen")
    assert store.tables["T"]["about"] == "Bestellungen"
    with pytest.raises(ValueError):
        store.set_type("T", "menge", "Int64")
    store.set_type("T", "menge", "Int64", force=True)
    assert pl.read_parquet(folder / "T.parquet")["menge"].to_list() == [3, None]


def test_a_table_is_built_anew(tmp_path):
    """The same ways and values as crates/xl-polars/tests/reshape.rs: the Polars of the
    environment gives what the one built in gives."""
    folder = tmp_path / "reshape"
    folder.mkdir()
    pl.DataFrame({"nr": [1, 2], "adresse": pl.Series([{"ort": "Köln", "nr": 5}, None], dtype=pl.Struct({"ort": pl.String, "nr": pl.Int64}))}).write_parquet(folder / "S.parquet")
    pl.DataFrame({"nr": [1, 2, 3], "tags": [["a", "b"], [], ["c"]]}).write_parquet(folder / "L.parquet")
    pl.DataFrame({"region": ["Nord", "Süd"], "jan": [1, 3], "feb": [2, None]}).write_parquet(folder / "P.parquet")
    pl.DataFrame({"name": ["Ada,Lovelace", "Kim"]}).write_parquet(folder / "N.parquet")
    store = xo.open_store(folder)
    store.adopt()

    store.reshape("S", "unnest", column="adresse")
    assert store.read("S").to_dicts() == [{"nr": 1, "ort": "Köln", "adresse_nr": 5}, {"nr": 2, "ort": None, "adresse_nr": None}]
    store.reshape("S", "nest", columns=["ort", "adresse_nr"], into="adresse")
    assert pl.read_parquet(folder / "S.parquet").schema["adresse"] == pl.Struct({"ort": pl.String, "adresse_nr": pl.Int64})

    store.reshape("L", "explode", column="tags")
    assert store.read("L").to_dicts() == [{"nr": 1, "tags": "a"}, {"nr": 1, "tags": "b"}, {"nr": 2, "tags": None}, {"nr": 3, "tags": "c"}]
    store.reshape("L", "implode", by=["nr"])
    assert pl.read_parquet(folder / "L.parquet")["tags"].to_list() == [["a", "b"], [None], ["c"]]

    store.reshape("P", "unpivot", on=["jan", "feb"], variable="monat", value="wert")
    assert store.read("P").to_dicts() == [{"region": "Nord", "monat": "jan", "wert": 1}, {"region": "Süd", "monat": "jan", "wert": 3}, {"region": "Nord", "monat": "feb", "wert": 2}, {"region": "Süd", "monat": "feb", "wert": None}]
    store.reshape("P", "pivot", on="monat", values="wert")
    assert store.read("P").to_dicts() == [{"region": "Nord", "jan": 1, "feb": 2}, {"region": "Süd", "jan": 3, "feb": None}]

    store.reshape("N", "split", column="name", sep=",", into="columns")
    assert store.read("N").to_dicts() == [{"name_1": "Ada", "name_2": "Lovelace"}, {"name_1": "Kim", "name_2": None}]
    with pytest.raises(ValueError, match="no list"):
        store.reshape("N", "explode", column="name_1")


def test_a_list_of_structs_opens_into_rows_and_columns_in_one_step(tmp_path):
    """As crates/xl-polars/tests/reshape.rs, with the same values."""
    folder = tmp_path / "posten"
    folder.mkdir()
    posten = pl.List(pl.Struct({"artikel": pl.String, "menge": pl.Int64}))
    pl.DataFrame({"nr": [1, 2], "posten": pl.Series([[{"artikel": "A", "menge": 2}, {"artikel": "B", "menge": 1}], []], dtype=posten)}).write_parquet(folder / "T.parquet")
    pl.DataFrame({"tags": [["a"]]}).write_parquet(folder / "L.parquet")
    store = xo.open_store(folder)
    store.adopt()
    with pytest.raises(ValueError, match="not of structs"):
        store.reshape("L", "explode", column="tags", unnest=True)
    store.reshape("T", "explode", column="posten", unnest=True)
    assert store.read("T").to_dicts() == [{"nr": 1, "artikel": "A", "menge": 2}, {"nr": 1, "artikel": "B", "menge": 1}, {"nr": 2, "artikel": None, "menge": None}]


def test_a_check_of_a_column_refuses_what_is_typed_in_and_keeps_what_is_there(tmp_path):
    folder = tmp_path / "checks"
    folder.mkdir()
    pl.DataFrame({"region": ["Nord", "West"], "menge": [5, 7]}).write_parquet(folder / "T.parquet")
    store = xo.open_store(folder)
    store.adopt()
    store.set_column("T", "region", check={"among": ["Nord", "Süd"]})
    assert store.read("T")["region"].to_list() == ["Nord", "West"], "what is there stays"
    with pytest.raises(ValueError, match="keiner der erlaubten Werte"):
        store.patch("T", set=[{"row": 0, "column": "region", "value": "Ost"}])
    store.set_column("T", "menge", check={"when": "=menge<10", "required": True})
    with pytest.raises(ValueError, match="Regel =menge<10"):
        store.patch("T", insert=[{"region": "Süd", "menge": 12}])
    with pytest.raises(ValueError, match="ein Wert muss da sein"):
        store.patch("T", insert=[{"region": "Süd"}])
    store.patch("T", insert=[{"region": "Süd", "menge": 9}])
    assert store.read("T").height == 3
    with pytest.raises(ValueError, match="no check"):
        store.set_column("T", "menge", check={"often": 2})


def test_rules_of_a_column_and_of_rows_are_kept_and_checked(tmp_path):
    folder = tmp_path / "rules"
    folder.mkdir()
    pl.DataFrame({"betrag": [0, 50, 100]}).write_parquet(folder / "T.parquet")
    store = xo.open_store(folder)
    store.adopt()
    store.set_column("T", "betrag", rules=[{"kind": "bar"}, {"kind": "when", "when": "=betrag>40", "fill": "#ffc7ce"}])
    store.set_table("T", row_rules=[{"when": "=betrag=100", "bold": True}], style={"banded": True})
    assert [r["kind"] for r in store.tables["T"]["columns"][0]["rules"]] == ["bar", "when"]
    assert store.tables["T"]["style"] == {"banded": True}
    with pytest.raises(ValueError, match="#rrggbb"):
        store.set_column("T", "betrag", rules=[{"kind": "bar", "fill": "blue"}])
    with pytest.raises(ValueError, match="formula of the row"):
        store.set_table("T", row_rules=[{"bold": True}])


STEPS = Path(__file__).resolve().parents[3] / "crates" / "xl-polars" / "tests" / "data" / "steps"


@pytest.mark.parametrize("case", sorted(STEPS.glob("*.json")), ids=lambda p: p.stem)
def test_steps_give_the_same_tables(tmp_path, case):
    """Gate P2: each list of steps gives here the rows it gives on the Polars built in
    (crates/xl-polars/tests/steps.rs)."""
    import json

    spec = json.loads(case.read_text())
    folder = tmp_path / "q"
    folder.mkdir()
    for name, t in spec["tables"].items():
        schema = {c: getattr(pl, d) for c, d in t["columns"]}
        pl.DataFrame(t["rows"], schema=schema, orient="row").write_parquet(folder / (name + ".parquet"))
    store = xo.open_store(folder)
    store.adopt()
    if "spec" in spec:
        store._tables("derive", table="Q", spec=spec["spec"])
    else:
        store.derive("Q", steps=spec["steps"])
    assert store.read("Q").to_dicts() == spec["expect"]


def test_relations_between_tables(tmp_path):
    folder = tmp_path / "rel"
    folder.mkdir()
    pl.DataFrame({"id": [10, 11], "name": ["Ada", "Kim"]}).write_parquet(folder / "Kunden.parquet")
    pl.DataFrame({"nr": [1, 2], "kunde": [10, 11]}).write_parquet(folder / "Bestellungen.parquet")
    store = xo.open_store(folder)
    store.adopt()
    assert {"name": "kunden", "columns": ["kunde"], "table": "Kunden", "to": ["id"]} in store.relations_proposed("Bestellungen")
    store.set_key("Kunden", ["id"])
    store.set_relation("Bestellungen", "kunde", "Kunden", name="kunde")
    store.lookup_column("Bestellungen", "kunde", "name")
    assert store.read("Bestellungen")["name"].to_list() == ["Ada", "Kim"]
    store.derive("Q", steps=[{"op": "source", "table": "Bestellungen"}, {"op": "join", "relation": "kunde"}, {"op": "select", "columns": ["nr", "name"]}])
    assert store.read("Q").to_dicts() == [{"nr": 1, "name": "Ada"}, {"nr": 2, "name": "Kim"}]
    with pytest.raises(ValueError, match="not alike"):
        store.set_relation("Bestellungen", "nr", "Kunden", to="name")


def test_a_measure_in_a_group_and_in_a_formula(tmp_path):
    folder = tmp_path / "measures"
    folder.mkdir()
    pl.DataFrame({"region": ["Nord", "Süd", "Nord"], "menge": [2, 3, 1], "preis": [1.5, 2.0, 4.0]}).write_parquet(folder / "T.parquet")
    store = xo.open_store(folder)
    store.adopt()
    store.set_measure("T", "Umsatz", "=SUMME(menge*preis)")
    store.derive("P", steps=[{"op": "source", "table": "T"}, {"op": "group", "by": ["region"], "values": [{"measure": "Umsatz"}]}])
    assert store.read("P").to_dicts() == [{"region": "Nord", "Umsatz": 7.0}, {"region": "Süd", "Umsatz": 6.0}]
    store.set_formula("T", "anteil", "=menge*preis/Umsatz")
    assert [round(x * 13) for x in store.read("T")["anteil"].to_list()] == [3, 6, 4]
    with pytest.raises(ValueError, match="gives no value"):
        store.set_measure("T", "X", "=SUM(region)")
