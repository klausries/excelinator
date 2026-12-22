//! The tools an agent calls, with answers written for it.

use crate::Config;
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use crate::engine::store;

pub(crate) const INSTRUCTIONS: &str = "Excel workbooks as stores of tables and logic. Start with open_workbook (an .xlsx or .xls file, by its path, or by its name where list_workbooks is offered); it makes a store and lists the regions found: tables (columns under a header), cells (single named cells: inputs and results of a model) and blocks (grids). describe with a region shows its columns or cells, their types and, for calculated ones, their logic; rows of a column that are not as the column is (a formula of their own, or a plain value in a calculated column) are listed below it and stay as they are. Tables that are built alike in several sheets (a sheet per month, say) are also listed as a stack: read_region and write_region with the stack's name take them as one table with a column `sheet` in front, set_logic sets a column in all of them, add_sheet makes one more sheet. read_region gives the data as rows (single cells: a row per cell with name and value); write_region replaces it, append_rows adds rows to a table, set_value sets one single cell. The logic of a calculated column or cell is a formula: [@qty] is a column of the same row, Orders[amount] a whole column of a table, and a single cell is written by its name with _ for spaces and signs (the cell `Tax rate` is Tax_rate) or by its address (Model!$B$1); change it with set_logic. read_range shows any cells of a sheet by address. change_rows changes some rows of a table (set, delete, insert) and works the calculated columns out again from the data alone; recalculate does that for the whole store, without the workbook. After changing data or logic call run: every formula is calculated exactly as Excel does (but for what run names: volatile functions such as TODAY keep the value the file had, add-in functions too), and data, model and workbook agree again; the workbook stays built as it was (what lies below a table moves with its rows, sums over it follow). undo takes the last change back; save_version keeps the store under a name, restore_version brings it back (itself a change undo can take back). detach lets the data go on without its workbook, for an application that is to live on the Parquet files alone: from then on formulas are written by names and calculated at once (set_logic; no run), and tables and columns are made, named anew and taken away (new_table, add_column, rename_column, move_column, drop_column, rename_table, drop_table); the way back to the old workbook ends there. Tables made from other tables (derive_table: filtered, joined, grouped: an analysis, like a pivot table) need no detach: they stand beside the workbook's tables, follow them after every run, and are changed like data alone (their own calculated columns, names, order, types); they do not go into the workbook. Data alone is a database to edit: change_rows changes values inside lists and structs at a `path`; reshape_table builds a table anew (struct into columns, list into rows, split, unpivot, pivot); derive_table takes `steps` (Power Query's applied steps); set_column sets a column's checks (data validation), rules (conditional formatting), alignment and description; set_relation sets keys and relations, lookup_column brings a column over a relation; set_measure sets measures (values of all rows, by name, in groups and formulas). rename_region gives a region a name that says what it is. verify lists cells whose data differs from the workbook (changes not yet run). export_workbook gives the workbook back, built as the original was (data without a workbook, or one table, it writes as a workbook of its own, with Excel tables and formulas where Excel can have them); export_region writes one region as CSV or as its Parquet file. export_port ports the workbook to Python: a project on Polars that runs without xlcells and is checked against the workbook, with what is not ported yet named (`rest`); read port_guide before porting, and finish the port as it says. polars_code gives the program alone (it needs the xlcells package). show_app shows a store to the person as an app inside the conversation (tables, logic, sheets, to look at and to change), where the host can show apps.";

