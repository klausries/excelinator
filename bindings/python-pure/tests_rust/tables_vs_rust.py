# SPDX-License-Identifier: MIT OR Apache-2.0
"""Tables without the workbook, both ways: the same changes through Rust and through xlframes.

Each scenario makes a folder of data (Parquet files, or a store of a workbook made and run by
the Rust engine), copies it, and applies the same steps to both copies: a change of
`xl_engine::tables::call` through `xlcells_engine.store_change` on one, through
`xlframes.store._tables.call` (inside `_undo.changed`, as the facade will call it) on the
other; a change of rows through `store_patch` and `_store.patch`; a run of the workbook. After
every step it compares the report (or the refusal), every Parquet file (its note character for
character, its columns, types and values), the JSON files of the folder and what
`store_tables` says. The scenarios are those of `bindings/python/tests/test_openpyxl_tables.py`
and the lists of steps of `crates/xl-polars/tests/data/steps`; with `--corpus` the workbooks of
the corpus are made into stores, run and detached as well.

Runs in the root environment:
`uv run python bindings/python-pure/tests_rust/tables_vs_rust.py [--corpus[=N]] [--glob=PATTERN] [--most=BYTES] [-v]`.
"""

from __future__ import annotations

import datetime as dt
import importlib.util
import json
import shutil
import sys
import tempfile
import time
import traceback
import types
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path

import polars as pl
import xlcells_engine as xe

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / "app" / "core" / "test" / "data"
STEPS = ROOT / "crates" / "xl-polars" / "tests" / "data" / "steps"

#: Modules of other parts that may not be there yet: stand-ins, so that the rest can be compared.
MISSING: list[str] = []


def _stand_ins() -> None:
    for name in ("_pivots", "_view", "_excel", "_marks"):
        full = f"xlframes.store.{name}"
        if importlib.util.find_spec(full) is not None:
            continue
        MISSING.append(name)
        sys.modules[full] = types.ModuleType(full)
    if "_view" in MISSING:
        from xlframes.regions._data import text  # noqa: PLC0415 - only for the stand-in
        from xlframes.regions._find import dtype_name  # noqa: PLC0415 - only for the stand-in

        def rows_json(df: pl.DataFrame, offset: int, limit: int) -> list[object]:
            part = df.slice(offset, limit)
            columns: list[tuple[str, list[object]]] = []
            for c in part.iter_columns():
                kind = dtype_name(c)
                if kind in ("Boolean", "Int64"):
                    values: list[object] = c.to_list()
                elif kind == "Float64":
                    values = [None if x is None else float(f"{x:.14e}") for x in c.to_list()]
                elif kind == "Null":
                    values = [None] * len(c)
                else:
                    values = [text(c, i) for i in range(len(c))]
                columns.append((c.name, values))
            return [{n: v[i] for n, v in columns} for i in range(part.height)]

        sys.modules["xlframes.store._view"].rows_json = rows_json  # type: ignore[attr-defined]
    if "_marks" in MISSING:
        sys.modules["xlframes.store._marks"].valid = lambda _r: None  # type: ignore[attr-defined]
        sys.modules["xlframes.store._marks"].valid_rows = lambda _r: None  # type: ignore[attr-defined]
    if "_excel" in MISSING:
        sys.modules["xlframes.store._excel"].taken_looks = lambda _wb, _n: ({}, None)  # type: ignore[attr-defined]


_stand_ins()

from xlframes.store import _polars, _store, _tables, _undo  # noqa: E402

B = _polars.Polars()

