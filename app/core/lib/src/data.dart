part of 'app.dart';

/// The data level: the rows of a table, to filter, sort, change and export.
extension _Data on App {
  /// Reads the first rows of the view anew (with the sums of all of them); the rest
  /// come page by page as they are shown.
  Future<void> _loadRows() async {
    if (table == null) return;
    final r = await _api('rows', {'store': place.store, 'region': place.item, 'view': view.spec, 'offset': 0, 'limit': App.pageRows, 'summary': true});
    _pages.clear();
    _asked.clear();
    _pages[0] = (list(r['rows']), (r['index'] as List).cast<int>());
    await _loadCard();
    total = r['total'] as int;
    all = r['all'] as int;
    summary = (r['summary'] as Map?)?.cast() ?? {};
    pickedOwn = null;
    // The rows its chart is drawn from (all of a small table are there), and what
    // suggestions of a table of data group by.
    final Json? made = (table!['derived'] as Map?)?.cast();
    chartRows = made?['chart'] == null
        ? const []
        : total <= App.pageRows
        ? list(r['rows'])
        : list((await _api('rows', {'store': place.store, 'region': place.item, 'view': view.spec, 'offset': 0, 'limit': 1000}))['rows']);
    chartOf = '${place.store}|${place.item}';
    await _grouping();
    // What was picked stays picked, where there is still such a row.
    final was = nav;
    nav = GridNav(rows: total, cols: 1, changed: _changed);
    if (was != null && was.at.$1 < total) {
      nav!
        ..at = was.at
        ..top = was.top < total ? was.top : 0
        ..shown = was.shown;
    }
  }

  /// A row of the view with its number in the table; null while its page is fetched
  /// (which this starts: the screen is made anew when it is there).
  (Json, int)? _row(int r) {
    final p = r ~/ App.pageRows, page = _pages[p];
    if (page == null) {
      if (_asked.add(p)) {
        final (store, item, spec) = (place.store, place.item, view.spec);
        // In its turn after what the app is doing (not from inside the making of a
        // screen, which this is called from).
        _do(() async {
          try {
            final got = await _api('rows', {'store': store, 'region': item, 'view': spec, 'offset': p * App.pageRows, 'limit': App.pageRows});
            // Only if this is still what is shown.
            if (place.store == store && place.item == item && _asked.contains(p)) _pages[p] = (list(got['rows']), (got['index'] as List).cast<int>());
          } catch (_) {
            _asked.remove(p);
          }
          _changed();
        });
      }
      return null;
    }
    final k = r - p * App.pageRows;
    return k < page.$1.length ? (page.$1[k], page.$2[k]) : null;
  }

  /// Shows only the rows for which the filter `text` of the column `name` holds (within a
  /// change already under way).
  Future<void> _filterTo(String name, String text) async {
    view.filter[name] = text;
    await _loadRows();
    _changed();
  }

  /// Reads the rows anew after the view changed.
  void _review(void Function() change) => _do(() async {
    change();
    await _loadRows();
    _changed();
  });

  Future<void> _useView(Json v) async {
    final to = RowView.of((v['view'] as Map).cast());
    if (place.item != v['region'] || place.level != Level.data) await _go(Place(place.store, Level.data, v['region'] as String));
    view = to;
    await _loadRows();
    _changed();
  }

  Future<Json?> _patch(Json patch, [String Function(Json)? done]) => _change('patch', {'region': place.item, 'patch': patch}, done);

  /// What changes how the data is built needs the data to be without its workbook,
  /// which says how it is built: asks whether to go on without it, and lets it go.
  /// Whether the data is alone then.
  Future<bool> _free() async {
    if (!hasBook) return true;
    final file = place.store!.split(RegExp(r'[/\\]')).last.replaceFirst(RegExp(r'\.store$'), '');
    // What becomes of the formulas is said before it is done.
    String formulas;
    try {
      final would = await _api('detach_preview', {'store': place.store});
      final kept = list(would['kept']);
      final all = _moved.$2;
      formulas = all == 0
          ? ''
          : kept.isEmpty
          ? ' ${all == 1 ? 'Die Formel rechnet' : 'Alle $all Formeln rechnen'} danach hier weiter.'
          : ' ${all - kept.length} von $all Formeln rechnen danach hier weiter; ${kept.take(3).map((k) => '»${k['name']}«').join(', ')}${kept.length > 3 ? ' und ${kept.length - 3} weitere' : ''} ${kept.length == 1 ? 'behält ihren Wert und rechnet' : 'behalten ihre Werte und rechnen'} nicht mehr mit.';
    } catch (e) {
      formulas = '';
    }
    if (!await host.confirm('Ab hier arbeiten Sie ohne $file weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe.$formulas Mit »Rückgängig« nehmen Sie den Schritt zurück.')) return false;
    try {
      final r = await _api('detach', {'store': place.store, ..._seenOf(place.store)});
      await _show();
      say('Die Mappe ist abgelöst. ${outcome(r)}');
    } catch (e) {
      say('$e', error: true);
      await _show();
    }
    return !hasBook && table != null;
  }

  /// Whether the table `name` is one made from others (an analysis): it stands beside
  /// the workbook and is changed without letting the workbook go.
  bool _analysis(String? name) => tables.any((t) => t['name'] == name && t['derived'] != null);

  /// That the table shown can be changed in how it is built: data alone, an analysis, or
  /// after asking, without the workbook.
  Future<bool> _freeHere() async => _analysis(place.item) || await _free();

  /// Formulas are written by names and calculated here (data alone, or an analysis).
  bool get byNames => !hasBook || _analysis(place.item);

  /// A name no column of the table has yet: `spalte1`, `spalte2`, …
  String _freshName() {
    final names = {for (final c in list(table?['columns'])) '${c['name']}'.toLowerCase()};
    for (var n = names.length + 1; ; n++) {
      if (!names.contains('spalte$n')) return 'spalte$n';
    }
  }

  /// A new column from what was typed for it: its name; with `= formula` behind it a
  /// calculated one, with `: type` one of that type (else it has the type of the first
  /// value typed into it). It stands where column number `at` is now (else it is the last).
  Future<bool> _addColumn(String text, {int? at}) async {
    final eq = text.indexOf('=');
    final head = (eq < 0 ? text : text.substring(0, eq)).trim();
    final name = head.split(':').first.trim();
    if (name.isEmpty) return false;
    if (!await _freeHere()) return false;
    final r = await _change('add_column', {
      'region': place.item,
      'name': name,
      if (eq >= 0) 'logic': en(text.substring(eq + 1).trim()) else 'dtype': head.contains(':') ? head.substring(head.indexOf(':') + 1).trim() : 'Null',
      'at': ?at,
    }, (r) => 'Spalte $name angelegt. ${r['recalculate'] != null ? outcome(r) : ''}');
    if (r != null) pickedName = name;
    _changed();
    return r != null;
  }

  Future<void> _askColumn({int? at}) async {
    // (What takes the workbook away is asked before the name.)
    if (!await _freeHere()) return;
    final text = await host.ask('Neue Spalte: ihr Name. Mit »= Formel« dahinter ist sie berechnet (betrag = menge*preis); mit »: Typ« hat sie den Typ von Anfang an (sonst den des ersten Werts).', initial: _freshName());
    if (text != null && text.trim().isNotEmpty) await _addColumn(text, at: at);
  }

  /// A name for a table from a text: letters, digits and _, as formulas write it.
  String _tableName(String text) {
    final name = text.replaceAll(RegExp(r'[^\p{L}\p{N}_]+', unicode: true), '_').replaceAll(RegExp(r'^_+|_+$'), '');
    return RegExp(r'^\d').hasMatch(name) ? 'T$name' : name;
  }

  /// Makes a table from the table `source` as `spec` says, under a name that is asked
  /// for, and goes there.
  Future<void> _deriveNew(String suggested, Json spec) async {
    // (A name as formulas write it, and one no table has: it is there at once, and a
    // double click on its tab gives it another.)
    final taken = {for (final t in tables) '${t['name']}'.toLowerCase()};
    var name = _tableName(suggested);
    for (var n = 2; taken.contains(name.toLowerCase()); n++) {
      name = '${_tableName(suggested)}_$n';
    }
    final r = await _change('derive', {'name': name, 'spec': spec}, (_) => 'PivotTable »$name« angelegt: Felder anhaken (Text kommt in »Zeilen«, Zahlen in »Werte«) oder in die Bereiche ziehen. Ein Doppelklick auf ihren Reiter benennt sie um.');
    if (r != null) await _go(Place(place.store, Level.data, name));
  }

  /// The values a table grouped anew has to begin with: the sums of its columns of
  /// numbers, and how many rows each group has.
  List<Json> _firstValues(List<Json> columns, List<String> group) => [
    for (final c in columns)
      if (!group.contains(c['name']) && const ['Int64', 'Float64'].contains(c['dtype'])) {'name': valueName('sum', c['name']), 'column': c['name'], 'how': 'sum'},
    {'name': valueName('count', null), 'how': 'count'},
  ];

  /// The column of text with few values (2 to 30) that suggestions group by: read once
  /// for each version of the store, from the profiles of up to four such columns.
  Future<void> _grouping() async {
    final t = table;
    if (t == null || t['derived'] != null || t['kind'] != 'table' || !canChange) return;
    final key = '${place.store}|${t['name']}|${info?['version']}';
    if (grouping.containsKey(key)) return;
    String? found;
    for (final c in list(t['columns']).where((c) => c['dtype'] == 'String' && c['logic'] == null).take(4)) {
      // (Not a step of the app that is waited for: it does not say »Arbeitet …«.)
      final p = await backend.call('profile', {'store': place.store, 'region': t['name'], 'column': c['name'], 'most': 1});
      final n = (p['distinct'] as num?)?.toInt() ?? 0, rows = (p['rows'] as num?)?.toInt() ?? 0;
      if (n >= 2 && n <= 30 && n < rows) {
        found = c['name'] as String;
        break;
      }
    }
    grouping[key] = found;
  }

