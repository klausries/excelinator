# SPDX-License-Identifier: MIT OR Apache-2.0
"""A store as a Python project on Polars: a *port* of the workbook (`xl_engine::port`).

```text
data/<region>.parquet      the inputs (what is not calculated)
expected/<region>.parquet  what the workbook calculates: the measure of the port
workbook.xlsx              the workbook (the way back; xlcells' engine for the rest)
cells.json                 the cells of the sheets, for formulas that read cells outside regions
logic.json                 the regions, their inputs, every calculated column and cell
port/calc.py               the program: calculate(folder) gives every region as a frame
port/xl.py                 what it needs besides Polars (the files above)
run.py, check.py, tests/   run it, check it against expected/, its tests
README.md, pyproject.toml
```

The program is that of `_codegen.polars_program_of`: every calculated column and cell is ported
as `polars` (readable), `plan` (the engine's translation written out) or `rest` (not yet). The
files are those the Rust side writes, byte for byte (the Parquet files with equal content).
"""

from __future__ import annotations

import math
import shutil
import subprocess
import sys
from collections.abc import Callable, Sequence
from dataclasses import dataclass, field, replace
from importlib import resources
from pathlib import Path

from xlframes.regions import region_frame
from xlframes.regions._find import dtype_name
from xlframes.xlsx import Book
from xlframes.xlsx._cells import KIND_BLANK, KIND_BOOL, KIND_NUMBER

from . import _codegen, _json, _pycode, _store
from ._backend import Backend
from ._query import array, at, obj
from ._said import StoreError

__all__ = [
    "Check", "Port", "PortItem", "cells_json", "differing", "file_name", "polars_of", "project_name", "volatile",
    "write",
]  # fmt: skip


def _template(name: str) -> str:
    """A file of the project as the Rust side includes it (`crates/xl-engine/py/<name>`)."""
    return (resources.files("xlframes.store") / "_port_files" / f"{name}.txt").read_bytes().decode("utf-8")


@dataclass(frozen=True)
class PortItem:
    """How a calculated column or cell is ported."""

    region: str
    name: str
    formula: str
    logic: str | None
    #: `polars`, `plan` or `rest`.
    how: str
    #: Why not `polars`.
    reason: str | None
    #: Its line in `port/calc.py`.
    line: int
    #: Its value depends on the moment or on chance (TODAY, NOW, RAND …): no value to compare it with.
    volatile: bool


def volatile(formula: str) -> bool:
    """Whether a formula calls a function whose value depends on the moment or on chance."""
    upper = "".join(c.upper() if c.isascii() else c for c in formula)
    for f in ("TODAY(", "NOW(", "RAND(", "RANDBETWEEN(", "RANDARRAY("):
        i = upper.find(f)
        while i >= 0:
            before = upper[i - 1] if i else ""
            if i == 0 or not ((before.isascii() and before.isalnum()) or before == "."):
                return True
            i = upper.find(f, i + len(f))
    return False


@dataclass(frozen=True)
class Port:
    """What `write` made."""

    items: list[PortItem]
    regions: int
    #: Columns and cells whose first form gave other values than the workbook (found by running the
    #: project's check) and were written another way.
    replaced: int = 0
    #: The files written, relative to the project's folder.
    files: list[str] = field(default_factory=list[str])

    def summary(self) -> str:
        """How far the port is, in a sentence."""

        def n(how: str) -> int:
            return sum(1 for i in self.items if i.how == how)

        replaced = (
            f" The project's check ran: {self.replaced} gave other values than the workbook at first and are"
            " written another way."
            if self.replaced > 0
            else ""
        )
        return (
            f"{len(self.items)} calculated columns and cells: {n('polars') + n('plan')} worked out by Polars alone"
            f" ({n('polars')} readable, {n('plan')} the engine's translation written out), {n('rest')} not ported"
            f" yet (rest).{replaced}"
        )


def file_name(region: str) -> str:
    """The file of a region in data/ and expected/ (a name every system takes)."""
    safe = "".join(c if c.isalnum() or c in "-_ ." else "_" for c in region)
    return f"{safe.strip()}.parquet"


def toml_text(s: str) -> str:
    """A text inside a basic string of TOML (`"…"`).

    The quote, the backslash and what is no character to show are written as escapes.
    """
    out: list[str] = []
    for c in s:
        if c in '"\\':
            out.append("\\" + c)
        elif _pycode.comment(c) != c:
            out.append(f"\\u{ord(c):04X}")
        else:
            out.append(c)
    return "".join(out)


