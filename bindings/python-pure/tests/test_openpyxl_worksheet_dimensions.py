# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the tests read the state the writer of the core reads, through `_state`, `_is_plain`, `_xml`)
"""Row and column dimensions and the sheet's format properties.

Expected values: what the openpyxl facade of xlcells gives for the same calls (with a
workbook of xlcells where these tests use small stand-ins for sheet and workbook).
"""

from __future__ import annotations

import copy
from dataclasses import dataclass, field

import pytest
from xlframes.openpyxl._spec import FORMAT_GENERAL, PLAIN, StyleKey

from xlframes.openpyxl._styles import Alignment, Border, Color, Fill, Font, PatternFill, Protection
from xlframes.openpyxl.worksheet import dimensions as dm


@dataclass
class _Named:
    name: str
    number_format: str = "0.00"
    font: Font = field(default_factory=lambda: Font(b=True, color=Color(rgb="FF006100")))
    fill: Fill = field(default_factory=PatternFill)
    border: Border = field(default_factory=Border)
    alignment: Alignment = field(default_factory=Alignment)
    protection: Protection = field(default_factory=Protection)


class _Book:
    _defaults: StyleKey = PLAIN

    def _named_style(self, value: object) -> _Named:
        return _Named(name=str(value))


class _Sheet:
    def __init__(self) -> None:
        self.parent = _Book()
        self.row_dimensions = dm.DimensionHolder[int, dm.RowDimension](self, default_factory=dm.RowDimension)
        self.column_dimensions = dm.DimensionHolder[str, dm.ColumnDimension](self, default_factory=dm.ColumnDimension)


def _ht(r: dm.RowDimension) -> float | None:
    return r.ht


def _width(c: dm.ColumnDimension) -> tuple[float, bool, bool]:
    return c.width, c.customWidth, c.bestFit


def test_sheet_format_and_dimension() -> None:
    assert dm.SheetFormatProperties(outlineLevelRow=2)._xml() == (
        '<sheetFormatPr baseColWidth="8" defaultRowHeight="15" outlineLevelRow="2"/>'
    )
    assert dm.SheetDimension(ref="A1:C3").boundaries == (1, 1, 3, 3)
    with pytest.raises(TypeError, match="NoneType"):
        _ = dm.SheetDimension().boundaries


def test_row_dimension() -> None:
    r = dm.RowDimension(None, index=3, height=20, hidden=True, outline_level=2, r=4, thickTop=True)
    assert (r.index, r.r, r.ht, r.height, r.hidden, r.outlineLevel) == (4, 4, 20.0, 20.0, True, 2)
    assert (r.customHeight, r.customFormat, r.s, r.visible, r.style) == (True, False, None, False, "Normal")
    attrs = {"hidden": "1", "outlineLevel": "2", "ht": "20.0", "customHeight": "1", "thickTop": "1"}
    assert dict(r) == attrs
    assert repr(r) == f"<RowDimension Instance, Attributes={attrs}>"
    assert not r._is_plain()
    r.height = None
    r.r = 7
    assert (_ht(r), r.index) == (None, 7)
    r.height = 3
    assert _ht(r) == 3.0
    assert dm.RowDimension(None, visible=False).hidden
    plain = dm.RowDimension(None)
    assert plain._is_plain()
    assert plain._state() == (None, False, 0, False, (FORMAT_GENERAL, *PLAIN[1:]), False, False)
    assert not plain.has_style
    styled = dm.RowDimension(None, s=("0.00", *PLAIN[1:]))
    assert (styled.has_style, styled.s, styled.customFormat) == (True, 1, True)


def test_column_dimension() -> None:
    c = dm.ColumnDimension(None, index="C", width=12, auto_size=True, outline_level=1, visible=False)
    assert (c.width, c.customWidth, c.auto_size, c.bestFit, c.hidden, c.outline_level) == (
        12.0, True, True, True, True, 1,
    )  # fmt: skip
    assert dict(c) == {
        "hidden": "1", "outlineLevel": "1", "width": "12.0", "bestFit": "1", "customWidth": "1", "style": "Normal",
    }  # fmt: skip
    assert not c._is_plain()
    assert (c.min, c.max) == (None, None)
    c.reindex()
    assert (c.min, c.max, c.range) == (3, 3, "C:C")
    c.reindex()
    assert c._state()[:5] == (12.0, True, True, 1, False)
    assert c._state()[6:] == (3, 3)
    c.width = None
    c.auto_size = 0
    assert _width(c) == (13, False, False)
    c.outline_level = None
    assert c.outlineLevel is None
    with pytest.raises(TypeError, match="NoneType"):
        _ = dm.ColumnDimension(None).range
    assert dm.ColumnDimension(None)._is_plain()


def test_styles_of_dimensions() -> None:
    ws = _Sheet()
    d = ws.column_dimensions["B"]
    assert d.parent is ws
    d.font = Font(b=True)
    assert (d.has_style, d._is_plain(), dict(d)) == (True, False, {"width": "13", "style": "Normal"})
    d.style = "Good"
    assert d.style == "Good"
    assert d.font.color is not None
    assert d.font.color.rgb == "FF006100"
    d.style = "Normal"
    assert (d.style, d._style_name) == ("Normal", None)
    d.number_format = ""
    assert d._style_key()[0] == FORMAT_GENERAL
    clone = copy.copy(d)
    assert clone is not d
    assert clone.font == d.font


def test_holder_groups() -> None:
    ws = _Sheet()
    _ = ws.column_dimensions["B"]
    ws.column_dimensions.group("D", "F", outline_level=2, hidden=True)
    ws.column_dimensions["E"].width = 4
    ws.column_dimensions.group("D", "F", outline_level=2, hidden=True)
    assert sorted((k, v.min, v.max, v.outlineLevel, v.hidden) for k, v in ws.column_dimensions.items()) == [
        ("B", None, None, 0, False),
        ("D", 4, 6, 2, True),
    ]
    ws.column_dimensions.group("H")
    assert (ws.column_dimensions["H"].min, ws.column_dimensions["H"].max) == (8, 8)
    ws.row_dimensions.group(2, 4, hidden=True)
    assert sorted((k, v.outlineLevel, v.hidden) for k, v in ws.row_dimensions.items()) == [
        (2, 1, True),
        (3, 1, True),
        (4, 1, True),
    ]
    ws.row_dimensions.group(9)
    assert ws.row_dimensions[9].outlineLevel == 1
    assert ws.row_dimensions.max_outline is None
    with pytest.raises(TypeError, match="not callable"):
        _ = dm.DimensionHolder[int, dm.RowDimension](None)[1]
