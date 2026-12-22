part of 'app.dart';

/// Something that can be done now, by its name, with a few words that say what it is.
typedef Command = (String label, String note, void Function() run);

/// What helps while working on a table: commands by name, what a formula being typed
/// would give, what a column holds, and the changes so far to look at.
extension Assist on App {
  // ---- Commands -----------------------------------------------------------------------

  /// What can be done now and fits what was typed: what the screen offers (its buttons,
  /// the menus of the columns, the tables), and what the words themselves say (`filter
  /// menge > 2`, `suche nord`, `betrag = menge*preis`).
  List<Command> commands(String text) {
    final typed = text.trim();
    final said = <Command>[];
    final t = place.level == Level.data && back == null ? table : null;
    final names = [for (final c in list(t?['columns'])) c['name'] as String];
    String? column(String word) => names.where((n) => n.toLowerCase() == word.trim().toLowerCase()).firstOrNull;
    if (t != null && t['kind'] != 'cells') {
      final f = RegExp(r'^(?:filter\w*|nur)\s+(.+?)\s*(<=|>=|!=|=|<|>|enthält)\s*(.+)$', caseSensitive: false).firstMatch(typed);
      if (f != null) {
        if (column(f[1]!) case final String c) {
          said.add(('Filtern: $c ${f[2]} ${f[3]}', 'Zeilen', () => _review(() => view.filter[c] = f[2] == 'enthält' ? f[3]! : '${f[2]} ${f[3]}')));
        }
      }
      final s = RegExp(r'^such\w*\s+(.+)$', caseSensitive: false).firstMatch(typed);
      if (s != null) said.add(('Suchen: ${s[1]}', 'Zeilen', () => _review(() => view.search = s[1]!)));
      final eq = RegExp(r'^([\p{L}_][\p{L}\p{N}_]*)\s*=\s*(.+)$', unicode: true).firstMatch(typed);
      if (eq != null) {
        final c = column(eq[1]!);
        said.add(
          c == null
              ? ('Neue Spalte: ${eq[1]} = ${eq[2]}', 'berechnet', () => _do(() => _addColumn(typed)))
              : ('Formel für $c: = ${eq[2]}', 'Spalte', () => _do(() => _setLogic(place.item!, c, eq[2]!))),
        );
      }
    }

    final all = <Command>[];
    void take(String before, Act a, String note) {
      if (a.label.isEmpty || a.label == '+') return;
      final label = '$before${a.label}';
      if (a.run != null) all.add((label, note, a.run!));
      // (What »Mappe« holds is named as it is.)
      for (final m in a.menu) {
        take(a.id == 'book' ? before : '$label › ', m, note);
      }
    }

    void walk(Iterable<Part> parts, String note) {
      for (final p in parts) {
        if (p is Act) take('', p, note);
        if (p is Parts) walk(p.kids, p.lay == Lay.tabs ? 'Ebene' : note);
        if (p is DataGrid && p.menu != null) {
          for (final (k, c) in p.cols.indexed) {
            for (final a in c.fresh ? const <Act>[] : p.menu!(-1, k)) {
              take('${c.name} › ', a, 'Spalte');
            }
          }
        }
      }
    }

    final s = screen;
    walk(s.main, kindOf(t?['kind'] ?? 'table'));
    walk(s.head, '');
    for (final t in s.ribbon?.tabs ?? const <RibbonTab>[]) {
      for (final g in t.groups) {
        walk(g.parts, t.name);
      }
    }
    for (final a in s.foot) {
      if (a.run != null && a.label != '+' && !a.on) all.add(('Gehe zu ${a.label}', a.note ?? 'Blatt', a.run!));
    }

    // Every word typed begins a word of the name (or nearly: »sortiere« finds »sortieren«).
    final tokens = typed.toLowerCase().split(RegExp(r'[^\p{L}\p{N}]+', unicode: true)).where((w) => w.isNotEmpty).toList();
    int? fits(String label) {
      // (A command named just as typed comes first.)
      if (label.toLowerCase() == typed.trim().toLowerCase()) return -1;
      final words = label.toLowerCase().split(RegExp(r'[^\p{L}\p{N}]+', unicode: true)).where((w) => w.isNotEmpty).toList();
      var score = 0;
      for (final token in tokens) {
        final stem = token.length >= 5 ? token.substring(0, token.length - 1) : token;
        final at = words.indexWhere((w) => w.startsWith(token)), near = words.indexWhere((w) => w.startsWith(stem));
        if (at < 0 && near < 0) return null;
        score += at >= 0 ? at : near + 1;
      }
      return score;
    }

    final found = [
      for (final c in all)
        if (fits(c.$1) case final int score) (score, c),
    ];
    // (The order they stand in on the screen, among those that fit equally well.)
    final ranked = [for (final (k, f) in found.indexed) (f.$1, k, f.$2)]..sort((a, b) => a.$1 != b.$1 ? a.$1.compareTo(b.$1) : a.$2.compareTo(b.$2));
    return [...said, for (final r in ranked) r.$3].take(10).toList();
  }

