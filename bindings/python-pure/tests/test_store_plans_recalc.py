# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, FBT003 - tables of cases, one to a line; flags given as Rust's functions take them
"""`xlframes.store._plans.recalculate` on notes and frames made by hand: every way a note is read and run."""

from __future__ import annotations

import datetime as dt
import json
from collections.abc import Mapping, Sequence

import polars as pl
import pytest

from xlframes.engine import run
from xlframes.engine._ir import NULL, DataType, Expr, Plan, Series, col, lit, plan_json
from xlframes.store import _plans
from xlframes.store._backend import StoreError
from xlframes.store._plans import Recalculation, recalculate


def plan(r: Expr, rt: Expr | None = None, guards: tuple[Expr, ...] = (), *, broadcast: bool = True) -> object:
    """A plan as a note has it: `_r`, `_rt` and the guards."""
    outputs = [("_r", r.cast(DataType.FLOAT64)), ("_rt", (rt if rt is not None else lit(NULL)).cast(DataType.STRING))]
    outputs.extend((f"_g{k}", g.cast(DataType.BOOLEAN)) for k, g in enumerate(guards))
    value: object = json.loads(plan_json(Plan(outputs=tuple(outputs), broadcast=broadcast)))
    return value


def table(name: str, columns: Sequence[object], *, kind: str = "table", date1904: bool = False) -> dict[str, object]:
    return {"version": 1, "region": name, "kind": kind, "date1904": date1904, "columns": columns, "plans": []}


def i0() -> Expr:
    return col("i0").fill_null(lit(0.0))


def calc(notes: list[dict[str, object]], frames: list[pl.DataFrame]) -> tuple[Recalculation, list[pl.DataFrame]]:
    report = recalculate(run, notes, frames)
    return report, frames


def test_a_column_and_cells_are_calculated_from_the_data() -> None:
    orders = table("Orders", [
        {"name": "qty", "dtype": "Int64"},
        {"name": "amount", "dtype": "Float64", "formula": "A2*2", "plan": plan(i0().mul(lit(2.5))),
         "inputs": [{"name": "i0", "column": "qty"}], "first_row": 2, "rows": 3},
    ])  # fmt: skip
    model = table("Model", [
        {"name": "Total", "dtype": "Float64", "formula": "SUM(B2:B4)", "plan": plan(col("i0")),
         "inputs": [{"range": {"columns": ["Orders", ["amount"]]}, "parts": [[0, "i0"]]}]},
        {"name": "Next", "dtype": "Float64", "formula": "F1+1", "plan": plan(i0().add(lit(1.0))),
         "inputs": [{"name": "i0", "cell": "Total"}]},
        {"name": "First", "dtype": "Float64", "formula": "A2", "plan": plan(i0()),
         "inputs": [{"name": "i0", "cell": {"table": ["Orders", "qty", 0]}}]},
        {"name": "Fixed", "dtype": "Float64", "formula": "Z1", "plan": plan(i0()),
         "inputs": [{"name": "i0", "cell": {"value": 7}}]},
        {"name": "Cells", "dtype": "Float64", "formula": "SUM(A2,Z1,Y1,X1)", "plan": plan(col("i0").add(col("i1"))),
         "inputs": [{"range": {"cells": [{"table": ["Orders", "qty", 1]}, {"value": True}, {"value": "x"}, "Fixed"]},
                     "parts": [[0, "i0"], [1, "i1"], [7, "ix"]]}]},
        {"name": "Kept", "dtype": "Float64", "formula": "SUM(Z1:Z900)", "plan": plan(col("i0")),
         "inputs": [{"range": {"summary": [10.0, 2.0, 4.0, 6.0, 52.0]}, "parts": [[0, "i0"]]}]},
        {"name": "Plain", "dtype": "Int64"},
    ], kind="cells")  # fmt: skip
    frames = [
        pl.DataFrame(
            {"qty": [1, 2, None], "amount": [None, None, None]}, schema={"qty": pl.Int64, "amount": pl.Float64}
        ),
        pl.DataFrame(
            {"Total": [None], "Next": [None], "First": [None], "Fixed": [None], "Cells": [None], "Kept": [1.0]}
        ),
    ]
    report, frames = calc([orders, model], frames)
    assert frames[0]["amount"].to_list() == [2.5, 5.0, 0.0]
    assert frames[1].row(0) == (7.5, 8.5, 1, 7, 11, 10)
    assert report.done == [
        ("Orders", "amount"), ("Model", "First"), ("Model", "Fixed"), ("Model", "Kept"), ("Model", "Total"),
        ("Model", "Cells"), ("Model", "Next"),
    ]  # fmt: skip
    assert report.kept == []
    assert report.from_kept == []
    assert report.partly == []


