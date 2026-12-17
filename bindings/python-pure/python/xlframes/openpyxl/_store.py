# SPDX-License-Identifier: MIT OR Apache-2.0
"""Stores of a workbook (its regions as Parquet files with their logic): xlframes stage 6.

In xlcells, `wb.to_store(path)` makes a store, `open_store(path)` opens one, and Parquet files
carry notes that `recalculate` and `read_note` read. They come to xlframes with its regions
(stage 6): until then these entry points ask the backend, which raises `NotImplementedError`.
"""

from __future__ import annotations

import os
from collections.abc import Iterable
from typing import Protocol, runtime_checkable

from xlframes.openpyxl import _backend

__all__ = ["Store", "read_note", "recalculate", "to_store"]


@runtime_checkable
class Writable(Protocol):
    """A workbook of the facade, as far as this module needs it."""

    def to_bytes(self) -> bytes:
        """The xlsx file."""
        ...


class Store:
    """A store made by `Workbook.to_store`."""

    def __init__(self, path: str | os.PathLike[str]) -> None:
        """Open the store in the directory `path`."""
        self.path = os.fspath(path)
        self._seen: int | None = _backend.store_version(self.path)


def to_store(workbook: Writable, path: str | os.PathLike[str]) -> Store:
    """Make a store of the workbook in the directory `path`."""
    _backend.store_create(os.fspath(path), workbook.to_bytes())
    return Store(path)


def read_note(path: str | os.PathLike[str]) -> object:
    """The note a Parquet file of a store carries: a dict, or None."""
    return _backend.read_note(os.fspath(path))


def recalculate(paths: Iterable[str | os.PathLike[str]]) -> object:
    """Calculate Parquet files again from the notes they carry."""
    return _backend.recalculate_files([os.fspath(p) for p in paths])
