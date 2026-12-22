part of 'app.dart';

/// A table made from others as its steps (Power Query's »Angewendete Schritte«): beside
/// the data, each step in words; a click shows what the table is after it; a step is
/// moved, taken away, added. A PivotTable is a query whose steps are a source, perhaps a
/// join and a filter, a grouping and a sort: its fields above the grid change those.
extension _Query on App {
  /// Reads what the steps give up to the step picked, where the steps are shown.
  Future<void> _loadQuery() async {
    final t = table;
    if (beside != 'query' || t == null || t['derived'] == null) {
      queryShown = null;
      return;
    }
    final Json spec = (t['derived'] as Map).cast();
    final steps = stepsOf(spec);
    final upto = (queryAt ?? steps.length - 1).clamp(0, steps.length - 1) + 1;
    try {
      queryShown = await backend.call('query_preview', {'store': place.store, 'name': t['name'], 'spec': spec, 'upto': upto, 'limit': 8});
    } catch (e) {
      queryShown = {'error': '$e'};
    }
  }

  /// The table made anew with these steps (and the chart it has).
  Future<void> _setSteps(List<Json> steps, String said) async {
    final Json spec = (table!['derived'] as Map).cast();
    await _change('derive', {
      'name': place.item,
      'spec': {'steps': steps, 'chart': ?spec['chart']},
    }, (_) => said);
  }

  List<Part> _querySide() {
    final t = table;
    if (t == null || t['derived'] == null) {
      return const [Words('Abfrage', Tone.heading), Words('Die Schritte einer Abfrage oder PivotTable stehen hier: zuerst eine zeigen.', Tone.hint)];
    }
    final Json spec = (t['derived'] as Map).cast();
    final steps = stepsOf(spec);
    final at = (queryAt ?? steps.length - 1).clamp(0, steps.length - 1);
    final shown = queryShown;
    final each = list(shown?['steps']);
    Future<void> change(List<Json> next, String said) async {
      queryAt = null;
      await _setSteps(next, said);
    }

    return [
      const Words(W.appliedSteps, Tone.heading),
      for (final (k, s) in steps.indexed)
        Parts(Lay.bar, [
          Act('${k + 1}. ${stepWords(s)}', id: 'query.step', () => _do(() async {
            queryAt = k;
            await _loadQuery();
            _changed();
          }), link: true, on: k == at, note: switch (each.elementAtOrNull(k)) {
            final Json e when e['error'] != null => 'Fehler',
            final Json e => '${e['rows']} Z.',
            _ => null,
          }),
          if (k > 1) Act('↑', id: 'query.up', () => _do(() => change([...steps.take(k - 1), s, steps[k - 1], ...steps.skip(k + 1)], 'Schritt ${k + 1} eine Stelle nach oben.')), tip: 'Eine Stelle früher'),
          if (k > 0) Act('✕', id: 'query.remove', () => _do(() => change([...steps.take(k), ...steps.skip(k + 1)], 'Schritt »${stepWords(s)}« entfernt.')), tip: 'Diesen Schritt entfernen'),
        ]),
      Act(W.addStep, id: 'query.add', null, menu: _stepMenu(steps, at)),
      if (shown?['error'] != null) Words('${shown!['error']}', Tone.warn),
      if (each.elementAtOrNull(at) case final Json e when e['error'] != null) Words('Schritt ${at + 1}: ${e['error']}', Tone.warn),
      if (each.elementAtOrNull(at) case final Json e when e['rows'] != null) ...[
        Words('Nach Schritt ${at + 1}: ${counted(e['rows'] as num, 'Zeile', 'Zeilen')}', Tone.strong),
        if (shown?['sample'] case final num n) Words('Vorschau auf den ersten ${counted(n, 'Zeile', 'Zeilen')} der Quelle', Tone.hint),
        if (list(shown?['rows']) case final rows when rows.isNotEmpty)
          Listing([for (final c in list(e['columns'])) '${c['name']}'], [
            for (final r in rows) ListRow([for (final c in list(e['columns'])) Words(shownAs(r[c['name']], c['dtype']))]),
          ]),
      ],
    ];
  }

