/// Values as they are shown and typed, and places as they are written.
library;

import 'dart:convert';

import 'backend.dart';

/// The members of a JSON list as objects.
List<Json> list(Object? v) => [for (final x in (v as List? ?? const [])) (x as Map).cast<String, dynamic>()];

/// A type of Polars as its name and what stands in its brackets, at the commas outside
/// inner brackets: `Struct(a: Int64, b: List(String))` is `Struct` with `a: Int64` and
/// `b: List(String)`.
(String, List<String>) typeParts(Object? type) {
  final t = '${type ?? ''}'.trim(), open = t.indexOf('(');
  if (open < 0 || !t.endsWith(')')) return (t, const []);
  final inner = t.substring(open + 1, t.length - 1), parts = <String>[];
  var depth = 0, from = 0;
  for (var k = 0; k < inner.length; k++) {
    final c = inner[k];
    if (c == '(') depth++;
    if (c == ')') depth--;
    if (c == ',' && depth == 0) {
      parts.add(inner.substring(from, k).trim());
      from = k + 1;
    }
  }
  if (inner.substring(from).trim().isNotEmpty) parts.add(inner.substring(from).trim());
  return (t.substring(0, open), parts);
}

/// The values a column of an enum can hold, in their order; null for any other type.
List<String>? choicesOf(Object? type) => switch (typeParts(type)) {
  ('Enum', final values) => values,
  _ => null,
};

/// The fields of a struct as (name, type); null for any other type.
List<(String, String)>? fieldsOf(Object? type) => switch (typeParts(type)) {
  ('Struct', final fields) => [
    for (final f in fields)
      if (f.split(':') case [final name, ...final of]) (name.trim(), of.join(':').trim()),
  ],
  _ => null,
};

/// A type as the head of a column shows it: short, whatever it holds (`Enum · 4 Werte`,
/// `Struct · 3 Felder`, `List(Struct · 2 Felder)`). A column that has no value yet has none.
String typeShown(Object? type) => switch (typeParts(type)) {
  ('' || 'Null', _) => 'noch ohne Typ',
  ('Enum', final values) => 'Auswahl · ${values.length} ${values.length == 1 ? 'Wert' : 'Werte'}',
  ('Struct', final fields) => 'Felder · ${fields.length}',
  ('List', [final inner]) => 'Liste von ${typeShown(inner)}',
  ('Array', [final inner, final n]) => '$n × ${typeShown(inner)}',
  ('Decimal', [_, final scale]) => 'Dezimalzahl, $scale Stellen',
  ('Datetime', _) => 'Datum und Zeit',
  ('Duration', _) => 'Dauer',
  (final name, _) when RegExp(r'^U?Int(8|16|32|64|128)$').hasMatch(name) => 'Zahl (ganz)',
  ('Float32' || 'Float64', _) => 'Zahl',
  ('String', _) => 'Text',
  ('Boolean', _) => 'Wahr/Falsch',
  ('Date', _) => 'Datum',
  ('Time', _) => 'Uhrzeit',
  ('Categorical', _) => 'Kategorie',
  _ => '$type',
};

/// What a type holds, in words, where its short form does not say it: the values of an
/// enum, the fields of a struct (also inside a list). Empty for a plain type.
String typeWords(Object? type) => switch (typeParts(type)) {
  ('Enum', final values) => 'Auswahl aus: ${values.join(', ')}',
  ('Struct', _) => 'Felder: ${[for (final (name, of) in fieldsOf(type)!) '$name (${typeShown(of)})'].join(', ')}',
  ('List' || 'Array', [final inner, ...]) when fieldsOf(inner) != null => 'Je Zeile eine Tabelle mit den Spalten ${[for (final (name, of) in fieldsOf(inner)!) '$name (${typeShown(of)})'].join(', ')}',
  ('List' || 'Array', [final inner, ...]) when typeWords(inner).isNotEmpty => 'Liste, jedes Element – ${typeWords(inner)}',
  ('List' || 'Array', [final inner, ...]) => 'Liste von ${typeShown(inner)}',
  _ => '',
};

