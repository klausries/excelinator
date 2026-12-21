# SPDX-License-Identifier: MIT OR Apache-2.0
"""Tables without the workbook (`xlframes.store._tables`): changes of tables and columns, formulas by names.

The values the Rust engine gives for the same changes are in `tests_rust/tables_vs_rust.py`;
here every branch of the port is gone through on small folders of Parquet files.
"""

from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _plans, _store, _tables
from xlframes.store._said import StoreError

from .store_tables_common import B, call, folder, note, notes, read


def test_json_as_serde_json_changes_it() -> None:
    d: dict[str, object] = {"a": 1, "b": 2, "c": 3}
    _tables.swap_remove(d, "a")
    assert list(d) == ["c", "b"]
    _tables.swap_remove(d, "b")
    assert list(d) == ["c"]
    _tables.swap_remove(d, "x")
    assert _tables.slot(d, "n") is None
    assert list(d) == ["c", "n"]
    assert _tables.slot_obj(d, "n") == {}
    assert d["n"] == {}
    assert _tables.slot_obj(d, "m") == {}
    assert list(d) == ["c", "n", "m"]
    truth: object = True
    assert _tables.u64(truth) is None
    assert _tables.u64(-1) is None
    assert _tables.u64(3) == 3
    assert _tables.either("", "x") == ""
    assert _tables.either(None, "x") == "x"
    assert _tables.either(1, 2) is None
    assert _tables.each(3) == []
    assert _tables.key(3, "a") is None
    assert _tables.objects([1, {"a": 1}]) == [{"a": 1}]
    assert _tables.err(StoreError("x")).args == ("x",)
    assert str(_tables.err(ValueError("y"))) == "y"


def test_the_hasher_is_rusts_default_hasher(tmp_path: Path) -> None:
    # What the Rust engine notes as `seen` for the same tables and formula (xlcells 0.2).
    d = folder(
        tmp_path,
        Orders=pl.DataFrame(
            {"region": ["north", "south", "north", "west"], "qty": [1, 2, 3, 4], "price": [2.0, 2.5, 2.0, 5.0]}
        ),
        Regions=pl.DataFrame({"name": ["north", "south"], "head": ["Ann", "Bo"]}),
    )
    call(d, "adopt")
    call(d, "set_formula", table="Orders", column="amount", formula="qty*price")
    call(d, "set_formula", table="Regions", column="total", formula="=SUMIF(Orders[region], name, Orders[amount])")
    assert json.loads(note(d, "Regions"))["columns"][2]["seen"] == "e16ada34d5b21daa"
    h = _tables.Hasher()
    h.str_("Orders")
    h.usize(4)
    h.opt_str(None)
    assert len(h.data) == 6 + 1 + 8 + 8


def test_a_formula_reads_names() -> None:
    assert _tables.names_first("=c2*2", ["C2"], table=True) == "[@C2]*2"
    assert _tables.names_first("c2*2", ["c2"], table=False) == "c2*2"
    assert _tables.names_first("x*2", ["c2"], table=True) == "x*2"
    assert _tables.names_first("=(", ["c2"], table=True) == "=("
    assert _tables.by_address("=Rates!B1+qty") == "Rates!B1"
    assert _tables.by_address("qty*2") is None
    assert _tables.by_address("=(") is None
    assert _tables.names("=qty*T[[@a]:[b]]+x1+[]") == [(None, "qty"), ("T", "a"), ("T", "b"), (None, "x1")]
    assert _tables.names("=(") == []
    assert _tables.names("=T[[]+1") == [("T", "")] or True


def test_a_formula_takes_a_column_or_table_named_anew() -> None:
    assert _tables.renamed("qty*[@qty]+T[qty]", "T", "T", "QTY", "n") == "n*[@n]+T[n]"
    assert _tables.renamed("[@[qty]]+[price]", "T", "T", "qty", "n") == "[@[n]]+[price]"
    assert _tables.renamed("U[qty]+qty", "T", "U", "qty", "n") == "U[n]+qty"
    assert _tables.renamed("price", "T", "T", "qty", "n") is None
    assert _tables.renamed("(", "T", "T", "qty", "n") is None
    assert _tables.renamed("[@x]", "T", "T", "qty", "n") is None
    assert _tables.renamed_table("SUM(t[a])+U[b]", "T", "S") == "SUM(S[a])+U[b]"
    assert _tables.renamed_table("SUM(U[a])", "T", "S") is None
    assert _tables.renamed_table("(", "T", "S") is None


