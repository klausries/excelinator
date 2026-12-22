// The app from end to end, without a surface: a real server, the app's own calls, and
// the screens it makes. What a surface draws is what these tests read.
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;

import 'package:test/test.dart';
import 'package:xl_app_core/xl_app_core.dart';
import 'package:xl_app_core/src/palette.dart' as palette;

import 'common.dart';

void main() {
  chatTests();
  moreTests();
  late Server server;
  late TestHost host;
  late App app;

  /// Presses, types or picks, and waits for the app to be done with it.
  Future<void> after(void Function() what) async {
    what();
    await app.settled;
  }

  setUp(() async {
    server = await Server.start();
    host = TestHost();
    app = App(HttpBackend(server.base), host);
    await after(app.start);
  });

  tearDown(() {
    app.close();
    server.stop();
  });

  /// Moves the test workbook into a store, as a person does from the start.
  Future<void> open() => after(() => app.screen.act(W.open).run!());

  /// Presses a command of the page »Datei« (Excel's Backstage view): the tab first.
  Future<void> ofFile(String id) async {
    if (app.screen.ribbon?.tabs.first.open case final open?) await after(open);
    await after(() => app.screen.act(id).run!());
  }

  /// A table of data alone, shown.
  Future<void> made(String text, [String store = 'Neu']) async {
    await app.backend.call('new_table', {'store': store, 'name': 'T', 'text': text});
    await after(() => app.go(Place(store, Level.data, 'T')));
  }

  test('numbers are searched and replaced as they are written here', () async {
    await made('a\tb\n1\tx\n1000\ty\n2,5\tz\n');
    host.answers.addAll(['1.000', '1.500']);
    await after(() => app.screen.act('replace').run!());
    expect(app.screen.grid.column('a'), ['1', '1.500', '2,5']);
    host.answers.addAll(['2,5', '3,5']);
    await after(() => app.screen.act('replace').run!());
    expect(app.screen.grid.column('a'), ['1', '1.500', '3,5']);
  });

  test('a file of a name that is there is not written over unasked', () async {
    final mine = File('${server.workspace.path}/model.xlsx');
    final before = mine.readAsBytesSync(), other = File('$root/app/core/test/data/months.xlsx').readAsBytesSync();
    host
      ..file = ('model.xlsx', other)
      ..yes = false;
    await after(() => app.screen.act('add.book').run!());
    expect(host.asked.single, contains('model.xlsx'));
    expect(mine.readAsBytesSync(), before);
    expect(File('${server.workspace.path}/model (2).xlsx').readAsBytesSync(), other);
    expect(app.place.store, contains('model (2)'));
  });

  test('what is typed while a new row is made belongs to it, and rows that moved are left alone', () async {
    await made('a\tb\n1\tx\n2\ty\n');
    // Two cells of the empty row, one after the other, before the first is done.
    final grid = app.screen.grid;
    await after(() {
      grid.at(2, 'a').edit!('3');
      grid.at(2, 'b').edit!('z');
    });
    expect([app.screen.grid.column('a'), app.screen.grid.column('b')], [['1', '2', '3'], ['x', 'y', 'z']]);

    // A row is put above while a cell below is typed into: the cell meant is another now.
    final now = app.screen.grid;
    await after(() {
      now.ofRow(0, W.rowAbove).run!();
      now.at(1, 'b').edit!('falsch');
    });
    expect(app.screen.grid.column('b'), ['', 'x', 'y', 'z']);
    expect(app.messages.any((m) => m.error && m.text.startsWith('Nicht übernommen')), isTrue);

    // Rows picked by their numbers are picked no more once they have others.
    app.screen.grid.head(3).pick!();
    expect(app.screen.act('rows.drop').run, isNotNull);
    await after(() => app.screen.grid.ofRow(0, W.rowAbove).run!());
    expect(app.screen.act('rows.drop').run, isNull);
  });

  test('a long table: what is not loaded yet is copied, summed and filled too', () async {
    await made('n\tt\n${[for (var k = 1; k <= 1000; k++) '$k\tz$k'].join('\n')}\n');
    app.nav!.press(0, 0);
    app.nav!.press(999, 0, more: true);
    expect(app.screen.words, contains('Summe wird gerechnet'));
    await app.settled;
    expect(app.screen.words, contains('Summe 500.500 · Mittel 500,5 · Anzahl 1000'));

    await after(() => app.go(const Place('Neu', Level.model, 'T')));
    await after(() => app.go(const Place('Neu', Level.data, 'T')));
    app.nav!.press(0, 1);
    app.nav!.press(999, 1, more: true);
    String? got;
    await after(() => got = app.screen.grid.copied!());
    expect(got, isNull);
    expect(host.copied.single.split('\n').last, 'z1000');
    expect(app.screen.grid.copied!(), host.copied.single, reason: 'at once now');

    // A cell far down is changed: its page stays, the cell shows what was typed.
    await after(() => app.screen.grid.at(900, 't').edit!('neu'));
    app.nav!.press(900, 1);
    await after(() => app.screen.grid.at(900, 't').edit!('noch neuer'));
    expect(app.screen.grid.at(900, 't').text, 'noch neuer');

    app.nav!.press(0, 1);
    app.nav!.press(999, 1, more: true);
    await after(() => app.screen.grid.clear!());
    expect(app.screen.grid.at(0, 't').text, '');
    await after(() => app.nav!.press(0, 0));
  });

  test('a value ticked is that value, and a filter follows its column', () async {
    await made('plz\tort\n01067\tDresden\n1067\tAnders\n20095\tSalz und Pfeffer\n');
    await after(() => app.backend.call('set_type', {'store': 'Neu', 'region': 'T', 'name': 'plz', 'dtype': 'String'}));
    await app.backend.call('patch', {'store': 'Neu', 'region': 'T', 'patch': {'set': [{'row': 0, 'column': 'plz', 'value': '01067'}]}});
    await after(app.start);
    app.beside = 'card';
    for (final (column, value, rows) in [('plz', '01067', 1), ('ort', 'Salz und Pfeffer', 1)]) {
      app.pickedName = column;
      await after(app.start);
      await after(() => app.screen.act(value).run!());
      expect(app.screen.grid.count, rows, reason: '$column $value: ${app.view.filter}');
      expect(app.screen.act(value).on, isTrue);
      if (column == 'plz') {
        await after(() => app.screen.grid.cols[app.screen.grid.col('plz')].rename!('Postleitzahl'));
        expect((app.screen.grid.count, app.view.filter.keys.single), (1, 'Postleitzahl'));
        await after(() => app.screen.act('unfilter').run!());
      }
    }
  });

  test('the inspector on a cell of a list of choices', () async {
    await made('a\nNord\nSüd\n');
    await app.backend.call('set_type', {'store': 'Neu', 'region': 'T', 'name': 'a', 'dtype': 'Enum(Nord, Süd)'});
    await after(app.start);
    app
      ..beside = 'inspect'
      ..pickedCell = (0, 'a');
    await after(app.start);
    final pick = app.screen.parts.whereType<Pick>().firstWhere((p) => p.options.any((o) => o.$1 == 'Süd'));
    await after(() => pick.pick('Süd'));
    expect(app.screen.grid.column('a'), ['Süd', 'Süd']);
  });

  test('two work on the same data: each sees what the other did, the history says who, and a change on an old state is refused', () async {
    app.me = 'Anna';
    await app.backend.call('new_table', {'store': 'Team', 'name': 'Tabelle1', 'text': 'region\tmenge\nnord\t2\nsüd\t3\nost\t4\n', 'by': 'Anna'});
    await after(() => app.go(const Place('Team', Level.data, 'Tabelle1')));
    final ben = App(HttpBackend(server.base), TestHost())..me = 'Ben';
    addTearDown(ben.close);
    ben.start();
    await ben.settled;
    ben.go(app.place);
    await ben.settled;
    expect(ben.screen.grid.column('menge'), ['2', '3', '4']);

    // Anna changes a value: Ben's page looks again and shows it, and says who it was.
    await after(() => app.screen.grid.at(0, 'menge').edit!('20'));
    await ben.look();
    expect(ben.screen.grid.column('menge'), ['20', '3', '4']);
    expect(ben.messages.last.text, 'Von Anna geändert: Zeilen von Tabelle1');
    await ben.look();
    expect(ben.messages.where((m) => m.text.startsWith('Von Anna')).length, 1, reason: 'nothing new, nothing said');

    // Ben has not looked yet when he types: his change is not made (the row he means may
    // be another by now), he sees the data as it is and does it again.
    await after(() => app.screen.grid.at(1, 'menge').edit!('30'));
    ben.screen.grid.at(2, 'menge').edit!('40');
    await ben.settled;
    expect(ben.messages.last.error, isTrue);
    expect(ben.messages.last.text, startsWith('Nicht geändert: Anna hat inzwischen etwas geändert.'));
    expect(ben.screen.grid.column('menge'), ['20', '30', '4']);
    ben.screen.grid.at(2, 'menge').edit!('40');
    await ben.settled;
    await app.look();
    expect(app.screen.grid.column('menge'), ['20', '30', '40']);
    // Each sees in the head that the other is here too.
    expect(app.screen.words, contains('Auch hier: Ben'));
    await ben.look();
    expect(ben.screen.words, contains('Auch hier: Anna'));

    // The history: who and when.
    await after(() => app.screen.act(W.history).run!());
    final notes = [for (final a in app.screen.side.whereType<Act>()) a.note ?? ''];
    expect(notes[1], matches(RegExp(r'^4 · Ben, \d+:\d\d$')));
    expect(notes[2], startsWith('3 · Anna, '));

    // Anna looks at an earlier step and picks a row; Ben takes the first row away. When
    // her page looks again, the step she looked at is another one and the row she picked
    // is another row: both are let go, rather than deleting a row she did not pick.
    await after(() => app.go(app.place));
    final row = app.screen.grid.head(2);
    row.pick!();
    expect(app.picked, {2});
    // (The history is still open from above.)
    await after(() => app.screen.side.whereType<Act>().elementAt(1).run!());
    expect(app.back, isNotNull);
    ben.screen.grid.head(0).pick!();
    await after(() => ben.screen.act(W.dropRows(1)).run!());
    await ben.settled;
    await app.look();
    expect(app.picked, isEmpty);
    expect(app.back, isNull);
    expect(app.messages.map((m) => m.text), contains('Der Verlauf hat sich inzwischen geändert.'));
    expect(app.screen.grid.column('menge'), ['30', '40']);

    // Anna takes Ben's change back: she is asked first, and the history says it was her.
    host.yes = false;
    await after(() => app.screen.act(W.undo).run!());
    expect(host.asked.last, startsWith('Das nimmt die Änderung von Ben zurück: '));
    expect(app.screen.grid.column('menge'), ['30', '40']);
    host.yes = true;
    await after(() => app.screen.act(W.undo).run!());
    expect(app.screen.grid.column('menge'), ['20', '30', '40']);
    final done = app.screen.side.whereType<Words>().firstWhere((w) => w.text.startsWith('Zurückgenommen: '));
    expect(done.tip, startsWith('Anna, '));
  });

  test('a version is kept under a name and comes back; the history says how much room it takes', () async {
    await open();
    await after(() => app.screen.grid.at(0, 'qty').edit!('5'));
    expect(app.press('history'), isTrue);
    await app.settled;
    host.answers.add('Monatsende');
    await after(() => app.screen.act(W.saveVersion).run!());
    expect(app.messages.last.text, 'Version »Monatsende« gespeichert.');
    await after(() => app.screen.grid.at(0, 'qty').edit!('9'));
    expect(app.screen.words, contains('belegt '));
    await after(() => app.screen.act('Monatsende').run!());
    expect(host.asked.last, startsWith('Version »Monatsende« wiederherstellen?'));
    expect(app.screen.grid.column('qty').first, '5');
    expect(app.screen.words, contains('Version »Monatsende« wiederhergestellt'));
    await after(() => app.screen.act(W.undo).run!());
    expect(app.screen.grid.column('qty').first, '9');
  });

  test('a long table comes page by page as it is shown, and a formula typed into a cell is its column\'s', () async {
    // A table of 1000 rows, made here: data without a workbook.
    await app.backend.call('new_table', {
      'store': 'long',
      'name': 'Numbers',
      'columns': [
        {'name': 'n', 'dtype': 'Int64'},
      ],
    });
    await app.backend.call('patch', {
      'store': 'long',
      'region': 'Numbers',
      'patch': {
        'set': [
          {'row': 0, 'column': 'n', 'value': 0},
        ],
        'insert': {
          'rows': [
            for (var k = 1; k < 1000; k++) {'n': k},
          ],
        },
      },
    });
    await after(() => app.go(const Place('long', Level.data, 'Numbers')));
    final grid = app.screen.grid;
    expect(grid.count, 1000, reason: 'the grid is as long as the table');
    expect(app.rows.length, App.pageRows, reason: 'of which the first page is loaded');
    // A row far down: empty while its page is on the way, then there.
    expect(grid.cell(950, 0).text, '');
    await app.settled;
    expect(app.screen.grid.cell(950, 0).text, '950');
    expect(app.screen.grid.head(950).label, '951');
    expect(app.screen.grid.cell(400, 0).text, '', reason: 'pages between are not fetched before they are shown');
    await app.settled;
    // The keys move the picked cell; a formula typed into a new column's cell is the column's.
    final nav = app.screen.grid.nav!;
    nav.key(GridKey.down, far: true);
    expect(nav.at, (999, 0));
    await after(() => app.backend.call('add_column', {'store': 'long', 'region': 'Numbers', 'name': 'twice', 'dtype': 'Float64'}).then((_) => app.go(const Place('long', Level.data, 'Numbers'))));
    await after(() => app.start());
    await after(() => app.screen.grid.cell(0, 1).edit!('= n*2'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    // (A row of a page that may still be on its way: asked for, then there.)
    app.screen.grid.cell(299, 1);
    await app.settled;
    expect(app.screen.grid.cell(299, 1).text, '598');
    expect(app.screen.grid.cell(0, 1).raw, '= n*2');
    expect(app.screen.grid.cell(999, 1).text, '1.998', reason: 'the page of the picked cell is read along');
  });

  test('columns of Polars types and columns that are Polars expressions, in the app', () async {
    await app.backend.call('new_table', {
      'store': 'typed',
      'name': 'T',
      'columns': [
        {'name': 'n', 'dtype': 'Int16'},
        {'name': 'price', 'dtype': 'Decimal(8, 2)'},
        {'name': 'tags', 'dtype': 'List(String)'},
      ],
    });
    await after(() => app.go(const Place('typed', Level.data, 'T')));
    expect(app.screen.grid.cols.where((c) => !c.fresh).map((c) => c.type).toList(), ['Zahl (ganz)', 'Dezimalzahl, 2 Stellen', 'Liste von Text']);
    expect(app.screen.grid.cols.where((c) => !c.fresh).map((c) => c.tip!.split('\n').last).toList(), ['In Polars: Int16', 'In Polars: Decimal(8, 2)', 'In Polars: List(String)'], reason: 'the type as Polars names it, one step deeper');
    // Typed as a person types: a number, a decimal, a list.
    await after(() => app.screen.grid.cell(0, 0).edit!('7'));
    await after(() => app.screen.grid.cell(0, 1).edit!('2,50'));
    await after(() => app.screen.grid.cell(0, 2).edit!('["a", "b"]'));
    expect([for (var k = 0; k < 3; k++) app.screen.grid.cell(0, k).text], ['7', '2,50', 'a · b']);
    expect(app.screen.grid.cell(0, 2).raw, '["a","b"]');
    // What is none of the type is refused, with the reason.
    await after(() => app.screen.grid.cell(0, 0).edit!('99999'));
    expect(app.messages.last.error, isTrue);
    expect(app.messages.last.text, contains('Int16'));
    expect(app.screen.grid.cell(0, 0).text, '7');
    // A Polars expression typed into the formula line, and into a cell of a new column.
    host.answers.add('total = pl.col("n") * pl.col("price")');
    await after(() => app.screen.act(W.addColumn).run!());
    expect(app.screen.grid.cell(0, 3).text, '17,50');
    expect(app.screen.grid.cell(0, 3).raw, '= pl.col("n") * pl.col("price")');
    await after(() => app.screen.grid.cell(0, 3).edit!('pl.col("tags").list.len()'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.screen.grid.cell(0, 3).text, '2');
    // The type of a column of data is changed.
    host.answers.add('Float32');
    await after(() => app.screen.grid.ofColumn('n', 'anderer Typ').run!());
    expect(app.screen.grid.cols.first.type, 'Zahl');
    // One of the usual ones is chosen from the list at the column's type.
    await after(() => app.screen.grid.cols.first.types.firstWhere((a) => a.label.startsWith('Zahl (ganz)')).run!());
    expect(app.screen.grid.cols.first.type, 'Zahl (ganz)');
    expect(app.screen.grid.cols.first.types.where((a) => a.on).single.label, 'Zahl (ganz)');
  });

  test('an enum takes its values only, a struct and a list show what they hold, a date is typed as it is written here', () async {
    await app.backend.call('new_table', {
      'store': 'kinds',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'due', 'dtype': 'Date'},
        {'name': 'pair', 'dtype': 'Struct(a: Int64, tags: List(String))'},
      ],
    });
    await after(() => app.go(const Place('kinds', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    await after(() => grid().cell(0, 0).edit!('Nord'));
    await after(() => grid().cell(1, 0).edit!('Süd'));
    // The values that are there become the choice; the head says it short, its tip in full.
    await after(() => grid().cols.first.types.firstWhere((a) => a.label.startsWith('Auswahl')).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect((grid().cols.first.type, grid().cols.first.tip), ('Auswahl · 2 Werte', 'Daten · Auswahl aus: Nord, Süd\nIn Polars: Enum(Nord, Süd)'));
    // The beginning of a value is enough, its values are proposed, and what is none of
    // them is refused in words (nothing is written).
    expect(grid().cell(0, 0).suggest!('s', 1)!.words, [('Süd', 'Wert')]);
    await after(() => grid().cell(0, 0).edit!('sü'));
    expect(grid().cell(0, 0).text, 'Süd');
    await after(() => grid().cell(0, 0).edit!('Mitte'));
    expect((app.messages.last.error, app.messages.last.text), (true, '»Mitte« ist keiner der Werte von region: Nord, Süd. (Weitere Werte: im Menü der Spalte unter Typ.)'));
    expect(grid().cell(0, 0).text, 'Süd');
    await after(() => pick(grid().menu!(1, 0), 'Nord').run!());
    expect([grid().cell(0, 0).text, grid().cell(1, 0).text], ['Süd', 'Nord']);
    // A date as it is written here; what is none is said and is not lost as an empty cell.
    await after(() => grid().cell(0, 1).edit!('5.1.2026'));
    expect(grid().cell(0, 1).text, '05.01.2026');
    await after(() => grid().cell(0, 1).edit!('bald'));
    expect((app.messages.last.error, app.messages.last.text), (true, 'due: »bald« ist kein Datum (31.1.2026 oder 2026-01-31). Nichts wurde geändert.'));
    expect(grid().cell(0, 1).text, '05.01.2026');
    // A struct shows its fields, and its fields become columns to filter and calculate with.
    await after(() => grid().cell(0, 2).edit!('{"a": 3, "tags": ["x", "y"]}'));
    expect((grid().cols[2].type, grid().cols[2].tip, grid().cell(0, 2).text), ('Felder · 2', 'Daten · Felder: a (Zahl (ganz)), tags (Liste von Text)\nIn Polars: Struct(a: Int64, tags: List(String))', 'a 3 · tags [x, y]'));
    await after(() => grid().ofColumn('pair', 'Felder als Spalten').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().cols.where((c) => !c.fresh).map((c) => c.name).toList(), ['region', 'due', 'pair', 'pair_a', 'pair_tags']);
    expect([grid().cell(0, 3).text, grid().cell(0, 4).text], ['3', 'x · y']);
    // A list of structs is a table in a cell: the cell says how many rows, and picked, it
    // shows them as a table above the grid.
    host.answers.add('lines: List(Struct(sku: String, n: Int64))');
    await after(() => app.screen.act(W.addColumn).run!());
    final k = grid().col('lines');
    expect((grid().cols[k].type, grid().cols[k].tip), ('Liste von Felder · 2', 'Daten · Je Zeile eine Tabelle mit den Spalten sku (Text), n (Zahl (ganz))\nIn Polars: List(Struct(sku: String, n: Int64))'));
    await after(() => grid().cell(0, k).edit!('[{"sku": "a", "n": 2}, {"sku": "b", "n": null}]'));
    expect(grid().cell(0, k).text, '2 Zeilen: sku a, n 2; sku b, n ');
    expect(app.screen.parts.whereType<Listing>(), isEmpty);
    await after(() => grid().cell(0, k).tap!());
    final inner = app.screen.parts.whereType<Listing>().single;
    expect(inner.head, ['sku', 'n']);
    expect([for (final r in inner.rows) [for (final c in r.cells) (c as Words).text]], [['a', '2'], ['b', '']]);
    expect(app.screen.words, contains('lines, Zeile 1: 2 Zeilen'));
    await after(() => grid().cell(0, 0).tap!());
    expect(app.screen.parts.whereType<Listing>(), isEmpty);
    // What a column holds stands in the order of the enum, a value no row has too.
    host.answers.add('Enum(Nord, Mitte, Süd)');
    await after(() => grid().ofColumn('region', 'anderer Typ').run!());
    grid().cols.first.pick!();
    await after(() => app.screen.act(W.card).run!());
    expect(app.screen.side.whereType<Act>().map((a) => (a.label, a.note)).take(3).toList(), [('Nord', '1'), ('Mitte', '0'), ('Süd', '1')]);
  });

  test('the inspector changes a value deep inside: a field of a struct, an element of a list added, changed, moved and taken away', () async {
    await app.backend.call('new_table', {
      'store': 'deep',
      'name': 'T',
      'columns': [
        {'name': 'nr', 'dtype': 'Int64'},
        {'name': 'order', 'dtype': 'Struct(kunde: String, posten: List(Struct(menge: Int64, sku: String)))'},
      ],
    });
    await after(() => app.go(const Place('deep', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    await after(() => grid().cell(0, 1).edit!('{"kunde": "Kim", "posten": [{"menge": 1, "sku": "a"}]}'));
    Future<Json> cell() => app.backend.call('cell', {'store': 'deep', 'region': 'T', 'row': 0, 'column': 'order'});
    Iterable<Part> side() => every(app.screen.side);

    // Without a cell picked it says what it is for; with one, its fields.
    await after(() => app.screen.act('inspect').run!());
    expect(app.screen.words, contains('Eine Zelle anklicken'));
    await after(() => grid().cell(0, 1).tap!());
    expect(app.screen.words, contains('order, Zeile 1'));
    final fields = side().whereType<Listing>().single;
    expect(fields.head, ['Feld', 'Wert']);
    expect([for (final r in fields.rows) (r.cells.first as Words).text], ['kunde', 'posten']);

    // A field of no parts is typed; the cell keeps its type.
    await after(() => side().whereType<Entry>().firstWhere((e) => e.value == 'Kim').done!('Kai'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(dig(await cell(), ['value', 'kunde']), 'Kai');

    // Into the list: an element is added at its end, typed into, moved up, taken away.
    await after(() => side().whereType<Act>().firstWhere((a) => a.label.startsWith('1 Wert')).run!());
    expect(app.screen.words, contains('›'));
    await after(() => app.screen.act('inspect.add').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect((dig(await cell(), ['value', 'posten'])! as List).length, 2);
    await after(() => side().whereType<Act>().where((a) => a.label == '(leer) …').last.run!());
    await after(() => side().whereType<Entry>().firstWhere((e) => e.hint == 'Zahl (ganz)').done!('5'));
    await after(() => side().whereType<Entry>().firstWhere((e) => e.hint == 'Text').done!('b'));
    expect(dig(await cell(), ['value', 'posten', 1]), {'menge': 5, 'sku': 'b'});
    // Back up one step, by the line above.
    await after(() => side().whereType<Act>().firstWhere((a) => a.label == 'posten').run!());
    await after(() => app.screen.act('inspect.up').run!());
    expect(dig(await cell(), ['value', 'posten', 0]), {'menge': 5, 'sku': 'b'});
    // What is no value of the type is refused in words, and nothing is changed.
    await after(() => side().whereType<Act>().where((a) => a.label.startsWith('menge: 5')).first.run!());
    await after(() => side().whereType<Entry>().firstWhere((e) => e.hint == 'Zahl (ganz)').done!('viele'));
    expect(app.messages.last.error, isTrue);
    expect(dig(await cell(), ['value', 'posten', 0]), {'menge': 5, 'sku': 'b'});
    await after(() => side().whereType<Act>().firstWhere((a) => a.label == 'posten').run!());
    await after(() => app.screen.act('inspect.remove').run!());
    expect(dig(await cell(), ['value', 'posten']), [
      {'menge': 1, 'sku': 'a'},
    ]);
    // A change is undone as any other.
    await after(() => app.screen.act('undo').run!());
    expect((dig(await cell(), ['value', 'posten'])! as List).length, 2);
  });

  test('a struct column is opened in the grid: each field a column beside, typed into, sorted and filtered; closed again', () async {
    await app.backend.call('new_table', {
      'store': 'open',
      'name': 'T',
      'columns': [
        {'name': 'nr', 'dtype': 'Int64'},
        {'name': 'adresse', 'dtype': 'Struct(ort: String, plz: Int64)'},
      ],
    });
    await after(() => app.go(const Place('open', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    await after(() => grid().cell(0, 1).edit!('{"ort": "Köln", "plz": 50667}'));
    await after(() => grid().cell(1, 1).edit!('{"ort": "Aachen", "plz": 52062}'));
    await after(() => grid().ofColumn('adresse', W.openFields).run!());
    expect(grid().names, ['nr', 'adresse', 'adresse.ort', 'adresse.plz']);
    expect(grid().column('adresse.ort'), ['Köln', 'Aachen']);
    // A field is typed into at its path; the struct keeps its type.
    await after(() => grid().at(1, 'adresse.plz').edit!('52064'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(dig(await app.backend.call('cell', {'store': 'open', 'region': 'T', 'row': 1, 'column': 'adresse'}), ['value']), {'ort': 'Aachen', 'plz': 52064});
    // Sorted and filtered by a field as by a column.
    await after(() => grid().ofColumn('adresse.ort', W.sortUp).run!());
    expect(grid().column('adresse.ort'), ['Aachen', 'Köln']);
    await after(() => grid().cols[grid().col('adresse.plz')].filter!.done!('> 52000'));
    expect(grid().column('adresse.ort'), ['Aachen']);
    // A field column has no menu of a column of the table (no name, no type of its own).
    expect(grid().ofColumn('adresse.ort', W.closeFields).id, 'column.close');
    expect(() => grid().ofColumn('adresse.ort', W.dropColumn), throwsStateError);
    // It stays open (the layout of the store keeps it), and closes.
    await after(() => app.go(const Place('open', Level.data, 'T')));
    expect(grid().names, contains('adresse.plz'));
    await after(() => grid().ofColumn('adresse', W.closeFields).run!());
    expect(grid().names, ['nr', 'adresse']);
  });

  test('the design view: a line per column to name, type, calculate, format and describe it; a type that does not fit asks first', () async {
    await app.backend.call('new_table', {
      'store': 'design',
      'name': 'T',
      'columns': [
        {'name': 'menge', 'dtype': 'String'},
        {'name': 'preis', 'dtype': 'Float64'},
      ],
    });
    await after(() => app.go(const Place('design', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    await after(() => grid().cell(0, 0).edit!('3'));
    await after(() => grid().cell(0, 1).edit!('2,5'));
    await after(() => grid().cell(1, 0).edit!('viele'));
    await after(() => app.screen.act('design.view').run!());
    final design = every(app.screen.main).whereType<Listing>().single;
    expect(design.head.take(6), ['Spalte', 'Typ', 'Formel', 'Zahlenformat', 'Regel', 'Beschreibung']);
    expect(design.rows.length, 2);
    Entry field(int row, int k) => every(app.screen.main).whereType<Listing>().single.rows[row].cells[k] as Entry;

    // What a column holds, in words; a formula; a number format.
    await after(() => field(1, 5).done!('netto, je Stück'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    final columns = list(dig(await app.backend.call('tables', {'store': 'design'}), ['tables', 0, 'columns']));
    expect(columns[1]['about'], 'netto, je Stück');
    // A type to which a value does not fit: it is said which, and only on a yes they go.
    host.yes = false;
    await after(() => pick(every(app.screen.main).whereType<Act>().firstWhere((a) => a.id == 'design.type').menu, 'Zahl').run!());
    expect(host.asked.last, contains('1 Wert passt nicht'));
    expect(host.asked.last, contains('Zeile 2: »viele«'));
    expect(app.messages.last.text, contains('bleibt'));
    host.yes = true;
    await after(() => pick(every(app.screen.main).whereType<Act>().firstWhere((a) => a.id == 'design.type').menu, 'Zahl').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.messages.last.text, contains('1 Wert ist leer'));
    // A column named anew and moved; back to the rows.
    await after(() => field(0, 0).done!('stück'));
    await after(() => app.screen.act('design.down').run!());
    expect([for (final r in every(app.screen.main).whereType<Listing>().single.rows) switch (r.cells.first) { final Entry e => e.value, final Words w => w.text, _ => ''}], ['preis', 'stück']);
    await after(() => app.screen.act('design.view').run!());
    expect(grid().names, ['preis', 'stück']);
    expect(grid().column('stück'), ['3', '']);
  });

  test('a table is built anew from the menu of a column: what it gives is said first, a no leaves it, a yes does it and is undone', () async {
    await app.backend.call('new_table', {
      'store': 'reshape',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'jan', 'dtype': 'Int64'},
        {'name': 'feb', 'dtype': 'Int64'},
      ],
    });
    await after(() => app.go(const Place('reshape', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    await after(() => grid().cell(0, 0).edit!('Nord'));
    await after(() => grid().cell(0, 1).edit!('1'));
    await after(() => grid().cell(0, 2).edit!('2'));
    // Two columns picked: unpivoted together.
    grid().nav!
      ..at = (0, 1)
      ..anchor = (0, 2);
    host.yes = false;
    await after(() => pick(grid().ofColumn('jan', W.reshape).menu, W.unpivot).run!());
    expect(host.asked.last, 'So sieht die Tabelle danach aus: Spalten region, Attribut, Wert; 2 Zeilen statt 1. Umformen? (Rückgängig geht danach wie immer.)');
    expect(grid().names, ['region', 'jan', 'feb']);
    host.yes = true;
    await after(() => pick(grid().ofColumn('jan', W.reshape).menu, W.unpivot).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().names, ['region', 'Attribut', 'Wert']);
    expect(grid().column('Attribut'), ['jan', 'feb']);
    // And back: a column for each value.
    host.answers.add('Wert');
    await after(() => pick(grid().ofColumn('Attribut', W.reshape).menu, W.pivot).run!());
    expect(grid().names, ['region', 'jan', 'feb']);
    await after(() => app.screen.act('undo').run!());
    expect(grid().names, ['region', 'Attribut', 'Wert']);
    // A text split into columns.
    host.answers.add('r');
    await after(() => pick(grid().ofColumn('region', W.reshape).menu, W.splitColumns).run!());
    expect(grid().names, ['region_1', 'region_2', 'Attribut', 'Wert']);
    expect(grid().column('region_1'), ['No', 'No']);
    // A list of structs into rows and columns in one step.
    await app.backend.call('new_table', {
      'store': 'reshape',
      'name': 'B',
      'columns': [
        {'name': 'nr', 'dtype': 'Int64'},
        {'name': 'posten', 'dtype': 'List(Struct(artikel: String, menge: Int64))'},
      ],
    });
    await after(() => app.go(const Place('reshape', Level.data, 'B')));
    await after(() => grid().cell(0, 0).edit!('1'));
    await after(() => grid().cell(0, 1).edit!('[{"artikel": "A", "menge": 2}, {"artikel": "B", "menge": 1}]'));
    expect([for (final a in grid().ofColumn('nr', W.reshape).menu) a.label], isNot(contains(W.explodeFields)));
    await after(() => pick(grid().ofColumn('posten', W.reshape).menu, W.explodeFields).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().names, ['nr', 'artikel', 'menge']);
    expect(grid().column('artikel'), ['A', 'B']);
  });

  test('checks of a column as Excel\'s »Datenüberprüfung«: what is there is marked, what is typed in that breaks one is refused', () async {
    await app.backend.call('new_table', {
      'store': 'checks',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'menge', 'dtype': 'Int64'},
      ],
    });
    await after(() => app.go(const Place('checks', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    await after(() => grid().cell(0, 0).edit!('Nord'));
    await after(() => grid().cell(0, 1).edit!('5'));
    await after(() => grid().cell(1, 0).edit!('West'));
    await after(() => grid().cell(1, 1).edit!('500'));
    // A list of values allowed: what is there already stays, and is marked.
    host.answers.add('Nord, Süd');
    await after(() => pick(grid().ofColumn('region', W.dataCheck).menu, W.checkAmong).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.screen.words, contains('1 Zeile verstößt gegen eine Regel einer Spalte'));
    expect(grid().at(1, 'region').mark?.wrong, isTrue);
    expect(grid().at(1, 'region').tip, contains('»West« ist keiner der erlaubten Werte (Nord, Süd)'));
    expect(grid().at(0, 'region').mark?.wrong ?? false, isFalse);
    // A range: typed in, what breaks it is refused and nothing is written.
    host.answers.add('0 bis 100');
    await after(() => pick(grid().ofColumn('menge', W.dataCheck).menu, W.checkRange).run!());
    expect(app.screen.words, contains('1 Zeile verstößt'));
    await after(() => grid().at(0, 'menge').edit!('101'));
    expect((app.messages.last.error, app.messages.last.text), (true, 'menge: 101 ist größer als 100 (Zeile 1). Nichts wurde geändert.'));
    expect(grid().at(0, 'menge').text, '5');
    await after(() => grid().at(0, 'menge').edit!('99'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    // Only the rows that break a rule, and all again.
    await after(() => app.screen.act('only.broken').run!());
    expect(grid().column('region'), ['West']);
    await after(() => app.screen.act('only.broken').run!());
    expect(grid().column('region'), ['Nord', 'West']);
    // A formula of the row as the rule; a new row is checked as it is typed.
    host.answers.add('=menge<1000');
    await after(() => pick(grid().ofColumn('menge', W.dataCheck).menu, W.checkWhen).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    host.answers.add('');
    await after(() => grid().ofColumn('menge', W.dataCheck).menu.firstWhere((a) => a.id == 'check.range').run!());
    await after(() => grid().at(0, 'menge').edit!('5000'));
    expect(app.messages.last.text, contains('die Regel =menge<1000 gilt nicht'));
    expect(grid().at(0, 'menge').text, '99');
  });

  test('format as Excel has it: conditional formatting of a column, its alignment, banded rows; kept in the note', () async {
    await app.backend.call('new_table', {
      'store': 'format',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'betrag', 'dtype': 'Int64'},
      ],
    });
    await after(() => app.go(const Place('format', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    for (final (r, region, betrag) in [(0, 'Nord', '0'), (1, 'Süd', '50'), (2, 'Nord', '100')]) {
      await after(() => grid().cell(r, 0).edit!(region));
      await after(() => grid().cell(r, 1).edit!(betrag));
    }
    // Data bars: as long as the value's place between least and greatest.
    await after(() => pick(grid().ofColumn('betrag', W.condFormat).menu, W.dataBars).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect([for (var r = 0; r < 3; r++) grid().at(r, 'betrag').mark?.bar], [0.0, 0.5, 1.0]);
    // A rule that highlights: greater than 40.
    host.answers.add('40');
    await after(() => pick(pick(grid().ofColumn('betrag', W.condFormat).menu, W.highlightRules).menu, W.greaterThan).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect([for (var r = 0; r < 3; r++) grid().at(r, 'betrag').mark?.color], [null, '#9c0006', '#9c0006']);
    // Duplicates of a text column; right aligned; banded rows.
    await after(() => pick(pick(grid().ofColumn('region', W.condFormat).menu, W.highlightRules).menu, W.duplicates).run!());
    expect([for (var r = 0; r < 3; r++) grid().at(r, 'region').mark?.fill], ['#ffc7ce', null, '#ffc7ce']);
    await after(() => pick(grid().ofColumn('region', W.alignment).menu, W.alignRight).run!());
    expect(grid().at(1, 'region').mark?.align, 'right');
    await after(() => app.screen.act('table.banded').run!());
    expect(grid().at(1, 'region').mark?.fill, '#eef3f9');
    // All in the note: the rules of the columns, the style of the table.
    final t = dig(await app.backend.call('tables', {'store': 'format'}), ['tables', 0])! as Map;
    expect(dig(t, ['style', 'banded']), true);
    expect([for (final r in list(dig(t, ['columns', 1, 'rules']))) r['kind']], ['bar', 'when']);
    // Rules taken away.
    await after(() => pick(grid().ofColumn('betrag', W.condFormat).menu, W.clearRules).run!());
    expect(grid().at(1, 'betrag').mark?.bar, isNull);
  });

  test('a query of a table as its applied steps: added, looked at step by step, moved and taken away; it follows its table', () async {
    await app.backend.call('new_table', {
      'store': 'query',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'menge', 'dtype': 'Int64'},
      ],
    });
    await after(() => app.go(const Place('query', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    for (final (r, region, menge) in [(0, 'Nord', '3'), (1, 'Süd', '1'), (2, 'Nord', '5')]) {
      await after(() => grid().cell(r, 0).edit!(region));
      await after(() => grid().cell(r, 1).edit!(menge));
    }
    await after(() => app.screen.act('query.new').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.place.item, 'T_Abfrage');
    List<String> steps() => [for (final a in every(app.screen.side).whereType<Act>()) if (a.id == 'query.step') a.label];
    expect(steps(), ['1. Quelle: T']);
    // A filter in words, a column of its own: each a step; the table is what they give.
    host.answers.add('menge > 2');
    await after(() => pick(app.screen.act('query.add').menu, W.stepFilter).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    host.answers.add('doppelt = pl.col("menge") * 2');
    await after(() => pick(app.screen.act('query.add').menu, W.stepAdd).run!());
    expect(steps(), ['1. Quelle: T', '2. Gefilterte Zeilen: menge > 2', '3. Spalte doppelt hinzugefügt']);
    expect(grid().column('doppelt'), ['6', '10']);
    // What the table is after the first step: all rows of the source.
    await after(() => every(app.screen.side).whereType<Act>().firstWhere((a) => a.label.startsWith('1.')).run!());
    expect(app.screen.words, contains('Nach Schritt 1: 3 Zeilen'));
    // The step that adds the column goes before the filter; then the filter goes.
    await after(() => every(app.screen.side).whereType<Act>().where((a) => a.id == 'query.up').last.run!());
    expect(steps(), ['1. Quelle: T', '2. Spalte doppelt hinzugefügt', '3. Gefilterte Zeilen: menge > 2']);
    await after(() => every(app.screen.side).whereType<Act>().where((a) => a.id == 'query.remove').last.run!());
    expect(grid().column('doppelt'), ['6', '2', '10']);
    // It follows its table.
    await after(() => app.go(const Place('query', Level.data, 'T')));
    await after(() => grid().cell(1, 1).edit!('4'));
    await after(() => app.go(const Place('query', Level.data, 'T_Abfrage')));
    expect(grid().column('doppelt'), ['6', '8', '10']);
    // A PivotTable is a query too: its steps show beside it.
    expect(app.screen.has('query'), isTrue);
  });

  test('a calculation by group is a Polars expression; written as the formula of Excel that says the same, it gives the same', () async {
    await app.backend.call('new_table', {
      'store': 'groups',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'betrag', 'dtype': 'Int64'},
      ],
    });
    await after(() => app.go(const Place('groups', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    for (final (r, region, betrag) in [(0, 'Nord', '3'), (1, 'Süd', '1'), (2, 'Nord', '5')]) {
      await after(() => grid().cell(r, 0).edit!(region));
      await after(() => grid().cell(r, 1).edit!(betrag));
    }
    host.answers.add('region');
    await after(() => pick(grid().ofColumn('betrag', W.perGroup).menu, W.groupSum).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().column('betrag_je_region'), ['8', '1', '8']);
    // The expression as Excel's formula: asked first, then the column is calculated by it.
    grid().cols[grid().col('betrag_je_region')].pick!();
    await after(() => app.screen.act('as.excel').run!());
    expect(host.asked.last, 'Als Excel-Formel: SUMMEWENNS(T[betrag];T[region];[@region]). Die Spalte damit rechnen?');
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().column('betrag_je_region'), ['8', '1', '8']);
    final c = list(dig(await app.backend.call('tables', {'store': 'groups'}), ['tables', 0, 'columns'])).firstWhere((c) => c['name'] == 'betrag_je_region');
    expect(c['expr'], isNull);
    expect(c['logic'], isNotNull);
    // A rank and a running sum.
    await after(() => pick(grid().ofColumn('betrag', W.perGroup).menu, W.runningSum).run!());
    expect(grid().column('betrag_laufend'), ['3', '4', '9']);
  });

  test('relations as in Excel\'s data model: a key, a relation proposed and taken, a column brought over, a join by its name', () async {
    for (final (name, columns) in [
      ('Kunden', [('id', 'Int64'), ('name', 'String')]),
      ('Bestellungen', [('nr', 'Int64'), ('kunde', 'Int64')]),
    ]) {
      await app.backend.call('new_table', {
        'store': 'rel',
        'name': name,
        'columns': [for (final (n, t) in columns) {'name': n, 'dtype': t}],
      });
    }
    DataGrid grid() => app.screen.grid;
    await after(() => app.go(const Place('rel', Level.data, 'Kunden')));
    await after(() => grid().cell(0, 0).edit!('10'));
    await after(() => grid().cell(0, 1).edit!('Ada'));
    await after(() => grid().cell(1, 0).edit!('11'));
    await after(() => grid().cell(1, 1).edit!('Kim'));
    await after(() => app.go(const Place('rel', Level.data, 'Bestellungen')));
    await after(() => grid().cell(0, 0).edit!('1'));
    await after(() => grid().cell(0, 1).edit!('11'));
    await after(() => app.screen.act('relations').run!());
    // A relation that could be is proposed, and taken.
    final take = every(app.screen.side).whereType<Act>().where((a) => a.id == 'relation.take').toList();
    expect(take.map((a) => a.label), contains('kunde → Kunden[id] übernehmen'));
    await after(() => take.firstWhere((a) => a.label.startsWith('kunde → Kunden[id]')).run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.screen.words, contains('kunden: kunde → Kunden[id]'));
    // A column of the customer beside the order, by a click.
    await after(() => pick(pick(grid().ofColumn('kunde', W.lookupColumn).menu, 'Kunden').menu, 'name').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().column('name'), ['Kim']);
    // A query joins by the relation's name.
    await after(() => app.screen.act('query.new').run!());
    await after(() => pick(app.screen.act('query.add').menu, '${W.joinBy} kunden').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().column('name'), ['Kim']);
  });

  test('a measure as Power Pivot has it: its value above the rows, a field of a PivotTable worked out for each group, a name in a formula', () async {
    await app.backend.call('new_table', {
      'store': 'measures',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'String'},
        {'name': 'menge', 'dtype': 'Int64'},
        {'name': 'preis', 'dtype': 'Float64'},
      ],
    });
    await after(() => app.go(const Place('measures', Level.data, 'T')));
    DataGrid grid() => app.screen.grid;
    for (final (r, region, menge, preis) in [(0, 'Nord', '2', '1,5'), (1, 'Süd', '3', '2'), (2, 'Nord', '1', '4')]) {
      await after(() => grid().cell(r, 0).edit!(region));
      await after(() => grid().cell(r, 1).edit!(menge));
      await after(() => grid().cell(r, 2).edit!(preis));
    }
    host.answers.add('Umsatz = SUMME(menge*preis)');
    await after(() => app.screen.act('measure.new').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.screen.act('measure').label, 'Umsatz = 13');
    // By its name in a formula of the table.
    await after(() => grid().cell(0, 3).edit!('= menge*preis/Umsatz'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    // A field of a PivotTable, worked out for each group.
    await app.backend.call('derive', {'store': 'measures', 'name': 'P', 'spec': {'source': 'T', 'group': ['region']}});
    await after(() => app.go(const Place('measures', Level.data, 'P')));
    await after(() => app.screen.act('field.measure').run!());
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(grid().column('Umsatz'), ['7', '6']);
  });

  test('the map of the database: each table a box with its kind and rows, lines for relations and for what a query reads; a box opens its table', () async {
    for (final (name, columns) in [
      ('Kunden', [('id', 'Int64'), ('name', 'String')]),
      ('Bestellungen', [('nr', 'Int64'), ('kunde', 'Int64')]),
    ]) {
      await app.backend.call('new_table', {
        'store': 'map',
        'name': name,
        'columns': [for (final (n, t) in columns) {'name': n, 'dtype': t}],
      });
    }
    await app.backend.call('patch', {'store': 'map', 'region': 'Kunden', 'patch': {'set': [{'row': 0, 'column': 'id', 'value': 10}]}});
    await app.backend.call('patch', {'store': 'map', 'region': 'Bestellungen', 'patch': {'set': [{'row': 0, 'column': 'kunde', 'value': 10}]}});
    await app.backend.call('set_relation', {'store': 'map', 'region': 'Bestellungen', 'relation': {'name': 'kunde', 'columns': ['kunde'], 'table': 'Kunden', 'to': ['id']}});
    await app.backend.call('derive', {'store': 'map', 'name': 'Je_Kunde', 'spec': {'source': 'Bestellungen', 'group': ['kunde']}});
    await after(() => app.go(const Place('map', Level.data, 'Kunden')));
    await after(() => app.screen.act('database.map').run!());
    final d = every(app.screen.main).whereType<Diagram>().single;
    expect([for (final b in d.boxes) b.act.label], containsAll(['Kunden', 'Bestellungen', 'Je_Kunde']));
    expect(d.boxes.firstWhere((b) => b.act.label == 'Je_Kunde').lines.first, 'PivotTable · 1 Zeile');
    // The PivotTable stands right of what it is made from.
    expect(d.boxes.firstWhere((b) => b.act.label == 'Je_Kunde').x, greaterThan(d.boxes.firstWhere((b) => b.act.label == 'Bestellungen').x));
    expect([for (final l in d.links) (l.label, l.dashed)], containsAll([('kunde: kunde → id', false), ('liest', true)]));
    await after(() => d.boxes.firstWhere((b) => b.act.label == 'Bestellungen').act.run!());
    expect((app.mapPage, app.place.item), (false, 'Bestellungen'));
  });

  test('values are filled down, replaced, and columns get a width and stay in sight', () async {
    await open();
    final nav = app.screen.grid.nav!;
    // Ctrl+D: the first picked row's values down the picked rows, in columns of data.
    nav.press(0, 1);
    nav.key(GridKey.down, more: true);
    nav.key(GridKey.down, more: true);
    nav.key(GridKey.right, more: true);
    nav.key(GridKey.right, more: true);
    await after(() => app.screen.grid.fill!());
    expect(app.messages.last.text, startsWith('4 Zellen ausgefüllt'));
    expect(app.rows.map((r) => (r['qty'], r['price'])).toList(), [(1, 2), (1, 2), (1, 2), (4, 2)]);
    // Replaced in the data: text wherever it stands, a number where it is the whole value.
    host.answers.addAll(['item', 'Ware ']);
    await after(() => app.screen.act(W.replace).run!());
    expect(app.messages.last.text, startsWith('4 Werte ersetzt'));
    expect(app.rows.first['item'], 'Ware 0');
    await after(() => app.screen.grid.at(0, 'price').tap!());
    host.answers.addAll(['2', '3']);
    await after(() => app.screen.act(W.replace).run!());
    expect(app.rows.map((r) => r['price']).toList(), [3, 3, 3, 3]);
    expect(app.rows.map((r) => r['qty']).toList(), [1, 1, 1, 4], reason: 'only the column picked');
    host.answers.addAll(['nothing', 'x']);
    await after(() => app.screen.act(W.replace).run!());
    expect(app.messages.last.text, '»nothing« kommt nicht vor.');
    // A width for a column, and the first two columns in sight: kept with the data.
    await after(() => app.screen.grid.cols[1].resize!(222.4));
    expect(app.screen.grid.cols[1].width, 222);
    app.screen.grid.nav!.press(0, 1);
    await after(() => app.screen.grid.ofColumn(app.screen.grid.cols[app.nav!.at.$2].name, 'Bis hier fixieren').run!());
    expect(app.screen.grid.frozen, 2);
    await after(() => app.start());
    expect((app.screen.grid.frozen, app.screen.grid.cols[1].width), (2, 222));
    await after(() => app.screen.grid.ofColumn(app.screen.grid.cols[app.screen.grid.frozen - 1].name, 'Fixierung lösen').run!());
    expect(app.screen.grid.frozen, 0);
  });

  test('a range is copied as Excel takes it, pasted from the picked cell on, and summed', () async {
    await open();
    final nav = app.screen.grid.nav!;
    nav.press(0, 1);
    nav.key(GridKey.down, more: true);
    nav.key(GridKey.right, more: true);
    expect(app.screen.grid.copied!(), '1\t2\n2\t2');
    expect(app.screen.words, contains('Summe 7 · Mittel 1,75 · Anzahl 4'));
    // A block of values from Excel: into the data, not over what is calculated.
    nav.press(1, 1);
    await after(() => app.screen.grid.paste!('20\t3\t999\r\n30\t3\t999\r\n'));
    expect(app.messages.last.text, startsWith('4 Werte eingefügt, 2 ausgelassen'));
    expect(app.rows.map((r) => (r['qty'], r['price'])).toList(), [(1, 2), (20, 3), (30, 3), (4, 2)]);
    expect(app.rows[1]['amount'], isNot(4.76), reason: 'what reads the values follows');
  });

  test('data goes on without its workbook: formulas by names, new columns and tables', () async {
    await open();
    await ofFile('detach');
    expect(app.hasBook, isFalse);
    // What becomes of the formulas was said before.
    expect(host.asked.last, startsWith('Ab hier arbeiten Sie ohne model.xlsx weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe. 2 von 3 Formeln rechnen danach hier weiter; »Today« behält ihren Wert und rechnet nicht mehr mit.'));
    expect(app.messages.last.text, startsWith('Die Mappe ist abgelöst.'));
    // The data is found again: in the head, and at the start with the workbook it came from.
    expect(app.screen.head.whereType<Pick>().single.options.map((o) => o.$2), ['model.xlsx (nur Daten)']);
    await ofFile('start');
    expect(app.screen.words, contains('geöffnet, arbeitet ohne die Mappe'));
    host.yes = false;
    await after(() => app.screen.act(W.reopen).run!());
    expect(host.asked.last, startsWith('model.xlsx neu einlesen?'), reason: 'what was done here is not replaced without asking');
    host.yes = true;
    await after(() => app.screen.act('model.xlsx').run!());
    expect(app.hasBook, isFalse);
    await after(() => app.go(Place(app.place.store, Level.data, 'Sales')));
    // A formula with bare names, typed into the line above the grid.
    await after(() => app.screen.grid.cell(0, 3).tap!());
    final line = app.screen.parts.whereType<Entry>().firstWhere((e) => e.value.startsWith('= '));
    await after(() => line.done!('= qty*price*10'));
    expect(app.rows.map((r) => r['amount']).toList(), [20, 40, 60, 80]);
    expect(app.messages.last.error, isFalse);
    // Typed as Excel in German writes it: kept as Excel keeps it, shown again in German.
    await after(() => line.done!('= SUMMEWENN(Sales[item];item;Sales[qty])*0,5'));
    expect((app.messages.last.error, dig(app.table, ['columns', 3, 'logic'])), (false, 'SUMIF(Sales[item],item,Sales[qty])*0.5'));
    expect(app.screen.formula.value, '= SUMMEWENN(Sales[item];item;Sales[qty])*0,5');
    await after(() => app.screen.formula.done!('= qty*price*10'));
    // A new column with a formula; another name for one it reads: the formula follows.
    host.answers.add('double = amount*2');
    await after(() => app.screen.act(W.addColumn).run!());
    expect(app.rows.first['double'], 40);
    host.answers.add('net');
    await after(() => app.screen.grid.ofColumn('amount', 'Umbenennen').run!());
    expect(list(app.table!['columns']).map((c) => c['name']).toList(), ['item', 'qty', 'price', 'net', 'double']);
    expect(list(app.table!['columns']).last['logic'], 'net*2');
    // A column a formula reads cannot go; the app says why and nothing is changed.
    await after(() => app.screen.grid.ofColumn('net', 'Spalte löschen').run!());
    expect(app.messages.last.error, isTrue);
    expect(app.messages.last.text, contains('Sales[double]'));
    // A new table of this data.
    host.answers.add('Plan');
    await after(() => app.screen.foot.last.run!());
    expect(app.place.item, 'Plan');
    expect(list(app.table!['columns']).map((c) => c['name']).toList(), ['spalte1']);
    expect(app.rows.length, 1);
    // What was done is taken back step by step.
    await after(() => app.screen.act(W.undo).run!());
    expect(app.tables.any((t) => t['name'] == 'Plan'), isFalse);
  });

  test('a table grows where it is typed into: a row below it, a column beside it', () async {
    host.answers.addAll(['Lager', 'Bestand']);
    await after(() => app.screen.act(W.newSet).run!());
    expect(app.place, const Place('Lager', Level.data, 'Bestand'));
    final grid = app.screen.grid;
    expect(grid.names, ['spalte1']);
    expect((grid.count, grid.fresh, grid.cols.last.fresh), (1, true, true));
    expect(grid.cols.first.type, 'noch ohne Typ');
    // The first value says what the column is: text here.
    await after(() => grid.cell(0, 0).edit!('Schraube'));
    expect((app.screen.grid.cols.first.type, app.screen.grid.cell(0, 0).text), ('Text', 'Schraube'));
    // A name typed into the empty head beside the table is a new column; a number typed
    // into it makes it one of numbers.
    await after(() => app.screen.grid.cols.last.rename!('menge'));
    expect(app.screen.grid.names, ['spalte1', 'menge']);
    await after(() => app.screen.grid.at(0, 'menge').edit!('4'));
    expect(app.screen.grid.cols[1].type, 'Zahl');
    // A value typed into a cell of the column to be makes a column for it, a date one of dates.
    await after(() => app.screen.grid.cell(0, 2).edit!('2026-03-01'));
    expect(app.screen.grid.names, ['spalte1', 'menge', 'spalte3']);
    expect((app.screen.grid.cols[2].type, app.screen.grid.cell(0, 2).text), ('Datum', '01.03.2026'));
    // A value typed into the row below the table is a new row.
    await after(() => app.screen.grid.cell(1, 0).edit!('Mutter'));
    expect(app.screen.grid.column('spalte1'), ['Schraube', 'Mutter']);
    expect(app.screen.grid.head(2).label, '+');
    // A formula typed into the column to be is a calculated column; so is `name = formula` in its head.
    await after(() => app.screen.grid.at(1, 'menge').edit!('6'));
    await after(() => app.screen.grid.cell(0, 3).edit!('= menge*2'));
    expect(app.screen.grid.column('spalte4'), ['8', '12']);
    await after(() => app.screen.grid.cols.last.rename!('halb = menge/2'));
    expect(app.screen.grid.column('halb'), ['2', '3']);
    expect(app.screen.grid.at(2, 'halb').edit, isNull, reason: 'the row to be takes values, not what is calculated');
    // A double click on a head names the column anew; the formulas follow.
    await after(() => app.screen.grid.cols[1].rename!('stück'));
    expect(list(app.table!['columns']).map((c) => c['logic']).where((l) => l != null).toList(), ['stück*2', 'stück/2']);
    // A block pasted below the table makes rows of it.
    app.nav!.press(2, 0);
    await after(() => app.screen.grid.paste!('Scheibe\t10\nBolzen\t20\n'));
    expect(app.screen.grid.column('spalte1'), ['Schraube', 'Mutter', 'Scheibe', 'Bolzen']);
    expect(app.screen.grid.column('halb'), ['2', '3', '5', '10']);
    expect(app.messages.last.text, contains('2 neue Zeilen'));
    // The keys that go to the edge of the table stop at its last row and column.
    app.nav!.key(GridKey.end, far: true);
    expect(app.nav!.at, (3, 4));
  });

  test('the menus of a column, a row and a table: insert, move, sort, name anew, delete', () async {
    host.answers.addAll(['Lager', 'Bestand']);
    await after(() => app.screen.act(W.newSet).run!());
    await after(() => app.screen.grid.cell(0, 0).edit!('b'));
    await after(() => app.screen.grid.cell(1, 0).edit!('a'));
    await after(() => app.screen.grid.cols.last.rename!('n'));
    await after(() => app.screen.grid.at(0, 'n').edit!('2'));
    await after(() => app.screen.grid.at(1, 'n').edit!('1'));
    // A column where it is asked for, and moved.
    host.answers.add('vorn: String');
    await after(() => app.screen.grid.ofColumn('spalte1', 'Spalte links einfügen').run!());
    expect(app.screen.grid.names, ['vorn', 'spalte1', 'n']);
    await after(() => app.screen.grid.ofColumn('vorn', 'Nach rechts').run!());
    expect(app.screen.grid.names, ['spalte1', 'vorn', 'n']);
    expect(app.screen.grid.ofColumn('spalte1', 'Nach links').run, isNull);
    await after(() => app.screen.grid.ofColumn('vorn', 'Spalte löschen').run!());
    expect(app.screen.grid.names, ['spalte1', 'n']);
    // Sorted from the menu, and as it was again.
    await after(() => app.screen.grid.ofColumn('n', W.sortUp).run!());
    expect(app.screen.grid.column('spalte1'), ['a', 'b']);
    expect(app.screen.grid.cols[1].mark, ' ▲');
    await after(() => app.screen.grid.ofColumn('n', 'Sortierung aufheben').run!());
    expect(app.screen.grid.column('spalte1'), ['b', 'a']);
    // The head of a column picks it: the line above shows it.
    await after(() => app.screen.grid.cols[1].pick!());
    expect(app.pickedName, 'n');
    // Rows: one above, one below, one twice, one gone.
    await after(() => app.screen.grid.ofRow(0, 'Zeile darüber einfügen').run!());
    expect(app.screen.grid.column('spalte1'), ['', 'b', 'a']);
    await after(() => app.screen.grid.ofRow(1, 'Zeile verdoppeln').run!());
    expect(app.screen.grid.column('spalte1'), ['', 'b', 'b', 'a']);
    await after(() => app.screen.grid.ofRow(0, 'Zeile löschen').run!());
    await after(() => app.screen.grid.ofRow(2, 'Zeile darunter einfügen').run!());
    expect(app.screen.grid.column('spalte1'), ['b', 'b', 'a', '']);
    expect(app.screen.grid.menu!(4, -1), isEmpty, reason: 'the row to be has nothing to offer yet');
    // A calculated column is data again, with the values it had.
    await after(() => app.screen.grid.cols.last.rename!('doppelt = n*2'));
    expect(app.screen.grid.ofColumn('n', W.type).menu.map((a) => a.label), contains('Datum'));
    await after(() => app.screen.grid.ofColumn('doppelt', 'In Daten umwandeln').run!());
    expect((app.screen.grid.cols[2].calc, app.screen.grid.at(0, 'doppelt').text), (false, '4'));

    // Tables: a new one from the + at the foot, named anew by its tab, and deleted.
    host.answers.add('Preise');
    await after(() => app.screen.foot.last.run!());
    expect(app.screen.foot.map((a) => a.label), ['Bestand', 'Preise', '+']);
    await after(() => app.screen.grid.cell(0, 0).edit!('= SUM(Bestand[n])'));
    expect(app.screen.grid.cell(0, 0).text, '5');
    await after(() => app.screen.foot.first.rename!('Vorrat'));
    expect(app.screen.foot.map((a) => a.label), ['Preise', 'Vorrat', '+']);
    expect('${dig(app.tables.first, ['columns', 0, 'logic'])}'.replaceAll(' ', ''), 'SUM(Vorrat[n])', reason: 'the formulas that name the table follow');
    // A table a formula reads stays, and the app says why.
    await after(() => pick(app.screen.foot[1].menu, 'Löschen').run!());
    expect(app.messages.last.text, contains('Preise[spalte1]'));
    await after(() => pick(app.screen.foot[0].menu, 'Löschen').run!());
    expect(app.screen.foot.map((a) => a.label), ['Vorrat', '+']);
    expect(app.place.item, 'Vorrat');
    // Taken back and done again.
    await after(() => app.screen.act(W.undo).run!());
    expect(app.screen.foot.map((a) => a.label), ['Preise', 'Vorrat', '+']);
    await after(() => app.screen.act(W.redo).run!());
    expect(app.screen.foot.map((a) => a.label), ['Vorrat', '+']);
  });

  test('what changes how a workbook\'s data is built asks to go on without the workbook', () async {
    await open();
    expect(app.hasBook, isTrue);
    expect(app.screen.grid.cols.last.fresh, isTrue, reason: 'the column to be is offered with the workbook too');
    // Declined: nothing happens.
    host.yes = false;
    await after(() => app.screen.grid.cols.last.rename!('note'));
    expect(app.hasBook, isTrue);
    expect(app.screen.grid.names, ['item', 'qty', 'price', 'amount']);
    // Agreed: the workbook leaves, and the column is made.
    host.yes = true;
    await after(() => app.screen.grid.cols.last.rename!('note'));
    expect(app.hasBook, isFalse);
    expect(app.screen.grid.names, ['item', 'qty', 'price', 'amount', 'note']);
    expect(app.screen.grid.column('amount'), ['2,38', '4,76', '99', '9,52'], reason: 'it calculates as before');
    // A row is added with the workbook as without: that needs no leave.
    await after(() => app.screen.act(W.undo).run!());
    await after(() => app.screen.act(W.undo).run!());
    expect(app.hasBook, isTrue);
    await after(() => app.screen.grid.at(4, 'item').edit!('new'));
    expect((app.hasBook, app.screen.grid.count), (true, 5));
  });

  test('an analysis of a workbook\'s table stands beside the workbook: nothing asks, and it follows', () async {
    await open();
    final asked = host.asked.length;
    await after(() => app.screen.grid.ofColumn('item', 'Gruppieren nach item').run!());
    expect((host.asked.length, app.hasBook, app.place.item, app.table!['kind']), (asked, true, 'Sales_nach_item', 'derived'));
    expect(app.screen.grid.column('Summe von qty'), ['1', '2', '3', '4']);
    // A formula column of its own, by names, calculated at once; moved: nothing asks.
    await after(() => app.screen.grid.cols.last.rename!('doppelt = [@[Summe von qty]]*2'));
    expect(app.screen.grid.column('doppelt'), ['2', '4', '6', '8']);
    await after(() => app.screen.grid.at(0, 'doppelt').tap!());
    expect(app.screen.formula.value, '= [@[Summe von qty]]*2');
    await after(() => app.screen.grid.ofColumn('doppelt', W.left).run!());
    expect(app.screen.grid.names.indexOf('doppelt'), app.screen.grid.names.length - 2);
    expect((host.asked.length, app.hasBook), (asked, true));
    // A value of the workbook's table changes: the analysis follows.
    await after(() => app.go(Place(app.place.store, Level.data, 'Sales')));
    await after(() => app.screen.grid.at(0, 'qty').edit!('5'));
    await after(() => app.go(Place(app.place.store, Level.data, 'Sales_nach_item')));
    expect(app.screen.grid.column('Summe von qty'), ['5', '2', '3', '4']);
    expect(app.screen.grid.column('doppelt'), ['10', '4', '6', '8']);
    // A new table is the workbook's no more: that asks, before its name, and says what is true.
    host.yes = false;
    await after(() => app.screen.foot.last.run!());
    expect(host.asked.last, startsWith('Ab hier arbeiten Sie ohne model.xlsx weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe.'));
    expect(app.hasBook, isTrue);
    host.yes = true;
  });

  test('what a formula could go on with is proposed as it is typed', () async {
    await open();
    final suggest = app.screen.grid.suggest!;
    List<String> words(String text) => [...?suggest(text, text.length)?.words.map((w) => w.$1)];
    expect(words('= pr'), ['price', 'PRODUKT(']);
    expect(words('= qty*a'), ['amount', 'ABS(', 'ANZAHL(', 'ANZAHL2(', 'ABRUNDEN(', 'AUFRUNDEN(', 'ARBEITSTAG('], reason: 'the columns first, then Excel\'s functions by their German names');
    expect(words('= SUM(Sa'), ['Sales[']);
    expect(words('= SUM(Sales[a'), ['amount]']);
    expect(words('= [@q'), ['qty]']);
    expect(words('pl.col("q'), ['qty"']);
    expect(words('pl.c'), containsAll(['pl.col(', 'pl.coalesce(']));
    expect(words('pl.col("qty").cum_s'), ['.cum_sum(']);
    expect(words('pl.col("item").str.to_u'), ['.str.to_uppercase(']);
    expect(words('price'), isEmpty, reason: 'a value is no formula');
    expect(words('= "pr'), isEmpty, reason: 'nor is a text inside one');
    // A proposal taken stands in place of what was typed of it.
    final p = suggest('= qty*pr + 1', 8)!;
    expect(p.taken('= qty*pr + 1', 8, 0), ('= qty*price + 1', 11));
    // The line above the grid proposes the same.
    await after(() => app.screen.grid.at(0, 'amount').tap!());
    expect(app.screen.formula.suggest!('= RUN', 5)!.words.map((w) => w.$1), ['RUNDEN(']);
  });

  test('a table is made from another: grouped from the menu of a column, changed in the line above its grid, and it follows', () async {
    Future<void> table(String name, Map<String, String> columns, List<Json> rows) async {
      await app.backend.call('new_table', {'store': 'shop', 'name': name, 'columns': [for (final c in columns.entries) {'name': c.key, 'dtype': c.value}]});
      await app.backend.call('patch', {'store': 'shop', 'region': name, 'patch': {'delete': [0], 'insert': {'rows': rows}}});
    }

    await table('Orders', {'region': 'String', 'qty': 'Int64', 'price': 'Float64'}, [
      {'region': 'north', 'qty': 1, 'price': 2.0},
      {'region': 'south', 'qty': 2, 'price': 2.5},
      {'region': 'north', 'qty': 3, 'price': 2.0},
      {'region': 'west', 'qty': 4, 'price': 5.0},
    ]);
    await table('Regions', {'name': 'String', 'head': 'String'}, [
      {'name': 'north', 'head': 'Ann'},
      {'name': 'south', 'head': 'Bo'},
    ]);
    await after(() => app.go(const Place('shop', Level.data, 'Orders')));
    await after(() => app.screen.grid.cols.last.rename!('amount = qty*price'));
    Entry condition() => every(app.screen.main).whereType<Entry>().firstWhere((e) => e.hint.startsWith('Filter'));

    /// A place columns are put into: »Zeilen« (what the rows are grouped by), »Werte«.
    Parts well(String name) => every(app.screen.main).whereType<Parts>().firstWhere((p) => p.lay == Lay.well && (p.kids.first as Words).text == name);
    List<String> held(String name) => [for (final a in well(name).kids.whereType<Act>()) a.label];
    List<String> free() => [for (final a in every(app.screen.main).whereType<Act>()) if (a.drag != null) a.label];

    // Grouped from the menu of a column: a new table with the sums of the numbers of each
    // group. It is there at once, under a name of its own that its tab changes.
    await after(() => app.screen.grid.ofColumn('region', 'Gruppieren nach region').run!());
    expect(app.place.item, 'Orders_nach_region');
    await after(() => app.screen.foot.firstWhere((a) => a.on).rename!('Nach Region'));
    expect(app.place.item, 'Nach_Region');
    expect(app.table!['kind'], 'derived');
    final grid = app.screen.grid;
    // (Its values named as Excel names them.)
    expect(grid.names, ['region', 'Summe von qty', 'Summe von price', 'Summe von amount', 'Anzahl']);
    expect(grid.column('region'), ['north', 'south', 'west']);
    expect(grid.column('Summe von amount'), ['8', '5', '20']);
    expect(grid.column('Anzahl'), ['2', '1', '1']);
    expect(app.screen.words, contains('PivotTable aus'));
    expect(app.screen.foot.map((a) => '${a.label} ${a.note}'), contains('Nach_Region PivotTable'));
    // Its rows are what its source gives: none is typed in, none added.
    expect((grid.fresh, grid.at(0, 'Summe von amount').edit, grid.at(0, 'region').edit), (false, null, null));
    expect(app.screen.act('add.row').run, isNull, reason: 'in the ribbon, waiting');
    expect(grid.cols[1].tip, 'Summe von qty je Gruppe');

    // A value taken another way (and named so), named anew by its head, and one taken out.
    await after(() => pick(app.screen.grid.ofColumn('Summe von price', W.sumAs).menu, 'Mittelwert').run!());
    expect(app.screen.grid.column('Mittelwert von price'), ['2', '2,5', '5']);
    expect(pick(app.screen.grid.ofColumn('Mittelwert von price', W.sumAs).menu, 'Mittelwert').on, isTrue);
    await after(() => app.screen.grid.cols[3].rename!('umsatz'));
    await after(() => app.screen.grid.ofColumn('Summe von qty', W.outOfDerive).run!());
    expect(app.screen.grid.names, ['region', 'Mittelwert von price', 'umsatz', 'Anzahl']);
    expect(app.screen.grid.cols[0].rename, isNull, reason: 'a group has the name of its column in the source');
    // What it is made of stands above it, as Excel's field list: each field ticked that
    // is used (dragged, or pressed), the columns grouped by, the values taken.
    expect(held('Zeilen'), ['region ×']);
    expect(held('Werte'), ['Mittelwert von price ▾', 'umsatz: Summe von amount ▾', 'Anzahl ▾']);
    expect(free(), ['☑ region', '☐ qty', '☑ price', '☑ amount']);
    // A value more: its column dropped into »Werte«; taken another way from its menu there.
    await after(() => well('Werte').drop!('qty'));
    expect(app.screen.grid.column('Summe von qty'), ['4', '2', '4']);
    await after(() => pick(well('Werte').kids.whereType<Act>().last.menu, 'Maximum').run!());
    expect(app.screen.grid.column('Maximum von qty'), ['3', '2', '4']);
    expect(held('Werte').last, 'Maximum von qty ▾');
    await after(() => pick(well('Werte').kids.whereType<Act>().last.menu, 'Summe').run!());

    // A condition on the rows of the source, as a person writes it.
    await after(() => condition().done!('qty > 1 und region != west'));
    expect(app.screen.grid.column('region'), ['south', 'north']);
    expect(condition().value, 'qty > 1 und region != west');
    expect(dig(app.table, ['derived', 'filter']), '(pl.col("qty") > 1) & (pl.col("region") != "west")');
    await after(() => condition().done!('menge > 1'));
    expect(app.messages.last.text, contains('»menge > 1« ist keine Bedingung'));
    await after(() => condition().done!(''));
    expect(app.screen.grid.column('region'), ['north', 'south', 'west']);

    // Joined with another table, and grouped by a column of that too.
    await after(() => every(app.screen.main).whereType<Pick>().where((p) => p.hint == 'Tabelle …').last.pick('Regions'));
    expect(dig(app.table, ['derived', 'join']), {
      'table': 'Regions',
      'on': [
        ['region', 'name'],
      ],
    });
    await after(() => well('Zeilen').drop!('head'));
    expect(app.screen.grid.names, ['region', 'head', 'Mittelwert von price', 'umsatz', 'Anzahl', 'Summe von qty']);
    expect(app.screen.grid.column('head'), ['Ann', 'Bo', '']);

    // A calculated column of its own, over the rows of the table made.
    await after(() => app.screen.grid.cols.last.rename!('schnitt = umsatz/Anzahl'));
    expect(app.screen.grid.column('schnitt'), ['4', '5', '20']);
    // It follows its source.
    await after(() => app.go(const Place('shop', Level.data, 'Orders')));
    await after(() => app.screen.grid.at(0, 'qty').edit!('11'));
    await after(() => app.screen.grid.at(4, 'region').edit!('east'));
    await after(() => app.go(const Place('shop', Level.data, 'Nach_Region')));
    expect(app.screen.grid.column('region'), ['north', 'south', 'west', 'east']);
    expect(app.screen.grid.column('umsatz'), ['28', '5', '20', '0']);
    expect(app.screen.grid.column('schnitt'), ['14', '5', '20', '0']);

    // What it is made from stays while it is; the app says why.
    await after(() => pick(app.screen.foot.firstWhere((a) => a.label == 'Orders').menu, 'Löschen').run!());
    expect(app.messages.last.text, contains('Nach_Region is made from "Orders"'));
    // Not grouped any more, it is the rows of its source with what is joined to them.
    await after(() => app.go(const Place('shop', Level.data, 'Nach_Region')));
    await after(() => app.screen.grid.ofColumn('schnitt', 'Spalte löschen').run!());
    await after(() => app.screen.grid.ofColumn('head', 'Gruppierung aufheben').run!());
    await after(() => app.screen.grid.ofColumn('region', 'Gruppierung aufheben').run!());
    // Without a field in »Zeilen«, as in Excel: the values of all rows, in one.
    expect(app.screen.grid.names, ['Mittelwert von price', 'umsatz', 'Anzahl', 'Summe von qty']);
    expect(app.screen.grid.count, 1);
    expect(app.screen.grid.column('Anzahl'), ['5']);
    // Their fields ticked off: the rows of its source with what is joined to them.
    for (final f in ['price', 'amount', 'qty']) {
      await after(() => app.screen.act('field.$f').run!());
    }
    await after(() => pick(well('Werte').kids.whereType<Act>().single.menu, W.removeField).run!());
    expect(app.screen.grid.names, ['region', 'qty', 'price', 'amount', 'head']);
    expect(app.screen.grid.count, 5);
    expect(free(), ['☐ region', '☐ qty', '☐ price', '☐ amount', '☐ head']);
    expect(held('Zeilen') + held('Werte'), isEmpty);
    // A number ticked: its sum of all rows.
    await after(() => app.screen.act('field.qty').run!());
    expect(app.screen.grid.names, ['Summe von qty']);
    expect(app.screen.grid.count, 1);
    await after(() => app.screen.act('field.qty').run!());
    // A table made from one made from others, from the menu of its tab: a column pressed
    // is what it is grouped by, a number pressed then a value of the groups.
    await after(() => pick(app.screen.foot.firstWhere((a) => a.label == 'Nach_Region').menu, W.deriveFrom).run!());
    expect(app.place.item, 'Nach_Region_Auswertung');
    await after(() => every(app.screen.main).whereType<Act>().firstWhere((a) => a.drag == 'head').run!());
    expect(held('Zeilen'), ['head ×']);
    await after(() => well('Zeilen').kids.whereType<Act>().single.run!());
    expect(held('Zeilen'), isEmpty);
    expect(app.screen.grid.count, 5);
    await after(() => well('Zeilen').drop!('head'));
    expect(app.screen.grid.column('head'), ['Ann', 'Bo', '']);
    expect(app.screen.grid.names, ['head'], reason: 'nothing in »Werte« that is not asked for');
    await after(() => app.screen.act('field.qty').run!());
    expect(app.screen.grid.column('Summe von qty'), ['14', '2', '4']);
    // Taken back step by step.
    await after(() => app.screen.act(W.undo).run!());
    await after(() => app.screen.act(W.undo).run!());
    expect(app.screen.grid.count, 5);
  });

  test('help while working: pasted cells, commands by name, a formula tried as it is typed, what a column holds, the changes to look at', () async {
    // Cells copied out of Excel and pasted at the start are a table at once.
    final landing = app.screen.parts.whereType<Landing>().single;
    await after(() => landing.paste('region\tmenge\tpreis\nnord\t2\t1,5\nsüd\t3\t2,5\nnord\t5\t1,5\n'));
    expect((app.place.store, app.place.item), ('Eingefügt', 'Tabelle1'));
    expect(app.screen.grid.names, ['region', 'menge', 'preis']);
    expect(app.screen.grid.column('preis'), ['1,5', '2,5', '1,5']);

    // The field for commands: what fits the words typed is proposed, and done when taken.
    Entry field() => app.screen.head.whereType<Entry>().single;
    List<String> offered(String text) => [for (final w in field().suggest!(text, text.length)?.words ?? const <(String, String)>[]) w.$1];
    expect((field().go, field().key), (true, 'k'));
    expect(offered('sort menge').take(2), ['menge › ${W.sortUp}', 'menge › ${W.sortDown}']);
    await after(() => field().done!('menge › ${W.sortDown}'));
    expect(app.screen.grid.column('menge'), ['5', '3', '2']);
    expect(offered('sortiere menge'), contains('menge › Sortierung aufheben'));
    await after(() => field().done!('menge › Sortierung aufheben'));
    // Words that say it themselves: a filter, a search, a new column; Enter does the first.
    expect(offered('filter region = nord').first, 'Filtern: region = nord');
    await after(() => field().done!('filter region = nord'));
    expect(app.screen.grid.column('menge'), ['2', '5']);
    await after(() => field().done!('filter region enthält ü'));
    expect(app.screen.grid.column('region'), ['süd']);
    await after(() => app.screen.grid.cols[0].filter!.done!(''));
    await after(() => field().done!('betrag = menge*preis'));
    expect(app.screen.grid.column('betrag'), ['3', '7,5', '7,5']);
    expect(offered('formeln'), contains(W.formulas));
    expect(offered('csv'), [W.csvExcel, W.csv]);
    await after(() => field().done!('nichts davon'));
    expect(app.messages.last.text, contains('Dazu gibt es hier nichts'));

    // A formula being typed is tried: what it would give stands in its column and under
    // the line, before it is taken. What is wrong with it is said there.
    Future<void> tried() async {
      for (var k = 0; k < 100 && app.seen?.text != app.draft?.text; k++) {
        await Future<void>.delayed(const Duration(milliseconds: 30));
      }
    }

    await after(() => app.screen.grid.cols[app.screen.grid.col('betrag')].pick!());
    expect(app.screen.formula.value, '= menge*preis');
    // (The columns the formula names have their colours, here and at their heads.)
    expect([for (final c in app.screen.grid.cols) c.tint], [null, 0, 1, null, null]);
    app.screen.formula.typing!('= menge*', 8);
    await tried();
    expect(app.screen.words, contains('So nicht:'));
    // (Beside the field stands the first sentence of the reason; all of it on pointing at it.)
    final why = app.screen.parts.whereType<Words>().firstWhere((w) => w.text.startsWith('So nicht:'));
    expect((why.text.length <= 105, why.tip!.length >= why.text.length - 12), (true, true), reason: why.text);
    expect(app.screen.act(W.take).run, isNull);
    // A press on the head of a column writes the column where the cursor is.
    app.screen.grid.cols[app.screen.grid.col('preis')].pick!();
    expect((app.screen.formula.put!.text, app.screen.formula.put!.cursor), ('= menge*preis', 13));
    app.screen.formula.typing!('= menge*preis*2', 15);
    await tried();
    expect(app.screen.grid.column('betrag'), ['6', '15', '15']);
    expect(app.screen.grid.at(0, 'betrag').ground, Ground.preview);
    expect(app.screen.words, contains('6 · 15 · 15'));
    expect(dig(await app.backend.call('rows', {'store': 'Eingefügt', 'region': 'Tabelle1'}), ['rows', 0, 'betrag']), 3);
    // Let go, the column is as it was; taken, it is the column's formula.
    final before = app.screen.formula.put!.n;
    app.screen.act(W.discard).run!();
    expect((app.draft, app.screen.formula.put!.text, app.screen.formula.put!.n > before), (null, '= menge*preis', true));
    expect(app.screen.grid.column('betrag'), ['3', '7,5', '7,5']);
    app.screen.formula.typing!('= menge*preis*2', 15);
    await tried();
    await after(() => app.screen.act(W.take).run!());
    expect((app.draft, app.screen.formula.value), (null, '= menge*preis*2'));
    expect(app.screen.grid.column('betrag'), ['6', '15', '15']);
    expect(app.screen.grid.at(0, 'betrag').ground, Ground.calc);

    // Beside the data: what the picked column holds; a press on a value shows its rows.
    expect(app.screen.side, isEmpty);
    await after(() => app.screen.act(W.card).run!());
    await after(() => app.screen.grid.cols[0].pick!());
    Act value(String label) => app.screen.side.whereType<Act>().firstWhere((a) => a.label == label);
    expect(app.screen.side.whereType<Words>().map((w) => w.text), ['region', '3 Werte · 2 verschiedene']);
    expect((value('nord').note, value('nord').share, value('süd').share), ('2', 1.0, 0.5));
    await after(() => value('nord').run!());
    expect(app.screen.grid.column('menge'), ['2', '5']);
    expect((value('nord').on, value('süd').note), (true, '1'), reason: 'the values of the column stay to choose from');
    await after(() => app.screen.grid.cols[1].pick!());
    expect(app.screen.side.whereType<Words>().map((w) => w.text), contains('von 2 bis 5 · Mittel 3,5'));
    await after(() => app.screen.grid.cols[0].pick!());
    await after(() => value('nord').run!());
    expect(app.screen.grid.count, 3);
    await after(() => app.screen.act(W.card).run!());
    expect(app.screen.side, isEmpty);

    // The changes so far, beside the data: one is looked at (the table as it was after
    // it, what it changed marked), and the data goes back to that state.
    await after(() => app.screen.grid.at(0, 'menge').edit!('10'));
    await after(() => app.screen.grid.at(1, 'region').edit!('west'));
    await after(() => app.screen.act(W.history).run!());
    final steps = [for (final a in app.screen.side.whereType<Act>()) a.label];
    expect(steps.take(4), ['Stand von jetzt', 'Zeilen von Tabelle1', 'Zeilen von Tabelle1', 'Formel von Tabelle1[betrag]']);
    await after(() => app.screen.side.whereType<Act>().toList()[2].run!());
    expect(app.back, 2);
    expect(app.screen.words, contains('Stand nach: Zeilen von Tabelle1'));
    expect(app.screen.has('Tabelle1: 2 Zellen anders'), isTrue);
    final grid = app.screen.grid;
    expect((grid.at(0, 'menge').text, grid.at(0, 'menge').ground, grid.at(0, 'menge').tip), ('10', Ground.own, 'vorher: 2'));
    expect((grid.at(0, 'betrag').text, grid.at(0, 'betrag').tip), ('30', 'vorher: 6'));
    expect((grid.at(1, 'region').text, grid.at(1, 'region').ground, grid.at(0, 'menge').edit), ('süd', Ground.plain, null));
    expect(app.screen.foot, isEmpty);
    await after(() => app.screen.act(W.backHere).run!());
    expect(app.back, isNull);
    expect(app.screen.grid.column('region'), ['nord', 'süd', 'nord']);
    expect(app.screen.grid.column('menge'), ['10', '3', '5']);
    // What was taken back stands above the state of now, to do again.
    expect([for (final a in app.screen.side.whereType<Act>()) a.label].take(2), ['↷ Zeilen von Tabelle1', 'Stand von jetzt']);
    await after(() => app.screen.side.whereType<Act>().first.run!());
    expect(app.screen.grid.column('region'), ['nord', 'west', 'nord']);
    // A look at a step, and back to the data as it is.
    await after(() => app.screen.side.whereType<Act>().toList()[1].run!());
    expect(app.back, 1);
    expect(app.screen.act(W.backHere).run, isNull);
    await after(() => app.screen.act(W.now).run!());
    expect((app.back, app.screen.grid.at(1, 'region').edit != null), (null, true));
  });

  test('one sheet: the data is the app; formulas, workbook and program come when asked for and have a way back', () async {
    await open();
    expect(app.screen.head.whereType<Parts>(), isEmpty, reason: 'no levels to choose from: the head is one line');
    // Where one is stands in the ribbon as Excel has it: »Ansicht« › the data worked on,
    // or the workbook it came from.
    List<Part> of(String tab, String group) => app.screen.ribbon!.tabs.firstWhere((t) => t.name == tab).groups.firstWhere((g) => g.name == group).parts;
    List<(String, bool)> where() => [for (final a in of('Ansicht', 'Arbeitsmappenansichten').whereType<Act>()) if (a.id != 'database.map') (a.label, a.on)];
    expect(where(), [('Daten', true), ('Mappe', false)]);
    await after(() => app.screen.act(W.formulas).run!());
    expect((app.place.level, app.place.item), (Level.model, 'Sales'));
    expect(where(), [('Daten', false), ('Mappe', false)]);
    expect(app.screen.words, contains('Formeln im Überblick'));
    await after(() => app.screen.act(W.data).run!());
    expect((app.place.level, app.place.item), (Level.data, 'Sales'));
    // What is done with the file as a whole stands under »Datei«; calculating and the
    // program the formulas become under »Formeln«.
    expect([for (final a in app.fileActs) a.id], ['start', 'to.excel', 'detach']);
    await after(app.screen.ribbon!.tabs.first.open!);
    expect(app.screen.words, allOf(contains('Ihre Datenbank'), contains('Speichern unter'), contains('Versionsverlauf')));
    await after(() => app.screen.act('file.back').run!());
    expect([for (final g in app.screen.ribbon!.tabs.firstWhere((t) => t.name == 'Formeln').groups) g.name], ['Formelüberwachung', 'Berechnung', 'Programm']);
    expect([for (final a in of('Daten', 'Daten abrufen').whereType<Act>()) for (final m in a.menu) m.label], ['Daten aus model.xlsx übernehmen …']);
    expect(app.commands('mappe').first.$1, 'Mappe');
    await after(() => app.commands('mappe').first.$3());
    expect(app.place.level, Level.book);
    expect(where(), [('Daten', false), ('Mappe', true)]);
    expect(app.screen.words, contains('Excel-Mappe'), reason: 'the sheet says that it is the workbook');
    await after(() => app.screen.act(W.data).run!());
    expect(app.screen.grid.names, contains('amount'));
  });

  test('words and colours: one of a thing is said in the singular, and the colours have the contrast they need', () {
    expect([counted(1, 'Zeile', 'Zeilen'), counted(0, 'Zeile', 'Zeilen'), counted(4, 'Zeile', 'Zeilen')], ['1 Zeile', '0 Zeilen', '4 Zeilen']);
    // Contrast as WCAG counts it: 4.5 to 1 for text on its ground, 3 to 1 for the edge of a control.
    double light(String hex) {
      final c = [for (var i = 1; i < 7; i += 2) int.parse(hex.substring(i, i + 2), radix: 16) / 255].map((v) => v <= 0.03928 ? v / 12.92 : math.pow((v + 0.055) / 1.055, 2.4)).toList();
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }

    double contrast(String a, String b) => (math.max(light(a), light(b)) + 0.05) / (math.min(light(a), light(b)) + 0.05);
    for (final p in [palette.light, palette.dark]) {
      for (final (ink, ground, least) in palette.drawn) {
        expect(contrast(p[ink]!, p[ground]!), greaterThanOrEqualTo(least), reason: '$ink on $ground (${p == palette.light ? 'light' : 'dark'})');
      }
    }
  });

  test('conditions on rows are written in words or as an expression of Polars', () {
    const columns = ['menge', 'region', 'Preis je Stück'];
    expect(filterExpr('menge > 2', columns), 'pl.col("menge") > 2');
    expect(filterExpr('Menge >= 2,5 und region = nord', columns), '(pl.col("menge") >= 2.5) & (pl.col("region") == "nord")');
    expect(filterExpr('preis je stück <> 3 and region != "süd west"', columns), '(pl.col("Preis je Stück") != 3) & (pl.col("region") != "süd west")');
    expect(filterExpr('region = leer & menge != leer', columns), '(pl.col("region").is_null()) & (pl.col("menge").is_not_null())');
    expect(filterExpr('pl.col("menge").is_between(1, 3)', columns), 'pl.col("menge").is_between(1, 3)');
    expect(filterExpr('  ', columns), '');
    expect(() => filterExpr('umsatz > 2', columns), throwsFormatException);
    expect(() => filterExpr('menge', columns), throwsFormatException);
  });

  test('the program level makes the workbook a Python program and shows how far it is', () async {
    await open();
    await after(() => app.screen.act(W.program).run!());
    expect(app.place.item, isNull, reason: 'the program shows every table');
    expect(app.screen.words, contains('Die Formeln dieser Mappe als Programm zum Mitnehmen'));
    await after(() => app.screen.act(W.makeProgram).run!());
    expect(app.screen.words, contains('2 von 3 Formeln rechnen sofort (67 %); eine rechnet über die Excel-Mappe.'));
    expect(app.screen.words, isNot(contains('älter als die Daten')));
    // What those need who build on it (its folder, its files, its lines) comes when asked for.
    expect(app.screen.words, isNot(anyOf(contains('port/calc.py'), contains('Ordner: model-port'))));
    await after(() => app.screen.act(W.forDevelopers).run!());
    expect(app.screen.words, contains('Ordner: model-port · 2 lesbar geschrieben, 0 als Übersetzung des Rechenkerns.'));
    expect(app.screen.words, contains('port/calc.py'));
    // A column picked shows its lines of the program.
    await after(() => app.screen.act('amount').run!());
    final code = app.screen.parts.whereType<Words>().firstWhere((w) => w.tone == Tone.report).text;
    expect(code, allOf(contains('# Sales[amount]'), contains('pl.col("qty")')));
    // A table named anew since: the program speaks of what is no more, and says so;
    // written anew, it speaks of the tables as the data names them.
    await app.backend.call('rename', {'store': app.place.store, 'region': 'Sales', 'name': 'Verkauf'});
    await after(() => app.start());
    expect(app.screen.words, contains('Das Programm ist älter als die Daten: Es nennt Sales[amount], was es hier nicht mehr gibt.'));
    await after(() => app.screen.act(W.remake).run!());
    expect(app.screen.words, isNot(contains('älter als die Daten')));
    expect(app.screen.parts.whereType<Listing>().single.rows.map((r) => (r.cells.first as Words).text).toSet(), {'Verkauf', 'Model'});
    // Checked where the server has Python (xlcells-mcp); the program xl-mcp has none.
    if (app.screen.has(W.check)) {
      await after(() => app.screen.act(W.check).run!());
      expect(app.screen.words, contains('Letzte Prüfung gegen die Mappe: richtig 2, abweichend 0'));
    }
    // Made anew only when the person says so.
    await after(() => app.screen.act(W.remake).run!());
    expect(app.screen.words, contains('2 von 3 Formeln rechnen sofort'));
    // The program goes out as a zip from the files of the workspace.
    await after(() => app.screen.act(W.download).run!());
    expect(host.delivered.last['url'], endsWith('/model-port.zip'));
  });

  test('the start lists the workbooks; opening one shows its first table', () async {
    expect(app.screen.words, contains('Im Ordner'));
    expect(app.screen.words, contains('model.xlsx\nnoch nicht geöffnet'));
    expect(app.screen.words, isNot(contains('Parquet-Dateien')), reason: 'the start speaks of workbooks, not of files of ours');
    expect(app.screen.side, isEmpty);
    await open();
    expect(app.place, const Place('model.xlsx.store', Level.data, 'Sales'));
    // What became of the workbook stands above its data, in the words the formulas
    // use, until it is closed; it leads to the formula that needs the workbook.
    // First whether it calculates as Excel did; how far it runs without Excel in its tip.
    expect(app.screen.words, contains('Aus model.xlsx:\nAlle 4 berechneten Werte stimmen mit Excel überein.'));
    final agreement = every(app.screen.main).whereType<Words>().firstWhere((w) => w.text.startsWith('Alle 4'));
    expect(agreement.tip, startsWith('2 Tabellen. 2 von 3 Formeln rechnen sofort (67 %); eine rechnet über die Excel-Mappe.'));
    expect(app.screen.words, contains(W.saved));
    await after(() => app.screen.act(W.show).run!());
    expect((app.place.item, app.pickedName), ('Model', 'Today'));
    expect(app.messages.last.text, '»Today« rechnet über die Excel-Mappe: eine Funktion, die sich von selbst ändert (heute, jetzt, Zufall).');
    await after(() => app.screen.act('close').run!());
    expect(app.screen.words, isNot(contains('Aus model.xlsx:')));
    await after(() => app.screen.act('Sales').run!());
    // At the start the workbook is found again, with where it stands.
    await ofFile('start');
    expect(app.screen.words, allOf(contains('geöffnet'), isNot(contains('noch nicht geöffnet'))));
    expect(app.screen.has(W.reopen), isTrue);
    await after(() => app.screen.act('model.xlsx').run!());
    expect(app.place, const Place('model.xlsx.store', Level.data, 'Sales'));
    final grid = app.screen.grid;
    expect(grid.names, ['item', 'qty', 'price', 'amount']);
    expect(grid.cols[3].calc, isTrue);
    expect(grid.cols[3].tip, contains('RUNDEN([@qty]*[@price]'));
    expect(grid.column('amount'), ['2,38', '4,76', '99', '9,52']);
    expect(grid.foot.map((c) => c.text), ['', '10', '8', '115,66', '']);
    expect(app.screen.words, contains('4 Zeilen'));
    expect(app.screen.foot.map((a) => '${a.label} ${a.note}'), ['Sales Tabelle', 'Model Einzelwerte', '+ null'], reason: 'the tables are tabs at the foot, as Excel has its sheets');
  });

  test('a value typed into a row is calculated on, and taken back', () async {
    await open();
    final grid = app.screen.grid;
    // A calculated cell holds its formula: that is what is typed there, not a value.
    expect(grid.at(0, 'amount').raw, startsWith('= '));
    grid.at(0, 'amount').edit!('5');
    expect(app.messages.last.error, isTrue);
    expect(app.messages.last.text, contains('ist berechnet'));
    expect(grid.at(2, 'amount').ground, Ground.own, reason: 'a fixed value in a calculated column');
    expect(grid.at(2, 'amount').edit, isNotNull);
    await after(() => grid.at(0, 'qty').edit!('10'));
    expect(app.screen.grid.at(0, 'amount').text, '23,8');
    // As in Excel everything is calculated at once: what needs the workbook too.
    expect(app.screen.messages.last.text, startsWith('Mappe gerechnet'));
    expect(app.screen.words, isNot(contains('Mappe nicht aktuell')));
    // The single cells that read the table follow.
    await after(() => app.screen.act('Model').run!());
    expect(app.screen.grid.column('value'), ['0,19', '137,08', '']);
    expect(app.screen.grid.at(1, 'value').raw, startsWith('= '), reason: 'a calculated single value shows its formula to type in');
    await after(() => app.screen.act(W.undo).run!());
    expect(app.screen.messages.last.text, 'Zurückgenommen: Zeilen von Sales');
    expect(app.screen.grid.column('value'), ['0,19', '115,66', '']);
    expect(app.screen.act(W.undo).tip, startsWith('Zurücknehmen: Mappe rechnen'), reason: 'what is left is the run that opened the store');
  });

  test('a workbook that takes long calculates when asked: until then its values are marked as of before', () async {
    await open();
    App.slowBook = -1;
    addTearDown(() => App.slowBook = 2500);
    await after(() => app.screen.grid.at(0, 'qty').edit!('10'));
    expect(app.screen.messages.last.text, startsWith('Diese Mappe braucht zum Rechnen länger'));
    await after(() => app.screen.grid.at(1, 'qty').edit!('3'));
    expect(app.screen.messages.last.text, 'Neu berechnet: 2 Spalten und Zellen. Eine braucht die Mappe (Formeln › Neu berechnen).');
    expect(app.screen.words, contains('Mappe nicht aktuell'));
    await after(() => app.screen.act('Model').run!());
    final behind = app.screen.grid.at(2, 'value');
    expect(behind.ground, Ground.stale);
    expect(behind.tip, startsWith('Noch der Wert vor der Änderung'));
    expect(app.screen.grid.at(1, 'value').ground, Ground.calc);
    await after(() => app.screen.act(W.run).run!());
    expect(app.screen.grid.at(2, 'value').ground, Ground.kept);
    expect(app.screen.words, isNot(contains('Mappe nicht aktuell')));
  });

  test('filtered and sorted as in Excel: values ticked, a number above, a period, each filter a mark to take away', () async {
    await open();
    DataGrid grid() => app.screen.grid;
    expect(app.screen.words, contains('4 Zeilen'));
    // Two values ticked beside the data, from the menu of the column.
    await after(() => grid().ofColumn('item', W.filterValues).run!());
    expect(app.beside, 'card');
    await after(() => app.screen.act('item0').run!());
    await after(() => app.screen.act('item2').run!());
    expect(grid().column('item'), ['item0', 'item2']);
    expect(app.screen.words, contains('2 von 4 Zeilen'));
    expect(app.screen.has('item: = item0; item2 ×'), isTrue);
    // A number above: both hold.
    host.answers.add('1');
    await after(() => grid().ofColumn('qty', W.greaterThan).run!());
    expect(grid().column('item'), ['item2']);
    expect(app.screen.words, contains('1 von 4 Zeilen'));
    // Sorted, and a mark taken away: the other filter stays.
    await after(() => app.screen.act('item: = item0; item2 ×').run!());
    await after(() => grid().ofColumn('qty', W.sortDown).run!());
    expect(grid().column('qty'), ['4', '3', '2']);
    expect(app.screen.words, contains('3 von 4 Zeilen'));
    // Between two numbers; taken away from the menu of the column.
    host.answers.add('2 und 3');
    await after(() => grid().ofColumn('qty', W.between).run!());
    expect(grid().column('qty'), ['3', '2']);
    await after(() => grid().ofColumn('qty', W.unfilter).run!());
    expect(app.screen.words, contains('4 Zeilen'));
    // Periods of dates and values of a list, as the server is given them.
    expect(filtersOf('d', 'dieser Monat', DateTime(2026, 12, 6)), [
      {'column': 'd', 'op': '>=', 'value': '2026-12-01'},
      {'column': 'd', 'op': '<', 'value': '2027-01-01'},
    ]);
    expect(filterOf('n', '= 1.000; 2,5; leer'), {'column': 'n', 'op': 'in', 'value': ['1000', '2.5', null]});
  });

  test('suggestions above a table make an analysis with its chart, which stays; one pressed away is gone', () async {
    await app.backend.call('new_table', {'store': 'Plan', 'name': 'Umsatz', 'text': 'region\tamount\tdate\nNord\t10\t2026-01-05\nSüd\t20\t2026-01-20\nNord\t5\t2026-02-03\nOst\t7\t2026-02-10\n'});
    await after(() => app.go(const Place('Plan', Level.data, 'Umsatz')));
    List<String> suggested() => [
      for (final a in app.screen.parts.whereType<Act>())
        if ('${a.id}'.startsWith('suggest.') && !'${a.id}'.endsWith('.no')) a.label,
    ];
    expect(suggested(), ['Summe von amount je region', 'Datum erkannt: je Monat auswerten', 'Anzahl je region']);
    expect(app.press('suggest.sum'), isTrue);
    await app.settled;
    expect(app.place.item, 'amount_je_region');
    var chart = app.screen.parts.whereType<Chart>().single;
    expect((chart.kind, chart.title), (ChartKind.bar, 'Summe von amount je region'));
    expect([for (final p in chart.points) '${p.$1} ${p.$3}'], ['Süd 20', 'Nord 15', 'Ost 7']);
    // By month: a line, its points the months.
    await after(() => app.go(const Place('Plan', Level.data, 'Umsatz')));
    expect(suggested(), isNot(contains('Summe von amount je region')), reason: 'made already');
    expect(app.press('suggest.month'), isTrue);
    await app.settled;
    chart = app.screen.parts.whereType<Chart>().single;
    expect(chart.kind, ChartKind.line);
    expect([for (final p in chart.points) '${p.$1} ${p.$3}'], ['01.2026 30', '02.2026 12']);
    // Drawn another way from its menu; the chart is part of how the analysis is made, so a
    // new start of the app shows it.
    expect(app.press('chart.spread'), isTrue);
    await app.settled;
    expect(app.screen.parts.whereType<Chart>().single.kind, ChartKind.spread);
    expect(app.press('chart.bar'), isTrue);
    await app.settled;
    final again = App(HttpBackend(server.base), host)..go(const Place('Plan', Level.data, 'amount_je_Monat'));
    await again.settled;
    expect(again.screen.parts.whereType<Chart>().single.kind, ChartKind.bar);
    expect(app.press('chart.none'), isTrue);
    await app.settled;
    expect(app.screen.parts.whereType<Chart>(), isEmpty);
    // Pressed away: not suggested again.
    await after(() => app.go(const Place('Plan', Level.data, 'Umsatz')));
    expect(app.press('suggest.count.no'), isTrue);
    expect(suggested(), isEmpty, reason: 'one made, one made, one pressed away');
  });

  test('a pivot table of a table opens as an analysis with the same sums', () async {
    File('$root/tests/m365/pivot.xlsx').copySync('${server.workspace.path}/pivot.xlsx');
    final store = (await app.backend.call('open', {'file': 'pivot.xlsx'}))['store'] as String;
    await app.backend.call('run', {'store': store});
    await after(() => app.go(Place(store, Level.data, 'Umsatz')));
    expect(app.screen.words, contains('Die Mappe enthält 1 Pivot-Tabelle'));
    expect(app.press('pivot.Umsatz je Region'), isTrue);
    await app.settled;
    expect(app.place.item, 'Umsatz_je_Region');
    expect(app.screen.grid.column('region'), ['Nord', 'Ost', 'Süd']);
    expect(app.screen.grid.column('Summe von amount'), ['15', '7', '23']);
  });

  test('numbers as the workbook formats them, single values each as its cell; kept when the data goes on alone, and given there', () async {
    File('$root/app/core/test/data/formats.xlsx').copySync('${server.workspace.path}/formats.xlsx');
    final store = (await app.backend.call('open', {'file': 'formats.xlsx'}))['store'] as String;
    await app.backend.call('run', {'store': store});
    await after(() => app.go(Place(store, Level.data, 'Sales')));
    expect(app.screen.grid.column('price'), ['19,90 €', '5,50 €', '1.250,00 €']);
    expect(app.screen.grid.column('share'), ['13,2 %', '25,0 %', '61,8 %']);
    expect(app.screen.grid.column('qty'), ['1.234', '20', '99']);
    expect(app.screen.grid.column('total').first, '24.556,60 €');
    expect(app.screen.grid.column('due').first, '31.01.2026');
    await after(() => app.go(Place(store, Level.data, 'Model')));
    expect(app.screen.grid.column('value'), ['19 %', '1.234,50 €', '31.01.2026'], reason: 'each single value as its cell is formatted');
    // The data goes on alone: the formats stay, through a new name and another place.
    await after(() => app.go(Place(store, Level.data, 'Sales')));
    expect(app.press('detach'), isTrue);
    await app.settled;
    expect(app.hasBook, isFalse);
    host.answers.add('preis');
    await after(() => app.screen.grid.ofColumn('price', 'Umbenennen').run!());
    await after(() => app.screen.grid.ofColumn('preis', W.left).run!());
    expect(app.screen.grid.column('preis'), ['19,90 €', '5,50 €', '1.250,00 €']);
    // And given here, from the menu of a column.
    await after(() => pick(app.screen.grid.ofColumn('qty', W.format).menu, 'Euro: 1.234,50 €').run!());
    expect(app.screen.grid.column('qty').first, '1.234,00 €');
    expect(list(app.table!['columns']).firstWhere((c) => c['name'] == 'qty')['format'], '#,##0.00 "€"');
    await after(() => pick(app.screen.grid.ofColumn('qty', W.format).menu, 'Standard').run!());
    expect(app.screen.grid.column('qty').first, '1.234');
  });

  test('rows are filtered, sorted, searched, added and deleted', () async {
    await open();
    await after(() => app.screen.grid.cols[1].filter!.done!('>= 3'));
    expect(app.screen.grid.column('item'), ['item2', 'item3']);
    expect(app.screen.words, contains('2 von 4 Zeilen'));
    expect(app.screen.grid.foot[1].text, '7');
    await after(() => app.screen.grid.cols[1].sort(false));
    await after(() => app.screen.grid.cols[1].sort(false));
    expect(app.screen.grid.cols[1].mark, ' ▼');
    expect(app.screen.grid.column('item'), ['item3', 'item2']);
    expect(app.screen.grid.head(0).label, '4', reason: 'rows keep their number in the table');
    // A view of this is kept by name and comes back.
    host.answers.add('viel');
    await after(() => app.screen.act(W.saveView).run!());
    await after(() => app.screen.grid.cols[1].filter!.done!(''));
    expect(app.screen.grid.count, 4);
    await after(() => app.screen.act('viel').run!());
    expect(app.screen.grid.column('item'), ['item3', 'item2']);
    await after(() => app.screen.grid.cols[1].filter!.done!(''));
    await after(() => app.screen.grid.cols[1].sort(false));
    // Search.
    final search = app.screen.parts.whereType<Entry>().firstWhere((e) => e.hint == 'Suchen …');
    await after(() => search.done!('item1'));
    expect(app.screen.grid.column('item'), ['item1']);
    await after(() => app.screen.parts.whereType<Entry>().firstWhere((e) => e.hint == 'Suchen …').done!(''));
    // A row more, with values typed in; then a row less.
    await after(() => app.screen.act(W.addRow).run!());
    expect(app.screen.grid.count, 5);
    await after(() => app.screen.grid.at(4, 'qty').edit!('2'));
    await after(() => app.screen.grid.at(4, 'price').edit!('5'));
    expect(app.screen.grid.at(4, 'amount').text, '11,9');
    expect(app.screen.act('rows.drop').run, isNull, reason: 'no row picked');
    await after(() => app.screen.grid.head(1).pick!());
    expect(app.screen.grid.head(1).picked, isTrue);
    await after(() => app.screen.act(W.dropRows(1)).run!());
    expect(app.screen.grid.column('item'), ['item0', 'item2', 'item3', '']);
  });

  test('the logic of a column is shown and changed in the formula line', () async {
    await open();
    expect(app.screen.words, contains('Eine Spalte oder Zelle anklicken'));
    await after(() => app.screen.grid.at(0, 'amount').tap!());
    expect(app.screen.formula.value, '= RUNDEN([@qty]*[@price]*(1+Tax_rate);2)', reason: 'as Excel in German writes it');
    expect(app.screen.words, contains(W.runsHere));
    // Asked for, the formula stands below as Polars writes it (as the program has it).
    expect(app.screen.parts.whereType<Words>().where((w) => w.tone == Tone.report), isEmpty);
    await after(() => app.screen.act(W.asPolars).run!());
    expect(app.screen.parts.whereType<Words>().singleWhere((w) => w.tone == Tone.report).text, allOf(contains('# Sales[amount]'), contains('pl.col("qty") * pl.col("price")')));
    await after(() => app.screen.act(W.asPolars).run!());
    await after(() => app.screen.formula.done!('= [@qty]*[@price]'));
    expect(app.screen.messages.last.text, startsWith('Mappe gerechnet'));
    expect(app.screen.grid.column('amount'), ['2', '4', '99', '8']);
    expect(app.screen.formula.value, '= [@qty]*[@price]');
    // A formula that is none is refused, and nothing changes.
    // A formula that is none is not taken: it stays in the line with what is wrong
    // with it, to be put right, and nothing changes.
    await after(() => app.screen.formula.done!('= [@nothing]+'));
    expect(app.screen.formula.value, '= [@nothing]+');
    expect(app.screen.words, contains('Nicht übernommen: '));
    expect(app.screen.grid.column('amount'), ['2', '4', '99', '8']);
    await after(() => app.screen.formula.done!('= [@qty]*[@price]*2'));
    expect(app.screen.words, isNot(contains('Nicht übernommen')));
    expect(app.screen.grid.column('amount'), ['4', '8', '99', '16']);
  });

  test('the model level says how far the workbook is moved and renames', () async {
    await open();
    await after(() => app.screen.act(W.formulas).run!());
    expect(app.place.level, Level.model);
    expect(app.screen.words, contains('2 von 3 Formeln rechnen sofort (67 %); eine rechnet über die Excel-Mappe: 1 × eine Funktion, die sich von selbst ändert (heute, jetzt, Zufall).'));
    final listings = app.screen.parts.whereType<Listing>().toList();
    expect(listings.first.rows.map((r) => (r.cells.first as Act).label), ['Sales', 'Model']);
    expect(listings.last.rows.map((r) => every(r.cells).whereType<Words>().first.text), ['item', 'qty', 'price', 'amount']);
    await after(() => app.screen.act(W.checkData).run!());
    expect(app.report, contains('agree'));
    expect(app.screen.words, contains(app.report));
    host.answers.add('Verkauf');
    await after(() => app.screen.act(W.renameItem).run!());
    expect(app.place, const Place('model.xlsx.store', Level.model, 'Verkauf'));
    expect(app.screen.foot.map((a) => a.label), ['Verkauf', 'Model', '+']);
    // The logic of the cells that read the table names it anew.
    await after(() => app.screen.act('Model').run!());
    expect(app.screen.parts.whereType<Entry>().map((e) => e.value), contains('= SUMME(Verkauf[amount])'));
  });

  test('the workbook level shows the sheet and takes a cell', () async {
    await open();
    await after(() => app.screen.act(W.book).run!());
    expect(app.place, const Place('model.xlsx.store', Level.book, 'Sales'));
    final sheet = app.screen.sheet;
    expect(sheet.cell(0, 3)!.text, 'amount');
    expect(sheet.cell(1, 3)!.calc, isTrue);
    expect(sheet.cell(0, 0)!.edges, 'tl');
    expect(sheet.cell(4, 3)!.edges, 'br');
    expect(sheet.cell(0, 0)!.region, Tone.table);
    expect(sheet.cell(6, 0)!.region, isNull);
    await after(() => sheet.cell(1, 1)!.tap!());
    expect(app.screen.sheet.cell(1, 1)!.picked, isTrue);
    expect(app.screen.words, contains('B2'));
    await after(() => app.screen.formula.done!('7'));
    expect(app.screen.sheet.cell(1, 3)!.text, '16,66', reason: 'the sheet as the workbook formats it (stage 17)');
    await after(() => app.screen.sheet.cell(1, 3)!.tap!());
    expect(app.screen.formula.value, startsWith('=RUNDEN('), reason: 'as Excel in German writes it');
    // A formula typed in German into a cell is the workbook's, and read in German again.
    await after(() => app.screen.sheet.cell(1, 6)!.tap!());
    await after(() => app.screen.formula.done!('=RUNDEN(D2*0,5;1)'));
    expect(app.screen.sheet.cell(1, 6)!.text, '8,3');
    await after(() => app.screen.sheet.cell(1, 6)!.tap!());
    expect(app.screen.formula.value, '=RUNDEN(D2*0,5;1)');
  });

  test('a number of the workbook is typed over in the form it is shown in', () async {
    await open();
    await after(() => app.go(Place(app.place.store, Level.book)));
    final (r, c) = [for (var r = 0; r < 12; r++) for (var c = 0; c < 8; c++) (r, c)].firstWhere((x) => app.screen.sheet.cell(x.$1, x.$2)?.calc == false && RegExp(r'^\d').hasMatch(app.screen.sheet.cell(x.$1, x.$2)!.text));
    await after(() => app.screen.sheet.cell(r, c)!.tap!());
    await after(() => app.screen.formula.done!('1.234,5'));
    expect(numberOf(app.screen.sheet.cell(r, c)!.text), closeTo(1234.5, 0.5));
    expect(app.screen.formula.value, '1.234,5');
    await after(() => app.screen.formula.done!('13%'));
    expect(app.screen.formula.value, '0,13');
  });

  test('the workbook goes back to Excel with the data of now', () async {
    await open();
    await after(() => app.screen.grid.at(0, 'qty').edit!('10'));
    // Saved as an Excel file under a name of its own (the one proposed: never the original).
    final original = File('${server.workspace.path}/model.xlsx').readAsBytesSync();
    host.answers.add('model.xlsx');
    await ofFile('to.excel');
    expect(host.delivered, isEmpty);
    expect(app.messages.last.text, startsWith('Die Datei model.xlsx bleibt, wie sie war'));
    host.answers.add('model (bearbeitet).xlsx');
    await ofFile('to.excel');
    expect(host.delivered.single['file'], 'model (bearbeitet).xlsx');
    expect(host.delivered.single['run'], isNull, reason: 'the workbook calculated along with the change');
    expect(File('${server.workspace.path}/model (bearbeitet).xlsx').existsSync(), isTrue);
    expect(File('${server.workspace.path}/model.xlsx').readAsBytesSync(), original, reason: 'the original stays as it was');
    // The file written stands in the head until the next change.
    expect(app.screen.has('model (bearbeitet).xlsx'), isTrue);
    expect(app.press('to.excel'), isTrue, reason: 'Strg/⌘ S does the same');
    host.answers.add(null);
    await app.settled;
    expect(app.screen.words, isNot(contains('Mappe nicht aktuell')));
    await after(() => app.screen.act(W.csv).run!());
    expect(File('${server.workspace.path}/${host.delivered.last['file']}').readAsStringSync(), startsWith('item,qty,price,amount\nitem0,10,2,23.8\n'));
    // As Excel in German opens it; the whole table as Excel pastes it; this table alone.
    await after(() => app.screen.act(W.csvExcel).run!());
    final excelCsv = File('${server.workspace.path}/${host.delivered.last['file']}');
    expect(excelCsv.readAsBytesSync().take(3), [0xEF, 0xBB, 0xBF], reason: 'a mark in front that says UTF-8');
    expect(excelCsv.readAsStringSync(), startsWith('item;qty;price;amount\r\nitem0;10;2;23,8\r\n'));
    await after(() => app.screen.act(W.copyTable).run!());
    expect(host.copied.single.split('\n').take(2), ['item\tqty\tprice\tamount', 'item0\t10\t2\t23,8']);
    expect(app.messages.last.text, startsWith('4 Zeilen kopiert'));
    await after(() => app.screen.act(W.tableToExcel).run!());
    expect(host.delivered.last['file'], 'model.Sales.xlsx');
    expect(app.messages.last.text, contains('Als Werte statt als Formel: Sales[amount] (Zeilen mit eigener Formel)'));
  });

  test('the data of a new file built alike is taken, after saying what that does; what was done here stays', () async {
    await open();
    // A file built like the workbook, with other numbers: next month's.
    await after(() => app.screen.grid.at(0, 'qty').edit!('10'));
    host.answers.add('model.new.xlsx');
    await ofFile('to.excel');
    await after(() => app.screen.act(W.undo).run!());
    expect(app.screen.grid.column('qty').first, '1');
    // Taken in on a page of its own: what it would do, by table, and then done.
    await after(() => app.screen.act(W.takeFrom('model.new.xlsx')).run!());
    List<String> row() => app.screen.main.whereType<Listing>().single.rows.first.cells.whereType<Words>().map((w) => w.text).toList();
    expect(row().take(3), ['Sales', '4', '4']);
    expect(app.screen.parts.whereType<DataGrid>(), isEmpty, reason: 'the page, not the grid');
    // Added below instead: 8 rows; matched by a key: 4 changed, none new.
    await after(() => app.screen.act(W.appendBelow).run!());
    expect(row().take(4), ['Sales', '4', '8', '4']);
    await after(() => app.screen.act(W.matchRows).run!());
    expect(row().take(6), ['Sales', '4', '4', '0', '1', '3']);
    await after(() => app.screen.act(W.replaceAll).run!());
    await after(() => app.screen.act(W.takeIn).run!());
    expect(app.messages.last.text, 'Daten aus model.new.xlsx übernommen. Sales: 4 → 4 Zeilen.');
    expect((app.screen.grid.column('qty').first, app.screen.grid.column('amount').first), ('10', '23,8'));
    await after(() => app.screen.act(W.history).run!());
    expect(app.screen.side.whereType<Act>().toList()[1].label, 'Daten aus model.new.xlsx');
    // Not taken, when the person cancels.
    await after(() => app.screen.act(W.undo).run!());
    await after(() => app.screen.act(W.takeFrom('model.new.xlsx')).run!());
    await after(() => app.screen.act(W.cancel).run!());
    expect(app.screen.grid.column('qty').first, '1');

    // A file that is not built alike is refused in plain words. And the start offers it
    // for the file the data is from.
    File('${server.workspace.path}/other.csv').writeAsStringSync('item;qty\na;1\n');
    await ofFile('start');
    await after(() => app.screen.act('model.xlsx').run!());
    await after(() => app.screen.act(W.takeFrom('other.csv')).run!());
    expect(app.screen.words, contains('other.csv ist nicht gebaut wie die Daten hier: für »Sales« fehlt ihr die Spalte »price«. Nichts wurde geändert.'));
    expect(app.screen.act(W.takeIn).run, isNull);
    await after(() => app.screen.act(W.cancel).run!());
    await ofFile('start');
    File('${server.workspace.path}/model.new.xlsx').copySync('${server.workspace.path}/model.xlsx');
    await after(() => app.screen.act(W.refresh).run!());
    await after(() => app.screen.act(W.takeIn).run!());
    expect((app.place.store, app.screen.grid.column('qty').first), ('model.xlsx.store', '10'));
  });

  test('a newer file and data written from outside are said above the data, and taken or taken back', () async {
    await open();
    await after(() => app.screen.grid.at(0, 'qty').edit!('5'));
    // The file the data came from is written anew.
    final file = File('${server.workspace.path}/model.xlsx');
    file.writeAsBytesSync([...file.readAsBytesSync()]);
    file.setLastModifiedSync(DateTime.now().add(const Duration(minutes: 1)));
    await app.look();
    expect(app.screen.words, contains('model.xlsx wurde geändert'));
    expect(app.screen.has('refresh.newer'), isTrue);
    // A table's file written anew by another program: kept or taken back.
    final parquet = File('${server.workspace.path}/model.xlsx.store/data/Sales.parquet');
    final mine = parquet.readAsBytesSync();
    await after(() => app.screen.grid.at(0, 'qty').edit!('6'));
    final theirs = parquet.readAsBytesSync();
    File('${parquet.path}.x').writeAsBytesSync(mine);
    File('${parquet.path}.x').renameSync(parquet.path);
    expect(theirs, isNot(mine));
    await app.look();
    expect(app.screen.words, contains('Außerhalb der App geändert: »Sales«'));
    await after(() => app.screen.act(W.discardOutside).run!());
    expect(app.screen.grid.column('qty').first, '6');
    expect(app.screen.words, isNot(contains('Außerhalb der App')));
  });

  test('a formula whose plan did not hold says so at its column, also when the data is read anew', () async {
    await app.backend.call('new_table', {'store': 'Laden', 'name': 'Verkauf', 'text': 'item\tn\na\t1\nb\t2\n'});
    await app.backend.call('new_table', {'store': 'Laden', 'name': 'Artikel', 'text': 'item\na*\nb\n'});
    await app.backend.call('add_column', {'store': 'Laden', 'region': 'Artikel', 'name': 'summe', 'logic': 'SUMIF(Verkauf[item], item, Verkauf[n])'});
    await after(() => app.go(const Place('Laden', Level.data, 'Artikel')));
    // (Only the row with the wildcard is left as it was; the other is calculated.)
    final col = app.screen.grid.cols.firstWhere((c) => c.name == 'summe');
    expect(col.tip, contains('1 Zeile nicht berechnet: ein Suchkriterium mit Platzhalter'));
    expect(app.screen.grid.column('summe').last, '2');
    await after(() => app.screen.grid.at(1, 'summe').tap!());
    expect(app.screen.parts.whereType<Words>().firstWhere((w) => w.text == '1 Zeile nicht berechnet').tip, contains('Suchkriterium mit Platzhalter'));
  });

  test('every refusal the server has an id for has words of the app, with its arguments', () async {
    final codes = list((await app.backend.call('codes'))['codes']);
    expect(codes, isNotEmpty);
    for (final c in codes) {
      final id = c['id'] as String, args = [for (final a in c['args'] as List) '$a'];
      expect(W.refusals.containsKey(id), isTrue, reason: 'no words for the refusal $id');
      final said = W.refusals[id]!([for (final a in args) '<$a>']);
      expect(W.technical.hasMatch(said) || said.contains(W.technicalNote), isFalse, reason: said);
      expect(plainly('$id(${[for (final a in args) '<$a>'].join('|')}): the English words'), said, reason: 'taken apart by its id');
    }
    // As a server says it: an id with arguments, and the English after it.
    expect(plainly('no_column(Sales|qty): "Sales" has no column "qty"'), '»Sales« hat keine Spalte »qty«.');
    expect(plainly('ValueError: held(Anna|3): held by Anna for 3 s: try again in a moment'), startsWith('Nicht geändert: Anna arbeitet gerade'));
    // What has no words yet is said as it is, marked.
    expect(plainly('the frobnicator is not ready for this'), '${W.technicalNote} the frobnicator is not ready for this');
  });

  test('what the app says to a person of Excel has no word of the technique beneath (T8)', () async {
    final said = <String>{};
    void collect(Part p) {
      switch (p) {
        case Parts(:final kids):
          kids.forEach(collect);
        case Words(:final text):
          said.add(text);
        case Act(:final label, :final id, :final menu):
          if (!W.deeper.contains(id)) said.add(label);
          menu.forEach(collect);
        case Entry(:final hint):
          said.add(hint);
        case Listing(:final head, :final rows):
          said.addAll(head);
          for (final r in rows) {
            r.cells.forEach(collect);
          }
        case DataGrid(:final cols):
          for (final c in cols) {
            said.add(c.type);
            if (c.label != null) said.add(c.label!);
          }
        case Pick(:final options):
          said.addAll(options.map((o) => o.$2));
        default:
      }
    }

    void look() {
      final s = app.screen;
      [...s.head, ...s.side, ...s.main, ...s.foot].forEach(collect);
      said.addAll(app.messages.map((m) => m.text));
    }

    look();
    await open();
    look();
    for (final t in list(app.info!['tables'])) {
      await after(() => app.go(Place(app.place.store, Level.data, t['name'] as String)));
      look();
      // Each calculated column picked: the line of its formula says how it is calculated.
      final grid = app.screen.main.whereType<DataGrid>().firstOrNull;
      for (final (k, c) in (grid?.cols ?? const <Col>[]).indexed) {
        if (!c.calc || grid!.rows == 0) continue;
        app.screen.grid.cell(0, k).tap?.call();
        await app.settled;
        look();
      }
    }
    await after(() => app.go(Place(app.place.store, Level.book)));
    look();
    final technical = [for (final t in said) if (W.technical.hasMatch(t) || t.startsWith(W.technicalNote)) t];
    expect(technical, isEmpty, reason: 'words of the technique on the screens of a person of Excel');
  });

  test('a workbook is added, and stores are gone between by name', () async {
    host.file = ('second.xlsx', File('${server.workspace.path}/model.xlsx').readAsBytesSync());
    await after(() => app.screen.act(W.addBook).run!());
    expect(app.place.store, 'second.xlsx.store');
    await ofFile('start');
    expect(app.screen.words, contains('Im Ordner'));
    await open();
    final pick = app.screen.head.whereType<Pick>().single;
    expect(pick.options.map((o) => o.$2), ['model.xlsx', 'second.xlsx']);
    expect(pick.value, 'model.xlsx.store');
    await after(() => pick.pick('second.xlsx.store'));
    expect(app.place, const Place('second.xlsx.store', Level.data, 'Sales'));
  });

  test('the way to a database (U2): from the start in three steps, each a press on what the screen says, six at most', () async {
    var presses = 0;
    Future<void> press(String id) async {
      presses++;
      final a = app.screen.act(id);
      expect(a.run, isNotNull, reason: '$id can be pressed');
      await after(a.run!);
    }

    // The start says the way, in three steps.
    expect(app.screen.words, allOf(contains('In drei Schritten zur Datenbank'), contains('① Mappe öffnen'), contains('② Tabellen bestätigen'), contains('③ Auswerten')));
    await press('open');
    // A line above the data says where one is on the way, and what is next.
    expect(app.screen.words, contains('① Mappe geöffnet ✓'));
    expect(app.screen.act('step.pivot').run, isNull, reason: 'the tables are taken first');
    await press('step.confirm');
    // »Datei« shows the tables found: the database to be.
    expect(app.filePage, isTrue);
    expect(app.screen.words, allOf(contains('Ihre Datenbank'), contains('2 Tabellen')));
    final listed = app.screen.main.expand((p) => every([p])).whereType<Listing>().first;
    expect([for (final r in listed.rows) (r.cells.first as Act).label], ['Sales', 'Model']);
    expect((listed.rows.first.cells[2] as Words).text, '4', reason: 'how many rows it has');
    expect(app.screen.words, contains('Schritt ② von 3: Stimmen diese Tabellen?'));
    await press('confirm.all');
    expect((app.filePage, app.place.item), (false, 'Sales'));
    expect(app.screen.words, contains('② Tabellen übernommen ✓'));
    await press('step.pivot');
    expect(app.tables.where((t) => t['derived'] != null).map((t) => t['name']), ['Sales_Auswertung']);
    expect(app.place.item, 'Sales_Auswertung');
    expect(app.screen.words, isNot(contains('In drei Schritten')), reason: 'the way is gone, once gone');
    expect(presses, lessThanOrEqualTo(6));
  });

  test('»Tabelle erstellen« as in Excel: where the data are, with a header or not, a name; the rest is found anew, and it is undone', () async {
    await open();
    final ref = '${app.table!['ref']}';
    expect(app.table!['sheet'], 'Sales');
    // Einfügen › Tabelle (Strg+T, as its tip says) asks where the data are: the table
    // shown, to begin with.
    expect(app.screen.act('insert.table').tip, endsWith('(Strg+T)'));
    await after(() => expect(app.key('t', ctrl: true), isTrue));
    expect(app.screen.words, contains('Wo sind die Daten für die Tabelle?'));
    final fields = every(app.screen.main).whereType<Entry>().toList();
    expect(fields.first.value, '=Sales!$ref');
    // Three of its columns, named.
    final first = RegExp(r'^([A-Z]+)(\d+):').firstMatch(ref)!;
    final last = RegExp(r':[A-Z]+(\d+)$').firstMatch(ref)!;
    final range = '${first[1]}${first[2]}:${String.fromCharCode(first[1]!.codeUnitAt(0) + 2)}${last[1]}';
    await after(() => fields.first.done!('=Sales!\$$range'));
    await after(() => every(app.screen.main).whereType<Entry>().last.done!('Kern'));
    expect(app.screen.act('create.header').on, isTrue, reason: 'a header, as Excel takes it');
    await after(() => app.screen.act('create.ok').run!());
    expect(app.place.item, 'Kern');
    expect(app.screen.grid.names, ['item', 'qty', 'price']);
    expect(app.messages.last.text, 'Tabelle Kern erstellt: Sales!$range.');
    List<String> columnsOf(String name) => [for (final t in app.tables.where((t) => t['name'] == name)) for (final c in list(t['columns'])) '${c['name']}'];
    expect(columnsOf('Sales'), isNot(contains('item')), reason: 'what was found there before is found anew around it');
    // »Datei« lists it with the others, each to be given its range anew.
    await after(app.screen.ribbon!.tabs.first.open!);
    expect(app.screen.parts.whereType<Act>().where((a) => a.id == 'table.change'), isNotEmpty);
    await after(() => app.screen.act('file.back').run!());
    // One step: taken back, the tables are as they were found.
    await after(() => app.screen.act(W.undo).run!());
    expect(app.tables.any((t) => t['name'] == 'Kern'), isFalse);
    expect(columnsOf('Sales'), contains('item'));
  });

  test('»Tabellenentwurf« and »PivotTable-Analyse« come with what is shown: options, duplicates, a PivotTable and its field list', () async {
    await open();
    RibbonTab tab(String name) => app.screen.ribbon!.tabs.firstWhere((t) => t.name == name);
    expect([for (final g in tab('Tabellenentwurf').groups) g.name], ['Eigenschaften', 'Tools', 'Ansicht', 'Tabellenformatoptionen', 'Exportieren']);
    expect(app.screen.ribbon!.tabs.where((t) => t.name == 'PivotTable-Analyse'), isEmpty);
    // The row of totals and the fields to filter by, off and on again.
    expect(app.screen.grid.foot.any((c) => c.text.isNotEmpty), isTrue);
    await after(() => app.screen.act('table.totals').run!());
    expect(app.screen.grid.foot.every((c) => c.text.isEmpty), isTrue);
    await after(() => app.screen.act('table.totals').run!());
    await after(() => app.screen.act('table.filters').run!());
    expect(app.screen.grid.cols.every((c) => c.filter == null), isTrue);
    await after(() => app.screen.act('table.filters').run!());
    // A row twice, and »Duplikate entfernen« takes it away again.
    await after(() => app.screen.grid.ofRow(0, W.rowTwice).run!());
    expect(app.screen.grid.count, 5);
    await after(() => app.screen.act('dedupe').run!());
    expect((app.screen.grid.count, app.messages.last.text), (4, '1 doppelte Zeile entfernt; 4 Zeilen bleiben.'));
    // »Mit PivotTable zusammenfassen«: its own tab, the field list to show or not.
    await after(() => app.screen.act('derive.from').run!());
    expect(app.place.item, 'Sales_Auswertung');
    expect(app.screen.ribbon!.tabs.where((t) => t.name == 'Tabellenentwurf'), isEmpty);
    expect([for (final g in tab('PivotTable-Analyse').groups) g.name], ['PivotTable', 'Daten', 'Anzeigen', 'Exportieren']);
    expect(app.screen.words, contains('Zeilen'));
    await after(() => app.screen.act('fields').run!());
    expect(every(app.screen.main).whereType<Parts>().where((p) => p.lay == Lay.well), isEmpty);
    await after(() => app.screen.act('fields').run!());
    await after(() => app.screen.act('pivot.refresh').run!());
    expect(app.messages.last.text, startsWith('PivotTable neu berechnet'));
  });

  test('the words of Excel (U3): each command that Excel has is named as Excel names it (measure/excel_words.tsv)', () async {
    final excel = <String, String>{
      for (final line in File('../../measure/excel_words.tsv').readAsLinesSync().where((l) => !l.startsWith('#')))
        if (line.split('\t') case [final String id, _, _, final String word, 'excel']) id: word,
    };
    final seen = <String, String>{};
    void take(Iterable<Act> acts) {
      for (final a in acts) {
        if (a.id != null) seen.putIfAbsent(a.id!, () => a.label);
        take(a.menu);
      }
    }

    void look() {
      take(app.screen.parts.whereType<Act>());
      take(app.fileActs);
      final g = app.screen.parts.whereType<DataGrid>().firstOrNull;
      if (g?.menu != null) {
        for (var k = 0; k < g!.cols.length; k++) {
          take(g.menu!(-1, k));
        }
        take(g.menu!(0, 0));
      }
    }

    await open();
    look();
    await after(() => app.screen.grid.cols[app.screen.grid.col('qty')].pick!());
    look();
    await after(app.screen.ribbon!.tabs.first.open!);
    look();
    await after(() => app.screen.act('file.back').run!());
    await after(() => app.screen.act('insert.table').run!());
    look();
    await after(() => app.screen.act('create.cancel').run!());
    await after(() => app.screen.act('derive.from').run!());
    look();
    await after(() => app.screen.grid.cols.first.pick!());
    look();
    String norm(String s) => s.replaceAll(RegExp(r'^[☑☐↶↷+−←\s]+'), '').replaceAll(RegExp(r'\s*[▾…]\s*$'), '').replaceAll(RegExp(r'\s*\(\d+\)$'), '').trim();
    final wrong = [
      for (final e in excel.entries)
        if (seen[e.key] case final label? when norm(label) != norm(e.value) && !norm(label).startsWith('${norm(e.value)} ')) '${e.key}: »$label« (Excel: »${e.value}«)',
    ];
    expect(wrong, isEmpty);
    expect(seen.keys.where(excel.containsKey).length, greaterThan(30), reason: 'most of them seen');
  });

  test('every control of the head and the ribbon says what it does by an id, and each id once', () async {
    final seen = <String>{};
    void check() {
      final all = [...app.screen.head, ...?app.screen.ribbon?.all].whereType<Act>();
      final acts = [for (final a in all) ...[a, ...a.menu]].where((a) => a.label.isNotEmpty && !a.link);
      final missing = [for (final a in acts) if (a.id == null && a.run != null && !a.label.contains('.xlsx') && !a.label.contains('.csv')) a.label];
      expect(missing, isEmpty, reason: 'controls without an id at ${app.place.hash}');
      final ids = [for (final a in all) ?a.id];
      expect(ids.toSet().length, ids.length, reason: 'an id twice at ${app.place.hash}: $ids');
      seen.addAll(acts.map((a) => a.id).whereType<String>());
    }

    check();
    await open();
    for (final level in [Level.data, Level.model, Level.book, Level.program]) {
      await after(() => app.go(Place(app.place.store, level)));
      check();
    }
    seen.addAll(app.fileActs.map((a) => a.id).whereType<String>());
    expect(seen, containsAll(['data', 'book', 'formulas', 'program', 'undo', 'redo', 'start', 'to.excel', 'detach', 'run', 'legend', 'derive', 'sort.up']));
  });

  test('the ribbon as in Excel 365: its tabs in Excel\'s order, »Start« first, the tab chosen remembered; a command waits for what it needs and says so', () async {
    await open();
    final r = app.screen.ribbon!;
    expect([for (final t in r.tabs) t.name], ['Datei', 'Start', 'Einfügen', 'Daten', 'Formeln', 'Tabellenentwurf', 'Ansicht']);
    expect(r.chosen!.name, 'Start', reason: 'what a new person sees first');
    expect(r.tabs.firstWhere((t) => t.name == 'Tabellenentwurf').context, isTrue, reason: 'it comes with the table shown');
    expect([for (final g in r.chosen!.groups) g.name], ['Zwischenablage', 'Ausrichtung', 'Zahl', 'Formatvorlagen', 'Zellen', 'Bearbeiten']);
    // Choosing a tab is remembered for the next time.
    await after(() => r.choose('Einfügen'));
    expect((host.kept['ribbon'], app.screen.ribbon!.chosen!.name), ('Einfügen', 'Einfügen'));
    // A command for a column waits for one to be picked, and says so; picked, it works.
    expect(app.screen.act('sort.up').run, isNull);
    expect(app.screen.act('sort.up').tip, contains('Spalte wählen'));
    await after(() => app.screen.grid.cols[app.screen.grid.col('qty')].pick!());
    await after(() => app.screen.act('sort.down').run!());
    expect(app.view.sort, [
      {'column': 'qty', 'desc': true},
    ]);
    // The signs and colours, explained beside the data.
    await after(() => app.screen.act(W.legend).run!());
    expect(app.screen.side.whereType<Words>().map((w) => w.text), contains('Zeichen und Farben'));
  });

  test('five ways through what »einfach« shows (T9): open and see it agrees with Excel, filter and sort, a sum by group, a calculated column, the result as an Excel file', () async {
    bool shown(String label) => app.screen.has(label);
    // Open, and see it agrees with Excel.
    expect(shown(W.open), isTrue);
    await open();
    expect(app.screen.words, contains('stimmen mit Excel überein'));
    // Filter and sort.
    host.answers.add('2');
    await after(() => app.screen.grid.ofColumn('qty', W.greaterThan).run!());
    await after(() => app.screen.grid.ofColumn('qty', W.sortDown).run!());
    expect(app.screen.grid.column('qty'), ['4', '3']);
    await after(() => app.screen.act('qty: > 2 ×').run!());
    // A calculated column, from the empty head.
    await after(() => app.screen.grid.cols.last.rename!('doppelt = qty*2'));
    expect(app.screen.grid.column('doppelt'), isNotEmpty);
    expect(app.fileActs.map((a) => a.label), contains(W.toExcel));
    // A sum by group: from the menu of a column, beside the workbook.
    await after(() => app.screen.grid.ofColumn('item', 'Gruppieren nach item').run!());
    expect(app.table!['kind'], 'derived');
    // The result as an Excel file.
    host.answers.add('Ergebnis.xlsx');
    await ofFile('to.excel');
    expect(app.messages.last.text, startsWith('Als Excel-Datei gespeichert: Ergebnis.xlsx'));
    expect(host.kept['detail'], isNull, reason: 'all of it in »einfach«');
  });

  test('one who may only read has nothing to type into, and no control left calls a change', () async {
    await open();
    // (The server of the test lets everyone change: here it says »read«.)
    final calls = <String>[];
    final reading = App(_Reading(app.backend, calls), host);
    addTearDown(reading.close);
    reading.start();
    await reading.settled;
    final classes = {for (final o in list((await app.backend.call('ops'))['ops'])) o['op'] as String: o['class'] as String};
    host.yes = false;
    Iterable<Act> acts(Iterable<Part> parts) sync* {
      for (final p in parts) {
        if (p is Act) yield* [p, ...p.menu];
        if (p is Parts) yield* acts(p.kids);
        if (p is DataGrid) {
          if (p.more != null) yield p.more!;
          for (var k = 0; k < p.cols.length; k++) {
            yield* p.menu?.call(-1, k) ?? const [];
          }
          if (p.rows > 0) yield* p.menu?.call(0, 0) ?? const [];
        }
      }
    }
    for (final level in [Level.data, Level.model, Level.book, Level.program]) {
      reading.go(Place(app.place.store, level, level == Level.data ? 'Sales' : null));
      await reading.settled;
      final s = reading.screen;
      final grids = s.main.whereType<DataGrid>();
      for (final g in grids) {
        expect([g.paste, g.fill, for (final c in g.cols) c.rename], everyElement(isNull), reason: 'at $level');
        expect(g.cols.where((c) => c.fresh), isEmpty);
        for (var r = 0; r < g.rows && r < 3; r++) {
          for (var k = 0; k < g.cols.length; k++) {
            expect(g.cell(r, k).edit, isNull, reason: 'a cell to type into at $level');
          }
        }
      }
      expect(s.main.whereType<Entry>().where((e) => e.key == null && !e.hint.startsWith('Suchen')), isEmpty, reason: 'a field to type into at $level');
      // Every control left is pressed: none calls a change.
      for (final a in acts([...s.head, ...?s.ribbon?.all, ...s.main, ...s.side]).where((a) => a.run != null && a.id != 'start').toList()) {
        host.answers.add(null);
        a.run!();
        await reading.settled;
        reading.go(Place(app.place.store, level, level == Level.data ? 'Sales' : null));
        await reading.settled;
      }
    }
    expect(calls.where((op) => !['read', 'other', 'layout'].contains(classes[op])), isEmpty, reason: 'calls that change');
    host.yes = true;
  });

  test('places are written and read as addresses', () {
    for (final p in const [Place(), Place('a b.store'), Place('m.xlsx.store', Level.book, 'Blatt 1'), Place('m.store', Level.model, 'T')]) {
      expect(Place.parse(p.hash), p.store == null ? const Place() : (p.item == null ? Place(p.store, p.level) : p));
    }
    expect(const Place('m.xlsx.store', Level.book, 'Blatt 1').hash, '#/m.xlsx.store/book/Blatt%201');
    expect(Place.parse('#/'), const Place());
    expect(typed('3,5'), 3.5);
    expect(typed('7'), 7);
    expect(typed('7', 'String'), '7');
    expect(typed('wahr'), true);
    expect(typed(' '), isNull);
    expect(shown(2.0), '2');
    expect(shown(1 / 3), '0,333333');
    expect(colName(27), 'AB');
    expect(rangeOf('B2:AB10'), (1, 1, 9, 27));
  });
}

/// The app on a server of its own that holds one workbook, opened into a store.
Future<(Server, TestHost, App)> opened(String workbook) async {
  final server = await Server.start(workbook);
  final host = TestHost();
  final app = App(HttpBackend(server.base), host)..start();
  await app.settled;
  app.screen.act(W.open).run!();
  await app.settled;
  return (server, host, app);
}

void moreTests() {
  test('sheets built alike are one table, and a sheet more is added', () async {
    final (server, host, app) = await opened('months.xlsx');
    Future<void> after(void Function() what) async {
      what();
      await app.settled;
    }

    expect(app.screen.foot.map((a) => '${a.label} ${a.note}'), ['stack Gleiche Blätter', 'Jan Tabelle', 'Feb Tabelle', 'Mar Tabelle', '+ null']);
    await after(() => app.screen.act('stack').run!());
    final grid = app.screen.grid;
    expect(grid.names, ['sheet', 'item', 'Volume plan', 'Volume actual', 'difference']);
    expect(grid.cols.any((c) => c.fresh), isFalse, reason: 'sheets built alike keep their columns');
    expect(grid.column('sheet'), ['Jan', 'Jan', 'Jan', 'Feb', 'Feb', 'Feb', 'Mar', 'Mar', 'Mar']);
    expect(grid.at(0, 'sheet').edit, isNull, reason: 'the sheet of a row is where it lies');
    expect(app.screen.has(W.parquet), isFalse, reason: 'a stack has no file of its own');
    // A value of the second sheet, through the stack.
    await after(() => grid.at(3, 'Volume plan').edit!('2,5'));
    expect(app.screen.grid.at(3, 'difference').text, '10');
    // A row more goes to the last sheet.
    await after(() => app.screen.act(W.addRow).run!());
    expect(app.screen.grid.count, 10);
    expect(app.screen.grid.at(9, 'sheet').text, 'Mar');
    await after(() => app.screen.act(W.undo).run!());

    // The model says where the sheets differ in their logic.
    await after(() => app.screen.act(W.formulas).run!());
    expect(app.screen.words, contains('gleich gebaute Blätter: Jan, Feb, Mar'));
    expect(app.screen.words, contains('nicht in jedem Blatt gleich: Jan: = [@[Volume actual]]-[@[Volume plan]] · Feb: = [@[Volume actual]]-[@[Volume plan]] · Mar: = RUNDEN([@[Volume actual]]-[@[Volume plan]];0)'));
    expect(app.screen.has(W.renameItem), isFalse);
    host.answers.addAll(['Mar', 'Apr']);
    await after(() => app.screen.act(W.addSheet).run!());
    expect(app.screen.messages.last.text, startsWith('Blatt »Apr« angelegt'));
    await after(() => app.screen.act(W.data).run!());
    expect(app.place.item, 'stack', reason: 'the table looked at stays when the level changes');
    expect(app.screen.grid.column('sheet').toSet(), {'Jan', 'Feb', 'Mar', 'Apr'});

    // The sheet as it lies in the workbook: a merged cell covers its neighbour.
    await after(() => app.screen.act(W.book).run!());
    expect(app.screen.foot.map((a) => a.label), ['Jan', 'Feb', 'Mar', 'Apr'], reason: 'the sheets are tabs at the foot, as in Excel');
    expect(app.screen.side, isEmpty);
    expect(app.screen.foot.where((a) => a.on).single.label, 'Jan');
    final sheet = app.screen.sheet;
    expect((sheet.cell(0, 1)!.text, sheet.cell(0, 1)!.colSpan), ('Volume', 2));
    expect(sheet.cell(0, 2), isNull);
    expect((sheet.anchor(0, 2), sheet.anchor(0, 1)), ((0, 1), null));
    expect(sheet.cell(2, 1)!.text, '10');
    app.close();
    server.stop();
  });

  test('Parquet files with their notes are data to work on without a workbook', () async {
    final (server, _, app) = await opened('model.xlsx');
    Future<void> after(void Function() what) async {
      what();
      await app.settled;
    }

    // The files alone, somewhere else.
    final plain = Directory('${server.workspace.path}/plain')..createSync();
    for (final f in Directory('${server.workspace.path}/model.xlsx.store/data').listSync().whereType<File>()) {
      f.copySync('${plain.path}/${f.uri.pathSegments.last}');
    }
    await after(() => app.press('start'));
    expect(app.screen.words, contains('nur Daten, ohne Mappe'));
    await after(() => app.screen.act('plain').run!());
    expect((app.place.store, app.place.level), ('plain', Level.data));
    await after(() => app.screen.act('Sales').run!());
    expect(app.screen.head.whereType<Pick>().single.options.map((o) => o.$2), ['model.xlsx', 'plain (nur Daten)']);
    // No workbook: nothing to run or to give back, and its level cannot be gone to.
    expect(app.screen.has(W.run), isFalse);
    expect(app.fileActs.map((a) => a.id), contains('to.excel'), reason: 'its tables as an Excel file of their own');
    expect(app.screen.has(W.book), isFalse);
    // Changed and calculated again, as in a store.
    await after(() => app.screen.grid.at(0, 'qty').edit!('10'));
    expect(app.screen.grid.at(0, 'amount').text, '23,8');
    await after(() => app.screen.grid.at(0, 'amount').tap!());
    // A formula too: written with names, translated for the data alone.
    await after(() => app.screen.formula.done!('= qty*price*100'));
    expect(app.screen.grid.at(0, 'amount').text, '2.000');
    await after(() => app.screen.act(W.formulas).run!());
    expect(app.screen.words, contains('Diese Daten haben keine Mappe: Die Daten mit ihren Formeln sind das Dokument.'));
    app.close();
    server.stop();
  });
}

/// A chat's host, as far as the app needs one: it answers the app's hello, and hands
/// its tool calls to the server (over HTTP, as a chat would over its own connection).
class TestChat {
  /// [mcp] is the chat's connection to the server: a request, its answer.
  TestChat(this.mcp);
  final Future<Json> Function(String method, Json params) mcp;
  late final backend = ChatBackend(_fromApp);
  final said = <String>[];

  /// The connection of a chat elsewhere: over HTTP, into the server's workspace.
  static Future<Json> Function(String, Json) http(Server server) {
    var id = 0;
    return (method, params) async {
      final client = HttpClient();
      final request = await client.postUrl(server.base.resolve('mcp/local'));
      request.write(jsonEncode({'jsonrpc': '2,0', 'id': ++id, 'method': method, 'params': params}));
      final answer = jsonDecode(await utf8.decodeStream(await request.close())) as Json;
      client.close();
      return answer;
    };
  }

  void _fromApp(Json m) {
    said.add('${m['method']}');
    if (m['method'] == 'ui/initialize') {
      backend.receive({
        'jsonrpc': '2,0',
        'id': m['id'],
        'result': {
          'protocolVersion': '2026-01-26',
          'hostInfo': {'name': 'test', 'version': '1'},
          'hostCapabilities': {'serverTools': <String, Object?>{}},
          'hostContext': {'theme': 'dark'},
        },
      });
    } else if (m['method'] == 'tools/call') {
      mcp('tools/call', m['params'] as Json).then((answer) => backend.receive({...answer, 'id': m['id']}));
    }
  }
}

void chatTests() {
  test('inside a chat the app is a resource of the server and works through its host', () async {
    final server = await Server.start();
    final chat = TestChat(TestChat.http(server));
    // What a chat reads of the server: the tool that shows the app, and the app.
    final tools = list(dig(await chat.mcp('tools/list', {}), ['result', 'tools']));
    final show = tools.firstWhere((t) => t['name'] == 'show_app');
    final uri = dig(show, ['_meta', 'ui', 'resourceUri']);
    expect(uri, 'ui://excelinator/app.html');
    expect(dig(tools.firstWhere((t) => t['name'] == 'app_call'), ['_meta', 'ui', 'visibility']), ['app']);
    final page = dig(await chat.mcp('resources/read', {'uri': uri}), ['result', 'contents', 0]) as Map;
    expect(page['mimeType'], 'text/html;profile=mcp-app');
    expect(page['text'], allOf(startsWith('<!doctype html>'), contains('<style>'), isNot(contains('src='))));
    expect(dig(await chat.mcp('resources/list', {}), ['result', 'resources', 0, 'uri']), uri);

    // The agent opens the workbook and shows the app; the app starts where it was told.
    await chat.mcp('tools/call', {'name': 'open_workbook', 'arguments': {'path': 'model.xlsx'}});
    final shown = await chat.mcp('tools/call', {'name': 'show_app', 'arguments': {'store': 'model.xlsx.store', 'level': 'data', 'item': 'Sales'}});
    expect(dig(shown, ['result', 'content', 0, 'text']), contains('The app shows model.xlsx.store'));

    final app = App(chat.backend, TestHost());
    chat.backend.onInput = (a) => app.go(Place(a['store'] as String?, Level.values.byName('${a['level'] ?? 'data'}'), a['item'] as String?));
    await chat.backend.connect();
    expect(chat.backend.context['theme'], 'dark');
    expect(chat.said, ['ui/initialize', 'ui/notifications/initialized']);
    chat.backend.receive({'jsonrpc': '2,0', 'method': 'ui/notifications/tool-input', 'params': {'arguments': {'store': 'model.xlsx.store', 'level': 'data', 'item': 'Sales'}}});
    await app.settled;
    expect(app.screen.grid.column('amount'), ['2,38', '4,76', '99', '9,52']);
    app.screen.grid.at(0, 'qty').edit!('10');
    await app.settled;
    expect(app.screen.grid.at(0, 'amount').text, '23,8');
    expect(app.screen.messages.last.text, startsWith('Mappe gerechnet'));
    // What fails at the server is said in the app.
    app.go(const Place('model.xlsx.store', Level.data, 'Nothing'));
    await app.settled;
    expect(app.screen.words, contains('Keine Tabelle dieses Namens.'));
    expect(app.backend.upload, isNull, reason: 'a chat has no way to put files into the workspace');
    app.close();
    server.stop();
  });

  test('a chat on this machine names the store by its path', () async {
    final folder = Directory.systemTemp.createTempSync('xl-chat-');
    File('$root/app/core/test/data/model.xlsx').copySync('${folder.path}/model.xlsx');
    final server = await Stdio.start();
    final chat = TestChat(server.mcp);
    await chat.mcp('tools/call', {'name': 'open_workbook', 'arguments': {'path': '${folder.path}/model.xlsx'}});
    final store = '${folder.path}/model.xlsx.store';

    final app = App(chat.backend, TestHost());
    chat.backend.onInput = (a) => app.go(Place(a['store'] as String?));
    await chat.backend.connect();
    chat.backend.receive({'jsonrpc': '2,0', 'method': 'ui/notifications/tool-input', 'params': {'arguments': {'store': store}}});
    await app.settled;
    expect(app.place, Place(store, Level.data, 'Sales'));
    expect(app.screen.grid.column('amount'), ['2,38', '4,76', '99', '9,52']);
    final pick = app.screen.head.whereType<Pick>().single;
    expect(pick.value, store);
    expect(pick.options, [(store, 'model.xlsx')]);
    app.screen.grid.at(0, 'qty').edit!('10');
    await app.settled;
    expect(app.screen.grid.at(0, 'amount').text, '23,8');
    // There is no workspace to choose from: the agent opens workbooks.
    app.press('start');
    await app.settled;
    expect(app.screen.words, contains('Hier gibt es keinen Ordner'));
    expect(app.screen.has(W.addBook), isFalse);
    app.close();
    server.process.kill();
    folder.deleteSync(recursive: true);
  });
}

/// The server as it answers one who may only read: what is called is kept.
class _Reading extends Backend {
  _Reading(this.inner, this.calls);
  final Backend inner;
  final List<String> calls;

  @override
  Future<Json> call(String op, [Json args = const {}]) async {
    calls.add(op);
    final r = await inner.call(op, args);
    return op == 'workspace' ? {...r, 'role': 'read'} : r;
  }
}