/// A value of a table as it is shown.
String shown(Object? v) {
  if (v == null) return '';
  if (v is! num) return '$v';
  if (!v.isFinite) return '$v';
  if (v == v.roundToDouble() && v.abs() < 1e15) return v.round().toString();
  return ((v * 1e6).round() / 1e6).toString();
}

/// A value of a column of the type `type` as it is shown. A list and a struct come as
/// JSON and are shown as what they hold: `a · b · c`, `menge 1 · preis 1.5`.
String shownAs(Object? v, Object? type) {
  const nested = ['List', 'Array', 'Struct'];
  if (v is! String || !nested.contains(typeParts(type).$1)) return shown(v);
  const inside = _inside;
  // A list of structs is a table: how many rows it has, then the rows.
  if (tableOf(v, type) case (final names, final rows)) {
    return rows.isEmpty ? 'keine Zeilen' : '${counted(rows.length, 'Zeile', 'Zeilen')}: ${[for (final r in rows) [for (final (k, x) in r.indexed) '${names[k]} $x'].join(', ')].join('; ')}';
  }
  try {
    return switch (jsonDecode(v)) {
      final List l => l.isEmpty ? '[ ]' : l.map(inside).join(' · '),
      final Map m => [for (final e in m.entries) '${e.key} ${inside(e.value)}'].join(' · '),
      final other => shown(other),
    };
  } on FormatException {
    return v;
  }
}

/// A text for a place with little room: its first sentence, and no more than `most`
/// signs of it (the whole text stands where one points at it).
String brief(String text, [int most = 90]) {
  final first = text.split(RegExp(r'(?<=[.;:])\s')).first;
  return first.length <= most ? (first.length < text.length ? '$first …' : first) : '${first.substring(0, most).trimRight()} …';
}

/// So many of a thing, in the singular where it is one: `1 Zeile`, `4 Zeilen`.
String counted(num n, String one, String many) => '$n ${n == 1 ? one : many}';

/// A value inside a list or a struct, as it is shown.
String _inside(Object? x) => switch (x) {
  null => '–',
  final List l => '[${l.map(_inside).join(', ')}]',
  final Map m => '{${[for (final e in m.entries) '${e.key} ${_inside(e.value)}'].join(', ')}}',
  '' => '""',
  _ => shown(x),
};

/// A value that is a table (a list of structs, which is what a frame of Polars is), as
/// the names of its columns and its rows; null for any other value.
(List<String>, List<List<String>>)? tableOf(Object? v, Object? type) {
  final fields = switch (typeParts(type)) {
    ('List' || 'Array', [final inner, ...]) => fieldsOf(inner),
    _ => null,
  };
  if (fields == null || v is! String) return null;
  try {
    final rows = jsonDecode(v);
    if (rows is! List) return null;
    final names = [for (final (name, _) in fields) name];
    return (names, [for (final r in rows) [for (final n in names) r is Map && r[n] != null ? _inside(r[n]) : '']]);
  } on FormatException {
    return null;
  }
}

/// What was typed, as the value it stands for: nothing, a truth, a number or the text.
/// A date, a time and a duration are given as their text (the engine reads it).
Object? typed(String text, [String? dtype]) {
  final t = text.trim();
  if (t.isEmpty) return null;
  if (const ['Date', 'Datetime', 'Time', 'Duration'].contains(dtype)) return t;
  final truth = RegExp(r'^(true|false|wahr|falsch)$', caseSensitive: false);
  if (truth.hasMatch(t) && (dtype == null || dtype.isEmpty || dtype == 'Null' || dtype == 'Boolean')) return RegExp(r'^(true|wahr)$', caseSensitive: false).hasMatch(t);
  final n = dtype == 'String' ? null : double.tryParse(t.replaceFirst(',', '.'));
  if (n == null || n.isNaN) return text;
  return n == n.roundToDouble() && n.abs() < 1e15 ? n.round() : n;
}

