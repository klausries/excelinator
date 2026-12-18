# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501 - the cases are tables, one case a line
"""Polars expressions read from their text (`_polars_expr`), tables built anew (`_polars_reshape`), steps (`_polars_steps`).

The cases are those of `crates/xl-polars/tests/exprs.rs`, `reshape.rs` and `steps.rs`; what the
Rust engine makes of them is compared in `tests_rust/backend_vs_rust.py`.
"""

from __future__ import annotations

import datetime as dt
import math

import polars as pl
import pytest

from xlframes.store import _polars_expr, _polars_reshape, _polars_steps
from xlframes.store._backend import StoreError
from xlframes.store._json import JsonValue


def frame() -> pl.DataFrame:
    df = pl.DataFrame({
        "g": ["a", "a", "b", "b", "b"],
        "n": [1, 2, 3, 4, 5],
        "x": [1.5, -2.0, 0.25, 8.0, math.nan],
        "t": ["Hello World", " pad ", "a,b,c", None, "2024-03-05"],
        "d": [dt.date(2024, 1, 31), dt.date(2024, 2, 29), dt.date(2024, 3, 5), dt.date(2025, 12, 31),
              dt.date(2024, 7, 4)],
    })  # fmt: skip
    return df.with_columns(pl.concat_list("n", pl.col("n") * 10).alias("l"), pl.struct("n", "g").alias("s"))


def run(text: str) -> list[object]:
    return frame().with_columns(_polars_expr.parse(text).alias("out"))["out"].to_list()


