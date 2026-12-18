# SPDX-License-Identifier: MIT OR Apache-2.0
"""A workbook as a store (not in openpyxl).

A store is a directory with the data of its regions as Parquet files, a model document, and
the workbook as the form the data returns to.

    store = wb.to_store("orders_store")          # or xo.open_store("orders_store")
    print(store)                                 # the regions, their columns and logic
    orders = store.read("Orders")                # a Polars DataFrame (data/Orders.parquet)
    store.write("Orders", orders.filter(pl.col("qty") > 0))
    store.set_logic("Orders", "amount", "[@qty]*[@price]*(1+Tax_rate)")
    report = store.run()                         # recalculated: Parquet, workbook, model
    wb = store.workbook()                        # the workbook, layout kept

A table is a Parquet file with its columns. A group of single cells (the inputs and
results of a model) is one with a row per cell: ``name``, ``cell``, ``dtype``, ``number``,
``text``. Tables built alike in several sheets are also a *stack*: one table with the
column ``sheet`` in front.

The logic travels with the data: every Parquet file carries a note in its file metadata
(key ``xlcells``, JSON) with the formula of every calculated column and cell and its
translation as a plan over the data; ``recalculate`` works them out again from the files
alone. A plain directory of Parquet files with their notes opens as a store too.

The same class as in xlcells, worked out by `xlframes.store` in Python instead of Rust: a
store made by either opens with the other.
"""

from __future__ import annotations

import json
import os
from collections.abc import Iterable, Mapping, Sequence
from typing import TYPE_CHECKING, Protocol, runtime_checkable

import polars as pl
from typing_extensions import override

from xlframes.openpyxl import _backend, _frames

if TYPE_CHECKING:
    from xlframes.openpyxl._workbook import Workbook

__all__ = ["Store", "read_note", "recalculate", "to_store"]


def __getattr__(name: str) -> object:
    # `Workbook` for the annotation of `Store.workbook` at run time (beartype): the module of
    # workbooks imports this one, so it is looked up when it is asked for.
    if name == "Workbook":
        from xlframes.openpyxl._workbook import Workbook  # noqa: PLC0415

        return Workbook
    raise AttributeError(name)


#: A path as the facade takes it.
PathLike = str | os.PathLike[str]
#: A dict read from JSON.
Json = dict[str, object]
#: What `recalculate` returns: done, kept, from_kept.
Report = dict[str, list[tuple[str, ...]]]
#: What `run` returns.
RunResult = dict[str, object]


@runtime_checkable
class Writable(Protocol):
    """A workbook of the facade, as far as this module needs it."""

    def to_bytes(self) -> bytes:
        """The xlsx file."""
        ...


def _dict(value: object) -> Json:
    if not isinstance(value, dict):
        msg = f"not a JSON object: {value!r}"
        raise TypeError(msg)
    mapped: dict[object, object] = value  # pyright: ignore[reportUnknownVariableType]
    out: Json = {str(k): v for k, v in mapped.items()}
    return out


def _list(value: object) -> list[object]:
    if value is None:
        return []
    if not isinstance(value, list):
        msg = f"not a JSON list: {value!r}"
        raise TypeError(msg)
    out: list[object] = value  # pyright: ignore[reportUnknownVariableType]
    return out


def _load(path: str) -> object:
    with open(path, encoding="utf-8") as f:  # noqa: PTH123 - the facade keeps os.path
        loaded: object = json.load(f)
    return loaded


def _run(result: _backend.RunReport) -> RunResult:
    cells, computed, not_computed, regions, changed = result
    return {"formula_cells": cells, "computed": computed, "not_computed": dict(not_computed),
            "regions": dict(regions), "logic_changed": [tuple(c) for c in changed]}  # fmt: skip


def _report(result: _backend.Recalculated) -> Report:
    done, kept, from_kept = result
    return {"done": [tuple(x) for x in done], "kept": [tuple(x) for x in kept],
            "from_kept": [tuple(x) for x in from_kept]}  # fmt: skip