  /// The steps that can be added after the step `at` (Power Query's commands).
  List<Act> _stepMenu(List<Json> steps, int at) {
    final names = [for (final c in list(table?['columns'])) if (c['derived'] == true) '${c['name']}'];
    Future<void> add(Json step, String said) async {
      queryAt = null;
      await _setSteps([...steps.take(at + 1), step, ...steps.skip(at + 1)], said);
    }

    Future<String?> ask(String question, [String initial = '']) async {
      final got = (await host.ask(question, initial: initial))?.trim();
      return got == null || got.isEmpty ? null : got;
    }

    List<String> some(String text) => [for (final x in text.split(',')) if (x.trim().isNotEmpty) x.trim()];
    return [
      Act(W.stepFilter, id: 'query.filter', () => _do(() async {
        final got = await ask('Zeilen behalten, für die gilt (z. B. »menge > 2 und region = Nord« oder pl.…):');
        if (got != null) await add({'op': 'filter', 'when': got.startsWith('pl.') ? got : filterExpr(got, names), 'text': got}, 'Gefiltert: $got.');
      })),
      Act(W.stepAdd, id: 'query.add.column', () => _do(() async {
        final got = await ask('Neue Spalte: Name = Ausdruck von Polars (z. B. netto = pl.col("betrag") / 1.19):');
        final eq = got?.indexOf('=') ?? -1;
        if (got != null && eq > 0) await add({'op': 'add', 'name': got.substring(0, eq).trim(), 'expr': got.substring(eq + 1).trim()}, 'Spalte ${got.substring(0, eq).trim()} hinzugefügt.');
      })),
      Act(W.stepSelect, id: 'query.select', () => _do(() async {
        final got = await ask('Diese Spalten behalten (mit Komma getrennt):', names.join(', '));
        if (got != null) await add({'op': 'select', 'columns': some(got)}, 'Spalten gewählt: $got.');
      })),
      Act(W.stepDrop, id: 'query.drop', () => _do(() async {
        final got = await ask('Diese Spalten entfernen (mit Komma getrennt):');
        if (got != null) await add({'op': 'drop', 'columns': some(got)}, 'Spalten entfernt: $got.');
      })),
      Act(W.stepRename, id: 'query.rename', () => _do(() async {
        final got = await ask('Umbenennen: alt = neu (mehrere mit Komma):');
        if (got == null) return;
        final map = {for (final p in some(got)) if (p.contains('=')) p.split('=').first.trim(): p.split('=').last.trim()};
        if (map.isNotEmpty) await add({'op': 'rename', 'columns': map}, 'Umbenannt: $got.');
      })),
      Act(W.stepSort, id: 'query.sort', () => _do(() async {
        final got = await ask('Sortieren nach (Spalte, »absteigend« dahinter für groß nach klein):');
        if (got == null) return;
        final desc = got.toLowerCase().endsWith('absteigend');
        await add({
          'op': 'sort',
          'by': [
            {'column': got.replaceFirst(RegExp(r'\s*absteigend$', caseSensitive: false), '').trim(), 'desc': desc},
          ],
        }, 'Sortiert: $got.');
      })),
      Act(W.stepGroup, id: 'query.group', () => _do(() async {
        final got = await ask('Gruppieren nach (Spalten mit Komma); dazu je Gruppe die Anzahl:');
        if (got != null) {
          await add({
            'op': 'group',
            'by': some(got),
            'values': [
              {'name': 'Anzahl', 'how': 'count'},
            ],
          }, 'Gruppiert nach $got.');
        }
      })),
      Act(W.stepJoin, id: 'query.join', () => _do(() async {
        final other = await ask('Verbinden mit welcher Tabelle? (${[for (final x in tables) if (x['name'] != place.item) x['name']].join(', ')})');
        if (other == null) return;
        final on = await ask('Über welche Spalten? eigene = ihre (z. B. kunde = id):');
        final pairs = [for (final p in some(on ?? '')) p.contains('=') ? [p.split('=').first.trim(), p.split('=').last.trim()] : [p, p]];
        if (pairs.isNotEmpty) await add({'op': 'join', 'table': other, 'on': pairs}, 'Verbunden mit $other.');
      })),
      // A join by a relation of the source: by its name.
      for (final r in list(tables.where((x) => x['name'] == steps.firstOrNull?['table']).firstOrNull?['relations']))
        Act('${W.joinBy} ${r['name']} (${r['table']})', id: 'query.join.relation', () => _do(() => add({'op': 'join', 'relation': r['name']}, 'Verbunden mit ${r['table']} über ${r['name']}.'))),
      Act(W.stepConcat, id: 'query.concat', () => _do(() async {
        final got = await ask('Zeilen welcher Tabellen anfügen? (mit Komma getrennt)');
        if (got != null) await add({'op': 'concat', 'tables': some(got)}, 'Angefügt: $got.');
      })),
      Act(W.stepHead, id: 'query.head', () => _do(() async {
        final got = await ask('Wie viele Zeilen behalten?', '10');
        final n = int.tryParse(got ?? '');
        if (n != null && n > 0) await add({'op': 'head', 'n': n}, 'Erste $n Zeilen.');
      })),
      Act(W.stepUnique, id: 'query.unique', () => _do(() => add({'op': 'unique'}, 'Doppelte Zeilen entfernt.'))),
    ];
  }

