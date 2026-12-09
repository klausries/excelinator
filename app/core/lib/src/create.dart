part of 'app.dart';

/// »Tabelle erstellen«, as Excel asks it (Einfügen › Tabelle, Strg+T): where the data for
/// the table are, whether its first row is its header, and its name. The range becomes
/// an Excel table of the workbook; what the app found there before is found anew around it.
extension _Create on App {
  /// Where a table would be made now: the table shown, or on a sheet the table the picked
  /// cell lies in (else that cell), as Excel takes the range around the active cell.
  (String, String)? _whereNow() {
    if (place.level == Level.book) {
      final sheet = sheets.where((s) => s['name'] == place.item).firstOrNull;
      if (sheet == null) return null;
      final at = this.at;
      for (final r in list(sheet['regions'])) {
        final box = rangeOf('${r['ref']}');
        if (box != null && (at == null || (at.$1 >= box.$1 && at.$1 <= box.$3 && at.$2 >= box.$2 && at.$2 <= box.$4))) return (place.item!, '${r['ref']}');
      }
      return (place.item!, at == null ? 'A1' : '${colName(at.$2)}${at.$1 + 1}');
    }
    final t = table;
    if (t == null || '${t['sheet'] ?? ''}'.isEmpty || '${t['ref'] ?? ''}'.isEmpty) return null;
    return ('${t['sheet']}', '${t['ref']}');
  }

  /// Opens the dialog for `sheet!range`, the table to be named `name`.
  void _create(String sheet, String range, {String? name}) {
    filePage = false;
    creating = (sheet: sheet, range: range, header: true, name: name ?? _freshTable());
    _changed();
  }

  /// The range as it is typed: `=Sales!$A$2:$D$6`, `'Mein Blatt'!A2:D6`, or `A2:D6` on the
  /// sheet the dialog has.
  (String, String) _rangeTyped(String text, String sheet) {
    final t = text.trim().replaceFirst(RegExp(r'^='), '').replaceAll(r'$', '');
    final at = t.lastIndexOf('!');
    if (at < 0) return (sheet, t.toUpperCase());
    var s = t.substring(0, at);
    if (s.startsWith("'") && s.endsWith("'") && s.length > 1) s = s.substring(1, s.length - 1).replaceAll("''", "'");
    return (s, t.substring(at + 1).toUpperCase());
  }

  Future<void> _created() async {
    final c = creating;
    if (c == null) return;
    final r = await _change('define_table', {'sheet': c.sheet, 'range': c.range, 'header': c.header, 'name': c.name}, (_) => 'Tabelle ${c.name} erstellt: ${c.sheet}!${c.range}.');
    if (r == null) return;
    creating = null;
    _keep('confirmed', place.store!, true);
    await _go(Place(place.store, Level.data, c.name));
  }

  List<Part> _creatingPage() {
    final c = creating!;
    final quoted = RegExp(r'^[A-Za-z_][A-Za-z0-9_.]*$').hasMatch(c.sheet) ? c.sheet : "'${c.sheet.replaceAll("'", "''")}'";
    return [
      Parts(Lay.page, [
        const Words('Tabelle erstellen', Tone.title),
        const Words('Wo sind die Daten für die Tabelle?'),
        Entry('=$quoted!${c.range}', (text) {
          final (sheet, range) = _rangeTyped(text, c.sheet);
          creating = (sheet: sheet, range: range, header: c.header, name: c.name);
          _changed();
        }, hint: '=Blatt!A1:D20', tip: 'Der Bereich der Tabelle, mit ihrer Kopfzeile', mono: true),
        Act('${c.header ? '☑' : '☐'} ${W.hasHeaders}', id: 'create.header', () {
          creating = (sheet: c.sheet, range: c.range, header: !c.header, name: c.name);
          _changed();
        }, on: c.header, tip: 'Die erste Zeile des Bereichs nennt die Spalten; sonst heißen sie Spalte1, Spalte2, …'),
        const Words('Name der Tabelle:'),
        Entry(c.name, (text) {
          creating = (sheet: c.sheet, range: c.range, header: c.header, name: _tableName(text));
          _changed();
        }, hint: 'Tabelle1', tip: 'Buchstaben, Ziffern und _; Formeln schreiben ihn so'),
        const Words('Was die App in diesem Bereich vorher erkannt hatte, wird um die neue Tabelle herum neu erkannt; die übrigen Tabellen bleiben, wie sie sind. »Rückgängig« nimmt es zurück.', Tone.hint),
        Parts(Lay.bar, [
          const Gap(),
          Act(W.cancel, id: 'create.cancel', () {
            creating = null;
            _changed();
          }),
          Act(W.ok, id: 'create.ok', () => _do(_created), tip: 'Die Tabelle erstellen'),
        ]),
      ]),
    ];
  }
}
