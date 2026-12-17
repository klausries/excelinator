# SPDX-License-Identifier: MIT OR Apache-2.0
"""Workbooks made by hand, part by part, so that every rule of the reader can be reached."""

from __future__ import annotations

import io
import zipfile

NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NSR = f'xmlns:r="{R}"'


def rels(*items: tuple[str, str, str]) -> str:
    body = "".join(f'<Relationship Id="{i}" Type="{R}/{t}" Target="{target}"/>' for i, t, target in items)
    return f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{body}</Relationships>'


def workbook(  # noqa: PLR0913
    *sheets: str,
    strings: str | None = None,
    styles: str | None = None,
    names: list[str] | None = None,
    date1904: bool = False,
    extra_rels: list[tuple[str, str, str]] | None = None,
    extra_parts: dict[str, bytes | str] | None = None,
    workbook_xml: str | None = None,
) -> bytes:
    """An `.xlsx` with the given sheet XML (the content of `<worksheet>`)."""
    names = names or [f"Sheet{i + 1}" for i in range(len(sheets))]
    sheet_tags = "".join(f'<sheet name="{n}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i, n in enumerate(names))
    pr = '<workbookPr date1904="1"/>' if date1904 else ""
    wb = workbook_xml or f"<workbook {NS} {NSR}>{pr}<sheets>{sheet_tags}</sheets></workbook>"
    items = [(f"rId{i + 1}", "worksheet", f"worksheets/sheet{i + 1}.xml") for i in range(len(sheets))]
    if strings is not None:
        items.append(("rS", "sharedStrings", "sharedStrings.xml"))
    if styles is not None:
        items.append(("rT", "styles", "styles.xml"))
    items.extend(extra_rels or [])
    parts: dict[str, bytes | str] = {
        "_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml")),
        "xl/workbook.xml": wb,
        "xl/_rels/workbook.xml.rels": rels(*items),
    }
    for i, s in enumerate(sheets):
        parts[f"xl/worksheets/sheet{i + 1}.xml"] = f"<worksheet {NS} {NSR}>{s}</worksheet>"
    if strings is not None:
        parts["xl/sharedStrings.xml"] = f"<sst {NS}>{strings}</sst>"
    if styles is not None:
        parts["xl/styles.xml"] = f"<styleSheet {NS}>{styles}</styleSheet>"
    parts.update(extra_parts or {})
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for name, body in parts.items():
            z.writestr(name, body.encode() if isinstance(body, str) else body)
    return out.getvalue()


def data(*rows: str) -> str:
    """`<sheetData>` with the given rows."""
    return "<sheetData>" + "".join(rows) + "</sheetData>"
