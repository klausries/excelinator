# xlframes – Anleitung

xlframes macht aus einer Excel-Mappe (`.xlsx`) eine Polars-Tabelle, die weiß, wie ihre
Zellen aussehen und welche Formeln in ihnen stehen. Man arbeitet damit wie mit Polars –
filtern, sortieren, rechnen, verbinden – und schreibt das Ergebnis zurück in die Mappe.
Was man nicht angefasst hat, bleibt so, wie es war (zur einen Ausnahme siehe
»Die openpyxl-Fassade«, Speichern).

xlframes ist reines Python. Es braucht nur `polars`, `pydantic` und `typing-extensions`; die
Dateien liest und schreibt es selbst, ohne openpyxl.

## Installation

```bash
pip install xlframes-0.4.0-py3-none-any.whl
```

Python 3.11 oder neuer, Polars 2.x.

## Schnellstart

```python
import xlframes as xf

lf = xf.scan_xlsx("plan.xlsx", sheet="Daten")
print(lf.collect())

df = lf.filter(xf.col("region") == "Nord").with_columns(umsatz=xf.col("menge") * xf.col("preis")).collect()
df.write_xlsx("plan_neu.xlsx")
```

## Lesen

```python
xf.scan_xlsx(quelle, sheet=None, cells=None, header_rows=1)  # -> XlLazyFrame
xf.read_excel(quelle, sheet=None, cells=None, header_rows=1)  # -> XlFrame (gleich collect())
```

- `quelle`: Pfad, Bytes oder eine geöffnete Binärdatei.
- `sheet`: Name des Blatts oder seine Nummer ab 0. Ohne Angabe gilt das erste
  Arbeitsblatt.
- `cells`: der Bereich der Tabelle, z. B. `"A1:E20"`. Ohne Angabe nimmt xlframes den
  Block aller Zellen, die etwas enthalten.
- `header_rows`: wie viele Zeilen über den Daten die Spalten benennen. Bei mehreren
  Zeilen werden die Beschriftungen von oben nach unten mit Leerzeichen verbunden. Eine
  verbundene Überschrift über mehreren Spalten benennt jede davon.

Spalten ohne Namen heißen `column_1`, `column_2` …; doppelte Namen bekommen `_1`, `_2`
angehängt.

**Typen je Spalte:**

| Zellen enthalten | Polars-Typ |
|---|---|
| ganze Zahlen | `Int64` (außer die Datei schreibt `1.0`) |
| andere Zahlen | `Float64` |
| Zahlen mit Datumsformat | `Date`, `Datetime`, `Time` oder `Duration` |
| Wahrheitswerte | `Boolean` |
| Text oder gemischt | `String` |
| nichts | `Null` |

Leere Zellen und Fehlerwerte (`#N/A` …) sind `null`. Datumswerte liest xlframes so wie
openpyxl, einschließlich des 29. Februar 1900, den Excel kennt.

## Formate lesen

Jede Spalte trägt das Format ihrer Zellen unsichtbar mit. Gelesen wird es über
`xf.col(name).look`:

```python
df.select(
    xf.col("preis").look.bold,
    xf.col("preis").look.fill_color,  # "FFFF00"
    xf.col("preis").look.font_color,  # "000000"
    xf.col("preis").look.num_format,  # "#,##0.00"
    xf.col("preis").look.source("fill_color"),  # "theme 4 tint 0.6"
)
```

**Verfügbare Merkmale:**
- **Schrift:** `font_name`, `font_size`, `bold`, `italic`, `underline`, `strike`,
  `font_color`, `font_script`
- **Füllung:** `fill_pattern`, `fill_color`, `fill_background`
- **Rahmen:** `border_left`, `border_right`, `border_top`, `border_bottom`
- **Ausrichtung:** `horizontal`, `vertical`, `wrap`, `rotation`, `indent`, `shrink`
- **Zahlenformat:** `num_format`
- **Schutz:** `locked`, `hidden`

