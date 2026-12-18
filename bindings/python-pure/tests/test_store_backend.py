# SPDX-License-Identifier: MIT OR Apache-2.0
"""The backend of stores on Polars (`xlframes.store._polars`, `_polars_types`): Parquet, types, retype, derive."""

from __future__ import annotations

import datetime as dt
import decimal
import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _backend, _json, _polars, _polars_types
from xlframes.store._backend import NOTE_KEY, StoreError

B = _polars.Polars()


def note(columns: list[object], **more: object) -> str:
    return _json.dumps({"columns": columns, **more})


def test_the_backend_is_the_protocol() -> None:
    b: _backend.Backend = B
    assert b.executor() is not None
    assert NOTE_KEY == "xlcells"
    assert issubclass(StoreError, ValueError)
    words = b.words()
    assert words[0] == "pl.col"
    assert ".alias" in words
    assert ".str.len_chars" in words


def test_types_as_text_and_back() -> None:
    for t in ["Int8", "Int16", "Int32", "Int64", "Int128", "UInt8", "UInt16", "UInt32", "UInt64", "UInt128", "Float32",
              "Float64", "Boolean", "String", "Binary", "Date", "Time", "Null", "Categorical", "Decimal(10, 2)",
              "Datetime(us)", "Datetime(ms, Europe/Berlin)", "Duration(ns)", "List(Int64)", "Array(Float64, 3)",
              "Struct(a: Int64, b: List(String))", "Enum(low, high)"]:  # fmt: skip
        assert _polars_types.type_text(_polars_types.type_of(t)) == t
    assert _polars_types.type_text(_polars_types.type_of("Datetime")) == "Datetime(us)"
    assert _polars_types.type_text(_polars_types.type_of("Datetime(μs)")) == "Datetime(us)"
    assert _polars_types.type_text(_polars_types.type_of("Duration")) == "Duration(us)"
    for bad, said in [("List(Int64", "closing bracket"), ("Nope", "is no type"), ("Datetime(xs)", "no unit of time"),
                      ("Decimal(a, 2)", "no precision"), ("Decimal(10, b)", "no scale"),
                      ("Array(Int64, x)", "no length"), ("Struct(a Int64)", "name: Type"), ("Enum(a, a)", "unique"),
                      ("List(Int64, Int8)", "is no type")]:  # fmt: skip
        with pytest.raises(StoreError, match=said):
            _polars_types.type_of(bad)
    assert _polars_types.plain_type(pl.Int8) == pl.Int8()


def test_kinds_of_types() -> None:
    kinds = {"Int8": "Int64", "UInt32": "Int64", "UInt64": "String", "Float32": "Float64", "Date": "Date",
             "Datetime(ns)": "Datetime", "Duration(us)": "Duration", "Time": "Time", "Null": "Null",
             "Boolean": "Boolean", "Decimal(5, 1)": "String", "List(Int64)": "String"}  # fmt: skip
    for t, k in kinds.items():
        assert B.kind_of(t) == k
    assert _polars_types.is_plain(pl.Datetime("ms"))
    assert not _polars_types.is_plain(pl.Datetime("us"))


