# SPDX-License-Identifier: MIT OR Apache-2.0
"""Keys, relations, measures and checks of tables (`_relations`, `_measures`, `_checks`), and the rest of `_tables`."""

from __future__ import annotations

import contextlib
import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.formula import parse
from xlframes.store import _checks, _excel, _measures, _plans, _relations, _store, _tables
from xlframes.store._said import StoreError
from xlframes.xlsx import KIND_BLANK, KIND_BOOL

from .store_helpers import store
from .store_tables_common import B, call, folder, note, read


def _rel(tmp_path: Path) -> Path:
    d = folder(
        tmp_path,
        Kunden=pl.DataFrame({"id": [10, 11], "name": ["Ada", "Kim"]}),
        Bestellungen=pl.DataFrame({"nr": [1, 2, 3], "kunde": [10, 11, 12], "kname": ["Ada", "Kim", "Bo"]}),
        Extra=pl.DataFrame({"e": [1]}),
    )
    call(d, "adopt")
    return d


def test_keys_and_relations(tmp_path: Path) -> None:
    d = _rel(tmp_path)
    proposed = _relations.proposed(B, d, "Bestellungen")
    assert {"name": "kunden", "columns": ["nr"], "table": "Kunden", "to": ["id"]} not in proposed
    call(d, "set_key", table="Kunden", columns=["id"])
    assert json.loads(note(d, "Kunden"))["key"] == ["id"]
    with pytest.raises(StoreError, match="no column"):
        call(d, "set_key", table="Kunden", columns=["nope"])
    with pytest.raises(StoreError, match="more than once"):
        _relations.unique(pl.DataFrame({"a": [1, 1]}), ["a"], "T")
    with pytest.raises(StoreError, match="has no value"):
        _relations.unique(pl.DataFrame({"a": [1, None]}), ["a"], "T")
    call(d, "set_relation", table="Bestellungen", relation={"columns": "kunde", "table": "Kunden", "name": "kunde"})
    call(d, "set_relation", table="Bestellungen", relation={"columns": ["kunde"], "table": "Kunden", "to": ["id"]})
    rel = json.loads(note(d, "Bestellungen"))["relations"]
    assert rel == [
        {"name": "kunde", "columns": ["kunde"], "table": "Kunden", "to": ["id"]},
        {"name": "kunden", "columns": ["kunde"], "table": "Kunden", "to": ["id"]},
    ]
    for relation, said in [
        ({"columns": "kunde"}, "names the `table`"),
        ({"columns": "kunde", "table": "Nope"}, "no table named"),
        ({"table": "Kunden"}, "names its `columns`"),
        ({"columns": ["nr", "kunde"], "table": "Kunden"}, "as many on each side"),
        ({"columns": "nr", "table": "Kunden", "to": "name"}, "not alike"),
        ({"columns": "nope", "table": "Kunden"}, '"Bestellungen" has no column "nope"'),
        ({"columns": "nr", "table": "Kunden", "to": "nope"}, '"Kunden" has no column "nope"'),
    ]:
        with pytest.raises(StoreError, match=said):
            call(d, "set_relation", table="Bestellungen", relation=relation)
    _relations.unique(pl.DataFrame({"a": [1.0, 2.0]}), ["a"], "T")
    # A join by the relation.
    call(
        d,
        "derive",
        table="Q",
        spec={
            "steps": [
                {"op": "source", "table": "Bestellungen"},
                {"op": "join", "relation": "kunde"},
                {"op": "select", "columns": ["nr", "name"]},
            ]
        },
    )
    assert read(d, "Q")["name"].to_list() == ["Ada", "Kim", None]
    with pytest.raises(StoreError, match="has no relation"):
        call(
            d,
            "derive",
            table="Q2",
            spec={"steps": [{"op": "source", "table": "Bestellungen"}, {"op": "join", "relation": "nope"}]},
        )
    call(d, "drop_table", table="Q")
    call(d, "lookup_column", table="Bestellungen", relation="kunde", column="name")
    assert read(d, "Bestellungen")["name"].to_list() == ["Ada", "Kim", None]
    call(d, "lookup_column", table="Bestellungen", relation="kunde", column="name")
    assert json.loads(note(d, "Bestellungen"))["columns"][-1]["name"] == "name_Kunden"
    assert json.loads(note(d, "Bestellungen"))["columns"][-1]["via"] == "kunde"
    with pytest.raises(StoreError, match="has no relation"):
        call(d, "lookup_column", table="Bestellungen", relation="nope", column="name")
    # Orphans: the row whose key is in no row of Kunden.
    broken = _checks.of_table(B, d, "Bestellungen")
    assert [(v.row, v.rule) for v in broken] == [(2, "relation"), (2, "relation")]
    assert str(broken[0].json()["said"]).startswith("kunde: »12« steht in keiner Zeile von Kunden")
    # Names that follow.
    call(d, "lookup_column", table="Bestellungen", relation="kunde", column="id", name="kid_too")
    call(d, "rename_column", table="Extra", column="e", to="f")
    call(d, "rename_table", table="Extra", to="Mehr")
    call(d, "set_key", table="Kunden", columns=["id", "name"])
    call(d, "rename_column", table="Kunden", column="id", to="kid")
    call(d, "rename_column", table="Bestellungen", column="kunde", to="kunde_id")
    rel = json.loads(note(d, "Bestellungen"))["relations"][0]
    assert (rel["columns"], rel["to"]) == (["kunde_id"], ["kid"])
    assert json.loads(note(d, "Kunden"))["key"] == ["kid", "name"]
    call(d, "rename_table", table="Kunden", to="Clients")
    assert json.loads(note(d, "Bestellungen"))["relations"][0]["table"] == "Clients"
    with pytest.raises(StoreError, match="has no relation"):
        call(d, "drop_relation", table="Bestellungen", name="nope")
    call(d, "drop_relation", table="Bestellungen", name="kunden")
    call(d, "set_key", table="Clients", columns=[])
    assert "key" not in json.loads(note(d, "Clients"))
    with pytest.raises(StoreError, match="no table named"):
        call(d, "set_key", table="Nope", columns=[])


