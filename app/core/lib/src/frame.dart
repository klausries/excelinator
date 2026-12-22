part of 'app.dart';

/// The frame around every level: the head, the list at the side, and the start.
extension _Frame on App {
  /// Takes the last change back; one of someone else's after asking.
  Future<void> _undo() async {
    final undo = (info?['undo'] as List?) ?? const [];
    final by = '${list(info?['steps']).firstOrNull?['by'] ?? ''}';
    if (undo.isEmpty) return;
    if (me != null && by.isNotEmpty && by != me && !await host.confirm('Das nimmt die Änderung von $by zurück: ${App.named(undo.first)}. Zurücknehmen?')) return;
    await _change('undo', {}, (r) => 'Zurückgenommen: ${App.named(r['undone'])}');
  }

  /// The signs and colours of the app, explained (beside the data).
  Act _legend() => Act(W.legend, id: 'legend', () => _beside('legend'), on: beside == 'legend', tip: 'Was die Zeichen und Farben bedeuten');

  List<Part> _legendSide() => const [
    Words('Zeichen und Farben', Tone.heading),
    Words('ƒ vor einem Spaltennamen: Die Spalte wird von einer Formel berechnet; ihre Formel steht in der Zeile über den Daten.'),
    Words(W.runsHere, Tone.badgeOk, 'Die Formel rechnet hier sofort, mit demselben Ergebnis wie Excel.'),
    Words(W.runsInBook, Tone.soft, 'Diese Formel rechnet Excel; ihr Wert kommt aus der Mappe.'),
    Words(W.waitsForBook, Tone.badgeWarn, 'Die Daten wurden geändert, die Mappe ist noch nicht gerechnet (Formeln › Neu berechnen).'),
    Words('Kursiv: ein Wert von vor der letzten Änderung, bis die Mappe gerechnet ist.'),
    Words('Blau hinterlegt: was eine Formel ergäbe, während sie getippt wird.'),
    Words('▲ ▼ im Spaltenkopf: sortiert, aufsteigend oder absteigend.'),
    Words('× an einer Marke über den Daten: diesen Filter aufheben.'),
    Words('+ unter oder neben der Tabelle: eine neue Zeile oder Spalte.'),
    Words('Σ in der Fußzeile: die Summe der Zahlen einer Spalte.'),
    Words('Farbige Rahmen in der Mappe: die Tabellen und Einzelwerte, die erkannt wurden.'),
  ];

  /// The head, as the title bar of Excel: the app, the file worked on, the field that
  /// finds every command (Excel's search), and what is said of the file as a whole (kept,
  /// who else is here, whether the workbook is calculated), with undo and redo. The
  /// commands stand in the ribbon below it ([_ribbon]).
  List<Part> _head() {
    final stores = list(ws?['stores']);
    final undo = (info?['undo'] as List?) ?? const [], redo = (info?['redo'] as List?) ?? const [];
    final file = place.store?.split(RegExp(r'[/\\]')).last.replaceFirst(RegExp(r'\.store$'), '');
    return [
      const Words('excelinator', Tone.brand),
      Pick(
        [
          for (final s in stores) (s['name'] as String, (s['name'] as String).replaceFirst(RegExp(r'\.store$'), '') + (s['workbook'] == true ? '' : ' (nur Daten)')),
          // A store that is not of the workspace (named by its path, where a server works on paths).
          if (place.store != null && !stores.any((s) => s['name'] == place.store)) (place.store!, file!),
        ],
        place.store,
        (store) => go(Place(store, place.level)),
        hint: 'Daten …',
      ),
      _commandField(),
      if (info != null && (place.level == Level.model || place.level == Level.program)) Words(place.level == Level.model ? 'Formeln im Überblick' : 'Als Python-Programm auf Polars', Tone.strong),
      const Gap(),
      // Every change is kept at once: said once, where one looks for it.
      if (info != null && here.isNotEmpty) Words('Auch hier: ${here.join(', ')}', Tone.soft, 'Sieht sich diese Daten gerade auch an; was sie ändern, erscheint hier'),
      if (info != null)
        Words(W.saved, Tone.soft, 'Jede Änderung ist sofort gespeichert.${hasBook ? ' Die Datei $file bleibt, wie sie war.' : ''}${written == null ? '' : ' Als Excel-Datei gespeichert: ${written!.$1}, ${App.when(written!.$3.millisecondsSinceEpoch ~/ 1000)}.'}'),
      if (info != null && written != null) Act(written!.$1, () => host.deliver(written!.$2), link: true, tip: 'Die Excel-Datei, die eben geschrieben wurde'),
      if (stale) const Words('Mappe nicht aktuell', Tone.badgeWarn, 'Die Daten wurden geändert. Werte, die nur die Mappe rechnet, sind noch auf dem Stand davor (im Raster kursiv).'),
      if (stale) Act(W.calculateNow, id: 'run.stale', () => _do(() => _change('run', {})), tip: 'Alles so rechnen, wie Excel es tut (F9)'),
      if (info != null) Act(W.undo, id: 'undo', undo.isEmpty ? null : () => _do(_undo), tip: undo.isEmpty ? 'Nichts zurückzunehmen' : 'Zurücknehmen: ${App.named(undo.first)} (Strg/⌘ Z)'),
      if (info != null)
        Act(W.redo, id: 'redo', redo.isEmpty ? null : () => _do(() => _change('redo', {}, (r) => 'Wiederholt: ${App.named(r['redone'])}')), tip: redo.isEmpty ? 'Nichts zu wiederholen' : 'Wiederholen: ${App.named(redo.first)} (Strg/⌘ Y)'),
    ];
  }