  /// The field that takes commands: what fits is proposed while typing, Enter does the
  /// first of it.
  Entry _commandField() => Entry(
    '',
    (text) {
      if (text.trim().isEmpty) return;
      final c = _offered.where((c) => c.$1 == text).firstOrNull ?? commands(text).firstOrNull;
      c == null ? say('Dazu gibt es hier nichts: »$text«.', error: true) : c.$3();
    },
    hint: 'Befehl … (Strg/⌘ K)',
    tip: 'Tippen, was geschehen soll: »sortieren menge«, »filter region = nord«, »gruppieren region«, »betrag = menge*preis«, »suche müller«, der Name einer Tabelle, eines Knopfs …',
    enterOnly: true,
    go: true,
    key: 'k',
    suggest: (text, _) {
      _offered = commands(text);
      return _offered.isEmpty ? null : Proposal(0, [for (final c in _offered) (c.$1, c.$2)]);
    },
  );

  // ---- A formula being typed -----------------------------------------------------------

  /// Whether a text is a formula (and not a value).
  static bool isFormula(String text) => text.trimLeft().startsWith('=') || RegExp(r'^\(?pl\.').hasMatch(text.trimLeft());

  /// The formula line says what stands in it: a formula that is not the column's yet is
  /// tried, and what it would give is shown.
  void _typing(String name, String text, int cursor, String stored) {
    final was = draft;
    if (!isFormula(text) || text.trim() == stored.trim()) {
      if (was == null) return;
      _trying?.cancel();
      draft = seen = null;
      return _changed();
    }
    draft = (item: place.item!, name: name, text: text, cursor: cursor);
    if (was?.text == text) return;
    _try();
    _changed();
  }

  /// Asks, a moment after the last key, what the formula being typed would give.
  void _try() {
    _trying?.cancel();
    _trying = Timer(const Duration(milliseconds: 250), () async {
      final d = draft;
      if (d == null) return;
      final asked = index.take(App.pageRows).toList();
      ({String text, Map<int, dynamic>? values, String? why}) got;
      try {
        final r = await backend.call('preview', {'store': place.store, 'region': d.item, 'name': d.name, 'logic': en(d.text.trim().replaceFirst(RegExp(r'^='), '').trim()), 'rows': asked});
        final values = r['values'] as List?;
        got = (text: d.text, values: values == null ? null : {for (final (k, v) in values.indexed) asked.elementAtOrNull(k) ?? k: v}, why: null);
      } catch (e) {
        got = (text: d.text, values: null, why: '$e');
      }
      // (Only if this is still what is typed.)
      if (draft?.text != d.text) return;
      seen = got;
      _changed();
    });
  }

  /// A column as a formula names it: by its name where that is one word, in brackets
  /// else (and with a workbook), as a Polars column in a Polars expression.
  String _named(String column, String formula) {
    if (RegExp(r'^=?\s*\(?pl\.').hasMatch(formula.trimLeft())) return 'pl.col("$column")';
    return byNames && RegExp(r'^[A-Za-z_][A-Za-z0-9_]*$').hasMatch(column) && !RegExp(r'^[A-Za-z]{1,3}\d+$').hasMatch(column) ? column : '[@[$column]]';
  }

  /// Writes a column into the formula being typed, where the cursor is.
  void _insert(String column) {
    final d = draft!;
    final at = d.cursor.clamp(0, d.text.length);
    final word = _named(column, d.text);
    final text = d.text.substring(0, at) + word + d.text.substring(at);
    draft = (item: d.item, name: d.name, text: text, cursor: at + word.length);
    _put = (text: text, cursor: at + word.length, n: ++_puts);
    _try();
    _changed();
  }