#: Differences known, by scenario and step: why they are as they are.
_BACKEND = (
    "a refusal of the backend (part D, `_polars`): xlcells' backend is Python and its refusal reaches Rust as "
    "`ValueError: …` with Python's quotes ('x'), which `_polars` does not write so (yet)"
)
KNOWN: dict[str, str] = {
    "detach-and-names #22 ": _BACKEND,
    "typed-and-expressions #6 ": _BACKEND + "; and it proposes other methods like the one misspelt",
    "derived #11 ": _BACKEND + "; and Rust says the step (`step 2 (group): `)",
    "derived #13 ": _BACKEND,
    "props-and-force #12 ": _BACKEND,
    "reshape #9 ": _BACKEND,
    "relations #7 ": _BACKEND + "; and Polars of Rust and of Python say more or less after the message",
    "measures #5 ": _BACKEND,
}


@dataclass
class Tally:
    """How many steps were compared, and what differs."""

    steps: int = 0
    same: int = 0
    #: Scenarios whose folder the Rust engine cannot make (a workbook it does not read).
    skipped: list[str] = field(default_factory=list[str])
    differ: list[str] = field(default_factory=list[str])

    def add(self, where: str, what: list[str]) -> None:
        """A step compared: what differs (nothing: the same)."""
        self.steps += 1
        if what:
            self.differ.append(f"{where}: " + "; ".join(what))
        else:
            self.same += 1


# --- the steps --------------------------------------------------------------------------


def change(op: str, **args: object) -> tuple[str, str, dict[str, object]]:
    return ("change", op, args)


def patch(table: str, **p: object) -> tuple[str, str, dict[str, object]]:
    return ("patch", table, p)


RUN: tuple[str, str, dict[str, object]] = ("run", "", {})
RECALC: tuple[str, str, dict[str, object]] = ("recalculate", "", {})


def _report(r: object) -> object:
    """A report of either side as plain lists: (done, kept, from_kept)."""
    if isinstance(r, tuple):
        return json.loads(json.dumps(list(r)))
    done = getattr(r, "done", None)
    if done is not None:
        return json.loads(json.dumps([r.done, r.kept, r.from_kept]))  # type: ignore[attr-defined]
    return json.loads(json.dumps(r, default=str))


def _rust(d: Path, step: tuple[str, str, dict[str, object]]) -> object:
    kind, name, args = step
    if kind == "change":
        return xe.store_change(str(d), name, json.dumps(args), None)
    if kind == "patch":
        return xe.store_patch(str(d), name, json.dumps(args), None)
    if kind == "run":
        r = xe.store_run(str(d), None)
        return [r[0], r[1]]
    return xe.store_recalculate(str(d), None)


def _python(d: Path, step: tuple[str, str, dict[str, object]]) -> object:
    kind, name, args = step
    if kind == "change":
        return _undo.changed(d, "", None, name, lambda: _tables.call(B, d, name, json.loads(json.dumps(args))))
    if kind == "patch":
        return _undo.changed(
            d, "", None, f"rows of {name}", lambda: _store.patch(B, d, name, json.loads(json.dumps(args)))
        )
    if kind == "run":
        r = _undo.changed(d, "", None, "run", lambda: _store.run(B, d))
        return [r.formula_cells, r.computed]
    return _undo.changed(d, "", None, "recalculate", lambda: _store.recalculate(B, d))


def _attempt(f: Callable[[], object]) -> tuple[bool, object]:
    try:
        return True, f()
    except Exception as e:
        return False, f"{type(e).__name__ if not isinstance(e, ValueError) else 'ValueError'}: {e}"


# --- what is compared --------------------------------------------------------------------


_SKIP = {".undo", "journal.jsonl", ".lock", ".holder", ".door", ".version"}


def _files(d: Path) -> dict[str, Path]:
    out: dict[str, Path] = {}
    for p in sorted(d.rglob("*")):
        rel = p.relative_to(d)
        if any(part in _SKIP or part.startswith(".undo") for part in rel.parts) or not p.is_file():
            continue
        out[str(rel)] = p
    return out


def _frame_diff(a: Path, b: Path) -> str | None:
    fa, fb = pl.read_parquet(a), pl.read_parquet(b)
    if fa.schema != fb.schema:
        return f"schema {dict(fa.schema)} / {dict(fb.schema)}"
    if not fa.equals(fb):
        for c in fa.columns:
            if not fa[c].equals(fb[c]):
                return f"column {c}: {fa[c].to_list()[:8]} / {fb[c].to_list()[:8]}"
        return "rows"  # pragma: no cover
    return None