pub(crate) fn tools(remote: bool) -> J {
    let store = json!({ "type": "string", "description": "The store, as returned by open_workbook." });
    let region = json!({ "type": "string", "description": "The name of a region (see describe)." });
    let (file, out) = if remote {
        ("Name of a workbook in the workspace (see list_workbooks).", "Name for the workbook file in the workspace, e.g. result.xlsx. The answer gives the link to download it.")
    } else {
        ("Path of the Excel file.", "Path to write the .xlsx file to.")
    };
    let mut all = json!([
        { "name": "list_workbooks", "description": "The Excel files that can be opened, and which of them have a store already.",
          "inputSchema": { "type": "object", "properties": {} } },
        { "name": "open_workbook", "description": "Open an Excel file (.xlsx, .xlsm, .xls) into a store and list its regions (an existing store of the file is replaced); or a CSV or Parquet file as a table of its own store; or a folder of Parquet files as a database (files without a note are taken in), listed with its tables. The store of a folder of data is the folder itself.",
          "inputSchema": { "type": "object", "properties": { "path": { "type": "string", "description": file } }, "required": ["path"] } },
        { "name": "describe", "description": "Without `region`: the regions of a store (name, kind: table, cells or block, sheet and range, number of columns or cells and how many are calculated). With `region`: every column or cell of it with its data type (`no value`: empty, not calculated yet or an error) and, if calculated, its logic; `offset` and `limit` (default 200) page through a long region.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "offset": { "type": "integer" }, "limit": { "type": "integer" } }, "required": ["store"] } },
        { "name": "read_region", "description": "Rows of a region as JSON objects. A `cells` region gives one row per cell: `name`, `cell` (its address) and `value`. Dates and times are text. `offset` and `limit` (default 100) page through rows; `columns` picks fields of a table (a table with more than 60 gives the first 60 unless told which), or cells of a `cells` region by name. A table can be read in part: `filter` is a list of {column, op, value} that must all hold (op: =, !=, <, <=, >, >=, contains, empty, not empty, in with a list of values, null for rows without one), `search` a text some column of the row contains, `sort` a list of {column, desc}; with any of these the answer has a list `index` beside `rows`: the number of each row in the table (what change_rows takes).",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "offset": { "type": "integer" }, "limit": { "type": "integer" }, "columns": { "type": "array", "items": { "type": "string" } }, "filter": { "type": "array", "items": { "type": "object" } }, "search": { "type": "string" }, "sort": { "type": "array", "items": { "type": "object" } } }, "required": ["store", "region"] } },
        { "name": "change_rows", "description": "Change some rows of a table without writing it whole: `set` values ([{row, column, value}], rows counted from 0), `delete` rows ([row, …]), `insert` rows ({at, rows: [{column: value}]}; before row `at`, at the end without it). All row numbers are those of the table as it is before the call (describe names a row of its own by its cell in the sheet as of the last run: the row below the header is row 0). A value of a list or struct (JSON in its cell) is changed inside at a `path` (`posten[1].menge`, `adresse.ort`): {row, column, path, value}; {row, column, path, insert: k, value} puts an element into the list at the path before its element k; {row, column, path, remove: k} takes one out; {row, column, path, move: [from, to]} moves one. The column keeps its type: what is no value of it there is refused. Single cells are set by name: set [{name, value}]. Afterwards the calculated columns and cells are worked out again from the data alone (`then`: recalculate, the default; run: by the workbook, exactly as Excel does; nothing). `pending` in the answer says that the workbook has not followed yet: run or export_workbook brings it in line. A row with a plain value in a calculated column keeps it.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "set": { "type": "array", "items": { "type": "object" } }, "delete": { "type": "array", "items": { "type": "integer" } }, "insert": { "type": "object" }, "then": { "type": "string", "enum": ["recalculate", "run", "nothing"] } }, "required": ["store", "region"] } },
        { "name": "write_region", "description": "Replace the data of a region with the given rows (JSON objects by column name). A table: all its rows, not a part; it may get more or fewer rows; calculated columns need not be given. A `cells` region: rows as read_region gives them ({\"name\": …, \"value\": …}), or one row with a field per cell; cells not given keep their value. Call run afterwards.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "rows": { "type": "array", "items": { "type": "object" } } }, "required": ["store", "region", "rows"] } },
        { "name": "append_rows", "description": "Add rows to the end of a table (JSON objects by column name; calculated columns need not be given). Call run afterwards.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "rows": { "type": "array", "items": { "type": "object" } } }, "required": ["store", "region", "rows"] } },
        { "name": "set_value", "description": "Set the value of one single cell of a `cells` region (an input such as a rate). Call run afterwards.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string", "description": "The cell's name as describe shows it." }, "value": { "description": "A number, text, true/false or null." } }, "required": ["store", "region", "name", "value"] } },
        { "name": "define_table", "description": "Make a range of a sheet a table, as Excel's Create Table (Ctrl+T) does: an Excel table over it is written into the workbook, and the regions are found anew (the range given wins: what it covers of a region found before is no part of that one any more; the other regions keep their names; analyses are worked out anew). A table of that name is given the range anew. Use it where the regions found are not the tables meant. The store is run before and after.",
          "inputSchema": { "type": "object", "properties": { "store": store, "sheet": { "type": "string", "description": "The sheet the range is on." }, "range": { "type": "string", "description": "The range, header row included, e.g. A1:D20." }, "header": { "type": "boolean", "description": "Whether the first row of the range is its header (default true); without one the columns are named Spalte1, Spalte2, …" }, "name": { "type": "string", "description": "The name of the table: letters, digits and _, beginning with a letter or _." } }, "required": ["store", "sheet", "range", "name"] } },
        { "name": "add_sheet", "description": "Add a sheet to the workbook as a copy of an existing one (layout, formulas and data; the data are then replaced with write_region). For one more sheet of a stack, e.g. a new month. Call run afterwards.",
          "inputSchema": { "type": "object", "properties": { "store": store, "like": { "type": "string", "description": "The sheet to copy." }, "name": { "type": "string", "description": "The name of the new sheet." } }, "required": ["store", "like", "name"] } },
        { "name": "set_logic", "description": "Set the logic of a column or cell: a formula, e.g. [@qty]*[@price] (columns of the same row), SUM(Orders[amount]) (a whole column of a table), Tax_rate*2 (the single cell `Tax rate`: names are written with _ for spaces and signs), Model!$B$1 (any cell by address). The formula is checked at once. Omit `logic` to turn a calculated column or cell into plain data. Call run afterwards. In data without a workbook (after detach) a column of the own row may be written by its bare name (qty*price), and the formula is calculated at once: no run.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string", "description": "The column or cell." }, "logic": { "type": "string" } }, "required": ["store", "region", "name"] } },
        { "name": "detach", "description": "Let the data of a store go on without its workbook: the workbook leaves, the Parquet files with their notes are the document from then on. Every calculated column and cell keeps its formula, written with names; what has no translation keeps its values (`kept` says why). Afterwards set_logic takes formulas by names and calculates at once, and tables and columns can be made, named anew and taken away (new_table, add_column, rename_column, move_column, drop_column, rename_table, drop_table), and tables are made from other tables (derive_table: filtered, joined, grouped). The way back into the old form of the workbook ends here (undo brings it back).",
          "inputSchema": { "type": "object", "properties": { "store": store }, "required": ["store"] } },
        { "name": "refresh", "description": "Take the data of a file built like the store's (next month's Excel file, a CSV as Excel writes it, a Parquet file, or a folder of such files) into its tables: what the store has become (formulas, names, types, analyses) stays. `how`: replace (the table's rows are the file's; the default), append (added below), upsert (matched by the columns of `key`: rows found replaced where they are, new ones added below, the rest stays). Every column of data is checked first; one that does not fit is named and nothing is taken. `values`: take single values too, each by its name. Call refresh_preview first to see what it would do.",
          "inputSchema": { "type": "object", "properties": { "store": store, "file": { "type": "string" }, "how": { "type": "string", "enum": ["replace", "append", "upsert"] }, "key": { "type": "array", "items": { "type": "string" } }, "values": { "type": "boolean" } }, "required": ["store", "file"] } },
        { "name": "refresh_preview", "description": "What refresh would do, without doing it: for each table rows before and after, new, changed, unchanged, only here, values that would be empty for their type. With a workbook it is tried in a copy as far as run, which says if the workbook would not keep its build.",
          "inputSchema": { "type": "object", "properties": { "store": store, "file": { "type": "string" }, "how": { "type": "string", "enum": ["replace", "append", "upsert"] }, "key": { "type": "array", "items": { "type": "string" } }, "values": { "type": "boolean" } }, "required": ["store", "file"] } },
        { "name": "new_table", "description": "A new table with one empty row in data without a workbook (a store after detach, or a new name: the data set is made), or with `text` the table of cells copied out of a spreadsheet or a CSV text. Fill it with write_region or change_rows.",
          "inputSchema": { "type": "object", "properties": { "store": store, "name": { "type": "string" }, "columns": { "type": "array", "items": { "type": "object", "properties": { "name": { "type": "string" }, "dtype": { "type": "string", "description": "Int64, Float64, String, Boolean or Date." } }, "required": ["name"] } }, "text": { "type": "string", "description": "Cells copied out of a spreadsheet (tabs between values) or a CSV text, the first line the names: the table they are (instead of `columns`)." } }, "required": ["store", "name"] } },
        { "name": "add_column", "description": "A new column in a table of data without a workbook: with `logic` a calculated one (a formula by names, as set_logic takes it), else an empty one of `dtype` for data.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" }, "dtype": { "type": "string" }, "logic": { "type": "string" }, "at": { "type": "integer", "description": "The number of the column it is to be, from 0 (else the last)." } }, "required": ["store", "region", "name"] } },
        { "name": "rename_column", "description": "Another name for a column of data without a workbook; every formula that names it is written with the new one.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" }, "to": { "type": "string" } }, "required": ["store", "region", "name", "to"] } },
        { "name": "move_column", "description": "Put a column of a table of data without a workbook where its column number `at` is now (counted from 0). The data is the same; the table shows its columns in this order.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" }, "at": { "type": "integer" } }, "required": ["store", "region", "name", "at"] } },
        { "name": "rename_table", "description": "Another name for a table of data without a workbook; its file has it, and every formula that names the table is written with it.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "to": { "type": "string" } }, "required": ["store", "region", "to"] } },
        { "name": "derive_table", "description": "A table made from other tables that follows them (an analysis), in a store with its workbook (beside its tables, not in the workbook) or in data without one: the rows of `source`; with `join`, beside each the columns of the first row of another table with the same values in the columns of `on`; of these the rows for which `filter` holds (a Polars expression, pl.col(\"qty\") > 2); with `group`, one row for each combination of values of those columns, with `values` of its rows (`how`: sum, mean, median, min, max, count, n_unique, first, last; or `expr`, a Polars expression); `values` without `group` give one row, of all rows; a date column named in `every` is grouped by its month or year; in the order of `sort`; `chart` is how the app draws it (kind bar, line or spread; x and y columns). It is made anew whenever its sources change; its rows cannot be changed themselves, but it can have calculated columns of its own (add_column with logic) and other formulas can read it. Calling it again with the same name changes how the table is made. Or `spec` is {steps: [...]}, as Power Query's applied steps: the first {op: source, table}; then any of {op: join, table, on: [[own, theirs]], how: left|inner}, {op: filter, when: <Polars expression>}, {op: add, name, expr}, {op: select|drop, columns}, {op: rename, columns: {old: new}}, {op: cast, column, dtype}, {op: group, by, values, every} (a PivotTable), {op: unnest|nest|explode|implode|split|unpivot|pivot, …} (as reshape_table), {op: sort, by: [{column, desc}]}, {op: unique, columns}, {op: head, n}, {op: concat, tables} (rows of other tables below, columns by name).",
          "inputSchema": { "type": "object", "properties": { "store": store, "name": { "type": "string" }, "spec": { "type": "object", "properties": {
              "source": { "type": "string" },
              "join": { "type": "object", "properties": { "table": { "type": "string" }, "on": { "type": "array", "items": { "type": "array", "items": { "type": "string" } }, "description": "Pairs [column of source, column of the other table]." } } },
              "filter": { "type": "string" },
              "group": { "type": "array", "items": { "type": "string" } },
              "every": { "type": "object", "additionalProperties": { "type": "string", "enum": ["month", "year"] }, "description": "Columns of dates of `group` grouped by month or year: {\"date\": \"month\"}." },
              "chart": { "type": "object", "properties": { "kind": { "type": "string", "enum": ["bar", "line", "spread"] }, "x": { "type": "string" }, "y": { "type": "string" } }, "description": "How the app draws the table: bars or a line of y over x, or the spread of the values of y." },
              "values": { "type": "array", "items": { "type": "object", "properties": { "name": { "type": "string" }, "column": { "type": "string" }, "how": { "type": "string" }, "expr": { "type": "string" }, "measure": { "type": "string", "description": "a measure of the source (set_measure), worked out for each group" } } } },
              "sort": { "type": "array", "items": { "type": "object", "properties": { "column": { "type": "string" }, "desc": { "type": "boolean" } } } },
              "steps": { "type": "array", "items": { "type": "object" }, "description": "The steps the table is made by, in place of the fields above." } } } }, "required": ["store", "name", "spec"] } },
        { "name": "reshape_table", "description": "Build a table of data without a workbook anew from itself (as Power Query's transforms): `spec` is {op: unnest, column} (a struct column into a column per field, in its place), {op: nest, columns, into} (columns into one struct column), {op: explode, column, unnest?: true} (a row for each element of a list column; with unnest: true a list of structs also into a column per field, in one step), {op: implode, by} (a row per combination of the columns `by`, every other column a list of its values), {op: split, column, sep, into: list|columns} (a text at each sep: a list, or columns <column>_1, _2 …), {op: unpivot, on, variable, value} (the columns `on` into rows: their name in `variable`, their value in `value`), {op: pivot, on, values} (a column for each value of `on` with the first value of `values`). Refused while a column it takes away is calculated, read by a formula or made into another table. undo takes it back.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "spec": { "type": "object" } }, "required": ["store", "region", "spec"] } },
        { "name": "set_relation", "description": "Keys and relations of tables of data without a workbook (the data model): with `key` (columns) the columns whose values say which row it is; with `relation` ({name, columns, table, to}) the values of `columns` here are those of `to` (default: its key) in `table` (a join by its name in derive_table: {op: join, relation: name}; rows whose values are in no row there are listed as broken); with `drop` (a name) a relation goes.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "key": { "type": "array", "items": { "type": "string" } }, "relation": { "type": "object" }, "drop": { "type": "string" } }, "required": ["store", "region"] } },
        { "name": "set_measure", "description": "A measure of a table (as Power Pivot's measures): a value of all its rows, named, e.g. formula =SUMME(menge*preis) or =AVERAGE(preis) (SUM/SUMME, AVERAGE/MITTELWERT, MIN, MAX, COUNT/ANZAHL, MEDIAN of columns and + - * /) or a Polars expression giving one value. read_region shows its value; a group of derive_table takes it as a value {measure: name} (worked out for each group); formulas of the table name it (=betrag/Umsatz). Without formula it goes.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" }, "formula": { "type": "string" }, "format": { "type": "string" } }, "required": ["store", "region", "name"] } },
        { "name": "lookup_column", "description": "A column of the table at the other end of a relation beside the rows of this table: a formula that looks it up (INDEX/MATCH), which goes to Excel as it is.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "relation": { "type": "string" }, "column": { "type": "string" }, "name": { "type": "string" } }, "required": ["store", "region", "relation", "column"] } },
        { "name": "set_column", "description": "What a column says beside its data: `set` is an object of `about` (what it holds, in words), `align` (left, center, right), `wrap` (true/false), `check` (what its values must be), `rules` (how its cells are marked); null takes one away. The data stays as it is.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" }, "set": { "type": "object", "properties": {
              "about": { "type": "string" }, "align": { "type": "string", "enum": ["left", "center", "right"] }, "wrap": { "type": "boolean" },
              "check": { "type": "object", "properties": { "required": { "type": "boolean" }, "unique": { "type": "boolean" }, "min": { "description": "a number, or a date 2026-01-31" }, "max": { "description": "a number, or a date 2026-01-31" }, "among": { "type": "array", "description": "the values allowed" }, "when": { "type": "string", "description": "a formula of the row, TRUE where the row is right: =menge<=bestand" } } },
              "rules": { "type": "array", "items": { "type": "object", "properties": { "kind": { "type": "string", "enum": ["bar", "scale", "when", "top", "duplicate"] }, "when": { "type": "string" }, "colors": { "type": "array", "items": { "type": "string" } }, "n": { "type": "integer" }, "bottom": { "type": "boolean" }, "fill": { "type": "string", "description": "#rrggbb" }, "color": { "type": "string", "description": "#rrggbb" }, "bold": { "type": "boolean" } } } } } } }, "required": ["store", "region", "name", "set"] } },
        { "name": "set_table", "description": "What a table says beside its data: `set` is an object of `about`, `style` ({header, banded}), `row_rules`; null takes one away.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "set": { "type": "object" } }, "required": ["store", "region", "set"] } },
        { "name": "drop_column", "description": "Take a column out of a table of data without a workbook. Refused while a formula names it (the answer says which).",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" } }, "required": ["store", "region", "name"] } },
        { "name": "drop_table", "description": "Take a table of data without a workbook away. Refused while a formula of another table names it.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region }, "required": ["store", "region"] } },
        { "name": "list_versions", "description": "The versions of a store kept under a name (save_version), the last first, with when and by whom.",
          "inputSchema": { "type": "object", "properties": { "store": store }, "required": ["store"] } },
        { "name": "save_version", "description": "Keep the store as it is under a name, to come back to with restore_version (end of month, before an import). Versions are not steps of undo and stay when old steps go.",
          "inputSchema": { "type": "object", "properties": { "store": store, "name": { "type": "string" } }, "required": ["store", "name"] } },
        { "name": "restore_version", "description": "Bring back a version kept with save_version in place of what the store holds now. It is a change like any other: undo takes it back, and the version stays.",
          "inputSchema": { "type": "object", "properties": { "store": store, "name": { "type": "string" } }, "required": ["store", "name"] } },
        { "name": "set_format", "description": "How the numbers of a column of data without a workbook (or of an analysis) are shown, as Excel writes a number format: #,##0.00 \"€\", 0.0%, dd.mm.yyyy; for single values `name` is the cell. Omit `format` to show them as their type says. The data stays as it is; export_workbook writes the format. With a workbook, formats are the workbook's (describe shows them).",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string" }, "format": { "type": "string" } }, "required": ["store", "region", "name"] } },
        { "name": "rename_region", "description": "Give a region another name (found regions are often named after their sheet with a number: Sheet1_3). Its data and the logic that names it follow; the workbook itself is not changed.",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "name": { "type": "string", "description": "The new name." } }, "required": ["store", "region", "name"] } },
        { "name": "run", "description": "Bring the store up to date: data and logic go into the workbook, every formula is calculated as Excel does, and data, model and workbook are written anew. Reports what could not be calculated.",
          "inputSchema": { "type": "object", "properties": { "store": store }, "required": ["store"] } },
        { "name": "recalculate", "description": "Work out the calculated columns and cells again from the data alone, without the workbook: fast, and what a database application built on these files does. The answer counts the columns and cells worked out (`done`), lists those it cannot work out that way with the reason (`kept`: they keep their values; run works them out, but for volatile functions such as TODAY and what else it names), and counts those worked out from something kept (`from_kept`).",
          "inputSchema": { "type": "object", "properties": { "store": store }, "required": ["store"] } },
        { "name": "undo", "description": "Take back the last change of the store (rows, values, logic, a name, a run; the answer says which): data, model and workbook are as before it. Can be called again for the change before; the last 200 are kept (while they take at most 2 GB).",
          "inputSchema": { "type": "object", "properties": { "store": store }, "required": ["store"] } },
        { "name": "read_range", "description": "The cells of a range of a sheet of the store's workbook by address (e.g. sheet `Sales`, range `A1:E10`): value and formula of every cell that holds something. For cells outside the regions, or to see a region as it lies in the sheet. At most 500 cells.",
          "inputSchema": { "type": "object", "properties": { "store": store, "sheet": { "type": "string" }, "range": { "type": "string" } }, "required": ["store", "sheet", "range"] } },
        { "name": "verify", "description": "Check the state of the store: whether data or logic changed since the last run, which cells of the data differ from the workbook, and how many formula cells have no value (not calculated yet, or an error).",
          "inputSchema": { "type": "object", "properties": { "store": store }, "required": ["store"] } },
        { "name": "export_workbook", "description": "Back to Excel: write the store's workbook as an .xlsx file, built as the original was (layout, formats, formulas, what lies around the tables), with the data and logic of now. Data or logic changed since the last run are run first. Data without a workbook (after detach), or one table (`region`), is written as a workbook of its own: a sheet with an Excel table for each table, single values as rows of name and value, formulas where Excel can have them (the answer names the columns that are values). An analysis that groups a table of the file (a PivotTable, with measures) gets its values as formulas over that table (SUMIFS, COUNTIFS, AVERAGEIFS, MINIFS, MAXIFS; SUMPRODUCT for a measure of a calculation), so they follow the data in Excel; its rows are the groups of now.",
          "inputSchema": { "type": "object", "properties": { "store": store, "path": { "type": "string", "description": out }, "region": { "type": "string", "description": "One table alone, as a workbook of its own." } }, "required": ["store", "path"] } },
        { "name": "export_region", "description": "Write one region as a file: `csv` (the rows of a `filter`/`search`/`sort`, if given) or `parquet` (its file as it is, with the note that holds its logic).",
          "inputSchema": { "type": "object", "properties": { "store": store, "region": region, "what": { "type": "string", "enum": ["csv", "parquet"] }, "path": { "type": "string", "description": "Where to write the file (a path; with a workspace, a name in it). Without it the file is named after store and region." }, "filter": { "type": "array", "items": { "type": "object" } }, "search": { "type": "string" }, "sort": { "type": "array", "items": { "type": "object" } } }, "required": ["store", "region", "what"] } },
        { "name": "polars_code", "description": "A Python program (Polars, with the xlcells package) that loads the store's workbook, works out every calculated column and cell and checks the results against the workbook. accuracy: `plain` (Polars expressions wherever a translation exists, default) or `exact` (the formula engine's own translation written out as Polars code, which holds for other data and other values of the cells it reads; its values where that cannot be written out).",
          "inputSchema": { "type": "object", "properties": { "store": store, "accuracy": { "type": "string", "enum": ["plain", "exact"] } }, "required": ["store"] } },
        { "name": "export_port", "description": "Port the workbook to Python: a project on Polars (its inputs, what the workbook calculates from them, the program port/calc.py, check.py, run.py, tests) that runs with Polars alone and is checked against the workbook. Every calculated column and cell is ported as `polars` (readable), `plan` (the engine's translation written out) or `rest` (not yet: yours to port; port_guide says how). The store is run first. `path`: the project's folder (default: beside the store, named after it); a folder that is not empty is replaced only with `replace`. With a workspace the answer also gives a zip of the project to download.",
          "inputSchema": { "type": "object", "properties": { "store": store, "path": { "type": "string", "description": if remote { "Name of the project's folder in the workspace." } else { "Path of the project's folder." } }, "accuracy": { "type": "string", "enum": ["plain", "exact"] }, "replace": { "type": "boolean" } }, "required": ["store"] } },
        { "name": "port_guide", "description": "How to port a workbook to Python and Polars with export_port, and finish the port: the way, the rules, the files of the project (topic `layout`), Excel's behaviour in Polars (`excel-to-polars`), where to run it (`hosts`). Read it before porting.",
          "inputSchema": { "type": "object", "properties": { "topic": { "type": "string", "enum": ["way", "layout", "excel-to-polars", "hosts"] } } } },
        { "name": "show_app", "description": "Show a store to the person as an app inside the conversation: its tables with filters and sums, the logic of every column, the sheets of the workbook. They can change values and logic there and take changes back; what they change is in the store at once. `level`: data (default), model or book; `item`: a table or sheet to start at. A host that cannot show apps gets this answer as text only.",
          "inputSchema": { "type": "object", "properties": { "store": store, "level": { "type": "string", "enum": ["data", "model", "book"] }, "item": { "type": "string" } }, "required": ["store"] },
          "_meta": { "ui": { "resourceUri": crate::APP_URI } } },
        { "name": "app_call", "description": "A call of the app that show_app shows (the app's own; an agent uses the other tools).",
          "inputSchema": { "type": "object", "properties": { "op": { "type": "string" }, "args": { "type": "object" } }, "required": ["op"] },
          "_meta": { "ui": { "resourceUri": crate::APP_URI, "visibility": ["app"] } } }
    ]);
    // Without a workspace there is nothing to list: files are named by their paths.
    if let (false, Some(list)) = (remote, all.as_array_mut()) {
        list.retain(|t| t["name"] != "list_workbooks");
    }
    all
}

