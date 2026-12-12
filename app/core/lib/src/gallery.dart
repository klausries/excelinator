/// One screen with every kind of part in every way it is shown: every [Lay], every
/// [Tone], every [Ground], an act on and off, with a menu and as a link, a field, a pick,
/// a listing, both grids. The surfaces draw it in a test of their own (T7 of the build
/// plan): what one of them does not draw, or draws without its words, shows there first.
library;

import 'parts.dart';

/// The kinds of [Part] a surface must draw: what [gallery] shows of each, by name.
const partKinds = ['Parts', 'Words', 'Landing', 'Gap', 'Act', 'Entry', 'Pick', 'Listing', 'DataGrid', 'SheetGrid', 'Chart', 'Diagram', 'Ribbon'];

/// The words every surface must show of the gallery (one of each kind and way).
List<String> galleryWords() => [
  for (final t in Tone.values) 'Ton ${t.name}',
  for (final l in Lay.values) 'Lage ${l.name}',
  'Knopf an', 'Knopf aus', 'Knopf mit Menü', 'Verweis', 'Feld', 'Wahl eins', 'Kopf eins', 'Zeile eins',
  for (final g in Ground.values) 'Grund ${g.name}',
  'Zelle A1', 'Hier etwas einfügen', 'Diagramm eins', 'Reiter eins', 'Gruppe eins', 'Knopf im Band',
];

Screen gallery({void Function(String what)? did}) {
  void done(String what) => did?.call(what);
  final grounds = Ground.values;
  return Screen(
    head: [
      const Words('Ton brand', Tone.brand),
      Act('Knopf an', () => done('on'), id: 'gallery.on', on: true, tip: 'Ein Knopf, der an ist'),
      Act('Knopf aus', null, id: 'gallery.off', tip: 'Ein Knopf, der nichts tut'),
      Act('Knopf mit Menü', null, id: 'gallery.menu', menu: [Act('Zeile im Menü', () => done('menu'), id: 'gallery.menu.line'), Act.line, Act('Noch eine', () => done('menu2'))]),
      const Gap(),
      Act('Verweis', () => done('link'), link: true, href: '#/gallery'),
    ],
    ribbon: Ribbon(
      [
        RibbonTab('Datei', const [], open: () => done('file')),
        RibbonTab('Reiter eins', [
          RibbonGroup('Gruppe eins', [Act('Knopf im Band', () => done('ribbon'), id: 'gallery.ribbon'), Act('Noch einer', null)]),
          RibbonGroup('Gruppe zwei', [Act('Mit Menü', null, menu: [Act('Zeile', () => done('ribbon menu'))])]),
        ]),
        RibbonTab('Reiter zwei', const []),
        RibbonTab('Reiter im Zusammenhang', const [], context: true),
      ],
      'Reiter eins',
      (tab) => done('tab $tab'),
    ),
    side: [
      Act('Tabelle eins', () => done('side'), link: true, note: 'Tabelle', share: .4),
      const Words('Ton read', Tone.read),
    ],
    main: [
      for (final l in Lay.values)
        Parts(l, [
          Words('Lage ${l.name}', Tone.strong),
          const Gap(rule: true),
          Act('Knopf in ${l.name}', () => done(l.name)),
        ]),
      Parts(Lay.lines, [
        for (final t in Tone.values) Words('Ton ${t.name}', t, 'Ein Text im Ton ${t.name}', t == Tone.plain ? 1 : null),
      ]),
      Parts(Lay.bar, [
        Entry('Feld', (text) => done('entry $text'), hint: 'Hier tippen', tip: 'Ein Feld'),
        Pick(const [('1', 'Wahl eins'), ('2', 'Wahl zwei')], '1', (v) => done('pick $v'), hint: 'Eine Wahl'),
      ]),
      Listing(const ['Kopf eins', 'Kopf zwei'], [
        ListRow([const Words('Zeile eins'), Act('In der Liste', () => done('listing'))], on: true),
        ListRow(const [Words('Zeile zwei'), Words('2', Tone.mono)]),
      ]),
      DataGrid(
        cols: [
          for (final g in grounds) Col('Grund ${g.name}', type: 'Text', ground: g, calc: g == Ground.calc, sort: (_) => done('sort'), filter: Entry('', (_) {}, hint: 'Filter')),
        ],
        rows: 2,
        head: (r) => RowHead('${r + 1}', pick: () => done('row $r')),
        cell: (r, c) => Cell('${grounds[c].name} $r', ground: grounds[c], number: c == 1, edit: (_) => done('edit')),
        foot: [for (final _ in grounds) const Cell('')],
      ),
      SheetGrid(
        rows: 2,
        cols: 2,
        colName: (c) => String.fromCharCode(65 + c),
        width: (_) => null,
        cell: (r, c) => SheetCell(r == 0 && c == 0 ? 'Zelle A1' : '', bold: r == 0, fill: c == 1 ? '#ffee99' : null, region: r == 1 ? Tone.table : null),
        anchor: (_, _) => null,
        at: (0, 0),
      ),
      Landing('Hier etwas einfügen', paste: (text) => done('paste')),
      const Chart(ChartKind.bar, 'Diagramm eins', [('Nord', 15, '15'), ('Ost', 7, '7'), ('Süd', 23, '23')]),
      Diagram(
        [
          DiagramBox(20, 20, 210, 72, Act('Kunden', () {}), const ['Tabelle · 2 Zeilen', 'Schlüssel: id'], tone: Tone.table),
          DiagramBox(320, 20, 210, 72, Act('Bestellungen', () {}), const ['Tabelle · 3 Zeilen'], tone: Tone.table, warn: '1 Zeile verstößt gegen Regeln'),
        ],
        const [DiagramLink([(320, 56), (230, 56)], 'kunde: kunde_id → id'), DiagramLink([(230, 70), (320, 70)], 'liest', dashed: true)],
        560,
        120,
      ),
    ],
    foot: [Act('Blatt eins', () => done('tab'), on: true), Act('Blatt zwei', () => done('tab2'))],
    messages: [Message('Eine Meldung'), Message('Ein Fehler', error: true)],
    busy: false,
  );
}
