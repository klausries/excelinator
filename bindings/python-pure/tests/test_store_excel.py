# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: PT018 - what a view keeps, said in one assertion
"""The tables of a store as an Excel file of their own (`xlframes.store._excel`): the Rust engine's file, part by part.

The golden file (`tests_rust/golden_store_excel.py`) holds a directory of Parquet files with notes
made so that every way of the Rust side is taken, and what `store_to_excel` gives for it.
"""

from __future__ import annotations

import io
import json
import pathlib
import zipfile

import polars as pl
import pytest

from xlframes.store import _excel
from xlframes.store._polars import Polars
from xlframes.store._said import StoreError

GOLDEN = json.loads((pathlib.Path(__file__).parent / "golden" / "store_excel.json").read_text(encoding="utf-8"))
FOLDER = GOLDEN["folders"][0]
RUNS = FOLDER["runs"]

_DTYPES = {"String": pl.String, "Int64": pl.Int64, "Float64": pl.Float64, "Boolean": pl.Boolean}


def series(name: str, dtype: str, values: list[object]) -> pl.Series:
    """A column of a table as the spec says it (as the golden script makes it)."""
    if dtype == "Date":
        return pl.Series(name, values, dtype=pl.String).str.to_date()
    if dtype == "Datetime":
        return pl.Series(name, values, dtype=pl.String).str.to_datetime("%Y-%m-%d %H:%M:%S", time_unit="ms")
    if dtype == "Time":
        return pl.Series(name, values, dtype=pl.String).str.to_time("%H:%M:%S")
    if dtype == "Duration":
        return pl.Series(name, values, dtype=pl.Int64).cast(pl.Duration("ms"))
    return pl.Series(name, values, dtype=_DTYPES[dtype])


@pytest.fixture(scope="module")
def folder(tmp_path_factory: pytest.TempPathFactory) -> pathlib.Path:
    out = tmp_path_factory.mktemp("folder")
    for file, columns, note in FOLDER["tables"]:
        frame = pl.DataFrame([series(*c) for c in columns])
        frame.write_parquet(out / file, metadata={"xlcells": json.dumps(note)})
    return out


def parts(data: bytes) -> dict[str, str]:
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        return {n: z.read(n).decode("utf-8") for n in z.namelist()}


@pytest.mark.parametrize("run", RUNS, ids=[str(r["table"]) for r in RUNS])
def test_the_file_is_the_rust_engines(folder: pathlib.Path, run: dict[str, object]) -> None:
    table = run["table"]
    which = _excel.Which("all") if table is None else _excel.Which("one", str(table))
    if "error" in run:
        with pytest.raises(StoreError) as e:
            _excel.workbook(Polars(), folder, which)
        assert str(e.value) == run["error"]
        return
    data, values = _excel.workbook(Polars(), folder, which)
    assert [list(v) for v in values] == run["values"]
    got, want = parts(data), run["parts"]
    assert isinstance(want, dict)
    wanted: dict[str, str] = want  # pyright: ignore[reportUnknownVariableType]
    assert list(got) == list(wanted)
    for name, text in wanted.items():
        assert got[name] == text, name


def test_the_derived_tables_alone(folder: pathlib.Path) -> None:
    wb, values = _excel.built(Polars(), folder, _excel.Which("derived"))
    assert [s.name for s in wb.sheets][:3] == ["ByItem", "Filtered", "Joined"]
    assert ("ByItem", "*", "a table made from others: made from Sales, which is not in the file") in values


def test_the_rows_of_a_view_are_values(folder: pathlib.Path) -> None:
    rows = pl.DataFrame({"qty": [1, 2], "double": [2, 4]})
    wb, values = _excel.built(Polars(), folder, _excel.Which("one", "Sales", rows))
    assert ("Sales", "double", "the rows of a view") in values
    assert all(why == "the rows of a view" or "names what is no column" in why or "neither" in why
               for _, _, why in values)  # fmt: skip
    # Rows of a table without a file of its own (a stack's sheet).
    wb, values = _excel.built(Polars(), folder, _excel.Which("one", "Feb", rows))
    assert [s.name for s in wb.sheets] == ["Feb"] and values == []


def test_names_excel_takes() -> None:
    assert _excel.table_name("2024 Plan") == "T_2024_Plan"
    assert _excel.table_name(".x") == "T_.x"
    assert _excel.table_name("") == "T_"
    assert _excel.table_name("Umsätze") == "Umsätze"