**Farben** stehen als `RRGGBB` da, so wie Excel sie zeigt. Themenfarben und ihre
Tönungen rechnet xlframes genau so um wie Excel. Getestet ist das an Farben, die Excel
selbst angezeigt hat. Indizierte Farben nehmen die Palette der Datei, automatische
Farben das, was Excel an der Stelle zeigt. Wie die Datei eine Farbe angibt, sagt
`look.source(...)`: `theme 4 tint 0.6`, `rgb FF0000`, `indexed 10` oder `auto`.

`look.<merkmal>` gibt das **eigene Format der Zelle** wieder, mit dem benannten Stil,
auf dem es beruht. Das ganze Aussehen einer Zelle mit Tabellenformat und bedingten
Formaten liefert der `Looker` (siehe unten).

## Formate setzen

```python
lf.with_columns(
    xf.col("umsatz").look.set(bold=True, num_format="#,##0.00 €", fill="FFF2CC"),
)
```

`look.set` nimmt diese Angaben:
- `bold`, `italic`
- `num_format`
- `fill` als `RRGGBB` oder `None` für keine Füllung
- `font_color`
- `h_align`, `v_align`, `wrap`

Alles andere am Format der Zelle bleibt. Neue Formate werden beim Schreiben hinten an
die Formate der Mappe angehängt; die vorhandenen ändern sich nicht.

## Formeln

```python
df.select(xf.col("summe").formula)  # "B2*C2" (ohne "="), null ohne Formel
```

Formeln wandern mit ihren Zeilen. Sortiert man die Tabelle und schreibt sie zurück,
verschiebt xlframes die relativen Bezüge so, wie Excel es beim Ausschneiden und
Einfügen tut. Aus `B2*C2` in Zeile 2 wird in Zeile 4 also `B4*C4`; feste Bezüge wie
`$B$2` bleiben.

Der Wert einer Formelzelle in `scan_xlsx` ist der, den die Datei zuletzt gespeichert hat.
Neu rechnen lässt sich die Mappe mit `wb.calculate()` in der openpyxl-Fassade (siehe
unten).

## Was mit den Formaten mitläuft

Diese Verben behalten Formate und Formeln:
- `filter`, `sort`, `head`, `tail`, `slice`, `limit`, `unique`, `reverse`
- `drop_nulls`, `fill_null`, `fill_nan`, `shift`, `sample`
- `join`, `join_asof`, `explode`, `top_k`, `bottom_k`, `with_row_index`, `cache`

Bei `join` und `join_asof` gilt das für die Spalten der linken Tabelle. Die rechte
bringt nur ihre Werte mit, auch wenn sie selbst aus einer Mappe kommt: Ihre Spalten
haben das Standardformat und keine Formeln.

`select`, `with_columns`, `drop` und `rename` behalten sie für alle Spalten, die ihren
Namen behalten. Eine neu berechnete Spalte bekommt das Standardformat. Bekommt eine
Spalte mit `with_columns` neue Werte, verliert sie ihre Formel; geschrieben werden dann
die Werte.

Was Zeilen zusammenfasst (`group_by`, `pivot` …), passt nicht zu einzelnen Zellen. Dafür
gibt `lf.lazy_polars()` den gewöhnlichen `pl.LazyFrame` ohne die verdeckten Spalten
zurück. `df.to_polars()` tut das Gleiche für den `pl.DataFrame`.

## Schreiben

```python
data = df.write_xlsx("ziel.xlsx", sheet=None)  # gibt auch die Bytes zurück
```

