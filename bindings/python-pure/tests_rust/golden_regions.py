# SPDX-License-Identifier: MIT OR Apache-2.0
"""Golden cases of the regions (`xlframes.regions`) worked out by the Rust engine.

Runs in the root environment (`xlcells_engine` installed):
`uv run python bindings/python-pure/tests_rust/golden_regions.py`.

Writes `bindings/python-pure/tests/golden/regions.json`: small workbooks (made with openpyxl), each
with what `xlcells_engine.Book` gives for it: `regions()`, every `region_frame`, and operations
(a frame written into a region and checked against it: the range or error of `write`, the
workbook afterwards, the frame or error of `verify`). Where the Rust store takes the workbook
(`store_create`), also its stacks, its single cells as rows (`store_read`, `store_read_wide`), the
stacks as one table, and frames written into those (`store_write`, read back). Frames travel
as Arrow IPC in base64.
"""

from __future__ import annotations

import base64
import datetime as dt
import hashlib
import io
import json
import pathlib
import tempfile
from collections.abc import Callable

import golden_calc as gc
import openpyxl
import polars as pl
import xlcells_engine
from golden_calc import E
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.table import Table
from pydantic import BaseModel
from regions_vs_rust import edited, model, resized
from xlcells_engine import _engine

from xlframes.xlsx import read_book

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "bindings/python-pure/tests/golden/regions.json"
SCRATCH = pathlib.Path("/private/tmp/claude-501/s/897406380333/scratchpad")

Book = openpyxl.Workbook
Op = tuple[str, pl.DataFrame]


def ipc(df: pl.DataFrame) -> str:
    out = io.BytesIO()
    df.write_ipc(out, compression="zstd")
    return base64.b64encode(out.getvalue()).decode()


def plain(o: object) -> object:
    """What JSON cannot write of a model: pydantic models as their fields."""
    return o.model_dump(mode="json") if isinstance(o, BaseModel) else repr(o)


def digest(m: list[object]) -> str:
    """A model of a workbook (see `regions_vs_rust.model`) as the SHA-256 of its JSON."""
    return hashlib.sha256(json.dumps(m, default=plain, ensure_ascii=False).encode()).hexdigest()


def save(wb: Book) -> bytes:
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def rows(ws: object, top: int, left: int, values: list[list[object]]) -> None:
    for r, row in enumerate(values):
        for k, v in enumerate(row):
            if v is not None:
                ws.cell(row=top + r, column=left + k, value=v)  # type: ignore[attr-defined]


# --- workbooks --------------------------------------------------------------------------------


def sales(title: str = "Orders 2026") -> Book:
    """The Rust engine's sample: a titled table with a calculated column and totals, a grid, a model."""
    wb = Book()
    ws = wb.active
    ws.title = "Sales"
    ws["A1"] = title
    rows(ws, 2, 1, [["item", "qty", "price", "amount"]])
    for r in range(4):
        rows(ws, 3 + r, 1, [[f"item{r}", r + 1, 2.5, f"=B{r + 3}*C{r + 3}*(1+Model!$B$1)"]])
    ws["A7"] = "Total"
    ws["D7"] = "=SUM(D3:D6)"
    rows(ws, 11, 7, [[0, 1], [2, 3], [4, 5]])
    m = wb.create_sheet("Model")
    rows(m, 1, 1, [["Tax rate:", 0.19], ["Orders", "=COUNTA(Sales!A3:A6)"], ["Gross", "=Sales!D7"]])
    return wb


def volumes() -> Book:
    """A group label merged over two columns, the columns' labels below; a text table."""
    wb = Book()
    ws = wb.active
    ws.title = "Volumes"
    ws["B1"] = "Volume"
    ws["D1"] = "Note"
    ws.merge_cells("B1:C1")
    rows(ws, 2, 1, [["Day", "Plan", "Actual", "Difference"]])
    for r in range(4):
        rows(ws, 3 + r, 1, [[f"d{r}", 10 + r, 9, f"=B{r + 3}-C{r + 3}"]])
    t = wb.create_sheet("Texts")
    rows(t, 1, 1, [["name", "kind"], ["a", "x"], ["b", "y"], ["c", "z"]])
    g = wb.create_sheet("Groups")
    # Groups above a header row: one label, not at the left.
    rows(g, 1, 1, [[None, "Money", None, None], ["Who", "In", "Out", "Net"]])
    for r in range(4):
        rows(g, 3 + r, 1, [[f"p{r}", r * 3, r, f"=B{r + 3}-C{r + 3}"]])
    return wb