  /// Up to three analyses of a table of data, from the types of its columns and the
  /// column of text it is grouped by: each made with one press, with its chart. One
  /// pressed away, or made already, is not suggested again.
  List<Part> _suggestions(Json t) {
    if (!canChange || t['derived'] != null || t['kind'] != 'table') return const [];
    final name = t['name'] as String, columns = list(t['columns']);
    bool key(String n) => RegExp(r'(^|_)(id|nr|nummer|no|number|jahr|year|monat|month|plz)$', caseSensitive: false).hasMatch(n);
    final numbers = [
      for (final c in columns)
        if (const ['Int64', 'Float64'].contains(c['dtype']) && !key('${c['name']}')) c['name'] as String,
    ];
    final dates = [
      for (final c in columns)
        if (c['dtype'] == 'Date' || '${c['dtype']}'.startsWith('Datetime')) c['name'] as String,
    ];
    final by = grouping['${place.store}|$name|${info?['version']}'];
    final gone = _kept('suggestions'), there = {for (final x in tables) '${x['name']}'.toLowerCase()};
    Json sum(String group, String sort, Json chart, [Json? every]) => {
      'source': name,
      'group': [group],
      'every': ?every,
      'values': [
        {'name': valueName('sum', numbers.first), 'column': numbers.first, 'how': 'sum'},
      ],
      'sort': [
        {'column': sort, 'desc': sort != group},
      ],
      'chart': chart,
    };
    final total = numbers.isEmpty ? '' : valueName('sum', numbers.first), count = valueName('count', null);
    final all = <(String, String, String, Json)>[
      if (by != null && numbers.isNotEmpty) ('sum', 'Summe von ${numbers.first} je $by', '${numbers.first}_je_$by', sum(by, total, {'kind': 'bar', 'x': by, 'y': total})),
      if (dates.isNotEmpty && numbers.isNotEmpty) ('month', 'Datum erkannt: je Monat auswerten', '${numbers.first}_je_Monat', sum(dates.first, dates.first, {'kind': 'line', 'x': dates.first, 'y': total}, {dates.first: 'month'})),
      if (by != null)
        ('count', 'Anzahl je $by', 'Anzahl_je_$by', {
          'source': name,
          'group': [by],
          'values': [
            {'name': count, 'how': 'count'},
          ],
          'sort': [
            {'column': count, 'desc': true},
          ],
          'chart': {'kind': 'bar', 'x': by, 'y': count},
        }),
    ].where((s) => !gone.contains('${place.store}|$name|${s.$1}') && !there.contains(_tableName(s.$3).toLowerCase())).take(3).toList();
    if (all.isEmpty) return const [];
    return [
      Parts(Lay.bar, [
        const Words(W.suggested, Tone.soft),
        for (final (k, words, made, spec) in all) ...[
          Act(words, id: 'suggest.$k', () => _do(() => _deriveNew(made, spec)), link: true, tip: 'Eine PivotTable mit Diagramm, die den Daten folgt'),
          Act('×', id: 'suggest.$k.no', () {
            _keep('suggestions', '${place.store}|$name|$k', true);
            _changed();
          }, tip: 'Diesen Vorschlag nicht mehr zeigen'),
        ],
      ]),
    ];
  }

  /// The chart of an analysis as its `chart` says (`kind`, `x`, `y`), from [chartRows].
  Chart? _chartOf(Json spec) {
    final Json? c = (spec['chart'] as Map?)?.cast();
    if (c == null || chartOf != '${place.store}|${place.item}') return null;
    final kind = ChartKind.values.where((k) => k.name == c['kind']).firstOrNull ?? ChartKind.bar;
    final x = c['x'] as String?, y = c['y'] as String? ?? '';
    final every = (spec['every'] as Map?)?[x];
    String label(Object? v) {
      final d = RegExp(r'^(\d{4})-(\d{2})-(\d{2})').firstMatch('${v ?? ''}');
      if (d == null) return v == null || v == '' ? '(leer)' : shown(v);
      return every == 'year' ? d[1]! : every == 'month' ? '${d[2]}.${d[1]}' : '${d[3]}.${d[2]}.${d[1]}';
    }

    double value(Object? v) => v is num ? v.toDouble() : double.nan;
    if (kind == ChartKind.spread) return Chart(kind, 'Verteilung von $y', spreadOf([for (final r in chartRows) value(r[y])]));
    return Chart(kind, '$y je ${x ?? ''}', [for (final r in chartRows.take(200)) (label(r[x]), value(r[y]), shown(r[y]))]);
  }

  /// Makes the table shown another way (it is one made from others).
  Future<void> _derive(Json spec) async {
    spec.removeWhere((key, value) => value == null || (value is List && value.isEmpty) || (value is String && value.isEmpty));
    await _change('derive', {'name': place.item, 'spec': spec}, (r) => 'PivotTable neu berechnet. ${outcome(r)}');
  }

  /// The kinds of chart an analysis can be drawn as: bars or a line of its first value
  /// over what it is grouped by, the spread of a column of numbers; or none.
  List<Act> chartMenu(Json t, Json spec, List<String> group, List<Json> values) {
    final Json? now = (spec['chart'] as Map?)?.cast();
    final y = values.isNotEmpty ? '${values.first['name']}' : null;
    final numbers = [
      for (final c in list(t['columns']))
        if (const ['Int64', 'Float64'].contains(c['dtype'])) c['name'] as String,
    ];
    final spread = now?['kind'] == 'spread' && numbers.contains(now?['y']) ? now!['y'] as String : numbers.firstOrNull;
    void draw(Json? chart) => _do(() => _derive({...spec, 'chart': chart}));
    return [
      if (group.isNotEmpty && y != null) ...[
        Act(W.bars, id: 'chart.bar', () => draw({'kind': 'bar', 'x': group.first, 'y': y}), on: now?['kind'] == 'bar'),
        Act(W.line, id: 'chart.line', () => draw({'kind': 'line', 'x': group.first, 'y': y}), on: now?['kind'] == 'line'),
      ],
      if (spread != null) Act('${W.spread} von $spread', id: 'chart.spread', () => draw({'kind': 'spread', 'y': spread}), on: now?['kind'] == 'spread'),
      if (now != null) ...[Act.line, Act(W.noChart, id: 'chart.none', () => draw(null))],
    ];
  }