def project_name(title: str) -> str:
    """The name of the project's package: lower case letters, digits and dashes."""
    s = "".join(c.lower() if c.isascii() and c.isalnum() else "-" for c in title)
    while "--" in s:
        s = s.replace("--", "-")
    s = s.strip("-")
    return f"port-{s}" if not s or s[0].isdigit() else s


def cells_json(wb: Book) -> dict[str, object]:
    """The cells of the sheets as `calc.py` reads cells outside regions.

    (row, column, value), 0-based, a formula as `=...` (as openpyxl gives it).
    """
    sheets: dict[str, list[object]] = {s.name: [] for s in wb.sheets}
    c = wb.cells
    for i in range(len(c)):
        f, kind, num = c.formula[i], c.kind[i], c.num[i]
        value: object
        if f:
            value = f"={f}"
        elif kind == KIND_BLANK:
            continue
        elif kind == KIND_NUMBER:
            whole = math.isfinite(num) and num == math.floor(num) and abs(num) < 1e15 and not c.float_text[i]
            value = int(num) if whole else num
        elif kind == KIND_BOOL:
            value = num != 0.0
        else:
            value = c.text[i] or ""
        s = c.sheet[i]
        if s < len(wb.sheets):
            sheets[wb.sheets[s].name].append([c.row[i], c.col[i], value])
    return dict(sheets)


def calc_py(source: str, items: list[PortItem], title: str) -> tuple[str, list[PortItem]]:
    """The program of `_codegen` as `port/calc.py`.

    Its helpers as they are, its body in a function `calculate(folder)` that gives the regions as
    frames. The lines of the items are those of the new file.
    """
    start = source.find("\nwb = xo.load_workbook(")
    if start < 0:
        raise StoreError("the program has no line that loads the workbook")
    start += 1
    check = source.find("\n# --- check: every value against the workbook ---\n")
    if check < 0:
        raise StoreError("the program has no check")
    results_at = source.find("results = {", check)
    if results_at < 0:
        raise StoreError("the program gives no results")
    results_end = source.find("\n}\n", results_at)
    if results_end < 0:
        raise StoreError("the program's results do not end")
    results_end += 3
    old_head_lines = len(_codegen.lines_of(source[:start]))
    # The helpers, without the program's own docstring; xlcells' names served by port/xl.py.
    head = source[:start]
    if head.startswith('"""'):
        end = head.find('"""\n', 3)
        if end >= 0:
            head = head[end + 4 :].lstrip("\n")
    head = head.replace("import xlcells.openpyxl as xo", "from . import xl as xo")
    out = (
        f'"""{_pycode.doc(title)} as a Polars program (written by xlcells; from here on yours to change).\n\n'
        "`calculate(folder)` reads the inputs of a folder (as data/) and gives every region of the\n"
        "workbook as a frame, with its calculated columns and cells worked out in the order of\n"
        "their dependence. Each is marked with its logic in the workbook; check.py tells whether\n"
        "its values are right. A `rest` (see README.md) is not ported yet: replace its line\n"
        'with Polars code of your own.\n"""\n'
    )
    out += head
    if not out.endswith("\n\n\n"):
        out += "\n" if out.endswith("\n\n") else "\n\n"
    out += 'def calculate(folder=xo.HOME / "data"):\n    """Every region as a frame, from the inputs in `folder`."""\n'
    prefix_lines = len(_codegen.lines_of(out))
    body = source[start:check].replace('wb = xo.load_workbook("workbook.xlsx")', "wb = xo.load_workbook(folder)", 1)

    def indent(text: str) -> str:
        return "".join(("    " + line if line else "") + "\n" for line in _codegen.lines_of(text))

    out += indent(body) + indent(source[results_at:results_end]) + "    return results\n"
    moved = [replace(i, line=max(i.line - old_head_lines, 0) + prefix_lines) for i in items]
    return out, moved


def _put(dest: Path, files: list[str], name: str, content: bytes) -> None:
    """A file of the project, its folder made where it is not there."""
    path = dest / name
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
    except OSError as e:
        raise StoreError(f"cannot make {path.parent}: {e}") from e
    try:
        path.write_bytes(content)
    except OSError as e:
        raise StoreError(f"cannot write {path}: {e}") from e
    files.append(name)


#: Runs the check of a project (its check.py, in Python) and gives the columns and cells whose
#: values differ from the workbook's: (region, name, how they were ported).
Check = Callable[[Path], list[tuple[str, str, str]]]


