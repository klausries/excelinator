# SPDX-License-Identifier: MIT OR Apache-2.0
"""The modules of `xlframes.openpyxl.styles` and `xlframes.openpyxl.cell` (text and rich text).

Expected values: the xlcells facade on the same calls.
"""

from __future__ import annotations

from typing import cast

import pytest

from xlframes.openpyxl import styles
from xlframes.openpyxl.cell import rich_text, text
from xlframes.openpyxl.styles import alignment, borders, builtins, colors, fills, fonts, numbers, protection
from xlframes.openpyxl.styles.named_styles import NamedStyle, NamedStyleList


def test_reexports() -> None:
    assert styles.Font is fonts.Font
    assert fonts.BLACK == "00000000"
    assert borders.BORDER_THIN == "thin"
    assert fills.FILL_SOLID == "solid"
    assert protection.Protection is styles.Protection
    assert alignment.Alignment is styles.Alignment
    assert "center" in alignment.horizontal_alignments
    assert rich_text.CellRichText.__name__ == "CellRichText"
    assert text.InlineFont.__name__ == "InlineFont"
    assert builtins.STYLES[0][0] == "Normal"
    assert styles.DifferentialStyle.__name__ == "DifferentialStyle"


def test_colors() -> None:
    assert colors.WHITE == "00FFFFFF"
    palette = colors.ColorList([colors.Color("FF0000"), "00ABCDEF"])
    assert palette.index == ["00FF0000", "00ABCDEF"]
    assert palette
    assert not colors.ColorList()
    assert colors.ColorList(mruColors=["00000000"])


def test_numbers() -> None:
    kinds = [numbers.is_datetime(f) for f in (None, "0.00", "yyyy-mm-dd h:mm", "yyyy-mm-dd", "mm", "h:mm", "[h]:mm")]
    assert kinds == [None, None, "datetime", "date", "date", "time", "time"]
    assert not numbers.is_timedelta_format(None)
    assert numbers.is_timedelta_format("[h]:mm")
    assert not numbers.is_date_format(None)
    assert numbers.is_builtin("0%")
    assert numbers.builtin_format_code(9) == "0%"
    assert numbers.builtin_format_id(None) is None
    assert numbers.builtin_format_id("0%") == 9
    fmt = numbers.NumberFormat(164, "0.000")
    formats = numbers.NumberFormatList([fmt])
    assert (formats[0].numFmtId, formats[0].formatCode) == (164, "0.000")


def test_named_styles() -> None:
    styles_list = NamedStyleList()
    a = NamedStyle("A")
    styles_list.append(a)
    styles_list.append(NamedStyle("B", number_format="0%", hidden=1, xfId=3))
    assert styles_list.names == ["A", "B"]
    assert styles_list[0] is a
    assert styles_list["A"] is a
    assert styles_list[0:1] == [a]
    assert repr(styles_list["B"]) == "NamedStyle('B')"
    assert styles_list["B"].hidden
    assert styles_list["B"].number_format == "0%"
    with pytest.raises(KeyError, match="No named style with the name C exists"):
        styles_list["C"]
    with pytest.raises(TypeError, match="Only NamedStyle instances can be added"):
        styles_list.append(cast("NamedStyle", "A"))
    with pytest.raises(ValueError, match="Style A exists already"):
        styles_list.append(NamedStyle("A"))
    a.bind(styles_list)
