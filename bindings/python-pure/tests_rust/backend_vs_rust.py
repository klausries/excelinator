# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501 - the cases are tables, one case a line
"""The backend of stores (`xlframes.store._polars`) against the Rust engine's (`xl_polars::Polars`).

The Rust side is `xlcells_engine_bundled`, whose Polars is the one built into the engine (0.55,
Rust); xlframes runs on the Polars of the environment. Both read and write the same files:

1. Parquet: tables of every type (whole numbers of each width, decimals, lists, structs, arrays,
   categories, enums, bytes, times with a zone, …) are made by the Rust engine (`new_table`, a
   patch). Each file is read by both (`store_read` against `Polars().read_parquet`), and the
   frame read is written again by both with the note of the file (`store_write` against
   `Polars().write_parquet`): the same columns, types, values and note.
2. Steps, expressions and reshaping: every case of `crates/xl-polars/tests/data/steps`, the
   expressions of `crates/xl-polars/tests/exprs.rs` (with each method of `METHODS`, and what
   is not read), the ways of `reshape.rs` and the tables made from others of
   `bindings/python/tests/test_openpyxl_tables.py`: the Rust engine makes the table
   (`derive`, `reshape`), xlframes the same from the same files (`_polars_steps.run`,
   `_polars_reshape.reshape`). The same table, or both refuse (the message compared).

Runs in the root environment: `uv run python bindings/python-pure/tests_rust/backend_vs_rust.py [-v]`.
Differences are listed with what each side gave; those whose reason is known are in `KNOWN`.
"""

from __future__ import annotations

import json
import math
import shutil
import sys
import tempfile
from collections.abc import Callable
from pathlib import Path

import polars as pl
import xlcells_engine_bundled as rust

from xlframes.store import _polars, _polars_expr, _polars_reshape, _polars_steps, _polars_types, _query
from xlframes.store._backend import StoreError

ROOT = Path(__file__).resolve().parents[3]
STEPS = ROOT / "crates/xl-polars/tests/data/steps"
VERBOSE = "-v" in sys.argv
B = _polars.Polars()

#: Differences whose reason is known: (part, case) → why.
_POLARS_2 = "the Polars of the environment (2.x) gave it up; the engine's (0.55) still has it"
_WORDING = "Polars of another version words the same error otherwise"
KNOWN: dict[tuple[str, str], str] = {
    ("expressions", "pl.col('n').cast(pl.List(pl.Int8))"): _POLARS_2 + " (a value cast to a list)",
    ("methods", "pl.col('n').and_(pl.col('n') > 1)"): _POLARS_2 + " (& of a whole number and a truth value)",
    ("methods", "pl.col('n').or_(pl.col('n') > 1)"): _POLARS_2,
    ("methods", "pl.col('n').xor(pl.col('n') > 1)"): _POLARS_2,
    ("expressions (message)", "pl.lit([1, 2])"): _WORDING,
    ("methods (message)", "pl.col('g').cast(pl.Categorical).cat.get_categories()"): _WORDING,
    ("methods (message)", "pl.col('t').str.to_integer()"): _WORDING + " (and counts what failed in another part)",
    ("methods (message)", "pl.col('t').str.to_date()"): _WORDING + " (no format found, not each value failed)",
    ("methods (message)", "pl.col('t').str.to_datetime()"): _WORDING + " (no format found, not each value failed)",
    ("methods (message)", "pl.col('t').str.strptime(pl.Date, '%Y-%m-%d')"): _WORDING + " (counts in another part)",
    ("reshape (message)", 'pivot: {"op": "unnest", "column": "nope"}'): "tables::reshape looks for the column "
    "itself (said::said) before the backend reshapes",
    ("methods (message)", "pl.col('t').str.json_decode(pl.List(pl.Int64))"): "the Polars of the environment reads "
    "the texts in parallel parts: which text it names first changes from run to run",
    ("methods", "pl.col('n').skew()"): "the last digits of a moment: the Polars of the environment sums in another "
    "order (at times, from run to run)",
    ("methods", "pl.col('n').kurtosis()"): "the last digits of a moment, as for skew",
    ("derived (message)", "no step"): "tables::derive checks the steps (query::valid) before the backend runs them",
}

counts: dict[str, list[int]] = {}
listed: list[str] = []


def tally(part: str, case: str, diff: str | None) -> None:
    got = counts.setdefault(part, [0, 0, 0])
    got[0] += 1
    if diff is None:
        return
    if (part, case) in KNOWN:
        got[2] += 1
        return
    got[1] += 1
    listed.append(f"[{part}] {case}: {diff}")


