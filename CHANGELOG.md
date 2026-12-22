# Changelog

## Unreleased

Security:
- The Python shim of the engine (WebAssembly and the Polars of the environment) read a
  Polars expression kept in a file's note with too much of Python within its reach: a
  store made by someone else could run code when it was recalculated. Only the functions
  and methods of a fixed list are read now, the same as in the Rust engine.
- The server of the Python package (`xlcells.mcp --http`) went on reading a connection
  after it had refused a request: what stood in the refused body was taken as the next
  request. Refused connections are closed, broken bodies answered with 400.
- The bridge (`skills/excel-bridge/xl.py`) serves only who has its key: the user's own
  programs and the browser opened by them. Before, any account of the same machine could
  read, change and delete the files of the folder.

Fixed, after a review of the whole system:
- Calculation: cases that gave a wrong value now give Excel's or are left to the workbook.
- Bridge: a file that could not be written is said (it was reported as written); an upload
  that breaks off replaces nothing; a path in a cell stays as it is; `save_version` lasts;
  of several tabs the last one opened does the work.
- App: numbers are read and shown the German way everywhere, filters quote what they
  compare, replace works in stores without a workbook, changes that arrive while one
  types go to the rows they were meant for.
- `xlcells.openpyxl`: `load_workbook` reads a file object from its beginning; error
  values, time zones, copied links and comments as openpyxl has them.
- CI: the app's tests fail the job when they fail; xlframes and the bindings for C, Dart
  and JavaScript are tested; a release needs a green run and the right tag.

## 0.1.0.dev2 (pre-alpha)

- The folder tells other programs what it holds: `catalog.json` (every table with its
  file, kind and columns) and `connect.sql` (views of DuckDB, each reading its own file;
  single values as one row), written whenever tables or columns change;
  `xl-mcp catalog DIR` writes them on demand. `tools/duckdb_check.py` holds that DuckDB
  reads every table with the same rows and sums.
- Suggestions and charts: above a table of data up to three analyses that fit its
  columns (»Summe von umsatz je region«, »Datum erkannt: je Monat auswerten«, »Anzahl je
  region«), each made with one press and with its chart; one pressed away stays away.
  An analysis can be drawn as bars, a line or the spread of a column (menu »Diagramm«);
  the chart is part of how it is made (`chart` in the spec of `derive`) and is there
  after a reload. A new part `Chart`: SVG in the page (with »Diagramm als Bild
  speichern« as PNG), painted on the desktop, read out as text. `every` groups a column
  of dates by month or year.
- Functions of today's Excel are calculated and translated: XLOOKUP, XMATCH, IFNA, IFS,
  SWITCH, LET, CONCAT and RANK.EQ are written with the classic functions in the working
  copy of a workbook (`xl_engine::modern`); the file keeps them. Forms that are not the
  same (a search mode, from the end, a result of several columns) stay with Excel.
  MAXIFS, MINIFS and TEXTJOIN are not yet calculated.
- Pivot tables are read from the file (`xl_engine::pivots`): source, row, column and
  value fields; `arrival.json` has them as `pivot_tables`. One made from a table of the
  store with rows and values only is offered as an analysis (»Pivot ›…‹ hier als
  Auswertung öffnen«, the same sums); the others say why they stay in the workbook.
  Test workbook `tests/m365/pivot.xlsx` (`tools/make_pivot.py`).
- A wildcard in a criterion or lookup key no longer leaves the whole column: the rows the
  plan is not right for keep their values (the workbook's), the others are calculated,
  and the column says »n Zeilen rechnen über die Excel-Mappe« (data alone: »nicht
  berechnet«); `held.json` keeps it with the number of rows.
- References to Excel tables in cell formulas (`Orders[amount]`,
  `Umsätze_2024[[#This Row],[qty]]`, `Sales.Q1[#Data]`, `[#Totals]`) are calculated and
  translated into plans: a working copy of the workbook has them as the ranges they
  stand for (`xl_engine::tablerefs`); the formulas of the file stay as they are written.
  The M365 test workbooks now calculate 71.4 % of their formula cells from the notes
  (was 27.5 %), none different. The check of a port finds its regions by sheet and range
  after a region was named anew.
- A plan that did not hold when it last ran (a wildcard in a criterion of SUMIF, in a
  lookup key) is kept beside the notes (`held.json`), given by `tables` as `kept` with
  why, and shown at its column in the words of here, also after the data is read anew.
- Where the data came from: each table's source file is kept (`sources.json`); a newer
  file is said above the data with »Daten aktualisieren …«. Parquet files another
  program wrote are told from the store as the program left it (`.undo/own`, clones or
  links) and said: kept as a step »from outside« (undo goes back), or taken back where
  the state before is still there (not after an in-place write into a linked file:
  then that is said). `state` and `tables` give `newer` and `outside`; call `outside`.
- Taking new data in (»Daten aktualisieren …«, a page of its own): replace the rows, add
  the file's below, or match them by a key (rows found replaced where they are, new
  ones below, the rest stays); single values by name where asked for; a folder of files
  built alike. Every column is checked first: values that would be empty are counted, a
  column that does not fit is named and nothing is taken. With a workbook the preview is
  tried in a copy as far as `run`. CSV as Excel writes it: points between thousands, dates
  as 31.01.2026, Windows-1252. `xl_engine::refresh`; tools `refresh`, `refresh_preview`;
  `Store.refresh`; `open_workbook` takes CSV, TSV, Parquet; `new_table` takes `text`.
