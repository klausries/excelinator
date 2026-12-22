# SPDX-License-Identifier: MIT OR Apache-2.0
"""A table where the person says it is, as Excel's »Tabelle erstellen« makes one (`xl_engine::define`).

An Excel table over a range of a sheet, written into the store's workbook. The regions are
found anew from it: an Excel table is taken as it is, and what it covers of a region found
before is no part of that one any more. The other regions keep their names, analyses are
worked out anew.
"""

from __future__ import annotations

import contextlib
from pathlib import Path

from xlframes.formula import col_name, parse_cell_ref
from xlframes.frame._typed import Area
from xlframes.model._rust import ascii_lower, eq_ascii
from xlframes.regions import Known, regions_like
from xlframes.regions._find import area_of
from xlframes.regions._text import debug, is_alphabetic, is_alphanumeric, trim
from xlframes.xlsx import KIND_TEXT, Book, Package, PackageError, decode, read_book, resolve_target
from xlframes.xlsx._opc import Parts
from xlframes.xlsx._package import TargetMode

from . import _said, _store, _tables
from ._backend import Backend
from ._said import StoreError

__all__ = ["define_table", "table_name_ok", "where_is"]

_SHEET = "/relationships/worksheet"
_TABLE_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/table"
_TABLE_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"
_R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"