def frames_differ(a: pl.DataFrame, b: pl.DataFrame) -> str | None:
    if a.columns != b.columns:
        return f"columns {a.columns} != {b.columns}"
    for c in a.columns:
        x, y = a.get_column(c), b.get_column(c)
        if x.dtype != y.dtype:
            return f"{c}: type {x.dtype} != {y.dtype}"
        if x.to_list() != y.to_list():
            xs, ys = x.to_list(), y.to_list()
            same = all(
                (p == q) or (isinstance(p, float) and isinstance(q, float) and math.isnan(p) and math.isnan(q))
                for p, q in zip(xs, ys, strict=False)
            )
            if not same or len(xs) != len(ys):
                return f"{c}: {xs[:8]} != {ys[:8]}"
    return None


def new_table(folder: Path, name: str, columns: list[tuple[str, str]], rows: list[dict[str, object]]) -> None:
    """A table made by the Rust engine: its columns and types, then its rows."""
    spec = {"name": name, "columns": [{"name": n, "dtype": t} for n, t in columns]}
    rust.store_change(str(folder), "new_table", json.dumps(spec))
    rust.store_patch(str(folder), name, json.dumps({"delete": [0], "insert": {"rows": rows}}))


# --- 1. Parquet ------------------------------------------------------------------------------

TYPED: list[tuple[str, list[tuple[str, str]], list[dict[str, object]]]] = [
    ("plain", [("i", "Int64"), ("f", "Float64"), ("s", "String"), ("b", "Boolean"), ("d", "Date")],
     [{"i": 1, "f": 1.5, "s": "a", "b": True, "d": "2026-01-31"}, {"i": None, "f": None, "s": None, "b": None, "d": None},
      {"i": -7, "f": 1e20, "s": "Köln", "b": False, "d": "31.12.1999"}]),
    ("widths", [("a", "Int8"), ("b", "Int16"), ("c", "Int32"), ("d", "UInt8"), ("e", "UInt16"), ("f", "UInt32"),
                ("g", "UInt64"), ("h", "Float32"), ("k", "Int128")],
     [{"a": 1, "b": -300, "c": 70000, "d": 255, "e": 65535, "f": 4000000000, "g": "18446744073709551615", "h": 0.1,
       "k": "170141183460469231731687303715884105727"},
      {"a": None, "b": None, "c": None, "d": None, "e": None, "f": None, "g": None, "h": None, "k": None}]),
    ("decimal", [("p", "Decimal(10, 2)"), ("q", "Decimal(38, 0)")], [{"p": "49.95", "q": "12"}, {"p": "4.5", "q": None}]),
    ("moments", [("t", "Datetime(us)"), ("z", "Datetime(ms, Europe/Berlin)"), ("n", "Datetime(ns)"), ("u", "Duration(us)"),
                 ("c", "Time"), ("m", "Datetime(ms)"), ("du", "Duration(ms)")],
     [{"t": "2026-01-31 12:30:15.250", "z": "2026-03-29 03:30", "n": "2026-01-01 00:00:00.001", "u": "1d 2h",
       "c": "12:30:15", "m": "2026-01-31 12:30", "du": "3m 4s"},
      {"t": None, "z": "2026-10-25 02:30", "n": None, "u": None, "c": None, "m": None, "du": None}]),
    ("nested", [("l", "List(Int64)"), ("s", "Struct(ort: String, plz: Int64)"), ("a", "Array(Float64, 2)"),
                ("ls", "List(Struct(artikel: String, menge: Int64))"), ("ll", "List(List(String))"),
                ("lf", "List(Float64)")],
     [{"l": "[1, 2, 3]", "s": '{"ort": "Köln", "plz": 50667}', "a": "[1.5, 2]", "ls": '[{"artikel": "A", "menge": 2}]',
       "ll": '[["a"], [], null]', "lf": "[0.1, 1e-7, 1e16]"},
      {"l": "[]", "s": None, "a": None, "ls": "[]", "ll": None, "lf": None},
      {"l": None, "s": '{"ort": null, "plz": 1}', "a": "[null, 3]", "ls": None, "ll": "[]", "lf": "[]"}]),
    ("texts", [("c", "Categorical"), ("e", "Enum(niedrig, hoch)"), ("x", "Binary"), ("n", "Null")],
     [{"c": "rot", "e": "hoch", "x": "00ff10", "n": None}, {"c": None, "e": "niedrig", "x": None, "n": None}]),
]  # fmt: skip


