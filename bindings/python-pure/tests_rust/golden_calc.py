# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases of the engine's calculation (`_calc`, `_array`) worked out by the Rust engine.

Runs in the root environment (the Rust engine installed as `xlcells_engine`, its example programs
built under `target/quick/examples`):
`uv run python bindings/python-pure/tests_rust/golden_calc.py`.

Writes `bindings/python-pure/tests/golden/`:

- `calc.json`: workbooks with `xlcells_engine._engine.recalculation` of each (`rust`);
- `calc_baseline.json`: workbooks with the lines the example `baseline` writes for them, with
  fixed cells baked in and as inputs (`XL_PARAM`): `recalculation_opts` and the `lift_opts` report;
- `calc_reuse.json`: workbooks with what the example `reuse` prints for each (`reuse_check`).
"""

from __future__ import annotations

import base64
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import zipfile
from dataclasses import dataclass

from xlcells_engine import _engine

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "bindings/python-pure/tests/golden"
EXAMPLES = ROOT / "target/quick/examples"

NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NSR = f'xmlns:r="{R}"'


# --- workbooks -------------------------------------------------------------------------------


@dataclass(frozen=True)
class E:
    """An error value."""

    text: str


@dataclass(frozen=True)
class F:
    """A formula, with the value stored for it (None: none); `ref` makes it an array formula."""

    text: str
    value: object = None
    ref: str | None = None


def _esc(s: str) -> str:
    out = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    return out.replace("\r", "&#13;")


def _split(ref: str) -> tuple[str, int]:
    m = re.fullmatch(r"([A-Z]+)(\d+)", ref)
    if m is None:
        raise ValueError(ref)
    return m.group(1), int(m.group(2))


def _col_number(letters: str) -> int:
    n = 0
    for ch in letters:
        n = n * 26 + ord(ch) - 64
    return n


def cell_xml(ref: str, v: object) -> str:
    """One `<c>`: numbers, texts (inline), truth values, errors, formulas."""
    if isinstance(v, F):
        attr = f' t="array" ref="{v.ref}"' if v.ref is not None else ""
        f = f"<f{attr}>{_esc(v.text)}</f>"
        sv = v.value
        if sv is None:
            return f'<c r="{ref}">{f}</c>'
        if isinstance(sv, bool):
            return f'<c r="{ref}" t="b">{f}<v>{int(sv)}</v></c>'
        if isinstance(sv, int | float):
            return f'<c r="{ref}">{f}<v>{sv!r}</v></c>'
        if isinstance(sv, E):
            return f'<c r="{ref}" t="e">{f}<v>{_esc(sv.text)}</v></c>'
        return f'<c r="{ref}" t="str">{f}<v>{_esc(str(sv))}</v></c>'
    if isinstance(v, bool):
        return f'<c r="{ref}" t="b"><v>{int(v)}</v></c>'
    if isinstance(v, int | float):
        return f'<c r="{ref}"><v>{v!r}</v></c>'
    if isinstance(v, E):
        return f'<c r="{ref}" t="e"><v>{_esc(v.text)}</v></c>'
    if v is None:
        return f'<c r="{ref}"/>'
    return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{_esc(str(v))}</t></is></c>'


def sheet_xml(cells: dict[str, object], extra: str = "") -> str:
    """The content of `<worksheet>`: rows in order, cells in column order."""
    rows: dict[int, list[tuple[int, str]]] = {}
    for ref, v in cells.items():
        letters, row = _split(ref)
        rows.setdefault(row, []).append((_col_number(letters), cell_xml(ref, v)))
    body = "".join(f'<row r="{r}">' + "".join(x for _, x in sorted(rows[r])) + "</row>" for r in sorted(rows))
    return f"<sheetData>{body}</sheetData>{extra}"


def rels(*items: tuple[str, str, str]) -> str:
    body = "".join(f'<Relationship Id="{i}" Type="{R}/{t}" Target="{target}"/>' for i, t, target in items)
    return f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{body}</Relationships>'


@dataclass
class Sheet:
    """A sheet: its cells, extra XML after `sheetData`, and its tables (XML of the parts)."""

    cells: dict[str, object]
    name: str | None = None
    extra: str = ""
    tables: tuple[str, ...] = ()


def book(
    *sheets: Sheet | dict[str, object],
    names: tuple[tuple[str, str], ...] = (),
    calc_pr: str = "",
    externals: tuple[str, ...] = (),
    date1904: bool = False,
) -> bytes:
    """An `.xlsx` with these sheets, defined names (name, formula), `<calcPr>` and external link parts."""
    ss = [s if isinstance(s, Sheet) else Sheet(s) for s in sheets]
    sheet_tags = "".join(
        f'<sheet name="{_esc(s.name or f"Sheet{i + 1}")}" sheetId="{i + 1}" r:id="rId{i + 1}"/>'
        for i, s in enumerate(ss)
    )
    ext_tags = "".join(f'<externalReference r:id="rE{k + 1}"/>' for k in range(len(externals)))
    ext_xml = f"<externalReferences>{ext_tags}</externalReferences>" if externals else ""
    name_tags = "".join(f'<definedName name="{_esc(n)}">{_esc(v)}</definedName>' for n, v in names)
    names_xml = f"<definedNames>{name_tags}</definedNames>" if names else ""
    pr = '<workbookPr date1904="1"/>' if date1904 else ""
    wb = f"<workbook {NS} {NSR}>{pr}<sheets>{sheet_tags}</sheets>{ext_xml}{names_xml}{calc_pr}</workbook>"
    items = [(f"rId{i + 1}", "worksheet", f"worksheets/sheet{i + 1}.xml") for i in range(len(ss))]
    items += [(f"rE{k + 1}", "externalLink", f"externalLinks/externalLink{k + 1}.xml") for k in range(len(externals))]
    parts: dict[str, str] = {
        "_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml")),
        "xl/workbook.xml": wb,
        "xl/_rels/workbook.xml.rels": rels(*items),
    }
    table_no = 0
    for i, s in enumerate(ss):
        parts_xml = ""
        table_rels: list[tuple[str, str, str]] = []
        for t in s.tables:
            table_no += 1
            parts[f"xl/tables/table{table_no}.xml"] = t
            table_rels.append((f"rT{table_no}", "table", f"../tables/table{table_no}.xml"))
            parts_xml += f'<tablePart r:id="rT{table_no}"/>'
        if table_rels:
            parts[f"xl/worksheets/_rels/sheet{i + 1}.xml.rels"] = rels(*table_rels)
            parts_xml = f'<tableParts count="{len(table_rels)}">{parts_xml}</tableParts>'
        parts[f"xl/worksheets/sheet{i + 1}.xml"] = (
            f"<worksheet {NS} {NSR}>{sheet_xml(s.cells, s.extra)}{parts_xml}</worksheet>"
        )
    for k, x in enumerate(externals):
        parts[f"xl/externalLinks/externalLink{k + 1}.xml"] = x
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for name, body in parts.items():
            z.writestr(name, body.encode())
    return out.getvalue()


def table(name: str | None, ref: str, columns: list[str | None], *, display: str | None = None, extra: str = "") -> str:
    """The XML of a table part."""
    cols = "".join(
        f'<tableColumn id="{k + 1}" name="{_esc(c)}"/>' if c is not None else f'<tableColumn id="{k + 1}"/>'
        for k, c in enumerate(columns)
    )
    n = f' name="{_esc(name)}"' if name is not None else ""
    d = f' displayName="{_esc(display)}"' if display is not None else ""
    r = f' ref="{ref}"' if ref else ""
    return f'<table {NS} id="1"{n}{d}{r}{extra}><tableColumns count="{len(columns)}">{cols}</tableColumns></table>'


def external(sheets: list[str], cells: dict[int, dict[str, object]], names: tuple[tuple[str, str], ...] = ()) -> str:
    """The XML of an external link part: the other workbook's sheets, cached cells and names."""
    sn = "".join(f'<sheetName val="{_esc(s)}"/>' for s in sheets)
    dn = "".join(f'<definedName name="{_esc(n)}" refersTo="{_esc(v)}"/>' for n, v in names)
    data = ""
    for sid, cs in cells.items():
        body = ""
        for ref, v in cs.items():
            if isinstance(v, bool):
                body += f'<cell r="{ref}" t="b"><v>{int(v)}</v></cell>'
            elif isinstance(v, int | float):
                body += f'<cell r="{ref}"><v>{v!r}</v></cell>'
            elif isinstance(v, E):
                body += f'<cell r="{ref}" t="e"><v>{v.text}</v></cell>'
            else:
                body += f'<cell r="{ref}" t="str"><v>{_esc(str(v))}</v></cell>'
        data += f'<sheetData sheetId="{sid}"><row r="1">{body}</row></sheetData>'
    return (
        f'<externalLink {NS}><externalBook {NSR} r:id="rId1"><sheetNames>{sn}</sheetNames>'
        f"<definedNames>{dn}</definedNames><sheetDataSet>{data}</sheetDataSet></externalBook></externalLink>"
    )


