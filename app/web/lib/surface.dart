/// The screens of the app as HTML: each kind of part is drawn here once. The classes
/// are those of `web/app.css`.
library;

import 'dart:js_interop';

import 'package:jaspr/dom.dart' show RawText;
import 'package:jaspr/jaspr.dart';
import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';

import 'host.dart';

/// An element: its tag with classes (`td.num.calc`), attributes (null and false are
/// left out), events, and children (components, texts; null is left out).
Component h(String tag, [Map<String, Object?> attrs = const {}, List<Object?> kids = const [], Map<String, EventCallback>? on, Key? key]) {
  final [name, ...classes] = tag.split('.');
  return Component.element(
    tag: name,
    key: key,
    classes: [...classes, attrs['class']].where((c) => c != null && c != '').join(' ').nullIfEmpty,
    attributes: {
      for (final e in attrs.entries)
        if (e.key != 'class' && e.value != null && e.value != false) e.key: e.value == true ? '' : '${e.value}',
    },
    events: on,
    children: [
      for (final k in kids)
        if (k is Component) k else if (k != null) Component.text('$k'),
    ],
  );
}

extension on String {
  String? get nullIfEmpty => isEmpty ? null : this;
}

Map<String, EventCallback> click(void Function()? run) => {
  if (run != null)
    'click': (e) {
      e.preventDefault();
      run();
    },
};

/// Shows a menu at a place of the page (the surface sets it while it is on the page).
void Function(num x, num y, List<Act> lines)? openMenu;

/// The right button of the mouse asks what can be done here: a menu, where there is one.
Map<String, EventCallback> asks(List<Act> Function() menu) => {
  'contextmenu': (e) {
    final lines = menu();
    if (lines.isEmpty) return;
    e.preventDefault();
    e.stopPropagation();
    openMenu?.call((e as web.MouseEvent).clientX, e.clientY, lines);
  },
};

/// The app on the page: head, side, content, and what was said.
class Surface extends StatefulComponent {
  const Surface(this.app, this.host, {super.key});
  final App app;
  final PageHost host;

  @override
  State<Surface> createState() => _SurfaceState();
}

class _SurfaceState extends State<Surface> {
  /// The menu that is open: where, and its lines.
  (num, num, List<Act>)? menu;

  /// The tab at the foot whose name is being typed.
  String? naming;

  @override
  void initState() {
    super.initState();
    component.app.listen(() => setState(() {}));
    component.host.changed = () => setState(() {});
    openMenu = (x, y, lines) {
      // (Where the cursor of the keyboard was: it goes back there when the menu closes.)
      if (menu == null) _before = web.document.activeElement as web.HTMLElement?;
      setState(() => menu = (x, y, lines));
      Future.microtask(() => (web.document.querySelector('.menu button:not([disabled])') as web.HTMLElement?)?.focus());
    };
    // The keys of Excel (Strg/⌘ S, T, H, Z, Y, Strg+Umschalt+L, F9, Alt+F1: see `keysOf`); not
    // while a field is typed into, but for saving.
    web.document.addEventListener('keydown', ((web.KeyboardEvent k) {
      final field = web.document.activeElement?.tagName == 'INPUT';
      final ctrl = k.ctrlKey || k.metaKey;
      if (field && !(ctrl && k.key.toLowerCase() == 's')) return;
      if (component.app.key(k.key, ctrl: ctrl, shift: k.shiftKey, alt: k.altKey)) k.preventDefault();
    }).toJS);
    // F6 goes from one part of the page to the next: the head, the grid, the tabs below.
    web.document.addEventListener('keydown', ((web.KeyboardEvent k) {
      if (k.key != 'F6') return;
      k.preventDefault();
      final parts = [for (final q in const ['header input.command', '#grid', '#sheets a.tab']) web.document.querySelector(q) as web.HTMLElement?].nonNulls.toList();
      if (parts.isEmpty) return;
      final at = parts.indexWhere((p) => p.contains(web.document.activeElement));
      parts[(at + (k.shiftKey ? parts.length - 1 : 1)) % parts.length].focus();
    }).toJS);
  }

  web.HTMLElement? _before;

  /// A tab at the foot (a sheet, a table): a double click types its name, the right
  /// button of the mouse offers what else there is.
  Component _tab(Act a) {
    if (naming == a.label && a.rename != null) {
      void end() => setState(() => naming = null);
      return Field(
        Entry(a.label, (text) {
          end();
          a.rename!(text);
        }),
        classes: 'tabname',
        start: true,
        cancel: end,
        key: ValueKey('name of ${a.label}'),
      );
    }
    return h('a.tab', {'class': '${a.on ? 'on' : ''} ${a.label == '+' ? 'add' : ''}', 'href': a.href ?? '#', 'title': a.tip, 'role': 'tab', 'aria-selected': '${a.on}', 'aria-label': a.label == '+' ? 'Neue Tabelle' : null}, [a.label], {
      ...click(a.run),
      if (a.rename != null) 'dblclick': (_) => setState(() => naming = a.label),
      ...asks(() => a.menu),
    });
  }