  /// The tab of the ribbon chosen (kept for the next time).
  String get ribbonAt => host.recall('ribbon') ?? W.tabStart;

  void _chooseTab(String tab) {
    filePage = false;
    host.remember('ribbon', tab);
    _changed();
  }

  /// The commands as the ribbon of Excel 365 orders them (`measure/excel_words.tsv` says
  /// where each stands). What the page shown makes (the commands of a table and of its
  /// column picked, see [band]) stands in its place; where the page has none, the command
  /// stands there without doing anything, its tip saying what it waits for.
  Ribbon? _ribbon() {
    if (info == null) return null;
    const column = 'Zuerst eine Spalte wählen: auf ihren Kopf oder eine ihrer Zellen klicken.';
    final onData = place.level == Level.data && table != null;
    final shown = onData ? 'Gilt für die Tabelle, die gezeigt wird.' : 'Zuerst eine Tabelle zeigen (Register unten).';
    Act at(String id, String words, [String why = column]) => band[id] ?? Act(words, null, id: id, tip: why);
    Act? there(String id) => band[id];
    // (The files that bring new data into the store, as Excel's »Daten abrufen«: the file
    // the store is from first; a folder of many files is not listed whole.)
    final files = [...list(ws?['files']).where((f) => f['store'] == place.store), ...list(ws?['files']).where((f) => f['store'] != place.store && !'${f['name']}'.toLowerCase().endsWith('.parquet'))].take(6).toList();
    return _keyed(Ribbon(
      [
        // »Datei« opens a page of its own, as in Excel (see `file.dart`).
        RibbonTab(W.tabFile, const [], open: _openFile, tip: 'Was die Datei ist, speichern unter, ohne die Mappe weiterarbeiten, andere Dateien'),
        RibbonTab(W.tabStart, [
          RibbonGroup('Zwischenablage', [at('copy.table', W.copyTable, shown)]),
          RibbonGroup('Ausrichtung', [at('align', W.alignment)]),
          RibbonGroup('Zahl', [at('format', W.format, 'Zuerst eine Spalte mit Zahlen wählen.')]),
          RibbonGroup('Formatvorlagen', [at('cond.format', W.condFormat)]),
          RibbonGroup('Zellen', [
            at('add.row', W.addRow, shown),
            at('rows.drop', W.dropRowsNone, 'Zuerst Zeilen wählen: auf ihre Nummer links klicken (mit Umschalt mehrere).'),
            at('insert.left', W.insertLeft),
            at('insert.right', W.insertRight),
            at('drop.column', W.dropColumn),
          ]),
          RibbonGroup('Bearbeiten', [at('sort.up', W.sortUp), at('sort.down', W.sortDown), ?there('unsort'), ?there('unfilter'), at('replace', W.replace, shown)]),
        ]),
        RibbonTab(W.tabInsert, [
          RibbonGroup('Tabellen', [
            // With a workbook, Excel's »Tabelle erstellen«: a range of a sheet; without one,
            // a new table to fill.
            if (hasBook)
              Act(W.insertTable, id: 'insert.table', _whereNow() == null ? null : () => _create(_whereNow()!.$1, _whereNow()!.$2), tip: _whereNow() == null ? 'Zuerst ein Blatt oder eine Tabelle zeigen' : 'Einen Bereich als Tabelle: wo die Daten stehen, mit oder ohne Kopfzeile')
            else if (place.level == Level.data || place.level == Level.model)
              Act(W.insertTable, id: 'insert.table', () => _do(() async {
                if (await _free()) await _newTable(place.store!, initial: _freshTable());
              }), tip: 'Eine neue, leere Tabelle'),
            at('derive', W.derive, 'Zuerst eine Tabelle mit Daten zeigen: Eine PivotTable fasst sie zusammen.'),
            at('add.column', W.addColumn, shown),
          ]),
          RibbonGroup('Diagramme', [at('chart', W.chart, 'Ein Diagramm zeigt eine PivotTable: zuerst eine einfügen oder zeigen.')]),
        ]),
        RibbonTab(W.tabData, [
          RibbonGroup('Daten abrufen', [
            if (files.isNotEmpty)
              Act(W.refresh, id: 'refresh', null, tip: 'Die Zeilen einer Datei, die gebaut ist wie diese Daten (die Datei vom nächsten Monat): Formeln und alles, was hier geändert wurde, bleiben', menu: [
                for (final f in files)
                  Act(W.takeFrom('${f['name']}'), id: 'take.from', () => _do(() => _refresh(place.store!, '${f['name']}')), tip: 'Die Zeilen dieser Datei anstelle der Daten hier, wenn sie gebaut ist wie diese Daten: Formeln, Namen und alles, was hier geändert wurde, bleiben'),
              ])
            else
              Act(W.refresh, null, id: 'refresh', tip: 'Im Ordner liegt keine Datei, aus der neue Daten kämen'),
          ]),
          RibbonGroup('Datentools', [
            if (place.level == Level.data && table?['kind'] == 'table' && table?['derived'] == null) Act(W.relations, id: 'relations', () => _beside('relations'), on: beside == 'relations', tip: 'Schlüssel und Beziehungen zwischen Tabellen, wie im Datenmodell von Excel'),
          ]),
          RibbonGroup('Sortieren und Filtern', [at('filter.values', W.filterValues), ?there('greater.than'), ?there('less.than'), ?there('between')]),
          RibbonGroup('Datentools', [at('type', W.type), ?there('fields.as.columns'), ?there('count.as.column')]),
        ]),
        RibbonTab(W.tabFormulas, [
          RibbonGroup('Formelüberwachung', [
            Act(W.formulas, id: 'formulas', () => go(Place(place.store, Level.model, place.level == Level.data ? place.item : null)), on: place.level == Level.model, tip: 'Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick'),
            at('to.data', W.toData, 'Zuerst eine berechnete Spalte wählen (ƒ im Kopf).'),
          ]),
          if (hasBook) RibbonGroup('Berechnung', [Act(W.run, id: 'run', () => _do(() => _change('run', {})), tip: 'Daten und Formeln in die Mappe übernehmen und alles so rechnen, wie Excel es tut')]),
          if (hasBook)
            RibbonGroup('Programm', [
              Act(W.program, id: 'program', () => go(Place(place.store, Level.program)), on: place.level == Level.program, tip: 'Die Formeln als Python-Projekt auf Polars: wie weit es ohne die Mappe rechnet, zum Mitnehmen und Weiterbauen'),
            ]),
        ]),
        // With a table shown: what is done with it as a whole, as Excel's »Tabellenentwurf«;
        // with a PivotTable, its »PivotTable-Analyse«.
        if (onData && table!['derived'] == null)
          RibbonTab(W.tabTable, [
            RibbonGroup('Eigenschaften', [
              const Words(W.tableName, Tone.soft),
              if (table!['kind'] == 'table' && canChange) Entry('${table!['name']}', (to) => _do(() => _renameTable('${table!['name']}', to)), hint: 'Name', tip: 'Der Name der Tabelle, wie Formeln ihn schreiben') else Words('${table!['name']}', Tone.strong),
            ]),
            RibbonGroup('Tools', [
              if (table!['kind'] == 'table') Act(W.newQuery, id: 'query.new', () => _do(() => _newQuery('${table!['name']}')), tip: 'Eine Abfrage aus dieser Tabelle: Schritt für Schritt filtern, verbinden, umformen, zusammenfassen; sie folgt der Tabelle'),
              if (table!['kind'] == 'table') Act(W.summarizePivot, id: 'derive.from', () => _do(() => _deriveNew('${table!['name']}_Auswertung', {'source': table!['name']})), tip: 'Eine PivotTable aus dieser Tabelle, die ihr folgt'),
              ?there('dedupe'),
            ]),
            RibbonGroup('Ansicht', [Act(W.designView, id: 'design.view', () => _review(() => design = !design), on: design, tip: 'Die Tabelle als Entwurf: je Spalte eine Zeile mit Name, Typ, Formel, Format und Beschreibung')]),
            RibbonGroup('Tabellenformatoptionen', [?there('table.totals'), ?there('table.filters'), ?there('table.banded')]),
            RibbonGroup('Exportieren', [?there('table.to.excel'), ?there('csv.excel'), ?there('csv'), ?there('parquet')]),
          ], context: true, tip: 'Die Tabelle, die gezeigt wird'),
        if (onData && table!['derived'] != null)
          RibbonTab(W.tabPivot, [
            RibbonGroup('PivotTable', [
              const Words(W.tableName, Tone.soft),
              if (canChange) Entry('${table!['name']}', (to) => _do(() => _renameTable('${table!['name']}', to)), hint: 'Name', tip: 'Der Name der PivotTable') else Words('${table!['name']}', Tone.strong),
            ]),
            RibbonGroup('Daten', [?there('pivot.refresh'), ?there('pivot.source')]),
            RibbonGroup('Anzeigen', [?there('fields'), ?there('table.totals')]),
            RibbonGroup('Exportieren', [?there('table.to.excel'), ?there('csv.excel'), ?there('csv')]),
          ], context: true, tip: 'Die PivotTable, die gezeigt wird'),
        RibbonTab(W.tabView, [
          RibbonGroup('Arbeitsmappenansichten', [
            if (place.store != null) Act(W.databaseMap, id: 'database.map', _showMap, on: mapPage, tip: 'Alle Tabellen der Datenbank auf einen Blick: wie sie zusammenhängen und was aus ihnen gemacht ist'),
            Act(W.data, id: 'data', () => go(Place(place.store, Level.data, place.level == Level.model ? place.item : null)), on: place.level == Level.data, tip: hasBook ? 'Die Tabellen der Mappe mit ihren Formeln: hier wird gearbeitet' : 'Die Tabellen'),
            if (hasBook) Act(W.book, id: 'book', () => go(Place(place.store, Level.book)), on: place.level == Level.book, tip: 'Die Blätter, wie Excel sie zeigt, mit den Tabellen darin'),
          ]),
          RibbonGroup('Anzeigen', [
            if (place.level == Level.data) Act(W.card, id: 'card', () => _beside('card'), on: beside == 'card', tip: 'Zeigt neben den Daten, was die gewählte Spalte enthält: ihre häufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert'),
            if (place.level == Level.data && table?['derived'] != null) Act(W.appliedSteps, id: 'query', () => _beside('query'), on: beside == 'query', tip: 'Neben den Daten die Schritte, aus denen die Abfrage oder PivotTable gemacht ist'),
            if (place.level == Level.data) Act(W.inspect, id: 'inspect', () => _beside('inspect'), on: beside == 'inspect', tip: 'Zeigt neben den Daten den Wert der gewählten Zelle mit allen Teilen: Listen und Strukturen lassen sich dort in jeder Tiefe ändern'),
            if (place.level == Level.data) Act(W.history, id: 'history', () => _beside('history'), on: beside == 'history', tip: 'Zeigt neben den Daten die Änderungen bisher: jede lässt sich ansehen, und man kann zu jedem Stand zurück'),
            _legend(),
          ]),
          RibbonGroup('Blattansicht', [at('save.view', W.saveView, shown)]),
        ]),
      ],
      // (On the page »Datei« the ribbon has nothing to offer, as in Excel.)
      filePage ? W.tabFile : ribbonAt,
      _chooseTab,
    ));
  }

