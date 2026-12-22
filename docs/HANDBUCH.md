# excelinator: Handbuch und Schnittstellen

Stand: Zweig `regions-store-mcp`, 22.11.2026. Dieses Handbuch beschreibt den Weg von einer Excel-Mappe zu Tabellen in
Polars und zurück. Das Lese-/Schreibmodul selbst (die openpyxl-Fassade) und die Messungen stehen in der
[technischen Notizen](TECHNIK.md).

Die Ausgaben in den Beispielen stammen aus einem Lauf mit genau diesen Befehlen.

## 1. Wozu

Eine Mappe hält Daten und Rechnungen in Zellen. excelinator nimmt sie auseinander in

- **Tabellen** (Polars-DataFrames, gespeichert als Parquet),
- **Logik** (je berechneter Spalte oder Zelle eine Formel, lesbar geschrieben),
- **die Mappe als Form**, in die beides zurückgeht, mit Layout und Formaten.

Ein Agent, ein Programm oder ein Mensch in der Web-App ändert Daten und Logik an den Tabellen. Die Rechnungen laufen
ohne Excel weiter, und die Mappe lässt sich jederzeit wieder ausgeben: gebaut wie das Original, mit den Daten von jetzt.

Drei Ebenen, dieselben Daten:

| Ebene | Was man sieht | Womit |
|---|---|---|
| Mappe | Blätter als Zellraster, Formeln, die erkannten Regionen | Web-App (»Mappe«), `read_range`, `store.set_cells` |
| Modell | Regionen, Stapel, Logik je Spalte und Zelle, Was sofort rechnet | Web-App (»Modell«), `describe`, `store.tables` |
| Daten | Tabellen als Parquet-Dateien mit ihrer Logik, auch ohne Mappe | Web-App (»Daten«), `read_region`, `change_rows`, `store.patch` |

## 2. Einrichten

Aus einem Release (ein Paket für jeden Prozessor; der Rechenkern ist WebAssembly, nichts wird gebaut):

    uv pip install xlcells-0.1.0.dev2-py3-none-any.whl       # die Bibliothek
    uv tool install xlcells-0.1.0.dev2-py3-none-any.whl      # der MCP-Server als Programm xlcells-mcp

Unter Windows ohne Installation: den Ordner `excelinator-…-windows-x64.zip` entpacken (siehe `docs/RELEASE.md`).

Aus dem Repository, für die Arbeit daran:

    uv sync                                    # im Wurzelverzeichnis: baut die Python-Pakete nach .venv
    cargo build --release -p xl-mcp            # der MCP-Server; er enthält auch die Web-App
    target/release/xl-mcp --app <Ordner>       # die Web-App: http://127.0.0.1:8787/

```python
import polars as pl
import xlcells.openpyxl as xo
```

`xlcells` ist das Lese-/Schreibmodul mit der openpyxl-Fassade. Alles, was rechnet oder Regionen findet, braucht
zusätzlich das Paket `xlcells_engine` (nutzt das Polars der Umgebung) oder `xlcells_engine_bundled` (bringt Polars mit).
pandas wird nicht bedient.

## 3. Der Weg an einem Beispiel

Die Mappe `model.xlsx` hat zwei Blätter:

- `Sales`: Kopfzeile `item, qty, price, amount`, vier Zeilen. `amount` ist `=ROUND(B2*C2*(1+Model!$B$1),2)`,
  heruntergezogen; in `D4` hat jemand die Formel mit dem Wert 99 überschrieben.
- `Model`: `Tax rate` 0,19; `Gross` `=SUM(Sales!D2:D5)`; `Today` `=TODAY()`.

### 3.1 Was die Mappe enthält

```python
wb = xo.load_workbook("model.xlsx")
print(wb.regions)
```

    <Region 'Sales' table Sales!A1:D5: item, qty, price, amount>
    <Region 'Model' cells Model!A1:B3: Tax rate, Gross, Today>

```python
wb.regions["Sales"].columns
```

    [<Column 'item' A String>, <Column 'qty' B Int64>, <Column 'price' C Int64>,
     <Column 'amount' D Float64 =ROUND([@qty]*[@price]*(1+Tax_rate),2) (1 exceptions)>]

Die Formel der Spalte steht in strukturierter Schreibweise da; `D4` ist als Ausnahme erkannt
(`<RowException D4 value>`). `wb.regions["Sales"].to_polars()` gibt die Tabelle als DataFrame.

### 3.2 Speicher anlegen

```python
store = wb.to_store("store")
print(store)
```

    <Store store>
      Sales (table Sales!A1:D5)
        item: String
        qty: Int64
        price: Int64
        amount: Float64  =ROUND([@qty]*[@price]*(1+Tax_rate),2)
      Model (cells Model!A1:B3)
        Tax rate: Float64
        Gross: Float64  =SUM(Sales[amount])
        Today: Null  =TODAY()

Auf der Platte:

    store/
      model.json            Regionen, Typen, Logik (zum Lesen und Ändern)
      workbook.xlsx         die Mappe als Form
      notes.json            Kopie der Notizen
      data/Sales.parquet    eine Datei je Region
      data/Model.parquet

### 3.3 Lesen

```python
store.read("Sales")      # Tabelle: ihre Spalten
store.read("Model")      # Einzelzellen: eine Zeile je Zelle
store.values("Model")    # Einzelzellen als dict
```

    ┌──────────┬──────┬─────────┬────────┬──────┐
    │ name     ┆ cell ┆ dtype   ┆ number ┆ text │
    ╞══════════╪══════╪═════════╪════════╪══════╡
    │ Tax rate ┆ B1   ┆ Float64 ┆ 0.19   ┆ null │
    │ Gross    ┆ B2   ┆ Float64 ┆ 115.66 ┆ null │
    │ Today    ┆ B3   ┆ Null    ┆ null   ┆ null │
    └──────────┴──────┴─────────┴────────┴──────┘
    {'Tax rate': 0.19, 'Gross': 115.66, 'Today': None}

### 3.4 Daten ändern und neu rechnen, ohne Mappe

```python
store.write("Sales", pl.DataFrame({
    "item": ["a", "b", "c", "d", "e"], "qty": [1, 2, 3, 4, 10], "price": [2.0, 2.0, 2.5, 1.0, 3.0]}))
store.set_values("Model", {"Tax rate": 0.07})
store.recalculate()
```

    {'done': [('Sales', 'amount'), ('Model', 'Gross')],
     'kept': [('Model', 'Today', 'TODAY()', 'volatile function: the value depends on the moment or on chance; …')],
     'from_kept': []}

`recalculate` rechnet aus den Parquet-Dateien und ihren Notizen allein. `amount` ist für fünf Zeilen neu gerechnet,
`Gross` danach. `Today` hat keinen Plan und behält seinen Wert, mit Grund.

### 3.5 Logik ändern und zurück in die Mappe

```python
store.set_logic("Sales", "amount", "[@qty]*[@price]*(1+Tax_rate)")
store.run()
```

    {'formula_cells': 6, 'computed': 5,
     'not_computed': {'volatile function: …': 1},
     'regions': {'Sales': 5, 'Model': 3}, 'logic_changed': [('Sales', 'amount')]}

`run` setzt Daten und Logik in die Mappe, rechnet jede Formel und schreibt Parquet, Modell und Mappe neu. In der Mappe
steht danach:

    D2 =B2*C2*(1+'Model'!$B$1)     D4 99     D6 =B6*C6*(1+'Model'!$B$1)     Model!B2 =SUM(Sales!D2:D6)

Die Tabelle ist um eine Zeile gewachsen, die Formel ist mitgezogen, die Summe folgt dem neuen Bereich, `D4` ist
geblieben. `store.workbook()` gibt die Mappe, `store.workbook().save("neu.xlsx")` schreibt sie.

## 4. Die App: im Browser, im Chat, auf dem Desktop

Eine App, drei Oberflächen. Was die App zeigt und tut, steht einmal im gemeinsamen Kern (`app/core`, Dart); jede
Oberfläche zeichnet nur.

| Oberfläche | Start | Weg zur Engine |
|---|---|---|
| Browser | `xl-mcp --app <Arbeitsordner> [--port 8787]`, dann die genannte Adresse | HTTP zum Server (`POST /api/…`) |
| Chat (MCP App) | der Agent ruft `show_app`; der Chat zeigt die App im Gespräch | über den Chat an das Werkzeug `app_call` |
| Desktop (Windows, macOS) | `flutter run -d macos` in `app/desktop` | eingebaut (`flutter_rust_bridge`), kein Server |
| Browser ohne Server | die Dateien aus `target/site` (`tools/build_site.sh`) von irgendeinem Dateiserver, z. B. `python3 -m http.server -d target/site` | das WebAssembly-Modul `xlcells.wasm` in der Seite selbst, mit Polars darin |
| Browser neben der Brücke | `xl.py` (Skill `excel-bridge`, Abschnitt 7) öffnet `http://127.0.0.1:8790/` | dasselbe Modul in der Seite; die Dateien liegen in einem Ordner des Rechners |

`xl-mcp --app` startet den Server nur für den eigenen Rechner (`127.0.0.1`, ohne Anmeldung). Die App ist Teil des
Programms; zum Bauen des Servers braucht es kein Dart (die gebaute App liegt in `crates/xl-mcp/web/`).
`<Adresse>/app/local/chat.html?store=<Name>.store` zeigt die App so, wie ein Chat sie einbettet: in einem
abgeschotteten Rahmen ohne eigenen Netzzugang. Die Desktop-App fragt beim ersten Start nach einem Arbeitsordner
(»Ordner …« wechselt ihn); was sie exportiert, zeigt sie im Finder oder Explorer.

Die App ist für Excel-Nutzer gebaut und ist ein Blatt: Das Raster der Daten ist die App. Sie ist angeordnet wie
Excel 365: Wer Excel kennt, findet einen Befehl dort, wo Excel ihn hat, unter dem Namen, den er dort hat
(`measure/excel_words.tsv` legt das je Befehl fest; ein Test hält es).

- **Titelzeile** (grün, wie die Titelleiste von Excel): die Daten, das Befehlsfeld (wie das Suchfeld oben in Excel;
  Strg/⌘ K), »Gespeichert«, wer sonst gerade hier ist, »Mappe nicht aktuell« mit »Jetzt rechnen«, Rückgängig und
  Wiederholen.
- **Menüband** (das vereinfachte von Excel 365: eine Zeile Befehle unter den Reitern, in Gruppen):
  »Datei« · »Start« (Zwischenablage, Zahl, Zellen, Bearbeiten) · »Einfügen« (Tabelle, PivotTable, Spalte;
  Diagramme) · »Daten« (Daten abrufen, Sortieren und Filtern, Datentools) · »Formeln« (Formeln anzeigen, Neu
  berechnen, Programm) · »Ansicht« (Daten oder Mappe, Spaltenkarte, Versionsverlauf, Zeichen und Farben, neue
  Ansicht). Mit einer Tabelle erscheint »Tabellenentwurf« (Tabellenname, Mit PivotTable zusammenfassen, Duplikate
  entfernen, Ergebniszeile und Schaltfläche »Filter« an und aus, Exportieren), mit einer PivotTable
  »PivotTable-Analyse« (Name, Aktualisieren, Datenquelle ändern, Feldliste, Exportieren). Was für eine Spalte gilt,
  wirkt auf die gewählte; ohne Wahl steht der Befehl abgeschaltet da und sagt im Tooltip, worauf er wartet. Der
  gewählte Reiter wird gemerkt; die Pfeiltasten gehen von Reiter zu Reiter. Die Menüleiste des Mac folgt den Reitern.
- **»Datei«** öffnet wie in Excel eine eigene Seite: Ihre Datenbank (jede Tabelle mit Art, Zeilen, Spalten und
  Herkunft; »Ändern …« gibt einer Tabelle der Mappe einen anderen Bereich; der Ordner, in dem andere Programme die
  Tabellen lesen), die Mappe und »Ohne Mappe weiterarbeiten …«, Versionsverlauf, »Speichern unter …«, Öffnen (alle
  Dateien), Für Entwickler und Agenten. »← Zurück« führt zu den Daten.
- **In drei Schritten zur Datenbank.** Die Startseite nennt sie: ① Mappe öffnen, ② Tabellen bestätigen, ③ Auswerten.
  Über den Daten einer geöffneten Mappe zeigt eine Zeile, wo man auf dem Weg steht; »② Tabellen bestätigen« zeigt auf
  der Seite »Datei«, was erkannt wurde, »Alle übernehmen« übernimmt es, »③ PivotTable einfügen« fasst die Tabelle
  zusammen. Die Zeile verschwindet, wenn der Weg gegangen ist, oder mit »×«.
- **Tabelle erstellen** (Einfügen › Tabelle, Strg+T): wie der Dialog von Excel – »Wo sind die Daten für die
  Tabelle?« (vorgeschlagen: die gezeigte Tabelle oder, auf einem Blatt, die um die gewählte Zelle), »Tabelle hat
  Überschriften«, Name. Der Bereich wird eine Excel-Tabelle der Mappe; was die App dort vorher erkannt hatte, wird um
  sie herum neu erkannt, die übrigen Tabellen bleiben, Auswertungen rechnen neu; ein Schritt für »Rückgängig«.
  Daten ohne Mappe bekommen hier eine neue, leere Tabelle.
- **Tasten wie in Excel:** Strg+T Tabelle, Strg+Umschalt+L Filter an und aus, Strg+H Ersetzen, F9 Neu berechnen,
  Alt+F1 Diagramm, Strg/⌘ S Speichern unter, Strg/⌘ Z und Y; jede steht im Tooltip ihres Befehls (außer in einem
  Feld, wo die Tasten dem Feld gehören).

| | |
|---|---|
| ![Eine geöffnete Mappe: Titelzeile, Band mit »Start«, darunter der Weg in drei Schritten und die Tabelle](images/app-1-geoeffnet.png) | ![Die Seite »Datei«: Ihre Datenbank mit den erkannten Tabellen, »Alle übernehmen«, die Mappe, Versionsverlauf](images/app-2-datei.png) |
| ![»Tabelle erstellen« wie in Excel: Bereich, Tabelle hat Überschriften, Name](images/app-5-tabelle-erstellen.png) | ![Eine PivotTable mit ihrem Reiter »PivotTable-Analyse« und der Feldliste über den Zeilen](images/app-3-pivottable.png) |

»?« (Ansicht › Zeichen und Farben) erklärt neben den Daten die Zeichen und Farben (ƒ, die Plaketten, kursiv, blau,
▲ ▼, ×, +, Σ, die Rahmen in der Mappe). Gemerkt wird je Person: im Browser im Browser, auf dem Desktop in
`Application Support/excelinator/settings.json` (Windows: `%APPDATA%\excelinator`), sonst für die Sitzung; dort
stehen auch der Name für den Verlauf, der gewählte Reiter, die geschlossenen Zeilen und Mappen, die nicht mitrechnen.

**Eine Mappe öffnen und mit ihr arbeiten.** Die Startseite zeigt in einer Liste, was im Arbeitsordner liegt, und zu
jedem den Stand: »noch nicht geöffnet«, »geöffnet«, »geöffnet, arbeitet ohne die Mappe«, »nur Daten, ohne Mappe«.
»öffnen« liest die Mappe; der Name führt später dorthin zurück, wo man war; »neu einlesen …« fragt, bevor es ersetzt,
was hier geändert wurde. Über den Daten einer Mappe steht eine Zeile, bis man sie schließt: »Aus sales-plan.xlsx:
2 Tabellen. 6 von 6 Formeln rechnen sofort (100 %).« Braucht eine Formel die Mappe, steht das dort, und »zeigen«
springt zu ihr und nennt den Grund. Wie in Excel rechnet nach einer Änderung alles sofort mit, auch was nur die Mappe
rechnet (die Änderung und das Rechnen sind ein Schritt für »Rückgängig«). Braucht eine Mappe dafür länger als
zweieinhalb Sekunden, rechnet sie von da an erst auf »Neu berechnen« (Formeln, F9); bis dahin stehen die betroffenen Werte kursiv
und grau da, und im Kopf steht »Mappe nicht aktuell«.

