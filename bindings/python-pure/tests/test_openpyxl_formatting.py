# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
"""Conditional formatting of the openpyxl facade.

The golden file `golden/openpyxl_formatting.json` holds what the facade of xlcells gives for
the same calls (rule specs for the writer, reprs, rules read from a file, the list of a sheet),
made in the root environment.
"""

from __future__ import annotations

import json
import pathlib
import re

import pytest

from xlframes.openpyxl import _styles as s
from xlframes.openpyxl.formatting import ConditionalFormatting, ConditionalFormattingList
from xlframes.openpyxl.formatting import rule as r_

GOLDEN = pathlib.Path(__file__).parent / "golden" / "openpyxl_formatting.json"


def spec(r: r_.Rule) -> list[object]:
    attrs, inner, dxf = r._spec()
    return [[list(a) for a in attrs], inner, dxf]


def test_as_xlcells() -> None:
    out: list[object] = []
    r1 = r_.ColorScaleRule(
        start_type="min", start_color="FF0000", mid_type="percentile", mid_value=50, mid_color="FFFF00",
        end_type="max", end_color=s.Color("00FF00"),
    )  # fmt: skip
    r2 = r_.CellIsRule(
        operator=">", formula=["1"], stopIfTrue=True, font=s.Font(b=True),
        fill=s.PatternFill(fill_type="solid", fgColor="FFC7CE"),
    )  # fmt: skip
    r3 = r_.FormulaRule(formula=["A1>2"], border=s.Border(left=s.Side(style="thin")))
    r4 = r_.IconSetRule("3Arrows", "percent", [0, 33, 67], showValue=False, percent=True, reverse=True)
    r5 = r_.DataBarRule(start_type="min", end_type="max", color="638EC6", showValue=True, minLength=0, maxLength=100)
    r6 = r_.Rule(type="top10", rank=5, percent=True, bottom=False, dxfId=3)
    r7 = r_.CellIsRule(operator="between", formula=["1", "$A$1"])
    r8 = r_.Rule(
        type="expression", formula=['A1<B1&"x"'], aboveAverage=None, equalAverage=True, stdDev=1,
        timePeriod="today", text="x", operator="containsText",
    )  # fmt: skip
    out.extend(
        [spec(r), repr(r)[:200], hash(r) == hash(r), r == r, r != r6]  # noqa: PLR0124 - a rule compared with itself
        for r in (r1, r2, r3, r4, r5, r6, r7, r8)
    )
    fo = [
        r_.FormatObject("num", 5), r_.FormatObject("num", "$A$1"), r_.FormatObject("formula", "A1*2"),
        r_.FormatObject("percent", "50"), r_.FormatObject("min", None, gte=False),
    ]  # fmt: skip
    out.append([(f.val, f._xml(), repr(f)) for f in fo])
    inner = (
        '<formula>A1&gt;1</formula><colorScale><cfvo type="min"/><cfvo type="max"/><color rgb="FFFF0000"/>'
        '<color theme="4" tint="0.5"/></colorScale><dataBar minLength="x" showValue="0"><cfvo type="num" val="abc"/>'
        '<cfvo type="formula" val="A1"/><color rgb="FF638EC6"/></dataBar><iconSet iconSet="3Flags" reverse="1">'
        '<cfvo type="percent" val="0" gte="0"/></iconSet><extLst/>'
    )
    attrs = [("type", "expression"), ("priority", "2"), ("stopIfTrue", "1"), ("custom", "z"), ("rank", "x")]
    dxf = '<font><b/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFF0000"/></patternFill></fill>'
    loaded = r_.Rule._load(attrs, inner, dxf)
    out.append(
        [
            spec(loaded),
            loaded._spec() == (attrs, inner, dxf),
            loaded.priority,
            loaded.rank,
            loaded.stopIfTrue,
            loaded.formula,
        ]
    )
    loaded.priority = 5
    out.append(spec(loaded))
    bar = r_.Rule._load([("type", "dataBar")], '<dataBar><cfvo type="min"/></dataBar>', None)
    assert bar.dataBar is not None
    out.append([spec(bar), bar.dataBar.color])
    cfl = ConditionalFormattingList()
    cfl.add("A1:B2", r1)
    cfl.add("A1:B2", r2)
    cfl["C1 D2"] = r3
    cfl.add(ConditionalFormatting("E1"), r6)
    out.append([
        len(cfl), bool(cfl), bool(ConditionalFormattingList()),
        [(str(c.sqref), repr(c), [x.priority for x in c.rules], str(c.cells)) for c in cfl],
        [x.priority for x in cfl["A1:B2"]],
    ])  # fmt: skip
    cf = ConditionalFormatting("A1:B2", cfRule=[r1])
    same = ConditionalFormatting("A1:B2")
    out.append(["A1" in cf, "C3" in cf, cf == same, cf == 1, hash(cf) == hash(same), len(cf.rules)])
    del cfl["C1 D2"]
    out.append(len(cfl))
    with pytest.raises(
        ValueError, match=re.escape("Only instances of openpyxl.formatting.rule.Rule may be added")
    ) as e:
        cfl.add("A1", "notarule")
    out.append(str(e.value))
    want = json.loads(GOLDEN.read_text(encoding="utf-8"))
    assert json.loads(json.dumps(out, default=str)) == want


def test_errors() -> None:
    with pytest.raises(ValueError, match=re.escape("Value must be one of {'num', 'percent', 'max', 'min', 'formula'")):
        r_.FormatObject("nope")
    with pytest.raises(ValueError, match="Value must be one of"):
        r_.IconSet("9Bad")
    with pytest.raises(ValueError, match="Value must be one of"):
        r_.Rule("bogus")
    with pytest.raises(TypeError, match="float"):
        r_.FormatObject("num", [1])
    with pytest.raises(TypeError, match="a colour scale needs colours"):
        r_.ColorScale(color=[None])
    with pytest.raises(TypeError, match="not iterable"):
        r_.IconSetRule("3Arrows", "percent")
    assert r_.FormatObject("num", 1) != r_.IconSet()
    cf = ConditionalFormatting("A1")
    cf.rules = [r_.Rule("expression")]
    assert len(cf.cfRule) == 1
    assert cf.pivot is None
    assert r_.IconSet()._xml() == "<iconSet></iconSet>"
    empty = r_.ColorScaleRule()
    assert empty.colorScale is not None
    assert empty.colorScale._xml() == "<colorScale></colorScale>"
    cfl = ConditionalFormattingList()
    cfl.add(cf, r_.Rule("expression", priority=7))
    assert [x.priority for x in cfl[cf]] == [7]