- **Tabelle aus einer Mappe:** Sie ersetzt ihren alten Bereich in genau dieser Mappe.
  - Überschriften behalten ihr Format. Bei mehreren Überschriftszeilen (`header_rows`)
    bleiben diese, wie sie waren; eine neue Spalte bekommt ihren Namen in der untersten.
    Eine umbenannte Spalte lässt sich dann nicht schreiben (Fehler).
  - Spalten stehen, wo sie standen; neue kommen rechts dazu.
  - Zeilen, die herausgefiltert wurden, sind danach leer.
  - Wächst die Tabelle (mehr Zeilen oder neue Spalten), darf sie nur in leere Zellen
    wachsen. Stünde sie auf Zellen mit Wert oder Formel, bricht das Schreiben mit einem
    Fehler ab, der die ersten dieser Zellen nennt.
  - Die Zellen einer entfernten Spalte (`drop`, `select`) werden geleert. Lesen
    Formeln noch daraus, bricht das Schreiben mit einem Fehler ab, der sie nennt.
  - Zellen außerhalb des Bereichs und alles andere in der Mappe bleiben unverändert;
    unberührte Blätter bleiben Byte für Byte gleich.
- **Tabelle aus Polars** (`xf.from_polars(pl_df)`): Sie kommt in eine neue Mappe mit
  einem Blatt namens `sheet` (Vorgabe `Sheet1`).

Dezimalzahlen (`Decimal`) werden Zahlen. Datum, Datum mit Uhrzeit, Uhrzeit und Dauer
bekommen ein passendes Zahlenformat, wenn die Zelle noch keines hat. Ein Datum vor 1900
lässt sich in Excel nicht als Datum speichern; es wird als Text geschrieben.

## Die Mappe als lange Zelltabelle

```python
cells = xf.read_cells("plan.xlsx")
```

Eine Zeile je Zelle, mit diesen Spalten:
- Lage: `sheet`, `sheet_name`, `row`, `col` (ab 0)
- Inhalt: `kind` (0 leer, 1 Zahl, 2 Text, 3 Wahrheitswert, 4 Fehler), `num`, `text`,
  `formula`
- Format: `is_date`, `num_format`, `style`
- Schreibweise: `float_text`, `array_ref`, `rich`

Das ist die verlustfreie Sicht auf die Daten.

## Die openpyxl-Fassade

Wer openpyxl kennt, kann mit `xlframes.openpyxl` so weiterarbeiten wie bisher. Die Fassade
hat dieselbe Oberfläche wie openpyxl und wie `xlcells.openpyxl` aus excelinator:

```python
import xlframes.openpyxl as xo

wb = xo.load_workbook("plan.xlsx")  # auch read_only=, data_only=, keep_vba=
ws = wb["Daten"]
ws["E2"] = "=C2*D2"
ws["E2"].font = xo.styles.Font(bold=True)
wb.calculate()  # rechnet alle Formeln (nicht in openpyxl)
print(ws["E2"].value, ws["E2"].internal_value)
wb.save("plan_neu.xlsx")
```

- **Zellen, Stile, Blätter:** wie in openpyxl, einschließlich zusammengeführter Zellen,
  Zeilen- und Spaltenformaten, Fixierung, Seitenlayout und Schutz.
- **Objekte:** Kommentare, Hyperlinks, Datenüberprüfung, bedingte Formate, Tabellen,
  definierte Namen, Bilder und Diagramme.
- **Speichern:** Was die Fassade nicht kennt, bleibt beim Speichern so in der Datei, wie
  es war (Pivot-Tabellen, Makros, Steuerelemente …). Ausnahme: Kommt eine Excel-Tabelle
  dazu oder wird eine länger (`ws.add_table`, `region.write`), lässt sich die Mappe nicht
  auf ihre Originaldatei schreiben. Dann schreibt die Fassade sie neu und warnt mit
  `xo.LostPartsWarning`, welche Teile dabei fehlen (»1 of 1 VBA macros«). xlcells tut
  dasselbe. Wer das ausschließen will, macht die Warnung zum Fehler:
  `warnings.simplefilter("error", xo.LostPartsWarning)`.
