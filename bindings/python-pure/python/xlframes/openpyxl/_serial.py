# SPDX-License-Identifier: MIT OR Apache-2.0
"""Small XML elements with declared attributes and children, as the worksheet keeps them.

Page setup, margins, protection, views, ... A class lists its attributes as (name, type,
default) and its child elements as (name, class); `type` is bool, int, float or str.
Attributes and children a class does not know are kept as they were read and written back
unchanged.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET
from collections.abc import Iterator
from typing import ClassVar, Self

from typing_extensions import override

__all__ = ["Element", "TextElement", "esc", "local", "parse_fragment"]

NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NS_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"

#: The type of an attribute.
Kind = type[bool] | type[int] | type[float] | type[str]


def esc(text: object, *, quote: bool = True) -> str:
    """Text for XML: `&`, `<`, `>` and (with `quote`) `"` escaped."""
    s = str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return s.replace('"', "&quot;") if quote else s


def local(tag: str) -> str:
    """The local name of a tag (`{ns}name` -> `name`)."""
    return tag.rsplit("}", 1)[-1]


def _attr_name(key: str) -> str | None:
    """`{ns-rel}id` -> `r:id`; other names as they are; other namespaces None."""
    if key.startswith("{"):
        ns, name = key[1:].split("}", 1)
        return "r:" + name if ns == NS_REL else None
    return key


def to_text(kind: Kind, value: object) -> str:
    """The text of an attribute's value."""
    if kind is bool:
        return "1" if value else "0"
    if kind is float:
        number = float(value if isinstance(value, (int, float)) else str(value))
        if number != int(number):
            return repr(number).rstrip("0").rstrip(".")
        return str(int(number))
    return str(value)


def from_text(kind: Kind, text: str) -> bool | int | float | str:
    """The value of an attribute's text; raises ValueError where it is not of the type."""
    if kind is bool:
        return text in {"1", "true", "True"}
    if kind is int:
        try:
            return int(text)
        except ValueError:
            return int(float(text))
    if kind is float:
        return float(text)
    return text


def parse_fragment(xml: str) -> ET.Element:
    """The element of an XML fragment as written by the reader (`r:` declared on it)."""
    return ET.fromstring(xml)  # noqa: S314 - a fragment the reader of xlframes wrote