def test_values_of_every_type_as_the_engine_holds_them() -> None:
    df = pl.DataFrame({
        "i8": pl.Series([1, None], dtype=pl.Int8),
        "u64": pl.Series([2**64 - 1, None], dtype=pl.UInt64),
        "f32": pl.Series([0.5, None], dtype=pl.Float32),
        "dec": pl.Series([decimal.Decimal("1.50"), None], dtype=pl.Decimal(10, 2)),
        "bin": pl.Series([b"\x00\xff", None], dtype=pl.Binary),
        "cat": pl.Series(["a", None], dtype=pl.Categorical),
        "tz": pl.Series([dt.datetime(2026, 1, 1, 12), None], dtype=pl.Datetime("us", "Europe/Berlin")),
        "us": pl.Series([dt.datetime(2026, 1, 1, 12, 0, 0, 1500), None], dtype=pl.Datetime("us")),
        "dur": pl.Series([dt.timedelta(seconds=1), None], dtype=pl.Duration("us")),
        "l": pl.Series([[1, 2], None], dtype=pl.List(pl.Int64)),
        "a": pl.Series([[0.5, 1e16], None], dtype=pl.Array(pl.Float64, 2)),
        "s": pl.Series([{"x": 1, "d": dt.date(2026, 1, 2), "b": b"\x01"}, None]),
        "date": pl.Series([dt.date(2026, 1, 2), None]),
        "n": pl.Series([None, None], dtype=pl.Null),
    })  # fmt: skip
    got = {c.name: _polars_types.data_of(c).to_list() for c in df.get_columns()}
    assert got["i8"] == [1, None]
    assert got["u64"] == ["18446744073709551615", None]
    assert got["f32"] == [0.5, None]
    assert got["dec"] == ["1.50", None]
    assert got["bin"] == ["00ff", None]
    assert got["cat"] == ["a", None]
    assert got["tz"] == [dt.datetime(2026, 1, 1, 13), None]
    assert got["us"] == [dt.datetime(2026, 1, 1, 12, 0, 0, 1000), None]
    assert got["dur"] == [dt.timedelta(seconds=1), None]
    assert got["l"] == ["[1,2]", None]
    assert got["a"] == ["[0.5,1e+16]", None]
    assert got["s"] == ['{"x":1,"d":"2026-01-02","b":"01"}', None]


def test_columns_of_their_own_type_again() -> None:
    def made(data: pl.Series, t: str) -> list[object]:
        return _polars_types.series_of("c", data, _polars_types.type_of(t)).to_list()

    assert made(pl.Series(["00ff", None]), "Binary") == [b"\x00\xff", None]
    assert made(pl.Series([None], dtype=pl.Null), "Binary") == [None]
    assert made(pl.Series(['{"a": 1}', None]), "Struct(a: Int8)") == [{"a": 1}, None]
    assert made(pl.Series(["[1.5, 2]"]), "Array(Float64, 2)") == [[1.5, 2.0]]
    assert made(pl.Series([None], dtype=pl.Null), "List(Int64)") == [None]
    assert made(pl.Series([1], dtype=pl.Int64), "Int64") == [1]
    assert made(pl.Series([dt.datetime(2026, 3, 1, 12)]), "Datetime(ms, Europe/Berlin)")[0] is not None
    assert made(pl.Series(["1.5"]), "Decimal(10, 2)") == [decimal.Decimal("1.50")]
    for data, t, said in [
        (pl.Series(["0g"]), "Binary", "row 1: .*no bytes"),
        (pl.Series(["{"]), "List(Int64)", "row 1: .*no JSON"),
        (pl.Series(['["a"]']), "List(Int64)", 'row 1: "a" is no Int64'),
        (pl.Series(["[1.5]"]), "List(Int8)", "1.5 is no Int8"),
        (pl.Series(["[true]"]), "List(Float64)", "true is no Float64"),
        (pl.Series(["[1]"]), "List(Boolean)", "1 is no Boolean"),
        (pl.Series(["[1]"]), "List(Date)", "1 is no Date"),
        (pl.Series(["1"]), "List(Int64)", "1 is no List"),
        (pl.Series(["[1]"]), "Array(Int64, 2)", "no array of 2 values"),
        (pl.Series(["1"]), "Struct(a: Int64)", "is no Struct"),
        (pl.Series(['{"b": 1}']), "Struct(a: Int64)", r'no field "b"'),
        (pl.Series(["[300]"]), "List(Int8)", r"\[300\] holds what is no Int8"),
        (pl.Series(["[[300]]"]), "List(List(Int8))", r"\[300\] holds what is no Int8"),
        (pl.Series(['{"a": [300]}']), "Struct(a: List(Int8))", r"\[300\] holds what is no Int8"),
        (pl.Series(["x"]), "Int64", 'column "c" as Int64'),
        (pl.Series([1]), "List(Int64)", "holds Int64"),
        (pl.Series([300]), "Int8", 'column "c" as Int8'),
        (pl.Series([2**40]), "Datetime(ms, Bad/Zone)", "column"),
        (pl.Series(["x"]), "Decimal(10, 2)", "column"),
        (pl.Series(["c"]), "Enum(a, b)", "column"),
        (pl.Series(['["1.5"]']), "List(Decimal(10, 2))", r'\["1.5"\] holds what is no Decimal'),
        (pl.Series(["[1, 2]"]), "List(Array(Int8, 2))", "1 is no array of 2 values"),
    ]:
        with pytest.raises(StoreError, match=said):
            made(data, t)
    # A value that is null after a cast that does not say it.
    with pytest.raises(StoreError, match=r"row 1: 2026-03-29 02:30:00\.000 is no Datetime"):
        made(pl.Series([dt.datetime(2026, 3, 29, 2, 30)], dtype=pl.Datetime("ms")), "Datetime(ms, Europe/Berlin)")