- **`wb.calculate()`:** rechnet die Formeln mit dem Rechenkern von xlframes. Die Antwort
  sagt, wie viele Formelzellen es gibt, wie viele gerechnet wurden und warum der Rest nicht.
  Zellen, die der Kern nicht rechnen kann, behalten ihren Wert, und Excel rechnet sie
  beim Öffnen.
- **Aussehen:** `ws.looks("A1:C10")` gibt das ganze Aussehen der Zellen wie der `Looker`.
- **Tabellen:** `ws.to_polars("A1:F40")` gibt einen Bereich als Polars-Tabelle.

## Regionen: Tabellen, Eingaben, Blöcke

`wb.regions` findet, was eine Mappe enthält:
- **Tabellen** (`table`): Spalten unter einer Überschriftenzeile, ob als Excel-Tabelle
  angelegt oder nur so aufgebaut;
- **Gruppen einzelner Zellen** (`cells`): Eingaben und Ergebnisse eines Modells, benannt
  nach ihrer Beschriftung oder einem definierten Namen;
- **Blöcke** (`block`): Raster von Werten ohne Überschrift.

```python
orders = wb.regions["Bestellungen"]
orders.columns  # Name, Spalte, Typ, Formel je Spalte, Ausnahmezeilen
df = orders.to_polars()
orders.write(df.filter(pl.col("menge") > 0))  # die Tabelle wird kürzer, Formeln folgen
wb.calculate()
wb.regions["Bestellungen"].verify(df)  # die Zellen, die abweichen

wb.evaluate({"Bestellungen": neue_daten})  # Daten einsetzen, rechnen, alle Regionen als Polars
```

Eine berechnete Spalte nennt ihre Formel auch mit Spaltennamen (`logic`, z. B.
`[@menge]*[@preis]`). Zeilen, die anders rechnen als ihre Spalte, stehen in `exceptions`.
Beim Schreiben behalten berechnete Spalten ihre Formel, eine Tabelle darf länger oder
kürzer werden, und Formeln, die ganze Spalten lesen, wandern mit.

## Der Speicher: Daten als Parquet, die Formeln reisen mit

`wb.to_store(ordner)` legt die Mappe als Speicher ab:
- `data/<Region>.parquet`: jede Region als Parquet-Datei;
- `model.json`: Regionen, Spalten, Typen und Formeln;
- `workbook.xlsx`: die Mappe als Form, in die die Daten zurückgehen.

Jede Parquet-Datei trägt in ihren Metadaten eine Notiz (Schlüssel `xlcells`). Sie sagt,
welche Spalten berechnet sind und wie. Ein Speicher von xlframes öffnet sich mit xlcells
und umgekehrt.

```python
store = wb.to_store("plan_speicher")  # oder xo.open_store("plan_speicher")
df = store.read("Bestellungen")  # Polars
store.write("Bestellungen", df.filter(pl.col("menge") > 0))
store.set_values("Modell", {"Steuersatz": 0.07})
store.run()  # Daten in die Mappe, alles rechnen, alles neu schreiben
store.recalculate()  # nur aus den Parquet-Dateien und ihren Notizen, ohne Mappe
store.patch("Bestellungen", set=[{"row": 0, "column": "menge", "value": 5}])
store.undo()  # die letzte Änderung zurück
store.journal()  # was wann geschah
wb2 = store.workbook()  # die Mappe mit den neuen Daten
```

- **Ohne Mappe weiter:** Nach `store.detach()` sind die Parquet-Dateien das Dokument.
  Dann gibt es:
  - Formeln mit Spaltennamen: `store.set_formula("Bestellungen", "netto", "menge*preis")`;
  - Polars-Ausdrücke als Formel: `'pl.col("umsatz").rolling_mean(3)'`;
  - neue Tabellen und Spalten, Spaltentypen, Zahlenformate, Schlüssel und Beziehungen,
    Kennzahlen;
  - Auswertungen aus anderen Tabellen (`store.derive`);
  - Umbauten (`store.reshape`: unnest, explode, pivot …).
