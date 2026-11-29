/// The grid over a long table in a browser without a screen: a million rows, of which
/// only those in sight are on the page; scrolled and moved in as a person would, and
/// how long drawing takes.
@TestOn('browser')
library;

import 'dart:async';
import 'dart:js_interop';

import 'package:jaspr/client.dart';
import 'package:test/test.dart';
import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';
import 'package:xl_app_web/grid.dart';

import 'page.dart';

const rows = 1000000, cols = 12;

void key(String name, {bool shift = false, bool ctrl = false}) => web.document.getElementById('big')!.dispatchEvent(web.KeyboardEvent('keydown', web.KeyboardEventInit(key: name, shiftKey: shift, ctrlKey: ctrl, bubbles: true, cancelable: true)));

Future<void> frame() {
  final done = Completer<void>();
  web.window.requestAnimationFrame(((JSNumber _) => done.complete()).toJS);
  return done.future;
}

void main() {
  late GridModel grid;

  setUpAll(() async {
    web.document.head!.append(web.HTMLStyleElement()..textContent = cssVariables());
    web.document.body!.setAttribute('style', 'height:600px;display:flex;flex-direction:column;margin:0');
    runApp(
      LiveGrid(
        (changed) => grid = GridModel(
          rows: rows,
          cols: cols,
          changed: changed,
          // As from a server: a little later.
          fetch: (first, count) => Future.delayed(const Duration(milliseconds: 20), () => [for (var r = first; r < first + count && r < rows; r++) [for (var c = 0; c < cols; c++) c == 0 ? 'row ${r + 1}' : '${(r + 1) * (c + 1)}']]),
        ),
      ),
    );
    await until(() => has('[data-at="0,0"]', 'row 1'), what: 'the first rows');
  });

  test('of a million rows only those in sight are on the page', () async {
    expect(all('.big-row').length, lessThan(40));
    expect(textOf('[data-at="3,2"]'), '12');
    final box = the('#big');
    expect(box.scrollHeight, greaterThan(rows * rowHeight));
  });

  test('scrolling far shows the rows there', () async {
    the('#big').scrollTop = 900000.0 * rowHeight;
    await until(() => has('[data-at="900000,0"]', 'row 900001'), what: 'row 900001');
    expect(all('.big-row').length, lessThan(40));
    expect(grid.fetched, lessThan(6), reason: 'only the pages shown were fetched');
  });

  test('the keys move the picked cell and the page follows', () async {
    key('Home', ctrl: true);
    await until(() => has('.at[data-at="0,0"]'), what: 'the first cell');
    expect(the('#big').scrollTop, 0);
    key('ArrowDown');
    key('ArrowRight');
    key('ArrowDown', shift: true);
    key('ArrowRight', shift: true);
    await until(() => has('.at[data-at="2,2"]'), what: 'the cell at the end of the range');
    expect(all('.picked').length, 3);
    key('ArrowDown', ctrl: true);
    await until(() => has('.at[data-at="${rows - 1},2"]', '${rows * 3}'), what: 'the last row');
    expect(the('#big').scrollTop, greaterThan((rows - 40) * rowHeight));
  });

  test('drawing while scrolling keeps up', () async {
    final box = the('#big');
    box.scrollTop = 0;
    await frame();
    final watch = Stopwatch()..start();
    var worst = 0;
    const steps = 200;
    for (var k = 1; k <= steps; k++) {
      final one = Stopwatch()..start();
      // A page of the screen further each time: nothing drawn before can be reused.
      box.scrollTop = k * 550.0;
      await frame();
      if (one.elapsedMilliseconds > worst) worst = one.elapsedMilliseconds;
    }
    final each = watch.elapsedMicroseconds / steps / 1000;
    // ignore: avoid_print
    print('scrolling: ${each.toStringAsFixed(1)} ms a frame on average, $worst ms the worst; ${all('.big-row').length} rows on the page');
    expect(each, lessThan(33), reason: 'at least 30 frames a second, drawing all rows anew each time');
  });
}