def column(col: str, first: int, values: list[object]) -> dict[str, object]:
    """Cells of one column from row `first` down."""
    return {f"{col}{first + k}": v for k, v in enumerate(values)}


def down(col: str, first: int, last: int, formula: str, value: object = None) -> dict[str, object]:
    """A formula filled down: `{r}` in the formula is the row, `{p}` the row above, `{n}` the one below."""
    return {f"{col}{r}": F(formula.format(r=r, p=r - 1, n=r + 1), value) for r in range(first, last + 1)}


def singles(col: str, first: int, formulas: list[str | F]) -> dict[str, object]:
    """Single formulas one under the other (each its own run, being different)."""
    return {f"{col}{first + k}": (f if isinstance(f, F) else F(f)) for k, f in enumerate(formulas)}


def arrays(col: str, first: int, formulas: list[str]) -> dict[str, object]:
    """Single-cell array formulas one under the other."""
    return {f"{col}{first + k}": F(f, None, f"{col}{first + k}") for k, f in enumerate(formulas)}


# --- cases: recalculation ----------------------------------------------------------------------

#: A block of mixed values: A numbers, B mixed kinds, C texts, D more numbers, E truth values.
MIXED: dict[str, object] = {
    **column("A", 1, [1, 2, 3, 4, 5]),
    **column("B", 1, [10, "x", True, None, E("#N/A")]),
    **column("C", 1, ["a", "B", "c", "2", ""]),
    **column("D", 1, [2.5, -1, 0, 7, 1e20]),
    **column("E", 1, [True, False, True, False, True]),
    "F1": E("#DIV/0!"),
    "F2": E("#WEIRD"),
    "F3": F("1+1"),
    "G1": 45000,
    "G2": 0,
    "G3": 60,
    "G4": 59,
    "G5": -5,
}


