/// The colours of the app, by what they are for, as `#rrggbb`: one list for every
/// surface.
library;

// In the manner of Excel: its green for the bar at the top and what is picked, thin grey
// lines between the cells, grey heads of rows and columns.
const light = {
  'bg': '#ffffff', 'panel': '#f3f3f3', 'line': '#d4d4d4', 'grid': '#e1e1e1', 'head': '#f5f5f5', 'text': '#242424', 'soft': '#616161',
  'brand': '#107c41', 'onBrand': '#ffffff', 'accent': '#107c41', 'link': '#0f6cbd',
  'calc': '#eef6f1', 'kept': '#fff4ce', 'own': '#fde7e9', 'pick': '#d3ecdc',
  'table': '#0f6cbd', 'cells': '#8a3ab9', 'block': '#c4590f', 'warn': '#8a5a00', 'ok': '#107c41',
  'error': '#c4314b',
  // Text that says what went wrong, text on the accent (a button that is on), and the
  // edge of what can be pressed or typed into: each with the contrast WCAG asks for
  // (4.5 to 1 for text, 3 to 1 for the edge of a control) on the grounds it stands on.
  'errorText': '#c4314b', 'onAccent': '#ffffff', 'edge': '#8a8a8a',
  // What a formula being typed would give; the colours that say what belongs together.
  'preview': '#e6f0fb', 't0': '#0f6cbd', 't1': '#b04e0c', 't2': '#8a3ab9', 't3': '#107c41', 't4': '#c4314b', 't5': '#8a5a00',
};

const dark = {
  'bg': '#1f1f1f', 'panel': '#292929', 'line': '#3d3d3d', 'grid': '#333333', 'head': '#2b2b2b', 'text': '#e8e8e8', 'soft': '#a8a8a8',
  'brand': '#185c37', 'onBrand': '#ffffff', 'accent': '#5ec58a', 'link': '#62abf5',
  'calc': '#1f3328', 'kept': '#3a3214', 'own': '#3d2226', 'pick': '#24452f',
  'table': '#62abf5', 'cells': '#c084fc', 'block': '#f59e5b', 'warn': '#e0b341', 'ok': '#5ec58a',
  'error': '#c4314b',
  'errorText': '#f1707b', 'onAccent': '#0f2417', 'edge': '#7a7a7a',
  'preview': '#1d2f44', 't0': '#62abf5', 't1': '#f59e5b', 't2': '#c084fc', 't3': '#5ec58a', 't4': '#f1707b', 't5': '#e0b341',
};

/// The colours the surfaces draw on each other: (ink, ground, the contrast WCAG asks
/// for: 4.5 to 1 for text, 3 to 1 for the edge of a control). Every pair a surface draws
/// belongs here; a test holds each of them in both themes.
const drawn = [
  ('text', 'bg', 4.5), ('text', 'panel', 4.5), ('text', 'head', 4.5), ('soft', 'bg', 4.5), ('soft', 'head', 4.5), ('soft', 'panel', 4.5),
  // The grounds of cells: calculated, kept by the workbook, a row of its own, picked, a preview.
  ('text', 'calc', 4.5), ('text', 'kept', 4.5), ('text', 'own', 4.5), ('text', 'pick', 4.5), ('text', 'preview', 4.5), ('soft', 'kept', 4.5),
  ('link', 'bg', 4.5), ('warn', 'kept', 4.5), ('warn', 'bg', 4.5), ('ok', 'bg', 4.5),
  ('errorText', 'bg', 4.5), ('errorText', 'panel', 4.5), ('onAccent', 'accent', 4.5), ('onBrand', 'brand', 4.5),
  ('edge', 'bg', 3.0), ('edge', 'panel', 3.0),
  ('t0', 'head', 4.5), ('t1', 'head', 4.5), ('t2', 'head', 4.5), ('t3', 'head', 4.5), ('t4', 'head', 4.5), ('t5', 'head', 4.5),
];

/// The text on a cell that brings a fill of its own but no colour of its text: the
/// fills of workbooks are made for dark text.
const onFill = '#1c2026';

/// The colours as CSS variables (`--bg` and so on): those of a [theme] (`light`, `dark`),
/// or without one dark where the surface is.
String cssVariables([String? theme]) {
  String vars(Map<String, String> colours) => ':root{${colours.entries.map((e) => '--${e.key}:${e.value}').join(';')}}';
  return switch (theme) {
    'dark' => vars(dark),
    'light' => vars(light),
    _ => '${vars(light)}@media(prefers-color-scheme:dark){${vars(dark)}}',
  };
}
