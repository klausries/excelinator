# SPDX-License-Identifier: MIT OR Apache-2.0
"""Alignment of cell content."""

from xlframes.openpyxl._styles import Alignment

__all__ = ["Alignment", "horizontal_alignments", "vertical_aligments"]

horizontal_alignments = ("general", "left", "center", "right", "fill", "justify", "centerContinuous", "distributed")
vertical_aligments = ("top", "center", "bottom", "justify", "distributed")