def test_strict_casts_of_texts_as_the_engine_casts_them() -> None:
    def cast(texts: list[str] | list[str | None], to: pl.DataType) -> list[object]:
        return _polars_types.strict_cast(pl.Series("t", texts, dtype=pl.String), to).to_list()

    assert cast(["2026-1-31", None], pl.Date()) == [dt.date(2026, 1, 31), None]
    stamps = ["2026-01-31T10:00:00Z", "2026-01-31T10:00:00.123456", "2026-01-31T10:00:00+02:00", None]
    assert cast(stamps, pl.Datetime("ms")) == [dt.datetime(2026, 1, 31, 10), dt.datetime(2026, 1, 31, 10, 0, 0, 123000),
                                               dt.datetime(2026, 1, 31, 10), None]  # fmt: skip
    berlin = cast(["2026-01-31T10:00:00"], pl.Datetime("ms", "Europe/Berlin"))
    assert str(berlin[0]) == "2026-01-31 10:00:00+01:00"
    assert cast(["5", "x", None], pl.List(pl.Int64())) == [[5], [None], None]
    assert cast(["[[1]]"], pl.List(pl.List(pl.Int64()))) == [[[None]]]
    refused: list[tuple[list[str], pl.DataType, str]] = [
        (["2026-01-31 10:00:00"], pl.Datetime("ms"), "to `datetime[ms]` failed in column 't' for 1 out of 1"),
        (["10:00:00"], pl.Time(), "to `time` failed"),
        (["31.1.2026"], pl.Date(), "to `date` failed"),
    ]
    for texts, to, said in refused:
        with pytest.raises(StoreError) as why:
            cast(texts, to)
        assert said in str(why.value)
    with pytest.raises(StoreError, match="conversion"):
        _polars_types.strict_cast(pl.Series("t", ["x"]), pl.Int64())
    assert _polars_types.polars_said(ValueError("a\n\nThis error occurred in x")) == "a"


