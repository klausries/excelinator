/// The app without a server: the engine as a WebAssembly module in a worker of the
/// page, Polars in it, the files of the workspace in memory. The same calls as against
/// a server, in a browser without a screen.
@TestOn('browser')
library;

import 'dart:js_interop';
import 'dart:typed_data';

import 'package:test/test.dart';
import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';
import 'package:xl_app_web/host.dart';
import 'package:xl_app_web/wasm_backend.dart';

Future<Uint8List> fetched(String url) async {
  final r = await web.window.fetch(url.toJS).toDart;
  expect(r.ok, isTrue, reason: url);
  return (await r.arrayBuffer().toDart).toDart.asUint8List();
}

/// What lies at `path` in JSON: a name is a key of a map, a number a place in a list
/// (each step checked, none taken on trust).
Object? dig(Object? json, List<Object> path) {
  var at = json;
  for (final step in path) {
    at = switch (step) {
      final int k => (at as List)[k],
      _ => (at as Map)[step],
    };
  }
  return at;
}

void main() {
  late WasmBackend engine;
  late String files;

  setUpAll(() async {
    final server = spawnHybridUri('files.dart');
    files = await server.stream.first as String;
    // A worker is of the page's own origin: its script is fetched and given as it is.
    final script = web.Blob([(await fetched('$files/app/web/web/engine.js')).toJS].toJS, web.BlobPropertyBag(type: 'text/javascript'));
    final watch = Stopwatch()..start();
    engine = WasmBackend(worker: web.URL.createObjectURL(script), wasm: '$files/app/web/web/xlcells.wasm');
    await engine.ready;
    // ignore: avoid_print
    print('the module is fetched and started in ${watch.elapsedMilliseconds} ms');
    await engine.write('model.xlsx', await fetched('$files/app/core/test/data/model.xlsx'));
  });

  tearDownAll(() => engine.close());

  test('a workbook becomes a store, read and changed, calculated by Polars in the module', () async {
    expect(list((await engine.call('workspace'))['files']).single['name'], 'model.xlsx');
    final opened = await engine.call('open', {'file': 'model.xlsx'});
    final store = opened['store'] as String;
    expect(await engine.list('$store/data'), ['Model.parquet', 'Sales.parquet']);
    var rows = await engine.call('rows', {'store': store, 'region': 'Sales', 'offset': 0, 'limit': 2});
    expect(dig(rows, ['rows', 0]), {'item': 'item0', 'qty': 1, 'price': 2, 'amount': 2.38});
    // A value changed: what depends on it is calculated from the notes.
    await engine.call('patch', {
      'store': store,
      'region': 'Sales',
      'patch': {
        'set': [
          {'row': 0, 'column': 'qty', 'value': 10},
        ],
      },
    });
    rows = await engine.call('rows', {'store': store, 'region': 'Sales', 'offset': 0, 'limit': 2});
    expect(dig(rows, ['rows', 0, 'amount']), 23.8);
    // Another formula for the column.
    await engine.call('set_logic', {'store': store, 'region': 'Sales', 'name': 'amount', 'logic': '=[@qty]*[@price]*2'});
    rows = await engine.call('rows', {'store': store, 'region': 'Sales', 'offset': 0, 'limit': 2});
    expect([dig(rows, ['rows', 0, 'amount']), dig(rows, ['rows', 1, 'amount'])], [40, 8]);
    // What cannot be is said in the engine's words.
    await expectLater(engine.call('rows', {'store': store, 'region': 'Nothing'}), throwsA(isA<Failure>().having((f) => f.message, 'message', contains('Nothing'))));
  });

  test('the app itself runs on the module', () async {
    final app = App(engine, PageHost((_) {}));
    app.start();
    await app.settled;
    app.go(Place.parse('#/model.xlsx.store/data/Sales'));
    await app.settled;
    expect(app.rows.length, 4);
    expect(app.rows.first['amount'], 40);
    app.close();
  });

  test('the Parquet file of a table can be taken out, with its note', () async {
    final bytes = (await engine.read('model.xlsx.store/data/Sales.parquet'))!;
    expect(String.fromCharCodes(bytes.sublist(0, 4)), 'PAR1');
    expect(String.fromCharCodes(bytes), contains('"region":"Sales"'));
  });

  test('the data leaves its workbook and a new table looks it up, all in the page', () async {
    const store = 'model.xlsx.store';
    await engine.call('detach', {'store': store});
    expect((await engine.call('tables', {'store': store}))['workbook'], isFalse);
    expect(await engine.read('$store/workbook.xlsx'), isNull);
    await engine.call('set_logic', {'store': store, 'region': 'Sales', 'name': 'amount', 'logic': '=qty*price*3'});
    await engine.call('new_table', {
      'store': store,
      'name': 'Items',
      'columns': [
        {'name': 'item', 'dtype': 'String'},
      ],
    });
    await engine.call('patch', {
      'store': store,
      'region': 'Items',
      'patch': {
        'set': [
          {'row': 0, 'column': 'item', 'value': 'item1'},
        ],
      },
    });
    await engine.call('add_column', {'store': store, 'region': 'Items', 'name': 'total', 'logic': '=SUMIF(Sales[item], item, Sales[amount])'});
    final rows = await engine.call('rows', {'store': store, 'region': 'Items'});
    expect(dig(rows, ['rows', 0]), {'item': 'item1', 'total': 12});
    // A table made from another (grouped, with a value of each group), and it follows;
    // a column in another place, the table under another name: all by the Polars in the page.
    await engine.call('derive', {
      'store': store,
      'name': 'ByPrice',
      'spec': {
        'source': 'Sales',
        'join': {
          'table': 'Items',
          'on': [
            ['item', 'item'],
          ],
        },
        'filter': 'pl.col("qty") > 1',
        'group': ['price'],
        'values': [
          {'name': 'qty', 'column': 'qty', 'how': 'sum'},
          {'name': 'rows', 'how': 'count'},
          {'name': 'looked', 'column': 'total', 'how': 'max'},
        ],
      },
    });
    final sold = [for (final r in list((await engine.call('rows', {'store': store, 'region': 'Sales'}))['rows'])) r['qty'] as int];
    final many = sold.where((q) => q > 1);
    expect((await engine.call('rows', {'store': store, 'region': 'ByPrice'}))['rows'], [
      {'price': 2, 'qty': many.fold<int>(0, (a, b) => a + b), 'rows': many.length, 'looked': 12},
    ]);
    await engine.call('patch', {
      'store': store,
      'region': 'Sales',
      'patch': {
        'set': [
          {'row': 0, 'column': 'qty', 'value': 500},
        ],
      },
    });
    expect(dig(await engine.call('rows', {'store': store, 'region': 'ByPrice'}), ['rows', 0, 'qty']), [500, ...sold.skip(1).where((q) => q > 1)].fold<int>(0, (a, b) => a + b));
    await engine.call('move_column', {'store': store, 'region': 'Sales', 'name': 'amount', 'at': 0});
    await engine.call('rename_table', {'store': store, 'region': 'Sales', 'to': 'Orders'});
    final tables = list((await engine.call('tables', {'store': store}))['tables']);
    expect(dig(tables.firstWhere((t) => t['name'] == 'Orders'), ['columns', 0, 'name']), 'amount');
    expect(dig(tables.firstWhere((t) => t['name'] == 'ByPrice'), ['derived', 'source']), 'Orders');
    expect((await engine.call('words'))['polars'], contains('.cum_sum'));
  });

  test('Polars types and Polars expressions, in the page', () async {
    await engine.call('new_table', {
      'store': 'typed',
      'name': 'T',
      'columns': [
        {'name': 'n', 'dtype': 'Int8'},
        {'name': 'price', 'dtype': 'Decimal(8, 2)'},
        {'name': 'at', 'dtype': 'Datetime(us, Europe/Berlin)'},
      ],
    });
    await engine.call('patch', {
      'store': 'typed',
      'region': 'T',
      'patch': {
        'set': [
          {'row': 0, 'column': 'n', 'value': 3},
          {'row': 0, 'column': 'price', 'value': '2.50'},
          {'row': 0, 'column': 'at', 'value': '2026-07-01 12:00:00'},
        ],
      },
    });
    await engine.call('add_column', {'store': 'typed', 'region': 'T', 'name': 'total', 'logic': 'pl.col("n") * pl.col("price")'});
    await engine.call('add_column', {'store': 'typed', 'region': 'T', 'name': 'hour', 'logic': 'pl.col("at").dt.convert_time_zone("UTC").dt.hour()'});
    final rows = await engine.call('rows', {'store': 'typed', 'region': 'T'});
    expect(dig(rows, ['rows', 0, 'total']), '7.50');
    expect(dig(rows, ['rows', 0, 'hour']), 10, reason: 'noon in Berlin in summer is ten in UTC: the zones are in the module');
    await expectLater(engine.call('patch', {
      'store': 'typed',
      'region': 'T',
      'patch': {
        'set': [
          {'row': 0, 'column': 'n', 'value': 300},
        ],
      },
    }), throwsA(isA<Failure>().having((f) => f.message, 'message', contains('Int8'))));
  });

  test('the files are kept in the browser from one session to the next, and changes are taken back', () async {
    final script = web.Blob([(await fetched('$files/app/web/web/engine.js')).toJS].toJS, web.BlobPropertyBag(type: 'text/javascript'));
    WasmBackend session() => WasmBackend(worker: web.URL.createObjectURL(script), wasm: '$files/app/web/web/xlcells.wasm');
    final first = session();
    await first.mount('kept-test', clear: true);
    await first.write('model.xlsx', await fetched('$files/app/core/test/data/model.xlsx'));
    final store = (await first.call('open', {'file': 'model.xlsx'}))['store'] as String;
    await first.call('patch', {
      'store': store,
      'region': 'Sales',
      'patch': {
        'set': [
          {'row': 0, 'column': 'qty', 'value': 77},
        ],
      },
    });
    // A change is taken back and done again in the page (the states kept share their files).
    expect((await first.call('undo', {'store': store}))['undone'], 'rows of Sales');
    expect(dig(await first.call('rows', {'store': store, 'region': 'Sales'}), ['rows', 0, 'qty']), 1);
    expect((await first.call('redo', {'store': store}))['redone'], 'rows of Sales');
    await first.saved();
    first.close();

    // Another session: the same site finds what was left.
    final second = session();
    await second.mount('kept-test');
    expect(await second.list(), containsAll(['model.xlsx', store]));
    expect(dig(await second.call('rows', {'store': store, 'region': 'Sales'}), ['rows', 0, 'qty']), 77);
    // The history came along: what was done, by whom, and undo brings the old rows.
    final kept = await second.call('tables', {'store': store});
    expect((kept['undo'] as List).first, 'rows of Sales');
    expect([for (final j in list(kept['journal'])) j['kind']].take(3), ['redo', 'undo', 'change']);
    expect((await second.call('undo', {'store': store}))['undone'], 'rows of Sales');
    expect(dig(await second.call('rows', {'store': store, 'region': 'Sales'}), ['rows', 0, 'qty']), 1);
    await second.call('redo', {'store': store});
    // What is removed is gone there too.
    await second.call('detach', {'store': store});
    await second.saved();
    second.close();
    final third = session();
    await third.mount('kept-test');
    expect(await third.list(store), isNot(contains('workbook.xlsx')));
    expect((await third.call('tables', {'store': store}))['workbook'], isFalse);
    await third.mount('kept-test', clear: true);
    third.close();
  });
}