- **Neue Daten einspielen:** `store.refresh("naechster_monat.xlsx", how="upsert", key="nr")`.
- **Zurück zu Excel:** `store.to_excel("tabellen.xlsx")` schreibt die Tabellen als eigene
  Mappe mit Formeln, wo Excel sie haben kann.
- **Dateien außerhalb eines Speichers:** `xo.recalculate([...])` rechnet Parquet-Dateien
  neu, solange sie ihre Notiz tragen. `xo.read_note(pfad)` liest die Notiz.

## Die Mappe als Polars-Programm und als Python-Projekt

```python
code = wb.to_polars_code("plan.xlsx")  # Quelltext; code.summary() sagt je Spalte, wie
store.to_port("plan_projekt")  # ein ganzes Projekt: Daten, Programm, run.py, check.py, Tests
```

`to_polars_code` schreibt jede berechnete Spalte und Zelle als Polars:
- `polars`: lesbar, mit Polars' eigenen Operationen;
- `plan`: die Übersetzung des Rechenkerns, ausgeschrieben;
- `engine`: der Wert wird beim Rechenkern erfragt.

Mit `accuracy="auto"` (Vorgabe) wird jede lesbare Form gegen die Mappe geprüft und, wo sie
abweicht, dem Rechenkern überlassen. Das erzeugte Programm lädt die Mappe mit
`xlframes.openpyxl`.

## Das ganze Aussehen einer Zelle

```python
from xlframes.xlsx import read_book
from xlframes.look import Looker, pivot_areas

data = open("plan.xlsx", "rb").read()
looker = Looker(read_book(data), pivots=pivot_areas(data))
look = looker.look(0, 4, 2)  # Blatt 0, Zeile 5, Spalte C (alles ab 0)
look.value("fill_color")  # die Farbe, wie Excel sie zeigt
look.attrs["fill_color"].source  # woher: default, style, cell, row, column, table, conditional
look.data_bar, look.icon, look.undecided
```

Der `Looker` setzt die Ebenen so zusammen wie Excel, von unten nach oben:

1. der Standard der Mappe;
2. bei Zellen ohne eigenen Eintrag das Format der Zeile oder der Spalte;
3. das Tabellenformat, mit allen eingebauten Vorlagen von Excel;
4. das eigene Format der Zelle mit ihrem benannten Stil;
5. die bedingten Formate: Regeln über Bereiche, Farbskalen, Datenbalken, Symbolsätze,
   leere Zellen, Fehler und Zeiträume.

Jedes Merkmal sagt, woher es kommt. Regeln mit eigener Formel entscheidet der Rechenkern
von xlframes für jede Zelle. Was er nicht rechnen kann, steht in `look.undecided`, und was
diese Regel setzen könnte, ist als unsicher markiert (`certain=False`). Bei
Pivot-Tabellen ist das Pivot-Format nicht ausgerechnet; das ist ebenfalls vermerkt.

## Wie xlframes geprüft ist

xlframes ist der Nachbau eines Rechenkerns in Rust (excelinator) und an ihm gemessen,
Datei für Datei. Die Prüfmenge sind 3.426 Mappen: 1.483 Testmappen von Apache POI, calamine
und rust_xlsxwriter (»Quellmappen«) sowie 1.943 Enron- und Oracle-Mappen, die LibreOffice
umgewandelt hat.

