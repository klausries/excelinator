part of 'app.dart';

/// The frame around every level: the head, the list at the side, and the start.
extension _Frame on App {
  List<Part> _head() {
    final stores = list(ws?['stores']);
    final undo = (info?['undo'] as List?) ?? const [], redo = (info?['redo'] as List?) ?? const [];
    return [
      const Words('excelinator', Tone.brand),
      Pick(
        [
          for (final s in stores) (s['name'] as String, (s['name'] as String).replaceFirst(RegExp(r'\.store$'), '') + (s['workbook'] == true ? '' : ' (nur Daten)')),
          // A store that is not of the workspace (named by its path, where a server works on paths).
          if (place.store != null && !stores.any((s) => s['name'] == place.store)) (place.store!, place.store!.split(RegExp(r'[/\\]')).last.replaceFirst(RegExp(r'\.store$'), '')),
        ],
        place.store,
        (store) => go(Place(store, place.level)),
        hint: 'Datensatz …',
      ),
      _commandField(),
      Act('Mappen …', () {
        home = true;
        go(const Place());
      }),
      // One sheet: the data is the app, and the head is one line. What else there is of a
      // store (its formulas at a glance, the workbook it came from, the program it
      // becomes) comes when asked for, and the way back to the data stands here then.
      if (info != null && place.level != Level.data) Act('← Daten', () => go(Place(place.store, Level.data, place.level == Level.model ? place.item : null)), tip: 'Zurück zu den Daten'),
      if (info != null && place.level != Level.data) Words(const {Level.model: 'Formeln im Überblick', Level.book: 'Die Mappe, aus der die Daten kommen', Level.program: 'Als Programm (Python)'}[place.level]!, Tone.strong),
      const Gap(),
      if (info?['pending'] == true) const Words('Mappe nicht aktuell', Tone.badgeWarn, 'Daten oder Logik wurden geändert; die Mappe ist noch auf dem alten Stand.'),
      if (info?['pending'] == true) Act('Mappe rechnen', () => _do(() => _change('run', {})), tip: 'Daten und Logik in die Mappe übernehmen und alles so rechnen, wie Excel es tut'),
      if (info != null)
        Act(
          '↶ Rückgängig',
          undo.isEmpty ? null : () => _do(() => _change('undo', {}, (r) => 'Zurückgenommen: ${App.named(r['undone'])}')),
          tip: undo.isEmpty ? 'Nichts zurückzunehmen' : 'Zurücknehmen: ${App.named(undo.first)}',
        ),
      if (info != null)
        Act(
          '↷ Wiederholen',
          redo.isEmpty ? null : () => _do(() => _change('redo', {}, (r) => 'Wiederholt: ${App.named(r['redone'])}')),
          tip: redo.isEmpty ? 'Nichts zu wiederholen' : 'Wiederholen: ${App.named(redo.first)}',
        ),
      if (info != null && place.level == Level.data) Act('Spalte', () => _beside('card'), on: beside == 'card', tip: 'Zeigt neben den Daten, was die gewählte Spalte enthält: ihre häufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert'),
      if (info != null && place.level == Level.data) Act('Verlauf', () => _beside('history'), on: beside == 'history', tip: 'Zeigt neben den Daten die Änderungen bisher: jede lässt sich ansehen, und man kann zu jedem Stand zurück'),
      if (info != null) Act('Formeln', () => go(Place(place.store, Level.model, place.level == Level.data ? place.item : null)), on: place.level == Level.model, tip: 'Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick'),
      if (hasBook)
        Act('Mappe', null, tip: 'Die Excel-Mappe, aus der die Daten kommen: ansehen, rechnen, zurückgeben', menu: [
          Act('Mappe ansehen', () => go(Place(place.store, Level.book)), on: place.level == Level.book, tip: 'Die Blätter, wie Excel sie zeigt, mit den Tabellen darin'),
          Act('Mappe rechnen', () => _do(() => _change('run', {})), tip: 'Daten und Logik in die Mappe übernehmen und alles so rechnen, wie Excel es tut'),
          Act('⇩ Zurück nach Excel', () => _do(_toExcel), tip: 'Die Mappe in ihrer ursprünglichen Form mit den Daten von jetzt'),
          Act('Als Programm (Python)', () => go(Place(place.store, Level.program)), on: place.level == Level.program, tip: 'Die Mappe als Python-Projekt auf Polars, und wie weit es eigenständig ist'),
          Act.line,
          Act('Ohne Mappe weiter …', () => _do(_free), tip: 'Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und löschen. Die Mappe wird nicht mehr gebraucht.'),
        ]),
    ];
  }