CASES: list[tuple[str, list[object]]] = [
    ("pl.col('n') * 2 + 1", [3, 5, 7, 9, 11]),
    ('(pl.col("n") + 1) ** 2', [4, 9, 16, 25, 36]),
    ("pl.col('n') // 2", [0, 1, 1, 2, 2]),
    ("pl.col('n') % 2 == 0", [False, True, False, True, False]),
    ("-pl.col('n')", [-1, -2, -3, -4, -5]),
    ("(pl.col('n') > 1) & (pl.col('n') < 5) | (pl.col('g') == 'a')", [True, True, True, True, False]),
    ("~(pl.col('n') > 2)", [True, True, False, False, False]),
    ("pl.col('n').sum().over('g')", [3, 3, 12, 12, 12]),
    ("pl.col('n') / 2", [0.5, 1.0, 1.5, 2.0, 2.5]),
    ("pl.col('n').rolling_sum(window_size=3, min_samples=1)", [1, 3, 6, 9, 12]),
    ("pl.col('n').rolling_mean(2, min_periods=1)", [1.0, 1.5, 2.5, 3.5, 4.5]),
    ("pl.col('n').shift(-1, fill_value=0)", [2, 3, 4, 5, 0]),
    ("pl.col('n').rank(method='dense', descending=True)", [5, 4, 3, 2, 1]),
    ("pl.int_range(pl.len())", [0, 1, 2, 3, 4]),
    ("pl.int_range(1, 6, 1)", [1, 2, 3, 4, 5]),
    ("pl.when(pl.col('n') > 3).then(pl.lit('big')).when(pl.col('n') > 1).then(pl.lit('mid')).otherwise(pl.lit('small'))",
     ["small", "mid", "mid", "big", "big"]),
    ("pl.when(pl.col('n') > 3).then(1)", [None, None, None, 1, 1]),
    ("pl.when(pl.col('n') > 3).then(1).max()", [1, 1, 1, 1, 1]),
    ("pl.col('n').cast(pl.Utf8) + '!'", ["1!", "2!", "3!", "4!", "5!"]),
    ("pl.col('n').cast(pl.Int8, strict=False)", [1, 2, 3, 4, 5]),
    ("pl.col('n').is_in([1, 5])", [True, False, False, False, True]),
    ("pl.col('x').is_in([1.5, 2, None])", [True, False, False, False, False]),
    ("pl.col('t').is_in(['a,b,c'])", [False, False, True, None, False]),
    ("pl.col('n').is_in(pl.col('l').first())", [True, False, False, False, False]),
    ("(pl.col('n') > 2).is_in([True])", [False, False, True, True, True]),
    ("pl.col('n').is_between(2, 4, closed='left')", [False, True, True, False, False]),
    ("pl.col('n').clip(2, 4)", [2, 2, 3, 4, 4]),
    ("pl.col('n').clip(lower_bound=2)", [2, 2, 3, 4, 5]),
    ("pl.col('n').clip(upper_bound=2)", [1, 2, 2, 2, 2]),
    ("pl.col('n').clip()", [1, 2, 3, 4, 5]),
    ("pl.coalesce(pl.col('t'), pl.lit('-'))", ["Hello World", " pad ", "a,b,c", "-", "2024-03-05"]),
    ("pl.concat_str([pl.col('g'), pl.col('n')], separator='-')", ["a-1", "a-2", "b-3", "b-4", "b-5"]),
    ("pl.col('t').str.extract(r'(\\d{4})', 1)", [None, None, None, None, "2024"]),
    ("pl.col('t').str.extract(R\"(\\d{2})\", group_index=1.0)", [None, None, None, None, "20"]),
    ("pl.col('t').str.contains('o', literal=True)", [True, False, False, None, False]),
    ("pl.col('t').str.find('o', literal=True)", [4, None, None, None, None]),
    ("pl.col('t').str.pad_start(4, '')", ["Hello World", " pad ", "a,b,c", None, "2024-03-05"]),
    ("pl.col('t').str.to_datetime('%Y-%m-%d', time_unit='ms', time_zone='UTC', strict=False).dt.year()",
     [None, None, None, None, 2024]),
    ("pl.col('d').dt.to_string('%d.%m.%Y')", ["31.01.2024", "29.02.2024", "05.03.2024", "31.12.2025", "04.07.2024"]),
    ("pl.col('d').cast(pl.Datetime).dt.replace_time_zone(None).dt.year()", [2024, 2024, 2024, 2025, 2024]),
    ("pl.col('l').list.get(1)", [10, 20, 30, 40, 50]),
    ("pl.col('s').struct.field('g')", ["a", "a", "b", "b", "b"]),
    ("pl.sum('n') + pl.count('n') - pl.len() + pl.n_unique('g')", [17, 17, 17, 17, 17]),
    ("pl.col('n').fill_null(strategy='forward')", [1, 2, 3, 4, 5]),
    ("pl.col('n').fill_null(0, strategy=None)", [1, 2, 3, 4, 5]),
    ("pl.col('n').ewm_mean(com=1) > 0", [True] * 5),
    ("pl.col('n').ewm_mean(com=1.5) > 0", [True] * 5),
    ("pl.col('n').ewm_mean(half_life=2) > 0", [True] * 5),
    ("pl.col('n').ewm_mean(half_life=2.5) > 0", [True] * 5),
    ("pl.col('n').ewm_mean(alpha=0.5) > 0", [True] * 5),
    ("pl.col('n').ewm_mean(span=2.0) > 0", [True] * 5),
    ("pl.lit([1, 2]).len()", [2] * 5),
    ("pl.lit(None)", [None] * 5),
    ("pl.lit(True) ^ False", [True] * 5),
    ("pl.lit(-1.5) + +2", [0.5] * 5),
    ("-(-pl.lit(2.5))", [2.5] * 5),
    ("1_000 + .5 + 1e3 + 2.5E-1", [2000.75] * 5),
    ("polars.lit('a\\n\\t\\'q\\\\')", ["a\n\t'q\\"] * 5),
    ('pl.lit("x").str.len_bytes()', [1] * 5),
    ("pl.col('n').cast(pl.Decimal).cast(pl.String)", ["1.00", "2.00", "3.00", "4.00", "5.00"]),
    ("pl.col('n').cast(pl.Datetime('ms', 'UTC')).dt.year()", [1970] * 5),
    ("pl.col('n').log(base=10) < 1", [True, True, True, True, True]),
    ("pl.min_horizontal('n', 3) + pl.sum_horizontal(['n', 'n']) - pl.mean_horizontal('n', 'n')", [2, 4, 6, 7, 8]),
    ("pl.all_horizontal(pl.col('n') > 1, True) | pl.any_horizontal(pl.col('n') > 4)", [False, True, True, True, True]),
    ("pl.col('n').replace_strict([1, 2, 3, 4, 5], [5, 4, 3, 2, 1])", [5, 4, 3, 2, 1]),
    ("pl.struct('n', 'g').struct.field('n') + pl.concat_list('n').list.len()", [2, 3, 4, 5, 6]),
    ("pl.col('n').is_in([1, 2,]) & pl.col('n').is_in([1]).not_() | pl.lit(1).is_in([])", [False, True, False, False, False]),
]  # fmt: skip