**Ohne Maus.** Im Raster wandern Pfeile, Tab und Enter von Zelle zu Zelle, wie in Excel; Escape verlässt das
Raster, F6 geht von Teil zu Teil (Befehlsfeld, Raster, Reiter). Umschalt+F10 oder die Menütaste öffnet das Menü der
gewählten Zelle, Alt+Pfeil unten das ihrer Spalte; im Menü gehen die Pfeile durch die Zeilen, Pfeil rechts öffnet ein
Untermenü, Escape schließt es. Was gelungen ist, steht in der Statuszeile; nur ein Fehler erscheint zusätzlich als
Meldung über der Seite, und nur der letzte. Beides wird Screenreadern angesagt (im Browser; Raster, Menüs und Reiter
tragen dort ihre Rollen). Die Farben haben in beiden Schemata den Kontrast, den WCAG 2.1 AA verlangt; ein Test
rechnet das für die Farbliste nach.

**Ankunft.** Beim ersten Rechnen nach dem Öffnen vergleicht der Rechenkern jede Formelzelle mit dem Wert, den Excel in
der Datei gespeichert hat. Die Zeile über den Daten beginnt damit: »Alle 1.240 berechneten Werte stimmen mit Excel
überein« oder »3 Werte weichen von Excel ab« mit einem Verweis zur ersten Zelle (wie weit die Formeln ohne Excel
rechnen, steht im Tooltip). Enthält die Datei Diagramme, Pivot-Tabellen, Makros oder Abfragen, sagt die Zeile, dass sie
in der Mappe bleiben und beim Speichern als Excel-Datei wieder mitkommen; ebenso, wie viele Zellen Funktionen benutzen,
die hier nicht gerechnet werden (ihre Werte bleiben, wie Excel sie gespeichert hat). Der Speicher hält das in
`arrival.json` fest (Python: `store.arrival`). Im Kopf steht »Gespeichert«: Jede Änderung ist sofort gespeichert, die
geöffnete Datei bleibt, wie sie war. »Datei › Speichern unter …« (auch Strg/⌘ S) schreibt die Mappe mit den Daten von
jetzt unter einem eigenen Namen (vorgeschlagen: »<Name> (bearbeitet).xlsx«; den Namen des Originals nimmt es nicht);
die geschriebene Datei steht bis zur nächsten Änderung als Verweis im Kopf. Gibt es Auswertungen, kommen sie als eigene
Datei mit (`<Name>.Auswertungen.xlsx`); die Mappe selbst bleibt gebaut, wie sie war. Daten ohne Mappe speichert
derselbe Knopf als neue Excel-Datei: je Tabelle ein Blatt mit einer Excel-Tabelle (Name wie die Tabelle, Kopf
fixiert), Einzelwerte als Zeilen aus Name und Wert, Datumswerte im kurzen Datum des Ortes. Berechnete Spalten werden
Formeln, wo Excel sie haben kann (so übersetzt wie beim Rechnen der Mappe: Spalten der eigenen Zeile, andere Tabellen
als `Tabelle[Spalte]`, Einzelwerte über ihre Zelle). Eine Auswertung, die eine Tabelle der Datei gruppiert (eine
PivotTable, auch mit Kennzahlen), bekommt ihre Werte als Formeln über diese Tabelle: SUMMEWENNS, ZÄHLENWENNS,
MITTELWERTWENNS, MINWENNS, MAXWENNS, für eine Kennzahl aus einer Rechnung SUMMENPRODUKT. Ändert jemand in Excel die
Daten, rechnet die Auswertung mit; ihre Zeilen sind die Gruppen beim Speichern, und Zeilen, die unten an die
Quelltabelle angehängt werden, kommen in den Bereichen der Formeln nicht vor. Als Werte kommen andere Auswertungen
(mit Verbindung, Filter, Gruppen nach Monat …), Median und Polars-Ausdrücke, Spalten mit Zeilen eigener Formel und
Formeln, die etwas nennen, das nicht in der Datei ist; die Meldung nennt sie. Ein
Rücklesetest öffnet die Datei wieder und vergleicht Tabellen, Formeln und Werte. Ein leerer Ordner zeigt beim ersten Start
drei Sätze und »Beispielmappe öffnen«.

**Wenn etwas nicht geht.** Der Rechenkern lehnt in Englisch ab (Agenten lesen es) und stellt den häufigen Ablehnungen
eine feste Kennung mit ihren Angaben voran, etwa `no_column(Sales|qty): "Sales" has no column "qty"`. Die App sagt
danach auf Deutsch, was los ist (»»Sales« hat keine Spalte »qty«.«); für jede Kennung, die der Server kennt (Aufruf
`codes`), verlangt ein Test eine deutsche Fassung. Was noch keine hat, steht hinter »Technischer Hinweis:«.

**Zahlen wie in Excel.** Zahlen stehen mit Komma und Punkten zwischen den Tausendern (`1.234,5`), Wahrheitswerte als
WAHR und FALSCH, Datumsangaben als `31.01.2026`. Getippt wird ebenso: `1.234,5`, `1234,5` und `2.5` sind Zahlen (ein
Punkt trennt Tausender nur, wo er so steht: `1.234` ist eintausendzweihundertvierunddreißig), `31.1.2026` ist ein Datum,
im Filter `> 1.000` und `< 31.01.2026` ebenso. Kopiert wird in derselben Form, sodass Excel die Werte als Zahlen einfügt.
Das Blatt der Mappe zeigt die Zellen, wie die Mappe sie formatiert.

**Tabellenbezüge.** Formeln, die Excel-Tabellen beim Namen nennen (`=SUMME(Umsätze_2024[amount])`,
`=[@qty]*[@price]` in der Datei als `Tabelle[[#This Row],[qty]]`, `[#Daten]`, `[#Ergebnisse]`, auch Tabellennamen
mit Punkt oder Umlaut), rechnet der Rechenkern und übersetzt sie in Pläne; dafür liest er die Tabellen der Datei und
setzt für jeden Bezug den Bereich ein, für den er steht. In der Datei bleiben die Formeln, wie sie geschrieben sind.

**Neuere Funktionen.** XVERWEIS, XVERGLEICH, WENNNV, WENNS, ERSTERWERT, LET, TEXTKETTE (ohne Bereiche) und RANG.GLEICH
schreibt der Rechenkern in seiner Arbeitskopie mit den klassischen Funktionen (WENNNV als `WENN(ISTNV(…))`, XVERWEIS
als `INDEX(…; VERGLEICH(…; 0))`, LET durch Einsetzen der Namen) und rechnet und übersetzt sie so; in der Datei bleiben
sie, wie sie geschrieben sind. Formen, die nicht dasselbe sind, bleiben bei Excel: XVERWEIS mit Suchmodus, von hinten
oder mit mehreren Ergebnisspalten. MAXWENNS, MINWENNS und TEXTVERKETTEN rechnet der Rechenkern noch nicht.

**Pivot-Tabellen.** Beim Öffnen liest der Speicher jede Pivot-Tabelle der Datei: woraus sie gemacht ist, ihre
Zeilen-, Spalten- und Wertfelder. Ist sie aus einer Tabelle gemacht, die hier eine Tabelle ist, und hat sie nur
Zeilenfelder und Werte (Summe, Anzahl, Mittelwert, Max, Min), bietet die Zeile über den Daten »Pivot ›Umsatz je
Region‹ hier als Auswertung öffnen«: eine Auswertung mit denselben Zeilen und Werten, die den Daten folgt. Sonst sagt
die Zeile, warum sie in der Mappe bleibt (Spaltenfelder, berechnete Felder, Filter, Gruppen, Werte als Anteil, eine
andere Funktion, Daten aus einer anderen Datei). Die Pivot-Tabelle selbst bleibt in jedem Fall in der Mappe.
`arrival.json` hat sie unter `pivot_tables` (mit `spec`, der Ableitung für `derive`, wo es geht).

**Wenn ein Plan nicht hält.** Manche Formeln rechnen hier nur für die meisten Werte genau wie Excel: SUMMEWENN mit
einem Kriterium, das einen Platzhalter (`*`, `?`) oder einen Vergleich (`>10`) enthält, ein Suchwert mit Platzhalter.
Trifft die Neuberechnung auf so einen Wert, behalten genau diese Zeilen ihre Werte (mit Mappe die von Excel), alle
anderen werden gerechnet; die Spalte zeigt »1 Zeile rechnet über die Excel-Mappe« (ohne Mappe: »1 Zeile nicht
berechnet«) und im Hinweis Grund und Zeile. Ein Einzelwert, für den der Plan nicht gilt, wird nicht gerechnet. Das steht neben den
Notizen (`held.json`) und gilt auch, wenn die Daten neu gelesen werden, bis die Spalte wieder rechnet.

**Was sofort rechnet.** Wie weit eine Mappe ohne Excel rechnet, sagt überall derselbe Satz: »3 von 4 Formeln rechnen
sofort (75 %); eine rechnet über die Excel-Mappe«. Er steht in der Zeile über den Daten, über der Liste unter
»Formeln« und über dem Programm. Eine Formel trägt entsprechend »rechnet sofort« (das Ergebnis ist dasselbe wie in
Excel) oder »rechnet über die Excel-Mappe« (mit dem Grund, wenn man darauf zeigt); das ist kein Fehler: Die Mappe
rechnet nach jeder Änderung von selbst mit. Nur wenn Werte noch auf die Mappe warten, steht dort als Warnung »wartet
auf die Mappe«. Typen heißen wie in Excel (Text, Zahl, Zahl (ganz), Wahr/Falsch, Datum); wie Polars sie nennt, steht
im Tooltip der Spalte. In der Formelzeile zeigt »als Polars« unter der Excel-Formel, wie Polars sie
schreibt: derselbe Text, der im Programm steht. Das Programm nennt die Tabellen so, wie die Daten sie nennen; ist
es älter als die Daten (eine Tabelle heißt inzwischen anders), sagt es das und lässt sich neu erzeugen. In einem schmalen Fenster bricht der Kopf in eine zweite Zeile um. Unten steht eine Statusleiste
mit der letzten Meldung. Ist das System dunkel
eingestellt, ist es die App auch (im Chat folgt sie dem Chat).

Was folgt, gilt für alle drei. Abweichungen: Im Chat gibt es kein Hochladen und keine Adressen; auf dem Desktop fragt
die App in eigenen Fenstern statt auf der Seite.

**Start.** Neben Excel-Mappen stehen dort Parquet- und CSV-Dateien des Arbeitsordners; »öffnen« macht aus einer
solchen Datei einen Daten mit einer Tabelle (CSV: Trennzeichen `;`, Tabulator oder `,` wird erkannt, mit `;`
gilt das Komma als Dezimalzeichen, die Typen der Spalten ergeben sich aus ihren Werten). »Neue Tabelle …« legt
einen leeren an. Im Browser ohne Server bleiben die Dateien von einer Sitzung zur nächsten im Speicher des Browsers
für die Seite; in Chrome und Edge nimmt »Ordner öffnen …« einen Ordner des Rechners als Arbeitsordner und schreibt
Änderungen dorthin. Die Desktop-App hat eine Menüleiste mit denselben Befehlen (Cmd+Z, Umschalt+Cmd+Z, Cmd+1 bis 4
für Formeln, Mappe und Programm, Cmd+O, zuletzt geöffnete Ordner).

**Einfügen als Anfang.** Auf der Startseite steht oben ein Feld: Zellen in Excel kopieren und einfügen (Strg/Cmd+V)
macht daraus sofort einen Daten »Eingefügt« mit einer Tabelle. Die erste Zeile gibt die Spaltennamen, wenn sie
keine Zahl und kein leeres Feld enthält (sonst heißen die Spalten `spalte1` …); ein Komma zwischen Ziffern gilt als
Dezimalzeichen. Im Browser nimmt das Feld auch eine Datei, die man darauf zieht; auf dem Desktop gibt es dafür den
Knopf »Aus der Zwischenablage einfügen«.

**Befehlsfeld.** Strg/Cmd+K setzt den Cursor hinein. Man tippt, was geschehen soll; was passt, wird vorgeschlagen,
Enter tut das Erste. Vorgeschlagen wird alles, was der Bildschirm bietet (Knöpfe, die Menüs der Spalten als
`menge › Absteigend sortieren`, die Tabellen als »Gehe zu …«), dazu Sätze: `filter region = nord`,
`filter name enthält ü`, `suche müller`, `betrag = menge*preis` (neue Spalte oder neue Formel einer vorhandenen).

**Formel mit Vorschau.** Während in der Formelzeile eine Formel getippt wird, zeigt die Spalte schon, was sie ergäbe
(blau hinterlegt, kursiv), und rechts in der Zeile stehen die ersten Werte oder was an der Formel nicht stimmt.
Übernommen ist sie erst mit Enter oder »✓ Übernehmen«; Esc oder »✕ Verwerfen« lässt sie fallen. Die Spalten, die die
Formel nennt, haben je eine Farbe am Spaltenkopf; ein Klick auf einen Spaltenkopf schreibt die Spalte an die Stelle
des Cursors. Mit Mappe prüft die Vorschau nur, ob die Formel sich liest (rechnen ist dort Sache der Mappe).

**Spalte.** Der Knopf zeigt neben den Daten, was die gewählte Spalte enthält: Anzahl, verschiedene, leere; bei Text
und wenigen Zahlen die häufigsten Werte mit ihrer Anzahl, bei vielen Zahlen acht Bereiche gleicher Breite. Ein Klick
auf einen Wert oder Bereich filtert die Zeilen (noch einmal: alle). Der Filter einer Spalte nimmt dafür auch mehrere
Bedingungen mit »und«: `>= 2 und < 5`.

**Verlauf.** Der Knopf zeigt neben den Daten die Änderungen bisher, die letzte oben; darüber, was zurückgenommen
wurde. Ein Klick auf eine Änderung zeigt den Stand danach, nur zum Ansehen: geänderte Zellen sind hinterlegt, der
Wert davor steht im Hinweis der Zelle; je Tabelle steht, was sich getan hat (Zellen, Zeilen, Spalten). »Zu diesem
Stand zurück« nimmt zurück, was danach kam; »Wiederholen« holt es wieder. Bei jeder Änderung steht, wann sie gemacht
wurde und von wem. Darunter stehen »Versionen« (»Version speichern …« behält den Stand von jetzt unter einem Namen,
etwa »Monatsende«; ein Klick auf eine Version stellt sie wieder her, als Änderung, die »Rückgängig« zurücknimmt) und
»Alle Änderungen«: das Tagebuch des Speichers (`.undo/journal`), auch was zurückgenommen, wiederholt oder
wiederhergestellt wurde, jeweils mit Person und Zeit; Rückgängig streicht dort nichts. Nimmt jemand die Änderung
eines anderen zurück, fragt die App vorher (»Das nimmt die Änderung von Ben zurück: …«). Oben steht, wie viel Platz
der Verlauf belegt: höchstens 200 Schritte und 2 GB (`XL_UNDO_BYTES`), die ältesten gehen zuerst; Versionen zählen
nicht dazu. Kann das Laufwerk Dateien weder teilen noch verknüpfen, ist jeder Stand eine ganze Kopie, und das steht
dabei. Die Seite ohne Server legt Verlauf und Versionen mit den Daten im Browser ab (jeder Schritt eine ganze Kopie,
Grenze 100 MB; ein Stand der Beispielmappe hat 28 KB), und kann sie etwas nicht ablegen, sagt sie es.

**Neue Zahlen aus einer Datei.** Kommt eine neue Datei, die gebaut ist wie die Mappe (die vom nächsten Monat, eine
CSV, wie Excel sie schreibt, eine Parquet-Datei, oder ein Ordner solcher Dateien), öffnet »Daten aktualisieren …«
(im Kopf, am Start, im Menü »Excel«) eine eigene Seite: »Alle Zeilen ersetzen«, »Neue Zeilen unten anfügen« oder
»Zeilen abgleichen« (erkannt an einer Spalte: Zeilen, die es schon gibt, werden ersetzt, wo sie sind; neue kommen
unten dazu; die übrigen bleiben), auf Wunsch »Auch Einzelwerte« (jeder nach seinem Namen). Darunter steht je
Tabelle, was geschähe: vorher, nachher, neu, geändert, unverändert, nur hier, und wie viele Werte leer würden, weil sie
nicht zum Typ der Spalte passen. Passt eine Spalte gar nicht (Text, wo Zahlen stehen), sagt die Seite welche, und
»Übernehmen« bleibt aus. Mit Mappe wird die Vorschau in einer Kopie bis zum Rechnen versucht: Stößt die gewachsene
Tabelle an etwas darunter, steht das schon dort. Formeln, Namen und alles andere, was hier geändert wurde, bleiben;
Zeilen wandern beim Anfügen und Abgleichen nicht, Zeilen mit eigener Formel bleiben gültig. CSV liest die App mit `;`
oder `,`, Dezimalkomma, Tausenderpunkt, Datum als 31.01.2026 und in UTF-8 oder Windows-1252. Agenten: `refresh` und
`refresh_preview` mit `how`, `key`, `values`; Python: `Store.refresh(pfad, how=…, key=…)`; `open_workbook` nimmt
auch CSV, TSV und Parquet, `new_table` auch kopierte Zellen (`text`).

