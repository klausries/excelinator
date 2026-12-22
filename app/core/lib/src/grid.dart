/// A grid over a table too long to hold: what is shown, what is picked, what the keys
/// do. A surface gives it what happens (a key, a press on a cell, how far it is
/// scrolled) and draws what it says: the rows from [GridModel.top], the cell at
/// [GridModel.at], the cells of [GridModel.range]. Rows are fetched in pages when they
/// are first shown.
library;

/// The keys that move in a grid.
enum GridKey { up, down, left, right, pageUp, pageDown, home, end, tab, enter }

/// What is shown and picked of a grid, and what the keys do with it.
class GridNav {
  GridNav({required this.rows, required this.cols, required this.changed});
  int rows;
  int cols;

  /// How many of the last rows and columns are none yet (the row and the column to be,
  /// where the grid has them): the keys that go to the edge of the table stop before them.
  int spareRows = 0, spareCols = 0;

  /// Called when what is to be drawn is another thing than before.
  final void Function() changed;

  /// The first row shown, and how many fit.
  int top = 0;
  int shown = 30;

  /// The cell picked (row, column), and where the picked cells began if they are more.
  (int, int) at = (0, 0);
  (int, int)? anchor;

  /// The picked cells: first and last row, first and last column.
  (int, int, int, int) get range {
    final a = anchor ?? at;
    return (a.$1 < at.$1 ? a.$1 : at.$1, a.$1 > at.$1 ? a.$1 : at.$1, a.$2 < at.$2 ? a.$2 : at.$2, a.$2 > at.$2 ? a.$2 : at.$2);
  }

  bool picked(int row, int col) {
    final (r0, r1, c0, c1) = range;
    return row >= r0 && row <= r1 && col >= c0 && col <= c1;
  }

  /// The surface is scrolled to `top` and has room for `shown` rows.
  void scrolled(int top, int shown) {
    top = top.clamp(0, rows > 0 ? rows - 1 : 0);
    if (top == this.top && shown == this.shown) return;
    this.top = top;
    this.shown = shown;
    changed();
  }

  /// A cell is pressed; with `more` (Shift) the picked cells reach to it.
  void press(int row, int col, {bool more = false}) => _pick((row, col), more);

  /// A key is pressed; with `more` (Shift) the picked cells grow, with `far` (Ctrl or
  /// Cmd) it goes to the edge of the table.
  void key(GridKey k, {bool more = false, bool far = false}) {
    if (rows <= 0 || cols <= 0) return;
    var (r, c) = at;
    final step = shown > 2 ? shown - 1 : 1;
    final lastRow = rows - 1 - spareRows, lastCol = cols - 1 - spareCols;
    switch (k) {
      case GridKey.up:
        r = far ? 0 : r - 1;
      case GridKey.down || GridKey.enter:
        r = far ? lastRow : r + 1;
      case GridKey.left:
        c = far ? 0 : c - 1;
      case GridKey.right || GridKey.tab:
        c = far ? lastCol : c + 1;
      case GridKey.pageUp:
        r -= step;
      case GridKey.pageDown:
        r += step;
      case GridKey.home:
        c = 0;
        if (far) r = 0;
      case GridKey.end:
        c = lastCol;
        if (far) r = lastRow;
    }
    _pick((r.clamp(0, rows - 1), c.clamp(0, cols - 1)), more && k != GridKey.tab && k != GridKey.enter);
  }

  void _pick((int, int) to, bool more) {
    anchor = more ? (anchor ?? at) : null;
    at = to;
    // The picked cell stays in sight.
    if (at.$1 < top) top = at.$1;
    if (at.$1 >= top + shown - 1) top = at.$1 - shown + 2;
    if (top < 0) top = 0;
    changed();
  }
}

/// A grid that fetches its rows itself, in pages, when they are first shown.
class GridModel extends GridNav {
  GridModel({required super.rows, required super.cols, required this.fetch, required super.changed, this.page = 200, this.kept = 30});

  /// The rows from `first` on, at most `count`, each a text per column.
  final Future<List<List<String>>> Function(int first, int count) fetch;

  /// The rows of a page, and how many pages are kept.
  final int page;
  final int kept;

  final _pages = <int, List<List<String>>>{};
  final _asked = <int>{};
  final _used = <int>[];

  /// How often pages were fetched (for tests and measurements).
  int fetched = 0;

  /// The text of a cell, or null while its rows are fetched (which this starts).
  String? cell(int row, int col) {
    final p = row ~/ page;
    final rows = _pages[p];
    if (rows == null) {
      _ask(p);
      return null;
    }
    final r = row - p * page;
    return r < rows.length ? rows[r][col] : '';
  }

  void _ask(int p) {
    if (!_asked.add(p)) return;
    fetched++;
    fetch(p * page, page).then((rows) {
      _pages[p] = rows;
      _used
        ..remove(p)
        ..add(p);
      // Pages not shown for the longest leave; what is shown now is never among them.
      while (_used.length > kept) {
        final old = _used.removeAt(0);
        _pages.remove(old);
        _asked.remove(old);
      }
      if (p >= top ~/ page && p <= (top + shown) ~/ page) changed();
    }, onError: (Object _) {
      _asked.remove(p);
    });
  }
}