def test_one_note_for_every_frame() -> None:
    with pytest.raises(StoreError, match="one note for every frame"):
        recalculate(run, [table("T", [])], [])


def test_plans_by_number_and_what_has_none() -> None:
    shared = plan(i0().add(lit(1.0)))
    note = table("T", [
        {"name": "a", "dtype": "Int64"},
        {"name": "b", "dtype": "Float64", "formula": "A2+1", "plan": 0, "inputs": [{"name": "i0", "column": "a"}],
         "first_row": 2, "rows": 2},
        {"name": "c", "dtype": "Float64", "formula": "A2+1", "plan": 0, "inputs": [{"name": "i0", "column": "a"}],
         "first_row": 2, "rows": 2},
        {"name": "d", "dtype": "Float64", "formula": "X", "plan": 5},
        {"name": "e", "dtype": "Float64", "formula": "X", "plan": 1.5},
        {"name": "f", "dtype": "Float64", "formula": "X", "why": "no reason"},
        {"name": "g", "dtype": "Float64", "formula": "X"},
        {"name": "h", "dtype": "Float64", "formula": "X", "plan": {"nodes": 1}},
        {"name": "i", "dtype": "Float64", "formula": "X", "plan": 0, "inputs": [{"name": "i0", "column": "nothing"}]},
        {"name": "j", "dtype": "Float64", "formula": "X", "plan": 0, "inputs": [{"name": "i0", "column": ["Other", "a"]}]},
        {"dtype": "Float64", "formula": "X"},
        {"name": "k", "dtype": "Float64"},
    ])  # fmt: skip
    note["plans"] = [shared]
    report, frames = calc([note], [pl.DataFrame({"a": [1, 2]})])
    assert frames[0]["b"].to_list() == frames[0]["c"].to_list() == [2, 3]
    assert report.done == [("T", "b"), ("T", "c")]
    assert report.kept == [
        ("T", "d", "X", "the note has no plan 5"),
        ("T", "e", "X", "the note has no plan 18446744073709551615"),
        ("T", "f", "X", "no reason"),
        ("T", "g", "X", "no plan"),
        ("T", "h", "X", "a plan has nodes"),
        ("T", "i", "X", 'T has no column "nothing" any more'),
        ("T", "j", "X", 'the region "Other" is not among the data'),
    ]


INPUTS: list[tuple[dict[str, object], str]] = [
        ({"name": "i0", "column": "a", "as": "huh"}, 'a column as "huh" is not understood'),
        ({"name": "i0", "column": [1, 2]}, "a column or cell is a name or [region, name]"),
        ({"column": "a"}, "an input has a name"),
        ({"name": "i0", "cell": {"table": ["T", "a", "x"]}}, "a cell of a table is [region, column, row]"),
        ({"name": "i0", "range": {"columns": ["T"]}, "parts": []}, "columns are [region, [names]]"),
        ({"name": "i0", "range": {"columns": ["U", []]}, "parts": []}, 'the region "U" is not among the data'),
        ({"name": "i0", "range": {"summary": [1]}, "parts": []}, "a range is columns, cells or a summary"),
        ({"name": "i0", "range": {"cells": []}}, "a range has parts"),
        ({"name": "i0", "what": 1}, 'an input of a note is not understood: {"name":"i0","what":1}'),
]  # fmt: skip


@pytest.mark.parametrize(("inp", "why"), INPUTS)
def test_inputs_that_are_not_understood(inp: dict[str, object], why: str) -> None:
    note = table(
        "T",
        [
            {"name": "a", "dtype": "Int64"},
            {"name": "b", "dtype": "Float64", "formula": "X", "plan": plan(lit(1.0)), "inputs": [inp]},
        ],
    )
    report, _ = calc([note], [pl.DataFrame({"a": [1]})])
    assert report.kept == [("T", "b", "X", why)]