def exceptions() -> Book:
    """Rows that are not as their column is."""
    wb = sales("Orders")
    ws = wb["Sales"]
    ws["D6"] = "=B6*C6*2"
    ws["B5"] = "=B4+1"
    x = wb.create_sheet("More")
    rows(x, 1, 1, [["a", "b", "c", "e"]])
    for r in range(2, 8):
        # c: a formula that reads two rows up (it cannot be moved to the first row); e: mostly values.
        rows(x, r, 1, [[r, r * 2, 1 if r == 2 else f"=C{r - 2}", f"=A{r}" if r == 4 else r]])
    u = wb.create_sheet("Unread")
    rows(u, 1, 1, [["a", "d"]])
    for r in range(2, 8):
        # d: a formula that cannot be read, not in the first row.
        rows(u, r, 1, [[r, 5 if r == 2 else "=SUM(A1"]])
    b = wb.create_sheet("Bad")
    rows(b, 1, 1, [["a", "b"]])
    for r in range(2, 5):
        rows(b, r, 1, [[r, "=SUM(A1"]])
    t = wb.create_sheet("Short")
    rows(t, 1, 1, [["n", "x"], ["a", "=1+1"], ["b", "=1+1"], ["c", "=2+2"], [None, "n/a"]])
    y = wb.create_sheet("Many")
    rows(y, 1, 1, [["a", "b"]])
    for r in range(2, 8):
        rows(y, r, 1, [[r, f"=A{r}*{r}"]])
    return wb


def tables() -> Book:
    """Excel's own tables: with totals, without a header, of mixed columns; named cells."""
    wb = Book()
    ws = wb.active
    ws.title = "Data"
    rows(ws, 1, 1, [["id", "name", "when", "score", "flag"]])
    for r in range(4):
        when = dt.datetime(2026, 1, 1 + r, 12 if r == 2 else 0)  # noqa: DTZ001 - Excel's dates have no zone
        rows(ws, 2 + r, 1, [[r + 1, f"n{r}", when, f"=A{r + 2}*1.5" if r != 1 else "x", r % 2 == 0]])
    rows(ws, 6, 1, [["Total", None, None, "=SUBTOTAL(109,D2:D5)", None]])
    t = Table(displayName="Scores", ref="A1:E6", totalsRowCount=1)
    ws.add_table(t)
    for r in range(2, 6):
        ws.cell(row=r, column=3).number_format = "yyyy-mm-dd hh:mm"
    rows(ws, 10, 1, [[1, 2, 3], [4, 5, 6]])
    t2 = Table(displayName="Bare", ref="A10:C11", headerRowCount=0)
    ws.add_table(t2)
    rows(ws, 14, 1, [["k", "v"]])
    t3 = Table(displayName="Empty", ref="A14:B14")
    ws.add_table(t3)
    m = wb.create_sheet("It's")
    rows(m, 1, 1, [["Rate", 0.5], ["Start", dt.date(2026, 3, 1)], ["Span", dt.timedelta(hours=30)]])
    rows(m, 4, 1, [["At", dt.time(12, 30)], ["Calc", "=B1*2+Data!D2"]])
    m["B3"].number_format = "[h]:mm:ss"
    wb.defined_names["Rate"] = DefinedName("Rate", attr_text="'It''s'!$B$1")
    wb.defined_names["Hidden"] = DefinedName("Hidden", attr_text="'It''s'!$B$2", hidden=True)
    wb.defined_names["Wide"] = DefinedName("Wide", attr_text="Data!$A$1:$B$2")
    wb.defined_names["Nowhere"] = DefinedName("Nowhere", attr_text="Gone!$A$1")
    wb.defined_names["Const"] = DefinedName("Const", attr_text="42")
    return wb


def labels() -> Book:
    """Single cells named by labels: shared ones, none, the same twice, a colon; formulas not understood."""
    wb = Book()
    ws = wb.active
    ws.title = "Model"
    rows(ws, 1, 1, [[None, "2025", "2026"], ["Sales:", 10, 12], ["Costs", 4, "=C2/2"], [None, 7, None]])
    rows(ws, 5, 1, [["Costs", 1, None], [" : ", 2, None], ["Odd", "=SUM(B2:B3", "=B6+Costs"]])
    rows(ws, 8, 1, [["Flag", True, "#N/A"]])
    ws["C8"] = "=NA()"
    w = wb.create_sheet("Words")
    rows(w, 1, 1, [["Mixed", "a", 3, "=DATE(2026,1,1)", True]])
    rows(w, 3, 1, [["Mixed", "Plain"], ["a", 1], [2, 2], ["=TODAY()", 3], [True, 4]])
    w["A6"].number_format = "yyyy-mm-dd"
    w["D1"].number_format = "yyyy-mm-dd"
    return wb


