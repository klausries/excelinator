/// The words of the app's controls, at one place: the core builds its screens with them,
/// and the tests of the three surfaces find controls by them (or by [Act.id]). A control
/// is named anew here, in one line.
library;

abstract final class W {
  static const data = 'Daten';
  static const book = 'Mappe';
  static const formulas = 'Formeln anzeigen';
  static const program = 'Programm';
  static const excel = 'Excel';
  static const legend = '?';
  // The tabs of the ribbon, as Excel 365 names them.
  static const tabFile = 'Datei';
  static const tabStart = 'Start';
  static const tabInsert = 'Einfügen';
  static const tabData = 'Daten';
  static const tabFormulas = 'Formeln';
  static const tabView = 'Ansicht';
  static const allFiles = 'Alle Dateien';
  static const takeAll = 'Alle übernehmen';
  static const hasHeaders = 'Tabelle hat Überschriften';
  static const ok = 'OK';
  static const changeRange = 'Ändern …';
  static const tabPivot = 'PivotTable-Analyse';
  static const tableName = 'Tabellenname:';
  static const summarizePivot = 'Mit PivotTable zusammenfassen';
  static const dedupe = 'Duplikate entfernen';
  static const totalRow = 'Ergebniszeile';
  static const filterButton = 'Schaltfläche »Filter«';
  static const fieldList = 'Feldliste';
  static const refreshPivot = 'Aktualisieren';
  static const changeSource = 'Datenquelle ändern …';
  static const back = '← Zurück';
  static const stepConfirm = '② Tabellen bestätigen';
  static const stepPivot = '③ PivotTable einfügen';
  static const insertTable = 'Tabelle …';
  static const calculateNow = 'Jetzt rechnen';
  static const tabTable = 'Tabellenentwurf';
  static const undo = '↶ Rückgängig';
  static const redo = '↷ Wiederholen';
  static const run = 'Neu berechnen';
  static const toExcel = 'Speichern unter …';
  static const saved = 'Gespeichert';
  static const sample = 'Beispielmappe öffnen';
  static const card = 'Spalte';
  static const inspect = 'Zelle';
  static const addElement = '+ Element';
  static const edit = 'Bearbeiten …';
  static const history = 'Versionsverlauf';
  static const start = 'Start';
  static const open = 'Öffnen';
  static const reopen = 'neu einlesen …';
  static const addRow = '+ Zeile';
  static const addColumn = '+ Spalte …';
  static const derive = 'PivotTable';
  static const replace = 'Ersetzen …';
  static const take = '✓ Übernehmen';
  static const discard = '✕ Verwerfen';
  static const asPolars = 'als Polars';
  static const runsHere = 'rechnet sofort';
  static const runsInBook = 'rechnet über die Excel-Mappe';
  static const waitsForBook = 'wartet auf die Mappe';
  static const notCalculated = 'nicht berechnet';
  static const newSet = 'Neue Tabelle …';
  static const remake = 'Neu erzeugen …';
  static const check = 'Prüfen';
  static const makeProgram = 'Programm erzeugen';
  static const rename = 'Umbenennen …';
  static const renameItem = 'umbenennen …';
  static const detach = 'Ohne Mappe weiter …';
  static const otherType = 'anderer Typ …';
  static const sortUp = 'Von A bis Z sortieren';
  static const sortDown = 'Von Z bis A sortieren';
  static const unsort = 'Sortierung aufheben';
  static const unfilter = 'Filter löschen';
  static const keepOutside = 'Änderung behalten';
  static const discardOutside = 'Änderung verwerfen';
  static const cancel = 'Abbrechen';
  static const takeIn = 'Übernehmen';
  static const replaceAll = 'Alle Zeilen ersetzen';
  static const appendBelow = 'Neue Zeilen unten anfügen';
  static const matchRows = 'Zeilen abgleichen';
  static const alsoValues = 'Auch Einzelwerte';
  static const saveVersion = 'Version speichern …';
  static const format = 'Zahlenformat';
  static const otherFormat = 'Weitere Zahlenformate …';
  static const filterValues = 'Nach Werten filtern …';
  static const greaterThan = 'Größer als …';
  static const lessThan = 'Kleiner als …';
  static const between = 'Zwischen …';
  static const thisMonth = 'Dieser Monat';
  static const lastMonth = 'Letzter Monat';
  static const thisYear = 'Dieses Jahr';
  static const allValues = '(Alle auswählen)';
  static const ungroup = 'Gruppierung aufheben';
  static const toData = 'In Daten umwandeln';
  static const left = 'Nach links';
  static const right = 'Nach rechts';
  static const insertLeft = 'Spalte links einfügen …';
  static const insertRight = 'Spalte rechts einfügen …';
  static const dropColumn = 'Spalte löschen';
  static const rowAbove = 'Zeile darüber einfügen';
  static const rowBelow = 'Zeile darunter einfügen';
  static const rowTwice = 'Zeile verdoppeln';
  static const addBook = 'Mappe hinzufügen …';
  static const addSheet = 'Blatt hinzufügen …';
  static const openFolder = 'Ordner öffnen …';
  static const refresh = 'Daten aktualisieren …';
  static const saveView = 'Neue Ansicht …';
  static const csv = 'CSV (UTF-8)';
  static const csvExcel = 'CSV für Excel';
  static const tableToExcel = 'Als Excel-Datei …';
  static const copyTable = 'Tabelle kopieren';
  static const folderZip = 'Ordner als Zip';
  static const parquet = 'Parquet';
  static const deriveFrom = 'Mit PivotTable zusammenfassen';
  static const checkData = 'Daten gegen die Mappe prüfen';
  static const forDevelopers = 'Für Entwickler und Agenten';
  static const now = 'Zum Stand von jetzt';
  static const alsoThis = 'Diesen Schritt auch zurücknehmen';
  static const remove = 'Entfernen';
  static const removeField = 'Feld entfernen';
  static const delete = 'Löschen';
  static const show = 'zeigen';
  static const close = '×';
  static const type = 'Datentyp';
  static const fieldsAsColumns = 'Felder als Spalten';
  static const openFields = 'Felder aufklappen';
  static const designView = 'Entwurfsansicht';
  static const reshape = 'Umformen';
  static const relations = 'Beziehungen';
  static const databaseMap = 'Datenbank';
  static const newMeasure = '+ Kennzahl …';
  static const joinBy = 'Zusammenführen über';
  static const newRelation = '+ Beziehung …';
  static const lookupColumn = 'Spalte aus verbundener Tabelle';
  static const asExcel = 'Als Excel-Formel';
  static const perGroup = 'Berechnung je Gruppe';
  static const groupSum = 'Summe je Gruppe …';
  static const groupShare = 'Anteil an der Gruppe …';
  static const rankIn = 'Rang';
  static const runningSum = 'Laufende Summe';
  static const difference = 'Differenz zur Zeile davor';
  static const listSum = 'Summe der Elemente';
  static const listFirst = 'Erstes Element';
  static const appliedSteps = 'Angewendete Schritte';
  static const addStep = '+ Schritt';
  static const newQuery = 'Abfrage aus Tabelle';
  static const stepFilter = 'Zeilen filtern …';
  static const stepAdd = 'Benutzerdefinierte Spalte …';
  static const stepSelect = 'Spalten auswählen …';
  static const stepDrop = 'Spalten entfernen …';
  static const stepRename = 'Umbenennen …';
  static const stepSort = 'Sortieren …';
  static const stepGroup = 'Gruppieren nach …';
  static const stepJoin = 'Abfragen zusammenführen …';
  static const stepConcat = 'Abfragen anfügen …';
  static const stepHead = 'Erste Zeilen beibehalten …';
  static const stepUnique = 'Duplikate entfernen';
  static const dataCheck = 'Datenüberprüfung';
  static const alignment = 'Ausrichtung';
  static const alignLeft = 'Linksbündig';
  static const alignCenter = 'Zentriert';
  static const alignRight = 'Rechtsbündig';
  static const wrap = 'Textumbruch';
  static const condFormat = 'Bedingte Formatierung';
  static const dataBars = 'Datenbalken';
  static const colorScale = 'Farbskalen';
  static const highlightRules = 'Regeln zum Hervorheben von Zellen';
  static const equalTo = 'Gleich …';
  static const duplicates = 'Doppelte Werte';
  static const topBottom = 'Obere/untere Regeln';
  static const top10 = 'Obere 10 Elemente';
  static const bottom10 = 'Untere 10 Elemente';
  static const newRule = 'Neue Regel …';
  static const clearRules = 'Regeln löschen';
  static const banded = 'Gebänderte Zeilen';
  static const checkRequired = 'Pflichtfeld';
  static const checkUnique = 'Eindeutig';
  static const checkRange = 'Bereich …';
  static const checkAmong = 'Liste …';
  static const checkWhen = 'Benutzerdefiniert (Formel) …';
  static const checkNone = 'Alle löschen';
  static const onlyBroken = 'Nur diese Zeilen zeigen';
  static const allRows = 'Alle Zeilen zeigen';
  static const unnest = 'Struktur in Spalten auflösen';
  static const explode = 'Liste in Zeilen auflösen';
  static const explodeFields = 'Liste in Zeilen und Spalten auflösen';
  static const implode = 'Zeilen zu Listen zusammenfassen';
  static const splitColumns = 'Spalte teilen …';
  static const splitList = 'Text in Liste teilen …';
  static const unpivot = 'Spalten entpivotieren';
  static const pivot = 'Spalte pivotieren …';
  static const nest = 'Spalten zu Struktur zusammenfassen …';
  static const closeFields = 'Felder zuklappen';
  static const countAsColumn = 'Anzahl der Elemente als Spalte';
  static const enumOf = 'Auswahl aus den Werten, die jetzt darin stehen (Enum)';
  static const outOfDerive = 'Feld entfernen';
  static const addCount = '+ Anzahl';
  static const chart = 'Diagramm';
  static const bars = 'Balken';
  static const line = 'Linie';
  static const spread = 'Histogramm';
  static const noChart = 'Kein Diagramm';
  static const saveChart = 'Diagramm als Bild speichern';
  static const suggested = 'Vorschläge:';
  static const sumAs = 'Werte zusammenfassen nach';
  static const stateNow = 'Stand von jetzt';
  static const backHere = 'Wiederherstellen';
  static const download = 'Herunterladen';
  static const showFolder = 'Ordner zeigen';