@pytest.mark.parametrize(("text", "want"), CASES)
def test_expressions_are_read_as_python_writes_them(text: str, want: list[object]) -> None:
    assert run(text) == want


def method_cases() -> list[str]:
    """Each method of `METHODS` with arguments it takes (as `every_method_named_is_read` of exprs.rs)."""
    args = {".alias": "'out'", ".cast": "pl.Float64", ".quantile": "0.5", ".is_in": "[1, 2]", ".is_between": "1, 3",
            ".replace": "[1], [2]", ".replace_strict": "[1], [2], 0, pl.Int64", ".over": "'g'", ".ewm_mean": "span=3",
            "str.replace": "'a', 'b'", "str.replace_all": "'a', 'b'", "str.strptime": "pl.Date, '%Y-%m-%d', strict=False",
            "str.json_decode": "pl.List(pl.Int64)", "dt.cast_time_unit": "'ms'", "struct.field": "'n'",
            "dt.offset_by": "'1mo'", "dt.truncate": "'1mo'", "dt.round": "'1mo'", "dt.timestamp": "'ms'",
            "list.to_array": "2", ".and_": "pl.col('n') > 1", ".or_": "pl.col('n') > 1", ".xor": "pl.col('n') > 1",
            "str.to_date": "'%Y-%m-%d', strict=False", "str.to_time": "'%H', strict=False",
            "str.to_datetime": "'%Y-%m-%d', strict=False", "str.to_integer": "strict=False",
            "str.to_decimal": "scale=2", "str.json_decode ": ""}  # fmt: skip
    for m in (".pow", ".eq", ".ne", ".lt", ".le", ".gt", ".ge", ".add", ".sub", ".mul", ".truediv", ".floordiv", ".mod",
              ".fill_null", ".fill_nan", ".round_sig_figs", "str.slice", "str.head", "str.tail", "str.zfill",
              "str.pad_start", "str.pad_end", "list.get", "list.slice", "list.contains", "arr.get"):  # fmt: skip
        args[m] = "2"
    for m in ("str.strip_prefix", "str.strip_suffix", "str.starts_with", "str.ends_with", "str.contains", "str.find",
              "str.split", "str.extract", "str.extract_all", "str.count_matches"):  # fmt: skip
        args[m] = "'a'"
    out: list[str] = []
    for m in _polars_expr.METHODS:
        if m in (".then", ".otherwise", ".when"):
            continue
        space, _, name = m.partition(".")
        column = {"str": "pl.col('t').str", "dt": "pl.col('d').cast(pl.Datetime('us', 'UTC')).dt",
                  "list": "pl.col('l').list", "arr": "pl.col('l').list.to_array(2).arr", "struct": "pl.col('s').struct",
                  "cat": "pl.col('g').cast(pl.Categorical).cat"}.get(space)  # fmt: skip
        if column is None:
            column = "(pl.col('n') > 1)" if name in ("not_", "any", "all", "and_", "or_", "xor") else "pl.col('n')"
        if name.startswith("rolling_"):
            out.append(f"{column}.{name}(2)")
        elif m in ("dt.replace_time_zone", "dt.convert_time_zone"):
            out.append(f"{column}.{name}('Europe/Berlin')")
        elif m == "str.join":
            out.append("pl.col('t').str.join('-')")
        elif m in ("list.join", "arr.join"):
            out.append(
                f"pl.col('l').cast(pl.List(pl.String)){'.list.to_array(2).arr' if space == 'arr' else '.list'}.join('-')"
            )
        else:
            out.append(f"{column}.{name}({args.get(m, '')})")
    return out