def _pairs(value: Mapping[str, str] | str | Iterable[str] | None, second: str | None) -> list[tuple[str, str]]:
    """Pairs of a mapping, or of names with `second` (or with themselves)."""
    if isinstance(value, Mapping):
        mapped: Mapping[str, str] = value  # pyright: ignore[reportUnknownVariableType]
        return [(str(k), str(v)) for k, v in mapped.items()]
    return [(c, c if second is None else second) for c in _names(value)]


def _names(value: str | Iterable[str] | None) -> list[str]:
    return [value] if isinstance(value, str) else list(value or [])


class Store:
    """A store made by `Workbook.to_store`."""

    def __init__(self, path: PathLike) -> None:
        """Open the store in the directory `path`."""
        self.path = os.fspath(path)
        plain = os.path.isdir(self.path) and any(n.endswith(".parquet") for n in os.listdir(self.path))  # noqa: PTH112, PTH208
        if not os.path.exists(os.path.join(self.path, "model.json")) and not plain:  # noqa: PTH110, PTH118
            msg = (f"{self.path} is not a store (no model.json) and holds no Parquet files; "
                   "make a store with Workbook.to_store(path)")  # fmt: skip
            raise FileNotFoundError(msg)
        self._seen: int | None = None
        self.reload()

    def reload(self) -> Store:
        """Take the store as it is now.

        A change through this object is refused if the store changed elsewhere since it was last read here.
        """
        self._seen = _backend.store_version(self.path)
        return self

    def _file(self, name: str) -> str:
        return os.path.join(self.path, name)  # noqa: PTH118

    @property
    def arrival(self) -> Json | None:
        """What the first run said of the workbook the store was opened from, or None before it."""
        path = self._file("arrival.json")
        return _dict(_load(path)) if os.path.exists(path) else None  # noqa: PTH110

    @property
    def version(self) -> int:
        """How often the store has changed (a change, an undo and a redo each count one)."""
        return _backend.store_version(self.path)

    def _did(self) -> None:
        self._seen = _backend.store_version(self.path)

    @property
    def model(self) -> Json:
        """The model document (``model.json``) as a dict."""
        return _dict(_load(self._file("model.json")))

    def save_model(self, model: Mapping[str, object]) -> None:
        """Write a changed model document; ``run`` carries its logic into the workbook."""
        path = self._file("model.json")
        with open(path + ".new~", "w", encoding="utf-8") as f:  # noqa: PTH123
            json.dump(model, f, indent=2, ensure_ascii=False)
        os.replace(path + ".new~", path)  # noqa: PTH105

    @property
    def regions(self) -> dict[str, Json]:
        """The regions by name, each a dict of the model (kind, sheet, ref, columns or cells)."""
        found = [_dict(r) for r in _list(self.model.get("regions"))]
        return {str(r["name"]): r for r in found}

    @property
    def stacks(self) -> dict[str, Json]:
        """The stacks by name: tables of several sheets that are built alike."""
        found = [_dict(s) for s in _list(self.model.get("stacks"))]
        return {str(s["name"]): s for s in found}

    def add_sheet(self, like: str, name: str) -> list[str]:
        """Add a sheet as a copy of the sheet `like`; the names of the new sheet's regions."""
        out = _backend.store_add_sheet(self.path, like, name, self._seen)
        self._did()
        return out

    def define_table(self, sheet: str, range: str, name: str, header: bool = True) -> list[tuple[str, int]]:
        """Make the range of a sheet a table named `name` (Excel's »Tabelle erstellen»)."""
        out = _backend.store_define_table(self.path, sheet, range, name, header, self._seen)
        self._did()
        return out

    def read(self, region: str) -> pl.DataFrame:
        """A region's or a stack's data as a Polars DataFrame."""
        self._did()
        return _frames.as_polars(_backend.store_read(self.path, region))

    def cell(self, region: str, row: int, column: str) -> object:
        """The value of one cell of a table as Polars holds it."""
        value: object = self.read(region)[column][row]
        columns = [_dict(c) for c in _list(self.tables[region].get("columns"))]
        dtype = next((str(c.get("polars") or "") for c in columns if c["name"] == column), "")
        if isinstance(value, str) and dtype.startswith(("List(", "Array(", "Struct(")):
            loaded: object = json.loads(value)
            return loaded
        return value

    def values(self, region: str) -> dict[str, object]:
        """The single cells of a region by name."""
        row = _frames.as_polars(_backend.store_read_wide(self.path, region))
        if row.height != 1:
            msg = f"{region!r} is a table of {row.height} rows, not single cells: use read"
            raise ValueError(msg)
        return {name: row[name][0] for name in row.columns}

    def write(self, region: str, frame: pl.DataFrame) -> Store:
        """Replace a region's data."""
        _backend.store_write(self.path, region, frame, self._seen)
        self._did()
        return self

    def patch(
        self,
        region: str,
        set: Sequence[Mapping[str, object]] | None = None,
        delete: Sequence[int] | None = None,
        insert: Sequence[Mapping[str, object]] | None = None,
        at: int | None = None,
    ) -> Store:
        """Change some rows of a region without writing it whole."""
        patch: dict[str, object] = {"set": list(set or []), "delete": list(delete or [])}
        if insert:
            patch["insert"] = {"rows": list(insert), **({} if at is None else {"at": at})}
        _backend.store_patch(self.path, region, json.dumps(patch, default=str), self._seen)
        self._did()
        return self

    def rename(self, region: str, name: str) -> Store:
        """Give a region another name."""
        _backend.store_rename_region(self.path, region, name, self._seen)
        self._did()
        return self

    def undo(self) -> str | None:
        """Take back the last change kept; what was undone, or None."""
        out = _backend.store_undo(self.path, self._seen)
        self._did()
        return out

    def refresh(
        self, path: PathLike, how: str = "replace", key: str | Iterable[str] | None = None, values: bool = False
    ) -> object:
        """Take the data of a file built like the store's into its tables."""
        report = _backend.store_refresh(self.path, os.fspath(path), how, _names(key), values, True, self._seen)  # noqa: FBT003
        self._did()
        loaded: object = json.loads(report)
        return loaded

    def refresh_preview(
        self, path: PathLike, how: str = "replace", key: str | Iterable[str] | None = None, values: bool = False
    ) -> object:
        """What ``refresh`` would do, without doing it."""
        report = _backend.store_refresh(self.path, os.fspath(path), how, _names(key), values, False, self._seen)  # noqa: FBT003
        loaded: object = json.loads(report)
        return loaded

    def journal(self, most: int = 200) -> list[Json]:
        """What was done to the store, the last first."""
        return [_dict(e) for e in _list(json.loads(_backend.store_journal(self.path, most)))]

    def versions(self) -> list[Json]:
        """The versions kept under a name (``mark``), the last first."""
        return [_dict(e) for e in _list(json.loads(_backend.store_versions(self.path)))]

    def mark(self, name: str) -> None:
        """Keep the store as it is under `name`, to come back to with ``restore``."""
        _backend.store_mark(self.path, name)

    def restore(self, name: str) -> None:
        """Bring back the version `name` in place of what the store holds."""
        _backend.store_restore(self.path, name, self._seen)
        self._did()

    def to_excel(self, path: PathLike, table: str | None = None) -> list[tuple[str, ...]]:
        """Write the tables as an Excel file of their own; where it has values for formulas."""
        data, values = _backend.store_to_excel(self.path, table)
        with open(path, "wb") as f:  # noqa: PTH123
            f.write(bytes(data))
        return [tuple(str(x) for x in _list(v)) for v in _list(json.loads(values))]

    @property
    def tables(self) -> dict[str, Json]:
        """The tables as the notes of the Parquet files describe them."""
        self._did()
        found = [_dict(t) for t in _list(json.loads(_backend.store_tables(self.path)))]
        return {str(t["name"]): t for t in found}

    def set_cells(self, sheet: str, cells: Mapping[str, object]) -> RunResult:
        """Type into cells of the store's workbook and run the store."""
        typed = json.dumps([[sheet, at, value] for at, value in cells.items()], default=str)
        result = _backend.store_set_cells(self.path, typed, self._seen)
        self._did()
        return _run(result)

    def set_values(self, region: str, values: Mapping[str, object] | None = None, **more: object) -> Store:
        """Set single cells of a region by name."""
        given = dict(values or {}, **more)
        return self.write(region, pl.DataFrame({name: [value] for name, value in given.items()}, strict=False))

    def set_logic(self, region: str, name: str, logic: str | None) -> Store:
        """Give a column or cell its logic (structured form); None makes it plain data again."""
        if region in self.stacks:
            for member in _list(self.stacks[region].get("members")):
                self.set_logic(str(_dict(member)["region"]), name, logic)
            return self
        regions = self.regions
        if region not in regions:
            msg = f"no region named {region!r}; the regions are {list(regions)}"
            raise KeyError(msg)
        items = [_dict(i) for i in _list(regions[region].get("columns") or regions[region].get("cells"))]
        if not any(item["name"] == name for item in items):
            msg = f"{region!r} has no column or cell {name!r}; it has {[i['name'] for i in items]}"
            raise KeyError(msg)
        _backend.store_set_logic(self.path, region, name, None if logic is None else logic.lstrip("="), self._seen)
        self._did()
        return self

    def run(self) -> RunResult:
        """Bring the store up to date: data and logic into the workbook, calculated, written anew."""
        result = _backend.store_run(self.path, self._seen)
        self._did()
        return _run(result)

    def recalculate(self) -> Report:
        """Calculate the calculated columns and cells again from the notes alone."""
        result = _backend.store_recalculate(self.path, self._seen)
        self._did()
        return _report(result)

    # Data alone, without the workbook: the Parquet files with their notes are the document.

    def _tables(self, op: str, **args: object) -> Report:
        given = {k: v for k, v in args.items() if v is not None}
        result = _backend.store_change(self.path, op, json.dumps(given), self._seen)
        self._did()
        return _report(result)

    def detach(self) -> Report:
        """Let the data go on without its workbook."""
        return self._tables("detach")

    def set_formula(self, table: str, column: str, formula: object) -> Report:
        """Give a column of a table, or a single value, a formula (data alone)."""
        return self._tables("set_formula", table=table, column=column,
                            formula=None if formula is None else str(formula).lstrip("="))  # fmt: skip

    def new_table(self, name: str, columns: Mapping[str, str] | Iterable[str]) -> None:
        """A new table with one empty row (data alone)."""
        typed = _pairs(columns, "String")
        self._tables("new_table", name=name, columns=[{"name": n, "dtype": t} for n, t in typed])

    def add_column(self, table: str, column: str, dtype: str = "Float64") -> None:
        """A new, empty column of data in a table (data alone)."""
        self._tables("add_column", table=table, column=column, dtype=dtype)

    def set_format(self, table: str, column: str, format: str | None = None) -> Report:
        """How the numbers of a column are shown, as Excel writes a number format."""
        return self._tables("set_format", table=table, column=column, format=format)

    def reshape(self, table: str, op: str, **spec: object) -> Report:
        """Build a table of data anew from itself (unnest, nest, explode, implode, split, unpivot, pivot)."""
        return self._tables("reshape", table=table, spec={"op": op, **spec})

    def set_measure(self, table: str, name: str, formula: str | None = None, format: str | None = None) -> Report:
        """A measure of a table: a value of all its rows, named."""
        return self._tables("set_measure", table=table, name=name, formula=formula, format=format)

    def set_key(self, table: str, columns: Iterable[str]) -> Report:
        """The key of a table: its columns whose values say which row it is."""
        return self._tables("set_key", table=table, columns=list(columns))

    def set_relation(self, table: str, columns: str | Iterable[str], other: str, to: str | Iterable[str] | None = None,
                     name: str | None = None) -> Report:  # fmt: skip
        """A relation of ``table`` to ``other``."""
        relation: dict[str, object] = {"columns": _names(columns), "table": other}
        if to is not None:
            relation["to"] = _names(to)
        if name is not None:
            relation["name"] = name
        return self._tables("set_relation", table=table, relation=relation)

    def drop_relation(self, table: str, name: str) -> Report:
        """Takes a relation of a table away."""
        return self._tables("drop_relation", table=table, name=name)

    def lookup_column(self, table: str, relation: str, column: str, name: str | None = None) -> Report:
        """A column of the table at the other end of a relation beside the rows."""
        return self._tables("lookup_column", table=table, relation=relation, column=column, name=name)

    def relations_proposed(self, table: str) -> list[Json]:
        """Relations that could be: a column whose values are all in the key of another table."""
        tables = self.tables
        mine = self.read(table)
        had = {c for r in _list(tables[table].get("relations")) for c in _list(_dict(r)["columns"])}
        out: list[Json] = []
        for other, t in tables.items():
            if other == table or t.get("kind") in {"cells", "derived"} or t.get("derived"):
                continue
            theirs = self.read(other)
            key = [str(k) for k in _list(t.get("key"))]
            unique = [
                c for c in theirs.columns if theirs[c].null_count() == 0 and theirs[c].n_unique() == theirs.height
            ]
            keys = key if len(key) == 1 else unique
            for k in keys:
                values = set(theirs[k].drop_nulls().to_list())
                for c in mine.columns:
                    present = mine[c].drop_nulls()
                    if c in had or mine[c].dtype != theirs[k].dtype or mine[c].dtype.is_float() or present.len() == 0:
                        continue
                    if set(present.to_list()) <= values and not (c == k and tables[table].get("key") == [k]):
                        out.append({"name": other.lower(), "columns": [c], "table": other, "to": [k]})
        return out

    def set_column(self, table: str, column: str, **props: object) -> Report:
        """What a column says beside its data: about, align, wrap, check, rules."""
        return self._tables("set_column", table=table, column=column, set=props)

    def set_table(self, table: str, **props: object) -> Report:
        """What a table says beside its data: about, style, row_rules."""
        return self._tables("set_table", table=table, set=props)

    def set_type(self, table: str, column: str, dtype: str, force: bool = False) -> Report:
        """Give a column of data another type (data alone)."""
        return self._tables("set_type", table=table, column=column, dtype=dtype, force=force or None)

    def adopt(self) -> None:
        """Take Parquet files of the store that other programs put there as tables."""
        self._tables("adopt")

    def rename_column(self, table: str, column: str, to: str) -> Report:
        """Another name for a column (data alone)."""
        return self._tables("rename_column", table=table, column=column, to=to)

    def drop_column(self, table: str, column: str) -> None:
        """Take a column out of a table (data alone)."""
        self._tables("drop_column", table=table, column=column)

    def move_column(self, table: str, column: str, at: int) -> None:
        """Put a column where the column number `at` of its table is now (from 0)."""
        self._tables("move_column", table=table, column=column, at=at)

    def rename_table(self, table: str, to: str) -> Report:
        """Another name for a table (data alone)."""
        return self._tables("rename_table", table=table, to=to)

    def derive(
        self,
        name: str,
        source: str | None = None,
        *,
        join: str | None = None,
        on: str | Iterable[str] | Mapping[str, str] | None = None,
        filter: object = None,
        group: str | Iterable[str] | None = None,
        values: Mapping[str, object] | None = None,
        sort: str | Iterable[str | tuple[str, str]] | None = None,
        every: Mapping[str, str] | None = None,
        chart: Mapping[str, object] | None = None,
        steps: Iterable[object] | None = None,
    ) -> Report:
        """A table made from other tables, which follows them (an analysis)."""
        if steps is not None:
            given: dict[str, object] = {"steps": list(steps), **({"chart": dict(chart)} if chart else {})}
            return self._tables("derive", table=name, spec=given)
        spec: dict[str, object] = {"source": source}
        if join is not None:
            pairs = _pairs(on, None)
            spec["join"] = {"table": join, "on": [list(p) for p in pairs]}
        if filter is not None:
            spec["filter"] = str(filter)
        if group is not None:
            spec["group"] = _names(group)
        if values:
            spec["values"] = [_value(value, how) for value, how in values.items()]
        if every:
            spec["every"] = dict(every)
        if chart:
            spec["chart"] = dict(chart)
        if sort is not None:
            spec["sort"] = [_sort(c) for c in ([sort] if isinstance(sort, str) else sort)]
        return self._tables("derive", table=name, spec=spec)

    def drop_table(self, table: str) -> None:
        """Take a table away (data alone)."""
        self._tables("drop_table", table=table)

    def to_port(self, path: PathLike, accuracy: str = "auto", replace: bool = False) -> dict[str, object]:
        """The store as a Python project on Polars in the folder `path`."""
        if accuracy not in {"auto", "plain", "exact"}:
            msg = f"accuracy is 'auto', 'plain' or 'exact', not {accuracy!r}"
            raise ValueError(msg)
        items, summary = _backend.store_port(self.path, os.fspath(path), accuracy == "exact", replace,
                                             accuracy == "auto")  # fmt: skip
        keys = ("region", "name", "formula", "logic", "how", "reason", "line")
        return {"summary": summary, "items": [dict(zip(keys, i, strict=True)) for i in items]}

    @property
    def notes(self) -> dict[str, object]:
        """The notes of the regions' Parquet files, by region."""
        out: dict[str, object] = {}
        for r in self.regions.values():
            note = read_note(self._file(str(r["data"])))
            if note is None:
                # Written anew by a tool that dropped it: the store has it once more.
                note = _dict(_load(self._file("notes.json"))).get(str(r["data"]))
            out[str(r["name"])] = note
        return out

    def workbook(self) -> Workbook:
        """The store's workbook through the openpyxl facade."""
        from xlframes.openpyxl._load import load_workbook  # noqa: PLC0415 - the facade imports this module

        return load_workbook(self._file("workbook.xlsx"))

    @override
    def __repr__(self) -> str:
        """The regions, their columns and logic."""
        lines = [f"<Store {self.path}>"]
        for r in self.regions.values():
            lines.append(f"  {r['name']} ({r['kind']} {r['sheet']}!{r['ref']})")
            for i in _list(r.get("columns") or r.get("cells")):
                item = _dict(i)
                logic = "  =" + str(item["logic"]) if "logic" in item else ""
                lines.append(f"    {item['name']}: {item['dtype']}{logic}")
        for s in self.stacks.values():
            sheets = ", ".join(str(_dict(m)["sheet"]) for m in _list(s.get("members")))
            lines.append(f"  {s['name']} (stack of {sheets})")
        return "\n".join(lines)