/// What was typed into a column of an enum, as the one of its values it means: that
/// value itself, or the one it is but for capitals, or the only one that begins so.
/// Null where it is none of them (or more than one).
String? chosen(String text, List<String> choices) {
  final t = text.trim(), low = t.toLowerCase();
  if (choices.contains(t)) return t;
  final same = choices.where((c) => c.toLowerCase() == low).toList();
  if (same.length == 1) return same.single;
  final begun = choices.where((c) => c.toLowerCase().startsWith(low)).toList();
  return t.isNotEmpty && begun.length == 1 ? begun.single : null;
}

/// Why a formula is not worked out from the data alone, as the engine says it, in the
/// words of this app (what is not known stays as it is said).
String reasonShown(Object? why) {
  const known = {
    'volatile function': 'eine Funktion, die sich von selbst ändert (heute, jetzt, Zufall)',
    'it reads its own column': 'liest die eigene Spalte',
    'it reads rows above or below its own': 'liest Zeilen über oder unter der eigenen',
    'it reads text as numbers': 'liest Text als Zahl',
    'it depends on how far the sheet reaches': 'hängt davon ab, wie weit das Blatt reicht',
    'a column it reads holds error values': 'liest eine Spalte mit Fehlerwerten',
    'a cell of the workbook that is not in the data': 'liest eine Zelle der Mappe, die nicht in den Daten ist',
    'a range of the workbook that is not in the data': 'liest einen Bereich der Mappe, der nicht in den Daten ist',
    'a large range': 'liest einen großen Bereich quer über Tabellen',
    'not calculated': 'nicht berechnet',
  };
  final text = '${why ?? ''}';
  if (RegExp(r'^it depends on the value of ([A-Z]+\d+)').firstMatch(text) case final m?) return 'rechnet mit dem Wert, der beim Öffnen in ${m[1]} stand';
  final hit = known.keys.where(text.startsWith).fold<String?>(null, (best, k) => best == null || k.length > best.length ? k : best);
  return hit == null ? text : known[hit]! + (text.length > hit.length && text[hit.length] == ':' ? text.substring(hit.length) : '');
}

/// How many of the formulas of a store run in Polars, in one sentence: said the same
/// wherever it is said (after a workbook is moved, at its formulas, at its program).
String progress(int polars, int all, {String rest = ''}) => all == 0
    ? 'Keine Formeln: alles sind Daten.'
    : '$polars von $all ${all == 1 ? 'Formel rechnet' : 'Formeln rechnen'} sofort (${(100 * polars / all).round()} %)${polars == all ? '.' : '; ${all - polars == 1 ? 'eine rechnet' : '${all - polars} rechnen'} über die Excel-Mappe${rest.isEmpty ? '' : ': $rest'}.'}';

/// What the engine says went wrong (it says it in English, for agents too), as a person
/// reads it here; what is not known stays as it is said.
String plainly(Object error) {
  const moments = {'date and time': 'Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)', 'date': 'Datum (31.1.2026 oder 2026-01-31)', 'time of day': 'Uhrzeit (12:30 oder 12:30:15)', 'duration': 'Dauer (1d 2h 3m 4s)'};
  final text = '$error'.replaceFirst(RegExp(r'^cannot write [^:]+: '), '');
  if (RegExp(r'^changed meanwhile(?: by (.+?))?: ').firstMatch(text) case final m?) {
    return 'Nicht geändert: ${m[1] == null ? 'Jemand anderes' : m[1] == 'Agent' ? 'Der Agent' : m[1]} hat inzwischen etwas geändert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die Änderung noch einmal machen.';
  }
  if (text.startsWith('this folder is open in another tab of the browser')) {
    return 'Nicht geändert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort geändert. Hier lässt er sich nur ansehen; ändern Sie ihn im anderen Reiter.';
  }
  if (RegExp(r'held by (.+?) for (\d+) s').firstMatch(text) case final m?) {
    return 'Nicht geändert: ${m[1] == 'another program' ? 'Ein anderes Programm' : m[1]} arbeitet gerade an diesen Daten (seit ${m[2]} s). Bitte gleich noch einmal versuchen.';
  }
  if (RegExp(r'^(.+?): (.*) is no (date and time|date|time of day|duration) \(').firstMatch(text) case final m?) {
    return '${m[1]}: »${m[2]}« ist kein${m[3] == 'date' || m[3] == 'date and time' ? '' : 'e'} ${moments[m[3]]}. Nichts wurde geändert.';
  }
  if (RegExp(r'^(.*?)(pl\.\w+|the method \S+) is not read here(.*)$', dotAll: true).firstMatch(text) case final m?) {
    return '${m[1]}${m[2]!.replaceFirst('the method ', 'Die Methode ')} wird hier nicht gelesen${m[3]!.replaceFirst('; did you mean', '; gemeint vielleicht')}';
  }
  return text;
}