def _note_diff(rn: str | None, pn: str | None) -> str | None:
    if rn == pn:
        return None
    if rn is None or pn is None:
        return f"note {rn!r:.80} / {pn!r:.80}"
    k = next((i for i, (x, y) in enumerate(zip(rn, pn, strict=False)) if x != y), min(len(rn), len(pn)))
    return f"note at {k}: …{rn[max(0, k - 60) : k + 80]} / …{pn[max(0, k - 60) : k + 80]}"


def compare(r: Path, p: Path) -> list[str]:
    out: list[str] = []
    fr, fp = _files(r), _files(p)
    if set(fr) != set(fp):
        out.append(f"files {sorted(set(fr) - set(fp))} only Rust, {sorted(set(fp) - set(fr))} only Python")
    for name in sorted(set(fr) & set(fp)):
        a, b = fr[name], fp[name]
        if name.endswith(".parquet"):
            nd = _note_diff(xe.read_note(str(a)), B.read_note(b))
            if nd:
                out.append(f"{name}: {nd}")
            fd = _frame_diff(a, b)
            if fd:
                out.append(f"{name}: {fd}")
        elif name.endswith((".json", ".sql")) and a.read_bytes() != b.read_bytes():
            out.append(f"{name}: {a.read_text()[:200]!r} / {b.read_text()[:200]!r}")
    ok_r, tr = _attempt(lambda: json.loads(xe.store_tables(str(r))))
    ok_p, tp = _attempt(lambda: json.loads(json.dumps(_store.tables(B, p))))
    if (ok_r, tr) != (ok_p, tp):
        out.append(f"store_tables: {json.dumps(tr)[:300]} / {json.dumps(tp)[:300]}")
    return out


def run_scenario(
    name: str,
    make: Callable[[Path], None],
    steps: list[tuple[str, str, dict[str, object]]],
    tally: Tally,
    *,
    verbose: bool,
) -> None:
    base = Path(tempfile.mkdtemp(prefix="tables-"))
    try:
        r, p = base / "rust" / "s", base / "python" / "s"
        r.mkdir(parents=True)
        try:
            make(r)
        except ValueError as e:
            tally.skipped.append(f"{name}: {e}")
            return
        shutil.copytree(r, p, dirs_exist_ok=True)
        p.mkdir(parents=True, exist_ok=True)
        for k, step in enumerate(steps):
            where = f"{name} #{k + 1} {step[0]} {step[1]}".rstrip()
            ok_r, out_r = _attempt(lambda step=step: _rust(r, step))
            ok_p, out_p = _attempt(lambda step=step: _python(p, step))
            what: list[str] = []
            if ok_r != ok_p:
                r_did, p_did = "did" if ok_r else "refused", "did" if ok_p else "refused"
                what.append(f"Rust {r_did} {out_r!s:.300} / Python {p_did} {out_p!s:.300}")
            elif ok_r and _report(out_r) != _report(out_p):
                what.append(f"report {_report(out_r)} / {_report(out_p)}")
            elif not ok_r and out_r != out_p:
                what.append(f"refusal {out_r!s:.300} / {out_p!s:.300}")
            what += compare(r, p)
            tally.add(where, what)
            if verbose:
                print(f"{'same  ' if not what else 'DIFFER'} {where}" + ("" if ok_r else f"  ({out_r!s:.120})"))
                for w in what:
                    print(f"        {w[:600]}")
    finally:
        shutil.rmtree(base, ignore_errors=True)


# --- the scenarios ------------------------------------------------------------------------


def parquet(**tables: pl.DataFrame) -> Callable[[Path], None]:
    def make(d: Path) -> None:
        for n, df in tables.items():
            df.write_parquet(d / f"{n}.parquet")

    return make


