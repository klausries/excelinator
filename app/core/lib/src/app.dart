/// The app: a store seen on three levels (data, model, workbook) through the server's
/// interface. It holds what is shown and does what is asked; [screen] is the outcome
/// as parts, and a surface draws them again whenever [listen] says so.
library;

import 'dart:async';
import 'dart:convert';

import 'backend.dart';
import 'chart.dart';
import 'grid.dart';
import 'parts.dart';
import 'suggest.dart';
import 'values.dart';
import 'words.dart';

part 'assist.dart';
part 'readonly.dart';
part 'book.dart';
part 'data.dart';
part 'create.dart';
part 'file.dart';
part 'inspect.dart';
part 'query.dart';
part 'relations.dart';
part 'map.dart';
part 'frame.dart';
part 'model.dart';
part 'program.dart';

/// The filters, order and search of the rows shown.
class RowView {
  Map<String, String> filter = {};
  List<Json> sort = [];
  String search = '';

  /// Only the rows that break a check of a column.
  bool invalid = false;

  RowView();

  RowView.of(Json v)
    : filter = {for (final e in ((v['filter'] as Map?) ?? const {}).entries) '${e.key}': '${e.value}'},
      sort = list(v['sort']),
      search = '${v['search'] ?? ''}';

  Json get saved => {'filter': filter, 'sort': sort, 'search': search};

  /// As the server takes it.
  Json get spec => {
    'filter': [
      for (final e in filter.entries) ...filtersOf(e.key, e.value),
    ],
    'sort': sort,
    'search': search,
    if (invalid) 'invalid': true,
  };
}

class App {
  App(this.backend, this.host);

  final Backend backend;
  final Host host;

  Place place = const Place();

  /// The start (the Excel files of the workspace) is shown, though there are stores.
  bool home = false;

  /// Whether the page »Datei« is shown (Excel's Backstage view, see `file.dart`).
  bool filePage = false;

  /// Whether the map of the database is shown (Ansicht › Datenbank), and its tables.
  bool mapPage = false;
  List<Json> database = const [];

  /// The table being made in the dialog »Tabelle erstellen« (see `create.dart`).
  ({String sheet, String range, bool header, String name})? creating;

  /// The commands of the file as a whole (open, save as an Excel file, go on without
  /// the workbook), for the menus of the program and its keys.
  List<Act> get fileActs => fileCommands;

  /// The workspace, the description of the store, and its sheets.
  Json? ws, info;
  List<Json> sheets = [];

  // The data level: the view, the rows loaded and their numbers in the table, the rows
  // picked, and the column or cell whose logic the formula line shows.
  RowView view = RowView();
  /// The rows of the view that are loaded, by page ([pageRows] rows each), with their
  /// numbers in the table; a page comes when a row of it is first shown.
  final _pages = <int, (List<Json>, List<int>)>{};
  final _asked = <int>{};
  static const pageRows = 300;

  /// How long (ms) a workbook may take to calculate along with every change.
  static int slowBook = 2500;

  /// The rows loaded from the first on (a small table is all there).
  List<Json> get rows => [for (var p = 0; _pages.containsKey(p); p++) ..._pages[p]!.$1];
  List<int> get index => [for (var p = 0; _pages.containsKey(p); p++) ..._pages[p]!.$2];

  /// What is picked in the grid of the data, and what its keys do.
  GridNav? nav;
  int total = 0, all = 0;
  Json summary = {};

  /// The rows a chart of the table shown is drawn from (an analysis with a chart).
  List<Json> chartRows = const [];

  /// The table (store and name) [chartRows] are of: a chart is drawn of its own rows only.
  String? chartOf;

  /// For each table (by store, name and version of the store): the column of text
  /// with few values that suggestions group by, read once from its profile.
  final grouping = <String, String?>{};

  /// How many rows each table has (by store, version of the store and name), read for
  /// the page »Datei«.
  final rowCounts = <String, int>{};
  final picked = <int>{};

  /// Counts the changes after which a row may have another number: what was meant for a row by
  /// its number before is not done after (see `_atRows`).
  int _moves = 0;

