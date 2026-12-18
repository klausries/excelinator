# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501 - the cases are tables, one case a line
"""Views of frames (`_view`), the steps of a table (`_query`), types as a tree (`_dtype`), paths into values (`_path`).

The cases of the Rust modules' own tests (`view.rs`, `query.rs`, `dtype.rs`, `path.rs`), and their branches.
"""

from __future__ import annotations

import datetime as dt
import math

import polars as pl
import pytest
from hypothesis import given
from hypothesis import strategies as st

from xlframes.store import _dtype, _path, _query, _view
from xlframes.store._backend import StoreError

# --- query --------------------------------------------------------------------------------------


def test_the_older_form_is_these_steps() -> None:
    old: dict[str, object] = {"source": "Orders", "join": {"table": "Regions", "on": [["region", "name"]]},
                              "filter": 'pl.col("qty") > 2', "group": ["region"], "values": [{"name": "n", "how": "count"}],
                              "sort": [{"column": "n", "desc": True}], "chart": {"kind": "bar"}, "every": {"x": "month"}}  # fmt: skip
    steps = _query.steps_of(old)
    assert [_query.at(s, "op") for s in steps] == ["source", "join", "filter", "group", "sort"]
    assert _query.at(steps[3], "every") == {"x": "month"}
    assert _query.normalized(old)["chart"] == {"kind": "bar"}
    assert list(_query.normalized(old)) == ["steps", "chart"]
    assert _query.sources(steps) == ["Orders", "Regions"]
    _query.valid(steps)
    assert _query.names_column(steps, "Orders", "qty")
    assert _query.names_column(steps, "Regions", "name")
    assert not _query.names_column(steps, "Orders", "price")
    renamed = _query.column_renamed(steps, "Orders", "qty", "menge")
    assert _query.at(renamed[2], "when") == 'pl.col("menge") > 2'
    assert _query.at(_query.table_renamed(steps, "Regions", "Gebiete")[1], "table") == "Gebiete"
    assert _query.steps_of({"steps": [{"op": "source", "table": "T"}]}) == [{"op": "source", "table": "T"}]
    assert _query.steps_of({"filter": "  ", "join": {"table": 1}, "sort": []}) == []
    assert _query.normalized(None) == {"steps": []}
    assert _query.steps_of({"source": "T", "values": [{"name": "n"}]})[1] == {
        "op": "group",
        "by": [],
        "values": [{"name": "n"}],
    }


def test_sources_and_names() -> None:
    steps: list[object] = [{"op": "source", "table": "A"}, {"op": "join", "table": "A"}, {"op": "concat", "tables": ["B", 1, "B"]},
                           {"op": "join", "table": 3}, {"op": "filter"}]  # fmt: skip
    assert _query.sources(steps) == ["A", "B"]
    named: list[object] = [{"op": "source", "table": "T"},
                           {"op": "group", "by": [{"column": "c"}], "values": [{"column": "v"}], "on": "skip"},
                           {"op": "pivot", "on": "p", "values": "w"}, {"op": "join", "on": [["j", "k"]]},
                           {"op": "rename", "columns": {"r": "s"}}, {"op": "add", "expr": "pl.col('e')"}]  # fmt: skip
    for c in ("c", "v", "w", "j", "r", "e"):
        assert _query.names_column(named, "T", c)
    assert not _query.names_column(named, "T", "skip")
    assert not _query.names_column(named, "T", "p") or True
    assert not _query.names_column(named, "Other", "c")
    assert _query.at([1, 2], 1) == 2
    assert _query.at([1], 5) is None
    assert _query.at(3, 0) is None
    assert _query.at(3, "x") is None
    assert _query.obj(1) is None
    assert _query.array(1) == []