def columns() -> Book:
    """Columns with names that need quoting, whole columns of tables, ranges over several columns."""
    wb = Book()
    ws = wb.active
    ws.title = "T"
    ws["A1"] = "Stock"
    rows(ws, 2, 1, [["unit price", "it's", "[x]", "n#", "total"]])
    for r in range(3):
        rows(ws, 3 + r, 1, [[r + 1.5, r, r * 2, r * 3, f"=A{r + 3}*B{r + 3}+C{r + 3}-D{r + 3}+$H{r + 3}"]])
        ws.cell(row=3 + r, column=8, value=r)
    s = wb.create_sheet("S")
    rows(s, 1, 1, [["Sum", "=SUM(T!A3:A5)"], ["Look", "=VLOOKUP(1,T!$A$3:$C$5,2,FALSE)"], ["Some", "=SUM(T!A3:A4)"]])
    rows(s, 4, 1, [["Two", "=SUM(T!A3:A5,T!E3:E5)"], ["Far", "=Other!A1+'T'!A3+T!$A3"], ["Cols", "=SUM(T!A:A)"]])
    rows(s, 7, 1, [["Gone", "=SUM(Gone!A3:A5)+SUM(T!A3:T!A5)+SUM(T!H3:H5)+SUM(T!A3:INDEX(T!A3:A5,2))"]])
    s2 = wb.create_sheet("Stock")
    rows(s2, 1, 1, [["a", "b"], [1, 2], [3, 4]])
    return wb


def stacked() -> Book:
    """Sheets built alike: a stack; one that differs in its logic; a column that is empty in one."""
    wb = Book()
    wb.remove(wb.active)
    for k, name in enumerate(("Jan 2026", "Feb 2026", "Mar 2026")):
        ws = wb.create_sheet(name)
        rows(ws, 1, 1, [["item", "qty", "price", "amt", "note"]])
        for r in range(2, 5):
            formula = f"=B{r}*C{r}" if k != 1 else f"=B{r}*C{r}*2"
            rows(ws, r, 1, [[f"i{r}", r + k, 1.5 * r, formula, "n" if k == 0 else None]])
    for name in ("Site A", "Site B"):
        ws = wb.create_sheet(name)
        rows(ws, 1, 1, [["k", "sheet"], ["a", 1], ["b", 2]])
    m = wb.create_sheet("Model")
    rows(m, 1, 1, [["Rate", 0.19], ["When", dt.date(2026, 1, 31)], ["Open", True], ["Name", "x1"]])
    rows(m, 5, 1, [["At", dt.time(8, 15)], ["Long", dt.timedelta(days=2, hours=3)], ["Big", 12345678901234567]])
    m["B6"].number_format = "[h]:mm:ss"
    return wb


def beside() -> Book:
    """Tables beside each other, a totals row under both, things below: rows move with a table."""
    wb = Book()
    ws = wb.active
    ws.title = "Two"
    rows(ws, 1, 1, [["a", "b", None, "c", "d"]])
    for r in range(2, 5):
        rows(ws, r, 1, [[r, r * 10, None, r + 1, f"=D{r}*2"]])
    rows(ws, 5, 1, [["=SUM(A2:A4)", "=SUM(B2:B4)", None, "=SUM(D2:D4)", "=SUM(E2:E4)"]])
    rows(ws, 8, 1, [["below", 1]])
    ws.merge_cells("A9:B9")
    ws["A9"] = "merged"
    ws.auto_filter.ref = "A1:B4"
    o = wb.create_sheet("One")
    rows(o, 1, 1, [["x", "y"]])
    for r in range(2, 6):
        rows(o, r, 1, [[r, f"=A{r}+1"]])
    rows(o, 6, 4, [["side"]])
    rows(o, 8, 1, [["after", "=SUM(A2:A5)"]])
    wb.defined_names["Xs"] = DefinedName("Xs", attr_text="One!$A$2:$A$5")
    wb.defined_names["First"] = DefinedName("First", attr_text="One!$A$2")
    w = wb.create_sheet("Wide")
    rows(w, 1, 1, [["p", "q", "r"]])
    for r in range(2, 5):
        rows(w, r, 1, [[r, r, r]])
    rows(w, 5, 3, [["tail"]])
    rows(w, 5, 4, [["more"]])
    return wb