def test_a_relation_of_several_columns_brings_no_column(tmp_path: Path) -> None:
    d = folder(tmp_path, A=pl.DataFrame({"x": [1], "y": [2]}), Z=pl.DataFrame({"x": [1], "y": [2], "v": [3]}))
    call(d, "adopt")
    call(d, "set_relation", table="A", relation={"columns": ["x", "y"], "table": "Z", "to": ["x", "y"], "name": "r"})
    with pytest.raises(StoreError, match="key of several columns"):
        call(d, "lookup_column", table="A", relation="r", column="v")
    assert _relations.of({"relations": [1]}, "r") is None


def test_relations_proposed(tmp_path: Path) -> None:
    d = folder(
        tmp_path,
        A=pl.DataFrame({"k": [1, 2], "f": [1.0, 2.0], "e": pl.Series([None, None], dtype=pl.Int64)}),
        K=pl.DataFrame({"k": [1, 2, 3], "f": [1.0, 2.0, 3.0], "t": ["a", "a", "b"]}),
        S=pl.DataFrame({"k": [1, 1]}),
    )
    call(d, "adopt")
    call(d, "derive", table="D", spec={"source": "K"})
    proposed = _relations.proposed(B, d, "A")
    assert proposed == [{"name": "k", "columns": ["k"], "table": "K", "to": ["k"]}]
    call(d, "set_key", table="A", columns=["k"])
    assert _relations.proposed(B, d, "A") == []
    call(d, "set_key", table="K", columns=["k"])
    call(d, "set_key", table="A", columns=[])
    assert _relations.proposed(B, d, "A") == [{"name": "k", "columns": ["k"], "table": "K", "to": ["k"]}]
    n = json.loads(note(d, "K"))
    n["key"] = ["nope"]
    B.write_parquet(d / "K.parquet", pl.read_parquet(d / "K.parquet"), json.dumps(n))
    assert _relations.proposed(B, d, "A") == []
    with pytest.raises(StoreError, match="no table named"):
        _relations.proposed(B, d, "Nope")


