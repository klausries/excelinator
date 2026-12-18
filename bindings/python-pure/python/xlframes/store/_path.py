# SPDX-License-Identifier: MIT OR Apache-2.0
r"""Places inside a value of a cell that holds lists and structs, written as JSON (`crates/xl-engine/src/path.rs`).

A path is written as a field is reached in Python: `adresse.ort`, `posten[2].menge`, `[0]`. A
field whose name has a dot, a bracket or a quote in it is written in quotes: `"a.b".c`,
`"say \"hi\""`. The empty path is the whole value.
"""

from __future__ import annotations

import copy
from dataclasses import dataclass

from xlframes.regions._text import debug, trim

from ._backend import StoreError
from ._query import array, at, obj

__all__ = ["At", "Field", "Step", "change", "get", "insert", "moved", "parse", "remove", "set_", "text"]


@dataclass(frozen=True)
class Field:
    """A step into a field of a struct."""

    name: str


@dataclass(frozen=True)
class At:
    """A step to an element of a list."""

    k: int


Step = Field | At

_USIZE = 2**64


class _Chars:
    """The characters of a text one by one, with a look at the next (`Peekable<Chars>`)."""

    def __init__(self, s: str) -> None:
        self.s = s
        self.i = 0

    def peek(self) -> str | None:
        return self.s[self.i] if self.i < len(self.s) else None

    def next(self) -> str | None:
        c = self.peek()
        if c is not None:
            self.i += 1
        return c


def parse(text_: str) -> list[Step]:
    """The steps a path is written with (see the module)."""
    steps: list[Step] = []
    chars = _Chars(trim(text_))
    first = True
    while (c := chars.peek()) is not None:
        if c == "[":
            chars.next()
            digits = ""
            while (d := chars.peek()) is not None and "0" <= d <= "9":
                digits += d
                chars.next()
            if chars.next() != "]" or not digits:
                raise StoreError(f"{debug(text_)}: an element of a list is written [number]")
            if int(digits) >= _USIZE:
                raise StoreError(f"{debug(text_)}: {digits} is too large for a place in a list")
            steps.append(At(int(digits)))
        elif c == "." and not first:
            chars.next()
            steps.append(Field(_field(chars, text_)))
        elif first:
            steps.append(Field(_field(chars, text_)))
        else:
            raise StoreError(f"{debug(text_)}: after a field comes `.field` or `[number]`, not {_char(c)}")
        first = False
    return steps


def _char(c: str) -> str:
    """A character as Rust's `{:?}` writes it."""
    inner = debug(c)[1:-1]
    return "'\\''" if c == "'" else "'\"'" if c == '"' else f"'{inner}'"


def _field(chars: _Chars, text_: str) -> str:
    """A field's name: up to the next `.` or `[`, or in quotes."""
    name = ""
    if chars.peek() == '"':
        chars.next()
        while True:
            c = chars.next()
            if c == "\\":
                name += chars.next() or ""
            elif c == '"':
                return name
            elif c is not None:
                name += c
            else:
                raise StoreError(f"{debug(text_)}: a quoted field lacks its closing quote")
    while (c := chars.peek()) is not None and c not in ".[":
        name += c
        chars.next()
    if not name:
        raise StoreError(f"{debug(text_)}: a field without a name")
    return name


def text(steps: list[Step]) -> str:
    """A path as text again (the inverse of `parse`)."""
    out = ""
    for s in steps:
        if isinstance(s, At):
            out += f"[{s.k}]"
            continue
        if out:
            out += "."
        f = s.name
        if not f or trim(f) != f or any(c in f for c in '.[]"\\'):
            out += '"' + f.replace("\\", "\\\\").replace('"', '\\"') + '"'
        else:
            out += f
    return out


def _said(steps: list[Step]) -> str:
    return "the value" if not steps else debug(text(steps))


def get(value: object, steps: list[Step]) -> object | None:
    """The value at a path; None where there is none (a JSON null there is None too)."""
    v = value
    for s in steps:
        if isinstance(s, Field):
            o = obj(v)
            if o is None or s.name not in o:
                return None
            v = o[s.name]
        else:
            items = _listed(v)
            if items is None or s.k >= len(items):
                return None
            v = items[s.k]
    return v


class _Place:
    """A place inside a value: what holds it and the key there (`get_mut`); no holder: the whole value."""

    def __init__(self, holder: dict[str, object] | list[object], key: str | int) -> None:
        self.holder = holder
        self.key = key


