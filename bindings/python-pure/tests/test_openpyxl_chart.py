# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Charts of the openpyxl facade.

The golden file `golden/openpyxl_chart.json` holds what the facade of xlcells gives for the
same calls (`chart._xml()`, `chart._drawing()`, references), made in the root environment.
"""

from __future__ import annotations

import json
import pathlib

import pytest

from xlframes.openpyxl import chart as ch

GOLDEN = pathlib.Path(__file__).parent / "golden" / "openpyxl_chart.json"


class Sheet:
    title = "Data's"


class Anchor:
    coordinate = "C4"


def test_charts_as_xlcells_writes_them() -> None:
    ws = Sheet()
    out: list[object] = []
    r = ch.Reference(ws, min_col=2, min_row=1, max_col=3, max_row=4)
    out += [str(r), len(r), [str(x) for x in r.rows], [str(x) for x in r.cols], r.sheetname]
    one = ch.Reference(ws, min_col=1, min_row=2)
    out += [
        str(one),
        len(one),
        str(ch.Reference(range_string="'A b'!$A$1:$A$3")),
        str(ch.Reference(range_string="S!B2")),
    ]
    row = ch.Reference(ws, min_col=1, min_row=1, max_col=4, max_row=1)
    out += [len(row), row.pop(), str(row)]
    cats = ch.Reference(ws, min_col=1, min_row=2, max_row=4)
    kinds: list[type[ch.BarChart | ch.LineChart | ch.PieChart | ch.ScatterChart]] = [
        ch.BarChart, ch.LineChart, ch.PieChart, ch.ScatterChart,
    ]  # fmt: skip
    for cls in kinds:
        c = cls()
        c.title = "T&"
        c.x_axis.title = "x"
        c.y_axis.title = "y"
        c.add_data(r, titles_from_data=True)
        c.add_data(r, from_rows=True)
        c.append(ch.Series(one, xvalues=cats, title="named"))
        c.set_categories(cats)
        out += [c._xml(), list(c._drawing()[:4]), len(c.ser)]
    b = ch.BarChart()
    b.type = "bar"
    b.overlap = 100
    b.legend = None
    b.anchor = Anchor()
    b.width = 10
    out += [b._xml(), list(b._drawing()[:4])]
    assert json.loads(json.dumps(out)) == json.loads(GOLDEN.read_text(encoding="utf-8"))


def test_errors() -> None:
    with pytest.raises(TypeError, match="a Reference needs a worksheet or a range_string"):
        ch.Reference()
    with pytest.raises(TypeError, match="expected <class 'int'>"):
        ch.Reference(Sheet())
    with pytest.raises(NotImplementedError):
        ch._Chart()._plot()