def dates1904() -> Book:
    wb = Book()
    wb.epoch = openpyxl.utils.datetime.CALENDAR_MAC_1904
    ws = wb.active
    ws.title = "D"
    rows(ws, 1, 1, [["day", "n"], [dt.date(2026, 1, 1), 1], [dt.date(1904, 1, 3), 2]])
    rows(ws, 5, 1, [["day", "n"], [dt.date(1900, 1, 5), 1], [dt.date(1900, 3, 5), 2]])
    return wb


def plain_cells() -> Book:
    """Values without any label; one long row; a column of one value."""
    wb = Book()
    ws = wb.active
    ws.title = "P"
    rows(ws, 1, 1, [[1, 2, 3]])
    rows(ws, 3, 5, [[4], [5]])
    rows(ws, 8, 1, [["   "], [None]])
    rows(ws, 10, 1, [["only label", None]])
    return wb


def raw() -> bytes:
    """Tables as files have them: without a range, with one that is none, without a header, without names."""
    cells: dict[str, object] = {"A1": "a", "B1": "b", "A2": 1, "B2": 2, "A3": 3, "B3": 4}
    cells |= {"D1": 1, "E1": 2, "D2": 3, "E2": 4, "G1": "", "G2": "  ", "G3": E("#DIV/0!"), "H3": 5, "G5": None}
    cells |= {"J1": "j", "K1": "k", "J2": 1, "K2": 2, "J3": 5, "K3": 6, "J5": "x", "K5": 7}
    tables = (
        gc.table("NoRef", "", ["a"]),
        gc.table("Bad", "nonsense", ["a"]),
        gc.table(None, "A1:B3", ["a", "b"], display=None),
        gc.table(None, "D1:E2", [None, None], extra=' headerRowCount="0" totalsRowCount="x"'),
        gc.table("Named", "J1:K5", ["j", "k"], extra=' totalsRowCount="9"'),
    )
    other = {"A1": "Sum", "B1": gc.F("SUM(Sheet1!A2:A3)"), "A2": "Cell", "B2": gc.F("'It''s'!A1")}
    names = (
        ("Hidden", "Sheet1!$H$3"),
        ("Range", "Sheet1!$A$2:$A$3"),
        ("NoSheet", "$A$1"),
        ("Other", "'Missing'!$A$1"),
        ("Total", "=It''s!$B$1"),
    )
    return gc.book(gc.Sheet(cells, tables=tables), gc.Sheet(other, name="It's"), names=names)


def frames_of(data: bytes) -> dict[str, pl.DataFrame]:
    rust = xlcells_engine.Book(data)
    return {r["name"]: pl.DataFrame(rust.region_frame(r["name"])) for r in rust.regions()}


def extra_sales(f: dict[str, pl.DataFrame]) -> list[Op]:
    table = f["Orders 2026"]
    return [
        ("Orders 2026", table.drop("qty")),  # a column missing, same rows
        ("Orders 2026", pl.concat([table, table]).drop("qty")),  # a column missing, more rows
        ("Orders 2026", table.head(0)),  # no rows
        ("Orders 2026", pl.concat([table, table, table])),  # many more rows: the totals move down
        ("Orders 2026 totals", pl.DataFrame({"Total": [1.0, 2.0]})),  # single cells: one row only
        ("Sales", f["Sales"].head(2)),  # a block keeps its rows
        ("Model", pl.DataFrame({"Tax rate": [0.2], "Orders": [9], "Gross": [None]})),
        ("Model", pl.DataFrame({"Tax rate": [0.19]})),
        ("Nope", table),
    ]


SOME_MOMENTS = pl.DataFrame(
    {"Rate": [0.25], "Start": [dt.datetime(2026, 3, 2, 6)], "Span": [dt.timedelta(hours=1)],  # noqa: DTZ001
     "At": [dt.time(13, 0, 0, 500)], "Calc": [1.0]}
).cast({"Start": pl.Datetime("ms"), "Span": pl.Duration("ms")})  # fmt: skip


