---
name: excel-bridge
description: Work on Excel workbooks (.xlsx, .xlsm, .xls) on this machine with nothing to install - open a workbook as data (tables, single cells, their formulas), read and change it, recalculate, build tables without a workbook, write the result back to Excel, port it to Python. The work is done by the excelinator page in a browser on this machine, where the person watches; this skill's program xl.py is the bridge to it. Use when asked to read, analyse, change, recalculate or migrate a spreadsheet and you can run commands on the person's own machine. Needs Python 3.8+ (or uv) and a browser there.
---

# Excel workbooks through the excelinator page

`xl.py` (beside this file) gives you excelinator's tools as commands. Nothing is
installed: the engine is a WebAssembly module inside a page that `xl.py` shows in the
person's browser, and the files stay in a folder of the machine. The person sees every
change in that page as you make it, and can work there too.

It only works where your commands run **on the person's own machine** (a browser there
must reach `127.0.0.1`). In a sandbox or a remote container, say so and stop.

## 1. Find something to run it with

Try in this order and use the first that works (`XL` stands for it below):

| check | then `XL` is |
|---|---|
| `python3 --version` says 3.8 or later | `python3 <this folder>/xl.py` |
| `python --version` says 3.8 or later | `python <this folder>/xl.py` |
| `py -3 --version` (Windows) | `py -3 <this folder>/xl.py` |
| `uv --version` | `uv run --no-project <this folder>/xl.py` (uv fetches a Python itself) |

On Windows, a `python` that only opens the Microsoft Store is not a Python. If nothing
works, **ask the person** whether you may install uv (one program, no administrator
rights; https://docs.astral.sh/uv/getting-started/installation/), and only after a yes
run its installer (`curl -LsSf https://astral.sh/uv/install.sh | sh`, on Windows
`powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`).
Do not install anything without asking.

## 2. Use the tools

Run the commands in the folder with the workbooks, or name it with `--folder DIR`.

```
XL tools                     every tool with its arguments, one line each
XL tools open_workbook       all a tool says, and its arguments in full
XL call list_workbooks
XL call open_workbook path=budget.xlsx
XL call describe store=budget.xlsx.store
XL call describe store=budget.xlsx.store region=Sales
XL call read_region store=budget.xlsx.store region=Sales limit=20
XL call change_rows '{"store": "budget.xlsx.store", "region": "Sales", "set": [{"row": 0, "column": "Units", "value": 120}]}'
XL call export_workbook store=budget.xlsx.store path=budget-new.xlsx
```

Arguments are `key=value` (a value that reads as JSON is JSON) or one JSON object; `-`
reads the object from stdin. The answer is printed; a failed tool ends with exit code 1
and says why.

The first command starts a small service in the background and opens the page
in the person's browser (`http://127.0.0.1:8790/`, with a key in the address the first
time: without it the service answers nobody); the very first time it also fetches
the page from the project's release on GitHub (about 9 MB, kept afterwards). Tell the
person that a browser tab will open and must stay open while you work.

## Rules

* **Files are named by their file name in the folder** (`budget.xlsx`), not by a path
  and not in a folder inside it. What the tools write (stores `*.store`, exported
  workbooks, CSV, Parquet, a port to Python) appears in that folder.
* **Read before you change**: `describe` with a region shows each column and the logic of
  every calculated one. Change data with `change_rows`, `append_rows`, `set_value`; logic
  with `set_logic`. Never edit the files of a store by hand.
* **The page must be open.** If a command says no page is open, ask the person to open
  the address it names and leave the tab in front or in a window of its own (a browser
  may put a hidden tab to sleep), then run the command again. `XL open` prints the
  address and shows it. Of several tabs the last one opened does the work.
* **"done, but not written"** means the change is made in the page but a file in the
  folder could not be replaced (it is open in Excel, say): ask the person to close it,
  then run the command again.
* `undo` reaches back as far as the page has been open on this folder; what must stay is
  kept with `save_version`.
* Other folders work the same way (`--folder`), one at a time in the page.
* If port 8790 is taken, use `--port N` on every command.
* `XL stop` ends the background service; it also ends by itself half an hour after the
  page was closed.

## As an MCP server (optional)

The same tools over MCP, for a client that wants a server instead of commands:
command `python3`, arguments `<this folder>/xl.py mcp --folder <the folder>`. The page
opens when the client connects.
