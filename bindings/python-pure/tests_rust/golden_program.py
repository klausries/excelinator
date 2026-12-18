# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, S101, DTZ001 - formulas one to a line; Excel's dates have no time zone
"""Golden cases of the Polars program (`xlframes.store._codegen`) written by the Rust engine.

Runs in the root environment (`xlcells_engine` installed):
`uv run python bindings/python-pure/tests_rust/golden_program.py`.

Writes `bindings/python-pure/tests/golden/program.json`: small workbooks made with openpyxl so
that every way of the translator is taken (every function it knows, every reason it gives up,
plans of the engine with their inputs), each with what `xlcells_engine.Book(data).polars_program`
gives for it, plain and exact and with columns left to the engine.
"""

from __future__ import annotations

import base64
import datetime as dt
import io
import json
import pathlib

import openpyxl
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.table import Table
from xlcells_engine import _engine

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "bindings" / "python-pure" / "tests" / "golden" / "program.json"

#: Calculated columns of the table on `Sales` (rows 3 to 10): name and formula, `{r}` the row.
COLUMNS: list[tuple[str, str]] = [
    ("c_mul", "B{r}*C{r}"), ("c_pow1", "B{r}^2"), ("c_pow2", "2^B{r}"), ("c_round", "ROUND(B{r}*C{r},2)"),
    ("c_ifrow", 'IF(B{r}>1,"big","small")'), ("c_if2", "IF(B{r}>1,B{r})"), ("c_and", "AND(B{r}>1,TRUE)"),
    ("c_or", "OR(B{r}>1,C{r}<3)"), ("c_not", "NOT(D{r})"), ("c_abs", "ABS(-B{r})"), ("c_sqrt", "SQRT(B{r})"),
    ("c_int", "INT(C{r})"), ("c_exp", "EXP(B{r})"), ("c_ln", "LN(B{r})"), ("c_log10", "LOG10(B{r})"),
    ("c_upper", "UPPER(A{r})"), ("c_lower", "LOWER(A{r})"), ("c_trim", "TRIM(A{r})"), ("c_len", "LEN(A{r})"),
    ("c_isblank", "ISBLANK(A{r})"), ("c_mod", "MOD(B{r},2)"), ("c_left", "LEFT(A{r},2)"), ("c_left1", "LEFT(A{r})"),
    ("c_right", "RIGHT(A{r},B{r})"), ("c_right2", "RIGHT(A{r},2)"), ("c_mid", "MID(A{r},2,3)"),
    ("c_midrow", "MID(A{r},B{r},1)"), ("c_concat", 'A{r}&"-"&B{r}'), ("c_pct", "B{r}%"), ("c_neg", "-B{r}+0"),
    ("c_plus", "+B{r}"), ("c_min", "MIN(B{r},C{r})"), ("c_max", "MAX(B{r},C{r})"), ("c_sum", "SUM(B{r},C{r},1)"),
    ("c_sumcol", "B{r}/SUM($B$3:$B$10)"), ("c_avg", "AVERAGE($C$3:$C$10)"),
    ("c_cnt", "COUNT($B$3:$B$10)+COUNTA($A$3:$A$10)"), ("c_minmax", "MIN($B$3:$B$10)+MAX($B$3:$B$10)"),
    ("c_fixed", "B{r}*$C$3"), ("c_fixrow", "B{r}+C$4"), ("c_other_row", "B{r}+B{s}"),
    ("c_tax", "B{r}*(1+Model!$B$1)"), ("c_rate", "B{r}*Rate"), ("c_rng", "SUM(Rng)"), ("c_const", "B{r}*Const"),
    ("c_unk", "B{r}*Nope"), ("c_sheet", "B{r}*Nosheet!$A$1"), ("c_cols", "SUM(A:A)"), ("c_label", "Model!$A$1&B{r}"),
    ("c_empty", "B{r}+Model!$D$9"), ("c_vlookup", "VLOOKUP(A{r},Tab!$A$2:$C$4,2,FALSE)"),
    ("c_vlookup0", "VLOOKUP(A{r},Tab!$A$2:$C$4,3,0)"), ("c_vl_approx", "VLOOKUP(A{r},Tab!$A$2:$C$4,2,TRUE)"),
    ("c_vl_out", "VLOOKUP(A{r},Tab!$A$2:$C$4,9,0)"), ("c_vl_var", "VLOOKUP(A{r},Tab!$A$2:$C$4,B{r},0)"),
    ("c_vl_list", "VLOOKUP(A{r},Model!$B$1:$B$2,1,0)"), ("c_index", "INDEX(Tab!$B$2:$B$4,MATCH(A{r},Tab!$A$2:$A$4,0))"),
    ("c_index_bad", "INDEX(Tab!$B$2:$B$4,2)"), ("c_match", "MATCH(A{r},Tab!$A$2:$A$4,0)"),
    ("c_sumif", "SUMIF(Tab!$A$2:$A$4,A{r},Tab!$B$2:$B$4)"), ("c_countif_row", "COUNTIF(Tab!$A$2:$A$4,A{r})"),
    ("c_avgif_row", "AVERAGEIF(Tab!$A$2:$A$4,A{r},Tab!$C$2:$C$4)"), ("c_countif", 'COUNTIF(Tab!$A$2:$A$4,"x")'),
    ("c_avgif", 'AVERAGEIF(Tab!$A$2:$A$4,"x",Tab!$B$2:$B$4)'), ("c_sumif2", 'SUMIF(Tab!$B$2:$B$4,"5")'),
    ("c_sumif_cmp", 'SUMIF(Tab!$A$2:$A$4,">1")'), ("c_sumif_pat", 'SUMIF(Tab!$A$2:$A$4,"a*")'),
    ("c_sumif_other", "SUMIF(Tab!$A$2:$A$4,A{r},$B$3:$B$10)"), ("c_sumif_multi", "SUMIF(Tab!$A$2:$B$4,A{r})"),
    ("c_sumif_notcol", "SUMIF(Model!$B$1:$B$2,1)"), ("c_countif_args", "COUNTIF(Tab!$A$2:$A$4)"),
    ("c_text", 'TEXT(B{r},"0.0")'), ("c_date", "DATE(2020,1,B{r})"), ("c_err", "B{r}+#N/A"),
    ("c_missing", "IF(B{r}>1,,2)"), ("c_array", "SUM({1,2})"), ("c_union", "SUM((B{r},C{r}))"),
    ("c_isect", "B{r} C{r}"), ("c_range_other", "SUM(B{r}:INDEX($C$3:$C$10,1))"),
    ("c_listsum", "B{r}+SUM(Model!$B$1:$B$3)"), ("c_listmin", "MIN(Model!$B$1:$B$3,1)"),
    ("c_listmax", "MAX(Model!$B$1:$B$3)"), ("c_listavg", "AVERAGE(Model!$B$1:$B$3)"),
    ("c_listcnt", "COUNT(Model!$B$1:$B$3)"), ("c_listrow", "SUM(Model!$B$1:$B$3,B{r})"),
    ("c_bigrange", "SUM(Model!$A$1:$Z$100)"), ("c_rangepart", "SUM($B$3:$C$4)"), ("c_sum0", "SUM()"),
    ("c_if1", "IF(B{r})"), ("c_mixcols", "SUM($B$3:$C$10)"), ("c_colsop", "$B$3:$B$10+1"),
    ("c_listop", "Model!$B$1:$B$2+1"), ("c_own", "[@qty]*2"), ("c_notable", "Nope[x]"), ("c_nocol", "T[zzz]"),
    ("c_this_other", "T[@v]"), ("c_headers", "SUM(T[#Headers])"), ("c_tcols", "SUM(T[[v]:[w]])"),
    ("c_tall", "COUNTA(T)"), ("c_tdata", "SUM(T[#Data])"), ("c_tv", "SUM(T[v])"), ("c_resultcols", "$B$3:$B$10"),
    ("c_resultlist", "Model!$B$1:$B$2"), ("c_scalar", "Model!$B$1*2"), ("c_stdev", "STDEV($B$3:$B$10)*B{r}"),
    ("c_stdev2", "STDEV(Model!$B$1:$B$3)+B{r}"), ("c_iferr", 'IFERROR(A{r}&"x","")'), ("c_bool", "D{r}=TRUE"),
    ("c_textin", 'IF(A{r}="item1",1,2)'), ("c_str", '"a""b"&A{r}'), ("c_num", "1.5E+2+B{r}"),
    ("c_ab", 'TEXT(Model!$B$2,"@")&A{r}'), ("c_sp", "( B{r} )*2"), ("c_free", "B{r}+Free!$A$1"),
    ("c_freerng", "STDEV(Free!$A$1:$A$3)+B{r}"), ("c_choose", "CHOOSE(B{r},1,2,3)"), ("c_eq", "B{r}=C{r}"),
    ("c_ne", "B{r}<>C{r}"), ("c_lt", "B{r}<C{r}"), ("c_le", "B{r}<=C{r}"), ("c_ge", "B{r}>=C{r}"),
    ("c_div", "B{r}/C{r}"), ("c_sub", "B{r}-C{r}"), ("c_lookdate", 'TEXT(E{r},"yyyy")'),
    ("c_zz", "B{r}+ZZ{r}"), ("c_styled", "B{r}+Model!$E$9"), ("c_tab", "B{r}+Tab!$B$3"),
    ("c_tabwide", "SUM(Tab!$A$2:$D$4)"), ("c_thisrow", "[[#This Row],[qty]]*2"), ("c_totals", "SUM(T[[#Totals],[v]])"),
    ("c_sheetname", "B{r}*Model!Rate"), ("c_subst", 'SUBSTITUTE(A{r},"a","b")'), ("c_find", 'FIND("t",A{r})'),
    ("c_bigfree", "STDEV(Free!$A$1:$Z$100)+B{r}"), ("c_bigtab", "STDEV(Tab!$E$1:$Z$100)+B{r}"),
    ("c_running", 'COUNTIF($A$3:A{r},"item1")'), ("c_running2", 'SUMIF($A$3:A{r},"item1",$B$3:B{r})'),
    ("c_istext", "ISTEXT(A{r})"), ("c_exact", 'EXACT(A{r},"x")'), ("c_rept", "REPT(A{r},2)"),
    ("c_concatenate", 'CONCATENATE(A{r},"x")'), ("c_textjoin", 'TEXTJOIN(",",TRUE,A{r},"x")'), ("c_indexabs", "INDEX(T[v],ABS(1))"),
    ("c_round_var", "ROUND(B{r},B{r})"), ("c_round_frac", "ROUND(B{r},1.5)"), ("c_sumif_row", "SUMIF($A$3:$A$10,A{r},$B$3:$B$10)"),
]  # fmt: skip