  /// Lets go of the formula being typed: the line shows what the column has.
  void _drop(String stored) {
    _trying?.cancel();
    draft = seen = null;
    _put = (text: stored, cursor: stored.length, n: ++_puts);
    _changed();
  }

  /// The columns a formula names, each with a colour of its own: in the order they
  /// stand in it.
  Map<String, int> _tints(String? formula, Iterable<String> columns) {
    if (formula == null) return const {};
    final found = <(int, String)>[];
    for (final c in columns) {
      final at = RegExp('(?<![\\p{L}\\p{N}_])${RegExp.escape(c)}(?![\\p{L}\\p{N}_])', unicode: true).firstMatch(formula)?.start;
      if (at != null) found.add((at, c));
    }
    found.sort((a, b) => a.$1.compareTo(b.$1));
    return {for (final (k, f) in found.indexed) f.$2: k % tints};
  }

  /// In the formula line while a formula is typed (in the place of what the line says
  /// of a formula that is taken, so that nothing on the screen moves): what it would
  /// give in the first rows, or what is wrong with it; take it, or let it go.
  List<Part> _preview(String stored) {
    final d = draft!, s = seen?.text == d.text ? seen : null;
    final values = s?.values?.values.take(6).map(shown).toList();
    const tip = 'Was die Formel ergäbe: Die Spalte zeigt es schon, übernommen ist es noch nicht. Ein Klick auf einen Spaltenkopf schreibt die Spalte in die Formel.';
    return [
      const Words('Vorschau', Tone.hint, tip),
      if (s == null)
        const Words('…', Tone.hint)
      else if (s.why != null)
        // (Beside the field there is room for the first sentence; the rest on pointing at it.)
        Words('So nicht: ${brief(plainly(s.why!))}', Tone.warn, plainly(s.why!))
      else if (values == null)
        const Words('liest sich; die Werte rechnet die Mappe', Tone.hint, 'Mit ihrer Mappe rechnet die Mappe: Die Werte stehen da, wenn die Formel übernommen ist.')
      else
        Words(values.isEmpty ? 'keine Zeilen' : '${values.join(' · ')}${s.values!.length > 6 ? ' …' : ''}', Tone.mono, tip),
      Act(W.take, id: 'take', s?.why != null ? null : () => _do(() => _setLogic(d.item, d.name, d.text)), tip: 'Enter'),
      Act(W.discard, id: 'discard', () => _drop(stored), tip: 'Esc'),
    ];
  }

  // ---- What a column holds -------------------------------------------------------------

  /// Shows or hides something beside the data.
  void _beside(String what) => _do(() async {
    beside = beside == what ? null : what;
    if (back != null && beside != 'history') back = then = null;
    await _loadCard();
    _changed();
  });

  /// Reads what the picked column holds in the rows shown (not counting its own filter:
  /// its values stay to choose from).
  Future<void> _loadCard() async {
    await _loadInspect();
    await _loadQuery();
    await _loadRelations();
    final name = pickedName, t = table;
    if (beside != 'card' || name == null || t == null || t['kind'] == 'cells' || !list(t['columns']).any((c) => c['name'] == name)) {
      card = null;
      return;
    }
    final others = RowView.of(view.saved)..filter.remove(name);
    try {
      if (card?['column'] != name) cardSearch = '';
      card = await backend.call('profile', {'store': place.store, 'region': place.item, 'column': name, 'view': others.spec, 'most': 50, if (cardSearch.trim().isNotEmpty) 'search': cardSearch.trim()});
    } catch (_) {
      card = null;
    }
  }