  /// A new query of a table: its first step is the table.
  Future<void> _newQuery(String source) async {
    await _deriveNew('${source}_Abfrage', {
      'steps': [
        {'op': 'source', 'table': source},
      ],
    });
    beside = 'query';
    queryAt = null;
    await _loadQuery();
  }
}

/// The steps a table is made by, from either form (as the server's `query::steps_of`).
List<Json> stepsOf(Json spec) {
  if (spec['steps'] is List) return list(spec['steps']);
  return [
    if (spec['source'] != null) {'op': 'source', 'table': spec['source']},
    if ((spec['join'] as Map?)?['table'] != null) {'op': 'join', ...(spec['join'] as Map).cast<String, Object?>()},
    if ('${spec['filter'] ?? ''}'.trim().isNotEmpty) {'op': 'filter', 'when': spec['filter'], 'text': ?spec['filter_text']},
    if (list(spec['values']).isNotEmpty || ((spec['group'] as List?) ?? const []).isNotEmpty) {'op': 'group', 'by': spec['group'] ?? const <Object?>[], 'values': spec['values'] ?? const <Object?>[], 'every': ?spec['every']},
    if (((spec['sort'] as List?) ?? const []).isNotEmpty) {'op': 'sort', 'by': spec['sort']},
  ];
}

/// A spec as the fields of a PivotTable take it (source, join, filter, group, values,
/// sort): of steps that are only those, in that order; else null (a query of other steps).
Json? pivotOf(Json spec) {
  if (spec['steps'] is! List) return spec;
  final steps = stepsOf(spec);
  const order = ['source', 'join', 'filter', 'group', 'sort'];
  var last = -1;
  for (final s in steps) {
    final k = order.indexOf('${s['op']}');
    if (k <= last) return null;
    last = k;
  }
  Json? of(String op) => steps.where((s) => s['op'] == op).firstOrNull;
  // (Joined along a relation: a PivotTable's fields say table and columns, and would lose it.)
  if (of('join')?['relation'] != null) return null;
  return {
    'source': of('source')?['table'],
    if (of('join') case final j?) 'join': {'table': j['table'], 'on': j['on']},
    if (of('filter') case final f?) ...{'filter': f['when'], 'filter_text': ?f['text']},
    if (of('group') case final g?) ...{'group': g['by'], 'values': g['values'], 'every': ?g['every']},
    if (of('sort') case final s?) 'sort': s['by'],
    'chart': ?spec['chart'],
  };
}

/// A step in words, as Power Query names its steps.
String stepWords(Json s) {
  String some(Object? v) => [for (final x in (v as List?) ?? const <Object?>[]) x is Map ? '${x['column'] ?? x['name']}' : '$x'].join(', ');
  return switch (s['op']) {
    'source' => 'Quelle: ${s['table']}',
    'join' => 'Verbunden mit ${s['table']}',
    'filter' => 'Gefilterte Zeilen: ${s['text'] ?? s['when']}',
    'add' => 'Spalte ${s['name']} hinzugefügt',
    'select' => 'Spalten gewählt: ${some(s['columns'])}',
    'drop' => 'Spalten entfernt: ${some(s['columns'])}',
    'rename' => 'Umbenannt: ${[for (final e in ((s['columns'] as Map?) ?? const {}).entries) '${e.key} → ${e.value}'].join(', ')}',
    'cast' => 'Typ von ${s['column']}: ${typeShown('${s['dtype']}')}',
    'group' => some(s['by']).isEmpty ? 'Zusammengefasst' : 'Gruppiert nach ${some(s['by'])}',
    'unnest' => 'Struktur ${s['column']} aufgelöst',
    'nest' => 'Struktur ${s['into']} gebildet',
    'explode' => s['unnest'] == true ? 'Liste ${s['column']} in Zeilen und Spalten' : 'Liste ${s['column']} in Zeilen',
    'implode' => 'Zu Listen je ${some(s['by'])}',
    'split' => 'Spalte ${s['column']} geteilt',
    'unpivot' => 'Entpivotiert: ${some(s['on'])}',
    'pivot' => 'Pivotiert: ${s['on']}',
    'sort' => 'Sortiert: ${some(s['by'])}',
    'unique' => 'Duplikate entfernt',
    'head' => 'Erste ${s['n']} Zeilen',
    'concat' => 'Angefügt: ${some(s['tables'])}',
    _ => '${s['op']}',
  };
}
