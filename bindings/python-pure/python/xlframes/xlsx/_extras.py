# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a worksheet holds besides cells, behind its relationships: comments, pictures and charts.

Ports of `comments`, `drawings` and `remove_element` of `xl_cells::read`.
"""

from __future__ import annotations

from dataclasses import dataclass

from xlframes.model import parse_i64, parse_usize
from xlframes.model._sheet import Anchor, Comment, Drawing

from ._package import Package, resolve_target
from ._xml import Attrs, decode, read_part, rust_trim, unescape_xstring

__all__ = ["read_comments", "read_drawings", "remove_element"]


class _Comments:
    """The reader of a comments part: authors, and each comment's cell and plain text."""

    def __init__(self) -> None:
        self.authors: list[list[str]] = []
        self.out: list[tuple[str, int, str]] = []
        self.in_author = False
        self.author_id = 0
        # The string item of the comment being read (its `<t>`, without phonetic runs).
        self.text_parts: list[str] = []
        self.in_t = False
        self.in_phonetic = False

    def start(self, name: str, a: Attrs, /) -> None:
        if name == "author":
            self.in_author = True
            self.authors.append([])
        elif name == "comment":
            v = a.get("authorId")
            self.author_id = (parse_usize(v) if v is not None else None) or 0
            self.out.append((a.get("ref") or "", self.author_id, ""))
        elif name == "rPh":
            self.in_phonetic = True
        elif name == "t":
            self.in_t = not self.in_phonetic

    def end(self, name: str, /) -> None:
        if name == "author":
            self.in_author = False
        elif name == "comment":
            text = unescape_xstring("".join(self.text_parts))
            self.text_parts = []
            self.in_t = self.in_phonetic = False
            # (A well-formed part has started the comment that ends here.)
            cell, _, _ = self.out[-1]
            self.out[-1] = (cell, self.author_id, text)
        elif name == "rPh":
            self.in_phonetic = False
        elif name == "t":
            self.in_t = False

    def text(self, t: str, /) -> None:
        if self.in_author:
            self.authors[-1].append(t)
        elif self.in_t:
            self.text_parts.append(t)


def read_comments(data: bytes) -> list[Comment]:
    """The comments of a comments part."""
    r = read_part(data, _Comments)
    authors = ["".join(a) for a in r.authors]
    return [
        Comment(cell=cell, author=unescape_xstring(authors[i]) if i < len(authors) else "", text=text)
        for cell, i, text in r.out
    ]


@dataclass
class _Found:
    start: tuple[int, int, int, int] = (0, 0, 0, 0)
    end: tuple[int, int, int, int] | None = None
    ext: tuple[int, int] | None = None
    picture: str | None = None
    chart: str | None = None


class _Drawing:
    """The reader of a drawing part: anchors with a picture or chart; anything else makes it unsupported."""

    def __init__(self) -> None:
        self.found: list[_Found] = []
        self.supported = True
        self.path: list[str] = []
        self.point: list[list[str]] = [[], [], [], []]
        self.slot: int | None = None

    def start(self, name: str, a: Attrs, /) -> None:
        depth = len(self.path)
        parent = self.path[-1] if self.path else ""
        last = self.found[-1] if self.found else None
        if depth == 1:
            if name in ("oneCellAnchor", "twoCellAnchor"):
                self.found.append(_Found())
            else:
                self.supported = False
        elif depth == 2 and name == "ext":
            if last is not None:
                last.ext = (_i64(a.get("cx")), _i64(a.get("cy")))
        elif depth == 2 and name in ("from", "to"):
            self.point = [[], [], [], []]
        elif depth == 2:
            if name not in ("pic", "graphicFrame", "clientData"):
                self.supported = False
        elif depth == 3 and parent in ("from", "to"):
            keys = ("col", "colOff", "row", "rowOff")
            self.slot = keys.index(name) if name in keys else None
        elif name == "blip":
            if last is not None:
                last.picture = a.get("embed")
                self.supported = self.supported and a.get("link") is None and last.picture is not None
        elif name == "chart" and "graphicFrame" in self.path and last is not None:
            last.chart = a.get("id")
        self.path.append(name)

    def end(self, name: str, /) -> None:
        self.path.pop()
        self.slot = None
        if len(self.path) == 2 and name in ("from", "to"):

            def n(i: int) -> int:
                return parse_i64(rust_trim("".join(self.point[i]))) or 0

            # Rust's `as u32` of a non-negative i64: the low 32 bits.
            p = (max(n(0), 0) & 0xFFFFFFFF, n(1), max(n(2), 0) & 0xFFFFFFFF, n(3))
            if self.found and name == "from":
                self.found[-1].start = p
            elif self.found:
                self.found[-1].end = p

    def text(self, t: str, /) -> None:
        if self.slot is not None:
            self.point[self.slot].append(t)


def _i64(v: str | None) -> int:
    return (parse_i64(v) if v is not None else None) or 0


def _upto(s: str, i: int, stops: str) -> str:
    """The text from `i` up to the first of `stops` (or the end)."""
    j = i
    while j < len(s) and s[j] not in stops:
        j += 1
    return s[i:j]


def remove_element(xml: str, local: str) -> str:
    """XML text without an element (of any prefix), as the Rust reader cuts it out."""
    out = xml
    while True:
        start = out.find("<")
        while start >= 0:
            name = _upto(out, start + 1, " >/")
            if name == local or name.endswith(":" + local):
                break
            start = out.find("<", start + 1)
        if start < 0:
            return out
        gt = out.find(">", start)
        tag_end = gt + 1 if gt >= 0 else len(out)
        if out[start:tag_end].endswith("/>"):
            end = tag_end
        else:
            close = f"</{_upto(out, start + 1, ' >')}>"
            k = out.find(close, tag_end)
            end = k + len(close) if k >= 0 else tag_end
        out = out[:start] + out[end:]


def read_drawings(pkg: Package, part: str) -> list[Drawing]:
    """The pictures and charts of a drawing part; empty if it holds anything else or cannot be read."""
    try:
        return _drawings(pkg, part)
    except ValueError:
        return []


def _drawings(pkg: Package, part: str) -> list[Drawing]:
    rels = pkg.relationships(part)
    r = read_part(pkg.read(part), _Drawing)
    out: list[Drawing] = []
    supported = r.supported

    def target(rid: str | None) -> str | None:
        rel = rels.by_id(rid) if rid is not None else None
        p = resolve_target(part, rel.target) if rel is not None else None
        return p if p is not None and pkg.contains(p) else None

    for f in r.found:
        anchor = Anchor(start=f.start, end=f.end, ext=f.ext)
        picture, chart = target(f.picture), target(f.chart)
        if picture is not None and chart is None:
            _, dot, kind = picture.rpartition(".")
            out.append(Drawing(anchor=anchor, image=(pkg.read(picture), kind.lower() if dot else "")))
        elif picture is None and chart is not None:
            # References to parts behind the chart (embedded workbook, shapes) cannot be carried along.
            text = remove_element(remove_element(decode(pkg.read(chart)), "externalData"), "userShapes")
            out.append(Drawing(anchor=anchor, chart=text))
        else:
            supported = False
    return out if supported else []