def workbook(path: Path, *, run: bool = True) -> Callable[[Path], None]:
    def make(d: Path) -> None:
        shutil.rmtree(d)
        xe.store_create(str(d), path.read_bytes())
        if run:
            xe.store_run(str(d), None)

    return make


def scenarios() -> list[tuple[str, Callable[[Path], None], list[tuple[str, str, dict[str, object]]]]]:
    out: list[tuple[str, Callable[[Path], None], list[tuple[str, str, dict[str, object]]]]] = []
    out.append(
        (
            "detach-and-names",
            workbook(DATA / "model.xlsx"),
            [
                change("detach"),
                change("set_formula", table="Sales", column="amount", formula="=qty*price*10"),
                change("set_formula", table="Sales", column="double", formula="amount*2"),
                change("new_table", name="Items", columns=[{"name": "item", "dtype": "String"}]),
                patch(
                    "Items",
                    set=[{"row": 0, "column": "item", "value": "item0"}],
                    insert=[{"item": "item3"}, {"item": "none"}],
                ),
                change(
                    "set_formula", table="Items", column="total", formula="=SUMIF(Sales[item], item, Sales[double])"
                ),
                patch("Sales", set=[{"row": 0, "column": "qty", "value": 5}]),
                RECALC,
                change("rename_column", table="Sales", column="double", to="twice"),
                change("drop_column", table="Sales", column="twice"),
                change("move_column", table="Sales", column="twice", at=0),
                change("rename_table", table="Sales", to="Orders"),
                change("rename_table", table="Orders", to="Sales"),
                change("drop_table", table="Items"),
                change("drop_column", table="Sales", column="twice"),
                change("set_formula", table="Sales", column="amount", formula="=qty*prize"),
                change("set_formula", table="Sales", column="amount", formula="=B2*2"),
                change("set_formula", table="Sales", column="amount"),
                change("set_format", table="Sales", column="qty", format="0.00"),
                change("set_format", table="Sales", column="qty", format="General"),
                change("set_type", table="Sales", column="amount", dtype="Date"),
                change("set_type", table="Sales", column="amount", dtype="Text"),
                change("add_column", table="Sales", column="note", dtype="String"),
                change("add_column", table="Sales", column="note", dtype="String"),
                change("add_column", table="Sales", column="small", dtype="Int8"),
                change("nonsense"),
                change("set_formula", table="Nowhere", column="x", formula="1"),
                change("move_column", table="Sales", column="qty"),
            ],
        )
    )
    out.append(
        (
            "typed-and-expressions",
            parquet(
                T=pl.DataFrame(
                    {
                        "n": pl.Series([1, 2, 3], dtype=pl.Int8),
                        "price": pl.Series(["1.50", "2.25", "10.00"]).cast(pl.Decimal(10, 2)),
                        "kind": pl.Series(["a", "b", "a"], dtype=pl.Enum(["a", "b"])),
                        "tags": pl.Series([["x"], [], ["y", "z"]], dtype=pl.List(pl.String)),
                        "at": pl.Series(
                            [dt.datetime(2026, 7, 1, 12, 0, 0, 123456, tzinfo=dt.UTC)] * 3
                        ).dt.convert_time_zone("Europe/Berlin"),
                    }
                )
            ),
            [
                change("adopt"),
                change("set_formula", table="T", column="total", formula='pl.col("n") * pl.col("price")'),
                change("set_formula", table="T", column="n_tags", formula="pl.col('tags').list.len()"),
                change(
                    "set_formula",
                    table="T",
                    column="hour",
                    formula="pl.col('at').dt.convert_time_zone('UTC').dt.hour()",
                ),
                change("set_formula", table="T", column="twice", formula="=n_tags*2"),
                change("set_formula", table="T", column="bad", formula="pl.col('n').rolling_meen(2)"),
                change("set_type", table="T", column="n", dtype="Float32"),
                change("set_type", table="T", column="total", dtype="Float64"),
                change("rename_column", table="T", column="n", to="count"),
                change("drop_column", table="T", column="tags"),
                change("drop_column", table="T", column="total"),
                change("drop_column", table="T", column="hour"),
            ],
        )
    )
    orders = pl.DataFrame(
        {"region": ["north", "south", "north", "west"], "qty": [1, 2, 3, 4], "price": [2.0, 2.5, 2.0, 5.0]}
    )
    regions = pl.DataFrame({"name": ["north", "south"], "head": ["Ann", "Bo"]})
    out.append(
        (
            "derived",
            parquet(
                Orders=orders,
                Regions=regions,
                Days=pl.DataFrame(
                    {
                        "day": [dt.date(2026, 1, 5), dt.date(2026, 1, 20), dt.date(2026, 2, 3)],
                        "n": [1, 2, 4],
                    }
                ),
            ),
            [
                change("adopt"),
                change("set_formula", table="Orders", column="amount", formula="qty*price"),
                change(
                    "derive",
                    table="ByRegion",
                    spec={
                        "source": "Orders",
                        "group": ["region"],
                        "values": [
                            {"name": "amount", "column": "amount", "how": "sum"},
                            {"name": "orders", "how": "count"},
                            {"name": "dearest", "column": "price", "how": "max"},
                            {"name": "top", "expr": 'pl.col("amount").max()'},
                        ],
                    },
                ),
                change("set_formula", table="ByRegion", column="mean", formula="amount/orders"),
                patch("Orders", set=[{"row": 0, "column": "qty", "value": 10}]),
                RECALC,
                change(
                    "derive",
                    table="Total",
                    spec={
                        "source": "Orders",
                        "values": [
                            {"name": "amount", "column": "amount", "how": "sum"},
                            {"name": "orders", "how": "count"},
                        ],
                    },
                ),
                change("drop_table", table="Total"),
                change(
                    "derive",
                    table="Rows",
                    spec={
                        "source": "Orders",
                        "join": {"table": "Regions", "on": [["region", "name"]]},
                        "filter": 'pl.col("qty") > 1',
                        "sort": [{"column": "amount", "desc": True}],
                    },
                ),
                change("drop_table", table="Orders"),
                change(
                    "derive",
                    table="Bad",
                    spec={
                        "source": "Orders",
                        "group": ["region"],
                        "values": [{"name": "x", "column": "qty", "how": "middle"}],
                    },
                ),
                change(
                    "derive",
                    table="ByMonth",
                    spec={
                        "source": "Days",
                        "group": ["day"],
                        "values": [{"name": "n", "column": "n", "how": "sum"}],
                        "every": {"day": "month"},
                        "sort": [{"column": "day"}],
                        "chart": {"kind": "line", "x": "day", "y": "n"},
                    },
                ),
                change(
                    "derive",
                    table="ByWeek",
                    spec={
                        "source": "Days",
                        "group": ["day"],
                        "values": [{"name": "n", "column": "n", "how": "sum"}],
                        "every": {"day": "week"},
                    },
                ),
                change("derive", table="Self", spec={"source": "Self"}),
                change("derive", table="Orders", spec={"source": "Regions"}),
                change("derive", table="Loop", spec={"source": "Rows"}),
                change("derive", table="Rows", spec={"source": "Loop"}),
                change("rename_column", table="Orders", column="region", to="area"),
                change("rename_column", table="Orders", column="qty", to="menge"),
                change("rename_table", table="Regions", to="Gebiete"),
                change("move_column", table="ByRegion", column="mean", at=0),
                change("set_type", table="ByRegion", column="orders", dtype="Float64"),
                change("drop_column", table="Orders", column="area"),
                change("drop_column", table="ByRegion", column="amount"),
                change("add_column", table="ByRegion", column="x", dtype="Int64"),
                change("set_formula", table="ByRegion", column="amount", formula="1"),
            ],
        )
    )
    out.append(
        (
            "beside-the-workbook",
            workbook(DATA / "model.xlsx"),
            [
                change(
                    "derive",
                    table="ByItem",
                    spec={
                        "source": "Sales",
                        "group": ["item"],
                        "values": [{"name": "qty", "column": "qty", "how": "sum"}],
                    },
                ),
                change("set_formula", table="ByItem", column="double", formula="qty*2"),
                patch("Sales", set=[{"row": 0, "column": "qty", "value": 5}]),
                RUN,
                change("set_formula", table="Sales", column="double", formula="qty*2"),
                change("add_column", table="Sales", column="x"),
                change("set_format", table="ByItem", column="qty", format="0.0"),
                change("detach"),
                change("set_formula", table="Sales", column="double", formula="qty*2"),
            ],
        )
    )
    out.append(
        (
            "formats",
            workbook(DATA / "formats.xlsx"),
            [
                change("detach"),
                change("set_format", table="Sales", column="qty", format="0.00"),
                change("set_format", table="Sales", column="nope", format="0"),
            ],
        )
    )
    out.append(
        (
            "months",
            workbook(DATA / "months.xlsx"),
            [change("detach"), RECALC],
        )
    )
    out.append(
        (
            "props-and-force",
            parquet(T=pl.DataFrame({"menge": ["3", "viele"]})),
            [
                change("adopt"),
                change("set_column", table="T", column="menge", set={"about": "Stück je Bestellung", "align": "right"}),
                change("set_column", table="T", column="menge", set={"align": None}),
                change("set_column", table="T", column="menge", set={"align": "oben"}),
                change("set_column", table="T", column="menge", set={"wrap": "ja"}),
                change("set_column", table="T", column="menge", set={"about": 3}),
                change("set_column", table="T", column="menge", set={"often": 3}),
                change("set_column", table="T", column="menge", set=[1]),
                change("set_table", table="T", set={"about": "Bestellungen"}),
                change("set_table", table="T", set={"about": None, "style": {"banded": True}}),
                change("set_table", table="T", set={"colour": 1}),
                change("set_type", table="T", column="menge", dtype="Int64"),
                change("set_type", table="T", column="menge", dtype="Int64", force=True),
                change("set_type", table="T", column="menge", dtype="Int16"),
            ],
        )
    )
    out.append(
        (
            "reshape",
            parquet(
                S=pl.DataFrame(
                    {
                        "nr": [1, 2],
                        "adresse": pl.Series(
                            [{"ort": "Köln", "nr": 5}, None], dtype=pl.Struct({"ort": pl.String, "nr": pl.Int64})
                        ),
                    }
                ),
                L=pl.DataFrame({"nr": [1, 2, 3], "tags": [["a", "b"], [], ["c"]]}),
                P=pl.DataFrame({"region": ["Nord", "Süd"], "jan": [1, 3], "feb": [2, None]}),
                N=pl.DataFrame({"name": ["Ada,Lovelace", "Kim"]}),
            ),
            [
                change("adopt"),
                change("reshape", table="S", spec={"op": "unnest", "column": "adresse"}),
                change("reshape", table="S", spec={"op": "nest", "columns": ["ort", "adresse_nr"], "into": "adresse"}),
                change("reshape", table="L", spec={"op": "explode", "column": "tags"}),
                change("reshape", table="L", spec={"op": "implode", "by": ["nr"]}),
                change(
                    "reshape",
                    table="P",
                    spec={"op": "unpivot", "on": ["jan", "feb"], "variable": "monat", "value": "wert"},
                ),
                change("reshape", table="P", spec={"op": "pivot", "on": "monat", "values": "wert"}),
                change("reshape", table="N", spec={"op": "split", "column": "name", "sep": ",", "into": "columns"}),
                change("reshape", table="N", spec={"op": "explode", "column": "name_1"}),
                change("reshape", table="N", spec={"op": "turn"}),
                change("set_formula", table="P", column="sum", formula="jan+feb"),
                change("reshape", table="P", spec={"op": "unpivot", "on": ["jan"]}),
                change("reshape", table="P", spec={"op": "unpivot", "on": ["sum"]}),
                change("reshape", table="P", spec={"op": "unpivot", "on": ["nope"]}),
            ],
        )
    )
    out.append(
        (
            "checks",
            parquet(T=pl.DataFrame({"region": ["Nord", "West"], "menge": [5, 7]})),
            [
                change("adopt"),
                change("set_column", table="T", column="region", set={"check": {"among": ["Nord", "Süd"]}}),
                patch("T", set=[{"row": 0, "column": "region", "value": "Ost"}]),
                change("set_column", table="T", column="menge", set={"check": {"when": "=menge<10", "required": True}}),
                patch("T", insert=[{"region": "Süd", "menge": 12}]),
                patch("T", insert=[{"region": "Süd"}]),
                patch("T", insert=[{"region": "Süd", "menge": 9}]),
                change("set_column", table="T", column="menge", set={"check": {"often": 2}}),
                change(
                    "set_column", table="T", column="menge", set={"check": {"min": 0, "max": "100", "unique": True}}
                ),
                patch("T", set=[{"row": 0, "column": "menge", "value": 7}]),
                patch("T", set=[{"row": 0, "column": "menge", "value": -1}]),
            ],
        )
    )
    out.append(
        (
            "rules",
            parquet(T=pl.DataFrame({"betrag": [0, 50, 100]})),
            [
                change("adopt"),
                change(
                    "set_column",
                    table="T",
                    column="betrag",
                    set={"rules": [{"kind": "bar"}, {"kind": "when", "when": "=betrag>40", "fill": "#ffc7ce"}]},
                ),
                change(
                    "set_table",
                    table="T",
                    set={"row_rules": [{"when": "=betrag=100", "bold": True}], "style": {"banded": True}},
                ),
                change("set_column", table="T", column="betrag", set={"rules": [{"kind": "bar", "fill": "blue"}]}),
                change("set_table", table="T", set={"row_rules": [{"bold": True}]}),
            ],
        )
    )
    out.append(
        (
            "relations",
            parquet(
                Kunden=pl.DataFrame({"id": [10, 11], "name": ["Ada", "Kim"]}),
                Bestellungen=pl.DataFrame({"nr": [1, 2], "kunde": [10, 11]}),
            ),
            [
                change("adopt"),
                change("set_key", table="Kunden", columns=["id"]),
                change("set_key", table="Kunden", columns=["name", "nope"]),
                change(
                    "set_relation",
                    table="Bestellungen",
                    relation={"columns": "kunde", "table": "Kunden", "name": "kunde"},
                ),
                change("lookup_column", table="Bestellungen", relation="kunde", column="name"),
                change("lookup_column", table="Bestellungen", relation="kunde", column="name"),
                change(
                    "derive",
                    table="Q",
                    spec={
                        "steps": [
                            {"op": "source", "table": "Bestellungen"},
                            {"op": "join", "relation": "kunde"},
                            {"op": "select", "columns": ["nr", "name"]},
                        ]
                    },
                ),
                change(
                    "set_relation", table="Bestellungen", relation={"columns": "nr", "table": "Kunden", "to": "name"}
                ),
                change("set_relation", table="Bestellungen", relation={"columns": ["nr", "kunde"], "table": "Kunden"}),
                change("rename_column", table="Kunden", column="id", to="kid"),
                change("rename_table", table="Kunden", to="Clients"),
                change("drop_relation", table="Bestellungen", name="nope"),
                change("drop_relation", table="Bestellungen", name="kunde"),
                change("set_key", table="Clients", columns=[]),
            ],
        )
    )
    out.append(
        (
            "measures",
            parquet(T=pl.DataFrame({"region": ["Nord", "Süd", "Nord"], "menge": [2, 3, 1], "preis": [1.5, 2.0, 4.0]})),
            [
                change("adopt"),
                change("set_measure", table="T", name="Umsatz", formula="=SUMME(menge*preis)", format="#,##0.00"),
                change(
                    "derive",
                    table="P",
                    spec={
                        "steps": [
                            {"op": "source", "table": "T"},
                            {"op": "group", "by": ["region"], "values": [{"measure": "Umsatz"}]},
                        ]
                    },
                ),
                change("set_formula", table="T", column="anteil", formula="=menge*preis/Umsatz"),
                change("set_measure", table="T", name="X", formula="=SUM(region)"),
                change("set_measure", table="T", name="menge", formula="=SUM(menge)"),
                change("set_measure", table="T", name="a b", formula="=SUM(menge)"),
                change("set_measure", table="T", name="M", formula="=MITTELWERT(preis)"),
                change("set_measure", table="T", name="Umsatz", formula="=SUMME(menge*preis*2)"),
                change("set_measure", table="T", name="Bad", formula="=WENN(menge)"),
                change("set_measure", table="T", name="Bad", formula="=menge*2"),
                change("set_measure", table="T", name="P2", formula='pl.col("preis").max()'),
                change("set_measure", table="T", name="M"),
            ],
        )
    )
    for case in sorted(STEPS.glob("*.json")):
        spec = json.loads(case.read_text())
        tables = {
            n: pl.DataFrame(t["rows"], schema={c: getattr(pl, d) for c, d in t["columns"]}, orient="row")
            for n, t in spec["tables"].items()
        }
        made = spec["spec"] if "spec" in spec else {"steps": spec["steps"]}
        out.append(
            (f"steps-{case.stem}", parquet(**tables), [change("adopt"), change("derive", table="Q", spec=made), RECALC])
        )
    return out


