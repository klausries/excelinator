part of 'app.dart';

/// The inspector: beside the data, the value of the picked cell with all its parts. A list
/// is a small table of its elements (one to add, take away, move up), a struct a form
/// of its fields; what has parts of its own is opened by a click, and the line above says
/// how deep one is. Each change is a change of the cell at its path, as the server takes
/// it (`patch` with `path`): the column keeps its type.
extension _Inspect on App {
  /// Reads the picked cell anew (its value and type), where the inspector is shown.
  Future<void> _loadInspect() async {
    final at = pickedCell, t = table;
    if (beside != 'inspect' || at == null || t == null || t['kind'] == 'cells') {
      inspected = null;
      return;
    }
    final number = _row(at.$1)?.$2;
    if (number == null) {
      inspected = null;
      return;
    }
    try {
      final got = await backend.call('cell', {'store': place.store, 'region': place.item, 'row': number, 'column': at.$2});
      if (got['column'] != inspected?['column'] || got['row'] != inspected?['row'] || got['region'] != inspected?['region']) inspectPath = [];
      inspected = got;
    } catch (_) {
      inspected = null;
    }
  }

  /// Opens the inspector at the picked cell.
  void _inspect() => _do(() async {
    beside = 'inspect';
    await _loadInspect();
    _changed();
  });

  List<Part> _inspectSide() {
    final c = inspected;
    if (c == null) {
      return const [Words('Zelle', Tone.heading), Words('Eine Zelle anklicken: hier steht ihr Wert mit allen Teilen. Listen und Strukturen lassen sich hier in jeder Tiefe ändern.', Tone.hint)];
    }
    final column = '${c['column']}', row = (c['row'] as num).toInt();
    final Json rootType = (c['type'] as Map).cast();
    // Where one is: the steps of the path that still lead somewhere.
    var steps = <Object>[];
    Object? value = c['value'];
    Json type = rootType;
    for (final s in inspectPath) {
      final (next, nextType) = _into(value, type, s);
      if (nextType == null) break;
      steps = [...steps, s];
      value = next;
      type = nextType;
    }
    inspectPath = steps;

    Future<void> change(Json how) async {
      await _patch({
        'set': [
          {'row': row, 'column': column, ...how},
        ],
      }, (_) => 'Geändert: $column, Zeile ${row + 1}${how['path'] == '' ? '' : ' › ${how['path']}'}.');
    }

    final crumbs = <Part>[
      Act(column, id: 'inspect.top', () => _review(() => inspectPath = []), link: true, on: steps.isEmpty),
      for (final (k, s) in steps.indexed) ...[
        const Words('›', Tone.soft),
        Act(s is int ? '${s + 1}.' : '$s', () => _review(() => inspectPath = steps.sublist(0, k + 1)), link: true, on: k == steps.length - 1),
      ],
    ];
    final kind = '${type['kind']}';
    return [
      const Words('Zelle', Tone.heading),
      Words('$column, Zeile ${row + 1}', Tone.strong),
      Words(treeWords(rootType), Tone.soft),
      if (rootType['kind'] != 'plain' || steps.isNotEmpty) Parts(Lay.line, crumbs),
      if (kind == 'struct')
        Listing(const ['Feld', 'Wert'], [
          for (final f in list(type['fields']))
            ListRow([Words('${f['name']}', Tone.strong), _slot(value is Map ? value[f['name']] : null, (f['type'] as Map).cast(), [...steps, '${f['name']}'], change)]),
        ])
      else if (kind == 'list' || kind == 'array') ...[
        if (value is! List || value.isEmpty) const Words('Keine Elemente.', Tone.soft),
        if (value is List && value.isNotEmpty)
          Listing(const ['', 'Wert', ''], [
            for (final (k, v) in value.indexed)
              ListRow([
                Words('${k + 1}.', Tone.soft),
                _slot(v, (type['of'] as Map).cast(), [...steps, k], change),
                if (kind == 'list')
                  Parts(Lay.bar, [
                    if (k > 0) Act('↑', id: 'inspect.up', () => _do(() => change({'path': pathText(steps), 'move': [k, k - 1]})), tip: 'Ein Element nach oben'),
                    Act('✕', id: 'inspect.remove', () => _do(() => change({'path': pathText(steps), 'remove': k})), tip: 'Dieses Element entfernen'),
                  ])
                else
                  const Words(''),
              ]),
          ]),
        if (kind == 'list')
          Act(W.addElement, id: 'inspect.add', () => _do(() => change({'path': pathText(steps), 'insert': value is List ? value.length : 0, 'value': emptyOf((type['of'] as Map).cast())})), tip: 'Ein neues, leeres Element am Ende der Liste'),
      ] else ...[
        _slot(value, type, steps, change, alone: true),
        if (c['format'] != null) Words('Format: ${c['format']}', Tone.soft),
        if (c['logic'] != null) Words('Formel: =${de('${c['logic']}')}', Tone.soft),
      ],
    ];
  }