  /// The open menu over the page: a press on a line does it (or shows the lines it
  /// opens), a press beside it closes it.
  Component _menu((num, num, List<Act>) m) {
    final (x, y, lines) = m;
    void close() {
      setState(() => menu = null);
      _before?.focus();
    }

    /// The keys of a menu: the arrows go through its lines, Escape closes it.
    void key(web.Event e) {
      final k = e as web.KeyboardEvent;
      final all = [for (var i = 0, list = web.document.querySelectorAll('.menu button:not([disabled])'); i < list.length; i++) list.item(i) as web.HTMLElement];
      final at = all.indexWhere((b) => b == web.document.activeElement);
      if (k.key == 'Escape') {
        k.preventDefault();
        close();
      } else if (all.isNotEmpty && (k.key == 'ArrowDown' || k.key == 'ArrowUp' || k.key == 'Tab')) {
        k.preventDefault();
        all[(at + (k.key == 'ArrowUp' || (k.key == 'Tab' && k.shiftKey) ? all.length - 1 : 1)) % all.length].focus();
      } else if (k.key == 'ArrowRight' && at >= 0 && all[at].querySelector('small') != null) {
        all[at].click();
      }
    }
    final left = x.clamp(0, web.window.innerWidth - 250), top = y.clamp(0, (web.window.innerHeight - 30 * lines.length - 16).clamp(0, 100000));
    return h(
      'div.menuback',
      {},
      [
        h(
          'div.menu',
          {'style': 'left:${left}px;top:${top}px', 'role': 'menu'},
          [
            for (final a in lines)
              if (a.label.isEmpty)
                h('hr')
              else
                h(
                  'button',
                  {'class': a.on ? 'on' : '', 'disabled': a.run == null && a.menu.isEmpty, 'title': a.tip, 'role': a.on ? 'menuitemradio' : 'menuitem', 'aria-checked': a.on ? 'true' : null, 'aria-haspopup': a.menu.isNotEmpty ? 'menu' : null, 'data-id': a.id},
                  [
                    h('span', {}, [a.label]),
                    if (a.menu.isNotEmpty) h('small', {}, ['▸']),
                  ],
                  {
                    'click': (e) {
                      e.stopPropagation();
                      if (a.menu.isNotEmpty) return openMenu!(x, y, a.menu);
                      close();
                      a.run?.call();
                    },
                  },
                ),
          ],
        ),
      ],
      {
        'click': (_) => close(),
        'keydown': key,
        'contextmenu': (e) {
          e.preventDefault();
          close();
        },
      },
    );
  }

  @override
  Component build(BuildContext context) {
    final s = component.app.screen;
    web.document.body?.classList.toggle('busy', s.busy);
    final last = s.messages.lastOrNull;
    return Component.fragment([
      // The head is one line: the app, the store, the field for commands, and on the
      // right what is done with the store as a whole.
      h('header', {'id': 'head'}, [h('div.title', {}, s.head.map(draw).toList()), if (s.ribbon case final r?) draw(r)]),
      h('div.body', {}, [
        h('nav', {'id': 'side'}, [for (final p in s.side) p is Act ? _item(p) : p is Words && p.tone == Tone.soft ? h('p.about', {}, [p.text]) : p is Words && p.tone == Tone.hint ? h('p.about.hint', {}, [p.text]) : draw(p)]),
        h(
          'main',
          {'id': 'main'},
          [
            ...s.main.map(draw),
            if (s.foot.isNotEmpty) h('div.sheettabs', {'id': 'sheets', 'role': 'tablist', 'aria-label': 'Tabellen'}, s.foot.map(_tab).toList()),
          ],
        ),
      ]),
      h(
        'footer',
        {'id': 'status', 'role': 'status', 'aria-live': 'polite'},
        [
          h('span', {'class': last?.error == true ? 'error' : ''}, [s.busy ? 'Arbeitet …' : last?.text ?? 'Bereit']),
        ],
      ),
      h(
        'div',
        {'id': 'toasts', 'role': 'alert'},
        [
          // (What went well stands in the line at the foot; what went wrong also here,
          // the last of it.)
          if (s.messages.where((m) => m.error).lastOrNull case final m?) h('div.toast.error', {}, [m.text]),
        ],
      ),
      if (menu case final m?) _menu(m),
      if (component.host.question case final q?) _dialog(q, component.host.answer),
    ]);
  }
}

/// A question to the person, over the page: a text to type, or yes or no.
Component _dialog(Question q, void Function(String?) answer) => h('div.modal', {}, [
  h('div.dialog', {}, [
    h('p', {}, [q.text]),
    if (q.input) Field(Entry(q.initial, answer, enterOnly: true), start: true, cancel: () => answer(null), key: ValueKey(q)),
    h('div.buttons', {}, [
      h('button', {}, ['Abbrechen'], click(() => answer(null))),
      h('button.on', {}, ['OK'], click(() => answer(q.input ? (web.document.querySelector('.dialog input') as web.HTMLInputElement).value : ''))),
    ]),
  ]),
]);

/// A table or sheet in the list at the side.
Component _item(Act a) => a.link
    ? h(
        'a.item',
        {
          'class': '${a.on ? 'on' : ''} ${a.tone == Tone.soft ? 'soft' : ''} ${a.run == null ? 'still' : ''}',
          'href': a.href ?? '#',
          'title': a.tip,
          // (How much of the whole it stands for: a bar behind it.)
          'style': a.share == null ? null : 'background-image:linear-gradient(to right,var(--pick) ${(a.share! * 100).round()}%,transparent ${(a.share! * 100).round()}%)',
        },
        [
          h('span', {}, [a.label]),
          if (a.note != null) h('small', {}, [a.note]),
        ],
        click(a.run ?? () {}),
      )
    : h('div.sidebutton', {}, [draw(a)]);

const _lays = {Lay.bar: 'div.bar', Lay.formula: 'div.formula', Lay.page: 'div.pad', Lay.lines: 'div.lines', Lay.line: 'span.line', Lay.tabs: 'span.tabs', Lay.well: 'span.well'};

const _tones = {
  Tone.plain: 'span',
  Tone.brand: 'b.brand',
  Tone.title: 'h2',
  Tone.heading: 'h3',
  Tone.strong: 'b',
  Tone.soft: 'small',
  Tone.hint: 'span.hint',
  Tone.warn: 'small.warn',
  Tone.badgeWarn: 'span.badge.warn',
  Tone.badgeOk: 'span.badge.ok',
  Tone.mono: 'code',
  Tone.report: 'pre',
  Tone.read: 'span.read',
  Tone.table: 'span.chip.table',
  Tone.cells: 'span.chip.cells',
  Tone.block: 'span.chip.block',
};

