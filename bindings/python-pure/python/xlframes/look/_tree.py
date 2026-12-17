# SPDX-License-Identifier: MIT OR Apache-2.0
"""A small element tree for the fragments the look reads (`xl_look::tree`).

Names are local names, of elements and attributes alike (`r:id` is `id`). A fragment may
have several top elements; they are the children of a root named `#root`.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pyexpat import ExpatError, ParserCreate

__all__ = ["Node", "parse_tree"]


@dataclass
class Node:
    """An element: its local name, attributes, children and text."""

    name: str = ""
    attrs: list[tuple[str, str]] = field(default_factory=list[tuple[str, str]])
    children: list[Node] = field(default_factory=list["Node"])
    text: str = ""

    def get(self, k: str) -> str | None:
        """The value of the first attribute of that name."""
        return next((v for a, v in self.attrs if a == k), None)

    def child(self, name: str) -> Node | None:
        """The first child of that name."""
        return next((c for c in self.children if c.name == name), None)

    def all(self, name: str) -> list[Node]:
        """The children of that name."""
        return [c for c in self.children if c.name == name]

    def find(self, name: str) -> Node | None:
        """The first element of that name anywhere below, depth first."""
        for c in self.children:
            if c.name == name:
                return c
            found = c.find(name)
            if found is not None:
                return found
        return None

    def flag(self) -> bool:
        """ST_Boolean with the element-present default of true (`<b/>`, `<b val="0"/>`)."""
        return self.get("val") not in ("0", "false")

    def bool_attr(self, k: str) -> bool | None:
        """An optional ST_Boolean attribute."""
        v = self.get(k)
        return None if v is None else v in ("1", "true")


def _local(s: str) -> str:
    i = s.rfind(":")
    return s if i < 0 else s[i + 1 :]


class _DoctypeError(Exception):
    pass


def _refuse(*_: object) -> None:
    raise _DoctypeError


def parse_tree(xml: str) -> Node | None:
    """The elements of an XML document or fragment under `#root`; None where it is no XML."""
    body = xml.lstrip()
    if body.startswith("<?xml"):
        _, _, body = body.partition("?>")
    stack = [Node(name="#root")]
    p = ParserCreate("utf-8")
    p.ordered_attributes = True
    p.buffer_text = True
    p.StartDoctypeDeclHandler = _refuse

    def start(name: str, raw: list[str]) -> None:
        if name == "xlframes-wrap":
            return
        stack.append(Node(name=_local(name), attrs=[(_local(raw[i]), raw[i + 1]) for i in range(0, len(raw), 2)]))

    def end(name: str) -> None:
        if name == "xlframes-wrap":
            return
        n = stack.pop()
        stack[-1].children.append(n)

    def text(t: str) -> None:
        stack[-1].text += t

    p.StartElementHandler = start
    p.EndElementHandler = end
    p.CharacterDataHandler = text
    if "<!DOCTYPE" in body:
        return None
    try:
        p.Parse(f"<xlframes-wrap>{body}</xlframes-wrap>".encode(), True)  # noqa: FBT003 - the argument is positional only
    except (ExpatError, _DoctypeError):
        return None
    return stack[0]
