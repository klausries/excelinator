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

  test('a leading zero is no thousand, a percent is a part, long numbers keep their digits', () {
    expect([typed('0.125'), typed('-0.125'), typed('1.234'), typed('13 %'), typed('12,5%'), typed('%')], [0.125, -0.125, 1234, 0.13, 0.125, '%']);
    expect('${typed('4111111111111111')}', '4111111111111111');
    expect(typed('90071992547409931234567'), '90071992547409931234567');
    expect([shown(4111111111111111), shown(12345678901234.5), shown(0.0000002), shown(-1234.5678901)], ['4.111.111.111.111.111', '12.345.678.901.234,5', '2e-7', '-1.234,56789']);
  });

  test('a filter takes a text in quotes as it is', () {
    for (final v in ['01067', '007', '1.10', '31.01.2026', 'Salz und Pfeffer', 'A; B', 'leer', 'sagt "ja"', 'schlicht', ' vorn', '>5']) {
      expect(filtersOf('x', oneOfText([filterText(v)])), [{'column': 'x', 'op': '=', 'value': v}], reason: v);
      expect(filtersOf('x', oneOfText([filterText(v), null, 'b'])), [{'column': 'x', 'op': 'in', 'value': [v, null, 'b']}], reason: v);
    }
    expect(filterText('schlicht'), 'schlicht');
    expect(filtersOf('x', '>= 2 und < 5'), [{'column': 'x', 'op': '>=', 'value': '2'}, {'column': 'x', 'op': '<', 'value': '5'}]);
    expect(filtersOf('x', '5" Rohr'), [{'column': 'x', 'op': 'contains', 'value': '5" Rohr'}]);
  });

  test('a decimal comma without a semicolon', () {
    const german = {'SUM': 'SUMME', 'ROUND': 'RUNDEN', 'IF': 'WENN', 'MAX': 'MAX'};
    for (final (typed, kept) in [
      ('preis*0,5', 'preis*0.5'), ('RUNDEN(preis*1,5)', 'ROUND(preis*1.5)'), ('SUMME(menge*1,19)', 'SUM(menge*1.19)'), ('(1,5+a)*2', '(1.5+a)*2'),
      ('ROUND(a,2)*1,5', 'ROUND(a,2)*1.5'), ('ROUND(a*1,5)', 'ROUND(a*1,5)'), ('MAX(1,2)', 'MAX(1,2)'), ('WENN(a>1,2,3)', 'IF(a>1,2,3)'),
      ('RUNDEN(a,2)', 'ROUND(a,2)'), ('MAX(A1,5)', 'MAX(A1,5)'), ('RUNDEN(a*1,5;2)', 'ROUND(a*1.5,2)'), ('"1,5"&x', '"1,5"&x'), ("SUMME('a,1'!B1)*0,5", "SUM('a,1'!B1)*0.5"),
    ]) {
      expect(formulaEnglish(typed, german), kept, reason: typed);
    }
  });

  test('a constant of an array keeps its shape', () {
    const german = {'SUM': 'SUMME', 'IF': 'WENN'};
    for (final (kept, shown) in [('SUM({1,2;3,4})', 'SUMME({1.2;3.4})'), ('SUM({1.5,2;3,4.25})', 'SUMME({1,5.2;3.4,25})'), ('MAX({1,2,3})', 'MAX({1.2.3})'), ('IF(a,{"x,y","z"},2)', 'WENN(a;{"x,y"."z"};2)'), ('SUM({-1.5;2.5})', 'SUMME({-1,5;2,5})')]) {
      expect(formulaGerman(kept, german), shown);
      expect(formulaEnglish(shown, german), kept, reason: shown);
    }
    expect(formulaEnglish('MAX({1,2,3})', german), 'MAX({1,2,3})', reason: 'as English has it');
    expect(formulaEnglish('LOOKUP(a,{1.5,2.5},b)', german), 'LOOKUP(a,{1.5,2.5},b)');
  });

  test('formats that scale, and those not read here', () {
    expect([formatted(1234567, '0.0,,"M"'), formatted(1234567, '#,##0,'), formatted(0.5, '# ?/?'), formatted(1500, '0.00E+00')], ['1,2 M', '1.235', null, null]);
    expect([formatted(4111111111, 'dd.mm.yyyy'), formatted(-1, 'dd.mm.yyyy')], [null, null]);
  });

  test('a block of the clipboard as Excel writes it', () {
    expect(blockOf('a\t"b\nc"\t"sagt ""ja"""\r\n1\t\t3\r\n'), [['a', 'b\nc', 'sagt "ja"'], ['1', '', '3']]);
    expect(blockOf('5" Rohr\t"offen\nx'), [['5" Rohr', '"offen'], ['x']]);
    expect([cellOfBlock('a\nb', 'String'), cellOfBlock('"x', 'String'), cellOfBlock(1234.5, 'Float64'), cellOfBlock(null, 'String')], ['"a\nb"', '"""x"', '1.234,5', '']);
  });
}
