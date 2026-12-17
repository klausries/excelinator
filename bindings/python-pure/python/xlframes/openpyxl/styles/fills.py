# SPDX-License-Identifier: MIT OR Apache-2.0
"""Cell fills: patterns and colour gradients."""

from xlframes.openpyxl._styles import Fill, GradientFill, PatternFill, Stop

__all__ = ["Fill", "GradientFill", "PatternFill", "Stop"]

FILL_NONE = "none"
FILL_PATTERN_DARKDOWN = "darkDown"
FILL_PATTERN_DARKGRAY = "darkGray"
FILL_PATTERN_DARKGRID = "darkGrid"
FILL_PATTERN_DARKHORIZONTAL = "darkHorizontal"
FILL_PATTERN_DARKTRELLIS = "darkTrellis"
FILL_PATTERN_DARKUP = "darkUp"
FILL_PATTERN_DARKVERTICAL = "darkVertical"
FILL_PATTERN_GRAY0625 = "gray0625"
FILL_PATTERN_GRAY125 = "gray125"
FILL_PATTERN_LIGHTDOWN = "lightDown"
FILL_PATTERN_LIGHTGRAY = "lightGray"
FILL_PATTERN_LIGHTGRID = "lightGrid"
FILL_PATTERN_LIGHTHORIZONTAL = "lightHorizontal"
FILL_PATTERN_LIGHTTRELLIS = "lightTrellis"
FILL_PATTERN_LIGHTUP = "lightUp"
FILL_PATTERN_LIGHTVERTICAL = "lightVertical"
FILL_PATTERN_MEDIUMGRAY = "mediumGray"
FILL_SOLID = "solid"
SHEET_MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"

fills = (
    "darkDown",
    "darkGray",
    "darkGrid",
    "darkHorizontal",
    "darkTrellis",
    "darkUp",
    "darkVertical",
    "gray0625",
    "gray125",
    "lightDown",
    "lightGray",
    "lightGrid",
    "lightHorizontal",
    "lightTrellis",
    "lightUp",
    "lightVertical",
    "mediumGray",
    "solid",
)
