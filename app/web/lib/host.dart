import 'dart:async';
import 'dart:js_interop';

import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';

import 'wasm_backend.dart';

/// Something the page asks the person: a text to type ([input]), or yes or no.
class Question {
  Question(this.text, this.initial, this.input);
  final String text;
  final String initial;
  final bool input;
  final done = Completer<String?>();
}

/// The page as the app's host. It asks in a dialog of its own (a frame in a chat may
/// not open the browser's), takes files through the browser's chooser, and hands what
/// was written to [open] (the browser fetches it; a chat's host opens the link).
class PageHost implements Host {
  PageHost(this.open);
  final void Function(String url) open;

  /// The question that waits for its answer, and who is told when there is one.
  Question? question;
  void Function()? changed;

  Future<String?> _put(Question q) {
    // (One that is asked still is answered with no: else what asked it waits for ever.)
    question?.done.complete(null);
    question = q;
    changed?.call();
    return q.done.future;
  }

  /// The person's answer; null if they would rather not.
  void answer(String? text) {
    final q = question;
    question = null;
    changed?.call();
    q?.done.complete(text);
  }

  @override
  Future<String?> ask(String question, {String initial = ''}) => _put(Question(question, initial, true));

  @override
  Future<bool> confirm(String question) async => await _put(Question(question, '', false)) != null;

  @override
  Future<(String, List<int>)?> pickWorkbook() {
    final done = Completer<(String, List<int>)?>();
    final input = web.HTMLInputElement()
      ..type = 'file'
      ..accept = '.xlsx,.xlsm,.xls,.parquet,.csv,.tsv';
    input.onchange = ((web.Event _) {
      final file = input.files?.item(0);
      if (file == null) return done.complete(null);
      file.arrayBuffer().toDart.then((b) => done.complete((file.name, b.toDart.asUint8List())), onError: done.completeError);
    }).toJS;
    input.addEventListener('cancel', ((web.Event _) => done.complete(null)).toJS);
    input.click();
    return done.future;
  }

  /// Kept in the browser (localStorage); where a frame may not, for this visit.
  final _visit = <String, String>{};

  @override
  String? recall(String key) {
    try {
      // (The name was kept under a key of its own before.)
      return web.window.localStorage.getItem('excelinator.$key') ?? (key == 'name' ? web.window.localStorage.getItem('name') : null) ?? _visit[key];
    } catch (_) {
      return _visit[key];
    }
  }

  @override
  void remember(String key, String? value) {
    value == null ? _visit.remove(key) : _visit[key] = value;
    try {
      value == null ? web.window.localStorage.removeItem('excelinator.$key') : web.window.localStorage.setItem('excelinator.$key', value);
    } catch (_) {}
  }

  @override
  Future<void> copy(String text) async {
    try {
      await web.window.navigator.clipboard.writeText(text).toDart;
    } catch (_) {
      throw 'Der Browser hat das Kopieren nicht zugelassen. Bitte noch einmal versuchen; über eine Adresse ohne https geht es nur mit Strg+C im Raster.';
    }
  }

  @override
  void deliver(Json written) {
    if (written['url'] case final String url) open(url);
  }
}

/// The host of the page on its own (see `WasmBackend`): it asks and picks as the page
/// does, and what was written is taken out of the engine's files and given to the
/// browser as a download.
class AloneHost implements Host {
  AloneHost(this.page, this.engine);
  final PageHost page;
  final WasmBackend engine;

  @override
  Future<String?> ask(String question, {String initial = ''}) => page.ask(question, initial: initial);

  @override
  Future<bool> confirm(String question) => page.confirm(question);

  @override
  Future<(String, List<int>)?> pickWorkbook() => page.pickWorkbook();

  @override
  Future<void> copy(String text) => page.copy(text);

  @override
  String? recall(String key) => page.recall(key);

  @override
  void remember(String key, String? value) => page.remember(key, value);

  @override
  void deliver(Json written) async {
    final name = written['file'];
    if (name is! String) return;
    final bytes = await engine.read(name);
    if (bytes == null) return;
    final link = web.HTMLAnchorElement()
      ..href = web.URL.createObjectURL(web.Blob([bytes.toJS].toJS))
      ..download = name.split('/').last;
    link.click();
    web.URL.revokeObjectURL(link.href);
  }
}