/// Why a file's data was not taken, in the words of the app.
String refusal(String error) {
  final m = RegExp(r'^(.+) is not built like this data \((.*)\)$').firstMatch(error);
  if (m == null) return plainly(error);
  final why = m[2]!.split('; ').map((w) {
    final lacks = RegExp(r'^"(.+)": the file has no column (.+)$').firstMatch(w);
    if (lacks != null) return 'für »${lacks[1]}« fehlt ihr die Spalte ${lacks[2]!.replaceAllMapped(RegExp(r'"([^"]+)"'), (x) => '»${x[1]}«')}';
    final none = RegExp(r'^"(.+)": no table').firstMatch(w);
    return none == null ? w : 'keine ihrer Tabellen hat die Spalten von »${none[1]}«';
  });
  return '${m[1]} ist nicht gebaut wie die Daten hier: ${why.join('; ')}. Nichts wurde geändert.';
}

/// The text of a column's filter as the server takes it: `leer`, an operator with a
/// value, or text the column is to contain; several joined by `und` hold together
/// (`>= 2 und < 5`).
List<Json> filtersOf(String column, String text) => [
  for (final part in text.split(RegExp(r'\s+(?:und|and)\s+', caseSensitive: false)))
    if (part.trim().isNotEmpty) filterOf(column, part),
];

Json filterOf(String column, String text) {
  final t = text.trim();
  if (RegExp(r'^(leer|empty)$', caseSensitive: false).hasMatch(t)) return {'column': column, 'op': 'empty'};
  if (RegExp(r'^(nicht leer|not empty)$', caseSensitive: false).hasMatch(t)) return {'column': column, 'op': 'not empty'};
  final m = RegExp(r'^(<=|>=|!=|=|<|>)\s*(.*)$').firstMatch(t);
  return m != null ? {'column': column, 'op': m[1], 'value': m[2]} : {'column': column, 'op': 'contains', 'value': t};
}

/// The letters of a column: 0 is A.
String colName(int n) {
  var s = '';
  for (n += 1; n > 0; n = (n - 1) ~/ 26) {
    s = String.fromCharCode(65 + (n - 1) % 26) + s;
  }
  return s;
}

/// A range as (first row, first column, last row, last column), counted from 0.
(int, int, int, int)? rangeOf(String ref) {
  final m = RegExp(r'^([A-Z]+)(\d+):([A-Z]+)(\d+)$').firstMatch(ref);
  if (m == null) return null;
  int col(String t) => t.codeUnits.fold(0, (n, ch) => n * 26 + ch - 64) - 1;
  return (int.parse(m[2]!) - 1, col(m[1]!), int.parse(m[4]!) - 1, col(m[3]!));
}

/// The three levels a store is seen on.
enum Level {
  data('Daten'),
  model('Modell'),
  book('Mappe'),
  program('Programm');

  const Level(this.label);
  final String label;
}

/// Where the app is: a store, a level of it, and a table or sheet. As an address:
/// `#/<store>/<level>/<item>`.
class Place {
  const Place([this.store, this.level = Level.data, this.item]);
  final String? store;
  final Level level;
  final String? item;

  factory Place.parse(String hash) {
    final parts = hash.split('/').skip(1).map(Uri.decodeComponent).toList();
    String? at(int i) => parts.length > i && parts[i].isNotEmpty ? parts[i] : null;
    final level = Level.values.where((l) => l.name == at(1)).firstOrNull ?? Level.data;
    return Place(at(0), level, parts.length > 2 ? at(2) == null ? null : parts.skip(2).join('/') : null);
  }

