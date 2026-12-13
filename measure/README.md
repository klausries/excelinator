# Measurements

What the gates of the build plan hold (`~/.claude/plans/bauplan-haerten-und-oberflaeche.md`,
section 2). Written by `tools/measure.sh`; each file says in its first line how it was made.
A file changes only together with the change that moved its figures, and the commit says
where the cells went.

| File | Gate | What |
|---|---|---|
| `notes_check.tsv` | T2, T3 | data calculated from its notes against the workbook (Enron every 40th, LibreOffice oracle every 3rd, `tests/m365`): `different` must be 0; `done` of `cells` is the share calculated without the workbook; `why` lines are what keeps the rest |
| `shape_check.tsv` | T6 | the way back to Excel when a table gets rows and loses them again; and the runs that had to write the workbook afresh (not onto its old file) |
| `golden.tsv` | T2b | the engine against the values Excel stored (Enron `.xls`, `tests/m365`): `different` must be 0 |
| `big_time-<machine>.tsv` | T4 | a large workbook in the server: open, change, run, a page (also while a run is under way); memory of the server; the data calculating as the workbook does. Limits since stage 20: run of 500 000 rows ≤ 50 s, 100 000 ≤ 9 s, server ≤ 5 GB |
| `editor_time-<machine>.tsv` | P6 (editor's plan) | 1 000 000 rows of data without a workbook in the server: a page plain, with format, rules, checks and a measure, with a struct opened (each also the first page after the change, which works out what a page needs of all rows and keeps it for the next); the preview of a query (first 1 000 rows of its source). Limits: a dressed page at most 0.1 s over a plain one, the preview under 0.5 s |
| `excel_export.tsv` | stage 14 | a file of tables written for Excel (`tools/excel_export.py`, local, Excel on macOS): cells whose value Excel changed when it calculated must be 0 |
| `known.tsv` | T1, T5 | tests that cannot run on one of the ways, with the reason |