**Woher die Daten kommen.** Der Speicher merkt sich je Tabelle, aus welcher Datei ihre Daten kamen (`sources.json`).
Wird die Datei danach neu geschrieben, steht über den Daten »Bestellungen.xlsx wurde geändert · Daten aktualisieren …«.
Schreibt ein anderes Programm die Parquet-Datei einer Tabelle, steht dort »Außerhalb der App geändert: »Bestellungen««
mit »Änderung behalten« (ein Schritt »von außen« im Verlauf; »Rückgängig« geht zum Stand davor) und »Änderung
verwerfen« (die Daten, wie die App sie zuletzt hatte). Verwerfen gibt es, wo der Speicher den Stand davor noch hat:
bei Laufwerken, die Dateien klonen (APFS, Btrfs, XFS), oder wenn das andere Programm die Datei neu angelegt hat; hat
es an Ort und Stelle in eine nur verknüpfte Datei geschrieben, ist der Stand davor verloren, und das steht dort.

**Mehrere an denselben Daten.** Arbeiten mehrere an einem Ordner (zwei Browser an einem Server, die App und ein Agent,
zwei Programme auf demselben Rechner), sieht jeder nach wenigen Sekunden, was der andere geändert hat, mit einer
Meldung »Von Anna geändert: …«. Wer etwas ändert, bevor seine Anzeige den neuen Stand hat, wird abgewiesen
(»Nicht geändert: Anna hat inzwischen etwas geändert«), sieht den neuen Stand und macht die Änderung noch einmal:
So trifft eine Eingabe nie eine Zeile, die inzwischen eine andere ist. An einem Server für mehrere (`--http`) fragt
die Seite einmal nach dem Namen und merkt ihn sich im Browser; sonst gilt der Name des Benutzers am Rechner, bei den
Werkzeugen eines Agenten »Agent«. Der Name ist eine Angabe, kein Nachweis: Wer die Adresse des Servers kennt, kann
jeden Namen nennen. Wer sonst gerade an denselben Daten ist, steht im Kopf (»Auch hier: Ben«; nach 20 Sekunden ohne
Blick ist er weg, `XL_HERE_SECONDS`); das gilt an einem Server, nicht über mehrere Programme an einem Ordner. Der
Server beantwortet mehrere Aufrufe zugleich (`XL_THREADS`, Vorgabe 8): Lesen geht neben Lesen, eine Änderung
wartet, bis sie den Speicher allein hat. Läuft eine lange Änderung (die Mappe rechnet), bekommt, wer liest, sofort
den letzten ganzen Stand (100.000 Zeilen: 0,01 s statt 10 s Warten). Solange eine Zelle bearbeitet wird, zeigt die
App keine fremde Änderung an; was dann eingetippt wird, wird wie oben abgewiesen, wenn sich inzwischen etwas getan
hat. Im Gespräch sieht die Seite nach jedem Werkzeugaufruf des Agenten nach. Der Server auf dem WebAssembly-Modul
antwortet einem Aufruf nach dem anderen.

Die Dateien und Daten des Arbeitsordners; »öffnen« legt den Speicher `<Datei>.store` an und rechnet ihn
einmal. »Mappe hinzufügen« lädt eine Datei in den Arbeitsordner. Oben wählt man den Daten; im Browser hat jede
Ansicht eine Adresse der Form `#/<Daten>/<Ebene>/<Tabelle oder Blatt>`, die sich als Lesezeichen oder Verweis eignet.

**Daten.** Das Raster einer Tabelle; die Tabellen, Einzelzellen-Gruppen und Stapel sind Reiter am unteren Rand,
wie die Blätter in Excel.

- **Anlegen, wo man tippt.** Unter der Tabelle steht eine leere Zeile (`+`): Ein Wert dort legt eine Zeile an.
  Rechts steht ein leerer Spaltenkopf (`+`): Ein Name dort legt eine Spalte an, `name = Formel` eine berechnete,
  `name: Typ` eine mit festem Typ. Ein Wert in einer Zelle der leeren Spalte legt eine Spalte für ihn an, eine Formel
  dort eine berechnete. Eine Spalte ohne Typ (»noch ohne Typ«) bekommt den ihres ersten Werts: Zahl, Wahrheitswert,
  Datum (`2026-03-01`) oder Text. Ein eingefügter Block, der unter die Tabelle reicht, legt Zeilen an.
- **Menüs.** Die rechte Maustaste (oder das Zeichen im Spaltenkopf) zeigt, was geht. Am Spaltenkopf: sortieren,
  bis hier fixieren, Spalte links oder rechts einfügen, umbenennen, Typ, in Daten umwandeln, nach links oder rechts,
  löschen. An Zeile und Zelle: Zeile darüber oder darunter einfügen, verdoppeln, löschen. Am Reiter einer Tabelle:
  umbenennen, löschen. Ein Klick auf den Typ im Spaltenkopf bietet die üblichen Typen zur Wahl (»anderer Typ …«
  nimmt jeden Polars-Typ), dazu »Auswahl aus den Werten, die jetzt darin stehen (Enum)«.
- **Namen.** Ein Klick auf einen Spaltenkopf wählt die Spalte, ein Doppelklick tippt ihren Namen neu; so auch bei
  den Reitern der Tabellen. Formeln, die Spalte oder Tabelle nennen, werden mitgeschrieben. `+` neben den Reitern
  legt eine Tabelle an.
- **Vorschläge.** Wer eine Formel tippt (in der Zeile über dem Raster oder in der Zelle), bekommt unter dem Feld
  Vorschläge für das Wort, das er gerade schreibt: die Spalten der Tabelle, andere Tabellen und nach `Tabelle[` deren
  Spalten, Excel-Funktionen, bei `pl.` die Funktionen und Methoden von Polars. Pfeiltasten wählen, Tab übernimmt
  (Enter auch, wenn mit den Pfeilen gewählt wurde), Esc schließt die Liste.
- **Zahlen im Format der Mappe.** Eine Spalte zeigt ihre Zahlen, wie die Mappe sie formatiert: `19,90 €`, `13,2 %`,
  `1.234`, `31.01.2026`; Einzelwerte jeder in seinem Format (`19 %`, ein Betrag und ein Datum in derselben Spalte).
  Gelesen werden die häufigen Formen (Dezimalstellen, Tausender, Prozent, Währung, Datum und Uhrzeit), sonst zeigt
  die Zahl sich nach ihrem Typ. Das Format steht in der Notiz (`format`) und bleibt beim Rechnen, Umbenennen,
  Verschieben und Ablösen; ohne Mappe gibt das Menü einer Zahlenspalte ein »Format« (Agenten: `set_format`, Python:
  `Store.set_format`), und »Als Excel-Datei speichern« schreibt es mit. Nicht gedeckt: einzelne Zeilen einer
  Tabellenspalte, die anders formatiert sind als die meisten.
- **Formeln auf Deutsch.** Formeln stehen da, wie Excel auf Deutsch sie schreibt: `=SUMMEWENN(Sales[Region];"Nord";
  Sales[Umsatz])`, `0,19`. So werden sie auch getippt; englische Namen (`SUMIF`) und Kommas zwischen den Argumenten
  (wenn kein `;` vorkommt) nimmt die App ebenso. Gespeichert wird die Formel, wie Excel sie in der Datei hält
  (`SUMIF(Sales[Region],"Nord",Sales[Umsatz])`); Agenten, `model.json` und die Notizen sehen nur diese Form.
  Ausdrücke von Polars (`pl.col(…)`) bleiben, wie sie sind. Jede Funktion, die vorgeschlagen wird, hat ihren
  deutschen Namen (ein Test des Rechenkerns hält das fest).
- **Fehler an der Stelle.** Eine Formel, die nicht angenommen wird, bleibt in der Zeile über dem Raster stehen;
  darunter steht, was an ihr nicht stimmt. Nichts ändert sich, bis sie stimmt.
- **Die Mappe sperrt nicht.** Was den Aufbau ändert (Spalte anlegen, umbenennen, verschieben, löschen, Typ, neue
  Tabelle), fragt bei einem Daten mit Mappe, ob ohne Mappe weitergearbeitet werden soll, löst sie ab und tut es
  dann. Zeilen und Werte ändern sich mit Mappe wie ohne.

- Berechnete Spalten sind blau hinterlegt und tragen `ƒ`; was nur die Mappe rechnen kann, ist gelb; eine Zeile, die
  nicht ist wie ihre Spalte (eigene Formel, fester Wert), rot.
- Doppelklick auf einen Wert ändert ihn. Danach rechnet die App alles Abhängige aus den Notizen neu, ohne Mappe.
- Die Tasten arbeiten wie in Excel: Pfeile, Tab und Enter bewegen die gewählte Zelle, Bild auf/ab blättert, Pos1 und
  Ende gehen an den Rand der Zeile, mit Strg oder Cmd an den Rand der Tabelle, mit Umschalt wächst die Auswahl zum
  Bereich. Losschreiben beginnt die Zelle neu, F2 bearbeitet, was drinsteht, Entf leert sie, Esc bricht ab.
- Kopieren und Einfügen (im Browser): Der gewählte Bereich geht als Werte mit Tabulatoren in die Zwischenablage,
  wie Excel sie nimmt und gibt; ein eingefügter Block füllt die Datenspalten ab der gewählten Zelle (was auf
  berechnete Spalten oder hinter die Tabelle fiele, wird ausgelassen und gezählt). Sind mehrere Zellen gewählt,
  stehen über dem Raster Summe, Mittel und Anzahl ihrer Zahlen.
- Strg/Cmd+D füllt die gewählten Zellen jeder Datenspalte mit dem Wert ihrer ersten gewählten Zeile. »Ersetzen …«
  sucht in den Daten der Tabelle (in der gewählten Spalte, sonst in allen): in Text überall, wo es steht, bei
  Zahlen die ganze Zahl. Die rechte Kante eines Spaltenkopfs lässt sich ziehen; »Bis hier fixieren« im Menü des
  Spaltenkopfs hält die Spalten bis zu dieser beim seitlichen Rollen fest. Breiten und Fixierung bleiben beim
  Daten (`layout.json`).
- Eine berechnete Zelle zeigt beim Bearbeiten ihre Formel. Was man dort mit `=` beginnt, ist die Formel der ganzen
  Spalte (bei Einzelwerten: der Zelle); ein Wert wird dort abgelehnt.
- Lange Tabellen werden fensterweise geladen und gezeichnet: Das Raster ist so lang wie die Tabelle, geholt werden
  die Zeilen, die zu sehen sind (300 je Seite).
- Ein Klick auf eine Spalte oder Zelle zeigt in der Zeile über dem Raster ihre Logik, was sie liest (als Verweis auf
  die andere Tabelle) und ob sie die Mappe braucht. Eine dort eingetragene Formel ist ihre neue Logik (wird geprüft
  und von der Mappe gerechnet).
- Filtern wie in Excel über das Menü des Spaltenkopfs: »Nach Werten filtern …« zeigt neben den Daten die Werte der
  Spalte mit ihrer Anzahl (mit »Werte suchen …« ab sieben Werten); ein Klick kreuzt einen Wert an oder ab, »Alle«
  hebt den Filter auf. Zahlen: »Größer als …«, »Kleiner als …«, »Zwischen …« (`10 und 20`, beide eingeschlossen);
  Datumsspalten: »Dieser Monat«, »Letzter Monat«, »Dieses Jahr«. Über den Daten steht »12 von 480 Zeilen« und je
  Filter eine Marke (`region: = nord; süd ×`); ein Klick darauf hebt ihn auf.
- Unter jedem Spaltenkopf steht dazu ein Filter zum Tippen: Text (»enthält«), oder `=`, `!=`, `<`, `<=`, `>`, `>=` mit
  einem Wert, `= a; b; leer` (einer dieser Werte), `leer`, Bedingungen mit `und` verbunden, `dieser Monat` und die
  anderen Zeiträume. Sortiert wird über das Menü des Spaltenkopfs. »Suchen« findet in allen Spalten.
  Die Fußzeile summiert die Zahlenspalten des Ansichts.
- Im Band steht auch, was man seltener braucht: »Ersetzen …« (Start), »Neue Ansicht …« (Ansicht)
  (speichert Filter und Sortierung unter einem Namen; links unter »Ansichten«, sobald es welche gibt), unter
  Tabellenentwurf › Exportieren »Als Excel-Datei …« (diese Tabelle allein; mit Filter, Suche oder Sortierung die Zeilen der Ansicht, dann als Werte),
  »Tabelle kopieren« (alle Zeilen der Ansicht in die Zwischenablage, so dass Excel sie als Zahlen einfügt), »CSV für
  Excel« (Strichpunkt, Dezimalkomma, Datum als 31.01.2026, mit UTF-8-Kennung: Excel öffnet sie mit Doppelklick
  richtig), »CSV« (Komma, Punkt: für Programme) und »Parquet« (die Datei der Tabelle mit ihrer Notiz). Agenten und
  Seiten rufen dasselbe über `export` mit `what`: `workbook`, `xlsx` (mit `region`, [`view`]), `csv`, `csv_excel`,
  `parquet` oder `zip` (der Ordner ohne den Verlauf); Python: `Store.to_excel(pfad, table=None)`.
- »+ Zeile« und, sobald Zeilennummern angeklickt sind, »− Zeilen« ändern die Zeilenzahl.

**Modell.** Der Was sofort rechnet (wie viele berechnete Spalten und Zellen ohne Mappe gerechnet werden, der Rest
nach Grund), eine Übersicht aller Regionen, und je Region ihre Spalten mit Typ, Logik (änderbar), was sie lesen und
ihren Ausnahmezeilen. Bei einem Stapel steht, wo die Blätter in der Logik voneinander abweichen. »umbenennen« gibt
einer Region einen Namen, der sagt, was sie ist (erkannte Regionen heißen oft nach ihrem Blatt mit einer Nummer);
Daten, Logik und Verweise folgen. »Daten gegen die Mappe prüfen« und »Blatt hinzufügen« sitzen hier.

**Mappe.** Das Blatt, wie es in der Mappe liegt, mit Füllfarben, Schrift und verbundenen Zellen; die Blätter sind
Reiter am unteren Rand. Farbige Rahmen sind die erkannten Regionen (blau Tabelle, lila Einzelzellen, orange Block);
ein Klick auf den Namen führt in die Daten. Eine angeklickte Zelle steht mit ihrer Adresse im Namensfeld, Wert oder
Formel neben ƒx, und lässt sich dort überschreiben; danach wird die Mappe gerechnet und neu gelesen.

**Daten ohne Mappe.** »Ohne Mappe weiter …« (in der Zeile über den Daten und unter »Excel«) sagt zuerst, was aus den
Formeln wird (»Alle 6 Formeln rechnen danach hier weiter« oder welche ihren Wert behalten), und löst dann den
Daten von seiner Mappe; er bleibt auf der Startseite bei seiner Mappe zu finden. Von da an sind die
Parquet-Dateien mit ihren Notizen das Dokument. Jede berechnete Spalte und Zelle behält ihre Formel, geschrieben mit
Namen statt Adressen, und wird für die Daten allein neu übersetzt; was sich nicht übersetzen lässt, behält seine
Werte und sagt warum. Danach, und in einem Daten, der nie eine Mappe hatte (»Neue Tabelle …« auf der
Startseite):

- Formeln schreibt man wie in Excel, mit Namen: `= menge*preis` (Spalten derselben Zeile; `[@menge]` geht auch),
  `= SUMIF(Bestellungen[region], region, Bestellungen[betrag])` (ganze Spalten einer Tabelle), Einzelwerte bei ihrem
  Namen (`Steuersatz`). Sie werden sofort gerechnet; »Mappe rechnen« gibt es nicht mehr.
- Tabellen und Spalten legt man im Raster und an den Reitern an, benennt sie dort um, verschiebt und löscht sie
  (siehe »Daten«). Löschen wird abgelehnt, solange eine Formel die Spalte oder Tabelle liest; die Meldung nennt sie.
