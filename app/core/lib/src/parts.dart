/// The parts a screen is made of. They say what there is and what it does, not how it
/// looks: a surface draws each kind once (HTML, widgets) and the screens follow.
library;

import 'grid.dart';

/// What is shown at one moment: the head (where we are, what can be done with the
/// store), the list at the side, the content, the tabs at the foot (the sheets of a
/// workbook, as Excel has them), and what was said last.
class Screen {
  const Screen({required this.head, this.ribbon, required this.side, required this.main, this.foot = const [], required this.messages, required this.busy});
  final List<Part> head;

  /// The commands, ordered as Excel 365 orders them: below the head (see [Ribbon]).
  final Ribbon? ribbon;
  final List<Part> side;
  final List<Part> main;
  final List<Act> foot;
  final List<Message> messages;
  final bool busy;
}

class Message {
  Message(this.text, {this.error = false});
  final String text;
  final bool error;
}

sealed class Part {
  const Part();
}

/// How the parts of a group lie.
enum Lay {
  /// Across, one line with what belongs to a table or sheet (its name, its actions).
  bar,

  /// Across, the line that shows and takes the logic of what was picked.
  formula,

  /// Down a page that scrolls, with room around it.
  page,

  /// Down, each part a line of its own.
  lines,

  /// Along a line of text, wrapping.
  line,

  /// Buttons of which one is on.
  tabs,

  /// Across, framed: a place that holds what was put into it (see [Parts.drop]).
  well,
}

class Parts extends Part {
  const Parts(this.lay, this.kids, {this.drop});
  final Lay lay;
  final List<Part> kids;

  /// Takes what is dragged onto the group and let go there (what an [Act] carries, see
  /// [Act.drag]).
  final void Function(String)? drop;
}

/// What a text is, which decides how it looks.
enum Tone {
  plain, brand, title, heading, strong, soft, hint, warn, badgeWarn, badgeOk, mono,

  /// What a check said, in lines as they came.
  report,

  /// Something a column reads.
  read,

  // The kinds of regions.
  table, cells, block,
}

class Words extends Part {
  const Words(this.text, [this.tone = Tone.plain, this.tip, this.tint]);
  final String text;
  final Tone tone;
  final String? tip;

  /// One of a few colours (their number, from 0) that say what belongs together: a
  /// column named in a formula has the colour its head has.
  final int? tint;
}

/// How many colours there are to tell things apart by (see [Words.tint]).
const tints = 6;

/// A place that takes what is brought to the app: a text pasted while it is shown, and
/// (where [file] is given) a file dropped on it.
class Landing extends Part {
  const Landing(this.text, {required this.paste, this.file});
  final String text;
  final void Function(String text) paste;
  final void Function(String name, List<int> bytes)? file;
}

/// Room that takes what is left of a bar.
class Gap extends Part {
  const Gap({this.rule = false});

  /// A thin line between two groups of what stands in a row, in place of the room
  /// that pushes apart.
  final bool rule;
}

/// What a [Chart] draws its points as: bars, a line, or the spread of values (bars of
/// how many lie in each range).
enum ChartKind { bar, line, spread }

/// A point of a chart: its words, its value, the value as it is shown.
typedef ChartPoint = (String, double, String);

/// A chart of the values of a table (see `chart.dart` for its shapes and its words for
/// those who do not see it).
class Chart extends Part {
  const Chart(this.kind, this.title, this.points);
  final ChartKind kind;
  final String title;
  final List<ChartPoint> points;
}

/// A map of boxes joined by lines (the tables of a database and how they hang together):
/// the core lays them out, a surface draws them.
class Diagram extends Part {
  const Diagram(this.boxes, this.links, this.width, this.height);
  final List<DiagramBox> boxes;
  final List<DiagramLink> links;
  final double width, height;
}

/// A box of a [Diagram]: where it stands, its title (pressed: [act]), lines of words under it.
class DiagramBox {
  const DiagramBox(this.x, this.y, this.w, this.h, this.act, this.lines, {this.tone = Tone.plain, this.warn});
  final double x, y, w, h;
  final Act act;
  final List<String> lines;
  final Tone tone;

