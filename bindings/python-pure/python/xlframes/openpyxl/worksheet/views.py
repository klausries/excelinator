# SPDX-License-Identifier: MIT OR Apache-2.0
"""Sheet views: zoom, grid lines, frozen panes, selection (`ws.sheet_view`)."""

from __future__ import annotations

from collections.abc import Iterable
from typing import ClassVar, cast

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind

__all__ = ["Pane", "Selection", "SheetView", "SheetViewList"]


def _raw(obj: object, name: str) -> object:
    """An attribute as stored, whatever its declared type."""
    return getattr(obj, name)


class Pane(Element):
    """A split or frozen pane."""

    tagname = "pane"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("xSplit", float, None), ("ySplit", float, None), ("topLeftCell", str, None),
        ("activePane", str, "topLeft"), ("state", str, "split"),
    )  # fmt: skip
    xSplit: float | None
    ySplit: float | None
    topLeftCell: str | None
    activePane: str | None
    state: str | None


class Selection(Element):
    """The selected cells of a pane."""

    tagname = "selection"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("pane", str, None), ("activeCell", str, "A1"), ("activeCellId", int, None), ("sqref", str, "A1"),
    )  # fmt: skip
    pane: str | None
    activeCell: str | None
    activeCellId: int | None
    sqref: str | None


class SheetView(Element):
    """A view of the sheet: zoom, grid lines, panes, selection."""

    tagname = "sheetView"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("windowProtection", bool, None), ("showFormulas", bool, None), ("showGridLines", bool, None),
        ("showRowColHeaders", bool, None), ("showZeros", bool, None), ("rightToLeft", bool, None),
        ("tabSelected", bool, None), ("showRuler", bool, None), ("showOutlineSymbols", bool, None),
        ("defaultGridColor", bool, None), ("showWhiteSpace", bool, None), ("view", str, None),
        ("topLeftCell", str, None), ("colorId", int, None), ("zoomScale", int, None), ("zoomScaleNormal", int, None),
        ("zoomScaleSheetLayoutView", int, None), ("zoomScalePageLayoutView", int, None), ("zoomToFit", bool, None),
        ("workbookViewId", int, 0),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (("pane", Pane), ("selection", Selection))
    _lists: ClassVar[tuple[str, ...]] = ("selection",)
    windowProtection: bool | None
    showFormulas: bool | None
    showGridLines: bool | None
    showRowColHeaders: bool | None
    showZeros: bool | None
    rightToLeft: bool | None
    tabSelected: bool | None
    showRuler: bool | None
    showOutlineSymbols: bool | None
    defaultGridColor: bool | None
    showWhiteSpace: bool | None
    view: str | None
    topLeftCell: str | None
    colorId: int | None
    zoomScale: int | None
    zoomScaleNormal: int | None
    zoomScaleSheetLayoutView: int | None
    zoomScalePageLayoutView: int | None
    zoomToFit: bool | None
    workbookViewId: int | None
    pane: Pane | None
    selection: list[Selection]

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes and children by position or name; one selection by default."""
        Element.__init__(self, *args, **kw)
        given = _raw(self, "selection")
        if given is None:
            self.selection = [Selection()]
        elif not isinstance(given, list):
            self.selection = list(cast("Iterable[Selection]", given))

    @override
    def _loaded(self) -> None:
        if _raw(self, "selection") is None:
            self.selection = []


class SheetViewList(Element):
    """The views of a sheet (`sheetViews`)."""

    tagname = "sheetViews"
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (("sheetView", SheetView),)
    _lists: ClassVar[tuple[str, ...]] = ("sheetView",)
    sheetView: list[SheetView]

    def __init__(self, sheetView: Iterable[SheetView] | None = None, **kw: object) -> None:
        """The views; one by default."""
        Element.__init__(self, **kw)
        self.sheetView = list(sheetView) if sheetView is not None else [SheetView()]

    @override
    def _loaded(self) -> None:
        if not _raw(self, "sheetView"):
            self.sheetView = [SheetView()]

    @property
    def active(self) -> SheetView:
        """The first view."""
        return self.sheetView[0]