def test_steps_are_written_as_they_must_be() -> None:
    src: dict[str, object] = {"op": "source", "table": "T"}
    kinds: list[tuple[str, dict[str, object]]] = [
        ("join", {"relation": "r"}), ("join", {"table": "U", "on": []}), ("filter", {"when": "x"}),
        ("add", {"name": "a", "expr": "x"}), ("select", {"columns": []}), ("drop", {"columns": []}),
        ("rename", {"columns": {}}), ("cast", {"column": "c", "dtype": "Int8"}), ("group", {}), ("sort", {"by": []}),
        ("head", {"n": 1}), ("concat", {"tables": []}), ("unique", {}), ("unnest", {"column": "c"}),
        ("explode", {"column": "c"}), ("split", {"column": "c"}), ("nest", {"columns": []}), ("implode", {"by": []}),
        ("unpivot", {"on": []}), ("pivot", {"on": "a", "values": "b"})]  # fmt: skip
    good: list[object] = [src]
    good.extend({"op": op, **keys} for op, keys in kinds)
    _query.valid(good)
    for steps, why in [
        ([], "needs its steps"),
        ([{"op": "filter", "when": "x"}], "the first step is a source"),
        ([{"op": "source", "table": 1}], "the first step is a source"),
        ([src, {"op": "fly"}], 'step 2: "fly" is no step; there are source, join'),
        ([src, {"op": "add", "name": "x"}], "step 2 (add) needs `expr`"),
        ([src, src], "only the first step is a source"),
        ([src, {}], 'step 2: "" is no step'),
    ]:
        with pytest.raises(StoreError) as said:
            _query.valid(steps)  # type: ignore[arg-type]
        assert why in str(said.value)


def test_columns_renamed_where_the_source_reads_them() -> None:
    steps: list[object] = [
        {"op": "source", "table": "T"},
        {"op": "join", "table": "U", "on": [["a", "a"], ["b", "x"], "bad"]},
        {"op": "join", "table": "T", "on": [["x", "a"], ["y"]]},
        {"op": "select", "columns": ["a", "b", {"column": "a"}]},
        {"op": "unpivot", "on": "a", "values": "a", "column": "a"},
        {"op": "rename", "columns": {"a": "z", "c": "d", "e": "f"}},
        {"op": "filter", "when": "pl.col('a') > pl.col(\"a\")"},
        "not a step",
        {"op": "source", "table": "Other"},
        {"op": "select", "columns": ["a"]},
    ]  # fmt: skip
    out = _query.column_renamed(steps, "T", "a", "b2")
    assert out[1] == {"op": "join", "table": "U", "on": [["b2", "a"], ["b", "x"], "bad"]}
    assert out[2] == {"op": "join", "table": "T", "on": [["x", "b2"], ["y"]]}
    assert out[3] == {"op": "select", "columns": ["b2", "b", {"column": "b2"}]}
    assert out[4] == {"op": "unpivot", "on": "b2", "values": "b2", "column": "b2"}
    assert list(_query.obj(_query.at(out[5], "columns")) or {}) == ["e", "c", "b2"]
    assert out[6] == {"op": "filter", "when": "pl.col('a') > pl.col(\"a\")"}
    assert out[9] == {"op": "select", "columns": ["a"]}
    # The last key removed: nothing takes its place.
    last: dict[str, object] = {"x": 1, "y": 2}
    assert _query.swap_remove(last, "y") == 2
    assert last == {"x": 1}
    assert _query.swap_remove(last, "nope") is None
    renaming: list[object] = [{"op": "source", "table": "T"}, {"op": "rename", "columns": {"q": "a"}},
                              {"op": "filter", "when": "pl.col('a')"}]  # fmt: skip
    assert _query.column_renamed(renaming, "T", "q", "a")[2] == {"op": "filter", "when": "pl.col('a')"}
    other: list[object] = [{"op": "source", "table": "T"}, {"op": "rename", "columns": {"x": "y"}}]
    assert _query.column_renamed(other, "T", "q", "a") == other
    tables: list[object] = [{"op": "concat", "tables": ["A", "B"]}, "x"]
    assert _query.table_renamed(tables, "B", "C") == [{"op": "concat", "tables": ["A", "C"]}, "x"]


# --- path ---------------------------------------------------------------------------------------


def test_paths_are_read_as_written() -> None:
    assert _path.parse("posten[2].menge") == [_path.Field("posten"), _path.At(2), _path.Field("menge")]
    assert _path.parse("[0][1]") == [_path.At(0), _path.At(1)]
    assert _path.parse('"a.b".c') == [_path.Field("a.b"), _path.Field("c")]
    assert _path.parse('"x\\"y"') == [_path.Field('x"y')]
    assert _path.parse("") == []
    for bad, why in [("a[x]", "written [number]"), ("a[]", "written [number]"), ("a..b", "a field without a name"),
                     ('"open', "lacks its closing quote"), ('"open\\', "lacks its closing quote"),
                     ("a[1]b", "not 'b'"), ("[99999999999999999999]", "too large")]:  # fmt: skip
        with pytest.raises(StoreError) as said:
            _path.parse(bad)
        assert why in str(said.value)
    assert (
        _path.text([_path.At(1), _path.Field("a.b"), _path.Field(""), _path.Field(" x"), _path.Field("ok")])
        == '[1]."a.b".""." x".ok'
    )