  /// The rows picked, to take away.
  static String dropRows(int n) => '− Zeilen ($n)';

  /// New data from a file of the folder.
  static String takeFrom(String file) => 'Daten aus $file übernehmen …';
  static const dropRow = 'Zeile löschen';
  static const dropRowsNone = '− Zeilen';

  /// The rows picked, from the menu of a row.
  static String dropManyRows(int n) => '$n Zeilen löschen';

  /// Grouping the rows by a column.
  static String groupBy(String column) => 'Gruppieren nach $column …';

  /// Words of the technique beneath, which the app does not say to a person of Excel
  /// (gate T8 of the build plan): they stand one step deeper (in a tip, on the program
  /// page, behind »als Polars«). Matched as whole words.
  static final technical = RegExp(r'\b(Polars|Parquet|String|U?Int(8|16|32|64|128)|Float(32|64)|Boolean|Datetime|Enum|Struct|List|Decimal|Logik|Datensatz|Datensatzes|Speicher|Region|Notiz|Stapel|Überführung)\b|\bpl\.');

  /// The controls that lead one step deeper and may name the technique.
  static const deeper = {'as.polars', 'parquet'};

  /// Refusals of the engine by their id (see crates/xl-engine/src/said.rs), in words of
  /// the app: the arguments are those the id has there. A test holds that every id the
  /// server knows has one.
  static final refusals = <String, String Function(List<String>)>{
    'changed_meanwhile': (a) => 'Nicht geändert: ${who(a.first)} hat inzwischen etwas geändert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die Änderung noch einmal machen.',
    'held': (a) => 'Nicht geändert: ${a.first == 'another program' ? 'Ein anderes Programm' : who(a.first)} arbeitet gerade an diesen Daten (seit ${a[1]} s). Bitte gleich noch einmal versuchen.',
    'not_writable': (a) => 'Nicht geändert: In diesen Ordner lässt sich nicht schreiben (${a.first}).',
    'other_tab': (a) => 'Nicht geändert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort geändert. Hier lässt er sich nur ansehen; ändern Sie ihn im anderen Reiter.',
    'has_workbook': (a) => 'Das geht nur ohne die Mappe: Welche Tabellen und Spalten es gibt, bestimmt die Mappe. In der Mappe ändern, oder »Ohne Mappe weiter …«.',
    'no_table': (a) => 'Es gibt keine Tabelle »${a.first}«.',
    'no_column': (a) => '»${a.first}« hat keine Spalte »${a[1]}«.',
    'table_exists': (a) => 'Es gibt schon eine Tabelle »${a.first}«.',
    'table_name': (a) => '»${a.first}« kann kein Name einer Tabelle sein: Buchstaben, Ziffern und _, vorn keine Ziffer (Formeln schreiben ihn so).',
    'not_alike': (a) => '${a.first} ist nicht gebaut wie die Daten hier: ${notAlike(a[1])}. Nichts wurde geändert.',
    'not_utf8': (a) => '${a.first} ist nicht als UTF-8 gespeichert: in Excel als »CSV UTF-8« speichern.',
    'by_address': (a) => 'Die Formel liest Zellen nach ihrer Adresse (${a.first}): Daten haben keine Zellen, nur Spalten und benannte Werte.',
    'regions_change': (a) => 'Nicht geändert: Mit diesen Daten wäre die Mappe anders gebaut (eine Tabelle stieße an das, was neben oder unter ihr steht). Die Tabelle anders lang machen oder in der Mappe Platz schaffen.',
    'not_fitting': (a) => 'Die Datei passt nicht zu ${a.first}: Die Werte dort sind von anderer Art (Text statt Zahl, kein Datum …). Nichts wurde übernommen.',
    'header_empty': (a) => 'Die erste Zeile soll die Kopfzeile sein, aber ${a.first} ist leer: dort einen Namen eintragen, oder »Tabelle hat Überschriften« abwählen.',
    'header_twice': (a) => '»${a.first}« steht zweimal in der Kopfzeile: Jede Spalte einer Tabelle braucht einen eigenen Namen.',
    'table_rows': (a) => '${a.first} hat keine Zeile mit Daten.',
    'tables_overlap': (a) => '${a.first} überschneidet die Tabelle »${a[1]}«: Tabellen überschneiden sich nicht.',
    'lost_state': (a) => 'Der frühere Stand lässt sich nicht zurückholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben.',
    'may_not': (a) => '${a.first} darf Daten ändern, aber nicht die Datei als Ganzes: neu öffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet.',
    'may_only_read': (a) => '${a.first} darf hier nur lesen.',
    'version_name': (a) => '»${a.first}« kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.',
    'version_exists': (a) => 'Eine Version »${a.first}« gibt es schon.',
    'no_version': (a) => 'Eine Version »${a.first}« gibt es nicht.',
    'derive_cells': (a) => '»${a.first}« sind Einzelwerte, keine Zeilen: Eine PivotTable entsteht aus einer Tabelle.',
    'damaged_step': (a) => 'Der Stand vor »${a.first}« lässt sich nicht zurückholen: Ein anderes Programm hat in die Dateien geschrieben.',
  };

