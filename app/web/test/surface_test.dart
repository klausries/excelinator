/// The page as a person uses it, in a browser without a screen (`dart test -p chrome`):
/// the surface of `lib/surface.dart` drawn by Jaspr, the app of the core, a real server
/// on a workspace of its own. What the core's tests check of the logic is not checked
/// again; here it is what is drawn and what pressing and typing on it does.
@TestOn('browser')
library;

import 'dart:js_interop';

import 'package:jaspr/client.dart';
import 'package:stream_channel/stream_channel.dart';
import 'package:test/test.dart';
import 'package:web/web.dart' as web;
import 'package:xl_app_web/host.dart';
import 'package:xl_app_web/surface.dart';
import 'package:xl_app_core/xl_app_core.dart';

import 'page.dart';

void main() {
  late StreamChannel<Object?> server;
  late Stream<Object?> words;
  late App app;
  final opened = <String>[];

  setUpAll(() async {
    server = spawnHybridUri('server.dart', message: ['model.xlsx']);
    final ready = StreamChannelController<Object?>();
    // The first word of the VM is that the server is ready; the rest are answers.
    words = server.stream.asBroadcastStream();
    await words.first;
    words.listen(ready.foreign.sink.add);
    ready.foreign.stream.listen(server.sink.add);
    app = App(ChannelBackend(ready.local), PageHost(opened.add));
    runApp(Surface(app, app.host as PageHost));
    app.start();
  });

  tearDownAll(() => server.sink.close());

  test('the start lists the workbooks, and one is opened', () async {
    await until(() => has('table.plain td', 'model.xlsx'), what: 'the start');
    expect(textOf('#status'), 'Bereit');
    expect(has('header .title .brand', 'excelinator'), isTrue);
    expect(has('table.plain td', 'noch nicht geöffnet'), isTrue);
    press(the('table.plain button[data-id="open"]'));
    await until(() => has('#grid td[data-at="0,1"]'), what: 'the table');
    expect(the('#sheets .tab.on').textContent, 'Sales', reason: 'the tables are tabs at the foot');
    expect(has('.tabs button'), isFalse, reason: 'one sheet: no levels to choose from, the head is one line');
    expect([for (final t in all('#band [role="tab"]')) t.textContent], ['Datei', 'Start', 'Einfügen', 'Daten', 'Formeln', 'Tabellenentwurf', 'Ansicht'], reason: 'the ribbon as in Excel');
    expect([for (final th in all('#grid thead tr:first-child th span')) th.textContent], ['item', 'qty', 'price', 'ƒ amount', '+']);
    expect((cell(0, 1).textContent, cell(0, 3).textContent), ('1', '2,38'));
    // What became of the workbook stands above its data and stays; the way on to Polars
    // stands in the head, and a switch there says where one is.
    await until(() => textOf('#status') == 'model.xlsx ist geöffnet.', what: 'the message that it is open');
    expect(the('.bar', 'Aus model.xlsx:').textContent, contains('Alle 4 berechneten Werte stimmen mit Excel überein.'));
    // Above it, the way to a database: where one is on it, and what is next.
    expect(the('.bar', 'In drei Schritten').textContent, allOf(contains('① Mappe geöffnet ✓'), contains('② Tabellen bestätigen')));
    expect((await inRibbon(app, 'data')).classList.contains('on'), isTrue, reason: '»Ansicht« says where one is');
    expect(await inRibbon(app, 'program'), isNotNull);
    // A formula says where it runs, and shows itself as Polars writes it when asked.
    press(cell(0, 3));
    await until(() => has('.badge', W.runsHere), what: 'how far the formula is');
    press(the('.formula button[data-id="as.polars"]'));
    await until(() => has('pre', 'pl.col("qty") * pl.col("price")'), what: 'the formula as Polars writes it');
    press(the('.formula button[data-id="as.polars"]'));
    await until(() => !has('pre'), what: 'the line alone again');
  });

  test('the way to a database (U2): three steps, each a press on what the page says', () async {
    press(the('button[data-id="step.confirm"]'));
    await until(() => has('h2', 'Ihre Datenbank'), what: 'the page »Datei«');
    expect(the('#band [aria-selected="true"]').textContent, 'Datei');
    press(the('button[data-id="confirm.all"]'));
    await until(() => has('.bar', '② Tabellen übernommen ✓'), what: 'step 2 done');
    press(the('button[data-id="step.pivot"]'));
    await until(() => has('#sheets .tab.on', 'Sales_Auswertung'), what: 'the PivotTable');
    expect(has('.bar', 'In drei Schritten'), isFalse, reason: 'the way is gone, once gone');
    expect(has('#band [data-tab="PivotTable-Analyse"]'), isTrue);
    // (Taken back: the tests after this one find the store as it was opened.)
    press(the('header button[data-id="undo"]'));
    await until(() => !has('#sheets .tab', 'Sales_Auswertung'), what: 'the PivotTable taken back');
    press(the('#sheets .tab', 'Sales'));
    await until(() => has('#sheets .tab.on', 'Sales') && has('#grid td[data-at="0,1"]'), what: 'Sales again');
    await app.settled;
    await Future<void>.delayed(const Duration(milliseconds: 100));
  });

  test('a double click on a value puts a field in its place; Enter takes it', () async {
    twice(cell(0, 1));
    await until(() => has('#grid td input.edit'), what: 'the field');
    typeIn(the('#grid td input.edit'), '7');
    await until(() => cell(0, 3).textContent == '16,66', what: 'the amount anew');
    expect(cell(0, 1).textContent, '7');
    expect(has('#grid td input.edit'), isFalse);
    // (As in Excel, what needs the workbook is calculated along.)
    expect(has('.badge.warn', 'Mappe nicht aktuell'), isFalse);
    expect(textOf('#status'), startsWith('Mappe gerechnet'));
  });

  test('Escape leaves a value as it was', () async {
    twice(cell(0, 2));
    await until(() => has('#grid td input.edit'), what: 'the field');
    final field = the('#grid td input.edit') as web.HTMLInputElement;
    field.value = '99';
    field.dispatchEvent(web.Event('input', web.EventInit(bubbles: true)));
    field.dispatchEvent(web.KeyboardEvent('keydown', web.KeyboardEventInit(key: 'Escape', bubbles: true)));
    await until(() => !has('#grid td input.edit'), what: 'the field gone');
    await app.settled;
    expect(cell(0, 2).textContent, '2');
    expect(the('header button[data-id="undo"]').title, contains('Zeilen von Sales'), reason: 'the last change is still the one typed before');
  });

  test('a filter keeps the rows that match', () async {
    typeIn(all('#grid input.filter')[0], 'item1');
    await until(() => all('#grid tbody tr:not(.fresh)').length == 1, what: 'one row');
    expect(cell(0, 0).textContent, 'item1');
    typeIn(all('#grid input.filter')[0], '');
    await until(() => all('#grid tbody tr:not(.fresh)').length == 4, what: 'all rows');
  });

  test('filtered as in Excel: values ticked beside the data, a number above from the menu of a head, marks to take away', () async {
    void menuAt(web.HTMLElement e) => e.dispatchEvent(web.MouseEvent('contextmenu', web.MouseEventInit(bubbles: true, cancelable: true, clientX: 200, clientY: 200)));
    int rows() => all('#grid tbody tr:not(.fresh)').length;
    menuAt(the('#grid th[data-col="item"]'));
    await until(() => has('.menu button[data-id="filter.values"]'), what: 'the menu of the head');
    press(the('.menu button[data-id="filter.values"]'));
    await until(() => has('#side a.item', 'item2'), what: 'the values beside the data');
    press(the('#side a.item', 'item0'));
    await until(() => rows() == 1, what: 'one value ticked');
    press(the('#side a.item', 'item2'));
    await until(() => rows() == 2, what: 'two values ticked');
    expect(has('.bar', '2 von 4 Zeilen'), isTrue);
    menuAt(the('#grid th[data-col="qty"]'));
    await until(() => has('.menu button[data-id="greater.than"]'), what: 'the menu of qty');
    press(the('.menu button[data-id="greater.than"]'));
    await until(() => has('.dialog input'), what: 'the question');
    typeIn(the('.dialog input'), '5');
    await until(() => rows() == 1 && cell(0, 0).textContent == 'item0', what: 'above 5 among the two');
    // Each filter is a mark above the data: taken away, the rows come back.
    press(the('button', 'qty: > 5 ×'));
    await until(() => rows() == 2, what: 'one mark taken away');
    press(the('button', 'item: = item0; item2 ×'));
    await until(() => rows() == 4, what: 'all rows');
    expect(has('.bar', '4 Zeilen'), isTrue);
    press(await inRibbon(app, 'card'));
    await until(() => !has('#side .item'), what: 'the side closed');
  });

  test('the ribbon: a tab is chosen with a press or the arrow keys; »?« says what signs and colours mean', () async {
    press(the('#band [data-tab="Einfügen"]'));
    await until(() => the('#band [aria-selected="true"]').textContent == 'Einfügen', what: 'the tab Einfügen');
    expect([for (final g in all('#band [role="group"]')) g.getAttribute('aria-label')], ['Tabellen', 'Diagramme']);
    keyIn(the('#band [data-tab="Einfügen"]'), 'ArrowRight');
    await until(() => the('#band [aria-selected="true"]').textContent == 'Daten', what: 'the next tab');
    expect(web.document.activeElement?.getAttribute('data-tab'), 'Daten', reason: 'the key stays on the tabs');
    press(await inRibbon(app, 'legend'));
    await until(() => has('#side', 'Zeichen und Farben'), what: 'the legend');
    press(await inRibbon(app, 'legend'));
    await until(() => !has('#side', 'Zeichen und Farben'), what: 'the legend closed');
    expect(app.host.recall('ribbon'), 'Ansicht');
  });

  test('undo takes the change back', () async {
    press(the('header button[data-id="undo"]'));
    await until(() => cell(0, 1).textContent == '1', what: 'the old value');
    expect(cell(0, 3).textContent, '2,38');
  });

  test('the workbook level is a sheet with a name box, ƒx and the sheets as tabs at the foot', () async {
    press(await inRibbon(app, 'book'));
    await until(() => has('#grid.sheet'), what: 'the sheet');
    expect((await inRibbon(app, 'book')).classList.contains('on'), isTrue);
    expect(has('.bar .badge', 'Excel-Mappe'), isTrue);
    expect([for (final t in all('#sheets .tab')) t.textContent], ['Sales', 'Model']);
    expect(the('#sheets .tab.on').textContent, 'Sales');
    expect(has('nav .item'), isFalse, reason: 'no list at the side: the sheets are below');
    press(cell(1, 3));
    await until(() => textOf('.formula > b') == 'D2', what: 'the name box');
    expect(textOf('.formula > small'), 'ƒx');
    expect((the('.formula input') as web.HTMLInputElement).value, startsWith('=RUNDEN('), reason: 'as Excel in German writes it');
    expect(textOf('#grid thead th.at'), 'D', reason: 'the column of the picked cell is marked');
    expect(textOf('#grid tbody th.at'), '2');
    expect(cell(1, 3).classList.contains('picked'), isTrue);

    press(cell(1, 1));
    await until(() => textOf('.formula > b') == 'B2');
    typeIn(the('.formula input'), '3');
    await until(() => cell(1, 3).textContent == '7.14', what: 'the formula reckoned anew (the sheet as the workbook formats it)');

    press(the('#sheets .tab', 'Model'));
    await until(() => the('#sheets .tab.on').textContent == 'Model', what: 'the other sheet');
  });

  test('the model level renames a table through a dialog on the page', () async {
    press(await inRibbon(app, 'formulas'));
    await until(() => has('h2', 'Was sofort rechnet'), what: 'the model');
    press(the('#sheets .tab', 'Sales'));
    await until(() => has('button[data-id="rename.item"]'));
    press(the('button[data-id="rename.item"]'));
    await until(() => has('.dialog input'), what: 'the dialog');
    typeIn(the('.dialog input'), 'Verkauf');
    await until(() => has('#sheets .tab', 'Verkauf'), what: 'the new name');
    expect(has('.modal'), isFalse);
  });

  test('a question can be declined', () async {
    // (The app is done with what the test before asked of it.)
    await app.settled;
    press(await inRibbon(app, 'start'));
    await until(() => has('table.plain button[data-id="reopen"]'), what: 'the start');
    press(the('table.plain button[data-id="reopen"]'));
    await until(() => has('.dialog'), what: 'the question');
    press(the('.dialog button', 'Abbrechen'));
    await until(() => !has('.modal'));
    expect(has('table.plain button[data-id="reopen"]'), isTrue);
  });

  test('the keys move in the grid as in Excel; typing begins a cell, F2 shows its formula', () async {
    app.go(const Place('model.xlsx.store', Level.data, 'Verkauf'));
    // Until the app is done: what it shows meanwhile is the table as it was before.
    await app.settled;
    await until(() => has('#grid td[data-at="0,1"]'), what: 'the table');
    void key(String name, {bool shift = false}) => the('#grid').dispatchEvent(web.KeyboardEvent('keydown', web.KeyboardEventInit(key: name, shiftKey: shift, bubbles: true, cancelable: true)));
    press(cell(0, 1));
    await until(() => has('#grid td.at[data-at="0,1"]'), what: 'the cell picked');
    key('ArrowDown');
    key('ArrowRight');
    await until(() => has('#grid td.at[data-at="1,2"]'), what: 'the cell moved to');
    key('ArrowDown', shift: true);
    await until(() => all('#grid td.sel').length == 2, what: 'two cells picked');
    // A digit typed begins the cell anew; Enter takes it and what reads it follows.
    key('ArrowUp');
    key('ArrowLeft');
    await until(() => has('#grid td.at[data-at="1,1"]'), what: 'one cell again');
    key('5');
    await until(() => has('#grid td input.edit'), what: 'the field');
    expect((the('#grid td input.edit') as web.HTMLInputElement).value, '5');
    typeIn(the('#grid td input.edit'), '50');
    await until(() => cell(1, 1).textContent == '50', what: 'the value taken');
    await until(() => cell(1, 3).textContent != '4,76', what: 'the amount reckoned anew');
    // F2 on a calculated cell shows its formula; Escape leaves it.
    key('ArrowRight');
    key('ArrowRight');
    await until(() => has('#grid td.at[data-at="1,3"]'));
    key('F2');
    await until(() => has('#grid td input.edit'), what: 'the formula to type');
    expect((the('#grid td input.edit') as web.HTMLInputElement).value, startsWith('= '));
    the('#grid td input.edit').dispatchEvent(web.KeyboardEvent('keydown', web.KeyboardEventInit(key: 'Escape', bubbles: true)));
    await until(() => !has('#grid td input.edit'));
  });

  test('of a long table only the rows in sight are on the page, and scrolling shows the others', () async {
    await app.backend.call('new_table', {
      'store': 'long',
      'name': 'Numbers',
      'columns': [
        {'name': 'n', 'dtype': 'Int64'},
        {'name': 'text', 'dtype': 'String'},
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
            for (var k = 1; k < 5000; k++) {'n': k, 'text': 'row $k'},
          ],
        },
      },
    });
    // The page as it is laid out (its style sheet), in a window of a fixed height: the grid scrolls.
    final files = await spawnHybridUri('files.dart').stream.first as String;
    final css = await (await web.window.fetch('$files/app/web/web/app.css'.toJS).toDart).text().toDart;
    web.document.head!.append(web.HTMLStyleElement()..textContent = '${cssVariables()}\n${css.toDart}\nhtml, body { height: 640px; }');
    app.go(const Place('long', Level.data, 'Numbers'));
    await until(() => has('#grid.long td[data-at="3,1"]', 'row 3'), what: 'the long table');
    expect(the('#grid').clientHeight, lessThan(640), reason: 'the grid has the room of the window, not that of all rows');
    expect(all('#grid tbody tr').length, lessThan(120));
    final box = the('#grid');
    box.scrollTop = 4000.0 * 24;
    await until(() => has('#grid td[data-at="4010,1"]', 'row 4010'), what: 'rows far down');
    expect(all('#grid tbody tr').length, lessThan(120));
    expect(has('#grid td[data-at="3,1"]'), isFalse, reason: 'the first rows left the page');
    // A formula typed into a cell of a new column is the column's, on all rows.
    await app.backend.call('add_column', {'store': 'long', 'region': 'Numbers', 'name': 'twice', 'dtype': 'Float64'});
    app.go(const Place('long', Level.data, 'Numbers'));
    app.start();
    await until(() => has('#grid thead th', 'twice'), what: 'the new column');
    box.scrollTop = 0;
    await until(() => has('#grid td[data-at="2,2"]'));
    twice(cell(2, 2));
    await until(() => has('#grid td input.edit'));
    typeIn(the('#grid td input.edit'), '= n*2');
    await until(() => cell(2, 2).textContent == '4', what: 'the column calculated');
    box.scrollTop = 4900.0 * 24;
    await until(() => has('#grid td[data-at="4905,2"]', '9.810'), what: 'the formula on the last rows');
  });

  test('columns have the width given them and stay in sight; Ctrl+D fills down', () async {
    app.go(const Place('long', Level.data, 'Numbers'));
    await app.settled;
    await app.backend.call('layout', {
      'store': 'long',
      'region': 'Numbers',
      'widths': {'text': 260},
      'frozen': 1,
    });
    app.start();
    await app.settled;
    await until(() => has('#grid th[data-col="text"]'), what: 'the table');
    expect(the('#grid th[data-col="text"]').offsetWidth, 260);
    expect(the('#grid th[data-col="n"]').className, contains('stay'));
    // (The test before left the table scrolled to its end.)
    the('#grid').scrollTop = 0;
    await until(() => has('#grid td[data-at="0,0"]'), what: 'the first rows');
    expect(the('#grid td[data-at="0,0"]').className, contains('stay'));
    expect(the('#grid td[data-at="0,1"]').className, isNot(contains('stay')));
    // Scrolled sideways, the column that stays is where it was.
    final box = the('#grid');
    box.scrollTop = 0;
    box.scrollLeft = 200;
    await Future<void>.delayed(const Duration(milliseconds: 50));
    expect(the('#grid td[data-at="0,0"]').getBoundingClientRect().left, greaterThanOrEqualTo(box.getBoundingClientRect().left + 60));
    box.scrollLeft = 0;
    // The edge of a head is dragged: the width follows and is kept.
    final grip = the('#grid th[data-col="n"] .grip');
    grip.dispatchEvent(web.MouseEvent('mousedown', web.MouseEventInit(clientX: 300, bubbles: true, cancelable: true)));
    web.document.dispatchEvent(web.MouseEvent('mousemove', web.MouseEventInit(clientX: 360, bubbles: true)));
    web.document.dispatchEvent(web.MouseEvent('mouseup', web.MouseEventInit(clientX: 360, bubbles: true)));
    await until(() => the('#grid th[data-col="n"]').offsetWidth == 200, what: 'the new width');
    await app.settled;
    expect(app.screen.main.whereType<DataGrid>().single.cols.first.width, 200);
    // Ctrl+D.
    // (A moment for the page to be drawn anew after the app read the table again.)
    await Future<void>.delayed(const Duration(milliseconds: 60));
    press(cell(1, 1));
    await until(() => has('#grid td.at[data-at="1,1"]'));
    final grid = the('#grid');
    grid.dispatchEvent(web.KeyboardEvent('keydown', web.KeyboardEventInit(key: 'ArrowDown', shiftKey: true, bubbles: true, cancelable: true)));
    grid.dispatchEvent(web.KeyboardEvent('keydown', web.KeyboardEventInit(key: 'd', ctrlKey: true, bubbles: true, cancelable: true)));
    await until(() => cell(2, 1).textContent == 'row 1', what: 'the value filled down');
  });

  test('types of Polars on the page: an enum proposes its values from the first key, a struct and a list show what they hold', () async {
    await app.backend.call('new_table', {
      'store': 'arten',
      'name': 'T',
      'columns': [
        {'name': 'region', 'dtype': 'Enum(Nord, Süd, West)'},
        {'name': 'pair', 'dtype': 'Struct(a: Int64, tags: List(String))'},
      ],
    });
    await app.backend.call('patch', {
      'store': 'arten',
      'region': 'T',
      'patch': {
        // (A new table has one empty row.)
        'set': [
          {'row': 0, 'column': 'region', 'value': 'Nord'},
          {'row': 0, 'column': 'pair', 'value': '{"a": 3, "tags": ["x", "y"]}'},
        ],
      },
    });
    app.go(const Place('arten', Level.data, 'T'));
    await app.settled;
    await until(() => has('#grid th[data-col="pair"]'), what: 'the table');
    expect([the('#grid th[data-col="region"] small').textContent, the('#grid th[data-col="pair"] small').textContent], ['Auswahl · 3 Werte', 'Felder · 2']);
    await until(() => cell(0, 0).textContent == 'Nord', what: 'the row');
    expect((the('#grid th[data-col="region"]').title, cell(0, 1).textContent), ('Daten · Auswahl aus: Nord, Süd, West\nIn Polars: Enum(Nord, Süd, West)', 'a 3 · tags [x, y]'));
    // A key begins the cell, and the values that begin so are there at once; Tab takes one.
    press(cell(0, 0));
    keyIn(the('#grid'), 'w');
    await until(() => has('.suggest div'), what: 'the values to choose from');
    expect([for (final d in all('.suggest div code')) d.textContent], ['West']);
    keyIn(the('#grid td input.edit'), 'Tab');
    keyIn(the('#grid td input.edit'), 'Enter');
    await until(() => cell(0, 0).textContent == 'West', what: 'the value taken');
  });

  test('without a mouse: the menus of a cell and its column by key, a way out of the grid, and what is said is read out', () async {
    app.go(const Place('arten', Level.data, 'T'));
    await app.settled;
    await until(() => has('#grid td[data-at="0,0"]', 'West'), what: 'the table');
    web.Element? active() => web.document.activeElement;
    press(cell(0, 0));
    the('#grid').focus();
    expect(cell(0, 0).getAttribute('aria-selected'), 'true');
    // Shift+F10: the menu of the picked cell, with the cursor in it; the arrows go
    // through its lines, Escape closes it and the cursor is in the grid again.
    keyIn(the('#grid'), 'F10', shift: true);
    await until(() => has('.menu[role="menu"]') && active()?.textContent?.startsWith('region setzen') == true, what: 'the menu of the cell with the cursor in it');
    keyIn(active()!, 'ArrowDown');
    expect(active()!.textContent, 'Zeile darüber einfügen');
    keyIn(active()!, 'Escape');
    await until(() => !has('.menu') && active() == the('#grid'), what: 'the menu closed, the cursor back');
    // Alt+↓: the menu of its column.
    keyIn(the('#grid'), 'ArrowDown', alt: true);
    await until(() => active()?.textContent == W.sortUp, what: 'the menu of the column');
    keyIn(active()!, 'Escape');
    await until(() => !has('.menu'));
    // Tab stays in the grid, as in Excel; Escape leaves it, and F6 goes from part to part.
    keyIn(the('#grid'), 'Escape');
    expect(active(), the('#sheets a.tab.on'));
    expect((the('#sheets').getAttribute('role'), the('#sheets a.tab.on').getAttribute('aria-selected')), ('tablist', 'true'));
    keyIn(active()!, 'F6');
    expect(active(), the('header input.command'));
    keyIn(active()!, 'F6');
    expect(active(), the('#grid'));
    // What went well is said in the line at the foot (and read out); only what went
    // wrong stands over the page.
    keyIn(the('#grid'), 'n');
    await until(() => has('#grid td input.edit'), what: 'the field');
    typeIn(the('#grid td input.edit'), 'Nord');
    await until(() => cell(0, 0).textContent == 'Nord', what: 'the value');
    expect((the('#status').getAttribute('role'), all('.toast').length), ('status', 0));
    twice(cell(0, 0));
    await until(() => has('#grid td input.edit'), what: 'the field');
    typeIn(the('#grid td input.edit'), 'Mitte');
    await until(() => has('.toast.error', 'ist keiner der Werte von region'), what: 'what went wrong');
    expect((all('.toast').length, the('#toasts').getAttribute('role')), (1, 'alert'));
  });

  test('a table is built on the page: a column from its empty head, menus at heads and tabs, proposals for a formula', () async {
    await app.backend.call('new_table', {
      'store': 'neu',
      'name': 'Bestand',
      'columns': [
        {'name': 'artikel', 'dtype': 'String'},
        {'name': 'menge', 'dtype': 'Float64'},
      ],
    });
    app.go(const Place('neu', Level.data, 'Bestand'));
    await app.settled;
    await until(() => has('#grid th[data-col="menge"]'), what: 'the table');
    void menuAt(web.HTMLElement e) => e.dispatchEvent(web.MouseEvent('contextmenu', web.MouseEventInit(bubbles: true, cancelable: true, clientX: 200, clientY: 200)));
    void typing(web.HTMLElement field, String text) {
      (field as web.HTMLInputElement)
        ..value = text
        ..setSelectionRange(text.length, text.length);
      field.dispatchEvent(web.Event('input', web.EventInit(bubbles: true)));
    }

    // The empty head beside the table takes the name of a new column.
    expect(textOf('#grid th.fresh span'), '+');
    press(the('#grid th.fresh'));
    await until(() => has('#grid th input.colname'), what: 'the field for the name');
    typeIn(the('#grid th input.colname'), 'preis');
    await until(() => has('#grid th[data-col="preis"]'), what: 'the new column');
    expect(textOf('#grid th[data-col="preis"] small'), 'noch ohne Typ');
    // Values typed into the table and into the row below it.
    for (final (at, text) in [((0, 0), 'Schraube'), ((0, 1), '4'), ((0, 2), '2,5'), ((1, 0), 'Mutter')]) {
      twice(cell(at.$1, at.$2));
      await until(() => has('#grid td input.edit'), what: 'the field');
      typeIn(the('#grid td input.edit'), text);
      await until(() => cell(at.$1, at.$2).textContent == text, what: 'the value $text');
    }
    expect(textOf('#grid th[data-col="preis"] small'), 'Zahl', reason: 'the first value says what the column is');
    expect(all('#grid tbody tr:not(.fresh)').length, 2);

    // A formula typed into the column to be: what it could go on with is proposed.
    twice(cell(0, 3));
    await until(() => has('#grid td input.edit'), what: 'the field');
    typing(the('#grid td input.edit'), '= menge*pr');
    await until(() => has('.suggest div'), what: 'the proposals');
    expect([for (final d in all('.suggest div code')) d.textContent], ['preis', 'PRODUKT(']);
    keyIn(the('#grid td input.edit'), 'Tab');
    await until(() => !has('.suggest'), what: 'the proposal taken');
    expect((the('#grid td input.edit') as web.HTMLInputElement).value, '= menge*preis');
    keyIn(the('#grid td input.edit'), 'Enter');
    await until(() => has('#grid th[data-col="spalte4"]') && cell(0, 3).textContent == '10', what: 'the calculated column');

    // A double click on a head names the column anew.
    twice(the('#grid th[data-col="spalte4"]'));
    await until(() => has('#grid th input.colname'), what: 'the field for the name');
    typeIn(the('#grid th input.colname'), 'wert');
    await until(() => has('#grid th[data-col="wert"]'), what: 'the new name');

    // The menu of a head: sorted from it; a line that opens others shows them.
    menuAt(the('#grid th[data-col="artikel"]'));
    await until(() => has('.menu button[data-id="sort.up"]'), what: 'the menu');
    expect(has('.menu button[data-id="drop.column"]'), isTrue);
    press(the('.menu button[data-id="sort.up"]'));
    await until(() => !has('.menu') && cell(0, 0).textContent == 'Mutter', what: 'the rows sorted');
    press(the('#grid th[data-col="menge"] .more'));
    await until(() => has('.menu button[data-id="type"]'), what: 'the menu from the head');
    press(the('.menu button[data-id="type"]'));
    await until(() => has('.menu button[data-id="type.Int64"]'), what: 'the types');
    expect(the('.menu button.on').getAttribute('data-id'), 'type.Float64');
    press(the('.menu button[data-id="type.Int64"]'));
    await until(() => textOf('#grid th[data-col="menge"] small') == 'Zahl (ganz)', what: 'the type');
    // A press beside a menu closes it.
    menuAt(the('#grid tbody tr th'));
    await until(() => has('.menu button[data-id="row.below"]'), what: 'the menu of a row');
    press(the('.menuback'));
    await until(() => !has('.menu'));
    menuAt(cell(0, 0));
    await until(() => has('.menu button[data-id="row.twice"]'), what: 'the menu of a cell');
    press(the('.menu button[data-id="row.twice"]'));
    await until(() => all('#grid tbody tr:not(.fresh)').length == 3, what: 'the row twice');

    // A formula that is none stays in the line with what is wrong with it.
    press(the('#grid th[data-col="wert"]'));
    await until(() => (the('.formula input') as web.HTMLInputElement).value == '= menge*preis', what: 'the formula of the column picked');
    typeIn(the('.formula input'), '= menge*nichts');
    await until(() => has('.bar .warn', 'Nicht übernommen'), what: 'what is wrong');
    expect((the('.formula input') as web.HTMLInputElement).value, '= menge*nichts');
    typeIn(the('.formula input'), '= menge*preis*2');
    await until(() => !has('.bar .warn'), what: 'the formula taken');

    // Tables at the foot: + makes one, a double click names it.
    press(the('#sheets .tab.add'));
    await until(() => has('.dialog input'), what: 'the question');
    typeIn(the('.dialog input'), 'Preise');
    await until(() => has('#sheets .tab.on') && the('#sheets .tab.on').textContent == 'Preise', what: 'the new table');
    twice(the('#sheets .tab.on'));
    await until(() => has('#sheets input.tabname'), what: 'the field for the name');
    typeIn(the('#sheets input.tabname'), 'Liste');
    await until(() => has('#sheets .tab.on') && the('#sheets .tab.on').textContent == 'Liste', what: 'the new name');
    menuAt(the('#sheets .tab.on'));
    await until(() => has('.menu button[data-id="delete"]'), what: 'the menu of a table');
    press(the('.menu button[data-id="delete"]'));
    await until(() => has('.dialog'), what: 'the question');
    press(the('.dialog button', 'OK'));
    await until(() => [for (final t in all('#sheets .tab')) t.textContent].join(' ') == 'Bestand +', what: 'the table gone');
  });

  test('a table made from another is set up in the line above its grid', () async {
    app.go(const Place('neu', Level.data, 'Bestand'));
    await app.settled;
    await until(() => has('#grid th[data-col="wert"]'), what: 'the table');
    /// Drags the button of a column into a place for columns, as the mouse does.
    void drag(String column, web.HTMLElement to) {
      final carried = web.DataTransfer();
      the('button.chip[data-drag="$column"]').dispatchEvent(web.DragEvent('dragstart', web.DragEventInit(bubbles: true, dataTransfer: carried)));
      expect(carried.getData('text/plain'), column);
      to.dispatchEvent(web.DragEvent('dragover', web.DragEventInit(bubbles: true, cancelable: true, dataTransfer: carried)));
      expect(to.classList.contains('over'), isTrue);
      to.dispatchEvent(web.DragEvent('drop', web.DragEventInit(bubbles: true, cancelable: true, dataTransfer: carried)));
    }

    web.HTMLElement well(String name) => all('.bar .well').firstWhere((w) => w.querySelector('small')?.textContent == name);

    // Grouped from the menu of a column: a new table, one row for each article.
    the('#grid th[data-col="artikel"]').dispatchEvent(web.MouseEvent('contextmenu', web.MouseEventInit(bubbles: true, cancelable: true, clientX: 200, clientY: 200)));
    await until(() => has('.menu button', 'Gruppieren nach artikel'), what: 'the menu');
    press(the('.menu button[data-id="group.by"]'));
    await until(() => has('#sheets .tab.on') && the('#sheets .tab.on').textContent == 'Bestand_nach_artikel', what: 'the table made');
    await until(() => has('#grid th[data-col="Anzahl"]'), what: 'its columns');
    expect(has('.bar small', 'PivotTable aus'), isTrue);
    expect([for (final th in all('#grid thead tr:first-child th span')) th.textContent], ['artikel', 'Summe von menge', 'Summe von preis', 'Summe von wert', 'Anzahl', '+']);
    expect(has('#grid tbody tr.fresh'), isFalse, reason: 'its rows are what its source gives');
    await until(() => has('#grid td[data-at="1,0"]', 'Mutter'), what: 'its rows');
    await until(() => cell(1, 4).textContent == '2', what: 'the count of the group');
    // What it is grouped by and the values taken stand in two places above it; a column
    // dragged into »Werte« is a value more, and taken another way from its menu there.
    List<String?> held(String name) => [for (final b in all('.bar .well button')) if (well(name).contains(b)) b.textContent];
    expect(held('Zeilen'), ['artikel ×']);
    expect(held('Werte'), ['Summe von menge ▾', 'Summe von preis ▾', 'Summe von wert ▾', 'Anzahl ▾']);
    drag('menge', well('Werte'));
    await until(() => has('#grid th[data-col="Summe von menge_2"]'), what: 'the value');
    press(the('.well button', 'Summe von menge_2: Summe von menge ▾'));
    await until(() => has('.menu button', 'Mittelwert'), what: 'the ways to take it');
    press(the('.menu button[data-id="remove"]'));
    await until(() => !has('#grid th[data-col="Summe von menge_2"]'), what: 'the value gone');
    // A field ticked off leaves, ticked again it is summed, as in Excel's field list.
    expect(the('button[data-id="field.wert"]').textContent, '☑ wert');
    press(the('button[data-id="field.wert"]'));
    await until(() => !has('#grid th[data-col="Summe von wert"]'), what: 'the field ticked off');
    press(the('button[data-id="field.wert"]'));
    await until(() => has('#grid th[data-col="Summe von wert"]'), what: 'the field ticked');
    // A condition on the rows of the source, in words.
    typeIn(the('.bar input[placeholder^="Filter"]'), 'artikel = Schraube');
    await until(() => all('#grid tbody tr').length == 1 && cell(0, 0).textContent == 'Schraube', what: 'the rows the condition leaves');
    // How a value is taken, from the menu of its column.
    press(the('#grid th[data-col="Summe von preis"] .more'));
    await until(() => has('.menu button[data-id="sum.as"]'), what: 'the menu of a value');
    press(the('.menu button[data-id="sum.as"]'));
    await until(() => has('.menu button', 'Maximum'), what: 'the ways');
    expect(the('.menu button.on').textContent, contains('Summe'));
    press(the('.menu button', 'Maximum'));
    await until(() => has('#grid th[data-col="Maximum von preis"]') && the('#grid th[data-col="Maximum von preis"]').title == 'Maximum von preis je Gruppe', what: 'the value taken another way, and named so');
  });

  test('help while working: commands by name, a formula tried as it is typed, what a column holds, the changes, pasted cells', () async {
    app.go(const Place('neu', Level.data, 'Bestand'));
    await app.settled;
    await until(() => has('#grid th[data-col="wert"]'), what: 'the table');
    void typing(web.HTMLElement field, String text) {
      (field as web.HTMLInputElement)
        ..focus()
        ..value = text
        ..setSelectionRange(text.length, text.length);
      field.dispatchEvent(web.Event('input', web.EventInit(bubbles: true)));
    }

    List<String?> column(int k) => [for (final td in all('#grid tbody tr:not(.fresh) td[data-at\$=",$k"]')) td.textContent];

    // Ctrl+K puts the cursor into the field for commands; what fits is proposed, and a
    // proposal pressed is done at once.
    final command = the('header input.command') as web.HTMLInputElement;
    keyIn(web.document.body!, 'k', ctrl: true);
    expect(web.document.activeElement, command);
    typing(command, 'sort menge');
    await until(() => has('.suggest div', 'menge › ${W.sortDown}'), what: 'the commands that fit');
    the('.suggest div', 'menge › ${W.sortDown}').dispatchEvent(web.MouseEvent('mousedown', web.MouseEventInit(bubbles: true, cancelable: true)));
    await until(() => the('#grid th[data-col="menge"] span').textContent == 'menge ▼', what: 'the rows sorted');
    expect((command.value, has('.suggest')), ('', false));
    // Enter does the first that fits.
    typing(command, 'sortierung aufheben');
    await until(() => has('.suggest div', 'menge › Sortierung aufheben'), what: 'the command');
    keyIn(command, 'Enter');
    await until(() => the('#grid th[data-col="menge"] span').textContent == 'menge', what: 'the order as it was');

    // A formula being typed: the columns it names have their colours, what it would give
    // stands in the column before it is taken, and a press on a head writes its column.
    press(the('#grid th[data-col="wert"]'));
    await until(() => has('.formula input') && (the('.formula input') as web.HTMLInputElement).value == '= menge*preis*2', what: 'the formula of the column');
    expect((the('#grid th[data-col="menge"]').classList.contains('t0'), the('#grid th[data-col="preis"]').classList.contains('t1')), (true, true));
    final was = column(3);
    typing(the('.formula input'), '= menge + ');
    await until(() => has('.formula .warn', 'So nicht'), what: 'what is wrong with the half formula');
    press(the('#grid th[data-col="preis"]'));
    await until(() => (the('.formula input') as web.HTMLInputElement).value == '= menge + preis', what: 'the column written into the formula');
    expect(web.document.activeElement, the('.formula input'));
    await until(() => has('#grid td.preview'), what: 'the preview in the column');
    expect((has('.formula button[data-id="take"]'), the('#grid th[data-col="preis"]').classList.contains('t1')), (true, true));
    expect(column(3), isNot(was));
    // Escape lets it go: the column is as it was.
    keyIn(the('.formula input'), 'Escape');
    await until(() => !has('#grid td.preview'), what: 'the preview gone');
    expect(column(3), was);
    expect((the('.formula input') as web.HTMLInputElement).value, '= menge*preis*2');

    // Beside the data: what the picked column holds; a press on a value filters.
    expect(has('#side .item'), isFalse);
    press(await inRibbon(app, 'card'));
    press(the('#grid th[data-col="artikel"]'));
    await until(() => has('#side .item', 'Mutter'), what: 'the values of the column');
    final rows = all('#grid tbody tr:not(.fresh)').length;
    expect(the('#side .item', 'Schraube').style.backgroundImage, contains('linear-gradient'));
    press(the('#side .item', 'Mutter'));
    await until(() => all('#grid tbody tr:not(.fresh)').length < rows && has('#side .item.on', 'Mutter'), what: 'the rows of the value');
    expect((the('#grid tr.filters th:nth-child(2) input') as web.HTMLInputElement).value, '= Mutter');
    press(the('#side .item.on'));
    await until(() => all('#grid tbody tr:not(.fresh)').length == rows, what: 'all rows again');
    press(await inRibbon(app, 'card'));
    await until(() => !has('#side .item'), what: 'the side empty');

    // The changes so far: one is looked at, and the look is left again.
    press(await inRibbon(app, 'history'));
    await until(() => has('#side .item.on', 'Stand von jetzt'), what: 'the history');
    press(all('#side .item')[1]);
    await until(() => has('.bar b', 'Stand nach:'), what: 'the state after a change');
    expect(has('#sheets'), isFalse);
    press(the('.bar button[data-id="now"]'));
    await until(() => !has('.bar b', 'Stand nach:') && has('#sheets .tab.on'), what: 'the data as it is');
    press(await inRibbon(app, 'history'));

    // At the start, cells pasted are a table.
    press(await inRibbon(app, 'start'));
    await until(() => has('#landing'), what: 'the start');
    final copied = web.DataTransfer()..setData('text/plain', 'stadt\teinwohner\nKiel\t247,5\nBonn\t330\n');
    web.document.body!.dispatchEvent(web.ClipboardEvent('paste', web.ClipboardEventInit(bubbles: true, cancelable: true, clipboardData: copied)));
    await until(() => has('#grid th[data-col="einwohner"]'), what: 'the table pasted');
    expect((cell(0, 0).textContent, cell(0, 1).textContent, cell(1, 1).textContent), ('Kiel', '247,5', '330'));
  });

  test('a suggestion makes an analysis with its chart, drawn in the page and there again when it is shown anew', () async {
    await app.backend.call('new_table', {'store': 'plan', 'name': 'Umsatz', 'text': 'region\tamount\tdate\nNord\t10\t2026-01-05\nSüd\t20\t2026-01-20\nNord\t5\t2026-02-03\nOst\t7\t2026-02-10\n'});
    app.go(const Place('plan', Level.data, 'Umsatz'));
    await until(() => has('a[data-id="suggest.sum"]', 'Summe von amount je region'), what: 'the suggestion');
    press(the('a[data-id="suggest.sum"]'));
    await until(() => has('figure.chart svg'), what: 'the chart');
    expect(the('figure.chart').textContent, allOf(contains('amount je region'), contains('Süd')));
    expect(all('figure.chart svg rect').length, greaterThan(3));
    expect(has('figure.chart button[data-id="chart.save"]', W.saveChart), isTrue);
    app.go(const Place('plan', Level.data, 'Umsatz'));
    await until(() => !has('figure.chart'), what: 'the table of data, without a chart');
    app.go(const Place('plan', Level.data, 'amount_je_region'));
    await until(() => has('figure.chart svg'), what: 'the chart again');
  });

  test('the gallery: every kind of part is drawn with its words, in a window as low as a chat gives it', () async {
    web.document.head!.append(web.HTMLStyleElement()..textContent = 'html, body { height: 640px; }');
    app.show(gallery);
    await until(() => has('*', 'Ton brand'), what: 'the gallery');
    final text = web.document.body!.textContent!;
    final typed = [for (final e in all('input')) (e as web.HTMLInputElement).value];
    for (final word in galleryWords()) {
      expect(text.contains(word) || typed.contains(word), isTrue, reason: 'not drawn: $word');
    }
    for (final id in ['gallery.on', 'gallery.off', 'gallery.menu', 'gallery.ribbon']) {
      expect(has('button[data-id="$id"]'), isTrue, reason: 'no button $id');
    }
    // The ribbon: its tabs as a reader of the screen knows them, the one chosen, its groups.
    expect([for (final t in all('#band [role="tab"]')) t.textContent], ['Datei', 'Reiter eins', 'Reiter zwei', 'Reiter im Zusammenhang']);
    expect(the('#band [aria-selected="true"]').textContent, 'Reiter eins');
    expect([for (final g in all('#band [role="group"]')) g.getAttribute('aria-label')], ['Gruppe eins', 'Gruppe zwei']);
    expect(the('button[data-id="gallery.off"]').hasAttribute('disabled'), isTrue);
    expect(has('#grid'), isTrue, reason: 'the grid');
    // As a reader of the screen knows a grid: rows counted, each row with its place.
    expect(the('table[role="grid"]').getAttribute('aria-rowcount'), '${2 + 3}');
    expect([for (final tr in all('table[role="grid"] tr[aria-rowindex]')) tr.getAttribute('aria-rowindex')], ['3', '4', '5']);
    expect(all('table[role="grid"] th[scope="row"]').length, 3);
    expect(has('#landing'), isTrue, reason: 'the landing');
    app.show(null);
    await until(() => !has('*', 'Ton brand'), what: 'the app again');
  });
}
