# SPDX-License-Identifier: MIT OR Apache-2.0
"""The translation's context with all its methods: the functions of `lift.rs` and its submodules, bound.

Each module (`_refs`, `_translate`, `_more`, `_array`) defines its part of the Rust
`impl Context` as functions whose first parameter is `self: Context`; they are bound here.
"""

from __future__ import annotations

from . import _array, _more, _refs, _translate
from ._context import ContextBase

__all__ = ["Context"]


class Context(ContextBase):
    """What a translation reads and records, and how it translates (see `_context`)."""

    resolve = _refs.resolve
    block_fx = _refs.block_fx
    shape = _refs.shape
    elements = _refs.elements
    element = _refs.element
    across_sheets = _refs.across_sheets
    sheet_of = _refs.sheet_of
    assumptions = _refs.assumptions
    peek = _refs.peek
    peek_has = _refs.peek_has
    extent = _refs.extent
    constant = _refs.constant
    constant_range = _refs.constant_range
    range_agg = _refs.range_agg
    holds = _refs.holds
    column = _refs.column
    cell = _refs.cell
    name = _refs.name
    is_fixed = _refs.is_fixed
    fixed_number = _refs.fixed_number
    fixed_number_in = _refs.fixed_number_in
    anchor = _refs.anchor
    offset = _refs.offset
    gather = _refs.gather
    block = _refs.block
    rows_item = _refs.rows_item
    spread = _refs.spread
    spread_fixed = _refs.spread_fixed
    spread_one = _refs.spread_one
    growing = _refs.growing
    recurrence = _refs.recurrence
    serial_days = _refs.serial_days
    scan = _refs.scan
    block_of = _refs.block_of
    kinds = _refs.kinds
    call_kinds = _refs.call_kinds
    translate = _translate.translate
    binary = _translate.binary
    operand = _translate.operand
    number = _translate.number
    string = _translate.string
    call = _translate.call
    lookup = _translate.lookup
    is_na = _translate.is_na
    entry = _more.entry
    key = _more.key
    guard = _more.guard
    pick = _more.pick
    position = _more.position
    is_na_entry = _more.is_na_entry
    kept = _more.kept
    line_keys = _more.line_keys
    block_entries = _more.block_entries
    lookup_at = _more.lookup_at
    moving_table = _more.moving_table
    lookup_in = _more.lookup_in
    table = _more.table
    call_more = _more.call_more
    more_match = _more.more_match
    more_index = _more.more_index
    more_lookup = _more.more_lookup
    more_row = _more.more_row
    more_sumproduct = _more.more_sumproduct
    more_rank = _more.more_rank
    table_some = _more.table_some
    more_counta = _more.more_counta
    more_edate = _more.more_edate
    more_workday = _more.more_workday
    more_yearfrac = _more.more_yearfrac
    more_text = _more.more_text
    more_dollar = _more.more_dollar
    more_pmt = _more.more_pmt
    more_npv = _more.more_npv
    more_xnpv = _more.more_xnpv
    more_correl = _more.more_correl
    more_maxa = _more.more_maxa
    more_database = _more.more_database
    more_subtotal = _more.more_subtotal
    more_product = _more.more_product
    more_irr = _more.more_irr
    more_sumsq = _more.more_sumsq
    more_address = _more.more_address
    more_cell = _more.more_cell
    more_normdist = _more.more_normdist
    more_ipmt = _more.more_ipmt
    more_growth = _more.more_growth
    more_percentile = _more.more_percentile
    more_vdb = _more.more_vdb
    cells_of = _more.cells_of
    cells_of_in = _more.cells_of_in
    holds_subtotal = _more.holds_subtotal
    not_own_cells = _more.not_own_cells
    ymd = _more.ymd
    serial_of = _more.serial_of
    date_text = _more.date_text
    number_format = _more.number_format
    normal_cdf = _more.normal_cdf
    date_value = _more.date_value
    conditional = _more.conditional
    growing_column = _more.growing_column
    conditional_growing = _more.conditional_growing
    conditional_table = _more.conditional_table
    database_rows = _more.database_rows
    conditional_fixed = _more.conditional_fixed
    criterion = _more.criterion
    fixed_text_of = _more.fixed_text_of
    fixed_text = _more.fixed_text
    fixed_text_in = _more.fixed_text_in
    element_of = _array.element_of
    block_array = _array.block_array
    fixed_array = _array.fixed_array
    fixed_array_in = _array.fixed_array_in
    fixed_call = _array.fixed_call
    array_corner = _array.array_corner
    array_summary = _array.array_summary


# The modules name `Context` in their `self: Context` only for the type checkers (a circular
# import otherwise); beartype, which checks every call in the tests, looks the name up in each
# module when the method is called: there it is now.
for _module in (_array, _more, _refs, _translate):
    _module.__dict__["Context"] = Context