class Element:
    """An XML element with declared attributes (`_attrs`) and children (`_children`)."""

    tagname: ClassVar[str] = ""
    #: (name, type, default) of the attributes.
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = ()
    #: (name, class) of the child elements.
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = ()
    #: The children that repeat (a list of elements).
    _lists: ClassVar[tuple[str, ...]] = ()
    #: An element holding text only.
    _text: ClassVar[bool] = False
    #: Attribute names that are written otherwise (`id` -> `r:id`).
    _xml_names: ClassVar[dict[str, str]] = {}
    #: Children whose tag differs from their name.
    _child_tags: ClassVar[dict[str, str]] = {}

    _other: dict[str, str]
    _other_children: list[str]

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes and children by position (as declared) or by name."""
        names = [a[0] for a in self._attrs] + [c[0] for c in self._children]
        if len(args) > len(names):
            raise TypeError("too many arguments")
        for name, value in zip(names, args, strict=False):
            kw.setdefault(name, value)
        for name, _kind, default in self._attrs:
            object.__setattr__(self, name, kw.pop(name, default))
        for name, _cls in self._children:
            object.__setattr__(self, name, kw.pop(name, None))
        self._other = {}
        self._other_children = []
        if kw:
            raise TypeError(f"{type(self).__name__}.__init__() got an unexpected keyword argument {next(iter(kw))!r}")

    # --- comparison -------------------------------------------------------------
    def _key(self) -> tuple[object, ...]:
        return tuple(getattr(self, a[0]) for a in self._attrs) + tuple(getattr(self, c[0]) for c in self._children)

    @override
    def __eq__(self, other: object) -> bool:
        """Equal: of the same class, with the same attributes and children."""
        return isinstance(other, Element) and type(other) is type(self) and self._key() == other._key()

    @override
    def __ne__(self, other: object) -> bool:
        """Not equal."""
        return not self == other

    __hash__: ClassVar[None]  # type: ignore[assignment]  # mutable, as in openpyxl: not hashable

    @override
    def __repr__(self) -> str:
        """The class and the attributes that are set."""
        parts = [f"{a[0]}={getattr(self, a[0])!r}" for a in self._attrs if getattr(self, a[0]) is not None]
        return f"<{type(self).__name__} {' '.join(parts)}>"

    def __iter__(self) -> Iterator[tuple[str, str]]:
        """(name, text) of the attributes that are set, as openpyxl's objects give them."""
        for name, kind, _ in self._attrs:
            value = getattr(self, name)
            if value is not None:
                yield name, to_text(kind, value)

    # --- XML ----------------------------------------------------------------------
    def _attr_xml(self) -> str:
        out: list[str] = []
        written: set[str] = set()
        for name, kind, _ in self._attrs:
            value = getattr(self, name)
            if value is not None:
                written.add(self._xml_names.get(name, name))
                out.append(f' {self._xml_names.get(name, name)}="{esc(to_text(kind, value))}"')
        # An attribute read in a form its type does not take is kept as read, unless it was set since.
        out.extend(f' {key}="{esc(value)}"' for key, value in self._other.items() if key not in written)
        return "".join(out)

    def _inner_xml(self) -> str:
        out: list[str] = []
        for name, _cls in self._children:
            value: object = getattr(self, name)
            if value is None:
                continue
            items: list[object] = list(value) if isinstance(value, list) else [value]  # pyright: ignore[reportUnknownArgumentType]
            out.extend(
                item._xml(self._child_tags.get(name, name)) if isinstance(item, Element) else "" for item in items
            )
        out.extend(self._other_children)
        return "".join(out)

    def _text_value(self) -> str:
        return ""

    def _xml(self, tag: str | None = None) -> str:
        tag = tag or self.tagname
        if self._text:
            text = self._text_value()
            return f"<{tag}{self._attr_xml()}>{esc(text, quote=False)}</{tag}>" if text else ""
        inner = self._inner_xml()
        attrs = self._attr_xml()
        if "r:" in attrs and "xmlns:r=" not in attrs:
            attrs += f' xmlns:r="{NS_REL}"'
        if not inner:
            return f"<{tag}{attrs}/>"
        return f"<{tag}{attrs}>{inner}</{tag}>"

    def _is_empty(self) -> bool:
        return (
            all(getattr(self, a[0]) == a[2] for a in self._attrs)
            and all(getattr(self, c[0]) in (None, []) for c in self._children)
            and not self._other
            and not self._other_children
        )

    @classmethod
    def _from_element(cls, el: ET.Element) -> Self:
        obj = cls.__new__(cls)
        Element.__init__(obj)
        known = {cls._xml_names.get(a[0], a[0]): a for a in cls._attrs}
        for key, value in el.attrib.items():
            name = _attr_name(key)
            if name is None:
                continue
            if name in known:
                a = known[name]
                try:
                    object.__setattr__(obj, a[0], from_text(a[1], value))
                except ValueError:
                    obj._other[name] = value
            else:  # (ElementTree gives no namespace declarations, and `_attr_name` drops other namespaces)
                obj._other[name] = value
        children = dict(cls._children)
        tags = {v: k for k, v in cls._child_tags.items()}
        for child in el:
            name = tags.get(local(child.tag), local(child.tag))
            if name in children and (not child.tag.startswith("{") or child.tag.startswith("{" + NS_MAIN + "}")):
                item = children[name]._from_element(child)
                if name in cls._lists:
                    current: list[Element] = getattr(obj, name) or []
                    current.append(item)
                    object.__setattr__(obj, name, current)
                else:
                    object.__setattr__(obj, name, item)
            else:
                obj._other_children.append(ET.tostring(child, encoding="unicode"))
        if cls._text:
            obj._set_text(el.text or "")
        obj._loaded()
        return obj

    def _set_text(self, text: str) -> None:
        """Take the text of a text element."""

    def _loaded(self) -> None:
        """Called after reading: a subclass completes what the file left out."""

    @classmethod
    def _from_xml(cls, xml: str) -> Self:
        return cls._from_element(parse_fragment(xml))


class TextElement(Element):
    """An element holding text (`<oddHeader>&amp;CSeite</oddHeader>`)."""

    _text = True
    text: str | None

    @override
    def _text_value(self) -> str:
        return getattr(self, "text", "") or ""

    @override
    def _set_text(self, text: str) -> None:
        self.text = text
