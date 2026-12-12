# The folder of a store, format 1

What other programs may rely on when they read the data of excelinator: a folder of
Parquet files with their logic. `xl-mcp check DIR` says whether a folder is one.

This is a promise for reading. Writing from outside is noticed, not invited: a file
written anew by another program loses its note (see below), and one written into in
place may harm the history kept for undo where the file system keeps no copies of its
own.

## Where the tables are

| Folder | Holds | Tables |
|---|---|---|
| made from a workbook | `model.json`, `workbook.xlsx`, `notes.json`, `data/` | `data/*.parquet` (the workbook's regions, and the tables made from them: analyses) |
| data alone (opened from CSV or Parquet, made in the app, or a workbook's data that went on without it) | the Parquet files themselves | `*.parquet` in the folder |

Read the tables there and only there. Never read the folder recursively: `.undo/`
holds the states kept for undo (up to 200 copies of every file) and is private.

One file is one table (or one group of single values, or one block of cells). Its name
is the table's name with `.parquet`, written as it is (`Orders.parquet`, `Orders
totals.parquet`).

## The note of a file

Every Parquet file carries a note in its file metadata under the key `xlcells`: a JSON
object. A file without it is no table of the store yet (the app takes it in as a change
of its own, "files from outside").

```text
{"version": 1, "region": "Orders", "kind": "table", "sheet": "Sales", "ref": "A2:D6",
 "source": "detected", "date1904": false,
 "columns": [
   {"name": "qty", "dtype": "Int64"},
   {"name": "amount", "dtype": "Float64", "formula": "B3*C3", "logic": "[@qty]*[@price]",
    "plan": 0, "inputs": [...], "first_row": 3, "rows": 4},
   {"name": "rank", "dtype": "Int64", "formula": "...", "why": "why there is no plan"}],
 "plans": [{"nodes": [...], "steps": [...], "outputs": [...], "broadcast": true}]}
```

| Key | Meaning |
|---|---|
| `version` | 1: from a workbook (with `sheet`, `ref`, `source`); 2: data alone |
| `region` | the table's name |
| `kind` | `table`, `block`, `cells` (single values) or `derived` (a table made from others: an analysis) |
| `form` | `"rows"` for single values: the file has a row per value |
| `columns` | each column (of single values: each value) with `name` and `dtype` |
| `columns[].formula`, `logic` | the formula as the workbook has it, and as written with names |
| `columns[].plan`, `inputs` | where the engine has one: the number of a plan in `plans`, and where its inputs are |
| `columns[].why` | where it has none: why (only the workbook calculates it) |
| `columns[].exceptions` | rows that are not as the column is: `row` (from 0), and their own `formula` or a plain value |
| `columns[].each` | a plan for each row, where the column has none as a whole |
| `columns[].format` | the number format of the column as Excel writes it (`#,##0.00 "€"`, `0.0%`, `dd.mm.yyyy`): of a workbook's table the format most of its cells have (a row formatted otherwise is not said); of single values each cell's; of data alone what was given it |
| `columns[].polars` | the column's own type, where it is not one of the nine kinds (`Int16`, `Decimal(10, 2)`, `List(String)`) |
| `columns[].expr` | a column written as an expression of Polars (`pl.col("a").rolling_mean(3)`) |
| `columns[].baked`, `reads`, `seen` | a plan that holds values of the data: what it read, and a mark of the values it was made from |
| `derived` | a table made from others: how (`source`, `join`, `filter`, `group`, `values`, `sort`); its note is of version 2 also beside a workbook, which it does not go into |
| `failed` | of a table made from others: why it could not be made anew (what it is made from is gone); it keeps the rows it had |
| `order` | of a table made from others: the order its columns were put in |
| `columns[].derived`, `cast` | a column a table is made of, and the type it was given (it is cast to it each time) |
| `plans` | the plans the columns name |
| `derived.steps` | a table made from others as a list of steps (`source`, `join`, `filter`, `add`, `select`, `drop`, `rename`, `cast`, `group`, `unnest`, `nest`, `explode`, `implode`, `split`, `unpivot`, `pivot`, `sort`, `unique`, `head`, `concat`); the older keys of `derived` are the same steps in that order. A `join` may name a `relation` |
| `columns[].about` | what the column holds, in words |
| `columns[].align`, `wrap` | how its values stand (`left`, `center`, `right`) and whether they wrap |
| `columns[].check` | what its values must be: `required`, `unique`, `min`, `max` (numbers or dates), `among` (a list), `when` (a formula of the row that is TRUE where it is right) |
| `columns[].rules` | how its cells are marked: `{"kind": "bar" \| "scale" \| "when" \| "top" \| "duplicate", "fill", "color", "bold", …}` |
| `columns[].via` | a column brought over by the relation of that name (its formula looks it up) |
| `about`, `style`, `row_rules` | of the table: what it holds, its look (`banded`), rules that mark whole rows |
| `key` | the columns whose values say which row it is |
| `relations` | `{"name", "columns", "table", "to"}`: the values of `columns` here are those of `to` in `table` |
| `measures` | `{"name", "formula", "format"}`: values of all rows, named (`=SUMME(menge*preis)` or a Polars expression) |

Keys a reader does not know are to be left alone: later versions only add keys
(`docs/FORMAT.md` says which), and never change what a key means.

The nine kinds of `dtype`: `Int64`, `Float64`, `String`, `Boolean`, `Date`, `Datetime`,
`Time`, `Duration`, `Null` (a column without a value yet).

### Single values

A group of single values (`kind` `cells`, `form` `rows`) is a file with a row per value:

| Column | Holds |
|---|---|
| `name` | the value's name (`Tax rate`) |
| `cell` | where it is in the workbook (`B3`), if it is from one |
| `dtype` | its kind |
| `number` | the value of a number (of a truth: 1 or 0, of a date: the serial number) |
| `text` | the value of a text (of a date or time: as text) |

## Beside the tables

| File | Holds | Promise |
|---|---|---|
| `catalog.json` | every table of the folder: `name`, `kind`, `file` (its path in the folder), `columns` (`name`, `dtype`); written whenever the tables or their columns change | read |
| `connect.sql` | the tables as views of DuckDB (`duckdb -init connect.sql` in the folder): each reads its own file; single values as one row with a column for each | read |
| `model.json` | the regions of the workbook, their logic (a store made from a workbook) | read |
| `workbook.xlsx` | the workbook, the form the data goes back into | read |
| `notes.json` | the notes of the workbook's regions once more (for a file that lost its note) | read |
| `arrival.json` | what the first run said of the workbook: values that agree with what Excel stored, those that do not, charts, pivot tables, macros, queries in the file | read |
| `views.json`, `layout.json` | views kept and how the app lays tables out | none |
| `held.json` | columns and cells whose plan did not hold when it last ran (a value it is not right for), with why: they keep their values | none |
| `sources.json` | for each table the file its data came from (path, time, size): a newer file is said | none |
| `.pending` | the workbook is not calculated with the data of now | none |
| `.undo/` | the history: states kept, `.lock`, `.version`, `journal` (a line of JSON for each thing done, only added to), `versions/` (states kept under a name), `own/` (the store as the program left it: what another program writes is told from it) | private |

## Checking a folder

```sh
xl-mcp check DIR
```

says for each table whether its file reads, carries a note of format 1 whose columns
are those of the file, and where it says what is calculated; it ends with `format 1:
yes` or with what is not as promised.