def parquet() -> None:
    for name, columns, rows in TYPED:
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / "r"
            folder.mkdir()
            try:
                new_table(folder, "T", columns, rows)
            except Exception as e:
                tally("parquet made", name, f"the Rust engine refused it: {e}")
                continue
            file = folder / "T.parquet"
            note = rust.read_note(str(file))
            tally("note read", name, None if B.read_note(file) == note else f"{B.read_note(file)!r} != {note!r}")
            want = [(c, t) for c, t in columns if not _polars_types.is_plain(_polars_types.type_of(t))]
            tally("types", name, None if B.types(file) == want else f"{B.types(file)} for {want}")
            # Read: the engine's kinds.
            theirs = pl.DataFrame(rust.store_read(str(folder), "T"))
            try:
                mine = B.read_parquet(file)
            except StoreError as e:
                tally("read", name, f"xlframes refused: {e}")
                continue
            tally("read", name, frames_differ(theirs, mine))
            # Written again by both, the rows the other way round: the same file.
            turned = mine.reverse()
            rust.store_write(str(folder), "T", turned)
            rust_file = pl.read_parquet(file)
            rust_note = rust.read_note(str(file))
            mine_file = Path(tmp) / "mine.parquet"
            try:
                B.write_parquet(mine_file, turned, rust_note)
            except StoreError as e:
                tally("write", name, f"xlframes refused: {e}")
                continue
            tally("write", name, frames_differ(rust_file, pl.read_parquet(mine_file)))
            tally("write note", name, None if B.read_note(mine_file) == rust_note else "the notes differ")
            # Once more into its own file: what is the same stays as it is, to the last digit.
            B.write_parquet(mine_file, turned, rust_note)
            tally("write again", name, frames_differ(rust_file, pl.read_parquet(mine_file)))


NESTED_TEXTS = [
    ("List(Date)", '["2026-01-31"]'), ("List(Decimal(10, 2))", '["1.5"]'), ("List(Categorical)", '["a"]'),
    ("List(Enum(a, b))", '["a"]'), ("List(Enum(a, b))", '["c"]'), ("List(Datetime(ms))", '["2026-01-31 10:00:00"]'),
    ("List(Time)", '["10:00:00"]'), ("Struct(d: Date)", '{"d": "2026-01-31"}'), ("Struct(c: Decimal(10, 2))", '{"c": "1.5"}'),
    ("List(Binary)", '["00ff"]'), ("List(Int128)", '["5"]'), ("List(Int128)", "[5]"), ("List(Duration(ms))", '["1d"]'),
    ("Struct(e: Enum(a, b))", '{"e": "c"}'), ("List(Int8)", "[300]"), ("Array(Int8, 2)", "[1, 2]"),
    ("List(Struct(a: List(Date)))", '[{"a": ["2026-01-31"]}]'), ("List(UInt64)", "[18446744073709551615]"),
]  # fmt: skip


def nested_texts() -> None:
    """Values of lists and structs typed into a cell: the same values made, or the same refusal."""
    for t, v in NESTED_TEXTS:
        case = f"{t} {v}"
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            rust.store_change(
                str(folder), "new_table", json.dumps({"name": "T", "columns": [{"name": "c", "dtype": t}]})
            )
            try:
                rust.store_patch(str(folder), "T", json.dumps({"delete": [0], "insert": {"rows": [{"c": v}]}}))
                theirs: object = pl.read_parquet(folder / "T.parquet")["c"].to_list()
            except Exception as e:
                theirs = str(e).removeprefix("cannot write T: ")
            try:
                mine: object = _polars_types.series_of("c", pl.Series([v]), _polars_types.type_of(t)).to_list()
            except StoreError as e:
                mine = str(e)
            tally("nested texts", case, None if theirs == mine else f"Rust: {theirs!r}; xlframes: {mine!r}")


