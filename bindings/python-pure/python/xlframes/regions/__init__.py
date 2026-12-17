# SPDX-License-Identifier: MIT OR Apache-2.0
"""The regions of a workbook: tables, groups of named cells and blocks, read as frames and written back.

A port of `xl_engine::regions`, `apply`, `rows`, `long` and `stack`. `region_dicts`,
`region_frame_named`, `write_named` and `verify_named` give what the Rust extension's
`Book.regions`, `region_frame`, `write` and `verify` give.
"""

from ._api import ColumnTuple, RegionDict, find_region, region_dicts, region_frame_named, verify_named, write_named
from ._apply import Put, check_frame, puts, verify, write_region, write_regions
from ._find import area_of, moment_dtype, region_frame, regions, regions_like, unstructured, written_cells, written_name
from ._long import from_values, is_long, merged, to_long, to_wide
from ._model import Known, NamedCell, Region, RegionColumn, RegionError, RegionKind, RowException
from ._rows import end_ranges, move_rows, used
from ._stack import SHEET, Member, Stack, stacked, stacks, unstacked

__all__ = [
    "SHEET", "ColumnTuple", "Known", "Member", "NamedCell", "Put", "Region", "RegionColumn", "RegionDict",
    "RegionError", "RegionKind", "RowException", "Stack", "area_of", "check_frame", "end_ranges", "find_region",
    "from_values", "is_long", "merged", "moment_dtype", "move_rows", "puts", "region_dicts", "region_frame",
    "region_frame_named", "regions", "regions_like", "stacked", "stacks", "to_long", "to_wide", "unstacked",
    "unstructured", "used", "verify", "verify_named", "write_named", "write_region", "write_regions", "written_cells",
    "written_name",
]  # fmt: skip
