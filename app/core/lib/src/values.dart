/// Values as they are shown and typed, and places as they are written.
library;

import 'dart:convert';

import 'backend.dart';
import 'words.dart';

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

/// A value of a table as Excel shows it here: a number with a decimal comma and points
/// between thousands (rounded to six places), a truth as WAHR or FALSCH.
String shown(Object? v) {
  if (v == null) return '';
  if (v is bool) return v ? 'WAHR' : 'FALSCH';
  if (v is! num) return '$v';
  if (!v.isFinite) return '$v';
  if (v is int) return germanNumber(v);
  if (v == v.roundToDouble()) return germanNumber(v.abs() < 1e15 ? v.round() : v);
  // (Not through a whole number of millionths: those end at 9 billion billion on a desktop.)
  return germanNumber(double.parse(v.abs() < 1e-6 ? v.toStringAsPrecision(6) : v.toStringAsFixed(6)));
}

/// A number written as Excel writes it here, with all its places: `1.234,5`, `-0,25`.
String germanNumber(num n) {
  final text = n.abs().toString();
  if (text.contains('e') || text.contains('E')) return '${n < 0 ? '-' : ''}${text.replaceFirst('.', ',')}';
  final [whole, ...rest] = text.split('.');
  final grouped = StringBuffer();
  for (var k = 0; k < whole.length; k++) {
    if (k > 0 && (whole.length - k) % 3 == 0) grouped.write('.');
    grouped.write(whole[k]);
  }
  final frac = rest.isEmpty || rest.first == '0' ? '' : ',${rest.first}';
  return '${n < 0 ? '-' : ''}$grouped$frac';
}

/// A number as it is typed here or as a program writes it: `1.234,5`, `1234,5`, `2.5`,
/// `-3`, `1e6`. A point is a point between thousands only where it stands as one
/// (`1.234`, `12.345.678,9`); null where the text is no number.
double? numberOf(String text) {
  final t = text.trim();
  if (RegExp(r'^[-+]?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$').hasMatch(t)) return double.tryParse(t.replaceAll('.', '').replaceFirst(',', '.'));
  if (RegExp(r'^[-+]?\d*,\d+$').hasMatch(t)) return double.tryParse(t.replaceFirst(',', '.'));
  if (RegExp(r'^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$').hasMatch(t)) return double.tryParse(t);
  return null;
}

/// A date (`2026-01-31`) or a date and time (`2026-01-31 12:30:00`) as written here:
/// `31.01.2026`, `31.01.2026 12:30:00`; any other text as it is.
String dateShown(String v) {
  final m = RegExp(r'^(\d{4})-(\d{2})-(\d{2})(.*)$').firstMatch(v);
  return m == null ? v : '${m[3]}.${m[2]}.${m[1]}${m[4]!.replaceFirst('T', ' ')}';
}

/// A date as typed here (`31.1.2026`), as the engine reads it (`2026-01-31`), with the
/// time after it if one is typed; null where it is none.
String? dateOf(String text) {
  final m = RegExp(r'^(\d{1,2})\.(\d{1,2})\.(\d{4})(\s+.*)?$').firstMatch(text.trim());
  if (m == null) return null;
  return '${m[3]}-${m[2]!.padLeft(2, '0')}-${m[1]!.padLeft(2, '0')}${m[4] ?? ''}';
}