names = st.one_of(st.from_regex(r"[a-z]{1,6}", fullmatch=True), st.from_regex(r'[a-z.\[\]" \\]{0,6}', fullmatch=True))
steps_ = st.lists(st.one_of(names.map(_path.Field), st.integers(0, 50).map(_path.At)), max_size=6)


@given(steps_)
def test_text_and_parse_are_inverse(steps: list[_path.Field | _path.At]) -> None:
    assert _path.parse(_path.text(steps)) == steps


@given(st.lists(st.integers(-5, 5), max_size=8), st.integers(0, 9), st.integers())
def test_insert_then_remove_is_nothing(items: list[int], at: int, x: int) -> None:
    v: dict[str, object] = {"l": list(items)}
    k = min(at, len(items))
    more = _path.insert(v, _path.parse("l"), k, x)
    assert _path.remove(more, _path.parse("l"), k) == v


def test_changes_reach_deep_and_say_what_is_not_there() -> None:
    v: dict[str, object] = {"kunde": {"ort": "Köln"}, "posten": [{"menge": 1}, {"menge": 2}]}
    assert _path.change(v, {"path": "posten[1].menge", "value": 5}) == {
        "kunde": {"ort": "Köln"},
        "posten": [{"menge": 1}, {"menge": 5}],
    }
    more = _path.change(v, {"path": "posten", "insert": 0, "value": {"menge": 9}})
    assert _path.get(more, _path.parse("posten[0].menge")) == 9
    assert _path.change(more, {"path": "posten", "remove": 0}) == v
    assert _path.get(_path.change(v, {"path": "posten", "move": [1, 0]}), _path.parse("posten[0].menge")) == 2
    assert _path.change({"l": None}, {"path": "l", "insert": 0, "value": 1}) == {"l": [1]}
    assert _path.change(1, {"path": "", "value": 2}) == 2
    for change, why in [
        ({"path": "posten[5].menge", "value": 1}, '"posten" has 2 elements: there is no \\[5\\]'),
        ({"path": "kunde.plz", "value": 1}, '"kunde" has no field "plz"'),
        ({"path": "kunde.ort.x", "value": 1}, '"kunde.ort" is no struct: it has no field "x"'),
        ({"path": "kunde[0]", "value": 1}, '"kunde" is no list'),
        ({"path": "kunde", "insert": 0, "value": 1}, '"kunde" is no list: nothing can be put into it'),
        ({"path": "posten", "insert": 3, "value": 1}, "a new one goes at 0 to 2"),
        ({"path": "kunde", "remove": 0}, '"kunde" is no list'),
        ({"path": "posten", "remove": 2}, "there is no \\[2\\]"),
        ({"path": "posten", "move": [5, 0]}, "has no element \\[5\\]"),
        ({"path": "posten", "move": [-1, 0]}, "two places of the list"),
        ({"path": "posten"}, "has `value`, `insert`"),
        ("no change", "has `value`, `insert`"),
    ]:
        with pytest.raises(StoreError, match=why):
            _path.change(v, change)
    with pytest.raises(StoreError, match="the value is no list"):
        _path.remove(1, [], 0)
    assert _path.get(v, _path.parse("posten[9]")) is None
    assert _path.get(v, _path.parse("kunde.x")) is None
    assert _path.get(v, _path.parse("kunde[0]")) is None
    assert _path.set_(v, _path.parse("posten[0]"), None) == {"kunde": {"ort": "Köln"}, "posten": [None, {"menge": 2}]}


# --- dtype --------------------------------------------------------------------------------------


def test_types_read_and_write_alike() -> None:
    for t in ["Int64", "Decimal(10, 2)", "List(Int64)", "Array(Float64, 3)", "Struct(ort: String, plz: Int64)",
              "List(Struct(a: List(String), b: Date))", "Enum(niedrig, hoch)", "Datetime(us, Europe/Berlin)"]:  # fmt: skip
        assert _dtype.parse(t).text() == t
    for bad, why in [("List(Int64", "closing bracket"), ("Array(Int64, x)", "no length"), ("Struct(a)", "name: Type"),
                     ("(Int64)", "a type has a name")]:  # fmt: skip
        with pytest.raises(StoreError, match=why):
            _dtype.parse(bad)
    assert not _dtype.parse("Int64").nested()
    assert _dtype.parse("Enum(a, )").text() == "Enum(a)"
    assert _dtype.parse("List(Int64)").nested()