def recalc_cases() -> list[tuple[str, bytes]]:
    out: list[tuple[str, bytes]] = []

    def add(name: str, data: bytes) -> None:
        out.append((name, data))

    # Runs and single cells of every result kind.
    add(
        "runs",
        book(
            {
                **column("A", 1, [1, 2, 3, 4, 5]),
                **column("B", 1, ["a", "b", "c", "d", "e"]),
                **down("C", 1, 5, "A{r}*2"),
                **down("D", 1, 5, 'B{r}&"!"'),
                **down("E", 1, 5, "A{r}>2"),
                **down("F", 1, 5, "1/(A{r}-3)"),
                **down("G", 1, 5, 'IF(A{r}>2,A{r},"small")'),
                **down("H", 1, 2, "A{r}-A{r}"),
                "I1": F("-0"),
                "I2": F("0*-1"),
            }
        ),
    )
    # Texts as Rust's `{:?}` writes them.
    add(
        "texts",
        book(
            {
                **column(
                    "A",
                    1,
                    [
                        'q"uote',
                        "back\\slash",
                        "line\nbreak",
                        "tab\there",
                        "cr\rhere",
                        "ctl_x0001_x",
                        "nul_x0000_x",
                        "e\u0301",
                        "nb\u00a0sp",
                        "ls\u2028x",
                        "kana\uff9e",
                        "zw\u200bx",
                        "\u00e9 \u00fc",
                        "del\x7f",
                        "pua\ue000",
                        "sp ace",
                    ],
                ),
                **{f"B{k}": F(f"A{k}") for k in range(1, 17)},
                "C1": F('"x"&CHAR(10)&"y"'),
            }
        ),
    )
    # Formulas the parser refuses; a defined name spelled like a cell.
    add(
        "unparsed",
        book(
            {
                "A1": 1,
                "B1": F("SUM(("),
                "B2": F("1+"),
                "B3": F("1+"),
                "B4": F("1+"),
                "C1": F("NXB3*2"),
                "C2": F("A1*2"),
            },
            names=(("NXB3", "Sheet1!$A$1"),),
        ),
    )
    add("unparsed run", book({**column("A", 1, [1, 2, 3]), **down("B", 1, 3, "A{r}+"), **down("C", 1, 3, "B{r}")}))
    # A column reading its own earlier rows.
    add(
        "own column",
        book(
            {
                **column("A", 1, [1, 2, 3, 4, 5, 6]),
                "B1": 0,
                **down("B", 2, 6, "B{p}+A{r}"),
                "C1": "s",
                **down("C", 2, 6, 'C{p}&"x"'),
                "D1": 1,
                **down("D", 2, 6, "IF(D{p}>2,D{p},D{p}+1)"),
                "E1": 1,
                **down("E", 2, 6, "E{p}+1>3"),
                "F1": E("#N/A"),
                **down("F", 2, 6, "F{p}+1"),
                "G1": True,
                **down("G", 2, 6, "G{p}*2"),
                **down("H", 1, 6, "IF(A{r}=1,0,H{p}+1)"),
                "I2": F("1"),
                **down("I", 3, 6, 'I{p}&""'),
            }
        ),
    )
    # Guards: rows the translation does not hold for.
    add(
        "guards",
        book(
            {
                **column("A", 1, ["a", "b*", "c", "a", "b"]),
                **column("D", 1, ["a", "b", "c"]),
                **down("B", 1, 5, "MATCH(A{r},$D$1:$D$3,0)"),
                **down("C", 1, 5, "COUNTIF($D$1:$D$3,A{r})"),
                "E1": F("ISNA(B1)"),
                "E2": F("IFNA(B2,0)"),
                "E3": F("ERROR.TYPE(B3)"),
                "E4": F("B4+1"),
            }
        ),
    )
    # Errors as results, readers that ask which error, cells known only when evaluated.
    add(
        "errors",
        book(
            {
                **column("A", 1, [1, 0, 3]),
                **down("B", 1, 3, "1/A{r}"),
                "C1": F("ISERR(B2)"),
                "C2": F("B2+1"),
                "C3": F("ISNA(B2)"),
                "D1": F('INDIRECT("A1")'),
                "D2": F("OFFSET(A1,A1,0)"),
                "D3": F("SUM(OFFSET(A1,0,0,A3,1))"),
                "E1": F("FOOBAR(1)"),
                "E2": F("E1+1"),
                "E3": F("ISERR(E1)"),
            }
        ),
    )
    add("errors only", book({**column("A", 1, [1, 0]), "B1": F("1/A2"), "B2": F("ISERR(B1)"), "B3": F("B1*2")}))
    # Precision as displayed.
    add(
        "precision as displayed",
        book({"A1": 1, "B1": F("A1/3"), "B2": F("B1*3")}, calc_pr='<calcPr fullPrecision="0"/>'),
    )
    add("precision false", book({"A1": 1, "B1": F("A1/3")}, calc_pr='<calcPr fullPrecision="false" iterate="true"/>'))
    # Circular references: not iterated, iterated and settling, iterated and not settling.
    cyc = {"A1": F("B1/2+1", 1.9), "B1": F("A1", 1.9), "C1": F("A1*2"), "D1": F("C1+1")}
    add("cycle", book(cyc))
    add("cycle iterate", book(cyc, calc_pr='<calcPr iterate="1" iterateCount="200" iterateDelta="0.000001"/>'))
    add("cycle iterate bad settings", book(cyc, calc_pr='<calcPr iterate="true" iterateCount="x" iterateDelta="-1"/>'))
    add("cycle iterate nan delta", book(cyc, calc_pr='<calcPr iterate="1" iterateDelta="NaN" iterateCount="5"/>'))
    add(
        "cycle diverges",
        book(
            {"A1": F("B1*2+1", 1), "B1": F("A1", 1), "C1": F("A1+1")},
            calc_pr='<calcPr iterate="1" iterateCount="10"/>',
        ),
    )
    add(
        "cycle blank start",
        book(
            {"A1": F("B1/2+1"), "B1": F("A1"), "C1": F("B1+1"), "D1": 3},
            calc_pr='<calcPr iterate="1" iterateCount="100"/>',
        ),
    )
    add(
        "cycle text",
        book(
            {"A1": F('IF(B1="x","y","x")', "x"), "B1": F("A1", "x"), "C1": F("1/0")},
            calc_pr='<calcPr iterate="1" iterateCount="20"/>',
        ),
    )
    add(
        "cycle error",
        book(
            {"A1": F("B1+1", 1), "B1": F("IF(A1>3,1/0,A1)", 1)},
            calc_pr='<calcPr iterate="1" iterateCount="20"/>',
        ),
    )
    add(
        "cycle tiny follower",
        book(
            {"A1": F("B1*0.5+1", 2), "B1": F("A1", 2), "C1": F("A1*1000000"), "D1": F("C1-C1")},
            calc_pr='<calcPr iterate="1" iterateCount="400" iterateDelta="0.0000000001"/>',
        ),
    )
    add("calcPr other", book({"A1": 1, "B1": F("A1+1")}, calc_pr='<calcPr calcId="191029" fullPrecision="1"/>'))
    # A cycle that converges slowly: what reads it moves in every round, beyond the rounds allowed.
    add("not settled", book({"A1": F("B1*0.9+1", 1), "B1": F("A1", 1), "C1": F("A1*2"), "D1": F("C1+1")}))
    # Arrays: the result's first element, fixed arrays worked out at translation.
    add(
        "array corner",
        book(
            {
                **{f"A{r}": r for r in range(1, 402)},
                "C1": F("A1:A401*2", None, "C1"),
                "C2": F('IF(A1:A401>0,"pos","neg")', None, "C2"),
                "C3": F("A1:A401>3", None, "C3"),
                "C4": F("A1:A401/0", None, "C4"),
                "C5": F("FOO(A1:A401)", None, "C5"),
                "C6": F("INDEX(A1:A401*2,3)", None, "C6"),
                "C7": F("Z1:Z401", None, "C7"),
            }
        ),
    )
    add(
        "array small",
        book(
            {
                **MIXED,
                **arrays(
                    "H",
                    1,
                    [
                        "A1:A3*2",
                        "SUM(A1:A5*D1:D5)",
                        "SUM(B1:B5*2)",
                        "SUM((A1:A5>2)*A1:A5)",
                        "SUM(IF(A1:A5>2,A1:A5,0))",
                        "SUM(IF(A1:A5>2,A1:A5))",
                        "SUM(IF(B1:B5>2,1,0))",
                        "SUM(IF(A1:A5>2,A1:A5,))",
                        "SUM(IF(A1:A5>2,B1:B5,C1:C5))",
                        "SUM(IF(A1:A3,1,0)*A1:A3)",
                        "SUM(ROWS(A1:A5)*A1:A5)",
                        "SUM(COLUMNS(A1:D1)*A1:A5)",
                        "SUM(YEAR(G1:G5)*1)",
                        "SUM(MONTH(G1:G5)+0)",
                        "SUM(DAY(G1:G4)+0)",
                        "SUM(ABS(D1:D5)+0)",
                        "SUM(INT(D1:D5)+0)",
                        "SUM(NOT(A1:A5>2)*1)",
                        "SUM(NOT(B1:B5)*1)",
                        "SUM(NOT(C1:C5)*1)",
                        "SUM(ISNUMBER(B1:B5)*1)",
                        "SUM(ISTEXT(B1:B5)*1)",
                        "SUM(ISNONTEXT(B1:B5)*1)",
                        "SUM(ISBLANK(B1:B5)*1)",
                        "SUM(ISERROR(B1:B5)*1)",
                        "SUM(ISNA(F1:F3)*1)",
                        "SUM(ISERR(F1:F3)*1)",
                        "SUM(ISLOGICAL(B1:B5)*1)",
                        'SUM(SUM(A1:A5,TRUE,"3")*A1:A2)',
                        'SUM(SUM(A1:A5,"x")*A1:A2)',
                        "SUM(COUNT(A1:A5,B1:B5)*A1:A2)",
                        "SUM(MAX(A1:A5)*A1:A2)",
                        "SUM(MIN(D1:D5)*A1:A2)",
                        "SUM(AVERAGE(A1:A5)*A1:A2)",
                        "SUM(MAX(C1:C5)*A1:A2)",
                        "SUM(MIN(C1:C5)*A1:A2)",
                        "SUM(AVERAGE(C1:C5)*A1:A2)",
                        "SUM(SUM(B1:B5)*A1:A2)",
                        "SUM(SUM(F1:F3)*A1:A2)",
                        "SUM(INDEX(A1:D5,2,3)*A1:A2)",
                        "SUM(INDEX(A1:D5,2,0)*1)",
                        "SUM(INDEX(A1:D5,0,2)*1)",
                        "SUM(INDEX(A1:D1,3)*A1:A2)",
                        "SUM(INDEX(A1:A5,3)*A1:A2)",
                        "SUM(INDEX(A1:D5,9,1)*A1:A2)",
                        "SUM(INDEX(A1:D5,-1,1)*A1:A2)",
                        'SUM(INDEX(A1:D5,"x",1)*A1:A2)',
                        "SUM(INDEX(A1:D5,,2)*1)",
                        "SUM(INDEX(A1:D5,2.7,1.2)*A1:A2)",
                        "SUM(INDEX(A1:D5,1,1,1)*A1:A2)",
                        "SUM(TRUE()*A1:A5)",
                        "SUM(FALSE()*A1:A5)",
                        "SUM(TRUE(1)*A1:A5)",
                        "SUM(-A1:A5)",
                        "SUM(+A1:A5)",
                        "SUM(A1:A5%)",
                        "SUM(-C1:C5)",
                        "SUM((A1:A5)*1)",
                        "SUM(A1:A5^2)",
                        "SUM(A1:A5/D1:D5)",
                        "SUM(A1:A5-D1:D5)",
                        "SUM(0^(A1:A5-A1:A5))",
                        "SUM(D1:D5^400)",
                        "SUM(LEN(A1:A5&C1:C5))",
                        'SUM((A1:A5&B1:B5="1")*1)',
                        'SUM((E1:E5&""="TRUE")*1)',
                        "SUM((B1:B5=1)*1)",
                        "SUM((A1:A5<>3)*1)",
                        "SUM((A1:A5<3)*1)",
                        "SUM((A1:A5>3)*1)",
                        "SUM((A1:A5<=3)*1)",
                        "SUM((A1:A5>=3)*1)",
                        'SUM((C1:C5="b")*1)',
                        "SUM((E1:E5=TRUE)*1)",
                        "SUM((A1:A5=C1:C5)*1)",
                        "SUM((Z1:Z5=0)*1)",
                        'SUM((Z1:Z5="")*1)',
                        "SUM((Z1:Z5=FALSE)*1)",
                        "SUM((C1:C5=Z1:Z5)*1)",
                        "SUM((Z1:Z5=Z1:Z5)*1)",
                        "SUM((E1:E5=C1:C5)*1)",
                        "SUM((F1:F3=1)*1)",
                        "SUM((1=F1:F3)*1)",
                        "SUM((A1:A3=1)*1+(A1:A2=1))",
                        "SUM(A1:A5*1.5E+400)",
                        'SUM("3"*A1:A5)',
                        'SUM("x"*A1:A5)',
                        "SUM(#N/A*A1:A5)",
                        "SUM(Sheet1!A1:A5*1)",
                        "SUM(A1:A5*$A$1)",
                        "SUM(A1:A5*A1)",
                        "SUM(nm*A1:A5)",
                        "SUM(rng*1)",
                        "SUM(OFFSET(A1,0,0,3,1)*2)",
                        "SUM(OFFSET(A1,-5,0,3,1)*2)",
                        "SUM(OFFSET(A1,A1,0,3,1)*2)",
                        "SUM(A1:A5 A2:A3*2)",
                        "SUM(LINEST(A1:A5,D1:D5)*1)",
                        "SUM(VLOOKUP(A1:A5,A1:D5,2,0)*1)",
                        "SUM(A1:A5*E1:E5)",
                        "SUM(IF(F1:F3,1,2))",
                        'SUM((C1:C5&"")*1)',
                        "SUM(N(A1:A5)*1)",
                        "SUM({1,2,3}*A1:A3)",
                        'SUM((D1:D5&"")*1)',
                        "SUM((1E+400&A1:A2)*1)",
                        "SUM((A1:A5&F1:F2)*1)",
                        "SUM((A1:A5)%*1)",
                        "SUM((0.000000001234&A1:A2)*1)",
                        "SUM(((1/3)&A1:A2)*1)",
                        "SUM((123456789012345678&A1:A2)*1)",
                        "SUM((0&A1:A2)*1)",
                        "SUM((-0.5&A1:A2)*1)",
                        "SUM((1E-20&A1:A2)*1)",
                        "SUM(A1:A3*rel)",
                        "SUM(A1:A3*cell)",
                        "SUM(mix)",
                        "SUM(A:D*1)",
                        "SUM(A1:A250*A300:XFD300)",
                        "SUM(IF(A1:A250>0,A300:XFD300))",
                        "SUM(offx*2)",
                        "SUM(A1:A3*big)",
                        "SUM(A1:A3*1E+400)",
                        "SUM((F1:F2&A1:A2)*1)",
                        "SUM((999999999999999.9&A1:A2)*1)",
                        "SUM(A1:D1048576*1)",
                    ],
                ),
            },
            names=(
                ("nm", "2"),
                ("rng", "Sheet1!$A$1:$A$5"),
                ("rel", "Sheet1!A$1"),
                ("cell", "Sheet1!$A$2"),
                ("mix", "Sheet1!$A$1:$A$3*Sheet1!$A$1+0"),
                ("offx", "OFFSET(Sheet1!$A$1,0,0,3,1)*1"),
                ("big", "1E+400"),
            ),
        ),
    )
    add(
        "array dates 1904",
        book(
            {
                **column("G", 1, [0, 1, 60, 3000000, -1, 45000]),
                **arrays(
                    "H", 1, ["SUM(YEAR(G1:G6)*1)", "SUM(MONTH(G1:G5)*1)", "SUM(DAY(G1:G2)*1)", 'SUM("1/2/2000"*G1:G2)']
                ),
            },
            date1904=True,
        ),
    )
    add(
        "array linest",
        book(
            {
                **column("A", 1, [1, 2, 3, 4, 5, 6]),
                **column("B", 1, [2, 4.1, 5.9, 8.2, 9.9, 12.1]),
                **column("C", 1, [1, 0, 1, 0, 1, 1]),
                **column("D", 1, [3, 1, 4, 1, 5, 9]),
                **column("E", 1, [1, 2, "x", 4, 5, 6]),
                **column("F", 1, [2, 4, 6, 8, 10, 12]),
                **column("G", 1, [1, 1, 1, 1, 1, 1]),
                **arrays(
                    "H",
                    1,
                    [
                        "SUM(LINEST(B1:B6,A1:A6)*1)",
                        "SUM(LINEST(B1:B6)*1)",
                        "SUM(LINEST(B1:B6,A1:A6,FALSE)*1)",
                        "SUM(IFERROR(LINEST(B1:B6,A1:A6,TRUE,TRUE),0))",
                        "SUM(LINEST(B1:B6,A1:A6,TRUE,TRUE)*1)",
                        "SUM(LINEST(B1:B6,A1:A6,FALSE,TRUE)*1)",
                        "SUM(LINEST(B1:B6,A1:C6,TRUE,TRUE)*1)",
                        "SUM(LINEST(B1:B6,C1:D6)*1)",
                        "SUM(LINEST(E1:E6,A1:A6)*1)",
                        "SUM(LINEST(B1:B6,E1:E6)*1)",
                        "SUM(LINEST(B1:B6,A1:A5)*1)",
                        "SUM(LINEST(A1:B1,A1:B1)*1)",
                        "SUM(LINEST(B1:B2,A1:C2)*1)",
                        "SUM(LINEST(F1:F6,A1:A6,TRUE,TRUE)*1)",
                        'SUM(LINEST(B1:B6,A1:A6,"x")*1)',
                        "SUM(LINEST(B1:B6,A1:A6,,TRUE)*1)",
                        "SUM(LINEST(B1:B6,,TRUE,TRUE)*1)",
                        "SUM(LINEST(B1:B6,G1:G6)*1)",
                        "SUM(LINEST(B1:B6,A1:A6,TRUE,TRUE,1)*1)",
                        "SUM(LINEST(B1:B1,A1:A1,TRUE,TRUE)*1)",
                        "SUM(LINEST(B1:B2,A1:A2,TRUE,TRUE)*1)",
                        "SUM(LINEST(F1:F6,A1:A6,FALSE,TRUE)*1)",
                        "SUM(LINEST(A1:A6*0,A1:A6,FALSE,TRUE)*1)",
                    ],
                ),
                **{
                    f"I{k}": F(f"INDEX(LINEST(B1:B6,A1:A6,TRUE,TRUE),{r},{c})")
                    for k, (r, c) in enumerate(
                        [(1, 1), (1, 2), (2, 1), (2, 2), (3, 1), (3, 2), (4, 1), (4, 2), (5, 1), (5, 2)], 1
                    )
                },
            }
        ),
    )
    # Tables: references to tables as the ranges they stand for.
    tbl = table("Sales", "A1:C5", ["qty", "price", "amount"], extra=' totalsRowCount="1"')
    add(
        "tables",
        book(
            Sheet(
                {
                    "A1": "qty",
                    "B1": "price",
                    "C1": "amount",
                    **column("A", 2, [1, 2, 3]),
                    **column("B", 2, [10, 20, 30]),
                    **down("C", 2, 4, "Sales[[#This Row],[qty]]*Sales[[#This Row],[price]]"),
                    "C5": F("SUBTOTAL(109,[amount])"),
                    "D2": F("SUM(Sales[qty])"),
                    "D3": F("SUM(Sales[#Totals])"),
                    "D4": F("COUNTA(Sales[#Headers])"),
                    "D5": F("COUNTA(Sales[#All])"),
                    "D6": F("SUM(Sales[#Data])"),
                    "D7": F("SUM(Sales[[#Data],[qty]:[price]])"),
                    "D8": F("SUM(Sales[@qty])"),
                    "D9": F("SUM(Sales[nothing])"),
                    "D10": F("SUM(Sales[])"),
                    "D11": F("SUM(Other[x])"),
                    "D12": F("SUM(Sales[[qty],[price]])"),
                    "D13": F("SUM(Sales[ qty ])"),
                    "D14": F("Sales[@qty]"),
                    "D15": F("SUM(Sales[[#Totals],[amount]])"),
                    "D16": F("SUM(Sales[#this row])"),
                    "D17": F("SUM(Sales[[price]:[qty]])"),
                    "D18": F("SUM(Sales[it's])"),
                    "D19": F("SUM(Sales[a'[b'])"),
                    "D20": F("SUM(Sales[[#Data] , [qty]])"),
                    "D21": F("SUM(Sales[[[qty]]])"),
                },
                tables=(tbl,),
            ),
            Sheet(
                {"A1": F("SUM(Sales[qty])"), "A2": F("SUM(Sales[@qty])"), "A3": F("Sales[[#This Row],[qty]]")},
                name="O'ther",
            ),
        ),
    )
    add(
        "tables odd",
        book(
            Sheet(
                {
                    "A1": "a",
                    "B1": "b",
                    **column("A", 2, [1, 2]),
                    **column("B", 2, [3, 4]),
                    "E1": "x",
                    **column("E", 2, [5, 6]),
                    "G1": 7,
                    "G2": 8,
                    "J2": 1,
                    "J3": 2,
                    "C1": F("SUM(T1[a])"),
                    "C2": F("SUM(T2[x])"),
                    "C3": F("SUM(T3[b])"),
                    "C4": F("SUM(T4[#Totals])"),
                    "C5": F("SUM(T5[a])"),
                    "C6": F("SUM(T6[g])"),
                    "C7": F("SUM(T7[a])"),
                    "C8": F("SUM(T8[#Headers])"),
                    "C9": F("SUM(T9[a])"),
                    "C10": F("SUM(T1[#Totals])"),
                    "C11": F("SUM(t1[A])"),
                    "C12": F("SUM([a])"),
                    "C13": F("SUM(T10[j])"),
                    "C14": F("SUM(T11[a])"),
                },
                tables=(
                    table("T1", "A1:B3", ["a", "b"]),
                    table(None, "E1:E3", ["x"], display="T2"),
                    table("T3", "", ["b"]),
                    table("T4", "A1A3", ["a"]),
                    table("T5", "A1:ZZZZ9", ["a"]),
                    table("T6", "G1:G2", ["g"], extra=' headerRowCount="0"'),
                    table("T7", "A1:B3", [None, "a"], extra=' headerRowCount="x" totalsRowCount="y"'),
                    table("T8", "J1:J3", ["j"], extra=' headerRowCount="0"'),
                    table("T9", "A1:A3", ["a"], extra=' name="T9"'),
                    table("T10", "J1:J3", ["j"], extra=' comment="a&amp;b&lt;&gt;&quot;&apos;"'),
                    "<table " + NS + ' name="T11" ref="A1:A3"',
                    "<table " + NS + ' displayName="T12 ref="A1:A3"/>',
                    "<other/>",
                    table(None, "A1:A3", ["a"]),
                    table("T13", "A1:1A", ["a"]),
                    "<table " + NS + ' name="T14>x" ref="A1:A3"/>',
                ),
            ),
        ),
    )
    # Today's functions written as the classic ones.
    add(
        "modern",
        book(
            {
                **column("A", 1, [1, 2, 3, 4]),
                **column("B", 1, ["a", "b", "c", "d"]),
                **column("C", 1, [10, 20, 30, 40]),
                **singles(
                    "D",
                    1,
                    [
                        "IFS(A1>2,1,A1>1,2)",
                        "_xlfn.IFS(A2>2,1,TRUE,3)",
                        "IFS(A1>2)",
                        'SWITCH(A2,1,"one",2,"two","other")',
                        'SWITCH(A3,1,"one",2,"two")',
                        "SWITCH(A1)",
                        "IFNA(MATCH(9,A1:A4,0),-1)",
                        "IFNA(1)",
                        "XMATCH(3,A1:A4)",
                        "XMATCH(3,A1:A4,0,1)",
                        "XMATCH(3,A1:A4,,)",
                        "XMATCH(3,A1:A4,1)",
                        "XMATCH(3,A1:A4,0,-1)",
                        "XMATCH(3)",
                        "XLOOKUP(3,A1:A4,C1:C4)",
                        'XLOOKUP(9,A1:A4,C1:C4,"none")',
                        "XLOOKUP(9,A1:A4,C1:C4,,0,1)",
                        "XLOOKUP(3,A1:A4,A1:C4)",
                        "XLOOKUP(3,A1:A4,C1:C4,-1,(0),+1)",
                        "XLOOKUP(3,A1:A4,C1:C4,0,-1)",
                        "XLOOKUP(3,A1:A4,C1:C4,0, 0 ,1)",
                        "XLOOKUP(3,A1:A4,C1)",
                        "XLOOKUP(3,A1:A4,(C1:C4))",
                        "XLOOKUP(3,A1:A4,A1:A4 C1:C4)",
                        "XLOOKUP(3,A1:A4,A1:C1)",
                        "XLOOKUP(3,A1:A4,nm)",
                        "XLOOKUP(3,A1:A4,C1:INDEX(C1:C4,4))",
                        "IFNA(_xlws.SORT(A1),1)",
                        "IFNA(SUM(Sales[[[qty]]]),1)",
                        "XLOOKUP(3,A1:A4,C1:C4,0,A1)",
                        "XLOOKUP(3,A1:A4,C1:C4,0,-A1)",
                        'XLOOKUP(3,A1:A4,C1:C4,0,"0")',
                        "RANK.EQ(2,A1:A4)",
                        "_xlfn.RANK.EQ(2,A1:A4,1)",
                        "RANK.EQ(2)",
                        'CONCAT(B1,B2,"x")',
                        "CONCAT(B1:B4)",
                        "CONCAT()",
                        "LET(x,A1,y,x*2,y+x)",
                        "_xlfn.LET(_xlpm.x,A2,_xlpm.x*3)",
                        "LET(x,1,y)",
                        "LET(1,2,3)",
                        "LET(x,1,x,x+1,x)",
                        "_XLFN._XLFN.IFS(TRUE,1)",
                        "_xlws.SORT(A1:A4)",
                        "SUM(_xlfn.IFNA(A1,0),1)",
                        "LET(Sheet1!x,1,2)",
                        'IF(A1,"[x]",1)',
                    ],
                ),
            },
            names=(("nm", "Sheet1!$C$1:$C$4"),),
        ),
    )
    add("modern unparsed", book({"A1": 1, "B1": F("IFS(A1>0,1"), "B2": F("SUM(A1[x])")}))
    # Other workbooks: their cached cells and names as sheets `[n]Sheet`.
    ext1 = external(
        ["Data", "Other Sheet", "Third"],
        {0: {"A1": 5, "B1": "text", "C1": True, "D1": E("#N/A"), "E1": 2.5}, 1: {"A1": 7}, 7: {"A1": 9}},
        names=(
            ("rate", "Data!$A$1"),
            ("quoted", "'Other Sheet'!$A$1"),
            ("indexed", "[0]Data!$E$1"),
            ("empty", ""),
            ("weird", "'It''s'!A1+\"Data!x\"+Data.x!A1+$Data!A1"),
            ("open", "[abc]Data!A1"),
            ("unclosed", "'Data"),
            ("num", "1+2"),
            ("trail", "[1]Data!A1+[x"),
            ("q2", "'Data'+1"),
        ),
    )
    ext2 = external(["S"], {0: {"A1": 3}})
    add(
        "externals",
        book(
            {
                "A1": 1,
                **singles(
                    "B",
                    1,
                    [
                        "[1]Data!A1*2",
                        '[1]Data!B1&"!"',
                        "[1]Data!C1",
                        "[1]Data!D1",
                        "'[1]Other Sheet'!A1+1",
                        "[1]!rate*3",
                        "[1]!quoted",
                        "[1]!indexed",
                        "[2]S!A1",
                        "[1]Data!Z9",
                        "[1]!nothing",
                        "[1]!weird",
                        "[1]!open",
                        "[1]!num",
                        "[1]!trail",
                    ],
                ),
            },
            externals=(ext1, ext2, "<externalLink " + NS + "/>"),
        ),
    )
    add("externals empty", book({"A1": 1, "B1": F("A1+1")}, externals=("<externalLink " + NS + "/>",)))
    # Inputs: rows above the sheet, text columns, formulas without values, parsed text.
    add(
        "inputs",
        book(
            {
                **column("A", 1, [1, "2", "x", None, E("#N/A"), True]),
                "B1": F('""'),
                "B2": "t",
                **down("C", 1, 6, "A{r}+1"),
                **down("D", 2, 6, "A{p}*2"),
                **down("E", 1, 6, 'B{r}&"!"'),
                **down("F", 1, 6, 'IF(ISTEXT(A{r}),A{r},"no")'),
                **down("G", 1, 6, "VALUE(A{r})"),
                **down("H", 1, 6, "SUM(A$1:A{r})"),
                **down("I", 1, 6, 'N(A{r})&""'),
            }
        ),
    )
    # Fixed cells and ranges read by runs (inputs in the param mode).
    add(
        "fixed reads",
        book(
            {
                **column("A", 1, [1, 2, 3, 4]),
                **column("B", 1, ["k", "l", "m", "n"]),
                "Z1": 10,
                "Z2": "txt",
                "Z3": True,
                "Z4": E("#N/A"),
                **down("C", 1, 4, "A{r}*$Z$1"),
                **down("D", 1, 4, "B{r}&$Z$2"),
                **down("E", 1, 4, "A{r}/SUM($A$1:$A$4)"),
                **down("F", 1, 4, "A{r}+MAX($A$1:$A$4)+MIN($A$1:$A$4)+COUNT($A$1:$A$4)"),
                **down("G", 1, 4, "A{r}+$Z$3"),
                **down("H", 1, 4, "A{r}+$Z$9"),
                **down("I", 1, 4, "A{r}+STDEV($A$1:$A$4)"),
                **down("J", 1, 4, "A{r}+SUM($Z$1:$Z$4)"),
                **down("K", 1, 4, "VLOOKUP(A{r},$A$1:$B$4,2,0)"),
                **down("L", 1, 4, "A{r}+SUM($Y$1:$Y$4)"),
                **down("M", 1, 4, "A{r}*$A$1"),
            }
        ),
    )
    return out