def write(b: Backend, dir_: Path, dest: Path, accuracy: _codegen.Accuracy, replace_: bool, check: Check | None) -> Port:  # noqa: FBT001, PLR0913, PLR0917 - as Rust
    """Write the port of a store into `dest` (made if it is not there).

    The store is run first. With `check` (where Python can run the project) the project is
    checked as it is written: a readable form whose values are not the workbook's is written as
    the engine's translation, a translation that is not right either is left as `rest`. `dest`
    must be empty unless `replace_`: a port may hold work of its own.
    """
    if dest.exists() and dest.is_dir() and any(dest.iterdir()):
        if not replace_:
            raise StoreError(
                f"{dest} is not empty: a port may hold work of its own; name another folder, or replace it"
            )
        try:
            shutil.rmtree(dest)
        except OSError as e:
            raise StoreError(f"cannot replace {dest}: {e}") from e
    # Run first: the measure is what the workbook calculates, as Excel does, from the data of now.
    _store.run(b, dir_)
    plan_only: list[tuple[str, str]] = []
    engine: list[tuple[str, str]] = []
    port = _write_once(b, dir_, dest, accuracy, engine, plan_only)
    if check is None:
        return port
    for _ in range(3):
        wrong = check(dest)
        if not wrong:
            break
        for region, name, how in wrong:
            key = (region, name)
            if how == "polars" and key not in plan_only:
                plan_only.append(key)
            elif key not in engine:
                engine.append(key)
        try:
            shutil.rmtree(dest)
        except OSError as e:
            raise StoreError(f"cannot write {dest} anew: {e}") from e
        port = _write_once(b, dir_, dest, accuracy, engine, plan_only)
    return replace(port, replaced=len(plan_only) + sum(1 for k in engine if k not in plan_only))


def _items(path: Path) -> list[dict[str, object]]:
    """The items of a JSON file of the project (`logic.json`, `status.json`)."""
    loaded = _json.loads(path.read_text(encoding="utf-8"))
    items = array(at(loaded, "items"))
    return [o for o in (obj(i) for i in items) if o is not None]


def differing(folder: Path) -> list[tuple[str, str, str]]:
    """(region, name, how) of every column and cell of a port whose values are not the workbook's.

    The project's check.py is run with this Python, in its folder, as a person runs it (what
    `xlcells._port_check.differing` does for the Rust side). A program that does not run at all
    counts every item ported as Polars as wrong.
    """
    status = folder / "status.json"
    status.unlink(missing_ok=True)
    done = subprocess.run(
        [sys.executable, "check.py"], check=False, cwd=folder, capture_output=True, text=True, encoding="utf-8",
        timeout=1800,
    )  # fmt: skip

    def triple(i: dict[str, object]) -> tuple[str, str, str]:
        return str(i.get("region")), str(i.get("name")), str(i.get("how"))

    if not status.exists():
        items = _items(folder / "logic.json")
        if not any(i.get("how") == "polars" for i in items):
            raise StoreError("the check of the port does not run: " + (done.stderr or done.stdout)[-1500:])
        return [triple(i) for i in items if i.get("how") in ("polars", "plan")]
    return [triple(i) for i in _items(status) if i.get("state") == "differs"]


def polars_of(b: Backend, dir_: Path) -> dict[str, object]:
    """What every calculated column and cell of a store's workbook is in Polars, without writing a project.

    `region`, `name`, `how` (`polars`: readable, `plan`: the engine's translation written out,
    `rest`: none yet, with the `reason`) and the `code`.
    """
    wb, _ = _store.read_workbook(dir_)
    program = _codegen.polars_program_of(
        wb, _store.regions_of(dir_, wb), "workbook.xlsx", "plain", [], [], b.executor()
    )
    items: list[object] = [
        {
            "region": i.region, "name": i.name, "how": "rest" if i.how == "engine" else i.how, "reason": i.reason,
            "code": "" if i.how == "engine" else code,
        }
        for i, code in zip(program.items, program.codes(), strict=True)
    ]  # fmt: skip
    return {"items": items}


def _workbook_name(dir_: Path) -> str:
    name = dir_.name
    while name.endswith(".store"):
        name = name.removesuffix(".store")
    return name or "workbook.xlsx"


