part of 'app.dart';

/// Keys of tables and relations between them (Excel's »Daten › Beziehungen«): beside the
/// data, the key of the table shown and its relations, those that could be, one to add.
extension _Relations on App {
  /// Reads the relations that could be, where the relations are shown.
  Future<void> _loadRelations() async {
    final t = table;
    if (beside != 'relations' || t == null || t['kind'] == 'cells' || t['derived'] != null) {
      proposedRelations = const [];
      return;
    }
    try {
      proposedRelations = list((await backend.call('relations_proposed', {'store': place.store, 'region': t['name']}))['proposed']);
    } catch (_) {
      proposedRelations = const [];
    }
  }

  List<Part> _relationsSide() {
    final t = table;
    if (t == null || t['kind'] == 'cells' || t['derived'] != null) {
      return const [Words(W.relations, Tone.heading), Words('Beziehungen hat eine Tabelle mit Daten: zuerst eine zeigen.', Tone.hint)];
    }
    final name = '${t['name']}';
    final key = [for (final k in (t['key'] as List?) ?? const <Object?>[]) '$k'];
    final rels = list(t['relations']);
    String said(Json r) => '${(r['columns'] as List).join(', ')} → ${r['table']}[${(r['to'] as List).join(', ')}]';
    return [
      const Words(W.relations, Tone.heading),
      Parts(Lay.bar, [
        const Words('Schlüssel:', Tone.soft),
        Entry(key.join(', '), (text) {
          final columns = [for (final c in text.split(',')) if (c.trim().isNotEmpty) c.trim()];
          _do(() => _change('set_key', {'region': name, 'columns': columns}, (_) => columns.isEmpty ? 'Tabelle $name ohne Schlüssel.' : 'Schlüssel von $name: ${columns.join(', ')}.'));
        }, hint: 'Spalten, die jede Zeile benennen', tip: 'Die Spalten, deren Werte sagen, welche Zeile es ist (wie eine Kundennummer)'),
      ]),
      if (rels.isEmpty) const Words('Noch keine Beziehung.', Tone.soft),
      for (final r in rels)
        Parts(Lay.bar, [
          Words('${r['name']}: ${said(r)}'),
          Act('✕', id: 'relation.drop', () => _do(() => _change('drop_relation', {'region': name, 'name': r['name']}, (_) => 'Beziehung ${r['name']} entfernt.')), tip: 'Diese Beziehung entfernen'),
        ]),
      Act(W.newRelation, id: 'relation.new', () => _do(() async {
        final columns = (await host.ask('Neue Beziehung: welche Spalte(n) von $name?'))?.trim();
        if (columns == null || columns.isEmpty) return;
        final other = (await host.ask('Zu welcher Tabelle? (${[for (final x in tables) if (x['name'] != name && x['kind'] == 'table') x['name']].join(', ')})'))?.trim();
        if (other == null || other.isEmpty) return;
        final to = (await host.ask('Welche Spalte(n) von $other? (leer: ihr Schlüssel)'))?.trim() ?? '';
        List<String> some(String s) => [for (final c in s.split(',')) if (c.trim().isNotEmpty) c.trim()];
        await _change('set_relation', {
          'region': name,
          'relation': {'columns': some(columns), 'table': other, if (to.isNotEmpty) 'to': some(to)},
        }, (_) => 'Beziehung von $name zu $other angelegt.');
      }), tip: 'Wie in Excel: Tabelle, Spalte, verwandte Tabelle, verwandte Spalte'),
      if (proposedRelations.isNotEmpty) ...[
        const Words('Vorgeschlagen', Tone.soft),
        for (final p in proposedRelations)
          Act('${said(p)} übernehmen', id: 'relation.take', () => _do(() => _change('set_relation', {'region': name, 'relation': p}, (_) => 'Beziehung ${p['name']} angelegt.')), tip: 'Alle Werte von ${(p['columns'] as List).join(', ')} stehen in ${p['table']}[${(p['to'] as List).join(', ')}]'),
      ],
    ];
  }

  /// The columns of the tables at the other end of the relations of the table shown, each
  /// to bring beside its rows (a formula that looks it up).
  List<Act> _broughtOver() {
    final t = table;
    final out = <Act>[];
    for (final r in list(t?['relations'])) {
      final other = tables.where((x) => x['name'] == r['table']).firstOrNull;
      out.add(Act('${r['table']} (${r['name']})', null, id: 'lookup.relation', menu: [
        for (final c in list(other?['columns']))
          if (!(r['to'] as List).contains(c['name']))
            Act('${c['name']}', id: 'lookup.column', () => _do(() => _change('lookup_column', {'region': t!['name'], 'relation': r['name'], 'column': c['name']}, (_) => 'Spalte ${c['name']} aus ${r['table']} geholt.'))),
      ]));
    }
    return out;
  }
}