def _col_letters(n: int) -> str:
    s = ""
    while n > 0:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


# --- cases: lift reports and param recalculation (example `baseline`) --------------------------


def baseline_cases() -> list[tuple[str, bytes]]:
    out: list[tuple[str, bytes]] = []

    def add(name: str, data: bytes) -> None:
        out.append((name, data))

    nums = column("A", 1, [1, 2, 3, 4, 5])
    add("lifted", book({**nums, **down("B", 1, 5, "A{r}*2", 0), **{f"B{r}": F(f"A{r}*2", 2 * r) for r in range(1, 6)}}))
    add(
        "kinds",
        book(
            {
                **nums,
                **column("Z", 1, ["a", "b", "c", "d", "e"]),
                **{f"B{r}": F(f"A{r}>2", r > 2) for r in range(1, 6)},
                **{f"C{r}": F(f'Z{r}&"!"', f"{'abcde'[r - 1]}!") for r in range(1, 6)},
                **{f"D{r}": F(f"1/(A{r}-3)", E("#DIV/0!") if r == 3 else 1 / (r - 3)) for r in range(1, 6)},
                **{f"E{r}": F(f"A{r}*3") for r in range(1, 6)},
                **{f"F{r}": F(f"A{r}+1", r + 2) for r in range(1, 6)},
                **{f"G{r}": F(f"A{r}>9", 1) for r in range(1, 6)},
                **{f"H{r}": F(f"A{r}+0", value=True) for r in range(1, 6)},
                **{f"I{r}": F(f'Z{r}&""', "zz") for r in range(1, 6)},
                **{f"J{r}": F(f"A{r}/0", 5) for r in range(1, 6)},
                **{f"K{r}": F(f"A{r}*1", "x") for r in range(1, 6)},
                **{f"L{r}": F(f"A{r}=A{r}", value=False) for r in range(1, 6)},
                **{f"M{r}": F(f"FOO(A{r})", 1) for r in range(1, 6)},
                **{f"N{r}": F(f"A{r}*4", 1e300) for r in range(1, 6)},
                "O1": F("A1+A2", 3),
                "O2": F("A2+A3", 5),
            }
        ),
    )
    add(
        "split cells",
        book(
            {
                **column("A", 1, [1, 2, 3, 4]),
                **column("D", 1, ["a", "b", "c"]),
                **column("E", 1, ["a", "b*", "c", "a"]),
                **{f"B{r}": F(f"OFFSET(A{r},A{r},0)", 1) for r in range(1, 5)},
                **{f"C{r}": F(f"MATCH(E{r},$D$1:$D$3,0)", 1) for r in range(1, 5)},
                **{f"F{r}": F(f"FOO(A{r})", 1) for r in range(1, 5)},
                **{f"G{r}": F(f"MATCH(E{r},$D$1:$D$3,0)") for r in range(1, 2)},
                "H1": F("E2", "b*"),
                "H2": F("MATCH(H1,$D$1:$D$3,0)", 1),
            }
        ),
    )
    add(
        "own and array",
        book(
            {
                **nums,
                "B1": 0,
                **{f"B{r}": F(f"B{r - 1}+A{r}", sum(range(2, r + 1))) for r in range(2, 6)},
                "C1": F("SUM(A1:A5*2)", 30, "C1"),
                "C2": F("SUM(A1:A5*2)", 30, "C2"),
                "C3": F("SUM(A1:A5*2)", 30, "C3"),
                **{f"D{r}": F(f"A{r}+$A$1", r + 1) for r in range(1, 6)},
                **{f"E{r}": F(f"A{r}+SUM($A$1:$A$5)", r + 15) for r in range(1, 6)},
                **{f"F{r}": F(f"A{r}+NOW()*0") for r in range(1, 6)},
            }
        ),
    )
    add(
        "externals lift",
        book(
            {
                **{f"B{r}": F(f"[1]Data!A{r}*2", 2 * r) for r in range(1, 4)},
            },
            externals=(external(["Data"], {0: {"A1": 1}}),),
        ),
    )
    add("blank only", book({**nums, **{f"B{r}": F(f"A{r}*2") for r in range(1, 6)}}))
    return out