- Eine Zeile, die nicht ist wie ihre Spalte (fester Wert, eigene Formel), bleibt das auch, wenn Zeilen darüber
  eingefügt oder gelöscht werden: Sie geht mit ihrer Zeile.
- Eine Formel, die in einer anderen Tabelle nachschlägt oder bedingt summiert (`SUMIF`, `VLOOKUP` …), hält deren
  Werte in ihrem Plan fest; ändern sich diese Daten, wird der Plan neu gemacht. Das kostet bei 100 000 Zeilen rund
  0,1 bis 0,4 s, bei 1 Million 2 bis 4 s. Formeln über die eigene Zeile rechnen auf 1 Million Zeilen in rund 0,5 s.
- Der Weg zurück in die alte Form der Mappe entfällt mit dem Ablösen (»Rückgängig« holt die Mappe wieder).

**Auswertungen.** Eine Auswertung ist eine Tabelle, die sich aus anderen ergibt und ihnen folgt: die Zeilen einer
Quelle, mit einer anderen Tabelle verbunden, gefiltert, gruppiert. Ändert sich die Quelle, wird sie neu gemacht.

- Mit Mappe fragt nichts: Die Auswertung steht neben den Tabellen der Mappe (nicht in ihr) und folgt ihnen nach jedem
  Rechnen der Mappe. Sie wird wie Daten ohne Mappe geändert (eigene Formelspalten mit Namen, umbenennen, Spalten
  verschieben, Typen), ohne die Mappe abzulösen. Was die Mappe betrifft (eine neue Spalte in einer ihrer Tabellen,
  eine neue Tabelle), fragt vorher: »Ab hier arbeiten Sie ohne <Datei>.xlsx weiter …«.
- Geht verloren, woraus sie gemacht ist (in der Mappe wurde eine Spalte umbenannt, eine Tabelle ist weg), zeigt sie
  die Zeilen von vorher und sagt darüber, warum; alles andere rechnet weiter. Liest sie Werte, die auf die Mappe
  warten, steht auch das darüber.
- Ein Name gilt für eins: Eine Region der Mappe bekommt nicht den Namen einer Auswertung; wird die Region umbenannt,
  liest die Auswertung unter dem neuen Namen weiter. Aus Einzelwerten entsteht keine Auswertung.

- Anlegen: Einfügen › PivotTable, Tabellenentwurf › »Mit PivotTable zusammenfassen« oder im Menü eines Tabellenreiters
  (zunächst alle Zeilen), oder im Menü eines Spaltenkopfs »Gruppieren nach … …« (je Wert der Spalte eine Zeile, mit
  »Summe von …« jeder Zahlenspalte und der Anzahl). Sie ist sofort da und heißt `<Tabelle>_Auswertung` bzw.
  `<Tabelle>_nach_<Spalte>`; ein Doppelklick auf ihren Reiter benennt sie um.
- Über dem Raster steht, woraus sie sich ergibt, und jedes Stück lässt sich dort ändern: die Quelle; »verbunden
  mit« einer anderen Tabelle über zwei Spalten gleichen Werts (neben jeder Zeile stehen dann die Spalten der ersten
  passenden Zeile dort); ein Filter an die Zeilen (`menge > 2 und region = nord`, oder ein Polars-Ausdruck, der
  mit `pl.` beginnt; das Feld zeigt ein Beispiel mit den Spalten der Quelle).
- Darunter die »PivotTable-Felder« wie in Excel: jede Spalte der Quelle mit einem Haken, dazu zwei Bereiche »Zeilen«
  (wonach gruppiert wird) und »Werte« (was von jeder Gruppe gezeigt wird). Anhaken legt Text und Datum in »Zeilen«,
  eine Zahl als »Summe von …« in »Werte«; der Haken weg nimmt das Feld aus beiden. Man kann ein Feld auch in einen
  Bereich ziehen. In »Werte« kommt nichts, was nicht verlangt ist; ohne Feld in »Zeilen« zeigen die Werte die Summe
  aller Zeilen in einer Zeile. In »Zeilen« nimmt ein Klick auf ein Feld es heraus; in »Werte« öffnet ein Klick das
  Menü eines Werts (Summe, Mittelwert …, Feld entfernen).
- Werte heißen wie in Excel »Summe von umsatz«, »Mittelwert von preis«, die Zahl der Zeilen »Anzahl«; anders
  zusammengefasst, heißt der Wert mit (ein selbst gegebener Name bleibt).
- Im Menü einer Wertspalte: »Werte zusammenfassen nach« (Summe, Mittelwert, Median, Minimum, Maximum, Anzahl
  verschiedener, Erster, Letzter), umbenennen, »Feld entfernen«. Im Menü einer Gruppenspalte: »Gruppierung aufheben«.
- Die Zeilen einer Auswertung ändert man in ihrer Quelle; in ihr selbst lässt sich nichts eintippen. Sie kann eigene
  berechnete Spalten haben (`anteil = umsatz/Anzahl`), Formeln anderer Tabellen können sie lesen
  (`SUMIF(Je_Region[region], …)`), und aus einer Auswertung lässt sich eine weitere machen.
- Eine Tabelle oder Spalte, aus der eine Auswertung gemacht ist, lässt sich nicht löschen, solange es die Auswertung
  gibt; wird sie umbenannt, folgt die Auswertung, und mit ihr die Formeln, die sie lesen.
- Vorschläge: Über einer Tabelle mit Daten stehen bis zu drei Auswertungen, die zu ihren Spalten passen, mit einem
  Klick gemacht und gleich mit Diagramm: »Summe von umsatz je region« (Balken; die Spalte mit Text, nach der
  gruppiert wird, hat 2 bis 30 verschiedene Werte und wird einmal je Stand aus ihrem Profil gelesen), »Datum erkannt:
  je Monat auswerten« (Linie; eine Datumsspalte nach Monaten), »Anzahl je region«. Das × daneben blendet einen
  Vorschlag für diese Tabelle aus (gemerkt wie die anderen Einstellungen); einer, dessen Auswertung es schon gibt,
  steht nicht mehr da. Spalten, deren Name nach Schlüssel klingt (`id`, `nr`, `jahr`, `plz` …), werden nicht summiert.
- Diagramm: Im Menü »Diagramm ▾« der Auswertung: Balken oder Linie (der erste Wert je Gruppe), Verteilung einer
  Zahlenspalte (wie viele Werte in jedem Bereich liegen), »Kein Diagramm«. Es steht über den Zeilen, mit Achsen in
  deutscher Schreibweise; was es zeigt, gehört zur Auswertung (`chart` ihrer Ableitung) und steht nach dem Neuladen
  wieder da. Vorlesehilfen hören es als Text (»Balkendiagramm »umsatz je region«: Nord: 15; …«). Auf der Seite
  speichert »Diagramm als Bild speichern« es als PNG in hellen Farben. Eine Datumsspalte lässt sich in der Ableitung
  nach Monat oder Jahr gruppieren (`every`: `{"datum": "month"}`; Python: `store.derive(…, every={"datum":
  "month"}, chart={"kind": "line", "x": "datum", "y": "umsatz"})`).

**Alle Polars-Datentypen.** Eine Spalte kann jeden Typ von Polars haben; im Spaltenkopf steht er, wie Polars ihn
nennt: `Int8` bis `Int128`, `UInt8` bis `UInt64`, `Float32`, `Float64`, `Decimal(10, 2)`, `Boolean`, `String`,
`Binary`, `Date`, `Time`, `Datetime(us, Europe/Berlin)`, `Duration(ns)`, `Categorical`, `Enum(a, b)`, `List(Int64)`,
`Array(Float64, 3)`, `Struct(x: Float64, y: Float64)`. Wo der Typ lang ist, steht er im Kopf kurz (`Enum · 4 Werte`,
`Struct · 2 Felder`); wer auf den Kopf zeigt oder die Karte »Spalte« öffnet, liest die Werte der Auswahl und die
Felder. In der Zelle stehen Dezimalzahlen genau, Bytes hexadezimal, Zeiten einer Spalte mit Zeitzone als Ortszeit.
Listen und Structs zeigen, was sie enthalten (`a · b`, `x 1 · y 2`); getippt werden sie als JSON (`["a", "b"]`,
`{"x": 1, "y": 2}`), und so stehen sie beim Ändern im Feld. Im Menü einer Struct-Spalte legt »Felder als Spalten«
je Feld eine berechnete Spalte an (`pl.col("p").struct.field("x")`), bei einer Liste »Anzahl der Elemente als
Spalte«: Damit lässt sich filtern, sortieren und rechnen.

Eine Liste von Structs ist eine Tabelle in der Zelle (das, was in Polars ein DataFrame ist): Die Zelle sagt, wie
viele Zeilen sie hat (`3 Zeilen: artikel Schraube, menge 100 …`), und wer sie anklickt, sieht ihre Zeilen als
Tabelle über dem Raster, die Felder als Spalten. Geändert wird sie als JSON in der Zelle.

Eine Spalte mit Auswahl (Enum) nimmt nur ihre Werte: Beim Tippen werden sie vorgeschlagen, der Anfang genügt (`sü`
wird `Süd`), die rechte Maustaste auf der Zelle bietet sie unter »… setzen« an, und die Karte »Spalte« zeigt sie in
ihrer Reihenfolge, auch die, die keine Zeile hat. Ein Datum tippt man `31.1.2026` oder `2026-01-31` (mit Uhrzeit
`31.1.2026 12:30`); was kein Datum, keine Uhrzeit oder keine Dauer ist, wird abgelehnt und nicht als leere Zelle
geschrieben. Was man eintippt, wird als Wert des Typs geprüft: Eine Zahl, die nicht hineinpasst, ein Text, der keine
Kategorie des Enums oder kein JSON der Form ist, wird mit Zeile und Grund abgelehnt, und nichts ändert sich.
Unveränderte Spalten bleiben beim Schreiben bis zur letzten Stelle, wie sie waren (Nanosekunden, Dezimalstellen).
»Typ« im Menü einer Datenspalte wandelt ihre Werte in einen anderen Typ. Parquet-Dateien anderer Programme lassen sich
auf der Startseite öffnen oder in den Ordner eines Datenes legen; sie werden unverändert als Tabellen übernommen.

**Polars-Ausdrücke.** Eine Formel, die mit `pl.` beginnt, ist ein Polars-Ausdruck in der Schreibweise der
Polars-Dokumentation: `pl.col("umsatz").rolling_mean(3).over("region")`,
`pl.when(pl.col("menge") > 10).then(pl.lit("viel")).otherwise(pl.lit("wenig"))`,
`pl.col("name").str.to_uppercase()`, `pl.col("datum").dt.month_end()`, `pl.col("tags").list.len()`. Gelesen werden
die Funktionen von `pl` (`col`, `lit`, `when`, `len`, `sum`, `concat_str`, `coalesce`, `max_horizontal`, `struct`,
`concat_list`, `int_range` …) und über 200 Methoden eines Ausdrucks und seiner `str`, `dt`, `list`, `arr`, `struct`,
`cat`, mit Argumenten nach Platz oder Namen, und die Operatoren im Rang von Python (`/` teilt echt). Was nicht
gelesen wird, nennt die Meldung samt Ähnlichem (`rolling_meen` → `rolling_mean`). Der Ausdruck liest die Spalten
seiner eigenen Tabelle; Spalten mit Excel-Formeln und Spalten mit Polars-Ausdrücken können einander lesen. Sein
Ergebnis kann jeden Typ haben. Was die Zeilenzahl ändert (`unique`, `filter`), wird abgelehnt. Wo das Polars der
Umgebung rechnet (Python-Paket), wird der Ausdruck aus seinem Syntaxbaum gebaut, nicht als Python ausgeführt:
Aufrufe, die eigenen Code starten (`map_elements`, `pipe` …), gibt es nicht.

Datum und Zeit liest eine Excel-Formel als die Zahl, die Excel dafür hat (`= YEAR(tag)`, `= tag+30`); ihr Ergebnis
ist eine Zahl, die »Typ« als `Date`, `Datetime`, `Time` oder `Duration` zeigt. Zeilen mit eigener Formel behalten
sie beim Ablösen (mit Namen geschrieben, für die Daten allein übersetzt).

Grenzen: Ein Polars-Ausdruck liest nur die eigene Tabelle. Dezimalzahlen, Kategorien und Listen sind für eine
Excel-Formel Text. Eine Zeile mit eigener Formel, die in einer anderen Tabelle nachschlägt, wird beim Ablösen ein
fester Wert. Parquet-Dateien mit LZ4 liest die Fassung ohne Server nicht (zstd, snappy, gzip, brotli schon).

**Oben rechts.** »Mappe nicht aktuell« (nur bei Mappen, die lange rechnen) heißt: Die Daten sind geändert, und was
nur die Mappe rechnet, ist noch auf dem alten Stand. »Mappe rechnen« trägt beides ein und rechnet wie Excel. »Rückgängig« nimmt die letzte Änderung zurück,
»Wiederholen« holt sie wieder (bis zur nächsten neuen Änderung). Die letzten 200 Stände werden gehalten (höchstens 2 GB);
jeder teilt die Dateien, die sich nicht geändert haben, mit den Daten, statt sie zu kopieren. »Zurück nach Excel« schreibt die Mappe als `<Name>.new.xlsx` in den Arbeitsordner und
lädt sie herunter; vorher wird gerechnet, falls nötig.

### Aufbau und Bauen der App

| Teil | Inhalt | Zeilen |
|---|---|---|
| `app/core` (reines Dart) | Schnittstelle (`Backend`: HTTP, Chat, eingebaut), Zustand und Abläufe (`App`), die Bildschirme als Bausteine (`Screen`, `Part`), Texte, Farben | 1.330 |
| `app/web` (Jaspr) | zeichnet die Bausteine als HTML (Aussehen in `web/app.css`); Seite, Dialoge, Dateiauswahl | 480 |
| `app/desktop` (Flutter) | zeichnet die Bausteine als Widgets; Fenster, Dialoge, Ordnerwahl, Brücke zur Engine | 910 |

Ein Baustein sagt, was da ist und was es tut (`Act`: etwas zum Drücken, `Entry`: eine Zeile zum Tippen, `DataGrid`:
die Zeilen einer Tabelle …), nicht wie es aussieht. Eine neue Funktion der App wird im Kern gebaut und erscheint in
allen Oberflächen; eine Oberfläche ändert man nur, um anders zu zeichnen.

    tools/build_app.sh                                       # baut app/web und legt sie in crates/xl-mcp/web
    tools/build_site.sh                                      # die App ohne Server nach target/site (Seite, engine.js, xlcells.wasm)
    tools/build_web.sh                                       # nur das Modul mit Polars darin (bindings/web) nach app/web/web
    (cd app/core && dart test)                               # Ablauftests des Kerns gegen den echten Server
    (cd app/web && dart test -p chrome)                      # die Seite im Chrome ohne Bildschirm, echter Server
    (cd app/desktop && flutter test integration_test -d macos)   # Ablauftest im echten Fenster, Engine eingebaut
    (cd app/desktop && flutter build macos --release)        # die Desktop-App, nur für Apple Silicon (rund 130 MB)
    (cd app/desktop && flutter drive --profile -d macos --driver=test_driver/integration_test.dart --target=integration_test/perf_test.dart)   # Bildzeiten des Rasters in der gebauten App

**Die App ohne Server.** `bindings/web` baut die Quelle von `bindings/wasm` mit Polars im Modul (32,6 MB, gzip
5,7 MB): Pläne und Parquet laufen dort, nichts beim Wirt. Polars baut für WebAssembly bis auf drei Stellen, die
`tools/polars_wasm.sh` in Kopien dreier Crates ändert (`tools/polars-wasm/polars-0.55.2.patch`: eine Laufzeit mit
einem Thread, tokio nur soweit es das dort gibt, Dateien ohne tokio); passt der Patch zu einer neuen Polars-Version
nicht mehr, bricht das Skript ab. Für den C-Code von zstd braucht der Bau `llvm-ar`
(`rustup component add llvm-tools`). In der Seite läuft das Modul in einem Worker (`app/web/web/engine.js`), der ihm
gibt, was es von seinem Wirt verlangt: Dateien (im Speicher der Seite), Uhr, Zufall. `WasmBackend` stellt darüber
dieselben Aufrufe wie der Server; was exportiert wird, geht als Download an den Browser. Die Dateien leben, solange
die Seite offen ist. `app/web/test/wasm_test.dart` prüft es in Chrome und braucht das gebaute Modul.