- Who may do what: `--access FILE` (key, name, role: read, change, manage); the server
  signs each change with the name of the key, a reader is refused every change (layout
  is not kept for one), »change« not what touches a store as a whole (open over it,
  detach, restore). The same for the page, `app_call` and MCP over HTTP. A request is
  admitted before its body is read (`admit`, also in the Python host); the page gets its
  key as a cookie (`SameSite=Strict`, `HttpOnly`, `Secure` behind https) and calls
  `/api/me/…`; `/api` takes POST only; `Origin` is checked against `--public-url`; the
  log hides keys. The app shows one who may only read nothing to type into and no
  control that changes (a test presses every control left and records the calls).
- Large workbooks: the engine keeps the workbook it read, and what `run` wrote, for the
  next reading (a few, while the file stays as it is); the regions are found once where
  no logic was set; the tables of before are compared by a mark, not held as copies.
  `run` of 500 000 rows 48.8 s (was 60.9), of 100 000 8.4 s (was 10.6); T4 holds these as
  fixed limits (≤ 50 s, ≤ 9 s, server ≤ 5 GB).
- Reading without waiting: the server answers several calls at a time (`XL_THREADS`);
  readings go beside readings, a change has the store alone, and a reading during a long
  change gets the last whole state at once (`.undo/.busy`; a page during a run of 100 000
  rows: 0.01 s). Who else is at the store is said (`state` gives `here`; »Auch hier:
  Ben« in the head). The app shows no change of others while a cell is typed into, and
  looks after each tool result in a conversation. Workbooks read are a small map.
- A history that holds: a journal (`.undo/journal`, only added to) says what was done,
  undone, redone, restored or taken in from outside, by whom and when; `state` and the
  app read it. Versions under a name (`mark`, `versions`, `restore`; tools
  `save_version`, `list_versions`, `restore_version`; `Store.mark/versions/restore/
  journal`; »Version speichern …« in the app), restored as a change undo takes back.
  Undoing someone else's change asks first. The history takes at most 200 steps and
  2 GB (`XL_UNDO_BYTES`), versions apart, and says how much it takes; the page without
  a server keeps history and versions in the browser (100 MB) and says when it cannot.
