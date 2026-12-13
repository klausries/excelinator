"""A workbook as a store (not in openpyxl): a directory with the data of its regions as
Parquet files, a model document, and the workbook as the form the data returns to.

    store = wb.to_store("orders_store")          # or xo.open_store("orders_store")
    print(store)                                 # the regions, their columns and logic
    orders = store.read("Orders")                # a Polars DataFrame (data/Orders.parquet)
    store.write("Orders", orders.filter(pl.col("qty") > 0))
    store.set_logic("Orders", "amount", "[@qty]*[@price]*(1+Tax_rate)")
    report = store.run()                         # recalculated: Parquet, workbook, model
    wb = store.workbook()                        # the workbook, layout kept

A table is a Parquet file with its columns. A group of single cells (the inputs and
results of a model) is one with a row per cell: ``name``, ``cell``, ``dtype``, ``number``,
``text``.

    store.read("Model")                          # the rows
    store.values("Model")["Tax rate"]            # the cells by name: 0.19
    store.set_values("Model", {"Tax rate": 0.07})
    store.write("Model", pl.DataFrame({"name": ["Tax rate"], "number": [0.07]}))   # the same

Tables built alike in several sheets (a sheet per month, say) are also a *stack*: one
table with the column ``sheet`` in front. A stack is read and written by its name.

    store.stacks                                 # {"Months": {"sheets": [...], ...}}
    months = store.read("Months")                # all sheets, one below the other
    store.write("Months", months.filter(...))    # every sheet's rows go to its table
    store.add_sheet("Jan", "Apr")                # one more sheet, a copy of Jan

Rows are changed in place, and a change can be taken back; the workbook stays built
as it was when a table gets more or fewer rows (what lies below it moves with them).

    store.patch("Orders", set=[{"row": 0, "column": "qty", "value": 5}], delete=[3])
    store.patch("Orders", insert=[{"item": "new", "qty": 1}])
    store.undo()                                 # the change before is back
    store.rename("Sheet1_3", "Positions")        # a name that says what it is
    store.set_cells("Sales", {"D4": "=B4*100"})  # typed into the workbook, and run
    store.tables["Orders"]["columns"]            # logic, and what needs the workbook

A plain directory of Parquet files with their notes (no workbook) opens as a store too:
``read``, ``write``, ``patch``, ``recalculate`` and ``tables`` work on it.

The Parquet files are the database; ``run`` makes the workbook and the calculated
columns follow them. Everything is worked out in Rust.

The logic travels with the data: every Parquet file carries a note in its file metadata
(key ``xlcells``, JSON) that says which region it is and, for every calculated column and
cell, its formula and the formula engine's translation of it as a plan over the data.

    report = store.recalculate()                 # the calculated columns again, from the
                                                 # files alone: no workbook is involved
    report["kept"]                               # what has no plan and kept its values
    store.notes["Orders"]                        # the note of a region

Files outside a store work the same, as long as they carry their notes:

    xo.recalculate(["Orders.parquet", "Model.parquet"])
    note = xo.read_note("Orders.parquet")        # a dict, or None
    df.write_parquet(path, metadata={xo.NOTE_KEY: json.dumps(note)})   # keep it on writing
"""
import json
import os

from .._needs_engine import engine
from . import _frames