Gemessen in der optimiert gebauten Desktop-App (Apple Silicon), beim Rollen durch 100 000 Zeilen × 13 Spalten:
im Mittel 5,6 ms je Bild, 90 % unter 7,7 ms, 19 von 1302 Bildern über 16,7 ms (wenn eine Seite Zeilen geholt wird).
Im Browser (Chrome ohne Bildschirm) 16,7 ms je Bild, jedes ganz neu gezeichnet.

Die Tests des Kerns und der Seite brauchen `target/quick/xl-mcp` (`cargo build --profile quick -p xl-mcp`). Die des
Kerns bedienen die App ohne Oberfläche: Sie drücken, tippen und lesen die Bausteine, die eine Oberfläche zeichnen
würde. Die der Seite zeichnen sie mit Jaspr in Chrome ohne Bildschirm und bedienen das HTML wie ein Mensch (Klick,
Doppelklick, Tippen, Enter, Escape); der Server läuft daneben im Dart-VM. Zellen tragen `data-at="Zeile,Spalte"`,
damit Tests und Agenten sie finden. `XL_SHOTS=<Ordner>` vor dem Desktop-Test legt Bilder des Fensters ab. Für die
Arbeit an der Web-Oberfläche: `xl-mcp --app <Ordner> --web-dir app/web/build/jaspr`.

## 5. Begriffe

### Region

| Art | Was | Als DataFrame |
|---|---|---|
| `table` | Spalten unter einer Kopfzeile: eine Excel-Tabelle oder ein erkannter Block | eine Spalte je Spalte |
| `cells` | Einzelzellen, benannt nach definiertem Namen, sonst nach der Beschriftung links, sonst oben | im Speicher eine Zeile je Zelle |
| `block` | Zahlengitter ohne Kopfzeile | eine Spalte je Spalte |

Regionen werden Blatt für Blatt gefunden. Eine Region liegt in genau einem Blatt; ein Blatt kann mehrere haben.
Namen kommen von der Excel-Tabelle, einer Überschrift oder dem Blatt; gleiche Namen werden nummeriert.

Eine Kopfzeile darf zwei Zeilen haben: oben die Gruppe, darunter die Spalte. Der Spaltenname ist beides zusammen
(`MW VOLUME` über `Per EnPower` wird `MW VOLUME Per EnPower`); eine verbundene Zelle oben gilt für alle Spalten, über
die sie reicht. Die zweite Zeile zählt als Kopf, wenn sie nur Beschriftungen enthält und unter mindestens zwei davon
Zahlen oder Formeln stehen und kein Text.

### Stapel: gleich gebaute Blätter als eine Tabelle

Steht dieselbe Tabelle in mehreren Blättern (ein Blatt je Monat, je Standort), bleibt jedes Blatt eine Region. Dazu
gibt es einen *Stapel*: alle diese Tabellen untereinander, mit der Spalte `sheet` vorn.

```python
store.stacks                       # {"stack": {"columns": [...], "members": [{"sheet": "Jan", "region": "Jan"}, …]}}
alle = store.read("stack")         # sheet, item, qty, … für alle Blätter
store.write("stack", feb)          # Zeilen mit sheet == "Feb" gehen in das Blatt Feb
store.add_sheet("Mar", "Apr")      # neues Blatt als Kopie von Mar
store.set_logic("stack", "amount", "[@qty]*[@price]")   # in allen Blättern
```

- **Wann:** Tabellen in verschiedenen Blättern an derselben Stelle, mit denselben Spaltennamen und derselben Art von
  Daten je Spalte, mindestens zwei Spalten, mindestens zwei Blätter.
- **Logik darf abweichen:** Jedes Blatt behält seine Formeln. `store.stacks[name]["differs"]` und `describe` nennen
  die Spalten, deren Formel nicht in allen Blättern gleich ist.
- **Schreiben:** Die Zeilen eines Blatts ersetzen dessen Tabelle. Ein Blatt, das in den Zeilen nicht vorkommt, bleibt,
  wie es ist. Ein unbekannter Blattname wird abgelehnt; neue Blätter legt `add_sheet` an.
- **Name:** der gemeinsame Anfang der Regionsnamen (`Enron Purchases_2`, `Enron sale_2` → `Enron`), sonst `stack`.
- **Dateien:** Ein Stapel hat keine eigene Parquet-Datei; er ist die Sicht auf die Dateien seiner Blätter. Mit Polars
  allein: `pl.concat` über `data/Jan.parquet`, `data/Feb.parquet`, ….

### Logik

Die Formel einer berechneten Spalte oder Zelle, so geschrieben, dass sie ohne Zelladressen auskommt:

| Schreibweise | Bedeutet |
|---|---|
| `[@qty]` | Spalte `qty` derselben Zeile |
| `Sales[amount]` | die ganze Spalte `amount` der Tabelle `Sales` |
| `Tax_rate` | die Einzelzelle `Tax rate` (Leerzeichen und Zeichen werden `_`) |
| `Model!$B$1` | irgendeine Zelle nach Adresse |

Alle Funktionen, die der Rechenkern kennt, sind erlaubt; `set_logic` über MCP prüft die Formel sofort.

### Ausnahmezeilen

Eine Spalte ist *eine Formel*, wenn sie in mindestens zwei Zeilen und in zwei Dritteln der Zeilen steht. Die übrigen
Zeilen sind Ausnahmen: eine eigene Formel oder ein fester Wert. Umgekehrt ist eine Spalte *Werte*, wenn zwei Drittel
Werte sind; ihre Formelzeilen sind Ausnahmen. Ausnahmen bleiben, was sie sind:

- Eine Zeile mit eigener Formel behält sie und wird mit ihr gerechnet.
- Ein fester Wert in einer berechneten Spalte ist Daten: Er steht im DataFrame und kann dort geändert werden.
- Neue Zeilen bekommen die Formel der Spalte.

In Daten ohne Mappe geht eine Ausnahme mit ihrer Zeile, wenn Zeilen eingefügt oder gelöscht werden (`patch`,
`change_rows`). Mit Mappe und beim Neuschreiben einer ganzen Tabelle gilt: Ausnahmen hängen an der Zeilennummer, nicht an einem Schlüssel. Das gilt auch für feste Werte: Wer eine Tabelle ohne
die berechnete Spalte neu schreibt, behält den festen Wert in seiner Zeile, mit `recalculate` wie mit `run`.

### Notiz

Jede Parquet-Datei trägt in ihren Datei-Metadaten (Schlüssel `xlcells`, JSON) die Beschreibung ihrer Region: Blatt,
Bereich, je Spalte Typ, Formel, Logik, Eingaben und den Plan, nach dem gerechnet wird. Jedes Parquet-Werkzeug liest
sie. Wer die Datei mit einem Werkzeug neu schreibt, das Metadaten verwirft, muss die Notiz mitgeben
(`metadata={xo.NOTE_KEY: json.dumps(note)}`); im Speicher liegt sie zusätzlich in `notes.json`.

### Zurück nach Excel: die Mappe bleibt gebaut, wie sie war

Ändert sich der Inhalt einer Tabelle (Werte, mehr oder weniger Zeilen), stellt `run` den Aufbau der Mappe wieder her:

- Bekommt eine Tabelle Zeilen dazu, wandert alles, was unter ihr liegt, nach unten: die Summenzeile, Notizen, weitere
  Tabellen. Es werden ganze Blattzeilen eingefügt, wie in Excel mit »Zeilen einfügen«. Nimmt man Zeilen weg, wandert es
  wieder hoch.
- Bereiche, die an der letzten Zeile der Tabelle enden, folgen ihrer Länge: die Summe darunter (`SUM(D3:D5)` wird
  `SUM(D3:D7)`), Bezüge aus anderen Blättern, Filter, bedingte Formate, Gültigkeitsregeln, der Bereich einer
  Excel-Tabelle. Ein Bereich über einen Teil der Zeilen (`SUM(D3:D4)`) bleibt.
- Bezüge auf einzelne Zellen unterhalb wandern mit (`=Report!D6` wird `=Report!D8`). Ein Bezug auf eine Zeile, die es
  nicht mehr gibt, wird `#REF!`, wie in Excel.
- Liegt neben der Tabelle eine zweite in denselben Zeilen und läuft dort etwas über ihr Ende hinweg (die Summen beider
  in einer Zeile), wandern nur die Spalten der Tabelle. Würde das eine Zeile darunter zerreißen, werden beim Wachsen
  ganze Zeilen eingefügt; beim Schrumpfen bleiben die geleerten Zeilen stehen.
- Die Regionen des Speichers bleiben, was sie sind: Eine Tabelle bleibt Tabelle, auch mit einer einzigen Zeile, und
  jede Region behält ihren Namen, auch wenn sie verschoben wurde.
- Würden durch die neuen Zeilen Regionen verschwinden (eine Tabelle wächst in das hinein, was neben oder unter ihr
  liegt, und wird mit ihm als eins gelesen), lehnt `run` ab und lässt den Speicher, wie er ist.

Mehr Zeilen und wieder zurück ergibt in der Messung fast immer die Mappe, die es vorher war, Zelle für Zelle (Zahlen in
Abschnitt 10).

### Auswertung: eine Tabelle aus anderen

Eine Parquet-Datei, deren Notiz unter `derived` sagt, wie sie gemacht wird (`kind` ist `derived`):

```json
{"source": "Orders",
 "join": {"table": "Regions", "on": [["region", "name"]]},
 "filter": "pl.col(\"qty\") > 2",
 "group": ["region"],
 "values": [{"name": "amount", "column": "amount", "how": "sum"}, {"name": "n", "how": "count"},
            {"name": "top", "expr": "pl.col(\"amount\").max()"}],
 "sort": [{"column": "amount", "desc": true}]}
```

Die Zeilen von `source`; mit `join` daneben die Spalten der ersten Zeile der anderen Tabelle, die in den Spalten von
`on` dieselben Werte hat (ein Name, den beide haben, bekommt `_<Tabelle>` angehängt); davon die Zeilen, für die
`filter` gilt; mit `group` je Kombination der Werte eine Zeile mit den `values` ihrer Zeilen (`how`: `sum`, `mean`,
`median`, `min`, `max`, `count`, `n_unique`, `first`, `last`; oder `expr`, ein Polars-Ausdruck); in der Ordnung von
`sort`. Gerechnet wird das von Polars (Rust im Server, in der Desktop-App und im Browser; das Polars der Umgebung im
Python-Paket), mit den Typen, die Polars dafür ergibt. `recalculate` macht eine Auswertung neu, wenn ihre Quellen
andere sind als beim letzten Mal (`seen` in der Notiz), und rechnet danach, was sie liest. Spalten der Notiz ohne
`derived` sind eigene berechnete Spalten und bleiben. Neben einer Mappe liegt die Auswertung in `data/` mit einer
Notiz der Version 2; `run` macht sie danach neu (`tables::rederive`), die Dateien der Mappe bleiben, wie `run` sie
schrieb. Lässt sie sich nicht machen, steht der Grund unter `failed`; die Reihenfolge der Spalten unter `order`, ein
gegebener Typ unter `cast` der Spalte.

### Daten ohne Mappe

Ein Ordner mit Parquet-Dateien, die ihre Notizen tragen (zum Beispiel `data/` eines Speichers, woandershin kopiert),
ist für sich benutzbar: Tabellen beschreiben, lesen, Zeilen ändern, neu rechnen, als CSV oder Parquet ausgeben. Was die
Mappe braucht (Logik ändern, `run`, Blätter ansehen, zurück nach Excel), sagt das und tut nichts.

**Das Format.** Was andere Programme vom Ordner erwarten dürfen, beschreibt `docs/FORMAT.md` (»Format 1«): wo die
Tabellen liegen (`data/*.parquet` bei einem Speicher aus einer Mappe, sonst `*.parquet` im Ordner selbst), was die
Notiz einer Datei sagt, was privat ist (`.undo/`; nie den Ordner rekursiv lesen). `xl-mcp check ORDNER` prüft einen
Ordner dagegen und endet mit `format 1: yes` oder sagt, was nicht stimmt. Spätere Fassungen fügen nur Schlüssel hinzu;
ein Speicher, den der Stand `1067b71` geschrieben hat, wird gelesen und bearbeitet (Test mit `tests/stores-1067b71`).

**Mit anderen Programmen lesen.** Jeder Ordner sagt selbst, was er enthält: `catalog.json` nennt jede Tabelle mit
ihrer Datei, ihrer Art und ihren Spalten, `connect.sql` macht daraus Sichten für DuckDB (jede liest ihre eigene
Datei, nie den ganzen Ordner; Einzelwerte als eine Zeile mit einer Spalte je Wert). Beide werden geschrieben, sobald
sich Tabellen oder Spalten ändern; `xl-mcp catalog ORDNER` schreibt sie auf Abruf. So liest man die Daten mit SQL:

```sh
cd Umsatz.xlsx.store && duckdb -init connect.sql
```

```sql
SELECT region, sum(amount) FROM "Orders" GROUP BY region;
```

Ins Programm selbst kommt kein SQL; wer SQL will, nimmt DuckDB. Geprüft: `uv run --with duckdb python
tools/duckdb_check.py docs/demo/sales-plan.xlsx` liest jede Tabelle des Beispiels (mit einer Auswertung) mit denselben
Zeilen und Summen wie Polars. Power BI wird erst genannt, wenn eine Prüfung von Hand unter Windows festgehalten ist.

### Der Editor der Polars-Datenbank

Ohne Mappe ist der Ordner eine Datenbank, und die App ist ihr Editor. Was sie über Werte hinaus kann, steht in der
Notiz der Dateien (`docs/FORMAT.md`) und reist mit den Daten; der Rückweg nach Excel bleibt.

| Was | Wo in der App | In Excel | Python (`Store`) / MCP |
|---|---|---|---|
| Werte in Listen und Strukturen in jeder Tiefe ändern | Ansicht › Zelle (Inspektor); Spaltenmenü › Felder aufklappen | – | `patch(set=[{"row", "column", "path", "value"}])`, `cell`; `change_rows` mit `path` |
| Entwurf: je Spalte Name, Typ, Formel, Format, Regel, Beschreibung | Tabellenentwurf › Entwurfsansicht | – | `set_column`, `set_type(force=)` |
| Typ ändern: zuerst gesagt, was nicht passt | Spaltenmenü › Typ | – | `set_type(…, force=True)` |
| Umformen: Struktur in Spalten, Liste in Zeilen (eine Liste von Structs auch in Zeilen und Spalten in einem Schritt), Text teilen, entpivotieren, pivotieren | Spaltenmenü › Umformen | – | `reshape`; `reshape_table` |
| Datenüberprüfung: Pflichtfeld, eindeutig, Bereich, Liste, Formel | Spaltenmenü › Datenüberprüfung | Datenüberprüfung | `set_column(check=…)` |
| Ausrichtung, bedingte Formatierung, gebänderte Zeilen | Start › Ausrichtung, Formatvorlagen; Tabellenentwurf | Zellformat, bedingte Formatierung, Tabellenformat | `set_column(align=, rules=)`, `set_table(style=, row_rules=)` |
| Abfragen als angewendete Schritte | Tabellenentwurf › Abfrage aus Tabelle; Ansicht › Angewendete Schritte | Werte (eine Abfrage hat in Excel keine Formel); eine PivotTable einer Tabelle der Datei als Formeln (`SUMIFS`, `SUMPRODUCT`) | `derive(name, steps=[…])`; `derive_table` mit `steps` |
| Polars-Ausdruck als Excel-Formel; Berechnung je Gruppe | Formelzeile › Als Excel-Formel; Spaltenmenü › Berechnung je Gruppe | die Formel (`SUMIFS` für `.over`) | – |
| Schlüssel und Beziehungen; Spalte aus verbundener Tabelle | Daten › Beziehungen; Spaltenmenü › Spalte aus verbundener Tabelle | `INDEX`/`MATCH` | `set_key`, `set_relation`, `lookup_column`; `set_relation`, `lookup_column` |
| Kennzahlen | Zeile »Kennzahlen« über den Zeilen; Felder der PivotTable | Formel über ganze Spalten (`SUMPRODUCT`) | `set_measure`; `set_measure` |
| Übersicht der Datenbank | Ansicht › Datenbank | – | `describe` |