Component draw(Part p) => switch (p) {
  // On a page, plain words are a paragraph.
  Parts(lay: Lay.page) => h(_lays[Lay.page]!, {}, [
    for (final k in p.kids) k is Words && k.tone == Tone.plain ? h('p', {}, [k.text]) : draw(k),
  ]),
  Parts() => h(_lays[p.lay]!, {}, p.kids.map(draw).toList(), {
    // What is dragged over it may be let go here, and is taken.
    if (p.drop != null) ...{
      'dragover': (e) {
        e.preventDefault();
        (e.currentTarget as web.Element).classList.add('over');
      },
      'dragleave': (e) => (e.currentTarget as web.Element).classList.remove('over'),
      'drop': (e) {
        e.preventDefault();
        (e.currentTarget as web.Element).classList.remove('over');
        final token = (e as web.DragEvent).dataTransfer?.getData('text/plain') ?? '';
        if (token.isNotEmpty) p.drop!(token);
      },
    },
  }),
  Words() => h(_tones[p.tone]!, {'title': p.tip, 'class': p.tint == null ? '' : 'tint t${p.tint}'}, [p.text]),
  Landing() => Land(p),
  Gap(rule: true) => h('span.rule'),
  Gap() => h('span.grow'),
  Act(link: true) => h('a', {'class': _tones[p.tone]!.split('.').skip(1).join(' '), 'href': p.href ?? '#', 'title': p.tip, 'data-id': p.id}, [p.label], click(p.run)),
  Act() => h(
    'button',
    {'class': '${p.on ? 'on' : ''} ${p.drag != null ? 'chip' : ''}', 'disabled': p.run == null && p.menu.isEmpty, 'title': p.tip, 'draggable': p.drag == null ? null : 'true', 'data-drag': p.drag, 'data-id': p.id},
    [p.label],
    {
      // Without something of its own to do, a press shows its menu under it.
      if (p.run != null)
        ...click(p.run)
      else if (p.menu.isNotEmpty)
        'click': (e) {
          final box = (e.currentTarget as web.Element).getBoundingClientRect();
          openMenu?.call(box.left, box.bottom, p.menu);
        },
      if (p.drag != null) 'dragstart': (e) => (e as web.DragEvent).dataTransfer?.setData('text/plain', p.drag!),
    },
  ),
  Entry() => Field(p),
  Ribbon() => _ribbon(p),
  Pick() => h(
    'select',
    {'title': p.hint},
    [
      h('option', {'value': '', 'disabled': true, 'selected': p.value == null}, [p.hint]),
      for (final (value, label) in p.options) h('option', {'value': value, 'selected': value == p.value}, [label]),
    ],
    {
      'change': (e) {
        final select = e.target as web.HTMLSelectElement, value = select.value;
        // (A choice that adds something is free again once it is made.)
        if (p.value == null) select.value = '';
        p.pick(value);
      },
    },
  ),
  Listing() => h(
    'table.plain',
    {'class': p.wide ? 'wide' : ''},
    [
      if (p.head.isNotEmpty)
        h('tr', {}, [
          for (final t in p.head) h('th', {}, [t]),
        ]),
      for (final r in p.rows)
        h(
          'tr',
          {'class': r.on ? 'on' : ''},
          [
            for (final c in r.cells) h('td', {'class': c is Words && RegExp(r'^\d+$').hasMatch(c.text) ? 'num' : ''}, [draw(c)]),
          ],
        ),
    ],
  ),
  DataGrid() => Grid(p),
  SheetGrid() => _sheet(p),
  // The map of a database: the lines drawn underneath, the boxes (their names to press) over them.
  Diagram() => h('div.diagram', {'style': 'width:${p.width}px;height:${p.height}px'}, [
    RawText(_diagramSvg(p)),
    for (final b in p.boxes)
      h('div.box ${b.tone.name}', {'style': 'left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px'}, [
        draw(b.act),
        for (final l in b.lines) h('div.line', {}, [l]),
        if (b.warn != null) h('div.warn', {}, [b.warn!]),
      ]),
  ]),
  // The picture in the page (its words are text of it), and to keep as an image.
  Chart() => h('figure.chart', {}, [
    RawText(chartSvg(p, theme: 'vars')),
    h('button.save', {'data-id': 'chart.save', 'title': 'Als PNG-Bild in hellen Farben'}, [W.saveChart], click(() => _savePicture(p))),
  ]),
};