  /// What a table made from others is made from and how, in the lines above its grid:
  /// each part to change where it stands, and the columns to put (drag, or press) into
  /// what the rows are grouped by (»je«) and what is taken of each group (»Werte«).
  List<Part> _derivedLine(Json t) {
    final Json spec = (t['derived'] as Map).cast();
    final others = [
      for (final x in list(info!['tables']))
        if (x['name'] != t['name'] && (x['kind'] == 'table' || x['kind'] == 'derived')) x,
    ];
    List<Json> columnsOf(Object? name) => list(others.where((x) => x['name'] == name).firstOrNull?['columns']);
    List<String> namesOf(Object? name) => [for (final c in columnsOf(name)) c['name'] as String];
    final Json? join = (spec['join'] as Map?)?.cast();
    final pair = ((join?['on'] as List?)?.firstOrNull as List?)?.cast<String>();
    final group = ((spec['group'] as List?) ?? const []).cast<String>();
    final values = list(spec['values']);
    // The columns there are to group by and to take values of: those of the source and of what is joined to it.
    // (Of what is joined, not the column that is the same as one of the source; a name
    // both tables have has the other table's name behind it.)
    final from = [
      ...columnsOf(spec['source']),
      for (final c in columnsOf(join?['table']))
        if (c['name'] != pair?[1]) {...c, 'name': namesOf(spec['source']).contains(c['name']) ? '${c['name']}_${join!['table']}' : c['name']},
    ];
    final names = [for (final c in from) c['name'] as String];
    void set(Json change) => _do(() => _derive({...spec, ...change}));
    String fresh(String name) {
      final taken = {...group, for (final v in values) '${v['name']}'};
      if (!taken.contains(name)) return name;
      for (var n = 2; ; n++) {
        if (!taken.contains('${name}_$n')) return '${name}_$n';
      }
    }

    // As in Excel: a field put into »Zeilen« gives a row for each of its values, and
    // nothing is put into »Werte« that is not asked for.
    void addGroup(String v) {
      if (!names.contains(v) || group.contains(v)) return;
      set({
        'group': [...group, v],
        'values': [for (final x in values) if (x['column'] != v || x['how'] == 'count') x],
        if (group.isEmpty) 'sort': null,
      });
    }

    // A field put into »Werte« is summed (»Summe von Umsatz«); without a field in
    // »Zeilen«, of all rows.
    void addValue(String v) {
      if (v != '#' && (!names.contains(v) || group.contains(v))) return;
      set({
        'values': [...values, v == '#' ? {'name': fresh(valueName('count', null)), 'how': 'count'} : {'name': fresh(valueName('sum', v)), 'column': v, 'how': 'sum'}],
        if (group.isEmpty && values.isEmpty) 'sort': null,
      });
    }

    // A field ticked off leaves »Zeilen« and »Werte«.
    void remove(String v) => set({
      'group': [for (final x in group) if (x != v) x],
      'values': [for (final x in values) if (x['column'] != v) x],
    });

    // (A value with a name of its own says it: »umsatz: Summe von amount«.)
    String how(Json v) => v['expr'] != null || v['how'] == 'count'
        ? '${v['name']}'
        : v['name'] == valueName('${v['how']}', v['column'])
        ? '${v['name']}'
        : '${v['name'] == v['column'] ? '' : '${v['name']}: '}${valueName('${v['how']}', v['column'])}';
    final firstNumber = from.where((c) => const ['Int64', 'Float64'].contains(c['dtype'])).firstOrNull?['name'];
    final firstText = from.where((c) => c['dtype'] == 'String').firstOrNull?['name'];
    final example = [if (firstNumber != null) '$firstNumber > 0', if (firstText != null) '$firstText = …'].join(' und ');
    return [
      // What it is made from is gone: it shows the rows it had, and says why.
      if (t['failed'] != null) Parts(Lay.bar, [Words('Lässt sich nicht neu berechnen: ${plainly(t['failed'] as String)} Sie zeigt die Zeilen von vorher.', Tone.warn)]),
      // Beside a workbook not calculated with the data of now: it reads values of before.
      if (hasBook && info?['pending'] == true) Parts(Lay.bar, [const Words('Liest Werte, die auf die Mappe warten (Formeln › Neu berechnen).', Tone.warn)]),
      Parts(Lay.bar, [
        const Words('PivotTable aus', Tone.soft),
        Pick([for (final x in others) (x['name'] as String, x['name'] as String)], spec['source'] as String?, (v) => set({'source': v, 'join': null, 'group': null, 'values': null, 'filter': null, 'filter_text': null, 'sort': null}), hint: 'Tabelle …'),
        const Words('verbunden mit', Tone.soft),
        Pick(
          [('', '– nichts –'), for (final x in others) if (x['name'] != spec['source']) (x['name'] as String, x['name'] as String)],
          join?['table'] as String? ?? '',
          (v) {
            if (v.isEmpty) return set({'join': null});
            final theirs = namesOf(v), mine = namesOf(spec['source']);
            final same = mine.where(theirs.contains).firstOrNull;
            set({
              'join': {
                'table': v,
                'on': [
                  [same ?? mine.first, same ?? theirs.first],
                ],
              },
            });
          },
          hint: 'Tabelle …',
        ),
        if (join != null && pair != null) ...[
          const Words('über', Tone.soft),
          Pick([for (final c in namesOf(spec['source'])) (c, c)], pair[0], (v) => set({
            'join': {
              ...join,
              'on': [
                [v, pair[1]],
              ],
            },
          })),
          const Words('=', Tone.soft),
          Pick([for (final c in namesOf(join['table'])) (c, '${join['table']}.$c')], pair[1], (v) => set({
            'join': {
              ...join,
              'on': [
                [pair[0], v],
              ],
            },
          })),
        ],
        Entry(
          '${spec['filter_text'] ?? spec['filter'] ?? ''}',
          (text) {
            try {
              set({'filter': filterExpr(text, names), 'filter_text': text.trim()});
            } on FormatException catch (e) {
              say(e.message, error: true);
            }
          },
          hint: example.isEmpty ? 'Filter: nur Zeilen, für die gilt …' : 'Filter, z. B. $example',
          tip: 'Bedingungen an die Zeilen der Quelle: Spalte, Vergleich, Wert; mehrere mit »und«. Oder ein Polars-Ausdruck, der mit pl. beginnt.',
          wide: true,
          suggest: (text, cursor) => propose(text, cursor, Known(own: names, polars: known.polars)),
        ),
      ]),
      Parts(Lay.bar, [
        const Words('PivotTable-Felder', Tone.soft, 'Anhaken: Text und Datum kommen in »Zeilen«, Zahlen in »Werte«. Oder ein Feld in einen der Bereiche ziehen.'),
        for (final c in from)
          () {
            final name = c['name'] as String, number = const ['Int64', 'Float64'].contains(c['dtype']);
            final on = group.contains(name) || values.any((v) => v['column'] == name);
            return Act(
              '${on ? '☑' : '☐'} $name',
              id: 'field.$name',
              () => on ? remove(name) : number ? addValue(name) : addGroup(name),
              on: on,
              drag: name,
              tip: on ? 'Haken weg: aus »Zeilen« und »Werte« nehmen' : number ? 'Anhaken: in »Werte«, als Summe. Oder in »Zeilen« ziehen.' : 'Anhaken: in »Zeilen«, eine Zeile je Wert. Oder in »Werte« ziehen.',
            );
          }(),
        Parts(Lay.well, [
          const Words('Zeilen', Tone.soft, 'Wonach gruppiert wird, wie die Zeilen einer Pivot-Tabelle: je Wert eine Zeile'),
          if (group.isEmpty) const Words('jede Zeile für sich', Tone.hint),
          for (final g in group)
            Act('$g ×', () => set({
              'group': [for (final x in group) if (x != g) x],
            }), tip: 'Aus »Zeilen« nehmen'),
        ], drop: addGroup),
        Parts(Lay.well, [
          const Words('Werte', Tone.soft, 'Was von den Zeilen einer Gruppe gezeigt wird'),
          if (values.isEmpty) Words(group.isEmpty ? 'alle Spalten' : 'Zahl anhaken oder hierher ziehen', Tone.hint),
          for (final v in values)
            Act('${how(v)} ▾', null, tip: 'Wie zusammengefasst wird; entfernen', menu: [
              if (v['expr'] == null && v['how'] != 'count')
                for (final (key, words) in groupValues) Act(words, () => set({
                  'values': [for (final x in values) x == v ? valueAs(x, key) : x],
                }), on: v['how'] == key),
              if (v['expr'] == null && v['how'] != 'count') Act.line,
              Act(W.removeField, id: 'remove', () => set({
                'values': [for (final x in values) if (x != v) x],
              })),
            ]),
          if ((group.isNotEmpty || values.isNotEmpty) && !values.any((v) => v['how'] == 'count')) Act(W.addCount, id: 'add.count', () => addValue('#'), tip: 'Wie viele Zeilen jede Gruppe hat'),
        ], drop: addValue),
      ]),
    ];
  }