def _write_once(  # noqa: PLR0913, PLR0917 - as Rust's
    b: Backend,
    dir_: Path,
    dest: Path,
    accuracy: _codegen.Accuracy,
    engine: Sequence[tuple[str, str]],
    plan_only: Sequence[tuple[str, str]],
) -> Port:
    """The project, written once (into a folder without it)."""
    wb, data = _store.read_workbook(dir_)
    # (The regions as the store names them: the program speaks of the tables the data has.)
    found = _store.regions_of(dir_, wb)
    program = _codegen.polars_program_of(wb, found, "workbook.xlsx", accuracy, engine, plan_only, b.executor())
    workbook_name = _workbook_name(dir_)
    title = workbook_name.rsplit(".", 1)[0] if "." in workbook_name else workbook_name
    files: list[str] = []
    _put(dest, files, "workbook.xlsx", data)
    # The regions: all of each as expected, its inputs as data.
    regions_json: list[object] = []
    for r in found:
        full = region_frame(wb, r)
        if r.kind == "cells":
            calculated = [c.name for c in r.cells if c.formula is not None]
        else:
            calculated = [c.name for c in r.columns if c.formula is not None]
        inputs = full.select([c for c in full.columns if c not in calculated])
        file = file_name(r.name)
        for folder, frame in (("expected", full), ("data", inputs)):
            where = dest / folder
            try:
                where.mkdir(parents=True, exist_ok=True)
            except OSError as e:
                raise StoreError(f"cannot make {where}: {e}") from e
            b.write_parquet(where / file, frame, None)
            files.append(f"{folder}/{file}")
        regions_json.append({
            "name": r.name, "kind": r.kind, "sheet": wb.sheets[r.area.sheet].name, "ref": r.range(), "file": file,
            "inputs": [{"name": s.name, "dtype": dtype_name(s)} for s in inputs.iter_columns()],
            "calculated": calculated,
        })  # fmt: skip

    def logic_of(region: str, name: str) -> str | None:
        r = next((r for r in found if r.name == region), None)
        if r is None:  # pragma: no cover - the items are of these regions
            return None
        column = next((c for c in r.columns if c.name == name), None)
        if column is not None and column.logic is not None:
            return column.logic
        cell = next((c for c in r.cells if c.name == name), None)
        return None if cell is None else cell.logic

    items = [
        PortItem(
            region=i.region, name=i.name, formula=i.formula, logic=logic_of(i.region, i.name),
            how="rest" if i.how == "engine" else i.how, reason=i.reason, line=i.line, volatile=volatile(i.formula),
        )
        for i in program.items
    ]  # fmt: skip
    calc, items = calc_py(program.source, items, title)
    _put(dest, files, "port/__init__.py",
         b'"""The port: calc.py, the program; xl.py, what it needs besides Polars."""\n')  # fmt: skip
    _put(dest, files, "port/calc.py", calc.encode())
    _put(dest, files, "port/xl.py", _template("xl.py").encode())
    _put(dest, files, "check.py", _template("check.py").encode())
    _put(dest, files, "run.py", _template("run.py").encode())
    _put(dest, files, "tests/test_port.py", _template("test_port.py").encode())
    _put(dest, files, ".gitignore", _template("gitignore").encode())
    item_json: list[object] = [
        {
            "region": i.region, "name": i.name, "formula": i.formula, "logic": i.logic, "how": i.how,
            "reason": i.reason, "line": i.line, "volatile": i.volatile,
        }
        for i in items
    ]  # fmt: skip
    logic: dict[str, object] = {
        "workbook": "workbook.xlsx", "source": workbook_name, "date1904": wb.date1904, "regions": regions_json,
        "items": item_json,
    }  # fmt: skip
    _put(dest, files, "logic.json", _json.dumps(logic, pretty=True).encode())
    _put(dest, files, "cells.json", _json.dumps(cells_json(wb)).encode())
    port = Port(items=items, regions=len(found))
    table = "".join(
        f"| {i.region} | {i.name} | `{(i.logic if i.logic is not None else i.formula).replace('|', chr(92) + '|')}`"
        f" | {i.how} | line {i.line} |\n"
        for i in port.items
    )
    readme = (
        _template("README.md").replace("@TITLE@", title).replace("@WORKBOOK@", workbook_name)
        .replace("@SUMMARY@", port.summary()).replace("@ITEMS@\n", table)
    )  # fmt: skip
    _put(dest, files, "README.md", readme.encode())
    pyproject = (
        _template("pyproject.toml").replace("@NAME@", project_name(title)).replace("@TITLE@", toml_text(title))
        .replace("@WORKBOOK@", toml_text(workbook_name))
    )  # fmt: skip
    _put(dest, files, "pyproject.toml", pyproject.encode())
    return replace(port, files=files)