  /// The row made last by typing into the empty one below the table: the version shown then,
  /// where it stood, its number. What was typed beside it meanwhile belongs to it.
  (Object?, int, int)? _madeRow;

  /// Rows that are being read for the sum of the picked cells.
  (int, int)? _summing;
  String? pickedName;

  /// The cell picked last: its row in the view and its column. Where it holds a table
  /// (a list of structs), the table is shown above the grid.
  (int, String)? pickedCell;
  Json? pickedOwn;

  // The workbook level: the part of the sheet loaded, and the cell picked.
  Json? part;
  int sheetRows = 300;
  (int, int)? at;

  /// A formula that was typed and not taken: for which column or cell of which table,
  /// the text, and why not. It stays in the formula line to be put right.
  ({String item, String name, String text, String why})? wrong;

  /// A formula that is being typed for a column or cell of a table, and where the cursor
  /// is in it; what it would give (the values of rows by their numbers, or why it gives
  /// none) once the server said so.
  ({String item, String name, String text, int cursor})? draft;
  ({String text, Map<int, dynamic>? values, String? why})? seen;
  ({String text, int cursor, int n})? _put;
  int _puts = 0;
  Timer? _trying;

  /// What is shown beside the data: what the picked column holds (`card`, with [card]
  /// as the server describes it), or the changes so far (`history`); null: nothing.
  String? beside;
  Json? card;

  /// The picked cell as the inspector shows it (`inspect` beside the data): its value,
  /// its type as a tree; and where in it one is (fields by name, elements by number).
  Json? inspected;

  /// Whether a table is shown in its design (a line for each column) in place of its rows.
  bool design = false;

  /// The steps of a query shown beside the data (`query`): which is picked (null: the
  /// last), and what the steps give up to it.
  int? queryAt;

  /// Relations that could be, of the table shown (beside the data: `relations`).
  List<Json> proposedRelations = const [];

  /// The measures of the table shown with their values (»Kennzahlen«).
  List<Json> measureValues = const [];
  Json? queryShown;

  /// The cells of the rows read that break a check of their column (by the row's number
  /// in the table and the column: why), and how many rows of the table do.
  final broken = <(int, String), String>{};

  /// How the rules of the columns mark the cells read (by row number and column).
  final marks = <(int, String), Json>{};
  int brokenRows = 0;
  List<Object> inspectPath = const [];

  /// A file being taken in (»Daten aktualisieren«): which, how, by which key, with the
  /// single values or not; what it would do; why it cannot be.
  ({String file, String how, List<String> key, bool values})? taking;
  Json? takingSaid;
  String? takingWhy;

  /// Who else looked at the store shown lately (the server says it, where it can).
  List<String> here = const [];

  /// Whether a cell of the grid is being typed into (the surface says it).
  bool _cellTyping = false;

  /// What the values of the side's column are searched for.
  String cardSearch = '';

  /// The change looked at in the history (1: the last one), and what it did (see the
  /// server's `step`).
  int? back;
  Json? then;

  /// The commands proposed last (see [commands]).
  List<Command> _offered = const [];

  /// The words formulas are written with, as the server knows them (asked once).
  Json? _lexicon;

  /// The German names of Excel's functions (`SUMIF` → `SUMMEWENN`), as the server knows them.
  Map<String, String> get german => _german ??= _lexicon == null ? const {} : {for (final p in ((_lexicon!['german'] as List?) ?? const []).cast<List<Object?>>()) '${p[0]}': '${p[1]}'};
  Map<String, String>? _german;

  /// A formula as it is shown: as Excel in German writes it (`SUMMEWENN(a;b)`, `0,5`).
  /// A Polars expression stays as it is.
  String de(Object? logic) => _polars('$logic') ? '$logic' : formulaGerman('$logic', german);

  /// A formula typed in German (or in English) in the form it is kept and sent in.
  String en(String typed) => _polars(typed) ? typed : formulaEnglish(typed, german);

  static bool _polars(String f) => RegExp(r'^\s*=?\s*\(?pl\.').hasMatch(f) || f.contains('pl.col(');