pub(crate) fn text_arg<'a>(args: &'a J, key: &str) -> Result<&'a str, String> {
    args[key].as_str().ok_or_else(|| format!("the argument `{key}` (text) is missing"))
}

/// The rows of single cells as an agent reads them: name, address and value.
pub(crate) fn cells_json(long: &crate::engine::data::Frame) -> Result<Vec<J>, String> {
    let wide = crate::engine::long::to_wide(long)?;
    let values = store::rows_json(&wide, 0, 1)?;
    let J::Array(rows) = store::rows_json(long, 0, usize::MAX)? else { return Ok(Vec::new()) };
    Ok(rows.iter().map(|r| json!({ "name": r["name"], "cell": r["cell"], "value": values[0][r["name"].as_str().unwrap_or("")] })).collect())
}

fn items_of(r: &J) -> &[J] {
    r["columns"].as_array().or(r["cells"].as_array()).map(Vec::as_slice).unwrap_or(&[])
}

/// The regions of a store; with a region, its columns or cells.
/// A folder of data without a workbook (a database): its tables, each with its kind, rows
/// and columns (type, formula, checks, rules, format), key, relations, measures, and how a
/// query is made. Parquet files another program put there are taken in first.
fn describe_data(cfg: &Config, dir: &Path, region: Option<&str>) -> Result<String, String> {
    // (The call takes in Parquet files another program put there.)
    crate::api::call(cfg, "tables", &json!({ "store": cfg.shown(dir) }))?;
    let tables = store::tables(dir)?;
    let mut out = format!("A database (a folder of data without a workbook): {}\n", cfg.shown(dir));
    if tables.is_empty() {
        out.push_str("no tables yet: new_table makes one, or put Parquet files (with or without notes) into the folder\n");
    }
    for t in tables.iter().filter(|t| region.is_none_or(|r| t["name"] == r)) {
        let name = t["name"].as_str().unwrap_or("");
        let rows = store::read_region(dir, name).map(|f| f.height).unwrap_or(0);
        let kind = if t["derived"].is_object() { "query (made from other tables; derive_table changes it)" } else if t["kind"] == "cells" { "single values" } else { "table" };
        out.push_str(&format!("{name}: {kind}, {rows} rows\n"));
        for c in t["columns"].as_array().into_iter().flatten() {
            let mut line = format!("  {}: {}", c["name"].as_str().unwrap_or(""), c["polars"].as_str().or(c["dtype"].as_str()).unwrap_or(""));
            for (key, said) in [("logic", "= "), ("expr", "= "), ("format", "format "), ("about", "about: ")] {
                if let Some(v) = c[key].as_str() {
                    line.push_str(&format!("  {said}{v}"));
                }
            }
            for key in ["check", "rules", "via"] {
                if !c[key].is_null() {
                    line.push_str(&format!("  {key} {}", c[key]));
                }
            }
            out.push_str(&line);
            out.push('\n');
        }
        for key in ["key", "relations", "measures"] {
            if !t[key].is_null() && t[key].as_array().is_none_or(|a| !a.is_empty()) {
                out.push_str(&format!("  {key}: {}\n", t[key]));
            }
        }
        if t["derived"].is_object() {
            out.push_str(&format!("  made by: {}\n", t["derived"]));
        }
    }
    Ok(out)
}