  List<Part> _cardSide() {
    final c = card, name = pickedName;
    if (c == null || name == null || c['column'] != name) {
      return const [Words('Spalte', Tone.heading), Words('Eine Spalte anklicken: hier steht, was sie enthält. Ein Klick auf einen Wert zeigt nur seine Zeilen.', Tone.hint)];
    }
    final now = (view.filter[name] ?? '').trim();
    // The values ticked: those of `= a; b`, or the one of `= a` (`leer`: the rows without one).
    final ticked = oneOf(now) ?? (now.toLowerCase() == 'leer' ? [null] : now.startsWith('=') && !now.startsWith('==') ? [now.substring(1).trim()] : null);
    /// A value to tick (`key`, as a filter writes it; null: the rows without one), or a range
    /// of numbers (`filter`), which stands for itself.
    Act value(String label, String? key, num n, num most, {String? filter}) {
      final single = filter == null;
      final on = single ? (ticked?.contains(key) ?? false) : now == filter;
      return Act(
        label,
        () => _review(() {
          if (!single) {
            now == filter ? view.filter.remove(name) : view.filter[name] = filter;
            return;
          }
          final next = [...?ticked];
          on ? next.remove(key) : next.add(key);
          next.isEmpty ? view.filter.remove(name) : view.filter[name] = oneOfText(next);
        }),
        link: true,
        note: '$n',
        share: most == 0 ? 0 : n / most,
        on: on,
        tip: on ? 'Abwählen' : 'Dazunehmen: auch diese Zeilen zeigen',
      );
    }
    final top = list(c['top']), bins = list(c['bins']);
    final most = [...top, ...bins].fold<num>(0, (m, x) => (x['n'] as num) > m ? x['n'] as num : m);
    final empty = c['empty'] as int, distinct = c['distinct'] as int;
    final column = list(table?['columns']).where((x) => x['name'] == name).firstOrNull;
    final type = column?['polars'] ?? column?['dtype'];
    // The values of an enum stand in its order, also those no row has.
    if (choicesOf(type) case final choices?) {
      final had = {for (final v in top) '${v['value']}': v['n']};
      top
        ..clear()
        ..addAll([for (final v in choices) {'value': v, 'n': had[v] ?? 0}]);
    }
    // Searched among the values: those that hold what is typed.
    final q = cardSearch.trim().toLowerCase();
    if (q.isNotEmpty && choicesOf(type) != null) top.retainWhere((v) => '${v['value']}'.toLowerCase().contains(q));
    final shownTop = q.isEmpty ? top.take(12).toList() : top;
    return [
      Words(name, Tone.heading),
      if (typeWords(type).isNotEmpty) Words(typeWords(type), Tone.soft),
      if (top.length > 6 || q.isNotEmpty) Entry(cardSearch, (text) => _review(() => cardSearch = text), hint: 'Werte suchen …'),
      if (ticked != null) Act(W.allValues, id: 'all.values', () => _review(() => view.filter.remove(name)), tip: 'Alle Werte zeigen'),
      Words('${c['count']} Werte · $distinct verschiedene${empty == 0 ? '' : ' · $empty leer'}', Tone.soft),
      if (c['kind'] == 'number' && c['min'] != null) Words('von ${shown(c['min'])} bis ${shown(c['max'])} · Mittel ${shown(c['mean'])}', Tone.soft),
      for (final v in shownTop) value(c['kind'] == 'number' ? shown(num.tryParse('${v['value']}') ?? v['value']) : shownAs(v['value'], type), switch (num.tryParse('${v['value']}')) { final n? when c['kind'] == 'number' => germanNumber(n), _ => filterText('${v['value']}') }, v['n'] as num, most),
      for (final (k, b) in bins.indexed) value('${shown(b['from'])} – ${shown(b['to'])}', null, b['n'] as num, most, filter: '>= ${germanNumber(b['from'] as num)} und ${k == bins.length - 1 ? '<=' : '<'} ${germanNumber(b['to'] as num)}'),
      if (bins.isEmpty && q.isEmpty && distinct > shownTop.where((v) => v['n'] != 0).length) Words('… und ${distinct - shownTop.where((v) => v['n'] != 0).length} weitere (suchen)', Tone.soft),
      if (empty > 0) value('leer', null, empty, most),
      if (now.isNotEmpty) Act(W.unfilter, id: 'unfilter', () => _review(() => view.filter.remove(name))),
    ];
  }

  // ---- The changes so far ---------------------------------------------------------------

  /// Looks at one of the last changes (1: the last; null: at the data as it is), in one
  /// of the tables it touched.
  Future<void> _look(int? k, [String? region]) async {
    back = k;
    then = null;
    if (k != null) {
      try {
        then = await _api('step', {'store': place.store, 'back': k, 'region': region ?? place.item});
      } catch (e) {
        say('$e', error: true);
        back = null;
      }
    }
    _changed();
  }