@pytest.mark.parametrize("text", method_cases())
def test_every_method_named_is_read(text: str) -> None:
    assert isinstance(_polars_expr.parse(text), pl.Expr)


@pytest.mark.parametrize(("text", "word"), [
    ("pl.col('n').rolling_meen(2)", "like it there are .rolling_mean"),
    ("pl.col('t').str.upper()", "str.to_uppercase"),
    ("pl.col('t').fly()", "the method .fly is not read here"),
    ("pl.col('s').struct.fly()", "the method struct.fly is not read here"),
    ("pl.col('g').cat.fly()", "cat.fly"),
    ("pl.col('n').sum(1)", "takes 0 arguments by place, not 1"),
    ("pl.col('n').round(digits=2)", "takes no `digits`"),
    ("pl.col('n') +", "an expression is missing at the end"),
    ("n * 2", 'a column is written pl.col("n")'),
    ("pl.col('n').cast(pl.Int7)", "pl.Int7 is no type"),
    ("pl.when(pl.col('n') > 1).otherwise(1)", "comes .then"),
    ("pl.col('n'", 'a ")" is missing at the end'),
    ("pl.colx('n')", "pl.colx is not read here; like it there are col"),
    ("pl.fly()", "pl.fly is not read here"),
    ("pl.coll('n')", "pl.coll is not read here; like it there are col"),
    ("pl.col('d').dt.fly()", "dt.fly"),
    ("pl.col('l').list.fly()", "list.fly"),
    ("pl.col('l').arr.fly()", "arr.fly"),
    ("pl.col('n').alias(1)", "`name` of .alias is a text"),
    ("pl.col('n').cast('x')", "is a type such as pl.Int64"),
    ("pl.col('n').std(ddof='a')", "is a whole number"),
    ("pl.col('n').std(ddof=1.5)", "is a whole number"),
    ("pl.col('n').any(ignore_nulls=1)", "is True or False"),
    ("pl.col('n').rank(method=1)", "is a text"),
    ("pl.col('n').rank(method='best')", "average, min, max, dense or ordinal"),
    ("pl.col('n').is_between(1, 2, closed='x')", "closed is both"),
    ("pl.col('n').fill_null(strategy='sideways')", "forward, backward"),
    ("pl.col('n').ewm_mean()", "one of span"),
    ("pl.col('n').ewm_mean(span=0)", "span"),
    ("pl.col('n').is_in([1, 'a'])", "not a mixture"),
    ("pl.col('n').dt.timestamp('xs')", "no unit of time"),
    ("pl.col('n').alias()", ".alias needs `name`"),
    ("pl.col('n').rolling_mean()", "needs `window_size`"),
    ("pl.col('l').list.to_array()", "needs `width`"),
    ("pl.col('n').str", "`.str` alone is no expression"),
    ("pl", "`pl` alone is no expression"),
    ("pl.Int64", "the type i64 is no expression"),
    ("pl.when(pl.col('n') > 1)", "a `when` without its `then`"),
    ("pl.when(pl.col('n') > 1).max()", "comes .then(…), not .max"),
    ("pl.col('n').sum", ".sum is called with brackets"),
    ("pl.col('n').", "a name is missing after the point"),
    ("'a'.x()", "has nothing it is a method of"),
    ("1.5.x()", '"1.5." is no number'),
    ("pl.col('n') pl", "what stands at character 13 is not understood"),
    ("pl.col('n') # x", "'#' at character 13 is not understood"),
    ("pl.col('n) ", "does not end"),
    ("r'abc", "does not end"),
    ("'a\\", "does not end"),
    ("99999999999999999999", "is no whole number"),
    ("1e", "is no number"),
    ("1.2.3", "is no number"),
    ("1e+", "is no number"),
    ("1e5e3", "is no number"),
    ("pl.List(1.5)", "takes units, zones, numbers and types"),
    ("pl.List", "is no type"),
    ("[pl.col('n')]", "not a mixture"),
    ("pl.max_horizontal()", "fold"),
    ("pl.col('n').dt.convert_time_zone('Bad/Zone')", "Bad/Zone"),
    ("pl.when(pl.col('n') > 1).then(1).then(2)", "the method .then is not read here"),
])  # fmt: skip
def test_what_is_not_read_is_said(text: str, word: str) -> None:
    with pytest.raises(StoreError) as why:
        _polars_expr.parse(text)
    assert word in str(why.value)


