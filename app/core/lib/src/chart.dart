/// A chart of the values of an analysis (build plan, stage 28) as shapes: bars, a line,
/// words. The surfaces draw the shapes (the page as SVG, the desktop with a painter), so
/// both show the same; [chartSvg] is the page's picture and the image one saves.
library;

import 'dart:math' as math;

import 'palette.dart';
import 'parts.dart';
import 'values.dart';

/// A bar, from its top left corner, in the colour of [ink] (a key of the palette).
class ChartBar {
  const ChartBar(this.x, this.y, this.w, this.h, [this.ink = 't0']);
  final double x, y, w, h;
  final String ink;
}

/// A line through points; [dots] marks each.
class ChartLine {
  const ChartLine(this.points, {this.ink = 't0', this.width = 2, this.dots = false});
  final List<(double, double)> points;
  final String ink;
  final double width;
  final bool dots;
}

/// Words at a point: [anchor] `start`, `middle` or `end` of them stands there.
class ChartText {
  const ChartText(this.x, this.y, this.text, {this.anchor = 'middle', this.ink = 'soft', this.size = 11, this.strong = false});
  final double x, y;
  final String text, anchor, ink;
  final double size;
  final bool strong;
}

/// The words of a number on an axis: short, as German writes it (`1.500`, `2,5`, `1,2 Mio.`).
String axisNumber(double v) {
  final a = v.abs();
  if (a >= 1e9) return '${germanNumber(_round(v / 1e9))} Mrd.';
  if (a >= 1e6) return '${germanNumber(_round(v / 1e6))} Mio.';
  return germanNumber(_round(v));
}

num _round(double v) => v == v.roundToDouble() ? v.round() : (v * 100).round() / 100;

/// Steps for an axis from [low] to [high]: about five, each 1, 2 or 5 times a power of ten.
List<double> ticks(double low, double high) {
  if (high <= low) high = low + 1;
  final rough = (high - low) / 5;
  final power = math.pow(10, (math.log(rough) / math.ln10).floor()).toDouble();
  final step = [1.0, 2.0, 5.0, 10.0].map((m) => m * power).firstWhere((s) => s >= rough);
  final first = (low / step).floor() * step, out = <double>[];
  for (var t = first; t <= high + step * 1e-9; t += step) {
    out.add((t / step).round() * step);
  }
  if (out.last < high) out.add(out.last + step);
  return out;
}

/// The values of a column as bins of about equal width for a [ChartKind.spread]: each
/// point a range (`10 – 20`) and how many values lie in it (the last takes its upper end).
List<ChartPoint> spreadOf(List<double> values) {
  final v = values.where((x) => x.isFinite).toList();
  if (v.isEmpty) return const [];
  final low = v.reduce(math.min), high = v.reduce(math.max);
  if (low == high) return [(axisNumber(low), v.length.toDouble(), germanNumber(v.length))];
  final t = ticks(low, high), step = (t[1] - t[0]) / 2;
  final from = (low / step).floor() * step;
  final n = math.min(((high - from) / step).floor() + 1, 50);
  final counts = List<int>.filled(n, 0);
  for (final x in v) {
    counts[math.min(((x - from) / step).floor(), n - 1)]++;
  }
  return [
    for (var k = 0; k < n; k++) ('${axisNumber(from + k * step)} – ${axisNumber(from + (k + 1) * step)}', counts[k].toDouble(), germanNumber(counts[k])),
  ];
}

/// What a chart shows, in words, for those who do not see it.
String chartWords(Chart c) {
  final kind = switch (c.kind) {
    ChartKind.bar => 'Balkendiagramm',
    ChartKind.line => 'Liniendiagramm',
    ChartKind.spread => 'Verteilung',
  };
  const most = 12;
  final points = c.points;
  final listed = [for (final p in points.take(most)) '${p.$1}: ${p.$3}'].join('; ');
  return '$kind »${c.title}«${points.isEmpty ? ' ohne Werte' : ': $listed${points.length > most ? ' und ${points.length - most} weitere' : ''}'}.';
}

