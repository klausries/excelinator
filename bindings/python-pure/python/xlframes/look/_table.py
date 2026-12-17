# SPDX-License-Identifier: MIT OR Apache-2.0
"""Table styles, the built-in ones and a file's own, and which elements reach a cell (`xl_look::table`)."""

from __future__ import annotations

import functools
from dataclasses import dataclass, field
from importlib import resources

from xlframes.formula import parse_cell_ref
from xlframes.model import parse_u32
from xlframes.model._style import TableStyle

from ._parts import NOTHING, SIDE_KEYS, Partial, Raw, border, fill, font, of_dxf
from ._tree import Node, parse_tree

__all__ = ["ORDER", "Element", "Table", "element_for_cell", "own", "parse_range", "presets"]


@dataclass
class Element:
    """One element of a table style: its type, stripe size and what it sets."""

    kind: str
    size: int
    look: Partial = field(default_factory=dict[str, Raw])


def _dxf_look(n: Node) -> Partial:
    p: Partial = {}
    f = n.child("font")
    if f is not None:
        font(f, p, complete=False)
    f = n.child("fill")
    if f is not None:
        fill(f, p, differential=True)
    b = n.child("border")
    if b is not None:
        border(b, p, complete=False)
    return p


@functools.cache
def presets() -> dict[str, list[Element]]:
    """The built-in table and pivot styles by name (`TableStyleMedium9`, …)."""
    xml = resources.files("xlframes.look").joinpath("data/presetTableStyles.xml").read_text(encoding="utf-8")
    out: dict[str, list[Element]] = {}
    root = parse_tree(xml)
    every = root.child("presetTableStyles") if root is not None else None
    if every is None:  # pragma: no cover - the file ships with the package
        return out
    for style in every.children:
        d = style.child("dxfs")
        dxfs = d.all("dxf") if d is not None else []
        ts = style.find("tableStyle")
        if ts is None:  # pragma: no cover - every preset has one
            continue
        # The file numbers the formats of table styles from 1, those of pivot styles from 0:
        # an index equal to the count marks the former.
        given = [e.get("dxfId") for e in ts.all("tableStyleElement")]
        ids = [parse_u32(v) for v in given if v is not None]
        base = 1 if len(dxfs) in ids and 0 not in ids else 0
        elements: list[Element] = []
        for e in ts.all("tableStyleElement"):
            v, sz = e.get("dxfId"), e.get("size")
            i = parse_u32(v) if v is not None else None
            k = None if i is None or i < base else i - base
            size = parse_u32(sz) if sz is not None else None
            look = _dxf_look(dxfs[k]) if k is not None and k < len(dxfs) else {}
            elements.append(Element(kind=e.get("type") or "", size=1 if size is None else size, look=look))
        out[style.name] = elements
    return out


def own(s: TableStyle) -> list[Element]:
    """The elements of a style of the file."""
    return [Element(kind=k, size=1 if size is None else size, look=of_dxf(xml)) for k, size, xml in s.elements]


def parse_range(r: str) -> tuple[int, int, int, int] | None:
    """`A1:C3` (or `A1`) as 0-based (first row, first col, last row, last col)."""
    t = r.strip().replace("$", "")
    a, sep, b = t.partition(":")
    if not sep:
        b = a
    ra, rb = parse_cell_ref(a), parse_cell_ref(b)
    if ra is None or rb is None or min(ra.row, rb.row) == 0:
        return None
    return min(ra.row, rb.row) - 1, min(ra.col, rb.col) - 1, max(ra.row, rb.row) - 1, max(ra.col, rb.col) - 1