  /// One value in the inspector: what has parts is opened by a click; a value of a list
  /// of choices is picked; any other is typed.
  Part _slot(Object? value, Json type, List<Object> at, Future<void> Function(Json) change, {bool alone = false}) {
    final kind = '${type['kind']}';
    if (kind == 'struct' || kind == 'list' || kind == 'array') {
      final shown = shortOf(value, type);
      return Act(shown.isEmpty ? '(leer) …' : '$shown …', () => _review(() => inspectPath = at), link: true, tip: 'Öffnen: ${treeWords(type)}');
    }
    // The cell itself (no path): as a value of its column is typed.
    final path = pathText(at);
    Future<void> set(Object? v) => alone && at.isEmpty ? change({'value': v}) : change({'path': path, 'value': v});
    if (kind == 'enum') {
      return Pick([for (final v in (type['values'] as List?) ?? const <Object?>[]) ('$v', '$v')], value?.toString(), (v) => _do(() => set(v)));
    }
    final now = value == null ? '' : value is num ? germanNumber(value) : '$value';
    return Entry(now, (text) {
      if (text == now) return;
      _do(() => set(valueFor(text, type)));
    }, hint: treeWords(type), wide: alone);
  }
}

/// The step into a value and its type, where there is one.
(Object?, Json?) _into(Object? value, Json type, Object step) {
  final kind = type['kind'];
  if (step is int && (kind == 'list' || kind == 'array')) {
    return (value is List && step < value.length ? value[step] : null, value is List && step < value.length ? (type['of'] as Map).cast<String, Object?>() : null);
  }
  if (step is String && kind == 'struct') {
    final field = list(type['fields']).where((f) => f['name'] == step).firstOrNull;
    return (value is Map ? value[step] : null, field == null ? null : (field['type'] as Map).cast<String, Object?>());
  }
  return (null, null);
}

/// A path as the server reads it: `posten[2].menge`; a field with a dot, bracket or quote
/// in its name in quotes.
String pathText(List<Object> steps) {
  final out = StringBuffer();
  for (final s in steps) {
    if (s is int) {
      out.write('[$s]');
      continue;
    }
    final f = '$s';
    if (out.isNotEmpty) out.write('.');
    out.write(f.isEmpty || f.trim() != f || RegExp(r'[.\[\]"\\]').hasMatch(f) ? '"${f.replaceAll(r'\', r'\\').replaceAll('"', r'\"')}"' : f);
  }
  return '$out';
}

/// A new, empty value of a type (from the tree the server gives): an empty list, an
/// array of its length of empty values, a struct of empty fields.
Object? emptyOf(Json type) => switch (type['kind']) {
  'list' => <Object?>[],
  'array' => List<Object?>.filled((type['size'] as num?)?.toInt() ?? 0, emptyOf((type['of'] as Map).cast())),
  'struct' => {for (final f in list(type['fields'])) '${f['name']}': emptyOf((f['type'] as Map).cast())},
  _ => null,
};

/// What is typed as a value of a type of no parts: whole numbers and numbers as numbers
/// (a comma as the decimal point), wahr/falsch as truth values, nothing as empty; the
/// rest as text (the server checks it against the type and says what is wrong).
Object? valueFor(String text, Json type) {
  final t = text.trim();
  if (t.isEmpty) return null;
  final name = '${type['name'] ?? ''}';
  if (RegExp(r'^U?Int(8|16|32|64|128)$').hasMatch(name)) return int.tryParse(t) ?? switch (numberOf(t)) { final n? when n == n.roundToDouble() && n.abs() < 1e15 => n.round(), _ => t };
  if (name == 'Float32' || name == 'Float64') return numberOf(t) ?? t;
  if (name == 'Boolean') {
    return switch (t.toLowerCase()) {
      'wahr' || 'true' || 'ja' => true,
      'falsch' || 'false' || 'nein' => false,
      _ => t,
    };
  }
  return text;
}

/// A value with parts, short (as the server shows it in a cell).
String shortOf(Object? value, Json type, {int depth = 0}) {
  if (value == null) return '';
  final kind = type['kind'];
  if ((kind == 'list' || kind == 'array') && value is List) {
    final inner = (type['of'] as Map).cast<String, Object?>();
    final shown = [for (final v in value.take(6)) shortOf(v, inner, depth: depth + 1)].join(', ') + (value.length > 6 ? ', …' : '');
    return depth == 0 ? '${value.length} ${value.length == 1 ? 'Wert' : 'Werte'}: $shown' : '[$shown]';
  }
  if (kind == 'struct' && value is Map) {
    final shown = [
      for (final f in list(type['fields']))
        if (value[f['name']] != null) '${f['name']}: ${shortOf(value[f['name']], (f['type'] as Map).cast(), depth: depth + 1)}',
    ].join(', ');
    return depth == 0 ? shown : '{$shown}';
  }
  return '$value';
}

/// A type (a tree of the server) in the words of the app.
String treeWords(Json type) => typeShown('${type['text'] ?? type['name'] ?? ''}');

/// The kind of the engine that holds a value of a Polars type (`Int8` → `Int64`): what the
/// grid shows it as.
String engineKind(String type) {
  if (RegExp(r'^U?Int(8|16|32|64)$').hasMatch(type)) return 'Int64';
  if (type == 'Float32' || type == 'Float64') return 'Float64';
  if (const ['Boolean', 'Date', 'Time'].contains(type)) return type;
  if (type.startsWith('Datetime')) return 'Datetime';
  if (type.startsWith('Duration')) return 'Duration';
  return 'String';
}

/// A check of a column in words: `Pflichtfeld, 0 bis 100`.
String checkWords(Json check) => [
  if (check['required'] == true) 'Pflichtfeld',
  if (check['unique'] == true) 'eindeutig',
  if (check['min'] != null || check['max'] != null) [if (check['min'] != null) 'ab ${check['min']}', if (check['max'] != null) 'bis ${check['max']}'].join(' '),
  if (check['among'] is List) 'einer von ${(check['among'] as List).join(', ')}',
  if (check['when'] != null) '${check['when']}',
].join(', ');
