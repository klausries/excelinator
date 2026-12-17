# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases for lookups, conditional aggregates and database functions of `engine._more`.

Runs in the root environment (the Rust engine installed as `xlcells_engine`):
`uv run python bindings/python-pure/tests_rust/golden_more_lookup.py`. Each case is a small
workbook built part by part; the Rust engine recalculates it and its text dump is the expected
value of `tests/test_engine_more_lookup.py`. Written to `tests/golden/more_lookup.json`.
"""

import base64
import io
import json
import pathlib
import re
import zipfile
from xml.sax.saxutils import escape

from xlcells_engine import _engine

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "tests" / "golden" / "more_lookup.json"

NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NSR = f'xmlns:r="{R}"'
PR = "http://schemas.openxmlformats.org/package/2006/relationships"

HIDDEN = ' hidden="1"'
Value = int | float | str | bool | None
Cells = dict[str, Value]


def rels(*items: tuple[str, str, str]) -> str:
    body = "".join(f'<Relationship Id="{i}" Type="{R}/{t}" Target="{target}"/>' for i, t, target in items)
    return f'<Relationships xmlns="{PR}">{body}</Relationships>'


def split(ref: str) -> tuple[int, str]:
    m = re.fullmatch(r"([A-Z]+)(\d+)", ref)
    if m is None:
        raise ValueError(ref)
    return int(m.group(2)), m.group(1)


def col_index(letters: str) -> int:
    n = 0
    for ch in letters:
        n = n * 26 + ord(ch) - 64
    return n


def cell_xml(ref: str, v: Value) -> str:
    if v is None:
        return f'<c r="{ref}"/>'
    if v == "~blank":  # an empty cell with a style: kept by the readers
        return f'<c r="{ref}" s="1"/>'
    if isinstance(v, bool):
        return f'<c r="{ref}" t="b"><v>{int(v)}</v></c>'
    if isinstance(v, int | float):
        return f'<c r="{ref}"><v>{v!r}</v></c>'
    if v.startswith("'"):
        return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{escape(v[1:])}</t></is></c>'
    if v.startswith("{="):
        return f'<c r="{ref}"><f t="array" ref="{ref}">{escape(v[2:-1])}</f></c>'
    if v.startswith("="):
        return f'<c r="{ref}"><f>{escape(v[1:])}</f></c>'
    if v.startswith("#"):
        return f'<c r="{ref}" t="e"><v>{escape(v)}</v></c>'
    return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{escape(v)}</t></is></c>'


def sheet_xml(cells: Cells, hidden: frozenset[int] = frozenset()) -> str:
    rows: dict[int, list[tuple[int, str]]] = {}
    for ref, v in cells.items():
        r, c = split(ref)
        rows.setdefault(r, []).append((col_index(c), cell_xml(ref, v)))
    for r in hidden:
        rows.setdefault(r, [])
    body = "".join(
        f'<row r="{r}"{HIDDEN if r in hidden else ""}>' + "".join(x for _, x in sorted(rows[r])) + "</row>"
        for r in sorted(rows)
    )
    return f"<worksheet {NS} {NSR}><sheetData>{body}</sheetData></worksheet>"


def book(
    *sheets: tuple[str, Cells],
    names: tuple[tuple[str, str], ...] = (),
    hidden: dict[int, frozenset[int]] | None = None,
    external: tuple[list[str], dict[tuple[int, str], Value]] | None = None,
) -> bytes:
    """An `.xlsx` with the given sheets (name, cells), defined names and one external workbook."""
    hidden = hidden or {}
    tags = "".join(
        f'<sheet name="{escape(n)}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i, (n, _) in enumerate(sheets)
    )
    ext = '<externalReferences><externalReference r:id="rE1"/></externalReferences>' if external else ""
    dn = "".join(f'<definedName name="{n}">{escape(t)}</definedName>' for n, t in names)
    dn = f"<definedNames>{dn}</definedNames>" if dn else ""
    wb = f"<workbook {NS} {NSR}><sheets>{tags}</sheets>{ext}{dn}</workbook>"
    items = [(f"rId{i + 1}", "worksheet", f"worksheets/sheet{i + 1}.xml") for i in range(len(sheets))]
    parts: dict[str, str] = {"_rels/.rels": rels(("rId1", "officeDocument", "xl/workbook.xml")), "xl/workbook.xml": wb}
    if external:
        items.append(("rE1", "externalLink", "externalLinks/externalLink1.xml"))
        snames, ecells = external
        sn = "".join(f'<sheetName val="{escape(s)}"/>' for s in snames)
        data = ""
        for k in range(len(snames)):
            rows: dict[int, str] = {}
            for (s, ref), v in sorted(ecells.items()):
                if s != k:
                    continue
                r, _ = split(ref)
                if isinstance(v, str):
                    x = f'<cell r="{ref}" t="str"><v>{escape(v)}</v></cell>'
                else:
                    x = f'<cell r="{ref}"><v>{v!r}</v></cell>'
                rows[r] = rows.get(r, "") + x
            data += f'<sheetData sheetId="{k}">' + "".join(f'<row r="{r}">{x}</row>' for r, x in sorted(rows.items()))
            data += "</sheetData>"
        parts["xl/externalLinks/externalLink1.xml"] = (
            f'<externalLink {NS} {NSR}><externalBook r:id="rId1"><sheetNames>{sn}</sheetNames>'
            f"<sheetDataSet>{data}</sheetDataSet></externalBook></externalLink>"
        )
        parts["xl/externalLinks/_rels/externalLink1.xml.rels"] = (
            f'<Relationships xmlns="{PR}"><Relationship Id="rId1" '
            f'Type="{R}/externalLinkPath" Target="other.xlsx" TargetMode="External"/></Relationships>'
        )
    if any(v == "~blank" for _, cells in sheets for v in cells.values()):
        items.append(("rS", "styles", "styles.xml"))
        parts["xl/styles.xml"] = (
            f'<styleSheet {NS}><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>'
        )
    parts["xl/_rels/workbook.xml.rels"] = rels(*items)
    for i, (_, cells) in enumerate(sheets):
        parts[f"xl/worksheets/sheet{i + 1}.xml"] = sheet_xml(cells, hidden.get(i, frozenset()))
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for name, body in parts.items():
            z.writestr(name, body)
    return out.getvalue()


def fill(column: str, first: int, last: int, template: str) -> Cells:
    """A formula filled down: `{r}` is the row, `{p}` the row before."""
    return {f"{column}{r}": template.format(r=r, p=r - 1, n=r + 1) for r in range(first, last + 1)}


def column(letter: str, values: list[Value], first: int = 1) -> Cells:
    return {f"{letter}{first + k}": v for k, v in enumerate(values)}


def at(**cells: Value) -> Cells:
    return dict(cells)


CASES: list[tuple[str, bytes]] = []


def case(name: str, *sheets: tuple[str, Cells], **kw: object) -> None:
    CASES.append((name, book(*sheets, **kw)))  # type: ignore[arg-type]


def one(name: str, cells: Cells, **kw: object) -> None:
    case(name, ("Sheet1", cells), **kw)


# --- data blocks used by several cases ------------------------------------------------------

KEYS = column("A", [1, 2, 2, 3, None, "b", "B", True, "#DIV/0!", "c"])  # mixed column of keys
VALS = column("B", [10, 20, 21, 30, 40, "x", "y", 50, 60, "#N/A"])
SORTED = column("A", [1, 3, 5, 7, 9]) | column("B", ["a", "c", "e", "g", "i"]) | column("C", [10, 30, 50, 70, 90])
DESC = column("A", [9, 7, 5, 3, 1]) | column("B", ["i", "g", "e", "c", "a"])
UNSORTED = column("A", [5, 1, 9, 3, 7, 2]) | column("B", ["e", "a", "i", "c", "g", "b"])


# --- MATCH ------------------------------------------------------------------------------------

one(
    "match_exact",
    KEYS
    | at(
        D1="=MATCH(2,$A$1:$A$10,0)",
        D2='=MATCH("b",$A$1:$A$10,0)',
        D3="=MATCH(99,$A$1:$A$10,0)",
        D4="=MATCH(3,$A$1:$A$10,)",
        D5='=MATCH("zz",$A$1:$A$10,0)',
        D6="=ISNA(MATCH(99,$A$1:$A$10,0))",
        D7="=MATCH(TRUE,$A$1:$A$10,0)",
        D8="=MATCH(1/0,$A$1:$A$10,0)",
        D9="=ISNA(MATCH(1/0,$A$1:$A$10,0))",
    ),
)
one(
    "match_key_per_row",
    KEYS
    | column("E", [2, "b", "zz", None, "B*", 3, "c", "?", 1.5, "#N/A"])
    | fill("F", 1, 10, "=MATCH(E{r},$A$1:$A$10,0)")
    | fill("G", 1, 10, "=ISNA(MATCH(E{r},$A$1:$A$10,0))"),
)
one(
    "match_numbers_only_keys",
    column("A", [1, 2, 3]) | column("E", ["a", "b", 2]) | fill("F", 1, 3, "=MATCH(E{r},$A$1:$A$3,0)"),
)
one(
    "match_text_only_keys",
    column("A", ["a", "b", "c"])
    | column("E", [1, "b", 2])
    | fill("F", 1, 3, "=MATCH(E{r},$A$1:$A$3,0)")
    | fill("G", 1, 3, "=MATCH(E{r},$A$1:$A$3,1)"),
)
one(
    "match_sorted",
    SORTED
    | column("E", [0, 1, 4, 9, 10, "d", "a", "", "z", 5])
    | fill("F", 1, 10, "=MATCH(E{r},$A$1:$B$1,1)")
    | fill("G", 1, 10, "=MATCH(E{r},$A$1:$A$5)")
    | fill("H", 1, 10, "=MATCH(E{r},$B$1:$B$5,1)")
    | at(I1="=MATCH(4,$A$1:$A$5,2)", I2='=MATCH("d",$B$1:$B$5)'),
)
one(
    "match_descending",
    DESC
    | column("E", [10, 9, 6, 1, 0, "j", "h", "a", "0", 4])
    | fill("F", 1, 10, "=MATCH(E{r},$A$1:$A$5,-1)")
    | fill("G", 1, 10, "=MATCH(E{r},$B$1:$B$5,-1)")
    | at(H1="=MATCH(6,$A$1:$A$5,-1)", H2='=MATCH("f",$B$1:$B$5,-1)'),
)
one(
    "match_unsorted",
    UNSORTED
    | column("E", [0, 1, 2.5, 4, 6, 8, 10, "a", "d", "j", "", "c"])
    | fill("F", 1, 12, "=MATCH(E{r},$A$1:$A$6,1)")
    | fill("G", 1, 12, "=MATCH(E{r},$B$1:$B$6,1)")
    | at(H1="=MATCH(4,$A$1:$A$6)", H2='=MATCH("d",$B$1:$B$6)', H3='=MATCH("zz",$B$1:$B$6)', H4='=MATCH("",$B$1:$B$6)'),
)
one(
    "match_unsorted_mixed",
    column("A", [3, "b", 1, "a", None, 2])
    | column("E", [1, 2, 3, "a", "b", "c"])
    | fill("F", 1, 6, "=MATCH(E{r},$A$1:$A$6,1)"),
)
one(
    "match_unsorted_text_below",
    column("A", ["m", "c", "x"])
    | at(
        D1='=MATCH("a",$A$1:$A$3,1)',
        D2='=MATCH("d",$A$1:$A$3,1)',
        D3='=MATCH("n",$A$1:$A$3,1)',
        D4='=MATCH("zz",$A$1:$A$3,1)',
        D5='=MATCH("c",$A$1:$A$3,1)',
    ),
)
one("match_unsorted_descending", UNSORTED | at(D1="=MATCH(4,$A$1:$A$6,-1)", D2='=MATCH("d",$B$1:$B$6,-1)'))
one(
    "match_modes",
    SORTED
    | column("F", [1, 0, -1])
    | at(
        E1="=MATCH(5,$A$1:$A$5,$F$2)",
        E2="=MATCH(5,$A$1:$A$5,F1)",
        E3="=MATCH(5,$A$1:$A$5,$G$1)",
        E4="=MATCH(5,$A$1:$A$5,1/0)",
        E5="=MATCH(5,$A$1:$A$5,0.5)",
        E6="=MATCH(5,$A$1:$A$5,-0.5)",
        E7="=MATCH(5,$A$1:$C$5,0)",
        E8="=MATCH(5,#REF!,0)",
        E9="=MATCH(5)",
        E10="=MATCH(5,$A$1:$A$5,0,1)",
        E11="=MATCH(5,$A$1:$C$1,0)",
        E12="=MATCH(5,$A$1,0)",
    ),
)
one("match_horizontal_run", column("A", [1, 2, 3]) | at(C1=1, D1=2, E1=3) | fill("B", 1, 3, "=MATCH(A{r},$C$1:$E$1,0)"))

# --- INDEX ------------------------------------------------------------------------------------

one(
    "index_forms",
    SORTED
    | at(
        E1="=INDEX($A$1:$C$5,2,3)",
        E2="=INDEX($A$1:$C$1,2)",
        E3="=INDEX($A$1:$A$5,4)",
        E4="=INDEX($A$1:$C$1,,3)",
        E5="=INDEX($A$1:$C$5,2)",
        E6="=INDEX($A$1:$C$5,1,1,1)",
        E7="=INDEX(#REF!,1)",
        E8="=INDEX($A$1:$C$5,9,1)",
        E9="=INDEX($A$1:$C$5,1,0)",
        E10="=INDEX($A$1:$C$5,0,1)",
        E11="=INDEX($A$1)",
        E12="=INDEX($A$1:$A$5,,1)",
        E13="=INDEX($A$1:$C$5,2.7,1.2)",
        E14="=INDEX($A$1:$C$5,-1,1)",
    ),
)
one(
    "index_own_row",
    SORTED
    | fill("D", 1, 5, "=INDEX($A$1:$C$5,0,2)")
    | fill("E", 1, 5, "=INDEX($A$1:$C$5,{r},0)")
    | fill("F", 1, 5, "=INDEX($A$1:$F$5,{r},0)")
    | at(B7="=INDEX($A$1:$C$5,0,2)", B8="=INDEX($A$1:$C$5,1,0)"),
)
one("index_empty", at(A1=None, D1="=INDEX($A$1:$B$3,1,1)", D2="=INDEX($A$1:$B$3,2,2)"))
one(
    "index_mixed",
    KEYS
    | VALS
    | fill("D", 1, 10, "=INDEX($B$1:$B$10,{r})")
    | fill("E", 1, 10, "=INDEX($A$1:$B$10,{r},1)")
    | at(F1="=INDEX($A$1:$A$3,2)"),
)
one("index_text_only", column("A", ["p", "q"]) | at(D1="=INDEX($A$1:$A$2,2)", D2="=INDEX($A$1:$A$2,3)"))

# --- LOOKUP -----------------------------------------------------------------------------------

one(
    "lookup_forms",
    SORTED
    | column("E", [0, 4, 9, 20, "c", "z"])
    | fill("F", 1, 6, "=LOOKUP(E{r},$A$1:$A$5,$C$1:$C$5)")
    | fill("G", 1, 6, "=LOOKUP(E{r},$A$1:$C$5)")
    | at(
        H1="=LOOKUP(4,$A$1:$C$1)",
        H2="=LOOKUP(4,#REF!)",
        H3="=LOOKUP(4,$A$1:$A$5,#REF!)",
        H4="=LOOKUP(4,$A$1:$B$5,$C$1:$C$5)",
        H5="=LOOKUP(6,$A$1:$A$5,$C$1:$C$2)",
        H6="=LOOKUP(4)",
        H7="=LOOKUP(3,$A$1:$C$1,$A$2:$C$2)",
        H8='=LOOKUP("d",$B$1:$B$5)',
        H9="=LOOKUP(9,$A$1:$B$2)",
    ),
)

# --- VLOOKUP / HLOOKUP through lookup_at / lookup_in --------------------------------------------

one(
    "vlookup_exact",
    KEYS
    | VALS
    | column("E", [2, "b", 99, "#N/A", 3, "c", 1, "B", "#DIV/0!", 0])
    | fill("F", 1, 10, "=VLOOKUP(E{r},$A$1:$B$10,2,FALSE)")
    | fill("G", 1, 10, "=ISNA(VLOOKUP(E{r},$A$1:$B$10,2,0))")
    | fill("H", 1, 10, "=VLOOKUP(E{r},$A$1:$B$10,3,0)")
    | fill("I", 1, 10, "=ISERR(VLOOKUP(E{r},$A$1:$B$10,2,0))"),
)
one(
    "vlookup_approx",
    SORTED
    | column("E", [0, 2, 9, 100, "b", "z"])
    | fill("F", 1, 6, "=VLOOKUP(E{r},$A$1:$C$5,3)")
    | fill("G", 1, 6, "=VLOOKUP(E{r},$A$1:$C$5,3,TRUE)")
    | fill("H", 1, 6, "=VLOOKUP(E{r},$B$1:$C$5,2,1)"),
)
one(
    "hlookup",
    at(A1=1, B1=2, C1=3, A2="x", B2="y", C2="#N/A")
    | column("E", [1, 2, 3, 4])
    | fill("F", 1, 4, "=HLOOKUP(E{r},$A$1:$C$2,2,FALSE)")
    | fill("G", 1, 4, "=ISNA(HLOOKUP(E{r},$A$1:$C$2,2,FALSE))")
    | fill("H", 1, 4, "=HLOOKUP(E{r},$A$1:$C$2,2)"),
)
one(
    "vlookup_moving_exact",
    column("A", [1, 2, 3, 4, 5, 6])
    | column("B", [10, 20, 30, 40, 50, 60])
    | column("D", [3, 1, 6, 2, 5, 9])
    | fill("E", 1, 6, "=VLOOKUP(D{r},$A$1:B{r},2,FALSE)")
    | fill("F", 1, 6, "=VLOOKUP(D{r},A{r}:$B$6,2,0)"),
)
one(
    "vlookup_moving_approx",
    column("A", [1, "a", 3, 4, "c", 6])
    | column("B", [10, 20, 30, 40, 50, 60])
    | column("D", [3, 1, 6, 2, "b", 9])
    | fill("E", 1, 6, "=VLOOKUP(D{r},$A$1:B{r},2,TRUE)")
    | fill("F", 1, 6, "=VLOOKUP(D{r},A{r}:$B$6,2)")
    | fill("G", 2, 6, "=VLOOKUP(D{r},$A$3:B{p},2)"),
)
one(
    "vlookup_moving_repeated",
    column("A", [1, 1, 3])
    | column("B", [10, 20, 30])
    | column("D", [1, 3, 1])
    | fill("E", 1, 3, "=VLOOKUP(D{r},$A$1:B{r},2,FALSE)"),
)
one(
    "vlookup_moving_other",
    column("A", [1, 2, 3])
    | column("B", [10, 20, 30])
    | column("D", [1, 3, 1])
    | column("C", [0, 1, 0])
    | fill("E", 1, 3, "=VLOOKUP(D{r},$A$1:B{r},2,C{r})")
    | fill("F", 1, 3, "=VLOOKUP(D{r},A{r}:B{r},2,FALSE)")
    | fill("G", 1, 3, "=VLOOKUP(D{r},A$1:B$3,2,FALSE)"),
    names=(("Moving", "Sheet1!$A$1:B1"),),
)
one(
    "vlookup_moving_name",
    column("A", [1, 2, 3])
    | column("B", [10, 20, 30])
    | column("D", [1, 3, 1])
    | fill("E", 1, 3, "=VLOOKUP(D{r},Moving,2,FALSE)"),
    names=(("Moving", "Sheet1!$A$1:B1"),),
)
one("vlookup_relative_table", column("A", [1, 2, 3]) | column("B", [10, 20, 30]) | at(E1="=VLOOKUP(1,A1:B3,2,FALSE)"))

# --- table() forms --------------------------------------------------------------------------

case(
    "table_forms",
    (
        "Sheet1",
        SORTED
        | at(
            E1="=MATCH(5,Keys,0)",
            E2="=MATCH(5,Broken,0)",
            E3="=INDEX(CHOOSE(2,$A$1:$A$5,$C$1:$C$5),3)",
            E4="=INDEX(CHOOSE(5,$A$1:$A$5,$C$1:$C$5),3)",
            E5="=INDEX(OFFSET($A$1,1,2,3,1),2)",
            E6="=INDEX(OFFSET($A$1,-5,0,2,1),1)",
            E7="=INDEX($A$1:INDEX($C$1:$C$5,3),2,3)",
            E8="=MATCH(5,$A$1:Other!$A$3,0)",
            E9="=ROWS(Keys:$C$5)",
            E10="=ROWS($A$1:#REF!)",
            E11="=ROWS(#REF!:$A$3)",
            E12="=INDEX(CHOOSE($A$1,$A$1:$A$5,$C$1:$C$5),3)",
            E13="=INDEX(CHOOSE(A1,$A$1:$A$5,$C$1:$C$5),3)",
            E14="=ROWS(2:4)",
            E15="=MATCH(5,Other!$A$1:$A$3,0)",
            E16="=INDEX(CHOOSE(1/0,$A$1:$A$5,$C$1:$C$5),3)",
            E17="=ROWS(CHOOSE(1))",
            E18="=ROWS(OFFSET($A$1,0,0,1,1))",
            E19="=COLUMNS($1:$3)",
            E20="=ROWS(Other!2:9)",
            E21="=ROWS(Keys2)",
        ),
    ),
    ("Other", column("A", [5, 6, 7])),
    names=(("Keys", "Sheet1!$A$1:$A$5"), ("Broken", "#REF!"), ("Keys2", "Keys")),
)
one(
    "table_offset_moving",
    column("A", [1, 2, 3, 4])
    | fill("B", 1, 3, "=INDEX(OFFSET($A$1,{p},0,2,1),1)")
    | fill("C", 1, 3, "=INDEX(OFFSET($A$1,A{r},0,2,1),1)"),
)

# --- ROW / COLUMN / ROWS / COLUMNS -------------------------------------------------------------

one(
    "row_column",
    fill("A", 1, 3, "=ROW()")
    | fill("B", 1, 3, "=COLUMN()")
    | fill("C", 1, 3, "=ROW(A{n})")
    | fill("D", 1, 3, "=ROW($A$5)")
    | fill("E", 1, 3, "=COLUMN(C{r})")
    | at(
        F1="=ROW(B2:C4)",
        F2="=COLUMN(B2:C4)",
        F3="=ROW(#REF!)",
        F4="=ROW(A1,A2)",
        F5="=ROWS($A$1:$B$3)",
        F6="=COLUMNS($A$1:$C$1)",
        F7="=ROWS(#REF!)",
        F8="=ROWS($A$1,$A$2)",
        F9="=ROW(Pos)",
        F10="=COLUMN(Pos)",
        F11="=ROW()",
        F12="=COLUMN()",
    ),
    names=(("Pos", "Sheet1!$C$7:$D$9"),),
)

# --- SUMPRODUCT -------------------------------------------------------------------------------

one(
    "sumproduct",
    column("A", [1, 2, 3, "x", None, True])
    | column("B", [4, 5, 6, 7, 8, 9])
    | column("C", [1, "#N/A", 2, 3, 4, 5])
    | at(
        E1="=SUMPRODUCT($A$1:$A$6,$B$1:$B$6)",
        E2="=SUMPRODUCT(($B$1:$B$6>5)*$B$1:$B$6)",
        E3="=SUMPRODUCT($A$1:$A$6,$B$1:$B$3)",
        E4="=SUMPRODUCT($B$1:$B$6,$C$1:$C$6)",
        E5="=SUMPRODUCT()",
        E6="=SUMPRODUCT(Nums,Nums)",
        E7="=SUMPRODUCT($B$1:B6)",
        E8="=SUMPRODUCT($B$1:$B$2,{1;2})",
        E9="=SUMPRODUCT(1/$B$1:$B$3)",
        E10="=SUMPRODUCT($B$1)",
        E11="=SUMPRODUCT($A:$A)",
        E12="=SUMPRODUCT(#REF!)",
        E13='=SUMPRODUCT(--($A$1:$A$6="x"))',
        E14="=SUMPRODUCT(OFFSET($B$1,0,0,3,1))",
        E15="=SUMPRODUCT(OFFSET($B$1,-3,0,3,1))",
        E16="=SUMPRODUCT(Other!B1:Other!B3)",
    ),
    names=(("Nums", "Sheet1!$B$1:$B$3"),),
)
one(
    "sumproduct_run",
    column("A", [1, 2, 3, 4, 5])
    | column("B", [2, "t", 2, None, "#N/A"])
    | fill("D", 1, 4, "=SUMPRODUCT(A{r}:B{r})")
    | fill("E", 1, 4, "=SUMPRODUCT(A{r}:A{n},B{r}:B{n})")
    | fill("F", 1, 4, "=SUMPRODUCT(A{r}*B{r})")
    | fill("G", 1, 4, "=SUMPRODUCT(A{r},B{r})"),
)
one(
    "sumproduct_large",
    column("A", [1, 2]) | at(D1="=SUMPRODUCT($A$1:$A$3000)", D2="=SUMPRODUCT(Big)"),
    names=(("Big", "Sheet1!$A$1:$B$1500"),),
)

# --- RANK -------------------------------------------------------------------------------------

one(
    "rank",
    column("A", [7, 3, 3, 9, "t", None, True])
    | column("D", [7, 3, 9, 4, "x"])
    | fill("E", 1, 5, "=RANK(D{r},$A$1:$A$7)")
    | fill("F", 1, 5, "=RANK(D{r},$A$1:$A$7,1)")
    | fill("G", 1, 5, "=RANK.EQ(D{r},$A$1:$A$7,0)")
    | fill("H", 1, 5, "=RANK(D{r},$A$1:$A$7,D{r})")
    | at(I1="=RANK(3,#REF!)", I2="=RANK(3)", I3="=RANK(3,$A$1:$A$7,1/0)", I4="=RANK(3,$B$1:$B$3)"),
)
one("rank_error", column("A", [7, "#DIV/0!", 3]) | at(D1="=RANK(3,$A$1:$A$3)"))
one("rank_own", column("A", [7, 3, 5]) | fill("B", 1, 3, "=RANK(A{r},$B$1:$B$3)"))

# --- COUNTA -----------------------------------------------------------------------------------

one(
    "counta",
    column("A", [1, "t", None, True, "#N/A", "=1+1"])
    | column("B", [1, None, "x"])
    | fill("D", 1, 3, "=COUNTA(A{r}:B{r})")
    | fill("E", 1, 3, "=COUNTA(A{r},B{r},1)")
    | at(
        F1="=COUNTA($A$1:$A$9)",
        F2="=COUNTA(Data)",
        F3="=COUNTA($A:$A)",
        F4='=COUNTA(1,"a",$A$1)',
        F5="=COUNTA($A$1:$A$9,#REF!)",
        F6="=COUNTA($4:$5)",
        F7="=COUNTA(#REF!)",
        F8="=COUNTA(A1:A4)",
        F9="=COUNTA(Other!$A$1:$A$400000)",
        F10="=COUNTA(OFFSET($A$1,0,0,2,1))",
    ),
    names=(("Data", "Sheet1!$A$1:$B$3"),),
)
case(
    "counta_large",
    ("Sheet1", at(A1=1, D1="=COUNTA($A$1:$B$300000)", D2="=COUNTA(Other!$A$1:$A$300000)")),
    ("Other", at(A1="x", A2=None, A299999=3, B5=1)),
)

# --- SUMIF and relatives ------------------------------------------------------------------------

CRIT_DATA = column("A", [1, 2, 3, "a", "ab", "b", None, "", "#N/A", True, "3", "a*b"]) | column(
    "B", [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, "t"]
)
CRITERIA = [
    ">2",
    "<2",
    ">=2",
    "<=2",
    "<>2",
    "=2",
    "2",
    "a*",
    "a?",
    "~*",
    "<>a*",
    "=",
    "",
    "<>",
    "a",
    "=ab",
    "<>b",
    ">a",
    "1e0",
    "*",
    "a~*b",
]
one(
    "sumif_fixed",
    CRIT_DATA
    | {f"D{k + 1}": f'=SUMIF($A$1:$A$12,"{c}",$B$1:$B$12)' for k, c in enumerate(CRITERIA)}
    | {f"E{k + 1}": f'=COUNTIF($A$1:$A$12,"{c}")' for k, c in enumerate(CRITERIA)}
    | {f"F{k + 1}": f'=AVERAGEIF($A$1:$A$12,"{c}",$B$1:$B$12)' for k, c in enumerate(CRITERIA)}
    | {f"G{k + 1}": f'=SUMIF($A$1:$A$12,"{c}")' for k, c in enumerate(CRITERIA)},
)
one(
    "sumif_fixed_values",
    CRIT_DATA
    | column("C", [2, "a", None, "*"])
    | at(
        D1="=SUMIF($A$1:$A$12,2,$B$1:$B$12)",
        D2="=SUMIF($A$1:$A$12,$C$1,$B$1:$B$12)",
        D3="=SUMIF($A$1:$A$12,$C$2,$B$1:$B$12)",
        D4="=SUMIF($A$1:$A$12,$C$3,$B$1:$B$12)",
        D5="=COUNTIF($A$1:$A$12,$C$4)",
        D6='=SUMIF($A$1:$A$12,">"&1,$B$1:$B$12)',
        D7="=COUNTIF($A$1:$A$12,1/0)",
        D8='=COUNTIF($A$1:$A$12,"<"&"b")',
        D9="=COUNTIF($A$1:$A$12,TRUE)",
        D10='=COUNTIF($A$1:$A$12,">"&$C$1)',
        D11='=SUMIF($A$1:$A$12,"<>",$B$1:$B$3)',
        D12='=AVERAGEIF($A$1:$A$12,"zz",$B$1:$B$12)',
        D13='=SUMIF($A$1:$A$12,"*",$C$1:$C$12)',
        D14='=SUMIF($A$1:$A$12,"=",$B$1:$B$12)',
        D15='=COUNTIF($A$1:$A$12,"="&"")',
        D16='=COUNTIF($A$1:$A$12,UPPER("ab"))',
    ),
)
one(
    "sumif_beyond",
    column("A", [1, None, 3])
    | column("B", [5, 6, 7])
    | at(
        D1='=COUNTIF($A$1:$A$10,"")',
        D2='=COUNTIF($A$1:$A$10,"<>1")',
        D3="=COUNTIF($A$1:$A$10,1)",
        D4='=COUNTIF($A$1:$A$10,"<>")',
        D5='=SUMIF($A$1:$A$10,"<>3",$B$1:$B$10)',
        D6='=COUNTIF($A:$A,"")',
        D7='=COUNTIF($A$1:$A$10,"<>x")',
    ),
)
one(
    "sumif_errors_summed",
    column("A", [1, 1, 2])
    | column("B", [5, "#DIV/0!", 7])
    | at(
        D1="=SUMIF($A$1:$A$3,1,$B$1:$B$3)",
        D2="=AVERAGEIF($A$1:$A$3,1,$B$1:$B$3)",
        D3="=COUNTIF($A$1:$A$3,1)",
        D4="=SUMIF($A$1:$A$3,2,$B$1:$B$3)",
        D5="=AVERAGEIF($A$1:$A$3,2,$B$1:$B$3)",
    ),
)
one(
    "sumif_per_row_small",
    CRIT_DATA
    | column("D", [1, 3, "a", "b", None, "x", "3", ">1", "#N/A", True])
    | fill("E", 1, 10, "=SUMIF($A$1:$A$12,D{r},$B$1:$B$12)")
    | fill("F", 1, 10, "=COUNTIF($A$1:$A$12,D{r})")
    | fill("G", 1, 10, "=AVERAGEIF($A$1:$A$12,D{r},$B$1:$B$12)")
    | fill("H", 1, 10, '=COUNTIF($A$1:$A$12,">"&D{r})')
    | fill("I", 1, 10, '=SUMIF($A$1:$A$12,"<>"&D{r},$B$1:$B$12)'),
)
one(
    "sumif_per_row_ops",
    column("A", [1, 2, 3, 4])
    | column("B", [1, 2, 3, 4])
    | column("D", [1, 2, 3, 4])
    | fill("E", 1, 4, '=COUNTIF($A$1:$A$4,"<"&D{r})')
    | fill("F", 1, 4, '=COUNTIF($A$1:$A$4,"<="&D{r})')
    | fill("G", 1, 4, '=COUNTIF($A$1:$A$4,">="&D{r})')
    | fill("H", 1, 4, '=COUNTIF($A$1:$A$4,"="&D{r})')
    | fill("I", 1, 4, '=COUNTIF($A$1:$A$4,"x"&D{r})')
    | fill("J", 1, 4, "=COUNTIF($A$1:$A$4,D{r}>2)")
    | fill("K", 1, 4, '=COUNTIF($A$1:$A$4,"<"&TEXT(D{r},"0"))')
    | fill("L", 1, 4, '=SUMIF(A{r}:B{r},"<"&D{r})'),
)
BIG = (
    column("A", [(k % 7) if k % 5 else f"k{k % 3}" for k in range(1, 501)])
    | column("B", [k if k % 11 else "#DIV/0!" for k in range(1, 501)])
    | column("C", list(range(1, 501)))
)
one(
    "sumif_table",
    BIG
    | column("D", [1, 2, "k1", "K2", 9, None, "x", 3.0, "#N/A", 0])
    | fill("E", 1, 10, "=SUMIF($A$1:$A$500,D{r},$C$1:$C$500)")
    | fill("F", 1, 10, "=COUNTIF($A$1:$A$500,D{r})")
    | fill("G", 1, 10, "=AVERAGEIF($A$1:$A$500,D{r},$C$1:$C$500)")
    | fill("H", 1, 10, "=SUMIF($A$1:$A$500,D{r},$B$1:$B$500)")
    | fill("I", 1, 10, "=AVERAGEIF($A$1:$A$500,D{r},$B$1:$B$500)")
    | fill("J", 1, 10, '=COUNTIF($A$1:$A$500,">"&D{r})')
    | fill("K", 1, 10, "=COUNTIF($A:$A,D{r})")
    | fill("L", 1, 10, "=SUMIF(Keys,D{r},Vals)")
    | fill("M", 1, 10, "=SUMIF($A$1:$A$500,D{r},Broken)")
    | fill("N", 1, 10, "=SUMIF(#REF!,D{r},$C$1:$C$500)")
    | fill("O", 1, 10, "=SUMIF($A$1:$A$500,D{r},C1:C500)")
    | fill("P", 1, 10, "=SUMIFS($C$1:$C$500,$A$1:$A$500,D{r})")
    | fill("Q", 1, 10, "=COUNTIF($A$1:$A$500,D{r}=1)")
    | fill("R", 1, 10, "=SUMIF($A$1:$A$500,D{r},$A$1:$A$9)")
    | fill("S", 1, 10, "=SUMIF(CHOOSE(1,$A$1:$A$500),D{r})"),
    names=(("Keys", "Sheet1!$A$1:$A$500"), ("Vals", "Sheet1!$C$1:$C$500"), ("Broken", "#REF!")),
)
one(
    "sumif_table_fixed_big",
    BIG
    | at(
        D1='=SUMIF($A$1:$A$500,"k1",$C$1:$C$500)',
        D2='=COUNTIF($A$1:$A$600,"")',
        D3="=SUMIF($A:$A,3,$C:$C)",
        D4="=SUMIF($A$1:$A$500,3,$B$1:$B$500)",
        D5='=AVERAGEIF($A$1:$A$500,"k*",$C$1:$C$500)',
        D6='=COUNTIF($A$1:$A$500,">"&"a")',
        D7="=SUMIF($A$1:$A$500,$A$5,$C$1:$C$500)",
    ),
)
one(
    "sumif_sizes",
    column("A", [1, 2, 1, 2])
    | column("B", [5, 6, 7, 8])
    | at(
        D1="=SUMIF($A$1:$A$4,1,$B$1)",
        D2="=SUMIF($A$1:$A$4,1,$B$1:$B$2)",
        D3="=SUMIFS($B$1:$B$2,$A$1:$A$4,1)",
        D4="=COUNTIFS($A$1:$A$4,1,$B$1:$B$3,5)",
        D5="=SUMIF($A$1:$A$4,1,#REF!)",
        D6="=SUMIF(#REF!,1,$B$1:$B$2)",
        D7="=SUMIF($A$1:$A$4,1,Broken)",
        D8="=SUMIF(Broken,1,$B$1)",
        D9="=SUMIF($A$1:$A$4,1,D1:D3)",
    ),
    names=(("Broken", "#REF!"),),
)
one(
    "sumif_sizes_run",
    column("A", [1, 2, 1, 2])
    | column("B", [5, 6, 7, 8])
    | column("C", [1, 2, 1, 2])
    | fill("D", 1, 4, "=SUMIF($A$1:$A$4,C{r},$B$1)")
    | fill("E", 1, 4, "=SUMIF($A$1:$A$4,C{r},#REF!)")
    | fill("F", 1, 4, "=SUMIF($A$1:$A$4,C{r},$E$1:$E$2)")
    | fill("G", 1, 4, "=SUMIF(Broken,C{r},$B$1)"),
    names=(("Broken", "#REF!"),),
)
one(
    "sumifs",
    CRIT_DATA
    | column("C", [1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2])
    | column("D", [1, 2, "a", None])
    | at(
        E1='=SUMIFS($B$1:$B$12,$A$1:$A$12,">1",$C$1:$C$12,1)',
        E2='=COUNTIFS($A$1:$A$12,"a*",$C$1:$C$12,"<>2")',
        E3="=AVERAGEIFS($B$1:$B$12,$C$1:$C$12,2)",
        E4="=SUMIFS($B$1:$B$12)",
        E5="=SUMIFS()",
        E6="=COUNTIFS()",
        E7="=COUNTIFS($A$1:$A$12)",
        E8="=SUMIF($A$1:$A$12)",
        E9="=COUNTIF($A$1:$A$12,1,2)",
        E10="=SUMIF(1,2,3,4)",
        E11="=SUMIFS($B$1:$B$12,$A$1:$A$12,1,$C$1:$C$12)",
    )
    | fill("F", 1, 4, "=COUNTIFS($A$1:$A$12,D{r},$C$1:$C$12,1)")
    | fill("G", 1, 4, '=SUMIFS($B$1:$B$12,$C$1:$C$12,D{r},$A$1:$A$12,">0")')
    | fill("H", 1, 4, "=AVERAGEIFS($B$1:$B$12,$C$1:$C$12,D{r})"),
)
one(
    "countif_relative",
    column("A", [1, "a", None, 2, "#N/A", "b"])
    | column("B", [1, 2, 3, 4, 5, 6])
    | fill("C", 1, 5, '=COUNTIF(A{r}:A{n},"a")')
    | fill("D", 1, 5, "=SUMIF(A{r}:A{n},1,B{r}:B{n})")
    | fill("E", 1, 5, '=COUNTIF(A{r},">0")')
    | fill("F", 1, 5, "=COUNTIF(A{r}:A{n},A{r})")
    | fill("G", 1, 5, '=COUNTIF(B{r},"<3")')
    | fill("H", 1, 5, '=COUNTIF(B{r}:B{n},"")')
    | fill("I", 1, 5, '=AVERAGEIF(A{r}:A{n},"<>",B{r}:B{n})'),
)
one(
    "countif_mixed_range",
    column("A", [1, 2, 3])
    | at(
        D1='=COUNTIF($A$1:A3,">1")',
        D2="=COUNTIF(Other!A1:A3,1)",
        D3='=COUNTIF(LEFT("a"),"a")',
        D4="=COUNTIF($A$1:$A$3000,1)",
    ),
)

# --- running (growing) conditional aggregates -------------------------------------------------------

one(
    "growing",
    column("A", [1, "a", 2, None, "a", 1, "#N/A", 3])
    | column("B", [10, 20, 30, 40, "x", 60, 70, "#N/A"])
    | fill("C", 1, 8, '=COUNTIF($A$1:A{r},"a")')
    | fill("D", 1, 8, "=SUMIF($A$1:A{r},1,$B$1:B{r})")
    | fill("E", 1, 8, '=AVERAGEIF($A$1:A{r},">0",$B$1:B{r})')
    | fill("F", 1, 8, '=COUNTIFS($A$1:A{r},"<>a",$B$1:B{r},">15")')
    | fill("G", 2, 8, "=SUMIF($A$1:A{p},1,$B$1:B{p})")
    | fill("H", 1, 8, '=SUMIFS($B$1:B{r},$A$1:A{r},"a*")')
    | fill("I", 1, 7, "=COUNTIF($A$2:A{n},1)")
    | fill("J", 1, 8, "=COUNTIF(A{r}:$A$8,1)"),
)
one(
    "growing_refused",
    column("A", [1, 2, 3])
    | column("B", [1, 2, 3])
    | fill("C", 1, 3, "=COUNTIF($A$1:A{r},B{r})")
    | fill("D", 1, 3, "=SUMIF($A$1:A{r},1,B{r}:B{n})")
    | fill("E", 1, 3, "=SUMIF($A$1:A{r},1,$B$2:B{n})")
    | fill("F", 1, 3, "=COUNTIFS($A$1:A{r},1,$B$2:B{n},1)")
    | fill("G", 1, 3, "=COUNTIF($A$1:B{r},1)")
    | fill("H", 1, 3, "=COUNTIF($H$1:H{r},1)")
    | fill("I", 2, 3, "=COUNTIF($A$3:A{p},1)")
    | fill("J", 1, 3, "=COUNTIF(Grow,1)"),
    names=(("Grow", "Sheet1!$A$1:A1"),),
)
case(
    "growing_other_sheet",
    (
        "Sheet1",
        fill("A", 1, 3, '=COUNTIF(Other!$A$1:A{r},"a")')
        | fill("B", 1, 3, '=SUMIF(Other!$A$1:A{r},"a",Other!$B$1:B{r})'),
    ),
    ("Other", column("A", ["a", "b", "a"]) | column("B", [1, 2, 3])),
)

# --- database functions ---------------------------------------------------------------------------

DB = (
    column("A", ["Name", "ann", "bob", "carl", "anna", "dan", None])
    | column("B", ["Age", 30, 40, 50, 20, "x", 60])
    | column("C", ["Pay", 100, 200, "#DIV/0!", 400, 500, 600])
    | column("D", ["Name", 1, 2, 3, 4, 5, 6])
)
DBF = ["DSUM", "DCOUNT", "DAVERAGE", "DMAX", "DMIN", "DCOUNTA", "DPRODUCT"]
CRIT_SETS: list[tuple[str, Cells]] = [
    ("num", at(F1="Age", F2=40)),
    ("gt", at(F1="Age", F2=">30")),
    ("ops", at(F1="Age", G1="Age", F2=">=30", G2="<=50")),
    ("or", at(F1="Name", F2="ann", F3="'=bob")),
    ("ne", at(F1="Name", F2="<>ann")),
    ("ne_num", at(F1="Age", F2="<>40")),
    ("lt_eq", at(F1="Age", F2="<40", F3="'=20")),
    ("wild", at(F1="Name", F2="?ob", F3="*n*")),
    ("eq_empty", at(F1="Name", F2="'=")),
    ("ne_empty", at(F1="Name", F2="<>")),
    ("empty_rows", at(F1="Name")),
    ("blank_row", at(F1="Name", F2=None, F3="ann")),
    ("unknown_label", at(F1="Nope", F2=1)),
    ("no_label", at(F1=5, F2=1)),
    ("error", at(F1="Age", F2="#N/A")),
    ("text_order", at(F1="Name", F2=">b")),
    ("text_eq", at(F1="Name", F2="'=ann")),
    ("number_text", at(F1="Pay", F2=">150")),
    ("spaced", at(F1=" Age ", F2="  >25")),
    ("empty_text", at(F1="Name", F2="", F3="bob")),
    ("ne_number_on_text", at(F1="Age", F2="<>x")),
]
for label, crit in CRIT_SETS:
    last = max(split(k)[0] for k in crit)
    cols = sorted({split(k)[1] for k in crit})
    rng = f"$F$1:${cols[-1]}${last}"
    formulas = {f"H{k + 1}": f'={f}($A$1:$D$7,"Pay",{rng})' for k, f in enumerate(DBF)}
    formulas |= {f"I{k + 1}": f"={f}($A$1:$D$7,2,{rng})" for k, f in enumerate(DBF)}
    one(f"database_{label}", DB | crit | formulas)
one(
    "database_fields",
    DB
    | at(F1="Age", F2=">0")
    | column("E", [1, 2, 3, 4, "age", " PAY ", "x", None, 2.5, 9])
    | fill("G", 1, 10, "=DSUM($A$1:$D$7,E{r},$F$1:$F$2)")
    | at(
        H1="=DSUM($A$1:$D$7,TRUE,$F$1:$F$2)",
        H2="=DSUM(#REF!,1,$F$1:$F$2)",
        H3="=DSUM($A$1:$D$7,1,#REF!)",
        H4="=DSUM($A$1:$D$7,1)",
        H5='=DCOUNTA($A$1:$D$7,"Name",$F$1:$F$2)',
        H6='=DSUM($A$1:$D$7,"name",$F$1:$F$2)',
        H7="=DMAX($A$1:$D$7,1,$F$1:$F$2)",
        H8="=DMIN($A$1:$D$7,1,$F$1:$F$2)",
        H9="=DAVERAGE($A$1:$D$7,1,$F$1:$F$2)",
        H10="=DPRODUCT($A$1:$D$7,1,$F$1:$F$2)",
        H11="=DSUM($A$1:$D$7,1/0,$F$1:$F$2)",
    ),
)
one("database_own", DB | at(F1="Age", F2=">0", E1="=DSUM($A$1:$E$7,2,$F$1:$F$2)", E2="=DSUM($A$1:$D$7,2,$E$1:$F$2)"))

# --- SUBTOTAL --------------------------------------------------------------------------------------

SUB = column("A", [1, 2, 3, 4, "x", None]) | column("B", [5, 6, 7, 8, 9, 10])
one(
    "subtotal_functions",
    SUB
    | {f"D{k}": f"=SUBTOTAL({k},$A$1:$B$6)" for k in range(1, 12)}
    | at(
        E1="=SUBTOTAL(9)",
        E2="=SUBTOTAL(D1,$A$1:$A$4)",
        E3="=SUBTOTAL(109,$A$1:$A$4)",
        E4="=SUBTOTAL(12,$A$1:$A$4)",
        E5="=SUBTOTAL(1/0,$A$1:$A$4)",
        E6="=SUBTOTAL(9,$A$1:$A$4,$B$1:$B$2)",
        E7="=SUBTOTAL(9,#REF!)",
        E8="=SUBTOTAL(9.7,$A$1:$A$4)",
        E9="=SUBTOTAL(0,$A$1:$A$4)",
        E10="=SUBTOTAL(101,$A$1)",
        E11="=SUBTOTAL($D$1,$A$1:$A$4)",
    ),
)
one(
    "subtotal_hidden",
    SUB
    | at(
        D1="=SUBTOTAL(9,$A$1:$A$6)", D2="=SUBTOTAL(9,$B$4:$B$6)", D3="=SUBTOTAL(9,#REF!)", D4="=SUBTOTAL(9,$B$1:$B$2)"
    ),
    hidden={0: frozenset({3})},
)
one(
    "subtotal_nested",
    column("A", [1, 2, "=SUBTOTAL(9,A1:A2)", 4, 5, "=SUBTOTAL(9,A4:A5)", 7, "=subtotal(9,A7)"])
    | column("B", [1, 1, 1, 1, 1, 1, 1, 1])
    | at(
        D1="=SUBTOTAL(9,$A$1:$B$8)",
        D2="=SUBTOTAL(1,$A$1:$A$8)",
        D3="=SUBTOTAL(9,$A$3:$A$3)",
        D4="=SUBTOTAL(9,Sub)",
        D5="=SUBTOTAL(9,$A$3)",
        D6="=SUBTOTAL(2,$A$1:$A$9)",
    ),
    names=(("Sub", "Sheet1!$A$1:$A$8"),),
)
one(
    "subtotal_run",
    column("A", [1, 2, 3, 4, 5, 6])
    | fill("B", 1, 3, "=SUBTOTAL(9,A{r}:A{n})")
    | fill("C", 1, 4, "=SUBTOTAL(9,$A$1:A{r})")
    | at(B5="=SUBTOTAL(9,A1:A2)", B6="=SUBTOTAL(9,B4:B5)"),
)
case(
    "subtotal_quoted_sheet",
    ("It's", column("A", [1, "=SUBTOTAL(9,A1)", 3]) | at(C1="=SUBTOTAL(9,$A$1:$A$3)", C2="=SUBTOTAL(9,Big)")),
    names=(("Big", "'It''s'!$A$1:$A$3000000"),),
)

# --- external workbook ----------------------------------------------------------------------------

one(
    "external",
    column("D", [1, 2, 7])
    | fill("E", 1, 3, "=VLOOKUP(D{r},[1]Data!$A$1:$B$3,2,FALSE)")
    | fill("F", 1, 3, "=VLOOKUP(D{r},[1]Data!$C$1:$D$5,2,FALSE)")
    | at(
        G1="=MATCH(2,[1]Data!$A$1:$A$3,0)",
        G2="=MATCH(2,[1]Data!$E$1:$E$3,0)",
        G3="=INDEX([1]Data!$A$1:$B$3,2,2)",
        G4="=INDEX([1]Data!$A$300000:$A$300001,1)",
    ),
    external=(["Data"], {(0, "A1"): 1, (0, "B1"): "one", (0, "A2"): 2, (0, "B2"): "two", (0, "D5"): 5}),
)

# --- big tables -----------------------------------------------------------------------------------

case(
    "lookup_whole_columns",
    (
        "Sheet1",
        column("A", [1, 2, 3])
        | column("E", ["a", "b", "c"])
        | at(
            F1="=VLOOKUP(2,$A:$E,5,FALSE)",
            F2="=INDEX($A:$E,3,5)",
            F3="=MATCH(3,$A:$A,0)",
            F4="=INDEX(Other!$A:$E,2,1)",
            F5='=VLOOKUP("b",$E:$E,1,FALSE)',
            F6="=LOOKUP(2,$A:$A,$E:$E)",
        ),
    ),
    ("Other", column("A", [7, 8])),
)

# --- second batch: forms reached only in runs, through names, or alone in their workbook -----------

one(
    "uncomputed_in_table",
    column("A", [1, "=TODAY()", 3])
    | column("B", ["a", "b", "c"])
    | at(
        D1='=MATCH("",$A$1:$A$3,0)',
        D2="=INDEX($A$1:$B$3,2,1)",
        D3="=VLOOKUP(3,$A$1:$B$3,2,FALSE)",
        D4="=COUNTA($A$1:$A$3)",
        D5='=COUNTIF($A$1:$A$3,"")',
    ),
)
one(
    "lookup_relative_cell_run",
    column("A", [1, 2, 3])
    | fill("B", 1, 3, "=MATCH(1,A{r},0)")
    | fill("C", 1, 3, "=MATCH(1,A{r}:A{n},0)")
    | fill("D", 1, 3, "=MATCH(1,$A$1:$A$3,E{r})")
    | column("E", [0, 1, 0]),
)
one(
    "ref_error_ranges",
    column("A", [1, 2, 3])
    | column("B", [1, 2, 3])
    | fill("C", 1, 3, "=MATCH(1,#REF!:A{r},0)")
    | fill("D", 1, 3, "=SUMIF(#REF!:A{r},1,$B$1:$B$2)")
    | fill("E", 1, 3, "=ROWS(A{r}:#REF!)")
    | fill("F", 1, 3, "=SUMPRODUCT(#REF!:A{r})")
    | fill("G", 1, 3, "=COUNTA(#REF!:A{r})"),
)
one(
    "broken_names",
    column("A", [1, 2, 3])
    | column("B", [1, 2, 3])
    | column("F", ["Age", ">0"])
    | fill("C", 1, 3, "=SUMIF(Broken,B{r},$B$1:$B$2)")
    | fill("D", 1, 3, "=SUMIF($A$1:$A$3,B{r},Broken)")
    | at(
        E1="=ROWS(Broken)",
        E2="=LOOKUP(1,Broken)",
        E3="=LOOKUP(1,$A$1:$A$3,Broken)",
        E4="=ROW(Broken)",
        E5="=RANK(1,Broken)",
        E6="=DSUM(Broken,1,$F$1:$F$2)",
        E7="=DSUM($A$1:$B$3,1,Broken)",
        E8="=SUBTOTAL(9,Broken)",
        E9="=SUMPRODUCT(Broken)",
        E10="=MATCH(1,Broken,0)",
        E11="=INDEX(Broken,1)",
        E12="=COUNTIF(Broken,1)",
        E13="=COUNTA(Broken)",
        E14="=SUBTOTAL(9,Broken,$A$1:$A$3)",
    ),
    names=(("Broken", "#REF!"),),
)
case(
    "across_sheets",
    ("Sheet1", column("A", [1, 2, 3]) | at(D1="=MATCH(2,Here:There,0)", D2="=ROWS(Here:Here2)")),
    ("Other", column("A", [5, 6, 7])),
    names=(("Here", "Sheet1!$A$1"), ("Here2", "Sheet1!$A$3"), ("There", "Other!$A$3")),
)
one(
    "choose_tables",
    SORTED
    | at(
        E1="=INDEX(CHOOSE(1,$A$1:$A$5,5),3)",
        E2="=INDEX(CHOOSE(3,$A$1:$A$5,5),3)",
        E3="=ROWS(CHOOSE(1/0,$A$1:$A$5,5))",
        E4="=ROWS(CHOOSE(0,$A$1:$A$5,5))",
    ),
)
one(
    "offset_tables",
    column("A", [1, 2, 3, 4, 5, 6])
    | fill("B", 1, 4, "=INDEX(OFFSET($A$1:A{r},1,0),1)")
    | fill("C", 1, 4, "=ROWS(OFFSET($A$1:A{r},-9,0))")
    | fill("D", 1, 4, "=SUMPRODUCT(OFFSET($A$1:A{r},1,0))")
    | fill("E", 1, 4, "=SUMPRODUCT(OFFSET($A$1:A{r},-9,0))")
    | fill("F", 1, 4, "=INDEX(OFFSET($A$1,A{r},0,2,1),1)"),
)
one(
    "name_formulas",
    column("A", [1, 2, 3])
    | column("B", [10, 20, 30])
    | column("D", [3, 1, 2])
    | fill("E", 1, 3, "=Look")
    | fill("F", 1, 3, "=CountGrow"),
    names=(("Look", "VLOOKUP(Sheet1!$D$1,Sheet1!$A$1:$B1,2,FALSE)"), ("CountGrow", "COUNTIF(Sheet1!$A$1:$A1,1)")),
)
one(
    "growing_forms",
    column("A", [1, 2, 3, 4])
    | column("B", [1, 2, 3, 4])
    | fill("C", 1, 3, "=COUNTIF($A$1:INDEX($A$1:$A$4,{r}),1)")
    | fill("D", 1, 3, "=COUNTIF(Other!$A$1:Other!A{r},1)")
    | fill("E", 1, 3, '=SUMIF($A$1:A{r},">1",B{r}:B{n})'),
)
one(
    "sumifs_run_sizes",
    column("A", [1, 2, 1, 2])
    | column("B", [5, 6, 7, 8])
    | column("C", [1, 2, 1, 2])
    | fill("D", 1, 4, "=SUMIFS($B$1:$B$2,$A$1:$A$4,C{r})")
    | fill("E", 1, 4, "=COUNTIFS($A$1:$A$4,C{r},$B$1:$B$3,5)")
    | fill("F", 1, 4, "=SUMIF(Broken,C{r},$B$1:$B$2)")
    | fill("G", 1, 4, "=SUMIF($A$1:$A$4,C{r},Broken)")
    | fill("H", 1, 4, "=SUMIF($A$1:$A$4,C{r},$B$1:$C$1)"),
    names=(("Broken", "#REF!"),),
)
one(
    "subtotal_run_number",
    column("A", [9, 1, 9])
    | column("B", [1, 2, 3])
    | fill("C", 1, 3, "=SUBTOTAL(A{r},$B$1:$B$3)")
    | fill("D", 1, 3, "=SUBTOTAL(9,$B$1:B{r})")
    | fill("E", 1, 3, "=SUBTOTAL(9,B{r}:$B$3)"),
)
one("subtotal_many", at(A1="=SUBTOTAL(9,B2)", B1=1, C5="=SUBTOTAL(9,$A$1:$GZZ$1)"))
case(
    "subtotal_large",
    ("Sheet1", at(A1=1, A300=2)),
    ("Sheet2", at(C1="=SUBTOTAL(9,Sheet1!$A$1:$XFD$300)", C2="=SUBTOTAL(9,Sheet1!$A:$XFD)")),
)
case(
    "sparse_table",
    ("Sheet1", column("A", [1, 2, 3]) | column("E", ["a", "#N/A", "c"]) | at(A300=9, E300="z")),
    (
        "Sheet2",
        at(
            F1="=VLOOKUP(9,Sheet1!$A$1:$XFD$300,5,FALSE)",
            F2="=INDEX(Sheet1!$A$1:$XFD$300,300,5)",
            F3="=VLOOKUP(2,Sheet1!$A$1:$XFD$300,5,FALSE)",
            F4="=ISNA(VLOOKUP(2,Sheet1!$A$1:$XFD$300,5,FALSE))",
            F5="=VLOOKUP(3,Sheet1!$A$1:$XFD$300,5,FALSE)",
            F6="=MATCH(9,Sheet1!$A:$A,0)",
        ),
    ),
)
one(
    "counta_rows",
    column("A", [1, "x"]) | at(B1="=COUNTA(Data)", B2="=COUNTA($A$1:$A$5,Other)"),
    names=(("Data", "Sheet1!$A$1:$A$9"), ("Other", "Sheet1!$C:$C")),
)
one(
    "criterion_kinds",
    column("A", [1, 2, "a", None, True])
    | column("B", [1, 2, 3, 4, 5])
    | column("C", [True, False, "a", 2, None])
    | fill("D", 1, 5, "=COUNTIF($A$1:$A$5,C{r})")
    | fill("E", 1, 5, "=COUNTIF($A$1:$A$5,C{r}=1)")
    | fill("F", 1, 5, '=COUNTIF($A$1:$A$5,">"&C{r})')
    | fill("G", 1, 5, "=COUNTIF($A$1:$A$5,LEFT(C{r},1))")
    | fill("H", 1, 5, "=COUNTIF($A$1:$A$5,B{r}*1)")
    | at(
        I1='=COUNTIF($A$1:$A$5,LEFT("a*",2))',
        I2="=COUNTIF($A$1:$A$5,$C$4)",
        I3="=COUNTIF($A$1:$A$5,1+1)",
        I4='=COUNTIF($A$1:$A$5,IF(TRUE,"a",1))',
        I5="=COUNTIF($A$1:$A$5,$C$5)",
        I6='=COUNTIF($A$1:$A$5,$C$3&"*")',
        I7="=COUNTIF($A$1:$A$5,1/0)",
    ),
)
one(
    "criterion_cells_relative",
    column("A", [1, 2, "a", None, True, "x"])
    | column("B", [1, 2, 3, 4, 5, 6])
    | fill("C", 1, 5, '=COUNTIF(A{r},"a")')
    | fill("D", 1, 5, "=COUNTIF(A{r},B{r})")
    | fill("E", 1, 5, '=SUMIF(A{r}:A{n},"<>a",B{r}:B{n})')
    | fill("F", 1, 5, '=COUNTIF(B{r}:B{n},"a?")')
    | fill("G", 1, 5, '=COUNTIF(B{r}:B{n},"")')
    | fill("H", 1, 5, '=COUNTIF(B{r}:B{n},"b")'),
)

# --- third batch ------------------------------------------------------------------------------------

one(
    "vlookup_moving_kinds",
    column("A", [1, "a", None, 4, "b", True])
    | column("B", [10, 20, 30, 40, 50, 60])
    | column("D", [4, "a", "b", 1, 9, "z"])
    | fill("E", 1, 6, "=VLOOKUP(D{r},$A$1:B{r},2,FALSE)")
    | fill("F", 1, 6, "=VLOOKUP(D{r},A{r}:$B$6,2,FALSE)")
    | fill("G", 1, 6, "=VLOOKUP(D{r},$A$1:Sheet1!B{r},2,FALSE)"),
)
one(
    "offset_table_fixed",
    column("A", [1, 2, 3, 4, 5, 6])
    | fill("B", 1, 4, "=ROWS(OFFSET($A$1:A{r},1,0))")
    | fill("C", 1, 4, "=MATCH(3,OFFSET($A$1:A{r},1,0),0)"),
)
one("offset_table_nowhere", column("A", [1, 2, 3, 4, 5, 6]) | fill("B", 1, 4, "=ROWS(OFFSET($A$1:A{r},-9,0))"))
one("offset_table_moving", column("A", [1, 2, 3, 4, 5, 6]) | fill("B", 1, 4, "=ROWS(OFFSET($A$1,A{r},0,2,1))"))
one("offset_cells", column("A", [1, 2, 3, 4, 5, 6]) | fill("B", 1, 4, "=SUMPRODUCT(OFFSET($A$1:A{r},1,0))"))
one("offset_cells_nowhere", column("A", [1, 2, 3, 4, 5, 6]) | fill("B", 1, 4, "=SUMPRODUCT(OFFSET($A$1:A{r},-9,0))"))
case(
    "conditional_huge",
    ("Sheet1", at(A1=1, A300=2)),
    (
        "Sheet2",
        column("D", [1, 2, 3])
        | fill("E", 1, 3, "=COUNTIF(Sheet1!$A$1:$XFD$300,D{r})")
        | fill("F", 1, 3, '=COUNTIF(Sheet1!$A$1:$XFD$300,">"&D{r})'),
    ),
)
BIG2 = (
    column(
        "A", [None if k % 9 == 0 else True if k % 13 == 0 else "#N/A" if k % 17 == 0 else k % 5 for k in range(1, 451)]
    )
    | column("C", list(range(1, 451)))
    | column("E", ["t" if k % 3 else "u" for k in range(1, 451)])
)
one(
    "conditional_table_kinds",
    BIG2
    | column("D", [1, 2, 0, 7, 3])
    | column("F", ["t", "u", "x", "T", "v"])
    | fill("G", 1, 5, "=SUMIF($A$1:$A$450,D{r},$C$1:$C$450)")
    | fill("H", 1, 5, "=COUNTIF($E$1:$E$450,F{r})")
    | fill("I", 1, 5, "=SUMIF($E$1:$E$450,F{r},$C$1:$C$450)")
    | fill("J", 1, 5, "=SUMIF($A$1:$A$450,D{r},C{r}:C{n})")
    | fill("K", 1, 5, '=COUNTIF($A$1:$A$450,">"&D{r})')
    | fill("L", 1, 5, "=AVERAGEIF($E$1:$E$450,F{r},$A$1:$A$450)"),
)
one(
    "criterion_more",
    column("A", [1, 2, "a", None, "b"])
    | column("C", [2, ">1", "a*", None, 3])
    | fill("D", 1, 4, "=COUNTIF(A{r}:A{n},1+1)")
    | fill("E", 1, 4, '=COUNTIF(A{r}:A{n},C{r}&">")')
    | fill("F", 1, 4, "=COUNTIF(A{r}:A{n},$C$1)")
    | fill("G", 1, 4, "=COUNTIF(A{r}:A{n},$C$2)")
    | fill("H", 1, 4, "=COUNTIF($A$1:A{r},$C$1)")
    | fill("I", 1, 4, '=COUNTIF(A{r}:A{n},ENCODEURL("a"))')
    | fill("J", 1, 4, "=COUNTIF((A{r}>1),TRUE)")
    | fill("K", 1, 4, '=COUNTIF(A{r}:A{n},SUM($A$1:$A$500)&"")')
    | fill("L", 1, 4, "=COUNTIF(A{r}:A{n},$C$1>1)")
    | fill("M", 1, 4, "=COUNTIF(A{r}:A{n},$C$4)")
    | fill("N", 1, 4, '=COUNTIF((A{r}>1),"a")')
    | fill("O", 1, 4, '=COUNTIF((A{r}>1),">0")')
    | fill("P", 1, 4, "=COUNTIF(A{r}:A{n},INDEX($C$1:$C$5,2))")
    | fill("Q", 1, 4, "=COUNTIF(A{r}:A{n},T($C$3))"),
)
one(
    "conditional_fixed_unsupported",
    column("A", [1, 2, "a"])
    | at(
        D1='=COUNTIF($A$1:$A$3,ENCODEURL("a"))',
        D2='=COUNTIF($A$1:$A$3,">= 2")',
        D3='=COUNTIF($A$1:$A$3,"<=<2")',
        D4='=COUNTIF($A$1:$A$3," 2")',
    ),
)
case(
    "sparse_blank",
    ("Sheet1", column("A", [1, "~blank", 3]) | at(A300=9, B2="~blank")),
    ("Sheet2", at(F1="=INDEX(Sheet1!$A$1:$XFD$300,2,1)", F2="=INDEX(Sheet1!$A$1:$XFD$300,3,1)")),
)

CHAIN = (*((f"Deep{k}", f"Deep{k + 1}") for k in range(1, 9)), ("Deep9", "Sheet1!$A$1"))
one(
    "offset_deep_name",
    column("A", [1, 2, 3, 4, 5, 6]) | at(B1="=MATCH(3,OFFSET(Deep1,1,0,3,1),0)", B2="=INDEX(OFFSET(Deep1,1,0,3,1),2)"),
    names=CHAIN,
)
one(
    "offset_deep_name_nowhere",
    column("A", [1, 2, 3, 4, 5, 6]) | at(B1="=MATCH(3,OFFSET(Deep1,-5,0,3,1),0)"),
    names=CHAIN,
)
one(
    "styled_blanks",
    column("A", [1, "~blank", 3, "~blank"])
    | column("B", ["~blank", "x", "~blank", 4])
    | at(
        D1='=MATCH("x",$B$1:$B$4,0)',
        D2="=INDEX($A$1:$B$4,2,1)",
        D3='=COUNTIF($A$1:$B$4,"")',
        D4="=COUNTA($A$1:$B$4)",
        D5="=VLOOKUP(3,$A$1:$B$4,2,FALSE)",
        D6="=DCOUNTA($A$1:$B$4,1,$F$1:$F$2)",
        F1=1,
        F2="~blank",
        D7="=RANK(1,$A$1:$A$4)",
    ),
)

one("offset_table_shifted", column("A", [1, 2, 3, 4, 5, 6]) | fill("B", 1, 4, "=MATCH(3,OFFSET(A{r},1,0,2,1),0)"))


def main() -> int:
    out = []
    for name, data in CASES:
        out.append({"name": name, "xlsx": base64.b64encode(data).decode(), "rust": _engine.recalculation(data)})
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(out, indent=1) + "\n")
    print(f"{len(out)} cases written to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
