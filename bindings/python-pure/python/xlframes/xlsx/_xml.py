# SPDX-License-Identifier: MIT OR Apache-2.0
"""A push parser over expat, the escapes SpreadsheetML adds on top of XML, and capture of XML.

A port of `xl_cells::xml`: names are local names, attributes are kept by local name
(those of the `xml` namespace keep their prefix, `xml:space`), and attributes of other
namespaces and namespace declarations are marked foreign. A DOCTYPE is refused.
"""

from __future__ import annotations

import re
from collections.abc import Callable, KeysView
from functools import lru_cache
from pyexpat import ExpatError, ParserCreate
from typing import Protocol, TypeVar, runtime_checkable

from xlframes.model._style import escape_attr

__all__ = [
    "NS_RELS",
    "Attrs",
    "Capture",
    "Handler",
    "XmlError",
    "children_raw",
    "decode",
    "escape_attr_plain",
    "quick_check",
    "read_part",
    "rust_trim",
    "rust_trim_end",
    "rust_trim_start",
    "unescape_xstring",
    "walk",
]


class XmlError(ValueError):
    """A part that is no well-formed XML, or one with a DOCTYPE."""


class _Names:
    """The attribute names of a start tag: most tags of a part have the same few sets of names."""

    __slots__ = ("all", "at", "foreign")

    def __init__(self, full: tuple[str, ...]) -> None:
        self.all: list[str] = []
        self.foreign: list[bool] = []
        #: The place of the first attribute of each (local) name.
        self.at: dict[str, int] = {}
        for i, name in enumerate(full):
            prefix, sep, local = name.partition(":")
            kept = name if not sep or prefix == "xml" else local
            self.all.append(kept)
            self.foreign.append(name == "xmlns" or kept != name)
            self.at.setdefault(kept, i)


_names = lru_cache(maxsize=4096)(_Names)


class Attrs:
    """The attributes of a start tag, in the order written: names and values in turn, as expat gives them."""

    __slots__ = ("_names", "_values")

    def __init__(self, raw: list[str]) -> None:
        """Keep them."""
        self._names = _names(tuple(raw[::2]))
        self._values = raw[1::2]

    def get(self, name: str) -> str | None:
        """The value of the first attribute of that (local) name."""
        i = self._names.at.get(name)
        return None if i is None else self._values[i]

    def names(self) -> KeysView[str]:
        """The (local) names."""
        return self._names.at.keys()

    def all(self) -> list[tuple[str, str]]:
        """All attributes, foreign ones included."""
        return list(zip(self._names.all, self._values, strict=True))

    def own(self) -> list[tuple[str, str]]:
        """The attributes that can be written again into a fragment of the main namespace."""
        return [a for a, f in zip(self.all(), self._names.foreign, strict=True) if not f]

    def flag(self) -> bool:
        """ST_Boolean with the element-present default of true (`<b/>`, `<b val="0"/>`)."""
        return self.get("val") not in ("0", "false")


@runtime_checkable
class Handler(Protocol):
    """What receives the events of a document."""

    def start(self, name: str, attrs: Attrs, /) -> None:
        """An element starts (an empty element starts and ends)."""

    def end(self, name: str, /) -> None:
        """An element ends."""

    def text(self, text: str, /) -> None:
        """Character data."""


@lru_cache(maxsize=4096)
def _local(name: str) -> str:
    return name[name.find(":") + 1 :]


def _no_doctype(*_: object) -> None:
    raise XmlError("DOCTYPE is not allowed in a package part")


def decode(data: bytes) -> str:
    """The text of a part: UTF-8, or UTF-16 after its byte order mark; a declared encoding is not asked."""
    try:
        if data.startswith(b"\xef\xbb\xbf"):
            return data[3:].decode("utf-8")
        if data.startswith(b"\xff\xfe"):
            return data[2:].decode("utf-16-le")
        if data.startswith(b"\xfe\xff"):
            return data[2:].decode("utf-16-be")
        return data.decode("utf-8")
    except UnicodeDecodeError as e:
        raise XmlError(str(e)) from e


def walk(data: bytes, handler: Handler) -> None:
    """Feed all elements and character data of a document to `handler`."""
    if data.startswith((b"\xef\xbb\xbf", b"\xff\xfe", b"\xfe\xff")):
        data = decode(data).encode("utf-8")
    p = ParserCreate("utf-8")
    p.ordered_attributes = True
    p.buffer_text = True
    p.buffer_size = 1 << 16
    p.StartDoctypeDeclHandler = _no_doctype
    p.EntityDeclHandler = _no_doctype
    start, end, text = handler.start, handler.end, handler.text

    def on_start(name: str, raw: list[str]) -> None:
        start(_local(name), Attrs(raw))

    def on_end(name: str) -> None:
        end(_local(name))

    p.StartElementHandler = on_start
    p.EndElementHandler = on_end
    p.CharacterDataHandler = text
    try:
        p.Parse(data, True)  # noqa: FBT003 - the argument is positional only
    except ExpatError as e:
        raise XmlError(str(e)) from e