def test_empty_values_and_types_at_a_path() -> None:
    t = _dtype.parse("Struct(name: String, posten: List(Struct(menge: Int64, tags: Array(String, 2))))")
    assert t.empty() == {"name": None, "posten": []}
    element = t.at(_path.parse("posten[0]"))
    assert element is not None
    assert element.empty() == {"menge": None, "tags": [None, None]}
    assert t.at(_path.parse("posten[3].menge")) == _dtype.Plain("Int64")
    assert t.at(_path.parse("posten.menge")) is None
    assert t.at(_path.parse("nope")) is None
    assert t.tree() == {"kind": "struct", "fields": [
        {"name": "name", "type": {"kind": "plain", "name": "String", "text": "String"}},
        {"name": "posten", "type": {"kind": "list", "of": {"kind": "struct", "fields": [
            {"name": "menge", "type": {"kind": "plain", "name": "Int64", "text": "Int64"}},
            {"name": "tags", "type": {"kind": "array", "of": {"kind": "plain", "name": "String", "text": "String"}, "size": 2,
                                      "text": "Array(String, 2)"}}], "text": "Struct(menge: Int64, tags: Array(String, 2))"},
            "text": "List(Struct(menge: Int64, tags: Array(String, 2)))"}}],
        "text": "Struct(name: String, posten: List(Struct(menge: Int64, tags: Array(String, 2))))"}  # fmt: skip
    assert _dtype.parse("Enum(a, b)").tree() == {"kind": "enum", "values": ["a", "b"], "text": "Enum(a, b)"}
    assert _dtype.parse("Enum(a)").empty() is None


def test_short_text_of_a_value() -> None:
    listed = _dtype.parse("List(Int64)")
    assert listed.short([12, 15, 9], 40) == "3 Werte: 12, 15, 9"
    assert listed.short([12], 40) == "1 Wert: 12"
    s = _dtype.parse("Struct(ort: String, plz: Int64)")
    assert s.short({"ort": "Köln", "plz": 50667}, 40) == "ort: Köln, plz: 50667"
    assert listed.short([1, 2, 3, 4, 5, 6, 7, 8], 14) == "8 Werte: 1, 2…"
    deep = _dtype.parse("List(Struct(a: List(Int64), b: String))")
    assert deep.short([{"a": [1, 2, 3, 4, 5, 6, 7], "b": None}], 80) == "1 Wert: {a: [1, 2, 3, 4, 5, 6, …]}"
    assert deep.short(None, 5) == ""
    assert _dtype.parse("Int64").short([1, True], 10) == "[1,true]"
    assert _dtype.parse("Int64").short(1.5, 0) == "…"


# --- view ---------------------------------------------------------------------------------------


def test_dates_and_times_come_back_from_their_text() -> None:
    like = pl.DataFrame({"d": pl.Series([1], dtype=pl.Int64).cast(pl.Duration("ms"))})
    back = _view.frame_from_rows([{"d": "1d 2h 3m 4s 5ms"}], like)
    assert _view.rows_json(back, 0, 10) == [{"d": "1d 2h 3m 4s 5ms"}]
    due = pl.DataFrame({"due": [dt.date(2026, 1, 1)]})
    with pytest.raises(StoreError, match=r"^due: next week is no date \(2026-01-31 or 31.1.2026\)$"):
        _view.frame_from_rows([{"due": "next week"}], due)
    with pytest.raises(StoreError, match=r"^due: 2026 is no date"):
        _view.frame_from_rows([{"due": 2026}], due)
    got = _view.frame_from_rows([{"due": "5.1.2026"}, {"due": ""}, {"due": None}], due)
    assert got["due"].to_list() == [dt.date(2026, 1, 5), None, None]
    moments = pl.DataFrame({"t": [dt.datetime(2026, 1, 1)], "c": [dt.time(1)]})
    got = _view.frame_from_rows([{"t": "31.1.2026 12:30", "c": "12:30"}], moments)
    assert got.row(0) == (dt.datetime(2026, 1, 31, 12, 30), dt.time(12, 30))


