# SPDX-License-Identifier: MIT OR Apache-2.0
"""Folders of data for the tests of part C (`_tables`, `_relations`, `_measures`, `_checks`)."""

from __future__ import annotations

import importlib.util
import json
import sys
import types
from pathlib import Path

import polars as pl


def _stand_ins() -> None:
    """Modules of other parts not there yet: stand-ins for what part C asks of them, in the tests only."""
    full = "xlframes.store._excel"
    if importlib.util.find_spec(full) is None and full not in sys.modules:  # pragma: no cover - until part E lands
        m = types.ModuleType(full)

        def taken_looks(_wb: object, _note: object) -> tuple[dict[str, tuple[list[object], object]], object]:
            return {}, None

        m.taken_looks = taken_looks  # type: ignore[attr-defined]
        sys.modules[full] = m


_stand_ins()

from xlframes.store import _plans, _polars, _tables  # noqa: E402

B = _polars.Polars()


def folder(tmp_path: Path, **tables: pl.DataFrame) -> Path:
    """A folder of Parquet files without notes (to be adopted)."""
    d = tmp_path / "data"
    d.mkdir(exist_ok=True)
    for name, df in tables.items():
        df.write_parquet(d / f"{name}.parquet")
    return d


def call(d: Path, op: str, **args: object) -> _plans.Recalculation:
    """A change of tables, its arguments as the facade gives them (JSON)."""
    return _tables.call(B, d, op, json.loads(json.dumps(args)))


def note(d: Path, table: str) -> str:
    """The note of a table as JSON (`json.loads` of it for the asserts)."""
    for _, n in _tables.noted_files(B, d):
        if n.get("region") == table:
            return json.dumps(n)
    raise KeyError(table)


def notes(d: Path) -> dict[str, dict[str, object]]:
    """The notes of the folder by table."""
    return {str(n.get("region")): n for _, n in _tables.noted_files(B, d)}


def read(d: Path, table: str) -> pl.DataFrame:
    """The rows of a table as Polars reads its file."""
    for p, n in _tables.noted_files(B, d):
        if n.get("region") == table:
            return pl.read_parquet(p)
    raise KeyError(table)