| Teil | Ergebnis |
|---|---|
| Formeln zerlegen und verschieben | 1.483.483 verschiedene Formeln, je viermal verschoben, gleich |
| Zellen, Stile, Zeilen, Spalten, bedingte Formate, Tabellen lesen | alle 3.426 Mappen gleich |
| Aussehen jeder Zelle, mit Regeln mit Formel | alle Quellmappen gleich |
| Getypte Tabellen | 1.481 von 1.483 gleich; die 2 übrigen lehnt der Rust-Weg selbst ab |
| Formeln rechnen | Quellmappen: 16.553 Formelzellen gleich; LibreOffice-Mappen: 1.783.382 gleich, keine abweichend |
| Speichern auf die Originaldatei | alle 3.426 Mappen: gleiche Dateiteile |
| Lesen und Schreiben der openpyxl-Fassade | 3.426 Mappen gelesen gleich; Schreiben in vier Arten von Änderungen über 2.050 Mappen gleich |
| openpyxl-Fassade als Ganzes | Quellmappen: 1.402 gleich wie xlcells, 103 lehnen beide ab, 1 offen |
| Regionen finden, lesen, schreiben, prüfen | Quellmappen gleich; LibreOffice-Mappen: 1.933 gleich, 10 nicht verglichen (über 15 Minuten) |
| Notizen der Parquet-Dateien, Neuberechnung ohne Mappe | Quellmappen: alle gleich, 2 lehnt der Rust-Weg selbst ab; LibreOffice-Mappen: rund 1.900 verglichen, keine Abweichung durch xlframes |
| Speicher: anlegen, schreiben, ändern, rechnen, zurücknehmen, umbenennen, auffrischen | je rund 20 Schritte: Testmappen gleich; Stichprobe aus Quell- und LibreOffice-Mappen ohne Abweichung des Speichers (Lauf nicht vollständig) |
| Tabellen ohne Mappe (Formeln mit Namen, Kennzahlen, Beziehungen, Umbau) | 3.632 Schritte über Szenarien und Mappen: gleich bis auf dieselben 8 Fehlermeldungen in anderer Schreibweise |
| Polars als Speicher-Backend (Parquet, Typen, Ausdrücke, Umbau) | 482 Fälle, 12 bekannte Unterschiede zwischen den Polars-Fassungen |
| Mappe als Polars-Programm | Quellmappen: 1.455 gleich (20.068 Spalten und Zellen), 28 lehnt der Rust-Weg selbst ab |
| `to_excel` und Python-Projekt | Quellmappen: 949 und 1.453 gleich; den Rest lehnt der Rust-Weg selbst ab |
| Tests der Speicher-Fassade von xlcells | 47 von 47 bestehen gegen xlframes |

**Wo xlframes bewusst anders arbeitet:**
- Mappen, deren Blätter oder Stilliste ihren Namensraum mit Präfix schreiben
  (`x:worksheet`), schreibt der Rust-Kern beim Speichern mit `write_xlsx` ganz neu. xlframes
  behält sie und setzt nur die neuen Teile mit eigener Namensraum-Angabe ein.
- Das Zip der gespeicherten Datei wird ganz neu gepackt; der Inhalt der Teile ist gleich.
- Fehlermeldungen sind teils anders formuliert.
- `.xls`-Dateien (Excel 97–2003) liest xlframes nicht.
- Ein Programm aus `to_polars_code` lädt die Mappe mit `xlframes.openpyxl`, nicht mit `xlcells`.


Der Code selbst wird so geprüft:
- `mypy` und `pyright` streng;
- `ruff` mit allen Regeln;
- `beartype` prüft in den Tests jede Typangabe bei jedem Aufruf;
- Importgrenzen sind festgelegt;
- 100 % Zweigabdeckung.

## Stand dieser Fassung (0.4.0)

**Enthalten:**
- Lesen von `.xlsx` (Werte, Formeln, Formate, Themen, Tabellen, bedingte Formate)
- das Aussehen jeder Zelle, auch unter Regeln mit Formel
- die lazy Polars-API mit Formaten und Formeln
- Formeln neu berechnen (`wb.calculate()`), mit denselben Funktionen wie der Rechenkern von excelinator
- die openpyxl-Fassade `xlframes.openpyxl`
- Regionen: Tabellen, Eingaben und Blöcke finden, als Polars lesen, schreiben, prüfen
- der Speicher aus Parquet mit Notizen, auch ohne Mappe weiterzuführen
- die Mappe als Polars-Programm und als Python-Projekt
- Speichern auf die Originaldatei und in neue Mappen
- die lange Zelltabelle

