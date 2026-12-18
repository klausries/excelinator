# SPDX-License-Identifier: MIT OR Apache-2.0
"""The pivot tables of a workbook, as the parts of its file say them (`xl_engine::pivots`).

Where each stands, what it is made from, its row and column fields and its values. One made from
a table of the store, with rows and values only, is offered as an analysis of that table (a
table made from another); one that is not stays in the workbook, and `why` says what keeps it
there.
"""

from __future__ import annotations

import re
from collections.abc import Sequence

from xlframes.xlsx import Book, Package, PackageError, decode, resolve_target
from xlframes.xlsx._xml import XmlError

from ._query import array, at, swap_remove

__all__ = ["attr", "excel_tables", "heads", "inside", "offered", "read", "table_name"]

_PIVOT_TABLE = "/relationships/pivotTable"
_PIVOT_CACHE = "/relationships/pivotCacheDefinition"
_SHEET = "/relationships/worksheet"


def heads(xml: str, tag: str) -> list[str]:
    """The start tags of the elements named `tag` in `xml`, each as the text inside `<…>`."""
    open_ = f"<{tag}"
    out: list[str] = []
    at = 0
    while True:
        start = xml.find(open_, at)
        if start < 0:
            break
        after = start + len(open_)
        at = after
        # `<field` is not `<fields`: the name ends where a space, `>` or `/` comes.
        if after >= len(xml) or xml[after] not in " >/\n\r\t":
            continue
        end = xml.find(">", start)
        if end < 0:
            break
        out.append(xml[start + 1 : end])
    return out


def attr(head: str, name: str) -> str | None:
    """The value of the attribute `name` in a start tag (as `heads` gives it)."""
    key = f' {name}="'
    at = head.find(key)
    if at < 0:
        return None
    at += len(key)
    end = head.find('"', at)
    if end < 0:
        return None
    value = head[at:end]
    return (
        value.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"')
        .replace("&apos;", "'")
    )  # fmt: skip


def inside(xml: str, tag: str) -> str:
    """What lies between `<tag …>` and `</tag>` (empty if the element is not there or closes itself)."""
    found = heads(xml, tag)
    if not found:
        return ""
    head = found[0]
    if head.endswith("/"):
        return ""
    k = xml.find(head)
    start = k + len(head) + 1 if k >= 0 else 0
    end = xml.find(f"</{tag}>", start)
    return xml[start : len(xml) if end < 0 else end]


def _text(p: Package, name: str) -> str | None:
    try:
        return decode(p.read(name))
    except (PackageError, XmlError):
        return None


def _stands(p: Package) -> list[tuple[str, str]]:
    """Where each pivot table stands: (its part, lower case and without `/`, the sheet whose part refers to it)."""
    out: list[tuple[str, str]] = []
    book = "/xl/workbook.xml"
    xml = _text(p, book)
    if xml is None:
        return out
    try:
        rels = p.relationships(book)
    except (PackageError, XmlError):
        return out
    for head in heads(xml, "sheet"):
        name, rid = attr(head, "name"), attr(head, "r:id")
        if name is None or rid is None:
            continue
        rel = rels.by_id(rid)
        if rel is None or not rel.rel_type.endswith(_SHEET):
            continue
        part = resolve_target(book, rel.target)
        if part is None:
            continue
        try:
            own = p.relationships(part)
        except (PackageError, XmlError):
            continue
        for r in own.items:
            if r.rel_type.endswith(_PIVOT_TABLE):
                t = resolve_target(part, r.target)
                if t is not None:
                    out.append((t.lstrip("/").lower(), name))
    return out


def read(data: bytes) -> list[dict[str, object]]:
    """The pivot tables of the workbook in `data`.

    Each as `{"name", "sheet", "at", "source": {"table"} or {"sheet", "ref"}, "rows", "columns",
    "values": [{"name", "column", "how"}], "why"}`; `why` (missing when there is nothing) says what
    keeps it from being an analysis: `columns`, `calculated`, `filtered`, `grouped`, `shown_as`,
    `function <f>`, `source`.
    """
    try:
        p = Package(data)
    except PackageError:
        return []
    stands = _stands(p)
    parts = sorted(
        ("/" + n.lstrip("/") for n in p.names
         if n.lstrip("/").lower().startswith("xl/pivottables/pivottable") and n.endswith(".xml")),
        key=lambda n: (len(n.encode()), n.encode()),
    )  # fmt: skip
    out: list[dict[str, object]] = []
    for part in parts:
        one = _pivot(p, part, stands)
        if one is not None:
            out.append(one)
    return out