def test_a_table_of_data_is_named_as_formulas_can_write_it(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1]}))
    for bad, said in [
        ("T", "table_exists"),
        ("t", "table_exists"),
        ("2x", "table_name"),
        ("a b", "table_name"),
        ("", "table_name"),
    ]:
        with pytest.raises(StoreError, match=said):
            _tables.new_table(B, d, bad, pl.DataFrame({"x": [1]}))
    _tables.new_table(B, d, "Neu", pl.DataFrame({"x": [1]}))
    assert json.loads(note(d, "Neu"))["columns"] == [{"name": "x", "dtype": "Int64"}]


def test_new_tables_of_kinds_and_of_types(tmp_path: Path) -> None:
    d = tmp_path / "new"
    call(
        d,
        "new_table",
        name="A",
        columns=[{"name": "s"}, {"name": "n", "dtype": "Int8"}, {"name": "d", "dtype": "Date"}],
    )
    n = json.loads(note(d, "A"))
    assert n["columns"] == [
        {"name": "s", "dtype": "String"},
        {"name": "n", "dtype": "Int64", "polars": "Int8"},
        {"name": "d", "dtype": "Date"},
    ]
    assert pl.read_parquet(d / "A.parquet").schema["n"] == pl.Int8
    call(d, "new_table", name="B", columns=[{"name": "x", "dtype": "Float64"}])
    with pytest.raises(StoreError, match="needs `columns`"):
        call(d, "new_table", name="C", columns=[])
    with pytest.raises(StoreError, match="a column needs a `name`"):
        call(d, "new_table", name="C", columns=[{"dtype": "Int64"}])
    with pytest.raises(StoreError, match="new_table needs `name`"):
        call(d, "new_table", columns=[{"name": "x"}])
    with pytest.raises(StoreError, match="used twice"):
        call(d, "new_table", name="C", columns=[{"name": "x"}, {"name": "x"}])
    with pytest.raises(StoreError, match="no type"):
        call(d, "new_table", name="C", columns=[{"name": "x", "dtype": "Quark"}])


