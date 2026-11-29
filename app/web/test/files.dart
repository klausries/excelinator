/// For tests of the page that need files of the repository (the engine's module, test
/// workbooks): they are served from a small server on the side of the Dart VM, to any page.
library;

import 'dart:io';

import 'package:stream_channel/stream_channel.dart';

void hybridMain(StreamChannel<Object?> channel) async {
  final root = Directory.current.path.replaceFirst(RegExp(r'/app/web$'), '');
  final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
  server.listen((request) async {
    final file = File('$root${Uri.decodeComponent(request.uri.path)}');
    final response = request.response..headers.set('Access-Control-Allow-Origin', '*');
    if (request.uri.path.contains('..') || !file.existsSync()) {
      response.statusCode = 404;
    } else {
      response.headers.contentType = file.path.endsWith('.wasm') ? ContentType('application', 'wasm') : (file.path.endsWith('.js') ? ContentType('text', 'javascript') : ContentType.binary);
      await response.addStream(file.openRead());
    }
    await response.close();
  });
  channel.stream.listen(null, onDone: server.close);
  channel.sink.add('http://127.0.0.1:${server.port}');
}