  List<Part> _dataPage() {
    final t = table;
    if (t == null) return const [Parts(Lay.page, [Words('Keine Tabelle dieses Namens.')])];
    final cells = t['kind'] == 'cells';
    final stack = t['kind'] == 'stack';
    final own = list(t['columns']);
    final byName = {for (final c in own) c['name'] as String: c};
    final columns = cells
        ? <Json>[
            {'name': 'name', 'dtype': 'String'},
            {'name': 'cell', 'dtype': 'String'},
            {'name': 'value', 'dtype': ''},
          ]
        : own;
    Json? sortOf(String name) => view.sort.where((s) => s['column'] == name).firstOrNull;
    final plain = t['kind'] == 'table' || stack;
    // A table made from others: its rows are what that gives, and it has calculated
    // columns of its own.
    final Json? spec = (t['derived'] as Map?)?.cast();
    final made = spec != null;
    final group = ((spec?['group'] as List?) ?? const []).cast<String>();
    final values = list(spec?['values']);
    // A table can get columns, and its columns names, types and places (a table of a
    // workbook once the workbook is let go).
    final built = t['kind'] == 'table' || made;
    final members = list(t['members']);
    final n = columns.length;
    // The row and the column that are none yet: what is typed there makes them.
    // (Not before the rows of the table are read.)
    final spare = plain && nav != null;
    final rows = total + (spare ? 1 : 0);

    nav
      ?..cols = n + (built ? 1 : 0)
      ..rows = rows
      ..spareCols = built ? 1 : 0
      ..spareRows = spare ? 1 : 0;
    // The options of the table as Excel's »Tabellenentwurf« has them (kept per table):
    // the row of totals under it, the fields to filter by in its head; of a PivotTable,
    // its field list above it.
    final option = '${place.store}|${t['name']}';
    final totals = !_kept('nototals').contains(option), filters = !_kept('nofilters').contains(option), fields = !_kept('nofields').contains(option);
    void toggle(String key) {
      _keep(key, option, !_kept(key).contains(option));
      _changed();
    }

    final Json lay = ((info?['layout'] as Map?)?[t['name']] as Map?)?.cast() ?? const {};
    final widths = (lay['widths'] as Map?)?.cast<String, dynamic>() ?? const <String, dynamic>{};
    final frozen = (lay['frozen'] as num?)?.toInt() ?? 0;
    Future<void> layout(Json change) async {
      await _api('layout', {'store': place.store, 'region': place.item, ...change});
      await _show();
    }

    bool isLogic(Json c) => c['logic'] != null;
    Object? typeOf(Json c) => c['polars'] ?? c['dtype'];

    /// What was typed into a cell of the column `c`, as its value. In a column of an
    /// enum it is one of its values, or it is said which there are.
    Object? entered(Json c, String text) {
      final choices = choicesOf(typeOf(c));
      // A decimal is kept as its text, with a point: `2,50` typed here is `2.50`.
      final t = text.trim();
      if ('${c['polars'] ?? ''}'.startsWith('Decimal') && t.contains(',') && numberOf(t) != null) return t.replaceAll('.', '').replaceFirst(',', '.');
      if (choices == null || t.isEmpty) return typed(text, c['dtype'] as String?);
      return chosen(text, choices) ?? (throw '»${text.trim()}« ist keiner der Werte von ${c['name']}: ${choices.join(', ')}. (Weitere Werte: im Menü der Spalte unter Typ.)');
    }
    Json newRow([Json values = const {}]) => {if (stack) 'sheet': members.last['sheet'], ...values};

    void pick(String? name, [Json? except]) {
      // While a formula is typed, a press on another column writes it into the formula.
      if (draft != null && name != null && name != draft!.name && !cells) return _insert(name);
      if (wrong?.name != name) wrong = null;
      final other = name != pickedName;
      pickedName = name;
      pickedOwn = except;
      if (other) {
        draft = seen = _put = null;
        if (beside == 'card') {
          _do(() async {
            await _loadCard();
            _changed();
          });
        }
      }
      _changed();
    }

    // The columns the formula shown (or being typed) names, each in a colour of its own.
    final tinted = cells ? const <String, int>{} : _tints(draft != null && draft!.item == t['name'] ? draft!.text : byName[pickedName]?['logic'] as String?, [for (final c in own) if (c['name'] != pickedName) c['name'] as String]);
    // What the formula being typed would give, by the numbers of the rows.
    final tried = draft != null && !cells && draft!.item == t['name'] && seen?.text == draft!.text ? seen!.values : null;

    Cell cell(int r, int k) {
      // The column to be: a value typed into it is the first of a new column.
      if (k >= n) {
        final number = r < total ? _row(r)?.$2 : null;
        return Cell(
          '',
          edit: number == null
              ? null
              : (text) {
                  if (text.trim().isEmpty) return;
                  final name = _freshName();
                  _do(() async {
                    if (text.trimLeft().startsWith('=') || text.trimLeft().startsWith('pl.')) {
                      await _addColumn('$name = ${text.trim().replaceFirst(RegExp(r'^='), '')}');
                    } else if (await _addColumn(name)) {
                      await _patch({
                        'set': [
                          {'row': number, 'column': name, 'value': typed(text)},
                        ],
                      });
                    }
                  });
                },
        );
      }
      final c = columns[k];
      final name = c['name'] as String;
      // The row to be: a value typed into it is the first of a new row.
      if (r >= total) {
        final fixed = !plain || isLogic(c) || (stack && name == 'sheet');
        return Cell(
          '',
          tap: () => pick(name),
          edit: fixed
              ? null
              : (text) {
                  if (text.trim().isEmpty) return;
                  _do(() => _patch({
                    'insert': {
                      'rows': [
                        newRow({name: entered(c, text)}),
                      ],
                    },
                  }));
                },
        );
      }
      final got = _row(r);
      if (got == null) return const Cell('');
      final (row, number) = got;
      final value = row[name];
      // What the cell is of: a column of the table, or the single cell of its row.
      final Json meta = cells ? (byName[row['name']] ?? const {}) : c;
      final logic = meta['logic'] != null && (!cells || name == 'value');
      final except = cells ? null : list(meta['exceptions']).where((e) => e['row'] == number).firstOrNull;
      final fixed = cells ? name != 'value' || logic : (stack && name == 'sheet') || meta['derived'] == true || (logic && !(except != null && except['logic'] == null));
      // Where the cell is calculated as its column is (or is a calculated single value),
      // what is typed into it is its formula.
      final calc = logic && except == null && !(stack && name == 'sheet');
      final item = cells ? row['name'] as String : name;
      // What a cell holds, to type over: as it is written here (a number with its comma, a
      // date as 31.01.2026), so that what is read back is the value again.
      final raw = calc ? '= ${de(meta['logic'])}' : (value == null ? '' : value is num ? germanNumber(value) : value is bool ? shown(value) : value is String && RegExp(r'^(Date|Decimal)').hasMatch('${typeOf(meta)}') ? shownAs(value, typeOf(meta)) : '$value');
      if (tried != null && name == draft!.name && tried.containsKey(number)) {
        return Cell(shown(tried[number]), number: tried[number] is num, ground: Ground.preview, tip: 'Vorschau: Das ergäbe die Formel, die gerade getippt wird', tap: () => pick(item, except));
      }
      return Cell(
        // (As the workbook's number format shows it, where it has one.)
        formatted(value, meta['format']) ?? shownAs(value, typeOf(meta)),
        number: value is num,
        suggest: switch (fixed || cells ? null : choicesOf(typeOf(meta))) {
          final choices? => (text, cursor) => proposeChoice(text, cursor, choices, (t, c) => propose(t, c, known)),
          null => null,
        },
        ground: except != null ? Ground.own : !logic ? Ground.plain : meta['state'] != 'kept' ? Ground.calc : stale ? Ground.stale : Ground.kept,
        tip: logic && except == null && meta['state'] == 'kept' && stale ? 'Noch der Wert vor der Änderung: Diese Formel rechnet die Mappe (Formeln › Neu berechnen). = ${de(meta['logic'])}' : except != null ? (except['logic'] != null ? 'Eigene Formel dieser Zeile: = ${de(except['logic'])}' : 'Fester Wert in einer berechneten Spalte') : logic ? '= ${de(meta['logic'])}' : meta['derived'] == true ? 'Ergibt sich aus ${spec?['source']}: dort ändern' : null,
        tap: () {
          pickedCell = (r, name);
          pick(item, except);
        },
        raw: raw,
        edit: fixed && !calc
            ? null
            : (text) {
                if (text == raw) return;
                // A formula typed into a cell is the formula of its column (or of the single value).
                if (text.trimLeft().startsWith('=') || text.trimLeft().startsWith('pl.')) {
                  pickedName = item;
                  _do(() => _setLogic(place.item!, item, text));
                  return;
                }
                if (calc) {
                  say('$item ist berechnet: Was hier steht, ist eine Formel und beginnt mit =. Für Werte im Menü der Spalte »In Daten umwandeln« wählen.', error: true);
                  return;
                }
                final dtype = meta['dtype'] as String?;
                _do(() => _patch({
                  'set': [
                    cells ? {'name': row['name'], 'value': typed(text, dtype == 'String' ? 'String' : '')} : {'row': number, 'column': name, 'value': entered(meta, text)},
                  ],
                }));
              },
      );
    }

    void sort(String name, bool? desc, {bool add = false}) => _review(() {
      view.sort = [...(add ? view.sort.where((x) => x['column'] != name) : const <Json>[]), if (desc != null) {'column': name, 'desc': desc}];
    });

    /// The types a column can be given, to choose from.
    List<Act> types(Json c) {
      final name = c['name'] as String, now = '${c['polars'] ?? c['dtype']}';
      // An expression has the type it gives; a formula gives a number, shown as one of these.
      if (!built || c['expr'] != null || c['derived'] == true) return const [];
      Future<void> set(String to) async {
        if (to.isEmpty || to == now || !await _freeHere()) return;
        await _change('set_type', {'region': place.item, 'name': name, 'dtype': to}, (_) => 'Spalte $name ist jetzt $to.');
      }

      return [
        for (final (type, words) in commonTypes)
          if (!isLogic(c) || const ['Float64', 'Int64', 'Date', 'Datetime', 'Time', 'Duration'].contains(type)) Act(words, id: 'type.$type', () => _do(() => set(type)), on: type == now, tip: 'In Polars: $type'),
        if (!isLogic(c))
          Act(W.enumOf, id: 'enum.of', () => _do(() async {
            const most = 50;
            final got = await _api('profile', {'store': place.store, 'region': place.item, 'column': name, 'most': most + 1});
            final values = [for (final v in list(got['top'])) '${v['value']}']..sort();
            final odd = values.where((v) => v.contains(RegExp(r'[,()]'))).firstOrNull;
            if (values.isEmpty) return say('Die Spalte $name ist leer: Eine Auswahl braucht Werte. Unter »anderer Typ …« lässt sie sich als Enum(a, b, c) schreiben.', error: true);
            if (values.length > most) return say('Die Spalte $name hat mehr als $most verschiedene Werte: Das ist keine Auswahl. Für viele Werte passt »Kategorie«.', error: true);
            if (odd != null) return say('»$odd« enthält ein Komma oder eine Klammer und kann kein Wert einer Auswahl sein.', error: true);
            await set('Enum(${values.join(', ')})');
          }), on: choicesOf(now) != null, tip: 'Die Spalte nimmt danach nur noch diese Werte an; beim Tippen genügt der Anfang'),
        if (!isLogic(c))
          Act(W.otherType, id: 'other.type', () => _do(() async {
            final to = await host.ask('Typ der Spalte $name (jeder Polars-Typ, z. B. Int32, Decimal(10, 2), Datetime(us, Europe/Berlin), Enum(klein, mittel, groß), List(String), Struct(a: Int64, b: String)); ihre Werte werden umgewandelt:', initial: now);
            if (to != null) await set(to.trim());
          })),
      ];
    }

    /// What can be done with a column, with a row, with a cell.
    List<Act> menu(int r, int k) {
      if (r < 0) {
        if (k < 0 || k >= n) return const [];
        final c = columns[k];
        final name = c['name'] as String, s = sortOf(name);
        final real = built && !cells;
        final own = c['derived'] != true;
        final value = values.where((v) => v['name'] == name).firstOrNull;
        Json with_(Json change) => {...spec!, ...change};
        return [
          Act(W.sortUp, id: 'sort.up', () => sort(name, false), on: s != null && s['desc'] != true),
          Act(W.sortDown, id: 'sort.down', () => sort(name, true), on: s?['desc'] == true),
          if (s != null) Act(W.unsort, id: 'unsort', () => sort(name, null)),
          // Filtered as Excel does: values to tick, numbers above or below, periods of dates.
          if (!cells) ...[
            Act.line,
            Act(W.filterValues, id: 'filter.values', () => _do(() async {
              pick(name);
              beside = 'card';
              await _loadCard();
            }), tip: 'Neben den Daten die Werte der Spalte mit ihrer Anzahl: ankreuzen, was gezeigt wird'),
            if (const ['Int64', 'Float64'].contains(c['dtype'])) ...[
              Act(W.greaterThan, id: 'greater.than', () => _do(() async {
                final v = await host.ask('Nur Zeilen, in denen $name größer ist als:');
                if (v != null && v.trim().isNotEmpty) await _filterTo(name, '> ${v.trim()}');
              })),
              Act(W.lessThan, id: 'less.than', () => _do(() async {
                final v = await host.ask('Nur Zeilen, in denen $name kleiner ist als:');
                if (v != null && v.trim().isNotEmpty) await _filterTo(name, '< ${v.trim()}');
              })),
              Act(W.between, id: 'between', () => _do(() async {
                final v = await host.ask('Nur Zeilen, in denen $name zwischen zwei Zahlen liegt (beide eingeschlossen), z. B. 10 und 20:');
                final m = v == null ? null : RegExp(r'^\s*(\S+)\s+(?:und|bis|-)\s+(\S+)\s*$').firstMatch(v);
                if (m != null) await _filterTo(name, '>= ${m[1]} und <= ${m[2]}');
              })),
            ],
            if (const ['Date', 'Datetime'].contains(c['dtype']))
              for (final (words, text) in const [(W.thisMonth, 'dieser Monat'), (W.lastMonth, 'letzter Monat'), (W.thisYear, 'dieses Jahr')])
                Act(words, () => _review(() => view.filter[name] = text), on: view.filter[name] == text),
            if (view.filter.containsKey(name)) Act(W.unfilter, id: 'unfilter', () => _review(() => view.filter.remove(name))),
          ],
          Act(frozen == k + 1 ? 'Fixierung lösen' : 'Bis hier fixieren', () => _do(() => layout({'frozen': frozen == k + 1 ? 0 : k + 1})), tip: 'Die Spalten bis zu dieser bleiben beim seitlichen Rollen stehen'),
          if (real && !(made && group.isNotEmpty))
            Act(W.groupBy(name), id: 'group.by', () => _do(() => _deriveNew('${t['name']}_nach_$name', {
              'source': t['name'],
              'group': [name],
              'values': _firstValues(columns, [name]),
            })), tip: 'Eine neue Tabelle: je Wert von $name eine Zeile mit den Summen der Zahlenspalten. Sie folgt dieser Tabelle.'),
          // What a table made from others is made of is changed in how it is made.
          if (made && !own) ...[
            Act.line,
            if (group.contains(name))
              Act(W.ungroup, id: 'ungroup', () => _do(() => _derive(with_({
                'group': [for (final g in group) if (g != name) g],
              }))))
            else if (value != null) ...[
              if (value['expr'] == null)
                Act(W.sumAs, id: 'sum.as', null, menu: [
                  for (final (how, words) in groupValues)
                    Act(words, () => _do(() => _derive(with_({
                      'values': [for (final v in values) v == value ? valueAs({...v, 'column': v['column'] ?? name}, how) : v],
                    }))), on: value['how'] == how),
                ]),
              Act(W.rename, id: 'rename', () => _do(() async {
                final to = await host.ask('Neuer Name des Werts $name:', initial: name);
                if (to == null || to.trim().isEmpty || to.trim() == name) return;
                await _derive(with_({
                  'values': [for (final v in values) v == value ? {...v, 'name': to.trim()} : v],
                }));
              })),
              Act(W.outOfDerive, id: 'out.of.derive', () => _do(() => _derive(with_({
                'values': [for (final v in values) if (v != value) v],
              })))),
            ],
          ],
          if (real && own) ...[
            Act.line,
            if (!made) Act(W.insertLeft, id: 'insert.left', () => _do(() => _askColumn(at: k))),
            if (!made) Act(W.insertRight, id: 'insert.right', () => _do(() => _askColumn(at: k + 1))),
            Act(W.rename, id: 'rename', () => _do(() async {
              final to = await host.ask('Neuer Name der Spalte $name (Formeln, die sie nennen, werden mitgeschrieben):', initial: name);
              if (to != null) await _renameColumn(name, to);
            })),
            if (types(c) case final all when all.isNotEmpty) Act(W.type, id: 'type', null, menu: all),
            // How its numbers are shown (with a workbook, the workbook says it).
            if (byNames && const ['Int64', 'Float64'].contains(c['dtype']))
              Act(W.format, id: 'format', null, menu: [
                for (final (words, code) in numberFormats)
                  Act(words, () => _do(() => _change('set_format', {'region': place.item, 'name': name, 'format': ?code}, (_) => 'Spalte $name: $words.')), on: c['format'] == code),
                Act(W.otherFormat, id: 'other.format', () => _do(() async {
                  final code = await host.ask('Zahlenformat der Spalte $name, wie Excel es schreibt (z. B. #,##0.00 "€", 0.0%, dd.mm.yyyy):', initial: '${c['format'] ?? ''}');
                  if (code != null) await _change('set_format', {'region': place.item, 'name': name, 'format': code.trim()}, (_) => 'Spalte $name: $code.');
                })),
              ]),
            if (!made)
              if (fieldsOf(typeOf(c)) case final fields?)
                Act(W.fieldsAsColumns, id: 'fields.as.columns', () => _do(() async {
                  for (final (field, _) in fields) {
                    if (!await _addColumn('${name}_$field = pl.col("$name").struct.field("$field")')) return;
                  }
                  pickedName = name;
                }), tip: 'Je Feld eine berechnete Spalte (${[for (final (f, _) in fields) '${name}_$f'].join(', ')}): Sie lassen sich filtern, sortieren und in Formeln nennen')
              else if (const ['List', 'Array'].contains(typeParts(typeOf(c)).$1))
                Act(W.countAsColumn, id: 'count.as.column', () => _do(() => _addColumn('${name}_anzahl = pl.col("$name").list.len()')), tip: 'Eine berechnete Spalte ${name}_anzahl: wie viele Elemente die Liste jeder Zeile hat'),
            if (isLogic(c) && !made) Act(W.toData, id: 'to.data', () => _do(() => _setLogic(place.item!, name, '')), tip: 'Die Spalte behält ihre Werte und wird nicht mehr berechnet'),
            Act(W.left, id: 'left', k == 0 ? null : () => _do(() => _moveColumn(name, k - 1))),
            Act(W.right, id: 'right', k == n - 1 ? null : () => _do(() => _moveColumn(name, k + 1))),
            Act.line,
            Act(W.dropColumn, id: 'drop.column', () => _do(() async {
              if (!await host.confirm('Die Spalte $name löschen?') || !await _freeHere()) return;
              pickedName = null;
              await _change('drop_column', {'region': place.item, 'name': name}, (_) => 'Spalte $name gelöscht.');
            })),
          ],
        ];
      }
      final number = r < total ? _row(r)?.$2 : null;
      if (number == null || !plain) return const [];
      final many = picked.contains(number) && picked.length > 1;
      final at = k >= 0 && k < n ? columns[k] : null;
      return [
        if (at != null && !isLogic(at) && at['derived'] != true)
          if (choicesOf(typeOf(at)) case final choices?) ...[
            Act('${at['name']} setzen', null, menu: [
              for (final v in choices)
                Act(v, () => _do(() => _patch({
                  'set': [
                    {'row': number, 'column': at['name'], 'value': v},
                  ],
                })), on: _row(r)?.$1[at['name']] == v),
            ]),
            Act.line,
          ],
        if (!stack) ...[
          Act(W.rowAbove, id: 'row.above', () => _do(() => _patch({
            'insert': {
              'at': number,
              'rows': [newRow()],
            },
          }))),
          Act(W.rowBelow, id: 'row.below', () => _do(() => _patch({
            'insert': {
              'at': number + 1,
              'rows': [newRow()],
            },
          }))),
          Act(W.rowTwice, id: 'row.twice', () => _do(() => _patch({
            'insert': {
              'at': number + 1,
              'rows': [
                {
                  for (final c in columns)
                    if (!isLogic(c)) c['name'] as String: _row(r)?.$1[c['name']],
                },
              ],
            },
          }))),
          Act.line,
        ],
        Act(many ? W.dropManyRows(picked.length) : W.dropRow, id: 'row.drop', () => _do(() {
          final gone = many ? picked.toList() : [number];
          picked.clear();
          return _patch({'delete': gone});
        })),
      ];
    }

    // What is done with the table and the column picked stands in the ribbon, where Excel
    // has it (see `_ribbon`).
    for (final a in <Act>[
        if (plain)
          Act(W.addRow, id: 'add.row', () => _do(() => _patch({
            'insert': {
              'rows': [newRow()],
            },
          }, (_) => 'Zeile angefügt.')), tip: 'Eine Zeile am Ende; in die leere Zeile unter der Tabelle zu tippen legt auch eine an'),
        if (built) Act(W.addColumn, id: 'add.column', () => _do(_askColumn), tip: made ? 'Eine berechnete Spalte (name = Formel) über die Zeilen der Auswertung' : 'Eine Spalte für Daten oder eine berechnete; in den leeren Kopf rechts der Tabelle zu tippen legt auch eine an'),
        if (t['kind'] == 'table') Act(W.derive, id: 'derive', () => _do(() => _deriveNew('${t['name']}_Auswertung', {'source': t['name']})), tip: 'Fasst diese Tabelle zusammen und folgt ihr: Felder anhaken oder in »Zeilen« und »Werte« ziehen, filtern, mit einer anderen Tabelle verbinden'),
        if (plain && picked.isNotEmpty)
          Act(W.dropRows(picked.length), id: 'rows.drop', () => _do(() {
            final gone = picked.toList();
            picked.clear();
            return _patch({'delete': gone});
          })),
        // What is needed less often.
        ...[
            if (plain && !stack)
              Act(W.replace, id: 'replace', () => _do(() async {
                final column = pickedName != null && byName[pickedName]?['logic'] == null ? pickedName : null;
                final find = await host.ask('Suchen nach (${column == null ? 'in allen Datenspalten' : 'in der Spalte $column'}; in Text überall, wo es steht, bei Zahlen die ganze Zahl):');
                if (find == null || find.isEmpty) return;
                final to = await host.ask('»$find« ersetzen durch:');
                if (to == null) return;
                await _change('replace', {'region': place.item, 'find': find, 'with': to, 'column': ?column}, (r) => r['changed'] == 0 ? '»$find« kommt nicht vor.' : '${r['changed']} Werte ersetzt. ${r['then'] == null ? '' : outcome(r)}');
              }), tip: 'In den Daten der Tabelle suchen und ersetzen (die gewählte Spalte, sonst alle)'),
            Act(W.saveView, id: 'save.view', () => _do(() async {
              final name = await host.ask('Name der Ansicht (Filter und Sortierung von jetzt):');
              if (name != null && name.isNotEmpty) await _change('save_view', {'name': name, 'region': place.item, 'view': view.saved}, (_) => 'Ansicht »$name« gespeichert.');
            }), tip: 'Filter und Sortierung unter einem Namen merken'),
            Act(W.tableToExcel, id: 'table.to.excel', () => _do(() => _export({'what': 'xlsx', 'region': place.item, if (view.filter.isNotEmpty || view.search.isNotEmpty || view.sort.isNotEmpty) 'view': view.spec}, (r) => 'Als Excel-Datei gespeichert: ${r['file']}.${_asValues(list(r['values']))}')), tip: 'Diese Tabelle (die Zeilen der Ansicht) als Excel-Datei mit einer Excel-Tabelle'),
            Act(W.copyTable, id: 'copy.table', () => _do(() async {
              final r = await _api('rows', {'store': place.store, 'region': place.item, 'view': view.spec, 'limit': 100000});
              final rows = list(r['rows']);
              final names = [for (final c in columns) c['name'] as String];
              await host.copy([
                names.join('\t'),
                for (final row in rows) [for (final c in columns) switch (row[c['name']]) { final num v => germanNumber(v), final bool v => shown(v), null => '', final v => shownAs(v, typeOf(c)) }].join('\t'),
              ].join('\n'));
              say('${counted(rows.length, 'Zeile', 'Zeilen')} kopiert: In Excel einfügen (Strg+V).');
            }), tip: 'Die ganze Tabelle (die Zeilen der Ansicht) in die Zwischenablage, wie Excel sie einfügt'),
            Act(W.csvExcel, id: 'csv.excel', () => _do(() => _export({'what': 'csv_excel', 'region': place.item, 'view': view.spec}, (r) => 'Geschrieben: ${r['file']} (Strichpunkt, Dezimalkomma: Excel öffnet sie mit einem Doppelklick)')), tip: 'Eine CSV-Datei, wie Excel auf Deutsch sie öffnet'),
            Act(W.csv, id: 'csv', () => _do(() => _export({'what': 'csv', 'region': place.item, 'view': view.spec}, (r) => 'Geschrieben: ${r['file']}'))),
            if (!stack) Act(W.parquet, id: 'parquet', () => _do(() => _export({'what': 'parquet', 'region': place.item}, (r) => 'Geschrieben: ${r['file']}')), tip: 'Die Parquet-Datei mit ihrer Notiz'),
        ],
    ]) {
      if (a.id != null) band[a.id!] = a;
      for (final m in a.menu) {
        if (m.id != null) band.putIfAbsent(m.id!, () => m);
      }
    }
    band['table.totals'] = Act('${totals ? '☑' : '☐'} ${W.totalRow}', id: 'table.totals', () => toggle('nototals'), on: totals, tip: 'Unter der Tabelle die Summe jeder Zahlenspalte');
    if (!cells) band['table.filters'] = Act('${filters ? '☑' : '☐'} ${W.filterButton}', id: 'table.filters', () => toggle('nofilters'), on: filters, tip: 'Im Kopf jeder Spalte ein Feld zum Filtern');
    if (plain && !stack && canChange) {
      band['dedupe'] = Act(W.dedupe, id: 'dedupe', () => _do(() => _change('dedupe', {'region': t['name']}, (r) => r['removed'] == 0 ? 'Keine doppelten Zeilen: Jede Zeile kommt nur einmal vor.' : '${counted(r['removed'] as int, 'doppelte Zeile', 'doppelte Zeilen')} entfernt; ${counted(r['rows'] as int, 'Zeile bleibt', 'Zeilen bleiben')}.')), tip: 'Zeilen, die genau wie eine darüber sind, fallen weg; die erste bleibt');
    }
    if (made) {
      band['fields'] = Act('${fields ? '☑' : '☐'} ${W.fieldList}', id: 'fields', () => toggle('nofields'), on: fields, tip: 'Über der PivotTable: woraus sie gemacht ist, je Gruppe und Werte');
      band['pivot.refresh'] = Act(W.refreshPivot, id: 'pivot.refresh', () => _do(() => _derive({...spec})), tip: 'Die PivotTable aus ihrer Quelle neu rechnen');
      band['pivot.source'] = Act(W.changeSource, id: 'pivot.source', () => _do(() async {
        final names = [for (final x in tables) if (x['name'] != t['name'] && (x['kind'] == 'table' || x['kind'] == 'derived')) '${x['name']}'];
        final to = await host.ask('Aus welcher Tabelle? (${names.join(', ')})', initial: '${spec['source']}');
        if (to != null && to.trim().isNotEmpty && to.trim() != spec['source']) await _derive({...spec, 'source': to.trim()});
      }), tip: 'Die Tabelle, aus der die PivotTable gemacht ist');
    }
    if (made ? chartMenu(t, spec, group, values) : const <Act>[] case final menu when menu.isNotEmpty) band['chart'] = Act('${W.chart} ▾', null, id: 'chart', menu: menu, tip: 'Die PivotTable als Diagramm über ihren Zeilen');
    final pickedAt = cells || pickedName == null ? -1 : columns.indexWhere((c) => c['name'] == pickedName);
    if (pickedAt >= 0) {
      for (final a in menu(-1, pickedAt)) {
        if (a.id != null) band.putIfAbsent(a.id!, () => a);
      }
    }
    return [
      ..._steps(),
      ..._sources(),
      ..._arrival(),
      Parts(Lay.bar, [
        Words(t['name'] as String, Tone.strong),
        Words('${kindOf(t['kind'])}${'${t['sheet'] ?? ''}'.isEmpty ? '' : ' · ${t['sheet']}${'${t['ref'] ?? ''}'.isEmpty ? '' : '!${t['ref']}'}'}', Tone.soft, made ? 'Ergibt sich aus anderen Tabellen und folgt ihnen; ihre Zeilen ändert man dort' : null),
        Entry(view.search, (text) => _review(() => view.search = text), hint: 'Suchen …'),
        Words(total == all ? counted(all, 'Zeile', 'Zeilen') : '$total von ${counted(all, 'Zeile', 'Zeilen')}', total == all ? Tone.soft : Tone.strong),
        // The filters at work, each to be taken away.
        for (final e in view.filter.entries) Act('${e.key}: ${e.value} ×', () => _review(() => view.filter.remove(e.key)), tip: 'Diesen Filter aufheben'),
        if (_pickedSum(columns) case final String sum) Words(sum, Tone.soft, 'Die gewählten Zellen'),
      ]),
      if (made && fields) ..._derivedLine(t) else if (!made) ..._suggestions(t),
      if (spec == null ? null : _chartOf(spec) case final chart?) chart,
      ..._formulaLine(byName, tinted),
      // The picked cell holds a table: its rows, as a table.
      if (pickedCell case (final r, final name) when name == pickedName && !cells)
        if (tableOf(_row(r)?.$1[name], typeOf(byName[name] ?? const {})) case (final names, final inner)) ...[
          Parts(Lay.bar, [Words('$name, Zeile ${r + 1}: ${counted(inner.length, 'Zeile', 'Zeilen')}', Tone.strong), if (inner.length > 50) const Words('die ersten 50', Tone.soft)]),
          Listing(names, [for (final row in inner.take(50)) ListRow([for (final x in row) Words(x)])]),
        ],
      DataGrid(
        cols: [
          for (final (k, c) in columns.indexed)
            () {
              final name = c['name'] as String;
              final logic = !cells && c['logic'] != null;
              final s = sortOf(name);
              return Col(
                name,
                // The columns of single values in words (the name stays the key of a row).
                label: cells ? const {'name': 'Name', 'cell': 'Zelle', 'value': 'Wert', 'sheet': 'Blatt', 'dtype': 'Typ'}[name] : null,
                // The type in words; as Polars names it, in the tip.
                type: cells && name == 'value' ? '' : typeShown(c['polars'] ?? c['dtype']),
                calc: logic,
                ground: !logic ? Ground.plain : c['state'] == 'kept' ? Ground.kept : Ground.calc,
                tip: logic
                    ? '= ${de(c['logic'])}${c['why'] != null ? '\n${byNames ? 'Nicht berechnet' : 'Rechnet über die Excel-Mappe'}: ${reasonShown(c['why'])}' : ''}${c['held_rows'] != null ? '\n${heldRows(c['held_rows'] as int, byNames)}: ${reasonShown(c['held_why'])}' : ''}${typeWords(typeOf(c)).isEmpty ? '' : '\n${typeWords(typeOf(c))}'}'
                    : c['derived'] != true
                    // (The type as Polars names it, one step deeper.)
                    ? '${typeWords(typeOf(c)).isEmpty ? 'Daten' : 'Daten · ${typeWords(typeOf(c))}'}${'${typeOf(c) ?? ''}'.isEmpty || typeOf(c) == 'Null' ? '' : '\nIn Polars: ${typeOf(c)}'}'
                    : group.contains(name)
                    ? 'Gruppe: je Wert eine Zeile'
                    : switch (values.where((v) => v['name'] == name).firstOrNull) {
                        final Json v when v['expr'] != null => '= ${v['expr']} je Gruppe',
                        final Json v when v['how'] == 'count' => 'Anzahl der Zeilen je Gruppe',
                        final Json v => '${groupValues.where((g) => g.$1 == v['how']).firstOrNull?.$2 ?? v['how']} von ${v['column']} je Gruppe',
                        _ => 'aus ${spec?['source']}',
                      },
                mark: s == null ? '' : s['desc'] == true ? ' ▼' : ' ▲',
                sort: (add) => sort(name, s == null ? false : s['desc'] != true ? true : null, add: add),
                tint: tinted[name],
                pick: cells
                    ? null
                    : () {
                        if (draft == null || draft!.name == name) {
                          nav
                            ?..at = (nav!.at.$1, k)
                            ..anchor = null;
                        }
                        pick(name);
                      },
                rename: !built || (c['derived'] == true && !values.any((v) => v['name'] == name))
                    ? null
                    : c['derived'] == true
                    ? (to) => _do(() async {
                        if (to.trim().isEmpty || to.trim() == name) return;
                        await _derive({
                          ...spec!,
                          'values': [for (final v in values) v['name'] == name ? {...v, 'name': to.trim()} : v],
                        });
                      })
                    : (to) => _do(() => _renameColumn(name, to)),
                types: cells ? const [] : types(c),
                width: (widths[name] as num?)?.toDouble(),
                resize: (width) => _do(() => layout({
                  'widths': {...widths, name: width.roundToDouble().clamp(40, 900)},
                })),
                filter: (cells && name == 'value') || !filters ? null : Entry(view.filter[name] ?? '', (text) => _review(() => view.filter[name] = text), hint: 'Filter', tip: 'Text enthält …, oder =, !=, <, <=, >, >= mit einem Wert, oder »leer«'),
              );
            }(),
          if (built) Col('', fresh: true, tip: 'Neue Spalte: ihren Namen hier eintippen (mit »= Formel« dahinter eine berechnete), oder einen Wert in eine ihrer Zellen${byNames ? '' : '. Danach arbeiten Sie ohne die Mappe weiter (es wird vorher gefragt).'}', sort: (_) {}, rename: (text) => _do(() => _addColumn(text))),
        ],
        rows: rows,
        fresh: spare,
        nav: nav,
        menu: menu,
        suggest: (text, cursor) => propose(text, cursor, known),
        frozen: frozen < n ? frozen : 0,
        fill: nav == null || !plain || stack
            ? null
            : () {
                // Down each picked column of data, the value of its first picked row.
                final (r0, r1, c0, c1) = nav!.range;
                final first = _row(r0)?.$1;
                if (first == null || r1 == r0) return;
                final sets = <Json>[
                  for (var k = c0; k <= c1 && k < n; k++)
                    if (columns[k]['logic'] == null)
                      for (var r = r0 + 1; r <= r1 && r < total; r++)
                        if (_row(r)?.$2 case final int number) {'row': number, 'column': columns[k]['name'], 'value': first[columns[k]['name']]},
                ];
                if (sets.isEmpty) return say('Nichts auszufüllen: Die gewählten Spalten sind berechnet.', error: true);
                _do(() => _patch({'set': sets}, (r) => '${sets.length} Zellen ausgefüllt. ${outcome(r)}'));
              },
        editing: (on) => _cellTyping = on,
        copied: nav == null
            ? null
            : () {
                final (r0, r1, c0, c1) = nav!.range;
                return [
                  // As Excel writes cells here, so that they are pasted there as the values they are.
                  for (var r = r0; r <= r1 && r < total; r++) [for (var k = c0; k <= c1 && k < n; k++) switch (_row(r)?.$1[columns[k]['name']]) { final num v => germanNumber(v), final bool v => shown(v), null => '', final v => shownAs(v, typeOf(columns[k])) }].join('\t'),
                ].join('\n');
              },
        paste: nav == null || !plain || stack
            ? null
            : (text) {
                // Values into the columns of data from the picked cell on. What reaches
                // below the table makes new rows; what would fall on a calculated column
                // or beside the table is left out and counted.
                final (top, left) = nav!.at;
                final sets = <Json>[], more = <Json>[];
                var skipped = 0;
                final lines = text.replaceAll('\r', '').split('\n');
                if (lines.isNotEmpty && lines.last.isEmpty) lines.removeLast();
                for (final (i, line) in lines.indexed) {
                  final beyond = top + i >= total;
                  final number = beyond ? null : _row(top + i)?.$2;
                  final fresh = <String, dynamic>{};
                  for (final (j, value) in line.split('\t').indexed) {
                    final c = left + j < n ? columns[left + j] : null;
                    if ((number == null && !beyond) || c == null || c['logic'] != null) {
                      skipped++;
                    } else if (beyond) {
                      fresh[c['name'] as String] = typed(value, c['dtype'] as String?);
                    } else {
                      sets.add({'row': number, 'column': c['name'], 'value': typed(value, c['dtype'] as String?)});
                    }
                  }
                  if (fresh.isNotEmpty) more.add(fresh);
                }
                if (sets.isEmpty && more.isEmpty) return say('Nichts eingefügt: Die Zellen sind berechnet oder liegen neben der Tabelle.', error: true);
                final count = sets.length + more.fold<int>(0, (a, r) => a + r.length);
                _do(() => _patch({
                  if (sets.isNotEmpty) 'set': sets,
                  if (more.isNotEmpty) 'insert': {'rows': more},
                }, (r) => '$count Werte eingefügt${more.isEmpty ? '' : ', ${more.length} neue Zeilen'}${skipped > 0 ? ', $skipped ausgelassen (berechnet oder neben der Tabelle)' : ''}. ${outcome(r)}'));
              },
        head: (r) {
          if (r >= total) return const RowHead('+', tip: 'Neue Zeile: einen Wert in eine ihrer Zellen tippen');
          final number = _row(r)?.$2;
          if (number == null) return const RowHead('…');
          return RowHead('${number + 1}', picked: picked.contains(number), tip: plain ? 'Zeile wählen (zum Löschen); rechte Maustaste: einfügen, verdoppeln, löschen' : null, pick: () {
            picked.contains(number) ? picked.remove(number) : picked.add(number);
            _changed();
          });
        },
        cell: cell,
        foot: [
          for (final c in columns)
            () {
              final s = totals ? summary[c['name']] as Map? : null;
              return Cell(s == null ? '' : formatted(s['sum'], c['format']) ?? shown(s['sum']), number: true, tip: s == null ? null : 'Anzahl ${s['count']}, Minimum ${shown(s['min'])}, Maximum ${shown(s['max'])}');
            }(),
          if (built) const Cell(''),
        ],
      ),
    ];
  }