_H = TypeVar("_H", bound=Handler)
_TAGS = re.compile(rb"<[^<>!?/][^<>]*>")
_GLUED = re.compile(rb"""(["'])(?=[A-Za-z_][\w.:-]*\s*=)""")


def _spaced_attrs(m: re.Match[bytes]) -> bytes:
    return _GLUED.sub(rb"\1 ", m.group(0))


def read_part(data: bytes, make: Callable[[], _H]) -> _H:
    """Walk a part with a new handler from `make`, and give the handler back.

    quick-xml, which the Rust reader uses, takes attributes without whitespace between them
    (`a="1"b="2"`, written by some generators); so does this reader, on a second try with a
    handler of its own.
    """
    handler = make()
    try:
        walk(data, handler)
    except XmlError as e:
        fixed = _TAGS.sub(_spaced_attrs, data)
        if fixed == data:
            raise
        handler = make()
        try:
            walk(fixed, handler)
        except XmlError:
            raise e from None
    return handler


_XSTRING = re.compile(r"(?:_x[0-9A-Fa-f]{4}_)+")


def _decode_units(m: re.Match[str]) -> str:
    s = m.group(0)
    units = [int(s[i + 2 : i + 6], 16) for i in range(0, len(s), 7)]
    raw = b"".join(u.to_bytes(2, "little") for u in units)
    return raw.decode("utf-16-le", errors="replace")


def unescape_xstring(s: str) -> str:
    """Undo the `_xHHHH_` escapes of ST_Xstring; consecutive ones may form a surrogate pair."""
    if "_x" not in s:
        return s
    return _XSTRING.sub(_decode_units, s)


def escape_attr_plain(v: str) -> str:
    """An attribute value escaped for double quotes, as the Rust writer does it."""
    out = v.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    return out.replace("\n", "&#10;").replace("\t", "&#9;").replace("\r", "&#13;")