def test_a_note_without_inputs() -> None:
    note = table("T", [{"name": "b", "dtype": "Float64", "formula": "X", "plan": plan(lit(1.0))}])
    report, _ = calc([note], [pl.DataFrame({"a": [1]})])
    assert report.kept == [("T", "b", "X", "a note has inputs")]


def number_column(data: pl.Series, how: str = "number", text: bool = False) -> tuple[Recalculation, pl.DataFrame]:  # noqa: FBT001, FBT002
    inp: dict[str, object] = {"name": "i0", "column": "a"}
    if how != "number":
        inp["as"] = how
    rt = col("i0") if text else None
    r = lit(NULL) if text else col("i0")
    note = table(
        "T",
        [
            {"name": "a", "dtype": "x"},
            {"name": "b", "dtype": "Float64", "formula": "X", "plan": plan(r, rt), "inputs": [inp], "rows": len(data)},
        ],
    )
    report, frames = calc([note], [pl.DataFrame([data.alias("a")])])
    return report, frames[0]


def test_columns_as_numbers() -> None:
    days = pl.Series([dt.date(2026, 1, 31)])
    assert number_column(days)[1]["b"].to_list() == [46_053]
    assert number_column(pl.Series([True, False]))[1]["b"].to_list() == [1, 0]
    assert number_column(pl.Series([None, None], dtype=pl.Null))[1]["b"].to_list() == [None, None]
    assert number_column(pl.Series([dt.time(12)]))[1]["b"].to_list() == [0.5]
    assert number_column(pl.Series([dt.datetime(2026, 1, 31, 12)], dtype=pl.Datetime("ms")))[1]["b"].to_list() == [
        46_053.5
    ]
    assert number_column(pl.Series([dt.timedelta(hours=36)], dtype=pl.Duration("ms")))[1]["b"].to_list() == [1.5]
    assert number_column(pl.Series([1, 2]), "empty")[1]["b"].to_list() == [None, None]
    assert number_column(pl.Series(["1", None]), "no number")[1]["b"].to_list() == [None, None]
    assert number_column(pl.Series(["5", "x", None, "2026-01-31"]), "parsed")[1]["b"].to_list() == [
        5,
        None,
        None,
        46_053,
    ]
    assert number_column(pl.Series(["x", None]), "text", text=True)[1]["b"].to_list() == ["x", None]
    held = [
        (pl.Series(["x"]), "number", "T[a] held numbers and holds String now"),
        (pl.Series([1]), "no number", "T[a] held text and holds Int64 now"),
        (pl.Series([1]), "text", "T[a] held text and holds Int64 now"),
        (pl.Series([1]), "parsed", "T[a] held text and holds Int64 now"),
    ]
    for data, how, why in held:
        assert number_column(data, how)[0].kept == [("T", "b", "X", why)]


def cell(
    inp: Mapping[str, object], r: Expr | None = None, rt: Expr | None = None, **more: object
) -> tuple[Recalculation, pl.DataFrame]:
    """A single cell `y` of a group `C` reading `inp`; the group has a cell `x` (1.0) and a table `T` (a: 1, 2; s: texts)."""
    cells = table(
        "C",
        [
            {"name": "x", "dtype": "Float64"},
            {
                "name": "y",
                "dtype": "Float64",
                "formula": "X",
                "plan": plan(r if r is not None else col("i0"), rt),
                "inputs": [inp],
                **more,
            },
        ],
        kind="cells",
    )
    t = table("T", [{"name": "a", "dtype": "Int64"}, {"name": "s", "dtype": "String"}])
    frames = [pl.DataFrame({"x": [1.0], "y": [None]}), pl.DataFrame({"a": [1, 2], "s": ["5", "2026-01-31"]})]
    report, frames = calc([cells, t], frames)
    return report, frames[0]