#: Calculated single cells of `Model` (from row 10 down): name and formula.
CELLS: list[tuple[str, str]] = [
    ("Count", "COUNTA(Sales!A3:A10)"), ("Gross", "SUM(Sales!C3:C10)"), ("Row ref", "Sales!B3*2"),
    ("Per row", "Sales!B3:B10*2"), ("Sc if", 'IF(B1>0.1,"y","n")'), ("Sc and", "AND(B1>0,B1<1)"),
    ("Sc or", "OR(B1>0,B1<1)"), ("Sc not", "NOT(B1>0)"), ("Sc abs", "ABS(-B1)"), ("Sc sqrt", "SQRT(B1)"),
    ("Sc int", "INT(B1)"), ("Sc exp", "EXP(B1)"), ("Sc upper", "UPPER(B2)"), ("Sc lower", "LOWER(B2)"),
    ("Sc trim", "TRIM(B2)"), ("Sc len", "LEN(B2)"), ("Sc isblank", "ISBLANK(B2)"), ("Sc round", "ROUND(B1,1)"),
    ("Sc mod", "MOD(B3,2)"), ("Sc left", "LEFT(B2,2)"), ("Sc right", "RIGHT(B2,2)"), ("Sc mid", "MID(B2,1,2)"),
    ("Sc concat", "B2&B1"), ("Sc min", "MIN(B1,2)"), ("Sc max", "MAX(B1,2)"), ("Sc sum", "SUM(B1,2)"),
    ("Sc lookup", 'VLOOKUP("x",Tab!A2:C4,2,FALSE)'), ("Sc sumif", 'SUMIF(Tab!A2:A4,"x",Tab!B2:B4)'),
    ("Sc countif", 'COUNTIF(Tab!A2:A4,"x")'), ("Sc perrow", "[@qty]"), ("Sc today", "TODAY()"),
    ("Sc text", 'TEXT(B1,"0%")'), ("Sc bool", "B1>0"), ("Sc pow", "B1^2"), ("Sc neg", "-B1"),
    ("Sc stdev", "STDEV(B1:B3)"), ("Sc stdevcol", "STDEV(Sales!B3:B10)"), ("Sc textcell", 'TEXT(B2,"@")&"!"'),
    ("Sc free", "Free!A1*2"), ("Sc iferr", "IFERROR(1/B3,0)"), ("Sc own", 'TEXT(C{row},"0")&""'),
    ("Sc owntext", 'IF(EXACT(C{row},"x"),1,2)'), ("Sc ownrept", "REPT(C{row},2)"),
    ("Sc grow", "COUNTIF($C$9:C{row},5)"), ("Sc growsum", 'SUMIF($C$9:C{row},"x",$D$9:D{row})'),
]  # fmt: skip


