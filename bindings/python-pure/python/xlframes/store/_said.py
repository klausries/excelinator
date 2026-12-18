# SPDX-License-Identifier: MIT OR Apache-2.0
"""Refusals with an id of their own (`xl_engine::said`).

A refusal is written `id(arg|arg): text`: the id, its arguments (a table, a column, a
person), and the text in English. `of` takes it apart again. A program that shows the
refusal to people translates by the id; agents read the text.
"""

from __future__ import annotations

from ._backend import StoreError

__all__ = ["IDS", "StoreError", "of", "said"]


#: The ids there are, with the arguments each takes.
IDS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("changed_meanwhile", ("by", "what")),
    ("held", ("by", "seconds")),
    ("not_writable", ("folder",)),
    ("other_tab", ()),
    ("has_workbook", ()),
    ("no_table", ("table",)),
    ("no_column", ("table", "column")),
    ("table_exists", ("table",)),
    ("table_name", ("name",)),
    ("not_alike", ("file", "why")),
    ("not_utf8", ("file",)),
    ("by_address", ("at",)),
    ("regions_change", ()),
    ("damaged_step", ("what",)),
    ("derive_cells", ("table",)),
    ("version_name", ("name",)),
    ("version_exists", ("name",)),
    ("no_version", ("name",)),
    ("may_not", ("who", "op")),
    ("not_fitting", ("what",)),
    ("lost_state", ()),
    ("header_empty", ("at",)),
    ("header_twice", ("name",)),
    ("table_rows", ("range",)),
    ("tables_overlap", ("range", "table")),
    ("may_only_read", ("who", "op")),
)

_KNOWN = frozenset(i for i, _ in IDS)


def said(id_: str, args: list[str], text: str) -> str:
    """A refusal with its id and arguments (see the module)."""
    # (Rust has a debug assertion here; a release build writes any id.)
    return f"{id_}({'|'.join(a.replace('|', ' ').replace('): ', ') ') for a in args)}): {text}"


def of(text: str) -> tuple[str, list[str], str] | None:
    """A refusal taken apart: its id, its arguments and its text; None for one without an id."""
    open_ = text.find("(")
    if open_ < 0:
        return None
    id_ = text[:open_]
    if id_ not in _KNOWN:
        return None
    close = text.find("): ", open_)
    if close < 0:
        return None
    args = text[open_ + 1 : close]
    return id_, [] if not args else args.split("|"), text[close + 3 :]