  Future<void> _renameColumn(String name, String to) async {
    to = to.trim();
    if (to.isEmpty || to == name || !await _freeHere()) return;
    if (pickedName == name) pickedName = to;
    await _change('rename_column', {'region': place.item, 'name': name, 'to': to}, (_) => 'Spalte $name heißt jetzt $to.');
  }

  Future<void> _moveColumn(String name, int at) async {
    if (!await _freeHere()) return;
    await _change('move_column', {'region': place.item, 'name': name, 'at': at}, (_) => 'Spalte $name verschoben.');
  }

  /// Sum, mean and count of the numbers among the picked cells, where more than one is
  /// picked (as Excel says it in its status bar).
  String? _pickedSum(List<Json> columns) {
    final n = nav;
    if (n == null || n.anchor == null || n.anchor == n.at) return null;
    final (r0, r1, c0, c1) = n.range;
    if (r1 - r0 > 5000) return null;
    final numbers = <num>[
      for (var r = r0; r <= r1; r++)
        for (var k = c0; k <= c1 && k < columns.length; k++)
          if (_pages[r ~/ App.pageRows]?.$1.elementAtOrNull(r % App.pageRows)?[columns[k]['name']] case final num x) x,
    ];
    if (numbers.isEmpty) return null;
    final sum = numbers.fold<num>(0, (a, b) => a + b);
    return 'Summe ${shown(sum)} · Mittel ${shown(sum / numbers.length)} · Anzahl ${numbers.length}';
  }

