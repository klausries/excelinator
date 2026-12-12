/// What the tests of the app share: a server of their own on a workspace of their
/// own, a host that answers as told, and ways to find parts of a screen.
library;

import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:xl_app_core/xl_app_core.dart';

/// The root of the repository (the tests run in `app/core`).
final root = Directory.current.path.replaceFirst(RegExp(r'/app/core$'), '');

/// The server program: `XL_MCP`, or what `cargo build --profile quick -p xl-mcp` built.
String get program => Platform.environment['XL_MCP'] ?? '$root/target/quick/xl-mcp';

class Server {
  Server(this.process, this.workspace, this.base);
  final Process process;
  final Directory workspace;
  final Uri base;

  /// A server on a new workspace that holds a test workbook.
  static Future<Server> start([String workbook = 'model.xlsx']) async {
    final workspace = await Directory.systemTemp.createTemp('xl-app-');
    File('$root/app/core/test/data/$workbook').copySync('${workspace.path}/$workbook');
    final process = await Process.start(program, ['--app', workspace.path, '--port', '0']);
    final line = await process.stdout.transform(utf8.decoder).transform(const LineSplitter()).firstWhere((l) => l.startsWith('listening on '));
    return Server(process, workspace, Uri.parse('${line.substring('listening on '.length)}/'));
  }

  void stop() {
    process.kill();
    workspace.deleteSync(recursive: true);
  }
}

/// The server over stdin and stdout, as a chat on this machine starts it: it works on
/// paths, without a workspace.
class Stdio {
  Stdio(this.process) : _lines = StreamIterator(process.stdout.transform(utf8.decoder).transform(const LineSplitter()));
  final Process process;
  final StreamIterator<String> _lines;
  var _id = 0;
  Future<void> _last = Future.value();

  static Future<Stdio> start() async => Stdio(await Process.start(program, []));

  /// One request and its answer; one after the other.
  Future<Json> mcp(String method, Json params) {
    final answer = _last.then((_) async {
      process.stdin.writeln(jsonEncode({'jsonrpc': '2.0', 'id': ++_id, 'method': method, 'params': params}));
      await _lines.moveNext();
      return jsonDecode(_lines.current) as Json;
    });
    _last = answer;
    return answer;
  }
}

/// A person who answers what they were told to, in order, and keeps what they got.
class TestHost implements Host {
  final answers = <String?>[];
  final delivered = <Json>[];
  (String, List<int>)? file;

  @override
  Future<String?> ask(String question, {String initial = ''}) async => answers.removeAt(0);
  /// What they say to a question of yes or no.
  bool yes = true;

  @override
  Future<bool> confirm(String question) async {
    asked.add(question);
    return yes;
  }

  /// The questions of yes or no they were asked.
  final asked = <String>[];
  @override
  Future<(String, List<int>)?> pickWorkbook() async => file;
  @override
  void deliver(Json written) => delivered.add(written);

  /// What was put into the clipboard.
  final copied = <String>[];

  @override
  Future<void> copy(String text) async => copied.add(text);

  /// What is kept for the next time.
  final kept = <String, String>{};

  @override
  String? recall(String key) => kept[key];

  @override
  void remember(String key, String? value) => value == null ? kept.remove(key) : kept[key] = value;
}

/// Every part of a list of parts, those inside others too.
Iterable<Part> every(Iterable<Part> parts) sync* {
  for (final p in parts) {
    yield p;
    // (What a button holds in its menu is there to be pressed too.)
    if (p is Act) yield* every(p.menu);
    if (p is Parts) yield* every(p.kids);
    if (p is Listing) yield* every(p.rows.expand((r) => r.cells));
    if (p is Diagram) yield* every(p.boxes.map((b) => b.act));
  }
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

extension Find on Screen {
  /// (The ribbon with all its tabs: each command is a tab and a press away.)
  Iterable<Part> get parts => every([...head, ...?ribbon?.all, ...side, ...main, ...foot]);

  /// The button or link with a label (or the start of one).
  Act act(String label) {
    final acts = parts.whereType<Act>().toList();
    // By what it does ([Act.id]), else by its words ([W]).
    return acts.where((a) => a.id == label || a.label == label).firstOrNull ?? acts.firstWhere((a) => a.label.startsWith(label), orElse: () => throw StateError('no act "$label" among ${acts.map((a) => a.label).toList()}'));
  }

  bool has(String label) => parts.whereType<Act>().any((a) => a.id == label || a.label.startsWith(label));

  /// Everything written on the screen outside the grids.
  String get words => parts.whereType<Words>().map((w) => w.text).join('\n');

  DataGrid get grid => parts.whereType<DataGrid>().single;
  SheetGrid get sheet => parts.whereType<SheetGrid>().single;

  /// The line that takes logic or a cell's content.
  Entry get formula => every(main.whereType<Parts>().where((p) => p.lay == Lay.formula)).whereType<Entry>().single;
}

extension Read on DataGrid {
  int col(String name) => cols.indexWhere((c) => c.name == name);
  Cell at(int row, String name) => cell(row, col(name));

  /// The rows there are (the last line of a grid may be the row to be).
  int get count => rows - (fresh ? 1 : 0);
  List<String> column(String name) => [for (var r = 0; r < count; r++) at(r, name).text];

  /// The columns there are (the last may be the column to be).
  List<String> get names => [for (final c in cols) if (!c.fresh) c.name];

  /// A line of the menu of a column's head, or of a row's (found by how it begins).
  Act ofColumn(String name, String label) => pick(menu!(-1, col(name)), label);
  Act ofRow(int row, String label) => pick(menu!(row, -1), label);
}

/// The line of a menu that begins with `label`, those of the menus it opens too.
Act pick(List<Act> menu, String label) {
  Iterable<Act> all(List<Act> m) => m.expand((a) => [a, ...all(a.menu)]);
  return all(menu).firstWhere((a) => a.label.startsWith(label), orElse: () => throw StateError('no line "$label" among ${all(menu).map((a) => a.label).toList()}'));
}