/// The lines of a diagram as SVG: each with an arrow at its end and its words at its middle.
String _diagramSvg(Diagram d) {
  String esc(String t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  final out = StringBuffer('<svg width="${d.width}" height="${d.height}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>');
  for (final l in d.links) {
    final pts = l.points.map((p) => '${p.$1},${p.$2}').join(' ');
    final mid = l.points[l.points.length ~/ 2 - (l.points.length.isEven ? 1 : 0)];
    final end = l.points.last;
    out.write('<polyline points="$pts" fill="none" stroke="currentColor" stroke-width="1.4"${l.dashed ? ' stroke-dasharray="5 4"' : ''} marker-end="url(#arrow)"/>');
    out.write('<text x="${(mid.$1 + end.$1) / 2}" y="${(mid.$2 + end.$2) / 2 - 4}" font-size="11" text-anchor="middle" fill="currentColor">${esc(l.label)}</text>');
  }
  out.write('</svg>');
  return '$out';
}

/// A chart as a PNG image, downloaded: drawn from its SVG at twice its size.
void _savePicture(Chart c) {
  final img = web.HTMLImageElement();
  img.onload = ((web.Event _) {
    final canvas = web.HTMLCanvasElement()
      ..width = 1280
      ..height = 560;
    (canvas.getContext('2d')! as web.CanvasRenderingContext2D).drawImage(img, 0, 0, 1280, 560);
    canvas.toBlob(((web.Blob? blob) {
      if (blob == null) return;
      final link = web.HTMLAnchorElement()
        ..href = web.URL.createObjectURL(blob)
        ..download = '${c.title.replaceAll(RegExp(r'[\\/:*?"<>|]'), '_')}.png';
      link.click();
      web.URL.revokeObjectURL(link.href);
    }).toJS, 'image/png');
  }).toJS;
  // (As an attribute: the page in a chat holds no `src=` of its own.)
  img.setAttribute('src', 'data:image/svg+xml;charset=utf-8,${Uri.encodeComponent(chartSvg(c, theme: 'light'))}');
}

/// A line to type in. What is typed stays the field's own until it is done, whatever
/// is drawn anew meanwhile.
class Field extends StatefulComponent {
  const Field(this.entry, {this.classes = '', this.start = false, this.first, this.cancel, super.key});
  final Entry entry;
  final String classes;

  /// Has the cursor from the start, with all of its text marked.
  final bool start;

  /// What was typed to begin with (it takes the place of the text, the cursor behind it).
  final String? first;
  final void Function()? cancel;

  @override
  State<Field> createState() => _FieldState();
}

class _FieldState extends State<Field> {
  String? typed;
  final id = 'f${identityHashCode(Object())}';

  @override
  void initState() {
    super.initState();
    typed = component.first;
    _written();
    if (component.entry.key != null) {
      _shortcut = ((web.KeyboardEvent k) {
        if ((k.ctrlKey || k.metaKey) && k.key.toLowerCase() == component.entry.key) {
          k.preventDefault();
          _input
            ?..focus()
            ..select();
        }
      }).toJS;
      web.document.addEventListener('keydown', _shortcut);
    }
    if (component.start) {
      Future.microtask(() {
        final e = web.document.getElementById(id) as web.HTMLInputElement?;
        e?.focus();
        component.first == null ? e?.select() : e?.setSelectionRange(e.value.length, e.value.length);
        // The key that began the cell is typed already: what it could become is proposed.
        if (component.first != null) _propose();
      });
    }
  }

  @override
  void didUpdateComponent(Field old) {
    super.didUpdateComponent(old);
    if (old.entry.value != component.entry.value) typed = null;
    _written();
  }

  /// The number of the last text the app wrote into the field (see [Entry.put]).
  int? put;

  /// What the app wrote into the field while it is typed in stands there, the cursor
  /// where the app says: once for each such text.
  void _written() {
    final p = component.entry.put;
    if (p == null || p.n == put) return;
    put = p.n;
    typed = p.text;
    Future.microtask(() {
      final e = _input;
      if (e == null) return;
      e.value = p.text;
      e.focus();
      e.setSelectionRange(p.cursor, p.cursor);
    });
  }

  /// Ctrl or Cmd with the field's key puts the cursor into it, from anywhere on the page.
  JSFunction? _shortcut;

  @override
  void dispose() {
    if (_shortcut != null) web.document.removeEventListener('keydown', _shortcut);
    super.dispose();
  }

  /// Says what stands in the field and where the cursor is.
  void _tell() {
    final e = _input;
    if (e != null) component.entry.typing?.call(e.value, e.selectionStart ?? e.value.length);
  }

  /// A field for commands is done with what it was given, and empty again.
  void _go(String text) {
    typed = null;
    _input
      ?..value = ''
      ..blur();
    setState(() => offer = null);
    component.entry.done?.call(text);
  }

  /// A field that came with the cursor is done once: Enter or Escape end it, and its
  /// leaving the page then (a blur) is no second word.
  bool over = false;

  void done() {
    if (over) return;
    final text = typed;
    typed = null;
    offer = null;
    over = component.start;
    if (text != null || component.start) component.entry.done?.call(text ?? component.entry.value);
  }

  /// What the word being typed could be, to choose from: the list under the field, the
  /// one of it that Tab takes, and whether the arrows went through it (then Enter takes it too).
  Proposal? offer;
  int chosen = 0;
  bool moved = false;

  web.HTMLInputElement? get _input => web.document.getElementById(id) as web.HTMLInputElement?;

  void _propose() {
    final e = _input, suggest = component.entry.suggest;
    final next = e == null || suggest == null ? null : suggest(e.value, e.selectionStart ?? e.value.length);
    if (next == null && offer == null) return;
    setState(() {
      offer = next;
      chosen = 0;
      moved = false;
    });
  }

  /// A proposal takes the place of what was typed of it.
  void _take(int k) {
    if (component.entry.go) return _go(offer!.words[k].$1);
    final e = _input!;
    final (text, at) = offer!.taken(e.value, e.selectionStart ?? e.value.length, k);
    e.value = typed = text;
    e.setSelectionRange(at, at);
    _tell();
    _propose();
  }

  @override
  Component build(BuildContext context) {
    final e = component.entry, offer = this.offer;
    final input = h(
      'input',
      {
        'id': id,
        'class': '${component.classes} ${e.mono ? 'mono' : ''} ${e.wide ? 'wide' : ''} ${e.go ? 'command' : ''}',
        'value': typed ?? e.value,
        'placeholder': e.hint,
        // (What the field is for, where nothing else names it.)
        'aria-label': e.tip ?? (e.hint.isEmpty ? null : e.hint),
        'title': e.tip,
        'disabled': e.done == null,
        'autocomplete': 'off',
        'spellcheck': 'false',
      },
      const [],
      {
        'input': (ev) {
          typed = (ev.target as web.HTMLInputElement).value;
          _tell();
          _propose();
        },
        // (Where the cursor is, once the keys or the mouse moved it.)
        if (e.typing != null) ...{'keyup': (_) => _tell(), 'click': (_) => _tell()},
        if (e.go) 'focus': (_) => _propose(),
        'keydown': (ev) {
          final key = (ev as web.KeyboardEvent).key;
          if (offer != null && (key == 'ArrowDown' || key == 'ArrowUp')) {
            ev.preventDefault();
            return setState(() {
              chosen = (chosen + (key == 'ArrowDown' ? 1 : offer.words.length - 1)) % offer.words.length;
              moved = true;
            });
          }
          if (offer != null && (key == 'Tab' || (key == 'Enter' && (moved || e.go)))) {
            ev.preventDefault();
            return _take(chosen);
          }
          if (offer != null && key == 'Escape') {
            ev.stopPropagation();
            return setState(() => this.offer = null);
          }
          if (key == 'Enter') e.go ? _go(typed ?? '') : done();
          if (key == 'Escape') {
            typed = null;
            over = component.start;
            if (e.go) _input?.blur();
            e.cancel?.call();
            component.cancel != null ? component.cancel!() : setState(() {});
          }
        },
        'blur': (_) {
          if (!e.enterOnly && (typed != null || component.start)) done();
          if (mounted && this.offer != null) setState(() => this.offer = null);
        },
      },
    );
    // (The field stays the same element of the page with and without the list.)
    final box = offer == null ? null : _input?.getBoundingClientRect();
    return Component.fragment([
      input,
      if (offer != null)
        h(
          'div.suggest',
          {'style': 'left:${box?.left ?? 0}px;top:${box?.bottom ?? 0}px'},
          [
            for (final (k, (word, note)) in offer.words.indexed)
              h(
                'div',
                {'class': k == chosen ? 'on' : ''},
                [
                  h('code', {}, [word]),
                  h('small', {}, [note]),
                ],
                {
                  // (Pressed, not clicked: the field keeps the cursor.)
                  'mousedown': (ev) {
                    ev.preventDefault();
                    _take(k);
                  },
                },
              ),
          ],
        ),
    ]);
  }
}

/// The rows of a table. A double click on a cell that takes a value puts a field in
/// its place.
class Grid extends StatefulComponent {
  const Grid(this.grid, {super.key});
  final DataGrid grid;

  @override
  State<Grid> createState() => _GridState();
}

const _grounds = {Ground.plain: '', Ground.calc: 'calc', Ground.kept: 'kept', Ground.stale: 'kept stale', Ground.own: 'own', Ground.preview: 'preview'};

/// The style of a cell's mark: its fill (or its bar), the colour and weight of its text.
String? _marked(CellMark? m) {
  if (m == null) return null;
  // (A rule may come with a file of someone else: nothing but a colour gets into the style.)
  String? colour(String? c) => c != null && RegExp(r'^#(?:[0-9A-Fa-f]{3}){1,2}$').hasMatch(c) ? c : null;
  final fill = colour(m.fill), color = colour(m.color);
  final out = [
    if (m.bar != null) 'background-image:linear-gradient(to right,${fill ?? '#9ecae1'} ${(m.bar! * 100).round()}%,transparent ${(m.bar! * 100).round()}%)' else if (fill != null) 'background:$fill',
    if (color != null) 'color:$color',
    if (m.bold) 'font-weight:600',
    if (m.align != null) 'text-align:${m.align}',
  ];
  return out.isEmpty ? null : out.join(';');
}

/// The height of a row of the grid, in pixels (as `app.css` has it), and of what stays
/// in sight above and below the rows (the heads with their filters, the sums).
const _rowHeight = 24, _around = 92;

/// From how many rows on only those in sight are on the page.
const _window = 200;

const _moves = {
  'ArrowUp': GridKey.up,
  'ArrowDown': GridKey.down,
  'ArrowLeft': GridKey.left,
  'ArrowRight': GridKey.right,
  'PageUp': GridKey.pageUp,
  'PageDown': GridKey.pageDown,
  'Home': GridKey.home,
  'End': GridKey.end,
  'Tab': GridKey.tab,
  'Enter': GridKey.enter,
};

class _GridState extends State<Grid> {
  /// The cell that is typed in: (row, column), and what was typed to begin it.
  (int, int)? editing;
  String? first;

  /// The column whose name is being typed in its head.
  int? naming;

  web.HTMLElement? get _box => web.document.getElementById('grid') as web.HTMLElement?;

  void _edit((int, int) at, [String? text]) => setState(() {
    editing = at;
    first = text;
  });

  /// The keys of the grid (not those typed into a field of it).
  void _key(web.KeyboardEvent k) {
    final g = component.grid, nav = g.nav;
    if (nav == null || editing != null || (k.target as web.Element).tagName == 'INPUT') return;
    final cell = nav.rows > 0 ? g.cell(nav.at.$1, nav.at.$2) : null;
    final move = _moves[k.key];
    if ((k.key == 'F10' && k.shiftKey) || k.key == 'ContextMenu' || (k.key == 'ArrowDown' && k.altKey)) {
      // The menu of the picked cell (Shift+F10, the menu key) or of its column (Alt+↓).
      k.preventDefault();
      final head = k.key == 'ArrowDown';
      final lines = g.menu?.call(head ? -1 : nav.at.$1, nav.at.$2) ?? const <Act>[];
      final box = (web.document.querySelector('#grid td.at') as web.HTMLElement?)?.getBoundingClientRect();
      if (lines.isNotEmpty && box != null) openMenu?.call(box.left, box.bottom, lines);
    } else if (move != null) {
      k.preventDefault();
      nav.key(move, more: k.shiftKey && move != GridKey.tab, far: k.ctrlKey || k.metaKey);
      _follow();
      if (nav.rows > 0) g.cell(nav.at.$1, nav.at.$2).tap?.call();
    } else if ((k.ctrlKey || k.metaKey) && k.key.toLowerCase() == 'd' && g.fill != null) {
      // Ctrl+D fills the picked cells with those of their first row.
      k.preventDefault();
      g.fill!();
    } else if (k.key == 'Escape') {
      // Tab goes from cell to cell here, as in Excel: Escape is the way out, to the tabs below.
      k.preventDefault();
      (web.document.querySelector('#sheets a.tab.on, #sheets a.tab') as web.HTMLElement?)?.focus();
    } else if (cell?.edit == null) {
      return;
    } else if (k.key == 'F2') {
      k.preventDefault();
      _edit(nav.at);
    } else if (k.key == 'Delete' || k.key == 'Backspace') {
      k.preventDefault();
      nav.anchor != null && nav.anchor != nav.at && g.clear != null ? g.clear!() : cell!.edit!('');
    } else if (k.key.length == 1 && !k.ctrlKey && !k.metaKey && !k.altKey) {
      // Typing begins the cell anew, as in Excel.
      k.preventDefault();
      _edit(nav.at, k.key);
    }
  }

  /// The picked cell stays in sight: the page follows the grid.
  void _follow() {
    final box = _box, nav = component.grid.nav;
    if (box == null || nav == null) return;
    final top = nav.at.$1 * _rowHeight, room = box.clientHeight - _around;
    if (top < box.scrollTop) box.scrollTop = top.toDouble();
    if (top + _rowHeight > box.scrollTop + room) box.scrollTop = (top + _rowHeight - room).toDouble();
    final cell = web.document.querySelector('#grid td.at') as web.HTMLElement?;
    if (cell != null) {
      if (cell.offsetLeft - 60 < box.scrollLeft) box.scrollLeft = (cell.offsetLeft - 60).toDouble();
      if (cell.offsetLeft + cell.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = (cell.offsetLeft + cell.offsetWidth - box.clientWidth).toDouble();
    }
  }

  @override
  Component build(BuildContext context) {
    final g = component.grid, nav = g.nav;
    g.editing?.call(editing != null);
    final (r0, r1, c0, c1) = nav?.range ?? (-1, -1, -1, -1);
    final many = nav != null && (r1 > r0 || c1 > c0);
    // Of a long table only the rows in sight are on the page, some more above and
    // below, and room in place of the others.
    final windowed = nav != null && g.rows > _window;
    // Columns of a set width (all of them, once one has a width or some stay in sight).
    final set = windowed || g.frozen > 0 || g.cols.any((c) => c.width != null);
    double widthOf(int k) => g.cols[k].width ?? 140;
    // Where a column that stays in sight stands: behind the numbers of the rows and those before it.
    String? stay(int k) => k < g.frozen ? 'left:${64 + [for (var j = 0; j < k; j++) widthOf(j)].fold<double>(0, (a, b) => a + b)}px' : null;

    /// The edge of a column's head is dragged: its width follows, and is kept when let go.
    void drag(web.MouseEvent down, int k) {
      down.preventDefault();
      down.stopPropagation();
      final head = (down.target as web.Element).parentElement as web.HTMLElement;
      final from = down.clientX, was = head.offsetWidth;
      var width = was.toDouble();
      late final JSFunction move, up;
      move = ((web.MouseEvent e) {
        width = (was + e.clientX - from).clamp(40, 900).toDouble();
        head.style.width = '${width}px';
      }).toJS;
      up = ((web.MouseEvent _) {
        web.document.removeEventListener('mousemove', move);
        web.document.removeEventListener('mouseup', up);
        if (width != was) g.cols[k].resize?.call(width);
      }).toJS;
      web.document.addEventListener('mousemove', move);
      web.document.addEventListener('mouseup', up);
    }

    final from = windowed ? (nav.top - 15).clamp(0, g.rows) : 0;
    final to = windowed ? (nav.top + nav.shown + 15).clamp(0, g.rows) : g.rows;
    Component cell(int r, int k) {
      final c = g.cell(r, k);
      final at = nav != null && nav.at == (r, k);
      final attrs = {
        'aria-selected': at ? 'true' : null,
        'class': '${c.number ? 'num' : ''} ${_grounds[c.ground]} ${at ? 'at' : ''} ${many && r >= r0 && r <= r1 && k >= c0 && k <= c1 ? 'sel' : ''} ${k < g.frozen ? 'stay' : ''} ${c.mark?.wrong ?? false ? 'wrong' : ''}',
        'title': c.tip,
        'data-at': '$r,$k',
        'style': [?stay(k), ?_marked(c.mark)].join(';'),
      };
      if (editing == (r, k) && c.edit != null) {
        void end() {
          setState(() => editing = null);
          _box?.focus();
        }

        final field = Field(
          Entry(c.raw ?? c.text, (text) {
            end();
            c.edit!(text);
          }, suggest: c.suggest ?? g.suggest),
          classes: 'edit',
          start: true,
          first: first,
          cancel: end,
        );
        return h('td', attrs, [field]);
      }
      return h(
        'td',
        attrs,
        [c.text],
        {
          if (g.menu != null) ...asks(() => component.grid.menu!(r, k)),
          // (What the grid is when the cell is pressed, not when this was drawn: the page
          // keeps the element, and with it what it does, across a table read anew.)
          'click': (e) {
            component.grid.nav?.press(r, k, more: (e as web.MouseEvent).shiftKey);
            component.grid.cell(r, k).tap?.call();
          },
          if (c.edit != null) 'dblclick': (_) => _edit((r, k)),
        },
      );
    }

    return h(
      'div.grid',
      {'id': 'grid', 'tabindex': nav == null ? null : 0, 'class': set ? 'long' : '', 'aria-label': 'Tabelle: Pfeiltasten wählen eine Zelle, Eingabe ändert sie, Umschalt+F10 öffnet ihr Menü, Alt+Pfeil unten das der Spalte, Escape verlässt die Tabelle'},
      [
        // A grid as a reader of the screen knows it: all its rows counted, though only those
        // in sight are there (the head and the filters are rows 1 and 2).
        h('table', {'role': 'grid', 'aria-rowcount': '${g.rows + 3}', 'aria-colcount': '${g.cols.length + 1}'}, [
          h('thead', {}, [
            h('tr', {}, [
              h('th.corner', {}, ['#']),
              for (final (k, c) in g.cols.indexed)
                () {
                  void end() => setState(() => naming = null);
                  final lines = g.menu?.call(-1, k) ?? const <Act>[];
                  return h(
                    'th',
                    {
                      'class': '${_grounds[c.ground]} ${k < g.frozen ? 'stay' : ''} ${c.fresh ? 'fresh' : ''} ${c.tint == null ? '' : 'tint t${c.tint}'}',
                      'title': c.tip,
                      'data-col': c.fresh ? '+' : c.name,
                      'style': [if (c.width != null) 'width:${c.width}px', ?stay(k)].join(';').nullIfEmpty,
                    },
                    [
                      if (naming == k && c.rename != null)
                        Field(
                          Entry(c.name, (text) {
                            end();
                            c.rename!(text);
                          }, hint: 'Name'),
                          classes: 'colname',
                          start: true,
                          cancel: end,
                          key: ValueKey('name of $k'),
                        )
                      else
                        h('span', {}, [c.fresh ? '+' : '${c.calc ? 'ƒ ' : ''}${c.label ?? c.name}${c.mark}']),
                      // The type: pressed, it offers the types the column can be given.
                      h('small', {'class': c.types.isEmpty ? '' : 'type'}, [c.type], {
                        if (c.types.isNotEmpty)
                          'click': (e) {
                            e.stopPropagation();
                            openMenu?.call((e as web.MouseEvent).clientX, e.clientY, c.types);
                          },
                      }),
                      if (lines.isNotEmpty)
                        h('i.more', {'title': 'Was mit der Spalte geht'}, const ['▾'], {
                          'click': (e) {
                            e.stopPropagation();
                            openMenu?.call((e as web.MouseEvent).clientX, e.clientY, lines);
                          },
                        }),
                      if (c.resize != null) h('i.grip', {'title': 'Breite ziehen'}, const [], {'mousedown': (e) => drag(e as web.MouseEvent, k), 'click': (e) => e.stopPropagation()}),
                    ],
                    {
                      // The head picks its column (one to be: takes its name); a double
                      // click types another name.
                      'click': (e) => c.fresh ? setState(() => naming = k) : (c.pick ?? () => c.sort((e as web.MouseEvent).shiftKey))(),
                      if (c.rename != null && !c.fresh) 'dblclick': (_) => setState(() => naming = k),
                      ...asks(() => component.grid.menu?.call(-1, k) ?? const []),
                    },
                  );
                }(),
            ]),
            // (The line of the filters, where a column has one.)
            if (g.cols.any((c) => c.filter != null))
              h('tr.filters', {}, [
              h('th'),
              for (final (k, c) in g.cols.indexed) h('th', {'class': k < g.frozen ? 'stay' : '', 'style': stay(k)}, [if (c.filter != null) Field(c.filter!, classes: 'filter', key: ValueKey(c.name))]),
            ]),
          ]),
          h('tbody', {}, [
            if (from > 0)
              h(
                'tr.room',
                {'style': 'height:${from * _rowHeight}px', 'role': 'presentation'},
                [
                  h('td', {'colspan': g.cols.length + 1}),
                ],
              ),
            for (var r = from; r < to; r++)
              () {
                final head = g.head(r);
                return h(
                  'tr',
                  {'class': '${head.picked ? 'picked' : ''} ${g.fresh && r == g.rows - 1 ? 'fresh' : ''}', 'aria-rowindex': '${r + 3}', 'aria-selected': head.picked ? 'true' : null},
                  [
                    h('th', {'title': head.tip, 'scope': 'row'}, [head.label], {...click(head.pick), if (g.menu != null) ...asks(() => component.grid.menu!(r, -1))}),
                    for (var k = 0; k < g.cols.length; k++) cell(r, k),
                  ],
                  null,
                  ValueKey(r),
                );
              }(),
            if (to < g.rows)
              h(
                'tr.room',
                {'style': 'height:${(g.rows - to) * _rowHeight}px', 'role': 'presentation'},
                [
                  h('td', {'colspan': g.cols.length + 1}),
                ],
              ),
          ]),
          h('tfoot', {}, [
            h('tr', {'aria-rowindex': '${g.rows + 3}'}, [
              h('th', {'scope': 'row'}, ['Σ']),
              for (final c in g.foot) h('td.num', {'title': c.tip}, [c.text]),
            ]),
          ]),
        ]),
        if (g.more != null) draw(g.more!),
      ],
      {
        'keydown': (e) => _key(e as web.KeyboardEvent),
        // The clipboard: the picked cells out, and a block of values in from the picked cell on.
        if (g.copied != null)
          'copy': (e) {
            if (editing != null || (e.target as web.Element).tagName == 'INPUT') return;
            if (g.copied!() case final text?) (e as web.ClipboardEvent).clipboardData?.setData('text/plain', text);
            e.preventDefault();
          },
        if (g.paste != null)
          'paste': (e) {
            if (editing != null || (e.target as web.Element).tagName == 'INPUT') return;
            final text = (e as web.ClipboardEvent).clipboardData?.getData('text/plain') ?? '';
            if (text.isNotEmpty) g.paste!(text);
            e.preventDefault();
          },
        if (windowed)
          'scroll': (_) {
            final box = _box!;
            nav.scrolled(box.scrollTop ~/ _rowHeight, (box.clientHeight - _around) ~/ _rowHeight + 1);
          },
      },
    );
  }
}

/// A part of a sheet, cell by cell.
Component _sheet(SheetGrid g) {
  String? style(SheetCell c) => [
    if (c.bold) 'font-weight:600',
    if (c.italic) 'font-style:italic',
    if (c.fill != null) 'background:${c.fill}',
    if (c.color != null) 'color:${c.color}' else if (c.fill != null) 'color:$onFill',
    if (c.align != null) 'text-align:${c.align}',
  ].join(';').nullIfEmpty;
  return h(
    'div.grid.sheet',
    {'id': 'grid'},
    [
      h('table', {}, [
        h('thead', {}, [
          h('tr', {}, [
            h('th.corner'),
            for (var c = 0; c < g.cols; c++) h('th', {'class': g.at?.$2 == c ? 'at' : '', 'style': g.width(c) == null ? null : 'min-width:${g.width(c)}px'}, [g.colName(c)]),
          ]),
        ]),
        h('tbody', {}, [
          for (var r = 0; r < g.rows; r++)
            h('tr', {}, [
              h('th', {'class': g.at?.$1 == r ? 'at' : ''}, ['${r + 1}']),
              for (var c = 0; c < g.cols; c++)
                if (g.cell(r, c) case final cell?)
                  h(
                    'td',
                    {
                      'class': '${cell.region == null ? '' : 'in ${cell.region!.name}'} ${cell.edges.isEmpty ? '' : 'edge-${cell.edges}'} ${cell.calc ? 'calc' : ''} ${cell.picked ? 'picked' : ''}',
                      'style': style(cell),
                      'rowspan': cell.rowSpan > 1 ? cell.rowSpan : null,
                      'colspan': cell.colSpan > 1 ? cell.colSpan : null,
                      'title': cell.tip,
                      'data-at': '$r,$c',
                    },
                    [cell.text],
                    click(cell.tap),
                  ),
            ]),
        ]),
      ]),
      if (g.more != null) draw(g.more!),
      if (g.note != null) h('p.hint', {}, [g.note]),
    ],
  );
}

/// A place that takes what is brought to the app: what is pasted while it is on the
/// page (outside a field), and a file dropped on it.
class Land extends StatefulComponent {
  const Land(this.landing, {super.key});
  final Landing landing;

  @override
  State<Land> createState() => _LandState();
}

class _LandState extends State<Land> {
  late final JSFunction _paste;
  bool over = false;

  @override
  void initState() {
    super.initState();
    _paste = ((web.ClipboardEvent e) {
      final tag = (e.target as web.Element?)?.tagName;
      if (tag == 'INPUT' || tag == 'TEXTAREA') return;
      final text = e.clipboardData?.getData('text/plain') ?? '';
      if (text.trim().isEmpty) return;
      e.preventDefault();
      component.landing.paste(text);
    }).toJS;
    web.document.addEventListener('paste', _paste);
  }

  @override
  void dispose() {
    web.document.removeEventListener('paste', _paste);
    super.dispose();
  }

  @override
  Component build(BuildContext context) {
    final file = component.landing.file;
    return h(
      'div.landing',
      {'id': 'landing', 'class': over ? 'over' : '', 'tabindex': 0},
      [component.landing.text],
      {
        if (file != null) ...{
          'dragover': (e) {
            e.preventDefault();
            if (!over) setState(() => over = true);
          },
          'dragleave': (_) => setState(() => over = false),
          'drop': (e) {
            e.preventDefault();
            setState(() => over = false);
            final dropped = (e as web.DragEvent).dataTransfer?.files.item(0);
            // (A text dragged here is taken as one pasted.)
            if (dropped == null) {
              final text = e.dataTransfer?.getData('text/plain') ?? '';
              if (text.trim().isNotEmpty) component.landing.paste(text);
              return;
            }
            dropped.arrayBuffer().toDart.then((b) => file(dropped.name, b.toDart.asUint8List()));
          },
        },
      },
    );
  }
}

/// The ribbon: a line of tabs (the arrow keys go from one to the next, as in Excel), and
/// below it the groups of the tab chosen, each with its name under it.
Component _ribbon(Ribbon r) {
  final chosen = r.chosen;
  void go(RibbonTab t) => t.open != null ? t.open!() : r.choose(t.name);
  return h('div.band', {'id': 'band'}, [
    h(
      'div.bandtabs',
      {'role': 'tablist', 'aria-label': 'Menüband'},
      [
        for (final t in r.tabs)
          h(
            'button',
            {
              'class': '${t == chosen ? 'on' : ''} ${t.context ? 'context' : ''} ${t.open != null ? 'file' : ''}',
              'role': 'tab',
              'aria-selected': t == chosen ? 'true' : 'false',
              'title': t.tip,
              'data-tab': t.name,
            },
            [t.name],
            click(() => go(t)),
          ),
      ],
      {
        'keydown': (e) {
          final key = (e as web.KeyboardEvent).key;
          if (key != 'ArrowRight' && key != 'ArrowLeft') return;
          e.preventDefault();
          final tabs = r.tabs.where((t) => t.open == null).toList();
          final at = tabs.indexOf(chosen!);
          final next = tabs[(at + (key == 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          r.choose(next.name);
          web.window.setTimeout((() => (web.document.querySelector('[data-tab="${next.name}"]') as web.HTMLElement?)?.focus()).toJS, 0.toJS);
        },
      },
    ),
    h('div.bandrow', {'role': 'tabpanel', 'aria-label': chosen?.name ?? ''}, [
      for (final g in chosen?.groups ?? const <RibbonGroup>[])
        h('div.bandgroup', {'role': 'group', 'aria-label': g.name}, [
          h('div.bandparts', {}, g.parts.map(draw).toList()),
          h('small.bandname', {}, [g.name]),
        ]),
    ]),
  ]);
}