  /// What can be proposed while a formula of the table shown is typed.
  Known get known => Known(
    own: [for (final c in list(table?['columns'])) c['name'] as String],
    tables: {
      for (final t in list(info?['tables']))
        if (t['kind'] == 'table' || t['kind'] == 'derived') t['name'] as String: [for (final c in list(t['columns'])) c['name'] as String],
    },
    excel: [for (final f in ((_lexicon?['excel'] as List?) ?? const []).cast<String>()) german[f] ?? f],
    polars: ((_lexicon?['polars'] as List?) ?? const []).cast(),
  );

  /// What checking the data against the workbook said.
  String report = '';

  // The program level: the port of the store, and the column or cell whose code is shown.
  Json? port;
  String? portPicked;

  /// The program shows what those need who build on it (its folder, its lines).
  bool portDetail = false;

  /// Whether the formula line shows its formula as Polars writes it too, and the
  /// formulas of the store so written (by `table/name`; read when first asked for).
  bool asPolars = false;

  /// The Excel file written last of the store shown, and when: shown until the next change.
  (String, Json, DateTime)? written;
  Map<String, Json>? polars;

  /// Stores whose workbook takes long to calculate: there it calculates when asked, not
  /// with every change. And the stores whose line about their workbook was closed.
  /// (Kept for the next time by the host: see [Host.remember].)
  Set<String> _kept(String key) {
    try {
      return {...(jsonDecode(host.recall(key) ?? '[]') as List).cast<String>()};
    } catch (_) {
      return {};
    }
  }

  void _keep(String key, String item, bool on) => host.remember(key, jsonEncode([...(on ? (_kept(key)..add(item)) : (_kept(key)..remove(item)))]));

  /// A formula of the store needs its workbook.
  bool get needsBook => hasBook && _moved.$1 < _moved.$2;

  /// Values that only the workbook works out are of before the last change.
  bool get stale => needsBook && info?['pending'] == true;

  int busy = 0;
  final messages = <Message>[];

  /// Who works here, where the server cannot know (one server for several people):
  /// the name the history gives the changes made here.
  String? me;

  final _listeners = <void Function()>[];
  final _timers = <Timer>[];
  Future<void> _last = Future.value();
  Place? _shown;

  /// Tells the surface that the screen is another now.
  void listen(void Function() f) => _listeners.add(f);

  void _changed() {
    for (final f in _listeners) {
      f();
    }
  }

  /// Everything asked of the app so far is done.
  Future<void> get settled => _last;

  void close() {
    for (final t in [..._timers, ?_trying]) {
      t.cancel();
    }
    _listeners.clear();
  }

  /// Does one thing after the other; what fails is said, not thrown.
  void _do(Future<void> Function() f) {
    _last = _last.then((_) => f()).catchError((Object e) => say('$e', error: true));
  }

  void say(String text, {bool error = false}) {
    final m = Message(error ? plainly(text) : text, error: error);
    messages.add(m);
    _timers.add(Timer(Duration(milliseconds: error ? 9000 : 4500), () {
      messages.remove(m);
      _changed();
    }));
    _changed();
  }

  Future<Json> _api(String op, [Json args = const {}]) async {
    busy += 1;
    _changed();
    try {
      return await backend.call(op, me == null ? args : {...args, 'by': me});
    } finally {
      busy -= 1;
      _changed();
    }
  }

  /// What a change of [store] says it has seen: the version shown, if [store] is the one
  /// shown (a change on an older state is refused: someone else changed it meanwhile).
  Json _seenOf(String? store) => {if (store != null && store == place.store) 'seen': ?info?['version']};