def test_types_named_by_pl() -> None:
    def typed(text: str) -> pl.DataType:
        df = pl.DataFrame({"j": ["[1, 2]"], "n": [1], "g": ["a"]})
        return df.select(_polars_expr.parse(text).alias("o"))["o"].dtype

    assert typed("pl.col('j').str.json_decode(pl.List(pl.Int64))") == pl.List(pl.Int64)
    assert typed("pl.col('n').cast(pl.Datetime(time_unit='ms', time_zone='UTC'))") == pl.Datetime("ms", "UTC")
    assert typed("pl.col('g').cast(pl.Enum(['a', 'b', 1]))") == pl.Enum(["a", "b"])
    assert typed("pl.col('n').cast(pl.Decimal(10, 2))") == pl.Decimal(10, 2)


def test_a_table_built_anew() -> None:
    df = pl.DataFrame({"nr": [1, 2], "adresse": [{"ort": "Köln", "nr": 5}, None]})
    out = _polars_reshape.reshape(df, {"op": "unnest", "column": "adresse"})
    assert out.columns == ["nr", "ort", "adresse_nr"]
    back = _polars_reshape.reshape(out, {"op": "nest", "columns": ["ort", "adresse_nr"], "into": "adresse"})
    assert back.columns == ["nr", "adresse"]
    lists = pl.DataFrame({"nr": [1, 2, 3], "tags": [["a", "b"], [], ["c"]]})
    rows = _polars_reshape.reshape(lists, {"op": "explode", "column": "tags"})
    assert rows["tags"].to_list() == ["a", "b", None, "c"]
    assert _polars_reshape.reshape(rows, {"op": "implode", "by": ["nr"]})["tags"].to_list() == [
        ["a", "b"],
        [None],
        ["c"],
    ]
    texts = pl.DataFrame({"name": ["Ada,Lovelace", "Kim"], "n": [1, 2]})
    split = _polars_reshape.reshape(texts, {"op": "split", "column": "name", "sep": ",", "into": "columns"})
    assert split.columns == ["name_1", "name_2", "n"]
    assert _polars_reshape.reshape(texts, {"op": "split", "column": "name", "sep": ","})["name"].dtype == pl.List(
        pl.String
    )
    nothing = pl.DataFrame({"name": pl.Series([None], dtype=pl.String)})
    assert _polars_reshape.reshape(nothing, {"op": "split", "column": "name", "sep": ",", "into": "columns"}).width == 0
    wide = pl.DataFrame({"region": ["N", "S"], "jan": [1, 3], "feb": [2, None], "mar": [0.5, None], "t": ["a", "b"]})
    long = _polars_reshape.reshape(
        wide.drop("mar", "t"), {"op": "unpivot", "on": ["jan", "feb"], "variable": "m", "value": "v"}
    )
    assert long.rows() == [("N", "jan", 1), ("S", "jan", 3), ("N", "feb", 2), ("S", "feb", None)]
    assert _polars_reshape.reshape(long, {"op": "pivot", "on": "m", "values": "v"}).rows() == [
        ("N", 1, 2),
        ("S", 3, None),
    ]
    assert _polars_reshape.reshape(long.drop("region"), {"op": "pivot", "on": "m", "values": "v"}).rows() == [(1, 2)]
    mixed: JsonValue = {"op": "unpivot", "on": ["jan", "mar"]}
    assert _polars_reshape.reshape(wide.select("jan", "mar"), mixed)["value"].dtype == pl.Float64
    whole = wide.select(pl.col("jan").cast(pl.Int8), "feb")
    assert _polars_reshape.reshape(whole, {"op": "unpivot", "on": ["jan", "feb"]})["value"].dtype == pl.Int64
    assert (
        _polars_reshape.reshape(wide.select("jan", "t"), {"op": "unpivot", "on": ["jan", "t"]})["value"].dtype
        == pl.String
    )
    posten = pl.DataFrame({"nr": [1], "posten": [[{"artikel": "A", "menge": 2}]]})
    assert _polars_reshape.reshape(posten, {"op": "explode", "column": "posten", "unnest": True}).columns == [
        "nr",
        "artikel",
        "menge",
    ]
    with pytest.raises(StoreError, match='"" is no way'):
        _polars_reshape.reshape(posten, ["not an object"])