# --- cases: translations on other data (example `reuse`) -----------------------------------------


def reuse_cases() -> list[tuple[str, bytes]]:
    out: list[tuple[str, bytes]] = []
    nums = column("A", 1, [1, 2, 3, 4, 5])
    out.append(
        (
            "reuse plain",
            book(
                {
                    **nums,
                    "Z1": 10,
                    "Z2": 3,
                    **column("Y", 1, [1, 2, 3, 4, 5]),
                    **{f"B{r}": F(f"A{r}*2", 2 * r) for r in range(1, 6)},
                    **{f"C{r}": F(f"A{r}*$Z$1", 10 * r) for r in range(1, 6)},
                    **{f"D{r}": F(f"A{r}/SUM($A$1:$A$5)", r / 15) for r in range(1, 6)},
                    **{f"E{r}": F(f"INDEX($Y$1:$Y$5,$Z$2)+A{r}", 3 + r) for r in range(1, 6)},
                    **{f"F{r}": F(f'IF(A{r}>2,"big","small")', "big" if r > 2 else "small") for r in range(1, 6)},
                    **{f"G{r}": F(f"FOO(A{r})", 1) for r in range(1, 6)},
                    **{f"H{r}": F(f"A{r}>2", r > 2) for r in range(1, 6)},
                    **{f"I{r}": F(f"1/(A{r}-3)", E("#DIV/0!") if r == 3 else 1 / (r - 3)) for r in range(1, 6)},
                    **{f"J{r}": F(f"OFFSET($A$1,$Z$2,0)+A{r}") for r in range(1, 6)},
                    **{f"K{r}": F(f"MATCH(A{r},$Y$1:$Y$5,0)", r) for r in range(1, 6)},
                    "L1": F("A1"),
                    "L2": F("1/0", 7),
                }
            ),
        )
    )
    out.append(("reuse cycle", book({"A1": F("B1+1", 1), "B1": F("A1", 1)})))
    out.append(("reuse extern", book({"B1": F("[1]Data!A1", 1)}, externals=(external(["Data"], {0: {"A1": 1}}),))))
    return out