  /// The changes so far, the last first; above it what was taken back. A press on one
  /// shows what it did.
  List<Part> _historySide() {
    final undo = (info?['undo'] as List?) ?? const [], redo = (info?['redo'] as List?) ?? const [], steps = list(info?['steps']);
    String who(int k) => [if (steps.elementAtOrNull(k) case final s?) ...['${s['by'] ?? ''}', App.when(s['at'])]].where((t) => t.isNotEmpty).join(', ');
    final kept = (info?['kept'] as num?) ?? 0;
    final versions = list(info?['versions']), journal = list(info?['journal']);
    String done(Json j) => switch (j['kind']) {
      'undo' => 'Zurückgenommen: ${App.named(j['what'])}',
      'redo' => 'Wiederholt: ${App.named(j['what'])}',
      'restore' => 'Version »${'${j['what']}'.replaceFirst('version ', '')}« wiederhergestellt',
      'outside' => 'Dateien von außen übernommen',
      _ => App.named(j['what']),
    };
    return [
      const Words('Verlauf', Tone.heading),
      if (kept > 0) Words('belegt ${megabytes(kept)}${info?['copies'] == true ? ' (jeder Stand eine ganze Kopie: dieses Laufwerk kann Dateien nicht teilen)' : ''}', Tone.soft),
      if (undo.isEmpty && redo.isEmpty) const Words('Noch nichts geändert. Jede Änderung steht hier und lässt sich ansehen und zurücknehmen.', Tone.hint),
      for (final (k, r) in redo.indexed.toList().reversed)
        Act(
          '↷ ${App.named(r)}',
          () => _do(() => _change('redo', {'steps': k + 1}, (_) => k == 0 ? 'Wiederholt: ${App.named(r)}' : '${k + 1} Schritte wiederholt.')),
          id: 'redo.to',
          link: true,
          tone: Tone.soft,
          tip: 'Zurückgenommen. Klick: bis hierher wiederholen',
        ),
      if (undo.isNotEmpty || redo.isNotEmpty) Act(W.stateNow, id: 'state.now', back == null ? null : () => _do(() => _look(null)), link: true, on: back == null),
      for (final (k, u) in undo.indexed)
        Act(App.named(u), () => _do(() => _look(k + 1)), link: true, on: back == k + 1, note: ['${undo.length - k}', who(k)].where((t) => t.isNotEmpty).join(' · '), tip: 'Zeigt den Stand nach diesem Schritt und was er geändert hat'),
      // Versions kept under a name: they stay when old steps go.
      const Words('Versionen', Tone.heading),
      Act(W.saveVersion, id: 'save.version', () => _do(() async {
        final name = await host.ask('Name der Version (z. B. »Monatsende«): Sie bleibt, auch wenn alte Schritte gehen.');
        if (name == null || name.trim().isEmpty) return;
        await _api('mark', {'store': place.store, 'name': name.trim(), 'by': ?me});
        say('Version »${name.trim()}« gespeichert.');
        await _show();
      }), tip: 'Den Stand von jetzt unter einem Namen behalten'),
      for (final v in versions)
        Act('${v['name']}', () => _do(() async {
          if (!await host.confirm('Version »${v['name']}« wiederherstellen? Die Daten sind danach wie zu dieser Version; »Rückgängig« nimmt das zurück.')) return;
          await _change('restore', {'name': v['name']}, (_) => 'Version »${v['name']}« wiederhergestellt.');
        }), id: 'restore', link: true, note: [if ('${v['by']}'.isNotEmpty) '${v['by']}', App.when(v['at'])].join(', '), tip: 'Diese Version wiederherstellen'),
      // All that was done, also what was taken back, with who did it.
      if (journal.isNotEmpty) const Words('Alle Änderungen', Tone.heading),
      for (final j in journal) Words(done(j), Tone.plain, [if ('${j['by']}'.isNotEmpty) '${j['by']}', App.when(j['at'])].join(', ')),
    ];
  }

  /// What a change did to a table, in words.
  static String did(Json c) {
    if (c['new'] == true) return 'neu';
    if (c['gone'] == true) return 'gelöscht';
    final added = (c['added'] as List?) ?? const [], removed = (c['removed'] as List?) ?? const [];
    final more = ((c['after'] as num?) ?? 0) - ((c['before'] as num?) ?? 0), cells = (c['count'] as num?) ?? 0;
    return [
      if (added.isNotEmpty) '${added.length == 1 ? 'Spalte' : 'Spalten'} ${added.join(', ')} neu',
      if (removed.isNotEmpty) '${removed.length == 1 ? 'Spalte' : 'Spalten'} ${removed.join(', ')} weg',
      if (more != 0) '${counted(more.abs(), 'Zeile', 'Zeilen')} ${more > 0 ? 'mehr' : 'weniger'}',
      if (cells > 0) '$cells ${cells == 1 ? 'Zelle' : 'Zellen'} anders',
    ].join(', ');
  }