  /// Who did something, as said here.
  static String who(String by) => by.isEmpty ? 'Jemand anderes' : by == 'Agent' ? 'Der Agent' : by;

  /// Why a file is not built like the data (what the engine says, `"Sales": the file has
  /// no column "price"`), in words of the app.
  static String notAlike(String why) => why.split('; ').map((w) {
    final lacks = RegExp(r'^"(.+)": the file has no column (.+)$').firstMatch(w);
    if (lacks != null) return 'für »${lacks[1]}« fehlt ihr die Spalte ${lacks[2]!.replaceAllMapped(RegExp(r'"([^"]+)"'), (x) => '»${x[1]}«')}';
    final none = RegExp(r'^"(.+)": no table').firstMatch(w);
    return none == null ? w : 'keine ihrer Tabellen hat die Spalten von »${none[1]}«';
  }).join('; ');

  /// What stands before a text of the engine that has no words of the app yet.
  static const technicalNote = 'Technischer Hinweis:';
}

/// The keys of Excel for the commands that have one (as written on a German keyboard,
/// Strg for ⌘ on a Mac): said in the tip of the command, pressed anywhere but in a field.
const keysOf = {
  'insert.table': 'Strg+T',
  'table.filters': 'Strg+Umschalt+L',
  'run': 'F9',
  'chart': 'Alt+F1',
  'replace': 'Strg+H',
  'to.excel': 'Strg+S',
  'undo': 'Strg+Z',
  'redo': 'Strg+Y',
};

/// The command a key pressed stands for (see [keysOf]): `key` as the browser and Flutter
/// name it (`t`, `F9`), with what is held with it.
String? commandOfKey(String key, {bool ctrl = false, bool shift = false, bool alt = false}) {
  final pressed = [if (ctrl) 'Strg', if (shift) 'Umschalt', if (alt) 'Alt', key.length == 1 ? key.toUpperCase() : key].join('+');
  for (final e in keysOf.entries) {
    if (e.value == pressed) return e.key;
  }
  return null;
}
