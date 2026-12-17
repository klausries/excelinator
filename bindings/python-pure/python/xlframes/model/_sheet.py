# SPDX-License-Identifier: MIT OR Apache-2.0
"""Parts of a sheet besides its cells: rows, columns, conditional formats, links, notes (`xl_cells::model`)."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field

__all__ = ["Anchor", "ColumnInfo", "Comment", "CondFormat", "CondRule", "DefinedName", "Drawing", "Hyperlink",
           "RowInfo", "Validation"]  # fmt: skip


class _Frozen(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class RowInfo(_Frozen):
    """The attributes of a `<row>` (0-based), kept where they say more than the default."""

    row: int = Field(ge=0)
    height: float | None = None
    custom_height: bool = False
    hidden: bool = False
    outline_level: int = Field(default=0, ge=0, le=255)
    collapsed: bool = False
    style: int | None = None
    custom_format: bool = False
    thick_top: bool = False
    thick_bot: bool = False
    phonetic: bool = False


class ColumnInfo(_Frozen):
    """The attributes of a range of columns (`<col>`), 0-based and inclusive."""

    first: int = Field(ge=0)
    last: int = Field(ge=0)
    width: float | None = None
    custom_width: bool = False
    hidden: bool = False
    best_fit: bool = False
    outline_level: int = Field(default=0, ge=0, le=255)
    collapsed: bool = False
    style: int | None = None
    phonetic: bool = False


class CondRule(_Frozen):
    """One rule of a conditional format: its attributes, its content as XML, its format as XML."""

    attrs: tuple[tuple[str, str], ...]
    inner: str
    dxf: str | None = None


class CondFormat(_Frozen):
    """A conditional format: its ranges (`A1:A10 C1:C10`) and rules."""

    sqref: str
    rules: tuple[CondRule, ...]


class DefinedName(_Frozen):
    """A defined name of the workbook, or of one sheet (`local_sheet`)."""

    name: str
    local_sheet: int | None
    value: str
    hidden: bool = False


class Hyperlink(_Frozen):
    """A hyperlink on a cell or range: an address outside the workbook or a place inside it."""

    cell: str
    target: str | None = None
    location: str | None = None
    tooltip: str | None = None
    display: str | None = None


class Validation(_Frozen):
    """A data validation rule: its attributes as written (`type`, `sqref` …) and its formulas."""

    attrs: tuple[tuple[str, str], ...]
    formula1: str | None = None
    formula2: str | None = None


class Comment(_Frozen):
    """A comment (note) on a cell; its text is plain."""

    cell: str
    author: str
    text: str


#: (column, column offset, row, row offset), 0-based, offsets in EMU.
Point = tuple[int, int, int, int]


class Anchor(_Frozen):
    """Where a picture or chart sits: its top-left cell, and a bottom-right cell or a size in EMU."""

    start: Point = (0, 0, 0, 0)
    end: Point | None = None
    ext: tuple[int, int] | None = None


class Drawing(_Frozen):
    """A picture (file content and extension such as `png`) or a chart (its part as XML)."""

    anchor: Anchor
    image: tuple[bytes, str] | None = None
    chart: str | None = None