fn describe(cfg: &Config, dir: &Path, region: Option<&str>, offset: usize, limit: usize) -> Result<String, String> {
    // A folder of data without a workbook: its tables.
    if !dir.join("model.json").exists() && dir.is_dir() {
        return describe_data(cfg, dir, region);
    }
    let model = store::read_model(dir)?;
    let regions = model["regions"].as_array().cloned().unwrap_or_default();
    let head = |r: &J| format!("{} ({} {}!{})", r["name"].as_str().unwrap_or(""), r["kind"].as_str().unwrap_or(""), r["sheet"].as_str().unwrap_or(""), r["ref"].as_str().unwrap_or(""));
    let stacks = model["stacks"].as_array().cloned().unwrap_or_default();
    let texts = |v: &J| -> Vec<String> { v.as_array().into_iter().flatten().filter_map(|x| x.as_str().map(str::to_string)).collect() };
    if let Some(stack) = region.and_then(|name| stacks.iter().find(|s| s["name"] == name)) {
        // A stack: its sheets, its columns, and where the sheets differ in logic.
        let members = stack["members"].as_array().cloned().unwrap_or_default();
        let mut out = format!("{} (stack: the same table in {} sheets; read and written as one table with the column `sheet` in front)\n", stack["name"].as_str().unwrap_or(""), members.len());
        for m in &members {
            let r = regions.iter().find(|r| r["name"] == m["region"]);
            out.push_str(&format!("  sheet {:?}: region {}\n", m["sheet"].as_str().unwrap_or(""), r.map(&head).unwrap_or_default()));
        }
        let first = members.first().and_then(|m| regions.iter().find(|r| r["name"] == m["region"]));
        out.push_str("columns:\n  sheet: String (the sheet a row is of)\n");
        for item in first.map(items_of).unwrap_or_default() {
            let column = item["name"].as_str().unwrap_or("");
            let differs = stack["differs"].as_array().into_iter().flatten().find(|d| d["column"] == column);
            match differs {
                None => out.push_str(&format!("  {column}: {}{}\n", item["dtype"].as_str().unwrap_or(""), item["logic"].as_str().map(|l| format!("  = {l}")).unwrap_or_default())),
                Some(d) => {
                    out.push_str(&format!("  {column}: {}  (not the same in every sheet)\n", item["dtype"].as_str().unwrap_or("")));
                    for (m, l) in members.iter().zip(d["logic"].as_array().into_iter().flatten()) {
                        out.push_str(&format!("      in {:?}: {}\n", m["sheet"].as_str().unwrap_or(""), l.as_str().map(|l| format!("= {l}")).unwrap_or_else(|| "plain data".into())));
                    }
                }
            }
        }
        out.push_str("Rows of their own (exceptions) are listed with each region. add_sheet makes one more sheet of the stack.\n");
        return Ok(out);
    }
    if let Some(name) = region {
        let r = regions.iter().find(|r| r["name"] == name).ok_or_else(|| format!("no region named {name:?}; the regions are {:?}", regions.iter().filter_map(|r| r["name"].as_str()).collect::<Vec<_>>()))?;
        let items = items_of(r);
        let mut out = format!("{}\n", head(r));
        for item in items.iter().skip(offset).take(limit) {
            let logic = item["logic"].as_str().map(|l| format!("  = {l}")).unwrap_or_default();
            let at = item["cell"].as_str().map(|c| format!(" [{c}]")).unwrap_or_default();
            let dtype = match item["dtype"].as_str().unwrap_or("") {
                "Null" => "no value",
                other => other,
            };
            out.push_str(&format!("  {}{at}: {dtype}{}\n", item["name"].as_str().unwrap_or(""), logic));
            // The rows that are not as the column is.
            let exceptions = item["exceptions"].as_array().map(Vec::as_slice).unwrap_or(&[]);
            for e in exceptions.iter().take(10) {
                let what = e["logic"].as_str().map(|l| format!("= {l}")).unwrap_or_else(|| "a plain value".into());
                out.push_str(&format!("      but {}: {what}\n", e["cell"].as_str().unwrap_or("")));
            }
            if exceptions.len() > 10 {
                out.push_str(&format!("      … and {} more rows of their own\n", exceptions.len() - 10));
            }
        }
        if items.len() > offset + limit {
            out.push_str(&format!("  … {} of {} shown; the next with offset {}\n", limit.min(items.len() - offset), items.len(), offset + limit));
        }
        return Ok(out);
    }
    let mut out = format!("store: {}\n{} regions. describe with `region` shows the columns or cells of one.\n", cfg.shown(dir), regions.len());
    if store::pending(dir) {
        out.push_str("Data or logic changed since the last run: the ranges are those of the workbook as of that run.\n");
    }
    for r in regions.iter().take(80) {
        let items = items_of(r);
        let calculated = items.iter().filter(|i| i["logic"].is_string()).count();
        let what = if r["kind"] == "cells" { "cells" } else { "columns" };
        out.push_str(&format!("  {}: {} {what}, {calculated} calculated\n", head(r), items.len()));
    }
    if regions.len() > 80 {
        let rest: Vec<&str> = regions.iter().skip(80).filter_map(|r| r["name"].as_str()).collect();
        out.push_str(&format!("  … and {} more: {}\n", rest.len(), rest.join(", ")));
    }
    if !stacks.is_empty() {
        out.push_str(&format!("{} stacks (the same table in several sheets, read and written by the stack's name as one table with a column `sheet`):\n", stacks.len()));
        for s in stacks.iter().take(40) {
            let sheets: Vec<String> = s["members"].as_array().into_iter().flatten().filter_map(|m| m["sheet"].as_str().map(str::to_string)).collect();
            let shown = if sheets.len() > 8 { format!("{}, … ({} sheets)", sheets[..8].join(", "), sheets.len()) } else { sheets.join(", ") };
            out.push_str(&format!("  {}: sheets {shown}; columns {}\n", s["name"].as_str().unwrap_or(""), texts(&s["columns"]).join(", ")));
        }
    }
    Ok(out)
}