  /// Something to heed, said at its foot (rows that break a check).
  final String? warn;
}

/// A line of a [Diagram] through its points, with an arrow at its end, and a few words.
class DiagramLink {
  const DiagramLink(this.points, this.label, {this.dashed = false});
  final List<(double, double)> points;
  final String label;

  /// Made from (a query reads it), not related (a relation).
  final bool dashed;
}

/// Something to press: a button, or a link ([link]) to a place of the app ([href], for
/// surfaces that have addresses). Without [run] it cannot be pressed.
class Act extends Part {
  const Act(this.label, this.run, {this.id, this.tip, this.on = false, this.link = false, this.href, this.note, this.tone = Tone.plain, this.menu = const [], this.rename, this.share, this.drag});

  /// What it does, named for good (`undo`, `column.rename`): what menus are ordered by and
  /// tests find it by, whatever its words are ([W]). Null for what stands for data (a
  /// table, a file).
  final String? id;

  /// How much of a whole this stands for (0 to 1), drawn as a bar behind it.
  final double? share;

  /// What it carries when it is dragged (a group with [Parts.drop] takes it).
  final String? drag;

  /// A line between the lines of a menu.
  static const line = Act('', null);

  /// What else can be done with what this stands for: a menu at it (the right button of
  /// the mouse opens it; pressing it does where it has no [run]). Of a line of a menu:
  /// the lines it opens in its place.
  final List<Act> menu;

  /// Takes another name for what this stands for (a double click on it types the name);
  /// null where it has none to give.
  final void Function(String)? rename;
  final String label;
  final void Function()? run;
  final String? tip;
  final bool on;
  final bool link;
  final String? href;

  /// A few words beside the label (the kind of a table in the list at the side).
  final String? note;
  final Tone tone;
}

/// The commands, as the simplified ribbon of Excel 365 has them: a line of tabs (Start,
/// Einfügen, Daten …), and below it one line with the groups of the tab chosen, each
/// group a few commands under its name. Someone who knows Excel looks for a command where
/// Excel has it.
class Ribbon extends Part {
  const Ribbon(this.tabs, this.at, this.choose);
  final List<RibbonTab> tabs;

  /// The name of the tab chosen (the first, where none of that name is shown).
  final String at;
  final void Function(String tab) choose;

  RibbonTab? get chosen => tabs.where((t) => t.name == at).firstOrNull ?? tabs.firstOrNull;

  /// What stands in all its tabs (not only the one chosen).
  Iterable<Part> get all => [for (final t in tabs) for (final g in t.groups) ...g.parts];
}

/// A tab of the [Ribbon]. One with [open] opens a page in place of showing groups
/// (»Datei«, as Excel has it); one of [context] comes with what is shown (a table, a
/// PivotTable) and stands out.
class RibbonTab {
  const RibbonTab(this.name, this.groups, {this.context = false, this.open, this.tip});
  final String name;
  final List<RibbonGroup> groups;
  final bool context;
  final void Function()? open;
  final String? tip;
}

/// A group of commands under its name, in a tab of the [Ribbon] (Zwischenablage, Zahl,
/// Sortieren und Filtern …).
class RibbonGroup {
  const RibbonGroup(this.name, this.parts);
  final String name;
  final List<Part> parts;
}

/// A line of text to type. [done] gets it when the person is finished with it (Enter,
/// or leaving the field); without [done] it only shows.
class Entry extends Part {
  const Entry(this.value, this.done, {this.hint = '', this.tip, this.mono = false, this.wide = false, this.enterOnly = false, this.suggest, this.typing, this.put, this.cancel, this.go = false, this.key});

  /// Told what stands in the field and where the cursor is, whenever that changes.
  final void Function(String text, int cursor)? typing;

  /// A text the app wrote into the field while it is typed in, with the cursor at a
  /// place of it; `n` counts them (a surface puts each one in once, and the cursor there).
  final ({String text, int cursor, int n})? put;

  /// Escape: what was typed is let go.
  final void Function()? cancel;

  /// A proposal that is taken is the whole text, and the field is done with it at once
  /// (and empty again): a field for commands.
  final bool go;