  String get hash => '#/${[store, if (store != null) level.name, if (store != null) item].nonNulls.map(Uri.encodeComponent).join('/')}';

  @override
  bool operator ==(Object other) => other is Place && other.store == store && other.level == level && other.item == item;

  @override
  int get hashCode => Object.hash(store, level, item);

  @override
  String toString() => hash;
}

/// The types a column of data is most often given: as Polars names them, and in words.
const commonTypes = [
  ('String', 'Text'),
  ('Float64', 'Zahl'),
  ('Int64', 'Zahl (ganz)'),
  ('Boolean', 'Wahr/Falsch'),
  ('Date', 'Datum'),
  ('Datetime', 'Datum und Zeit'),
  ('Time', 'Uhrzeit'),
  ('Duration', 'Dauer'),
  ('Decimal(18, 2)', 'Dezimalzahl, 2 Stellen'),
  ('Categorical', 'Kategorie, Werte nach Bedarf'),
];

const kinds = {'table': 'Tabelle', 'cells': 'Einzelwerte', 'block': 'Bereich', 'stack': 'Gleiche Blätter', 'derived': 'Auswertung'};

/// The ways to take one value of the rows of a group: as the engine names them, and in words.
const groupValues = [
  ('sum', 'Summe'),
  ('mean', 'Mittel'),
  ('median', 'Median'),
  ('min', 'Minimum'),
  ('max', 'Maximum'),
  ('n_unique', 'Anzahl verschiedener'),
  ('first', 'Erster'),
  ('last', 'Letzter'),
];

/// A condition on the rows of a table as a person writes it (`menge > 2 und region =
/// nord`: columns compared with values, joined by `und`), as the expression of Polars it
/// is. What begins with `pl.` or `(` is such an expression already. Throws a
/// [FormatException] that says what is not understood.
String filterExpr(String text, List<String> columns) {
  final t = text.trim();
  if (t.isEmpty || t.startsWith('pl.') || t.startsWith('(')) return t;
  final parts = <String>[];
  for (final part in t.split(RegExp(r'\s+(?:und|and)\s+|\s*&\s*', caseSensitive: false))) {
    final m = RegExp(r'^(.+?)\s*(<=|>=|!=|<>|==|=|<|>)\s*(.*)$').firstMatch(part.trim());
    final name = m == null ? null : columns.where((c) => c.toLowerCase() == m[1]!.trim().toLowerCase()).firstOrNull;
    if (m == null || name == null) {
      throw FormatException('»$part« ist keine Bedingung: eine Spalte (${columns.join(', ')}), dann =, !=, <, <=, > oder >=, dann ein Wert; mehrere mit »und«.');
    }
    final op = switch (m[2]!) {
      '=' || '==' => '==',
      '<>' || '!=' => '!=',
      final o => o,
    };
    final value = m[3]!.trim();
    final column = 'pl.col(${_quoted(name)})';
    if (RegExp(r'^(leer|empty)$', caseSensitive: false).hasMatch(value) && (op == '==' || op == '!=')) {
      parts.add('$column.${op == '==' ? 'is_null' : 'is_not_null'}()');
    } else if (double.tryParse(value.replaceFirst(',', '.')) != null) {
      parts.add('$column $op ${value.replaceFirst(',', '.')}');
    } else if (RegExp(r'^(true|false|wahr|falsch)$', caseSensitive: false).hasMatch(value)) {
      parts.add('$column $op ${RegExp(r'^(true|wahr)$', caseSensitive: false).hasMatch(value) ? 'True' : 'False'}');
    } else {
      parts.add('$column $op ${_quoted(value.replaceAll(RegExp('^["\']|["\']\$'), ''))}');
    }
  }
  return parts.length == 1 ? parts.single : parts.map((p) => '($p)').join(' & ');
}

String _quoted(String text) => '"${text.replaceAll(r'\', r'\\').replaceAll('"', r'\"')}"';

String kindOf(Object? kind) => kinds[kind] ?? '$kind';
