import 'dart:convert';

import 'package:http/http.dart' as http;

typedef Json = Map<String, dynamic>;

/// What a call of the interface says when it fails, in the server's words.
class Failure implements Exception {
  Failure(this.message);
  final String message;
  @override
  String toString() => message;
}

/// The interface of the server (see `crates/xl-mcp/src/api.rs`): the name of a call and
/// its arguments, the answer as JSON. How the call travels is the backend's business:
/// over HTTP, through a chat's host, or straight into the engine built into a program.
abstract class Backend {
  Future<Json> call(String op, [Json args = const {}]);

  /// Puts an Excel file into the workspace; null where that cannot be done.
  Future<void> Function(String name, List<int> bytes)? get upload => null;

  /// Whether the workspace is a folder that can be shown on this machine.
  bool get local => false;

  /// Whether the workspace holds a file of this name with just this content (then there is
  /// nothing to put into it); false where that is not known.
  Future<bool> holds(String name, List<int> bytes) async => false;

  /// Lets the person choose a folder of their machine as the workspace (its files are
  /// read, and what changes is written into it); whether they chose one. Null where
  /// that cannot be done.
  Future<bool> Function()? get openFolder => null;
}

/// The server over HTTP: `POST <base>api/<token>/<call>` (`me` as the token: the key is
/// in the cookie the page came with).
class HttpBackend extends Backend {
  HttpBackend(this.base, {this.token = 'local', http.Client? client}) : _client = client ?? http.Client();

  /// The address of the server, ending in `/`.
  final Uri base;
  final String token;
  final http.Client _client;

  @override
  Future<Json> call(String op, [Json args = const {}]) async {
    final r = await _client.post(base.resolve('api/$token/$op'), body: jsonEncode(args));
    final answer = jsonDecode(utf8.decode(r.bodyBytes));
    if (r.statusCode != 200) throw Failure(answer is Map ? '${answer['error']}' : 'HTTP ${r.statusCode}');
    return answer as Json;
  }

  @override
  Future<void> Function(String, List<int>) get upload => (name, bytes) async {
    final r = await _client.put(base.resolve('files/$token/${Uri.encodeComponent(name)}'), body: bytes);
    if (r.statusCode != 200) throw Failure(r.body);
  };
}

/// What the app needs of the surface it runs on, besides drawing.
abstract class Host {
  /// A text asked of the person; null if they would rather not.
  Future<String?> ask(String question, {String initial = ''});

  Future<bool> confirm(String question);

  /// An Excel file the person chose: its name and content.
  Future<(String, List<int>)?> pickWorkbook();

  /// What an export wrote (`file`, and `url` where the server gives one): a browser
  /// fetches it, a desktop shows where it is.
  void deliver(Json written);

  /// A text into the clipboard (cells as Excel pastes them).
  Future<void> copy(String text);

  /// What was kept under `key` for the person here (their name, what they chose to see),
  /// from an earlier time; null if nothing was.
  String? recall(String key);

  /// Keeps `value` under `key` for the next time (null: forgets it).
  void remember(String key, String? value);
}
