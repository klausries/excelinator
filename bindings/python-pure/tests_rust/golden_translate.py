# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases for the translation of formulas (`_translate`, `_core`, `_deps`): the Rust engine's verdict.

Runs in the root environment (the Rust engine installed as `xlcells_engine`):
`uv run python bindings/python-pure/tests_rust/golden_translate.py`. Writes
`bindings/python-pure/tests/golden/translate.json`: per case the workbook (base64) and the
Rust engine's `recalculation` text. With `--check` it also runs the Python engine on each
case and prints the cases that differ.
"""

from __future__ import annotations

import base64
import io
import json
import pathlib
import sys
from collections.abc import Iterable

from openpyxl import Workbook
from openpyxl.utils.datetime import CALENDAR_MAC_1904
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.formula import ArrayFormula
from xlcells_engine import _engine

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "tests" / "golden" / "translate.json"

Cell = str | float | int | bool | None
Sheet = dict[str, Cell]


def down(column: str, first: int, last: int, template: str) -> Sheet:
    """A formula filled down a column; `{r}` is the row, `{p}` the row before, `{n}`, `{m}` the rows after."""
    return {f"{column}{r}": template.format(r=r, p=r - 1, n=r + 1, m=r + 2) for r in range(first, last + 1)}


NUMS: Sheet = {"A1": 1.5, "A2": -2, "A3": 0, "A4": 12.25, "A5": 7}
TEXTS: Sheet = {"B1": "abc", "B2": "Hello World", "B3": "12", "B4": "", "B5": "x*y"}
MIXED: Sheet = {"C1": 3, "C2": "text", "C3": True, "C5": "=1/0"}


def book(
    *sheets: tuple[str, Sheet],
    names: Iterable[tuple[str, str, int | None]] = (),
    arrays: Iterable[tuple[str, str, str]] = (),
    date1904: bool = False,
) -> bytes:
    """A workbook of the given sheets (cells by reference), defined names and array formulas."""
    wb = Workbook()
    first = True
    for title, cells in sheets:
        ws = wb.active if first else wb.create_sheet()
        if ws is None:
            raise RuntimeError("no sheet")
        ws.title = title
        first = False
        for ref, value in cells.items():
            ws[ref] = value
    for title, ref, formula in arrays:
        wb[title][ref.split(":")[0]] = ArrayFormula(ref, formula)
    for name, value, local in names:
        dn = DefinedName(name, attr_text=value, localSheetId=local)
        if local is None:
            wb.defined_names[name] = dn
        else:
            wb.worksheets[local].defined_names[name] = dn
    if date1904:
        wb.epoch = CALENDAR_MAC_1904
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def one(*formulas: str, data: Sheet | None = None, at: str = "E") -> Sheet:
    """Single formula cells in a column, rows 1, 3, 5, … (never a run), over the data."""
    cells: Sheet = dict(data if data is not None else {**NUMS, **TEXTS, **MIXED})
    for k, f in enumerate(formulas):
        cells[f"{at}{1 + 2 * k}"] = f
    return cells


def runs(*templates: str, data: Sheet | None = None, rows: int = 5) -> Sheet:
    """Each template filled down rows 1..rows of its own column (F, G, …), over the data."""
    cells: Sheet = dict(data if data is not None else {**NUMS, **TEXTS, **MIXED})
    for k, t in enumerate(templates):
        cells.update(down(chr(ord("F") + k), 1, rows, t))
    return cells


def cases() -> list[tuple[str, bytes]]:
    out: list[tuple[str, bytes]] = []

    def add(name: str, *sheets: tuple[str, Sheet], **kw: object) -> None:
        out.append((name, book(*sheets, **kw)))  # type: ignore[arg-type]

    s = "Sheet1"
    # --- literals and operators --------------------------------------------------------
    add("literals", (s, one("=1.5", "=TRUE", "=true", '="a""b"', "=#N/A", "=1E+400", "=-A1", "=+A1", "=A1%", "=(A1)")))
    add("literal_runs", (s, runs("=A{r}*2", "=-A{r}", "=+B{r}", "=A{r}%", "=(A{r})", "=B{r}&C{r}")))
    add("arith", (s, one("=2*3", "=7/2", "=1/0", "=2^10", '="3"*2', '="x"*2', '="1/2/2020"+0', "=1=1", "=A1<>2")))
    add("arith_runs", (s, runs("=A{r}*B{r}", "=A{r}/A{r}", "=A{r}^2", "=A{r}=B{r}", "=A{r}<C{r}", "=B{r}>=C{r}")))
    add("sums", (s, one("=1+2-3", "=0.1+0.2-0.3", "=A1-A1+A2", "=-A1+2", '="2"+3', "=1-(2+3)")))
    add("sum_runs", (s, runs("=A{r}+A{r}-1", "=A{r}+C{r}", "=0.1+A{r}-A{r}-0.1", "=B{r}+1")))
    add("compare", (s, runs("=A{r}=A{r}", "=A{r}<>B{r}", "=B{r}<B{r}", "=C{r}>A{r}", "=C{r}<=B{r}", '=B{r}=""')))
    add(
        "compare_text",
        (s, one('="a"<"b"', '="A"="a"', '="a">1', '=1<"a"', "=TRUE>1", '=D1="x"', '=D1<"x"', '="x"<=D1')),
    )
    add("compare_text2", (s, one('=D1>="x"', '=D1<>"x"', '="x">D1', '=1/0<"a"', '="a"=1/0')))
    add("concat", (s, one('="a"&1', "=1.5&2", "=TRUE&1", '=1/3&""', '=1E+20&""', '=-0.5&""', '=D1&"x"')))
    add("concat_runs", (s, runs('=A{r}&"x"', "=C{r}&B{r}", '=(A{r}=1)&""', '=D{r}&""', '=1/A{r}&""')))
    add("ranges_single", (s, one("=A1:A1", "=A1:A5", "=A1:C1", "=A1:A3+1", "=E1:E2")))
    add("ranges_runs", (s, runs("=A1:A5", "=A$1:A$5", "=$A$1:$A$5", "=A1:C1", "=A$1:A5", "=A1:A2")))
    add("ranges_rows", (s, {**NUMS, **runs("=A1:A3", "=A$2:A$9", "=A10:A12", "=F1:H1", "=A$1:C$1", "=X1:Z1")}))
    add(
        "ranges_other",
        (s, one("=A:A", "=1:1", "=A1 A2", "=(A1,A2)", "=(A1,#REF!)", "=A1 #N/A", "=Sheet2!A1:A2")),
        ("Sheet2", {"A1": 1}),
    )
    add("ranges_array", (s, {**NUMS}), arrays=[(s, "F1:F3", "=A1:A3+1"), (s, "G1", "=A1:A3*1")])
    add("misc_nodes", (s, one("=Table1[x]", "=@A1", "=LAMBDA(x,x)(1)", "={1,2}", "=SUM(#REF!)", "=IF(,1,2)")))
    row7: Sheet = {f"{c}7": k for k, c in enumerate("ABCDEFGH", 1)}
    add(
        "ranges_moving",
        (
            s,
            {
                **NUMS,
                **row7,
                **runs(
                    "=A$1:A{r}",
                    "=A$1:A$3",
                    "=A{n}:A{n}",
                    "=A{r}:A{n}",
                    "=A{n}:A6",
                    "=B{r}:A{r}",
                    "=A$7:H$7+0*A{r}",
                    "=A$7:B$7+0*A{r}",
                ),
            },
        ),
    )
    add("ranges_cells", (s, {**NUMS, **row7, "E1": "=A7:H7", "E3": "=A1:XFE1", "E5": "=A1:A1048577", "E9": "=A2:A4"}))
    add(
        "ranges_in_arrays",
        (s, {**NUMS, **TEXTS}),
        arrays=[
            (s, "F1:F3", "=ROUND(A1:A3,0)"),
            (s, "G1:G3", "=LEN(B1:B3)"),
            (s, "H1:H2", "=NOT(A1:A2)"),
            (s, "I1:I2", '=A1:A2&"x"'),
            (s, "J1:J2", "=ISBLANK(A1:A2)"),
            (s, "K1:K2", "=IF(A1:A2>0,1,2)"),
            (s, "L1", "=ABS(A1:A3)"),
            (s, "M1", "=CHOOSE(1,A1:A2)"),
            (s, "N1", "=VALUE(A1:A2)"),
            (s, "O1", "=-A1:A2"),
            (s, "P1", "=(A1:A2)%"),
            (s, "Q1", '=EXACT(B1:B2,"abc")'),
            (s, "R1", "=MID(B1:B2,1,1)"),
        ],
    )
    clean: Sheet = {**NUMS, **TEXTS}
    chain = [(f"step_{k}", f"step_{k + 1}", None) for k in range(1, 9)] + [("step_9", "Sheet1!$A$2", None)]
    add("ranges_beside", (s, runs("=A{n}:A{m}", "=A{m}:A{n}", data=clean)))
    add("offset_nowhere", (s, runs("=OFFSET(A{r},1/0,0)", "=OFFSET(A{r},0,0,1/0)", data=clean)))
    add(
        "offset_moving",
        (
            s,
            runs(
                "=OFFSET($A$1,A{r}-1,0)",
                "=OFFSET($A$1,0,0)+0*A{r}",
                "=OFFSET(step_1,1,0)+0*A{r}",
                data={**clean, "A2": 2, "A3": 3},
            ),
        ),
        names=chain,
    )
    add("offset_names", (s, one("=OFFSET(step_1,1,0)", "=SUM(OFFSET(step_1,0,0,2,1))", data=clean)), names=chain)
    add("offset_names_range", (s, one("=OFFSET(step_1,0,0,2,1)", data=clean)), names=chain)
    add("offset_names_nowhere", (s, one("=OFFSET(step_1,-5,0)", data=clean)), names=chain)
    add(
        "array_lookup_key",
        (s, clean),
        arrays=[(s, "F1", "=VLOOKUP(A1:A2,A1:B3,2,FALSE)"), (s, "G1", "=MATCH(A1:A2,A1:A3,0)")],
    )
    add(
        "if_mixed",
        (
            s,
            {
                **clean,
                "D1": None,
                **one(
                    '=IF(B1,TRUE,"x")',
                    '=IF("a",TRUE,"x")',
                    '=IF(D1,TRUE,"x")',
                    '=IF(1/0,TRUE,"x")',
                    '=IF(0,TRUE,"x")',
                    '=IF(1,"x",FALSE)',
                    data=clean,
                ),
                **runs('=IF(A{r},TRUE,"x")', "=IF(A{r}>0,FALSE)", data=clean),
            },
        ),
    )
    add(
        "lookup_moving",
        (
            s,
            runs(
                "=VLOOKUP(A{r},A$1:B{r},2,FALSE)",
                "=VLOOKUP(A{r},A{r}:B$5,2,TRUE)",
                "=VLOOKUP(A{r},A$1:B{r},2,A{r}>0)",
                "=VLOOKUP(A{r},A$1:B{r},2)",
                "=VLOOKUP(A{r},bad,2,FALSE)",
                "=ISNA(SUM(VLOOKUP(A{r},A$1:B$5,2,FALSE)))",
                "=VLOOKUP(A{r},A:B,2,FALSE)",
                "=ISNA(VLOOKUP(A{r},bad,2,FALSE))",
                data=clean,
            ),
        ),
        names=[("bad", "#REF!", None)],
    )
    long_product = "*".join(["A{r}"] * 70)
    add(
        "core_values",
        (
            s,
            runs(
                '=ISBLANK(IF(A{r}>0,1,"x"))',
                '=ISERROR(IF(A{r}>0,1,"x"))',
                '=IF(A{r}>0,1,"x")&""',
                "=(" + long_product + ')&""',
                '=N(IF(A{r}>0,1,"x"))',
                "=IF(A{r}>0,B{r},1)=1",
                '=ISNUMBER(IF(A{r}>0,1,"x"))',
                data=clean,
            ),
        ),
    )
    add(
        "text_dates2",
        (
            s,
            one(
                '="13/1/2020"+0',
                '="1/32/2020"+0',
                '="0-1-2020"+0',
                '="2020/1/1"*1',
                '="1 jan 2020"+0',
                '="jan 1 x"+0',
                data=clean,
            ),
        ),
    )
    # --- names ----------------------------------------------------------------------------
    add(
        "names",
        (s, one("=rate*2", "=Sheet1!local+1", "=missing", "=far", "=pair")),
        names=[
            ("rate", "Sheet1!$A$1", None),
            ("local", "Sheet1!$A$4", 0),
            ("far", "Sheet1!$A$1:$A$3", None),
            ("pair", "rate+far", None),
        ],
    )
    add(
        "name_runs",
        (s, runs("=rate*A{r}", "=col+1")),
        names=[("rate", "Sheet1!$A$1", None), ("col", "Sheet1!$A$1:$A$5", None)],
    )
    # --- aggregates -------------------------------------------------------------------
    add(
        "sum_count_avg",
        (
            s,
            one(
                "=SUM(A1:A5)",
                "=COUNT(A1:C5)",
                "=AVERAGE(A1:A5)",
                '=SUM(1,2,"3")',
                "=AVERAGE(B1:B2)",
                "=SUM(C1:C5)",
                "=COUNT()",
                "=SUM(A:A)",
            ),
        ),
    )
    add(
        "sum_runs2",
        (
            s,
            runs(
                "=SUM(A{r},1)",
                "=SUM(A$1:A{r})",
                "=COUNT(A$1:A{r})",
                "=AVERAGE(A$1:A{r})",
                "=AVERAGE(A{r},C{r})",
                "=SUM(A$1:A$5)",
            ),
        ),
    )
    add(
        "stdev",
        (
            s,
            one(
                "=STDEV(A1:A5)",
                "=STDEV.S(A1:A5)",
                "=STDEVP(A1:A5)",
                "=STDEV.P(A1:A5)",
                "=VAR(A1:A5)",
                "=VAR.S(A1)",
                "=VARP(A1:A5)",
                "=VAR.P(1,2,3)",
            ),
        ),
    )
    add("stdev_runs", (s, runs("=STDEV(A{r},2,3)", "=VAR(A{r},A$1:A$5)", "=STDEV(A$1:A{r})", "=VARP(A{r})")))
    add("minmax", (s, one("=MIN(A1:A5)", "=MAX(A1:A5)", "=MIN(B1:B2)", "=MAX()", "=MIN(1,C5)", "=MAX(A1,-1)")))
    add(
        "minmax_runs",
        (s, runs("=MIN(A{r},0)", "=MAX(A$1:A{r})", "=MIN(A$1:A{r})", "=MAX(A$1:A$5,A{r})", "=MIN(B$1:B$2,A{r})")),
    )
    # --- math -----------------------------------------------------------------------------
    add(
        "math",
        (
            s,
            one(
                "=ABS(-2)",
                "=INT(-2.5)",
                "=SIGN(-3)",
                "=SQRT(-1)",
                "=SQRT(16)",
                "=LN(0)",
                "=LOG10(1000)",
                "=EXP(1)",
                "=POWER(2,0.5)",
                "=MOD(-7,3)",
                "=MOD(1,0)",
                "=PI()",
            ),
        ),
    )
    add(
        "math_runs",
        (
            s,
            runs(
                "=ABS(A{r})",
                "=INT(A{r})",
                "=SIGN(A{r})",
                "=SQRT(A{r})",
                "=LN(A{r})",
                "=LOG10(A{r})",
                "=EXP(A{r})",
                "=POWER(A{r},2)",
                "=MOD(A{r},3)",
            ),
        ),
    )
    add("math_arity", (s, one("=ABS(1,2)", "=MOD(1)", "=PI(1)", "=NA(1)", "=TRUE(1)", "=LEN()", "=MID(1,2)")))
    add(
        "round",
        (
            s,
            one(
                "=ROUND(8.255,2)",
                "=ROUND(-2.5,0)",
                "=ROUNDUP(1.21,1)",
                "=ROUNDDOWN(-1.29,1)",
                "=TRUNC(1.9)",
                "=TRUNC(-1.99,1)",
                "=ROUND(1234,-2)",
                "=ROUND(1.5,)",
                "=ROUND(1.5,--1)",
                "=ROUND(1.5,-(1))",
                "=ROUND(1.5,A1)",
                "=ROUND(1.5,1E+999)",
            ),
        ),
    )
    add(
        "round_runs",
        (
            s,
            runs(
                "=ROUND(A{r},1)",
                "=ROUNDUP(A{r},0)",
                "=ROUNDDOWN(A{r},-1)",
                "=TRUNC(A{r})",
                "=ROUND(A{r},-1E+999)",
                "=ROUND(A{r},-(1E+999))",
            ),
        ),
    )
    # --- logic ------------------------------------------------------------------------------
    add(
        "if",
        (
            s,
            one(
                "=IF(1,2,3)",
                "=IF(0,2)",
                '=IF(1,TRUE,"x")',
                '=IF(0,TRUE,"x")',
                "=IF(1,TRUE)",
                '=IF(A1,TRUE,"x")',
                '=IF("a",1,2)',
                "=IF(1/0,1,2)",
                '=IF(1,"a","b")',
                '=IF(1,1,"b")',
                "=IF(1)",
            ),
        ),
    )
    add(
        "if_runs",
        (
            s,
            runs(
                '=IF(A{r}>0,A{r},"neg")',
                "=IF(A{r},1,0)",
                '=IF(A{r}>0,"p","n")',
                "=IF(C{r},1)",
                '=IF(B{r}="abc",TRUE,FALSE)',
                '=IF(1=1,TRUE,"x")',
            ),
        ),
    )
    add("iferror", (s, one("=IFERROR(1/0,2)", '=IFERROR(A1,"x")', "=IFERROR(1)")))
    add("iferror_runs", (s, runs("=IFERROR(1/A{r},-1)", '=IFERROR(C{r},"e")', "=IFERROR(B{r}*1,0)")))
    add("and_or", (s, one("=AND(1,0)", "=OR(1,0)", "=AND()", "=OR(1/0,1)", "=NOT(1)", '=AND("a")', "=NOT(1,2)")))
    add("and_or_runs", (s, runs("=AND(A{r}>0,A{r}<5)", "=OR(A{r},C{r})", "=NOT(A{r})")))
    add("choose", (s, one("=CHOOSE(2,1,2,3)", "=CHOOSE(5,1,2)", "=CHOOSE(1)", '=CHOOSE(1,"a",2)', "=CHOOSE(1/0,1)")))
    add("choose_runs", (s, runs("=CHOOSE(MOD(A{r},3)+1,1,2,3)", '=CHOOSE(2,A{r},"x")')))
    # --- is functions ------------------------------------------------------------------------
    add(
        "is",
        (
            s,
            one(
                "=ISERROR(1/0)",
                "=ISNUMBER(1)",
                '=ISNUMBER("a")',
                "=ISNUMBER(TRUE)",
                '=ISTEXT("a")',
                "=ISTEXT(1)",
                "=ISNONTEXT(1)",
                "=ISBLANK(D1)",
                "=ISBLANK(1)",
                '=N("a")',
                "=N(TRUE)",
                "=N(1)",
                "=NA()",
                "=TRUE()",
                "=FALSE()",
                "=ISERROR()",
            ),
        ),
    )
    add(
        "is_runs",
        (
            s,
            runs(
                "=ISERROR(C{r})",
                "=ISNUMBER(C{r})",
                "=ISTEXT(C{r})",
                "=ISNONTEXT(B{r})",
                "=ISBLANK(C{r})",
                "=N(C{r})",
                "=N(A{r})",
                "=ISNUMBER(A{r})",
                "=ISTEXT(A{r})",
            ),
        ),
    )
    add(
        "isna",
        (
            s,
            one(
                "=ISNA(NA())",
                "=ISERR(NA())",
                "=ISNA(1/0)",
                "=ISERR(1/0)",
                "=ISNA(1)",
                "=ISNA(-ABS(NA()))",
                "=ISNA(INT(+NA()))",
                "=ISNA()",
            ),
        ),
    )
    add(
        "isna_lookup",
        (
            s,
            {
                **NUMS,
                **TEXTS,
                **runs(
                    "=ISNA(VLOOKUP(A{r},A$1:B$5,2,FALSE))",
                    "=ISERR(VLOOKUP(A{r},A$1:B$5,2,FALSE))",
                    "=ISNA(VLOOKUP(1/A{r},A$1:B$5,2,FALSE))",
                    "=ISNA(MATCH(A{r},A$1:A$5,0))",
                    "=ISNA(VLOOKUP(IF(A{r}>0,NA(),1/0),A$1:B$5,2,FALSE))",
                    "=ISNA(ABS(VLOOKUP(A{r},A$1:B$5,2,0)))",
                    "=ISNA(VLOOKUP(NA(),A$1:B$5,2,FALSE))",
                ),
            },
        ),
    )
    add(
        "isna_kinds",
        (
            s,
            runs(
                "=ISNA(IF(A{r}>0,NA(),1/0))",
                "=ISERR(IF(A{r}>0,NA(),1/0))",
                "=ISERR(B{r}*1)",
                "=ISNA(VLOOKUP(A{r},#REF!,2,FALSE))",
            ),
        ),
    )
    # --- lookups -----------------------------------------------------------------------------
    table: Sheet = {
        "A1": 1,
        "A2": 2,
        "A3": 3,
        "A4": 4,
        "B1": "one",
        "B2": "two",
        "B3": "three",
        "B4": "four",
        "H1": 1,
        "I1": 2,
        "J1": 3,
        "H2": "a",
        "I2": "b",
        "J2": "c",
        "K1": 0,
        "K2": "x",
    }
    add(
        "vlookup",
        (
            s,
            one(
                "=VLOOKUP(2,A1:B4,2)",
                "=VLOOKUP(2,A1:B4,2,FALSE)",
                "=VLOOKUP(2.5,A1:B4,2,TRUE)",
                "=VLOOKUP(2,A1:B4,2,0)",
                "=VLOOKUP(2,A1:B4,2,)",
                "=VLOOKUP(2,A1:B4,2,FALSE())",
                "=VLOOKUP(2,A1:B4,2,K1)",
                "=VLOOKUP(2,A1:B4,2,K2)",
                "=VLOOKUP(2,A1:B4)",
                "=HLOOKUP(2,H1:J2,2,FALSE)",
                "=VLOOKUP(2,#REF!,2)",
                "=VLOOKUP(2,A1:B4,2,TRUE())",
                data=table,
                at="M",
            ),
        ),
    )
    add(
        "vlookup_runs",
        (
            s,
            runs(
                "=VLOOKUP(A{r},A$1:B$4,2,FALSE)",
                "=VLOOKUP(A{r},A$1:B$4,2,A{r}>2)",
                "=VLOOKUP(A{r},A{r}:B{n},2,FALSE)",
                "=VLOOKUP(A{r},A{r}:B{n},2,A{r}>2)",
                "=HLOOKUP(A{r},H$1:J$2,2,A{r}>2)",
                data=table,
                rows=4,
            ),
        ),
    )
    # --- offset -------------------------------------------------------------------------------
    add("offset", (s, one("=OFFSET(A1,1,0)", "=OFFSET(A1,-5,0)", "=OFFSET(A1,0,0,2,1)", "=OFFSET(A1,A1,0)")))
    add(
        "offset_runs",
        (
            s,
            runs(
                "=OFFSET(A{r},1,0)",
                "=OFFSET(A{r},-1,0)",
                "=OFFSET(A$1,A{r},0)",
                "=OFFSET(A$1,0,0)",
                "=OFFSET(A{r},-3,0)",
                "=OFFSET(A{r},0,0,2,1)",
                "=OFFSET($A$1,ROW()-1,0)",
                "=OFFSET($A$1,0,ROW()-1)",
            ),
        ),
    )
    # --- text ---------------------------------------------------------------------------------
    add(
        "find",
        (
            s,
            one(
                '=FIND("b","abc")',
                '=FIND("x","abc")',
                '=FIND("","abc")',
                '=FIND("c","abcabc",4)',
                '=SEARCH("B","abc")',
                '=SEARCH("b*","abc")',
                "=SEARCH(B1,B2)",
                '=FIND("a","abc",0)',
                "=FIND(1)",
                '=FIND("é","aéb")',
            ),
        ),
    )
    add("find_runs", (s, runs('=FIND("l",B{r})', '=SEARCH("O",B{r})', '=FIND("l",B{r},A{r})', '=FIND(B{r},"xabcx")')))
    add(
        "text",
        (
            s,
            one(
                '=CONCATENATE("a",1,TRUE)',
                "=CONCATENATE()",
                '=LEN("héllo")',
                '=UPPER("aé")',
                '=LOWER("AB")',
                '=LEFT("abc")',
                '=LEFT("abc",2)',
                '=RIGHT("abc",0)',
                '=RIGHT("abc",-1)',
                '=MID("abcdef",2,3)',
                '=MID("abc",0,1)',
                '=EXACT("a","A")',
                '=VALUE("12")',
                '=VALUE("1e3")',
                '=VALUE("x")',
            ),
        ),
    )
    add(
        "text_runs",
        (
            s,
            runs(
                "=CONCATENATE(B{r},A{r})",
                "=LEN(B{r})",
                "=UPPER(B{r})",
                "=LEFT(B{r},A{r})",
                "=RIGHT(B{r})",
                "=MID(B{r},2,A{r})",
                "=EXACT(B{r},B{r})",
                "=VALUE(B{r})",
            ),
        ),
    )
    # --- dates ---------------------------------------------------------------------------------
    dates: Sheet = {"A1": 0, "A2": 60, "A3": 61, "A4": 45000.75, "A5": -1}
    add(
        "dates",
        (
            s,
            one(
                "=YEAR(0)",
                "=MONTH(60)",
                "=DAY(61)",
                "=YEAR(45000)",
                "=WEEKDAY(45000)",
                "=WEEKDAY(45000,2)",
                "=WEEKDAY(45000,3)",
                "=WEEKDAY(45000,4)",
                "=WEEKDAY(-1)",
                "=WEEKDAY(1,A1)",
                "=DATE(2023,2,29)",
                "=DATE(99,1,1)",
                "=DATE(1900,1,1)",
                "=DATE(1900,3,1)",
                "=DATE(-5000,1,1)",
                "=DATE(2020,13,0)",
                data=dates,
            ),
        ),
    )
    add(
        "dates_runs",
        (
            s,
            runs(
                "=YEAR(A{r})",
                "=MONTH(A{r})",
                "=DAY(A{r})",
                "=WEEKDAY(A{r})",
                "=WEEKDAY(A{r},2)",
                "=DATE(2020,A{r},1)",
                data=dates,
            ),
        ),
    )
    add(
        "dates_1904",
        (s, one("=YEAR(0)", "=DATE(2020,1,1)", "=WEEKDAY(0)", '="1/1/2020"+0', "=DAY(1)", data=dates)),
        date1904=True,
    )
    add(
        "text_dates",
        (
            s,
            one(
                '="2020-01-31"+0',
                '="1-jan-2020"*1',
                '="jan 5, 99"+0',
                '="12/31/29"+0',
                '="50%"*1',
                '="1e5"+0',
                '="12-13-2020"+0',
                '="2020-02-30"+0',
                '="feb 30 2020"+0',
                '="1-x-2020"+0',
                '="a b c"+0',
                '="1/2"+0',
                '="+-"+0',
                '="  "+0',
                '="1/2/99999999999999999999"+0',
                '="1/1/1900"+0',
                '="-1-1-2020"+0',
                '="inf"+0',
                '="1e999"+0',
                '="x%"+0',
            ),
        ),
    )
    # --- functions handed on ------------------------------------------------------------------
    add("more", (s, one("=ROWS(A1:A5)", "=NOSUCH(1)", "=_xlfn.CONCAT(1,2)")))
    # --- dependency graph: cycles, dynamic references -----------------------------------------
    add("cycle", (s, {"A1": "=B1+1", "B1": "=A1+1", "C1": "=C1+1", "D1": "=A1*2", "E1": 5, "F1": "=E1"}))
    add(
        "deps_dynamic",
        (
            s,
            {
                "A1": 1,
                "A2": '=INDIRECT("A1")',
                "A3": "=A2+1",
                "A4": "=Sheet2!A1:B2",
                "A5": "=[1]Sheet1!A1",
                "A6": "=Sheet2:Sheet3!A1",
                "A7": "=A:A",
                "A8": "=1:1",
                "A9": "=Table1[x]",
                "A10": "=SUM(A1:rate)",
                "A11": "=deep",
                "A12": "=SUM('Sheet2'!A1:Sheet2!B1)",
                "A13": "=SUM((A1:A2))",
                "A14": "=Sheet2!A1:Sheet3!A2",
                "A15": "=nowhere!A1",
                "A16": "=_xlfn._xlfn.OFFSET(A1,0,0)",
                "A17": "=SUM(Sheet2!$A$1:$B$2)",
                "A18": "='Sh''x'!A1",
                "A19": "=SUM(A1:A1 A1)",
                "A20": "=SUM(A1:INDEX(A1:A2,1))",
            },
        ),
        ("Sheet2", {"A1": "=Sheet1!A3", "B1": 2}),
        ("Sheet3", {"A1": 1}),
        ("Sh'x", {"A1": "=1"}),
        names=[("rate", "Sheet1!$A$1", None), ("deep", "deep", None), ("loc", "Sheet1!$A$1", 0)],
    )
    add(
        "deps_names",
        (
            s,
            {
                "A1": 1,
                "B1": "=loc+[1]!loc+Sheet1!loc+Sheet2!loc",
                "C1": "=B1",
                "D1": "=TRUE+zz",
                "E1": "=SUM(A:B)",
                "F1": "=SUM(1:2)",
                "G1": "=SUM($A:$B)",
                "H1": "=SUM($1:$2)",
            },
        ),
        ("Sheet2", {"A1": 1}),
        names=[("loc", "Sheet1!$A$1", 0), ("loc", "Sheet2!$A$1", 1), ("loc", "Sheet1!$C$1", None)],
    )
    add(
        "deps_blocks",
        (s, {"A1": 1, "A2": 2, "B1": "=SUM(rate:A2)", "B2": "=SUM((A1):A2)", "B3": "=SUM((A1:A2))", "B4": "=B2+B3"}),
        names=[("rate", "Sheet1!$A$1", None)],
    )
    return out


def main() -> int:
    check = "--check" in sys.argv
    records = []
    bad = 0
    for name, data in cases():
        rust = _engine.recalculation(data)
        records.append({"name": name, "xlsx": base64.b64encode(data).decode(), "rust": rust})
        if check:
            from xlframes.engine import recalculation, run  # noqa: PLC0415
            from xlframes.xlsx import read_book  # noqa: PLC0415

            try:
                got = recalculation(run, read_book(data))
            except Exception as e:
                got = f"python fails: {type(e).__name__}: {e}"
            if got != rust:
                bad += 1
                print(f"--- {name}")
                gl, rl = got.splitlines(), rust.splitlines()
                for k in range(max(len(gl), len(rl))):
                    a = gl[k] if k < len(gl) else "<none>"
                    b = rl[k] if k < len(rl) else "<none>"
                    if a != b:
                        print(f"  python {a}\n  rust   {b}")
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(records, indent=1) + "\n")
    print(f"{len(records)} cases, {bad} differ")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