# --- running the Rust side -------------------------------------------------------------------------


#: The recalculation cases taken in both modes too (those whose fixed cells and ranges become inputs).
BASELINE_TOO = (
    "runs",
    "own column",
    "guards",
    "errors",
    "inputs",
    "fixed reads",
    "externals",
    "unparsed run",
    "tables",
)


def run_baseline(cases: list[tuple[str, bytes]], param: bool) -> dict[str, list[str]]:  # noqa: FBT001
    """The lines `baseline` writes per case, without the path and the `program` line."""
    with tempfile.TemporaryDirectory() as d:
        root = pathlib.Path(d)
        for k, (_, data) in enumerate(cases):
            (root / f"c{k:03}.xlsx").write_bytes(data)
        env = dict(os.environ)
        env.pop("XL_PARAM", None)
        if param:
            env["XL_PARAM"] = "1"
        subprocess.run(  # noqa: S603 - the example programs of this repository
            [str(EXAMPLES / "baseline"), str(root / "out.txt"), str(root), "1"],
            check=True,
            env=env,
            capture_output=True,
        )
        lines = (root / "out.txt").read_text().splitlines()
        out: dict[str, list[str]] = {}
        for k, (name, _) in enumerate(cases):
            prefix = str(root / f"c{k:03}.xlsx") + "\t"
            out[name] = [
                ln[len(prefix) :]
                for ln in lines
                if ln.startswith(prefix) and not ln[len(prefix) :].startswith("program\t")
            ]
        return out


