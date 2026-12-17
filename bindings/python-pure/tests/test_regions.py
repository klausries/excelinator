# SPDX-License-Identifier: MIT OR Apache-2.0
"""The regions of workbooks (`xlframes.regions`) against the Rust engine.

`tests/golden/regions.json` is written by `tests_rust/golden_regions.py` from `xlcells_engine.Book`:
per workbook its regions, their frames, and frames written into them and checked against them
(the range or error of `write`, the workbook afterwards, the frame or error of `verify`); where
the Rust store takes the workbook, its stacks, single cells as rows, and frames written into those.
"""

from __future__ import annotations

import base64
import hashlib
import io
import json
import pathlib
from collections.abc import Callable
from typing import TypeVar

import polars as pl
import pytest
from polars.testing import assert_frame_equal
from pydantic import BaseModel, ConfigDict

from xlframes.regions import (
    Region,
    RegionError,
    Stack,
    merged,
    region_dicts,
    region_frame,
    region_frame_named,
    regions,
    stacked,
    stacks,
    to_long,
    to_wide,
    unstacked,
    verify_named,
    write_named,
)
from xlframes.xlsx import Book, read_book
from xlframes.xlsx._write import update_bytes

GOLDEN = pathlib.Path(__file__).parent / "golden" / "regions.json"


class _Model(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class Op(_Model):
    region: str
    frame: str
    write: str | None = None
    error: str | None = None
    model: str | None = None
    verify: str | None = None
    verify_error: str | None = None
    unsaved: str | None = None


class Store(_Model):
    xlsx: str
    stacks: str
    reads: dict[str, str]


class StoreOp(_Model):
    region: str
    frame: str
    read: str | None = None
    error: str | None = None


class Case(_Model):
    name: str
    xlsx: str
    regions: str
    frames: dict[str, str]
    ops: list[Op]
    store: Store | None = None
    store_ops: list[StoreOp] = []


CASES = [Case.model_validate(c) for c in json.loads(GOLDEN.read_text())]
OPS = [(c, op) for c in CASES for op in c.ops]
STORE_OPS = [(c, op) for c in CASES for op in c.store_ops]


def frame(text: str) -> pl.DataFrame:
    return pl.read_ipc(io.BytesIO(base64.b64decode(text)))


def plain(o: object) -> object:
    return o.model_dump(mode="json") if isinstance(o, BaseModel) else repr(o)


def model(book: Book, rest: Book) -> str:
    """The cells as saved and read back, what names cells as in memory (see `tests_rust/regions_vs_rust.py`)."""
    c = book.cells
    fmt = book.num_formats
    cells = sorted(
        (c.sheet[i], c.row[i], c.col[i], c.kind[i], repr(c.num[i]), c.text[i], c.formula[i], c.array_ref[i],
         fmt[c.style[i]] if c.style[i] < len(fmt) else None)
        for i in range(len(c))
    )  # fmt: skip
    sheets = [
        (s.name, s.merges, s.tables, s.auto_filter, [x.sqref for x in s.cond_formats], s.validations, s.hyperlinks,
         s.comments, [x for x in s.extra if x[0] == "autoFilter"], s.rows, [d.anchor for d in s.drawings])
        for s in rest.sheets
    ]  # fmt: skip
    text = json.dumps([cells, sheets, rest.defined_names], default=plain, ensure_ascii=False)
    return hashlib.sha256(text.encode()).hexdigest()


T = TypeVar("T")


def attempt(f: Callable[[], T]) -> T | str:
    """What `f` gives, or the message of the `RegionError` it raises."""
    try:
        return f()
    except RegionError as e:
        return str(e)


def data_of(case: Case) -> bytes:
    return base64.b64decode(case.xlsx)


@pytest.mark.parametrize("case", CASES, ids=[c.name for c in CASES])
def test_regions_and_frames(case: Case) -> None:
    book = read_book(data_of(case))
    found = regions(book)
    assert json.dumps(region_dicts(book), ensure_ascii=False) == case.regions
    for name, want in case.frames.items():
        assert_frame_equal(region_frame_named(book, name, found), frame(want), check_exact=True)


@pytest.mark.parametrize(("case", "op"), OPS, ids=[f"{c.name}-{k}" for k, (c, _) in enumerate(OPS)])
def test_write_and_verify(case: Case, op: Op) -> None:
    data = data_of(case)
    df = frame(op.frame)
    book = read_book(data)
    got = attempt(lambda: verify_named(book, op.region, df))
    if isinstance(got, str):
        assert got == op.verify_error
    else:
        assert op.verify is not None
        assert_frame_equal(got, frame(op.verify), check_exact=True)
    after = attempt(lambda: write_named(book, op.region, df))
    if op.error is not None:
        assert after == op.error
        return
    assert after == op.write
    if op.unsaved is None:
        assert model(read_book(update_bytes(data, book)), book) == op.model


STORED = [c for c in CASES if c.store is not None]


def _stored(case: Case) -> tuple[Book, list[Region], Store]:
    assert case.store is not None
    book = read_book(base64.b64decode(case.store.xlsx))
    return book, regions(book), case.store


def _long(book: Book, region: Region) -> pl.DataFrame:
    cells = [(c.name, f"{chr(65 + c.col)}{c.row + 1}") for c in region.cells]
    return to_long(region_frame(book, region), cells)


def _stack_json(s: Stack) -> dict[str, object]:
    return {
        "name": s.name,
        "columns": list(s.columns),
        "members": [{"sheet": m.sheet, "region": m.region} for m in s.members],
        "differs": [{"column": c, "logic": list(logic)} for c, logic in s.differs],
    }


@pytest.mark.parametrize("case", STORED, ids=[c.name for c in STORED])
def test_store_reads(case: Case) -> None:
    book, found, store = _stored(case)
    got = stacks(book, found)
    assert json.dumps([_stack_json(s) for s in got], ensure_ascii=False) == store.stacks
    by_name = {r.name: r for r in found}
    for s in got:
        parts = [region_frame(book, by_name[m.region]) for m in s.members]
        assert_frame_equal(stacked(s, parts), frame(store.reads[s.name]), check_exact=True)
    for r in found:
        if r.kind == "cells":
            long = _long(book, r)
            assert_frame_equal(long, frame(store.reads[r.name]), check_exact=True)
            assert_frame_equal(to_wide(long), frame(store.reads[r.name + " (wide)"]), check_exact=True)


@pytest.mark.parametrize(("case", "op"), STORE_OPS, ids=[f"{c.name}-{k}" for k, (c, _) in enumerate(STORE_OPS)])
def test_store_writes(case: Case, op: StoreOp) -> None:
    book, found, _ = _stored(case)
    # The Rust extension hands a column without values over as booleans (`xlcells._arrow_compat`).
    df = frame(op.frame)
    df = df.with_columns(pl.col(n).cast(pl.Boolean) for n, d in df.schema.items() if d == pl.Null)
    region = next((r for r in found if r.name == op.region), None)

    def write() -> pl.DataFrame:
        if region is not None:
            return merged(_long(book, region), df, op.region)
        stack = next(s for s in stacks(book, found) if s.name == op.region)
        parts = dict(unstacked(stack, df))
        by_name = {r.name: r for r in found}
        frames = [parts.get(m.region, region_frame(book, by_name[m.region])) for m in stack.members]
        return stacked(stack, frames)

    got = attempt(write)
    if isinstance(got, str):
        assert got == op.error
        return
    assert op.read is not None
    assert_frame_equal(got, frame(op.read), check_exact=True)