**Regeln, die gelten.** Format hängt an der Spalte, nie an der einzelnen Zelle. Prüfregeln sind hart bei der Eingabe
(eine Änderung, die eine Regel bricht, wird mit Grund abgelehnt, nichts wird geschrieben) und weich für Vorhandenes
und Eingelesenes (es bleibt und wird rot umrandet; »Nur diese Zeilen zeigen«). Eine Zeile, deren Wert in keiner Zeile
der verbundenen Tabelle steht, gilt als Verstoß der Beziehung. Umformen lehnt ab, wo eine Formel eine Spalte liest,
die wegfiele, oder wo Zeilen eigene Werte haben und sich die Zeilen ändern. Eine Abfrage ist eine Folge von Schritten
(`docs/FORMAT.md`); die PivotTable ist eine Abfrage aus Quelle, Verbinden, Filter, Gruppieren und Sortieren, deren
Felder über der Tabelle stehen. Dieselben Schritte geben in Polars in Rust, in Python und im Browser dieselbe Tabelle
(`crates/xl-polars/tests/data/steps`). Die Vorschau eines Schritts rechnet wie in Power Query auf den ersten 1.000
Zeilen der Quelle und sagt es dazu.

**Groß bleibt schnell.** Was eine Seite über alle Zeilen braucht (Prüfregeln, Kennzahlen, die Formeln der Regeln),
rechnet die erste Seite nach einer Änderung einmal; die Seiten danach nehmen es, bis sich eine Datei ändert. Gemessen
mit 1 Mio. Zeilen (`tools/measure.sh editor`, `measure/editor_time-*.tsv`): eine Seite mit Format, Regeln und
Prüfregeln 0,02 s, die erste nach einer Änderung 0,4 s (mit aufgeklapptem Struct 0,7 s), die Vorschau einer Abfrage
0,5 s.

**Nach Excel und zurück.** Die Excel-Datei einer Datenbank hat Ausrichtung, bedingte Formatierung,
Datenüberprüfung, die Beschreibung als Kommentar am Spaltenkopf, Nachschlage-Spalten als `INDEX`/`MATCH`,
Polars-Ausdrücke als Formel, wo Excel eine hat, und Kennzahlen in den Formeln, die sie nennen. Was nicht geht, wird
genannt und als Wert geschrieben. Wird eine Mappe von ihren Daten gelöst, werden bedingte Formate und Prüfungen, die
eine ganze Spalte einer Tabelle decken, zu Regeln dieser Spalte.

### Rückgängig

Jede Änderung eines Speichers geht durch eine Tür im Rechenkern, gleich wer sie macht (die App, ein Agent über MCP,
das Python-Paket, mit eingebautem Rechenkern oder mit dem als WebAssembly): Sie hält vorher den Stand fest (im Ordner
`.undo`, die letzten 200, mit Zeit und Namen; aus Python »<Benutzer> (Python)«), und `undo` stellt ihn wieder her.
Eine Änderung, die scheitert, lässt nichts zurück: keinen Schritt, nichts zum Wiederholen, denselben Stand. Wer
ändert, hat den Speicher für sich (eine Sperre des Betriebssystems auf `.undo/.lock`, unter WebAssembly hält sie das
Python-Paket); wer nur liest, wartet nur auf eine Änderung. Wartet ein Aufruf länger als 30 s (`XL_LOCK_WAIT`), sagt
er, wer den Speicher hält. Ein Ordner, der sich nicht schreiben lässt, wird ohne Sperre gelesen; ändern lässt er sich
nicht. Eine Änderung, die einen älteren Stand meint als den des Speichers, wird abgewiesen; das Python-Paket merkt
sich dazu den Stand, den es zuletzt gelesen oder selbst gemacht hat (`store.reload()` nimmt den neuen). Dieselbe Datei
noch einmal zu öffnen ist selbst ein Schritt: Der Verlauf bleibt, und `undo` holt den Stand davor zurück.

Der Verlauf schützt sich vor Programmen, die eine Datei der Daten an Ort und Stelle überschreiben: Wo das Dateisystem
Kopien teilt (APFS auf dem Mac, Btrfs, XFS), ist jeder festgehaltene Stand eine solche Kopie und bleibt, was er war.
Sonst teilt er sich die Dateien mit dem Speicher, und `undo` sagt, wenn ein Programm in eine von ihnen geschrieben
hat, statt einen beschädigten Stand zurückzuholen. Im Browser ohne Server ändert ein Reiter einen Ordner; ein
zweiter Reiter auf demselben Ordner zeigt ihn nur.

### `recalculate` und `run`

| | `store.recalculate()` | `store.run()` |
|---|---|---|
| Braucht die Mappe | nein | ja |
| Rechnet | was einen Plan hat (gemessen 83,7 % der berechneten Zellen) | jede Formel, die der Rechenkern kann |
| Der Rest | behält seinen Wert, mit Grund in `kept` | steht mit Grund in `not_computed` |
| Geänderte Logik (`set_logic`) | wirkt nicht | wirkt |
| Schreibt | die Parquet-Dateien | Parquet, `model.json`, `workbook.xlsx` |

`recalculate` ist für die Anwendung, die ohne Mappe läuft. `run` ist die Abstimmung mit der Mappe.

**Nachschlagen rechnet mit.** Eine Formel, die in einer Tabelle nachschlägt oder über sie zählt (`VLOOKUP`,
`INDEX`/`MATCH`, `SUMIF`), hat einen Plan, der Werte der Daten festhält; er gilt nur für die Daten, aus denen er
gemacht wurde. Nach jedem `run` (und beim Öffnen einer gerechneten Mappe) bekommt eine solche Formel den Plan, den sie
ohne Mappe hätte, wenn er genau die Werte der Mappe ergibt; `recalculate` macht ihn neu, sobald sich die
festgehaltenen Daten ändern. So rechnet sie bei jeder Änderung sofort mit, und die Mappe wird nur noch für das
gebraucht, was sonst nichts kann. Gilt der Plan für eine Zeile nicht (ein Suchschlüssel mit `*` oder `?`), wird die
Spalte nicht gerechnet und der Grund genannt. Gemessen an einer Mappe mit 500 000 Zeilen, vier berechneten Spalten,
einem `VLOOKUP` und einem `SUMIF`: eine Änderung rechnet in 1 s statt in 75 s (100 000 Zeilen: 0,4 s statt 13 s). Das
gilt für Formeln, die Tabellen und benannte Zellen lesen; am Enron-Korpus, wo Formeln meist lose Zellen und
definierte Namen lesen, ändert es fast nichts (20 von 90 795 Zellen mehr, keine abweichend).

**Ein Plan nur, wo er stimmt.** Ein Plan tritt an die Stelle der Werte der Mappe nur, wo er auf den Daten von jetzt
genau ihre Werte ergibt; das wird im Speicher geprüft, die Dateien bekommen erst danach, was gilt. Das gilt beim
Anheben nach `run` und beim Ablösen; steht die Mappe dabei hinter den Daten zurück, wird sie vorher gerechnet. Eine
Formel, die noch Zellen nach Adresse liest (`C7`, `E15:E17`, `Tabelle!B3`), bekommt keinen Plan, ebenso einer, der Werte
der Daten festhielte, ohne zu sagen, welche. Ein `run` ohne Änderung schreibt keine Datei neu.

**Große Mappen** (`tools/measure.sh big`, Werte in `measure/big_time-<Rechner>.tsv`; eine Tabelle mit neun Spalten,
davon vier berechnet, mit SVERWEIS, dazu Summen je Region mit SUMMEWENN; gemessen auf einem MacBook mit M1 Max):
öffnen 3,2 s bei 100 000 Zeilen und 18 s bei 500 000; eine Änderung mit Neuberechnung 0,3 s und 1,5 s; »Mappe rechnen«
9,6 s und 55 s; der Server hält dabei bis zu 0,9 GB und 4,7 GB im Speicher. Langsam ist SUMMEWENN in jeder Zeile über
die ganze Spalte (die Summe der eigenen Region neben jeder Zeile): Die Mappe rechnet das Zelle für Zelle, 8 s bei
10 000 Zeilen, und die Zeit wächst mit dem Quadrat der Zeilen. Die App rechnet eine Mappe, die länger als 2,5 s
braucht, nur auf Wunsch.

## 6. Python-Schnittstelle

Alles hängt an der openpyxl-Fassade `xlcells.openpyxl` (`xo`). DataFrames sind Polars oder pyarrow.

### Mappe

| Aufruf | Ergebnis |
|---|---|
| `xo.load_workbook(pfad)` | Mappe (`.xlsx`, `.xlsm`, `.xls`) |
| `wb.regions`, `ws.regions` | Regionen nach Namen (der Mappe, eines Blatts) |
| `wb.calculate()` | rechnet die Formeln der Mappe |
| `wb.evaluate({"Sales": df})` | Regionen als DataFrames, nachdem `df` eingesetzt und alles gerechnet ist; die Mappe bleibt unverändert; `.not_computed` nennt, was nicht ging |
| `wb.to_polars_code(pfad, accuracy="auto")` | die Mappe als Python-Programm mit Polars; `accuracy` ist `auto`, `plain` oder `exact`; `.summary()` sagt je Spalte und Zelle, wie sie geschrieben ist (`polars`, `plan`, `engine`) |
| `wb.to_store(pfad)` | legt einen Speicher an |
| `ws.to_polars(bereich=None, header=True)`, `ws.to_arrow(…)` | ein Blatt oder ein Bereich als DataFrame |
| `zelle.look` | was die Zelle zeigt (z. B. `look.fill_color`, `look.num_format`), mit Herkunft |

### Region (`wb.regions["Sales"]`)

| Aufruf | Ergebnis |
|---|---|
| `.name`, `.kind`, `.sheet`, `.ref`, `.source` | Name, Art, Blatt, Bereich, `excel table` oder `detected` |
| `.columns` | Spalten: `.name`, `.letter`, `.dtype`, `.formula`, `.logic`, `.calculated`, `.exceptions` |
| `.cells` | Einzelzellen: `.name`, `.coordinate`, `.dtype`, `.formula`, `.logic`, `.calculated` |
| `.to_polars()`, `.to_arrow()` | die Daten (Einzelzellen hier als eine Zeile mit einer Spalte je Zelle) |
| `.write(df)` | setzt `df` in die Zellen; Tabellen wachsen und schrumpfen, Formeln ziehen mit; danach `wb.calculate()` |
| `.verify(df)` | die Zellen, in denen `df` von der Mappe abweicht (`region, cell, column, row, expected, actual`) |

Eine Ausnahme (`column.exceptions`): `.row` (ab 0 in den Daten), `.coordinate`, `.formula`, `.logic` (`None` bei
einem festen Wert).

### Speicher (`xo.open_store(pfad)` oder `wb.to_store(pfad)`)

| Aufruf | Ergebnis |
|---|---|
| `print(store)` | Regionen, Spalten, Typen, Logik |
| `store.regions`, `store.model` | das Modell als dict |
| `store.stacks` | die Stapel nach Namen (`columns`, `members`, `differs`) |
| `store.add_sheet(wie, name)` | neues Blatt als Kopie des Blatts `wie`; gibt die Regionen des neuen Blatts |
| `store.read(region)` | DataFrame; Einzelzellen als Zeilen `name, cell, dtype, number, text`; ein Stapel mit `sheet` vorn |
| `store.values(region)` | Einzelzellen als dict |
| `store.write(region, df)` | ersetzt die Daten. Tabelle: alle Zeilen, berechnete Spalten dürfen fehlen. Einzelzellen: nur die genannten |
| `store.set_values(region, {"Tax rate": 0.07})` | setzt Einzelzellen |
| `store.patch(region, set=, delete=, insert=, at=)` | ändert einzelne Zeilen: `set` `[{"row", "column", "value"}]` (Einzelzellen `{"name", "value"}`), `delete` `[zeile, …]`, `insert` `[{…}]` vor Zeile `at` oder am Ende |
| `store.undo()` | nimmt die letzte festgehaltene Änderung zurück; gibt, was es war, oder `None` |
| `store.rename(region, name)` | gibt einer Region einen anderen Namen; Daten und Logik folgen, die Mappe selbst ändert sich nicht |
| `store.set_cells(blatt, {"B7": 5, "D4": "=B4*2"})` | trägt in Zellen der Mappe ein und rechnet; gibt den Bericht von `run` |
| `store.tables` | die Tabellen nach ihren Notizen: je Spalte `dtype`, `logic`, `reads`, `state` (`calculated` oder `kept` mit `why`), `exceptions` |
| `store.set_logic(region, name, logik)` | neue Logik; `None` macht daraus Daten; wirkt mit `run` |
| `store.recalculate()` | `{"done", "kept", "from_kept"}` |
| `store.detach()` | löst die Daten von ihrer Mappe (Abschnitt 4, »Daten ohne Mappe«); gibt, was `recalculate` gibt |
| `store.set_formula(tabelle, spalte, formel)` | Daten ohne Mappe: Formel mit Namen (`"qty*price"`, `"SUMIF(Orders[region], region, Orders[amount])"`), sofort gerechnet; eine neue Spalte wird angelegt; `None` macht sie wieder zu Daten |
| `store.new_table(name, {spalte: typ})`, `store.add_column(tabelle, spalte, dtype)` | neue Tabelle (eine leere Zeile), neue leere Spalte; Typen `Int64`, `Float64`, `String`, `Boolean`, `Date` |
| `store.set_type(tabelle, spalte, typ)`, `store.adopt()` | anderer Polars-Typ für eine Datenspalte; fremde Parquet-Dateien des Ordners als Tabellen übernehmen |
| `store.rename_column(tabelle, spalte, neu)`, `store.rename_table(tabelle, neu)` | anderer Name; die Formeln folgen |
| `store.move_column(tabelle, spalte, at)` | stellt die Spalte an die Stelle `at` (ab 0) |
| `store.derive(name, quelle, join=, on=, filter=, group=, values=, sort=)` | eine Auswertung: `store.derive("Je_Region", "Orders", group="region", values={"amount": "sum", "n": "count", "teuer": ("max", "price")})`; mit demselben Namen erneut gerufen, wird sie anders gemacht |
| `store.drop_column(tabelle, spalte)`, `store.drop_table(tabelle)` | wegnehmen; `ValueError`, solange eine Formel sie liest |
| `store.run()` | `{"formula_cells", "computed", "not_computed", "regions", "logic_changed"}` |
| `store.notes[region]` | die Notiz der Region |
| `store.workbook()` | die Mappe des Speichers |
| `store.to_port(ordner, accuracy="auto", replace=False)` | die Mappe als Python-Projekt auf Polars (Abschnitt 8); gibt `summary` und je berechneter Spalte und Zelle `how` und `line` |

Im Bericht von `recalculate`:

- `done`: `(Region, Name)` neu gerechnet. Eine Ausnahmezeile heißt `Spalte (row n)`.
- `kept`: `(Region, Name, Formel, Grund)` hat den alten Wert behalten.
- `from_kept`: `(Region, Name, woraus)` ist neu gerechnet, liest aber etwas Behaltenes. Der Wert stimmt nur, wenn
  sich das Behaltene nicht geändert hätte.

### Dateien ohne Speicher

`xo.open_store(ordner)` nimmt auch einen Ordner mit Parquet-Dateien und Notizen ohne Mappe: `read`, `write`, `patch`,
`recalculate`, `tables` und `undo` gehen dort.

| Aufruf | Ergebnis |
|---|---|
| `xo.read_note(pfad)` | die Notiz einer Parquet-Datei, oder `None` |
| `xo.recalculate([pfad, …])` | rechnet die Dateien aus ihren Notizen neu; alle Dateien angeben, die gelesen werden |
| `xo.NOTE_KEY` | `"xlcells"` |

### xlframes: dieselbe Schnittstelle in reinem Python

`xlframes` (`bindings/python-pure`) ist excelinator noch einmal, in reinem Python auf Polars. Es braucht keinen
Rechenkern in Rust und läuft überall, wo Polars läuft. Abhängigkeiten sind nur `polars`, `pydantic` und
`typing-extensions`. Gedacht ist es für Umgebungen, in die man kein natives Paket bringt, und zum Weitergeben als
einzelnes Wheel (`xlframes-<version>-py3-none-any.whl`).

| Teil | wie in xlcells |
|---|---|
| `xlframes.openpyxl` (`xo`) | dieselbe Fassade: Mappe, Blätter, Zellen, Formate, Regionen, Speicher, `wb.calculate()`, `wb.to_polars_code()`, Portierung |
| `xlframes.scan_xlsx`, `read_excel`, `col` | eine Mappe als lazy Polars-Rahmen, der Formate und Formeln mitführt und zurückgeschrieben werden kann |
| Speicher | gleiches Format; ein Speicher von xlcells öffnet sich in xlframes und umgekehrt |