_HOWS = ("sum", "mean", "median", "min", "max", "count", "n_unique", "first", "last")


def _value(value: str, how: object) -> dict[str, object]:
    if isinstance(how, tuple):
        parts: tuple[object, ...] = how  # pyright: ignore[reportUnknownVariableType]
        return {"name": value, "how": parts[0], "column": parts[1]}
    if how in _HOWS:
        return {"name": value, "how": how, "column": value}
    return {"name": value, "expr": str(how)}


def _sort(c: str | tuple[str, str]) -> dict[str, object]:
    if isinstance(c, str):
        return {"column": c, "desc": False}
    return {"column": c[0], "desc": str(c[1]).lower().startswith("desc")}


def to_store(workbook: Writable, path: PathLike) -> Store:
    """Make a store of the workbook in the directory `path`."""
    _backend.store_create(os.fspath(path), workbook.to_bytes())
    return Store(path)


def read_note(path: PathLike) -> object:
    """The note a Parquet file carries: a dict, or None."""
    text = _backend.read_note(os.fspath(path))
    if text is None:
        return None
    loaded: object = json.loads(text)
    return loaded


def recalculate(paths: Iterable[PathLike]) -> Report:
    """Calculate Parquet files again from the notes they carry; they are written anew, with their notes."""
    return _report(_backend.recalculate_files([os.fspath(p) for p in paths]))
