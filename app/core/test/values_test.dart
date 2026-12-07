// Values as Excel writes them here, and read back: what is shown and typed over is the
// value it was (stage 9 of the build plan).
import 'package:test/test.dart';
import 'package:xl_app_core/xl_app_core.dart';

void main() {
  test('a number written as here and read back is the number', () {
    const numbers = [0, 1, -1, 7, 12, 999, 1000, 1234, -1234, 12345678, 2.5, -2.5, 0.25, 1234.5, 1.234, 12.345678, 999999.999999, 1e-7, 3.14159, -0.001, 123456789012];
    for (final v in numbers) {
      final text = germanNumber(v);
      expect(typed(text), v, reason: '$v written as $text');
      expect(typed(text, 'Float64'), v, reason: '$v written as $text into a column of numbers');
    }
    // As shown: six places at most.
    for (final v in [1.5, 1234.567891, -98765.4321]) {
      expect(typed(shown(v)), v);
    }
  });

  test('how numbers, truths and dates look', () {
    expect([shown(1234), shown(1234.5), shown(-0.25), shown(1000000), shown(2.38), shown(true), shown(false)], ['1.234', '1.234,5', '-0,25', '1.000.000', '2,38', 'WAHR', 'FALSCH']);
    expect([shownAs('2026-01-31', 'Date'), shownAs('2026-01-31 12:30:00', 'Datetime(us)')], ['31.01.2026', '31.01.2026 12:30:00']);
  });

  test('what is typed is read as here: comma, points between thousands, WAHR, a date', () {
    expect([typed('1.234,5'), typed('1234,5'), typed('2.5'), typed('1.234'), typed('-3'), typed(' 7 '), typed('1e3')], [1234.5, 1234.5, 2.5, 1234, -3, 7, 1000]);
    expect([typed('WAHR'), typed('falsch'), typed('ab,c'), typed('1.23.4')], [true, false, 'ab,c', '1.23.4']);
    expect([typed('31.1.2026', 'Date'), typed('31.01.2026'), typed('31.01.2026 12:30', 'Datetime')], ['2026-01-31', '2026-01-31', '2026-01-31 12:30']);
    expect(typed('1.234', 'String'), '1.234', reason: 'text stays text');
  });

  test('a filter takes numbers and dates as written here', () {
    expect(filterOf('n', '> 1.000'), {'column': 'n', 'op': '>', 'value': '1000'});
    expect(filterOf('n', '>= 2,5'), {'column': 'n', 'op': '>=', 'value': '2.5'});
    expect(filterOf('d', '< 31.01.2026'), {'column': 'd', 'op': '<', 'value': '2026-01-31'});
    expect(filterExpr('n > 1.000,5', ['n']), 'pl.col("n") > 1000.5');
  });

  test('a formula as Excel in German writes it, and back', () {
    const german = {'SUMIF': 'SUMMEWENN', 'ROUND': 'RUNDEN', 'IF': 'WENN', 'SUM': 'SUMME', 'VLOOKUP': 'SVERWEIS'};
    const kept = 'SUMIF(Sales[Region],"Nord, Süd",Sales[Umsatz])*0.19+ROUND(qty*1.5,2)';
    const shown = 'SUMMEWENN(Sales[Region];"Nord, Süd";Sales[Umsatz])*0,19+RUNDEN(qty*1,5;2)';
    expect(formulaGerman(kept, german), shown);
    expect(formulaEnglish(shown, german), kept);
    // Typed with commas as in English: only the names.
    expect(formulaEnglish('RUNDEN(qty*1.5,2)', german), 'ROUND(qty*1.5,2)');
    // Names that are no functions, sheets, cells: as they are.
    expect(formulaGerman("IF(A1>0,'Mein Blatt'!B2,Sum_total)", german), "WENN(A1>0;'Mein Blatt'!B2;Sum_total)");
    expect(formulaEnglish('summewenn(a;b)', german), 'SUMIF(a,b)');
  });

  test('numbers as their format in Excel shows them here', () {
    expect(formatted(19.9, '#,##0.00 "€"'), '19,90 €');
    expect(formatted(1250, '#,##0.00 "€"'), '1.250,00 €');
    expect(formatted(0.132, '0.0%'), '13,2 %');
    expect(formatted(0.19, '0%'), '19 %');
    expect(formatted(1234, '#,##0'), '1.234');
    expect(formatted(-1234.567, '#,##0.00'), '-1.234,57');
    expect(formatted(12.5, '[\$€-407] #,##0.00'), '€ 12,50');
    expect(formatted(46053, 'dd.mm.yyyy'), '31.01.2026');
    expect(formatted(46053, 'mm-dd-yy'), '31.01.2026');
    expect(formatted(46053.5, 'dd.mm.yyyy hh:mm'), '31.01.2026 12:00');
    expect(formatted(3.14159, '0.0#'), '3,14');
    expect((formatted(3, 'General'), formatted('x', '0.0'), formatted(3, null)), (null, null, null));
  });

  test('why a plan did not hold, in words of here', () {
    expect(reasonShown('criterion with an operator, wildcard or number as text (row 1 and 0 more)'), 'ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: dafür rechnet nur Excel richtig (Zeile 1)');
    expect(reasonShown('wildcard in a lookup key (row 3 and 2 more)'), endsWith('(Zeile 3 und 2 weitere)'));
  });

  test('charts: the steps of an axis, the spread of values, the words and the picture', () {
    expect(ticks(0, 23), [0, 5, 10, 15, 20, 25]);
    expect((axisNumber(1500), axisNumber(2500000), axisNumber(0.25)), ('1.500', '2,5 Mio.', '0,25'));
    final spread = spreadOf([1, 2, 2, 3, 9]);
    expect(spread.fold<double>(0, (n, p) => n + p.$2), 5);
    expect(spread.first.$1, '1 – 2');
    const c = Chart(ChartKind.bar, 'amount je region', [('Nord', 15, '15'), ('Ost', 7, '7'), ('Süd', 23, '23')]);
    expect(chartWords(c), 'Balkendiagramm »amount je region«: Nord: 15; Ost: 7; Süd: 23.');
    expect(chartShapes(c, 640, 280).whereType<ChartBar>().length, 3);
    expect(chartShapes(c, 640, 280, title: false).whereType<ChartText>().any((t) => t.text == c.title), isFalse);
    final svg = chartSvg(c, theme: 'light');
    expect(svg, startsWith('<svg '));
    expect(svg, contains('<title>Balkendiagramm'));
    expect('<rect class="xc-f-t0"'.allMatches(svg).length, 3);
    expect(chartSvg(const Chart(ChartKind.line, 'a <b> & c', []), theme: 'vars'), allOf(contains('a &lt;b&gt; &amp; c'), contains('var(--t0)')));
  });
}