@dataclass
class Table:
    """A table of a sheet, as far as its look goes."""

    name: str
    area: tuple[int, int, int, int]
    header_rows: int
    total_rows: int
    style: str | None
    first_column: bool
    last_column: bool
    row_stripes: bool
    column_stripes: bool

    @classmethod
    def of(cls, xml: str) -> Table | None:
        """From the XML of a table part."""
        root = parse_tree(xml)
        t = root.child("table") if root is not None else None
        ref = t.get("ref") if t is not None else None
        area = parse_range(ref) if ref is not None else None
        if t is None or area is None:
            return None

        def num(k: str, d: int) -> int:
            v = t.get(k)
            n = parse_u32(v) if v is not None else None
            return d if n is None else n

        info = t.child("tableStyleInfo")

        def flag(k: str) -> bool:
            return info is not None and info.bool_attr(k) is True

        return cls(
            name=t.get("displayName") or t.get("name") or "",
            area=area,
            header_rows=num("headerRowCount", 1),
            total_rows=num("totalsRowCount", 0),
            style=info.get("name") if info is not None else None,
            first_column=flag("showFirstColumn"),
            last_column=flag("showLastColumn"),
            row_stripes=flag("showRowStripes"),
            column_stripes=flag("showColumnStripes"),
        )

    def contains(self, row: int, col: int) -> bool:
        """Whether the cell lies in the table."""
        r0, c0, r1, c1 = self.area
        return r0 <= row <= r1 and c0 <= col <= c1

    def region(self, kind: str, size_of: dict[str, int], row: int, col: int) -> tuple[int, int, int, int] | None:
        """The part of the table an element of this type covers and that holds the cell, if any."""
        r0, c0, r1, c1 = self.area
        body0 = r0 + self.header_rows
        body1 = r1 - self.total_rows
        if body1 < 0:
            return None

        def stripe(start: int, at: int, first: int, second: int, *, want_first: bool) -> tuple[int, int] | None:
            if at < start:  # pragma: no cover - the cell lies in the table, as in Rust
                return None
            period = first + second
            k, p = divmod(at - start, period)
            s = start + k * period
            if p < first and want_first:
                return s, s + first - 1
            if p >= first and not want_first:
                return s + first, s + period - 1
            return None

        r: tuple[int, int, int, int] | None = None
        h, t = self.header_rows, self.total_rows
        if kind == "wholeTable":
            r = self.area
        elif kind == "headerRow" and h > 0:
            r = (r0, c0, r0 + h - 1, c1)
        elif kind == "totalRow" and t > 0:
            r = (r1 + 1 - t, c0, r1, c1)
        elif kind == "firstColumn" and self.first_column:
            r = (r0, c0, r1, c0)
        elif kind == "lastColumn" and self.last_column:
            r = (r0, c1, r1, c1)
        elif kind == "firstHeaderCell" and h > 0:
            r = (r0, c0, r0, c0)
        elif kind == "lastHeaderCell" and h > 0:
            r = (r0, c1, r0, c1)
        elif kind == "firstTotalCell" and t > 0:
            r = (r1, c0, r1, c0)
        elif kind == "lastTotalCell" and t > 0:
            r = (r1, c1, r1, c1)
        elif kind in ("firstRowStripe", "secondRowStripe") and self.row_stripes and body0 <= row <= body1:
            first = max(size_of.get("firstRowStripe", 1), 1)
            second = max(size_of.get("secondRowStripe", 1), 1)
            got = stripe(body0, row, first, second, want_first=kind == "firstRowStripe")
            if got is None:
                return None
            r = (got[0], c0, min(got[1], body1), c1)
        elif kind in ("firstColumnStripe", "secondColumnStripe") and self.column_stripes and body0 <= row <= body1:
            first = max(size_of.get("firstColumnStripe", 1), 1)
            second = max(size_of.get("secondColumnStripe", 1), 1)
            got = stripe(c0, col, first, second, want_first=kind == "firstColumnStripe")
            if got is None:
                return None
            r = (body0, got[0], body1, min(got[1], c1))
        if r is None or not (r[0] <= row <= r[2] and r[1] <= col <= r[3]):
            return None
        return r


#: The order in which table style elements apply, later ones over earlier ones.
ORDER = (
    "wholeTable", "firstColumnStripe", "secondColumnStripe", "firstRowStripe", "secondRowStripe", "lastColumn",
    "firstColumn", "headerRow", "totalRow", "firstHeaderCell", "lastHeaderCell", "firstTotalCell", "lastTotalCell",
)  # fmt: skip


def element_for_cell(look: Partial, region: tuple[int, int, int, int], row: int, col: int) -> Partial:
    """What an element sets for a cell of its region: the outer borders on the edges, the inner between."""
    p: Partial = {k: v for k, v in look.items() if not k.startswith("border_")}
    r0, c0, r1, c1 = region
    for target, outer, inner, on_edge in ((0, 0, 5, col == c0), (1, 1, 5, col == c1), (2, 2, 6, row == r0),
                                          (3, 3, 6, row == r1)):  # fmt: skip
        sk, ck = SIDE_KEYS[outer if on_edge else inner]
        if sk in look:
            tk, tck = SIDE_KEYS[target]
            p[tk] = look[sk]
            p[tck] = look.get(ck, NOTHING)
    return p
