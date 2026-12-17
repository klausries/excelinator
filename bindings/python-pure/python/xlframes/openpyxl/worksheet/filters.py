# SPDX-License-Identifier: MIT OR Apache-2.0
"""Autofilter with its criteria and sort state (`ws.auto_filter`), as openpyxl's `worksheet.filters`.

Value lists, custom comparisons, top 10, dynamic (date and average) filters, colour and icon
filters, sort conditions. Attributes and children the classes do not know are kept as read.
"""

from __future__ import annotations

import datetime as dt
import re
from collections.abc import Iterable
from typing import ClassVar, cast

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind, esc
from xlframes.openpyxl.utils.cell import absolute_coordinate

__all__ = [
    "AutoFilter", "BlankFilter", "ColorFilter", "CustomFilter", "CustomFilters", "DateGroupItem", "DynamicFilter",
    "FilterColumn", "Filters", "IconFilter", "NumberFilter", "SortCondition", "SortState", "StringFilter", "Top10",
]  # fmt: skip

_ICON_SETS = (
    "3Arrows", "3ArrowsGray", "3Flags", "3TrafficLights1", "3TrafficLights2", "3Signs", "3Symbols", "3Symbols2",
    "4Arrows", "4ArrowsGray", "4RedToBlack", "4Rating", "4TrafficLights", "5Arrows", "5ArrowsGray", "5Rating",
    "5Quarters",
)  # fmt: skip


def _check(value: object, allowed: tuple[str, ...], *, none_ok: bool = True) -> None:
    if value is None and none_ok:
        return
    if value not in allowed:
        raise ValueError(f"Value must be one of {set(allowed)}")


def _raw(obj: object, name: str) -> object:
    """An attribute as stored, whatever its declared type."""
    return getattr(obj, name)


class SortCondition(Element):
    """A column or row to sort by."""

    tagname = "sortCondition"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("ref", str, None), ("descending", bool, None), ("sortBy", str, None), ("customList", str, None),
        ("dxfId", int, None), ("iconSet", str, None), ("iconId", int, None),
    )  # fmt: skip
    ref: str | None
    descending: bool | None
    sortBy: str | None
    customList: str | None
    dxfId: int | None
    iconSet: str | None
    iconId: int | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name."""
        Element.__init__(self, *args, **kw)
        _check(self.sortBy, ("value", "cellColor", "fontColor"))
        _check(self.iconSet, _ICON_SETS)


class SortState(Element):
    """How the range is sorted."""

    tagname = "sortState"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("columnSort", bool, None), ("caseSensitive", bool, None), ("sortMethod", str, None), ("ref", str, None),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (("sortCondition", SortCondition),)
    _lists: ClassVar[tuple[str, ...]] = ("sortCondition",)
    columnSort: bool | None
    caseSensitive: bool | None
    sortMethod: str | None
    ref: str | None
    sortCondition: list[SortCondition]

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes and conditions by position or name."""
        kw.pop("extLst", None)
        Element.__init__(self, *args, **kw)
        _check(self.sortMethod, ("stroke", "pinYin"))
        self.sortCondition = list(cast("Iterable[SortCondition] | None", _raw(self, "sortCondition")) or [])

    def __bool__(self) -> bool:
        """Whether it has a range."""
        return self.ref is not None

    @override
    def _loaded(self) -> None:
        self.sortCondition = self.sortCondition or []