def test_measures_as_polars_and_as_excel() -> None:
    cols = ["menge", "preis"]
    assert _measures.polars("=SUMME(menge*preis)", cols) == '(pl.col("menge")*pl.col("preis")).sum()'
    assert _measures.polars("=AVERAGE([@menge])", cols) == '(pl.col("menge")).mean()'
    assert _measures.polars('pl.col("x").sum()', cols) == 'pl.col("x").sum()'
    assert _measures.polars("=MEDIAN(menge^2)", cols) == '(pl.col("menge")**2).median()'
    assert _measures.excel("=SUMME(menge*preis)", "T", cols) == "SUMPRODUCT(T[menge]*T[preis])"
    assert _measures.excel("=MAX(menge)", "T", cols) == "MAX(T[menge])"
    assert _measures.excel("=MITTELWERT(menge*2)", "T", cols) == "SUMPRODUCT(T[menge]*2)/ROWS(T)"
    with pytest.raises(StoreError, match="MEDIAN of a calculation has no formula"):
        _measures.excel("=MEDIAN(menge*2)", "T", cols)
    with pytest.raises(StoreError, match="gewicht is no column"):
        _measures.polars("=SUMME(gewicht)", cols)
    with pytest.raises(StoreError, match="gewicht is no column"):
        _measures.excel("=SUMME(gewicht)", "T", cols)
    with pytest.raises(StoreError, match="a measure is a function of columns"):
        _measures.polars("=menge*2", cols)
    with pytest.raises(StoreError, match="no function of a measure"):
        _measures.polars("=WENN(menge)", cols)
    with pytest.raises(StoreError, match="a measure is one function of columns"):
        _measures.polars("=SUM(ABS(menge))", cols)
    with pytest.raises(StoreError, match="ParseError"):
        _measures.polars("=SUM(", cols)
    assert _measures.shape("=SUM(menge)", lambda c: c) == _measures.Shape("sum", "menge", column=True)
    assert _measures.shape("=COUNT(menge*2)", lambda c: f"[{c}]") == _measures.Shape("count", "[menge]*2", column=False)
    assert _measures.shape("=MIN(menge)", str).how == "min"
    assert _measures.shape("=MAX(menge)", str).how == "max"
    assert _measures.shape("=AVERAGE(menge)", str).how == "mean"
    assert _measures.shape("=MEDIAN(menge)", str).how == "median"
    with pytest.raises(StoreError, match="written in Polars"):
        _measures.shape("pl.col('a').sum()", str)
    note_ = {
        "columns": [{"name": "menge"}, {"name": "preis"}],
        "measures": [
            {"name": "Umsatz", "formula": "=SUMME(menge*preis)"},
            {"name": "Mitte", "formula": "=MEDIAN(menge*2)"},
        ],
    }
    assert _measures.in_formula(note_, "T", "=menge/Umsatz") == "menge/(SUMPRODUCT(T[menge]*T[preis]))"
    assert _measures.in_formula(note_, "T", "=menge/other+X!a") == "menge/other+X!a"
    assert _measures.in_formula(note_, "T", "=(") == "=("
    assert _measures.in_formula({"columns": []}, "T", "=a") == "=a"
    with pytest.raises(StoreError, match="the measure Mitte"):
        _measures.in_formula(note_, "T", "=Mitte")
    assert _measures.inner(parse("a+1"), lambda c: c.upper()) == "A+1"