  /// The key that, with Ctrl or Cmd, puts the cursor into the field.
  final String? key;

  /// What could be meant by the word being typed: for the text so far and where the
  /// cursor is in it. Null where nothing is proposed.
  final Proposal? Function(String text, int cursor)? suggest;
  final String value;
  final void Function(String)? done;
  final String hint;
  final String? tip;
  final bool mono;

  /// Takes the room there is.
  final bool wide;

  /// Only Enter finishes; leaving the field leaves it be.
  final bool enterOnly;
}

/// Words that could stand in a text from [from] up to the cursor: each with a few words
/// that say what it is.
class Proposal {
  const Proposal(this.from, this.words);
  final int from;
  final List<(String, String)> words;

  /// The text with word number `k` in place of what was typed of it, and where the
  /// cursor is then.
  (String, int) taken(String text, int cursor, int k) => (text.substring(0, from) + words[k].$1 + text.substring(cursor), from + words[k].$1.length);
}

/// One of a few: [options] are (value, label).
class Pick extends Part {
  const Pick(this.options, this.value, this.pick, {this.hint = ''});
  final List<(String, String)> options;
  final String? value;
  final void Function(String) pick;
  final String hint;
}

/// A small table of parts under headings (the files of the workspace, the columns of a
/// table with their logic).
class Listing extends Part {
  const Listing(this.head, this.rows, {this.wide = false});
  final List<String> head;
  final List<ListRow> rows;
  final bool wide;
}

class ListRow {
  const ListRow(this.cells, {this.on = false});
  final List<Part> cells;
  final bool on;
}

/// What a cell of a grid is, which decides its ground.
enum Ground {
  plain, calc, kept, own,

  /// A value only the workbook works out, of before the last change.
  stale,

  /// What a formula being typed would give: not there yet.
  preview,
}

/// The rows of a table: columns with their sort and filter, rows by number, a foot of
/// sums. Rows and cells are asked for when they are drawn.
class DataGrid extends Part {
  const DataGrid({required this.cols, required this.rows, required this.head, required this.cell, required this.foot, this.more, this.nav, this.copied, this.paste, this.fill, this.clear, this.frozen = 0, this.fresh = false, this.menu, this.suggest, this.editing});
  final List<Col> cols;
  final int rows;

  /// The last of the [rows] is none yet: what is typed into it makes it one.
  final bool fresh;

  /// What can be done at a place of the grid (the right button of the mouse asks): with
  /// a cell, with the head of a column (`row` -1), with the head of a row (`col` -1).
  final List<Act> Function(int row, int col)? menu;

  /// What a formula typed into a cell could mean (see [Entry.suggest]).
  final Proposal? Function(String text, int cursor)? suggest;
  final RowHead Function(int row) head;
  final Cell Function(int row, int col) cell;
  final List<Cell> foot;

  /// Loads further rows, where there are some.
  final Act? more;

  /// What is picked and what the keys do (see [GridNav]); null for a grid without.
  final GridNav? nav;

  /// The picked cells as text for the clipboard: rows of values with tabs between, as
  /// Excel takes and gives them.
  /// (Null: they are being read still, and go to the clipboard when they are there.)
  final String? Function()? copied;

  /// Told by the surface whether a cell is being typed into (as it draws the grid): what
  /// others change is not shown meanwhile (the field would stand over another row).
  final void Function(bool on)? editing;

  /// Puts such a text into the cells from the picked one on.
  final void Function(String text)? paste;

  /// Fills the picked cells of each column with the value of the first of them (Ctrl+D).
  final void Function()? fill;

  /// Empties the picked cells, where more than one is picked.
  final void Function()? clear;

  /// How many of the first columns stay in sight when the grid is scrolled sideways.
  final int frozen;
}

class Col {
  const Col(this.name, {this.label, this.type = '', this.ground = Ground.plain, this.calc = false, this.tip, this.mark = '', required this.sort, this.filter, this.width, this.resize, this.pick, this.rename, this.fresh = false, this.types = const [], this.tint});
  final String name;

  /// What the head says where it is not the name (the name stays the key of a row).
  final String? label;