def extra_tables(f: dict[str, pl.DataFrame]) -> list[Op]:
    scores = f["Scores"]
    return [
        ("Scores", scores.with_columns(pl.col("score").cast(pl.String))),
        ("Scores", scores.with_columns(pl.lit(None).alias("score"))),
        ("Scores", scores.with_columns(pl.col("when").dt.date())),
        # (Not in another unit than milliseconds: the Rust engine reads those wrongly, see the report.)
        ("Scores", scores.with_columns(pl.col("id").cast(pl.Int8))),
        ("Scores", scores.with_columns(pl.col("when").dt.date().alias("id"), pl.lit(None, pl.Date).alias("when"))),
        ("Scores", scores.with_columns(pl.col("when").dt.time().alias("name"), pl.lit(None, pl.Time).alias("flag"))),
        (
            "Scores",
            scores.with_columns(
                (pl.col("when") - pl.col("when").min()).alias("flag"),
                pl.lit(None, pl.Duration("ms")).alias("id"),
            ),
        ),
        ("Scores", scores.with_columns((pl.col("when") - dt.timedelta(days=60_000)).cast(pl.Datetime("ms")))),
        ("Scores", scores.with_columns(pl.col("name").cast(pl.Categorical), pl.col("id").cast(pl.Float32))),
        ("Bare", f["Bare"].with_columns(pl.col("column_1") * 1.0000000000001)),
        ("Empty", pl.DataFrame({"k": ["a", "b"], "v": [1, 2]})),
        ("It's", SOME_MOMENTS),
        ("It's", pl.DataFrame({"Rate": ["text"], "Start": [None], "Span": [1.5], "At": [True]})),
        ("It's", pl.DataFrame({"Rate": [float("nan")], "Start": [dt.date(2026, 3, 1)]})),
    ]


def extra_labels(f: dict[str, pl.DataFrame]) -> list[Op]:
    words = f["Words_1"]
    return [
        ("Model", f["Model"].with_columns(pl.col("column_1").fill_null("x"), pl.col("2025").fill_null(0))),
        ("Words_1", words.with_columns(pl.col("Mixed").str.replace("a", "b"))),
        ("Words_1", words.with_columns(pl.col("Plain").cast(pl.String))),
        ("Words_1", words.with_columns(pl.lit(True).alias("Mixed"))),  # noqa: FBT003
    ]


def extra_beside(f: dict[str, pl.DataFrame]) -> list[Op]:
    out: list[Op] = []
    for name, df in f.items():
        if df.height > 1:
            out.append((name, pl.concat([df, df])))
            out.append((name, df.head(1)))
    return out


Case = tuple[str, Callable[[], Book | bytes], Callable[[dict[str, pl.DataFrame]], list[Op]] | None]
CASES: list[Case] = [
    ("sales", sales, extra_sales),
    ("orders", lambda: sales("Orders"), None),
    ("volumes", volumes, None),
    ("exceptions", exceptions, None),
    ("tables", tables, extra_tables),
    ("labels", labels, extra_labels),
    ("columns", columns, None),
    ("stacked", stacked, None),
    ("beside", beside, extra_beside),
    ("dates1904", dates1904, None),
    ("plain", plain_cells, None),
    ("raw", raw, None),
]


def write_op(data: bytes, name: str, frame: pl.DataFrame) -> dict[str, object]:
    out: dict[str, object] = {"region": name, "frame": ipc(frame)}
    rust = xlcells_engine.Book(data)
    try:
        out["verify"] = ipc(pl.DataFrame(rust.verify(name, frame)))
    except ValueError as e:
        out["verify_error"] = str(e)
    try:
        out["write"] = rust.write(name, frame)
    except ValueError as e:
        out["error"] = str(e)
        return out
    try:
        saved = bytes(rust.to_bytes())
    except ValueError as e:
        # (A table without a name is no table Excel opens: the Rust side does not save it.)
        out["unsaved"] = str(e)
        return out
    out["model"] = digest(model(read_book(saved)))
    return out


