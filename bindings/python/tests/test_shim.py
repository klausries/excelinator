"""The engine on the Polars of the environment (`_polars_shim`): it follows the rules of the
engine's own Polars (crates/xl-polars), and takes nothing from a note that is not on its lists."""
import json
import re

import polars as pl
import pytest
from conftest import ROOT

from xlcells import _polars_shim as shim


@pytest.mark.parametrize("text", [
    'pl.os.system("true")', 'pl.read_csv("/etc/passwd")', "pl.scan_parquet", "pl", "[pl]", "pl.col", 'pl.col("a").map_elements(1)',
    'pl.col("a").__class__', 'pl.col("a").str.__class__', 'pl.col("a").str', "pl.str.len_chars()", 'pl.col("a").pipe(1)', '"a".format(1)',
    "pl.Int64.is_numeric()", 'pl.functions.col("a")', 'pl.col.a', 'pl.SQLContext()', 'pl.col("a").meta.serialize()', '(lambda: 1)()', '__import__("os")',
])
def test_a_note_runs_nothing_that_is_not_on_the_lists(text):
    with pytest.raises(ValueError):
        shim.expression(text)


@pytest.mark.parametrize("text,want", [
    ('pl.col("a") * 2 + 1', [3, 5]), ('pl.when(pl.col("a") > 1).then(5).when(pl.col("a") > 0).then(6).otherwise(7)', [6, 5]),
    ('pl.col("t").str.len_chars().cast(pl.Int64)', [1, 2]), ('pl.lit("2026-01-02").str.to_date().dt.year()', [2026]),
])
def test_what_is_on_the_lists_is_read(text, want):
    df = pl.DataFrame({"a": [1, 2], "t": ["x", "yz"]})
    assert df.select(shim.expression(text).alias("r"))["r"].to_list() == want


def test_the_lists_are_those_of_the_engine():
    rust = (ROOT / "crates/xl-polars/src/expr.rs").read_text(encoding="utf-8")
    listed = lambda name: set(re.findall(r'"([^"]+)"', re.search(r"const {0}: &\[&str\] = &\[(.*?)\];".format(name), rust, re.S).group(1)))
    assert shim._READ_FUNCTIONS == listed("FUNCTIONS")
    assert shim._READ_METHODS == listed("METHODS")


def note(**types):
    return json.dumps({"columns": [{"name": n, "polars": t} for n, t in types.items()]})


def test_rows_that_stay_keep_their_value_to_the_last_digit(tmp_path):
    path = str(tmp_path / "a.parquet")
    times = pl.Series("t", [1_000_000_001, 2_000_000_002, 3_000_000_003]).cast(pl.Datetime("ns"))
    pl.DataFrame([times]).write_parquet(path)
    cells = shim._cells(times)
    shim.write_parquet(path, pl.DataFrame([pl.concat([cells[:1], cells[2:]])]), "k", note(t="Datetime(ns)"))
    assert pl.read_parquet(path)["t"].cast(pl.Int64).to_list() == [1_000_000_001, 3_000_000_003]
    assert [p.name for p in tmp_path.iterdir()] == ["a.parquet"]


def test_a_file_that_cannot_be_read_is_written_anew(tmp_path):
    path = tmp_path / "a.parquet"
    path.write_bytes(b"broken")
    shim.write_parquet(str(path), pl.DataFrame({"a": [1]}), "k", note(a="Int8"))
    assert pl.read_parquet(path)["a"].to_list() == [1]


def test_misfits_are_said_not_lost(tmp_path):
    path = str(tmp_path / "a.parquet")
    pl.DataFrame({"f": [1.0, 1.5], "j": ["[1]", "[300]"], "d": ['["2026-01-02"]', '["no"]']}).write_parquet(path)
    assert shim.misfits("Int64", path, "f") == [1]
    assert shim.misfits("List(Int8)", path, "j") == [1]
    assert shim.misfits("List(Date)", path, "d") == [1]
    with pytest.raises(ValueError, match="300"):
        shim.retype(path, "j", "List(Int8)", "k", None)
    shim.retype(path, "j", "List(Int16)", "k", None)
    assert pl.read_parquet(path)["j"].to_list() == [[1], [300]]


def test_nested_values_as_json_text():
    s = pl.Series("s", [{"t": "Zürich", "n": float("nan"), "b": b"\x01\xff"}])
    assert shim._cells(s).to_list() == ['{"t":"Zürich","n":null,"b":"01ff"}']
    assert shim._typed(pl.Series("b", ["01 ff"]), "Binary").to_list() == [b"\x01\xff"]


def test_many_plans_are_kept():
    plan = '{"nodes":[["col","a"],["lit","f64",%d.0],["bin","+",0,1]],"steps":[],"outputs":[["r",2]],"broadcast":true}'
    df = pl.DataFrame({"a": [1.0]})
    for k in range(40):
        shim.run(-100 - k, plan % k, df)
    assert shim.run(-139, None, df)["r"].to_list() == [40.0]
    assert shim.has(-139) and not shim.has(-100)