def test_parquet_with_its_note(tmp_path: Path) -> None:
    path = tmp_path / "T.parquet"
    said = note([{"name": "a", "polars": "Int8"}, {"name": "d", "polars": "Decimal(10, 2)"},
                 {"name": "l", "polars": "List(Int64)"}, {"name": "x"}, "not an object"])  # fmt: skip
    frame = pl.DataFrame({"a": [1, 2], "d": ["1.5", None], "l": ["[1, 2]", "[]"], "x": [1.5, 2.5]})
    B.write_parquet(path, frame, said)
    assert B.read_note(path) == said
    assert pl.read_parquet(path).schema == {
        "a": pl.Int8,
        "d": pl.Decimal(10, 2),
        "l": pl.List(pl.Int64),
        "x": pl.Float64,
    }
    assert B.types(path) == [("a", "Int8"), ("d", "Decimal(10, 2)"), ("l", "List(Int64)")]
    back = B.read_parquet(path)
    assert back.to_dict(as_series=False) == {"a": [1, 2], "d": ["1.50", None], "l": ["[1,2]", "[]"], "x": [1.5, 2.5]}
    # The same values again: the column stays as it is (here: to the last digit of a time).
    precise = tmp_path / "P.parquet"
    stamp = pl.Series("t", [dt.datetime(2026, 1, 1, 0, 0, 0, 1)], dtype=pl.Datetime("us"))
    pl.DataFrame([stamp]).write_parquet(precise)
    timed = note([{"name": "t", "polars": "Datetime(us)"}])
    B.write_parquet(precise, B.read_parquet(precise), timed)
    assert pl.read_parquet(precise)["t"].to_list() == stamp.to_list()
    # Another value, or another number of rows: written anew.
    B.write_parquet(precise, pl.DataFrame({"t": pl.Series([0, 1], dtype=pl.Int64).cast(pl.Datetime("ms"))}), timed)
    assert pl.read_parquet(precise).height == 2
    # A file that is no Parquet: what it holds is not kept.
    broken = tmp_path / "B.parquet"
    broken.write_text("no parquet")
    B.write_parquet(broken, pl.DataFrame({"a": [1]}), note([{"name": "a", "polars": "Int8"}]))
    assert pl.read_parquet(broken)["a"].dtype == pl.Int8
    # No note, a note that is no JSON object, no columns.
    for text in (None, "not json", "[1]"):
        B.write_parquet(path, pl.DataFrame({"a": [1]}), text)
        assert B.read_note(path) == text
    B.write_parquet(path, pl.DataFrame(), None)
    assert B.read_parquet(path).width == 0


def test_what_cannot_be_read_is_said(tmp_path: Path) -> None:
    missing = tmp_path / "missing.parquet"
    for call in (lambda: B.read_parquet(missing), lambda: B.read_note(missing), lambda: B.types(missing)):
        with pytest.raises(StoreError):
            call()
    with pytest.raises(StoreError):
        B.write_parquet(tmp_path / "no" / "dir.parquet", pl.DataFrame({"a": [1]}), None)


def test_retype_and_misfits(tmp_path: Path) -> None:
    path = tmp_path / "T.parquet"
    pl.DataFrame({
        "n": [1, 2, None], "t": ["1", "x", None], "c": pl.Series(["2", "3", None], dtype=pl.Categorical),
        "j": ["[1]", "[2, 3]", None], "d": ["2026-01-31", "soon", None],
    }).write_parquet(path)  # fmt: skip
    B.retype(path, "n", "Int8", "{}")
    assert pl.read_parquet(path)["n"].dtype == pl.Int8
    assert B.read_note(path) == "{}"
    B.retype(path, "c", "Int64", "{}")
    assert pl.read_parquet(path)["c"].to_list() == [2, 3, None]
    B.retype(path, "j", "List(Int64)", "{}")
    # As the engine's Polars casts a text to a list: a list of the text cast, here no number (the engine
    # loses the values; xlframes does the same, so that both write the same file).
    assert pl.read_parquet(path)["j"].to_list() == [[None], [None], None]
    with pytest.raises(StoreError, match='column "t" as Int64'):
        B.retype(path, "t", "Int64", "{}")
    with pytest.raises(StoreError, match="not found"):
        B.retype(path, "nope", "Int64", "{}")
    data = pl.Series("t", ["1", "x", None, "2.5"])
    assert B.misfits(path, "t", "Int64", data) == [1, 3]
    assert B.misfits(path, "t", "Float64", data) == [1]
    assert B.misfits(path, "d", "Date", pl.Series("d", ["2026-01-31", "soon"])) == [1]
    assert B.misfits(path, "d", "Time", pl.Series("d", ["10:00:00"])) == [0]
    assert B.misfits(path, "x", "Int64", pl.Series("x", [None, None], dtype=pl.Null)) == []
    assert B.misfits(path, "x", "String", pl.Series("x", [1.5])) == []
    assert B.misfits(path, "x", "Int8", pl.Series("x", [300])) == [0]