def trace_cases() -> list[tuple[str, bytes, dict[str, str], bool]]:
    """Workbooks with the environment that makes the engine write what it does to stderr.

    The flag says whether the lines come from the example `baseline` (the lift report), else from
    `recalculation`.
    """
    traced = book(
        {
            "A1": 1,
            "B1": F("A1*2"),
            "C1": F("FOO(1)"),
            "D1": F('"t"'),
            "E1": F("1/0"),
            "A2": F("B2/2+1", 1.5),
            "B2": F("A2", 1.5),
            "F1": F("MATCH(G1,H1:H2,0)"),
            "G1": "a*",
            "H1": "a",
        },
        calc_pr='<calcPr iterate="1" iterateCount="50"/>',
    )
    cyc = book({"A1": F("B1/2+1", 1.9), "B1": F("A1", 1.9), "C1": F("A1*2")})
    corner = book({**{f"A{r}": r for r in range(1, 402)}, "C1": F("FOO(A1:A401)", None, "C1")})
    kinds = dict(baseline_cases())["kinds"]
    return [
        ("trace", traced, {"XL_TRACE": "0,0,1;0,0,2;0,0,3;0,0,4;0,1,0;0,0,5;x;1,2;0,9,9", "XL_CYCLES": "1"}, False),
        ("cycles not iterated", cyc, {"XL_CYCLES": "1"}, False),
        ("array debug", corner, {"LIFT_DEBUG": "1"}, False),
        ("lift show", kinds, {"LIFT_SHOW": "", "LIFT_DEBUG": "1"}, True),
        ("lift show some", kinds, {"LIFT_SHOW": "FOO"}, True),
    ]