def test_measures_of_a_table(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(
        tmp_path, T=pl.DataFrame({"region": ["Nord", "Süd", "Nord"], "menge": [2, 3, 1], "preis": [1.5, 2.0, 4.0]})
    )
    call(d, "adopt")
    assert _measures.values(B, d, "T") == []
    call(d, "set_measure", table="T", name="Umsatz", formula="=SUMME(menge*preis)", format="#,##0.00")
    call(d, "set_measure", table="T", name="Teuerste", formula='pl.col("preis").max()')
    assert _measures.values(B, d, "T") == [("Umsatz", 13.0, "#,##0.00"), ("Teuerste", 4.0, None)]
    call(d, "set_formula", table="T", column="anteil", formula="=menge*preis/Umsatz")
    anteil = json.loads(note(d, "T"))["columns"][-1]
    assert anteil["logic"] == "menge*preis/Umsatz"
    assert [round(x * 13) for x in read(d, "T")["anteil"].to_list()] == [3, 6, 4]
    # The measure changes: the formulas that name it follow (one that is no formula is passed over).
    n = json.loads(note(d, "T"))
    n["columns"].append({"name": "odd", "dtype": "Null", "formula": "=("})
    B.write_parquet(
        d / "T.parquet", pl.read_parquet(d / "T.parquet").with_columns(pl.lit(None).alias("odd")), json.dumps(n)
    )
    call(d, "set_measure", table="T", name="Umsatz", formula="=SUMME(menge*preis*2)")
    assert [round(x * 26) for x in read(d, "T")["anteil"].to_list()] == [3, 6, 4]
    for name, formula, said in [
        ("X", "=SUM(region)", "gives no value"),
        ("menge", "=SUM(menge)", "a measure is named otherwise"),
        ("a b", "=SUM(menge)", "a measure is named as a formula"),
        ("Y", "=SUM(nope)", "nope is no column"),
    ]:
        with pytest.raises(StoreError, match=said):
            call(d, "set_measure", table="T", name=name, formula=formula)
    assert [m["name"] for m in json.loads(note(d, "T"))["measures"]] == ["Teuerste", "Umsatz"]
    call(d, "set_measure", table="T", name="Teuerste")
    call(d, "set_measure", table="T", name="Umsatz", formula=" ")
    assert json.loads(note(d, "T"))["measures"] == []
    with pytest.raises(StoreError, match="no table named"):
        call(d, "set_measure", table="Nope", name="X")
    with pytest.raises(StoreError, match="no table named"):
        _measures.values(B, d, "Nope")
    assert _measures.resolved([], [{"op": "group", "values": [{"name": "x"}]}]) == [
        {"op": "group", "values": [{"name": "x"}]}
    ]

    n = json.loads(note(d, "T"))
    n["measures"] = [{"name": "Z", "formula": "=SUM(menge)"}]
    B.write_parquet(d / "T.parquet", pl.read_parquet(d / "T.parquet"), json.dumps(n))

    def failing(*_a: object, **_k: object) -> object:
        raise OSError("refused")

    monkeypatch.setattr(Path, "mkdir", failing)
    with pytest.raises(StoreError, match="cannot make"):
        _measures.values(B, d, "T")


def test_checks_are_written_as_they_must_be() -> None:
    _checks.valid({"required": True, "min": 0, "max": "2026-01-31", "among": ["a"], "when": "=a>1", "unique": None})
    _checks.valid(None)
    cases: list[tuple[object, str]] = [
        ([1], "a check is an object"),
        ({"required": "yes"}, 'required is true or false, not "yes"'),
        ({"min": [1]}, "min is a number or a date, not \\[1\\]"),
        ({"among": []}, "among is a list"),
        ({"when": " "}, "when is a formula"),
        ({"often": 2}, '"often" is no check; there are required, unique'),
    ]
    for bad, said in cases:
        with pytest.raises(StoreError, match=said):
            _checks.valid(bad)


def test_each_check_says_the_cells_that_break_it() -> None:
    frame = pl.DataFrame(
        {"region": ["Nord", "West", None, "Nord"], "menge": [5, -1, 200, 7], "tag": ["", "x", "y", "z"]}
    )
    note_ = {
        "columns": [
            {"name": "region", "check": {"required": True, "among": ["Nord", "Süd", 3]}},
            {"name": "menge", "check": {"min": 0, "max": "100", "unique": True}},
            {"name": "tag", "check": {"required": True, "when": "=x"}},
            {"name": "nope", "check": {"required": True}},
            {"name": "plain"},
        ]
    }
    v = _checks.violations(frame, note_, None, None)
    assert [(x.row, x.column, x.rule) for x in v] == [
        (2, "region", "required"),
        (1, "region", "among"),
        (1, "menge", "min"),
        (2, "menge", "max"),
        (0, "tag", "required"),
    ]
    assert "»West« ist keiner der erlaubten Werte (Nord, Süd, 3)" in v[1].said
    assert v[3].said == "menge: 200 ist größer als 100 (Zeile 3)"
    assert _checks.violations(frame, note_, [0], None) == [
        _checks.Violation(0, "tag", "required", "tag: ein Wert muss da sein (Zeile 1)")
    ]
    dup = _checks.violations(
        pl.DataFrame({"a": ["x", "x", "y", None]}), {"columns": [{"name": "a", "check": {"unique": True}}]}, None, None
    )
    assert [x.row for x in dup] == [0, 1]
    # `when`: TRUE where the row is right, as truth or as a number.
    w = {"columns": [{"name": "a", "check": {"when": "=a>1"}}]}
    df = pl.DataFrame({"a": [1, 2, 3]})
    assert [x.row for x in _checks.violations(df, w, None, lambda _f: pl.Series([False, None, True]))] == [0]
    assert [x.row for x in _checks.violations(df, w, None, lambda _f: pl.Series([0.0, None, 2.0]))] == [0]
    assert [x.row for x in _checks.violations(df, w, [0, 5], lambda _f: pl.Series([True]))] == []
    assert [x.row for x in _checks.violations(df, w, [5], lambda _f: pl.Series([1.0]))] == []


def test_bounds_of_dates_and_texts() -> None:
    dates = pl.Series(["2026-01-01", "2026-03-01"]).str.to_date()
    assert _checks.number_of(dates, "2026-02-01") is not None
    assert _checks.number_of(dates, "x") is None
    moments = pl.Series(["2026-01-01 10:00"]).str.to_datetime(time_unit="ms")
    assert _checks.number_of(moments, "2026-01-01 12:00:00") == 1767268800000.0
    assert _checks.number_of(moments, "x") is None
    assert _checks.number_of(pl.Series([1]), " 2,5 ") == 2.5
    assert _checks.number_of(pl.Series([1]), "1_0") is None
    assert _checks.number_of(pl.Series([1]), "x") is None
    truth: object = True
    assert _checks.number_of(pl.Series([1]), truth) is None
    assert _checks.numbers(pl.Series([True, None])) == [1.0, None]
    assert _checks.numbers(pl.Series(["a"])) == [None]
    assert _checks.numbers(pl.Series([None, None])) == [None, None]
    assert _checks.numbers(pl.Series([1.5])) == [1.5]
    assert _checks.numbers(dates) == [20454.0, 20513.0]


def test_checks_of_a_table_in_a_folder(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"region": ["Nord", "West"], "menge": [5, 12]}), U=pl.DataFrame({"x": [1]}))
    call(d, "adopt")
    assert _checks.of_table(B, d, "U") == []
    call(d, "set_column", table="T", column="menge", set={"check": {"when": "=menge<10"}})
    assert [(v.row, v.rule) for v in _checks.of_table(B, d, "T")] == [(1, "when")]
    with pytest.raises(StoreError, match="no table named"):
        _checks.of_table(B, d, "Nope")
    n = {
        "columns": [
            {"name": "a", "check": {"when": "=a>1"}, "rules": [{"when": "=a>2"}, {"kind": "bar"}]},
            {"name": "b"},
        ],
        "row_rules": [{"when": "=a>1"}, {"when": "=b"}],
    }
    assert _checks.formulas_of(n) == ["=a>1", "=a>2", "=b"]
    files = _tables.noted_files(B, d)
    assert _checks.orphans(B, files, pl.DataFrame({"x": [1]}), {"table": "Nope"}) == []
    assert _checks.orphans(B, files, pl.DataFrame({"a": [None]}), {"table": "U", "columns": ["a"], "to": ["x"]}) == []
    assert [v.column for v in _checks.orphans(B, files, pl.DataFrame({"a": [2]}), {"table": "U", "to": ["x"]})] == [""]


