// Every command of the app has its place in the head built after Excel 365 and its word
// (measure/excel_words.tsv): none is lost in rebuilding the head, and a new one is placed.
import 'dart:io';

import 'package:test/test.dart';

/// The commands named in the app's code (each `id:` of an Act), with where each is.
Map<String, String> commandsInCode() {
  final out = <String, String>{};
  for (final f in Directory('lib/src').listSync().whereType<File>().where((f) => f.path.endsWith('.dart'))) {
    final lines = f.readAsLinesSync();
    for (final (n, line) in lines.indexed) {
      // `id: 'a'`, `id: x ? 'a' : 'b'`, `id: 'a.${…}'` (a part worked out: written `${…}`).
      for (final m in RegExp(r"id: ((?:[^,'(]+\? )?'(?:[^'$]|\$\w+|\$\{[^}]*\})*'(?: : '[^']*')?)").allMatches(line)) {
        for (final id in RegExp(r"'((?:[^'$]|\$\w+|\$\{[^}]*\})*)'").allMatches(m[1]!)) {
          out.putIfAbsent(id[1]!.replaceAll(RegExp(r'\$\{[^}]*\}'), r'${…}'), () => '${f.uri.pathSegments.last}:${n + 1}');
        }
      }
    }
  }
  return out;
}

/// The rows of measure/excel_words.tsv: id → (place, group, word, from).
Map<String, List<String>> placed() => {
  for (final line in File('../../measure/excel_words.tsv').readAsLinesSync())
    if (line.trim().isNotEmpty && !line.startsWith('#')) line.split('\t').first: line.split('\t').skip(1).toList(),
};

void main() {
  test('every command of the code has its place and word', () {
    final code = commandsInCode(), table = placed();
    final unplaced = [for (final e in code.entries) if (!table.containsKey(e.key)) '${e.key} (${e.value})'];
    expect(unplaced, isEmpty, reason: 'a line in measure/excel_words.tsv for each: id, place, group, word, excel|own');
  });

  test('no command is lost: each placed one is still in the code, or said to be gone', () {
    final code = commandsInCode(), table = placed();
    final lost = [for (final e in table.entries) if (e.value.first != '—' && !code.containsKey(e.key)) e.key];
    expect(lost, isEmpty, reason: 'gone from the code but still placed in measure/excel_words.tsv');
  });

  test('each row says its place, group, word and whether the word is Excel\'s', () {
    for (final e in placed().entries) {
      expect(e.value.length, 4, reason: e.key);
      expect(['excel', 'own'], contains(e.value[3]), reason: e.key);
    }
  });
}