**Nicht enthalten:** `.xls`-Dateien (Excel 97–2003).

**Neu in 0.4.0** (nach einem Architekturreview; was Rust betrifft, ist im Rust-Kern von
excelinator gleich geändert):

- Ein Name in der Mappe (Blatt, Tabelle, Spalte) wird im erzeugten Polars-Programm nie zu
  Code, auch wenn er Zeilenumbrüche oder Steuerzeichen enthält. Eine präparierte Mappe
  konnte vorher über einen Blattnamen Python ausführen, sobald `to_polars_code()` lief.
- Beim Zurückschreiben eines Rahmens lehnt xlframes ab, was Daten zerstören würde: Zeilen
  oder Spalten, die auf gefüllte Zellen neben der Tabelle wachsen, und das Entfernen einer
  Spalte, aus der noch Formeln lesen. Die Meldung nennt die Zellen. Eine Spalte, die
  `with_columns` neu berechnet, verliert ihre alte Formel; mehrzeilige Kopfzeilen bleiben.
- `Store.write` lehnt Spalten ab, die die Tabelle nicht hat (vorher gingen deren Daten
  verloren). Ein abgebrochener Schritt im Speicher wird beim nächsten Zugriff
  zurückgenommen. Der Speicher ist auch unter Windows gesperrt.
- Wird eine Mappe neu geschrieben, warnt `LostPartsWarning`, was sie dabei verliert.
- Text wie `[1, 2]` wird beim Umstellen einer Spalte auf eine Liste als Liste gelesen.
- Lange Formeln mit vielen Operatoren (bis zur Länge, die Excel zulässt) werden gerechnet.
- openpyxl ist keine Abhängigkeit mehr; xlframes hat es nie importiert.

**Bekannte Grenzen** (gemessen, noch nicht behoben):

- **Tempo:** xlframes ist reines Python. Auf großen Mappen ist es deutlich langsamer als
  xlcells: Öffnen etwa viermal, neu rechnen etwa zehnmal, Speichern etwa zwölfmal, `run` im
  Speicher bis zwanzigmal, Lesen einer Mappe mit 60 MB Blatt-XML etwa achtmal. Zellen und ihr
  Aussehen lesen ist gleich schnell. `scan_xlsx` liest die ganze Mappe beim Aufruf;
  »lazy« ist die Arbeit danach, nicht das Lesen.
- **`XlExpr`** kann nicht alles, was ein `pl.Expr` kann: Es fehlen unter anderem `.str`,
  `.dt`, `.name`, die Operatoren `%`, `**`, `//` und die Verwendung in `pl.when`. Dafür
  `.to_polars()` nehmen und in Polars weiterarbeiten.
- **Rechnen in Runden:** Formeln, die Zeile für Zeile aufeinander aufbauen (ein Saldo aus
  dem Saldo der Zeile darüber), kommen nach 64 Runden nicht zur Ruhe, wenn es mehr als
  etwa 60 solcher Zeilen sind; die übrigen Zellen behalten ihren Wert und werden als nicht
  berechnet gemeldet. Das gilt für den Rust-Kern genauso.
- Sehr tief verschachtelte Funktionen (`SUM(SUM(…))` mit mehr als 15 Ebenen) brauchen
  exponentiell viel Zeit, auch im Rust-Kern.

**Neu in 0.3.1:** Spaltenbuchstaben gelten nur bis `XFD` (16.384) als Spalte, wie in Excel.
Tabellennamen wie `Table1` oder `Customers2` sind damit keine Zellbezüge mehr, und Formeln
über solche Tabellen bekommen Bezüge wie `Table1[Spalte]`. Der Rust-Kern von excelinator ist
gleich geändert.