def _pivot(p: Package, part: str, stands: list[tuple[str, str]]) -> dict[str, object] | None:
    xml = _text(p, part)
    if xml is None:
        return None
    roots = heads(xml, "pivotTableDefinition")
    if not roots:
        return None
    try:
        rels = p.relationships(part).items
    except (PackageError, XmlError):
        rels = ()
    target = next((r.target for r in rels if r.rel_type.endswith(_PIVOT_CACHE)), None)
    cache_part = None if target is None else resolve_target(part, target)
    cache = None if cache_part is None else _text(p, cache_part)
    if cache is None:
        return None
    why: list[str] = []

    def because(w: str) -> None:
        if not why:
            why.append(w)

    # The fields of the cache: their names; a formula makes one calculated, a group grouped.
    cache_fields = heads(inside(cache, "cacheFields"), "cacheField")
    fields = [attr(h, "name") or "" for h in cache_fields]
    if any(attr(h, "formula") is not None for h in cache_fields):
        because("calculated")
    if "<fieldGroup" in cache:
        because("grouped")
    source: dict[str, object] | None = None
    sources = heads(cache, "worksheetSource")
    if sources:
        h = sources[0]
        if attr(h, "r:id") is not None:
            because("source")
        else:
            name, sheet, ref = attr(h, "name"), attr(h, "sheet"), attr(h, "ref")
            if name is not None:
                source = {"table": name}
            elif sheet is not None and ref is not None:
                source = {"sheet": sheet, "ref": ref}
    if source is None:
        because("source")

    def field(h: str) -> str | None:
        x = attr(h, "x")
        x = attr(h, "fld") if x is None else x
        k = int(x) if x is not None and re.fullmatch(r"[+-]?[0-9]+", x) is not None else None
        return fields[k] if k is not None and 0 <= k < len(fields) else None

    rows = [f for f in (field(h) for h in heads(inside(xml, "rowFields"), "field")) if f is not None]
    columns = [f for f in (field(h) for h in heads(inside(xml, "colFields"), "field")) if f is not None]
    if columns:
        because("columns")
    if "<calculatedItems" in xml or 't="formula"' in inside(xml, "pivotFields"):
        because("calculated")
    # Items hidden in a field, or a filter field with one item picked.
    if (
        ' h="1"' in inside(xml, "pivotFields")
        or any(attr(h, "item") is not None for h in heads(inside(xml, "pageFields"), "pageField"))
        or "<filters" in xml
    ):
        because("filtered")
    values: list[object] = []
    for h in heads(inside(xml, "dataFields"), "dataField"):
        column = field(h) or ""
        function = attr(h, "subtotal") or "sum"
        how = {"sum": "sum", "count": "count", "average": "mean", "max": "max", "min": "min"}.get(function)
        if how is None:
            because(f"function {function}")
            how = function
        shown = attr(h, "showDataAs")
        if shown is not None and shown != "normal":
            because("shown_as")
        name = attr(h, "name")
        values.append({"name": f"{how} {column}" if name is None else name, "column": column, "how": how})
    locations = heads(xml, "location")
    at = (attr(locations[0], "ref") if locations else None) or ""
    me = part.lstrip("/").lower()
    sheet = next((s for t, s in stands if t == me), None)
    one: dict[str, object] = {
        "name": attr(roots[0], "name") or "", "sheet": sheet, "at": at, "source": source, "rows": rows,
        "columns": columns, "values": values,
    }  # fmt: skip
    if why:
        one["why"] = why[0]
    return one


def _same(a: str, b: str) -> bool:
    return _ascii_lower(a) == _ascii_lower(b)


def _ascii_lower(s: str) -> str:
    return "".join(c.lower() if c.isascii() else c for c in s)


def offered(
    pivots: list[dict[str, object]], regions: Sequence[tuple[str, str, str]], tables: Sequence[tuple[str, str, str]]
) -> list[dict[str, object]]:
    """The pivot tables of `read` with the table of the store each is made from.

    (`table`, matched by the name of the Excel table or by sheet and range) and, for one that can
    be an analysis of it, the `spec` of that analysis (rows in `group`, sorted as the pivot table
    shows them, and its values); without such a table `why` is `no_table`. `regions`: the regions
    of the store as (name, sheet, range).
    """
    out: list[dict[str, object]] = []
    for p in pivots:
        s = at(p, "source")
        t, sh, r = at(s, "table"), at(s, "sheet"), at(s, "ref")
        # The sheet and range it is made from: an Excel table's, or the one written there.
        place: tuple[str, str] | None = None
        if isinstance(t, str):
            place = next(((sh2, r2) for n, sh2, r2 in tables if _same(n, t)), None)
        elif isinstance(sh, str) and isinstance(r, str):
            place = (sh, r.replace("$", ""))
        by_name = next((x for x in regions if _same(x[0], t)), None) if isinstance(t, str) else None
        by_place = (
            None
            if place is None
            else next((x for x in regions if _same(x[1], place[0]) and _same(x[2], place[1])), None)
        )
        found = by_name or by_place
        q = dict(p)
        if found is not None:
            table = found[0]
            q["table"] = table
            if q.get("why") is None:
                name = q.get("name")
                q["as"] = table_name(name if isinstance(name, str) else "")
                rows = q.get("rows")
                sort: list[object] = [{"column": c, "desc": False} for c in array(rows)]
                q["spec"] = {"source": table, "group": rows, "values": q.get("values"), "sort": sort}
        elif q.get("why") is None:
            q["why"] = "no_table"
        # `why` taken out as serde_json's `Map::remove` does (its place gets the last key), and put
        # back at the end where it is set.
        w = swap_remove(q, "why")
        if w is not None:
            q["why"] = w
        out.append(q)
    return out


def table_name(name: str) -> str:
    """A name a table can have for the name of a pivot table: what is not a letter, a digit or `_` becomes `_`.

    (`Umsatz je Region` → `Umsatz_je_Region`), not a digit first.
    """
    out = ""
    for ch in name:
        c = ch if ch.isalnum() or ch == "_" else "_"
        if not (c == "_" and out.endswith("_")):
            out += c
    out = out.strip("_")
    if not out:
        return "Pivot"
    if out[0].isascii() and out[0].isdigit():
        return f"_{out}"
    return out


def excel_tables(wb: Book) -> list[tuple[str, str, str]]:
    """The Excel tables of a workbook as (name, sheet, range)."""
    out: list[tuple[str, str, str]] = []
    for sheet in wb.sheets:
        for xml in sheet.tables:
            found = heads(xml, "table")
            if not found:
                continue
            head = found[0]
            name = attr(head, "displayName")
            name = attr(head, "name") if name is None else name
            ref = attr(head, "ref")
            if name is not None and ref is not None:
                out.append((name, sheet.name, ref))
    return out
