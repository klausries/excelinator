# SPDX-License-Identifier: MIT OR Apache-2.0
"""What cells look like: every formatting attribute resolved, with where it comes from.

Colours are worked out as Excel shows them (theme colours with their tints, the palette,
automatic colours), and every attribute names its source: the workbook default, a named
style, the cell's own format, its row's or column's, a table style or a conditional format.
"""

from ._color import Colors, Spec, hex6, spec_text, tinted
from ._cond import Hit, Rule
from ._looker import Attr, DataBar, Decide, Icon, Look, Looker, Source, now_serial
from ._parts import KEYS
from ._pivot import PivotArea, pivot_areas

__all__ = ["KEYS", "Attr", "Colors", "DataBar", "Decide", "Hit", "Icon", "Look", "Looker", "PivotArea", "Rule",
           "Source", "Spec", "hex6", "now_serial", "pivot_areas", "spec_text", "tinted"]  # fmt: skip
