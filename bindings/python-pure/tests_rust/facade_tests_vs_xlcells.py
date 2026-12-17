# SPDX-License-Identifier: MIT OR Apache-2.0
"""The test suite of the openpyxl facade of xlcells, run against `xlframes.openpyxl`.

`xlcells.openpyxl` and its submodules are replaced by those of xlframes before the tests are
collected, so every `import xlcells.openpyxl as x` there gets the pure Python facade. Runs in the
root environment, from the root of the repository:

    uv run python bindings/python-pure/tests_rust/facade_tests_vs_xlcells.py [pytest arguments]

Without arguments it runs the facade's tests (`bindings/python/tests/test_openpyxl_*.py`,
`test_polars_facade.py`, `test_pyexcelerator_examples.py`, `test_property.py`) and prints
pytest's summary. The tests are not changed.

In the environment of xlframes (`uv run --directory bindings/python-pure python
tests_rust/facade_tests_vs_xlcells.py`), where xlcells is not installed, a bare `xlcells`
package stands in, every annotation of xlframes is checked at run time with beartype, and the
tests of `xlcells.polars` and `xlcells.pyexcelerator` are left out.

What xlframes does not do (yet) is listed below in `EXCLUDED`, each with its reason; those
tests are marked, not dropped: one waiting for stage 6 is an expected failure that has to raise
`NotImplementedError` (so a test that starts to pass, or fails for another reason, shows up),
the others are skipped with their reason. pytest's summary (`-rxs`) lists them all.
"""

import importlib
import importlib.util
import pathlib
import pkgutil
import sys
import types

import pytest

try:
    import xlcells
    import xlcells.polars  # imports the facade of xlcells for itself before the switch

    PURE = False
except ImportError:
    from beartype.claw import beartype_package

    beartype_package("xlframes")
    sys.setrecursionlimit(5000)
    xlcells = types.ModuleType("xlcells")
    xlcells.__path__ = []  # type: ignore[attr-defined]
    sys.modules["xlcells"] = xlcells
    # The tests of notes and tables ask `xlcells._needs_engine` for any build of the Rust
    # engine before they start; xlframes brings its own, so the stand-in hands that out.
    needs_engine = types.ModuleType("xlcells._needs_engine")
    needs_engine.engine = lambda _what: importlib.import_module("xlframes.engine")  # type: ignore[attr-defined]
    sys.modules["xlcells._needs_engine"] = needs_engine
    PURE = True

import xlframes.openpyxl

ROOT = pathlib.Path(__file__).resolve().parents[3]
TESTS = ROOT / "bindings" / "python" / "tests"
# `test_polars_facade.py` and `test_pyexcelerator_examples.py` are not run: `xlcells.polars` and
# `xlcells.pyexcelerator` take what they need from the Rust extension (and `_to_serial` from
# xlcells' own facade, imported before the switch), so they test xlcells, not xlframes.
DEFAULT = [
    *sorted(str(p) for p in TESTS.glob("test_openpyxl_*.py")),
    str(TESTS / "test_property.py"),
]

STAGE_6 = "stage 6 of xlframes (not built yet): "
XLS = ".xls input: the pure Python reader reads only .xlsx/.xlsm (Excel 97-2003 files need the Rust reader)"
# Tests left out, by file (`file.py`) or test (`file.py::name`, all its parameters), with the reason.
EXCLUDED: dict[str, str] = {
    "test_openpyxl_calculate_and_xls.py::test_xls_values_match_xlrd": XLS,
    "test_openpyxl_calculate_and_xls.py::test_xls_formulas_survive_saving_as_xlsx": XLS,
    "test_openpyxl_notes.py": STAGE_6 + "stores (Parquet files with notes) and regions",
    "test_openpyxl_polars_code.py": STAGE_6 + "Workbook.polars_program, the workbook as Polars code",
    "test_openpyxl_store.py": STAGE_6 + "stores and regions",
    "test_openpyxl_tables.py": STAGE_6 + "stores (tables, versions, journal, relations)",
}
# What only the root environment has: the pure one holds Polars, openpyxl and pydantic, no more.
MISSING = {name: importlib.util.find_spec(name) is None for name in ("lxml", "xlsxwriter", "PIL", "pyarrow")}
NOT_HERE = "the pure environment has no {0} (it runs in the root environment)"
if MISSING["PIL"]:
    EXCLUDED["test_openpyxl_images.py"] = NOT_HERE.format("Pillow, which openpyxl needs to read pictures")
if MISSING["pyarrow"]:
    EXCLUDED["test_openpyxl_frames.py::test_arrow_gets_the_same_table"] = NOT_HERE.format("pyarrow")
# Files that cannot even be imported without a package: left out of the collection.
UNIMPORTABLE = {
    "test_openpyxl_charts.py": "lxml",
    "test_property.py": "xlsxwriter",
    "test_openpyxl_facade.py": "xlsxwriter",  # through test_property
    "test_openpyxl_rich_text.py": "xlsxwriter",  # through test_property
}


class Exclusions:
    """The pytest plugin that marks (and leaves out) what `EXCLUDED` and `UNIMPORTABLE` name."""

    def __init__(self, left_out: list[str]) -> None:
        """`left_out`: the files not collected, with the reason, for the summary."""
        self.left_out = left_out

    def pytest_collection_modifyitems(self, items: list[pytest.Item]) -> None:
        """Mark the tests `EXCLUDED` names: stage 6 as expected failures, the rest as skipped."""
        for item in items:
            file = pathlib.Path(str(item.fspath)).name
            name = getattr(item, "originalname", item.name)
            reason = EXCLUDED.get(f"{file}::{name}", EXCLUDED.get(file))
            if reason is None:
                continue
            if reason.startswith(STAGE_6):
                item.add_marker(pytest.mark.xfail(raises=NotImplementedError, strict=True, reason=reason))
            else:
                item.add_marker(pytest.mark.skip(reason=reason))

    def pytest_terminal_summary(self, terminalreporter: object) -> None:
        """Say which files were not collected, and why."""
        for line in self.left_out:
            terminalreporter.write_line(f"LEFT OUT {line}")  # type: ignore[attr-defined]


def switch() -> None:
    """Put the modules of xlframes.openpyxl where those of xlcells.openpyxl are looked up."""
    for name in [m for m in sys.modules if m == "xlcells.openpyxl" or m.startswith("xlcells.openpyxl.")]:
        del sys.modules[name]
    base = xlframes.openpyxl
    modules = {"": base}
    for info in pkgutil.walk_packages(base.__path__, base.__name__ + "."):
        modules[info.name[len(base.__name__) :]] = importlib.import_module(info.name)
    for suffix, module in modules.items():
        sys.modules["xlcells.openpyxl" + suffix] = module
    xlcells.openpyxl = base  # type: ignore[attr-defined]


def main() -> int:
    switch()
    args = sys.argv[1:]
    files = [a for a in args if ".py" in a]
    options = [a for a in args if ".py" not in a] if files else args or ["-q", "-rxs"]
    left_out = []
    for f in files or DEFAULT:
        package = UNIMPORTABLE.get(pathlib.Path(f.split("::")[0]).name)
        if package is not None and MISSING[package]:
            left_out.append(f"{f}: {NOT_HERE.format(package)}")
    kept = [f for f in files or DEFAULT if not any(line.startswith(f + ": ") for line in left_out)]
    if not kept:
        print(*left_out, sep="\n")
        return 5  # pytest's code for "no tests collected"
    return pytest.main([*kept, *options, "-p", "no:cacheprovider"], plugins=[Exclusions(left_out)])


if __name__ == "__main__":
    raise SystemExit(main())