class IconFilter(Element):
    """Rows whose cell shows an icon."""

    tagname = "iconFilter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("iconSet", str, None), ("iconId", int, None))
    iconSet: str | None
    iconId: int | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name; `iconSet` is required."""
        Element.__init__(self, *args, **kw)
        _check(self.iconSet, _ICON_SETS, none_ok=False)


class ColorFilter(Element):
    """Rows whose cell or font has a colour."""

    tagname = "colorFilter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("dxfId", int, None), ("cellColor", bool, None))
    dxfId: int | None
    cellColor: bool | None


class DynamicFilter(Element):
    """A filter on dates relative to today or on the average."""

    tagname = "dynamicFilter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("type", str, None), ("val", float, None), ("valIso", str, None), ("maxVal", float, None),
        ("maxValIso", str, None),
    )  # fmt: skip
    type: str | None
    val: float | None
    valIso: str | None
    maxVal: float | None
    maxValIso: str | None

    _TYPES: ClassVar[tuple[str, ...]] = (
        "null", "aboveAverage", "belowAverage", "tomorrow", "today", "yesterday", "nextWeek", "thisWeek", "lastWeek",
        "nextMonth", "thisMonth", "lastMonth", "nextQuarter", "thisQuarter", "lastQuarter", "nextYear", "thisYear",
        "lastYear", "yearToDate", "Q1", "Q2", "Q3", "Q4", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9",
        "M10", "M11", "M12",
    )  # fmt: skip

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name; dates for `valIso` and `maxValIso` become ISO text."""
        Element.__init__(self, *args, **kw)
        _check(self.type, self._TYPES, none_ok=False)
        for name in ("valIso", "maxValIso"):
            value = _raw(self, name)
            if isinstance(value, (dt.date, dt.time)):
                setattr(self, name, value.isoformat())


class CustomFilter(Element):
    """A comparison of the cell with a value."""

    tagname = "customFilter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("operator", str, "equal"), ("val", str, None))
    _OPERATORS: ClassVar[tuple[str, ...]] = (
        "equal", "lessThan", "lessThanOrEqual", "notEqual", "greaterThanOrEqual", "greaterThan",
    )  # fmt: skip
    operator: str | None
    val: str | float | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name; the value is kept as text."""
        Element.__init__(self, *args, **kw)
        _check(self.operator, self._OPERATORS, none_ok=False)
        if self.val is not None:
            self.val = str(self.val)

    def _get_subtype(self) -> type[CustomFilter]:
        if self.val == " ":
            return BlankFilter
        if self.val is None:
            return StringFilter
        try:
            float(self.val)
        except ValueError:
            return StringFilter
        return NumberFilter

    def convert(self) -> CustomFilter:
        """The more specific filter this one is: blank, number or text."""
        kind = self._get_subtype()
        if kind is BlankFilter:
            return BlankFilter()
        if kind is NumberFilter:
            return NumberFilter(self.operator or "equal", float(cast("str | float", self.val)))
        if not isinstance(self.val, str):
            raise TypeError(f"expected string or bytes-like object, got {type(self.val).__name__!r}")
        operator, term = _guess_operator(self.val)
        return StringFilter(operator, term, exclude=self.operator == "notEqual")


class BlankFilter(CustomFilter):
    """Excludes blanks: `notEqual " "`."""

    def __init__(self, **kw: object) -> None:
        """A filter that hides blank cells."""
        del kw
        CustomFilter.__init__(self, operator="notEqual", val=" ")


def _unescape(value: str) -> str:
    return re.sub(r"~(?P<op>[~*?])", r"\g<op>", value)


def _guess_operator(value: str) -> tuple[str, str]:
    value = _unescape(value)
    d: dict[str, str | None] = {"wildcard": "", "term": value}
    for pattern in (
        r"^(?P<contains>\*)(?P<term>[^\*\?]*)\*$",
        r"^(?P<term>[^\*\?]*)(?P<startswith>\*)$",
        r"^(?P<endswith>\*)(?P<term>[^\*\?]*$)",
    ):
        m = re.match(pattern, value)
        if m:
            d = m.groupdict()
    term = d.pop("term") or ""
    return next(iter(d)), term


def _num_text(value: float) -> str:
    return str(int(value)) if value == int(value) and abs(value) < 1e15 else repr(value)


class NumberFilter(CustomFilter):
    """A comparison with a number."""

    def __init__(self, operator: str = "equal", val: float | int | None = None) -> None:  # noqa: PYI041 - beartype takes no int for float
        """Compare with `val`."""
        CustomFilter.__init__(self, operator=operator)
        self.val = None if val is None else float(val)

    @override
    def _attr_xml(self) -> str:
        if not isinstance(self.val, float):
            raise TypeError("int() argument must be a string, a bytes-like object or a real number, not 'NoneType'")
        return f' operator="{self.operator}" val="{_num_text(self.val)}"'


class StringFilter(CustomFilter):
    """A text condition.

    `contains`, `startswith`, `endswith` (wildcards in the term are escaped) or `wildcard`;
    `exclude` turns it around.
    """

    _FORMAT: ClassVar[dict[str, str]] = {
        "contains": "*{0}*",
        "startswith": "{0}*",
        "endswith": "*{0}",
        "wildcard": "{0}",
    }
    exclude: bool

    def __init__(self, operator: str = "contains", val: str | None = None, exclude: bool = False) -> None:
        """A condition on text `val`."""
        if operator not in self._FORMAT:
            raise ValueError("Value must be one of {'contains', 'startswith', 'endswith', 'wildcard'}")
        Element.__init__(self)
        self.operator, self.val, self.exclude = operator, val, bool(exclude)

    def _escape(self) -> str:
        val = self.val
        if not isinstance(val, str):
            raise TypeError(f"expected string or bytes-like object, got {type(val).__name__!r}")
        return val if self.operator == "wildcard" else re.sub(r"~|\*|\?", r"~\g<0>", val)

    _unescape = staticmethod(_unescape)

    _guess_operator = staticmethod(_guess_operator)

    @override
    def _xml(self, tag: str | None = None) -> str:
        value = self._FORMAT[self.operator or "contains"].format(self._escape())
        return CustomFilter("notEqual" if self.exclude else "equal", value)._xml(tag)


class CustomFilters(Element):
    """One or two comparisons, joined by `and` (`_and`) or or."""

    tagname = "customFilters"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("_and", bool, None),)
    _xml_names: ClassVar[dict[str, str]] = {"_and": "and"}
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (("customFilter", CustomFilter),)
    _lists: ClassVar[tuple[str, ...]] = ("customFilter",)
    _and: bool | None
    customFilter: list[CustomFilter]

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes and comparisons by position or name."""
        Element.__init__(self, *args, **kw)
        self.customFilter = list(cast("Iterable[CustomFilter] | None", _raw(self, "customFilter")) or [])

    @override
    def _loaded(self) -> None:
        self.customFilter = self.customFilter or []