/// The view of a table an agent asks for with `filter`, `search` and `sort`.
fn view_of(args: &J) -> J {
    json!({ "filter": args["filter"], "search": args["search"], "sort": args["sort"] })
}

/// One call of a tool. What changes a store keeps the state before it (for `undo`), and
/// a change that fails leaves the store as it was.
pub(crate) fn call(cfg: &Config, name: &str, args: &J) -> Result<String, String> {
    crate::api::held(cfg, args, "Agent", crate::engine::store::Access::Alone, || called(cfg, name, args))
}

fn called(cfg: &Config, name: &str, args: &J) -> Result<String, String> {
    if ["write_region", "append_rows", "set_value", "add_sheet", "define_table", "set_logic", "run"].contains(&name) {
        let dir = cfg.place(text_arg(args, "store")?)?;
        return crate::api::change(&dir, name, || tool(cfg, name, args));
    }
    tool(cfg, name, args)
}

fn tool(cfg: &Config, name: &str, args: &J) -> Result<String, String> {
    let dir = || text_arg(args, "store").and_then(|s| cfg.place(s));
    let through = |op: &str, args: J| crate::api::call(cfg, op, &args).map(|v| v.to_string());
    match name {
        "change_rows" => through("patch", json!({ "store": args["store"], "region": args["region"], "patch": { "set": args["set"], "delete": args["delete"], "insert": args["insert"] }, "then": args["then"] })),
        "recalculate" | "undo" | "detach" | "new_table" | "add_column" | "rename_column" | "move_column" | "drop_column" | "rename_table" | "drop_table" | "set_format" | "refresh" | "refresh_preview" | "set_column" | "set_table" => through(name, args.clone()),
        "reshape_table" => through("reshape", args.clone()),
        "lookup_column" => through("lookup_column", args.clone()),
        "set_measure" => through("set_measure", args.clone()),
        "set_relation" => match (args["drop"].as_str(), args["key"].as_array()) {
            (_, Some(_)) if args["drop"].is_string() || args["relation"].is_object() => Err("give one of `key`, `relation` and `drop` in a call".to_string()),
            (Some(_), _) => through("drop_relation", json!({ "store": args["store"], "region": args["region"], "name": args["drop"] })),
            (None, Some(_)) => through("set_key", json!({ "store": args["store"], "region": args["region"], "columns": args["key"] })),
            (None, None) => through("set_relation", args.clone()),
        },
        "list_versions" => through("versions", args.clone()),
        "save_version" => through("mark", args.clone()),
        "restore_version" => through("restore", args.clone()),
        "derive_table" => through("derive", args.clone()),
        "app_call" => through(text_arg(args, "op")?, if args["args"].is_object() { args["args"].clone() } else { json!({}) }),
        "show_app" => {
            let tables = crate::engine::store::tables(&dir()?)?;
            Ok(format!("The app shows {} to the person ({} tables). What they change there is in the store at once: read again before relying on values read earlier.", text_arg(args, "store")?, tables.len()))
        }
        "rename_region" => through("rename", args.clone()).map(|_| format!("{} is named {} now.", text_arg(args, "region").unwrap_or(""), text_arg(args, "name").unwrap_or(""))),
        "export_region" => through("export", json!({ "store": args["store"], "region": args["region"], "what": args["what"], "path": args["path"], "view": view_of(args) })),
        "list_workbooks" => {
            let books = cfg.workbooks()?;
            if books.is_empty() {
                let how = cfg.files_url.as_deref().map(|u| format!(" Upload one at {u}")).unwrap_or_default();
                return Ok(format!("No Excel files in the workspace.{how}"));
            }
            Ok(books.iter().map(|(n, has)| if *has { format!("{n} (store: {n}.store)") } else { n.clone() }).collect::<Vec<_>>().join("\n"))
        }
        // Data of a CSV, TSV or Parquet file: a folder of data with its table.
        "open_workbook" if [".csv", ".tsv", ".parquet"].iter().any(|x| text_arg(args, "path").is_ok_and(|p| p.to_ascii_lowercase().ends_with(x))) => {
            let arg = text_arg(args, "path")?;
            let opened = crate::api::call(cfg, "open", &json!({ "file": arg, "by": args["by"].as_str().unwrap_or("Agent") }))?;
            let dir = cfg.place(opened["store"].as_str().unwrap_or_default())?;
            describe(cfg, &dir, None, 0, 0)
        }
        // A folder: a database of Parquet files (the files without notes are taken in).
        "open_workbook" if text_arg(args, "path").and_then(|p| cfg.place(p)).is_ok_and(|p| p.is_dir()) => {
            let dir = cfg.place(text_arg(args, "path")?)?;
            describe_data(cfg, &dir, None)
        }
        "open_workbook" => {
            let arg = text_arg(args, "path")?;
            let path = cfg.place(arg)?;
            let bytes = std::fs::read(&path).map_err(|e| match cfg.workbooks() {
                Ok(books) => format!("no workbook named {arg:?} in the workspace; there are {:?}", books.iter().map(|b| b.0.as_str()).collect::<Vec<_>>()),
                Err(_) => format!("cannot read {arg}: {e}"),
            })?;
            let wb = xl_compat::read_any(bytes.clone()).map_err(|e| format!("{arg}: {e}"))?;
            let dir = PathBuf::from(format!("{}.store", path.display()));
            let by = args["by"].as_str().unwrap_or("Agent");
            store::opened(&dir, by, &format!("open {arg}"), |d| store::create(d, &bytes, &wb, !xl_compat::is_xls(&bytes)))?;
            let mut out = describe(cfg, &dir, None, 0, 0)?;
            let empty = store::without_value(&wb);
            if empty > 0 {
                out.push_str(&format!("{empty} formula cells of the file hold no value (not calculated when it was saved, or errors): run calculates them, but for those it names (volatile functions such as TODAY stay as they are).\n"));
            }
            Ok(out)
        }
        "describe" => describe(cfg, &dir()?, args["region"].as_str(), args["offset"].as_u64().unwrap_or(0) as usize, args["limit"].as_u64().unwrap_or(200) as usize),
        "append_rows" | "set_value" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            let like = store::read_region(&dir, region)?;
            let model = store::read_model(&dir)?;
            let is_cells = model["regions"].as_array().and_then(|a| a.iter().find(|r| r["name"] == region)).is_some_and(|r| r["kind"] == "cells");
            if name == "set_value" {
                if !is_cells {
                    return Err(format!("{region:?} is a table: set_value is for single cells of a `cells` region; use write_region or append_rows"));
                }
                let cell = text_arg(args, "name")?;
                store::write_frame(&dir, region, &crate::engine::long::from_values(&[(cell.to_string(), args["value"].clone())])?)?;
                return Ok(format!("{region}[{cell}] = {}. Call run to recalculate.", args["value"]));
            }
            let J::Array(mut rows) = store::rows_json(&like, 0, usize::MAX)? else { return Err("the region has no rows".into()) };
            if is_cells {
                return Err(format!("{region:?} is a group of single cells, not a table: use set_value"));
            }
            let more = args["rows"].as_array().ok_or("rows must be a list of objects, one per row")?;
            // The rows there are, without what is calculated, and the new ones after them.
            let of = model["stacks"].as_array().and_then(|a| a.iter().find(|s| s["name"] == region)).and_then(|s| s["members"][0]["region"].as_str()).unwrap_or(region);
            let calculated: Vec<String> = model["regions"].as_array().and_then(|a| a.iter().find(|r| r["name"] == of)).map(|r| items_of(r).iter().filter(|i| i["logic"].is_string()).filter_map(|i| i["name"].as_str().map(str::to_string)).collect()).unwrap_or_default();
            for row in rows.iter_mut().filter_map(J::as_object_mut) {
                row.retain(|k, _| !calculated.contains(k));
            }
            rows.extend(more.iter().cloned());
            let df = store::frame_from_rows(&J::Array(rows), &like)?;
            store::write_frame(&dir, region, &df)?;
            Ok(format!("{region}: {} rows now ({} added). Call run to recalculate.", df.height, more.len()))
        }
        "read_range" => {
            let (wb, _) = store::read_workbook(&dir()?)?;
            let sheet = text_arg(args, "sheet")?;
            let s = wb.sheets.iter().position(|x| x.name.eq_ignore_ascii_case(sheet)).ok_or_else(|| format!("no sheet named {sheet:?}; the sheets are {:?}", wb.sheets.iter().map(|x| x.name.as_str()).collect::<Vec<_>>()))? as u32;
            let range = text_arg(args, "range")?;
            let (a, z) = range.split_once(':').unwrap_or((range, range));
            let (Some(a), Some(z)) = (xl_formula::parse_cell_ref(&a.replace('$', "")), xl_formula::parse_cell_ref(&z.replace('$', ""))) else {
                return Err(format!("{range:?} is not a range of cells; write it like A1:E10"));
            };
            let c = &wb.cells;
            let mut found: Vec<usize> = (0..c.len()).filter(|&i| c.sheet[i] == s && (a.row..=z.row).contains(&(c.row[i] + 1)) && (a.col..=z.col).contains(&(c.col[i] + 1)) && (c.kind[i] != xl_cells::Kind::Blank || c.formula[i].is_some())).collect();
            found.sort_by_key(|&i| (c.row[i], c.col[i]));
            let total = found.len();
            let cells: Vec<J> = found
                .iter()
                .take(500)
                .map(|&i| {
                    let value = match c.value(i) {
                        xl_cells::Value::Blank => J::Null,
                        xl_cells::Value::Number(n) if n.fract() == 0.0 && n.abs() < 9e15 => json!(n as i64),
                        xl_cells::Value::Number(n) => json!(n),
                        xl_cells::Value::Bool(b) => json!(b),
                        xl_cells::Value::Text(t) | xl_cells::Value::Error(t) => json!(t),
                    };
                    let mut o = json!({ "cell": format!("{}{}", xl_formula::col_name(c.col[i] + 1), c.row[i] + 1), "value": value });
                    if let Some(f) = &c.formula[i] {
                        o["formula"] = json!(format!("={f}"));
                    }
                    o
                })
                .collect();
            let mut out = json!({ "sheet": wb.sheets[s as usize].name, "cells": cells });
            if total > 500 {
                out["note"] = json!(format!("{total} cells hold something; the first 500 are shown. Ask for a smaller range."));
            }
            Ok(out.to_string())
        }
        "read_region" => {
            let whole = store::read_region(&dir()?, text_arg(args, "region")?)?;
            let index = crate::engine::view::rows(&whole, &view_of(args))?;
            let viewed = !args["filter"].is_null() || !args["search"].is_null() || !args["sort"].is_null();
            let df = if viewed { crate::engine::view::taken(&whole, &index) } else { whole };
            let offset = args["offset"].as_u64().unwrap_or(0) as usize;
            let limit = args["limit"].as_u64().unwrap_or(100) as usize;
            let asked: Option<Vec<String>> = args["columns"].as_array().map(|list| list.iter().filter_map(|v| v.as_str().map(str::to_string)).collect());
            if crate::engine::long::holds_cells(&df) {
                // Single cells: a row each, the ones asked for by name.
                let mut rows = cells_json(&df)?;
                if let Some(names) = &asked {
                    let have: Vec<&str> = rows.iter().filter_map(|r| r["name"].as_str()).collect();
                    if let Some(missing) = names.iter().find(|n| !have.contains(&n.as_str())) {
                        return Err(format!("no cell {missing:?} in this region; it has {:?}", have.iter().take(60).collect::<Vec<_>>()));
                    }
                    rows.retain(|r| r["name"].as_str().is_some_and(|n| names.iter().any(|x| x == n)));
                }
                let total = rows.len();
                let part: Vec<J> = rows.into_iter().skip(offset).take(limit).collect();
                return Ok(json!({ "total_rows": total, "offset": offset, "rows": part }).to_string());
            }
            let all: Vec<String> = df.names().into_iter().map(str::to_string).collect();
            let wanted: Vec<String> = match asked {
                Some(names) => {
                    if let Some(missing) = names.iter().find(|n| !all.contains(n)) {
                        return Err(format!("no column {missing:?} in this region; it has {:?}", all.iter().take(60).collect::<Vec<_>>()));
                    }
                    names
                }
                None => all.iter().take(60).cloned().collect(),
            };
            let part = df.select(wanted.iter().map(String::as_str))?;
            let rows = store::rows_json(&part, offset, limit)?;
            let mut out = json!({ "total_rows": df.height, "offset": offset, "rows": rows });
            if viewed {
                out["index"] = json!(index.iter().skip(offset).take(limit).collect::<Vec<_>>());
            }
            if wanted.len() < all.len() {
                out["total_columns"] = json!(all.len());
                out["note"] = json!("only some columns are shown; name others in `columns`");
            }
            Ok(out.to_string())
        }
        "write_region" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            let like = store::read_region(&dir, region)?;
            if crate::engine::long::holds_cells(&like) {
                // Single cells: rows of name and value, or one row with a field per cell.
                let rows = args["rows"].as_array().ok_or("rows must be a list of objects")?;
                let by_name = !rows.is_empty() && rows.iter().all(|r| r["name"].is_string() && r.get("value").is_some());
                let values: Vec<(String, J)> = if by_name {
                    rows.iter().map(|r| (r["name"].as_str().unwrap_or("").to_string(), r["value"].clone())).collect()
                } else if let [J::Object(one)] = rows.as_slice() {
                    one.iter().map(|(k, v)| (k.clone(), v.clone())).collect()
                } else {
                    return Err(format!("{region:?} is single cells: give rows {{\"name\": …, \"value\": …}}, or one row with a field per cell"));
                };
                store::write_frame(&dir, region, &crate::engine::long::from_values(&values)?)?;
                return Ok(format!("{region}: {} cells written. Call run to recalculate.", values.len()));
            }
            let df = store::frame_from_rows(&args["rows"], &like)?;
            store::write_frame(&dir, region, &df)?;
            Ok(format!("{region}: {} rows written. Call run to recalculate.", df.height))
        }
        "define_table" => {
            let (sheet, range, table) = (text_arg(args, "sheet")?, text_arg(args, "range")?, text_arg(args, "name")?);
            let regions = store::define_table(&dir()?, sheet, range, args["header"].as_bool().unwrap_or(true), table)?;
            Ok(format!("{table} is an Excel table over {sheet}!{range} now. The regions: {}.", regions.iter().map(|(n, rows)| format!("{n} ({rows} rows)")).collect::<Vec<_>>().join(", ")))
        }
        "add_sheet" => {
            let (like, new) = (text_arg(args, "like")?, text_arg(args, "name")?);
            let made = store::add_sheet(&dir()?, like, new)?;
            Ok(format!("Sheet {new:?} added as a copy of {like:?}, with its data. Its regions: {}. Write its rows (in a stack: rows with sheet = {new:?}), then call run.", made.join(", ")))
        }
        "set_logic" => {
            let (region, item) = (text_arg(args, "region")?, text_arg(args, "name")?);
            let dir = dir()?;
            // Data without a workbook: the formula is by names, and calculated at once.
            if !store::paths(&dir).1.exists() {
                return through("set_logic", args.clone()).map(|done| format!("{region}[{item}] {}. {done}", args["logic"].as_str().map_or("is plain data now".to_string(), |l| format!("= {l}"))));
            }
            if let Some(logic) = args["logic"].as_str() {
                store::check_logic(&dir, region, item, logic)?;
            }
            store::set_model_logic(&dir, region, item, args["logic"].as_str())?;
            Ok(match args["logic"].as_str() {
                Some(l) => format!("{region}[{item}] = {l}. Call run to recalculate."),
                None => format!("{region}[{item}] is plain data now. Call run to carry that into the workbook."),
            })
        }
        "run" => {
            let r = store::run(&dir()?)?;
            let mut out = format!("{} of {} formula cells calculated.\n", r.computed, r.formula_cells);
            // In words an agent can pass on.
            let said = |why: &str| if why == crate::engine::lift::ERROR_RESULT { "the formula gives an error value, as it does in Excel (such as #VALUE! or #DIV/0!; which one is not worked out)".to_string() } else { why.to_string() };
            for (why, n) in &r.not_computed {
                out.push_str(&format!("{n} cells not calculated (each keeps the value the file had for it, if it had one): {}\n", said(why)));
            }
            for (at, formula, why) in r.uncomputed.iter().take(20) {
                out.push_str(&format!("  {at} ={formula}: {}\n", if why == crate::engine::lift::ERROR_RESULT { "error value" } else { why.as_str() }));
            }
            if r.uncomputed.len() > 20 {
                out.push_str("  … (the first 20 cells are listed)\n");
            }
            if !r.regions_gone.is_empty() || !r.regions_new.is_empty() {
                out.push_str(&format!("The sheet reads differently now: no region any more: {:?}; new regions: {:?}. Tables that touch after a change are read as one; describe shows what there is.\n", r.regions_gone, r.regions_new));
            }
            if !r.kept_base {
                out.push_str("The workbook had to be written afresh, not onto its old file: charts, pivot tables, pictures and macros it had are not in it any more.\n");
            }
            for (region, item) in &r.logic_changed {
                out.push_str(&format!("logic taken into the workbook: {region}[{item}]\n"));
            }
            let rows: Vec<String> = r.regions.iter().take(40).map(|(region, rows)| format!("{region}: {rows} {}", if *rows == 1 { "row" } else { "rows" })).collect();
            out.push_str(&rows.join("\n"));
            if r.regions.len() > 40 {
                out.push_str(&format!("\n… and {} more regions", r.regions.len() - 40));
            }
            Ok(out)
        }
        "verify" => {
            let dir = dir()?;
            let (wb, _) = store::read_workbook(&dir)?;
            let mut lines = Vec::new();
            let mut total = 0usize;
            let at = crate::engine::frame::cell_index(&wb);
            let known: Vec<String> = store::read_model(&dir)?["regions"].as_array().map(|a| a.iter().filter_map(|r| r["name"].as_str().map(str::to_string)).collect()).unwrap_or_default();
            for region in store::regions_of(&dir, &wb) {
                if !known.contains(&region.name) {
                    continue;
                }
                let Ok(df) = store::read_wide(&dir, &region.name) else { continue };
                let rows = region.data_rows().map(|(a, z)| (z - a + 1) as usize);
                if let (Some(rows), false) = (rows, region.kind == crate::engine::regions::RegionKind::Cells) {
                    if rows != df.height {
                        total += 1;
                        lines.push(format!("{}: the data has {} rows, the workbook {rows} (its cells are not compared one by one)", region.name, df.height));
                        continue;
                    }
                }
                let diff = match crate::engine::apply::verify_in(&wb, &at, &region, &df) {
                    Ok(d) => d,
                    Err(why) => {
                        total += 1;
                        lines.push(format!("{}: {why}", region.name));
                        continue;
                    }
                };
                total += diff.height;
                if lines.len() < 30 {
                    if let Ok(J::Array(rows)) = store::rows_json(&diff, 0, 30 - lines.len()) {
                        lines.extend(rows.iter().map(|r| format!("{} {}: workbook {:?}, data {:?}", r["cell"].as_str().unwrap_or(""), r["column"].as_str().unwrap_or(""), r["expected"].as_str().unwrap_or(""), r["actual"].as_str().unwrap_or(""))));
                    }
                }
            }
            let mut out = if total == 0 { "Data and workbook agree.".to_string() } else { format!("{total} differences between data and workbook (call run to bring the workbook up to date):\n{}", lines.join("\n")) };
            if store::pending(&dir) {
                out.push_str("\nData or logic was changed since the last run: call run.");
            }
            let empty = store::without_value(&wb);
            if empty > 0 {
                out.push_str(&format!("\n{empty} formula cells hold no value (not calculated yet, an error, or one of those run cannot calculate and names: volatile functions such as TODAY)."));
            }
            Ok(out)
        }
        "export_workbook" => {
            let (_, workbook, _) = store::paths(&dir()?);
            let arg = text_arg(args, "path")?;
            let path = cfg.place(arg)?;
            if cfg.workspace.is_some() && !arg.to_ascii_lowercase().ends_with(".xlsx") {
                return Err(format!("{arg:?}: the workbook is written as .xlsx; give a name that ends in .xlsx"));
            }
            let replaced = path.exists();
            // Data alone, or one table: a workbook built of the tables, formulas where Excel
            // can have them.
            let which = match args["region"].as_str() {
                Some(region) => Some(crate::engine::excel::Which::One(region, None)),
                None if !workbook.exists() => Some(crate::engine::excel::Which::All),
                None => None,
            };
            if let Some(which) = which {
                let (bytes, values) = crate::engine::excel::workbook(&dir()?, which)?;
                // What the file holds, sheet by sheet, as Excel will show it.
                let inside = xl_cells::read_bytes(bytes.clone()).map(|wb| {
                    wb.sheets
                        .iter()
                        .enumerate()
                        .map(|(k, sh)| {
                            let cells: Vec<usize> = (0..wb.cells.len()).filter(|&i| wb.cells.sheet[i] == k as u32).collect();
                            let formulas = cells.iter().filter(|&&i| wb.cells.formula[i].is_some()).count();
                            let rows = cells.iter().map(|&i| wb.cells.row[i]).max().unwrap_or(0);
                            format!("\nsheet {}: {rows} rows; {formulas} formula cells; {} rules of conditional formatting; {} data validations; {} comments", sh.name, sh.cond_formats.iter().map(|c| c.rules.len()).sum::<usize>(), sh.validations.len(), sh.comments.len())
                        })
                        .collect::<String>()
                });
                std::fs::write(&path, bytes).map_err(|e| format!("cannot write {arg}: {e}"))?;
                let mut out = format!("written: {arg}{}: a sheet with an Excel table for each table, single values as rows of name and value, formulas where Excel can have them", if replaced { " (the file of that name was replaced)" } else { "" });
                out.push_str(&inside.unwrap_or_default());
                for (t, c, why) in values.iter().take(20) {
                    out.push_str(&if c == "*" { format!("\n{t}: values ({why})") } else { format!("\n{t}[{c}]: values ({why})") });
                }
                if let Some(base) = &cfg.files_url {
                    out.push_str(&format!("\ndownload: {base}/{}", crate::http::encode(arg)));
                }
                return Ok(out);
            }
            let ran = store::pending(&dir()?);
            let mut left = String::new();
            if ran {
                let r = crate::api::change(&dir()?, "run", || store::run(&dir()?))?;
                let open: u64 = r.not_computed.iter().map(|x| x.1).sum();
                if open > 0 {
                    left = format!("\n{open} of {} formula cells were not calculated and keep the value the file had (run says which and why).", r.formula_cells);
                }
            }
            // (Read first: the path may be the workbook's own.)
            std::fs::read(&workbook).and_then(|bytes| store::put(&path, bytes)).map_err(|e| format!("cannot write {arg}: {e}"))?;
            let mut out = format!("written: {arg}{}{}", if replaced { " (the file of that name was replaced)" } else { "" }, if ran { " (data or logic had changed: the store was run first)" } else { "" }) + &left;
            if let Some(base) = &cfg.files_url {
                out.push_str(&format!("\ndownload: {base}/{}", crate::http::encode(arg)));
            }
            Ok(out)
        }
        "polars_code" => {
            let dir = dir()?;
            let (wb, _) = store::read_workbook(&dir)?;
            let accuracy = match args["accuracy"].as_str() {
                Some("exact") => crate::engine::codegen::Accuracy::Exact,
                Some("plain") | None => crate::engine::codegen::Accuracy::Plain,
                Some(other) => return Err(format!("accuracy is `plain` or `exact`, not {other:?}")),
            };
            let (_, workbook, _) = store::paths(&dir);
            let file = if cfg.workspace.is_some() { "workbook.xlsx".to_string() } else { crate::engine::outbound(&workbook) };
            let b = crate::engine::backend();
            Ok(crate::engine::codegen::polars_program(&wb, &file, accuracy, &[], Some(b.executor())).source)
        }
        "export_port" => {
            let dir = dir()?;
            let accuracy = match args["accuracy"].as_str() {
                Some("exact") => crate::engine::codegen::Accuracy::Exact,
                Some("plain") | None => crate::engine::codegen::Accuracy::Plain,
                Some(other) => return Err(format!("accuracy is `plain` or `exact`, not {other:?}")),
            };
            let dest = match args["path"].as_str() {
                Some(p) => cfg.place(p)?,
                None => port_folder(&dir),
            };
            let replace = args["replace"].as_bool().unwrap_or(false);
            let check = crate::engine::port_check();
            let port = crate::api::change(&dir, "port", || crate::engine::port::write(&*crate::engine::backend(), &dir, &dest, accuracy, replace, check.as_ref().map(|f| f as crate::engine::port::Check)))?;
            let mut out = format!("port written: {}\n{}\n", cfg.shown(&dest), port.summary());
            for i in port.items.iter().filter(|i| i.how != "polars") {
                out.push_str(&format!("  {:6} {}[{}]  ={}  (port/calc.py:{}){}\n", i.how, i.region, i.name, i.logic.as_deref().unwrap_or(&i.formula), i.line, i.reason.as_deref().map(|r| format!(": {r}")).unwrap_or_default()));
            }
            if cfg.workspace.is_some() {
                let top = dest.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
                let name = format!("{top}.zip");
                std::fs::write(dest.with_file_name(&name), crate::api::zipped(&dest, &format!("{top}/"))?).map_err(|e| format!("cannot write {name}: {e}"))?;
                if let Some(base) = &cfg.files_url {
                    out.push_str(&format!("download: {base}/{}\n", crate::http::encode(&name)));
                }
            }
            out.push_str("Next: in the project, `python check.py` (Polars only) tells what is right; then port every `rest` at its line of port/calc.py (port_guide says how).");
            Ok(out)
        }
        "port_guide" => Ok(match args["topic"].as_str() {
            Some("layout") => GUIDE_LAYOUT,
            Some("excel-to-polars") => GUIDE_POLARS,
            Some("hosts") => GUIDE_HOSTS,
            Some("way") | None => GUIDE,
            Some(other) => return Err(format!("no topic {other:?}: way, layout, excel-to-polars or hosts")),
        }
        .to_string()),
        other => Err(format!("no tool named {other:?}")),
    }
}