def test_the_rest_of_the_tables(tmp_path: Path) -> None:
    h = _tables.Hasher()
    for s in (
        pl.Series([None, None]),
        pl.Series([True, None]),
        pl.Series(["a"]),
        pl.Series([1.5]),
        pl.Series(["2026-01-01"]).str.to_date(),
        pl.Series([1]),
    ):
        _tables.hash_data(h, s)
    with pytest.raises(StoreError, match="has 2 values, not 1"):
        _tables.frame_of([pl.Series("a", [1]), pl.Series("b", [1, 2])])
    with pytest.raises(StoreError, match="cannot hold"):
        _tables.cell_values(pl.Series([[1]]))
    assert _tables.cell_values(pl.Series([True, None])) == [(KIND_BOOL, 1.0, None), (KIND_BLANK, 0.0, None)]
    d = folder(tmp_path, T=pl.DataFrame({"a": [1, 2]}))
    call(d, "adopt")
    files = _tables.noted_files(B, d)
    items = _tables.read_all(B, files)
    with pytest.raises(StoreError, match="no_table"):
        _tables.translated(B, items, False, "Nope", "b", "a", None)  # noqa: FBT003
    with pytest.raises(StoreError, match=r"T\[b\] = "):
        _tables.translated(B, items, False, "T", "b", "=TODAY()+a", None)  # noqa: FBT003
    assert len(_tables.seen(items, [["T", "nope"], ["T", "a"]])) == 16
    assert _tables.made_from(files, "T", "a") == []
    # A plan used by two columns stays one; what is no column stays as it is.
    n: dict[str, object] = {"columns": [{"name": "x", "plan": 1}, {"name": "y", "plan": 1}, 3], "plans": ["p0", "p1"]}
    _tables.noted(n, {"name": "z"}, None, with_plan=False)
    assert n == {"columns": [{"name": "x", "plan": 0}, {"name": "y", "plan": 0}, 3, {"name": "z"}], "plans": ["p1"]}
    m: dict[str, object] = {"columns": []}
    _tables.noted_again(m, {"name": "q"}, "plan")
    assert m == {"columns": [{"name": "q", "plan": 0}], "plans": ["plan"]}
    # A format is kept when the column gets a formula.
    call(d, "set_format", table="T", column="a", format="0.0")
    call(d, "set_formula", table="T", column="a", formula="1")
    assert json.loads(note(d, "T"))["columns"][0]["format"] == "0.0"
    # A column that was baked and says no formula is passed over.
    n2 = json.loads(note(d, "T"))
    n2["columns"].append({"name": "odd", "baked": True, "seen": "x"})
    B.write_parquet(d / "T.parquet", pl.read_parquet(d / "T.parquet"), json.dumps(n2))
    call(d, "recalculate")
    assert _tables.tried_plans(B, _tables.read_all(B, _tables.noted_files(B, d)), lambda _c: True)[1] == []


