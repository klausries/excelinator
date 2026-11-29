/// The grid over a long table, without a surface: keys and presses in, what is to be
/// drawn out.
library;

import 'package:test/test.dart';
import 'package:xl_app_core/xl_app_core.dart';

void main() {
  late GridModel g;
  var drawn = 0;
  final asked = <int>[];

  setUp(() {
    drawn = 0;
    asked.clear();
    g = GridModel(
      rows: 1000000,
      cols: 8,
      changed: () => drawn++,
      fetch: (first, count) async {
        asked.add(first);
        return [for (var r = first; r < first + count; r++) [for (var c = 0; c < 8; c++) '$r/$c']];
      },
    );
  });

  test('rows come in pages when they are shown, and only those', () async {
    expect(g.cell(0, 0), isNull);
    await Future<void>.delayed(Duration.zero);
    expect(g.cell(0, 3), '0/3');
    expect(g.cell(199, 7), '199/7');
    g.scrolled(900000, 40);
    expect(g.cell(900010, 1), isNull);
    await Future<void>.delayed(Duration.zero);
    expect(g.cell(900010, 1), '900010/1');
    expect(asked, [0, 900000]);
    expect(drawn, greaterThan(0));
  });

  test('the keys move as in Excel and keep the cell in sight', () {
    g.scrolled(0, 30);
    g.key(GridKey.down);
    g.key(GridKey.right);
    expect(g.at, (1, 1));
    g.key(GridKey.pageDown);
    expect(g.at, (30, 1));
    expect(g.top, 2, reason: 'the cell is the last but one row shown');
    g.key(GridKey.down, far: true);
    expect(g.at, (999999, 1));
    expect(g.top, 999999 - 28);
    g.key(GridKey.home, far: true);
    expect((g.at, g.top), ((0, 0), 0));
    g.key(GridKey.left);
    g.key(GridKey.up);
    expect(g.at, (0, 0), reason: 'the edges hold');
    g.key(GridKey.end);
    expect(g.at, (0, 7));
  });

  test('Shift picks a range, a key without it one cell again', () {
    g.press(2, 1);
    g.key(GridKey.down, more: true);
    g.key(GridKey.right, more: true);
    g.key(GridKey.right, more: true);
    expect(g.range, (2, 3, 1, 3));
    expect(g.picked(3, 2), isTrue);
    expect(g.picked(4, 2), isFalse);
    g.press(10, 0, more: true);
    expect(g.range, (2, 10, 0, 1));
    g.key(GridKey.tab);
    expect(g.range, (10, 10, 1, 1));
  });

  test('pages far behind are let go', () async {
    for (var k = 0; k < 40; k++) {
      g.scrolled(k * 1000, 30);
      g.cell(k * 1000, 0);
      await Future<void>.delayed(Duration.zero);
    }
    expect(g.cell(39000, 0), '39000/0');
    expect(g.fetched, 40);
    g.cell(0, 0);
    expect(g.fetched, 41, reason: 'the first page was let go and is asked for again');
  });
}