  /// The ribbon with the key of each command that has one in its tip (»… (Strg+T)«).
  Ribbon _keyed(Ribbon r) {
    Part keyed(Part p) => switch (p) {
      Act a when keysOf[a.id] != null && !(a.tip ?? '').contains(keysOf[a.id]!) => Act(a.label, a.run, id: a.id, tip: '${a.tip ?? a.label} (${keysOf[a.id]})', on: a.on, link: a.link, href: a.href, note: a.note, tone: a.tone, menu: a.menu, rename: a.rename, share: a.share, drag: a.drag),
      _ => p,
    };
    return Ribbon([for (final t in r.tabs) RibbonTab(t.name, [for (final g in t.groups) RibbonGroup(g.name, [for (final p in g.parts) keyed(p)])], context: t.context, open: t.open, tip: t.tip)], r.at, r.choose);
  }

  /// Takes the data of a file built like the store's into the store, after saying what
  /// that does.
  Future<void> _refresh(String store, String file) async {
    // (The page of taking it in goes to the store first: what it says is that store's.)
    home = false;
    back = then = null;
    if (place.store != store) await _go(Place(store));
    taking = (file: file, how: 'replace', key: const <String>[], values: false);
    await _takingPreview();
  }

  /// What taking the file in as chosen would do (anew: the choice, or the store, changed).
  Future<void> _takingPreview() async {
    final t = taking;
    if (t == null) return;
    try {
      takingSaid = await _api('refresh_preview', {'store': place.store, 'file': t.file, 'how': t.how, 'key': t.key, 'values': t.values});
      takingWhy = null;
    } catch (e) {
      takingSaid = null;
      takingWhy = refusal('$e');
    }
    _changed();
  }