@pytest.mark.parametrize(("spec", "why"), [
    ({"op": "unnest", "column": "nr"}, '"nr" is no struct'),
    ({"op": "unnest", "column": "nope"}, 'there is no column "nope"; the columns are ["nr", "tags", "s"]'),
    ({"op": "unnest"}, '"unnest" needs `column`'),
    ({"op": "nest", "columns": [], "into": "x"}, '"nest" needs `columns`: a list of columns'),
    ({"op": "nest", "columns": ["nr"], "into": "tags"}, 'there is a column "tags" already'),
    ({"op": "nest", "columns": ["nope"], "into": "x"}, "no column"),
    ({"op": "explode", "column": "nr"}, "is no list"),
    ({"op": "explode", "column": "tags", "unnest": True}, "is a list of str, not of structs"),
    ({"op": "implode", "by": ["nr", "tags", "s"]}, "every column is a key"),
    ({"op": "implode", "by": ["nope"]}, "no column"),
    ({"op": "split", "column": "nr", "sep": ","}, "is no text"),
    ({"op": "split", "column": "nr"}, "split needs `sep`"),
    ({"op": "unpivot", "on": ["nr"], "variable": "tags"}, "would stand twice"),
    ({"op": "unpivot", "on": ["nope"]}, "no column"),
    ({"op": "pivot", "on": "nr", "values": "nope"}, "no column"),
    ({"op": "rotate"}, '"rotate" is no way'),
    ({}, '"" is no way'),
])  # fmt: skip
def test_what_cannot_be_built_anew_is_said(spec: JsonValue, why: str) -> None:
    df = pl.DataFrame({"nr": [1], "tags": [["a"]], "s": ["x"]})
    with pytest.raises(StoreError) as said:
        _polars_reshape.reshape(df, spec)
    assert why in str(said.value)


def test_pivot_refusals() -> None:
    df = pl.DataFrame({"k": ["a", "b"], "on": ["k", None], "v": [1, 2]})
    with pytest.raises(StoreError, match='a value of "on" is "k", which is a column already'):
        _polars_reshape.reshape(df, {"op": "pivot", "on": "on", "values": "v"})
    empty = pl.DataFrame({"on": pl.Series([None], dtype=pl.String), "v": [1]})
    with pytest.raises(StoreError, match="has no values"):
        _polars_reshape.reshape(empty, {"op": "pivot", "on": "on", "values": "v"})
    clash = pl.DataFrame({"x": ["1,2"], "x_1": [1]})
    with pytest.raises(StoreError, match="more than one"):
        _polars_reshape.reshape(clash, {"op": "split", "column": "x", "sep": ",", "into": "columns"})