def test_cells_as_inputs() -> None:
    assert cell({"name": "i0", "own": "x"})[1]["y"].to_list() == [1]
    assert cell({"name": "i0", "own": "x", "as": "text"}, lit(NULL), col("i0"))[1]["y"].to_list() == [None]
    assert cell({"name": "i0", "cell": {"value": "t"}, "as": "text"}, lit(NULL), col("i0"))[1]["y"].to_list() == ["t"]
    assert cell({"name": "i0", "cell": {"value": None}, "as": "text"}, lit(NULL), col("i0"))[1]["y"].to_list() == [None]
    assert cell({"name": "i0", "cell": {"table": ["T", "s", 0], "parse": True}})[1]["y"].to_list() == [5]
    assert cell({"name": "i0", "cell": {"table": ["T", "s", 1], "parse": True}})[1]["y"].to_list() == [46_053]
    assert cell({"name": "i0", "cell": {"table": ["T", "s", 0]}, "as": "text"}, lit(NULL), col("i0"))[1][
        "y"
    ].to_list() == ["5"]
    assert (
        cell({"name": "i0", "cell": {"table": ["T", "s", 1], "parse": True}, "as": "text"}, lit(NULL), col("i0"))[
            0
        ].kept
        != []
    )
    kept: list[tuple[Mapping[str, object], str]] = [
        ({"name": "i0", "cell": {"value": 2}, "as": "text"}, "a cell it reads held text and holds a number now"),
        (
            {"name": "i0", "cell": {"value": "1/31/2001"}, "as": "text"},
            'a text it reads ("1/31/2001") is a number to Excel, which the plan does not see',
        ),
        ({"name": "i0", "cell": {"value": "t"}}, "a cell it reads held a number and holds none now"),
        ({"name": "i0", "cell": {"table": ["T", "a", 5]}}, "T[a] has no row 6 any more"),
        (
            {"name": "i0", "cell": {"table": ["T", "s", 0], "parse": True}, "as": "text"},
            "a cell it reads held text and holds a number now",
        ),
        (
            {"name": "i0", "cell": {"table": ["T", "s", 0]}, "as": "huh"},
            "a cell it reads held a number and holds none now",
        ),
    ]
    for inp, why in kept:
        assert cell(inp)[0].kept == [("C", "y", "X", why)], inp


def test_what_a_note_cannot_read_without_the_workbook() -> None:
    sheet = cell({"name": "i0", "range": {"cells": [{"value": 1}]}, "parts": [[0, "i0"]]})
    assert sheet[1]["y"].to_list() == [1]
    assert cell({"name": "i0", "own": [1]})[0].kept == [("C", "y", "X", "a column or cell is a name or [region, name]")]


def test_a_plan_for_another_number_of_rows() -> None:
    series = lit(Series(name="k", kind="f64", values=(1.0, 2.0)))
    note = table(
        "T",
        [
            {"name": "a", "dtype": "Int64"},
            {"name": "b", "dtype": "Float64", "formula": "X", "plan": plan(series), "inputs": [], "rows": 2},
        ],
    )
    report, _ = calc([note], [pl.DataFrame({"a": [1, 2, 3]})])
    assert report.kept == [("T", "b", "X", "it was translated for 2 rows, there are 3")]
    report, frames = calc([note], [pl.DataFrame({"a": [1, 2]})])
    assert frames[0]["b"].to_list() == [1, 2]


def test_a_plan_that_gives_another_number_of_values() -> None:
    note = table(
        "T",
        [
            {"name": "a", "dtype": "Int64"},
            {
                "name": "b",
                "dtype": "Float64",
                "formula": "X",
                "plan": plan(col("i0").function("sum"), broadcast=False),
                "inputs": [{"name": "i0", "column": "a"}],
            },
        ],
    )
    report, _ = calc([note], [pl.DataFrame({"a": [1, 2, 3]})])
    assert report.kept == [("T", "b", "X", "the plan gave 1 values for 3 rows")]