RETYPED: list[tuple[str, str, str, list[object]]] = [
    ("Int64", "Int8", "n", [1, 2, None]), ("Int64", "Int8", "n", [1, 300]), ("String", "Int64", "t", ["1", " 2", None]),
    ("String", "Int64", "t", ["1", "x"]), ("String", "Date", "t", ["2026-01-31", None]), ("String", "Date", "t", ["31.1.2026"]),
    ("String", "List(Int64)", "t", ["[1, 2]", None]), ("Float64", "Decimal(10, 2)", "x", [1.5, 2.25]),
    ("Int64", "String", "n", [1, None]), ("Date", "String", "d", ["2026-01-31"]), ("String", "Categorical", "t", ["a", "b"]),
    ("Float64", "Int64", "x", [1.0, 2.5]), ("String", "Boolean", "t", ["true", "false"]), ("Int64", "Float32", "n", [1, 2]),
    ("String", "Datetime(ms)", "t", ["2026-01-31 10:00:00"]), ("String", "Time", "t", ["10:00:00"]),
    ("String", "Datetime(ms)", "t", ["2026-01-31T10:00:00Z", "2026-01-31T10:00:00.123456", None]),
    ("String", "Datetime(us)", "t", ["2026-01-31T10:00:00+02:00"]), ("String", "Datetime(ms, Europe/Berlin)", "t", ["2026-01-31T10:00:00"]),
    ("String", "Date", "t", ["2026-1-31"]), ("String", "List(Int64)", "t", ["5", "x", None]), ("String", "List(String)", "t", ["x"]),
    ("String", "List(List(Int64))", "t", ["[[1]]"]),
]  # fmt: skip


def retyped() -> None:
    """A column given another type by the Rust engine (`set_type`) and by xlframes (`retype`): the same file."""
    for kind, to, column, values in RETYPED:
        case = f"{column}: {kind} {values} as {to}"
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / "src"
            folder.mkdir()
            new_table(folder, "T", [(column, kind)], [{column: v} for v in values])
            work = Path(tmp) / "rust"
            shutil.copytree(folder, work)
            mine_file = folder / "T.parquet"
            rust_error = mine_error = None
            try:
                rust.store_change(str(work), "set_type", json.dumps({"table": "T", "column": column, "dtype": to}))
            except Exception as e:
                rust_error = str(e)
            try:
                misfits = B.misfits(mine_file, column, to, B.read_parquet(mine_file).get_column(column))
                if misfits:
                    mine_error = f"rows {misfits}"
                else:
                    B.retype(mine_file, column, to, rust.read_note(str(work / "T.parquet")) or "{}")
            except StoreError as e:
                mine_error = str(e)
            if rust_error is not None or mine_error is not None:
                same = rust_error is not None and mine_error is not None
                tally("retype (refused)", case, None if same else f"Rust: {rust_error}; xlframes: {mine_error}")
                continue
            tally("retype", case, frames_differ(pl.read_parquet(work / "T.parquet"), pl.read_parquet(mine_file)))


# --- 2. Steps, expressions, reshaping ---------------------------------------------------------


def compare_derive(part: str, case: str, folder: Path, spec: dict[str, object]) -> None:
    """The table `Q` made from the tables in `folder` by the Rust engine and by xlframes."""
    work = folder.parent / f"{folder.name}-rust"
    shutil.rmtree(work, ignore_errors=True)
    shutil.copytree(folder, work)
    rust_error = mine_error = None
    try:
        rust.store_change(str(work), "derive", json.dumps({"table": "Q", "spec": spec}))
    except Exception as e:  # what the engine says
        rust_error = str(e)
    try:
        steps = _query.steps_of(spec)
        upto = spec.get("upto")
        mine = _polars_steps.run(
            steps, upto if isinstance(upto, int) else None, lambda n: pl.read_parquet(folder / f"{n}.parquet")
        )
    except StoreError as e:
        mine_error = str(e)
    if rust_error is not None or mine_error is not None:
        if rust_error is None or mine_error is None:
            tally(part, case, f"Rust: {rust_error or 'made it'}; xlframes: {mine_error or 'made it'}")
        else:
            tally(part + " (refused)", case, None)
            tally(part + " (message)", case, None if rust_error.endswith(mine_error) or mine_error in rust_error
                  else f"Rust: {rust_error!r}; xlframes: {mine_error!r}")  # fmt: skip
        return
    theirs = pl.read_parquet(work / "Q.parquet")
    made = [c for c in theirs.columns if c in mine.columns]
    tally(part, case, frames_differ(theirs.select(made), mine.select(made)) or
          (None if made == mine.columns else f"columns {theirs.columns} != {mine.columns}"))  # fmt: skip


def steps() -> None:
    for path in sorted(STEPS.glob("*.json")):
        case = json.loads(path.read_text())
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / "src"
            folder.mkdir()
            for table, t in case["tables"].items():
                new_table(folder, table, [(c[0], c[1]) for c in t["columns"]], t["rows"])
            spec = case["spec"] if isinstance(case.get("spec"), dict) else {"steps": case["steps"]}
            compare_derive("steps", path.stem, folder, spec)


