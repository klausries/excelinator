# SPDX-License-Identifier: MIT OR Apache-2.0
"""Sheets built alike, as one table (`xl_engine::stack`).

A workbook often holds the same table once per sheet: a sheet per month, per site, per side
of a reconciliation. Each is a region of its own; a *stack* is those regions seen as one
table, with a column `sheet` in front that says which sheet a row is of.

Tables form a stack when they lie in different sheets at the same place, with the same header
rows and the same column names, and their columns hold data of one kind. Their logic need not
be the same: every sheet keeps the formulas it has.
"""

from __future__ import annotations

from collections.abc import Sequence

import polars as pl
from pydantic import BaseModel, ConfigDict

from xlframes.model._rust import eq_ascii
from xlframes.xlsx import Book

from ._data import canon, concat, text
from ._model import Region, RegionError
from ._text import debug, debug_list, is_alphabetic, trim

__all__ = ["SHEET", "Member", "Stack", "stacked", "stacks", "unstacked"]

#: The name of the column that tells the sheets of a stack apart.
SHEET = "sheet"


class _Frozen(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class Member(_Frozen):
    """A table of one sheet in a stack."""

    sheet: str
    region: str


class Stack(_Frozen):
    """Tables of several sheets that are built alike."""

    #: Unique among the stacks and regions of the workbook.
    name: str
    #: The columns of the tables (without `sheet`).
    columns: tuple[str, ...]
    #: In the order of the sheets.
    members: tuple[Member, ...]
    #: The columns whose logic is not the same in every sheet: (column, the logic of each
    #: member in their order; None for plain data).
    differs: tuple[tuple[str, tuple[str | None, ...]], ...]


def _kind_of(dtype: str) -> str:
    """Number and text kinds that go into one column."""
    return "number" if dtype in ("Int64", "Float64") else dtype


def _common_name(names: Sequence[str]) -> str | None:
    """What the names of the members have in common at their start, without what numbers them, if it is a word."""
    first = names[0]
    n = len(first)
    for other in names[1:]:
        same = 0
        for a, b in zip(first, other, strict=False):
            if a.lower() != b.lower():
                break
            same += 1
        n = min(n, same)
    prefix = first[:n]
    while prefix and (prefix[-1] in "0123456789_-" or not trim(prefix[-1])):
        prefix = prefix[:-1]
    return prefix if sum(1 for c in prefix if is_alphabetic(c)) >= 3 else None


def stacks(book: Book, regions: Sequence[Region]) -> list[Stack]:
    """The stacks of a workbook's regions."""
    # The tables by what makes them alike.
    groups: dict[tuple[tuple[str, ...], int, int, int], list[Region]] = {}
    for r in regions:
        if r.kind != "table" or r.header_rows == 0 or len(r.columns) < 2:
            continue
        names = tuple(c.name.lower() for c in r.columns)
        if SHEET in names:
            continue
        groups.setdefault((names, r.area.first_row, r.area.first_col, r.header_rows), []).append(r)
    taken = {r.name.lower() for r in regions}
    out: list[Stack] = []
    for key, members in groups.items():
        if len(members) < 2 or len({r.area.sheet for r in members}) != len(members):
            continue
        # One kind of data per column (a column without values goes with any).
        alike = all(len({_kind_of(r.columns[k].dtype) for r in members} - {"Null"}) <= 1 for k in range(len(key[0])))
        if not alike:
            continue
        base = _common_name([r.name for r in members]) or "stack"
        name = base
        n = 1
        while name.lower() in taken:
            n += 1
            name = f"{base}_{n}"
        taken.add(name.lower())
        differs: list[tuple[str, tuple[str | None, ...]]] = []
        for k in range(len(key[0])):
            logic = tuple(
                r.columns[k].logic if r.columns[k].logic is not None else r.columns[k].formula for r in members
            )
            if any(x != logic[0] for x in logic):
                differs.append((members[0].columns[k].name, logic))
        out.append(
            Stack(
                name=name,
                columns=tuple(c.name for c in members[0].columns),
                members=tuple(Member(sheet=book.sheets[r.area.sheet].name, region=r.name) for r in members),
                differs=tuple(differs),
            )
        )
    return out


def stacked(stack: Stack, parts: Sequence[pl.DataFrame]) -> pl.DataFrame:
    """The tables of a stack one below the other, the sheet of every row in front.

    `parts` are the frames of the members, in their order. A column a part lacks is empty for its rows.
    """
    if len(parts) != len(stack.members):
        raise RegionError(
            f"the stack {debug(stack.name)} has {len(stack.members)} tables, {len(parts)} frames were given"
        )
    sheets = [m.sheet for m, p in zip(stack.members, parts, strict=True) for _ in range(p.height)]
    columns = [pl.Series(SHEET, sheets, dtype=pl.String)]
    for name in stack.columns:
        pieces: list[pl.Series] = []
        for p in parts:
            hit = next((c for c in p.columns if eq_ascii(c, name)), None)
            pieces.append(pl.Series([None] * p.height, dtype=pl.Null) if hit is None else canon(p.get_column(hit)))
        columns.append(concat(pieces, name))
    return pl.DataFrame(columns)


def unstacked(stack: Stack, df: pl.DataFrame) -> list[tuple[str, pl.DataFrame]]:
    """A table of a stack taken apart: the rows of each sheet as the frame of its region, in their order.

    A sheet without rows in the table is left out (its table stays as it is); a sheet the
    stack does not have is an error.
    """
    known = [m.sheet for m in stack.members]
    if SHEET not in df.columns:
        raise RegionError(
            f"the table for the stack {debug(stack.name)} needs the column {debug(SHEET)} that says which sheet a row "
            f"is of; the sheets are {debug_list(known)}"
        )
    sheets = canon(df.get_column(SHEET))
    of = [text(sheets, k) for k in range(df.height)]
    for k, s in enumerate(of):
        if s is None:
            raise RegionError(
                f"row {k + 1} names no sheet; the sheets of the stack {debug(stack.name)} are {debug_list(known)}"
            )
        if not any(eq_ascii(m, s) for m in known):
            raise RegionError(
                f"row {k + 1} is of the sheet {debug(s)}, which the stack {debug(stack.name)} does not have; its "
                f"sheets are {debug_list(known)} (a new sheet is made with add_sheet)"
            )
    out: list[tuple[str, pl.DataFrame]] = []
    for m in stack.members:
        rows = [k for k in range(df.height) if eq_ascii(of[k] or "", m.sheet)]
        if rows:
            out.append((m.region, pl.DataFrame([canon(df.get_column(c))[rows] for c in df.columns if c != SHEET])))
    return out