def _place(root: list[object], steps: list[Step]) -> _Place:
    holder: dict[str, object] | list[object] = root
    key: str | int = 0
    for k, s in enumerate(steps):
        here = steps[:k]
        v = _read(_Place(holder, key))
        if isinstance(s, Field):
            o = obj(v)
            if o is None:
                raise StoreError(f"{_said(here)} is no struct: it has no field {debug(s.name)}")
            if s.name not in o:
                raise StoreError(f"{_said(here)} has no field {debug(s.name)}")
            holder, key = o, s.name
        else:
            if not isinstance(v, list):
                raise StoreError(f"{_said(here)} is no list")
            items: list[object] = v  # pyright: ignore[reportUnknownVariableType]
            if s.k >= len(items):
                raise StoreError(f"{_said(here)} has {len(items)} elements: there is no [{s.k}]")
            holder, key = items, s.k
    return _Place(holder, key)


def _read(p: _Place) -> object:
    h = p.holder
    if isinstance(h, list):
        return h[int(p.key)]
    return h[str(p.key)]


def _write(p: _Place, new: object) -> None:
    h = p.holder
    if isinstance(h, list):
        h[int(p.key)] = new
    else:
        h[str(p.key)] = new


def set_(value: object, steps: list[Step], new: object) -> object:
    """The value with what is at `steps` replaced by `new`. The place must be there."""
    root: list[object] = [copy.deepcopy(value)]
    _write(_place(root, steps), new)
    return root[0]


def insert(value: object, steps: list[Step], at_: int, new: object) -> object:
    """The value with `new` put into the list at `steps` before its element `at_` (at its end: as long as the list)."""
    root: list[object] = [copy.deepcopy(value)]
    p = _place(root, steps)
    if _read(p) is None:
        _write(p, [])
    target = _read(p)
    if not isinstance(target, list):
        raise StoreError(f"{_said(steps)} is no list: nothing can be put into it")
    items: list[object] = target  # pyright: ignore[reportUnknownVariableType]
    if at_ > len(items):
        raise StoreError(f"{_said(steps)} has {len(items)} elements: a new one goes at 0 to {len(items)}")
    items.insert(at_, new)
    return root[0]


def remove(value: object, steps: list[Step], at_: int) -> object:
    """The value without the element `at_` of the list at `steps`."""
    root: list[object] = [copy.deepcopy(value)]
    target = _read(_place(root, steps))
    if not isinstance(target, list):
        raise StoreError(f"{_said(steps)} is no list")
    items: list[object] = target  # pyright: ignore[reportUnknownVariableType]
    if at_ >= len(items):
        raise StoreError(f"{_said(steps)} has {len(items)} elements: there is no [{at_}]")
    del items[at_]
    return root[0]


def moved(value: object, steps: list[Step], from_: int, to: int) -> object:
    """The value with the element `from_` of the list at `steps` moved to be its element `to`."""
    listed = get(value, steps)
    items = _listed(listed)
    if items is None or from_ >= len(items):
        raise StoreError(f"{_said(steps)} has no element [{from_}]")
    element = copy.deepcopy(items[from_])
    without = remove(value, steps, from_)
    return insert(without, steps, to, element)


def _listed(v: object) -> list[object] | None:
    items = array(v)
    return items if items or v == [] else None


def _u64(v: object) -> int | None:
    return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v < _USIZE else None


def change(value: object, change_: object) -> object:
    """A change of a value at a path, as the app and the tools send it.

    `{"path": "posten[1].menge", "value": 3}`, `{"path": "posten", "insert": 2, "value": {…}}`,
    `{"path": "posten", "remove": 2}`, `{"path": "posten", "move": [2, 0]}`.
    """
    path = at(change_, "path")
    steps = parse(path if isinstance(path, str) else "")
    put = _u64(at(change_, "insert"))
    if put is not None:
        return insert(value, steps, put, copy.deepcopy(at(change_, "value")))
    gone = _u64(at(change_, "remove"))
    if gone is not None:
        return remove(value, steps, gone)
    pair = at(change_, "move")
    two = _listed(pair)
    if two is not None and len(two) == 2:
        from_, to = _u64(two[0]), _u64(two[1])
        if from_ is None or to is None:
            raise StoreError("`move` is two places of the list: [from, to]")
        return moved(value, steps, from_, to)
    o = obj(change_)
    if o is None or "value" not in o:
        raise StoreError("a change at a path has `value`, `insert` with `value`, `remove` or `move`")
    return set_(value, steps, copy.deepcopy(o["value"]))