def frame_rows() -> tuple[list[tuple[str, str]], list[dict[str, object]]]:
    """The frame of `crates/xl-polars/tests/exprs.rs` (NaN, which JSON has not, as null)."""
    g = ["a", "a", "b", "b", "b"]
    n = [1, 2, 3, 4, 5]
    x = [1.5, -2.0, 0.25, 8.0, None]
    t = ["Hello World", " pad ", "a,b,c", None, "2024-03-05"]
    d = ["2024-01-31", "2024-02-29", "2024-03-05", "2025-12-31", "2024-07-04"]
    rows: list[dict[str, object]] = [
        {"g": g[k], "n": n[k], "x": x[k], "t": t[k], "d": d[k], "l": json.dumps([n[k], n[k] * 10]),
         "s": json.dumps({"n": n[k], "g": g[k]})}
        for k in range(5)
    ]  # fmt: skip
    columns = [("g", "String"), ("n", "Int64"), ("x", "Float64"), ("t", "String"), ("d", "Date"), ("l", "List(Int64)"),
               ("s", "Struct(n: Int64, g: String)")]  # fmt: skip
    return columns, rows


EXPRESSIONS = [
    "pl.col('n') * 2 + 1", '(pl.col("n") + 1) ** 2', "pl.col('n') // 2", "pl.col('n') % 2 == 0", "-pl.col('n')",
    "(pl.col('n') > 1) & (pl.col('n') < 5) | (pl.col('g') == 'a')", "~(pl.col('n') > 2)", "pl.col('n').sum()",
    "pl.col('n').sum().over('g')", "(pl.col('n') / pl.col('n').sum().over('g')).round(2)", "pl.col('n') / 2",
    "pl.col('n').cum_sum()", "pl.col('n').rolling_mean(2)", "pl.col('n').rolling_sum(window_size=3, min_samples=1)",
    "pl.col('n').shift(1)", "pl.col('n').shift(-1, fill_value=0)", "pl.col('n').diff()",
    "pl.col('n').rank(method='dense', descending=True)", "pl.col('n').max() - pl.col('n').min()", "pl.len()",
    "pl.int_range(pl.len())",
    "pl.when(pl.col('n') > 3).then(pl.lit('big')).when(pl.col('n') > 1).then(pl.lit('mid')).otherwise(pl.lit('small'))",
    "pl.when(pl.col('n') > 3).then(1)", "pl.col('x').fill_nan(0).round(1)", "pl.col('x').is_nan()",
    "pl.col('t').fill_null('none').str.len_chars()", "pl.col('n').cast(pl.Float64) / 2", "pl.col('n').cast(pl.Utf8) + '!'",
    "pl.col('n').is_in([1, 5])", "pl.col('n').is_between(2, 4)", "pl.col('n').clip(2, 4)",
    "pl.col('n').replace([1, 2], [10, 20])", "pl.coalesce(pl.col('t'), pl.lit('-'))",
    "pl.max_horizontal('n', pl.col('x').fill_nan(0))", "pl.concat_str([pl.col('g'), pl.col('n')], separator='-')",
    "pl.col('t').str.to_uppercase()", "pl.col('t').str.strip_chars()", "pl.col('t').str.contains('o W')",
    "pl.col('t').str.replace_all('[aeiou]', '_')", "pl.col('t').str.slice(0, 3)", "pl.col('t').str.split(',').list.len()",
    "pl.col('t').str.extract(r'(\\d{4})', 1)", "pl.col('g').str.zfill(3)",
    "pl.col('d').dt.year() * 100 + pl.col('d').dt.month()", "pl.col('d').dt.weekday()", "pl.col('d').dt.month_end()",
    "pl.col('d').dt.offset_by('1mo')", "pl.col('d').dt.to_string('%d.%m.%Y')",
    "(pl.col('d') - pl.col('d').min()).dt.total_days()", "pl.col('t').str.to_date('%Y-%m-%d', strict=False).dt.quarter()",
    "pl.col('l').list.sum()", "pl.col('l').list.get(1)", "pl.col('t').str.split(',').list.join('|')",
    "pl.col('l').list.contains(20)", "pl.col('s').struct.field('g')", "pl.struct(pl.col('n'), pl.col('g')).struct.field('n') + 1",
    "pl.concat_list('n', 'n').list.len()",
    # Not read: said, with what is like it.
    "pl.col('n').rolling_meen(2)", "pl.col('t').str.upper()", "pl.col('n').sum(1)", "pl.col('n').round(digits=2)",
    "pl.col('n') +", "n * 2", "pl.col('n').cast(pl.Int7)", "pl.when(pl.col('n') > 1).otherwise(1)", "pl.col('n'",
    "pl.col('n').ewm_mean(com=2)", "pl.col('n').ewm_mean(half_life=2.5)", "pl.col('n').ewm_mean(alpha=0.3)",
    "pl.col('x').mode()", "pl.col('n').quantile(0.3)", "pl.col('d').dt.truncate('1mo')", "pl.col('n').log10()",
    "pl.col('n').fill_null(strategy='forward')", "pl.col('n').fill_null(strategy='sideways')",
    "pl.col('n').is_in([1, 'a'])", "pl.col('n').cast(pl.Decimal(10, 2))", "pl.col('n').cast(pl.Datetime('ms', 'UTC'))",
    "pl.col('n').cast(pl.List(pl.Int8))", "1.5e3", "'text'", "pl.lit([1, 2])", "pl.col('n') ^ 3",
    "pl.col('t').str.pad_start(8, '*')", "pl.col('n').pow(0.5)", "pl.col('n').neg()", "3 - -pl.col('n')",
]  # fmt: skip