  /// A call that changes the store: its outcome is said, and everything shown is read
  /// anew. Null if it failed.
  Future<Json?> _change(String op, Json args, [String Function(Json)? done]) async {
    Json? r;
    // As Excel does, the workbook calculates along with a change of the data, where a
    // formula needs it and it is quick.
    final along = needsBook && !_kept('slow').contains(place.store) && (op == 'patch' || op == 'replace');
    final clock = Stopwatch()..start();
    try {
      // (What was changed meanwhile by someone else is seen first: `seen`.)
      r = await _api(op, {'store': place.store, if (along) 'then': 'run', 'seen': ?info?['version'], ...args});
      if (_moving(op, args)) {
        _moves++;
        picked.clear();
      }
      say(done != null ? done(r) : outcome(r));
      if (along && clock.elapsedMilliseconds > slowBook) {
        _keep('slow', place.store!, true);
        say('Diese Mappe braucht zum Rechnen länger: Sie rechnet von jetzt an erst auf Formeln › Neu berechnen.');
      }
    } catch (e) {
      say('$e', error: true);
    }
    back = then = null;
    written = null;
    await _show();
    return r;
  }

  /// Whether after a change the rows of the table may have other numbers.
  static bool _moving(String op, Json args) {
    if (const {'set_column', 'set_format', 'set_table', 'set_type', 'set_logic', 'set_measure', 'set_relation', 'drop_relation', 'set_key', 'rename_column', 'move_column', 'add_column', 'drop_column', 'lookup_column', 'replace', 'rename'}.contains(op)) return false;
    final patch = args['patch'];
    return op != 'patch' || patch is! Map || patch['delete'] != null || (patch['insert'] is Map && (patch['insert'] as Map)['at'] != null);
  }

  /// Does what was meant for rows by the numbers they had at `moves`; not where they moved
  /// since: it would be done to others.
  void _atRows(int moves, Future<void> Function() f) => _do(() async {
    if (moves != _moves) throw 'Nicht übernommen: Die Zeilen der Tabelle sind inzwischen andere. Bitte noch einmal.';
    await f();
  });

  void start() => _do(_show);

  /// Looks again and again whether someone else (another person, an agent) changed the
  /// store shown, and shows it as it is then.
  void watch([Duration every = const Duration(seconds: 3)]) => _timers.add(Timer.periodic(every, (_) => look()));

  /// Shows the store as it is, if it was changed elsewhere, and says by whom.
  Future<void> look() async {
    final store = place.store, seen = info?['version'];
    if (store == null || seen == null || busy > 0 || draft != null || _cellTyping) return;
    final Json now;
    try {
      now = await backend.call('state', {'store': store, 'by': ?me});
    } catch (_) {
      return;
    }
    // Who else is at the store now (said in the head when someone is).
    final others = [for (final h in list(now['here'])) if (h['name'] != me) '${h['name']}'];
    if (others.join(',') != here.join(',')) {
      here = others;
      _changed();
    }
    // A file newer than the data, files written from outside: said as soon as seen.
    if (now['version'] == seen && (jsonEncode(now['newer']) != jsonEncode(info?['newer']) || jsonEncode(now['outside']) != jsonEncode(info?['outside'])) && busy == 0) {
      _do(_show);
      await settled;
      return;
    }
    if (now['version'] == seen || place.store != store || info?['version'] != seen || busy > 0) return;
    _do(() async {
      if (info?['version'] == now['version']) return;
      // What was picked by its row number may be another row by now; a history looked at
      // is another one.
      picked.clear();
      _moves++;
      pickedCell = at = null;
      if (back != null) {
        back = null;
        say('Der Verlauf hat sich inzwischen geändert.');
      }
      final by = '${now['by'] ?? ''}';
      say('${by.isEmpty ? 'Von anderer Stelle' : by == 'Agent' ? 'Vom Agenten' : 'Von $by'} geändert: ${named(now['what'])}');
      await _show();
      // A file being taken in: what it would do is worked out anew.
      if (taking != null) {
        say('Daten haben sich geändert: Vorschau neu.');
        await _takingPreview();
      }
    });
    await settled;
  }

  /// When a change was made, as a history says it: the time today, else the day too.
  static String when(Object? at) {
    if (at is! int || at == 0) return '';
    final t = DateTime.fromMillisecondsSinceEpoch(at * 1000), now = DateTime.now();
    final clock = '${t.hour}:${'${t.minute}'.padLeft(2, '0')}';
    return t.year == now.year && t.month == now.month && t.day == now.day ? clock : '${t.day}.${t.month}. $clock';
  }

