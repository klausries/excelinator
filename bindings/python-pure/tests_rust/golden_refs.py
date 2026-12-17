# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases of `xlframes.engine._refs`: small workbooks recalculated by the Rust engine.

Runs in the root environment (the Rust engine installed as `xlcells_engine`):
`uv run python bindings/python-pure/tests_rust/golden_refs.py`. Writes
`bindings/python-pure/tests/golden/refs.json`: per case its name, the workbook (base64) and
the Rust engine's `recalculation` text. `tests/test_engine_refs.py` checks the Python engine
against it.
"""

import base64
import io
import json
import pathlib
import re
import sys
import zipfile
from xml.sax.saxutils import escape

from xlcells_engine import _engine

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "tests" / "golden" / "refs.json"

NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NSR = f'xmlns:r="{R}"'

#: A blank cell kept for its style.
BLANK = "<blank>"
STYLES = (
    '<fonts count="1"><font/></fonts><fills count="1"><fill/></fills><borders count="1"><border/></borders>'
    '<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf numFmtId="0"/></cellXfs>'
)

Value = int | float | str | bool | tuple[str, str] | None


def _rels(*items: tuple[str, str, str]) -> str:
    body = "".join(f'<Relationship Id="{i}" Type="{R}/{t}" Target="{target}"/>' for i, t, target in items)
    return f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{body}</Relationships>'


def _split(ref: str) -> tuple[int, int]:
    m = re.fullmatch(r"([A-Z]+)(\d+)", ref)
    if m is None:
        raise ValueError(ref)
    col = 0
    for ch in m.group(1):
        col = col * 26 + ord(ch) - 64
    return int(m.group(2)), col


def _cell(ref: str, v: Value) -> str:
    if isinstance(v, tuple):  # an array formula: (its range, the formula)
        return f'<c r="{ref}"><f t="array" ref="{v[0]}">{escape(v[1].removeprefix("="))}</f></c>'
    if isinstance(v, bool):
        return f'<c r="{ref}" t="b"><v>{int(v)}</v></c>'
    if isinstance(v, int | float):
        return f'<c r="{ref}"><v>{v!r}</v></c>'
    if v is None:
        return f'<c r="{ref}"/>'
    if v == BLANK:
        return f'<c r="{ref}" s="1"/>'
    if v.startswith("="):
        return f'<c r="{ref}"><f>{escape(v[1:])}</f></c>'
    if v.startswith("#"):
        return f'<c r="{ref}" t="e"><v>{escape(v)}</v></c>'
    return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{escape(v)}</t></is></c>'


def _sheet(cells: dict[str, Value]) -> str:
    rows: dict[int, list[tuple[int, str]]] = {}
    for ref, v in cells.items():
        r, c = _split(ref)
        rows.setdefault(r, []).append((c, _cell(ref, v)))
    body = "".join(f'<row r="{r}">' + "".join(x for _, x in sorted(rows[r])) + "</row>" for r in sorted(rows))
    return f"<worksheet {NS} {NSR}><sheetData>{body}</sheetData></worksheet>"


def book(
    sheets: dict[str, dict[str, Value]],
    names: tuple[tuple[str, str, int | None], ...] = (),
    *,
    iterate: bool = False,
    externals: tuple[str, ...] = (),
    date1904: bool = False,
) -> bytes:
    """A workbook: sheets by name with their cells, defined names (name, formula, local sheet)."""
    sheet_tags = "".join(
        f'<sheet name="{escape(n, {chr(34): "&quot;"})}" sheetId="{i + 1}" r:id="rId{i + 1}"/>'
        for i, n in enumerate(sheets)
    )
    local = ["" if s is None else f' localSheetId="{s}"' for _, _, s in names]
    name_tags = "".join(
        f'<definedName name="{n}"{at}>{escape(v)}</definedName>' for (n, v, _), at in zip(names, local, strict=True)
    )
    ext_tags = "".join(f'<externalReference r:id="rE{i + 1}"/>' for i in range(len(externals)))
    wb = (
        f"<workbook {NS} {NSR}>"
        + ('<workbookPr date1904="1"/>' if date1904 else "")
        + f"<sheets>{sheet_tags}</sheets>"
        + (f"<externalReferences>{ext_tags}</externalReferences>" if externals else "")
        + (f"<definedNames>{name_tags}</definedNames>" if names else "")
        + ('<calcPr iterate="1" iterateCount="100" iterateDelta="0.001"/>' if iterate else "")
        + "</workbook>"
    )
    items = [(f"rId{i + 1}", "worksheet", f"worksheets/sheet{i + 1}.xml") for i in range(len(sheets))]
    items.append(("rT", "styles", "styles.xml"))
    items += [(f"rE{i + 1}", "externalLink", f"externalLinks/externalLink{i + 1}.xml") for i in range(len(externals))]
    parts: dict[str, str] = {
        "_rels/.rels": _rels(("rId1", "officeDocument", "xl/workbook.xml")),
        "xl/workbook.xml": wb,
        "xl/_rels/workbook.xml.rels": _rels(*items),
        "xl/styles.xml": f"<styleSheet {NS}>{STYLES}</styleSheet>",
    }
    for i, cells in enumerate(sheets.values()):
        parts[f"xl/worksheets/sheet{i + 1}.xml"] = _sheet(cells)
    for i, x in enumerate(externals):
        parts[f"xl/externalLinks/externalLink{i + 1}.xml"] = f"<externalLink {NS} {NSR}>{x}</externalLink>"
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for name, body in parts.items():
            z.writestr(name, body.encode())
    return out.getvalue()


def down(col: str, first: int, count: int, formula: str) -> dict[str, Value]:
    """A formula filled down: `{r}` is the row, `{p}` the row above, `{n}` the row below."""
    return {f"{col}{r}": formula.format(r=r, p=r - 1, n=r + 1) for r in range(first, first + count)}


def data(col: str, values: list[Value], first: int = 1) -> dict[str, Value]:
    """Values down a column."""
    return {f"{col}{first + i}": v for i, v in enumerate(values) if v is not None}


NUMS = data("A", [1, 2, 3, 4, 5, 6])
MIXED = data("A", [1, "x", True, "#N/A", None, 6])

CASES: list[tuple[str, bytes]] = []


def case(name: str, sheets: dict[str, dict[str, Value]], **kw: object) -> None:
    CASES.append((name, book(sheets, **kw)))  # type: ignore[arg-type]


SHEET2 = data("A", [10, 20, 30, 40, 50, 60])


def one(
    name: str,
    *formulas: str,
    base: dict[str, Value] | None = None,
    more: dict[str, dict[str, Value]] | None = None,
    **kw: object,
) -> None:
    """Single formula cells in column H, over the data `base` (default numbers in A1:A6)."""
    cells = dict(NUMS if base is None else base)
    for i, f in enumerate(formulas):
        cells[f"H{i + 1}"] = f
    case(name, {"Sheet1": cells, **({"Sheet2": SHEET2} if more is None else more)}, **kw)


def run(
    name: str,
    formula: str,
    base: dict[str, Value] | None = None,
    col: str = "H",
    more: dict[str, dict[str, Value]] | None = None,
    **kw: object,
) -> None:
    """A run of the formula filled down rows 2..5."""
    cells = dict(NUMS if base is None else base)
    cells.update(down(col, 2, 4, formula))
    case(name, {"Sheet1": cells, **({"Sheet2": SHEET2} if more is None else more)}, **kw)


def build() -> None:
    # --- INDIRECT, CHOOSE, OFFSET resolved before translating
    one(
        "indirect",
        '=INDIRECT("A3")',
        '=SUM(INDIRECT("A1:A3"))',
        '=INDIRECT("A3",TRUE)',
        '=INDIRECT("A3",FALSE)',
        '=INDIRECT("1+")',
        '=INDIRECT("1+2")',
        "=INDIRECT(1/0)",
        '=INDIRECT(" A2 ")',
        '=INDIRECT("Tax")',
        names=(("Tax", "Sheet1!$A$5", None),),
    )
    run("indirect_moving", '=INDIRECT("A"&A{r})')
    one(
        "choose",
        "=CHOOSE(2,A1,A2,A3)",
        "=CHOOSE(5,A1,A2)",
        "=CHOOSE(0,A1,A2)",
        "=SUM(CHOOSE(1,A1:A3,A4:A6))",
        "=CHOOSE(2,1,2)",
        "=CHOOSE(1/0,A1,A2)",
        "=CHOOSE(1,Tax,A2)",
        names=(("Tax", "Sheet1!$A$5", None),),
    )
    one(
        "offset_fixed",
        "=OFFSET($A$1,1,0)",
        "=OFFSET($A$1,-5,0)",
        "=SUM(OFFSET($A$1,1,0,2,1))",
        "=OFFSET($A$1,1)",
        "=OFFSET($A$1,1,0,1/0)",
        "=OFFSET($A$1,1/0,0)",
        "=OFFSET($A$1,3000000,0)",
        "=OFFSET($A$1,0,0,0)",
        "=OFFSET($A$1,0,0,,)",
        "=OFFSET($A$1,,)",
        "=SUM(OFFSET($A$1:$A$2,1,0))",
        "=OFFSET($A$1,0,20000)",
        "=OFFSET($A$1,1048576,0)",
        "=OFFSET(Tax,0,0)",
        "=OFFSET(Rel,0,0)",
        "=OFFSET(Two,0,0)",
        "=OFFSET(1+1,0,0)",
        "=OFFSET(A1:B,0,0)",
        names=(("Tax", "Sheet1!$A$5", None), ("Rel", "Sheet1!A5", None), ("Two", "Sheet1!$A$1:A2", None)),
    )
    run("offset_moving_rows", "=OFFSET($A$1,A{r}-1,0)")
    run("offset_moving_rows_relative", "=OFFSET(A{r},A{r}-3,0)")
    run("offset_moving_cols", "=OFFSET($A$1,0,A{r}-1)", base={**NUMS, **data("B", [10, 20, 30]), "C1": "t"})
    run("offset_moving_both", "=OFFSET($A$1,A{r},A{r})")
    run("offset_sideways_relative", "=OFFSET(A{r},0,A{r})")
    run("offset_shifted", "=OFFSET(A{r},1,0)")
    run("offset_shifted_up", "=OFFSET(A{r},-3,0)")
    run("offset_shifted_sum", "=SUM(OFFSET(A{r},-1,0,2,1))")
    run("offset_shifted_sum_up", "=SUM(OFFSET(A{r},-4,0,2,1))")
    run("offset_shifted_large", "=SUM(OFFSET(A{r},0,0,500,1))")
    run("offset_shifted_cols_out", "=OFFSET(A{r},0,-1)")
    run("offset_moving_range", "=SUM(OFFSET($A$1,A{r},0,2,1))")
    run("offset_gather_sum", "=SUM(OFFSET($A$1,A{r}-1,0))", base={**MIXED})
    run("offset_gather_out", "=OFFSET($A$1,0,A{r}+20000)")
    run("offset_gather_rows_out", "=OFFSET($A$1,A{r}-1,20000)")
    run("offset_gather_row_out", "=OFFSET($A$1,2000000,A{r})")
    run("offset_size_moving", "=SUM(OFFSET($A$1,0,0,A{r},1))")
    run("offset_one_end", "=SUM(OFFSET($A$1:A{r},0,0))")
    run("offset_in_name_relative", "=SUM(OFFSET(Rel2,0,0))", names=(("Rel2", "Sheet1!A1:$A$2", None),))
    run("offset_nowhere_sum", "=SUM(OFFSET($A$1,-3,0))")
    # --- ranges with names or OFFSET at their ends
    one(
        "range_ends",
        "=SUM(Start:Finish)",
        "=SUM($A$1:OFFSET($A$1,2,0))",
        "=SUM(Sheet2!A1:Sheet2!A3)",
        "=SUM($A$1:OFFSET($A$1,-3,0))",
        "=SUM(Start:Nothing)",
        "=SUM(Block)",
        "=SUM(Block2)",
        "=SUM(A1:B1:C1)",
        "=SUM(A1:A2:A3)",
        "=SUM(A1:Sheet2!A2:A3)",
        names=(
            ("Start", "Sheet1!$A$1", None),
            ("Finish", "Sheet1!$A$4", None),
            ("Block", "Sheet1!$A$1:OFFSET(Sheet1!$A$1,2,0)", None),
            ("Block2", "Sheet1!$A$1:OFFSET(Sheet1!$A$1,-2,0)", None),
        ),
    )

    # --- unions, intersections and errors among them
    one("unions", "=SUM((A1,A2:A3))", "=SUM((A1,#REF!))", "=(A1:A3 A2)", "=(#NULL! A1)", "=SUM(((A1:A2)))")
    # --- array formulas: shapes, elements, TRANSPOSE
    arr = {**NUMS, **data("B", [10, 20, 30, 40, 50, 60]), "C1": "x", "D1": 1, "E1": 2, "F1": 3}
    case(
        "arrays",
        {
            "Sheet1": {
                **arr,
                "H1": ("H1", "=SUM(A1:A3*B1:B3)"),
                "H2": ("H2", "=SUM(A1:A3*D1:F1)"),
                "H3": ("H3", "=SUM(-(A1:A2)%)"),
                "H4": ("H4", "=SUM(TRANSPOSE(D1:F1)*A1:A3)"),
                "H5": ("H5", "=SUM(IF(A1:A3>1,A1:A3))"),
                "H6": ("H6", "=SUM(Nums*2)"),
                "H7": ("H7", "=SUM(Nums:A6*2)"),
                "H8": ("H8", "=MAX(IF(A1:A3>1,A1:A3))"),
                "H9": ("H9", "=SUM(LEN(C1:C3))"),
                "H10": ("H10", "=SUM(A1:A3=1)"),
                "H11": ("H11", '=SUM(A1:A3&"")'),
                "H12": ("H12", "=SUM(A1:A30*B1:B30)"),
                "H13": ("H13", "=A1:A3*2"),
                "H14": ("H14", "=TRANSPOSE(A1:A3)"),
                "H15": ("H15", "=SUM(A1:A3*A1:B2)"),
                "H16": ("H16", "=SUM(Konst*A1:A3)"),
                "H17": ("H17", "=SUM(Unknown*A1:A3)"),
                "H18": ("H18", "=SUM(ABS(A1:A3))"),
                "H19": ("H19", "=SUM(VLOOKUP(A1:A2,A1:B6,2,FALSE))"),
                "H20": ("H20", "=AVERAGE(A1:A3*B1:B3)"),
                "H21": ("H21", "=SUM(A1:A3*{1;2;3})"),
                "H22": ("H22", "=SUM(Sheet2!A1:A3*A1:A3)"),
                "H23": ("H23", "=SUM(A1:A1000*B1:B1000)"),
                "H24": ("H24", "=SUM(ISNUMBER(C1:C3)*1)"),
                "H25": ("H25", "=SUM((A1:A3>1)*(B1:B3))"),
                "H26": ("H26", "=SUM(A1:A3*OFFSET(A1,0,0):A3)"),
            },
            "Sheet2": SHEET2,
        },
        names=(("Nums", "Sheet1!$A$1:$A$3", None), ("Konst", "2", None)),
    )
    case(
        "arrays_moving",
        {
            "Sheet1": {
                **arr,
                **{f"H{r}": (f"H{r}", f"=SUM(A{r}:A{r + 1}*B{r}:B{r + 1})") for r in range(2, 6)},
                **{f"I{r}": (f"I{r}", f"=SUM(IF(A{r}:A{r + 1}>1,A{r}:A{r + 1}))") for r in range(2, 6)},
                **{f"J{r}": (f"J{r}", f"=MAX(IF(A{r}:A{r + 1}>1,A{r}:A{r + 1}))") for r in range(2, 6)},
                **{f"K{r}": (f"K{r}", f"=SUM(A{r}:A{r + 1}*C{r}:C{r + 1})") for r in range(2, 6)},
                **{f"L{r}": (f"L{r}", f"=SUM(IF(A{r}:A{r + 1}>1,C{r}:C{r + 1},B{r}:B{r + 1}))") for r in range(2, 6)},
            },
            "Sheet2": SHEET2,
        },
    )
    # --- references across several sheets
    three = {
        "S1": {
            **NUMS,
            "H1": "=SUM(S1:S3!A1)",
            "H2": "=SUM(S1:S3!A1:A2)",
            "H3": "=SUM('S3:S1'!A1)",
            "H4": "=SUM(S1:Nope!A1)",
            "H5": "=SUM([2]S1:S3!A1)",
            "H6": "=S1:S3!A1",
            "H7": "=SUM(Nope!A1)",
            "H8": "=SUM([3]Book!A1)",
            "H9": "=SUM(S1!A1:A2)",
            "H10": "=SUM('S''q'!A1)",
            "H11": "=Sheet9!A1+1",
            "H12": "=SUM(S1:S3!A1,1)",
        },
        "S2": data("A", [10, 20]),
        "S3": data("A", [100, 200]),
        "S'q": data("A", [7]),
    }
    case("across_sheets", three)
    # --- fixed cells of every kind
    kinds = {
        "A1": 1,
        "A2": "text",
        "A3": True,
        "A4": "#DIV/0!",
        "A6": None,
        "A7": '=""',
        "A8": "=1+1",
        "A9": "1/2/2020",
        "A10": "12",
    }
    one(
        "constants",
        "=$A$1+0",
        '=$A$2&""',
        "=$A$3+0",
        "=$A$4",
        "=$A$5+0",
        '=$A$5&""',
        "=$A$6+0",
        '=$A$7&"!"',
        "=$A$8*2",
        "=A1",
        "=$A$2",
        "=ISBLANK($A$5)",
        "=$A$9+0",
        "=$A$10+0",
        base=kinds,
    )
    run("constants_run", "=A{r}+$A$1+$A$3", base=kinds)
    # --- fixed ranges in aggregates
    one(
        "fixed_ranges",
        "=SUM($A$1:$A$6)",
        "=SUM($A$1:$A$6)+COUNT($A$1:$A$6)",
        "=SUM($A$1:$A$10)",
        "=MIN($A$1:$A$10)",
        "=MAX($A$1:$A$10)",
        "=AVERAGE($A$1:$A$10)",
        "=STDEV($A$1:$A$10)",
        "=SUM($A$1:$B$2000000)",
        "=SUM($A$1:$B$2000000)+1",
        "=SUM($A$1,$A$2)",
        "=SUM(Sheet2!$A$1:$A$3)",
        "=SUM($B$1:$B$3)",
        "=MIN($B$1:$B$3)",
        "=SUM(A6:A1)",
        base=kinds,
    )
    run("fixed_ranges_run", "=A{r}+SUM($A$1:$A$3)", base=kinds)
    run("fixed_range_name_rel", "=SUM(Half)", names=(("Half", "Sheet1!A$1:$A$3", None),))
    run("fixed_cell_name_rel", "=SUM(HalfCell)", names=(("HalfCell", "Sheet1!A$1", None),))
    run("fixed_cell_name_rel2", "=HalfCell+1", names=(("HalfCell", "Sheet1!A$1", None),))
    run("rel_name", "=RelCell+1", names=(("RelCell", "Sheet1!A1", None),))
    run("rel_name_sum", "=SUM(RelCell)", names=(("RelCell", "Sheet1!A1", None),))
    run("rel_name_grow", "=SUM(Grow)", names=(("Grow", "Sheet1!$A$1:A1", None),))
    # --- columns read at offsets
    mixed_cols = {**MIXED, **data("B", [1, 2, 3, 4, 5, 6]), **data("C", ["a", "b", 1, 2, "#VALUE!", 3])}
    run("column_mixed", "=A{r}", base=mixed_cols)
    run("column_text", '=C{r}&"-"', base=mixed_cols)
    run("column_above", "=B{p}+C{n}", base=mixed_cols)
    run("column_far", "=B{r}+B20000", base=mixed_cols)
    case("column_far_rel", {"Sheet1": {**mixed_cols, **{f"H{r}": f"=B{r + 10003}" for r in range(2, 6)}}})
    run("column_other_sheet", "=Sheet2!A{r}*2")
    run("column_twice", "=A{r}+A{n}+A{p}", base=mixed_cols)
    # --- the own column
    run("own_cell", "=H{r}+1")
    run("own_previous", "=H{p}+A{r}")
    run("own_previous_mul", "=H{p}*A{r}")
    run("own_previous_div", "=H{p}/A{r}")
    run("own_previous_mul_rhs", "=A{r}*H{p}")
    run("own_previous_sub", "=A{r}-H{p}")
    run("own_previous_twice", "=H{p}+H{p}")
    run("own_previous_only", "=H{p}")
    run("own_previous_complex", "=H{p}*2+A{r}*H{p}")
    run("own_previous_max", "=MAX(H{p},A{r})")
    run("own_previous_pow", "=H{p}^2")
    run("own_previous_sheet", "=Sheet1!H{p}+A{r}")
    run("own_previous_other", "=Sheet2!H{p}+A{r}")
    run("own_previous_bad", "=Nope!H{p}+A{r}")
    run("own_below", "=H{n}+1")
    run("own_both", "=H{p}+H{n}")
    run(
        "own_far", "=H{p}+A{r}", base={**NUMS, **{f"H{r}": f"=MAX(H{r - 1},H{r - 10001})" for r in range(10003, 10007)}}
    )
    run("own_bool", "=H{p}>0")
    case("own_start_text", {"Sheet1": {**NUMS, "H1": "x", **down("H", 2, 4, "=H{p}+A{r}")}})
    case("own_start_num", {"Sheet1": {**NUMS, "H1": 5, **down("H", 2, 4, "=H{p}+A{r}")}})
    case("own_start_bool", {"Sheet1": {**NUMS, "H1": True, **down("H", 2, 4, "=H{p}*A{r}")}})
    case("own_start_blank", {"Sheet1": {**NUMS, "H1": BLANK, **down("H", 2, 4, "=H{p}+A{r}")}})
    case("own_start_row1", {"Sheet1": {**NUMS, **down("H", 1, 4, "=MAX(H{p},0)+A{r}")}})
    run("own_running", "=SUM($H$1:H{p})+A{r}")
    run("own_running_self", "=SUM($H$1:H{r})")
    run("own_running_down", "=SUM(H{n}:$H$9)")
    run("own_running_mix", "=SUM($H$1:H{p})+H{n}")
    run("own_running_mix2", "=H{n}+SUM($H$1:H{p})")
    run("own_running_max", "=MAX($H$2:H{p})+A{r}")
    run("own_running_iter", "=SUM($H$1:H{p})+A{r}", iterate=True)
    run("own_rel_iter", "=H{p}*2+A{r}*H{p}", iterate=True)

    # --- ranges that grow with the row, and blocks that move with it
    grow = {**MIXED, **data("B", [1, 2, 3, 4, 5, 6]), **data("C", [1, "#N/A", 3, 4, 5, 6])}
    run("growing", "=SUM($B$1:B{r})", base=grow)
    run("growing_errors", "=SUM($C$1:C{r})+MAX($C$1:C{r})", base=grow)
    run("growing_minmax", "=MIN($A$2:A{r})+MAX(B$1:B{p})+COUNT($A$1:A{n})", base=grow)
    run("growing_below", "=SUM(B{r}:$B$1)", base=grow)
    run("growing_up", "=SUM(B{r}:$B$9)", base=grow)
    run("growing_huge", "=SUM($B$1:B{r})", base=grow, more={"Sheet2": SHEET2})
    case("growing_far", {"Sheet1": {**grow, **down("H", 1040000, 3, "=SUM($B$1:B{r})")}})
    run("growing_two_cols", "=SUM($A$1:B{r})", base=grow)
    run("growing_stdev", "=STDEV($B$1:B{r})", base=grow)
    run("moving_block", "=SUM(A{r}:B{n})", base=grow)
    case("moving_block_large", {"Sheet1": {**grow, **{f"H{r}": f"=SUM(A{r}:B{r + 250})" for r in range(2, 6)}}})
    run("moving_block_up", "=SUM(A{p}:A{r})", base=grow)
    run("moving_block_text", "=SUM(C{r}:C{n})+COUNT(A{r}:A{n})", base=grow)
    # --- defined names of every scope
    local = (
        ("Rate", "Sheet1!$A$2", 0),
        ("Rate", "Sheet1!$A$3", None),
        ("Other", "Sheet2!$A$1", 1),
        ("Bad", "1+", None),
        ("Deep0", "Deep1", None),
        *((f"Deep{i}", f"Deep{i + 1}", None) for i in range(1, 12)),
        ("Deep12", "1", None),
        ("Ext", "[1]Sheet1!$A$1", None),
        ("Loop", "Loop+1", None),
    )
    one(
        "names",
        "=Rate",
        "=Sheet2!Other",
        "=Sheet1!Rate",
        "=Bad",
        "=Deep0",
        "=Deep5",
        "=Unknown+1",
        "=[1]!Gone",
        "='[1]'!Gone",
        "=Sheet2!Rate",
        "=Nope!Rate",
        "=SUM(Rate)",
        "=SUM(Bad)",
        "=OFFSET(Deep0,0,0)",
        "=CHOOSE(1,Rate,Unknown)",
        "=Loop",
        "=SUM(Deep0)",
        "=SUM(Loop)",
        names=local,
    )
    one("name_like_cell", "=AB1+1", names=(("AB1", "5", None),))
    # --- other workbooks
    ext = (
        '<externalBook r:id="rId1"><sheetNames><sheetName val="Sheet1"/></sheetNames>'
        '<definedNames><definedName name="Far" refersTo="[1]Sheet1!$A$1"/></definedNames>'
        '<sheetDataSet><sheetData sheetId="0"><row r="1"><cell r="A1"><v>5</v></cell><cell r="B1"><v>7</v></cell></row>'
        '<row r="2"><cell r="A2"><v>6</v></cell></row><row r="3"><cell r="A3"><v>7</v></cell></row>'
        '<row r="4"><cell r="A4" t="str"><v>x</v></cell></row></sheetData></sheetDataSet></externalBook>'
    )
    one(
        "external",
        "=[1]Sheet1!$A$1",
        "=[1]Sheet1!$A$9",
        "=SUM([1]Sheet1!$A$1:$A$3)",
        "=SUM([1]Sheet1!$C$1:$C$3)",
        "=[1]!Far",
        "=[1]Sheet1!$A$4",
        "=[1]Sheet1!$B$1+1",
        externals=(ext,),
    )
    run("external_run", "=[1]Sheet1!A{r}+A{r}", externals=(ext,))
    run("external_run_gone", "=[1]Sheet1!C{r}+A{r}", externals=(ext,))
    run("external_run_fixed", "=[1]Sheet1!$A$1+A{r}", externals=(ext,))
    run("external_growing", "=SUM([1]Sheet1!$A$1:A{r})", externals=(ext,))
    # --- lookups over blocks
    table = {
        **NUMS,
        **data("B", ["a", "b", "c", "#N/A", 5, "f"]),
        **data("C", [1, 2, 3, 4, 5, 6]),
        "E1": 1,
        "F1": 2,
        "G1": 3,
        "E2": "x",
        "F2": "#DIV/0!",
        "G2": 9,
    }
    one(
        "lookups",
        "=VLOOKUP(3,$A$1:$C$6,2,FALSE)",
        "=VLOOKUP(3,Tab,3,FALSE)",
        "=VLOOKUP(3,A:C,2,FALSE)",
        "=VLOOKUP(3,$A$1:$C$200000,2,FALSE)",
        "=MATCH(3,$A$1:$A$6,0)",
        "=HLOOKUP(2,$E$1:$G$2,2,FALSE)",
        '=COUNTIF($A$1:$A$9,"")',
        "=VLOOKUP(3,1+1,2,FALSE)",
        "=VLOOKUP(3,A,2,FALSE)",
        "=VLOOKUP(3,Sheet2!A:A,1,FALSE)",
        "=VLOOKUP(3,TabRel,2,FALSE)",
        "=VLOOKUP(3,A:XFE,2,FALSE)",
        "=VLOOKUP(3,Sheet2!$A$1:A3,1,FALSE)",
        "=VLOOKUP(3,$A$1:C$6,2,FALSE)",
        "=VLOOKUP(3,$A$1:$C$1048576,2,FALSE)",
        base=table,
        names=(("Tab", "Sheet1!$A$1:$C$6", None), ("TabRel", "Sheet1!A$1:C$6", None)),
    )
    run("lookup_moving", "=VLOOKUP(A{r},$A$1:$C$6,2,FALSE)", base=table)
    run("lookup_table_moves", "=VLOOKUP(3,$A{r}:$C{n},2,FALSE)", base=table)
    run("lookup_whole_col", "=VLOOKUP(A{r},A:C,3,FALSE)", base=table)
    # --- OFFSET with a computed row in a line of a sheet: gather
    gat = {
        **MIXED,
        "A7": '=""',
        "D1": 1,
        "E1": "t",
        "F1": "#N/A",
        "G1": False,
        "H1": '=""',
        **data("J", [1, 2, 3, 4, 5]),
    }
    run("gather_vertical", "=OFFSET($A$1,J{r},0)", base=gat, col="K")
    run("gather_horizontal", "=OFFSET($D$1,0,J{r})", base=gat, col="K")
    run("gather_horizontal_own", "=OFFSET($J$3,0,J{r}-1)", base=gat, col="K")
    run("gather_own_col", "=OFFSET($K$1,J{r},0)", base=gat, col="K")
    run("gather_empty", "=OFFSET($Z$1,J{r},0)", base=gat, col="K")
    run("gather_horizontal_own_row", "=OFFSET($A$3,0,J{r}+8)", base=gat, col="K")
    # --- truth of ISNA and ISERR: which errors an expression can give
    errs = {
        **data("A", [1, "#N/A", 3, "#DIV/0!", "x", 6]),
        **data("B", [1, 2, 3, 4, 5, 6]),
        **data("C", ["#N/A", "#N/A", 1, 2, 3, 4]),
        **data("D", [1, '=""', "x", 2, 3, 4]),
        "E1": 1,
        "F1": 2,
        "E2": "#N/A",
        "F2": "#VALUE!",
    }
    one(
        "kinds",
        "=ISNA(B1)",
        "=ISNA(1)",
        '=ISNA("x")',
        "=ISNA(#N/A)",
        "=ISERR(#DIV/0!)",
        "=ISNA(TRUE)",
        "=ISNA(A:A)",
        "=ISNA(A:B)",
        "=ISNA($A$1:$A$3)",
        "=ISNA(A1:A3)",
        "=ISNA(Nm)",
        "=ISNA(-B1)",
        "=ISNA(B1%)",
        "=ISNA(B1&B2)",
        "=ISNA(B1=B2)",
        "=ISNA(B1/B2)",
        "=ISNA(B1^B2)",
        "=ISNA(B1+B2)",
        "=ISERR((B1))",
        "=ISNA(NA())",
        "=ISNA(ISNA(B1))",
        "=ISNA(IFERROR(B1,1))",
        "=ISNA(IFERROR(B1))",
        '=ISNA(IF(B1,"a",B2))',
        '=ISNA(SUM(B1,"1"))',
        "=ISNA(AVERAGE(B1:B2))",
        "=ISNA(AND(D1:D3))",
        "=ISNA(ABS(B1))",
        "=ISNA(CHOOSE(1,B1))",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,2,FALSE))",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,9,FALSE))",
        "=ISNA(HLOOKUP(1,$E$1:$F$2,2,FALSE))",
        "=ISNA(HLOOKUP(1,$E$1:$F$2,5,FALSE))",
        "=ISNA(MATCH(1,$B$1:$B$6,0))",
        "=ISNA(LOOKUP(1,$B$1:$B$6))",
        "=ISNA(VLOOKUP(1))",
        "=ISNA(VLOOKUP(1,B1:C6,2))",
        "=ISNA(VLOOKUP(1,Nm,2,FALSE))",
        "=ISNA(VLOOKUP(1,X:Y,2))",
        "=ISNA(CONCATENATE(B1))",
        "=ISNA(OFFSET($B$1,0,0))",
        "=ISNA(LEFT(B1))",
        "=ISNA(SQRT(B1))",
        "=ISERR(C1)",
        "=ISNA(D2)",
        "=ISNA(A1:B)",
        "=ISNA(UnknownName)",
        "=ISNA({1})",
        "=ISERR(Nope!A1)",
        "=ISNA(VLOOKUP(1,Nope!A1:B2,2,FALSE))",
        "=ISNA(VLOOKUP(1,$B1:$C6,2,FALSE))",
        "=ISNA(VLOOKUP(1,UnknownName,2,FALSE))",
        "=ISNA(VLOOKUP(1,B1:OFFSET(B1,1,1),2,FALSE))",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,0,FALSE))",
        "=ISNA(MATCH(A1,$B$1:$B$6,0))",
        "=ISERR(MATCH(A2,$B$1:$B$6,0))",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,2,FALSE,1))",
        base=errs,
        names=(("Nm", "Sheet1!$A$1:$B$3", None),),
    )
    run("kinds_run", "=ISNA(A{r})+ISERR(B{r}:C{n})+ISNA(SUM($A$1:A{r}))+ISNA(A{r}:$A$1)", base=errs)
    run("kinds_run2", "=ISNA(B{r})+ISERR(B{r}:B{n})+ISNA(B$1:B{r})", base=errs)
    run("kinds_big", "=ISNA(SUM($A$1:$C$1000000))", base=errs)
    # --- dates (serial days), also in the 1904 system
    dates = data("A", [0, 1, 59, 60, 61, 45000, -1])
    one("dates", *(f"=YEAR(A{r})+MONTH(A{r})+DAY(A{r})" for r in range(1, 8)), base=dates)

    one("dates1904", *(f"=YEAR(A{r})+MONTH(A{r})+DAY(A{r})" for r in range(1, 8)), base=dates, date1904=True)
    # --- more of resolve, names and OFFSET
    deep = (*((f"DeepA{i}", f"DeepA{i + 1}", None) for i in range(8)), ("DeepA8", "Sheet1!$A$4", None))
    one(
        "resolve_more",
        '=INDIRECT("(A1)")',
        '=INDIRECT("A1 :A2")',
        "=SUM( A1 , A2 )",
        "=SUM($A$1:DeepA0)",
        "=SUM(OFFSET(DeepA0,0,0))",
        "=SUM()",
        "=SUM(A1:Sheet2!A3)",
        names=deep,
    )
    run("indirect_moving_a1", '=INDIRECT("A3",A{r})')
    run("chain_moving", "=SUM(A{r}:B{r}:C{r})+SUM(A{r}:A{n}:A{p})")
    run("chain_mixed", "=SUM(A{r}:$B$1:C{r})")
    run("offset_nowhere_moving_sum", "=SUM(OFFSET(A{r},0,-1))")
    run("array_bools", "=SUM(A{r}:A{n}>1)", base=NUMS)
    case(
        "arrays_moving2",
        {
            "Sheet1": {
                **grow,
                **{f"H{r}": (f"H{r}", f"=SUM(A{r}:A{r + 1}>1)") for r in range(2, 6)},
                **{f"I{r}": (f"I{r}", f'=SUM(IF(B{r}:B{r + 1}>2,A{r}:A{r + 1},"x"))') for r in range(2, 6)},
                **{f"J{r}": (f"J{r}", f'=SUM(C{r}:C{r + 1}&"x")') for r in range(2, 6)},
                **{f"K{r}": (f"K{r}", f"=SUM(IF(B{r}:B{r + 1}>2,A{r}:A{r + 1}))+1") for r in range(2, 6)},
                **{f"L{r}": (f"L{r}", f"=SUM(IF(TRUE,A{r}:A{r + 1}))") for r in range(2, 6)},
                **{f"N{r}": (f"N{r}", f"=AVERAGE(IF(B{r}:B{r + 1}>2,A{r}:A{r + 1}))") for r in range(2, 6)},
                **{f"O{r}": (f"O{r}", f"=SUM(A{r}:A{r + 30}*B{r}:B{r + 30}*C{r}:C{r + 30}*1)") for r in range(2, 6)},
            },
        },
    )
    gather_cells = {**gat, "A8": BLANK, "A9": 3, "B1": BLANK, "C1": 4}
    case("gather_blank", {"Sheet1": {**gather_cells, **down("K", 2, 4, "=OFFSET($A$1,J{r},0)+OFFSET($A$1,0,J{r})")}})
    # --- kinds reached inside sums (a lookup wrapped is not the lookup's own ISNA)
    clean = {
        **data("B", [1, 2, 3, 4, 5, 6]),
        **data("C", [1, 2, 3, 4, 5, 6]),
        "E1": 1,
        "F1": 2,
        "E2": 3,
        "F2": 4,
        **data("D", ["#N/A", 1, 2]),
    }
    one(
        "kinds_more",
        "=ISNA(VLOOKUP(1,B:C,2,FALSE)+0)",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,1+1,FALSE)+0)",
        "=ISNA(AND(B1,B2))",
        "=ISNA(CHOOSE(B1,1,2))",
        "=ISNA(IF(B1>0,,1))",
        "=ISNA(MATCH(1,$B$1:$B$6,0)+0)",
        "=ISNA(LOOKUP(1,$B$1:$B$6)+0)",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,0,FALSE)+0)",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,2,FALSE)+0)",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,9,FALSE)+0)",
        "=ISNA(HLOOKUP(1,$E$1:$F$2,2,FALSE)+0)",
        "=ISNA(HLOOKUP(1,$E$1:$F$2,5,FALSE)+0)",
        "=ISNA(VLOOKUP(1,Tb,2,FALSE)+0)",
        "=ISNA(VLOOKUP(1,Gone,2,FALSE)+0)",
        "=ISNA(VLOOKUP(1,Sheet2!$B$1:$C$6,2,FALSE)+0)",
        "=ISNA(COUNTIF($A$1:$C$1000000,1))",
        "=ISNA(COUNTIF($A$1:$A$9,1))",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,2,TRUE)+0)",
        "=ISNA(MATCH(1,$B$1:$B$6)+0)",
        "=ISNA(SUM(1:1))",
        "=ISNA(VLOOKUP(1,$B$1:Sheet2!$C$6,2,FALSE)+0)",
        "=ISNA(VLOOKUP(1,Nope!$B$1:$C$6,2,FALSE)+0)",
        "=ISNA(INDEX($B$1:$C$6,1,1))",
        "=ISNA(VLOOKUP(1,$B$1:$C$6,2.5,FALSE)+0)",
        "=ISERR(D1+1)",
        base=clean,
        names=(("Tb", "Sheet1!$B$1:$C$6", None), ("Gone", "#REF!", None)),
    )
    run("kinds_growing", "=ISNA(SUM($B$1:B{r}))+ISNA(SUM(B{r}:$B$1))", base=clean)
    run("kinds_moving", "=ISNA(SUM(B{r}:C{n}))+ISNA(B{r})+ISNA(VLOOKUP(1,$B{r}:$C{n},2,FALSE)+0)", base=clean)
    run("kinds_offset", "=ISNA(OFFSET(B{r},0,0))", base=clean)
    run("kinds_moving_lookup", "=ISNA(VLOOKUP(1,B{r}:C{n},2,FALSE)+0)", base=clean)
    # --- lookups that reach the block of a range
    one(
        "blocks",
        '=COUNTIF($A$1:$A$200000,"")',
        "=MATCH(3,$A$1:$A$200000,0)",
        "=VLOOKUP(3,$A$1:Sheet2!$C$6,2,FALSE)",
        "=COUNTIF(A:A,1)",
        "=COUNTIF(Sheet2!A:B,10)",
        "=COUNTIF($A$1:$A$300000,1)",
    )
    run("blocks_moving", "=COUNTIF($A$1:A{r},1)+COUNTIF(A$1:A$9,1)")
    run("blocks_name_rel", "=COUNTIF(RelBlock,1)", names=(("RelBlock", "Sheet1!A$1:A$6", None),))

    wide = {f"{chr(65 + c)}{r}": r + c for r in range(1, 30) for c in range(21)}
    heavy = "IF(ISNUMBER({a}),ROUND({a}/3,2)*ABS({a}-1)*SIGN({a})+MOD({a},3)*LN({a})+SQRT({a})*EXP({a}/99),0)"
    case(
        "array_heavy",
        {
            "Sheet1": {
                **wide,
                **{
                    f"W{r}": (f"W{r}", "=SUM(" + "+".join([heavy.format(a=f"A{r}:T{r + 19}")] * 3) + ")")
                    for r in range(2, 6)
                },
            }
        },
    )
    case(
        "array_too_large", {"Sheet1": {**wide, **{f"W{r}": (f"W{r}", f"=SUM(A{r}:T{r + 20}*1)") for r in range(2, 6)}}}
    )
    case(
        "arrays_moving3",
        {
            "Sheet1": {
                **grow,
                **{f"H{r}": (f"H{r}", f"=SUM(A{r}:OFFSET(A{r},1,0)*1)") for r in range(2, 6)},
                **{f"I{r}": (f"I{r}", f"=SUM(- B{r}:B{r + 1} %*1)") for r in range(2, 6)},
                **{f"J{r}": (f"J{r}", f"=SUM(B{r}:B{r + 2}*C{r}:C{r + 1})") for r in range(2, 6)},
                **{f"K{r}": (f"K{r}", f"=SUM(Nums*B{r}:B{r + 1})") for r in range(2, 6)},
                **{f"L{r}": (f"L{r}", f"=SUM(Konst*B{r}:B{r + 1})") for r in range(2, 6)},
                **{f"M{r}": (f"M{r}", f"=SUM(Unknown*B{r}:B{r + 1})") for r in range(2, 6)},
                **{f"N{r}": (f"N{r}", f"=SUM(TRANSPOSE(B{r}:B{r + 1})*B{r}:B{r + 1})") for r in range(2, 6)},
                **{f"O{r}": (f"O{r}", f"=SUM(( B{r}:B{r + 1} )*1)") for r in range(2, 6)},
            },
        },
        names=(("Nums", "Sheet1!$B$1:$B$3", None), ("Konst", "2", None)),
    )


def main() -> None:
    build()
    out = []
    for name, xlsx in CASES:
        rust = _engine.recalculation(xlsx)
        out.append({"name": name, "xlsx": base64.b64encode(xlsx).decode(), "rust": rust})
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(out, indent=1) + "\n")
    print(f"{len(out)} cases written to {OUT}", file=sys.stderr)


if __name__ == "__main__":
    main()