- Numbers in the format of the workbook: the notes carry `format` (of a column the format
  most of its cells have, of single values each cell's), kept by run, rename, move and
  detach; the app reads the frequent forms (places, thousands, percent, currency, dates)
  as Excel shows them here (`19,90 €`, `13,2 %`, `1.234`, `31.01.2026`). Without a
  workbook a number column gets a »Format« (`set_format`, `Store.set_format`), and the
  file for Excel writes it.
- Few things first: a new person sees a simple head (the file with »Gespeichert«,
  Daten | Mappe, undo and redo, »Daten aktualisieren …«, »Als Excel-Datei speichern …«,
  »Mehr«, »?«); the rest is under »Mehr«, »Alle Funktionen zeigen« is remembered. »?«
  explains the signs and colours. The host remembers for the person (`Host.recall`,
  `Host.remember`: localStorage, a settings file on the desktop): the name, the line
  closed, workbooks that do not calculate along. A test walks five ways through what
  the simple head shows (T9), another that every control of the full head is there.
- Filtered and sorted as in Excel, from the menu of a head: values ticked beside the data
  (with their counts and a search), above, below or between numbers, this month, last
  month, this year; »12 von 480 Zeilen« above the data and each filter a mark that takes
  it away. Views take `in` (one of some values; `null` for rows without one); typed,
  `= a; b; leer`.
- To someone who has only Excel: data without a workbook is saved as an Excel file of
  its own (»Als Excel-Datei speichern …«, `export`, `export_workbook`,
  `Store.to_excel`): a sheet with an Excel table for each table, single values as rows
  of name and value, formulas where Excel can have them (translated as `run` does),
  values where not, and the answer names those. Beside a workbook the analyses come as a
  file of their own. One table or a view as `.xlsx`, »CSV für Excel« (`;`, decimal
  comma, BOM), the whole table into the clipboard as Excel pastes it, the folder as Zip.
  A test reads the file back and compares tables, formulas and values;
  `tools/excel_export.py` checks it in Excel.
- An analysis needs no detach: a table made from others (grouped, filtered, joined)
  stands beside the workbook's tables in `data/`, follows them after every run
  (`tables::rederive`), and is changed like data alone (formula columns by names,
  names, order, types) without a question. What would change the workbook's tables
  asks first, before the name, and says what is true (»Ab hier arbeiten Sie ohne
  <Datei>.xlsx weiter …«). An analysis whose source is gone keeps its rows and says
  why (`failed`); the rest calculates on. A region is not named as an analysis, one
  renamed is read under its new name; single values are no source (`derive_cells`).
  `xl-mcp check` takes `kind: derived`; `Store.derive` works beside the workbook.
- Formulas in German, as Excel in German writes them: `SUMMEWENN(Sales[Region];"Nord";
  Sales[Umsatz])`, `0,19`, shown so in the formula line, the grid, the list of formulas
  and the workbook's cells, typed so (English names and commas are taken as well), kept
  and sent as Excel keeps them in the file. The server's `words` lists the German name of
  every function it offers, and a test holds that each has one, and each name one function.
- On arrival: the first run after a workbook is opened compares every formula cell with
  the value Excel stored, and the line above the data leads with it (»Alle 1.240
  berechneten Werte stimmen mit Excel überein«, or how many differ, with a way to the
  first); it says what the file holds that is not shown here (charts, pivot tables,
  macros, queries, functions not calculated) and that it comes back with the workbook
  (`arrival.json`, `Store.arrival`). »Gespeichert« in the head; »Als Excel-Datei speichern
  …« (also Ctrl/⌘ S) writes under a name of its own, never the original's; a first start
  offers a sample workbook.
- Refusals of the engine carry an id with their arguments in front of the English text
  (`no_column(Sales|qty): …`, see `xl_engine::said`); the app says them in German by the
  id, the server lists the ids (`codes`), and a test holds that each has German words.
  What has none yet is shown behind »Technischer Hinweis:«.
- Numbers as Excel shows them here: a decimal comma and points between thousands,
  WAHR/FALSCH, dates as 31.01.2026; typed, pasted and filtered in the same form, copied
  so that Excel pastes them as numbers. A test reads every form back as the value it was.
- The words of the app are those of Excel: a formula »rechnet sofort« or »rechnet über die
  Excel-Mappe« (calm while the workbook is current, a warning only while values wait for
  it), types are Text, Zahl, Zahl (ganz), Wahr/Falsch, Datum (as Polars names them, in the
  tip), Formel for Logik, Ansicht for Ausschnitt, Einzelwerte, gleiche Blätter, Ordner;
  »Auswerten« is said to be like a pivot table, with »Zeilen« and »Werte«. A test (T8)
  walks the screens and fails on a word of the technique beneath.
- A gallery of the app's parts (every kind, layout, tone and ground of a cell), drawn in
  tests of the page (also in a window as low as a chat gives it) and of the desktop app.
  The page's grid says to readers of the screen what it is (role grid, rows counted and
  placed), the desktop app's cells say their column, row and value; the colours the
  surfaces draw on each other are listed once and hold the contrast WCAG asks for.
- CI checks what can be checked without the corpus and without a screen: all Rust
  tests (with the workbooks of tests/m365), the package as released with all Python
  tests, the app's core against the real server, the page in Chrome and that the page
  kept in the repository is built from its sources, the module of the page without a
  server, and (allowed to fail for now) the package and the server on Windows.
- The app's controls have fixed ids (`Act.id`): the desktop menu bar is ordered by them
  (it had followed labels that were renamed), the page writes them as `data-id`, the
  desktop app as keys, and the tests of all three find controls by them or by the words
  of `words.dart`, where a control is renamed in one line.
- A plan takes the place of the workbook's values only where it gives them: tried in
  memory (the files get what holds afterwards), when plans are lifted after a run and
  when the data goes on without its workbook (which is calculated first if it is behind).
  A run without a change writes no file anew.
- The folder of a store as a promise for other programs (`docs/FORMAT.md`, format 1):
  where the tables are, what a note says, what is private. `xl-mcp check DIR` checks a
  folder against it. Stores written by the version of `1067b71` are read and worked on.
- One door for every change of a store, whoever makes it (the app, an agent, the Python
  package natively and on WebAssembly): it holds the store (a reader waits only for a
  change, a change waits at most 30 s and says who holds it), refuses a change on an
  older state, keeps the step and signs it. A change that fails leaves nothing behind.
  The Python package remembers the state it last read (`Store.reload()`); its
  `set_logic` goes through the engine. Opening a file again keeps the history. The
  states kept for undo are clones where the file system has them; where it has not, undo
  says when another program wrote into a file in place. In the browser without a server,
  one tab changes a folder, another one beside it reads it.