  /// Goes to a place: a store, a level of it, a table or sheet.
  void go(Place to) => _do(() => _go(to));

  Future<void> _go(Place to) {
    if (to.store != place.store) mapPage = false;
    place = to;
    home = to.store == null && home;
    filePage = false;
    creating = null;
    return _show();
  }

  /// Reads what the place needs and shows it.
  Future<void> _show() async {
    ws = await _api('workspace');
    final stores = list(ws!['stores']);
    if (place.store == null && stores.isNotEmpty && !home) place = Place(stores.first['name'] as String);
    if (place != _shown) {
      _moves++;
      _madeRow = null;
      view = RowView();
      _pages.clear();
      _asked.clear();
      nav = null;
      picked.clear();
      pickedName = pickedOwn = at = part = wrong = pickedCell = null;
      taking = null;
      sheetRows = 300;
      report = '';
      port = portPicked = polars = null;
      draft = seen = card = back = then = _put = null;
    }
    _shown = place;
    try {
      info = place.store == null ? null : await _api('tables', {'store': place.store});
    } catch (_) {
      info = null; // (Not what is known of the store shown before.)
      rethrow;
    }
    // (A server of before does not know the call: then nothing is proposed.)
    if (info != null && _lexicon == null) {
      _lexicon = await _api('words').catchError((Object _) => <String, dynamic>{});
      _german = null;
    }
    sheets = info?['workbook'] == true ? list((await _api('sheets', {'store': place.store}))['sheets']) : [];
    // The program shows every table unless one is picked.
    if (info != null && place.item == null && place.level != Level.program) {
      final first = (place.level == Level.book ? sheets : tables).firstOrNull;
      if (first != null) {
        place = _shown = Place(place.store, place.level, first['name'] as String);
      }
    }
    if (info != null && place.level == Level.data) await _loadRows();
    if (info != null && place.level == Level.data && asPolars) await _loadPolars();
    if (info != null && place.level == Level.book) await _loadSheet();
    if (info != null && place.level == Level.program) await _loadPort();
    _changed();
  }

  /// The tables of the store and its stacks (a stack has the columns of its first
  /// sheet, with the sheet in front).
  List<Json> get tables {
    if (info == null) return [];
    final real = list(info!['tables']);
    return [
      ...real,
      for (final s in list(info!['stacks']))
        {
          'name': s['name'],
          'kind': 'stack',
          'sheet': list(s['members']).map((m) => m['sheet']).join(', '),
          'ref': '',
          'members': s['members'],
          'differs': s['differs'],
          'columns': [
            {'name': 'sheet', 'dtype': 'String'},
            ...list(real.where((t) => t['name'] == list(s['members']).first['region']).firstOrNull?['columns']),
          ],
        },
    ];
  }

  Json? get table => tables.where((t) => t['name'] == place.item).firstOrNull;

  bool get hasBook => info?['workbook'] == true;

  /// What a change did, in the words of the app.
  String outcome(Json r) {
    final then = r['then'] is Map ? r['then'] as Json : r;
    if (then['recalculate'] case final Json c) {
      final kept = (c['kept'] as List).length;
      return 'Neu berechnet: ${c['done'] == 1 ? 'eine Spalte oder Zelle' : '${c['done']} Spalten und Zellen'}.${kept == 0 ? '' : hasBook ? ' ${kept == 1 ? 'Eine braucht' : '$kept brauchen'} die Mappe (Formeln › Neu berechnen).' : ' $kept nicht berechnet (die Spalte anklicken zeigt, warum).'}';
    }
    if (then['run'] case final Json run) {
      final open = list(run['not_computed']).fold<num>(0, (n, x) => n + (x['cells'] as num));
      final gone = (run['regions_gone'] as List? ?? const []);
      final cut = gone.isEmpty ? '' : ' Achtung: Das Blatt wird jetzt anders gelesen (nicht mehr da: ${gone.join(', ')}); »Rückgängig« stellt den Stand davor wieder her.';
      return 'Mappe gerechnet: ${run['computed']} von ${run['formula_cells']} Formelzellen.${open > 0 ? ' $open nicht berechnet.' : ''}$cut';
    }
    return 'Erledigt.';
  }

