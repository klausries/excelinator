part of 'app.dart';

const _how = {'polars': W.runsHere, 'plan': W.runsHere, 'rest': W.runsInBook};
const _written = {'polars': 'Lesbar geschrieben, wie man es von Hand schriebe', 'plan': 'Als Übersetzung des Rechenkerns: richtig, aber nicht zum Lesen gedacht'};
const _state = {'ok': 'richtig', 'differs': 'weicht ab', 'kept': 'nicht berechnet', 'of the moment': 'zeitabhängig'};

/// The program level: the workbook as a Python program on Polars (a port), how far it
/// is, and the code of each calculated column and cell.
extension _Program on App {
  Future<void> _loadPort() async {
    port = await _api('port', {'store': place.store});
  }

  Future<void> _makePort(bool again) async {
    if (again && !await host.confirm('Das Programm neu schreiben? Was darin von Hand geändert wurde, geht verloren.')) return;
    port = await _api('export_port', {'store': place.store, 'replace': again});
    say('Programm geschrieben: ${port!['folder']}');
    _changed();
  }

  List<Part> _programPage() {
    final p = port;
    if (p == null) return const [];
    if (p['exists'] != true) {
      return [
        Parts(Lay.page, [
          const Words('Programm', Tone.title),
          const Words('Die Formeln dieser Mappe als Programm zum Mitnehmen: Es rechnet dieselben Werte ohne Excel und prüft sie Wert für Wert gegen die Mappe. Gedacht für alle, die die Rechnung in eine Anwendung übernehmen oder einem Agenten zum Weiterbauen geben; zum Arbeiten mit den Daten braucht man es nicht.'),
          if (hasBook) Act(W.makeProgram, id: 'make.program', () => _do(() => _makePort(false)), tip: 'Schreibt ein Python-Projekt auf Polars in den Ordner ${p['folder']}') else const Words('Diese Daten haben keine Mappe: ein Programm wird aus einer Mappe erzeugt.', Tone.hint),
        ]),
      ];
    }
    final items = list(p['items']);
    int count(String key, String value) => items.where((i) => i[key] == value).length;
    final standalone = count('how', 'polars') + count('how', 'plan');
    final shown = place.item == null ? items : items.where((i) => i['region'] == place.item).toList();
    final key = portPicked;
    final picked = items.where((i) => '${i['region']}/${i['name']}' == key).firstOrNull;
    final checked = p['checked'] == true;
    // What the program names and the data has no more (a table renamed since, a column gone).
    final now = {for (final t in list(info?['tables'])) for (final c in list(t['columns'])) '${t['name']}[${c['name']}]'};
    final stale = [for (final i in items) if (!now.contains('${i['region']}[${i['name']}]')) '${i['region']}[${i['name']}]'];
    return [
      Parts(Lay.page, [
        const Words('Programm', Tone.title),
        Words(
          '${progress(standalone, items.length)}'
          '${checked ? ' Letzte Prüfung gegen die Mappe: richtig ${count('state', 'ok')}, abweichend ${count('state', 'differs')}, nicht berechnet ${count('state', 'kept')}.' : p['can_check'] == true ? ' Noch nicht gegen die Mappe geprüft.' : ''}',
        ),
        if (stale.isNotEmpty) Words('Das Programm ist älter als die Daten: Es nennt ${stale.join(', ')}, was es hier nicht mehr gibt. »Neu erzeugen« schreibt es für den Stand von jetzt.', Tone.warn),
        Parts(Lay.line, [
          if (p['can_check'] == true)
            Act(W.check, id: 'check', () => _do(() async {
              port = await _api('check_port', {'store': place.store});
              say('Geprüft: ${count('state', 'differs') == 0 ? 'keine Abweichung' : '${count('state', 'differs')} weichen ab'}.');
              _changed();
            }), tip: 'check.py des Programms ausführen: jeden Wert gegen die Mappe'),
          Act(p['url'] != null ? W.download : W.showFolder, id: 'program.deliver', () => host.deliver({'file': p['folder'], 'url': p['url']})),
          Act(W.remake, id: 'remake', hasBook ? () => _do(() => _makePort(true)) : null),
          if (place.item != null) _to('alle Tabellen', Place(place.store, Level.program)),
          // What those need who build on the program stands one step further.
          Act(W.forDevelopers, id: 'for.developers', () {
            portDetail = !portDetail;
            _changed();
          }, on: portDetail, tip: 'Wo das Programm liegt, wie es geschrieben ist und wie man es weiterbaut'),
        ]),
        if (portDetail)
          Parts(Lay.lines, [
            Words('Ordner: ${p['folder']} · ${count('how', 'polars')} lesbar geschrieben, ${count('how', 'plan')} als Übersetzung des Rechenkerns.', Tone.hint),
            const Words('Was die Mappe noch braucht, wird in port/calc.py an seiner Zeile durch eigenen Polars-Code ersetzt; check.py sagt danach, ob die Werte stimmen. Die Anleitung für Agenten liefert das Werkzeug port_guide.', Tone.hint),
          ]),
        Listing(
          ['Tabelle', 'Spalte oder Zelle', 'Formel', 'Stand', 'Geprüft', if (portDetail) 'Zeile'],
          [
            for (final i in shown)
              ListRow([
                Words('${i['region']}'),
                Act('${i['name']}', () {
                  portPicked = '${i['region']}/${i['name']}';
                  _changed();
                }, link: true),
                Words(i['logic'] != null ? de(i['logic']) : '${i['formula']}', Tone.mono),
                Words(_how[i['how']] ?? '${i['how']}', i['how'] == 'rest' ? Tone.badgeWarn : Tone.badgeOk, i['reason'] == null ? _written[i['how']] : reasonShown(i['reason'])),
                Words(_state[i['state']] ?? '–', i['state'] == 'differs' ? Tone.warn : Tone.plain),
                if (portDetail) Words('${i['line']}'),
              ], on: '${i['region']}/${i['name']}' == key),
          ],
          wide: true,
        ),
        if (picked != null) ...[
          Words('${picked['region']} · ${picked['name']}${portDetail ? ': port/calc.py, Zeile ${picked['line']}' : ', wie das Programm es rechnet'}', Tone.heading),
          if (picked['reason'] != null) Words(reasonShown(picked['reason']), Tone.hint),
          Words('${picked['code']}', Tone.report),
        ],
      ]),
    ];
  }
}