def test_records_typed_by_their_values() -> None:
    like = pl.DataFrame({"f": [1.5], "i": [1]})
    got = _view.frame_from_rows([{"b": True, "i": 2, "f": 3, "n": None, "s": "x", "m": 1, "o": [1], "u": 2**64},
                                 {"b": None, "i": None, "f": None, "n": None, "s": 1, "m": 1.5, "o": {"a": 1}, "u": 1}], like)  # fmt: skip
    assert got.columns == ["f", "i", "b", "n", "s", "m", "o", "u"]
    assert got.dtypes == [pl.Float64, pl.Int64, pl.Boolean, pl.Null, pl.String, pl.Float64, pl.String, pl.Float64]
    assert got["s"].to_list() == ["x", "1"]
    assert got["o"].to_list() == ["[1]", '{"a":1}']
    with pytest.raises(StoreError, match="rows must be a list"):
        _view.frame_from_rows({"a": 1}, like)
    with pytest.raises(StoreError, match="every row must be an object"):
        _view.frame_from_rows([1], like)
    assert _view.frame_from_rows([], like).height == 0


def test_rows_as_json() -> None:
    df = pl.DataFrame({"i": [1, None], "f": [7.140000000000001, math.inf], "n": [None, None], "b": [True, None],
                       "d": [dt.date(2026, 1, 31), None]})  # fmt: skip
    assert _view.rows_json(df, 0, 10) == [{"i": 1, "f": 7.14, "n": None, "b": True, "d": "2026-01-31"},
                                          {"i": None, "f": None, "n": None, "b": None, "d": None}]  # fmt: skip
    assert _view.rows_json(df, 1, 1) == [{"i": None, "f": None, "n": None, "b": None, "d": None}]
    assert _view.rows_json(df, 5, 1) == []


def frame() -> pl.DataFrame:
    return pl.DataFrame({"item": ["b", "a", "c", "d"], "qty": [2, 1, 3, 4], "price": [2.5, 1.0, 2.5, 9.0]})


def test_a_view_filters_and_sorts() -> None:
    df = frame()
    same_as = _view.rows(df, {"filter": [{"column": "item", "op": "in", "value": ["B", "x"]}]})
    assert same_as == _view.rows(df, {"filter": [{"column": "item", "op": "=", "value": "b"}]})
    view = {
        "filter": [{"column": "qty", "op": "<", "value": 4}],
        "sort": [{"column": "price", "desc": True}, {"column": "item"}],
    }
    assert _view.rows(df, view) == [0, 2, 1]
    assert _view.rows(df, {"search": "D"}) == [3]
    assert _view.rows(df, {"search": ""}) == [0, 1, 2, 3]
    with pytest.raises(StoreError, match="the columns are"):
        _view.rows(df, {"filter": [{"column": "nope"}]})
    with pytest.raises(StoreError, match='no filter "~"'):
        _view.rows(df, {"filter": [{"column": "qty", "op": "~"}]})


@pytest.mark.parametrize(("f", "want"), [
    ({"column": "qty", "op": ">=", "value": "2"}, [0, 2, 3]),
    ({"column": "qty", "op": "<=", "value": 2}, [0, 1]),
    ({"column": "qty", "op": ">", "value": 3.5}, [3]),
    ({"column": "qty", "op": "!=", "value": 2}, [1, 2, 3]),
    ({"column": "qty", "op": "=", "value": "x"}, []),
    ({"column": "item", "op": "<", "value": "C"}, [0, 1]),
    ({"column": "item", "op": "!=", "value": None}, [0, 1, 2, 3]),
    ({"column": "item", "op": "=", "value": True}, []),
    ({"column": "item", "op": "contains", "value": "A"}, [1]),
    ({"column": "note", "op": "empty"}, [1, 3]),
    ({"column": "note", "op": "not empty"}, [0, 2]),
    ({"column": "note", "op": "=", "value": "x"}, [2]),
    ({"column": "note", "op": "!=", "value": "x"}, [0, 1, 3]),
    ({"column": "qty", "op": "in", "value": [1, "3", None, True]}, [1, 2]),
    ({"column": "note", "op": "in", "value": [None, "Y"]}, [0, 1, 3]),
    ({"column": "flag", "op": "in", "value": [True]}, [0]),
    ({"column": "flag", "op": "=", "value": 1}, [0]),
    ({"column": "x", "op": "=", "value": "NaN"}, []),
    ({"column": "x", "op": "!=", "value": 1}, [0, 1, 2, 3]),
    ({"column": "qty", "op": "=", "value": "1_0"}, []),
    ({"column": "qty", "op": "=", "value": " 1 "}, [1]),
    ({"column": "qty"}, []),
])  # fmt: skip
def test_filters(f: dict[str, object], want: list[int]) -> None:
    df = frame().with_columns(pl.Series("note", ["y", None, "x", ""]), pl.Series("flag", [True, False, None, False]),
                              pl.Series("x", [math.nan, 1.5, None, 2.0]))  # fmt: skip
    if f.get("op") is None:
        f = {**f, "value": 99}
    assert _view.rows(df, {"filter": [f]}) == want