def run_traced(data: bytes, env_more: dict[str, str], lift: bool) -> str:  # noqa: FBT001
    """What the engine writes to stderr."""
    env = {k: v for k, v in os.environ.items() if k not in ("XL_TRACE", "XL_CYCLES", "LIFT_DEBUG", "LIFT_SHOW")}
    env.update(env_more)
    if lift:
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            (root / "a.xlsx").write_bytes(data)
            r = subprocess.run(  # noqa: S603 - the example programs of this repository
                [str(EXAMPLES / "baseline"), str(root / "out.txt"), str(root), "1"],
                check=True,
                env=env,
                capture_output=True,
                text=True,
            )
            return "".join(ln + "\n" for ln in r.stderr.splitlines() if " files, " not in ln)
    code = "import sys; from xlcells_engine import _engine; _engine.recalculation(sys.stdin.buffer.read())"
    r = subprocess.run(  # noqa: S603 - this Python, with the code above
        [sys.executable, "-c", code], input=data, env=env, capture_output=True, check=True
    )
    return r.stderr.decode()


def run_reuse(data: bytes) -> str:
    with tempfile.TemporaryDirectory() as d:
        root = pathlib.Path(d)
        (root / "a.xlsx").write_bytes(data)
        env = dict(os.environ)
        env["EXAMPLES"] = "60"
        r = subprocess.run(  # noqa: S603 - the example programs of this repository
            [str(EXAMPLES / "reuse"), str(root), "1"], check=True, env=env, capture_output=True, text=True
        )
        return r.stdout


def b64(data: bytes) -> str:
    return base64.b64encode(data).decode()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    only = sys.argv[1] if len(sys.argv) > 1 else "all"
    if only in ("all", "recalc"):
        cases = [{"name": n, "xlsx": b64(d), "rust": _engine.recalculation(d)} for n, d in recalc_cases()]
        (OUT / "calc.json").write_text(json.dumps(cases, indent=1, ensure_ascii=False) + "\n")
        print(f"calc.json: {len(cases)} cases")
    if only in ("all", "baseline"):
        extra = [(n, d) for n, d in recalc_cases() if n in BASELINE_TOO]
        bl = baseline_cases() + extra
        plain, param = run_baseline(bl, param=False), run_baseline(bl, param=True)
        cases = [
            {"name": n, "xlsx": b64(d), "rust": "\n".join(plain[n]) + "\n", "param": "\n".join(param[n]) + "\n"}
            for n, d in baseline_cases()
        ]
        cases += [
            {"name": n, "xlsx": b64(d), "rust": "\n".join(plain[n]) + "\n", "param": "\n".join(param[n]) + "\n"}
            for n, d in extra
        ]
        (OUT / "calc_baseline.json").write_text(json.dumps(cases, indent=1, ensure_ascii=False) + "\n")
        print(f"calc_baseline.json: {len(cases)} cases")
    if only in ("all", "traces"):
        cases = [
            {"name": n, "xlsx": b64(d), "env": env, "lift": lift, "rust": run_traced(d, env, lift)}
            for n, d, env, lift in trace_cases()
        ]
        (OUT / "calc_traces.json").write_text(json.dumps(cases, indent=1, ensure_ascii=False) + "\n")
        print(f"calc_traces.json: {len(cases)} cases")
    if only in ("all", "reuse"):
        cases = [{"name": n, "xlsx": b64(d), "rust": run_reuse(d)} for n, d in reuse_cases()]
        (OUT / "calc_reuse.json").write_text(json.dumps(cases, indent=1, ensure_ascii=False) + "\n")
        print(f"calc_reuse.json: {len(cases)} cases")


if __name__ == "__main__":
    main()
