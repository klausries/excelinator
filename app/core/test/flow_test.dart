// The app from end to end, without a surface: a real server, the app's own calls, and
// the screens it makes. What a surface draws is what these tests read.
import 'dart:convert';
import 'dart:io';

import 'package:test/test.dart';
import 'package:xl_app_core/xl_app_core.dart';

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
  Future<void> open() => after(() => app.screen.act('überführen').run!());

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
    expect(app.screen.grid.cell(299, 1).text, '598');
    expect(app.screen.grid.cell(0, 1).raw, '= n*2');
    expect(app.screen.grid.cell(999, 1).text, '');
    await app.settled;
    expect(app.screen.grid.cell(999, 1).text, '1998');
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
    expect(app.screen.grid.cols.where((c) => !c.fresh).map((c) => c.type).toList(), ['Int16', 'Decimal(8, 2)', 'List(String)']);
    // Typed as a person types: a number, a decimal, a list.
    await after(() => app.screen.grid.cell(0, 0).edit!('7'));
    await after(() => app.screen.grid.cell(0, 1).edit!('2.50'));
    await after(() => app.screen.grid.cell(0, 2).edit!('["a", "b"]'));
    expect([for (var k = 0; k < 3; k++) app.screen.grid.cell(0, k).text], ['7', '2.50', '["a","b"]']);
    // What is none of the type is refused, with the reason.
    await after(() => app.screen.grid.cell(0, 0).edit!('99999'));
    expect(app.messages.last.error, isTrue);
    expect(app.messages.last.text, contains('Int16'));
    expect(app.screen.grid.cell(0, 0).text, '7');
    // A Polars expression typed into the formula line, and into a cell of a new column.
    host.answers.add('total = pl.col("n") * pl.col("price")');
    await after(() => app.screen.act('+ Spalte').run!());
    expect(app.screen.grid.cell(0, 3).text, '17.50');
    expect(app.screen.grid.cell(0, 3).raw, '= pl.col("n") * pl.col("price")');
    await after(() => app.screen.grid.cell(0, 3).edit!('pl.col("tags").list.len()'));
    expect(app.messages.last.error, isFalse, reason: app.messages.last.text);
    expect(app.screen.grid.cell(0, 3).text, '2');
    // The type of a column of data is changed.
    host.answers.add('Float32');
    await after(() => app.screen.grid.ofColumn('n', 'anderer Typ').run!());
    expect(app.screen.grid.cols.first.type, 'Float32');
    // One of the usual ones is chosen from the list at the column's type.
    await after(() => app.screen.grid.cols.first.types.firstWhere((a) => a.label.startsWith('Ganze Zahl')).run!());
    expect(app.screen.grid.cols.first.type, 'Int64');
    expect(app.screen.grid.cols.first.types.where((a) => a.on).single.label, 'Ganze Zahl (Int64)');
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
    await after(() => app.screen.act('Ersetzen').run!());
    expect(app.messages.last.text, startsWith('4 Werte ersetzt'));
    expect(app.rows.first['item'], 'Ware 0');
    await after(() => app.screen.grid.at(0, 'price').tap!());
    host.answers.addAll(['2', '3']);
    await after(() => app.screen.act('Ersetzen').run!());
    expect(app.rows.map((r) => r['price']).toList(), [3, 3, 3, 3]);
    expect(app.rows.map((r) => r['qty']).toList(), [1, 1, 1, 4], reason: 'only the column picked');
    host.answers.addAll(['nothing', 'x']);
    await after(() => app.screen.act('Ersetzen').run!());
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
    expect(app.screen.words, contains('Summe 7 · Mittel 1.75 · Anzahl 4'));
    // A block of values from Excel: into the data, not over what is calculated.
    nav.press(1, 1);
    await after(() => app.screen.grid.paste!('20\t3\t999\r\n30\t3\t999\r\n'));
    expect(app.messages.last.text, startsWith('4 Werte eingefügt, 2 ausgelassen'));
    expect(app.rows.map((r) => (r['qty'], r['price'])).toList(), [(1, 2), (20, 3), (30, 3), (4, 2)]);
    expect(app.rows[1]['amount'], isNot(4.76), reason: 'what reads the values follows');
  });

  test('data goes on without its workbook: formulas by names, new columns and tables', () async {
    await open();
    await after(() => app.screen.act('Ohne Mappe weiter').run!());
    expect(app.hasBook, isFalse);
    expect(app.messages.last.text, startsWith('Die Mappe ist abgelöst.'));
    await after(() => app.go(Place(app.place.store, Level.data, 'Sales')));
    // A formula with bare names, typed into the line above the grid.
    await after(() => app.screen.grid.cell(0, 3).tap!());
    final line = app.screen.parts.whereType<Entry>().firstWhere((e) => e.value.startsWith('= '));
    await after(() => line.done!('= qty*price*10'));
    expect(app.rows.map((r) => r['amount']).toList(), [20, 40, 60, 80]);
    expect(app.messages.last.error, isFalse);
    // A new column with a formula; another name for one it reads: the formula follows.
    host.answers.add('double = amount*2');
    await after(() => app.screen.act('+ Spalte').run!());
    expect(app.rows.first['double'], 40);
    host.answers.add('net');
    await after(() => app.screen.grid.ofColumn('amount', 'Umbenennen').run!());
    expect(app.table!['columns'].map((c) => c['name']).toList(), ['item', 'qty', 'price', 'net', 'double']);
    expect(app.table!['columns'].last['logic'], 'net*2');
    // A column a formula reads cannot go; the app says why and nothing is changed.
    await after(() => app.screen.grid.ofColumn('net', 'Spalte löschen').run!());
    expect(app.messages.last.error, isTrue);
    expect(app.messages.last.text, contains('Sales[double]'));
    // A new table of this data.
    host.answers.add('Plan');
    await after(() => app.screen.foot.last.run!());
    expect(app.place.item, 'Plan');
    expect(app.table!['columns'].map((c) => c['name']).toList(), ['spalte1']);
    expect(app.rows.length, 1);
    // What was done is taken back step by step.
    await after(() => app.screen.act('↶ Rückgängig').run!());
    expect(app.tables.any((t) => t['name'] == 'Plan'), isFalse);
  });

  test('a table grows where it is typed into: a row below it, a column beside it', () async {
    host.answers.addAll(['Lager', 'Bestand']);
    await after(() => app.screen.act('Neuer Datensatz').run!());
    expect(app.place, const Place('Lager', Level.data, 'Bestand'));
    var grid = app.screen.grid;
    expect(grid.names, ['spalte1']);
    expect((grid.count, grid.fresh, grid.cols.last.fresh), (1, true, true));
    expect(grid.cols.first.type, 'noch ohne Typ');
    // The first value says what the column is: text here.
    await after(() => grid.cell(0, 0).edit!('Schraube'));
    expect((app.screen.grid.cols.first.type, app.screen.grid.cell(0, 0).text), ('String', 'Schraube'));
    // A name typed into the empty head beside the table is a new column; a number typed
    // into it makes it one of numbers.
    await after(() => app.screen.grid.cols.last.rename!('menge'));
    expect(app.screen.grid.names, ['spalte1', 'menge']);
    await after(() => app.screen.grid.at(0, 'menge').edit!('4'));
    expect(app.screen.grid.cols[1].type, 'Float64');
    // A value typed into a cell of the column to be makes a column for it, a date one of dates.
    await after(() => app.screen.grid.cell(0, 2).edit!('2026-03-01'));
    expect(app.screen.grid.names, ['spalte1', 'menge', 'spalte3']);
    expect((app.screen.grid.cols[2].type, app.screen.grid.cell(0, 2).text), ('Date', '2026-03-01'));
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
    expect(app.table!['columns'].map((c) => c['logic']).where((l) => l != null).toList(), ['stück*2', 'stück/2']);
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
    await after(() => app.screen.act('Neuer Datensatz').run!());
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
    await after(() => app.screen.grid.ofColumn('n', 'Aufsteigend sortieren').run!());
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
    expect(app.screen.grid.ofColumn('n', 'Typ').menu.map((a) => a.label), contains('Datum (Date)'));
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
    expect(app.tables.first['columns'].first['logic'].replaceAll(' ', ''), 'SUM(Vorrat[n])', reason: 'the formulas that name the table follow');
    // A table a formula reads stays, and the app says why.
    await after(() => pick(app.screen.foot[1].menu, 'Löschen').run!());
    expect(app.messages.last.text, contains('Preise[spalte1]'));
    await after(() => pick(app.screen.foot[0].menu, 'Löschen').run!());
    expect(app.screen.foot.map((a) => a.label), ['Vorrat', '+']);
    expect(app.place.item, 'Vorrat');
    // Taken back and done again.
    await after(() => app.screen.act('↶ Rückgängig').run!());
    expect(app.screen.foot.map((a) => a.label), ['Preise', 'Vorrat', '+']);
    await after(() => app.screen.act('↷ Wiederholen').run!());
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
    expect(app.screen.grid.column('amount'), ['2.38', '4.76', '99', '9.52'], reason: 'it calculates as before');
    // A row is added with the workbook as without: that needs no leave.
    await after(() => app.screen.act('↶ Rückgängig').run!());
    await after(() => app.screen.act('↶ Rückgängig').run!());
    expect(app.hasBook, isTrue);
    await after(() => app.screen.grid.at(4, 'item').edit!('new'));
    expect((app.hasBook, app.screen.grid.count), (true, 5));
  });

  test('what a formula could go on with is proposed as it is typed', () async {
    await open();
    final suggest = app.screen.grid.suggest!;
    List<String> words(String text) => [...?suggest(text, text.length)?.words.map((w) => w.$1)];
    expect(words('= pr'), ['price', 'PRODUCT(']);
    expect(words('= qty*a'), ['amount', 'ABS(', 'AND(', 'AVERAGE(', 'AVERAGEIF(', 'AVERAGEIFS('], reason: 'the columns first');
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
    expect(app.screen.formula.suggest!('= ROU', 5)!.words.map((w) => w.$1), ['ROUND(', 'ROUNDDOWN(', 'ROUNDUP(']);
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
    Entry condition() => every(app.screen.main).whereType<Entry>().firstWhere((e) => e.hint.startsWith('nur Zeilen'));

    /// A place columns are put into: »je« (what the rows are grouped by), »Werte«.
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
    var grid = app.screen.grid;
    expect(grid.names, ['region', 'qty', 'price', 'amount', 'anzahl']);
    expect(grid.column('region'), ['north', 'south', 'west']);
    expect(grid.column('amount'), ['8', '5', '20']);
    expect(grid.column('anzahl'), ['2', '1', '1']);
    expect(app.screen.words, contains('Auswertung aus'));
    expect(app.screen.foot.map((a) => '${a.label} ${a.note}'), contains('Nach_Region Auswertung'));
    // Its rows are what its source gives: none is typed in, none added.
    expect((grid.fresh, grid.at(0, 'amount').edit, grid.at(0, 'region').edit), (false, null, null));
    expect(app.screen.has('+ Zeile'), isFalse);
    expect(grid.cols[1].tip, 'Summe von qty je Gruppe');

    // A value taken another way, named anew by its head, and one taken out.
    await after(() => pick(app.screen.grid.ofColumn('price', 'Zusammenfassen als').menu, 'Mittel').run!());
    expect(app.screen.grid.column('price'), ['2', '2.5', '5']);
    expect(pick(app.screen.grid.ofColumn('price', 'Zusammenfassen als').menu, 'Mittel').on, isTrue);
    await after(() => app.screen.grid.cols[3].rename!('umsatz'));
    await after(() => app.screen.grid.ofColumn('qty', 'Aus der Auswertung nehmen').run!());
    expect(app.screen.grid.names, ['region', 'price', 'umsatz', 'anzahl']);
    expect(app.screen.grid.cols[0].rename, isNull, reason: 'a group has the name of its column in the source');
    // What it is made of stands above it: the columns grouped by, the values taken, and
    // the columns that are left to put there (dragged, or pressed).
    expect(held('je'), ['region ×']);
    expect(held('Werte'), ['Mittel price ▾', 'umsatz: Summe amount ▾', 'Anzahl ▾']);
    expect(free(), ['qty', 'price', 'amount']);
    // A value more: its column dropped into »Werte«; taken another way from its menu there.
    await after(() => well('Werte').drop!('qty'));
    expect(app.screen.grid.column('qty'), ['4', '2', '4']);
    await after(() => pick(well('Werte').kids.whereType<Act>().last.menu, 'Maximum').run!());
    expect(app.screen.grid.column('qty'), ['3', '2', '4']);
    expect(held('Werte').last, 'Maximum qty ▾');
    await after(() => pick(well('Werte').kids.whereType<Act>().last.menu, 'Summe').run!());

    // A condition on the rows of the source, as a person writes it.
    await after(() => condition().done!('qty > 1 und region != west'));
    expect(app.screen.grid.column('region'), ['south', 'north']);
    expect(condition().value, 'qty > 1 und region != west');
    expect(app.table!['derived']['filter'], '(pl.col("qty") > 1) & (pl.col("region") != "west")');
    await after(() => condition().done!('menge > 1'));
    expect(app.messages.last.text, contains('»menge > 1« ist keine Bedingung'));
    await after(() => condition().done!(''));
    expect(app.screen.grid.column('region'), ['north', 'south', 'west']);

    // Joined with another table, and grouped by a column of that too.
    await after(() => every(app.screen.main).whereType<Pick>().where((p) => p.hint == 'Tabelle …').last.pick('Regions'));
    expect(app.table!['derived']['join'], {
      'table': 'Regions',
      'on': [
        ['region', 'name'],
      ],
    });
    await after(() => well('je').drop!('head'));
    expect(app.screen.grid.names, ['region', 'head', 'price', 'umsatz', 'anzahl', 'qty']);
    expect(app.screen.grid.column('head'), ['Ann', 'Bo', '']);

    // A calculated column of its own, over the rows of the table made.
    await after(() => app.screen.grid.cols.last.rename!('schnitt = umsatz/anzahl'));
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
    expect(app.screen.grid.names, ['region', 'qty', 'price', 'amount', 'head']);
    expect(app.screen.grid.count, 5);
    expect(free(), ['region', 'qty', 'price', 'amount', 'head']);
    expect(held('je') + held('Werte'), isEmpty);
    // (A value needs groups to be one of.)
    await after(() => well('Werte').drop!('qty'));
    expect(app.messages.last.text, contains('Erst eine Spalte in »je« legen'));
    // A table made from one made from others, from the menu of its tab: a column pressed
    // is what it is grouped by, a number pressed then a value of the groups.
    await after(() => pick(app.screen.foot.firstWhere((a) => a.label == 'Nach_Region').menu, 'Auswertung daraus').run!());
    expect(app.place.item, 'Nach_Region_Auswertung');
    await after(() => every(app.screen.main).whereType<Act>().firstWhere((a) => a.drag == 'head').run!());
    expect(held('je'), ['head ×']);
    await after(() => well('je').kids.whereType<Act>().single.run!());
    expect(held('je'), isEmpty);
    expect(app.screen.grid.count, 5);
    await after(() => well('je').drop!('head'));
    expect(app.screen.grid.column('head'), ['Ann', 'Bo', '']);
    expect(app.screen.grid.column('qty'), ['14', '2', '4']);
    // Taken back step by step.
    await after(() => app.screen.act('↶ Rückgängig').run!());
    expect(app.screen.grid.count, 5);
  });

  test('help while working: pasted cells, commands by name, a formula tried as it is typed, what a column holds, the changes to look at', () async {
    // Cells copied out of Excel and pasted at the start are a table at once.
    final landing = app.screen.parts.whereType<Landing>().single;
    await after(() => landing.paste('region\tmenge\tpreis\nnord\t2\t1,5\nsüd\t3\t2,5\nnord\t5\t1,5\n'));
    expect((app.place.store, app.place.item), ('Eingefügt', 'Tabelle1'));
    expect(app.screen.grid.names, ['region', 'menge', 'preis']);
    expect(app.screen.grid.column('preis'), ['1.5', '2.5', '1.5']);

    // The field for commands: what fits the words typed is proposed, and done when taken.
    Entry field() => app.screen.head.whereType<Entry>().single;
    List<String> offered(String text) => [for (final w in field().suggest!(text, text.length)?.words ?? const <(String, String)>[]) w.$1];
    expect((field().go, field().key), (true, 'k'));
    expect(offered('sort menge').take(2), ['menge › Aufsteigend sortieren', 'menge › Absteigend sortieren']);
    await after(() => field().done!('menge › Absteigend sortieren'));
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
    expect(app.screen.grid.column('betrag'), ['3', '7.5', '7.5']);
    expect(offered('formeln'), contains('Formeln'));
    expect(offered('csv'), ['CSV']);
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
    expect(app.screen.act('✓ Übernehmen').run, isNull);
    // A press on the head of a column writes the column where the cursor is.
    app.screen.grid.cols[app.screen.grid.col('preis')].pick!();
    expect((app.screen.formula.put!.text, app.screen.formula.put!.cursor), ('= menge*preis', 13));
    app.screen.formula.typing!('= menge*preis*2', 15);
    await tried();
    expect(app.screen.grid.column('betrag'), ['6', '15', '15']);
    expect(app.screen.grid.at(0, 'betrag').ground, Ground.preview);
    expect(app.screen.words, contains('6 · 15 · 15'));
    expect((await app.backend.call('rows', {'store': 'Eingefügt', 'region': 'Tabelle1'}))['rows'][0]['betrag'], 3);
    // Let go, the column is as it was; taken, it is the column's formula.
    final before = app.screen.formula.put!.n;
    app.screen.act('✕ Verwerfen').run!();
    expect((app.draft, app.screen.formula.put!.text, app.screen.formula.put!.n > before), (null, '= menge*preis', true));
    expect(app.screen.grid.column('betrag'), ['3', '7.5', '7.5']);
    app.screen.formula.typing!('= menge*preis*2', 15);
    await tried();
    await after(() => app.screen.act('✓ Übernehmen').run!());
    expect((app.draft, app.screen.formula.value), (null, '= menge*preis*2'));
    expect(app.screen.grid.column('betrag'), ['6', '15', '15']);
    expect(app.screen.grid.at(0, 'betrag').ground, Ground.calc);

    // Beside the data: what the picked column holds; a press on a value shows its rows.
    expect(app.screen.side, isEmpty);
    await after(() => app.screen.act('Spalte').run!());
    await after(() => app.screen.grid.cols[0].pick!());
    Act value(String label) => app.screen.side.whereType<Act>().firstWhere((a) => a.label == label);
    expect(app.screen.side.whereType<Words>().map((w) => w.text), ['region', '3 Werte · 2 verschiedene']);
    expect((value('nord').note, value('nord').share, value('süd').share), ('2', 1.0, 0.5));
    await after(() => value('nord').run!());
    expect(app.screen.grid.column('menge'), ['2', '5']);
    expect((value('nord').on, value('süd').note), (true, '1'), reason: 'the values of the column stay to choose from');
    await after(() => app.screen.grid.cols[1].pick!());
    expect(app.screen.side.whereType<Words>().map((w) => w.text), contains('von 2 bis 5 · Mittel 3.5'));
    await after(() => app.screen.grid.cols[0].pick!());
    await after(() => value('nord').run!());
    expect(app.screen.grid.count, 3);
    await after(() => app.screen.act('Spalte').run!());
    expect(app.screen.side, isEmpty);

    // The changes so far, beside the data: one is looked at (the table as it was after
    // it, what it changed marked), and the data goes back to that state.
    await after(() => app.screen.grid.at(0, 'menge').edit!('10'));
    await after(() => app.screen.grid.at(1, 'region').edit!('west'));
    await after(() => app.screen.act('Verlauf').run!());
    final steps = [for (final a in app.screen.side.whereType<Act>()) a.label];
    expect(steps.take(4), ['Stand von jetzt', 'Zeilen von Tabelle1', 'Zeilen von Tabelle1', 'Formel von Tabelle1[betrag]']);
    await after(() => app.screen.side.whereType<Act>().toList()[2].run!());
    expect(app.back, 2);
    expect(app.screen.words, contains('Stand nach: Zeilen von Tabelle1'));
    expect(app.screen.has('Tabelle1: 2 Zellen anders'), isTrue);
    var grid = app.screen.grid;
    expect((grid.at(0, 'menge').text, grid.at(0, 'menge').ground, grid.at(0, 'menge').tip), ('10', Ground.own, 'vorher: 2'));
    expect((grid.at(0, 'betrag').text, grid.at(0, 'betrag').tip), ('30', 'vorher: 6'));
    expect((grid.at(1, 'region').text, grid.at(1, 'region').ground, grid.at(0, 'menge').edit), ('süd', Ground.plain, null));
    expect(app.screen.foot, isEmpty);
    await after(() => app.screen.act('Zu diesem Stand zurück').run!());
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
    expect(app.screen.act('Zu diesem Stand zurück').run, isNull);
    await after(() => app.screen.act('Zum Stand von jetzt').run!());
    expect((app.back, app.screen.grid.at(1, 'region').edit != null), (null, true));
  });

  test('one sheet: the data is the app; formulas, workbook and program come when asked for and have a way back', () async {
    await open();
    expect(app.screen.head.whereType<Parts>(), isEmpty, reason: 'no levels to choose from: the head is one line');
    expect(app.screen.has('← Daten'), isFalse);
    await after(() => app.screen.act('Formeln').run!());
    expect((app.place.level, app.place.item, app.screen.has('← Daten')), (Level.model, 'Sales', true));
    expect(app.screen.words, contains('Formeln im Überblick'));
    await after(() => app.screen.act('← Daten').run!());
    expect((app.place.level, app.place.item), (Level.data, 'Sales'));
    // What belongs to the workbook is one button's menu; by name it is a command too.
    expect(app.screen.head.whereType<Act>().firstWhere((a) => a.label == 'Mappe').menu.map((a) => a.label), ['Mappe ansehen', 'Mappe rechnen', '⇩ Zurück nach Excel', 'Als Programm (Python)', '', 'Ohne Mappe weiter …']);
    expect(app.commands('mappe ansehen').first.$1, 'Mappe ansehen');
    await after(() => app.commands('mappe ansehen').first.$3());
    expect(app.place.level, Level.book);
    await after(() => app.screen.act('← Daten').run!());
    expect(app.screen.grid.names, contains('amount'));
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
    await after(() => app.screen.act('Als Programm').run!());
    expect(app.place.item, isNull, reason: 'the program shows every table');
    expect(app.screen.words, contains('Die Mappe als Python-Programm auf Polars'));
    await after(() => app.screen.act('Programm erzeugen').run!());
    expect(app.screen.words, contains('Berechnete Spalten und Zellen: 3. Mit Polars allein: 2'));
    expect(app.screen.words, contains('Ordner: model-port'));
    // A column picked shows its lines of the program.
    await after(() => app.screen.act('amount').run!());
    final code = app.screen.parts.whereType<Words>().firstWhere((w) => w.tone == Tone.report).text;
    expect(code, allOf(contains('# Sales[amount]'), contains('pl.col("qty")')));
    // Checked where the server has Python (xlcells-mcp); the program xl-mcp has none.
    if (app.screen.has('Prüfen')) {
      await after(() => app.screen.act('Prüfen').run!());
      expect(app.screen.words, contains('Letzte Prüfung: richtig 2, abweichend 0'));
    }
    // Made anew only when the person says so.
    await after(() => app.screen.act('Neu erzeugen').run!());
    expect(app.screen.words, contains('Mit Polars allein: 2'));
    // The program goes out as a zip from the files of the workspace.
    await after(() => app.screen.act('Herunterladen').run!());
    expect(host.delivered.last['url'], endsWith('/model-port.zip'));
  });

  test('the start lists the workbooks; opening one shows its first table', () async {
    expect(app.screen.words, contains('Mappen im Arbeitsordner'));
    expect(app.screen.words, contains('model.xlsx'));
    expect(app.screen.side, isEmpty);
    await open();
    expect(app.place, const Place('model.xlsx.store', Level.data, 'Sales'));
    final grid = app.screen.grid;
    expect(grid.names, ['item', 'qty', 'price', 'amount']);
    expect(grid.cols[3].calc, isTrue);
    expect(grid.cols[3].tip, contains('ROUND([@qty]*[@price]'));
    expect(grid.column('amount'), ['2.38', '4.76', '99', '9.52']);
    expect(grid.foot.map((c) => c.text), ['', '10', '8', '115.66', '']);
    expect(app.screen.words, contains('4 Zeilen'));
    expect(app.screen.foot.map((a) => '${a.label} ${a.note}'), ['Sales Tabelle', 'Model Einzelzellen', '+ null'], reason: 'the tables are tabs at the foot, as Excel has its sheets');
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
    expect(app.screen.grid.at(0, 'amount').text, '23.8');
    expect(app.screen.messages.last.text, startsWith('Neu berechnet'));
    expect(app.screen.words, contains('Mappe nicht aktuell'));
    // The single cells that read the table follow.
    await after(() => app.screen.act('Model').run!());
    expect(app.screen.grid.column('value'), ['0.19', '137.08', '']);
    expect(app.screen.grid.at(1, 'value').raw, startsWith('= '), reason: 'a calculated single value shows its formula to type in');
    await after(() => app.screen.act('↶ Rückgängig').run!());
    expect(app.screen.messages.last.text, 'Zurückgenommen: Zeilen von Sales');
    expect(app.screen.grid.column('value'), ['0.19', '115.66', '']);
    expect(app.screen.act('↶ Rückgängig').tip, 'Zurücknehmen: Mappe rechnen', reason: 'what is left is the run that opened the store');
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
    await after(() => app.screen.act('Ausschnitt merken').run!());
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
    await after(() => app.screen.act('+ Zeile').run!());
    expect(app.screen.grid.count, 5);
    await after(() => app.screen.grid.at(4, 'qty').edit!('2'));
    await after(() => app.screen.grid.at(4, 'price').edit!('5'));
    expect(app.screen.grid.at(4, 'amount').text, '11.9');
    expect(app.screen.has('− Zeilen'), isFalse);
    await after(() => app.screen.grid.head(1).pick!());
    expect(app.screen.grid.head(1).picked, isTrue);
    await after(() => app.screen.act('− Zeilen (1)').run!());
    expect(app.screen.grid.column('item'), ['item0', 'item2', 'item3', '']);
  });

  test('the logic of a column is shown and changed in the formula line', () async {
    await open();
    expect(app.screen.words, contains('Eine Spalte oder Zelle anklicken'));
    await after(() => app.screen.grid.at(0, 'amount').tap!());
    expect(app.screen.formula.value, startsWith('= ROUND([@qty]*[@price]'));
    expect(app.screen.words, contains('ohne Mappe berechnet'));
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
    await after(() => app.screen.act('Formeln').run!());
    expect(app.place.level, Level.model);
    expect(app.screen.words, contains('2 von 3 berechneten Spalten und Zellen werden aus den Daten allein berechnet (67 %)'));
    expect(app.screen.words, contains('Der Rest braucht die Mappe: 1 × volatile function'));
    final listings = app.screen.parts.whereType<Listing>().toList();
    expect(listings.first.rows.map((r) => (r.cells.first as Act).label), ['Sales', 'Model']);
    expect(listings.last.rows.map((r) => every(r.cells).whereType<Words>().first.text), ['item', 'qty', 'price', 'amount']);
    await after(() => app.screen.act('Daten gegen die Mappe prüfen').run!());
    expect(app.report, contains('agree'));
    expect(app.screen.words, contains(app.report));
    host.answers.add('Verkauf');
    await after(() => app.screen.act('umbenennen').run!());
    expect(app.place, const Place('model.xlsx.store', Level.model, 'Verkauf'));
    expect(app.screen.foot.map((a) => a.label), ['Verkauf', 'Model', '+']);
    // The logic of the cells that read the table names it anew.
    await after(() => app.screen.act('Model').run!());
    expect(app.screen.parts.whereType<Entry>().map((e) => e.value), contains('= SUM(Verkauf[amount])'));
  });

  test('the workbook level shows the sheet and takes a cell', () async {
    await open();
    await after(() => app.screen.act('Mappe ansehen').run!());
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
    expect(app.screen.sheet.cell(1, 3)!.text, '16.66');
    await after(() => app.screen.sheet.cell(1, 3)!.tap!());
    expect(app.screen.formula.value, startsWith('=ROUND('));
  });

  test('the workbook goes back to Excel with the data of now', () async {
    await open();
    await after(() => app.screen.grid.at(0, 'qty').edit!('10'));
    await after(() => app.screen.act('⇩ Zurück nach Excel').run!());
    expect(host.delivered.single['file'], 'model.new.xlsx');
    expect(host.delivered.single['run'], isNotNull, reason: 'the workbook is run first');
    expect(File('${server.workspace.path}/model.new.xlsx').existsSync(), isTrue);
    expect(app.screen.words, isNot(contains('Mappe nicht aktuell')));
    await after(() => app.screen.act('CSV').run!());
    expect(File('${server.workspace.path}/${host.delivered.last['file']}').readAsStringSync(), startsWith('item,qty,price,amount\nitem0,10,2,23.8\n'));
  });

  test('a workbook is added, and stores are gone between by name', () async {
    host.file = ('second.xlsx', File('${server.workspace.path}/model.xlsx').readAsBytesSync());
    await after(() => app.screen.act('Mappe hinzufügen').run!());
    expect(app.place.store, 'second.xlsx.store');
    await after(() => app.screen.act('Mappen …').run!());
    expect(app.screen.words, contains('Mappen im Arbeitsordner'));
    await open();
    final pick = app.screen.head.whereType<Pick>().single;
    expect(pick.options.map((o) => o.$2), ['model.xlsx', 'second.xlsx']);
    expect(pick.value, 'model.xlsx.store');
    await after(() => pick.pick('second.xlsx.store'));
    expect(app.place, const Place('second.xlsx.store', Level.data, 'Sales'));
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
    expect(shown(1 / 3), '0.333333');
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
  app.screen.act('überführen').run!();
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

    expect(app.screen.foot.map((a) => '${a.label} ${a.note}'), ['stack Stapel', 'Jan Tabelle', 'Feb Tabelle', 'Mar Tabelle', '+ null']);
    await after(() => app.screen.act('stack').run!());
    var grid = app.screen.grid;
    expect(grid.names, ['sheet', 'item', 'Volume plan', 'Volume actual', 'difference']);
    expect(grid.cols.any((c) => c.fresh), isFalse, reason: 'sheets built alike keep their columns');
    expect(grid.column('sheet'), ['Jan', 'Jan', 'Jan', 'Feb', 'Feb', 'Feb', 'Mar', 'Mar', 'Mar']);
    expect(grid.at(0, 'sheet').edit, isNull, reason: 'the sheet of a row is where it lies');
    expect(app.screen.has('Parquet'), isFalse, reason: 'a stack has no file of its own');
    // A value of the second sheet, through the stack.
    await after(() => grid.at(3, 'Volume plan').edit!('2.5'));
    expect(app.screen.grid.at(3, 'difference').text, '10');
    // A row more goes to the last sheet.
    await after(() => app.screen.act('+ Zeile').run!());
    expect(app.screen.grid.count, 10);
    expect(app.screen.grid.at(9, 'sheet').text, 'Mar');
    await after(() => app.screen.act('↶ Rückgängig').run!());

    // The model says where the sheets differ in their logic.
    await after(() => app.screen.act('Formeln').run!());
    expect(app.screen.words, contains('gleich gebaute Blätter: Jan, Feb, Mar'));
    expect(app.screen.words, contains('nicht in jedem Blatt gleich: Jan: = [@[Volume actual]]-[@[Volume plan]] · Feb: = [@[Volume actual]]-[@[Volume plan]] · Mar: = ROUND([@[Volume actual]]-[@[Volume plan]],0)'));
    expect(app.screen.has('umbenennen'), isFalse);
    host.answers.addAll(['Mar', 'Apr']);
    await after(() => app.screen.act('Blatt hinzufügen').run!());
    expect(app.screen.messages.last.text, startsWith('Blatt »Apr« angelegt'));
    await after(() => app.screen.act('← Daten').run!());
    expect(app.place.item, 'stack', reason: 'the table looked at stays when the level changes');
    expect(app.screen.grid.column('sheet').toSet(), {'Jan', 'Feb', 'Mar', 'Apr'});

    // The sheet as it lies in the workbook: a merged cell covers its neighbour.
    await after(() => app.screen.act('Mappe ansehen').run!());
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
    await after(() => app.screen.act('Mappen …').run!());
    expect(app.screen.words, contains('Nur Daten (Parquet-Dateien mit Notizen, ohne Mappe): '));
    await after(() => app.screen.act('plain').run!());
    expect((app.place.store, app.place.level), ('plain', Level.data));
    await after(() => app.screen.act('Sales').run!());
    expect(app.screen.head.whereType<Pick>().single.options.map((o) => o.$2), ['model.xlsx', 'plain (nur Daten)']);
    // No workbook: nothing to run or to give back, and its level cannot be gone to.
    expect(app.screen.has('Mappe rechnen'), isFalse);
    expect(app.screen.has('⇩ Zurück nach Excel'), isFalse);
    expect(app.screen.has('Mappe ansehen'), isFalse);
    // Changed and calculated again, as in a store.
    await after(() => app.screen.grid.at(0, 'qty').edit!('10'));
    expect(app.screen.grid.at(0, 'amount').text, '23.8');
    await after(() => app.screen.grid.at(0, 'amount').tap!());
    // A formula too: written with names, translated for the data alone.
    await after(() => app.screen.formula.done!('= qty*price*100'));
    expect(app.screen.grid.at(0, 'amount').text, '2000');
    await after(() => app.screen.act('Formeln').run!());
    expect(app.screen.words, contains('Dieser Datensatz hat keine Mappe: Die Daten mit ihren Formeln sind das Dokument.'));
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
      request.write(jsonEncode({'jsonrpc': '2.0', 'id': ++id, 'method': method, 'params': params}));
      final answer = jsonDecode(await utf8.decodeStream(await request.close())) as Json;
      client.close();
      return answer;
    };
  }

  void _fromApp(Json m) {
    said.add('${m['method']}');
    if (m['method'] == 'ui/initialize') {
      backend.receive({
        'jsonrpc': '2.0',
        'id': m['id'],
        'result': {
          'protocolVersion': '2026-01-26',
          'hostInfo': {'name': 'test', 'version': '1'},
          'hostCapabilities': {'serverTools': {}},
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
    final tools = ((await chat.mcp('tools/list', {}))['result']['tools'] as List).cast<Map>();
    final show = tools.firstWhere((t) => t['name'] == 'show_app');
    final uri = show['_meta']['ui']['resourceUri'];
    expect(uri, 'ui://excelinator/app.html');
    expect(tools.firstWhere((t) => t['name'] == 'app_call')['_meta']['ui']['visibility'], ['app']);
    final page = (await chat.mcp('resources/read', {'uri': uri}))['result']['contents'][0] as Map;
    expect(page['mimeType'], 'text/html;profile=mcp-app');
    expect(page['text'], allOf(startsWith('<!doctype html>'), contains('<style>'), isNot(contains('src='))));
    expect((await chat.mcp('resources/list', {}))['result']['resources'][0]['uri'], uri);

    // The agent opens the workbook and shows the app; the app starts where it was told.
    await chat.mcp('tools/call', {'name': 'open_workbook', 'arguments': {'path': 'model.xlsx'}});
    final shown = await chat.mcp('tools/call', {'name': 'show_app', 'arguments': {'store': 'model.xlsx.store', 'level': 'data', 'item': 'Sales'}});
    expect(shown['result']['content'][0]['text'], contains('The app shows model.xlsx.store'));

    final app = App(chat.backend, TestHost());
    chat.backend.onInput = (a) => app.go(Place(a['store'] as String?, Level.values.byName('${a['level'] ?? 'data'}'), a['item'] as String?));
    await chat.backend.connect();
    expect(chat.backend.context['theme'], 'dark');
    expect(chat.said, ['ui/initialize', 'ui/notifications/initialized']);
    chat.backend.receive({'jsonrpc': '2.0', 'method': 'ui/notifications/tool-input', 'params': {'arguments': {'store': 'model.xlsx.store', 'level': 'data', 'item': 'Sales'}}});
    await app.settled;
    expect(app.screen.grid.column('amount'), ['2.38', '4.76', '99', '9.52']);
    app.screen.grid.at(0, 'qty').edit!('10');
    await app.settled;
    expect(app.screen.grid.at(0, 'amount').text, '23.8');
    expect(app.screen.messages.last.text, startsWith('Neu berechnet'));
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
    chat.backend.receive({'jsonrpc': '2.0', 'method': 'ui/notifications/tool-input', 'params': {'arguments': {'store': store}}});
    await app.settled;
    expect(app.place, Place(store, Level.data, 'Sales'));
    expect(app.screen.grid.column('amount'), ['2.38', '4.76', '99', '9.52']);
    final pick = app.screen.head.whereType<Pick>().single;
    expect(pick.value, store);
    expect(pick.options, [(store, 'model.xlsx')]);
    app.screen.grid.at(0, 'qty').edit!('10');
    await app.settled;
    expect(app.screen.grid.at(0, 'amount').text, '23.8');
    // There is no workspace to choose from: the agent opens workbooks.
    app.screen.act('Mappen …').run!();
    await app.settled;
    expect(app.screen.words, contains('Hier gibt es keinen Arbeitsordner'));
    expect(app.screen.has('Mappe hinzufügen'), isFalse);
    app.close();
    server.process.kill();
    folder.deleteSync(recursive: true);
  });
}