def store(data: bytes) -> dict[str, object] | None:
    d = tempfile.mkdtemp(dir=SCRATCH)
    try:
        _engine.store_create(d, data)
    except ValueError:
        return None
    path = pathlib.Path(d)
    stacks = json.loads((path / "model.json").read_text())["stacks"]
    found = xlcells_engine.Book((path / "workbook.xlsx").read_bytes()).regions()
    out: dict[str, object] = {
        "xlsx": base64.b64encode((path / "workbook.xlsx").read_bytes()).decode(),
        "stacks": json.dumps(stacks, ensure_ascii=False),
    }
    reads: dict[str, str] = {}
    for r in found:
        if r["kind"] == "cells":
            reads[r["name"]] = ipc(pl.DataFrame(_engine.store_read(d, r["name"])))
            reads[r["name"] + " (wide)"] = ipc(pl.DataFrame(_engine.store_read_wide(d, r["name"])))
    for s in stacks:
        reads[s["name"]] = ipc(pl.DataFrame(_engine.store_read(d, s["name"])))
    out["reads"] = reads
    return out


def store_ops(data: bytes, found: list[dict[str, object]], stacks: list[dict[str, object]]) -> list[dict[str, object]]:
    """Frames written into a fresh store, each: what reading the region gives afterwards, or the error."""
    ops: list[tuple[str, pl.DataFrame]] = []
    for r in [r for r in found if r["kind"] == "cells"][:1]:
        name = str(r["name"])
        cells = [str(c[0]) for c in r["cells"]]  # type: ignore[attr-defined]
        ops.append((name, pl.DataFrame({"name": cells[:1], "number": [7.0]})))
        ops.append((name, pl.DataFrame({"name": cells[-1:], "text": ["2026-02-01"], "dtype": ["Date"]})))
        ops.append((name, pl.DataFrame({"name": cells[:1], "number": [1], "extra": [1]})))
        ops.append((name, pl.DataFrame({"name": ["nobody"], "number": [1.0]})))
        nameless = pl.DataFrame({"name": [None], "number": [1.0]}, schema={"name": pl.String, "number": pl.Float64})
        ops.append((name, nameless))
        ops.append((name, pl.DataFrame({cells[0]: [3]})))
        ops.append((name, pl.DataFrame({cells[0]: [3, 4]})))
        ops.append((name, pl.DataFrame({"name": cells[:1], "number": ["x"]})))
    for s in stacks:
        name = str(s["name"])
        d = tempfile.mkdtemp(dir=SCRATCH)
        _engine.store_create(d, data)
        whole = pl.DataFrame(_engine.store_read(d, name))
        ops.append((name, whole.filter(pl.col("sheet") == whole["sheet"][0])))
        ops.append((name, whole.with_columns(pl.col("sheet").str.to_uppercase())))
        ops.append((name, whole.drop("sheet")))
        ops.append((name, whole.with_columns(pl.lit("Nowhere").alias("sheet"))))
        ops.append((name, whole.with_columns(pl.lit(None, dtype=pl.String).alias("sheet"))))
    out: list[dict[str, object]] = []
    for name, frame in ops:
        d = tempfile.mkdtemp(dir=SCRATCH)
        _engine.store_create(d, data)
        item: dict[str, object] = {"region": name, "frame": ipc(frame)}
        try:
            _engine.store_write(d, name, frame)
            item["read"] = ipc(pl.DataFrame(_engine.store_read(d, name)))
        except ValueError as e:
            item["error"] = str(e)
        out.append(item)
    return out


def main() -> None:
    SCRATCH.mkdir(parents=True, exist_ok=True)
    cases: list[dict[str, object]] = []
    for name, make, extra in CASES:
        made = make()
        data = made if isinstance(made, bytes) else save(made)
        rust = xlcells_engine.Book(data)
        found = rust.regions()
        frames = frames_of(data)
        ops: list[Op] = []
        for k, (region, df) in enumerate(frames.items()):
            ops.append((region, df))
            ops.append((region, edited(df)))
            if df.height:
                ops.append((region, resized(edited(df), k)))
        if extra is not None:
            ops.extend(extra(frames))
        case: dict[str, object] = {
            "name": name,
            "xlsx": base64.b64encode(data).decode(),
            "regions": json.dumps(found, ensure_ascii=False),
            "frames": {k: ipc(v) for k, v in frames.items()},
            "ops": [write_op(data, region, df) for region, df in ops],
        }
        got = store(data)
        if got is not None:
            case["store"] = got
            case["store_ops"] = store_ops(data, found, json.loads(str(got["stacks"])))
        cases.append(case)
    OUT.write_text(json.dumps(cases, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(cases)} cases, {sum(len(c['ops']) for c in cases)} operations -> {OUT.relative_to(ROOT)}")  # type: ignore[arg-type]


if __name__ == "__main__":
    main()