def sales_book(*, date1904: bool = False) -> bytes:
    """The workbook with a table of every formula, single cells, an Excel table and names."""
    wb = openpyxl.Workbook()
    wb.epoch = openpyxl.utils.datetime.CALENDAR_MAC_1904 if date1904 else openpyxl.utils.datetime.CALENDAR_WINDOWS_1900
    ws = wb.active
    assert ws is not None
    ws.title = "Sales"
    ws["A1"] = "Orders"
    heads = ["item", "qty", "price", "flag", "day", *[n for n, _ in COLUMNS]]
    for k, h in enumerate(heads):
        ws.cell(row=2, column=k + 1, value=h)
    for i in range(8):
        r = 3 + i
        ws.cell(row=r, column=1, value=f"item{i}")
        ws.cell(row=r, column=2, value=i + 1)
        ws.cell(row=r, column=3, value=2.5 + i)
        ws.cell(row=r, column=4, value=i % 2 == 0)
        ws.cell(row=r, column=5, value=dt.date(2024, 1, 1 + i)).number_format = "yyyy-mm-dd"
        for k, (_, f) in enumerate(COLUMNS):
            c = ws.cell(row=r, column=6 + k, value="=" + f.replace("{r}", str(r)).replace("{s}", str(r + 1)))
            if f.startswith("DATE("):
                c.number_format = "yyyy-mm-dd"
    model = wb.create_sheet("Model")
    model["A1"], model["B1"] = "Tax rate", 0.19
    model["A2"], model["B2"] = "Label", "abc"
    model["A3"], model["B3"] = "Three", 3
    for k, (name, f) in enumerate(CELLS):
        model.cell(row=10 + k, column=1, value=name)
        model.cell(row=10 + k, column=2, value="=" + f.replace("{row}", str(10 + k)))
        if "{row}" in f:
            model.cell(row=10 + k, column=3, value=5 if name == "Sc own" else "text")
    model["E9"].number_format = "0.00"
    model["A60"], model["B60"] = "Circ one", "=B61+1"
    model["A61"], model["B61"] = "Circ two", "=B60+1"
    tab = wb.create_sheet("Tab")
    for k, h in enumerate(["k", "v", "w"]):
        tab.cell(row=1, column=k + 1, value=h)
    for i, key in enumerate(["x", "y", "item1 "]):
        tab.cell(row=2 + i, column=1, value=key)
        tab.cell(row=2 + i, column=2, value=10 * (i + 1))
        tab.cell(row=2 + i, column=3, value=f"w{i}")
    tab.add_table(Table(displayName="T", ref="A1:C4"))
    free = wb.create_sheet("Free")
    free["A1"], free["A3"] = 4, 6
    free["D7"] = "x"
    wb.defined_names["Rate"] = DefinedName("Rate", attr_text="Model!$B$1")
    wb.defined_names["Const"] = DefinedName("Const", attr_text="5")
    wb.defined_names["Rng"] = DefinedName("Rng", attr_text="Sales!$B$3:$B$5")
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def exceptions_book() -> bytes:
    """Columns with rows of their own: a plain value, another formula, a fixed formula, values only."""
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Rows"
    heads = ["n", "plain", "own", "fixed", "vals", "when", "mid", "midfixed", "flags", "mostly", "broken", "text"]
    for k, h in enumerate(heads):
        ws.cell(row=1, column=k + 1, value=h)
    for i in range(6):
        r = 2 + i
        ws.cell(row=r, column=1, value=i + 1)
        ws.cell(row=r, column=2, value=f"=A{r}*2" if i < 5 else 99)
        ws.cell(row=r, column=3, value=f"=A{r}*3" if i != 1 else f"=A{r}+100")
        ws.cell(row=r, column=4, value="=$Z$1*2" if i < 5 else 7)
        ws.cell(row=r, column=5, value=f"=A{r}" if i == 0 else f"=A{r}+1")
        ws.cell(row=r, column=6, value=f'=IF(A{r}>1,"a","b")' if i < 4 else ("t" if i == 4 else True))
        ws.cell(row=r, column=7, value=f"=A{r}*2" if i != 2 else 2.5)
        ws.cell(row=r, column=8, value="=$Z$1*2" if i != 2 else 7)
        ws.cell(row=r, column=9, value=f"=A{r}>2" if i != 3 else True)
        ws.cell(row=r, column=10, value=i if i != 2 else f"=A{r}*0")
        ws.cell(row=r, column=11, value="=SUM(")
        ws.cell(row=r, column=12, value=f'=A{r}&"x"' if i != 1 else "plain text")
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def plans_book() -> bytes:
    """A table whose columns have no Polars form but the engine's plan: dates, times, durations, text."""
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Plans"
    heads = ["n", "t", "empty", "d", "dt", "tm", "du", "mixed", "p_date", "p_dt", "p_time", "p_dur", "p_text",
             "p_none", "p_mixed", "p_bool", "p_cell"]  # fmt: skip
    for k, h in enumerate(heads):
        ws.cell(row=1, column=k + 1, value=h)
    for i in range(3):
        r = 2 + i
        ws.cell(row=r, column=1, value=i + 1)
        ws.cell(row=r, column=2, value=f"t{i}")
        ws.cell(row=r, column=4, value=dt.date(2024, 2, 1 + i))
        ws.cell(row=r, column=5, value=dt.datetime(2024, 2, 1 + i, 6, 30))
        ws.cell(row=r, column=6, value=dt.time(6, 30 + i))
        ws.cell(row=r, column=7, value=dt.timedelta(hours=i + 1))
        ws.cell(row=r, column=8, value=i or "x")
        cells = [
            (f"=DATE(2024,1,A{r})", "yyyy-mm-dd"), (f"=DATE(2024,1,A{r})+0.25", "yyyy-mm-dd hh:mm"),
            (f"=TIME(6,A{r},0)", "hh:mm"), (f"=TIME(A{r},0,0)", "[h]:mm"), (f'=TEXT(A{r},"00")&B{r}', None),
            (f"=IFERROR(C{r}*2,0)", None), (f"=IFERROR(H{r}*2,0)", None), (f"=ISNUMBER(A{r})", None),
            (f'=TEXT($A$2,"0")&TEXT(A{r},"0")', None),
        ]  # fmt: skip
        for k, (f, fmt) in enumerate(cells):
            c = ws.cell(row=r, column=9 + k, value=f)
            if fmt:
                c.number_format = fmt
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def plain_book() -> bytes:
    """A table of values alone: a program without a calculation."""
    wb = openpyxl.Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "Plain"
    ws.append(["a", "b"])
    ws.append([1, 2])
    ws.append([3, 4])
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