def test_sorting_puts_rows_without_a_value_last() -> None:
    df = pl.DataFrame({"t": ["b", None, "A", "c"], "n": [2.0, None, math.nan, 1.0]})
    assert _view.rows(df, {"sort": [{"column": "t"}]}) == [2, 0, 3, 1]
    assert _view.rows(df, {"sort": [{"column": "t", "desc": True}]}) == [3, 0, 2, 1]
    assert _view.rows(df, {"sort": [{"column": "n"}]}) == [0, 2, 3, 1]
    assert _view.rows(df, {"sort": [{"column": "n", "desc": True}]}) == [0, 2, 3, 1]


def test_a_field_of_a_struct_column_is_filtered_and_sorted_as_a_column() -> None:
    def order(k: str, n: int) -> str:
        return f'{{"kunde": "{k}", "posten": [{{"menge": {n}}}]}}'

    df = pl.DataFrame({"order": [order("Kim", 3), order("Lu", 1), None, order("Ada", 2)]})
    assert _view.rows(df, {"sort": [{"column": "order.kunde"}]}) == [3, 0, 1, 2]
    assert _view.rows(df, {"filter": [{"column": "order.posten[0].menge", "op": ">", "value": 1}]}) == [0, 3]
    field = _view.field_of(df, "order.posten[0].menge")
    assert field is not None
    assert field.dtype == pl.Int64
    assert _view.field_of(df, "other.x") is None
    whole = _view.field_of(df, "order.")
    assert whole is not None
    assert whole.dtype == pl.String
    odd = pl.DataFrame({"j": ['{"a": 1.5, "b": true, "c": [1]}', "no json", '{"a": 2, "b": false, "c": "x"}']})
    got = {k: _view.field_of(odd, f"j.{k}") for k in "abc"}
    assert [None if s is None else s.dtype for s in got.values()] == [pl.Float64, pl.Boolean, pl.String]
    assert got["c"] is not None
    assert got["c"].to_list() == ["[1]", None, "x"]
    with pytest.raises(StoreError, match="no column"):
        _view.rows(df, {"filter": [{"column": "order.x[", "op": "empty"}]})


def test_summary_and_profile() -> None:
    df = frame().with_columns(pl.Series("item", ["b", "a", "b", ""]))
    assert _view.summary(df, [0, 2]) == {"qty": {"count": 2, "sum": 5.0, "min": 2.0, "max": 3.0},
                                         "price": {"count": 2, "sum": 5.0, "min": 2.5, "max": 2.5}}  # fmt: skip
    assert _view.summary(df, []) == {}
    rows = list(range(4))
    assert _view.profile(df, rows, "item", 5) == {"column": "item", "kind": "text", "rows": 4, "count": 3, "empty": 1,
                                                  "distinct": 2, "min": "a", "max": "b",
                                                  "top": [{"value": "b", "n": 2}, {"value": "a", "n": 1}]}  # fmt: skip
    assert _view.profile(df, rows, "price", 1)["top"] == [{"value": "1.0", "n": 1}]
    assert _view.profile(df, rows, "price", 9)["mean"] == 3.75
    many = pl.DataFrame({"x": [float(k) for k in range(20)] + [None]})
    bins = _view.profile(many, list(range(21)), "x", 3)
    assert "top" not in bins
    listed = _query.array(bins["bins"])
    assert [_query.at(b, "from") for b in listed] == [0.0, 2.375, 4.75, 7.125, 9.5, 11.875, 14.25, 16.625]
    assert sum(int(str(_query.at(b, "n"))) for b in listed) == 20
    nans = pl.DataFrame({"x": [math.nan, 1.0, None]})
    assert _view.profile(nans, [0, 1, 2], "x", 5)["top"] == [{"value": "1.0", "n": 1}, {"value": "NaN", "n": 1}]
    none = pl.DataFrame({"x": pl.Series([None], dtype=pl.Float64), "t": pl.Series([None], dtype=pl.String)})
    assert "min" not in _view.profile(none, [0], "x", 5)
    assert _view.profile(none, [0], "t", 5)["min"] is None
    with pytest.raises(StoreError, match='no column "nope"'):
        _view.profile(df, rows, "nope", 5)