def corpus(
    limit: int, glob: str, most: int
) -> list[tuple[str, Callable[[Path], None], list[tuple[str, str, dict[str, object]]]]]:
    files = sorted(
        p for p in (ROOT / "corpus").glob(glob) if p.suffix in (".xlsx", ".xlsm") and p.stat().st_size <= most
    )[:limit]
    return [(f"corpus {p.relative_to(ROOT / 'corpus')}", workbook(p), [change("detach"), RECALC]) for p in files]


def main() -> None:
    args = sys.argv[1:]
    verbose = "-v" in args
    glob = next((a.split("=", 1)[1] for a in args if a.startswith("--glob=")), "src-*/**/*")
    # (Workbooks larger than this many bytes are left out: the port is slow on them.)
    most = int(next((a.split("=", 1)[1] for a in args if a.startswith("--most=")), "200000"))
    tally = Tally()
    todo = scenarios()
    for a in args:
        if a.startswith("--corpus"):
            limit = int(a.split("=", 1)[1]) if "=" in a else 10**9
            todo += corpus(limit, glob, most)
    if MISSING:
        print(f"stand-ins for the modules not there yet: {', '.join(MISSING)}")
    started = time.monotonic()
    for name, make, steps in todo:
        began, before = time.monotonic(), len(tally.differ)
        try:
            run_scenario(name, make, steps, tally, verbose=verbose)
            if not verbose:
                state = "same" if len(tally.differ) == before else "DIFFER"
                print(f"{state:6} {name} ({time.monotonic() - began:.1f} s)", flush=True)
        except Exception:
            tally.differ.append(f"{name}: could not be run: {traceback.format_exc(limit=3)}")
    known = [d for d in tally.differ if any(d.startswith(k) for k in KNOWN)]
    unknown = [d for d in tally.differ if d not in known]
    for d in unknown:
        print(d[:1500])
    print(
        f"{tally.steps} steps in {len(todo)} scenarios ({len(tally.skipped)} not made by Rust), {tally.same} the same, "
        f"{len(unknown)} different, {len(known)} known ({time.monotonic() - started:.0f} s)"
    )


if __name__ == "__main__":
    main()
