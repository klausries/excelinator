# SPDX-License-Identifier: MIT OR Apache-2.0
"""Manual page breaks (`ws.row_breaks`, `ws.col_breaks`)."""

from __future__ import annotations

from collections.abc import Iterable
from typing import ClassVar

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind

__all__ = ["Break", "ColBreak", "PageBreak", "RowBreak"]


class Break(Element):
    """A page break before row or column `id`."""

    tagname = "brk"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("id", int, 0), ("min", int, 0), ("max", int, 16383), ("man", bool, True), ("pt", bool, None),
    )  # fmt: skip
    id: int | None
    min: int | None
    max: int | None
    man: bool | None
    pt: bool | None


class RowBreak(Element):
    """The page breaks between rows; `count` and `manualBreakCount` follow from them."""

    tagname = "rowBreaks"
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (("brk", Break),)
    _lists: ClassVar[tuple[str, ...]] = ("brk",)
    brk: list[Break]

    def __init__(
        self, count: int | None = None, manualBreakCount: int | None = None, brk: Iterable[Break] = ()
    ) -> None:
        """Breaks; the counts are worked out from them."""
        del count, manualBreakCount
        Element.__init__(self)
        self.brk = list(brk)

    def __len__(self) -> int:
        """The number of breaks."""
        return len(self.brk)

    def __bool__(self) -> bool:
        """Whether there are breaks."""
        return bool(self.brk)

    @property
    def count(self) -> int:
        """The number of breaks."""
        return len(self.brk)

    @property
    def manualBreakCount(self) -> int:
        """The number of breaks."""
        return len(self.brk)

    def append(self, brk: Break | None = None) -> None:
        """Add a break (by default one after the last)."""
        self.brk.append(brk if brk is not None else Break(id=self.count + 1))

    @override
    def _attr_xml(self) -> str:
        manual = sum(1 for b in self.brk if b.man)
        return f' count="{len(self.brk)}" manualBreakCount="{manual}"' + "".join(
            f' {k}="{v}"' for k, v in self._other.items() if k not in {"count", "manualBreakCount"}
        )

    @override
    def _loaded(self) -> None:
        self.brk = self.brk or []
        self._other.pop("count", None)
        self._other.pop("manualBreakCount", None)


PageBreak = RowBreak


class ColBreak(RowBreak):
    """The page breaks between columns."""

    tagname = "colBreaks"