  /// Takes the file in as chosen, as one change.
  Future<void> _takeIn() async {
    final t = taking;
    if (t == null) return;
    final r = await _change('refresh', {'file': t.file, 'how': t.how, 'key': t.key, 'values': t.values}, (r) {
      final told = [for (final x in list(r['tables'])) if (x['after'] != null) '${x['name']}: ${x['before']} → ${x['after']} Zeilen'].join(', ');
      return 'Daten aus ${t.file} übernommen. $told.';
    });
    if (r != null) {
      taking = null;
      takingSaid = null;
      await _show();
    }
  }

  /// The page of taking a file in: how, what it would do by table, take it or not.
  List<Part> _takingPage() {
    final t = taking!;
    final said = takingSaid;
    void choose(({String file, String how, List<String> key, bool values}) to) => _do(() async {
      taking = to;
      await _takingPreview();
    });
    final first = tables.where((x) => x['kind'] == 'table' && x['derived'] == null).firstOrNull;
    final keys = [for (final c in list(first?['columns'])) if (c['logic'] == null) c['name'] as String];
    String gone(Json x) => t.how == 'replace' ? 'entfällt' : 'bleibt';
    return [
      Parts(Lay.bar, [Words('Daten aktualisieren aus ${t.file}', Tone.strong), const Gap(), Act(W.cancel, id: 'cancel.take', () => _do(() async {
        taking = null;
        takingSaid = null;
        _changed();
      }))]),
      Parts(Lay.line, [
        Act(W.replaceAll, id: 'how.replace', () => choose((file: t.file, how: 'replace', key: t.key, values: t.values)), on: t.how == 'replace', tip: 'Die Zeilen der Datei ersetzen die Zeilen hier'),
        Act(W.appendBelow, id: 'how.append', () => choose((file: t.file, how: 'append', key: t.key, values: t.values)), on: t.how == 'append', tip: 'Die Zeilen der Datei kommen unter die Zeilen hier'),
        Act(W.matchRows, id: 'how.upsert', () => choose((file: t.file, how: 'upsert', key: t.key.isEmpty && keys.isNotEmpty ? [keys.first] : t.key, values: t.values)), on: t.how == 'upsert', tip: 'Zeilen, die es hier schon gibt, werden ersetzt, wo sie sind; neue kommen unten dazu; die übrigen bleiben'),
        if (t.how == 'upsert') Pick([for (final k in keys) (k, k)], t.key.firstOrNull, (k) => choose((file: t.file, how: 'upsert', key: [k], values: t.values)), hint: 'erkannt an …'),
        Act(W.alsoValues, id: 'also.values', () => choose((file: t.file, how: t.how, key: t.key, values: !t.values)), on: t.values, tip: 'Auch die Einzelwerte der Datei übernehmen, jeden nach seinem Namen'),
      ]),
      if (takingWhy != null) Parts(Lay.bar, [Words(takingWhy!, Tone.warn)]),
      if (said != null)
        Listing(['Tabelle', 'vorher', 'nachher', 'neu', 'geändert', 'unverändert', 'nur hier', 'leer werdend'], [
          for (final x in list(said['tables']))
            ListRow([
              Words('${x['name']}', Tone.strong),
              if (x['found'] != true) ...[const Words('nicht in der Datei: bleibt, wie sie ist'), for (var k = 0; k < 6; k++) const Words('')]
              else if (x['cells'] == true) ...[Words(list(x['changed']).isEmpty ? 'Einzelwerte: unverändert' : 'Einzelwerte: ${(x['changed'] as List).join(', ')}'), for (var k = 0; k < 6; k++) const Words('')]
              else if (x['missing'] != null) ...[Words('der Datei fehlt ${(x['missing'] as List).join(', ')}', Tone.warn), for (var k = 0; k < 6; k++) const Words('')]
              else ...[
                Words('${x['before']}'),
                Words('${x['after']}'),
                Words('${x['new']}'),
                Words('${x['changed']}'),
                Words('${x['same']}'),
                Words('${x['here']} (${gone(x)})'),
                Words([for (final l in list(x['lost'])) '${l['column']}: ${l['empty']}'].join(', ')),
              ],
            ]),
        ]),
      Parts(Lay.bar, [
        const Words('Formeln, Namen und alles andere, was hier geändert wurde, bleiben; »Rückgängig« holt den Stand von jetzt wieder.', Tone.hint),
        const Gap(),
        Act(W.takeIn, id: 'take.in', said == null ? null : () => _do(_takeIn)),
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
        ..._seenOf(store),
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
    final region = hasBook && !_analysis(name);
    to = region ? to.trim() : _tableName(to);
    if (to.isEmpty || to == name) return;
    final r = await _change(region ? 'rename' : 'rename_table', {'region': name, region ? 'name' : 'to': to}, (_) => 'Tabelle $name heißt jetzt $to.');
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
              Act(W.rename, id: 'rename', () => _do(() async {
                final to = await host.ask('Neuer Name der Tabelle $name:', initial: name);
                if (to != null) await _renameTable(name, to);
              })),
            if (t['kind'] == 'table' || t['kind'] == 'derived')
              Act(W.deriveFrom, id: 'derive.from', () => _do(() => _deriveNew('${name}_Auswertung', {'source': name})), tip: 'Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert'),
            if (real)
              Act(W.delete, id: 'delete', () => _do(() async {
                if (!await host.confirm('Die Tabelle $name löschen?')) return;
                if (place.item != name) await _go(Place(place.store, place.level, name));
                if (!await _freeHere()) return;
                final r = await _change('drop_table', {'region': name}, (_) => 'Tabelle $name gelöscht.');
                if (r != null) await _go(Place(place.store, place.level));
              })),
          ],
        );
      }(),
    Act('+', () => _do(() async {
      if (await _free()) await _newTable(place.store!, initial: _freshTable());
    }), id: 'new.table', tip: 'Neue Tabelle'),
  ];