  /// The data as it was after a change, with what the change did: to look at, and to
  /// go back to.
  List<Part> _thenPage() {
    final t = then!, k = back!;
    final undo = (info?['undo'] as List?) ?? const [];
    final region = t['region'] as String?;
    final Json rows = (t['rows'] as Map?)?.cast() ?? {};
    final loaded = list(rows['rows']), numbers = ((rows['index'] as List?) ?? const []).cast<int>();
    final changes = list(t['tables']);
    final mine = changes.where((c) => c['name'] == region).firstOrNull;
    final was = {for (final c in list(mine?['cells'])) (c['row'] as int, c['column'] as String): c['was']};
    final columns = t['kind'] == 'cells' ? const ['name', 'cell', 'value'] : [for (final c in list(t['columns'])) c['name'] as String];
    final total = (rows['total'] as int?) ?? 0;
    Future<void> undoTo(int steps) async {
      await _change('undo', {'steps': steps}, (_) => steps == 1 ? 'Zurückgenommen: ${App.named(undo.first)}' : '$steps Schritte zurückgenommen (»Wiederholen« holt sie wieder).');
    }

    return [
      Parts(Lay.bar, [
        Words('Stand nach: ${App.named(undo.elementAtOrNull(k - 1))}', Tone.strong),
        Words('Schritt ${undo.length - k + 1} von ${undo.length} · nur zum Ansehen', Tone.soft),
        const Gap(),
        Act(
          W.backHere,
          id: 'back.here',
          k == 1 ? null : () => _do(() => undoTo(k - 1)),
          tip: k == 1 ? 'Das ist der Stand von jetzt' : 'Nimmt zurück, was danach kam: ${k - 1} ${k == 2 ? 'Schritt' : 'Schritte'} (»Wiederholen« holt sie wieder)',
        ),
        Act(W.alsoThis, id: 'also.this', () => _do(() => undoTo(k)), tip: 'Zurück zum Stand vor diesem Schritt'),
        Act(W.now, id: 'now', () => _do(() => _look(null))),
      ]),
      Parts(Lay.bar, [
        const Words('Geändert:', Tone.soft),
        if (changes.isEmpty) const Words('nichts an den Werten der Tabellen', Tone.soft),
        for (final c in changes)
          if (c['gone'] == true) Words('${c['name']}: gelöscht', Tone.soft) else Act('${c['name']}: ${did(c)}', () => _do(() => _look(k, c['name'] as String)), on: c['name'] == region),
        if (was.isNotEmpty) const Words('Hinterlegt sind die Zellen, die der Schritt geändert hat; der Wert davor steht im Hinweis der Zelle.', Tone.hint),
      ]),
      if (region == null)
        const Parts(Lay.page, [Words('Nach diesem Schritt gab es keine Tabelle.')])
      else
        DataGrid(
          cols: [for (final name in columns) Col(name, type: t['kind'] == 'cells' ? '' : typeShown(list(t['columns']).where((c) => c['name'] == name).firstOrNull?['dtype']), sort: (_) {})],
          rows: loaded.length,
          head: (r) => RowHead('${(numbers.elementAtOrNull(r) ?? r) + 1}'),
          cell: (r, c) {
            final value = loaded[r][columns[c]], at = (numbers.elementAtOrNull(r) ?? r, columns[c]);
            return Cell(shownAs(value, list(t['columns']).where((x) => x['name'] == columns[c]).firstOrNull?['dtype']), number: value is num, ground: was.containsKey(at) ? Ground.own : Ground.plain, tip: was.containsKey(at) ? 'vorher: ${was[at] ?? 'leer'}' : null);
          },
          foot: [for (final _ in columns) const Cell('')],
          more: total > loaded.length ? Act('Die ersten ${loaded.length} von $total Zeilen', null) : null,
        ),
    ];
  }
}

/// The name of the button that holds what is needed less often.