def test_a_plan_the_executor_refuses() -> None:
    note = table("T", [{"name": "b", "dtype": "Float64", "formula": "X", "plan": plan(col("nothing")), "inputs": []}])
    report, _ = calc([note], [pl.DataFrame({"a": [1]})])
    assert report.kept[0][:3] == ("T", "b", "X")
    no_r = {"nodes": [["lit", "f64", 1.0]], "steps": [], "outputs": [["_x", 0]], "broadcast": True}
    note = table("T", [{"name": "b", "dtype": "Float64", "formula": "X", "plan": no_r, "inputs": []}])
    report, _ = calc([note], [pl.DataFrame({"a": [1]})])
    assert report.kept == [("T", "b", "X", "the plan gave no _r")]
    cells = table("C", [{"name": "b", "dtype": "Float64", "formula": "X", "plan": no_r, "inputs": []}], kind="cells")
    report, _ = calc([cells], [pl.DataFrame({"b": [1.0]})])
    assert report.kept == [("C", "b", "X", "the plan gave no _r")]


def test_rows_a_plan_does_not_hold_for() -> None:
    a = col("i0")
    guards = (a.gt(lit(1.0)), a.gt(lit(2.0)), a.gt(lit(9.0)))
    columns: list[dict[str, object]] = [
        {"name": "a", "dtype": "Int64"},
        {"name": "b", "dtype": "Float64", "formula": "X", "plan": plan(a.mul(lit(10.0)), None, guards),
         "inputs": [{"name": "i0", "column": "a"}], "guards": ["wild", "wilder", "never"]},
        {"name": "c", "dtype": "Float64", "formula": "Y", "plan": plan(col("i0")), "inputs": [{"name": "i0", "column": "b"}]},
        {"name": "d", "dtype": "Float64", "formula": "Z", "plan": plan(lit(1.0), None, (lit(True),)), "inputs": [],
         "guards": ["no _g0 here"]},
    ]  # fmt: skip
    outputs = _plans.json_list(_plans.json_get(columns[3]["plan"], "outputs"))
    assert outputs is not None
    outputs.pop()
    note = table("T", columns)
    frames = [pl.DataFrame({"a": [1, 2, 3], "b": [7.5, 8.5, 9.5]})]
    report, frames = calc([note], frames)
    assert frames[0]["b"].to_list() == [10.0, 8.5, 9.5]
    assert report.partly == [("T", "b", 2, "wild (row 2 and 1 more)")]
    assert report.from_kept == [("T", "c", "T[b], row 2")]
    single = table(
        "C",
        [
            {
                "name": "y",
                "dtype": "Float64",
                "formula": "X",
                "plan": plan(lit(1.0), None, (lit(True),)),
                "inputs": [],
                "guards": ["wild"],
            }
        ],
        kind="cells",
    )
    report, _ = calc([single], [pl.DataFrame({"y": [None]}, schema={"y": pl.Float64})])
    assert report.kept == [("C", "y", "X", "wild (row 1 and 0 more)")]
    # A column the plan made anew keeps the rows it does not hold for, even without a column before.
    note = table("T", columns[:2])
    report, frames = calc([note], [pl.DataFrame({"a": [1, 2, 3]})])
    assert frames[0]["b"].to_list() == [10, 20, 30]


def test_dates_where_the_workbook_shows_them() -> None:
    serial = plan(lit(46_053.0))
    t = table("T", [{"name": "d", "dtype": "Date", "formula": "X", "plan": serial, "inputs": []}])
    c = table("C", [{"name": "d", "dtype": "Date", "formula": "X", "plan": serial, "inputs": []},
                    {"name": "n", "dtype": "Float64", "formula": "Y", "plan": plan(col("i0")), "inputs": [{"name": "i0", "cell": "d"}]}],
              kind="cells", date1904=True)  # fmt: skip
    report, frames = calc([t, c], [pl.DataFrame({"x": [1]}), pl.DataFrame({"d": [None], "n": [None]})])
    assert frames[0]["d"].to_list() == [dt.date(2030, 2, 1)]
    assert frames[1]["d"].to_list() == [dt.date(2030, 2, 1)]
    # The calculated cell reads the value as it came out, before it is typed.
    assert frames[1]["n"].to_list() == [46_053]
    assert report.kept == []