def test_reshape_writes_the_table_anew(tmp_path: Path) -> None:
    path = tmp_path / "T.parquet"
    pl.DataFrame({"nr": [1, 2], "tags": [["a", "b"], []]}).write_parquet(path)
    B.reshape(path, json.dumps({"op": "explode", "column": "tags"}), '{"n": 1}')
    assert pl.read_parquet(path)["tags"].to_list() == ["a", "b", None]
    assert B.read_note(path) == '{"n": 1}'
    with pytest.raises(StoreError, match="is not JSON"):
        B.reshape(path, "{", "{}")


def test_expressions_worked_out_in_their_order(tmp_path: Path) -> None:
    path = tmp_path / "T.parquet"
    pl.DataFrame({"n": [1, 2, 3], "r": ["a", "a", "b"]}).write_parquet(path)
    said = note([{"name": "n", "dtype": "Int64"}, {"name": "twice", "dtype": "Float64", "polars": "x"},
                 {"name": "pair", "dtype": "String"}])  # fmt: skip
    columns = [("twice", "pl.col('n') * 2"), ("pair", "pl.concat_list('n', 'twice')")]
    changed, now = B.expressions(path, columns, said)
    assert changed
    noted = json.loads(now)["columns"]
    assert noted[1] == {"name": "twice", "dtype": "Int64"}
    assert noted[2] == {"name": "pair", "dtype": "String", "polars": "List(Int64)"}
    assert B.read_note(path) == now
    # Again: nothing changes, nothing is written.
    assert B.expressions(path, columns, now) == (False, now)
    for text, why in [("pl.col('nope') + 1", "nope"), ("pl.col('n').unique()", "not read here"),
                      ("pl.col(", "is missing")]:  # fmt: skip
        with pytest.raises(StoreError, match=why):
            B.expressions(path, [("bad", text)], now)
    with pytest.raises(StoreError, match="the note is not JSON"):
        B.expressions(path, columns, "{")
    # A note that is no object and an expression of a column the note does not name.
    assert B.expressions(path, [("other", "pl.lit(1)")], "[]")[0]


def test_derive_from_other_tables(tmp_path: Path) -> None:
    orders = tmp_path / "Orders.parquet"
    pl.DataFrame({"region": ["n", "s", "n"], "qty": [1, 2, 3]}).write_parquet(orders)
    path = tmp_path / "By.parquet"
    spec = json.dumps({"source": "Orders", "group": ["region"], "values": [{"name": "qty", "column": "qty"}]})
    said = note([{"name": "share", "dtype": "Float64"}, {"name": "qty", "derived": True, "cast": "Int8"},
                 {"name": "region", "derived": True}, {"derived": False}],
                order=["share", "region", "qty", 7])  # fmt: skip
    changed, now = B.derive(spec, [("Orders", orders)], path, said)
    assert changed
    df = pl.read_parquet(path)
    assert df.columns == ["share", "region", "qty"]
    assert df["qty"].dtype == pl.Int8
    noted = json.loads(now)["columns"]
    assert noted[2] == {"name": "qty", "dtype": "Int64", "derived": True, "polars": "Int8", "cast": "Int8"}
    # Again: the same table, the same note: not written.
    assert B.derive(spec, [("Orders", orders)], path, now) == (False, now)
    # The calculated column keeps its values while the rows are as many.
    pl.read_parquet(path).with_columns(pl.lit(0.5).alias("share")).write_parquet(path, metadata={NOTE_KEY: now})
    B.derive(spec, [("Orders", orders)], path, said)
    assert pl.read_parquet(path)["share"].to_list() == [0.5, 0.5]
    for spec_, said_, why in [
        ("{", said, "how the table is made is not JSON"),
        (spec, "{", "the note is not JSON"),
        (json.dumps({"source": "Nope"}), said, 'no table named "Nope"'),
        (spec, note([{"name": "qty"}]), "two columns"),
        (spec, note([{"name": "qty", "derived": True, "cast": "Int7"}]), "is no type"),
        (
            json.dumps({"steps": [{"op": "source", "table": "Orders"}, {"op": "select", "columns": ["qty", "nope"]}]}),
            said,
            "nope",
        ),
    ]:
        with pytest.raises(StoreError, match=why):
            B.derive(spec_, [("Orders", orders)], path, said_)
    # Of the first steps only; a spec that is no object; no order; a cast Polars refuses.
    first = json.dumps({"steps": [{"op": "source", "table": "Orders"}, {"op": "head", "n": 1}], "upto": 1})
    assert pl.read_parquet(path).height == 2
    B.derive(first, [("Orders", orders)], tmp_path / "F.parquet", "{}")
    assert pl.read_parquet(tmp_path / "F.parquet").height == 3
    with pytest.raises(StoreError, match="first step"):
        B.derive("[]", [], tmp_path / "G.parquet", "{}")
    listed = note([{"name": "region", "derived": True, "cast": "List(Int64)"}])
    with pytest.raises(StoreError, match="region as List"):
        B.derive(spec, [("Orders", orders)], tmp_path / "H.parquet", listed)