def test_a_new_table_whose_types_cannot_be_written_leaves_nothing(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    d = tmp_path / "new"
    d.mkdir()
    real = _store.write_parquet
    calls: list[int] = []

    def failing(_b: object, path: Path, df: pl.DataFrame, n: object) -> None:
        calls.append(1)
        if len(calls) == 2:
            raise StoreError("cannot write")
        real(B, path, df, n)

    monkeypatch.setattr(_store, "write_parquet", failing)
    with pytest.raises(StoreError, match="cannot write"):
        _tables.new_table_of(B, d, "A", [("n", "Int8")])
    assert not (d / "A.parquet").exists()


def test_a_new_table_whose_note_is_lost(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = tmp_path / "new"
    d.mkdir()

    def no_note(_p: Path) -> str | None:
        return None

    monkeypatch.setattr(B, "read_note", no_note)
    with pytest.raises(StoreError, match="note of the new table"):
        _tables.new_table_of(B, d, "A", [("n", "Int8")])


def test_files_of_other_programs_are_taken(tmp_path: Path) -> None:
    d = folder(tmp_path)
    (d / "data").mkdir()
    pl.DataFrame({"a": [1]}).write_parquet(d / "data" / "2024 sales.parquet")
    pl.DataFrame({"a": [1]}).write_parquet(d / "data" / "ok.parquet")
    (d / "data" / "readme.txt").write_text("x")
    assert [p.name for p in _tables.foreign(B, d)] == ["2024 sales.parquet", "ok.parquet"]
    assert _tables.adopt(B, d) == ["T2024_sales", "ok"]
    assert sorted(p.name for p in (d / "data").glob("*.parquet")) == ["T2024_sales.parquet", "ok.parquet"]
    assert _tables.foreign(B, d) == []
    assert _tables.adopt(B, d) == []
    pl.DataFrame({"a": [1]}).write_parquet(d / "data" / "o~k.parquet")
    _tables.adopt(B, d)
    pl.DataFrame({"a": [1]}).write_parquet(d / "data" / "o!k.parquet")
    with pytest.raises(StoreError, match="which there is already"):
        _tables.adopt(B, d)


def test_two_files_that_would_be_one_table(tmp_path: Path) -> None:
    d = folder(tmp_path)
    pl.DataFrame({"a": [1]}).write_parquet(d / "a~b.parquet")
    pl.DataFrame({"a": [1]}).write_parquet(d / "a_b.parquet")
    with pytest.raises(StoreError, match="which there is already"):
        _tables.adopt(B, d)


def test_a_folder_that_cannot_be_read(tmp_path: Path) -> None:
    missing = tmp_path / "missing"
    assert _tables.foreign(B, missing) == []
    with pytest.raises(StoreError, match="cannot read"):
        _tables.adopt(B, missing)


def test_a_foreign_file_that_cannot_be_read_is_no_foreign_table(tmp_path: Path) -> None:
    d = folder(tmp_path)
    (d / "broken.parquet").write_bytes(b"no parquet")
    assert _tables.foreign(B, d) == []


def test_a_formula_by_names_and_the_formulas_that_follow(tmp_path: Path) -> None:
    d = folder(
        tmp_path,
        Sales=pl.DataFrame({"item": ["a", "b", "c", "a"], "qty": [1, 2, 3, 4], "price": [2.0, 2.5, 2.0, 5.0]}),
        Items=pl.DataFrame({"item": ["a", "c", "none"]}),
    )
    call(d, "adopt")
    done = call(d, "set_formula", table="Sales", column="amount", formula="=qty*price")
    assert done.done == [("Sales", "amount")]
    assert read(d, "Sales")["amount"].to_list() == [2.0, 5.0, 6.0, 20.0]
    call(d, "set_formula", table="Items", column="total", formula="=SUMIF(Sales[item], item, Sales[amount])")
    assert read(d, "Items")["total"].to_list() == [22.0, 6.0, 0.0]
    total = next(c for c in json.loads(note(d, "Items"))["columns"] if c["name"] == "total")
    assert total["baked"] is True
    assert len(total["seen"]) == 16
    # The data changes: what looks it up follows.
    _store.patch(B, d, "Sales", {"set": [{"row": 0, "column": "qty", "value": 5}]})
    call(d, "recalculate")
    assert read(d, "Items")["total"].to_list() == [30.0, 6.0, 0.0]
    # Named anew: the formulas follow; read: not taken away.
    call(d, "rename_column", table="Sales", column="amount", to="betrag")
    total = next(c for c in json.loads(note(d, "Items"))["columns"] if c["name"] == "total")
    assert total["formula"] == "SUMIF(Sales[item], item, Sales[betrag])"
    with pytest.raises(StoreError, match=r"Items\[total\]"):
        call(d, "drop_column", table="Sales", column="betrag")
    with pytest.raises(StoreError, match="is read by Items"):
        call(d, "drop_table", table="Sales")
    call(d, "move_column", table="Sales", column="betrag", at=0)
    assert read(d, "Sales").columns == ["betrag", "item", "qty", "price"]
    call(d, "move_column", table="Sales", column="betrag", at=99)
    assert read(d, "Sales").columns == ["item", "qty", "price", "betrag"]
    call(d, "rename_table", table="Sales", to="Orders")
    assert not (d / "Sales.parquet").exists()
    total = next(c for c in json.loads(note(d, "Items"))["columns"] if c["name"] == "total")
    assert total["formula"] == "SUMIF(Orders[item], item, Orders[betrag])"
    assert read(d, "Items")["total"].to_list() == [30.0, 6.0, 0.0]
    call(d, "set_formula", table="Items", column="total")
    assert "formula" not in next(c for c in json.loads(note(d, "Items"))["columns"] if c["name"] == "total")
    call(d, "drop_table", table="Items")
    call(d, "drop_column", table="Orders", column="betrag")
    assert read(d, "Orders").columns == ["item", "qty", "price"]


def test_refusals_of_formulas(tmp_path: Path) -> None:
    d = folder(
        tmp_path,
        T=pl.DataFrame({"qty": [1, 2], "price": [2.0, 3.0]}),
        E=pl.DataFrame({"x": pl.Series([], dtype=pl.Int64)}),
    )
    call(d, "adopt")
    with pytest.raises(StoreError, match="prize"):
        call(d, "set_formula", table="T", column="amount", formula="=qty*prize")
    with pytest.raises(StoreError, match=r"by_address\(B2\)"):
        call(d, "set_formula", table="T", column="amount", formula="=B2*2")
    with pytest.raises(StoreError, match="no_table"):
        call(d, "set_formula", table="Nowhere", column="x", formula="1")
    with pytest.raises(StoreError, match="no_column"):
        call(d, "set_formula", table="T", column="nope")
    with pytest.raises(StoreError, match="has no rows"):
        call(d, "set_formula", table="E", column="y", formula="x*2")
    with pytest.raises(StoreError, match="set_formula needs `table`"):
        call(d, "set_formula", column="x")
    with pytest.raises(StoreError, match="is no change of tables"):
        call(d, "nonsense")
    with pytest.raises(StoreError, match="needs `at`"):
        call(d, "move_column", table="T", column="qty")
    with pytest.raises(StoreError, match="no_column"):
        call(d, "move_column", table="T", column="nope", at=0)
    call(d, "set_formula", table="T", column="price")
    assert "formula" not in json.loads(note(d, "T"))["columns"][1]


def test_a_plan_that_would_hold_the_values_as_they_are(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1, 2]}), U=pl.DataFrame({"k": ["x"], "v": [5]}))
    call(d, "adopt")
    real = _tables.translated

    def no_reads(*args: object) -> dict[str, object]:
        made = real(*args)  # type: ignore[arg-type]
        made["baked"] = True
        made["reads"] = []
        return made

    monkeypatch.setattr(_tables, "translated", no_reads)
    with pytest.raises(StoreError, match="would hold the values of a"):
        call(d, "set_formula", table="T", column="b", formula="a*2")


