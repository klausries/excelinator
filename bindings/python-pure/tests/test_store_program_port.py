# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501, FBT003, PT018, SLF001 - flags given as Rust's functions take them; the helpers of the module are tested
# pyright: reportPrivateUsage=false
"""A store as a Python project on Polars (`xlframes.store._port`): the Rust engine's port, file by file."""

from __future__ import annotations

import base64
import io
import json
import pathlib
import shutil

import polars as pl
import pytest

from xlframes.store import _entry, _json, _port
from xlframes.store._polars import Polars
from xlframes.store._said import StoreError
from xlframes.xlsx import Book, SheetInfo
from xlframes.xlsx._cells import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT

GOLDEN = json.loads((pathlib.Path(__file__).parent / "golden" / "store_excel.json").read_text(encoding="utf-8"))
PORTS = GOLDEN["ports"]


def store_of(tmp: pathlib.Path, case: dict[str, object]) -> pathlib.Path:
    name = str(case["name"])
    store = tmp / name / f"{name}.store"
    store.parent.mkdir(parents=True)
    _entry.store_create(str(store), base64.b64decode(str(case["xlsx"])))
    return store


@pytest.mark.parametrize("case", PORTS, ids=[str(p["name"]) for p in PORTS])
def test_the_port_is_the_rust_engines(tmp_path: pathlib.Path, case: dict[str, object]) -> None:
    store = store_of(tmp_path, case)
    dest = store.parent / "port"
    port = _port.write(Polars(), store, dest, "plain", False, None)
    assert [[i.region, i.name, i.formula, i.logic, i.how, i.reason, i.line] for i in port.items] == case["items"]
    assert port.summary() == case["summary"]
    given = case["files"]
    assert isinstance(given, dict)
    files: dict[str, str] = given  # pyright: ignore[reportUnknownVariableType]
    assert sorted(port.files) == sorted([*files, "workbook.xlsx"])
    for rel, want in files.items():
        path = dest / rel
        if rel.endswith(".parquet"):
            expected = pl.read_ipc(io.BytesIO(base64.b64decode(want)))
            assert pl.read_parquet(path).equals(expected, null_equal=True), rel
        else:
            assert path.read_text(encoding="utf-8") == want, rel
    assert (dest / "workbook.xlsx").exists()


def test_a_port_holds_work_of_its_own(tmp_path: pathlib.Path) -> None:
    store = store_of(tmp_path, PORTS[0])
    dest = store.parent / "port"
    _port.write(Polars(), store, dest, "plain", False, None)
    with pytest.raises(StoreError, match="is not empty: a port may hold work of its own"):
        _port.write(Polars(), store, dest, "plain", False, None)
    (dest / "mine.py").write_text("x = 1\n")
    exact = _port.write(Polars(), store, dest, "exact", True, None)
    assert not (dest / "mine.py").exists()
    assert "polars" not in {i.how for i in exact.items}
    assert "not ported yet" in exact.summary()


def test_the_check_rewrites_what_is_wrong(tmp_path: pathlib.Path) -> None:
    store = store_of(tmp_path, PORTS[0])
    dest = store.parent / "port"
    first = _port.write(Polars(), store, dest, "plain", False, None)
    some = [(i.region, i.name, i.how) for i in first.items if i.how == "polars"][:1]
    rounds: list[pathlib.Path] = []

    def check(folder: pathlib.Path) -> list[tuple[str, str, str]]:
        rounds.append(folder)
        # Wrong as polars, then wrong as plan, then right.
        if len(rounds) == 1:
            return some
        if len(rounds) == 2:
            return [(r, n, "plan") for r, n, _ in some]
        return []

    port = _port.write(Polars(), store, dest, "plain", True, check)
    assert len(rounds) == 3
    assert port.replaced == 1
    assert "The project's check ran: 1 gave other values" in port.summary()
    wrong_always = _port.write(Polars(), store, dest, "plain", True, lambda _: [(*some[0][:2], "rest")])
    assert wrong_always.replaced == 1