Gleich gehalten wird es durch Vergleiche über den ganzen Quellkorpus (`tools/measure.sh pure`, siehe TECHNIK) und
durch die Tests der Fassade von xlcells, die auch gegen xlframes laufen (`tools/test_all.sh`, Schritt »python
pure«). Was es nicht kann und wie viel langsamer es ist, steht in `bindings/python-pure/docs/ANLEITUNG.md` unter
»Stand dieser Fassung«. `.xls`-Dateien liest nur xlcells.

## 7. MCP-Server und Schnittstelle der App (`xl-mcp`)

Für Agenten. Zwei Fassungen desselben Servers: das Programm `xl-mcp` (ohne Python, für einen Rechner gebaut) und
`xlcells-mcp` aus dem Python-Paket (der Server als WebAssembly-Modul, für jeden Prozessor; dieselben Argumente).

    xl-mcp [--log <Datei>]                                        # stdin/stdout, Agent auf demselben Rechner
    xl-mcp --app <Ordner> [--port 8787] [--log <Datei>]           # die App im Browser, nur für den eigenen Rechner
    xl-mcp --http 127.0.0.1:8787 --workspace <Ordner> --token <Geheimnis> [--public-url https://…] [--access <Datei>] [--log <Datei>]

Mit `--log` schreibt der Server jeden Werkzeugaufruf als JSON-Zeile in die Datei: Werkzeug, Argumente, Antwort, ob
Fehler, Dauer in Millisekunden.

Im HTTP-Betrieb: `POST /mcp/<Geheimnis>` für die Werkzeuge, `GET /files/<Geheimnis>` als Seite zum Hoch- und
Herunterladen. Mappen liegen im Arbeitsordner und werden beim Namen genannt; Pfade nach außen werden abgelehnt.

**Wer was darf (`--access`).** Eine Datei mit einer Zeile je Person: `Schlüssel<TAB>Name<TAB>Rolle` (Schlüssel
mindestens 16 Zeichen; Rolle `lesen`, `ändern` oder `verwalten`, auch englisch). Jeder kommt mit seinem Schlüssel
herein (`/app/<Schlüssel>/`, `/mcp/<Schlüssel>` oder `Authorization: Bearer <Schlüssel>`), und der Server setzt den
Namen in den Verlauf, was immer der Aufruf sagt. »lesen« sieht alles und legt die eigene Ansicht an (Breiten,
feste Spalten, ohne sie zu speichern), ändert nichts; die App zeigt dann nichts zum Eintippen und keine ändernden
Knöpfe. »ändern« ändert Daten und Formeln, aber nicht den Speicher als Ganzes (eine Datei über ihn öffnen, die
Mappe ablösen, eine Version wiederherstellen); »verwalten« darf alles. Ohne die Datei darf, wer das Geheimnis kennt,
alles. Die Seite bekommt ihren Schlüssel beim Laden als Cookie (`SameSite=Strict`, `HttpOnly`, mit `--public-url
https://…` auch `Secure`) und ruft `/api/me/…` ohne Schlüssel in der Adresse; `/api` nimmt nur POST. Eine Anfrage
von einer anderen Herkunft (`Origin` nicht die von `--public-url`) wird abgewiesen, bevor ihr Inhalt gelesen wird.
Verschlüsselung (TLS) gibt ein vorgeschalteter Server (Caddy, nginx); `--public-url` nennt dessen Adresse. Das
Protokoll (`--log`) enthält keine Schlüssel.

| Werkzeug | Argumente | Tut |
|---|---|---|
| `list_workbooks` | – | Mappen, die geöffnet werden können (nur im HTTP-Betrieb, wo es einen Arbeitsordner gibt) |
| `open_workbook` | `path` | legt den Speicher `<Datei>.store` an, nennt die Regionen |
| `describe` | `store`, [`region`, `offset`, `limit`] | Übersicht, oder Spalten/Zellen einer Region mit Typ, Logik, Ausnahmen |
| `read_region` | `store`, `region`, [`offset`, `limit`, `columns`, `filter`, `search`, `sort`] | Zeilen als JSON; Einzelzellen als `{name, cell, value}`; mit Filter oder Sortierung nennt `index` die Zeilennummern |
| `change_rows` | `store`, `region`, [`set`, `delete`, `insert`, `then`] | ändert einzelne Zeilen und rechnet danach aus den Daten allein neu (`then`: `recalculate`, `run`, `nothing`) |
| `write_region` | `store`, `region`, `rows` | ersetzt die Daten |
| `append_rows` | `store`, `region`, `rows` | hängt Zeilen an eine Tabelle |
| `set_value` | `store`, `region`, `name`, `value` | setzt eine Einzelzelle |
| `set_logic` | `store`, `region`, `name`, [`logic`] | setzt die Logik, prüft sie sofort |
| `add_sheet` | `store`, `like`, `name` | neues Blatt als Kopie eines vorhandenen |
| `rename_region` | `store`, `region`, `name` | gibt einer Region einen anderen Namen |
| `run` | `store` | wie `store.run()`, nennt Zellen ohne Wert mit Grund |
| `recalculate` | `store` | rechnet aus den Daten allein, ohne Mappe; nennt, was so nicht geht |
| `detach` | `store` | löst die Daten von ihrer Mappe: Formeln mit Namen, für die Daten allein übersetzt; danach rechnet `set_logic` sofort |
| `new_table` | `store`, `name`, `columns` | neue Tabelle mit einer leeren Zeile (Daten ohne Mappe; ein neuer Name legt den Daten an) |
| `add_column` | `store`, `region`, `name`, [`dtype`], [`logic`], [`at`] | neue Spalte: mit `logic` berechnet, sonst leer vom Typ `dtype` (`Null`: der Typ des ersten Werts); `at` sagt, an welcher Stelle |
| `rename_column` | `store`, `region`, `name`, `to` | anderer Name; die Formeln, die sie nennen, werden mitgeschrieben |
| `move_column` | `store`, `region`, `name`, `at` | stellt die Spalte an die Stelle `at` (ab 0) |
| `rename_table` | `store`, `region`, `to` | anderer Name für die Tabelle und ihre Datei; die Formeln folgen |
| `derive_table` | `store`, `name`, `spec` | eine Auswertung: eine Tabelle aus anderen (gefiltert, verbunden, gruppiert), die ihnen folgt; `spec` wie in Abschnitt 5 |
| `drop_column`, `drop_table` | `store`, `region`, [`name`] | nimmt Spalte oder Tabelle weg; abgelehnt, solange eine Formel sie liest |
| `undo` | `store` | nimmt die letzte Änderung zurück |
| `read_range` | `store`, `sheet`, `range` | Zellen nach Adresse, höchstens 500 |
| `verify` | `store` | ob Daten und Mappe übereinstimmen |
| `export_workbook` | `store`, `path` | zurück nach Excel: schreibt die Mappe als `.xlsx`, gebaut wie das Original; rechnet vorher, falls nötig |
| `export_region` | `store`, `region`, `what`, [`path`, `filter`, `search`, `sort`] | eine Region als `csv` (auch ein Ansicht) oder `parquet` |
| `polars_code` | `store`, [`accuracy`] | das Polars-Programm (`plain` oder `exact`) |
| `export_port` | `store`, [`path`, `accuracy`, `replace`] | die Mappe als Python-Projekt (Abschnitt 8); im HTTP-Betrieb zusätzlich als Zip mit Link |
| `port_guide` | [`topic`: `way`, `layout`, `excel-to-polars`, `hosts`] | die Anleitung für Agenten zur Portierung (`skills/excel-port`) |
| `show_app` | `store`, [`level`, `item`] | zeigt den Speicher als App im Gespräch (Chats, die MCP Apps zeigen; sonst nur Text) |
| `app_call` | `op`, [`args`] | die Aufrufe der App selbst (für Agenten nicht sichtbar, wo der Chat das beachtet) |

Beispiel, `describe` mit `region: "Sales"`:

    Sales (table Sales!A1:D5)
      item: String
      qty: Int64
      price: Int64
      amount: Float64  = ROUND([@qty]*[@price]*(1+Tax_rate),2)
          but D4: a plain value

Der Server bietet außerdem den Prompt `port_workbook` (Argumente `workbook`, `goal`): die Aufgabe, eine Mappe zu
portieren, mit der Anleitung.

Stapel erscheinen in `describe` unter den Regionen; `read_region`, `write_region`, `append_rows` und `set_logic` nehmen den
Namen eines Stapels wie den einer Region.

### Die Brücke: ein Agent arbeitet über die Seite im Browser (`xl.py`)

Für einen Agenten auf dem Rechner des Nutzers, ohne etwas zu installieren. Der Skill `skills/excel-bridge` besteht aus
`SKILL.md` und dem Programm `xl.py` (nur Python-Standardbibliothek, ab Python 3.8). Gerechnet wird in der Seite ohne
Server (das Modul im Worker); `xl.py` ist die Brücke dorthin:

    python3 xl.py tools [NAME]            # die Werkzeuge (eines: alles, was es sagt, und seine Argumente)
    python3 xl.py call NAME [JSON]        # ein Werkzeug; Argumente als JSON, als key=value oder - für stdin
    python3 xl.py mcp                     # dieselben Werkzeuge als MCP-Server über stdin und stdout
    python3 xl.py open | stop             # die Seite zeigen; den Dienst beenden
    --folder ORDNER  --port N             # der Ordner, in dem gearbeitet wird (sonst der aktuelle); Port (sonst 8790)

Der erste Befehl startet einen Dienst im Hintergrund (`xl.py serve`, nur `127.0.0.1`), der drei Dinge tut: Er liefert
die Seite aus, reicht jede Zeile des Agenten an die Seite weiter (die Seite fragt in einer Schleife nach der nächsten)
und gibt der Seite die Dateien des Ordners. Ist keine Seite offen, öffnet er sie im Browser des Nutzers. Die Seite
holt er einmal aus dem Release (`excelinator-VERSION-site.zip`, nach `~/.cache/excelinator`) oder nimmt sie aus
`XL_SITE` (ein Ordner oder die Adresse eines Zips). Der Dienst endet von selbst, eine halbe Stunde nachdem die Seite
geschlossen wurde.

**Die Dateien bleiben auf der Platte.** Der Ordner ist der Arbeitsordner der Seite: Der Worker kennt seine Liste,
holt den Inhalt einer Datei erst, wenn das Modul sie liest, und schreibt Geändertes sofort zurück. Vor jeder Zeile
des Agenten gleicht er die Liste ab; was inzwischen in den Ordner gelegt oder daraus gelöscht wurde, gilt also. Der
Nutzer sieht in der Seite, was der Agent tut, und kann dort selbst arbeiten; auch das landet im Ordner. Dateien
heißen wie im Arbeitsordner eines Servers nach ihrem Namen (`a.xlsx`), nicht nach einem Pfad und nicht in
Unterordnern; ein Pfad des Rechners, der in den Ordner zeigt, wird zum Namen. Versteckte Ordner (`.git`) und
`node_modules` sieht die Seite nicht; mehr als 20 000 Dateien lehnt der Dienst ab.

**Wer den Dienst ansprechen darf.** Nur, wer seinen Schlüssel hat (`~/.cache/excelinator/key`, nur für den Nutzer
lesbar): die Programme des Nutzers und der Browser, in dem die Seite über die Adresse mit dem Schlüssel geöffnet wurde
(`xl.py open` zeigt sie an und nennt sie). Der Browser behält ihn als Cookie, das er nur dieser Adresse schickt und
nie auf Anfrage einer fremden Seite; danach genügt `http://127.0.0.1:8790/`. Andere Konten desselben Rechners
bekommen weder die Dateien noch die Zeilen. Außerdem lauscht der Dienst nur auf `127.0.0.1`, prüft `Host` und
`Origin` jeder Anfrage, nimmt neue Zeilen und Ordner nur von Programmen und gibt Dateien nur aus genannten Ordnern.

**Was bleibt und was nicht.** Kann eine Datei nicht geschrieben werden (sie ist in Excel offen, die Platte ist voll),
scheitert der Befehl mit dem Grund, und die Seite versucht es beim nächsten Schreiben wieder. Mit `save_version`
benannte Stände liegen im Ordner; die Schritte von `undo` gelten nur, solange die Seite auf diesem Ordner offen ist.
Von mehreren Tabs arbeitet der zuletzt geöffnete, die anderen zeigen den Ordner nur zum Lesen.

Die Seite ist außerdem installierbar (`manifest.webmanifest`) und startet ohne Netz (`sw.js` hält ihre Teile vor
und nimmt sie, wenn das Netz oder der Dienst nicht antwortet); das gilt auch, wenn sie ohne Brücke von einem
Dateiserver kommt.

### Schnittstelle der App

`POST /api/<Geheimnis>/<Aufruf>` mit den Argumenten als JSON, Antwort JSON; bei einem Fehler Status 400 und
`{"error": …}`. Im Betrieb `--app` ist das Geheimnis `local`. `store` ist der Name des Speichers im Arbeitsordner
(`model.xlsx.store`) oder eines Ordners mit Parquet-Dateien. Jeder Aufruf, der etwas ändert, nimmt außerdem `by` (wer
ändert; steht im Verlauf) und `seen` (die `version`, die der Rufende zuletzt gelesen hat): Ist der Speicher inzwischen
ein anderer, scheitert der Aufruf mit `changed meanwhile by …` und ändert nichts.

| Aufruf | Argumente | Antwort |
|---|---|---|
| `workspace` | – | `files` (Excel-Dateien, je mit `store` oder `null`), `stores` (je `name`, `workbook`) |
| `open` | `file` | legt den Speicher an: `store` |
| `tables` | `store` | `tables` (wie `store.tables`), `stacks`, `workbook`, `pending`, `undo`, `steps` (je Schritt `at`, `by`), `version`, `views` |
| `state` | `store` | `version`, und von der letzten Änderung `what`, `by`, `at`: so fragt eine Seite, ob jemand anderes geändert hat |
| `rows` | `store`, `region`, [`view`, `offset`, `limit`, `columns`, `summary`] | `total`, `all`, `index`, `rows`, `summary` |
| `patch` | `store`, `region`, `patch`, [`then`] | `rows` und der Bericht dessen, was danach gerechnet hat |
| `recalculate`, `run` | `store` | der Bericht |
| `refresh` | `store`, `file`, [`then`] | die Zeilen einer gleich gebauten Datei (Excel, CSV) in den Tabellen des Speichers: `tables` (je `name`, `found`, `before`, `after`, `more` bzw. `missing`) und der Bericht |
| `refresh_preview` | `store`, `file` | dasselbe, ohne etwas zu ändern |
| `set_logic` | `store`, `region`, `name`, [`logic`] | prüft, setzt und rechnet |
| `detach` | `store` | löst die Daten von der Mappe; `recalculate` |
| `new_table`, `add_column`, `rename_column`, `move_column`, `rename_table`, `drop_column`, `drop_table` | wie die Werkzeuge gleichen Namens | Daten ohne Mappe |
| `derive` | `store`, `name`, `spec` | legt eine Auswertung an oder macht sie anders; `recalculate` |
| `new_table` mit `text` | `store`, `name`, `text` (kopierte Zellen: Zeilen mit Tabulatoren) | die Tabelle daraus: `rows`, `columns` |
| `preview` | `store`, `region`, `name`, `logic`, `rows` (Zeilennummern) | `values`: was die Formel dort ergäbe, ohne sie zu übernehmen (mit Mappe `null`: nur geprüft) |
| `profile` | `store`, `region`, `column`, [`view`] | `kind`, `rows`, `count`, `empty`, `distinct`, `min`, `max`, `mean`, `top` (`value`, `n`) oder `bins` (`from`, `to`, `n`) |
| `step` | `store`, `back` (1: die letzte Änderung), [`region`, `limit`] | `tables` (je Tabelle `cells`, `count`, `before`, `after`, `added`, `removed`, `new`, `gone`), `region`, `rows`, `columns`: der Stand danach |
| `words` | | `excel` (Funktionsnamen) und `polars` (`pl.col`, `.sum`, `.str.contains` …): womit die App Formeln vorschlägt |
| `add_sheet` | `store`, `like`, `name` | `regions` des neuen Blatts |
| `rename` | `store`, `region`, `name` | benennt eine Region um und rechnet |
| `undo`, `redo` | `store`, [`steps`] | `undone` bzw. `redone` |
| `verify` | `store` | `text` |
| `sheets` | `store` | je Blatt `name`, `rows`, `cols`, `regions` |
| `cells` | `store`, `sheet`, [`top`, `left`, `rows`, `cols`] | `cells` als `[Zeile, Spalte, Text, Formel, Stil]`, `styles`, `merges`, `widths` |
| `set_cells` | `store`, `sheet`, `cells` (`[{cell, value}]`) | trägt ein und rechnet |
| `save_view` | `store`, `name`, `region`, `view` (`null` löscht) | alle Ansichten |
| `export` | `store`, [`what`: `workbook`, `csv`, `parquet`; `region`, `view`, `path`] | `file`, `url` |

Ein Ansicht (`view`): `{"filter": [{"column", "op", "value"}], "search": "…", "sort": [{"column", "desc"}]}`.

## 8. Portierung: die Mappe als Python-Projekt

Eine Mappe wird ein Python-Programm auf Polars, das rechnet, was die Mappe rechnet, Wert für Wert gegen die Mappe
geprüft, und dessen Ergebnisse zurück in die Mappe können. xlcells schreibt die erste Fassung; ein Agent (oder ein
Mensch) bringt sie zu Ende und baut die Anwendung darum. Die Anleitung für Agenten liegt in `skills/excel-port`
(als Skill für Claude im Release, über MCP als `port_guide` und Prompt `port_workbook`).

    store.to_port("plan-port")                 # Python
    export_port {store}                        # MCP; im HTTP-Betrieb auch als Zip zum Herunterladen
    cd plan-port && uv run check.py            # Polars genügt

Das Projekt:

| Datei | Inhalt |
|---|---|
| `data/<Region>.parquet` | die Eingaben (ohne Berechnetes) |
| `expected/<Region>.parquet` | dasselbe mit allem, was die Mappe rechnet: der Maßstab |
| `logic.json` | Regionen, Eingaben, jede berechnete Spalte und Zelle mit Formel, Logik, Art, Grund, Zeile |
| `cells.json` | die Zellen der Blätter (für Formeln, die Zellen außerhalb der Regionen lesen) |
| `workbook.xlsx` | die Mappe: Rückweg, und der Rechenkern für den Rest |
| `port/calc.py` | das Programm: `calculate(ordner)` gibt jede Region als Frame |
| `port/xl.py` | was es neben Polars braucht |
| `check.py`, `run.py`, `tests/` | prüfen (`--exact --data ORDNER` gegen den Rechenkern auf anderen Daten), rechnen (`--excel DATEI` zurück in die Mappe), Tests |

Jede berechnete Spalte und Zelle ist portiert als `polars` (lesbare Polars-Ausdrücke), `plan` (die Übersetzung des
Rechenkerns, als Polars-Code ausgeschrieben: genau, aber nicht zum Lesen) oder `rest` (noch nicht: mit xlcells
rechnet sein Rechenkern, ohne gelten die Werte aus `expected/`, und `check.py` meldet sie als nicht berechnet). Das
Projekt läuft also von Anfang an mit Polars allein; der Rest ist benannt.

Mit `accuracy="auto"` (Vorgabe, wo Python läuft: im Paket und in `xlcells-mcp`) prüft sich das Projekt beim Schreiben:
`check.py` läuft, eine lesbare Form mit anderen Werten als die Mappe wird zur Übersetzung des Rechenkerns, eine
Übersetzung, die auch nicht stimmt, wird Rest. Das Programm `xl-mcp` (ohne Python) schreibt ungeprüft. Zellen, deren
Wert vom Zeitpunkt abhängt (`TODAY`, `NOW`, `RAND`), werden nicht verglichen.

Geprüft: `bindings/python/tests/test_port.py` (Projekt erzeugen und prüfen, mit Polars allein, falscher Code wird mit
Zeile gefunden, andere Daten gegen den Rechenkern, Rückweg in die Mappe, Stapel, ein Projekt wird nicht
überschrieben). Enron-Mappe `enron_purchases.xls`: 26 von 32 berechneten Spalten und Zellen eigenständig (11
lesbar, 15 Übersetzung), alle richtig, 6 Rest (`NOW`, eine Datumsreihe, Teilsummen).

Grenzen: Die Namen der Regionen sind die gefundenen; mit `rename_region` vergebene Namen übernimmt das Projekt
nicht. Die Übersetzung schreibt Ausnahmezeilen mit eigener Formel noch nicht aus (sie bleiben Rest).

## 9. Rust

| Krate | Inhalt |
|---|---|
| `xl-cells` | Mappe ↔ spaltenförmige Zelltabelle (`Workbook`) |
| `xl-engine` | Rechenkern ohne Polars: `regions::regions(&wb)` und `regions_like` (bekannte Regionen bleiben), `apply::write_region` / `verify` / `set_cells`, `rows` (Zeilen eines Blatts verschieben), `view` (Zeilen als JSON, Ansichten, geänderte Zeilen), `codegen::polars_program`, `store` (auch `patch`, `remember`, `undo`, `tables`, `set_cells`), `plans::recalculate`, `long` |
| `xl-polars` | Ausführung auf Polars; `xl_polars::store::{create, read_region, read_wide, write_frame, run, recalculate}` nehmen ein Verzeichnis |
| `xl-mcp` | der Server: `tools.rs` (Werkzeuge der Agenten), `api.rs` (Schnittstelle der App), `http.rs`, `web/` (die App) |
| `xl-look` | Aussehen einer Zelle |

`store::run` gibt `RunReport` (`formula_cells`, `computed`, `not_computed`, `regions`, `logic_changed`,
`uncomputed`), `store::recalculate` gibt `plans::Recalculation` (`done`, `kept`, `from_kept`).

## 10. Grenzen

**Brücke (`xl.py`)**

- Sie geht nur, wo die Befehle des Agenten auf dem Rechner des Nutzers laufen und dort ein Browser offen ist. In
  einer abgeschotteten Umgebung (Code-Umgebung eines Chats, Container) erreicht kein Browser den Dienst.
- Die Seite muss offen bleiben. Einen Tab im Hintergrund kann der Browser schlafen legen; dann wartet der Aufruf.
- Geprüft auf macOS mit Chrome (Tests in `bindings/python/tests/test_bridge.py`). Nicht geprüft: Windows, Linux,
  Safari, Firefox, das Installieren als App, der Abruf der Seite von GitHub (nur aus einem lokalen Zip).
- Rückgängig der Seite gilt für die Sitzung der Seite: Was `.undo` hält, steht nicht im Ordner.
- Die Dateien eines Ordners liegen im Speicher der Seite, sobald sie gelesen wurden; sehr große Dateien kosten dort Platz.

**Rechnen ohne Mappe**

- 16,3 % der berechneten Zellen behalten bei `recalculate` ihren Wert. Größter Posten: Nachschlagen (`MATCH`,
  `VLOOKUP`, `OFFSET`, `COUNTIF`/`SUMIF`), dessen Tabelle fest im Plan steht statt als Eingabe.
- Add-in-Funktionen, DDE-Verknüpfungen und flüchtige Funktionen (`TODAY`, `RAND`) rechnet auch `run` nicht.
- Bereiche über mehrere Blätter (`SUM(Jan:Dez!B2)`) haben keinen Plan.

**Ausnahmezeilen**

- Sie hängen an der Zeilennummer. Im Beispiel oben liegt die 99 nach dem Schreiben neuer Daten auf Zeile `c`, weil `c`
  jetzt die dritte Zeile ist. Wer sortiert oder Zeilen einfügt, verschiebt die Daten unter den Ausnahmen hindurch.

**Blätter**

- Stapel gibt es nur für Tabellen. Einzelzellen, die in jedem Blatt gleich liegen (eine Summe unter jeder
  Monatstabelle), bleiben einzelne Regionen.
- Gestapelt wird nur, was an derselben Stelle liegt und dieselben Spaltennamen hat. `TOTAL COST` in einem Blatt und
  `TOTAL REVENUE` im anderen sind zwei Tabellen.
- `add_sheet` kopiert Zellen, Formate, verbundene Zellen, Breiten, Gültigkeitsregeln und bedingte Formate. Excel-Tabellen,
  Bilder und Diagramme des Blatts kopiert es nicht.
- Blätter anlegen, löschen, umbenennen geht über die openpyxl-Fassade, nicht über den Speicher oder MCP.

**Zurück nach Excel**

- Wiederhergestellt wird der Aufbau bei geändertem Inhalt. Neue Spalten oder neue Tabellen in den Daten gehen nicht in
  die Mappe; Spalten lassen sich weder anlegen noch löschen.
- Wo zwei Tabellen nebeneinander verschieden lang werden oder eine Tabelle beim Wachsen an ihre Nachbarn stößt, gibt es
  keinen Aufbau, der alles erhält. `run` lehnt dann ab, wenn Regionen verschwänden; sonst bleibt eine Lücke oder die
  Summenzeilen stehen nicht mehr in einer Zeile.
- Ein Bezug auf eine einzelne gelöschte Zeile wird `#REF!` und kommt nicht wieder, wenn die Zeile zurückkommt.
- Eine `.xls`-Mappe kommt als `.xlsx` zurück (der Speicher hält sie von Anfang an so).
- Formeln in Gültigkeitsregeln und bedingten Formaten wandern beim Einfügen von Zeilen nicht mit (ihre Bereiche schon).
  Bezüge auf ganze Zeilen (`5:7`) auch nicht.

**Web-App**

- Nur lokal, ein Benutzer, ohne Anmeldung. Das Blatt zeigt höchstens 100 Spalten (Zeilen werden nachgeladen), Zahlenformate nur
  grob (Datum, Prozent, Nachkommastellen, Tausender), keine Rahmen, Diagramme oder Bilder.
- Bei einem Stapel sind Ausnahmezeilen nur für das erste Blatt markiert.
- »Rückgängig« kopiert den ganzen Speicher je Schritt; bei sehr großen Mappen kostet das Zeit und Platz.
- Logik lässt sich nur ändern, wo die Mappe da ist: Aus einer neuen Formel macht die Mappe den Plan.

**Erkennung**

- Regionsnamen wie `1_2` und breite Einzelzellen-Regionen, die eigentlich Tabellen sind, kommen in echten Mappen vor
  und sind nicht gelöst. Kopfzeilen mit mehr als zwei Zeilen werden nicht erkannt.
- Eine erkannte Region lässt sich umbenennen, aber nicht teilen, zusammenlegen oder in ihrer Art ändern. Einzelzellen
  lassen sich nicht umbenennen.

**Geprüft und nicht geprüft**

- Gemessen und festgehalten (`tools/measure.sh`, Dateien in `measure/`, Stand 2026-12-07): an 501 Mappen des Korpus
  (Enron jede 40., LibreOffice-Testmappen jede 3.) und 24 eigenen, mit Microsoft 365 gebauten und von Excel gerechneten
  Mappen (`tests/m365`): Aus den Notizen gerechnet werden 83,7 % der berechneten Zellen, keine abweichend von der
  Rechnung der Mappe. Der Rechenkern gegen die Werte, die Excel gespeichert hat: 402 Enron-Mappen und die 24 eigenen,
  keine Zelle abweichend; von den 448 Formelzellen der eigenen Mappen rechnet er 426 (mit Tabellenbezügen und den
  neueren Funktionen; nicht MAXWENNS, MINWENNS, TEXTVERKETTEN und Formeln, die Zellen davon lesen). Dazu Rückschreiben ohne
  geänderte Zelle; ein Agentenlauf über MCP an zwei Mappen; Claude Desktop über MCP mit drei Aufgaben an zwei Mappen
  (alle richtig gelöst, vor Kopfzeilen und Stapeln).
- Rückweg bei geänderter Zeilenzahl, an denselben Mappen (`shape_check`, bis zu drei Tabellen je Mappe, 775
  Tabellen): zwei Zeilen mehr gehen bei 761 mit unverändertem Aufbau, 14 lehnt `run` ab; von den 761 kommen 760 nach dem
  Wegnehmen der Zeilen Zelle für Zelle zur alten Mappe zurück; eine Zeile weniger geht bei 738, 23 lehnt `run` ab. 69
  Läufe mussten die Mappe neu schreiben statt auf die alte Datei (vor allem `.xls`).
- In Excel geprüft (`tools/excel_shape.py`, eine gebaute Mappe mit Excel-Tabelle, Summe, bedingtem Format,
  Gültigkeitsregel, definiertem Namen): Die um drei Zeilen gewachsene Mappe öffnet ohne Reparatur, Excel rechnet
  dieselben Werte, Tabelle, Format, Regel und Name liegen richtig.
- Die Seite in Chrome ohne Bildschirm (`app/web/test`, 8 Abläufe: überführen, Wert per Doppelklick ändern, Escape,
  filtern, Rückgängig, Mappe mit Namensfeld und Blattreitern, Umbenennen im Dialog, Frage ablehnen). Der erste Lauf
  fand einen Fehler: ein Feld meldete sich nach Enter oder Escape beim Verlassen ein zweites Mal fertig und schickte
  den alten Wert.
- Die App im Browser (Jaspr-Fassung, Chrome) an zwei Mappen bedient: überführen, Wert ändern, filtern, Logik in der
  Formelzeile, Modell, Mappe mit Farben, Stapel, Ansicht merken (eigener Dialog). Die Fassung davor (`app.js`) war
  zusätzlich mit Zeile anfügen und löschen, sortieren, Rückgängig, Mappe rechnen und Zelle überschreiben bedient;
  diese Abläufe prüfen jetzt die Tests des Kerns (`app/core/test`, 12 Abläufe gegen den echten Server, darunter Stapel mit neuem Blatt und Daten ohne Mappe). Im Browser
  nicht bedient: Hochladen, Herunterladen, Blatt hinzufügen; Safari und Firefox.
- Die App im Chat: auf der Prüfseite (`chat.html`, abgeschotteter Rahmen, Regeln nach der Spezifikation der MCP
  Apps vom 2026-01-26) bedient (Wert ändern, Modell, Umbenennen mit Dialog), und der Weg über den Host als Test des
  Kerns. Claude Desktop meldet beim Start die Erweiterung für MCP Apps (`io.modelcontextprotocol/ui` mit
  `text/html;profile=mcp-app`), im Chat wie im Agentenmodus; ob es die App zeigt, ist noch nicht gesehen.
- Die Desktop-App: auf macOS durch drei Ablauftests im echten Fenster mit eingebauter Engine (eine gebaute Mappe:
  überführen, Wert ändern, Logik, Modell, Mappe, zurück nach Excel; gleich gebaute Blätter mit verbundener Zelle;
  eine Enron-Mappe: Stapel, Blatt mit Farben, Modell). Die Release-Fassung (Apple Silicon) mit Maus und Tastatur
  bedient: überführen, Wert per Doppelklick ändern, Escape, Mappe rechnen, Zelle über die Bearbeitungsleiste ändern,
  Blattreiter, Umbenennen im Dialog, zurück nach Excel (Datei mit openpyxl geprüft). Dabei gefunden und behoben: Feld
  und Dialog markierten ihren Text nicht, das Getippte kam hinter den alten Wert. Ordnerwahl und Dateiauswahl nicht
  geprüft. Unter Windows weder gebaut noch geprüft.
- Claude Code (ohne Bildschirm, nur die Werkzeuge des Servers, eine Aufgabe auf Deutsch: überführen, beschreiben,
  Steuersatz und eine Menge ändern, rechnen, prüfen, zurück nach Excel, als App zeigen): alles richtig, 13 Aufrufe,
  die abweichende Zelle und `TODAY()` von sich aus genannt; die geschriebene Mappe mit openpyxl geprüft.
- Die neuen Werkzeuge mit einem Agenten, der nur die Auskünfte des Servers kannte (eine Mappe, sechs Aufgaben:
  Zeilen ändern, gefiltert lesen, umbenennen und zurücknehmen, ohne Mappe rechnen, zurück nach Excel): alle Ergebnisse
  richtig, ein vergeblicher Aufruf (`list_workbooks` ohne Arbeitsordner). Seine vierzehn Anmerkungen zu unklaren
  Auskünften sind in die Beschreibungen eingearbeitet; ein zweiter Lauf danach steht aus.
- Nicht geprüft: mit Copilot Studio; mit ChatGPT; Stapel mit einem Agenten; `export_region` mit einem Agenten; echte
  Mappen mit Excel-Tabellen in Excel; Claude Desktop mit dem neuen Stand.
