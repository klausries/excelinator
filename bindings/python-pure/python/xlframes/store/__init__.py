# SPDX-License-Identifier: MIT OR Apache-2.0
"""Stores of a workbook: its regions as Parquet files that carry their logic as notes.

A port of `xl_engine::store`, `plans`, `tables` and their neighbours (see `docs/PORTING.md`):
a store made here opens with xlcells and the other way round, and its files are the same.
"""

__all__: list[str] = []
