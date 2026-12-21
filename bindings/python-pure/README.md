# xlframes

Excel-Mappen als Polars-Tabellen, die ihr Format behalten – in reinem Python.

xlframes liest eine `.xlsx`-Datei in Polars, lässt Sie damit arbeiten wie mit jedem
Polars-`LazyFrame` und schreibt das Ergebnis zurück. Dabei gehen weder Zahlenformate
noch Schriften, Füllfarben, Rahmen oder Formeln verloren, und alles andere in der Mappe
(Diagramme, Bilder, Kommentare, Pivot-Tabellen, Makros …) bleibt unberührt. Nur wenn sich
eine Mappe nicht auf ihre Originaldatei schreiben lässt (eine Excel-Tabelle kommt dazu oder
wird länger), schreibt xlframes sie neu und warnt mit `LostPartsWarning`, was dabei fehlt.

```python
import xlframes as xf

lf = xf.scan_xlsx("plan.xlsx", sheet="Daten")  # lazy, wie pl.scan_*
df = (
    lf.filter(xf.col("region") == "Nord")
    .with_columns(umsatz=xf.col("menge") * xf.col("preis"))
    .with_columns(xf.col("umsatz").look.set(bold=True, num_format="#,##0.00 €"))
    .collect()
)
df.select(xf.col("preis").look.fill_color)  # "DDEBF7" – Themenfarbe aufgelöst
df.select(xf.col("preis").look.source("fill_color"))  # "theme 4 tint 0.7999…"
df.select(xf.col("summe").formula)  # "B2*C2"
df.write_xlsx("plan.xlsx")  # zurück in die Mappe

import xlframes.openpyxl as xo  # dieselbe Oberfläche wie openpyxl

wb = xo.load_workbook("plan.xlsx")
wb.calculate()  # rechnet die Formeln, ohne Excel
wb.regions["Daten"].to_polars()  # die Tabelle als Polars
store = wb.to_store("plan_speicher")  # Parquet-Dateien, die ihre Formeln mittragen
store.recalculate()  # rechnet ohne Mappe
print(wb.to_polars_code("plan.xlsx"))  # die Mappe als Polars-Programm
```

Installation: `pip install xlframes-0.4.0-py3-none-any.whl`. Abhängigkeiten sind nur
`polars`, `pydantic` und `typing-extensions`; es gibt keinen nativen Code außer dem von Polars.
Die Dateien liest und schreibt xlframes selbst, ohne openpyxl.

Die ausführliche Anleitung steht in `docs/ANLEITUNG.md` (im Quellpaket und im
Repository unter `bindings/python-pure/docs/`).
