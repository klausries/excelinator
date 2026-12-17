# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (The facade's classes share their private state, as those of xlcells do.)
"""Conditional formatting rules.

Cell comparisons, formulas, colour scales, data bars, icon sets and the other rule types of
`<cfRule>`. Behaves like openpyxl's `formatting.rule` (same classes, constructors and helper
functions). A rule read from a file and left unchanged is written as it was read.
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from collections.abc import Iterable, Mapping
from typing import ClassVar, Protocol, SupportsFloat, SupportsIndex, runtime_checkable

from typing_extensions import override

from xlframes.openpyxl._styles import Border, Color, Fill, Font, _esc, _local, _num

__all__ = [
    "CellIsRule", "ColorScale", "ColorScaleRule", "DataBar", "DataBarRule", "FormatObject", "FormulaRule", "IconSet",
    "IconSetRule", "Rule", "RuleType",
]  # fmt: skip

_COORD = re.compile(r"^\$?[A-Z]{1,3}\$?[0-9]+$")
_OPERATORS = {
    ">": "greaterThan", ">=": "greaterThanOrEqual", "<": "lessThan", "<=": "lessThanOrEqual", "=": "equal",
    "==": "equal", "!=": "notEqual",
}  # fmt: skip
_ICON_SETS = (
    "3Arrows", "3ArrowsGray", "3Flags", "3TrafficLights1", "3TrafficLights2", "3Signs", "3Symbols", "3Symbols2",
    "4Arrows", "4ArrowsGray", "4RedToBlack", "4Rating", "4TrafficLights", "5Arrows", "5ArrowsGray", "5Rating",
    "5Quarters",
)  # fmt: skip
_RULE_TYPES = (
    "expression", "cellIs", "colorScale", "dataBar", "iconSet", "top10", "uniqueValues", "duplicateValues",
    "containsText", "notContainsText", "beginsWith", "endsWith", "containsBlanks", "notContainsBlanks",
    "containsErrors", "notContainsErrors", "timePeriod", "aboveAverage",
)  # fmt: skip
_CFVO_TYPES = ("num", "percent", "max", "min", "formula", "percentile")


@runtime_checkable
class Dxf(Protocol):
    """The format a rule applies (a `DifferentialStyle`), as far as a rule needs it."""

    def _xml(self) -> str: ...


#: A number a script gives (beartype tells int from float).
Real = int | float
#: What the writer takes for a rule: (attributes, inner XML, differential format XML).
RuleSpec = tuple[list[tuple[str, str]], str, str | None]


def _bool(value: object) -> str:
    return "1" if value else "0"


def _flag(attrs: Mapping[str, str], key: str) -> bool | None:
    return None if key not in attrs else attrs[key] in {"1", "true"}


def _int(attrs: Mapping[str, str], key: str) -> int | None:
    try:
        return int(attrs[key])
    except (KeyError, ValueError):
        return None


def _float(value: object) -> float:
    if isinstance(value, (str, bytes, SupportsFloat, SupportsIndex)):
        return float(value)
    raise TypeError(f"float() argument must be a string or a real number, not '{type(value).__name__}'")


def _color(value: object) -> Color | None:
    if value is None or isinstance(value, Color):
        return value
    return Color(value)


def _required_color(value: object) -> Color:
    c = _color(value)
    if c is None:
        raise TypeError("a colour scale needs colours")
    return c


class _Object:
    _fields: ClassVar[tuple[str, ...]] = ()

    def _values(self) -> tuple[object, ...]:
        return tuple(getattr(self, f) for f in self._fields)

    @override
    def __eq__(self, other: object) -> bool:
        return isinstance(other, _Object) and type(other) is type(self) and self._values() == other._values()

    @override
    def __ne__(self, other: object) -> bool:
        return not self == other

    @override
    def __hash__(self) -> int:
        return hash(tuple(repr(v) for v in self._values()))

    @override
    def __repr__(self) -> str:
        fields = ", ".join(f"{f}={v!r}" for f, v in zip(self._fields, self._values(), strict=True))
        return f"{type(self).__name__}({fields})"


class FormatObject(_Object):
    """A threshold (`<cfvo>`).

    Its type (num, percent, max, min, formula, percentile), value and whether it counts as
    greater-or-equal.
    """

    tagname = "cfvo"
    _fields = ("type", "val", "gte")

    def __init__(
        self,
        type: str | None,
        val: object = None,
        gte: bool | None = None,
        extLst: object = None,
    ) -> None:
        """A threshold of a type with its value."""
        del extLst  # openpyxl's argument, not kept
        if type not in _CFVO_TYPES:
            raise ValueError("Value must be one of {'num', 'percent', 'max', 'min', 'formula', 'percentile'}")
        self.type: str | None = type
        self.gte = gte
        self.val = val

    @property
    def val(self) -> object:
        """The value: a number unless the type is formula or the value a cell reference."""
        return self._val

    @val.setter
    def val(self, value: object) -> None:
        # As openpyxl: a number unless the type is formula or the value a cell reference.
        if value is None or self.type == "formula" or (isinstance(value, str) and _COORD.match(value)):
            self._val: object = value
        else:
            self._val = _float(value)

    def _xml(self) -> str:
        x = f'<cfvo type="{self.type}"'
        if self.val is not None:
            x += f' val="{_esc(_num(self.val) if isinstance(self.val, float) else self.val)}"'
        if self.gte is not None:
            x += f' gte="{_bool(self.gte)}"'
        return x + "/>"

    @classmethod
    def _from(cls, el: ET.Element) -> FormatObject:
        a = el.attrib
        obj = cls.__new__(cls)
        obj.type, obj.gte = a.get("type"), _flag(a, "gte")
        val = a.get("val")
        try:
            obj._val = val if val is None or obj.type == "formula" or _COORD.match(val) else float(val)
        except ValueError:
            obj._val = val
        return obj


class RuleType(_Object):
    """The base of the parts of a rule that have their own element."""


class IconSet(RuleType):
    """Icons by thresholds (`<iconSet>`)."""

    tagname = "iconSet"
    _fields = ("iconSet", "showValue", "percent", "reverse", "cfvo")

    def __init__(
        self,
        iconSet: str | None = None,
        showValue: bool | None = None,
        percent: bool | None = None,
        reverse: bool | None = None,
        cfvo: Iterable[FormatObject] | None = None,
    ) -> None:
        """An icon set, by name, with its thresholds."""
        if iconSet is not None and iconSet not in _ICON_SETS:
            raise ValueError(f"Value must be one of {set(_ICON_SETS)}")
        self.iconSet, self.showValue, self.percent, self.reverse = iconSet, showValue, percent, reverse
        self.cfvo = list(cfvo or [])

    def _xml(self) -> str:
        x = "<iconSet"
        if self.iconSet is not None:
            x += f' iconSet="{self.iconSet}"'
        for key, value in (("showValue", self.showValue), ("percent", self.percent), ("reverse", self.reverse)):
            if value is not None:
                x += f' {key}="{_bool(value)}"'
        return x + ">" + "".join(c._xml() for c in self.cfvo) + "</iconSet>"

    @classmethod
    def _from(cls, el: ET.Element) -> IconSet:
        a = el.attrib
        obj = cls.__new__(cls)
        obj.iconSet = a.get("iconSet")
        obj.showValue, obj.percent, obj.reverse = _flag(a, "showValue"), _flag(a, "percent"), _flag(a, "reverse")
        obj.cfvo = [FormatObject._from(c) for c in el if _local(c.tag) == "cfvo"]
        return obj


class DataBar(RuleType):
    """A bar in the cell, its length by thresholds (`<dataBar>`)."""

    tagname = "dataBar"
    _fields = ("minLength", "maxLength", "showValue", "cfvo", "color")

    def __init__(
        self,
        minLength: Real | None = None,
        maxLength: Real | None = None,
        showValue: bool | None = None,
        cfvo: Iterable[FormatObject] | None = None,
        color: object = None,
    ) -> None:
        """A data bar with its thresholds and colour."""
        self.minLength, self.maxLength, self.showValue = minLength, maxLength, showValue
        self.cfvo = list(cfvo or [])
        self.color = _color(color)

    def _xml(self) -> str:
        x = "<dataBar"
        for key, value in (("minLength", self.minLength), ("maxLength", self.maxLength)):
            if value is not None:
                x += f' {key}="{int(value)}"'
        if self.showValue is not None:
            x += f' showValue="{_bool(self.showValue)}"'
        x += ">" + "".join(c._xml() for c in self.cfvo)
        if self.color is not None:
            x += self.color._xml()
        return x + "</dataBar>"

    @classmethod
    def _from(cls, el: ET.Element) -> DataBar:
        a = el.attrib
        obj = cls.__new__(cls)
        obj.minLength, obj.maxLength, obj.showValue = _int(a, "minLength"), _int(a, "maxLength"), _flag(a, "showValue")
        obj.cfvo = [FormatObject._from(c) for c in el if _local(c.tag) == "cfvo"]
        colours = [Color._from(c) for c in el if _local(c.tag) == "color"]
        obj.color = colours[0] if colours else None
        return obj


class ColorScale(RuleType):
    """Colours by thresholds (`<colorScale>`)."""

    tagname = "colorScale"
    _fields = ("cfvo", "color")

    def __init__(self, cfvo: Iterable[FormatObject] | None = None, color: Iterable[object] | None = None) -> None:
        """A colour scale with its thresholds and colours."""
        self.cfvo = list(cfvo or [])
        self.color = [_required_color(c) for c in (color or [])]

    def _xml(self) -> str:
        return (
            "<colorScale>"
            + "".join(c._xml() for c in self.cfvo)
            + "".join(c._xml() for c in self.color)
            + "</colorScale>"
        )

    @classmethod
    def _from(cls, el: ET.Element) -> ColorScale:
        obj = cls.__new__(cls)
        obj.cfvo = [FormatObject._from(c) for c in el if _local(c.tag) == "cfvo"]
        obj.color = [Color._from(c) for c in el if _local(c.tag) == "color"]
        return obj


class Rule(_Object):
    """A conditional formatting rule (`<cfRule>`)."""

    tagname = "cfRule"
    _fields = (
        "type", "dxfId", "priority", "stopIfTrue", "aboveAverage", "percent", "bottom", "operator", "text",
        "timePeriod", "rank", "stdDev", "equalAverage", "formula", "colorScale", "dataBar", "iconSet", "dxf",
    )  # fmt: skip
    # In the order openpyxl writes them.
    _ATTRS = (
        "type", "rank", "priority", "equalAverage", "operator", "aboveAverage", "stdDev", "stopIfTrue", "timePeriod",
        "text", "percent", "bottom",
    )  # fmt: skip

    def __init__(
        self,
        type: str | None,
        dxfId: int | None = None,
        priority: int | None = 0,
        stopIfTrue: bool | None = None,
        aboveAverage: bool | None = None,
        percent: bool | None = None,
        bottom: bool | None = None,
        operator: str | None = None,
        text: str | None = None,
        timePeriod: str | None = None,
        rank: int | None = None,
        stdDev: int | None = None,
        equalAverage: bool | None = None,
        formula: Iterable[str] | None = (),
        colorScale: ColorScale | None = None,
        dataBar: DataBar | None = None,
        iconSet: IconSet | None = None,
        extLst: object = None,
        dxf: Dxf | None = None,
    ) -> None:
        """A rule of a type, with what that type needs."""
        del extLst  # openpyxl's argument, not kept
        if type not in _RULE_TYPES:
            raise ValueError(f"Value must be one of {set(_RULE_TYPES)}")
        self.type: str | None = type
        self.dxfId, self.priority, self.stopIfTrue = dxfId, priority, stopIfTrue
        self.aboveAverage, self.percent, self.bottom = aboveAverage, percent, bottom
        self.operator, self.text = operator, text
        self.timePeriod, self.rank, self.stdDev, self.equalAverage = timePeriod, rank, stdDev, equalAverage
        self.formula: list[str] = list(formula or ())
        self.colorScale, self.dataBar, self.iconSet, self.dxf = colorScale, dataBar, iconSet, dxf
        self._extra: list[tuple[str, str]] = []  # attributes this module does not know, kept as read
        self._loaded: tuple[RuleSpec, RuleSpec] | None = None

    def _content(self) -> str:
        x = "".join(f"<formula>{_esc(f)}</formula>" for f in self.formula)
        for part in (self.colorScale, self.dataBar, self.iconSet):
            if part is not None:
                x += part._xml()
        return x

    def _attrs(self) -> list[tuple[str, str]]:
        out: list[tuple[str, str]] = []
        for key in self._ATTRS:
            v: object = getattr(self, key)
            if v is None:
                continue
            out.append((key, _bool(v) if isinstance(v, bool) else str(v)))
        return out + self._extra

    def _spec(self) -> RuleSpec:
        """(attributes, inner XML, differential format XML) for the writer."""
        spec = (self._attrs(), self._content(), self.dxf._xml() if self.dxf is not None else None)
        if self._loaded is not None and self._loaded[0] == spec:
            return self._loaded[1]  # unchanged: as read, with what this module does not model
        return spec

    @classmethod
    def _load(cls, attrs: list[tuple[str, str]], inner: str, dxf: str | None) -> Rule:
        from xlframes.openpyxl._objects import DifferentialStyle  # noqa: PLC0415 - the core imports this module

        a = dict(attrs)
        rule = cls.__new__(cls)
        rule.type, rule.operator, rule.text, rule.timePeriod = (
            a.get("type"), a.get("operator"), a.get("text"), a.get("timePeriod")
        )  # fmt: skip
        rule.priority, rule.rank, rule.stdDev, rule.dxfId = (
            _int(a, "priority"),
            _int(a, "rank"),
            _int(a, "stdDev"),
            None,
        )
        rule.stopIfTrue, rule.aboveAverage, rule.percent = (
            _flag(a, "stopIfTrue"),
            _flag(a, "aboveAverage"),
            _flag(a, "percent"),
        )
        rule.bottom, rule.equalAverage = _flag(a, "bottom"), _flag(a, "equalAverage")
        root = ET.fromstring(  # noqa: S314 - XML the reader of xlframes took out of a file it parsed
            f'<cfRule xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">{inner}</cfRule>'
        )
        rule.formula, rule.colorScale, rule.dataBar, rule.iconSet = [], None, None, None
        for child in root:
            name = _local(child.tag)
            if name == "formula":
                rule.formula.append(child.text or "")
            elif name == "colorScale":
                rule.colorScale = ColorScale._from(child)
            elif name == "dataBar":
                rule.dataBar = DataBar._from(child)
            elif name == "iconSet":
                rule.iconSet = IconSet._from(child)
        rule.dxf = DifferentialStyle._load(dxf) if dxf is not None else None
        rule._extra = [(k, v) for k, v in attrs if k not in cls._ATTRS]
        rule._loaded = None
        now = (rule._attrs(), rule._content(), rule.dxf._xml() if rule.dxf is not None else None)
        rule._loaded = (now, (list(attrs), inner, dxf))
        return rule


def ColorScaleRule(
    start_type: str | None = None,
    start_value: object = None,
    start_color: object = None,
    mid_type: str | None = None,
    mid_value: object = None,
    mid_color: object = None,
    end_type: str | None = None,
    end_value: object = None,
    end_color: object = None,
) -> Rule:
    """A rule colouring cells on a scale of two or three colours."""
    formats: list[FormatObject] = []
    if start_type is not None:
        formats.append(FormatObject(type=start_type, val=start_value))
    if mid_type is not None:
        formats.append(FormatObject(type=mid_type, val=mid_value))
    if end_type is not None:
        formats.append(FormatObject(type=end_type, val=end_value))
    colors = [v for v in (start_color, mid_color, end_color) if v is not None]
    return Rule(type="colorScale", colorScale=ColorScale(cfvo=formats, color=colors))


def FormulaRule(
    formula: Iterable[str] | None = None,
    stopIfTrue: bool | None = None,
    font: Font | None = None,
    border: Border | None = None,
    fill: Fill | None = None,
) -> Rule:
    """A rule formatting cells where a formula is true."""
    from xlframes.openpyxl._objects import DifferentialStyle  # noqa: PLC0415 - the core imports this module

    rule = Rule(type="expression", formula=formula, stopIfTrue=stopIfTrue)
    rule.dxf = DifferentialStyle(font=font, border=border, fill=fill)
    return rule


def CellIsRule(
    operator: str | None = None,
    formula: Iterable[str] | None = None,
    stopIfTrue: bool | None = None,
    font: Font | None = None,
    border: Border | None = None,
    fill: Fill | None = None,
) -> Rule:
    """A rule formatting cells whose value compares to formulas (`">"`, `"between"`, ...)."""
    from xlframes.openpyxl._objects import DifferentialStyle  # noqa: PLC0415 - the core imports this module

    op = _OPERATORS.get(operator, operator) if operator is not None else None
    rule = Rule(type="cellIs", operator=op, formula=formula, stopIfTrue=stopIfTrue)
    rule.dxf = DifferentialStyle(font=font, border=border, fill=fill)
    return rule


def IconSetRule(
    icon_style: str | None = None,
    type: str | None = None,
    values: Iterable[object] | None = None,
    showValue: bool | None = None,
    percent: bool | None = None,
    reverse: bool | None = None,
) -> Rule:
    """A rule showing icons by thresholds of one type."""
    if values is None:
        raise TypeError("'NoneType' object is not iterable")
    cfvo = [FormatObject(type, val) for val in values]
    icons = IconSet(iconSet=icon_style, cfvo=cfvo, showValue=showValue, percent=percent, reverse=reverse)
    return Rule(type="iconSet", iconSet=icons)


def DataBarRule(
    start_type: str | None = None,
    start_value: object = None,
    end_type: str | None = None,
    end_value: object = None,
    color: object = None,
    showValue: bool | None = None,
    minLength: Real | None = None,
    maxLength: Real | None = None,
) -> Rule:
    """A rule drawing data bars."""
    data_bar = DataBar(
        cfvo=[FormatObject(start_type, start_value), FormatObject(end_type, end_value)],
        color=color,
        showValue=showValue,
        minLength=minLength,
        maxLength=maxLength,
    )
    return Rule(type="dataBar", dataBar=data_bar)