/// The guide to porting (skills/excel-port): the same texts as the skill for Claude.
pub(crate) const GUIDE: &str = include_str!("../../../skills/excel-port/SKILL.md");
const GUIDE_LAYOUT: &str = include_str!("../../../skills/excel-port/reference/layout.md");
const GUIDE_POLARS: &str = include_str!("../../../skills/excel-port/reference/excel-to-polars.md");
const GUIDE_HOSTS: &str = include_str!("../../../skills/excel-port/reference/hosts.md");

/// The name of a store's data without its endings (`plan.xlsx.store` → `plan`), for the
/// files made from it; with them (`plan.xlsx`) where a store beside it is named alike
/// (`plan.csv.store`), so that one does not write over the other's.
pub(crate) fn own_stem(dir: &Path) -> String {
    let full = |p: &Path| p.file_name().map(|n| n.to_string_lossy().trim_end_matches(".store").to_string()).unwrap_or_default();
    let bare = |name: &str| name.rsplit_once('.').map_or(name, |x| x.0).to_string();
    let name = full(dir);
    let alike = |p: &Path| p != dir && p.extension().is_some_and(|x| x == "store") && bare(&full(p)).eq_ignore_ascii_case(&bare(&name));
    let taken = dir.parent().and_then(|p| std::fs::read_dir(p).ok()).is_some_and(|entries| entries.flatten().any(|e| alike(&e.path())));
    if taken { name } else { bare(&name) }
}

