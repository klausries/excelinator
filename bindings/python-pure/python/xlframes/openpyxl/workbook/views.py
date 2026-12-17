# SPDX-License-Identifier: MIT OR Apache-2.0
"""Workbook windows (`wb.views`, a list of `BookView`).

Size, position, scroll bars, sheet tabs, first visible and active tab.
"""

from __future__ import annotations

from xlframes.openpyxl._serial import Element

__all__ = ["BookView", "CustomWorkbookView"]


class BookView(Element):
    """A window of the workbook (`workbookView`)."""

    tagname = "workbookView"
    _attrs = (
        ("visibility", str, "visible"), ("minimized", bool, False), ("showHorizontalScroll", bool, True),
        ("showVerticalScroll", bool, True), ("showSheetTabs", bool, True), ("xWindow", int, None),
        ("yWindow", int, None), ("windowWidth", int, None), ("windowHeight", int, None), ("tabRatio", int, 600),
        ("firstSheet", int, 0), ("activeTab", int, 0), ("autoFilterDateGrouping", bool, True),
    )  # fmt: skip
    visibility: str | None
    minimized: bool | None
    showHorizontalScroll: bool | None
    showVerticalScroll: bool | None
    showSheetTabs: bool | None
    xWindow: int | None
    yWindow: int | None
    windowWidth: int | None
    windowHeight: int | None
    tabRatio: int | None
    firstSheet: int | None
    activeTab: int | None
    autoFilterDateGrouping: bool | None


class CustomWorkbookView(Element):
    """A custom view of the workbook (`customWorkbookView`)."""

    tagname = "customWorkbookView"
    _attrs = (
        ("name", str, None), ("guid", str, None), ("autoUpdate", bool, None), ("mergeInterval", int, None),
        ("changesSavedWin", bool, None), ("onlySync", bool, None), ("personalView", bool, None),
        ("includePrintSettings", bool, None), ("includeHiddenRowCol", bool, None), ("maximized", bool, None),
        ("minimized", bool, None), ("showHorizontalScroll", bool, None), ("showVerticalScroll", bool, None),
        ("showSheetTabs", bool, None), ("xWindow", int, None), ("yWindow", int, None), ("windowWidth", int, None),
        ("windowHeight", int, None), ("tabRatio", int, None), ("activeSheetId", int, None),
        ("showFormulaBar", bool, None), ("showStatusbar", bool, None), ("showComments", str, None),
        ("showObjects", str, None),
    )  # fmt: skip
    name: str | None
    guid: str | None
    autoUpdate: bool | None
    mergeInterval: int | None
    changesSavedWin: bool | None
    onlySync: bool | None
    personalView: bool | None
    includePrintSettings: bool | None
    includeHiddenRowCol: bool | None
    maximized: bool | None
    minimized: bool | None
    showHorizontalScroll: bool | None
    showVerticalScroll: bool | None
    showSheetTabs: bool | None
    xWindow: int | None
    yWindow: int | None
    windowWidth: int | None
    windowHeight: int | None
    tabRatio: int | None
    activeSheetId: int | None
    showFormulaBar: bool | None
    showStatusbar: bool | None
    showComments: str | None
    showObjects: str | None


class _BookViews(Element):  # pyright: ignore[reportUnusedClass] - the workbook imports it
    tagname = "bookViews"
    _children = (("workbookView", BookView),)
    _lists = ("workbookView",)
    workbookView: list[BookView] | None
