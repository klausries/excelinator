# Porting stage 6: stores, notes, tables, programs

xlframes stage 6 ports the store of `crates/xl-engine` to `xlframes.store`. The measure is the
Rust engine as the root environment has it (`xlcells`, `xlcells_engine`). A store made by
xlframes opens with xlcells, and the other way round. For the same input, both sides write the
same files: the same `model.json`, `notes.json`, Parquet data and notes, and the same journal
apart from times and users.

## Layout

One Python module per Rust module, under `python/xlframes/store/`, named after it with a leading
underscore:

| Rust (`crates/xl-engine/src/`) | Python (`xlframes/store/`) |
|---|---|
| `plans.rs`, and the notes part of `store.rs` (`notes`, `notes_of`, `note_of`, format helpers) | `_plans.py`, `_notes.py` |
| `store.rs` (everything else) | `_store.py` (split further if it grows past ~1,500 lines: `_undo.py`, `_journal.py`) |
| `tables.rs`, `relations.rs`, `measures.rs`, `query.rs`, `define.rs`, `checks.rs`, `said.rs`, `view.rs`, `refresh.rs`, `marks.rs`, `dtype.rs`, `path.rs` | `_tables.py`, `_relations.py`, … |
| `excel.rs`, `pivots.rs`, `pivot_excel.rs`, `pl_excel.rs` | `_excel.py`, `_pivots.py`, … |
| `codegen.rs`, `pycode.rs`, `port.rs` | `_codegen.py`, `_pycode.py`, `_port.py` |
| `crates/xl-polars` (`Backend` for Polars: reshape, expressions, derive, types, retype) | `_polars.py` |

Functions keep their Rust names, parameters and order, so modules written in parallel fit
together:
- `b: &dyn Backend` becomes `b: Backend` (the Protocol in `_backend.py`, one implementation over Polars).
- `dir: &Path` becomes `dir: pathlib.Path`.
- `Result<T, String>` becomes `T`, raising `StoreError(ValueError)` with Rust's message.

A module that needs another module of this package imports the module, not names from it
(`from . import _plans`, then `_plans.recalculate(...)`), so the modules may import each other.

## What is already there

- `xlframes.regions`: `Region`, `regions`, `regions_like`, `region_frame`, `write_region(s)`,
  `verify`, `unstructured`, `long` (`to_long`, `to_wide`, `merged`, `from_values`), `stack`, `rows`.
  Its `_data.py` has the engine's `Data` as Polars series.
