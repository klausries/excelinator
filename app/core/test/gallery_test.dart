// The gallery: one screen with every kind of part in every way it is shown, which the
// surfaces draw in tests of their own. Here: that it holds all of them.
import 'package:test/test.dart';
import 'package:xl_app_core/xl_app_core.dart';

void main() {
  test('the gallery holds every kind of part, every lay, tone and ground', () {
    final s = gallery();
    final kinds = <String>{}, lays = <Lay>{}, tones = <Tone>{}, grounds = <Ground>{};
    void walk(Part p) {
      kinds.add(switch (p) {
        Parts() => 'Parts',
        Words() => 'Words',
        Landing() => 'Landing',
        Gap() => 'Gap',
        Act() => 'Act',
        Entry() => 'Entry',
        Pick() => 'Pick',
        Listing() => 'Listing',
        DataGrid() => 'DataGrid',
        SheetGrid() => 'SheetGrid',
        Chart() => 'Chart',
        Diagram() => 'Diagram',
        Ribbon() => 'Ribbon',
      });
      switch (p) {
        case Parts(:final lay, :final kids):
          lays.add(lay);
          kids.forEach(walk);
        case Words(:final tone):
          tones.add(tone);
        case Listing(:final rows):
          for (final r in rows) {
            r.cells.forEach(walk);
          }
        case DataGrid(:final cols):
          grounds.addAll(cols.map((c) => c.ground));
        case Ribbon(:final tabs):
          for (final t in tabs) {
            for (final g in t.groups) {
              g.parts.forEach(walk);
            }
          }
        default:
      }
    }

    [...s.head, ?s.ribbon, ...s.side, ...s.main, ...s.foot].forEach(walk);
    expect(kinds, containsAll(partKinds));
    expect(lays, containsAll(Lay.values));
    expect(tones, containsAll(Tone.values));
    expect(grounds, containsAll(Ground.values));
  });
}