class Capture:
    """Rebuilds the XML below an element from events, leaving out extension lists."""

    __slots__ = ("_open", "depth", "skip", "xml")

    def __init__(self) -> None:
        """Not capturing."""
        self.depth = 0
        self.skip = 0
        self._open = False
        self.xml: list[str] = []

    def active(self) -> bool:
        """Whether an element is being captured."""
        return self.depth > 0

    def begin(self) -> None:
        """Start capturing the content of the element whose start was just seen."""
        self.depth = 1
        self.skip = 0
        self._open = False
        self.xml = []

    def take(self) -> str:
        """What was captured."""
        out = "".join(self.xml)
        self.xml = []
        return out

    def start(self, name: str, attrs: Attrs) -> None:
        """An element starts."""
        self.depth += 1
        if self.skip > 0 or name == "extLst":
            self.skip += 1
            return
        if self._open:
            self.xml.append(">")
        self.xml.append("<" + name)
        for k, v in attrs.own():
            self.xml.append(f' {k}="{escape_attr_plain(v)}"')
        self._open = True

    def end(self, name: str) -> bool:
        """An element ends; true when the captured element itself has ended."""
        self.depth -= 1
        if self.depth == 0:
            return True
        if self.skip > 0:
            self.skip -= 1
        elif self._open:
            self.xml.append("/>")
            self._open = False
        else:
            self.xml.append(f"</{name}>")
        return False

    def text(self, t: str) -> None:
        """Character data."""
        if self.skip == 0:
            if self._open:
                self.xml.append(">")
                self._open = False
            self.xml.append(t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


#: Rust's `char::is_whitespace` (the Unicode White_Space property), for `trim` and its kin.
_WS = (
    "\t\n\x0b\x0c\r \x85\xa0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a"
    "\u2028\u2029\u202f\u205f\u3000"
)


def rust_trim(s: str) -> str:
    """Rust's `str::trim`."""
    return s.strip(_WS)


def rust_trim_start(s: str) -> str:
    """Rust's `str::trim_start`."""
    return s.lstrip(_WS)


def rust_trim_end(s: str) -> str:
    """Rust's `str::trim_end`."""
    return s.rstrip(_WS)


# --- children of the root as XML fragments (`xml::children_raw`) -----------------------

#: The relationships namespace, transitional and strict.
NS_RELS = ("http://schemas.openxmlformats.org/officeDocument/2006/relationships",
           "http://purl.oclc.org/ooxml/officeDocument/relationships")  # fmt: skip

_ATTR = re.compile(r"""\s*([^\s=]+?)\s*=\s*(?:"([^"]*)"|'([^']*)')""")
_REF = re.compile(r"&([^;&]*);")
_PREDEFINED = {"lt": "<", "gt": ">", "amp": "&", "apos": "'", "quot": '"'}
_SKIPS: dict[str, re.Pattern[str]] = {}


#: The rest of a tag after its `<`; possessive, so that an unclosed one fails at once.
_TAG = re.compile(r"""(?:[^>"']++|"[^"]*+"|'[^']*+')*+>""")


def tag_end(xml: str, i: int) -> int:
    """The index after the `>` that closes the tag starting at `i` (quotes respected)."""
    m = _TAG.match(xml, i + 1)
    if m is None:
        raise XmlError("unclosed tag")
    return m.end()


def _special_end(xml: str, i: int) -> int | None:
    """The end of a comment, processing instruction or CDATA section at `i`; None for an element."""
    for opener, closer in (("<!--", "-->"), ("<![CDATA[", "]]>"), ("<?", "?>")):
        if xml.startswith(opener, i):
            end = xml.find(closer, i + len(opener))
            if end < 0:
                raise XmlError("unclosed " + opener)
            return end + len(closer)
    if xml.startswith("<!", i):
        raise XmlError("DOCTYPE is not allowed in a package part")
    return None


def _attr_value(raw: str) -> str:
    """An attribute value normalized as quick-xml does it (`normalized_value`, XML 1.0)."""
    raw = raw.replace("\r\n", " ").replace("\r", " ").replace("\n", " ").replace("\t", " ")
    if "&" not in raw:
        return raw

    return _REF.sub(lambda m: _reference(m.group(1)), raw)


def _reference(name: str) -> str:
    """What a reference (`&name;`) stands for: a character, or one of the five predefined entities."""
    if name in _PREDEFINED:
        return _PREDEFINED[name]
    try:
        if name.startswith("#x"):
            return chr(int(name.removeprefix("#x"), 16))
        if name.startswith("#"):
            return chr(int(name[1:]))
    except (ValueError, OverflowError) as e:
        raise XmlError(f"invalid character reference &{name};") from e
    raise XmlError(f"unknown entity &{name};")


def quick_check(xml: str) -> None:
    """Refuse what quick-xml refuses when the Rust side walks a fragment to check it.

    Unlike a validating parser it takes text without a root, several roots and elements
    left open at the end; it refuses end tags that do not match, unknown references,
    attributes given twice and anything unclosed.
    """
    stack: list[str] = []
    pos = 0
    while True:
        lt = xml.find("<", pos)
        chunk = xml[pos:] if lt < 0 else xml[pos:lt]
        if "&" in chunk:
            if chunk.count("&") != len(_REF.findall(chunk)):
                raise XmlError("unclosed reference")
            for name in _REF.findall(chunk):
                _reference(name)
        if lt < 0:
            return
        special = _special_end(xml, lt)
        if special is not None:
            pos = special
            continue
        pos = tag_end(xml, lt)
        if xml.startswith("</", lt):
            name = xml[lt + 2 : pos - 1].strip()
            if not stack or stack.pop() != name:
                raise XmlError(f"end tag </{name}> does not match")
            continue
        qname, empty, attrs = _parse_tag(xml[lt:pos])
        if len({k for k, _ in attrs}) != len(attrs):
            raise XmlError(f"<{qname}> has an attribute twice")
        for _, v in attrs:
            _attr_value(v)
        if not empty:
            stack.append(qname)


def _parse_tag(tag: str) -> tuple[str, bool, list[tuple[str, str]]]:
    """A start tag (`<…>` or `<…/>`): its qualified name, whether it is empty, its raw attributes."""
    empty = tag.endswith("/>")
    body = tag[1 : -2 if empty else -1]
    stop = len(body)
    for k, ch in enumerate(body):
        if ch.isspace() or ch == "/":
            stop = k
            break
    attrs = [(m.group(1), m.group(2) if m.group(2) is not None else m.group(3)) for m in _ATTR.finditer(body, stop)]
    return body[:stop], empty, attrs


def _skip_subtree(xml: str, qname: str, pos: int) -> int:
    """The index after the end tag of the element `qname` whose start tag ends at `pos`."""
    pattern = _SKIPS.get(qname)
    if pattern is None:
        pattern = _SKIPS[qname] = re.compile(r"<!--|<!\[CDATA\[|<\?|<(/?)" + re.escape(qname) + r"(?=[\s/>])")
    depth = 1
    while True:
        m = pattern.search(xml, pos)
        if m is None:
            raise XmlError(f"<{qname}> is not closed")
        special = _special_end(xml, m.start()) if m.group(1) is None else None
        if special is not None:
            pos = special
            continue
        end = tag_end(xml, m.start())
        if m.group(1):
            depth -= 1
            if depth == 0:
                return end
        elif not xml[m.start() : end].endswith("/>"):
            depth += 1
        pos = end


def _text(chunk: str) -> str:
    """Text as it stands in the file: line ends normalized, references kept, `>` escaped."""
    return chunk.replace("\r\n", "\n").replace("\r", "\n").replace(">", "&gt;")


def _prefix(qname: str) -> str | None:
    p, sep, _ = qname.partition(":")
    return p if sep else None


def _local_name(qname: str) -> str:
    _, sep, local = qname.partition(":")
    return local if sep else qname


class _Fragment:
    """Builds one child of the root as XML that stands on its own."""

    def __init__(self, rel_prefixes: list[str], main: str | None) -> None:
        self.rel_prefixes = rel_prefixes
        self.main = main
        self.uses_r = False

    def tag(self, qname: str, attrs: list[tuple[str, str]]) -> str | None:
        p = _prefix(qname)
        if p is not None and p != self.main:
            return None
        out = ["<" + _local_name(qname)]
        for key, raw in attrs:
            if key.startswith("xmlns"):
                continue
            value = _attr_value(raw)
            prefix, sep, local = key.partition(":")
            if not sep:
                out.append(f' {key}="{escape_attr(value)}"')
            elif prefix in self.rel_prefixes:
                self.uses_r = True
                out.append(f' r:{local}="{escape_attr(value)}"')
        return "".join(out)

    def build(self, xml: str, name: str, head: str, pos: int) -> tuple[str, int]:
        """The fragment of the child whose start tag (`head`) ends at `pos`, and the index after it."""
        out = [head, ">"]
        depth = 0
        while True:
            lt = xml.find("<", pos)
            if lt < 0:
                raise XmlError(f"<{name}> is not closed")
            if lt > pos:
                out.append(_text(xml[pos:lt]))
            special = _special_end(xml, lt)
            if special is not None:
                pos = special
                continue
            end = tag_end(xml, lt)
            if xml.startswith("</", lt):
                pos = end
                if depth == 0:
                    out.append(f"</{name}>")
                    return "".join(out), pos
                depth -= 1
                out.append(f"</{_local_name(xml[lt + 2 : end - 1].strip())}>")
                continue
            qname, empty, attrs = _parse_tag(xml[lt:end])
            pos = end
            t = self.tag(qname, attrs)
            if t is None:
                if not empty:
                    pos = _skip_subtree(xml, qname, pos)
                continue
            out.append(t + ("/>" if empty else ">"))
            if not empty:
                depth += 1

    def finish(self, s: str) -> str:
        """Declare the relationships namespace on a fragment that uses it."""
        if not self.uses_r:
            return s
        end = next((k for k, ch in enumerate(s) if ch in " >/"), len(s))
        return f'{s[:end]} xmlns:r="{NS_RELS[0]}"{s[end:]}'


def children_raw(xml: str, wanted: tuple[str, ...]) -> list[tuple[str, str]]:
    """Children of the root element with the given local names, each as XML that stands on its own.

    Attributes in the relationships namespace are written `r:…` (with the namespace declared on
    the fragment); other prefixed attributes and elements (markup compatibility extras such as
    `x14ac:dyDescent`) are left out, as are comments and CDATA sections. Text keeps its
    references as written. Empty if the root has a prefix of another namespace.
    """
    pos = 0
    while True:
        lt = xml.find("<", pos)
        if lt < 0:
            return []
        special = _special_end(xml, lt)
        if special is None:
            break
        pos = special
    end = tag_end(xml, lt)
    qname, empty, attrs = _parse_tag(xml[lt:end])
    root_prefix = _prefix(qname)
    rel_prefixes: list[str] = []
    main: str | None = None
    for key, raw in attrs:
        if key.startswith("xmlns:"):
            p = key[6:]
            if raw in NS_RELS:
                rel_prefixes.append(p)
            if p == root_prefix:
                main = p
    if (root_prefix is not None and main is None) or empty:
        return []
    out: list[tuple[str, str]] = []
    pos = end
    while True:
        lt = xml.find("<", pos)
        if lt < 0:
            return out
        special = _special_end(xml, lt)
        if special is not None:
            pos = special
            continue
        end = tag_end(xml, lt)
        if xml.startswith("</", lt):
            return out
        qname, empty, attrs = _parse_tag(xml[lt:end])
        pos = end
        prefix = _prefix(qname)
        name = _local_name(qname)
        if (prefix is None or prefix == main) and name in wanted:
            f = _Fragment(rel_prefixes, main)
            head = f.tag(qname, attrs) or ""
            if empty:
                out.append((name, f.finish(head + "/>")))
            else:
                body, pos = f.build(xml, name, head, pos)
                out.append((name, f.finish(body)))
        elif not empty:
            pos = _skip_subtree(xml, qname, pos)