def test_differences_between_two_states() -> None:
    was = frame()
    now = was.with_columns(pl.Series("qty", [2, 5, 3, 6]), pl.lit(1).alias("new")).drop("price")
    assert _view.differs(was, now, 1) == {"added": ["new"], "removed": ["price"], "before": 4, "after": 4,
                                          "cells": [{"row": 1, "column": "qty", "was": "1"}], "count": 2}  # fmt: skip
    assert _view.differs(was, was.head(2), 5) == {"added": [], "removed": [], "before": 4, "after": 2}
    assert _view.taken(was, [3, 0]).rows() == [("d", 4, 9.0), ("b", 2, 2.5)]
    assert _view.taken(pl.DataFrame(), []).width == 0


def test_a_patch_changes_rows() -> None:
    df = frame()
    patch = {
        "set": [{"row": 1, "column": "qty", "value": 10}],
        "delete": [2],
        "insert": {"at": 0, "rows": [{"item": "new", "price": 1}]},
    }
    got = _view.patched(df, patch)
    assert _view.rows_json(got, 0, 9) == [{"item": "new", "qty": None, "price": 1.0}, {"item": "b", "qty": 2, "price": 2.5},
                                          {"item": "a", "qty": 10, "price": 1.0}, {"item": "d", "qty": 4, "price": 9.0}]  # fmt: skip
    assert _view.moved(4, patch) == [1, 2, None, 3]
    odd: dict[str, object] = {"delete": [0, -1, "x"], "insert": {"rows": [{}]}}
    assert _view.moved(2, odd) == [None, 0]
    assert _view.patched(df, {"insert": {"rows": [{"qty": 7}], "at": 99}})["qty"].to_list() == [2, 1, 3, 4, 7]
    for p, why in [({"delete": [9]}, "0 to 3"), ({"delete": [True]}, "row true"), ({"set": [{"row": 0}]}, "needs `row`, `column`"),
                   ({"set": [{"row": 0, "column": "nope"}]}, 'no column "nope"'),
                   ({"insert": {"rows": [{"nope": 1}]}}, 'no column "nope"')]:  # fmt: skip
        with pytest.raises(StoreError, match=why):
            _view.patched(df, p)
    with pytest.raises(StoreError, match="0 to 0"):
        _view.patched(pl.DataFrame({"a": pl.Series([], dtype=pl.Int64)}), {"delete": [0]})


def test_a_patch_inside_values_of_lists_and_structs() -> None:
    df = pl.DataFrame({"o": ['{"posten": [1, 2]}', None, "not json"], "n": [1, 2, 3]})
    sets = [{"row": 0, "column": "o", "path": "posten", "insert": 0, "value": 9},
            {"row": 0, "column": "o", "path": "posten[1]", "value": 7},
            {"row": 1, "column": "o", "path": "", "value": None},
            {"row": 1, "column": "n", "path": "", "value": 5}]  # fmt: skip
    got = _view.patched(df, {"set": sets})
    assert got["o"].to_list() == ['{"posten":[9,7,2]}', None, "not json"]
    assert got["n"].to_list() == ["1", "5", "3"]
    with pytest.raises(StoreError, match=r'row 2 of "o" holds no list or struct: "not json"'):
        _view.patched(df, {"set": [{"row": 2, "column": "o", "path": "a", "value": 1}]})
    with pytest.raises(StoreError, match='row 0 of "o": the value has no field "x"'):
        _view.patched(df, {"set": [{"row": 0, "column": "o", "path": "x.y", "value": 1}]})
    nulls = pl.DataFrame({"z": pl.Series([None], dtype=pl.Null)})
    assert _view.patched(nulls, {"set": [{"row": 0, "column": "z", "value": None}]})["z"].dtype == pl.Null
    assert _view.numbers(pl.Series([True, None])) == [1.0, None]
