# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a store needs from outside the engine (`xl_engine::store::Backend`).

Something to run the formula expressions, and Parquet files. Types beyond the engine's nine
kinds (every whole number width, decimals, lists, structs, …) are the backend's: a column of
such a type is held as the nearest kind, and its own type stands in the note as `polars` of
the column. `write_parquet` writes the column as that type again.

The one implementation is `_polars.Polars` over the Polars of this environment, as
`crates/xl-polars` is over the Polars built into the Rust engine.
"""

from __future__ import annotations

from pathlib import Path
from typing import Protocol, runtime_checkable

import polars as pl

from xlframes.engine import Executor

__all__ = ["NOTE_KEY", "Backend", "StoreError"]

#: The key of a Parquet file's metadata that holds its note.
NOTE_KEY = "xlcells"


class StoreError(ValueError):
    """What the Rust engine returns as `Err(String)`: the message is Rust's."""


@runtime_checkable
class Backend(Protocol):
    """The methods of the Rust trait `Backend`, in Python (see `docs/PORTING.md`).

    A frame is a `pl.DataFrame` whose columns are the engine's kinds; `Data` is a `pl.Series`.
    """

    def executor(self) -> Executor:
        """What runs the plans of the formula engine."""
        ...

    def write_parquet(self, path: Path, frame: pl.DataFrame, note: str | None) -> None:
        """Write a frame; `note` goes into the metadata of the file under `NOTE_KEY`."""
        ...

    def read_parquet(self, path: Path) -> pl.DataFrame:
        """A file's table, each column as the engine's kind."""
        ...

    def read_note(self, path: Path) -> str | None:
        """The note of a file (its metadata under `NOTE_KEY`), if it has one."""
        ...

    def types(self, path: Path) -> list[tuple[str, str]]:
        """The columns of a file whose type is not one of the engine's kinds: (name, type)."""
        ...

    def misfits(self, path: Path, column: str, dtype: str, data: pl.Series) -> list[int]:
        """The rows of `data` whose value is no value of the type `dtype` (a cast would lose it)."""
        ...

    def reshape(self, path: Path, spec: str, note: str) -> None:
        """Build the table at `path` anew from itself as `spec` says; written with `note`."""
        ...

    def kind_of(self, dtype: str) -> str:
        """The kind (`Int64`, `String`, …) that holds values of a type."""
        ...

    def retype(self, path: Path, column: str, dtype: str, note: str) -> None:
        """Give a column of a file another type: its values are cast, the file is written with `note`."""
        ...

    def expressions(self, path: Path, columns: list[tuple[str, str]], note: str) -> tuple[bool, str]:
        """Work out the columns written as expressions; whether a value changed, and the note written."""
        ...

    def derive(self, spec: str, sources: list[tuple[str, Path]], path: Path, note: str) -> tuple[bool, str]:
        """Make the table at `path` from other tables; whether it is another now, and the note written."""
        ...

    def words(self) -> list[str]:
        """The words an expression of the backend is written with, as they are typed."""
        ...