  /// Writes what the server exports and hands it to the person.
  Future<void> _export(Json args, String Function(Json) done) async {
    final r = await _api('export', {'store': place.store, ...args});
    say(done(r));
    host.deliver(r);
  }

  /// Where an Excel file has values for formulas: said, the first few.
  String _asValues(List<Json> values) {
    if (values.isEmpty) return '';
    String why(Object? w) => switch ('$w') {
      final t when t.startsWith('a table made from others') => 'Auswertung',
      'an expression of Polars' => 'Polars-Ausdruck',
      'rows with formulas or values of their own' => 'Zeilen mit eigener Formel',
      'the rows of a view' => 'Zeilen einer Ansicht',
      _ => 'Formel, die Excel so nicht hat',
    };
    final shown = [for (final v in values.take(4)) '${v['table']}${v['column'] == '*' ? '' : '[${v['column']}]'} (${why(v['why'])})'];
    return ' Als Werte statt als Formel: ${shown.join(', ')}${values.length > 4 ? ' und ${values.length - 4} weitere' : ''}.';
  }

  /// The workbook with the data of now as an Excel file, under a name the person
  /// chooses: never the file it was opened from, which stays as it was.
  Future<void> _toExcel() async {
    final file = place.store!.split(RegExp(r'[/\\]')).last.replaceFirst(RegExp(r'\.store$'), '');
    final stem = file.replaceFirst(RegExp(r'\.(xlsx|xlsm|xls)$', caseSensitive: false), '');
    final name = (await host.ask('Als Excel-Datei speichern unter:', initial: '$stem (bearbeitet).xlsx'))?.trim();
    if (name == null || name.isEmpty) return;
    if (name.toLowerCase() == file.toLowerCase()) {
      say('Die Datei $file bleibt, wie sie war: bitte einen anderen Namen wählen.', error: true);
      return;
    }
    final r = await _api('export', {'store': place.store, 'path': name.toLowerCase().endsWith('.xlsx') ? name : '$name.xlsx'});
    final analyses = r['analyses'] as Map?;
    say('Als Excel-Datei gespeichert: ${r['file']}${r['run'] != null ? ' (vorher gerechnet)' : ''}.${analyses == null ? '' : ' Die Auswertungen stehen in ${analyses['file']}.'}${_asValues([...list(r['values']), ...list(analyses?['values'])])}');
    host.deliver(r);
    if (analyses != null) host.deliver(analyses.cast());
    written = ('${r['file']}', r, DateTime.now());
    await _show();
  }