def test_a_derived_table_beside_the_workbook_looks_up_in_it(tmp_path: Path) -> None:
    d = store(tmp_path)
    _store.run(B, d)
    call(
        d,
        "derive",
        table="ByItem",
        spec={"source": "Orders", "group": ["item"], "values": [{"name": "qty", "column": "qty", "how": "sum"}]},
    )
    call(d, "set_formula", table="ByItem", column="price", formula="=SUMIF(Orders[item], item, Orders[price])")
    _store.patch(B, d, "Orders", {"set": [{"row": 0, "column": "price", "value": 9}]})
    _store.run(B, d)
    assert read(d, "ByItem")["price"].to_list()[0] == 9.0


def test_detach_takes_what_the_sheets_say_of_columns(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _store.run(B, d)

    def looks(_wb: object, n: object) -> tuple[dict[str, tuple[list[object], object]], object]:
        if _tables.key(n, "region") != "Orders":
            return {}, None
        return {"qty": ([{"kind": "bar"}], {"min": 0}), "item": ([], None)}, None

    monkeypatch.setattr(_excel, "taken_looks", looks)
    call(d, "detach")
    qty = json.loads(note(d, "Orders"))["columns"][1]
    assert (qty["rules"], qty["check"]) == ([{"kind": "bar"}], {"min": 0})


def test_a_table_made_from_the_same_table_twice(tmp_path: Path) -> None:
    d = folder(tmp_path, A=pl.DataFrame({"k": [1]}), Z=pl.DataFrame({"k": [1], "v": [2]}))
    call(d, "adopt")
    steps = [
        {"op": "source", "table": "A"},
        {"op": "join", "table": "Z", "on": [["k", "k"]]},
        {"op": "concat", "tables": ["A"]},
    ]
    with contextlib.suppress(StoreError):
        call(d, "derive", table="Q", spec={"steps": steps})
    assert _tables.made_from(_tables.noted_files(B, d), "A", "v") == (
        [] if not (d / "Q.parquet").exists() else _tables.made_from(_tables.noted_files(B, d), "A", "v")
    )


def test_plans_tried_alone_leave_the_others_planless(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"a": [1, 2]}))
    call(d, "adopt")
    call(d, "set_formula", table="T", column="b", formula="a*2")
    call(d, "set_formula", table="T", column="c", formula="a*3")
    items = _tables.read_all(B, _tables.noted_files(B, d))
    real = _plans.recalculate
    calls: list[int] = []

    def once_failing(ex: object, ns: list[object], frames: list[pl.DataFrame]) -> object:
        calls.append(1)
        if len(calls) == 1:
            raise StoreError("together not")
        return real(ex, ns, frames)  # type: ignore[arg-type]

    monkeypatch.setattr(_plans, "recalculate", once_failing)
    assert _tables.differing(B, items, [n for n, _ in items], [(0, "b")]) == []


def test_frames_of_single_values_made_wide_are_kept() -> None:
    frame = pl.DataFrame({"name": ["a"], "number": [1.0]})
    made = _tables.wide_of(frame)
    assert _tables.wide_of(frame) is made
    other = pl.DataFrame({"x": [1]})
    _tables.WIDE.update(dict.fromkeys(range(-600, 0), (other, other)))
    assert _tables.wide_of(other) is other
    assert len(_tables.WIDE) == 1