- Fixed: after someone else's change, rows picked by their number stayed picked (and
  could be deleted though they were other rows by then).
- Measured, and kept: `tools/test_all.sh` runs every test in order (Rust, Python, both
  WebAssembly modules, the app's core, page and desktop) and says per step what passed;
  `tools/measure.sh` writes what the gates hold to `measure/` (data calculated from its
  notes against the workbook, the way back to Excel, the engine against the values Excel
  stored, a large workbook in the server). `tests/m365` holds 23 small workbooks made as
  with Microsoft 365 and calculated and saved by Excel itself (`tools/make_m365.py`).
- A run says whether the workbook could be written onto its old file (`kept_base`); when
  not, charts, pivot tables and macros it had are gone, and the answer says so.
- Fixed: two formulas could be given a plan that calculated wrongly once the data
  changed: one that still read cells by their address, and one that held values of the
  data without saying which (found by the measurement above).
- Fixed: on the WebAssembly engine (the Polars of the Python environment) a list, array
  or struct value was taken leniently where the built-in engine refuses it (`[1, 2]` into
  a list of text), and a mistyped method of a Polars expression got no suggestion.
- The bridge (`skills/excel-bridge`): an agent on the person's own machine works through
  the excelinator page in a browser there, with nothing to install. `xl.py` (Python's
  standard library alone) shows the page, passes the agent's calls on to it (as commands
  or as an MCP server) and gives it the files of a folder, which stay on the disk.
- The page without a server can be installed and starts without the network (a
  Progressive Web App).
- The app: tables built in the grid, tables made from others (join, filter, group), a
  command field, formulas with a preview, pasting cells as a start, what a column holds,
  the history of changes, and one sheet instead of four levels.
- Data without a workbook: formulas by column names, new tables and columns.
- From the workbook to the data, for people who know Excel: the start is one list of what
  the folder holds, each with where it stands; a line above the data of a workbook says
  how far its formulas run here and leads to the one that needs the workbook; a switch
  »Daten | Mappe« says where one is; after a change everything is calculated at once,
  as in Excel (a workbook that takes long calculates when asked, and its values are
  marked until then); going on without the workbook says first what becomes of the
  formulas; the program page keeps what developers need one step further.
- A formula that looks something up in a table or counts over one (VLOOKUP, INDEX/MATCH,
  SUMIF) calculates along with every change though the store has its workbook: it gets
  the plan it would have without the workbook, where that gives the workbook's values,
  and the plan is made anew when the data it holds changes. A change of a workbook of
  500 000 rows calculates in 1 s where the workbook took 75 s.
- Fixed: a lookup into a column of another table that is named like the formula's own
  column found no such column.
- New numbers from a file built like the workbook (next month's file, or a CSV export):
  its rows come into the tables of the store; formulas, names, types and whatever was
  changed there stay. What it does is said before it is done.
- Several at the same data: every change in the history says when it was made and by
  whom; a page shows within seconds what someone else (a person, an agent) changed; a
  change made on a state that is no longer the store's is refused instead of hitting
  another row; programs on the same folder take turns (a lock).
- Fixed: data that went on without its workbook was no longer listed, and its workbook
  could be read anew over it without a question.
- Polars types in the app: an enum proposes its values and takes only those, a struct and
  a list show what they hold and give their fields as columns, dates are typed as they
  are written in German too, and what is no date is refused instead of written as empty.
- From the workbook to Polars: one sentence says how far it is, a formula shows itself as
  Polars writes it, and the program stands in the head and names the tables as the data does.
- Without a mouse: a way out of the grid (Escape, F6), the menus of a cell and a column
  by key, roles and announcements for screen readers on the page; colours with the
  contrast WCAG 2.1 AA asks for; one message at a time, and only for what went wrong.
- The desktop app (Flutter) is not part of this release.

## 0.1.0.dev1 (pre-alpha)

The first public version.

- Reading and writing `.xlsx` and `.xls`, with the interface of openpyxl (`xlcells.openpyxl`).
- A formula engine in Rust that calculates as Excel does; regions (tables, single cells,
  grids, sheets built alike) found in the sheets.
- Stores: Parquet files that carry their logic, recalculation without the workbook, the
  way back into the workbook in its layout, undo.
- Ports: a workbook as a Python project on Polars, checked against the workbook
  (`export_port`, `store.to_port`), and a guide for agents (`skills/excel-port`).
- The MCP server (`xlcells-mcp`, `xl-mcp`) for agents on the same machine and elsewhere,
  with the app as an MCP App.
- The app in the browser, in chats and on the desktop (macOS, Apple Silicon).
- One Python wheel for every processor: the engine as WebAssembly, run by wasmtime;
  folders for Windows x64 and ARM64 that need no installation.
