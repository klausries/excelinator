# xlframes – Anleitung

xlframes macht aus einer Excel-Mappe (`.xlsx`) eine Polars-Tabelle, die weiß, wie ihre
Zellen aussehen und welche Formeln in ihnen stehen. Man arbeitet damit wie mit Polars –
filtern, sortieren, rechnen, verbinden – und schreibt das Ergebnis zurück in die Mappe.
Was man nicht angefasst hat, bleibt so, wie es war.

xlframes ist reines Python. Es braucht nur `polars`, `openpyxl` und `pydantic`.

## Installation

```bash
pip install xlframes-0.1.0-py3-none-any.whl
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

**Grenze dieser Fassung:** Formeln werden nicht neu berechnet. Der Wert einer
Formelzelle ist der, den die Datei zuletzt gespeichert hat. Excel rechnet beim Öffnen
neu.

## Was mit den Formaten mitläuft

Diese Verben behalten Formate und Formeln:
- `filter`, `sort`, `head`, `tail`, `slice`, `limit`, `unique`, `reverse`
- `drop_nulls`, `fill_null`, `fill_nan`, `shift`, `sample`
- `join`, `join_asof`, `explode`, `top_k`, `bottom_k`, `with_row_index`, `cache`

`select`, `with_columns`, `drop` und `rename` behalten sie für alle Spalten, die ihren
Namen behalten. Eine neu berechnete Spalte bekommt das Standardformat.

Was Zeilen zusammenfasst (`group_by`, `pivot` …), passt nicht zu einzelnen Zellen. Dafür
gibt `lf.lazy_polars()` den gewöhnlichen `pl.LazyFrame` ohne die verdeckten Spalten
zurück. `df.to_polars()` tut das Gleiche für den `pl.DataFrame`.

## Schreiben

```python
data = df.write_xlsx("ziel.xlsx", sheet=None)  # gibt auch die Bytes zurück
```

- **Tabelle aus einer Mappe:** Sie ersetzt ihren alten Bereich in genau dieser Mappe.
  - Überschriften behalten ihr Format.
  - Spalten stehen, wo sie standen; neue kommen rechts dazu.
  - Zeilen, die herausgefiltert wurden, sind danach leer.
  - Zellen außerhalb des Bereichs und alles andere in der Mappe bleiben unverändert;
    unberührte Blätter bleiben Byte für Byte gleich.
- **Tabelle aus Polars** (`xf.from_polars(pl_df)`): Sie kommt in eine neue Mappe mit
  einem Blatt namens `sheet` (Vorgabe `Sheet1`).

Datum, Datum mit Uhrzeit, Uhrzeit und Dauer bekommen ein passendes Zahlenformat, wenn
die Zelle noch keines hat. Ein Datum vor 1900 lässt sich in Excel nicht als Datum
speichern; es wird als Text geschrieben.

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

Jedes Merkmal sagt, woher es kommt. Regeln mit eigener Formel kann diese Fassung noch
nicht entscheiden; sie stehen in `look.undecided`, und was sie setzen könnten, ist als
unsicher markiert (`certain=False`). Bei Pivot-Tabellen ist das Pivot-Format nicht
ausgerechnet; das ist ebenfalls vermerkt.

## Wie xlframes geprüft ist

xlframes ist der Nachbau eines Rechenkerns in Rust (excelinator) und an ihm gemessen,
Datei für Datei. Die Prüfmenge sind 3.426 Mappen: Testmappen von Apache POI, calamine
und rust_xlsxwriter sowie Enron- und Oracle-Mappen, die LibreOffice umgewandelt hat.

| Teil | Ergebnis |
|---|---|
| Formeln zerlegen und verschieben | 1.483.483 verschiedene Formeln, je viermal verschoben, gleich |
| Zellen, Stile, Zeilen, Spalten, bedingte Formate, Tabellen lesen | alle 3.426 Mappen gleich |
| Aussehen jeder Zelle | alle 3.426 Mappen gleich (ohne Zellen unter Regeln mit Formel) |
| Getypte Tabellen | 1.481 von 1.483 gleich; die 2 übrigen lehnt der Rust-Weg selbst ab |
| Speichern auf die Originaldatei | 1.483 Mappen: gleiche Dateiteile Zeichen für Zeichen |

**Wo xlframes bewusst anders arbeitet:** Mappen, deren Blätter oder Stilliste ihren
Namensraum mit Präfix schreiben (`x:worksheet`), schreibt der Rust-Kern ganz neu.
xlframes behält sie und setzt nur die neuen Teile mit eigener Namensraum-Angabe ein.

Der Code selbst wird so geprüft:
- `mypy` und `pyright` streng;
- `ruff` mit allen Regeln;
- `beartype` prüft in den Tests jede Typangabe bei jedem Aufruf;
- Importgrenzen sind festgelegt;
- 100 % Zweigabdeckung.

## Stand dieser Fassung (0.1.0)

**Enthalten:**
- Lesen von `.xlsx` (Werte, Formeln, Formate, Themen, Tabellen, bedingte Formate)
- das Aussehen jeder Zelle
- die lazy Polars-API mit Formaten und Formeln
- Speichern auf die Originaldatei und in neue Mappen
- die lange Zelltabelle

**Noch nicht enthalten:**
- Formeln neu berechnen
- Regeln mit Formel in bedingten Formaten entscheiden
- die openpyxl-ähnliche Fassade
- der Speicher aus Parquet mit Notizen
- `.xls`-Dateien

Diese Teile folgen in den nächsten Fassungen.