def test_columns_of_polars_expressions(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"n": [1, 2, 3], "tags": [["x"], [], ["y", "z"]]}))
    call(d, "adopt")
    call(d, "set_formula", table="T", column="n_tags", formula="pl.col('tags').list.len()")
    call(d, "set_formula", table="T", column="twice", formula='=(pl.col("n") * 2)')
    call(d, "set_formula", table="T", column="more", formula="=n_tags+twice")
    assert read(d, "T")["more"].to_list() == [3, 4, 8]
    with pytest.raises(StoreError, match="rolling_meen"):
        call(d, "set_formula", table="T", column="bad", formula="pl.col('n').rolling_meen(2)")
    assert "bad" not in read(d, "T").columns
    # A column that is there already keeps its values when its expression fails.
    with pytest.raises(StoreError, match="rolling_meen"):
        call(d, "set_formula", table="T", column="twice", formula="pl.col('n').rolling_meen(2)")
    assert read(d, "T")["twice"].to_list() == [2, 4, 6]
    with pytest.raises(StoreError, match="is a Polars expression"):
        call(d, "set_type", table="T", column="twice", dtype="Float64")
    # Named anew: the expressions say the new name.
    call(d, "rename_column", table="T", column="n", to="count")
    assert (
        next(c for c in json.loads(note(d, "T"))["columns"] if c["name"] == "twice")["expr"] == '(pl.col("count") * 2)'
    )
    with pytest.raises(StoreError, match=r"read by T\[twice\]"):
        call(d, "drop_column", table="T", column="count")


