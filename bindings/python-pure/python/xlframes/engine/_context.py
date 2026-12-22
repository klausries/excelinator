# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a translation reads and records (`xl_engine::lift::Context`, its fields).

The methods of the context come from several modules, as on the Rust side they come from
`lift.rs` and its submodules: `_refs` (references, constants, ranges), `_translate`
(formulas and the functions of `lift.rs`), `_more` (the functions of `lift/more.rs`),
`_array` (`lift/array.rs`). `_lift.Context` puts them together; a method of one module
calls those of the others through `self`, annotated `self: Context`.
"""

from __future__ import annotations

from dataclasses import dataclass, field

from xlframes.xlsx import Book

from ._core import Lets, Summary, Unsupported
from ._exec import Executor
from ._ir import Expr

__all__ = ["Assumptions", "ColumnKinds", "ContextBase", "Options", "RangeCache", "Rows"]

#: Fixed ranges worked out once: (sheet, r1, r2, c1, c2) to its summary, or the reason it has none.
RangeCache = dict[tuple[int, int, int, int, int], Summary | Unsupported]


@dataclass(frozen=True)
class Options:
    """How a run is translated: with `param`, fixed cells become inputs of the plan instead of constants."""

    param: bool = False


@dataclass(frozen=True, order=True)
class Rows:
    """A cell range of one column, rows `first..=last`, 0-based."""

    sheet: int
    col: int
    first: int
    last: int


@dataclass(frozen=True)
class ColumnKinds:
    """What a column read as input holds in the rows read (0-based rows; column 1-based)."""

    sheet: int
    col: int
    first: int
    last: int
    text: bool
    error: bool


@dataclass
class Assumptions:
    """What a translation took from the workbook beyond the columns it reads: it holds while these do."""

    pinned: list[Rows] = field(default_factory=list[Rows])
    extents: list[int] = field(default_factory=list[int])
    cell_inputs: list[tuple[int, int, int, bool]] = field(default_factory=list[tuple[int, int, int, bool]])
    columns: list[ColumnKinds] = field(default_factory=list[ColumnKinds])
    ranges: list[tuple[tuple[int, int, int, int, int], bool]] = field(
        default_factory=list[tuple[tuple[int, int, int, int, int], bool]]
    )


@dataclass
class ContextBase:
    """The fields of a translation's context (see the Rust side for each)."""

    wb: Book
    at: dict[tuple[int, int, int], int]
    ranges: RangeCache
    sheet: int
    #: Row of the first formula of the run (1-based), the run's column and length.
    row: int
    run_col: int
    len: int
    last_rows: list[int]
    ex: Executor
    external_from: int
    recursive: bool = False
    array: bool = False
    #: (sheet, column) pairs read, columns 1-based; and those read as text, and parsed.
    columns: set[tuple[int, int]] = field(default_factory=set[tuple[int, int]])
    text_columns: set[tuple[int, int]] = field(default_factory=set[tuple[int, int]])
    parsed_columns: set[tuple[int, int]] = field(default_factory=set[tuple[int, int]])
    #: Smallest and largest row offset read (0 = own row).
    reach: tuple[int, int] = (0, 0)
    in_name: int = 0
    lets: Lets = field(default_factory=list[tuple[str, Expr]])
    guards: list[tuple[str, Expr]] = field(default_factory=list[tuple[str, Expr]])
    own: tuple[int, int] | None = None
    own_dir: int = 0
    last_na: tuple[Expr, Expr] | None = None
    summing: bool = False
    baked: int = 0
    param: bool = False
    #: The entries of `ranges` this translation used.
    looked: RangeCache = field(default_factory=dict[tuple[int, int, int, int, int], Summary | Unsupported])
    reads: set[tuple[int, int, int]] = field(default_factory=set[tuple[int, int, int]])
    extents: set[int] = field(default_factory=set[int])
    cell_inputs: dict[tuple[int, int, int], bool] = field(default_factory=dict[tuple[int, int, int], bool])
    range_inputs: dict[tuple[int, int, int, int, int], bool] = field(
        default_factory=dict[tuple[int, int, int, int, int], bool]
    )
    pinned_ranges: set[tuple[int, int, int, int, int]] = field(default_factory=set[tuple[int, int, int, int, int]])
    column_kinds: dict[tuple[int, int], ColumnKinds] = field(default_factory=dict[tuple[int, int], ColumnKinds])