def test_what_every_column_is_in_polars(tmp_path: pathlib.Path) -> None:
    store = store_of(tmp_path, PORTS[0])
    got = _port.polars_of(Polars(), store)
    listed = got["items"]
    assert isinstance(listed, list)
    items: list[dict[str, object]] = listed  # pyright: ignore[reportUnknownVariableType]
    assert {i["how"] for i in items} <= {"polars", "plan", "rest"}
    assert all((i["code"] == "") == (i["how"] == "rest") for i in items)


def test_folders_that_cannot_be_written(tmp_path: pathlib.Path, monkeypatch: pytest.MonkeyPatch) -> None:
    store = store_of(tmp_path, PORTS[0])
    blocker = tmp_path / "file"
    blocker.write_text("x")
    with pytest.raises(StoreError, match="cannot make"):
        _port.write(Polars(), store, blocker / "port", "plain", False, None)
    files: list[str] = []
    (tmp_path / "dir" / "a").mkdir(parents=True)
    with pytest.raises(StoreError, match="cannot write"):
        _port._put(tmp_path / "dir", files, "a", b"x")
    with pytest.raises(StoreError, match="cannot make"):
        _port._put(blocker, files, "a/b", b"x")
    dest = tmp_path / "port"
    _port.write(Polars(), store, dest, "plain", False, None)

    def refuse(_: object) -> None:
        raise OSError("held")

    monkeypatch.setattr(shutil, "rmtree", refuse)
    with pytest.raises(StoreError, match="cannot replace"):
        _port.write(Polars(), store, dest, "plain", True, None)
    monkeypatch.undo()
    shutil.rmtree(dest)
    monkeypatch.setattr(shutil, "rmtree", refuse)
    with pytest.raises(StoreError, match="anew"):
        _port.write(Polars(), store, dest, "plain", False, lambda _: [("a", "b", "polars")])


def test_a_program_that_is_not_a_program() -> None:
    with pytest.raises(StoreError, match="no line that loads"):
        _port.calc_py("x", [], "t")
    with pytest.raises(StoreError, match="has no check"):
        _port.calc_py('\nwb = xo.load_workbook("w")\n', [], "t")
    with pytest.raises(StoreError, match="gives no results"):
        _port.calc_py('\nwb = xo.load_workbook("w")\n# --- check: every value against the workbook ---\n', [], "t")
    with pytest.raises(StoreError, match="do not end"):
        _port.calc_py(
            '\nwb = xo.load_workbook("w")\n# --- check: every value against the workbook ---\nresults = {', [], "t"
        )
    src = '"""open\nwb = xo.load_workbook("workbook.xlsx")\n# --- check: every value against the workbook ---\nresults = {\n}\n'
    out, _ = _port.calc_py(src, [], "T")
    assert "def calculate(folder" in out and '"""open' in out
    out, _ = _port.calc_py(src.removeprefix('"""open'), [], "T")
    assert out.count('"""') == 4


def test_functions_of_the_moment_are_known_by_name() -> None:
    assert _port.volatile("TODAY()")
    assert _port.volatile("A1+now()")
    assert _port.volatile("ROUND(RAND()*6,0)")
    assert _port.volatile("MYTODAY()+TODAY()")
    assert not _port.volatile("MYTODAY()")
    assert not _port.volatile("X.NOW()")
    assert not _port.volatile("SUM(Sales[amount])")


def test_names_of_files_and_projects() -> None:
    assert _port.file_name("Sales/2024 ") == "Sales_2024.parquet"
    assert _port.file_name("Umsätze-1.a") == "Umsätze-1.a.parquet"
    assert _port.project_name("Sales  Plan!") == "sales-plan"
    assert _port.project_name("2024") == "port-2024"
    assert _port.project_name("!!") == "port-"
    assert _port._workbook_name(pathlib.Path("a.xlsx.store.store")) == "a.xlsx"
    assert _port._workbook_name(pathlib.Path(".store")) == "workbook.xlsx"