/// Where the port of a store is written unless told otherwise: beside the store, named
/// after its workbook (`plan.xlsx.store` → `plan-port`).
pub(crate) fn port_folder(dir: &Path) -> PathBuf {
    let stem = own_stem(dir);
    dir.with_file_name(format!("{stem}-port"))
}

#[cfg(test)]
mod schema_tests {
    use serde_json::Value as J;

    /// Every `type` in a schema is one JSON Schema knows: a client drops all tools when
    /// one schema is not valid (as Claude Code did on 2026-12-12).
    fn types_valid(v: &J, at: &str) {
        match v {
            J::Object(o) => {
                if let Some(t) = o.get("type") {
                    let ok = |x: &J| matches!(x.as_str(), Some("object" | "array" | "string" | "integer" | "number" | "boolean" | "null"));
                    assert!(ok(t) || t.as_array().is_some_and(|a| a.iter().all(ok)), "{at}: type {t}");
                }
                for (k, x) in o {
                    if k != "description" && k != "enum" {
                        types_valid(x, &format!("{at}.{k}"));
                    }
                }
            }
            J::Array(a) => a.iter().for_each(|x| types_valid(x, at)),
            _ => {}
        }
    }

    #[test]
    fn every_tool_has_a_valid_schema() {
        for remote in [false, true] {
            for t in super::tools(remote).as_array().into_iter().flatten() {
                let name = t["name"].as_str().unwrap_or_default();
                assert_eq!(t["inputSchema"]["type"], "object", "{name}");
                types_valid(&t["inputSchema"], name);
                let props = &t["inputSchema"]["properties"];
                for r in t["inputSchema"]["required"].as_array().into_iter().flatten() {
                    assert!(props.get(r.as_str().unwrap_or_default()).is_some(), "{name}: required {r} is no property");
                }
            }
        }
    }
}

#[cfg(test)]
mod stem_tests {
    #[test]
    fn stores_named_alike_do_not_share_the_names_of_their_files() -> std::io::Result<()> {
        let dir = std::env::temp_dir().join(format!("xl-mcp-stem-{}", std::process::id()));
        let (a, b) = (dir.join("plan.xlsx.store"), dir.join("Plan.csv.store"));
        std::fs::create_dir_all(&a)?;
        assert_eq!(super::own_stem(&a), "plan");
        std::fs::create_dir_all(&b)?;
        assert_eq!((super::own_stem(&a), super::own_stem(&b)), ("plan.xlsx".to_string(), "Plan.csv".to_string()));
        std::fs::remove_dir_all(&dir)
    }
}
