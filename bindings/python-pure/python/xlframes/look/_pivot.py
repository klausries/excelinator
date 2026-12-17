# SPDX-License-Identifier: MIT OR Apache-2.0
"""Where the pivot tables of a workbook lie (`xl_look::pivot`).

Excel draws a pivot table's cells in its pivot style, which depends on the table's layout:
that is not worked out, and what it could set is marked as not certain.
"""

from __future__ import annotations

from dataclasses import dataclass

from xlframes.model import parse_u32
from xlframes.xlsx import Package, PackageError, decode, resolve_target

from ._table import parse_range
from ._tree import Node, parse_tree

__all__ = ["PivotArea", "pivot_areas"]


@dataclass
class PivotArea:
    """A pivot table: its name, the range it fills (0-based, inclusive) and its style."""

    name: str
    area: tuple[int, int, int, int]
    style: str | None


def _tree(pkg: Package, name: str) -> Node | None:
    try:
        return parse_tree(decode(pkg.read(name)))
    except (PackageError, ValueError):
        return None


def pivot_areas(data: bytes) -> list[list[PivotArea]]:
    """The pivot tables of each sheet of an `.xlsx` package; unreadable parts give none."""
    try:
        pkg = Package(data)
        root = pkg.relationships("")
        rel = root.first_ending("/officeDocument")
        book = resolve_target("", rel.target) if rel is not None else None
        if book is None:
            return []
        tree = _tree(pkg, book)
        book_rels = pkg.relationships(book)
    except PackageError:
        return []
    sheets = tree.find("sheets") if tree is not None else None
    if sheets is None:
        return []
    out: list[list[PivotArea]] = []
    for s in sheets.all("sheet"):
        found: list[PivotArea] = []
        rid = s.get("id")
        r = book_rels.by_id(rid) if rid is not None else None
        part = resolve_target(book, r.target) if r is not None else None
        if part is not None:
            try:
                rels = pkg.relationships(part)
            except PackageError:
                rels = None
            for x in rels.items if rels is not None else ():
                if not x.rel_type.endswith("/pivotTable"):
                    continue
                p = resolve_target(part, x.target)
                d0 = _tree(pkg, p) if p is not None else None
                d = d0.child("pivotTableDefinition") if d0 is not None else None
                loc = d.child("location") if d is not None else None
                ref = loc.get("ref") if loc is not None else None
                area = parse_range(ref) if ref is not None else None
                if d is None or loc is None or area is None:
                    continue
                # Page fields stand above the table, one row each, then an empty row.
                rp = loc.get("rowPageCount")
                pages = (parse_u32(rp) if rp is not None else None) or 0
                if pages > 0:
                    area = (max(area[0] - (pages + 1), 0), area[1], area[2], area[3])
                info = d.child("pivotTableStyleInfo")
                found.append(PivotArea(name=d.get("name") or "", area=area, style=info.get("name") if info else None))
        out.append(found)
    return out
