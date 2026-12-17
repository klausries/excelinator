# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases for the value functions of `_more.py` (dates, text, numbers, finance), from the Rust engine.

Runs in the root environment (the Rust engine installed as `xlcells_engine`):
`uv run python bindings/python-pure/tests_rust/golden_more_values.py`. Writes
`bindings/python-pure/tests/golden/more_values.json`: per case the workbook (base64) and the Rust
engine's `recalculation` dump, which the pure engine must reproduce exactly.
"""

from __future__ import annotations

import base64
import io
import json
import pathlib

import openpyxl
from openpyxl.utils.datetime import CALENDAR_MAC_1904
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.formula import ArrayFormula
from xlcells_engine import _engine

OUT = pathlib.Path(__file__).resolve().parents[1] / "tests" / "golden" / "more_values.json"

Cells = dict[str, object]


def down(column: str, first: int, count: int, template: str) -> Cells:
    """A run of formulas filled down: `{r}` is the row."""
    return {f"{column}{r}": template.format(r=r) for r in range(first, first + count)}


def column(name: str, values: list[object], first: int = 1) -> Cells:
    """Values down a column."""
    return {f"{name}{first + k}": v for k, v in enumerate(values) if v is not None}


def singles(column_name: str, formulas: list[str], first: int = 1) -> Cells:
    """Single formulas down a column, each a cell of its own (no run: they differ)."""
    return {f"{column_name}{first + k}": f for k, f in enumerate(formulas)}


def build(
    cells: Cells,
    *,
    other: Cells | None = None,
    names: dict[str, str] | None = None,
    arrays: dict[str, tuple[str, str]] | None = None,
    date1904: bool = False,
) -> bytes:
    """The workbook bytes: Sheet1 with `cells`, optionally a sheet `Other` and defined names."""
    wb = openpyxl.Workbook()
    if date1904:
        wb.epoch = CALENDAR_MAC_1904
    ws = wb.active
    if ws is None:
        raise RuntimeError("a new workbook has a sheet")
    ws.title = "Sheet1"
    for ref, v in cells.items():
        ws[ref] = v
    for ref, (span, formula) in (arrays or {}).items():
        ws[ref] = ArrayFormula(span, formula)
    if other is not None:
        o = wb.create_sheet("Other")
        for ref, v in other.items():
            o[ref] = v
    for n, target in (names or {}).items():
        wb.defined_names[n] = DefinedName(n, attr_text=target)
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


DATES = [45000, 45016, 45046, 45077, 59, 60, 61, 45351, 44985, 45291]


def cases() -> list[tuple[str, bytes]]:
    out: list[tuple[str, bytes]] = []

    def add(name: str, cells: Cells, **kw: object) -> None:
        out.append((name, build(cells, **kw)))  # type: ignore[arg-type]

    # ---- EDATE / EOMONTH
    add(
        "edate_run",
        {
            **column("A", DATES),
            **column("C", [1, -1, 1.5, -13, 1, 0, 12, 1, 25, -2.5]),
            **down("B", 1, 10, "=EDATE(A{r},C{r})"),
            **down("D", 1, 10, "=EOMONTH(A{r},C{r})"),
        },
    )
    add(
        "edate_single",
        singles(
            "A",
            [
                "=EDATE(45000,1)",
                "=EOMONTH(45000,0)",
                "=EDATE(-1,1)",
                "=EDATE(10,-2)",
                '=EDATE("x",1)',
                "=EDATE(45000)",
                "=EOMONTH(45016.7,1.9)",
                "=EDATE(31,1)",
                "=EOMONTH(1,-1)",
            ],
        ),
    )
    add(
        "edate_1904",
        {
            **column("A", [100, 1500, 30000]),
            **down("B", 1, 3, "=EDATE(A{r},1)"),
            **down("C", 1, 3, '=TEXT(A{r},"dddd yyyy-mm-dd")'),
            "D1": "=EOMONTH(0,0)",
            "D2": '=DATEVALUE("1/2/2000")',
            "D3": "=NETWORKDAYS(100,200)",
        },
        date1904=True,
    )

    # ---- WORKDAY / NETWORKDAYS
    starts = [45000, 45001, 45002, 45003, 45004, 45005, 45006, 45007, -1, 45010]
    counts = [5, -5, 0, 1, -1, 12, -12, 3.7, 1, -3.2]
    add(
        "workday_run",
        {
            **column("A", starts),
            **column("C", counts),
            **column("E", [45005, 45008, 45008, 45009, 45013]),
            **down("B", 1, 10, "=WORKDAY(A{r},C{r})"),
            **down("D", 1, 10, "=WORKDAY(A{r},C{r},$E$1:$E$6)"),
            **down("F", 1, 10, "=NETWORKDAYS(A{r},A{r}+C{r}*3)"),
            **down("G", 1, 10, "=NETWORKDAYS(A{r},A{r}+C{r}*3,$E$1:$E$6)"),
        },
    )
    add(
        "workday_single",
        {
            "E1": 45008,
            "E2": "holiday",
            "F1": "#N/A",
            "G1": 45008,
            "G2": 45009,
            **singles(
                "A",
                [
                    "=WORKDAY(45000,5)",
                    "=WORKDAY(45000,5,E1:E2)",
                    "=WORKDAY(45000,5,F1)",
                    "=WORKDAY(45000,5,3)",
                    "=WORKDAY(45000)",
                    "=NETWORKDAYS(45000,45030,G1:G2)",
                    "=NETWORKDAYS(45030,45000,G1:G2)",
                    "=NETWORKDAYS(-2,5)",
                    "=WORKDAY(3,-10)",
                    "=WORKDAY(45000,-30,G1:G2)",
                    '=WORKDAY(45000,5,"x")',
                    "=WORKDAY(45000,5,#N/A)",
                ],
            ),
        },
    )
    add(
        "workday_early_holidays",
        {
            **column("E", [0, 1, 2, 3]),
            "A1": "=WORKDAY(1,3,E1:E4)",
            "A2": "=NETWORKDAYS(0,10,E1:E4)",
        },
    )
    add("workday_formula_holiday", {"E1": "=45000+8", "E2": None, **singles("A", ["=WORKDAY(45000,10,E1:E3)"])})
    add("workday_error_holiday", {"E1": "=1/0", "A1": "=WORKDAY(45000,10,E1:E2)", "E2": 45008})
    add(
        "workday_many_holidays",
        {
            **column("E", list(range(45000, 45100))),
            "A1": "=WORKDAY(44990,40,E1:E100)",
            "A2": "=WORKDAY(45110,-40,E1:E100)",
            "A3": "=NETWORKDAYS(44990,45110,E1:E100)",
        },
    )

    # ---- YEARFRAC
    pairs = [
        (45000, 45351),
        (45351, 45000),
        (45016, 45046),
        (45077, 45291),
        (44985, 45351),
        (45350, 45716),
        (45291, 45322),
        (45046, 45077),
        (45349, 45715),
        (60, 61),
        (45351, 45716),
        (45322, 45350),
    ]
    yf: Cells = {**column("A", [p[0] for p in pairs]), **column("B", [p[1] for p in pairs])}
    for c, basis in zip("CDEFG", ["", ",0", ",2", ",3", ",4"], strict=True):
        yf.update(down(c, 1, len(pairs), f"=YEARFRAC(A{{r}},B{{r}}{basis})"))
    add("yearfrac_run", yf)
    add(
        "yearfrac_single",
        {
            "B1": 1,
            "B2": 0,
            **singles(
                "A",
                [
                    "=YEARFRAC(45000,45400,1)",
                    "=YEARFRAC(45000,45400,#N/A)",
                    "=YEARFRAC(45000,45400,B2)",
                    "=YEARFRAC(-1,45400)",
                    "=YEARFRAC(45000)",
                    "=YEARFRAC(45000,45400,5)",
                    "=YEARFRAC(45291,45412,0)",
                ],
                3,
            ),
        },
    )
    add("yearfrac_computed", {**column("B", [0, 2, 3]), **down("A", 1, 3, "=YEARFRAC(45000,45400,B{r})")})

    # ---- TEXT
    nums = [0, 1.5, -1.5, 1234567.891, 0.005, -0.0004, 12, 999999999999, "abc", None, True, 45000.75]
    fmts = [
        "0.00",
        "#,##0",
        "#,##0.00",
        "0%",
        "0.0%",
        "000",
        "#",
        "#.##",
        "$0.00",
        "0 USD",
        "0.0x",
        "# ##0",
        "000-00-0000",
        "#-#",
        "0-#",
        "(000) 000",
        "#,##0,",
        "0.00 ä",
    ]
    txt: Cells = column("A", nums)
    for k, f in enumerate(fmts):
        txt.update(down(openpyxl.utils.get_column_letter(k + 2), 1, len(nums), f'=TEXT(A{{r}},"{f}")'))
    add("text_number_run", txt)
    dates = [45000.0, 45000.5, 45000.999999, 0.25, 59, 60, 61, 1, -1, "abc", 45351.123456, 0]
    dfmts = [
        "mm/dd/yyyy",
        "d.m.yy",
        "dddd",
        "ddd",
        "mmm",
        "mmmm",
        "mmmmm",
        "h:mm:ss",
        "hh:mm",
        "m/d/y h:m:s",
        "mm:ss",
        "yyyy",
        "y",
        "dd mmm, yyyy",
        "hh",
        "s",
        "ss",
        "M/D/YYYY",
        "h m",
    ]
    dt: Cells = column("A", dates)
    for k, f in enumerate(dfmts):
        dt.update(down(openpyxl.utils.get_column_letter(k + 2), 1, len(dates), f'=TEXT(A{{r}},"{f}")'))
    add("text_date_run", dt)
    add(
        "text_single",
        {
            "B1": "0.00",
            "B2": "text",
            **singles(
                "A",
                [
                    '=TEXT(1234.5,"#,##0.00")',
                    '=TEXT(A20,"0")',
                    "=TEXT(1,B1)",
                    '=TEXT(1,"0;-0")',
                    '=TEXT(1,"@")',
                    '=TEXT(1,"")',
                    '=TEXT(1,"q")',
                    '=TEXT(1,"am/pm")',
                    '=TEXT(1,"0.0,0")',
                    '=TEXT(1,"#,#-#")',
                    '=TEXT(1,"[h]:mm")',
                    '=TEXT(B2,"0.0")',
                    '=TEXT("12","0.0")',
                    '=TEXT(TRUE,"0")',
                    '=TEXT(1/0,"0")',
                    "=TEXT(1)",
                    '=TEXT(12345678901234,"#,##0")',
                    '=TEXT(45000,"dd/mm/yyyy hh:mm")',
                    '=TEXT(-5,"d")',
                    '=TEXT(1,"0E+0")',
                    '=TEXT(2.5,"0.0 %")',
                    '=TEXT(1,"x0")',
                    '=TEXT(1.25,".00")',
                    '=TEXT(1,"#,##0.0#")',
                    '=TEXT(0,"#,###")',
                    '=TEXT(1,"z")',
                ],
                3,
            ),
        },
    )

    # ---- DOLLAR
    add(
        "dollar_run",
        {
            **column("A", [0, 1234.567, -1234.567, -0.001, 0.005, 1e9, "x", None]),
            **column("C", [0, 1, 2, 3, 0, 1, 2, 2]),
            **down("B", 1, 8, "=DOLLAR(A{r})"),
            **down("D", 1, 8, "=DOLLAR(A{r},2)"),
            **down("E", 1, 8, "=DOLLAR(A{r},C{r})"),
        },
    )
    add(
        "dollar_single",
        singles(
            "A",
            [
                "=DOLLAR(-1234.567,0)",
                "=DOLLAR(1,#N/A)",
                "=DOLLAR(1,-1)",
                "=DOLLAR(1,16)",
                "=DOLLAR(1,2.9)",
                "=DOLLAR()",
                "=DOLLAR(-0.004,2)",
                "=DOLLAR(1,15)",
            ],
        ),
    )

    # ---- DATEVALUE
    texts = [
        "1/15/2024",
        "2024-01-15",
        "15-Jan-2024",
        "15 march 24",
        "2/30/2024",
        "13/1/2024",
        "1/1/29",
        " 1/1/2024 ",
        "1/1/30",
        "29-Feb-1900",
        "1-jan-99",
        "2024/2/29",
        "31-foo-2024",
        "abc",
        None,
        "1/1/10000",
        "12/31/9999",
        "1-1-5",
    ]
    add("datevalue_run", {**column("A", texts), "A19": 45000, **down("B", 1, 19, "=DATEVALUE(A{r})")})
    add(
        "datevalue_single",
        singles(
            "A",
            [
                '=DATEVALUE("3/1/2024")',
                "=DATEVALUE(45000)",
                '=DATEVALUE("x","y")',
                '=DATEVALUE("1-Feb-24")',
                '=DATEVALUE(" 2024-12-31")',
                "=DATEVALUE(B9)",
                "=DATEVALUE(TRUE)",
            ],
        ),
    )
    add("datevalue_1904", singles("A", ['=DATEVALUE("1/2/1904")', '=DATEVALUE("12/31/1903")']), date1904=True)

    # ---- PMT / PV / FV / IPMT / PPMT / SLN
    fin: Cells = {
        **column("A", [0.05, 0, 0.01, -0.5, 0.1, 1e10, 0.02]),
        **column("B", [10, 12, 360, 5, 3, 400, 24]),
        **column("C", [1000, -500, 200000, 100, -50, 1, 5000]),
        **column("D", [0, 100, 0, -10, 20, 0, 1]),
        **column("E", [0, 1, 0, 2, -1, 0, 1]),
    }
    for c, f in zip("FGHIJKL", ["PMT", "PV", "FV"] * 2 + ["PMT"], strict=True):
        tail = ",D{r},E{r})" if c in "FGH" else ")"
        if c == "L":
            tail = ",,E{r})"
        fin.update(down(c, 1, 7, f"={f}(A{{r}},B{{r}},C{{r}}" + tail))
    fin.update(down("M", 1, 7, "=SLN(C{r},D{r},B{r})"))
    fin.update(down("N", 1, 7, "=IPMT(A{r},2,B{r},C{r})"))
    fin.update(down("O", 1, 7, "=PPMT(A{r},2,B{r},C{r},D{r},E{r})"))
    fin.update(down("P", 1, 7, "=IPMT(A{r},1,B{r},C{r},,E{r})"))
    fin.update(down("Q", 1, 7, "=PPMT(A{r},B{r}+1,B{r},C{r})"))
    fin.update(down("R", 1, 7, "=IPMT(A{r},0,B{r},C{r},D{r})"))
    add("finance_run", fin)
    add(
        "finance_single",
        singles(
            "A",
            [
                "=PMT(0.05,10,1000)",
                "=PV(0.05,10,100,,1)",
                "=FV(0,10,100,1000)",
                "=PMT(0.05,10)",
                "=SLN(100,10,0)",
                "=SLN(100,10)",
                "=IPMT(0.05,3,10,1000,0,1)",
                "=PPMT(0,3,10,1000)",
                "=IPMT(0.05,1,10,1000,0,1)",
                "=IPMT(0.05,1,10)",
                '=PMT("x",10,1000)',
                "=FV(0.05,10,100,1000,0)",
            ],
        ),
    )

    # ---- NPV / XNPV / XIRR / IRR
    add(
        "npv",
        {
            **column("B", [-1000, 300, "text", None, 400, 500]),
            **column("C", [-1000, 300, "#N/A", 400]),
            **column("D", [45000, 45100, 45200, 45300, 45400, 45500]),
            **column("E", [-1000, 300, 400, 500, 600, 700]),
            **column("F", [100, 200, 300]),
            **column("G", [-100, 50, "x", 60]),
            **singles(
                "A",
                [
                    "=NPV(0.1,B1:B6)",
                    "=NPV(0.1)",
                    "=NPV(0.1,C1:C4)",
                    "=NPV(-1,B1:B6)",
                    "=NPV(0.1,100,200,B2)",
                    "=XNPV(0.1,E1:E6,D1:D6)",
                    "=XNPV(0.1,E1:E6,D1:D5)",
                    "=XNPV(-1,E1:E6,D1:D6)",
                    "=XIRR(E1:E6,D1:D6)",
                    "=XIRR(E1:E6,D1:D6,0.2)",
                    "=XIRR(F1:F3,D1:D3)",
                    "=XNPV(0.1,C1:C4,D1:D4)",
                    "=XIRR(E1:E6)",
                    "=IRR(E1:E6)",
                    "=IRR(E1:E6,0.3)",
                    "=IRR(F1:F3)",
                    "=IRR(C1:C4)",
                    "=IRR(G1:G4)",
                    "=IRR()",
                    "=XNPV(0.1,E1:E6)",
                    "=XIRR(E1:E2,D1:D2)",
                    "=XNPV(0.1,E1:E3,G1:G3)",
                    "=NPV(0.05,E1:E6,F1:F3)",
                    "=XIRR(E1:E6,D1:D6,-2)",
                ],
                10,
            ),
        },
    )
    add(
        "npv_run",
        {
            **column("B", [-100, -200, -300, -400]),
            **column("C", [50, 60, 70, 80]),
            **column("D", [60, 70, 80, 90]),
            **down("E", 1, 4, "=NPV(0.1,B{r}:D{r})"),
            **down("F", 1, 4, "=IRR(B{r}:D{r})"),
            **down("G", 1, 4, "=NPV(B{r}/1000,C{r},D{r})"),
        },
    )

    # ---- CORREL / PEARSON / GROWTH / PERCENTILE
    add(
        "statistics",
        {
            **column("B", [1, 2, 3, 4, 5]),
            **column("C", [2, 4, 5, 4, 5]),
            **column("D", [1, "x", 3, None, 5]),
            **column("E", [3, 3, 3, 3, 3]),
            **column("F", [1, "#N/A", 3, 4, 5]),
            **column("G", [1, 2, -3, 4, 5]),
            **singles(
                "A",
                [
                    "=CORREL(B1:B5,C1:C5)",
                    "=PEARSON(B1:B5,D1:D5)",
                    "=CORREL(B1:B5,E1:E5)",
                    "=CORREL(B1:B5,F1:F5)",
                    "=CORREL(B1:B5,C1:C4)",
                    "=CORREL(B1:B5)",
                    "=GROWTH(C1:C5,B1:B5,6)",
                    "=GROWTH(C1:C5,,6)",
                    "=GROWTH(C1:C5)",
                    "=GROWTH(C1:C5,B1:B4,6)",
                    "=GROWTH(G1:G5,B1:B5,6)",
                    "=GROWTH(D1:D5,B1:B5,6)",
                    "=PERCENTILE(B1:B5,0.3)",
                    "=PERCENTILE.INC(D1:D5,0.5)",
                    "=PERCENTILE(F1:F5,0.5)",
                    "=PERCENTILE(B1:B5,1.5)",
                    "=PERCENTILE(H1:H5,0.5)",
                    "=PERCENTILE(5,0.5)",
                    "=PERCENTILE(B1:B5)",
                    "=PERCENTILE(B1:B5,1)",
                    "=PERCENTILE(B1:B5,0)",
                    "=CORREL(H1:H3,H1:H3)",
                    "=GROWTH(C1:C5,B1:B5,B1)",
                    "=PERCENTILE(B1:B5,-0.1)",
                    "=PERCENTILE(#REF!,0.5)",
                    "=PERCENTILE(Gone,0.5)",
                ],
                10,
            ),
        },
        names={"Gone": "#REF!"},
    )
    add(
        "statistics_run",
        {
            **column("B", [1, 2, 3, 4]),
            **column("C", [2, 4, 5, 4]),
            **column("D", [7, 1, 3, 2]),
            **down("E", 1, 4, "=CORREL(B{r}:C{r},C{r}:D{r})"),
            **down("F", 1, 4, "=PERCENTILE($B$1:$D$4,B{r}/5)"),
            **down("G", 1, 4, "=GROWTH(B{r}:D{r},,4)"),
            **down("H", 1, 4, "=PERCENTILE($B$1:$H$4,0.5)"),
        },
    )

    # ---- MAXA / MINA / PRODUCT / SUMSQ / AVERAGEA
    add(
        "aggregates",
        {
            **column("B", [1, "x", True, None, -5]),
            **column("C", [None, None]),
            **column("D", [2, "#N/A", 3]),
            **column("E", ["a", "b"]),
            **singles(
                "A",
                [
                    "=MAXA(B1:B5)",
                    "=MINA(B1:B5)",
                    "=MAXA(D1:D3)",
                    "=MINA(E1:E2)",
                    "=MAXA(C1:C2)",
                    '=MAXA(1,TRUE,"a")',
                    "=PRODUCT(B1:B5)",
                    "=PRODUCT(C1:C2)",
                    "=PRODUCT(D1:D3)",
                    "=PRODUCT(2,3,B1)",
                    "=SUMSQ(B1:B5)",
                    "=SUMSQ(D1:D3)",
                    "=SUMSQ(3,4)",
                    "=AVERAGEA(B1:B5)",
                    "=AVERAGEA(C1:C2)",
                    '=AVERAGEA(1,"a",TRUE)',
                    "=AVERAGEA(D1:D3)",
                    "=AVERAGEA(B1,B2,B3)",
                    "=MINA(B1,B2,5)",
                    "=MAXA()",
                    "=AVERAGEA(Vals)",
                    "=SUMSQ(Vals)",
                    "=MAXA(Other!A1:A3)",
                    "=AVERAGEA(E1:E2,7)",
                ],
                10,
            ),
        },
        names={"Vals": "Sheet1!$B$1:$B$5"},
        other={"A1": 4, "A2": "t", "A3": False},
    )
    add(
        "cells_of_forms",
        {
            **column("B", list(range(1, 1600))),
            **column("C", list(range(1, 1600))),
            **singles(
                "A",
                [
                    "=MAXA(Sheet1!B1:Sheet1!B3)",
                    "=MAXA($B$1:B3)",
                    "=MAXA(B1:C1500)",
                    "=MAXA(#REF!)",
                    "=MAXA(Big)",
                    "=MAXA(OFFSET(B1,0,0,3,1))",
                    "=MAXA(OFFSET(B1,-5,0))",
                    "=PRODUCT(Gone)",
                    "=MINA(B2:B4)",
                    "=MINA(Other!B1:B3)",
                    "=MAXA(B1:INDEX(B1:B5,3))",
                ],
                1,
            ),
            **down("D", 1, 4, "=MAXA($B$1:B{r})"),
            **down("E", 1, 4, "=MAXA(OFFSET($B$1,0,0,B{r},1))"),
        },
        names={"Big": "Sheet1!$B$1:$C$1500", "Gone": "#REF!"},
        other={"B1": 5, "B2": "x"},
    )
    add(
        "aggregates_run",
        {
            **column("B", [1, "x", None, -5, True]),
            **column("C", [2, 3, "y", None, 4]),
            **down("D", 1, 5, "=MAXA(B{r}:C{r})"),
            **down("E", 1, 5, "=MINA(B{r}:C{r})"),
            **down("F", 1, 5, "=PRODUCT(B{r}:C{r})"),
            **down("G", 1, 5, "=SUMSQ(B{r}:C{r})"),
            **down("H", 1, 5, "=AVERAGEA(B{r}:C{r})"),
            **down("I", 1, 5, "=AVERAGEA(B{r},C{r})"),
            **down("J", 1, 5, "=MAXA(B{r},C{r})"),
        },
    )

    # ---- TRIM / CHAR / ROWS / COLUMNS
    add(
        "text_small",
        {
            **column("B", ["  a   b  ", "x", None, 5, "  "]),
            **column("C", [65, 128, 129, 0, 256, 255, 9.7, "x", -3]),
            **down("D", 1, 5, "=TRIM(B{r})"),
            **down("E", 1, 9, "=CHAR(C{r})"),
            **singles(
                "A",
                [
                    '=TRIM("  a  b ")',
                    "=CHAR(65)",
                    "=TRIM()",
                    "=ROWS(B1:C3)",
                    "=COLUMNS(B1:D3)",
                    "=ROWS(5)",
                    "=COLUMNS(A1:B2,1)",
                    "=ROWS(Other!A1:A4)",
                    "=CHAR(160)",
                    "=CHAR(141)",
                ],
                10,
            ),
        },
        other={"A1": 1},
    )

    # ---- ADDRESS / CELL
    add(
        "address",
        {
            "B1": 2,
            "B2": True,
            **singles(
                "A",
                [
                    "=ADDRESS(1,1)",
                    "=ADDRESS(5,28,2)",
                    "=ADDRESS(5,28,3)",
                    "=ADDRESS(5,28,4)",
                    "=ADDRESS(5,28,5)",
                    "=ADDRESS(5,28,,TRUE)",
                    "=ADDRESS(5,28,1,FALSE)",
                    '=ADDRESS(5,28,1,TRUE,"Sheet1")',
                    '=ADDRESS(5,28,1,TRUE,"My Sheet")',
                    '=ADDRESS(5,28,1,TRUE,"it\'s")',
                    "=ADDRESS(0,1)",
                    "=ADDRESS(1,16385)",
                    "=ADDRESS(1048577,1)",
                    "=ADDRESS(1,1,#N/A)",
                    "=ADDRESS(1,1,1,#N/A)",
                    "=ADDRESS(1)",
                    "=ADDRESS(2.9,3.9,4,1,)",
                    "=ADDRESS(1,1,B1)",
                    "=ADDRESS(1,1,1,B2)",
                    "=ADDRESS(1,1,0)",
                    "=ADDRESS(1,1,1,1,B1)",
                ],
                10,
            ),
        },
    )
    add(
        "address_run",
        {
            **column("B", [1, 2, 3, 4]),
            **down("C", 1, 4, "=ADDRESS(B{r},B{r}*3)"),
            **down("D", 1, 4, "=ADDRESS(1,1,B{r})"),
            **down("E", 1, 4, "=ADDRESS(1,1,1,B{r})"),
            **down("F", 1, 4, '=ADDRESS(B{r},1,4,TRUE,"S "&B{r})'),
        },
    )
    add(
        "cell",
        {
            "B5": 7,
            "C3": "t",
            **singles(
                "A",
                [
                    '=CELL("col",C3)',
                    '=CELL("row",$C$3)',
                    '=CELL("address",C3)',
                    '=CELL("address",Other!C3)',
                    '=CELL("contents",C3)',
                    '=CELL("filename",C3)',
                    '=CELL("type",C3)',
                    '=CELL("row")',
                    '=CELL("row",A1:B2)',
                    "=CELL(B5,C3)",
                    '=CELL("ROW",B5)',
                    "=CELL()",
                    '=CELL("col",Other!$D$9)',
                ],
                10,
            ),
        },
        other={"C3": 1},
    )
    add(
        "cell_run",
        {
            **column("B", [1, 2, 3, 4]),
            **down("C", 1, 4, '=CELL("row",B{r})'),
            **down("D", 1, 4, '=CELL("address",B{r})'),
            **down("E", 1, 4, '=CELL("contents",B{r})'),
            **down("F", 1, 4, '=CELL("row",$B$2)'),
            **down("G", 1, 4, '=CELL("col",B{r})'),
        },
    )

    # ---- NORMDIST family
    zs = [0, 0.5, -0.5, 1.96, -1.96, 2.5, -3, 6, -40, 1.4142]
    nd: Cells = {**column("B", zs), **column("C", [0, 1, 1, 0, 2, -1, 0.5, 1, 1, 3])}
    nd.update(down("D", 1, 10, "=NORMSDIST(B{r})"))
    nd.update(down("E", 1, 10, "=NORM.S.DIST(B{r},FALSE)"))
    nd.update(down("F", 1, 10, "=NORMDIST(B{r},C{r},2,TRUE)"))
    nd.update(down("G", 1, 10, "=NORM.DIST(B{r},0,C{r},FALSE)"))
    nd.update(down("H", 1, 10, "=NORM.DIST(B{r},0,1,1)"))
    nd.update(down("I", 1, 10, "=NORM.DIST(B{r},0,1,C{r})"))
    nd.update(down("J", 1, 10, "=NORM.S.DIST(B{r},C{r})"))
    nd.update(down("K", 1, 10, "=NORM.DIST(B{r},0,1,TRUE())"))
    nd.update(down("L", 1, 10, "=NORM.DIST(B{r},0,1,FALSE())"))
    nd.update(down("M", 1, 10, "=NORM.S.DIST(B{r},1)"))
    add("normdist_run", nd)
    add(
        "normdist_single",
        singles(
            "A",
            [
                "=NORM.S.DIST(1,TRUE)",
                "=NORM.S.DIST(1,0)",
                "=NORM.S.DIST(1,#N/A)",
                "=NORMSDIST()",
                "=NORMDIST(1,0,1)",
                "=NORM.DIST(1,0,1,#N/A)",
                "=NORM.DIST(1,0,0,TRUE)",
                "=NORM.DIST(1,0,1,0)",
                '=NORMDIST(1,0,1,"x")',
            ],
        ),
    )

    # ---- VDB / DDB
    add(
        "depreciation",
        {
            "B1": 2400,
            "B2": 300,
            "B3": 10,
            "B4": "#N/A",
            **singles(
                "A",
                [
                    "=DDB(2400,300,10,1)",
                    "=DDB(2400,300,10,2,1.5)",
                    "=DDB(2400,300,10,10)",
                    "=DDB(2400,300,10,11)",
                    "=DDB(-1,0,10,1)",
                    "=DDB(2400,300,10,1,0)",
                    "=DDB(2400,3000,10,1)",
                    "=DDB(2400,300,10,0)",
                    "=DDB(2400,300,10,1,20)",
                    "=DDB(2400,300,10,2,20)",
                    "=DDB(2400,-1,10,1)",
                    "=DDB(B1,B2,B3,1)",
                    "=DDB(B1,B2,B3,B4)",
                    "=DDB(2400,300,10)",
                    "=DDB(2400,300,10,1,)",
                    "=VDB(2400,300,10,0,1)",
                    "=VDB(2400,300,10,0,0.5)",
                    "=VDB(2400,300,10,6,10)",
                    "=VDB(2400,300,10,0,10)",
                    "=VDB(2400,300,10,0.5,7.5)",
                    "=VDB(2400,300,10,6.5,9.5)",
                    "=VDB(2400,300,10,2,5,1.5,TRUE)",
                    "=VDB(2400,300,10,2.5,5.5,2,1)",
                    "=VDB(2400,300,10,2,5,2,FALSE)",
                    "=VDB(2400,300,10,5,4)",
                    "=VDB(2400,300,10,0,11)",
                    "=VDB(2400,300,10,-1,1)",
                    "=VDB(2400,3000,10,0,1)",
                    "=VDB(2400,300,10,0,1,0)",
                    "=VDB(-5,0,10,0,1)",
                    "=VDB(2400,300,10,0,3,20)",
                    "=VDB(2400,300,10)",
                    "=VDB(2400,300,10,0,3,,TRUE)",
                    "=VDB(2400,300,10,1,3,20,TRUE)",
                    "=VDB(2400,300,10,3.2,3.7,2,TRUE)",
                    "=VDB(B1,B2,B3,0,B4)",
                    "=VDB(2400,0,10,0,10)",
                    "=VDB(2400,0,10,5,8)",
                    "=VDB(2400,0,10,4.5,9.5)",
                    "=VDB(1000,0,5,0,5,1)",
                ],
                10,
            ),
        },
    )
    add(
        "depreciation_run",
        {
            **column("B", [1, 2, 3, 4]),
            **down("C", 1, 4, "=DDB(2400,300,10,B{r})"),
            **down("D", 1, 4, "=VDB(2400,300,10,0,B{r})"),
            **down("E", 1, 4, "=DDB(2400,300,10,$B$2)"),
        },
    )

    # ---- dispatcher: refused functions
    add(
        "refused",
        singles(
            "A",
            [
                "=TODAY()",
                "=NOW()",
                "=RAND()",
                "=RANDBETWEEN(1,2)",
                "=RANDARRAY(2)",
                '=DDE("a","b","c")',
                "=TABLE(B1,C1)",
                "=FOOBAR(1)",
                "=_xlfn.FOOBAR(1)",
            ],
        ),
    )
    add(
        "arrays",
        {"B1": 1, "B2": 2, "B3": 3},
        arrays={
            "A1": ("A1", "=SUMSQ(B1:B3*2)"),
            "A2": ("A2", "=PRODUCT(B1:B3+1)"),
            "A3": ("A3", "=MAXA(B1:B3-5)"),
            "A4": ("A4", "=AVERAGEA(B1:B3/2)"),
        },
    )
    return out


def main() -> int:
    """Run the Rust engine on every case and write the golden file."""
    result = []
    for name, data in cases():
        result.append({"name": name, "xlsx": base64.b64encode(data).decode(), "rust": _engine.recalculation(data)})
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(result)} cases written to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