BOOKS = {
    "sales": sales_book,
    "sales1904": lambda: sales_book(date1904=True),
    "exceptions": exceptions_book,
    "plans": plans_book,
    "plain": plain_book,
}

#: (exact, columns and cells left to the engine)
RUNS: list[tuple[bool, list[tuple[str, str]]]] = [
    (False, []),
    (True, []),
    (False, [("Orders", "c_mul"), ("Model", "Gross"), ("Rows", "plain")]),
]


def main() -> None:
    """Write the golden file."""
    cases: list[dict[str, object]] = []
    for name, make in BOOKS.items():
        # Calculated, so that the columns have the types of their values.
        calculated = _engine.Book(make())
        calculated.calculate()
        data = bytes(calculated.to_bytes())
        book = _engine.Book(data)
        runs: list[dict[str, object]] = []
        for exact, engine in RUNS:
            source, items, check_line, statement = book.polars_program("book.xlsx", exact, engine)
            runs.append({
                "exact": exact, "engine": [list(x) for x in engine], "source": source,
                "items": [list(i) for i in items], "check_line": check_line, "exact_statement": statement,
            })  # fmt: skip
        cases.append({"name": name, "xlsx": base64.b64encode(data).decode(), "runs": runs})
    OUT.write_text(json.dumps(cases, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(cases)} workbooks")


if __name__ == "__main__":
    main()