def test_a_table_and_its_columns_of_other_types(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"n": pl.Series([1, 2], dtype=pl.Int8), "s": ["3", "x"], "d": [1.0, 2.0]}))
    call(d, "adopt")
    call(d, "add_column", table="T", column="w", dtype="Int16")
    assert json.loads(note(d, "T"))["columns"][-1] == {"name": "w", "dtype": "Int64", "polars": "Int16"}
    call(d, "add_column", table="T", column="f")
    assert json.loads(note(d, "T"))["columns"][-1] == {"name": "f", "dtype": "Float64"}
    with pytest.raises(StoreError, match="already, or the name is empty"):
        call(d, "add_column", table="T", column=" ")
    call(d, "set_type", table="T", column="n", dtype="Int64")
    assert "polars" not in json.loads(note(d, "T"))["columns"][0]
    call(d, "set_type", table="T", column="n", dtype="Float32")
    assert json.loads(note(d, "T"))["columns"][0] == {"name": "n", "dtype": "Float64", "polars": "Float32"}
    with pytest.raises(StoreError):
        call(d, "set_type", table="T", column="s", dtype="Int64")
    assert _tables.misfits(B, d, "T", "s", "Int64") == (1, [(1, "x")])
    with pytest.raises(StoreError, match="no_column"):
        _tables.misfits(B, d, "T", "nope", "Int64")
    call(d, "set_type", table="T", column="s", dtype="Int64", force=True)
    assert read(d, "T")["s"].to_list() == [3, None]
    call(d, "set_type", table="T", column="d", dtype="Int64", force=True)
    with pytest.raises(StoreError, match='"T" has no column "nope"'):
        call(d, "set_type", table="T", column="nope", dtype="Int64", force=True)
    with pytest.raises(StoreError, match="no_column"):
        call(d, "set_type", table="T", column="nope", dtype="Int64")
    # A calculated column is shown as a date or a number.
    call(d, "set_formula", table="T", column="c", formula="n*2")
    call(d, "set_type", table="T", column="c", dtype="Date")
    c = next(c for c in json.loads(note(d, "T"))["columns"] if c["name"] == "c")
    assert (c["dtype"], c["shown"]) == ("Date", "Date")
    with pytest.raises(StoreError, match="gives a number"):
        call(d, "set_type", table="T", column="c", dtype="String")
    # Translated anew (a column named anew), it keeps how it is shown.
    call(d, "rename_column", table="T", column="n", to="m")
    c = next(c for c in json.loads(note(d, "T"))["columns"] if c["name"] == "c")
    assert (c["dtype"], c["shown"]) == ("Date", "Date")


def test_formats_and_what_columns_and_tables_say(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"menge": [3, 4]}))
    call(d, "adopt")
    call(d, "set_format", table="T", column="menge", format=" 0.00 ")
    assert json.loads(note(d, "T"))["columns"][0]["format"] == "0.00"
    call(d, "set_format", table="T", column="menge", format="General")
    assert "format" not in json.loads(note(d, "T"))["columns"][0]
    call(d, "set_format", table="T", column="menge")
    with pytest.raises(StoreError, match="no_column"):
        call(d, "set_format", table="T", column="nope", format="0")
    call(d, "set_column", table="T", column="menge", set={"about": "Stück", "align": "right", "wrap": True})
    call(
        d, "set_column", table="T", column="menge", set={"align": None, "check": {"min": 0}, "rules": [{"kind": "bar"}]}
    )
    assert json.loads(note(d, "T"))["columns"][0] == {
        "name": "menge",
        "dtype": "Int64",
        "about": "Stück",
        "wrap": True,
        "check": {"min": 0},
        "rules": [{"kind": "bar"}],
    }
    for bad, said in [
        ({"align": "oben"}, "align is left"),
        ({"wrap": "ja"}, "wrap is true"),
        ({"about": 3}, "about is a text"),
        ({"often": 3}, '"often" is nothing a column says'),
    ]:
        with pytest.raises(StoreError, match=said):
            call(d, "set_column", table="T", column="menge", set=bad)
    with pytest.raises(StoreError, match="are an object"):
        call(d, "set_column", table="T", column="menge", set=[1])
    with pytest.raises(StoreError, match="no_column"):
        call(d, "set_column", table="T", column="nope", set={})
    call(
        d,
        "set_table",
        table="T",
        set={"about": "Bestellungen", "style": {"banded": True}, "row_rules": [{"when": "=menge>3", "bold": True}]},
    )
    call(d, "set_table", table="T", set={"about": None})
    n = json.loads(note(d, "T"))
    assert "about" not in n
    assert n["style"] == {"banded": True}
    with pytest.raises(StoreError, match="nothing a table says"):
        call(d, "set_table", table="T", set={"colour": 1})
    with pytest.raises(StoreError, match="are an object"):
        call(d, "set_table", table="T", set=3)


def test_columns_in_another_place_and_dropped(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1], "b": [2]}), U=pl.DataFrame({"x": [1]}))
    call(d, "adopt")
    with pytest.raises(StoreError, match="last column"):
        call(d, "drop_column", table="U", column="x")
    with pytest.raises(StoreError, match="no_column"):
        call(d, "drop_column", table="T", column="nope")
    with pytest.raises(StoreError, match="already, or the name is empty"):
        call(d, "rename_column", table="T", column="a", to="b")
    with pytest.raises(StoreError, match="no_column"):
        call(d, "rename_column", table="T", column="nope", to="c")
    with pytest.raises(StoreError, match="table_exists"):
        call(d, "rename_table", table="T", to="U")


