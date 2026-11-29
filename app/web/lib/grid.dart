/// The grid over a long table ([GridModel]) as HTML: only the rows in sight are
/// elements, each at its place in a box as high as all rows together, so that the
/// browser's own scrolling is the scrolling of the table.
library;

import 'package:jaspr/jaspr.dart';
import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';

import 'surface.dart';

/// The height of a row and the width of a column, in pixels.
const rowHeight = 22, colWidth = 120, headWidth = 64;

/// How the grid lies on the page (its colours are those of the app, see `cssVariables`).
const gridCss = '''
.big { flex: 1; overflow: auto; min-height: 0; background: var(--bg); position: relative; outline: none; font-variant-numeric: tabular-nums; }
.big-head { position: sticky; top: 0; z-index: 2; display: flex; height: 22px; background: var(--head); }
.big-rows { position: relative; }
.big-row { position: absolute; left: 0; display: flex; height: 22px; }
.big span { box-sizing: border-box; flex: none; height: 22px; line-height: 21px; padding: 0 6px; border-right: 1px solid var(--grid); border-bottom: 1px solid var(--grid); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.big-head span { border-color: var(--line); font-weight: 600; text-align: center; }
.big .corner { position: sticky; left: 0; z-index: 1; background: var(--head); color: var(--soft); text-align: right; border-color: var(--line); }
.big .on { background: var(--pick, #d3e3d8); color: inherit; }
.big .picked { background: var(--pick, #e8f0ea); }
.big .at { outline: 2px solid var(--accent, #107c41); outline-offset: -2px; }
''';

const _keys = {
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

class BigGrid extends StatelessComponent {
  const BigGrid(this.grid, {this.names, super.key});
  final GridModel grid;

  /// The names of the columns (else A, B, C …).
  final List<String>? names;

  web.Element? get _box => web.document.getElementById('big');

  @override
  Component build(BuildContext context) {
    final g = grid;
    // A row more above and below what is in sight, so that scrolling by a little shows no gap.
    final first = g.top > 0 ? g.top - 1 : 0;
    final last = (g.top + g.shown + 1).clamp(0, g.rows);
    final (r0, r1, c0, c1) = g.range;
    return h(
      'div.big',
      {'id': 'big', 'tabindex': 0},
      [
        h('div.big-head', {'style': 'width:${headWidth + g.cols * colWidth}px'}, [
          h('span.corner', {'style': 'width:${headWidth}px'}),
          for (var c = 0; c < g.cols; c++) h('span', {'class': c >= c0 && c <= c1 ? 'on' : '', 'style': 'width:${colWidth}px'}, [names?[c] ?? colName(c)]),
        ]),
        h('div.big-rows', {'style': 'height:${g.rows * rowHeight}px;width:${headWidth + g.cols * colWidth}px'}, [
          for (var r = first; r < last; r++)
            h(
              'div.big-row',
              {'style': 'top:${r * rowHeight}px', 'data-row': r},
              [
                h('span.corner', {'class': r >= r0 && r <= r1 ? 'on' : '', 'style': 'width:${headWidth}px'}, [r + 1]),
                for (var c = 0; c < g.cols; c++)
                  h('span', {'class': (r, c) == g.at ? 'at' : (g.picked(r, c) ? 'picked' : ''), 'style': 'width:${colWidth}px', 'data-at': '$r,$c'}, [g.cell(r, c) ?? ''], {'mousedown': (e) => g.press(r, c, more: (e as web.MouseEvent).shiftKey)}),
              ],
              null,
              ValueKey(r),
            ),
        ]),
      ],
      {
        'scroll': (_) {
          final box = _box!;
          g.scrolled(box.scrollTop ~/ rowHeight, (box.clientHeight - rowHeight) ~/ rowHeight + 1);
        },
        'keydown': (e) {
          final k = e as web.KeyboardEvent;
          final key = _keys[k.key];
          if (key == null) return;
          k.preventDefault();
          g.key(key, more: k.shiftKey && key != GridKey.tab, far: k.ctrlKey || k.metaKey);
          // The picked cell stays in sight: the box follows the grid.
          final box = _box!;
          final (top, bottom) = (g.at.$1 * rowHeight, (g.at.$1 + 1) * rowHeight);
          final room = box.clientHeight - rowHeight;
          if (top < box.scrollTop) box.scrollTop = top.toDouble();
          if (bottom > box.scrollTop + room) box.scrollTop = (bottom - room).toDouble();
          final (left, right) = (g.at.$2 * colWidth, (g.at.$2 + 1) * colWidth);
          final wide = box.clientWidth - headWidth;
          if (left < box.scrollLeft) box.scrollLeft = left.toDouble();
          if (right > box.scrollLeft + wide) box.scrollLeft = (right - wide).toDouble();
        },
      },
    );
  }
}

/// A grid that is drawn anew whenever its model says so.
class LiveGrid extends StatefulComponent {
  const LiveGrid(this.make, {this.names, super.key});

  /// Makes the model, given what it calls when it changed.
  final GridModel Function(void Function() changed) make;
  final List<String>? names;

  @override
  State<LiveGrid> createState() => LiveGridState();
}

class LiveGridState extends State<LiveGrid> {
  late final GridModel grid = component.make(() => setState(() {}));

  @override
  void initState() {
    super.initState();
    if (web.document.getElementById('big-css') == null) {
      web.document.head!.append(
        web.HTMLStyleElement()
          ..id = 'big-css'
          ..textContent = gridCss,
      );
    }
  }

  @override
  Component build(BuildContext context) => BigGrid(grid, names: component.names);
}
