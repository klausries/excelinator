/// What a formula being typed could go on with: the columns of the table, other tables
/// and their columns, the functions of Excel, and the words of Polars.
library;

import 'parts.dart';

/// What can be proposed in a table: its columns, every table with its columns, and the
/// words formulas are written with (see the server's `words`).
class Known {
  const Known({this.own = const [], this.tables = const {}, this.excel = const [], this.polars = const []});
  final List<String> own;
  final Map<String, List<String>> tables;
  final List<String> excel;
  final List<String> polars;
}

const _most = 8;

/// The words that begin as `typed` does (those that are it exactly are not proposed).
List<(String, String)> _starting(Iterable<(String, String, String)> words, String typed) {
  final t = typed.toLowerCase();
  return [
    for (final (key, word, note) in words)
      if (key.toLowerCase().startsWith(t) && key.length > t.length) (word, note),
  ].take(_most).toList();
}

/// Proposals for the word before the cursor of a formula (a text that begins with `=`
/// or `pl.`); null where there is nothing to propose.
Proposal? propose(String text, int cursor, Known w) {
  if (cursor < 0 || cursor > text.length) return null;
  final before = text.substring(0, cursor);
  final start = before.trimLeft();
  final polars = RegExp(r'^=?\s*\(?pl\.').hasMatch(start);
  if (!polars && !start.startsWith('=')) return null;
  Proposal? of(int from, List<(String, String)> words) => words.isEmpty ? null : Proposal(from, words);

  if (polars) {
    // The name of a column, in the quotes that were opened.
    final quoted = RegExp(r'''["']([^"']*)$''').firstMatch(before);
    if (quoted != null && RegExp(r'''["']''').allMatches(before).length.isOdd) {
      final q = before[quoted.start];
      return of(quoted.start + 1, _starting(w.own.map((c) => (c, '$c$q', 'Spalte')), quoted[1]!));
    }
    // A function (`pl.col`) or a method (`.sum`, `.str.contains`).
    final word = RegExp(r'(pl\.[a-z_]*|(\.(str|dt|list|arr|struct|cat|name|bin))?\.[a-z_0-9]*)$').firstMatch(before);
    if (word == null) return null;
    final typed = word[0]!;
    return of(word.start, _starting(w.polars.where((p) => p.startsWith('pl.') == typed.startsWith('pl.')).map((p) => (p, '$p(', p.startsWith('pl.') ? 'Polars' : 'Methode')), typed));
  }

  // Inside the brackets of a table: one of its columns.
  final open = RegExp(r'([A-Za-z_][A-Za-z0-9_]*)?\[@?\[?([^\[\]]*)$').firstMatch(before);
  if (open != null) {
    final table = open[1] == null ? null : w.tables.keys.where((t) => t.toLowerCase() == open[1]!.toLowerCase()).firstOrNull;
    final columns = open[1] == null ? w.own : w.tables[table] ?? const <String>[];
    return of(cursor - open[2]!.length, _starting(columns.map((c) => (c, '$c]', table == null ? 'Spalte' : 'Spalte von $table')), open[2]!));
  }
  final word = RegExp(r'[A-Za-z_][A-Za-z0-9_.]*$').firstMatch(before);
  if (word == null) return null;
  // (Not inside a text of the formula.)
  if ('"'.allMatches(before).length.isOdd) return null;
  return of(word.start, _starting([
    // (A name that is no single word is written in brackets.)
    for (final c in w.own) (c, RegExp(r'^[A-Za-z_][A-Za-z0-9_]*$').hasMatch(c) ? c : '[@[$c]]', 'Spalte'),
    for (final t in w.tables.keys) (t, '$t[', 'Tabelle'),
    for (final f in w.excel) (f, '$f(', 'Funktion'),
  ], word[0]!));
}