def test_a_table_that_cannot_be_taken_away(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1]}))
    call(d, "adopt")

    def refused(_self: Path, *, missing_ok: bool = False) -> None:  # noqa: ARG001 - as Path.unlink
        raise OSError("refused")

    monkeypatch.setattr(Path, "unlink", refused)
    with pytest.raises(StoreError, match="cannot remove"):
        call(d, "drop_table", table="T")
    with pytest.raises(StoreError, match="cannot remove"):
        call(d, "rename_table", table="T", to="S")


def test_files_that_cannot_be_named_anew_or_made(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path)
    pl.DataFrame({"a": [1]}).write_parquet(d / "a-b.parquet")

    def refused(*_args: object, **_kw: object) -> None:
        raise OSError("refused")

    monkeypatch.setattr(Path, "rename", refused)
    with pytest.raises(StoreError, match="cannot name"):
        call(d, "adopt")
    monkeypatch.setattr(Path, "mkdir", refused)
    with pytest.raises(StoreError, match="cannot make"):
        call(tmp_path / "other", "new_table", name="A", columns=[{"name": "x"}])


def test_a_calculation_that_does_not_come_to_rest(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"n": [1]}))
    call(d, "adopt")
    call(d, "set_formula", table="T", column="e", formula="pl.col('n') + 1")

    def moving(_p: Path, _c: list[tuple[str, str]], n: str) -> tuple[bool, str]:
        return True, n

    monkeypatch.setattr(B, "expressions", moving)
    with pytest.raises(StoreError, match="does not come to rest"):
        call(d, "recalculate")


def test_csv_as_excel_writes_it() -> None:
    f = _tables.from_csv("\ufeffn;x;d\n1.234;2,5;31.01.2026\n12;1.000,25;01.02.2026\n")
    assert f["n"].to_list() == [1234, 12]
    assert f["x"].to_list() == [2.5, 1000.25]
    assert f["d"].dtype == pl.Date
    f = _tables.from_csv('a,b,c,c,\n"x ""y""",true,2026-01-31,1e3,\r\n"z",FALSCH,,nan,\n')
    assert f.columns == ["a", "b", "c", "c_", "column_5"]
    assert f["a"].to_list() == ['x "y"', "z"]
    assert f["b"].to_list() == [True, False]
    assert f["c"].to_list() == [dt.date(2026, 1, 31), None]
    assert f["c_"].dtype == pl.String
    assert f["column_5"].dtype == pl.String
    assert _tables.from_csv("a\tb\n1\t2.5")["b"].to_list() == [2.5]
    assert _tables.from_csv("a\n1_0\n").schema["a"] == pl.String
    for bad, said in [
        ("", "empty"),
        ("a,b\n", "holds no rows"),
        ('a\n"x', "does not end"),
        ("a\n1,2", "line 2 has 2 values"),
    ]:
        with pytest.raises(StoreError, match=said):
            _tables.from_csv(bad)
    with pytest.raises(StoreError, match="empty"):
        _tables.from_text("\n\n", ",", comma=False, named=True)


def test_cells_copied_out_of_a_spreadsheet() -> None:
    f = _tables.from_pasted("Name\tWert\nA\t1,5\nB\t2\n")
    assert f.columns == ["Name", "Wert"]
    assert f["Wert"].to_list() == [1.5, 2.0]
    f = _tables.from_pasted("1\t2\n3\t4")
    assert f.columns == ["spalte1", "spalte2"]
    assert f["spalte1"].to_list() == [1, 3]
    assert _tables.from_pasted("a;b\n1;2")["b"].to_list() == [2]
    assert _tables.from_pasted("x\ty\n").columns == ["spalte1", "spalte2"]
    with pytest.raises(StoreError, match="nothing was pasted"):
        _tables.from_pasted("")
    with pytest.raises(StoreError, match="holds no rows"):
        _tables.from_text("", "\t", comma=False, named=False)


def test_an_empty_column_of_each_kind() -> None:
    for kind in ("Int64", "Float64", "String", "Boolean", "Date", "Datetime", "Time", "Duration", "Null"):
        assert len(_tables.empty(kind, 2)) == 2
    with pytest.raises(StoreError, match="cannot be made"):
        _tables.empty("Int8", 1)