def test_types_as_the_engine_writes_them() -> None:
    shown = [_polars_reshape.display(d) for d in (pl.Int64(), pl.String(), pl.List(pl.Float64()), pl.Array(pl.Int8(), 2),
                                                  pl.Struct({"a": pl.Int64()}), pl.Decimal(10, 2), pl.Datetime("us"),
                                                  pl.Datetime("ms", "UTC"), pl.Duration("ns"), pl.Categorical(), pl.Object())]  # fmt: skip
    assert shown == ["i64", "str", "list[f64]", "array[i8, 2]", "struct[1]", "decimal[10,2]", "datetime[μs]",
                     "datetime[ms, UTC]", "duration[ns]", "cat", "object"]  # fmt: skip


def tables() -> dict[str, pl.DataFrame]:
    return {
        "Orders": pl.DataFrame({"region": ["n", "s", "n", "w"], "qty": [1, 2, 3, 4],
                                "day": [dt.date(2026, 1, 5), dt.date(2026, 1, 20), dt.date(2026, 2, 3), None]}),
        "Regions": pl.DataFrame({"name": ["n", "s", "n"], "head": ["Ann", "Bo", "Cy"]}),
        "More": pl.DataFrame({"region": ["x"], "extra": [1.5]}),
    }  # fmt: skip


def made(steps: list[object], upto: int | None = None) -> pl.DataFrame:
    known = tables()

    def read(name: str) -> pl.DataFrame:
        return known[name]

    return _polars_steps.run(steps, upto, read)


SOURCE: dict[str, object] = {"op": "source", "table": "Orders"}


def test_steps_make_a_table() -> None:
    joined = made([SOURCE, {"op": "join", "table": "Regions", "on": [["region", "name"]]}])
    assert joined["head"].to_list() == ["Ann", "Bo", "Ann", None]
    inner = made([SOURCE, {"op": "join", "table": "Regions", "on": [["region", "name"], [1, 2]], "how": "inner"}])
    assert inner.height == 3
    grouped = made([SOURCE, {"op": "group", "by": ["region"], "values": [
        {"name": "n", "how": "count"}, {"column": "qty"}, {"name": "mean", "column": "qty", "how": "mean"},
        {"name": "median", "column": "qty", "how": "median"}, {"name": "min", "column": "qty", "how": "min"},
        {"name": "max", "column": "qty", "how": "max"}, {"name": "u", "column": "qty", "how": "n_unique"},
        {"name": "first", "column": "qty", "how": "first"}, {"name": "last", "column": "qty", "how": "last"},
        {"name": "e", "expr": "pl.col('qty').sum() * 2"}]}])  # fmt: skip
    assert grouped.row(0) == ("n", 2, 4, 2.0, 2.0, 1, 3, 2, 1, 3, 8)
    assert made([SOURCE, {"op": "group", "by": [], "values": []}]).height == 4
    assert made([SOURCE, {"op": "group", "values": [{"name": "n", "how": "count"}]}]).rows() == [(4,)]
    months = made([SOURCE, {"op": "group", "by": ["day"], "every": {"day": "month"}, "values": [{"column": "qty"}]}])
    assert months["day"].to_list() == [dt.date(2026, 1, 1), dt.date(2026, 2, 1), None]
    years = made([SOURCE, {"op": "group", "by": ["day"], "every": {"day": "year"}, "values": [{"column": "qty"}]}])
    assert years.height == 2
    assert made([SOURCE, {"op": "group", "by": ["region"], "every": {"region": 1}, "values": []}]).height == 3
    rows = made([SOURCE, {"op": "filter", "when": "pl.col('qty') > 1"}, {"op": "add", "name": "x", "expr": "pl.col('qty') * 2"},
                 {"op": "select", "columns": ["qty", "x", 7]}, {"op": "drop", "columns": ["nope"]},
                 {"op": "rename", "columns": {"x": "y", "z": 1}}, {"op": "cast", "column": "qty", "dtype": "Int8"},
                 {"op": "sort", "by": [{"column": "y", "desc": True}, {"desc": True}]}, {"op": "sort", "by": []},
                 {"op": "unique", "columns": []}, {"op": "unique", "columns": ["qty"]}, {"op": "head", "n": 2},
                 {"op": "head"}])  # fmt: skip
    assert rows.rows() == [(4, 8), (3, 6)]
    assert rows["qty"].dtype == pl.Int8
    dates = made([{"op": "source", "table": "Regions"}, {"op": "cast", "column": "name", "dtype": "Date"}], 1)
    assert dates.height == 3
    stacked = made([SOURCE, {"op": "concat", "tables": ["More"]}])
    assert stacked.columns == ["region", "qty", "day", "extra"]
    assert stacked.height == 5
    split = made([SOURCE, {"op": "split", "column": "region", "sep": ","}])
    assert split["region"].dtype == pl.List(pl.String)