  /// What became of the workbook, in a line above its data that stays until it is
  /// closed: how far its formulas run here, the way to the one that does not, and how
  /// to go on without the workbook.
  /// Where the data came from and what happened to it outside the app: a file that is
  /// newer now (to take in), files another program wrote (to keep or take back).
  List<Part> _sources() {
    final newer = list(info?['newer']);
    final outside = info?['outside'] as Map?;
    String table(Object? f) => '$f'.split('/').last.replaceFirst(RegExp(r'\.parquet$'), '');
    return [
      for (final n in newer)
        Parts(Lay.bar, [
          Words('${n['file']} wurde geändert', Tone.warn, 'Die Datei, aus der die Daten kommen, ist neuer als die Daten hier'),
          Act(W.refresh, id: 'refresh.newer', () => _do(() => _refresh(place.store!, '${n['file']}'))),
        ]),
      if (outside != null)
        Parts(Lay.bar, [
          Words('Außerhalb der App geändert: ${[for (final f in (outside['files'] as List)) '»${table(f)}«'].join(', ')}', Tone.warn, 'Ein anderes Programm hat diese Daten geschrieben'),
          Act(W.keepOutside, id: 'keep.outside', () => _do(() => _change('outside', {'keep': true}, (_) => 'Die Änderung von außen ist übernommen; »Rückgängig« nimmt sie zurück.'))),
          if (outside['discard'] == true)
            Act(W.discardOutside, id: 'discard.outside', () => _do(() => _change('outside', {'keep': false}, (_) => 'Die Änderung von außen ist verworfen: die Daten wie zuvor.')))
          else
            const Words('Der frühere Stand ist verloren: Das Programm hat an Ort und Stelle geschrieben.', Tone.soft),
        ]),
    ];
  }