- `xlframes.engine`: `calculate` (`lift::calculate_with`), the IR (`_ir.py`, with `plan_json` matching
  Rust's character for character), the executor over Polars (`_exec.run`), `_translate`/`_lift`.
- `xlframes.xlsx`: `read_book`/`Book` (the Workbook), `update_bytes_report` (update.rs), `compat.Writer`.

Read those modules first and use what fits; do not port them a second time.

## Rules

- Same behaviour as Rust, branch for branch, including messages. A deliberate difference needs a
  comment that says why.
- Files written byte-equal where Rust writes them byte-equal:
  - JSON: `_json.py` writes as serde_json does with `preserve_order` and `float_roundtrip`:
    keys in insertion order (`json!` in the order written), `dumps(v)` = `to_string`,
    `dumps(v, pretty=True)` = `to_string_pretty`. Floats as ryu writes them (`1e+16`, `0.00001`,
    `1e-6`, `1.0`), non-finite as `null`. Use it for every JSON a store writes.
  - Numbers and texts as Rust's `std` writes them: only through `model/_style.py`
    (`rust_display` = `{}`, `rust_debug` = `{:?}`, `rust_exp` = `{:e}`/`{:E}`, `rust_number`)
    and `model/_rust.py` (`debug_str` = `{:?}` of a string). Of two shortest spellings Rust
    takes the one further from zero, Python's `repr` the even one (`0.5 + 2**-17`), so never
    build these from `repr` yourself.
- Depth: a walker of a formula tree goes one Python frame per operator, and a formula Excel
  allows can chain some 2 700. A public entry that walks formulas runs under
  `engine._calc.deep()` (calculation, notes, recalculation, the program); a new one does too.
- Python only, no Rust module: `xlsx/_lost.py` (what a file written anew lacks; the facades
  warn with `LostPartsWarning`); xlcells has the same as `xlcells/openpyxl/_lost.py`.
  - Parquet: Polars writes it on both sides. The note goes into the key-value metadata under
    `xlcells` (`pl.DataFrame.write_parquet(..., metadata=...)`, read back with
    `pl.read_parquet_metadata`).
- Typing: mypy `--strict` and pyright strict. No `Any`. JSON values are `JsonValue` (`_json.py`;
  nested values are `object`, because beartype takes no recursive alias on 3.11). Data objects are Pydantic models (`ConfigDict(strict=True, frozen=True,
  extra="forbid")`) or frozen dataclasses where Pydantic gets in the way of speed. Use ruff ALL
  with the repository's settings.
- Tests: `tests/test_store_*.py`, with 100 % branch coverage of the modules you write, and
  golden data from the Rust side where that is easier (`tests/golden/`, written by a script in
  `tests_rust/`).
- Comparison scripts against Rust: `tests_rust/<thing>_vs_rust.py`, run in the root environment
  (`uv run python bindings/python-pure/tests_rust/...` from the repository root). They run over
  the corpus (`corpus/src-*`, then `corpus/lo-*`) and the test workbooks of
  `bindings/python/tests` and `crates/*/tests`. The aim is 0 differences, with every exception
  named in `KNOWN` with its reason.
- The gate for the package: `sh tools/verify_pure.sh` (or `just verify-pure`) from the repository
  root. Equality over the corpus: `tools/measure.sh pure`; mutation tests of `formula` and `look`:
  `sh tools/mutmut_pure.sh` (at least 90 % killed). Run it before every commit that is meant to stay. Work-in-progress commits on your own
  branch may skip it.
- uv only from the repository root (`uv run --project bindings/python-pure ...` or
  `--directory`). No pandas. No `cargo fmt`. Delete only with literal paths.

## The backend

`_backend.py` holds `Backend`, a Protocol with the methods of the Rust trait
`xl_engine::store::Backend`, in Python:

```python
class Backend(Protocol):
    def executor(self) -> Executor                      # xlframes.engine's Executor (`_exec.run`)
    def write_parquet(self, path: Path, frame: pl.DataFrame, note: str | None) -> None
    def read_parquet(self, path: Path) -> pl.DataFrame  # columns as the engine's kinds (regions._data.canon)
    def read_note(self, path: Path) -> str | None
    def types(self, path: Path) -> list[tuple[str, str]]
    def misfits(self, path: Path, column: str, dtype: str, data: pl.Series) -> list[int]
    def reshape(self, path: Path, spec: str, note: str) -> None
    def kind_of(self, dtype: str) -> str
    def retype(self, path: Path, column: str, dtype: str, note: str) -> None
    def expressions(self, path: Path, columns: list[tuple[str, str]], note: str) -> tuple[bool, str]
    def derive(self, spec: str, sources: list[tuple[str, Path]], path: Path, note: str) -> tuple[bool, str]
    def words(self) -> list[str]
```

`_polars.py` implements it over Polars (`Polars()`), as `crates/xl-polars/src/lib.rs` does, with
`types.rs`, `reshape.rs`, `expr.rs`, `steps.rs` and `builtin.rs` ported where they are needed.
A Rust `Frame` is a `pl.DataFrame` whose columns are the engine's kinds.

Parquet files need not be byte-equal: Python Polars and Rust Polars write different `created_by`
metadata. They must have equal content: the same columns, types, values and note.

## Parts

The stage is built in parts, each with its own files. Where two people (or agents) work in the
same tree at once, each commits only their own files, with explicit `git add`.

| Part | Rust | Python | Comparison |
|---|---|---|---|
| A, notes and plans | `plans.rs`, the notes of `store.rs` | `_notes.py`, `_plans.py` | `tests_rust/notes_vs_rust.py` |
| B, store | `store.rs` (rest), `refresh.rs`, `define.rs`, `said.rs` | `_store.py`, `_refresh.py`, `_define.py`, `_said.py` | `tests_rust/store_vs_rust.py` |
| C, tables | `tables.rs`, `relations.rs`, `measures.rs`, `checks.rs` | `_tables.py`, … | `tests_rust/tables_vs_rust.py` |
| D, backend and views | `xl-polars` (Backend), `view.rs`, `query.rs`, `dtype.rs`, `path.rs` | `_backend.py`, `_polars.py`, `_view.py`, … | `tests_rust/backend_vs_rust.py` |
| E, Excel and programs | `excel.rs`, `pivots.rs`, `pivot_excel.rs`, `pl_excel.rs`, `marks.rs`, `codegen.rs`, `pycode.rs`, `port.rs` | `_excel.py`, …, `_codegen.py`, `_pycode.py`, `_port.py` | `tests_rust/program_vs_rust.py` |

The facade (`xlframes/openpyxl/_backend.py`, `_store.py`) and `xlframes/store/__init__.py` are
wired by whoever integrates the parts. The xlcells tests (`bindings/python/tests/test_openpyxl_store.py`,
`_notes`, `_tables`, `test_port.py`) then run against xlframes through
`tests_rust/facade_tests_vs_xlcells.py`.
