# SPDX-License-Identifier: MIT OR Apache-2.0
"""Page margins, print options and page setup of a worksheet.

`ws.page_margins`, `ws.print_options`, `ws.page_setup`.
"""

from __future__ import annotations

from typing import ClassVar, Protocol, cast

from xlframes.openpyxl._serial import Element, Kind

from .properties import PageSetupProperties, WorksheetProperties

__all__ = ["PageMargins", "PrintOptions", "PrintPageSetup"]


class _Sheet(Protocol):
    sheet_properties: WorksheetProperties


class PageMargins(Element):
    """Margins in inches; the defaults are openpyxl's."""

    tagname = "pageMargins"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("left", float, 0.75), ("right", float, 0.75), ("top", float, 1.0), ("bottom", float, 1.0),
        ("header", float, 0.5), ("footer", float, 0.5),
    )  # fmt: skip
    left: float | None
    right: float | None
    top: float | None
    bottom: float | None
    header: float | None
    footer: float | None


class PrintOptions(Element):
    """What is printed besides the cells: centring, headings, grid lines."""

    tagname = "printOptions"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("horizontalCentered", bool, None), ("verticalCentered", bool, None), ("headings", bool, None),
        ("gridLines", bool, None), ("gridLinesSet", bool, None),
    )  # fmt: skip
    horizontalCentered: bool | None
    verticalCentered: bool | None
    headings: bool | None
    gridLines: bool | None
    gridLinesSet: bool | None


class PrintPageSetup(Element):
    """Paper, orientation, scaling; `fitToPage` and `autoPageBreaks` live in the sheet's properties."""

    tagname = "pageSetup"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("orientation", str, None), ("paperSize", int, None), ("scale", int, None), ("fitToHeight", int, None),
        ("fitToWidth", int, None), ("firstPageNumber", int, None), ("useFirstPageNumber", bool, None),
        ("paperHeight", str, None), ("paperWidth", str, None), ("pageOrder", str, None),
        ("usePrinterDefaults", bool, None), ("blackAndWhite", bool, None), ("draft", bool, None),
        ("cellComments", str, None), ("errors", str, None), ("horizontalDpi", int, None), ("verticalDpi", int, None),
        ("copies", int, None), ("id", str, None),
    )  # fmt: skip
    _xml_names: ClassVar[dict[str, str]] = {"id": "r:id"}
    orientation: str | None
    paperSize: int | None
    scale: int | None
    fitToHeight: int | None
    fitToWidth: int | None
    firstPageNumber: int | None
    useFirstPageNumber: bool | None
    paperHeight: str | None
    paperWidth: str | None
    pageOrder: str | None
    usePrinterDefaults: bool | None
    blackAndWhite: bool | None
    draft: bool | None
    cellComments: str | None
    errors: str | None
    horizontalDpi: int | None
    verticalDpi: int | None
    copies: int | None
    id: str | None
    #: The worksheet (for its properties).
    _parent: object = None

    def __init__(self, worksheet: object = None, *args: object, **kw: object) -> None:
        """The settings of `worksheet`'s page; attributes by position or name."""
        self._parent = worksheet
        Element.__init__(self, *args, **kw)

    @property
    def sheet_properties(self) -> WorksheetProperties | None:
        """The properties of the worksheet."""
        return cast("_Sheet", self._parent).sheet_properties if self._parent is not None else None

    def _setup_properties(self) -> PageSetupProperties:
        props = self.sheet_properties
        if props is None:
            raise AttributeError("'NoneType' object has no attribute 'pageSetUpPr'")
        if props.pageSetUpPr is None:
            props.pageSetUpPr = PageSetupProperties()
        return props.pageSetUpPr

    @property
    def fitToPage(self) -> bool:
        """Whether printing fits the sheet to the pages `fitToWidth` and `fitToHeight` say."""
        props = self.sheet_properties
        return bool(props is not None and props.pageSetUpPr is not None and props.pageSetUpPr.fitToPage)

    @fitToPage.setter
    def fitToPage(self, value: bool | None) -> None:
        self._setup_properties().fitToPage = value

    @property
    def autoPageBreaks(self) -> bool:
        """Whether Excel shows automatic page breaks."""
        props = self.sheet_properties
        return bool(props is not None and props.pageSetUpPr is not None and props.pageSetUpPr.autoPageBreaks)

    @autoPageBreaks.setter
    def autoPageBreaks(self, value: bool | None) -> None:
        self._setup_properties().autoPageBreaks = value
