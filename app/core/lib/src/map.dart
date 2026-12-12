part of 'app.dart';

/// The database as a whole (Ansicht › Datenbank): each table a box with its kind, rows,
/// key and measures; lines for the relations between tables and, dashed, for the tables a
/// query or PivotTable is made from. Tables of data stand left, what is made from them to
/// the right of what it is made from. A box pressed shows its table.
extension _Map on App {
  Future<void> _loadMap() async {
    database = list((await _api('database', {'store': place.store}))['tables']);
  }

  void _showMap() => _do(() async {
    mapPage = !mapPage;
    if (mapPage) await _loadMap();
    _changed();
  });

  List<Part> _mapPage() {
    final all = database;
    if (all.isEmpty) return const [Parts(Lay.page, [Words('Die Datenbank hat noch keine Tabellen.', Tone.hint)])];
    // Each table in the column of how far it is made from others.
    final depth = <String, int>{};
    int of(String name, [Set<String> seen = const {}]) {
      if (depth[name] case final d?) return d;
      final t = all.where((x) => x['name'] == name).firstOrNull;
      final sources = [for (final s in (t?['sources'] as List?) ?? const <Object?>[]) '$s'];
      final d = sources.isEmpty || seen.contains(name) ? 0 : 1 + sources.map((s) => of(s, {...seen, name})).fold<int>(0, (a, b) => a > b ? a : b);
      return depth[name] = d;
    }

    for (final t in all) {
      of('${t['name']}');
    }
    const w = 210.0, gapX = 90.0, gapY = 26.0, line = 16.0;
    final at = <String, (double, double, double)>{};
    final heights = <int, double>{};
    final boxes = <DiagramBox>[];
    for (final t in [...all]..sort((a, b) => (depth['${a['name']}']!).compareTo(depth['${b['name']}']!))) {
      final name = '${t['name']}', d = depth[name]!;
      final lines = [
        switch (t['kind']) {
          'pivot' => 'PivotTable · ${counted(t['rows'] as num, 'Zeile', 'Zeilen')}',
          'query' => 'Abfrage · ${counted(t['rows'] as num, 'Zeile', 'Zeilen')}',
          'cells' => 'Einzelwerte',
          _ => 'Tabelle · ${counted(t['rows'] as num, 'Zeile', 'Zeilen')}',
        },
        if ((t['key'] as List?)?.isNotEmpty ?? false) 'Schlüssel: ${(t['key'] as List).join(', ')}',
        if ((t['measures'] as List?)?.isNotEmpty ?? false) 'Kennzahlen: ${(t['measures'] as List).join(', ')}',
      ];
      final broken = (t['broken'] as num?)?.toInt() ?? 0;
      final h = 44 + line * lines.length + (broken > 0 ? line : 0) + 10;
      final x = 20 + d * (w + gapX), y = heights[d] ?? 20.0;
      heights[d] = y + h + gapY;
      at[name] = (x, y, h);
      boxes.add(DiagramBox(x, y, w, h, Act(name, id: 'map.table', () => _do(() async {
        mapPage = false;
        await _go(Place(place.store, Level.data, name));
      }), tip: 'Die Tabelle $name zeigen'), lines, tone: t['kind'] == 'table' || t['kind'] == 'cells' ? Tone.table : Tone.block, warn: broken > 0 ? '${counted(broken, 'Zeile verstößt', 'Zeilen verstoßen')} gegen Regeln' : null));
    }
    // A line from the right of one box to the left of another (or around, in one column).
    List<(double, double)> between(String a, String b) {
      final (ax, ay, ah) = at[a]!;
      final (bx, by, bh) = at[b]!;
      if (bx > ax) return [(ax + w, ay + ah / 2), (bx, by + bh / 2)];
      if (bx < ax) return [(ax, ay + ah / 2), (bx + w, by + bh / 2)];
      return [(ax + w, ay + ah / 2), (ax + w + 30, (ay + by + ah / 2 + bh / 2) / 2), (bx + w, by + bh / 2)];
    }

    final links = <DiagramLink>[
      for (final t in all)
        for (final r in list(t['relations']))
          if (at.containsKey('${r['table']}')) DiagramLink(between('${t['name']}', '${r['table']}'), '${r['name']}: ${(r['columns'] as List).join(', ')} → ${(r['to'] as List).join(', ')}'),
      for (final t in all)
        for (final s in (t['sources'] as List?) ?? const <Object?>[])
          if (at.containsKey('$s')) DiagramLink(between('$s', '${t['name']}'), 'liest', dashed: true),
    ];
    final width = 40 + (depth.values.fold<int>(0, (a, b) => a > b ? a : b) + 1) * (w + gapX);
    final height = heights.values.fold(0.0, (a, b) => a > b ? a : b) + 20;
    return [
      Parts(Lay.page, [
        Words('Datenbank: ${counted(all.length, 'Tabelle', 'Tabellen')}', Tone.title),
        const Words('Tabellen links, was aus ihnen gemacht ist, rechts davon; durchgezogen die Beziehungen, gestrichelt, woraus eine Abfrage oder PivotTable liest. Ein Klick auf eine Tabelle zeigt sie.', Tone.hint),
        Diagram(boxes, links, width, height),
      ]),
    ];
  }
}