def test_what_is_lost_in_nested_values_is_found_in_its_row() -> None:
    def made(texts: list[str] | list[str | None], t: str) -> list[object]:
        return _polars_types.series_of("c", pl.Series(texts, dtype=pl.String), _polars_types.type_of(t)).to_list()

    with pytest.raises(StoreError, match=r"c, row 3: \[300\] holds what is no Int8"):
        made(["[1]", None, "[300]"], "List(Int8)")
    with pytest.raises(StoreError, match=r"row 1: \[300\] holds"):
        made(['{"a": [1], "b": [300]}'], "Struct(a: List(Int8), b: List(Int8))")
    with pytest.raises(StoreError, match=r"row 2: \[300\] holds"):
        made(['{"a": 1, "b": [1]}', '{"a": 2, "b": [300]}'], "Struct(a: Int8, b: List(Int8))")
    assert made(['["x", "1.5"]', "[1.5, 2, null]"][1:], "List(Float64)") == [[1.5, 2.0, None]]
    assert made(['{"a": "x"}'], "Struct(a: String)") == [{"a": "x"}]
    assert made(["[true, null]"], "List(Boolean)") == [[True, None]]
    assert made(['{"e": "c", "b": "00ff"}'], "Struct(e: Enum(a, b), b: Binary)") == [{"e": None, "b": b"00ff"}]
    assert made(['[["a"], null]'], "List(List(String))") == [[["a"], None]]
    for text, t in [('[{"a": 1}]', "List(String)"), ("[[1]]", "List(Struct(a: Int64))"), ("[1]", "List(List(Int64))")]:
        with pytest.raises(StoreError, match="is no"):
            made([text], t)
    assert _polars_types.type_text(_polars_types.type_of("Enum(a, )")) == "Enum(a)"


def test_misfits_of_values_of_other_kinds(tmp_path: Path) -> None:
    path = tmp_path / "T.parquet"
    enum = pl.Series("e", ["a", "b"], dtype=pl.Enum(["a", "b"]))
    assert B.misfits(path, "e", "Int64", enum) == [0, 1]


def test_a_derived_column_without_a_cast_and_names_twice(tmp_path: Path) -> None:
    orders = tmp_path / "Orders.parquet"
    pl.DataFrame({"qty": [1, 2]}).write_parquet(orders)
    spec = json.dumps({"source": "Orders"})
    gone = note([{"name": "gone", "derived": True, "cast": "Int8"}])
    assert B.derive(spec, [("Orders", orders)], tmp_path / "G.parquet", gone)[0]
    said = note([{"name": "qty", "derived": True}, {"name": "x"}, {"name": "x"}], order=["x", "qty"])
    with pytest.raises(StoreError, match="x"):
        B.derive(spec, [("Orders", orders)], tmp_path / "D.parquet", said)