  List<Part> _side() {
    final Map<Object?, Object?> views = place.level == Level.data ? ((info!['views'] as Map?) ?? const {}) : const {};
    return [
      if (beside == 'card' && back == null) ..._cardSide(),
      if (beside == 'history') ..._historySide(),
      if (beside == 'inspect') ..._inspectSide(),
      if (beside == 'query') ..._querySide(),
      if (beside == 'relations') ..._relationsSide(),
      if (beside == 'legend') ..._legendSide(),
      if (views.isNotEmpty) const Words('Ansichten', Tone.heading),
      for (final v in views.entries) Act('${v.key}', () => _do(() => _useView((v.value as Map).cast())), link: true, note: '${(v.value as Map)['region']}'),
    ];
  }

  /// The sheets of the workbook, as tabs at its foot.
  List<Act> _sheetTabs() => [
    for (final s in sheets) _to(s['name'] as String, Place(place.store, Level.book, s['name'] as String), tip: '${s['rows']} Zeilen × ${s['cols']} Spalten', on: s['name'] == place.item),
  ];

  /// Opens a file of the workspace.
  Future<void> _open(String name) async {
    final r = await _api('open', {'file': name});
    await _api('run', {'store': r['store']});
    home = false;
    await _go(Place(r['store'] as String));
    // (What became of the workbook stands above its data: see `_arrival`.)
    _keep('closed', r['store'] as String, false);
    if (hasBook) say('$name ist geöffnet.');
  }