def test_cells_with_the_same_plan_go_through_it_together() -> None:
    shared = plan(col("i0").add(lit(1.0)))
    columns: list[object] = [{"name": "x", "dtype": "Float64"}, {"name": "w", "dtype": "Float64"}]
    own = [{"name": "i0", "own": "x"}]
    columns.extend({"name": f"y{k}", "dtype": "Float64", "formula": "X", "plan": 0, "inputs": own} for k in range(3))
    columns.append({"name": "z", "dtype": "Float64", "formula": "X", "plan": 0, "inputs": [{"name": "i0", "own": "w"}]})
    columns.append({"name": "s", "dtype": "Float64", "formula": "X", "plan": 1, "inputs": [{"name": "i0", "own": "x"}]})
    note = table("C", columns, kind="cells")
    note["plans"] = [shared, plan(col("i0").function("sum"))]
    report, frames = calc([note], [pl.DataFrame({"x": [1.0], "w": [5.0]})])
    assert frames[0].row(0)[2:] == (2, 2, 2, 6, 1)
    assert len(report.done) == 5
    # The plan of a batch that fails together runs cell by cell.
    note["plans"] = [plan(col("i0").function("sum").add(col("i0"))), shared]
    report, frames = calc([note], [pl.DataFrame({"x": [1.0], "w": [5.0]})])
    assert frames[0].row(0)[2:] == (2, 2, 2, 10, 2)


def test_rows_of_their_own() -> None:
    a = col("i0")
    column: dict[str, object] = {
        "name": "b", "dtype": "Int64", "formula": "A2*10", "plan": plan(a.mul(lit(10.0))),
        "inputs": [{"name": "i0", "column": "a"}],
        "exceptions": [
            {"row": 0},
            {"row": 1, "formula": "1", "plan": plan(lit(1.5)), "inputs": []},
            {"row": 2, "formula": "B5", "plan": plan(lit(NULL), col("i0")),
             "inputs": [{"name": "i0", "cell": {"table": ["T", "b", 3]}, "as": "text"}]},
            {"row": 3, "formula": '"x"', "plan": plan(lit(NULL), lit("x")), "inputs": []},
            {"row": 4, "formula": "B9", "plan": plan(col("i0")), "inputs": [{"name": "i0", "cell": {"table": ["T", "b", 9]}}]},
            {"row": 9, "formula": "1", "plan": plan(lit(1.0)), "inputs": []},
            {"x": 1},
            {"row": 5, "formula": "?", "why": "not translated"},
            {"row": 6, "formula": "?", "plan": {"nodes": 1}},
            {"row": 7, "formula": "?", "plan": plan(col("nothing")), "inputs": []},
        ],
    }  # fmt: skip
    note = table("T", [{"name": "a", "dtype": "Int64"}, column])
    frames = [pl.DataFrame({"a": list(range(8)), "b": [100, 101, 102, 103, 104, 105, 106, 107]})]
    report, frames = calc([note], frames)
    assert frames[0]["b"].to_list() == ["100", "1.5", "x", "x", "104", "105", "106", "107"]
    assert ("T", "b (row 3)") in report.done
    kept = {name: why for _, name, _, why in report.kept}
    assert kept["b (row 6)"] == "not translated"
    assert kept["b (row 7)"] == "a plan has nodes"
    assert kept["b (row 5)"] == "T[b] has no row 10 any more"


def test_a_column_worked_out_row_by_row() -> None:
    before = col("i0").add(lit(1.0))
    column: dict[str, object] = {
        "name": "b", "dtype": "Int64", "formula": "B1+1", "why": "it reads rows above",
        "each": [
            {"row": 0, "plan": plan(lit(1.0)), "inputs": []},
            {"row": 1, "plan": plan(before), "inputs": [{"name": "i0", "cell": {"table": ["T", "b", 0]}}]},
            {"row": 2, "plan": plan(before), "inputs": [{"name": "i0", "cell": {"table": ["T", "b", 1]}}]},
            {"plan": plan(lit(1.0))},
        ],
        "rows": 3,
    }  # fmt: skip
    other = {
        "name": "c",
        "dtype": "Int64",
        "formula": "B2",
        "plan": plan(col("i0")),
        "inputs": [{"name": "i0", "column": "b"}],
    }
    note = table("T", [column, other])
    report, frames = calc([note], [pl.DataFrame({"b": [0, 0, 0, 0]})])
    assert frames[0]["b"].to_list() == [1, 2, 3, 0]
    assert report.kept == [
        ("T", "b (rows 4 to 4)", "B1+1", "the column is worked out row by row, and these rows are new")
    ]
    assert report.from_kept == [("T", "c", "T[b], row 4")]


