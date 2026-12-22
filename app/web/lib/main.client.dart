/// The app as a page. Served by the server (`/app/<token>/`) it talks to that server;
/// shown by a chat in a frame (an MCP App) it talks through the chat's host.
library;

import 'dart:convert';
import 'dart:js_interop';

import 'package:jaspr/client.dart';
import 'package:web/web.dart' as web;
import 'package:xl_app_core/xl_app_core.dart';

import 'host.dart';
import 'surface.dart';
import 'wasm_backend.dart';

@JS('JSON.stringify')
external JSString _stringify(JSAny? value);

@JS('JSON.parse')
external JSAny? _parse(JSString text);

final _colours = web.HTMLStyleElement();

void main() {
  web.document.head!.append(_colours..textContent = cssVariables());
  final token = RegExp(r'/app/([^/]+)/').firstMatch(web.window.location.pathname)?[1];
  if (token != null) {
    _inBrowser(token);
  } else if (web.window.parent != null && web.window.parent != web.window) {
    _inChat();
  } else {
    _alone();
  }
}

/// The page on its own, from any place that serves its files: the engine is the
/// WebAssembly module beside it, the files of the workspace are in the page.
void _alone() {
  final at = Uri.base;
  final engine = WasmBackend(worker: at.resolve('engine.js').toString(), wasm: at.resolve('xlcells.wasm').toString());
  // What the engine wrote is a file in the page: it is handed to the browser to keep.
  final host = PageHost((_) {});
  final app = App(engine, AloneHost(host, engine));
  final where = web.window.location;
  var written = where.hash;
  app.listen(() {
    final hash = app.place.hash;
    if (hash == written || app.busy > 0) return;
    written = hash;
    if (where.hash != hash && !(where.hash.isEmpty && hash == '#/')) where.hash = hash;
  });
  web.window.addEventListener('hashchange', ((web.Event _) {
    if (where.hash == written) return;
    written = where.hash;
    app.go(Place.parse(where.hash));
  }).toJS);
  app.place = Place.parse(where.hash);
  runApp(Surface(app, host));
  _installable(at);
  engine.onSaveError = (why) => app.say('Nicht gespeichert: Der Browser hat die Änderung nicht ablegen können ($why). Bitte die Seite nicht schließen und »Als Excel-Datei speichern« nutzen.', error: true);
  _bridge(at.resolve('bridge/')).then((bridge) {
    if (bridge == null) {
      // The files of last time, kept in the browser for this site; the app starts on them.
      return engine.mount('excelinator');
    }
    // Beside the bridge (`xl.py`) the workspace is a folder of the machine, and what an
    // agent does there is shown as it happens.
    engine.onChanged = (_) => app.start();
    return engine.attend(bridge.$1, folder: bridge.$2);
  }).catchError((Object _) {}).whenComplete(app.start);
}

/// The page can be installed and starts without the network: its manifest, and the
/// worker that keeps its files (`sw.js`).
void _installable(Uri at) {
  web.document.head!.append(
    web.HTMLLinkElement()
      ..rel = 'manifest'
      ..href = at.resolve('manifest.webmanifest').toString(),
  );
  if (web.window.isSecureContext) web.window.navigator.serviceWorker.register(at.resolve('sw.js').toString().toJS);
}

/// The bridge that serves this page, if one does: its address and the folder it begins with.
Future<(String, String?)?> _bridge(Uri url) async {
  try {
    final answer = await web.window.fetch('${url}hello'.toJS).toDart;
    if (!answer.ok) return null;
    final said = jsonDecode((await answer.text().toDart).toDart);
    return said is Map && said['bridge'] == 'excelinator' ? ('$url', said['folder'] as String?) : null;
  } catch (_) {
    return null;
  }
}

void _inBrowser(String token) {
  final at = web.window.location;
  final host = PageHost((url) => at.href = url);
  // (The key of the address went into a cookie when the page came: the calls carry none.)
  final app = App(HttpBackend(Uri.parse('${at.origin}/'), token: token == 'local' ? 'local' : 'me'), host);

  // The place of the app is the address of the page, both ways. Only a place the app
  // came to itself is written into the address (not one it is still on its way to); if
  // it only says more than the address (the first table of a store) it takes the
  // address's place in the history, any other is a step one can go back from.
  var written = at.hash;
  app.listen(() {
    final hash = app.place.hash;
    if (hash == written || app.busy > 0) return;
    written = hash;
    if (at.hash == hash || (at.hash.isEmpty && hash == '#/')) return;
    hash.startsWith(at.hash) && at.hash.length > 2 ? web.window.history.replaceState(null, '', hash) : at.hash = hash;
  });
  web.window.addEventListener('hashchange', ((web.Event _) {
    if (at.hash == written) return;
    written = at.hash;
    app.go(Place.parse(at.hash));
  }).toJS);

  // One server for several people: the history names who changed what. The name is
  // asked once and kept in this browser.
  if (token != 'local') {
    app.me = host.recall('name');
    // Where the server knows who one is (its access file), it says so: no question.
    app.backend.call('workspace').then((w) {
      if (w['who'] is String) return app.me = w['who'] as String;
      if (app.me != null) return null;
      return host.ask('Ihr Name (er steht im Verlauf bei Ihren Änderungen):').then((name) {
        if (name == null || name.trim().isEmpty) return null;
        host.remember('name', name.trim());
        return app.me = name.trim();
      });
    }).catchError((Object _) => null);
  }

  app.place = Place.parse(at.hash);
  app.start();
  // What someone else changes (another person, an agent) is seen here soon after.
  app.watch();
  runApp(Surface(app, host));
}

void _inChat() {
  late final ChatBackend chat;
  chat = ChatBackend((m) => web.window.parent?.postMessage(_parse(jsonEncode(m).toJS), '*'.toJS));
  final host = PageHost((url) => chat.request('ui/open-link', {'url': url}));
  final app = App(chat, host);
  web.window.addEventListener('message', ((web.MessageEvent e) {
    // Only the host of the page answers it, not another frame that knows this window.
    if (!(e.source as JSAny?).strictEquals(web.window.parent as JSAny?).toDart) return;
    final m = jsonDecode(_stringify(e.data).toDart);
    if (m is Map && m['jsonrpc'] == '2.0') chat.receive(m.cast());
  }).toJS);

  // The look and the room are the host's: its theme, and a height it can give.
  void fit() {
    _colours.textContent = cssVariables(chat.context['theme'] as String?);
    final room = (chat.context['containerDimensions'] as Map?) ?? const {};
    final most = (room['maxHeight'] as num?) ?? 640;
    final height = (room['height'] as num?) ?? (most < 640 ? most : 640);
    web.document.documentElement!.setAttribute('style', 'height:${height}px');
    chat.notify('ui/notifications/size-changed', {'width': web.window.innerWidth, 'height': height});
  }

  chat.onContext = fit;
  // In a conversation it is mostly the agent that changes the data: after each answer of a
  // tool the page looks whether the store is another now.
  chat.onResult = () => app.look();
  // The call that showed the app says where it starts.
  chat.onInput = (a) => app.go(Place(a['store'] as String?, Level.values.where((l) => l.name == a['level']).firstOrNull ?? Level.data, a['item'] as String?));
  runApp(Surface(app, host));
  chat.connect().then((_) {
    fit();
    app.start();
  });
}
