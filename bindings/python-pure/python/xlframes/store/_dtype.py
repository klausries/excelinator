# SPDX-License-Identifier: MIT OR Apache-2.0
"""The types of Polars as a tree, without Polars (`crates/xl-engine/src/dtype.rs`).

What the editor needs to show and change a value of any type (a list in a struct in a list …).
The text of a type is that of the note's `polars` (`_polars_types.type_text` writes it):
`Int64`, `Decimal(10, 2)`, `List(Int64)`, `Array(Float64, 3)`, `Struct(ort: String, plz: Int64)`,
`Enum(niedrig, hoch)`. A value of a list, array or struct is JSON in its cell.
"""

from __future__ import annotations

from dataclasses import dataclass

from xlframes.regions._text import debug, trim

from . import _json, _path
from ._backend import StoreError
from ._query import obj

__all__ = ["Array", "Enum", "List", "Plain", "Struct", "Type", "parse"]


def _parts(text: str) -> list[str]:
    """The parts of `a, b(c, d), e` at its commas, not those inside brackets."""
    out: list[str] = []
    depth, start = 0, 0
    for k, c in enumerate(text):
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
        elif c == "," and depth == 0:
            out.append(trim(text[start:k]))
            start = k + 1
    if trim(text[start:]):
        out.append(trim(text[start:]))
    return out


class _Base:
    def text(self) -> str:
        """The type as text again."""
        if isinstance(self, Plain):
            return self.t
        if isinstance(self, List):
            return f"List({self.inner.text()})"
        if isinstance(self, Array):
            return f"Array({self.inner.text()}, {self.n})"
        if isinstance(self, Struct):
            return "Struct(" + ", ".join(f"{n}: {t.text()}" for n, t in self.fields) + ")"
        assert isinstance(self, Enum)  # noqa: S101 - the five kinds
        return "Enum(" + ", ".join(self.cats) + ")"

    def nested(self) -> bool:
        """Whether a value of the type has parts (and is JSON in its cell)."""
        return isinstance(self, List | Array | Struct)

    def at(self, steps: list[_path.Step]) -> Type | None:
        """The type at a path into a value of this type."""
        t: Type | None = self  # type: ignore[assignment]
        for s in steps:
            if isinstance(t, List | Array) and isinstance(s, _path.At):
                t = t.inner
            elif isinstance(t, Struct) and isinstance(s, _path.Field):
                t = next((ft for n, ft in t.fields if n == s.name), None)
            else:
                return None
            if t is None:
                return None
        return t

    def empty(self) -> object:
        """A new, empty value of the type: a list is empty, an array its length of empty values, a struct each field."""
        if isinstance(self, List):
            return []
        if isinstance(self, Array):
            return [self.inner.empty() for _ in range(self.n)]
        if isinstance(self, Struct):
            return {n: t.empty() for n, t in self.fields}
        return None

    def tree(self) -> dict[str, object]:
        """The type as a tree for the app, each part with `text`, its type as text."""
        if isinstance(self, Plain):
            out: dict[str, object] = {"kind": "plain", "name": self.t}
        elif isinstance(self, List):
            out = {"kind": "list", "of": self.inner.tree()}
        elif isinstance(self, Array):
            out = {"kind": "array", "of": self.inner.tree(), "size": self.n}
        elif isinstance(self, Struct):
            out = {"kind": "struct", "fields": [{"name": n, "type": t.tree()} for n, t in self.fields]}
        else:
            assert isinstance(self, Enum)  # noqa: S101 - the five kinds
            out = {"kind": "enum", "values": list(self.cats)}
        out["text"] = self.text()
        return out

    def short(self, value: object, room: int) -> str:
        """A value of the type, short, as a cell shows it: `3 Werte: 12, 15, 9`, at most about `room` characters."""
        text = self._shown(value, 0)
        if len(text) > room:
            text = text[: max(room - 1, 0)] + "…"
        return text

    def _shown(self, value: object, depth: int) -> str:
        if value is None:
            return ""
        if isinstance(self, List | Array) and isinstance(value, list):
            items: list[object] = value  # pyright: ignore[reportUnknownVariableType]
            shown = [self.inner._shown(v, depth + 1) for v in items[:6]]  # noqa: SLF001
            more = ", …" if len(items) > 6 else ""
            if depth == 0:
                n = len(items)
                return f"{n} {'Wert' if n == 1 else 'Werte'}: {', '.join(shown)}{more}"
            return f"[{', '.join(shown)}{more}]"
        o = obj(value)
        if isinstance(self, Struct) and o is not None:
            parts = [f"{n}: {t._shown(o[n], depth + 1)}" for n, t in self.fields if o.get(n) is not None]  # noqa: SLF001
            return ", ".join(parts) if depth == 0 else "{" + ", ".join(parts) + "}"
        if isinstance(value, str):
            return value
        return _json.dumps(value)  # type: ignore[arg-type]


@dataclass(frozen=True)
class Plain(_Base):
    """A type with no parts: `Int64`, `String`, `Date`, `Decimal(10, 2)`."""

    t: str


@dataclass(frozen=True)
class List(_Base):
    """A list of values of one type."""

    inner: Type


@dataclass(frozen=True)
class Array(_Base):
    """A list of a fixed length."""

    inner: Type
    n: int


@dataclass(frozen=True)
class Struct(_Base):
    """Fields, each of its type."""

    fields: tuple[tuple[str, Type], ...]


@dataclass(frozen=True)
class Enum(_Base):
    """One of some texts."""

    cats: tuple[str, ...]


#: A type of Polars.
Type = Plain | List | Array | Struct | Enum


def parse(text: str) -> Type:
    """The type a text names."""
    text = trim(text)
    name, bracket, rest = text.partition("(")
    name = trim(name)
    args: list[str] = []
    if bracket:
        if not rest.endswith(")"):
            raise StoreError(f"the type {debug(text)} lacks its closing bracket")
        args = _parts(rest[:-1])
    if name == "List" and len(args) == 1:
        return List(parse(args[0]))
    if name == "Array" and len(args) == 2:
        n = args[1]
        if not n.isascii() or not n.isdigit() or int(n) >= 2**64:
            raise StoreError(f"{debug(n)} is no length of an array")
        return Array(parse(args[0]), int(n))
    if name == "Struct" and args:
        fields: list[tuple[str, Type]] = []
        for f in args:
            field, colon, t = f.partition(":")
            if not colon:
                raise StoreError(f"a field of a struct is written `name: Type`, not {debug(f)}")
            fields.append((trim(field), parse(t)))
        return Struct(tuple(fields))
    if name == "Enum" and args:
        return Enum(tuple(args))
    if not name:
        raise StoreError("a type has a name")
    return Plain(text)