  /// A name no table of the store has yet: `Tabelle1`, `Tabelle2`, …
  String _freshTable() {
    final names = {for (final t in tables) '${t['name']}'.toLowerCase()};
    for (var n = names.length + 1; ; n++) {
      if (!names.contains('tabelle$n')) return 'Tabelle$n';
    }
  }

  /// Asks for the name of a new table and makes it in the store `store`, with one
  /// column and one row to begin with (the grid takes the others); whether it was made.
  Future<bool> _newTable(String store, {String initial = 'Tabelle1'}) async {
    final name = _tableName(await host.ask('Name der Tabelle (Buchstaben, Ziffern und _; Formeln schreiben ihn so):', initial: initial) ?? '');
    if (name.isEmpty) return false;
    try {
      await _api('new_table', {
        'store': store,
        'name': name,
        'columns': [
          {'name': 'spalte1', 'dtype': 'Null'},
        ],
      });
    } catch (e) {
      say('$e', error: true);
      return false;
    }
    say('Tabelle »$name« angelegt: Werte eintippen; der leere Kopf rechts legt weitere Spalten an.');
    if (place.store == store) await _go(Place(store, Level.data, name));
    return true;
  }

  Future<void> _renameTable(String name, String to) async {
    // With its workbook the table is a region of it, which has a name of its own; alone,
    // a name as formulas write it.
    to = hasBook ? to.trim() : _tableName(to);
    if (to.isEmpty || to == name) return;
    final r = await _change(hasBook ? 'rename' : 'rename_table', {'region': name, hasBook ? 'name' : 'to': to}, (_) => 'Tabelle $name heißt jetzt $to.');
    if (r != null && place.item == name) await _go(Place(place.store, place.level, to));
  }

  /// The tables of the store as tabs at its foot, as Excel has its sheets: a double
  /// click names one anew, the right button of the mouse offers what else there is, and
  /// + makes a new one.
  List<Act> _tableTabs() => [
    // (Sheets taken as one table first: among many tables they are what is looked for.)
    for (final t in [...tables.where((t) => t['kind'] == 'stack'), ...tables.where((t) => t['kind'] != 'stack')])
      () {
        final name = t['name'] as String, real = t['kind'] != 'stack';
        void rename(String to) => _do(() => _renameTable(name, to));
        return _to(
          name,
          Place(place.store, place.level, name),
          note: kindOf(t['kind']),
          tip: '${kindOf(t['kind'])}${real ? ' · Doppelklick: umbenennen' : ''}',
          on: name == place.item,
          rename: real ? rename : null,
          menu: [
            if (real)
              Act('Umbenennen …', () => _do(() async {
                final to = await host.ask('Neuer Name der Tabelle $name:', initial: name);
                if (to != null) await _renameTable(name, to);
              })),
            if (t['kind'] == 'table' || t['kind'] == 'derived')
              Act('Auswertung daraus …', () => _do(() => _deriveNew('${name}_Auswertung', {'source': name})), tip: 'Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert'),
            if (real)
              Act('Löschen', () => _do(() async {
                if (!await host.confirm('Die Tabelle $name löschen?')) return;
                if (place.item != name) await _go(Place(place.store, place.level, name));
                if (!await _free()) return;
                final r = await _change('drop_table', {'region': name}, (_) => 'Tabelle $name gelöscht.');
                if (r != null) await _go(Place(place.store, place.level));
              })),
          ],
        );
      }(),
    Act('+', () => _do(() async {
      if (await _free()) await _newTable(place.store!, initial: _freshTable());
    }), tip: 'Neue Tabelle'),
  ];

  /// Writes what the server exports and hands it to the person.
  Future<void> _export(Json args, String Function(Json) done) async {
    final r = await _api('export', {'store': place.store, ...args});
    say(done(r));
    host.deliver(r);
  }

  Future<void> _toExcel() async {
    await _export({}, (r) => 'Geschrieben: ${r['file']}${r['run'] != null ? ' (vorher gerechnet)' : ''}');
    await _show();
  }

  List<Part> _side() {
    final views = place.level == Level.data ? ((info!['views'] as Map?) ?? const {}) : const {};
    return [
      if (beside == 'card' && back == null) ..._cardSide(),
      if (beside == 'history') ..._historySide(),
      if (views.isNotEmpty) const Words('Ausschnitte', Tone.heading),
      for (final v in views.entries) Act('${v.key}', () => _do(() => _useView((v.value as Map).cast())), link: true, note: '${v.value['region']}'),
    ];
  }

