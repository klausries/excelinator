part of 'app.dart';

/// The controls of the app that only read or look (and lay out one's own screen): what
/// one who may only read keeps. Every other control with an id changes something.
const readingIds = {
  'all.values', 'as.polars', 'between', 'book', 'card', 'check', 'close', 'copy.table', 'data', 'filter.values', 'for.developers', //
  'formulas', 'gallery.menu', 'gallery.menu.line', 'gallery.off', 'gallery.on', 'greater.than', 'history', 'legend', 'less.than', //
  'program', 'show', 'show.off', 'sort.down', 'sort.up', 'start', 'state.now', 'unfilter', 'unsort', 'open.folder',
};

/// A screen as one who may only read sees it: no cell, name, formula or table to type
/// into, nothing to paste, fill, drag or drop, and no control that changes the data.
/// What one looks at stays: tables, sheets, formulas, filters, sorting, the history.
Screen readOnly(Screen s) => Screen(
  head: _reading(s.head, head: true),
  ribbon: switch (s.ribbon) {
    final r? => Ribbon([
      for (final t in r.tabs)
        RibbonTab(t.name, [
          for (final g in t.groups)
            if (_reading(g.parts) case final kept when kept.isNotEmpty) RibbonGroup(g.name, kept),
        ], context: t.context, open: t.open, tip: t.tip),
    ], r.at, r.choose),
    null => null,
  },
  side: _reading(s.side),
  main: _reading(s.main),
  foot: [for (final a in s.foot) ?_act(a)],
  messages: s.messages,
  busy: s.busy,
);

Act? _act(Act a) {
  if (a.id != null && !readingIds.contains(a.id)) return null;
  final menu = [for (final m in a.menu) ?_act(m)];
  if (a.run == null && a.menu.isNotEmpty && menu.where((m) => m.label.isNotEmpty).isEmpty) return null;
  return Act(a.label, a.run, id: a.id, tip: a.tip, on: a.on, link: a.link, href: a.href, note: a.note, tone: a.tone, menu: menu, share: a.share);
}

List<Part> _reading(List<Part> parts, {bool head = false}) => [
  for (final p in parts)
    if (_part(p, head) case final kept?) kept,
];

Part? _part(Part p, bool head) => switch (p) {
  Act a => _act(a),
  // Searching and the command field look; any other field types into the data.
  Entry e when e.key != null || e.hint.startsWith('Suchen') || e.hint.startsWith('Werte suchen') => e,
  Entry e => e.value.isEmpty ? null : Words(e.value, e.mono ? Tone.mono : Tone.plain, e.tip),
  Parts p => Parts(p.lay, _reading(p.kids, head: head)),
  // The store to look at is chosen in the head; elsewhere a choice changes how a table is made.
  Pick k when head => k,
  Pick k => Words(k.options.where((o) => o.$1 == k.value).firstOrNull?.$2 ?? '', Tone.soft),
  Landing l => Words(l.text, Tone.hint),
  DataGrid g => DataGrid(
    cols: [
      for (final c in g.cols)
        if (!c.fresh) Col(c.name, label: c.label, type: c.type, ground: c.ground, calc: c.calc, tip: c.tip, mark: c.mark, sort: c.sort, filter: c.filter, width: c.width, resize: c.resize, pick: c.pick, tint: c.tint),
    ],
    rows: g.rows,
    head: g.head,
    cell: (r, k) {
      final c = g.cell(r, k);
      return Cell(c.text, number: c.number, ground: c.ground, tip: c.tip, tap: c.tap);
    },
    foot: g.foot,
    more: g.more == null ? null : _act(g.more!),
    nav: g.nav,
    copied: g.copied,
    frozen: g.frozen,
    menu: g.menu == null ? null : (r, k) => [for (final a in g.menu!(r, k)) ?_act(a)],
    editing: g.editing,
  ),
  _ => p,
};
