# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (The facade's classes share their private state, as those of xlcells do.)
"""Custom document properties (`wb.custom_doc_props`, docProps/custom.xml).

Named values of type text, whole number, number, date, yes/no or link, as openpyxl's
`packaging.custom`.
"""

from __future__ import annotations

import datetime as dt
import warnings
import xml.etree.ElementTree as ET
from collections.abc import Iterator
from typing import ClassVar, SupportsFloat, SupportsIndex, SupportsInt

from typing_extensions import override

from xlframes.openpyxl._serial import esc

from .core import _parse_date

__all__ = [
    "BoolProperty", "CustomPropertyList", "DateTimeProperty", "FloatProperty", "IntProperty", "LinkProperty",
    "StringProperty",
]  # fmt: skip

NS = "http://schemas.openxmlformats.org/officeDocument/2006/custom-properties"
VT = "http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"
FMTID = "{D5CDD505-2E9C-101B-9397-08002B2CF9AE}"


class _TypedProperty:
    _kind: ClassVar[str] = ""

    def __init__(self, name: object, value: object) -> None:
        if not isinstance(name, str):
            raise TypeError("expected <class 'str'>")
        self.name = name
        self.value = self._check(value)

    @staticmethod
    def _check(value: object) -> object:
        return value

    @override
    def __eq__(self, other: object) -> bool:
        return isinstance(other, _TypedProperty) and self.name == other.name and self.value == other.value

    __hash__ = None  # type: ignore[assignment]  # mutable: not hashable, as with __eq__ alone in xlcells

    @override
    def __repr__(self) -> str:
        return f"{type(self).__name__}, name={self.name}, value={self.value}"


class IntProperty(_TypedProperty):
    """A whole number."""

    _kind = "i4"

    @staticmethod
    @override
    def _check(value: object) -> object:
        if isinstance(value, (str, bytes, SupportsInt, SupportsIndex)):
            return int(value)
        raise TypeError(f"int() argument must be a string, a bytes-like object or a real number, not {type(value)}")


class FloatProperty(_TypedProperty):
    """A number."""

    _kind = "r8"

    @staticmethod
    @override
    def _check(value: object) -> object:
        if isinstance(value, (str, bytes, SupportsFloat, SupportsIndex)):
            return float(value)
        raise TypeError(f"float() argument must be a string or a real number, not {type(value)}")


class StringProperty(_TypedProperty):
    """A text."""

    _kind = "lpwstr"

    @staticmethod
    @override
    def _check(value: object) -> object:
        return None if value is None else str(value)


class DateTimeProperty(_TypedProperty):
    """A date and time."""

    _kind = "filetime"

    @staticmethod
    @override
    def _check(value: object) -> object:
        if not isinstance(value, dt.datetime):
            raise TypeError("expected <class 'datetime.datetime'>")
        return value


class BoolProperty(_TypedProperty):
    """Yes or no."""

    _kind = "bool"

    @staticmethod
    @override
    def _check(value: object) -> object:
        return value if isinstance(value, bool) else str(value).lower() in {"1", "true"}


class LinkProperty(_TypedProperty):
    """A value linked to a cell or name (`value` is the link target)."""

    _kind = "lpwstr"

    @staticmethod
    @override
    def _check(value: object) -> object:
        return str(value)


_BY_KIND: dict[str | None, type[_TypedProperty]] = {
    "lpwstr": StringProperty, "i4": IntProperty, "r8": FloatProperty, "filetime": DateTimeProperty,
    "bool": BoolProperty,
}  # fmt: skip


def _text(prop: _TypedProperty) -> str:
    v = prop.value
    if isinstance(prop, LinkProperty):
        return ""
    if isinstance(prop, BoolProperty):
        return "true" if v else "false"
    if isinstance(v, dt.datetime):
        return v.replace(tzinfo=None).isoformat(timespec="seconds") + "Z"
    if isinstance(prop, FloatProperty):
        return repr(v)
    return "" if v is None else str(v)


class CustomPropertyList:
    """The custom properties of a workbook, in order."""

    def __init__(self) -> None:
        """No properties."""
        self.props: list[_TypedProperty] = []

    def append(self, prop: _TypedProperty) -> None:
        """Add a property; its name must be new."""
        if prop.name in self.names:
            raise ValueError(f"Property with name {prop.name} already exists")
        self.props.append(prop)

    def __len__(self) -> int:
        """The number of properties."""
        return len(self.props)

    @property
    def names(self) -> list[str]:
        """The names of the properties."""
        return [p.name for p in self.props]

    def __getitem__(self, name: str) -> _TypedProperty:
        """The property of a name."""
        for p in self.props:
            if p.name == name:
                return p
        raise KeyError(f"Property with name {name} not found")

    def __delitem__(self, name: str) -> None:
        """Remove the property of a name."""
        for idx, p in enumerate(self.props):
            if p.name == name:
                self.props.pop(idx)
                return
        raise KeyError(f"Property with name {name} not found")

    def __iter__(self) -> Iterator[_TypedProperty]:
        """The properties."""
        return iter(self.props)

    @override
    def __repr__(self) -> str:
        """`CustomPropertyList containing [...]`."""
        return f"{type(self).__name__} containing {self.props}"

    @override
    def __eq__(self, other: object) -> bool:
        """The same properties."""
        return isinstance(other, CustomPropertyList) and self.props == other.props

    __hash__ = None  # type: ignore[assignment]  # mutable: not hashable, as with __eq__ alone in xlcells

    def _xml(self) -> str:
        x = [f'<Properties xmlns="{NS}" xmlns:vt="{VT}">']
        for pid, p in enumerate(self.props, 2):
            link = f' linkTarget="{esc(p.value)}"' if isinstance(p, LinkProperty) else ""
            x.append(
                f'<property fmtid="{FMTID}" pid="{pid}" name="{esc(p.name)}"{link}>'
                f"<vt:{p._kind}>{esc(_text(p), quote=False)}</vt:{p._kind}></property>"
            )
        x.append("</Properties>")
        return "".join(x)

    @classmethod
    def _from_xml(cls, xml: str) -> CustomPropertyList:
        out = cls()
        for node in ET.fromstring(xml):  # noqa: S314 - a part of a file the reader of xlframes read
            if node.tag != f"{{{NS}}}property":
                continue
            name = node.attrib.get("name")
            link = node.attrib.get("linkTarget")
            if link is not None:
                out.props.append(LinkProperty(name, link))
                continue
            child = next(iter(node), None)
            kind = child.tag.rsplit("}", 1)[-1] if child is not None else None
            typ = _BY_KIND.get(kind)
            if typ is None or child is None:
                warnings.warn(f"Unknown type for {name}", stacklevel=2)
                continue
            text = child.text
            value = _parse_date(text or "") if typ is DateTimeProperty else text
            out.props.append(typ(name, value))
        return out