def _method_args(m: str) -> str:
    """The arguments each method is called with in `every_method_named_is_read` of exprs.rs."""
    space, _, name = m.partition(".")
    two = (".pow", ".eq", ".ne", ".lt", ".le", ".gt", ".ge", ".add", ".sub", ".mul", ".truediv", ".floordiv", ".mod",
           ".fill_null", ".fill_nan", ".round_sig_figs")  # fmt: skip
    one_char = ("str.strip_prefix", "str.strip_suffix", "str.starts_with", "str.ends_with", "str.contains", "str.find",
                "str.split", "str.extract", "str.extract_all", "str.count_matches")  # fmt: skip
    table: dict[str, str] = {".alias": "'out'", ".cast": "pl.Float64", ".quantile": "0.5", ".is_in": "[1, 2]",
                             ".is_between": "1, 3", ".replace": "[1], [2]", ".replace_strict": "[1], [2]",
                             ".over": "'g'", ".ewm_mean": "span=3", "str.replace": "'a', 'b'",
                             "str.replace_all": "'a', 'b'", "str.strptime": "pl.Date, '%Y-%m-%d'",
                             "str.json_decode": "pl.List(pl.Int64)", "dt.cast_time_unit": "'ms'",
                             "struct.field": "'n'"}  # fmt: skip
    if m in table:
        return table[m]
    if m in two:
        return "2"
    if m in (".and_", ".or_", ".xor"):
        return "pl.col('n') > 1"
    if m.startswith(".rolling_") or m in one_char[:0]:
        return "2"
    if m in one_char:
        return "'a'"
    if m in ("str.slice", "str.head", "str.tail", "str.zfill", "str.pad_start", "str.pad_end"):
        return "2"
    if m in ("dt.offset_by", "dt.truncate", "dt.round"):
        return "'1mo'"
    if m in ("dt.replace_time_zone", "dt.convert_time_zone"):
        return "'UTC'"
    if m in ("list.get", "list.slice", "list.contains", "arr.get", "list.to_array"):
        return "1"
    del space, name
    return ""


def method_cases() -> list[str]:
    out: list[str] = []
    for m in _polars_expr.METHODS:
        if m in (".then", ".otherwise", ".when"):
            out.append("pl.when(pl.col('n') > 1).then(1).otherwise(0)")
            continue
        space, _, name = m.partition(".")
        column = {"str": "pl.col('t').str", "dt": "pl.col('d').dt", "list": "pl.col('l').list",
                  "arr": "pl.col('l').list.to_array(2).arr", "struct": "pl.col('s').struct",
                  "cat": "pl.col('g').cast(pl.Categorical).cat"}.get(space)  # fmt: skip
        if column is None:
            column = "(pl.col('n') > 1)" if name in ("not_", "any", "all") else "pl.col('n')"
        out.append(f"{column}.{name}({_method_args(m)})")
    return out


def expressions() -> None:
    columns, rows = frame_rows()
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp) / "src"
        folder.mkdir()
        new_table(folder, "T", columns, rows)
        for part, texts in (("expressions", EXPRESSIONS), ("methods", method_cases())):
            for text in texts:
                spec = {"steps": [{"op": "source", "table": "T"}, {"op": "add", "name": "out", "expr": text}]}
                compare_derive(part, text, folder, spec)
        # Filters, groups and the older form of `test_openpyxl_tables.py` and `steps.rs`.
        for case, spec in DERIVED:
            compare_derive("derived", case, folder, spec)