/// A value of a column of the type `type` as it is shown. A list and a struct come as
/// JSON and are shown as what they hold: `a · b · c`, `menge 1 · preis 1.5`.
String shownAs(Object? v, Object? type) {
  const nested = ['List', 'Array', 'Struct'];
  if (v is String && (typeParts(type).$1 == 'Date' || typeParts(type).$1 == 'Datetime')) return dateShown(v);
  // A decimal comes as its text (`1234.50`): with its places, as written here.
  if (v is String && typeParts(type).$1 == 'Decimal' && RegExp(r'^-?\d+(\.\d+)?$').hasMatch(v)) {
    final [whole, ...frac] = v.split('.');
    final n = int.parse(whole);
    return '${n == 0 && whole.startsWith('-') ? '-' : ''}${germanNumber(n)}${frac.isEmpty ? '' : ',${frac.first}'}';
  }
  if (v is! String || !nested.contains(typeParts(type).$1)) return shown(v);
  const inside = _inside;
  // A list of structs is a table: how many rows it has, then the rows.
  if (tableOf(v, type) case (final names, final rows)) {
    return rows.isEmpty ? 'keine Zeilen' : '${counted(rows.length, 'Zeile', 'Zeilen')}: ${[for (final r in rows) [for (final (k, x) in r.indexed) '${names[k]} $x'].join(', ')].join('; ')}';
  }
  try {
    return switch (jsonDecode(v)) {
      final List<Object?> l => l.isEmpty ? '[ ]' : l.map(inside).join(' · '),
      final Map<Object?, Object?> m => [for (final e in m.entries) '${e.key} ${inside(e.value)}'].join(' · '),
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
  final List<Object?> l => '[${l.map(_inside).join(', ')}]',
  final Map<Object?, Object?> m => '{${[for (final e in m.entries) '${e.key} ${_inside(e.value)}'].join(', ')}}',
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
  if (const ['Date', 'Datetime'].contains(dtype)) return dateOf(t) ?? t;
  if (const ['Time', 'Duration'].contains(dtype)) return t;
  final truth = RegExp(r'^(true|false|wahr|falsch)$', caseSensitive: false);
  if (truth.hasMatch(t) && (dtype == null || dtype.isEmpty || dtype == 'Null' || dtype == 'Boolean')) return RegExp(r'^(true|wahr)$', caseSensitive: false).hasMatch(t);
  // (A date typed into a column without a type yet is a date.)
  if ((dtype == null || dtype.isEmpty || dtype == 'Null') && dateOf(t) != null) return dateOf(t);
  if (dtype == 'String') return text;
  // A whole number too long for a double is kept digit by digit (as text, where the browser
  // has no such numbers: the engine reads it).
  if (RegExp(r'^-?[1-9]\d{15,}$').hasMatch(t)) return switch (int.tryParse(t)) { final n? when '$n' == t => n, _ => text };
  // (`13 %` is 0.13, as Excel takes it.)
  final part = t.endsWith('%') ? numberOf(t.substring(0, t.length - 1)) : null;
  final n = part == null ? numberOf(t) : part / 100;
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
    'criterion with an operator, wildcard or number as text': 'ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: dafür rechnet nur Excel richtig',
    'wildcard in a lookup key': 'ein Suchwert mit Platzhalter (* ?): dafür rechnet nur Excel richtig',
  };
  // (Which rows: »row 2 and 3 more« as it is said here.)
  final rows = RegExp(r' \(row (\d+) and (\d+) more\)$').firstMatch('${why ?? ''}');
  if (rows != null) {
    final more = int.parse(rows[2]!);
    return '${reasonShown('${why ?? ''}'.substring(0, rows.start))} (Zeile ${rows[1]}${more == 0 ? '' : ' und $more weitere'})';
  }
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

/// A refusal of the engine taken apart (see crates/xl-engine/src/said.rs): its id, its
/// arguments, its English text; null for a text without a known id. (A text may stand
/// after the name of an error of another language: `ValueError: …`.)
(String, List<String>, String)? refusalOf(String text) {
  final m = RegExp(r'(?:^|: )([a-z0-9_]+)\((.*?)\): (.*)$', dotAll: true).firstMatch(text);
  if (m == null || !W.refusals.containsKey(m[1])) return null;
  return (m[1]!, m[2]!.isEmpty ? <String>[] : m[2]!.split('|'), m[3]!);
}

/// What the engine says went wrong (it says it in English, for agents too), as a person
/// reads it here; what is not known stays as it is said.
String plainly(Object error) {
  if (refusalOf('$error') case (final id, final args, _)) return W.refusals[id]!(args);
  const moments = {'date and time': 'Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)', 'date': 'Datum (31.1.2026 oder 2026-01-31)', 'time of day': 'Uhrzeit (12:30 oder 12:30:15)', 'duration': 'Dauer (1d 2h 3m 4s)'};
  final text = '$error'.replaceFirst(RegExp(r'^cannot write [^:]+: '), '');
  if (RegExp(r'^(.+?): (.*) is no (date and time|date|time of day|duration) \(').firstMatch(text) case final m?) {
    return '${m[1]}: »${m[2]}« ist kein${m[3] == 'date' || m[3] == 'date and time' ? '' : 'e'} ${moments[m[3]]}. Nichts wurde geändert.';
  }
  if (RegExp(r'^(.*?)(pl\.\w+|the method \S+) is not read here(.*)$', dotAll: true).firstMatch(text) case final m?) {
    return '${m[1]}${m[2]!.replaceFirst('the method ', 'Die Methode ')} wird hier nicht gelesen${m[3]!.replaceFirst('; did you mean', '; gemeint vielleicht')}';
  }
  // What the engine says in English and the app has no words for yet: as it is, marked.
  final english = RegExp(r'\b(the|is|not|no|of|cannot|has|be|for|with|are|was)\b').allMatches(text).length >= 2 && !RegExp(r'[äöüÄÖÜß»]').hasMatch(text);
  return english ? '${W.technicalNote} $text' : text;
}

/// Why a file's data was not taken, in the words of the app.
String refusal(String error) => plainly(error);

/// The text of a column's filter as the server takes it: `leer`, an operator with a
/// value, or text the column is to contain; several joined by `und` hold together
/// (`>= 2 und < 5`). A value in quotes is that text, whatever it looks like (`= "007"`).
List<Json> filtersOf(String column, String text, [DateTime? now]) => [
  for (final part in _apart(text, RegExp(r'\s+(?:und|and)\s+', caseSensitive: false)))
    if (part.trim().isNotEmpty) ..._period(column, part.trim(), now ?? DateTime.now()) ?? [filterOf(column, part)],
];

final _quotedText = RegExp('"(?:[^"]|"")*"');

/// The parts of a text at a separator that stands outside of quotes.
List<String> _apart(String text, Pattern at) {
  final kept = [for (final m in _quotedText.allMatches(text)) m[0]!];
  var k = 0;
  final parts = text.replaceAllMapped(_quotedText, (_) => '\u0001').split(at);
  return [for (final p in parts) p.replaceAllMapped('\u0001', (_) => kept[k++])];
}

/// The text a value in quotes stands for; null where it is not in quotes.
String? _literal(String v) => _quotedText.matchAsPrefix(v)?.end == v.length ? v.substring(1, v.length - 1).replaceAll('""', '"') : null;

/// A value of a filter as the server reads it: a text in quotes as it is, a number or a date
/// as written here.
String _filterValue(String v) => _literal(v) ?? switch (numberOf(v)) {
  final n? => n == n.roundToDouble() && n.abs() < 1e15 ? '${n.round()}' : '$n',
  null => dateOf(v) ?? v,
};

/// A text as a value of a filter: in quotes where it would be read as something else.
String filterText(String v) =>
    v.trim() != v || v.isEmpty || v.contains(RegExp(r'[;"<>=]|\s(?:und|and)\s', caseSensitive: false)) || numberOf(v) != null || dateOf(v) != null || RegExp(r'^leer$', caseSensitive: false).hasMatch(v) ? '"${v.replaceAll('"', '""')}"' : v;

/// The dates of a period said in words (`dieser Monat`, `letzter Monat`, `dieses Jahr`,
/// `letztes Jahr`): from its first day to before the first day after it.
List<Json>? _period(String column, String text, DateTime now) {
  String day(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
  final (from, to) = switch (text.toLowerCase()) {
    'dieser monat' => (DateTime(now.year, now.month), DateTime(now.year, now.month + 1)),
    'letzter monat' => (DateTime(now.year, now.month - 1), DateTime(now.year, now.month)),
    'dieses jahr' => (DateTime(now.year), DateTime(now.year + 1)),
    'letztes jahr' => (DateTime(now.year - 1), DateTime(now.year)),
    _ => (null, null),
  };
  if (from == null || to == null) return null;
  return [
    {'column': column, 'op': '>=', 'value': day(from)},
    {'column': column, 'op': '<', 'value': day(to)},
  ];
}

/// The values a filter of the form `= a; b; leer` lets through (null for rows without
/// one); null if it is not of that form.
List<String?>? oneOf(String text) {
  final t = text.trim();
  if (!t.startsWith('=')) return null;
  final parts = [for (final p in _apart(t.substring(1), ';')) p.trim()];
  if (parts.length < 2 && !RegExp(r'^leer$', caseSensitive: false).hasMatch(parts.first)) return null;
  return [for (final p in parts) if (p.isNotEmpty) RegExp(r'^leer$', caseSensitive: false).hasMatch(p) ? null : p];
}

/// The filter text for some values (see [oneOf]): `= a` for one, `= a; b` for more.
String oneOfText(List<String?> values) => values.length == 1 && values.first == null ? 'leer' : '= ${[for (final v in values) v ?? 'leer'].join('; ')}';

Json filterOf(String column, String text) {
  final t = text.trim();
  if (oneOf(t) case final values?) {
    return {'column': column, 'op': 'in', 'value': [for (final v in values) v == null ? null : _filterValue(v)]};
  }
  if (RegExp(r'^(leer|empty)$', caseSensitive: false).hasMatch(t)) return {'column': column, 'op': 'empty'};
  if (RegExp(r'^(nicht leer|not empty)$', caseSensitive: false).hasMatch(t)) return {'column': column, 'op': 'not empty'};
  final m = RegExp(r'^(<=|>=|!=|=|<|>)\s*(.*)$').firstMatch(t);
  return m != null ? {'column': column, 'op': m[1], 'value': _filterValue(m[2]!)} : {'column': column, 'op': 'contains', 'value': t};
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

const kinds = {'table': 'Tabelle', 'cells': 'Einzelwerte', 'block': 'Bereich', 'stack': 'Gleiche Blätter', 'derived': 'PivotTable'};

/// The ways to take one value of the rows of a group: as the engine names them, and in words.
const groupValues = [
  ('sum', 'Summe'),
  ('mean', 'Mittelwert'),
  ('median', 'Median'),
  ('min', 'Minimum'),
  ('max', 'Maximum'),
  ('n_unique', 'Anzahl verschiedener'),
  ('first', 'Erster'),
  ('last', 'Letzter'),
];

/// The name Excel gives a value of a PivotTable: »Summe von Umsatz«; how many rows a
/// group has is »Anzahl«.
String valueName(String how, Object? column) => how == 'count' ? 'Anzahl' : '${groupValues.where((g) => g.$1 == how).firstOrNull?.$2 ?? how} von $column';

/// A value of a PivotTable taken another way (`how`): one with the name Excel gave it
/// gets the name of the new way.
Json valueAs(Json v, String how) => {...v, 'how': how, if (v['name'] == valueName('${v['how'] ?? 'sum'}', v['column'])) 'name': valueName(how, v['column'])};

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
    } else if (numberOf(value) case final n?) {
      parts.add('$column $op ${n == n.roundToDouble() && n.abs() < 1e15 ? n.round() : n}');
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

/// A formula as Excel in German writes it, from the form it is kept in (`SUMIF(a,b)`,
/// `0.5`): the German names of [german] (English to German), `;` between arguments, a
/// decimal comma. Names in brackets (`Sales[qty]`), in quotes and of sheets stay.
String formulaGerman(String f, Map<String, String> german) => _formula(f, german, toGerman: true);

/// A formula typed as Excel in German writes it, in the form it is kept in: the English
/// names, `,` between arguments, a decimal point. One typed without `;` may have its commas
/// as English has them (`ROUND(a,2)`), or for decimals (`preis*1,5`): see [_decimals].
String formulaEnglish(String f, Map<String, String> german) {
  final names = {for (final e in german.entries) e.value: e.key};
  final (decimal, english) = _decimals(f, names);
  return _formula(f, names, toGerman: false, decimal: decimal, english: english);
}

/// Which commas of a typed formula stand in a number (`1,5`), and whether the formula is
/// written in the English way. With `;` between arguments every comma in a number does; also
/// one outside of any function, where nothing is to be set apart. Inside of a function
/// (`RUNDEN(preis*1,5)`) it does where the names are German and no other comma sets
/// arguments apart.
(bool Function(int), bool) _decimals(String f, Map<String, String> names) {
  // Texts, names in brackets and constants of arrays say nothing about it.
  final bare = f.replaceAllMapped(RegExp('"(?:[^"]|"")*"|\'(?:[^\']|\'\')*\'|\\[[^\\]]*\\]+|\\{[^}]*\\}'), (m) => '"' * m[0]!.length);
  if (bare.contains(';')) return ((_) => true, false);
  final english = {for (final n in names.values) n.toUpperCase()};
  final only = {for (final n in names.keys) if (!english.contains(n.toUpperCase())) n.toUpperCase()};
  final numbers = {for (final m in RegExp(r'(?<![A-Za-z0-9_.$ÄÖÜäöüß])\d+(,)\d+(?![\d.,:]|\w)').allMatches(bare)) m.start + m[0]!.indexOf(',')};
  final outside = <int>{};
  final open = <String>[];
  var speaksGerman = false, apart = RegExp(r'\d\.\d').hasMatch(bare);
  for (final m in RegExp(r'([A-Za-z0-9_.ÄÖÜäöüß]*)\(|\)|,').allMatches(bare)) {
    if (m[0] == ')') {
      if (open.isNotEmpty) open.removeLast();
    } else if (m[0] == ',') {
      if (open.every((n) => n.isEmpty)) {
        outside.add(m.start);
      } else if (!numbers.contains(m.start)) {
        apart = true;
      }
    } else {
      open.add(m[1]!);
      speaksGerman = speaksGerman || only.contains(m[1]!.toUpperCase());
    }
  }
  final all = speaksGerman && !apart;
  return ((k) => numbers.contains(k) && (all || outside.contains(k)), apart);
}

/// Whether the constant of an array that is typed stands there as it is shown here
/// (`{1.2;3,5.4}`: a point between columns, a comma in a number), not as English has it
/// (`{1,2;3.5,4}`).
bool _germanArray(String inner, bool english) {
  if (english) return false;
  final bare = inner.replaceAllMapped(_quotedText, (m) => '"' * m[0]!.length);
  return bare.contains('.') || !RegExp(r'(?<!\d),|,(?![\d])|,\d+,').hasMatch(bare);
}

String _formula(String f, Map<String, String> names, {required bool toGerman, bool Function(int)? decimal, bool english = false}) {
  final out = StringBuffer();
  final upper = {for (final e in names.entries) e.key.toUpperCase(): e.value};
  var i = 0;
  bool word(String c) => RegExp(r'[A-Za-z0-9_.$ÄÖÜäöüß]').hasMatch(c);
  while (i < f.length) {
    final c = f[i];
    // Texts, names of sheets and what is in brackets stay as they are.
    if (c == '"' || c == "'") {
      var j = i + 1;
      while (j < f.length && (f[j] != c || (j + 1 < f.length && f[j + 1] == c && (j++ > 0)))) {
        j++;
      }
      out.write(f.substring(i, (j + 1).clamp(0, f.length)));
      i = j + 1;
      continue;
    }
    if (c == '[') {
      var depth = 0, j = i;
      for (; j < f.length; j++) {
        if (f[j] == '[') depth++;
        if (f[j] == ']' && --depth == 0) break;
      }
      out.write(f.substring(i, (j + 1).clamp(0, f.length)));
      i = j + 1;
      continue;
    }
    // The constant of an array: a point between its columns here, a comma as it is kept.
    if (c == '{') {
      final close = f.indexOf('}', i), end = close < 0 ? f.length : close, inner = f.substring(i + 1, end);
      final change = toGerman || _germanArray(inner, english);
      out.write('{');
      for (final m in RegExp('"(?:[^"]|"")*"|\\d+(?:${toGerman ? r'\.' : ','}\\d+)?(?:[eE][-+]?\\d+)?|[^"\\d]|"').allMatches(inner)) {
        final t = m[0]!;
        if (!change || t.startsWith('"')) {
          out.write(t);
        } else if (toGerman) {
          out.write(t == ',' ? '.' : t.replaceFirst('.', ','));
        } else {
          out.write(t == '.' ? ',' : t.replaceFirst(',', '.'));
        }
      }
      if (close >= 0) out.write('}');
      i = end + 1;
      continue;
    }
    // A number standing for itself: its decimal mark.
    if (RegExp(r'[0-9]').hasMatch(c) && (i == 0 || !word(f[i - 1]))) {
      final whole = RegExp(r'^\d+').firstMatch(f.substring(i))![0]!.length;
      final m = RegExp(decimal != null && decimal(i + whole) ? r'^\d+(,\d+)?([eE][-+]?\d+)?' : r'^\d+(\.\d+)?([eE][-+]?\d+)?').firstMatch(f.substring(i))!;
      final n = m[0]!;
      out.write(toGerman ? n.replaceFirst('.', ',') : n.replaceFirst(',', '.'));
      i += n.length;
      continue;
    }
    // A name: a function's where a bracket follows.
    if (RegExp(r'[A-Za-zÄÖÜäöüß_]').hasMatch(c) && (i == 0 || !word(f[i - 1]))) {
      final m = RegExp(r'^[A-Za-z0-9_.ÄÖÜäöüß]+').firstMatch(f.substring(i))!;
      final name = m[0]!;
      final next = i + name.length < f.length ? f[i + name.length] : '';
      out.write(next == '(' ? (upper[name.toUpperCase()] ?? name) : name);
      i += name.length;
      continue;
    }
    if (toGerman && c == ',') {
      out.write(';');
    } else if (!toGerman && c == ';') {
      out.write(',');
    } else {
      out.write(c);
    }
    i++;
  }
  return out.toString();
}

/// A number as a number format of Excel shows it here (`#,##0.00 "€"` → `19,90 €`, `0.0%`
/// → `13,2 %`, `#,##0` → `1.234`, `dd.mm.yyyy` → `31.01.2026` for the serial number of a
/// date); null where there is no format, or one of forms not read here (then the value
/// is shown as its type says).
String? formatted(Object? v, Object? format) {
  if (v is! num || format is! String || format.isEmpty || format == 'General' || !v.isFinite) return null;
  var f = format.split(';').first;
  // A currency in brackets (`[$€-407]`); colours and conditions are not shown.
  String? symbol;
  final bracket = RegExp(r'\[\$([^\]\-]*)(-[^\]]*)?\]').firstMatch(f);
  if (bracket != null) {
    symbol = bracket[1];
    f = f.replaceFirst(bracket[0]!, symbol!.isEmpty ? '' : '"$symbol"');
  }
  f = f.replaceAll(RegExp(r'\[[^\]]*\]'), '');
  final bare = f.replaceAll(RegExp(r'"[^"]*"'), '').replaceAll(RegExp(r'\\.'), '').replaceAll(RegExp(r'[_*].'), '');
  // A date or a time.
  if (RegExp(r'[dyh]|mmm|m+[-./]|[-./]m+', caseSensitive: false).hasMatch(bare) && !bare.contains('0')) {
    if (v < 0 || v >= 2958466) return null; // (Excel's days end with the year 9999.)
    final day = DateTime.utc(1899, 12, 30).add(Duration(milliseconds: (v * 86400000).round()));
    String two(int n) => n.toString().padLeft(2, '0');
    final date = '${two(day.day)}.${two(day.month)}.${day.year}';
    final time = '${two(day.hour)}:${two(day.minute)}';
    final hasDate = RegExp(r'[dy]', caseSensitive: false).hasMatch(bare) || bare.toLowerCase().contains('mm-dd');
    final hasTime = RegExp(r'h', caseSensitive: false).hasMatch(bare);
    return [if (hasDate) date, if (hasTime) time].join(' ');
  }
  // (Not read here: numbers as 1,5E+03 or as fractions.)
  if (RegExp(r'[eE][-+]|\?').hasMatch(bare)) return null;
  final number = RegExp(r'[#0,]*[0#](\.[0#]+)?').firstMatch(bare);
  if (number == null) return null;
  final percent = bare.contains('%');
  // Each comma behind the digits leaves out three places (`0.0,,"M"`: millions).
  for (final _ in RegExp(r'^,+').firstMatch(bare.substring(number.end))?[0]?.split('').toList() ?? const <String>[]) {
    v = (v as num) / 1000;
  }
  if ((v as num).abs() >= 1e19) return null;
  final places = number[1] == null ? 0 : number[1]!.substring(1).split('').where((c) => c == '0').length;
  final optional = number[1] == null ? 0 : number[1]!.substring(1).split('').where((c) => c == '#').length;
  final grouped = number[0]!.split('.').first.contains(',');
  final n = (percent ? v * 100 : v).abs();
  var text = n.toStringAsFixed(places + optional);
  if (optional > 0) text = text.replaceFirst(RegExp(r'0{1,' '$optional' r'}$'), '').replaceFirst(RegExp(r'\.$'), '');
  final [whole, ...rest] = text.split('.');
  final out = StringBuffer();
  for (var k = 0; k < whole.length; k++) {
    if (grouped && k > 0 && (whole.length - k) % 3 == 0) out.write('.');
    out.write(whole[k]);
  }
  final body = '${(percent ? v * 100 : v) < 0 && double.parse(text) != 0 ? '-' : ''}$out${rest.isEmpty ? '' : ',${rest.first}'}';
  // What stands before and after the number in the format (a currency, a unit).
  final at = f.indexOf(RegExp(r'[#0]'));
  String words(String s) => [for (final m in RegExp(r'"([^"]*)"|([€$£¥])').allMatches(s)) m[1] ?? m[2]!].join().trim();
  final before = words(f.substring(0, at < 0 ? 0 : at)), after = words(f.substring(at < 0 ? 0 : at));
  return [if (before.isNotEmpty) before, '$body${percent ? ' %' : ''}', if (after.isNotEmpty) after].join(' ');
}

/// The number formats offered for a column, in words, as Excel writes them (null: as
/// the type says).
const numberFormats = <(String, String?)>[
  ('Standard', null),
  ('Zahl: 1.234', '#,##0'),
  ('Zahl: 1.234,50', '#,##0.00'),
  ('Euro: 1.234,50 €', '#,##0.00 "€"'),
  ('Prozent: 12 %', '0%'),
  ('Prozent: 12,5 %', '0.0%'),
  ('Datum: 31.01.2026', 'dd.mm.yyyy'),
];

/// A size in bytes as it is said here: `850 KB`, `12 MB`, `1,2 GB`.
String megabytes(num bytes) => bytes < 1e6
    ? '${(bytes / 1e3).ceil()} KB'
    : bytes < 1e9
    ? '${(bytes / 1e6).round()} MB'
    : '${germanNumber((bytes / 1e8).round() / 10)} GB';

/// Rows of a calculated column the plan is not right for, which keep their values: said
/// as the column's state (`byNames`: data alone, where nothing else calculates them).
String heldRows(int n, bool byNames) => byNames ? '${n == 1 ? '1 Zeile' : '$n Zeilen'} nicht berechnet' : '${n == 1 ? '1 Zeile rechnet' : '$n Zeilen rechnen'} über die Excel-Mappe';

/// The cells of a block as Excel puts it into the clipboard: rows of cells with a tab between
/// them; a cell with a tab, a line break or a quote at its beginning stands in quotes.
List<List<String>> blockOf(String text) {
  final rows = <List<String>>[];
  var row = <String>[], cell = StringBuffer(), quoted = false, begun = false;
  void end() {
    row.add(cell.toString());
    cell = StringBuffer();
    begun = false;
  }

  final t = text.replaceAll('\r\n', '\n').replaceAll('\r', '\n');
  // (A quote that is never closed is a sign like any other.)
  for (var k = 0; k < t.length; k++) {
    final c = t[k];
    if (quoted) {
      if (c != '"') {
        cell.write(c);
      } else if (k + 1 < t.length && t[k + 1] == '"') {
        cell.write('"');
        k++;
      } else {
        quoted = false;
      }
    } else if (c == '"' && !begun && RegExp(r'^"(?:[^"]|"")*"(?:[\t\n]|$)').hasMatch(t.substring(k))) {
      quoted = begun = true;
    } else if (c == '\t') {
      end();
    } else if (c == '\n') {
      end();
      rows.add(row);
      row = <String>[];
    } else {
      cell.write(c);
      begun = true;
    }
  }
  if (begun || row.isNotEmpty) {
    end();
    rows.add(row);
  }
  return rows;
}

/// A value of a column of the type `type` as a cell of such a block, so that Excel takes it as
/// the value it is.
String cellOfBlock(Object? v, Object? type) {
  final text = v == null ? '' : v is num ? germanNumber(v) : shownAs(v, type);
  return text.contains(RegExp(r'[\t\n\r]')) || text.startsWith('"') ? '"${text.replaceAll('"', '""')}"' : text;
}