STEP_FAILS: list[tuple[list[object], str]] = [
    (list[object](), "the first step is a source"),
    ([{"op": "filter", "when": "x"}], "the first step is a source"),
    ([{"op": "source"}], "step 1 (source): needs `table`"),
    ([SOURCE, {"op": "join"}], "step 2 (join): needs `table`"),
    ([SOURCE, {"op": "join", "table": "Regions", "on": []}], "the table needs `on`"),
    ([SOURCE, {"op": "filter", "when": "pl.col("}], "step 2 (filter): pl.col(: "),
    ([SOURCE, {"op": "add", "name": "x", "expr": "y"}], "step 2 (add): x = y: "),
    ([SOURCE, {"op": "cast", "column": "qty", "dtype": "Int7"}], 'step 2 (cast): "Int7" is no type'),
    ([SOURCE, {"op": "cast", "column": "region", "dtype": "Date"}], "conversion from `str` to `date`"),
    ([SOURCE, {"op": "group", "by": ["day"], "every": {"day": "week"}}], "dates are grouped by month or year"),
    ([SOURCE, {"op": "group", "by": ["region"], "values": [{"how": "sum"}]}], "a value of a group needs a `name`"),
    ([SOURCE, {"op": "group", "by": ["region"], "values": [{"name": "x"}]}], 'the value "x" needs the `column`'),
    ([SOURCE, {"op": "group", "by": ["region"], "values": [{"name": "x", "how": "middle"}]}], "no way to take"),
    ([SOURCE, {"op": "group", "by": ["region"], "values": [{"name": "x", "expr": "pl."}]}], "x = pl.: "),
    ([SOURCE, {"op": "unnest", "column": "qty"}], 'step 2 (unnest): "qty" is no struct'),
    ([SOURCE, {"op": "fly"}], 'step 2 (fly): "fly" is no step'),
    ([SOURCE, {"op": "select", "columns": ["nope"]}], "nope"),
    ([SOURCE, {"op": "concat", "tables": ["Regions"]}, {"op": "cast", "column": "day", "dtype": "Time"}], "casting from Date to Time not supported"),
]  # fmt: skip


@pytest.mark.parametrize(("steps", "why"), STEP_FAILS)
def test_what_steps_cannot_do_is_said(steps: list[object], why: str) -> None:
    with pytest.raises(StoreError) as said:
        made(steps)
    assert why in str(said.value)


def test_tables_below_each_other_of_types_that_do_not_meet() -> None:
    def read(name: str) -> pl.DataFrame:
        return pl.DataFrame({"a": [[1]]}) if name == "L" else pl.DataFrame({"a": [{"x": 1}]})

    with pytest.raises(StoreError, match="step 2 \\(concat\\)"):
        _polars_steps.run([{"op": "source", "table": "L"}, {"op": "concat", "tables": ["S"]}], None, read)
