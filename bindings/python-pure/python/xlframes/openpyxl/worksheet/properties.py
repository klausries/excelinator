# SPDX-License-Identifier: MIT OR Apache-2.0
"""Worksheet properties: tab colour, outline settings, fit to page (`ws.sheet_properties`)."""

from __future__ import annotations

from typing import ClassVar

from xlframes.openpyxl._serial import Element, Kind

__all__ = ["Outline", "PageSetupProperties", "WorksheetProperties"]


class _TabColor(Element):
    tagname = "tabColor"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("rgb", str, None), ("indexed", int, None), ("theme", int, None), ("tint", float, None), ("auto", bool, None),
    )  # fmt: skip
    rgb: str | None
    indexed: int | None
    theme: int | None
    tint: float | None
    auto: bool | None


class Outline(Element):
    """The outline settings (`outlinePr`)."""

    tagname = "outlinePr"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("applyStyles", bool, None), ("summaryBelow", bool, None), ("summaryRight", bool, None),
        ("showOutlineSymbols", bool, None),
    )  # fmt: skip
    applyStyles: bool | None
    summaryBelow: bool | None
    summaryRight: bool | None
    showOutlineSymbols: bool | None


class PageSetupProperties(Element):
    """Fit to page and automatic page breaks (`pageSetUpPr`)."""

    tagname = "pageSetUpPr"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("autoPageBreaks", bool, None), ("fitToPage", bool, None))
    autoPageBreaks: bool | None
    fitToPage: bool | None


class WorksheetProperties(Element):
    """The properties of a sheet (`sheetPr`); `tabColor` takes a colour's RGB text or a colour object."""

    tagname = "sheetPr"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("codeName", str, None), ("enableFormatConditionsCalculation", bool, None), ("filterMode", bool, None),
        ("published", bool, None), ("syncHorizontal", bool, None), ("syncRef", str, None), ("syncVertical", bool, None),
        ("transitionEvaluation", bool, None), ("transitionEntry", bool, None),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (
        ("tabColor", _TabColor), ("outlinePr", Outline), ("pageSetUpPr", PageSetupProperties),
    )  # fmt: skip
    codeName: str | None
    enableFormatConditionsCalculation: bool | None
    filterMode: bool | None
    published: bool | None
    syncHorizontal: bool | None
    syncRef: str | None
    syncVertical: bool | None
    transitionEvaluation: bool | None
    transitionEntry: bool | None
    outlinePr: Outline | None
    pageSetUpPr: PageSetupProperties | None
    _tab: _TabColor | None = None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes and children by position or name."""
        tab = kw.pop("tabColor", None)
        Element.__init__(self, *args, **kw)
        if self.outlinePr is None:
            self.outlinePr = Outline(summaryBelow=True, summaryRight=True)
        if self.pageSetUpPr is None:
            self.pageSetUpPr = PageSetupProperties()
        if tab is not None:
            self.tabColor = tab

    @property
    def tabColor(self) -> _TabColor | None:
        """The colour of the sheet's tab."""
        return self._tab

    @tabColor.setter
    def tabColor(self, value: object) -> None:
        if value is not None and not isinstance(value, _TabColor):
            rgb = str(getattr(value, "rgb", value))
            value = _TabColor(rgb="00" + rgb if len(rgb) == 6 else rgb)
        self._tab = value