  /// Why a pivot table stays in the workbook (what `pivots::read` says), in words.
  static String _pivotWhy(String why) => switch (why) {
    'columns' => 'Sie verteilt Werte auf Spalten',
    'calculated' => 'Sie hat berechnete Felder oder Elemente',
    'filtered' => 'Sie zeigt nur einen Teil der Zeilen (Filter)',
    'grouped' => 'Sie fasst Datumswerte oder Zahlen zu Gruppen zusammen',
    'shown_as' => 'Sie zeigt Werte als Anteile oder Differenzen',
    'source' => 'Ihre Daten kommen aus einer anderen Datei oder Abfrage',
    'no_table' => 'Ihre Daten sind hier keine Tabelle',
    _ when why.startsWith('function ') => 'Sie fasst Werte mit ›${why.substring(9)}‹ zusammen',
    _ => 'Sie ist hier nicht nachzubauen',
  };

  List<Part> _arrival() {
    if (!hasBook || _kept('closed').contains(place.store)) return const [];
    final (polars, all, _) = _moved;
    final file = place.store!.split(RegExp(r'[/\\]')).last.replaceFirst(RegExp(r'\.store$'), '');
    (String, Json)? first;
    for (final t in list(info!['tables'])) {
      for (final c in list(t['columns'])) {
        if (first == null && c['logic'] != null && c['state'] == 'kept') first = (t['name'] as String, c);
      }
    }
    // What the first run said of the workbook against what Excel stored in it.
    final arrival = info!['arrival'] as Json?;
    final same = (arrival?['same'] as num?)?.toInt() ?? 0, differ = (arrival?['different'] as num?)?.toInt() ?? 0;
    final firstOff = list(arrival?['first_different']).firstOrNull;
    final agreement = arrival == null
        ? 'Noch nicht mit Excel verglichen.'
        : differ == 0
        ? (same == 0 ? 'Keine Formel zum Vergleichen.' : '${same == 1 ? 'Der berechnete Wert stimmt' : 'Alle ${germanNumber(same)} berechneten Werte stimmen'} mit Excel überein.')
        : '${differ == 1 ? 'Ein Wert weicht' : '${germanNumber(differ)} Werte weichen'} von Excel ab.';
    // What the file holds that is not shown here: it stays in the workbook.
    final charts = (arrival?['charts'] as num?)?.toInt() ?? 0, pivots = (arrival?['pivots'] as num?)?.toInt() ?? 0, queries = (arrival?['queries'] as num?)?.toInt() ?? 0;
    final kept = [
      if (charts > 0) counted(charts, 'Diagramm', 'Diagramme'),
      if (pivots > 0) counted(pivots, 'Pivot-Tabelle', 'Pivot-Tabellen'),
      if (arrival?['macros'] == true) 'Makros',
      if (queries > 0) counted(queries, 'Abfrage', 'Abfragen'),
    ];
    final functions = list(arrival?['functions']);
    final unworked = functions.fold<int>(0, (n, f) => n + ((f['cells'] as num?)?.toInt() ?? 0));
    final names = {for (final f in functions) '${f['why']}'.replaceFirst('function ', '').replaceAll(RegExp(r'^_XLFN\.(_XLWS\.)?'), '')}.join(', ');
    return [
      Parts(Lay.bar, [
        Words('Aus $file:', Tone.strong),
        Words(
          agreement,
          differ > 0 ? Tone.warn : Tone.plain,
          '${counted(list(info!['tables']).length, 'Tabelle', 'Tabellen')}. ${progress(polars, all)} Verglichen werden die Werte, die Excel in der Datei gespeichert hat, mit denen, die hier gerechnet werden${arrival == null ? '' : ' (${germanNumber((arrival['not_compared'] as num?) ?? 0)} ohne gespeicherten Wert oder nicht gerechnet)'}.',
        ),
        if (firstOff != null)
          Act(W.show, id: 'show.off', () => _do(() async {
            final at = '${firstOff['cell']}', sheet = at.contains('!') ? at.substring(0, at.lastIndexOf('!')) : null;
            if (sheet != null) await _go(Place(place.store, Level.book, sheet));
            say('$at: Excel hat ${shown(firstOff['excel'])}, hier ${shown(firstOff['here'])}.', error: true);
          }), link: true, tip: 'Zur ersten Zelle, die abweicht'),
        if (kept.isNotEmpty) Words('Die Mappe enthält ${kept.join(', ')}: Sie bleiben in der Mappe und kommen beim Speichern als Excel-Datei wieder mit.', Tone.soft),
        // A pivot table made from a table here: opened as an analysis of it, which follows the data.
        for (final p in list(arrival?['pivot_tables']))
          if (p['spec'] is Map)
            Act('PivotTable ›${p['name']}‹ hier öffnen', id: 'pivot.${p['name']}', () => _do(() => _deriveNew('${p['as'] ?? p['name']}', (p['spec'] as Map).cast<String, Object?>())), link: true, tip: 'Eine Auswertung von »${p['table']}« mit denselben Zeilen und Werten. Sie folgt den Daten; die Pivot-Tabelle bleibt in der Mappe.')
          else
            Words('Pivot ›${p['name']}‹ bleibt in der Mappe: ${_pivotWhy('${p['why']}')}.', Tone.soft),
        if (unworked > 0) Words('${counted(unworked, 'Zelle benutzt', 'Zellen benutzen')} Funktionen, die hier nicht gerechnet werden ($names): Ihre Werte bleiben, wie Excel sie gespeichert hat.', Tone.soft),
        if (first case (final table, final c))
          Act(W.show, id: 'show', () => _do(() async {
            if (place.item != table) await _go(Place(place.store, Level.data, table));
            pickedName = c['name'] as String;
            say('»${c['name']}« rechnet über die Excel-Mappe: ${reasonShown('${c['why'] ?? ''}'.split(':').first)}.');
          }), link: true, tip: 'Zur ersten Formel, die über die Excel-Mappe rechnet, mit dem Grund'),
        const Gap(),
        Act(W.detach, id: 'detach', () => _do(_free), tip: 'Sagt zuerst, was aus den Formeln wird. Danach sind die Daten mit ihren Formeln das Dokument.'),
        Act(W.close, id: 'close', () {
          _keep('closed', place.store!, true);
          _changed();
        }, tip: 'Diese Zeile schließen'),
      ]),
    ];
  }