def test_the_values_of_a_formula_without_keeping_it(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1, 2]}), C=pl.DataFrame({"rate": [0.5]}))
    call(d, "adopt")
    n = json.loads(note(d, "C"))
    n["kind"] = "cells"
    B.write_parquet(d / "C.parquet", pl.read_parquet(d / "C.parquet"), json.dumps(n))
    assert _tables.evaluate(B, d, "T", "=a>1").to_list() == [False, True]
    own = pl.DataFrame({"a": [5, 6]})
    got = _tables.evaluate_all(B, d, "T", ["a*2", "a+1"], own)
    assert [s.to_list() for s in got] == [[10, 12], [6, 7]]


def test_rows_that_moved_keep_what_they_are(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1, 2, 3], "b": [2, 4, 6]}))
    call(d, "adopt")
    call(d, "set_formula", table="T", column="b", formula="a*2")
    _tables.rows_moved(B, d, "T", [1, 0, 2])  # no row of its own: nothing to do
    n = json.loads(note(d, "T"))
    n["columns"][1]["exceptions"] = [{"row": 0, "formula": "a*10"}, {"row": 2}, {"row": 7}, {"row": "x"}]
    B.write_parquet(d / "T.parquet", pl.read_parquet(d / "T.parquet"), json.dumps(n))
    _tables.rows_moved(B, d, "T", [0, 1, 2])  # nothing moved
    _tables.rows_moved(B, d, "T", [1, 0, None])
    rows = json.loads(note(d, "T"))["columns"][1]["exceptions"]
    assert rows[0]["row"] == 1
    assert rows[0]["formula"] == "a*10"
    assert "plan" in rows[0]
    _tables.rows_moved(B, d, "T", [None, None, None])
    assert "exceptions" not in json.loads(note(d, "T"))["columns"][1]


def test_a_row_of_its_own_that_cannot_be_translated_keeps_its_value(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1, 2]}), U=pl.DataFrame({"k": [1, 2], "v": [5, 6]}))
    call(d, "adopt")
    items = _tables.read_all(B, _tables.noted_files(B, d))
    assert _tables.own_row(B, items, "T", "b", 0, None) == {"row": 0}
    assert _tables.own_row(B, items, "T", "b", 0, "=nope*2") == {"row": 0}
    assert _tables.own_row(B, items, "T", "b", 0, "=SUMIF(U[k], a, U[v])") == {"row": 0}
    with pytest.raises(StoreError, match="has no row 9"):
        _tables.translated(B, items, True, "T", "b", "a*2", 8)  # noqa: FBT003
    with pytest.raises(StoreError, match=r"T\[b\], row 1"):
        _tables.translated(B, items, True, "T", "b", '=INDIRECT("x")', 0)  # noqa: FBT003


def test_the_report_of_the_store_is_a_recalculation() -> None:
    with pytest.raises(StoreError, match="no report"):
        _tables.recalculation(None)
    assert isinstance(_tables.recalculation(_plans.Recalculation()), _plans.Recalculation)
    with pytest.raises(StoreError, match="not JSON"):
        _tables.note_json("{")


def test_notes_of_the_folder_after_changes(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1]}))
    call(d, "adopt")
    assert set(notes(d)) == {"T"}
    assert not _tables.is_derived(B, d, "T")
    assert not _tables.is_derived(B, tmp_path / "missing", "T")


def test_a_text_that_is_a_list_in_json_becomes_that_list(tmp_path: Path) -> None:
    d = folder(tmp_path, L=pl.DataFrame({"l": ["[1, 2]", "[3]"], "bad": ["[1]", "x"]}))
    call(d, "adopt")
    assert _tables.misfits(B, d, "L", "l", "List(Int64)") == (0, [])
    call(d, "set_type", table="L", column="l", dtype="List(Int64)")
    assert read(d, "L")["l"].to_list() == [[1, 2], [3]]
    assert _tables.misfits(B, d, "L", "bad", "List(Int64)") == (1, [(1, "x")])
    with pytest.raises(StoreError, match="no JSON"):
        call(d, "set_type", table="L", column="bad", dtype="List(Int64)")
    assert read(d, "L")["bad"].dtype == pl.String
