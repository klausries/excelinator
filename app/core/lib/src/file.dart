part of 'app.dart';

/// The page »Datei«, as Excel's Backstage view has it: what is done with the file as a
/// whole (what it is, saving it under another name, working without the workbook, the
/// other files), and the way from a workbook to a database in three steps.
extension _File on App {
  /// Opens the page »Datei« (the tab of the ribbon does), with how many rows each
  /// table has.
  void _openFile() => _do(() async {
    for (final t in tables) {
      final key = _rowsKey(t);
      if (!rowCounts.containsKey(key)) rowCounts[key] = ((await _api('rows', {'store': place.store, 'region': t['name'], 'offset': 0, 'limit': 0}))['all'] as num).toInt();
    }
    filePage = true;
    _changed();
  });

  String _rowsKey(Json t) => '${place.store}|${info?['version']}|${t['name']}';

  void _closeFile() {
    filePage = false;
    _changed();
  }

  /// Whether the person has taken the tables as the app found them (step 2): a store
  /// without a workbook has nothing to take.
  bool get confirmed => !hasBook || _kept('confirmed').contains(place.store);

  /// Whether there is an analysis yet (step 3).
  bool get analysed => tables.any((t) => t['derived'] != null);

  /// The commands of the file as a whole: on the page »Datei«, and for the keys (⌘ S) and
  /// the menus of the program wherever one is.
  List<Act> get fileCommands => [
    Act(W.allFiles, id: 'start', () {
      filePage = false;
      home = true;
      go(const Place());
    }, tip: 'Alle Mappen und Datensätze des Ordners; hier kommt Neues dazu'),
    if (info != null && (place.level == Level.data || hasBook))
      Act(W.toExcel, id: 'to.excel', () => _do(() {
        // (Back to the data once saved, as Excel goes back to the workbook.)
        filePage = false;
        return _toExcel();
      }), tip: hasBook ? 'Die Mappe in ihrer ursprünglichen Form mit den Daten von jetzt (Strg/⌘ S)' : 'Jede Tabelle ein Blatt mit einer Excel-Tabelle, Formeln, wo Excel sie haben kann'),
    if (hasBook) Act(W.detach, id: 'detach', () => _do(() {
      filePage = false;
      return _free();
    }), tip: 'Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und löschen. Die Mappe wird nicht mehr gebraucht.'),
  ];

  /// Takes the tables as they were found (step 2), and goes on to the first.
  Future<void> _confirm() async {
    _keep('confirmed', place.store!, true);
    filePage = false;
    say('${counted(tables.where((t) => t['kind'] != 'derived').length, 'Tabelle', 'Tabellen')} übernommen: Sie sind jetzt Ihre Datenbank. Als Nächstes: auswerten (Einfügen › PivotTable).');
    final first = tables.where((t) => t['kind'] == 'table').firstOrNull ?? tables.firstOrNull;
    await _go(Place(place.store, Level.data, first?['name'] as String?));
  }

  /// The tables of the store, as a database: what each is and holds.
  List<Part> _database() {
    final own = tables.where((t) => t['kind'] != 'derived').toList(), made = tables.where((t) => t['kind'] == 'derived').toList();
    final folder = '${info?['folder'] ?? ''}';
    return [
      const Words('Ihre Datenbank', Tone.title),
      Words(
        '${counted(own.length, 'Tabelle', 'Tabellen')}${made.isEmpty ? '' : ' und ${counted(made.length, 'PivotTable', 'PivotTables')}'}, jede als Datei im Ordner${folder.isEmpty ? '' : ' $folder'}. '
        'Andere Programme lesen sie dort (Python, DuckDB, Power BI: Sie finden die Tabellen in catalog.json, für DuckDB in connect.sql).',
      ),
      // Step 2 of the way to a database, before the tables it is about.
      if (hasBook && !confirmed) ...[
        const Words('Schritt ② von 3: Stimmen diese Tabellen?', Tone.heading),
        Parts(Lay.bar, [
          Act(W.takeAll, id: 'confirm.all', () => _do(_confirm), tip: 'Die erkannten Tabellen als Ihre Datenbank übernehmen'),
          const Words('Die App hat sie in der Mappe erkannt: je Blatt die Bereiche mit einer Kopfzeile, dazu einzelne Werte mit ihrem Namen. Formeln und Werte bleiben, wie sie sind. Stimmt ein Bereich nicht, »Ändern …« in seiner Zeile.', Tone.hint),
        ]),
      ],
      Listing(const ['Tabelle', 'Art', 'Zeilen', 'Spalten', 'Woher', ''], [
        for (final t in tables)
          ListRow([
            _to('${t['name']}', Place(place.store, Level.data, '${t['name']}'), tip: 'Die Tabelle zeigen'),
            Words(t['derived'] != null ? 'PivotTable' : kindOf(t['kind']), Tone.soft),
            Words('${rowCounts[_rowsKey(t)] ?? ''}'),
            Words('${list(t['columns']).length}'),
            Words(t['derived'] != null ? 'aus ${stepsOf((t['derived'] as Map).cast()).firstOrNull?['table']}' : '${t['sheet'] ?? ''}${'${t['ref'] ?? ''}'.isEmpty ? '' : '!${t['ref']}'}', Tone.soft),
            // (A table of the workbook: its range given anew, as Excel's dialog asks it.)
            if (hasBook && t['kind'] == 'table' && '${t['ref'] ?? ''}'.isNotEmpty)
              Act(W.changeRange, id: 'table.change', () => _create('${t['sheet']}', '${t['ref']}', name: '${t['name']}'), tip: 'Wo die Daten dieser Tabelle stehen, anders angeben')
            else
              const Words(''),
          ]),
      ]),
      if (folder.isNotEmpty && backend.local) Act(W.showFolder, id: 'show.folder', () => host.deliver({'file': folder}), tip: 'Der Ordner mit den Dateien der Tabellen'),
    ];
  }