DERIVED: list[tuple[str, dict[str, object]]] = [
    ("group", {"source": "T", "group": ["g"], "values": [{"name": "n", "column": "n", "how": "sum"},
                                                        {"name": "k", "how": "count"},
                                                        {"name": "top", "column": "x", "how": "max"},
                                                        {"name": "e", "expr": 'pl.col("n").max()'}]}),
    ("total", {"source": "T", "values": [{"name": "n", "column": "n", "how": "sum"}, {"name": "k", "how": "count"}]}),
    ("filter sort", {"source": "T", "filter": 'pl.col("n") > 1', "sort": [{"column": "x", "desc": True}]}),
    ("bad how", {"source": "T", "group": ["g"], "values": [{"name": "x", "column": "n", "how": "middle"}]}),
    ("month", {"source": "T", "group": ["d"], "values": [{"name": "n", "column": "n", "how": "sum"}],
               "every": {"d": "month"}, "sort": [{"column": "d"}]}),
    ("week", {"source": "T", "group": ["d"], "values": [{"name": "n", "column": "n"}], "every": {"d": "week"}}),
    ("cast", {"steps": [{"op": "source", "table": "T"}, {"op": "cast", "column": "n", "dtype": "Int8"},
                        {"op": "cast", "column": "t", "dtype": "Date"}]}),
    ("cast list", {"steps": [{"op": "source", "table": "T"}, {"op": "cast", "column": "g", "dtype": "List(Int64)"}]}),
    ("cast text", {"steps": [{"op": "source", "table": "T"}, {"op": "filter", "when": 'pl.col("t").is_not_null()'},
                             {"op": "cast", "column": "d", "dtype": "String"}]}),
    ("select drop rename", {"steps": [{"op": "source", "table": "T"}, {"op": "select", "columns": ["n", "g", "t"]},
                                      {"op": "drop", "columns": ["t", "nope"]}, {"op": "rename", "columns": {"g": "G"}}]}),
    ("unique head", {"steps": [{"op": "source", "table": "T"}, {"op": "unique", "columns": ["g"]},
                               {"op": "head", "n": 1}]}),
    ("unnest explode", {"steps": [{"op": "source", "table": "T"}, {"op": "unnest", "column": "s"},
                                  {"op": "explode", "column": "l"}]}),
    ("concat", {"steps": [{"op": "source", "table": "T"}, {"op": "concat", "tables": ["T"]}]}),
    ("join self", {"steps": [{"op": "source", "table": "T"}, {"op": "join", "table": "T", "on": [["g", "g"]]}]}),
    ("upto", {"steps": [{"op": "source", "table": "T"}, {"op": "head", "n": 2}], "upto": 1}),
    ("no step", {"steps": [{"op": "source", "table": "T"}, {"op": "fly"}]}),
    ("bad filter", {"steps": [{"op": "source", "table": "T"}, {"op": "filter", "when": "pl.col("}]}),
    ("bad cast", {"steps": [{"op": "source", "table": "T"}, {"op": "cast", "column": "n", "dtype": "Int7"}]}),
]  # fmt: skip