def _escaped(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def table_name_ok(name: str) -> bool:
    """Whether `name` can name an Excel table: letters, digits, `_` and `.`, a letter or `_` first, no address."""
    first_ok = bool(name) and (is_alphabetic(name[0]) or name[0] == "_")
    return (
        first_ok
        and len(name) <= 255
        and all(is_alphanumeric(c) or c in "_." for c in name)
        and parse_cell_ref(name) is None
        and ascii_lower(name) not in {"r", "c"}
    )


def attr(head: str, name: str) -> str | None:
    key = f' {name}="'
    k = head.find(key)
    if k < 0:
        return None
    k += len(key)
    end = head.find('"', k)
    if end < 0:
        return None
    return (
        head[k:end]
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", '"')
        .replace("&apos;", "'")
    )


def heads(xml: str, tag: str) -> list[str]:
    open_ = f"<{tag} "
    out: list[str] = []
    rest = xml
    while (k := rest.find(open_)) >= 0:
        head = rest[k:]
        end = head.find(">")
        end = len(head) if end < 0 else end
        out.append(head[:end])
        rest = head[end:]
    return out


def _slash(part: str) -> str:
    return "/" + part.lstrip("/")


def _sheet_part(p: Parts, sheet: str) -> str:
    book = "/xl/workbook.xml"
    xml = decode(p.read(book))
    rels = p.relationships(book)
    for head in heads(xml, "sheet"):
        name = attr(head, "name")
        if name is not None and eq_ascii(name, sheet):
            rid = attr(head, "r:id")
            rel = None if rid is None else rels.by_id(rid)
            target = None if rel is None or not rel.rel_type.endswith(_SHEET) else resolve_target(book, rel.target)
            if target is None:  # pragma: no cover - a workbook read has the parts of its sheets
                raise StoreError("a sheet without its part")
            return _slash(target)
    raise StoreError(f"no sheet named {debug(sheet)}")  # pragma: no cover - `area_of` found the sheet


def _column_names(wb: Book, area: Area, *, header: bool) -> list[str]:
    width = area.last_col - area.first_col + 1
    if not header:
        return [f"Spalte{k}" for k in range(1, width + 1)]
    c = wb.cells
    names = [""] * width
    for i in range(len(c)):
        if c.sheet[i] == area.sheet and c.row[i] == area.first_row and area.first_col <= c.col[i] <= area.last_col:
            names[c.col[i] - area.first_col] = trim(c.text[i] or "") if c.kind[i] == KIND_TEXT else ""

    def at(k: int) -> str:
        return f"{col_name(area.first_col + k + 1)}{area.first_row + 1}"

    empty = next((k for k, n in enumerate(names) if not n), None)
    if empty is not None:
        msg = (
            f"the first row is to be the header, but {at(empty)} holds no label: write one there, or say that the "
            "range has no header"
        )
        raise StoreError(_said.said("header_empty", [at(empty)], msg))
    for k in range(width):
        if any(eq_ascii(n, names[k]) for n in names[:k]):
            msg = (
                f"the label {debug(names[k])} stands twice in the header: each column of a table has a name of its own"
            )
            raise StoreError(_said.said("header_twice", [names[k]], msg))
    return names


def _area_range(a: Area) -> str:
    return f"{col_name(a.first_col + 1)}{a.first_row + 1}:{col_name(a.last_col + 1)}{a.last_row + 1}"


def _overlap(a: Area, b: Area) -> bool:
    return (
        a.first_row <= b.last_row
        and b.first_row <= a.last_row
        and a.first_col <= b.last_col
        and b.first_col <= a.last_col
    )


#: A table of the package: part, id, name, range, the sheet's part.
_Table = tuple[str, int, str, str, str]


def _tables_of(p: Parts) -> list[_Table]:
    out: list[_Table] = []
    sheets = [
        _slash(stored)
        for stored, _ in p.entries.values()
        if ascii_lower(stored.lstrip("/")).startswith("xl/worksheets/sheet") and stored.endswith(".xml")
    ]
    for s in sheets:
        try:
            rels = p.relationships(s)
        except (PackageError, ValueError):  # pragma: no cover - a workbook read has readable relationships
            continue
        for rel in (r for r in rels.items if r.rel_type == _TABLE_REL):
            target = resolve_target(s, rel.target)
            if target is None:
                continue
            try:
                xml = decode(p.read(_slash(target)))
            except (PackageError, ValueError):
                continue
            found = heads(xml, "table")
            if not found:
                continue
            head = found[0]
            id_text = attr(head, "id")
            id_ = int(id_text) if id_text is not None and id_text.isdigit() and id_text.isascii() else 0
            name = attr(head, "displayName") or attr(head, "name") or ""
            out.append((_slash(target), id_, name, attr(head, "ref") or "", s))
    return out


def _with_table(data: bytes, wb: Book, sheet: str, range_: str, *, header: bool, name: str) -> bytes:  # noqa: PLR0913 - as in Rust
    area = area_of(wb, sheet, range_)
    if area is None:
        raise StoreError(f"{debug(range_)} is no range of the sheet {debug(sheet)}: write it like A1:D20")
    if area.last_row < area.first_row + int(header):
        under = " under its header" if header else ""
        raise StoreError(_said.said("table_rows", [range_], f"{range_} has no row of data{under}"))
    names = _column_names(wb, area, header=header)
    try:
        p = Parts(Package(data))
        sheet_part = _sheet_part(p, sheet)
        rels = p.relationships(sheet_part)
    except (PackageError, ValueError) as e:  # pragma: no cover - a workbook read has readable parts
        raise StoreError(str(e)) from e
    # The tables there are: their parts, ids, names and ranges.
    found = _tables_of(p)
    same = next((t for t in found if eq_ascii(t[2], name)), None)
    for t in found:
        if eq_ascii(t[2], name) or t[4] != sheet_part:
            continue
        other = area_of(wb, sheet, t[3])
        if other is not None and _overlap(other, area):
            msg = f"{range_} overlaps the Excel table {debug(t[2])} ({t[3]}): tables do not overlap"
            raise StoreError(_said.said("tables_overlap", [range_, t[2]], msg))
    id_ = same[1] if same is not None else max((t[1] for t in found), default=0) + 1
    columns = "".join(f'<tableColumn id="{k + 1}" name="{_escaped(n)}"/>' for k, n in enumerate(names))
    n = _escaped(name)
    ref = _area_range(area)
    head = "" if header else ' headerRowCount="0"'
    filter_ = f'<autoFilter ref="{ref}"/>' if header else ""
    xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        f'<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="{id_}" name="{n}" '
        f'displayName="{n}" ref="{ref}"{head} totalsRowShown="0">{filter_}<tableColumns count="{len(names)}">'
        f'{columns}</tableColumns><tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" '
        'showRowStripes="1" showColumnStripes="0"/></table>'
    )
    if same is not None:
        # The table of that name, given anew where it stands: its part takes the new range.
        if same[4] != sheet_part:
            msg = f"there is an Excel table {debug(same[2])} on another sheet"
            raise StoreError(_said.said("table_exists", [same[2]], msg))
        p.set(same[0], xml.encode())
        return p.to_bytes()
    k = 1
    while p.contains(f"/xl/tables/table{k}.xml"):
        k += 1
    part = f"/xl/tables/table{k}.xml"
    p.set(part, xml.encode())
    try:
        ct = p.content_types()
    except PackageError as e:  # pragma: no cover - a package read before has its content types
        raise StoreError(str(e)) from e
    ct.set_override(part, _TABLE_TYPE)
    p.set_content_types(ct)
    rid = rels.add(_TABLE_REL, f"../tables/table{k}.xml", TargetMode.INTERNAL)
    p.set_relationships(sheet_part, rels)
    # Its place in the sheet: among the sheet's table parts (at the end, before what extends the sheet).
    sheet_xml = decode(p.read(sheet_part))
    ns = "" if f'xmlns:r="{_R_NS}"' in sheet_xml else f' xmlns:r="{_R_NS}"'
    one = f'<tablePart{ns} r:id="{rid}"/>'
    end = sheet_xml.find("</tableParts>")
    empty = '<tableParts count="0"/>'
    if end >= 0:
        start = sheet_xml.find("<tableParts")
        start = end if start < 0 else start
        count = sheet_xml[start:end].count("<tablePart ") + 1
        gt = sheet_xml.find(">", start)
        head_end = (gt if gt >= 0 else start) + 1
        sheet_xml = f'{sheet_xml[:start]}<tableParts count="{count}">{sheet_xml[head_end:end]}{one}{sheet_xml[end:]}'
    elif (k_empty := sheet_xml.find(empty)) >= 0:
        sheet_xml = f'{sheet_xml[:k_empty]}<tableParts count="1">{one}</tableParts>{sheet_xml[k_empty + len(empty) :]}'
    else:
        k_ext = sheet_xml.find("<extLst")
        k_at = k_ext if k_ext >= 0 else sheet_xml.rfind("</worksheet>")
        if k_at < 0:  # pragma: no cover - a sheet that was read has its end
            raise StoreError("a sheet without its end")
        sheet_xml = f'{sheet_xml[:k_at]}<tableParts count="1">{one}</tableParts>{sheet_xml[k_at:]}'
    p.set(sheet_part, sheet_xml.encode())
    return p.to_bytes()


