/// The words of the app's controls, at one place: the core builds its screens with them,
/// and the tests of the three surfaces find controls by them (or by [Act.id]). A control
/// is named anew here, in one line.
library;

abstract final class W {
  static const data = 'Daten';
  static const book = 'Mappe';
  static const formulas = 'Formeln';
  static const program = 'Programm';
  static const excel = 'Excel';
  static const more = 'Mehr';
  static const legend = '?';
  static const allFunctions = 'Alle Funktionen zeigen';
  static const fewer = 'Weniger zeigen';
  static const undo = '↶ Rückgängig';
  static const redo = '↷ Wiederholen';
  static const run = 'Mappe rechnen';
  static const toExcel = 'Als Excel-Datei speichern …';
  static const saved = 'Gespeichert';
  static const sample = 'Beispielmappe öffnen';
  static const card = 'Spalte';
  static const history = 'Verlauf';
  static const start = 'Start';
  static const open = 'öffnen';
  static const reopen = 'neu einlesen …';
  static const addRow = '+ Zeile';
  static const addColumn = '+ Spalte …';
  static const derive = 'Auswerten';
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
  static const sortUp = 'Aufsteigend sortieren';
  static const sortDown = 'Absteigend sortieren';
  static const unsort = 'Sortierung aufheben';
  static const unfilter = 'Filter aufheben';
  static const keepOutside = 'Änderung behalten';
  static const discardOutside = 'Änderung verwerfen';
  static const cancel = 'Abbrechen';
  static const takeIn = 'Übernehmen';
  static const replaceAll = 'Alle Zeilen ersetzen';
  static const appendBelow = 'Neue Zeilen unten anfügen';
  static const matchRows = 'Zeilen abgleichen';
  static const alsoValues = 'Auch Einzelwerte';
  static const saveVersion = 'Version speichern …';
  static const format = 'Format';
  static const otherFormat = 'Anderes Format …';
  static const filterValues = 'Nach Werten filtern …';
  static const greaterThan = 'Größer als …';
  static const lessThan = 'Kleiner als …';
  static const between = 'Zwischen …';
  static const thisMonth = 'Dieser Monat';
  static const lastMonth = 'Letzter Monat';
  static const thisYear = 'Dieses Jahr';
  static const allValues = 'Alle';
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
  static const saveView = 'Ansicht merken';
  static const csv = 'CSV';
  static const csvExcel = 'CSV für Excel';
  static const tableToExcel = 'Als Excel-Datei …';
  static const copyTable = 'Tabelle kopieren';
  static const folderZip = 'Ordner als Zip';
  static const parquet = 'Parquet';
  static const deriveFrom = 'Auswertung daraus …';
  static const checkData = 'Daten gegen die Mappe prüfen';
  static const forDevelopers = 'Für Entwickler und Agenten';
  static const now = 'Zum Stand von jetzt';
  static const alsoThis = 'Diesen Schritt auch zurücknehmen';
  static const remove = 'Entfernen';
  static const delete = 'Löschen';
  static const show = 'zeigen';
  static const close = '×';
  static const type = 'Typ';
  static const fieldsAsColumns = 'Felder als Spalten';
  static const countAsColumn = 'Anzahl der Elemente als Spalte';
  static const enumOf = 'Auswahl aus den Werten, die jetzt darin stehen (Enum)';
  static const outOfDerive = 'Aus der Auswertung nehmen';
  static const addCount = '+ Anzahl';
  static const chart = 'Diagramm';
  static const bars = 'Balken';
  static const line = 'Linie';
  static const spread = 'Verteilung';
  static const noChart = 'Kein Diagramm';
  static const saveChart = 'Diagramm als Bild speichern';
  static const suggested = 'Vorschläge:';
  static const sumAs = 'Zusammenfassen als';
  static const stateNow = 'Stand von jetzt';
  static const backHere = 'Zu diesem Stand zurück';
  static const download = 'Herunterladen';
  static const showFolder = 'Ordner zeigen';

  /// The rows picked, to take away.
  static String dropRows(int n) => '− Zeilen ($n)';

  /// New data from a file of the folder.
  static String takeFrom(String file) => 'Daten aus $file übernehmen …';
  static const dropRow = 'Zeile löschen';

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
    'lost_state': (a) => 'Der frühere Stand lässt sich nicht zurückholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben.',
    'may_not': (a) => '${a.first} darf Daten ändern, aber nicht die Datei als Ganzes: neu öffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet.',
    'may_only_read': (a) => '${a.first} darf hier nur lesen.',
    'version_name': (a) => '»${a.first}« kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.',
    'version_exists': (a) => 'Eine Version »${a.first}« gibt es schon.',
    'no_version': (a) => 'Eine Version »${a.first}« gibt es nicht.',
    'derive_cells': (a) => '»${a.first}« sind Einzelwerte, keine Zeilen: Eine Auswertung entsteht aus einer Tabelle.',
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