RESHAPED: list[tuple[str, list[tuple[str, str]], list[dict[str, object]], list[dict[str, object]]]] = [
    ("struct", [("nr", "Int64"), ("adresse", "Struct(ort: String, nr: Int64)")],
     [{"nr": 1, "adresse": '{"ort": "Köln", "nr": 5}'}, {"nr": 2, "adresse": None}],
     [{"op": "unnest", "column": "adresse"}, {"op": "unnest", "column": "nr"},
      {"op": "nest", "columns": ["adresse", "nr"], "into": "both"}, {"op": "nest", "columns": ["nr"], "into": "adresse"}]),
    ("list", [("nr", "Int64"), ("tags", "List(String)")],
     [{"nr": 1, "tags": '["a", "b"]'}, {"nr": 2, "tags": "[]"}, {"nr": 3, "tags": '["c"]'}],
     [{"op": "explode", "column": "tags"}, {"op": "implode", "by": ["nr"]}, {"op": "implode", "by": ["nr", "tags"]},
      {"op": "explode", "column": "tags", "unnest": True}, {"op": "explode", "column": "nr"}]),
    ("split", [("name", "String"), ("n", "Int64")], [{"name": "Ada,Lovelace", "n": 1}, {"name": "Kim", "n": 2},
                                                     {"name": None, "n": 3}],
     [{"op": "split", "column": "name", "sep": ",", "into": "columns"}, {"op": "split", "column": "name", "sep": ","},
      {"op": "split", "column": "n", "sep": ","}, {"op": "split", "column": "name"}]),
    ("pivot", [("region", "String"), ("jan", "Int64"), ("feb", "Int64"), ("mar", "Float64")],
     [{"region": "Nord", "jan": 1, "feb": 2, "mar": 0.5}, {"region": "Süd", "jan": 3, "feb": None, "mar": None}],
     [{"op": "unpivot", "on": ["jan", "feb"], "variable": "monat", "value": "wert"},
      {"op": "unpivot", "on": ["jan", "mar"]}, {"op": "unpivot", "on": ["jan", "region"]},
      {"op": "unpivot", "on": ["jan"], "variable": "region"}, {"op": "pivot", "on": "region", "values": "jan"},
      {"op": "pivot", "on": "jan", "values": "feb"}, {"op": "rotate"}, {"op": "unnest", "column": "nope"}]),
    ("posten", [("nr", "Int64"), ("posten", "List(Struct(artikel: String, menge: Int64))")],
     [{"nr": 1, "posten": '[{"artikel": "A", "menge": 2}, {"artikel": "B", "menge": 1}]'}, {"nr": 2, "posten": "[]"}],
     [{"op": "explode", "column": "posten", "unnest": True}, {"op": "explode", "column": "posten"}]),
]  # fmt: skip


def reshaping() -> None:
    for name, columns, rows, specs in RESHAPED:
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / "src"
            folder.mkdir()
            new_table(folder, "T", columns, rows)
            for spec in specs:
                case = f"{name}: {json.dumps(spec)}"
                work = Path(tmp) / "rust"
                shutil.rmtree(work, ignore_errors=True)
                shutil.copytree(folder, work)
                rust_error = mine_error = None
                try:
                    rust.store_change(str(work), "reshape", json.dumps({"table": "T", "spec": spec}))
                except Exception as e:
                    rust_error = str(e)
                try:
                    mine = _polars_reshape.reshape(pl.read_parquet(folder / "T.parquet"), spec)
                except StoreError as e:
                    mine_error = str(e)
                if rust_error is not None or mine_error is not None:
                    both = rust_error is not None and mine_error is not None
                    same = both and (mine_error in str(rust_error))
                    tally("reshape (refused)", case, None if both else f"Rust: {rust_error}; xlframes: {mine_error}")
                    if both:
                        tally(
                            "reshape (message)",
                            case,
                            None if same else f"Rust: {rust_error!r}; xlframes: {mine_error!r}",
                        )
                    continue
                tally("reshape", case, frames_differ(pl.read_parquet(work / "T.parquet"), mine))


def words() -> None:
    """The words are those of the Rust module (`expr::FUNCTIONS`, `METHODS`), in their order."""
    text = (ROOT / "crates/xl-polars/src/expr.rs").read_text()

    def words_of(name: str) -> list[str]:
        start = text.index("= &[", text.index(f"pub const {name}")) + 4
        end = text.index("];", start)
        return [w.strip().strip('"') for w in text[start:end].replace("\n", " ").split(",") if w.strip()]

    methods, functions = words_of("METHODS"), words_of("FUNCTIONS")
    tally("words", "METHODS", None if list(_polars_expr.METHODS) == methods else "the lists differ")
    tally("words", "FUNCTIONS", None if list(_polars_expr.FUNCTIONS) == functions else "the lists differ")


def main() -> None:
    parts: list[tuple[str, Callable[[], None]]] = [("words", words), ("parquet", parquet), ("nested texts", nested_texts), ("retype", retyped), ("steps", steps),
                                                   ("expressions", expressions), ("reshape", reshaping)]  # fmt: skip
    for name, run in parts:
        print(f"-- {name}", flush=True)
        run()
    print()
    for part, (n, diff, known) in counts.items():
        print(f"{part:24} {n:5} cases, {diff:3} differences, {known:3} known")
    if listed:
        print()
        for line in listed if VERBOSE else listed[:60]:
            print(line)
        if not VERBOSE and len(listed) > 60:
            print(f"… and {len(listed) - 60} more (-v lists all)")
    sys.exit(1 if listed else 0)


if __name__ == "__main__":
    main()