  /// The sheets of the workbook, as tabs at its foot.
  List<Act> _sheetTabs() => [
    for (final s in sheets) _to(s['name'] as String, Place(place.store, Level.book, s['name'] as String), tip: '${s['rows']} Zeilen × ${s['cols']} Spalten', on: s['name'] == place.item),
  ];

  /// The start: the Excel files of the workspace, to open or to add.
  List<Part> _startPage() {
    Future<void> open(String name) async {
      final r = await _api('open', {'file': name});
      await _api('run', {'store': r['store']});
      home = false;
      await _go(Place(r['store'] as String));
    }

    Future<void> paste(String text) async {
      if (text.trim().isEmpty) return;
      final names = {for (final s in list(ws?['stores'])) '${s['name']}'.toLowerCase()};
      var name = 'Eingefügt';
      for (var n = 2; names.contains(name.toLowerCase()); n++) {
        name = 'Eingefügt $n';
      }
      try {
        final r = await _api('new_table', {'store': name, 'name': 'Tabelle1', 'text': text});
        say('Eingefügt: ${r['rows']} Zeilen, ${r['columns']} Spalten. Namen und Typen der Spalten lassen sich an ihren Köpfen ändern.');
      } catch (e) {
        return say('Das Eingefügte ließ sich nicht als Tabelle lesen: $e', error: true);
      }
      home = false;
      await _go(Place(name, Level.data, 'Tabelle1'));
    }

    final upload = backend.upload;
    final plain = list(ws!['stores']).where((s) => s['workbook'] != true).toList();
    return [
      Parts(Lay.page, [
        Landing(
          'Hier beginnen: Zellen in Excel kopieren und hier einfügen (Strg/⌘ V)${upload == null ? '' : ', oder eine Datei hierher ziehen (Excel, CSV, Parquet)'}. Daraus wird sofort eine Tabelle.',
          paste: (text) => _do(() => paste(text)),
          file: upload == null
              ? null
              : (name, bytes) => _do(() async {
                  await upload(name, bytes);
                  await open(name);
                }),
        ),
        const Words('Mappen im Arbeitsordner', Tone.title),
        const Words('Eine Mappe wird beim Öffnen in Tabellen (Parquet-Dateien mit ihrer Logik) überführt; die Mappe bleibt als Form erhalten, in die die Daten zurückgehen.'),
        if (upload == null && list(ws!['files']).isEmpty) const Words('Hier gibt es keinen Arbeitsordner: Mappen öffnet der Agent im Gespräch und zeigt sie dann hier.', Tone.hint),
        Listing(const [], [
          for (final f in list(ws!['files']))
            ListRow([
              Words(f['name'] as String),
              if (f['store'] != null) _to('ansehen', Place(f['store'] as String)) else const Words(''),
              Act(f['store'] != null ? 'neu überführen' : (RegExp(r'\.(parquet|csv|tsv)$').hasMatch('${f['name']}'.toLowerCase()) ? 'öffnen' : 'überführen'), () => _do(() async {
                final name = f['name'] as String;
                if (f['store'] == null || await host.confirm('$name neu überführen? Der vorhandene Datensatz wird ersetzt.')) await open(name);
              })),
            ]),
        ]),
        if (upload != null)
          Act('Mappe hinzufügen …', tip: 'Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei', () => _do(() async {
            final file = await host.pickWorkbook();
            if (file == null) return;
            await upload(file.$1, file.$2);
            await open(file.$1);
          })),
        if (backend.openFolder case final open?)
          Act('Ordner öffnen …', () => _do(() async {
            if (await open()) {
              say('Der Ordner ist der Arbeitsordner: Was sich ändert, wird dort gespeichert.');
              await _show();
            }
          }), tip: 'Einen Ordner dieses Rechners als Arbeitsordner nehmen: Mappen, Parquet- und CSV-Dateien darin öffnen, Änderungen werden dort gespeichert'),
        Act('Neuer Datensatz …', () => _do(() async {
          final name = await host.ask('Name des neuen Datensatzes:');
          if (name == null || name.trim().isEmpty) return;
          if (await _newTable(name.trim())) {
            home = false;
            await _go(Place(name.trim()));
          }
        }), tip: 'Tabellen mit Formeln, ohne Excel-Mappe'),
        if (plain.isNotEmpty)
          Parts(Lay.line, [
            const Words('Nur Daten (Parquet-Dateien mit Notizen, ohne Mappe): '),
            for (final s in plain) _to(s['name'] as String, Place(s['name'] as String)),
          ]),
      ]),
    ];
  }
}
