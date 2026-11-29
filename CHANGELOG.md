# Changelog

## 0.1.0.dev2 (pre-alpha)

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
