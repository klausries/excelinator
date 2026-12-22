# SPDX-License-Identifier: MIT OR Apache-2.0
"""Which runs a round of the calculation can leave out: those whose cells read did not change.

The Rust side evaluates every run in every round. What a run gives depends only on the cells
its formulas read and on the ranges already summed up in the round, so a run gives the same
again as long as none of these cells has changed since; the rounds and results stay the same.
"""

from __future__ import annotations

from xlframes.formula import Call, FormulaError, Name, parse, walk
from xlframes.formula import Expr as Fx
from xlframes.model._rust import ascii_upper
from xlframes.xlsx import Book

from ._core import Run
from ._deps import Rect, block

__all__ = ["Stamps"]

#: Functions that read a block of the size of their first range, wherever the last one ends.
_RESIZING = ("SUMIF", "AVERAGEIF")


def _same_shape(a: Rect | None, b: Rect | None) -> bool:
    return a is not None and b is not None and (a[3] - a[1], a[4] - a[2]) == (b[3] - b[1], b[4] - b[2])


def _reads_beyond(wb: Book, formula: str, sheet: int, *, names: bool) -> bool:
    """Whether a formula may read cells it does not name (`names`: so may a defined name)."""

    def beyond(e: Fx) -> bool:
        match e:
            case Call(name=name, args=[first, _, last]) if ascii_upper(name) in _RESIZING:
                return not _same_shape(block(wb, first, sheet), block(wb, last, sheet))
            case Name():
                return names
            case _:
                return False

    try:
        return any(beyond(e) for e in walk(parse(formula)))
    except (FormulaError, RecursionError):
        return True


class Stamps:
    """When cells changed, on a clock that ticks with every change, and what each run reads."""

    def __init__(
        self, wb: Book, work: list[Run], cells: list[list[int]], edges: dict[int, list[int]], dynamic: list[int]
    ) -> None:
        """Of the runs `work` with their cells (indices) and the `graph` of the workbook."""
        self.clock = 0
        self._changed: dict[int, int] = {}
        #: The cells of the graph, and the last change of one that is not in it: nobody knows its readers.
        self._known = edges.keys()
        self._unknown = 0
        self._blocks: dict[int, list[int]] = {}
        for node, targets in edges.items():
            if node < 0:
                for i in targets:
                    self._blocks.setdefault(i, []).append(node)
        names = any(f in ascii_upper(n.value) for n in wb.defined_names for f in _RESIZING)
        unknown = set(dynamic)
        #: The cells and blocks each run reads; None where that is known only when evaluated.
        self._reads: list[set[int] | None] = []
        for run, own in zip(work, cells, strict=True):
            # What grows along the run does so evenly: its first and last formula tell for all.
            ends = {run.formula, wb.cells.formula[own[-1]] or ""} if own else {run.formula}
            known = unknown.isdisjoint(own) and not any(_reads_beyond(wb, f, run.sheet, names=names) for f in ends)
            self._reads.append({t for i in own for t in edges.get(i, [])} if known else None)

    def change(self, i: int) -> None:
        """Cell `i` has a new value."""
        self.clock += 1
        self._changed[i] = self.clock
        if i not in self._known:
            self._unknown = self.clock
        for b in self._blocks.get(i, []):
            self._changed[b] = self.clock

    def changed_since(self, run: int, clock: int) -> bool:
        """Whether a cell that run `run` reads changed after `clock`."""
        if self.clock == clock:
            return False
        reads = self._reads[run]
        return reads is None or self._unknown > clock or any(self._changed.get(t, 0) > clock for t in reads)