def test_rows_read_from_what_was_kept() -> None:
    columns: list[dict[str, object]] = [
        {"name": "a", "dtype": "Int64", "formula": "?", "why": "not translated"},
        {"name": "b", "dtype": "Int64", "exceptions": [
            {"row": 0, "formula": "A2", "plan": plan(col("i0")), "inputs": [{"name": "i0", "cell": {"table": ["T", "a", 0]}}]},
            {"row": 1, "formula": "A3", "plan": plan(col("i0")), "inputs": [{"name": "i0", "cell": {"table": ["T", "a", 0]}}]},
            {"row": 2, "formula": "A:A", "plan": plan(col("i0")), "inputs": [{"name": "i0", "column": ["T", "a"]}]},
        ]},
        {"name": "c", "dtype": "Int64", "formula": "SUM(B:B)", "plan": plan(col("i0")),
         "inputs": [{"range": {"columns": ["T", ["b"]]}, "parts": [[0, "i0"]]}]},
        {"name": "d", "dtype": "Int64", "formula": "B2", "plan": plan(col("i0")),
         "inputs": [{"name": "i0", "cell": {"table": ["T", "x", 0]}}, {"name": "i1", "cell": {"table": ["T", "b", 9]}}]},
        {"name": "e", "dtype": "Int64", "formula": "S", "plan": plan(col("i0")),
         "inputs": [{"range": {"cells": [{"value": 1}, {"table": ["T", "b", 1]}]}, "parts": [[0, "i0"]]}]},
        {"name": "f", "dtype": "Int64", "formula": "S", "plan": plan(lit(1.0)),
         "inputs": [{"range": {"summary": [1, 1, 1, 1, 1]}, "parts": []}, {"name": "i0", "cell": {"value": 1}}]},
    ]  # fmt: skip
    cells = table("C", [{"name": "k", "dtype": "Int64", "formula": "?", "why": "no"},
                        {"name": "m", "dtype": "Int64", "formula": "k", "plan": plan(col("i0")), "inputs": [{"name": "i0", "cell": ["C", "k"]}]}],
                  kind="cells")  # fmt: skip
    frames = [pl.DataFrame({"a": [3, 4, 5], "b": [0, 0, 0], "x": [1, 1, 1]}), pl.DataFrame({"k": [2], "m": [0]})]
    report, frames = calc([table("T", columns), cells], frames)
    assert frames[0]["b"].to_list() == [3, 3, 0]
    assert ("b (row 3)", "A:A") in [k[1:3] for k in report.kept]
    whats = {(r, n): w for r, n, w in report.from_kept}
    assert whats[("T", "b (row 1)")] == "T[a]"
    assert whats[("T", "c")] == "T[a]"
    assert whats[("T", "e")] == "T[a]"
    assert whats[("C", "m")] == "C: k"
    assert ("T", "d", "B2", "T[b] has no row 10 any more") in report.kept
    assert ("T", "f") in report.done


def test_columns_read_in_a_circle_keep_their_values() -> None:
    def reading(name: str, reads: str) -> dict[str, object]:
        return {
            "name": name,
            "dtype": "Int64",
            "formula": reads,
            "plan": plan(col("i0")),
            "inputs": [{"name": "i0", "column": reads}],
        }

    note = table("T", [reading("ax", "bx"), reading("bx", "ax"), {**reading("c", "c"), "plan": plan(lit(1.0))}])
    report, frames = calc([note], [pl.DataFrame({"ax": [1], "bx": [2], "c": [5]})])
    assert frames[0].row(0) == (1, 2, 1)
    assert report.kept == [("T", "ax", "bx", "on a circular reference"), ("T", "bx", "ax", "on a circular reference")]