  /// The colour the column has where a formula names it (see [Words.tint]).
  final int? tint;

  /// The head is pressed: the column is the one picked.
  final void Function()? pick;

  /// Takes another name for the column (a double click on its head types it); of a
  /// column that is none yet ([fresh]) the name it is made with.
  final void Function(String)? rename;

  /// The column is none yet: its head takes the name of a new one, its cells the first
  /// value of one.
  final bool fresh;

  /// The types the column can be given, to choose from (pressing its type shows them).
  final List<Act> types;
  final String type;
  final Ground ground;
  final bool calc;
  final String? tip;

  /// ▲ or ▼ where the rows are sorted by this column.
  final String mark;

  /// Sorts by this column: up, down, not; [add] keeps the other columns sorted by.
  final void Function(bool add) sort;

  /// The column's filter, to type; null where it has none.
  final Entry? filter;

  /// The width the person gave the column, in points of the screen; null: as it comes.
  final double? width;

  /// Gives the column a width (the person dragged its edge).
  final void Function(double width)? resize;
}

class RowHead {
  const RowHead(this.label, {this.picked = false, this.pick, this.tip});
  final String label;
  final String? tip;
  final bool picked;
  final void Function()? pick;
}

/// How a cell is marked beyond its ground: by a rule of its column (a fill, a colour of
/// its text, bold, a bar of its share), and whether it breaks a check of its column.
class CellMark {
  const CellMark({this.fill, this.color, this.bold = false, this.bar, this.wrong = false, this.align});

  /// Colours as `#rrggbb`.
  final String? fill, color;
  final bool bold;

  /// The share of the cell's width a data bar takes (0 to 1).
  final double? bar;

  /// It breaks a check (its tip says which).
  final bool wrong;

  /// `left`, `center`, `right`: how the column's values stand.
  final String? align;
}

class Cell {
  const Cell(this.text, {this.number = false, this.ground = Ground.plain, this.tip, this.tap, this.edit, this.raw, this.suggest, this.mark});
  final String text;
  final bool number;
  final Ground ground;

  /// How it is marked by the rules and checks of its column; null: as its ground says.
  final CellMark? mark;
  final String? tip;
  final void Function()? tap;

  /// Takes the text typed in place of [raw]; null where the cell is not to be typed in.
  final void Function(String)? edit;
  final String? raw;

  /// What could be meant by what is typed into the cell, where it is another thing than
  /// in the rest of its grid (a column of an enum proposes its values).
  final Proposal? Function(String text, int cursor)? suggest;
}

/// A part of a sheet as the workbook has it: cells with their look, the regions found
/// in it framed.
class SheetGrid extends Part {
  const SheetGrid({required this.rows, required this.cols, required this.colName, required this.width, required this.cell, required this.anchor, this.at, this.more, this.note});
  final int rows;
  final int cols;
  final String Function(int col) colName;

  /// The width of a column in points of the screen; null for the usual one.
  final double? Function(int col) width;

  /// The cell at a place; null where a merged cell beside or above covers it.
  final SheetCell? Function(int row, int col) cell;

  /// For a place a merged cell covers, where that cell is; null for any other.
  final (int, int)? Function(int row, int col) anchor;

  /// The cell picked: (row, column); its row and column are marked in the heads.
  final (int, int)? at;
  final Act? more;
  final String? note;
}

class SheetCell {
  const SheetCell(this.text, {this.bold = false, this.italic = false, this.fill, this.color, this.align, this.rowSpan = 1, this.colSpan = 1, this.region, this.edges = '', this.calc = false, this.picked = false, this.tip, this.tap});
  final String text;
  final bool bold;
  final bool italic;

  /// Colours as `#rrggbb`.
  final String? fill;
  final String? color;

  /// `left`, `center`, `right`; null: as the surface would.
  final String? align;
  final int rowSpan;
  final int colSpan;

  /// The kind of the region the cell lies in ([Tone.table], [Tone.cells], [Tone.block]).
  final Tone? region;

  /// The sides at which the region ends here: letters of `tblr`.
  final String edges;
  final bool calc;
  final bool picked;
  final String? tip;
  final void Function()? tap;
}