def test_the_cells_of_the_sheets() -> None:
    wb = Book(sheets=[SheetInfo(name="S"), SheetInfo(name="T")])
    c = wb.cells
    c.push(0, 0, 0, KIND_NUMBER, 3.0, None, None, 0)
    c.push(0, 0, 1, KIND_NUMBER, 2.5, None, None, 0)
    c.push(0, 0, 2, KIND_NUMBER, 4.0, None, "A1+1", 0)
    c.push(0, 1, 0, KIND_BOOL, 1.0, None, None, 0)
    c.push(0, 1, 1, KIND_TEXT, 0.0, "x", None, 0)
    c.push(0, 1, 2, KIND_ERROR, 0.0, "#N/A", None, 0)
    c.push(0, 1, 3, KIND_BLANK, 0.0, None, None, 0)
    c.push(1, 0, 0, KIND_NUMBER, 5.0, None, None, 0)
    c.float_text[-1] = True
    c.push(1, 0, 1, KIND_TEXT, 0.0, None, "", 0)
    c.push(1, 0, 2, KIND_NUMBER, float("nan"), None, None, 0)
    c.push(5, 0, 0, KIND_NUMBER, 1.0, None, None, 0)
    # (As serde_json writes it: a number that is not finite is null.)
    assert _json.dumps(_port.cells_json(wb)) == (
        '{"S":[[0,0,3],[0,1,2.5],[0,2,"=A1+1"],[1,0,true],[1,1,"x"],[1,2,"#N/A"]],"T":[[0,0,5.0],[0,1,""],[0,2,null]]}'
    )


def test_folders_of_the_data_that_cannot_be_made(tmp_path: pathlib.Path, monkeypatch: pytest.MonkeyPatch) -> None:
    store = store_of(tmp_path, PORTS[0])
    made = pathlib.Path.mkdir

    def mkdir(self: pathlib.Path, *args: object, **kwargs: object) -> None:
        if self.name == "expected":
            raise OSError("no room")
        made(self, *args, **kwargs)  # type: ignore[arg-type]

    monkeypatch.setattr(pathlib.Path, "mkdir", mkdir)
    with pytest.raises(StoreError, match=r"cannot make .*expected"):
        _port.write(Polars(), store, tmp_path / "port", "plain", False, None)


def test_the_check_of_a_port_is_run_as_a_person_runs_it(tmp_path: pathlib.Path) -> None:
    store = store_of(tmp_path, PORTS[0])
    dest = store.parent / "port"
    _port.write(Polars(), store, dest, "plain", False, None)
    (dest / "status.json").write_text("{}")
    assert _port.differing(dest) == []
    (dest / "status.json").write_text("stale")
    (dest / "check.py").write_text(
        "import json\njson.dump({'items': [{'region': 'R', 'name': 'n', 'how': 'polars', 'state': 'differs'},"
        " {'region': 'R', 'name': 'm', 'how': 'plan', 'state': 'same'}, 3]}, open('status.json', 'w'))\n"
    )
    assert _port.differing(dest) == [("R", "n", "polars")]
    (dest / "check.py").write_text("raise SystemExit('broken')\n")
    (dest / "logic.json").write_text(json.dumps({"items": [
        {"region": "R", "name": "a", "how": "polars"}, {"region": "R", "name": "b", "how": "plan"},
        {"region": "R", "name": "c", "how": "rest"},
    ]}))  # fmt: skip
    assert _port.differing(dest) == [("R", "a", "polars"), ("R", "b", "plan")]
    (dest / "logic.json").write_text(json.dumps({"items": "none"}))
    with pytest.raises(StoreError, match="the check of the port does not run: broken"):
        _port.differing(dest)
    (dest / "logic.json").write_text("[]")
    with pytest.raises(StoreError, match="does not run"):
        _port.differing(dest)


def test_a_title_is_text_in_toml() -> None:
    assert _port.toml_text('Budget "2027" C:\\x\n\u2028') == 'Budget \\"2027\\" C:\\\\x\\u000A\\u2028'