class Store:
    def __init__(self, path):
        self.path = str(path)
        plain = os.path.isdir(self.path) and any(n.endswith(".parquet") for n in os.listdir(self.path))
        if not os.path.exists(os.path.join(self.path, "model.json")) and not plain:
            raise FileNotFoundError("{0} is not a store (no model.json) and holds no Parquet files; make a store with Workbook.to_store(path)".format(self.path))
        self.reload()

    def reload(self):
        """Take the store as it is now. A change through this object is refused if the
        store changed elsewhere since it was last read here (by the app, an agent, another
        program): what the change means (a row by its number, say) may be something else
        by now. Read again (``read``, ``tables``) or call ``reload``, then change."""
        self._seen = engine("A store").store_version(self.path)
        return self

    @property
    def arrival(self):
        """What the first run said of the workbook the store was opened from (a dict, or
        None before it): ``same`` and ``different`` values against what Excel stored in
        the file, ``first_different`` (cell, excel, here), ``not_compared``, and what the
        file holds that is not shown in the data: ``charts``, ``pivots``, ``macros``,
        ``queries``, ``functions`` not calculated (why, cells)."""
        path = os.path.join(self.path, "arrival.json")
        if not os.path.exists(path):
            return None
        with open(path, encoding="utf-8") as f:
            return json.load(f)

    @property
    def version(self):
        """How often the store has changed (a change, an undo and a redo each count one)."""
        return engine("A store").store_version(self.path)

    def _did(self, result=None):
        self._seen = engine("A store").store_version(self.path)
        return result

    @property
    def model(self):
        """The model document (``model.json``) as a dict."""
        with open(os.path.join(self.path, "model.json"), encoding="utf-8") as f:
            return json.load(f)

    def save_model(self, model):
        """Write a changed model document; ``run`` carries its logic into the workbook.
        (Written beside, then put in place: the states kept for ``undo`` keep theirs.)"""
        path = os.path.join(self.path, "model.json")
        with open(path + ".new~", "w", encoding="utf-8") as f:
            json.dump(model, f, indent=2, ensure_ascii=False)
        os.replace(path + ".new~", path)

    @property
    def regions(self):
        """The regions by name, each a dict of the model (kind, sheet, ref, columns or cells)."""
        return {r["name"]: r for r in self.model["regions"]}

    @property
    def stacks(self):
        """The stacks by name: tables of several sheets that are built alike. Each is a
        dict with ``columns``, ``members`` (sheet and region of every table) and
        ``differs`` (columns whose logic is not the same in every sheet). ``read``,
        ``write`` and ``set_logic`` take a stack's name as they take a region's."""
        return {s["name"]: s for s in self.model.get("stacks", [])}

    def add_sheet(self, like, name):
        """Add a sheet to the store's workbook as a copy of the sheet `like` (layout,
        formulas, and its data, to be replaced): one more sheet of a stack. Returns the
        names of the new sheet's regions. Excel tables, pictures and charts of the
        sheet are not copied."""
        return self._did(engine("A store").store_add_sheet(self.path, like, name, self._seen))

    def define_table(self, sheet, range, name, header=True):
        """Make the range ``range`` of the sheet ``sheet`` a table named ``name``, as
        Excel's »Tabelle erstellen« (Ctrl+T) does: an Excel table over it in the store's
        workbook, and the regions found anew (the range wins over what was found there
        before; the other regions keep their names; analyses are worked out anew). With
        ``header=False`` the range has no header row and the columns are named Spalte1,
        Spalte2, … A table of that name is given the range anew. The store is run before
        and after. Returns the regions with their rows."""
        return self._did(engine("A store").store_define_table(self.path, sheet, range, name, header, self._seen))

    def read(self, region):
        """A region's or a stack's data as a Polars DataFrame. A table or block has its
        columns; a stack those of its tables with ``sheet`` in front. A
        group of single cells has a row per cell: ``name``, ``cell`` (the address),
        ``dtype``, ``number`` (the value of a number; of a boolean 1 or 0) and ``text``
        (the value of a text; a date or time as text). ``values`` gives single cells as
        a dict."""
        self._did()
        return _frames.as_polars(engine("A store").store_read(self.path, region))

    def cell(self, region, row, column):
        """The value of one cell of a table as Polars holds it: a list as a list, a
        struct as a dict (see ``patch`` for changing it inside)."""
        value = self.read(region)[column][row]
        dtype = next((c.get("polars") or "" for c in self.tables[region]["columns"] if c["name"] == column), "")
        if isinstance(value, str) and dtype.startswith(("List(", "Array(", "Struct(")):
            return json.loads(value)
        return value

    def values(self, region):
        """The single cells of a region by name: a dict of numbers, texts, booleans,
        dates and times (``None`` for a cell without a value)."""
        row = _frames.as_polars(engine("A store").store_read_wide(self.path, region))
        if row.height != 1:
            raise ValueError("{0!r} is a table of {1} rows, not single cells: use read".format(region, row.height))
        return {name: row[name][0] for name in row.columns}

    def write(self, region, frame):
        """Replace a region's data. A stack: the rows of every sheet named in ``sheet``
        go to that sheet's table (a sheet without rows in the frame stays as it is). A
        table: all its rows; calculated columns need not be
        given, ``run`` works them out. Single cells: the rows given, by ``name``, with
        their ``number`` or ``text`` (the other cells keep their value); one row with a
        column per cell is taken as well."""
        engine("A store").store_write(self.path, region, frame, self._seen)
        return self._did(self)

    def patch(self, region, set=None, delete=None, insert=None, at=None):
        """Change some rows of a region without writing it whole: `set` is a list of
        ``{"row": 0, "column": "qty", "value": 5}`` (rows counted from 0; single cells:
        ``{"name": "Tax rate", "value": 0.07}``), `delete` a list of rows, `insert` a list
        of rows as dicts (before the row `at`, else at the end). The state before is kept
        (``undo``). ``recalculate`` or ``run`` works the calculated columns out again.

        A value of a list or struct is changed inside at a path:
        ``{"row": 0, "column": "order", "path": "lines[1].qty", "value": 3}``; with
        ``"insert": k`` (and ``value``) an element goes into the list at the path before
        its element k, with ``"remove": k`` one goes, with ``"move": [i, j]`` one moves.
        The column keeps its type: what is no value of it there is refused."""
        patch = {"set": set or [], "delete": delete or []}
        if insert:
            patch["insert"] = {"rows": insert, **({} if at is None else {"at": at})}
        engine("A store").store_patch(self.path, region, json.dumps(patch, default=str), self._seen)
        return self._did(self)

    def rename(self, region, name):
        """Give a region another name (found regions are often named after their sheet with
        a number). Its data and the logic that names it follow; the store is run, the
        workbook itself is not changed. The state before is kept (``undo``)."""
        engine("A store").store_rename_region(self.path, region, name, self._seen)
        return self._did(self)

    def undo(self):
        """Take back the last change kept (``patch``, ``set_cells``): data, model and
        workbook are as before it. Returns what was undone, or ``None``."""
        return self._did(engine("A store").store_undo(self.path, self._seen))

    def refresh(self, path, how="replace", key=None, values=False):
        """Take the data of a file built like the store's (next month's Excel file, a CSV as
        Excel writes it, a Parquet file, or a folder of such files) into its tables; what
        the store has become (formulas, names, types) stays. `how`: ``"replace"`` (the
        table's rows are the file's), ``"append"`` (added below) or ``"upsert"`` (matched by
        the columns of `key`: rows found replaced where they are, new ones added below, the
        rest stays). `values`: single values too, by their names. A column that does not
        fit raises ValueError and nothing is taken. Returns what it did, by table."""
        keys = [key] if isinstance(key, str) else list(key or [])
        report = engine("A store").store_refresh(self.path, os.fspath(path), how, keys, values, True, self._seen)
        self._did()
        return json.loads(report)

    def refresh_preview(self, path, how="replace", key=None, values=False):
        """What ``refresh`` would do, without doing it: by table rows before and after,
        ``new``, ``changed``, ``same``, ``here`` (only in the store), ``lost`` (values that
        would be empty for their type)."""
        keys = [key] if isinstance(key, str) else list(key or [])
        return json.loads(engine("A store").store_refresh(self.path, os.fspath(path), how, keys, values, False, self._seen))

    def journal(self, most=200):
        """What was done to the store, the last first: each a dict with ``version``,
        ``at`` (seconds since 1970), ``by``, ``what`` and ``kind`` (``change``, ``undo``,
        ``redo``, ``restore``, ``outside``). Undo does not take lines out."""
        return json.loads(engine("A store").store_journal(self.path, most))

    def versions(self):
        """The versions kept under a name (``mark``), the last first: ``name``, ``at``, ``by``."""
        return json.loads(engine("A store").store_versions(self.path))

    def mark(self, name):
        """Keep the store as it is under `name`, to come back to with ``restore``. Versions
        are not steps of undo and stay when old steps go."""
        engine("A store").store_mark(self.path, name)

    def restore(self, name):
        """Bring back the version `name` in place of what the store holds: a change like
        any other, which ``undo`` takes back; the version stays."""
        self._did(engine("A store").store_restore(self.path, name, self._seen))

    def to_excel(self, path, table=None):
        """Write the tables as an Excel file of their own, for someone who has only Excel
        (all of them; `table`: one): a sheet with an Excel table for each table, single
        values as rows of name and value, formulas where Excel can have them. Returns
        where the file has values for formulas of the store: ``[(table, column, why)]``
        (a column written in Polars, a table made otherwise from others, rows of their
        own; ``"*"`` for a whole table). A PivotTable of a table in the file has its values
        as formulas over that table (SUMIFS, COUNTIFS, SUMPRODUCT for a measure), so they
        follow its data in Excel. A store with its workbook gives that back with ``save``."""
        data, values = engine("A store").store_to_excel(self.path, table)
        with open(path, "wb") as f:
            f.write(bytes(data))
        return [tuple(v) for v in json.loads(values)]

    @property
    def tables(self):
        """The tables as the notes of the Parquet files describe them (also of a plain
        directory of such files): for each its columns with ``dtype`` and, if calculated,
        ``logic``, what it ``reads``, and ``state``: ``calculated`` (worked out from the
        data alone) or ``kept`` (only the workbook can; ``why`` says why)."""
        self._did()
        return {t["name"]: t for t in json.loads(engine("A store").store_tables(self.path))}

    def set_cells(self, sheet, cells):
        """Type into cells of the store's workbook, ``{"B7": 5, "D4": "=B4*2"}``, and run
        the store: data, model and workbook agree afterwards. Returns what ``run`` does."""
        result = engine("A store").store_set_cells(self.path, json.dumps([[sheet, at, value] for at, value in cells.items()], default=str), self._seen)
        self._did()
        cells_, computed, not_computed, regions, changed = result
        return {"formula_cells": cells_, "computed": computed, "not_computed": dict(not_computed), "regions": dict(regions), "logic_changed": [tuple(c) for c in changed]}

    def set_values(self, region, values=None, **more):
        """Set single cells of a region by name:
        ``store.set_values("Model", {"Tax rate": 0.07})``. The other cells keep their
        value."""
        import polars as pl
        values = dict(values or {}, **more)
        return self.write(region, pl.DataFrame({name: [value] for name, value in values.items()}, strict=False))

    def set_logic(self, region, name, logic):
        """Give a column or cell its logic: a formula in the structured form
        (``[@qty]*[@price]``, ``SUM(Orders[amount])``, names of single cells); ``None``
        makes it plain data again. Takes effect with ``run``."""
        if region in self.stacks:
            for member in self.stacks[region]["members"]:
                self.set_logic(member["region"], name, logic)
            return self
        regions = self.regions
        if region not in regions:
            raise KeyError("no region named {0!r}; the regions are {1}".format(region, list(regions)))
        items = regions[region].get("columns") or regions[region].get("cells") or []
        if not any(item["name"] == name for item in items):
            raise KeyError("{0!r} has no column or cell {1!r}; it has {2}".format(region, name, [i["name"] for i in items]))
        engine("A store").store_set_logic(self.path, region, name, None if logic is None else logic.lstrip("="), self._seen)
        return self._did(self)

    def run(self):
        """Bring the store up to date: the data of the Parquet files and the logic of the
        model go into the workbook, every formula is calculated, and Parquet files,
        workbook and model are written anew. Returns a dict: formula_cells, computed,
        not_computed (reason -> cells), regions (name -> rows), logic_changed."""
        cells, computed, not_computed, regions, changed = self._did(engine("A store").store_run(self.path, self._seen))
        return {"formula_cells": cells, "computed": computed, "not_computed": dict(not_computed), "regions": dict(regions), "logic_changed": [tuple(c) for c in changed]}

    def recalculate(self):
        """Calculate the calculated columns and cells again from the notes of the Parquet
        files alone, in the order of what reads what, with Polars: the workbook is not
        involved (``run`` brings it in line afterwards). Returns a dict:

        * ``done``: (region, name) calculated again;
        * ``kept``: (region, name, formula, why) left with the values they had, because
          the engine has no plan for them or the plan does not hold for the data any more;
        * ``from_kept``: (region, name, what) calculated again, but from something kept.
        """
        return _report(self._did(engine("A store").store_recalculate(self.path, self._seen)))

    # Data alone, without the workbook: the Parquet files with their notes are the document.

    def _tables(self, op, **args):
        return _report(self._did(engine("A store").store_change(self.path, op, json.dumps({k: v for k, v in args.items() if v is not None}), self._seen)))

    def detach(self):
        """Let the data go on without its workbook: the workbook leaves the store, and
        every calculated column and cell keeps its formula written with names
        (``[@qty]*[@price]*Factor``), translated anew for the data alone. From then on
        tables and columns can be made, named anew and taken away, and ``set_formula``
        takes formulas by names. What has no translation keeps its values (``kept`` of
        the result says why). Returns what ``recalculate`` returns."""
        return self._tables("detach")

    def set_formula(self, table, column, formula):
        """Give a column of a table, or a single value, a formula (data alone, see
        ``detach``); a column the table does not have yet is added. The formula is
        written as in Excel with names for what it reads: ``qty*price`` (columns of the
        own row), ``SUMIF(Orders[region], region, Orders[amount])`` (whole columns of a
        table), the names of single values; or as an expression of Polars, which begins
        with ``pl.``: ``pl.col("revenue").rolling_mean(3).over("region")``. ``None`` makes
        it data again (it keeps its values). All that is calculated is calculated anew; returns what
        ``recalculate`` returns."""
        return self._tables("set_formula", table=table, column=column, formula=None if formula is None else str(formula).lstrip("="))

    def new_table(self, name, columns):
        """A new table with one empty row (data alone): `columns` maps names to types
        (any type of Polars as Polars names it: ``Int64``, ``Float32``, ``Decimal(10, 2)``,
        ``Date``, ``Datetime(us)``, ``Categorical``, ``List(Int64)``, …), or lists names (text)."""
        typed = columns.items() if isinstance(columns, dict) else [(c, "String") for c in columns]
        self._tables("new_table", name=name, columns=[{"name": n, "dtype": t} for n, t in typed])

    def add_column(self, table, column, dtype="Float64"):
        """A new, empty column of data in a table (data alone)."""
        self._tables("add_column", table=table, column=column, dtype=dtype)

    def set_format(self, table, column, format=None):
        """How the numbers of a column are shown (data alone, or an analysis; of single
        values: of the cell named `column`), as Excel writes a number format:
        ``'#,##0.00 "€"'``, ``"0.0%"``, ``"dd.mm.yyyy"``; None as their type says. The data
        stays as it is; ``to_excel`` writes the format. ``tables`` names it as ``format``."""
        return self._tables("set_format", table=table, column=column, format=format)

    def reshape(self, table, op, **spec):
        """Build a table of data anew from itself (as Power Query's transforms do):
        ``reshape("T", "unnest", column="adresse")`` (a struct into a column per field),
        ``"nest", columns=[...], into="adresse"``, ``"explode", column="posten"`` (a row
        per element of a list; with ``unnest=True`` a list of structs also into a column
        per field, in one step), ``"implode", by=["nr"]`` (every other column a list per
        key), ``"split", column="tags", sep=",", into="list"`` or ``into="columns"``,
        ``"unpivot", on=[...], variable="monat", value="wert"``,
        ``"pivot", on="monat", values="wert"``. Refused while a column it takes away is
        calculated or read by a formula. Returns what ``recalculate`` returns."""
        return self._tables("reshape", table=table, spec={"op": op, **spec})

    def set_measure(self, table, name, formula=None, format=None):
        """A measure of a table: a value of all its rows, named (``=SUMME(menge*preis)``,
        ``=AVERAGE(preis)`` or a Polars expression that gives one value). A group of a
        query takes it as a value (``{"measure": name}``), a formula of the table by its
        name. Without ``formula`` it goes."""
        return self._tables("set_measure", table=table, name=name, formula=formula, format=format)

    def set_key(self, table, columns):
        """The key of a table: its columns whose values say which row it is (``[]``: none)."""
        return self._tables("set_key", table=table, columns=list(columns))

    def set_relation(self, table, columns, other, to=None, name=None):
        """A relation of ``table`` to ``other``: the values of ``columns`` here are those of
        ``to`` there (its key where ``to`` is not given). A query joins by it by name
        (``{"op": "join", "relation": name}``); rows whose values are nowhere there are
        said as broken."""
        relation = {"columns": [columns] if isinstance(columns, str) else list(columns), "table": other}
        if to is not None:
            relation["to"] = [to] if isinstance(to, str) else list(to)
        if name is not None:
            relation["name"] = name
        return self._tables("set_relation", table=table, relation=relation)

    def drop_relation(self, table, name):
        """Takes a relation of a table away."""
        return self._tables("drop_relation", table=table, name=name)

    def lookup_column(self, table, relation, column, name=None):
        """A column of the table at the other end of a relation beside the rows: a formula
        that looks it up (INDEX/MATCH)."""
        return self._tables("lookup_column", table=table, relation=relation, column=column, name=name)

    def relations_proposed(self, table):
        """Relations that could be: a column whose values are all in the key (or in a
        column of unique values) of another table, of the same type."""
        tables = self.tables
        mine = self.read(table)
        had = {c for r in tables[table].get("relations") or [] for c in r["columns"]}
        out = []
        for other, t in tables.items():
            if other == table or t.get("kind") in ("cells", "derived") or t.get("derived"):
                continue
            theirs = self.read(other)
            keys = t.get("key") if len(t.get("key") or []) == 1 else [c for c in theirs.columns if theirs[c].null_count() == 0 and theirs[c].n_unique() == theirs.height]
            for key in keys:
                values = set(theirs[key].drop_nulls().to_list())
                for c in mine.columns:
                    present = mine[c].drop_nulls()
                    if c in had or mine[c].dtype != theirs[key].dtype or mine[c].dtype.is_float() or present.len() == 0:
                        continue
                    if set(present.to_list()) <= values and not (c == key and tables[table].get("key") == [key]):
                        out.append({"name": other.lower(), "columns": [c], "table": other, "to": [key]})
        return out

    def set_column(self, table, column, **props):
        """What a column says beside its data: ``about`` (what it holds, in words),
        ``align`` (``left``, ``center``, ``right``), ``wrap``, ``check`` (what its values
        must be) and ``rules`` (how its cells are marked). ``None`` takes one away."""
        return self._tables("set_column", table=table, column=column, set=props)

    def set_table(self, table, **props):
        """What a table says beside its data: ``about``, ``style``
        (``{"header": True, "banded": True}``) and ``row_rules``. ``None`` takes one away."""
        return self._tables("set_table", table=table, set=props)

    def set_type(self, table, column, dtype, force=False):
        """Give a column of data another type (data alone): any type of Polars, written
        as Polars names it (``Int32``, ``Decimal(10, 2)``, ``Datetime(us, Europe/Berlin)``,
        ``List(String)``, ``Categorical``); its values are cast, and what is no value of
        the type raises ValueError. With ``force=True`` those values become empty first.
        Returns what ``recalculate`` returns."""
        return self._tables("set_type", table=table, column=column, dtype=dtype, force=force or None)

    def adopt(self):
        """Take Parquet files of the store that other programs put there as tables."""
        self._tables("adopt")

    def rename_column(self, table, column, to):
        """Another name for a column (data alone): the formulas that name it are written
        with the new one. Returns what ``recalculate`` returns."""
        return self._tables("rename_column", table=table, column=column, to=to)

    def drop_column(self, table, column):
        """Take a column out of a table (data alone); not while a formula names it."""
        self._tables("drop_column", table=table, column=column)

    def move_column(self, table, column, at):
        """Put a column where the column number `at` of its table is now (from 0)."""
        self._tables("move_column", table=table, column=column, at=at)

    def rename_table(self, table, to):
        """Another name for a table (data alone): its file has it, and the formulas that
        name the table are written with it. Returns what ``recalculate`` returns."""
        return self._tables("rename_table", table=table, to=to)

    def derive(self, name, source=None, *, join=None, on=None, filter=None, group=None, values=None, sort=None, every=None, chart=None, steps=None):
        """A table made from other tables, which follows them (an analysis: in data alone,
        or beside the workbook's tables, which it follows after every run): the rows of
        `source`; with `join` (another table) and `on` (``{"own column": "its column"}``,
        or a name both have), beside each row the columns of the first row there with the
        same values; of these the rows for which `filter` holds (an expression of
        Polars: ``'pl.col("qty") > 2'``); with `group` (columns), one row for each
        combination of their values, with `values` of its rows: ``{"amount": "sum",
        "n": "count", "price": ("mean", "unit_price"), "top": 'pl.col("amount").max()'}``
        (name: how to take the column of that name; or how and of which column; or an
        expression of Polars); `values` without `group`: one row, of all rows; in the order of `sort` (``["region", ("amount",
        "desc")]``). `every` groups a column of dates by month or year (``{"date":
        "month"}``); `chart` is how the app draws the table (``{"kind": "bar", "x":
        "region", "y": "amount"}``; kinds bar, line, spread). Called again with the same
        name, the table is made that other way.
        Its rows cannot be changed themselves; it can have calculated columns of its own
        (``set_formula``). Returns what ``recalculate`` returns.

        Or as a list of steps, as Power Query's »Angewendete Schritte«: ``steps=[{"op":
        "source", "table": "Orders"}, {"op": "filter", "when": 'pl.col("qty") > 2'},
        {"op": "group", "by": ["region"], "values": [{"name": "n", "how": "count"}]}]``;
        the steps are source, join, filter, add, select, drop, rename, cast, group,
        unnest, nest, explode, implode, split, unpivot, pivot, sort, unique, head, concat."""
        if steps is not None:
            spec = {"steps": list(steps), **({"chart": dict(chart)} if chart else {})}
            return self._tables("derive", table=name, spec=spec)
        hows = ("sum", "mean", "median", "min", "max", "count", "n_unique", "first", "last")
        spec = {"source": source}
        if join is not None:
            pairs = on.items() if isinstance(on, dict) else [(c, c) for c in ([on] if isinstance(on, str) else on or [])]
            spec["join"] = {"table": join, "on": [list(p) for p in pairs]}
        if filter is not None:
            spec["filter"] = str(filter)
        if group is not None:
            spec["group"] = [group] if isinstance(group, str) else list(group)
        if values:
            made = []
            for value, how in (values or {}).items():
                if isinstance(how, tuple):
                    made.append({"name": value, "how": how[0], "column": how[1]})
                elif how in hows:
                    made.append({"name": value, "how": how, "column": value})
                else:
                    made.append({"name": value, "expr": str(how)})
            spec["values"] = made
        if every:
            spec["every"] = dict(every)
        if chart:
            spec["chart"] = dict(chart)
        if sort is not None:
            spec["sort"] = [{"column": c, "desc": False} if isinstance(c, str) else {"column": c[0], "desc": str(c[1]).lower().startswith("desc")} for c in ([sort] if isinstance(sort, str) else sort)]
        return self._tables("derive", table=name, spec=spec)

    def drop_table(self, table):
        """Take a table away (data alone); not while a formula of another table names it."""
        self._tables("drop_table", table=table)

    def to_port(self, path, accuracy="auto", replace=False):
        """The store as a Python project on Polars (a port of the workbook) in the folder
        `path`: its inputs, what the workbook calculates from them, the program
        (port/calc.py), run.py, check.py and tests (see the project's README.md).
        `accuracy`: ``auto`` (readable Polars where it gives the workbook's values, the
        engine's translation where it does not: the project's check.py is run to find
        out), ``plain`` (readable Polars wherever there is a translation, unchecked) or
        ``exact`` (the engine's translation everywhere). A folder that is not empty is
        only replaced with `replace`. Returns how every calculated column and cell is
        ported: a dict with ``items`` (region, name, formula, logic, how, reason, line)
        and ``summary``."""
        if accuracy not in ("auto", "plain", "exact"):
            raise ValueError("accuracy is 'auto', 'plain' or 'exact', not {0!r}".format(accuracy))
        items, summary = engine("A port").store_port(self.path, os.fspath(path), accuracy == "exact", replace, accuracy == "auto")
        keys = ("region", "name", "formula", "logic", "how", "reason", "line")
        return {"summary": summary, "items": [dict(zip(keys, i)) for i in items]}

    @property
    def notes(self):
        """The notes of the regions' Parquet files, by region."""
        out = {}
        for r in self.model["regions"]:
            note = read_note(os.path.join(self.path, r["data"]))
            if note is None:
                # Written anew by a tool that dropped it: the store has it once more.
                with open(os.path.join(self.path, "notes.json"), encoding="utf-8") as f:
                    note = json.load(f).get(r["data"])
            out[r["name"]] = note
        return out

    def workbook(self):
        """The store's workbook through the openpyxl facade."""
        from . import load_workbook
        return load_workbook(os.path.join(self.path, "workbook.xlsx"))

    def __repr__(self):
        lines = ["<Store {0}>".format(self.path)]
        for r in self.model["regions"]:
            lines.append("  {0} ({1} {2}!{3})".format(r["name"], r["kind"], r["sheet"], r["ref"]))
            for item in r.get("columns") or r.get("cells") or []:
                lines.append("    {0}: {1}{2}".format(item["name"], item["dtype"], "  =" + item["logic"] if "logic" in item else ""))
        for s in self.model.get("stacks", []):
            lines.append("  {0} (stack of {1})".format(s["name"], ", ".join(m["sheet"] for m in s["members"])))
        return "\n".join(lines)


def to_store(workbook, path):
    engine("A store").store_create(str(path), workbook.to_bytes())
    return Store(path)


def _report(result):
    done, kept, from_kept = result
    return {"done": [tuple(x) for x in done], "kept": [tuple(x) for x in kept], "from_kept": [tuple(x) for x in from_kept]}


def read_note(path):
    """The note a Parquet file carries (see the module): a dict, or ``None``."""
    text = engine("A note").read_note(str(path))
    return None if text is None else json.loads(text)


def recalculate(paths):
    """Calculate Parquet files again from the notes they carry (see ``Store.recalculate``);
    `paths` are the files of all regions the calculations read. The files are written
    anew, with their notes."""
    return _report(engine("A recalculation").recalculate_files([str(p) for p in paths]))