class Top10(Element):
    """The top or bottom items or percent."""

    tagname = "top10"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("top", bool, None), ("percent", bool, None), ("val", float, None), ("filterVal", float, None),
    )  # fmt: skip
    top: bool | None
    percent: bool | None
    val: float | None
    filterVal: float | None


class DateGroupItem(Element):
    """A year, month, day, ... of dates to show."""

    tagname = "dateGroupItem"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("year", int, None), ("month", int, None), ("day", int, None), ("hour", int, None), ("minute", int, None),
        ("second", int, None), ("dateTimeGrouping", str, None),
    )  # fmt: skip
    year: int | None
    month: int | None
    day: int | None
    hour: int | None
    minute: int | None
    second: int | None
    dateTimeGrouping: str | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name; `dateTimeGrouping` is required."""
        Element.__init__(self, *args, **kw)
        _check(self.dateTimeGrouping, ("year", "month", "day", "hour", "minute", "second"), none_ok=False)


class _FilterValue(Element):
    tagname = "filter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("val", str, None),)
    val: str | None


class Filters(Element):
    """Values to show (`filter`, plain strings), whether blanks show, date groups."""

    tagname = "filters"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("blank", bool, None), ("calendarType", str, None))
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (
        ("filter", _FilterValue), ("dateGroupItem", DateGroupItem),
    )  # fmt: skip
    _lists: ClassVar[tuple[str, ...]] = ("filter", "dateGroupItem")
    blank: bool | None
    calendarType: str | None
    filter: list[str | None]
    dateGroupItem: list[DateGroupItem]

    def __init__(
        self,
        blank: bool | None = None,
        calendarType: str | None = None,
        filter: Iterable[object] = (),
        dateGroupItem: Iterable[DateGroupItem] = (),
    ) -> None:
        """The values to show (as text), blanks, date groups."""
        Element.__init__(self, blank=blank, calendarType=calendarType)
        self.filter = [str(v) for v in filter]
        self.dateGroupItem = list(dateGroupItem)

    @override
    def _loaded(self) -> None:
        read = cast("list[_FilterValue] | None", _raw(self, "filter"))
        self.filter = [f.val for f in (read or [])]
        self.dateGroupItem = self.dateGroupItem or []

    @override
    def _inner_xml(self) -> str:
        return (
            "".join(f'<filter val="{esc(v)}"/>' for v in self.filter)
            + "".join(d._xml() for d in self.dateGroupItem)
            + "".join(self._other_children)
        )


class FilterColumn(Element):
    """The criteria of one column of the range (`colId` counts from 0, alias `col_id`)."""

    tagname = "filterColumn"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("colId", int, None), ("hiddenButton", bool, False), ("showButton", bool, True),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (
        ("filters", Filters), ("top10", Top10), ("customFilters", CustomFilters), ("dynamicFilter", DynamicFilter),
        ("colorFilter", ColorFilter), ("iconFilter", IconFilter),
    )  # fmt: skip
    colId: int | None
    hiddenButton: bool | None
    showButton: bool | None
    filters: Filters | None
    top10: Top10 | None
    customFilters: CustomFilters | None
    dynamicFilter: DynamicFilter | None
    colorFilter: ColorFilter | None
    iconFilter: IconFilter | None

    def __init__(
        self,
        colId: int | None = None,
        hiddenButton: bool = False,
        showButton: bool = True,
        filters: Filters | None = None,
        top10: Top10 | None = None,
        customFilters: CustomFilters | None = None,
        dynamicFilter: DynamicFilter | None = None,
        colorFilter: ColorFilter | None = None,
        iconFilter: IconFilter | None = None,
        extLst: object = None,
        blank: bool | None = None,
        vals: Iterable[str | None] | None = None,
        col_id: int | None = None,
    ) -> None:
        """The column and its criteria; `blank` and `vals` go into `filters`."""
        del extLst
        Element.__init__(
            self,
            colId=colId if colId is not None else col_id,
            hiddenButton=hiddenButton,
            showButton=showButton,
            filters=filters,
            top10=top10,
            customFilters=customFilters,
            dynamicFilter=dynamicFilter,
            colorFilter=colorFilter,
            iconFilter=iconFilter,
        )
        if blank is not None and self.filters:
            self.filters.blank = blank
        if vals is not None and self.filters:
            self.filters.filter = list(vals)

    @property
    def col_id(self) -> int | None:
        """The column, from 0."""
        return self.colId

    @col_id.setter
    def col_id(self, value: int | None) -> None:
        self.colId = value


class AutoFilter(Element):
    """The filtered range (`ref`), the criteria per column and the sort state."""

    tagname = "autoFilter"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("ref", str, None),)
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (
        ("filterColumn", FilterColumn), ("sortState", SortState),
    )  # fmt: skip
    _lists: ClassVar[tuple[str, ...]] = ("filterColumn",)
    ref: str | None
    filterColumn: list[FilterColumn]
    sortState: SortState | None

    def __init__(
        self,
        ref: str | None = None,
        filterColumn: Iterable[FilterColumn] = (),
        sortState: SortState | None = None,
        extLst: object = None,
    ) -> None:
        """The range, the column criteria and the sort state."""
        del extLst
        Element.__init__(self, ref=ref, sortState=sortState)
        self.filterColumn = list(filterColumn)

    @override
    def _loaded(self) -> None:
        self.filterColumn = self.filterColumn or []

    def __bool__(self) -> bool:
        """Whether there is a range."""
        return self.ref is not None

    @override
    def __str__(self) -> str:
        """The range with `$`."""
        if self.ref is None:
            raise TypeError("expected string or bytes-like object, got 'NoneType'")
        return absolute_coordinate(self.ref)

    @override
    def _xml(self, tag: str | None = None) -> str:
        return Element._xml(self, tag) if self.ref is not None else ""

    def add_filter_column(self, col_id: int, vals: Iterable[object], blank: bool = False) -> None:
        """Show only rows whose cell in column `col_id` (from 0) has one of `vals`."""
        self.filterColumn.append(FilterColumn(colId=col_id, filters=Filters(blank=blank, filter=vals)))

    def add_sort_condition(self, ref: str, descending: bool = False) -> None:
        """Sort by the cells of `ref` (such as `B2:B15`)."""
        cond = SortCondition(ref, descending)
        if self.sortState is None:
            self.sortState = SortState(ref=self.ref)
        self.sortState.sortCondition.append(cond)