def test_booleans_after_rows_of_their_own() -> None:
    column: dict[str, object] = {
        "name": "b", "dtype": "Boolean", "formula": "A2>1", "plan": plan(col("i0").gt(lit(1.0))), "bool": True,
        "inputs": [{"name": "i0", "column": "a"}],
        "exceptions": [{"row": 0, "formula": '"true"', "plan": plan(lit(NULL), lit("true")), "inputs": []}],
    }  # fmt: skip
    report, frames = calc([table("T", [{"name": "a", "dtype": "Int64"}, column])], [pl.DataFrame({"a": [1, 2]})])
    assert frames[0]["b"].to_list() == [True, True]
    assert report.kept == []
    # A column of text before stays text.
    report, frames = calc(
        [table("T", [{"name": "a", "dtype": "Int64"}, column])], [pl.DataFrame({"a": [1, 2], "b": ["x", "y"]})]
    )
    assert frames[0]["b"].to_list() == ["true", "true"]


def test_rows_of_their_own_of_a_column_without_a_main_plan() -> None:
    column: dict[str, object] = {
        "name": "b", "dtype": "Int64", "formula": "A2", "why": "no plan",
        "exceptions": [{"row": 0}, {"row": 1, "formula": "?", "why": "none either"}],
    }  # fmt: skip
    report, frames = calc([table("T", [column])], [pl.DataFrame({"b": [7, 8]})])
    assert frames[0]["b"].to_list() == [7, 8]
    assert report.kept == [("T", "b", "A2", "no plan"), ("T", "b (row 2)", "?", "none either")]
    # A column the frame does not have takes no rows.
    column = {
        "name": "z",
        "dtype": "Int64",
        "exceptions": [{"row": 0, "formula": "1", "plan": plan(lit(1.0)), "inputs": []}],
    }
    report, frames = calc([table("T", [column])], [pl.DataFrame({"b": [7, 8]})])
    assert frames[0].columns == ["b"]
    assert report.done == [("T", "z (row 1)")]


def test_rounds_of_what_reads_what() -> None:
    def reading(name: str, *names: str) -> dict[str, object]:
        inputs = [{"name": f"i{k}", "column": n} for k, n in enumerate(names)]
        r = col("i0") if len(names) == 1 else col("i0").add(col("i1"))
        return {"name": name, "dtype": "Int64", "formula": "?", "plan": plan(r), "inputs": inputs}

    note = table(
        "T",
        [
            {"name": "a", "dtype": "Int64"},
            reading("c", "b", "d"),
            reading("d", "b"),
            reading("b", "a"),
            "x",
            {"name": 1},
        ],
    )
    report, frames = calc([note], [pl.DataFrame({"a": [1]})])
    assert frames[0].row(0) == (1, 1, 1, 2)
    assert frames[0].columns == ["a", "b", "d", "c"]
    assert report.done == [("T", "b"), ("T", "d"), ("T", "c")]


def test_rows_of_their_own_with_the_same_plan() -> None:
    one = plan(col("i0").add(lit(1.0)))
    every = plan(col("i0").function("sum"))
    no_r = {"nodes": [["lit", "f64", 1.0]], "steps": [], "outputs": [["_x", 0]], "broadcast": True}
    rows = [
        {"row": k, "formula": "?", "plan": 0, "inputs": [{"name": "i0", "cell": {"table": ["T", "a", k]}}]}
        for k in range(3)
    ]
    rows.append({"row": 3, "formula": "?", "plan": 1, "inputs": [{"name": "i0", "cell": {"table": ["T", "a", 3]}}]})
    rows.append({"row": 4, "formula": "?", "plan": 1, "inputs": [{"name": "i0", "cell": {"table": ["T", "a", 4]}}]})
    rows.append({"row": 5, "formula": "?", "plan": 2, "inputs": []})
    note = table("T", [{"name": "a", "dtype": "Int64"}, {"name": "b", "dtype": "Int64", "exceptions": rows}])
    note["plans"] = [one, every, no_r]
    report, frames = calc([note], [pl.DataFrame({"a": [1, 2, 3, 4, 5, 6], "b": [0] * 6})])
    assert frames[0]["b"].to_list() == [2, 3, 4, 4, 5, 0]
    assert report.kept == [("T", "b (row 6)", "?", "the plan gave no _r")]