  /// What a change is called, as the server names it, in the words of the app.
  static String named(Object? what) {
    const words = {'data from ': 'Daten aus ', 'rows of ': 'Zeilen von ', 'logic of ': 'Formel von ', 'formula of ': 'Formel von ', 'cells of ': 'Zellen in ', 'values of ': 'Werte in ', 'sheet ': 'Blatt ', 'name of ': 'Name von ', 'type of ': 'Typ von ', 'place of ': 'Platz von ', 'column ': 'Spalte ', 'table ': 'Tabelle ', 'the workbook': 'Mappe ablösen'};
    final text = '${what ?? ''}';
    if (text == 'run') return 'Mappe rechnen';
    if (text == 'recalculate') return 'Neu berechnen';
    for (final e in words.entries) {
      if (text.startsWith(e.key)) return e.value + text.substring(e.key.length);
    }
    return text;
  }

  /// A link to a place of the app.
  Act _to(String label, Place to, {String? note, String? tip, bool on = false, Tone tone = Tone.plain, List<Act> menu = const [], void Function(String)? rename}) =>
      Act(label, () => go(to), link: true, href: to.hash, note: note, tip: tip, on: on, tone: tone, menu: menu, rename: rename);

  /// A screen to show in place of the app's own (the gallery of the parts, in the tests of
  /// the surfaces); null: the app's own again.
  Screen Function()? showing;

  /// Does what the control of the head or the ribbon with the id [id] does (also one in a
  /// menu of either), as a key pressed for it does: Strg/⌘ S for `to.excel`. False where there is none.
  bool press(String id) {
    Iterable<Act> all(Iterable<Part> parts) sync* {
      for (final p in parts) {
        if (p is Act) {
          yield p;
          yield* all(p.menu);
        } else if (p is Parts) {
          yield* all(p.kids);
        }
      }
    }

    final act = all([...screen.head, ...?screen.ribbon?.all, ...screen.main, ...fileCommands]).where((a) => a.id == id && a.run != null).firstOrNull;
    act?.run!();
    return act != null;
  }

  /// Does the command a key pressed stands for (Strg+T: Tabelle erstellen …, see
  /// [keysOf]); false where none is there to do.
  bool key(String key, {bool ctrl = false, bool shift = false, bool alt = false}) {
    final id = commandOfKey(key, ctrl: ctrl, shift: shift, alt: alt);
    return id != null && press(id);
  }

  void show(Screen Function()? screen) {
    showing = screen;
    _changed();
  }

  Screen get screen => showing?.call() ?? (canChange ? _screen : readOnly(_screen));

  /// What one may do here, as the server says it (`workspace`: read, change, manage).
  String get role => '${ws?['role'] ?? 'manage'}';

  /// Whether one may change the data (else the app shows it to read: see [readOnly]).
  bool get canChange => role != 'read';

  /// The commands the page shown makes for the ribbon, by their ids (see `_ribbon`):
  /// those of the table shown and of its column picked. Made anew with each screen.
  final band = <String, Act>{};

  Screen get _screen {
    band.clear();
    // (The page first: what it puts into the ribbon is there when the ribbon is made.)
    final main = info == null
        ? (ws == null ? const <Part>[] : _startPage())
        : filePage
        ? _filePage()
        : mapPage
        ? _mapPage()
        : creating != null
        ? _creatingPage()
        : switch (place.level) {
            Level.data => taking != null ? _takingPage() : back != null && then != null ? _thenPage() : _dataPage(),
            Level.model => _modelPage(),
            Level.book => _bookPage(),
            Level.program => _programPage(),
          };
    return Screen(
      head: _head(),
      ribbon: _ribbon(),
      side: info == null || filePage || mapPage || place.level != Level.data ? const [] : _side(),
      main: main,
      foot: info == null ? const [] : switch (place.level) {
        Level.book => _sheetTabs(),
        Level.data || Level.model => back != null ? const [] : _tableTabs(),
        Level.program => const [],
      },
      messages: List.of(messages),
      busy: busy > 0,
    );
  }
}