def define_table(b: Backend, dir_: Path, sheet: str, range_: str, *, header: bool, name: str) -> list[tuple[str, int]]:  # noqa: PLR0913 - as in Rust
    """Make the range of `sheet` an Excel table named `name` in the store's workbook; the regions with their rows."""
    name = trim(name)
    if not table_name_ok(name):
        msg = (
            f"{debug(name)} cannot be the name of a table: letters, digits and _, beginning with a letter or _, not a "
            "cell's address"
        )
        raise StoreError(_said.said("table_name", [name], msg))
    # (The data changed since go into the workbook first: the table is made of them.)
    if _store.pending(dir_):
        _store.run(b, dir_)
    wb, data = _store.read_workbook(dir_)
    range_ = trim(range_).replace("$", "").upper()
    out = _with_table(data, wb, sheet, range_, header=header, name=name)
    try:
        wb = read_book(out)
    except ValueError as e:  # pragma: no cover - the workbook was just read
        raise StoreError(str(e)) from e
    # The regions known stay what they are, but for the one of that name and those the table covers.
    m = _store.read_model(dir_)
    area = area_of(wb, sheet, range_)
    if area is None:  # pragma: no cover - the range was there a moment ago
        raise StoreError("the range is gone")
    known: list[Known] = [
        k
        for k in _store.known_regions(m, wb)
        if not eq_ascii(k.name, name) and not (k.area.sheet == area.sheet and _overlap(k.area, area))
    ]
    found = regions_like(wb, known)
    if not any(r.name == name and r.kind == "table" for r in found):
        raise StoreError(f"the table {debug(name)} was not found in the workbook again")
    # Regions there are no more: their files go (analyses stay, they are worked out anew).
    for r in _store.items(m.get("regions")):
        gone = _store.text(_store.at(r, "name"))
        if gone is not None and not any(f.name == gone for f in found):
            with contextlib.suppress(OSError):
                (dir_ / _store.file_name(gone)).unlink()
    _store.save_found(b, dir_, wb, out, found)
    # Calculated as Excel does, the analyses after it.
    report = _store.run(b, dir_)
    _tables.rederive(b, dir_)
    _store.write_outside(b, dir_)
    return report.regions


def where_is(model: object, name: str) -> tuple[str, str] | None:
    """What a store says of a table to give it anew (the sheet and range it has)."""
    listed = _store.at(model, "regions")
    if not _store.is_list(listed):
        return None
    r = next(
        (r for r in _store.items(listed) if (n := _store.text(_store.at(r, "name"))) is not None and eq_ascii(n, name)),
        None,
    )
    sheet, ref = _store.text(_store.at(r, "sheet")), _store.text(_store.at(r, "ref"))
    return None if sheet is None or ref is None else (sheet, ref)