  /// The logic of the column or cell picked, in the line above the grid; a formula
  /// typed there is its new logic (checked and worked out by the engine). One that is
  /// not taken stays there with what is wrong with it.
  List<Part> _formulaLine(Map<String, Json> byName, Map<String, int> tinted) {
    final name = pickedName;
    final meta = byName[name];
    if (name == null || meta == null) {
      return const [
        Parts(Lay.formula, [Words('Eine Spalte oder Zelle anklicken: hier steht ihre Formel. Tippen ändert einen Wert; = beginnt eine Formel für die ganze Spalte.', Tone.hint)]),
      ];
    }
    final logic = meta['logic'] as String?;
    final reads = (meta['reads'] as List?) ?? const [];
    final own = pickedOwn;
    final failed = wrong != null && wrong!.item == place.item && wrong!.name == name ? wrong : null;
    final stored = logic != null ? '= ${de(logic)}' : '';
    final typing = draft != null && draft!.item == place.item && draft!.name == name;
    return [
      Parts(Lay.formula, [
        Words(name, Tone.strong),
        Entry(
          failed?.text ?? stored,
          (text) => _do(() => _setLogic(place.item!, name, text)),
          typing: (text, cursor) => _typing(name, text, cursor, stored),
          put: _put,
          cancel: typing ? () => _drop(stored) : null,
          hint: !byNames ? 'keine Formel (Daten) – eine Formel eintragen, z. B. = [@qty]*[@price]' : 'Daten – eine Formel eintragen, z. B. = menge*preis, = SUMMEWENN(Andere[schlüssel]; schlüssel; Andere[wert]) oder ein Polars-Ausdruck: pl.col("menge").cum_sum()',
          mono: true,
          wide: true,
          enterOnly: true,
          suggest: (text, cursor) => propose(text, cursor, known),
        ),
        // While a formula is typed, what it would give stands where the line says what
        // the column's formula is (nothing on the screen moves).
        if (typing)
          ..._preview(stored)
        else ...[
          // While the workbook is current, what it calculates is as it should be: said
          // plainly; only what waits for it (data changed since) is a warning.
          if (meta['state'] == 'kept')
            Words(byNames ? W.notCalculated : info?['pending'] == true ? W.waitsForBook : W.runsInBook, byNames || info?['pending'] == true ? Tone.badgeWarn : Tone.soft, reasonShown(meta['why']))
          else if (logic != null && meta['held_rows'] != null)
            Words(heldRows(meta['held_rows'] as int, byNames), Tone.badgeWarn, reasonShown(meta['held_why']))
          else if (logic != null)
            const Words(W.runsHere, Tone.badgeOk, 'Wird aus den Daten allein berechnet, ohne die Mappe, mit demselben Ergebnis'),
          if (logic != null && hasBook)
            Act(W.asPolars, id: 'as.polars', () => _do(() async {
              asPolars = !asPolars;
              if (asPolars) await _loadPolars();
              _changed();
            }), on: asPolars, tip: 'Zeigt unter der Formel, wie Polars sie schreibt (so steht sie im Programm)'),
          if (reads.isNotEmpty) Parts(Lay.line, [const Words('liest: ', Tone.soft), for (final r in reads) _reads('$r', tinted['$r'])]),
          if (own != null) Words(own['logic'] != null ? 'diese Zeile: = ${de(own['logic'])}' : 'diese Zeile: fester Wert', Tone.soft),
        ],
      ]),
      if (!typing && failed != null) Parts(Lay.bar, [Words('Nicht übernommen: ${failed.why}', Tone.warn)]),
      if (!typing && asPolars && logic != null && hasBook)
        switch (polars?['${place.item}/$name']) {
          null => const Parts(Lay.bar, [Words('Für diese Formel gibt es keinen Polars-Text.', Tone.hint)]),
          final Json p when p['how'] == 'rest' => Parts(Lay.bar, [Words('Noch nicht in Polars: ${reasonShown(p['reason'])}', Tone.warn)]),
          final Json p => Words('${p['code']}', Tone.report),
        },
    ];
  }

  /// Reads the formulas of the store as Polars writes them.
  Future<void> _loadPolars() async {
    try {
      polars = {for (final i in list((await _api('polars', {'store': place.store}))['items'])) '${i['region']}/${i['name']}': i};
    } catch (e) {
      polars = const {};
      say('$e', error: true);
    }
  }

  /// Gives a column or cell a formula (none: it is data again). What is wrong with a
  /// formula is said where it was typed, and the formula stays there.
  Future<void> _setLogic(String region, String name, String text) async {
    final logic = en(text.trim().replaceFirst(RegExp(r'^='), '').trim());
    try {
      final r = await _api('set_logic', {'store': place.store, ..._seenOf(place.store), 'region': region, 'name': name, if (logic.isNotEmpty) 'logic': logic});
      wrong = null;
      say(outcome(r));
    } catch (e) {
      wrong = (item: region, name: name, text: text, why: '$e');
    }
    _trying?.cancel();
    draft = seen = _put = null;
    await _show();
  }

  /// What a column reads, as a link to it where it is another table.
  Part _reads(String text, [int? tint]) {
    final other = RegExp(r'^(.+?)(\.|\[)').firstMatch(text)?[1];
    final to = tables.where((t) => t['name'] == other).firstOrNull;
    return to == null ? Words(text, Tone.read, null, tint) : _to(text, Place(place.store, place.level, to['name'] as String), tone: Tone.read);
  }
}