  /// Puts a file into the workspace and opens it. One of the same name that is there already
  /// is replaced only if the person says so; else the new one gets a name of its own.
  Future<void> _add(String name, List<int> bytes) async {
    final files = {for (final f in list((ws = await _api('workspace'))['files'])) '${f['name']}'.toLowerCase()};
    var as = name;
    final there = files.contains(name.toLowerCase());
    if (!there || !await backend.holds(name, bytes)) {
      if (there) {
        final dot = name.lastIndexOf('.'), stem = dot < 0 ? name : name.substring(0, dot), end = dot < 0 ? '' : name.substring(dot);
        for (var k = 2; files.contains(as.toLowerCase()); k++) {
          as = '$stem ($k)$end';
        }
        if (await host.confirm('Hier gibt es schon eine Datei $name. Soll die neue sie ersetzen? Die Daten daraus werden dann neu gelesen. (Abbrechen: Die neue kommt als $as dazu.)')) as = name;
      }
      await backend.upload!(as, bytes);
    }
    await _open(as);
  }

  /// The start: the Excel files of the workspace, to open or to add.
  List<Part> _startPage() {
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
    final stores = {for (final s in list(ws!['stores'])) s['name'] as String: s};
    final files = list(ws!['files']);
    // (Data that came from no file of the folder: pasted, or made here.)
    final own = stores.keys.where((s) => !files.any((f) => f['store'] == s)).toList();
    bool isData(String name) => RegExp(r'\.(parquet|csv|tsv)$').hasMatch(name.toLowerCase());
    return [
      Parts(Lay.page, [
        Landing(
          'Hier beginnen: Zellen in Excel kopieren und hier einfügen (Strg/⌘ V)${upload == null ? '' : ', oder eine Datei hierher ziehen (Excel oder CSV)'}. Daraus wird sofort eine Tabelle.',
          paste: (text) => _do(() => paste(text)),
          file: upload == null
              ? null
              : (name, bytes) => _do(() => _add(name, bytes)),
        ),
        // The first start: what this is, in three sentences, and something to try it on.
        if (files.isEmpty && stores.isEmpty && upload != null) ...[
          const Words('Willkommen', Tone.title),
          const Words('Hier arbeiten Sie mit den Tabellen Ihrer Excel-Mappen wie in Excel: Werte ändern, filtern, auswerten. Die Formeln rechnen mit, und was Excel rechnen würde, steht daneben. Die Mappe selbst bleibt unverändert, bis Sie sie als Excel-Datei speichern.'),
          Act(W.sample, id: 'sample', () => _do(() async {
            final r = await _api('sample');
            await _open('${r['file']}');
          }), tip: 'Eine kleine Mappe mit Umsätzen und Formeln, zum Ausprobieren'),
        ],
        const Words('In drei Schritten zur Datenbank', Tone.title),
        const Parts(Lay.lines, [
          Words('① Mappe öffnen: eine Datei hier unten, die Beispielmappe, oder Zellen aus Excel einfügen.'),
          Words('② Tabellen bestätigen: Die App zeigt, welche Tabellen sie in der Mappe gefunden hat; ein Klick übernimmt sie.'),
          Words('③ Auswerten: Einfügen › PivotTable fasst eine Tabelle zusammen; ein Diagramm dazu unter Einfügen › Diagramme.'),
        ]),
        const Words('Im Ordner', Tone.title),
        const Words('Eine Mappe wird beim Öffnen gelesen: Ihre Tabellen und Formeln stehen dann hier zum Arbeiten. Die Datei selbst bleibt, wie sie ist; »Als Excel-Datei speichern …« schreibt eine neue mit den Daten von dann.'),
        if (upload == null && files.isEmpty) const Words('Hier gibt es keinen Ordner: Mappen öffnet der Agent im Gespräch und zeigt sie dann hier.', Tone.hint),
        // One list of all there is, each with where it stands.
        Listing(const [], [
          for (final f in files)
            () {
              final name = f['name'] as String, store = f['store'] as String?;
              final book = stores[store]?['workbook'] == true;
              return ListRow([
                if (store != null) _to(name, Place(store), tip: 'Weiterarbeiten, wo man war') else Words(name),
                Words(store == null ? 'noch nicht geöffnet' : book || isData(name) ? 'geöffnet' : 'geöffnet, arbeitet ohne die Mappe', Tone.soft, store == null || book || isData(name) ? null : 'Die Mappe wurde abgelöst: Die Daten mit ihren Formeln sind das Dokument'),
                if (store == null || name.toLowerCase().endsWith('.parquet')) const Words('') else Act(W.refresh, id: 'refresh', () => _do(() => _refresh(store, name)), tip: 'Die Datei hat neue Zahlen: Ihre Zeilen kommen in die Tabellen hier. Formeln, Namen und alles, was hier geändert wurde, bleiben'),
                Act(store == null ? W.open : W.reopen, id: store == null ? 'open' : 'reopen', () => _do(() async {
                  if (store == null || await host.confirm('$name neu einlesen? Was hier seit dem Öffnen geändert wurde, wird durch den Inhalt der Datei ersetzt.')) await _open(name);
                }), tip: store == null ? null : 'Die Datei noch einmal lesen; was hier geändert wurde, wird ersetzt'),
              ]);
            }(),
          for (final s in own) ListRow([_to(s, Place(s)), const Words('nur Daten, ohne Mappe', Tone.soft), const Words(''), const Words('')]),
        ]),
        if (upload != null)
          Act(W.addBook, id: 'add.book', tip: 'Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei', () => _do(() async {
            final file = await host.pickWorkbook();
            if (file == null) return;
            await _add(file.$1, file.$2);
          })),
        if (backend.openFolder case final open?)
          Act(W.openFolder, id: 'open.folder', () => _do(() async {
            if (await open()) {
              say('In diesem Ordner wird jetzt gearbeitet: Was sich ändert, wird dort gespeichert.');
              await _show();
            }
          }), tip: 'In einem Ordner dieses Rechners arbeiten: Mappen, Parquet- und CSV-Dateien darin öffnen, Änderungen werden dort gespeichert'),
        Act(W.newSet, id: 'new.set', () => _do(() async {
          final name = await host.ask('Name der neuen Tabelle:');
          if (name == null || name.trim().isEmpty) return;
          if (await _newTable(name.trim())) {
            home = false;
            await _go(Place(name.trim()));
          }
        }), tip: 'Tabellen mit Formeln, ohne Excel-Mappe'),
      ]),
    ];
  }
}