  /// The page »Datei«.
  List<Part> _filePage() {
    final commands = {for (final a in fileCommands) a.id: a};
    return [
      Parts(Lay.page, [
        Act(W.back, id: 'file.back', _closeFile, tip: 'Zurück zu den Daten'),
        if (info != null) ...[
          const Words('Informationen', Tone.heading),
          ..._database(),
          if (hasBook) ...[
            const Words('Die Mappe', Tone.heading),
            Words('Die Daten kommen aus ${place.store!.split(RegExp(r'[/\\]')).last.replaceFirst(RegExp(r'\.store$'), '')}. Die Datei selbst bleibt, wie sie war; ihre Formeln rechnen hier mit.'),
            ?commands['detach'],
          ],
          const Words('Versionsverlauf', Tone.heading),
          const Words('Jede Änderung ist sofort gespeichert und lässt sich zurücknehmen; der Verlauf zeigt jeden Stand.'),
          Act(W.history, id: 'file.history', () {
            filePage = false;
            _beside('history');
          }, tip: 'Die Änderungen bisher, neben den Daten'),
          const Words('Speichern unter', Tone.heading),
          ?commands['to.excel'],
        ],
        const Words('Öffnen', Tone.heading),
        ?commands['start'],
        const Words('Für Entwickler und Agenten', Tone.heading),
        const Words('Die Tabellen sind Parquet-Dateien mit ihren Formeln als Notiz; ein Agent (Claude, Copilot) arbeitet über den Server xl-mcp an denselben Daten.'),
        if (hasBook) Act(W.program, id: 'file.program', () => go(Place(place.store, Level.program)), tip: 'Die Formeln als Python-Projekt auf Polars'),
      ]),
    ];
  }

  /// The way from a workbook to a database, in a line above the data until it is gone
  /// or closed: the workbook open, its tables taken, an analysis made.
  List<Part> _steps() {
    if (info == null || !canChange || _kept('steps').contains(place.store) || (confirmed && analysed)) return const [];
    final derive = band['derive'];
    return [
      Parts(Lay.bar, [
        const Words('In drei Schritten zur Datenbank:', Tone.soft),
        Words('① ${hasBook ? 'Mappe geöffnet' : 'Daten da'} ✓', Tone.soft),
        if (confirmed) const Words('② Tabellen übernommen ✓', Tone.soft) else Act(W.stepConfirm, id: 'step.confirm', _openFile, tip: 'Sehen, welche Tabellen erkannt wurden, und sie übernehmen'),
        if (analysed)
          const Words('③ ausgewertet ✓', Tone.soft)
        else
          Act(W.stepPivot, id: 'step.pivot', !confirmed ? null : derive?.run, tip: !confirmed ? 'Zuerst die Tabellen übernehmen' : derive == null ? 'Zuerst eine Tabelle mit Daten zeigen' : 'Eine PivotTable aus dieser Tabelle: zusammengefasst je Wert einer Spalte'),
        const Gap(),
        Act('×', id: 'steps.close', () {
          _keep('steps', place.store!, true);
          _changed();
        }, tip: 'Diese Zeile nicht mehr zeigen'),
      ]),
    ];
  }
}
