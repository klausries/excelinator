/// The engine in the page itself: the WebAssembly module `xlcells.wasm` in a worker
/// (`web/engine.js`), with the files of the workspace kept in the worker's memory. No
/// server: what [HttpBackend] asks of one, this asks of the module.
library;

import 'dart:async';
import 'dart:convert';
import 'dart:js_interop';
import 'dart:js_interop_unsafe';
import 'dart:typed_data';

import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';

@JS('showDirectoryPicker')
external JSPromise<JSObject> _showDirectoryPicker(JSAny? options);

bool get _canPick => globalContext.has('showDirectoryPicker');

extension on JSAny {
  /// Sets a member of a JS object (for what `jsify` does not carry: a handle).
  void operator []=(String key, JSAny? value) => (this as JSObject).setProperty(key.toJS, value);
}

extension type _Answer(JSObject _) implements JSObject {
  external int? get id;
  external String? get changed;
  external bool? get readOnly;
  external String? get saveError;
  external JSAny? get ok;
  external String? get err;
}

class WasmBackend extends Backend {
  /// [worker] is the address of `engine.js`, [wasm] that of the module (as the worker
  /// sees it: a whole address).
  WasmBackend({required String worker, required String wasm, this.workspace = '/work'}) : _worker = web.Worker(worker.toJS) {
    _worker.onmessage = ((web.MessageEvent e) {
      final a = e.data as _Answer;
      if (a.readOnly == true) {
        readOnly = true;
        return;
      }
      if (a.saveError != null) return onSaveError?.call(a.saveError!);
      if (a.id == null) return onChanged?.call(a.changed ?? '');
      final done = _waiting.remove(a.id);
      a.err == null ? done?.complete(a.ok) : done?.completeError(Failure(a.err!));
    }).toJS;
    _worker.onerror = ((web.Event e) {
      for (final w in _waiting.values) {
        w.completeError(Failure('the engine could not be started'));
      }
      _waiting.clear();
    }).toJS;
    ready = _send({'kind': 'init', 'wasm': wasm});
  }

  /// The directory of the module's files that is the workspace.
  final String workspace;
  final web.Worker _worker;
  final _waiting = <int, Completer<JSAny?>>{};
  var _id = 0;

  /// Done when the module is started.
  late final Future<void> ready;

  Future<JSAny?> _send(Map<String, Object?> message) {
    final done = _waiting[++_id] = Completer<JSAny?>();
    _worker.postMessage({...message, 'id': _id}.jsify());
    return done.future;
  }

  @override
  Future<Json> call(String op, [Json args = const {}]) async {
    await ready;
    final answer = await _send({
      'kind': 'call',
      'fn': 'app_call',
      'args': [workspace, op, jsonEncode(args)],
    });
    return jsonDecode((answer as JSString).toDart) as Json;
  }

  /// A file of the workspace is written (a workbook the person chose, say).
  Future<void> write(String name, List<int> bytes) => _send({'kind': 'write', 'path': '$workspace/$name', 'bytes': Uint8List.fromList(bytes)});

  /// The content of a file of the workspace; null if there is none.
  Future<Uint8List?> read(String name) async => ((await _send({'kind': 'read', 'path': '$workspace/$name'})) as JSUint8Array?)?.toDart;

  /// The names in a directory of the workspace; null if there is none.
  Future<List<String>?> list([String dir = '']) async => ((await _send({'kind': 'list', 'path': '$workspace/$dir'})) as JSArray<JSString>?)?.toDart.map((n) => n.toDart).toList();

  @override
  Future<void> Function(String, List<int>) get upload => write;

  /// Keeps the files of the workspace in the browser's own store for this site under
  /// `name`, from now on, and takes what was left there last time ([clear]: nothing of it).
  Future<void> mount(String name, {bool clear = false}) async {
    await ready;
    await _send({'kind': 'mount', 'name': name, 'clear': clear});
  }

  /// Serves the bridge at [url] (`xl.py` on this machine): what an agent asks is done
  /// here, on the folder of the machine it names, which is the workspace from then on
  /// ([folder]: the one to begin with). [onChanged] is told after each of its lines.
  Future<void> attend(String url, {String? folder}) async {
    await ready;
    await _send({'kind': 'attend', 'url': url, 'folder': folder});
  }

  /// The folder is open in another tab that changes it: here it is only read.
  bool readOnly = false;

  /// After a line of the bridge: the folder of the machine it was done on.
  void Function(String folder)? onChanged;

  /// Told when what changed could not be written where the files are kept.
  void Function(String why)? onSaveError;

  /// Done when everything that changed is written where the files are kept.
  Future<void> saved() => _send({'kind': 'saved'});

  /// A folder of the machine as the workspace, where the browser can do that (Chrome, Edge).
  @override
  Future<bool> Function()? get openFolder => _canPick
      ? () async {
          final JSObject folder;
          try {
            folder = await _showDirectoryPicker({'mode': 'readwrite'}.jsify()).toDart;
          } catch (_) {
            return false; // the person would rather not
          }
          await ready;
          final done = _waiting[++_id] = Completer<JSAny?>();
          _worker.postMessage({'kind': 'mount', 'id': _id}.jsify()!..['folder'] = folder);
          await done.future;
          return true;
        }
      : null;

  void close() => _worker.terminate();
}