/// The shapes of a chart in a box [width] × [height], with its [title] at the top.
List<Object> chartShapes(Chart c, double width, double height, {bool title = true}) {
  final shapes = <Object>[if (title) ChartText(8, 16, c.title, anchor: 'start', ink: 'text', size: 13, strong: true)];
  final points = c.points;
  if (points.isEmpty) return [...shapes, ChartText(width / 2, height / 2, 'Keine Werte')];
  final values = [for (final p in points) p.$2.isFinite ? p.$2 : 0.0];
  final t = ticks(math.min(0, values.reduce(math.min)), math.max(0, values.reduce(math.max)));
  final (left, right, top, bottom) = (56.0, width - 12, 30.0, height - 34);
  double y(double v) => bottom - (v - t.first) / (t.last - t.first) * (bottom - top);
  for (final v in t) {
    shapes.add(ChartLine([(left, y(v)), (right, y(v))], ink: v == 0 ? 'soft' : 'line', width: 1));
    shapes.add(ChartText(left - 6, y(v) + 4, axisNumber(v), anchor: 'end'));
  }
  final n = points.length, slot = (right - left) / n;
  // Words under every k-th point, so that they do not run into each other.
  final every = math.max(1, (n * 70 / (right - left)).ceil());
  String cut(String s) => s.length > 14 ? '${s.substring(0, 13)}…' : s;
  for (var k = 0; k < n; k++) {
    if (k % every == 0) shapes.add(ChartText(left + slot * (k + .5), bottom + 16, cut(points[k].$1)));
  }
  final zero = y(math.max(0, t.first));
  switch (c.kind) {
    case ChartKind.bar || ChartKind.spread:
      final gap = c.kind == ChartKind.spread ? 1.0 : math.min(slot * .25, 12.0);
      for (var k = 0; k < n; k++) {
        final at = math.min(y(values[k]), zero), h = (y(values[k]) - zero).abs();
        shapes.add(ChartBar(left + slot * k + gap / 2, at, math.max(slot - gap, 1), h));
      }
    case ChartKind.line:
      shapes.add(ChartLine([for (var k = 0; k < n; k++) (left + slot * (k + .5), y(values[k]))], dots: n <= 60));
  }
  return shapes;
}

String _escape(String s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

String _n(double v) => v.toStringAsFixed(1);

/// The chart as an SVG picture: in the colours of [theme] (`light`, `dark`), in those of
/// the page it stands in (`vars`: its CSS variables, see [cssVariables]), or without one
/// in those of the system it is shown on.
String chartSvg(Chart c, {double width = 640, double height = 280, String? theme}) {
  const keys = ['bg', 'text', 'soft', 'line', 't0'];
  String classes(String Function(String) colour) => keys.map((k) => '.xc-f-$k{fill:${colour(k)}}.xc-s-$k{stroke:${colour(k)}}').join();
  final style = switch (theme) {
    'dark' => classes((k) => dark[k]!),
    'light' => classes((k) => light[k]!),
    'vars' => classes((k) => 'var(--$k)'),
    _ => '${classes((k) => light[k]!)}@media(prefers-color-scheme:dark){${classes((k) => dark[k]!)}}',
  };
  final out = StringBuffer()
    ..write('<svg xmlns="http://www.w3.org/2000/svg" width="${_n(width)}" height="${_n(height)}" viewBox="0 0 ${_n(width)} ${_n(height)}" class="xc" role="img">')
    ..write('<title>${_escape(chartWords(c))}</title><style>$style .xc text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}</style>')
    ..write('<rect class="xc-f-bg" width="100%" height="100%"/>');
  for (final s in chartShapes(c, width, height)) {
    switch (s) {
      case ChartBar():
        out.write('<rect class="xc-f-${s.ink}" x="${_n(s.x)}" y="${_n(s.y)}" width="${_n(s.w)}" height="${_n(s.h)}"/>');
      case ChartLine():
        out.write('<polyline class="xc-s-${s.ink}" fill="none" stroke-width="${_n(s.width)}" points="${s.points.map((p) => '${_n(p.$1)},${_n(p.$2)}').join(' ')}"/>');
        if (s.dots) {
          for (final p in s.points) {
            out.write('<circle class="xc-f-${s.ink}" cx="${_n(p.$1)}" cy="${_n(p.$2)}" r="3"/>');
          }
        }
      case ChartText():
        out.write('<text class="xc-f-${s.ink}" x="${_n(s.x)}" y="${_n(s.y)}" text-anchor="${s.anchor}" font-size="${_n(s.size)}"${s.strong ? ' font-weight="600"' : ''}>${_escape(s.text)}</text>');
    }
  }
  out.write('</svg>');
  return out.toString();
}
