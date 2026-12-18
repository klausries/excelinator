# SPDX-License-Identifier: MIT OR Apache-2.0
"""Parts of `xlframes.regions` no workbook of the golden cases reaches, with the Rust engine's own tests.

The tests of `xl_engine::regions`, `rows` and `long` and of `xl-polars/tests/apply.rs` are ported
with their expected values; the other expectations follow the Rust code step by step (each says how).
"""

from __future__ import annotations

import datetime as dt

import polars as pl
import pytest
from polars.testing import assert_frame_equal

from xlframes.formula._refs import col_name
from xlframes.frame._typed import Area
from xlframes.model._sheet import Anchor, DefinedName, Drawing, RowInfo
from xlframes.model._style import rust_display
from xlframes.regions import (
    Known,
    Member,
    Region,
    RegionError,
    RowException,
    Stack,
    area_of,
    check_frame,
    end_ranges,
    find_region,
    from_values,
    is_long,
    merged,
    move_rows,
    puts,
    region_frame,
    regions,
    regions_like,
    stacked,
    stacks,
    to_long,
    to_wide,
    unstacked,
    unstructured,
    used,
    verify,
    write_region,
    write_regions,
    written_name,
)
from xlframes.regions._data import (
    canon,
    concat,
    float_text,
    parse_clock,
    parse_date,
    parse_datetime,
    parse_duration,
    text,
)
from xlframes.xlsx import KIND_NUMBER, KIND_TEXT, Book, SheetInfo

# --- workbooks as the Rust tests build them -----------------------------------------------------


def push(book: Book, s: int, r: int, c: int, value: str | float, formula: str | None = None) -> None:  # noqa: PLR0913, PLR0917
    """A cell as `Cells::push` makes it: a text, or a number (with its formula)."""
    if isinstance(value, str):
        book.cells.push(s, r, c, KIND_TEXT, 0.0, value, formula, 0)
    else:
        book.cells.push(s, r, c, KIND_NUMBER, float(value), None, formula, 0)


def sample() -> Book:
    """`xl_engine::regions::tests::sample`."""
    book = Book(sheets=[SheetInfo(name="Sales"), SheetInfo(name="Model")])
    push(book, 0, 0, 0, "Orders 2026")
    for k, h in enumerate(["item", "qty", "price", "amount"]):
        push(book, 0, 1, k, h)
    for r in range(4):
        push(book, 0, 2 + r, 0, f"item{r}")
        push(book, 0, 2 + r, 1, r + 1)
        push(book, 0, 2 + r, 2, 2.5)
        push(book, 0, 2 + r, 3, (r + 1) * 2.5 * 1.19, f"B{r + 3}*C{r + 3}*(1+Model!$B$1)")
    push(book, 0, 6, 0, "Total")
    push(book, 0, 6, 3, 29.75, "SUM(D3:D6)")
    for r in range(3):
        for k in range(2):
            push(book, 0, 10 + r, 6 + k, r * 2 + k)
    push(book, 1, 0, 0, "Tax rate:")
    push(book, 1, 0, 1, 0.19)
    push(book, 1, 1, 0, "Orders")
    push(book, 1, 1, 1, 4.0, "COUNTA(Sales!A3:A6)")
    push(book, 1, 2, 0, "Gross")
    push(book, 1, 2, 1, 29.75, "Sales!D7")
    return book


def at(book: Book, s: int, r: int, c: int) -> int:
    x = book.cells
    return next(i for i in range(len(x)) if (x.sheet[i], x.row[i], x.col[i]) == (s, r, c))


def test_a_second_row_of_labels_is_part_of_the_header() -> None:
    book = Book(sheets=[SheetInfo(name="Volumes", merges=[(0, 1, 0, 2)])])
    push(book, 0, 0, 1, "Volume")
    push(book, 0, 0, 3, "Note")
    for k, h in enumerate(["Day", "Plan", "Actual", "Difference"]):
        push(book, 0, 1, k, h)
    for r in range(4):
        push(book, 0, 2 + r, 0, f"d{r}")
        push(book, 0, 2 + r, 1, 10 + r)
        push(book, 0, 2 + r, 2, 9)
        push(book, 0, 2 + r, 3, 1 + r, f"B{r + 3}-C{r + 3}")
    found = regions(book)
    assert len(found) == 1
    t = found[0]
    assert (t.header_rows, t.data_rows(), t.range()) == (2, (2, 5), "A1:D6")
    assert [(c.name, c.dtype) for c in t.columns] == [
        ("Day", "String"), ("Volume Plan", "Int64"), ("Volume Actual", "Int64"), ("Note Difference", "Int64"),
    ]  # fmt: skip
    assert t.columns[3].logic == "[@[Volume Plan]]-[@[Volume Actual]]"
    assert region_frame(book, t).height == 4


def test_tables_cells_and_blocks_are_found() -> None:
    book = sample()
    found = regions(book)
    assert [(r.name, r.kind, r.range()) for r in found] == [
        ("Orders 2026", "table", "A2:D6"), ("Orders 2026 totals", "cells", "A7:D7"), ("Sales", "block", "G11:H13"),
        ("Model", "cells", "A1:B3"),
    ]  # fmt: skip
    table = found[0]
    assert [(c.name, c.dtype) for c in table.columns] == [
        ("item", "String"), ("qty", "Int64"), ("price", "Float64"), ("amount", "Float64"),
    ]  # fmt: skip
    assert table.columns[3].formula == "B3*C3*(1+Model!$B$1)"
    assert table.columns[3].logic == "[@qty]*[@price]*(1+Tax_rate)"
    assert [c.name for c in found[1].cells] == ["Total"]
    model = found[3]
    assert [c.name for c in model.cells] == ["Tax rate", "Orders", "Gross"]
    assert model.cells[2].logic == "Total"
    assert region_frame(book, model).shape == (1, 3)
    assert region_frame(book, table).shape == (4, 4)


def orders() -> tuple[Book, list[Region]]:
    """The sample with a table whose name can stand in a formula."""
    book = sample()
    book.cells.text[0] = "Orders"
    return book, regions(book)


def test_a_whole_column_of_a_table_is_named() -> None:
    _, found = orders()
    assert found[0].name == "Orders"
    assert found[1].cells[0].logic == "SUM(Orders[amount])"
    assert found[3].cells[1].logic == "COUNTA(Orders[item])"


def test_structured_logic_goes_back_to_cells() -> None:
    book, found = orders()
    table = found[0]
    assert unstructured("[@qty]*[@price]*2", found, table, 2, book) == "B3*C3*2"
    assert unstructured("=SUM(Orders[amount])/Gross", found, found[3], 0, book) == "SUM('Sales'!$D$3:$D$6)/'Model'!$B$3"
    got = unstructured("VLOOKUP(1,Orders[[qty]:[amount]],3,FALSE)", found, found[3], 0, book)
    assert got == "VLOOKUP(1,'Sales'!$B$3:$D$6,3,FALSE)"
    with pytest.raises(RegionError, match="its columns are"):
        unstructured("[@nope]", found, table, 2, book)
    with pytest.raises(RegionError, match="the cells that can be written so are"):
        unstructured("Nope+1", found, table, 2, book)
    assert unstructured("Tax_rate*2", found, table, 2, book) == "'Model'!$B$1*2"
    with pytest.raises(RegionError, match="at character"):
        unstructured("1+", found, table, 2, book)


def test_structured_logic_and_its_errors_word_for_word() -> None:
    """The messages as `unstructured` formats them, step by step."""
    book, found = orders()
    table, model = found[0], found[3]
    # A bare column name in a column of the table is the own row; a whole table; a defined name stays.
    assert unstructured("qty*2", found, table, 3, book) == "B4*2"
    assert unstructured("ROWS(Orders[])", found, model, 0, book) == "ROWS('Sales'!$A$3:$D$6)"
    book.defined_names.append(DefinedName(name="Rate", local_sheet=None, value="Model!$B$1"))
    assert unstructured("Rate+1", found, table, 2, book) == "Rate+1"
    cases = {
        "[@qty]": "[@qty] stands for the own row of a table: it can only be used in a column of that table",
        "Orders[@qty]": "[@qty] stands for the own row of a table: it can only be used in a column of that table",
        "[qty]": "[qty] needs the name of its table (Table[qty])",
        "Nope[qty]": 'there is no table "Nope"; the tables are ["Orders"]',
        "Orders[[qty]:[nope]]": ('"Orders" has no column "nope"; its columns are ["item", "qty", "price", "amount"]'),
    }
    for logic, why in cases.items():
        with pytest.raises(RegionError) as e:
            unstructured(logic, found, model, 0, book)
        assert str(e.value) == why
    # Of several problems the first is told.
    with pytest.raises(RegionError, match=r"^\[x\] needs the name"):
        unstructured("[x]+[y]+Nope", found, model, 0, book)
    with pytest.raises(RegionError, match=r'^"Nope" is neither'):
        unstructured("Nope+Nope2+[y]", found, model, 0, book)
    with pytest.raises(RegionError) as e:
        unstructured("1+", found, model, 0, book)
    assert str(e.value) == 'the formula "1+" is not understood (at character 3: unexpected end of formula)'
    # A table without rows.
    empty = table.model_copy(update={"area": Area(0, 1, 0, 1, 3)})
    with pytest.raises(RegionError, match='the table "Orders" has no rows'):
        unstructured("SUM(Orders[qty])", [empty], model, 0, book)


def test_unknown_names_list_forty_cells_and_how_many_more() -> None:
    book = Book(sheets=[SheetInfo(name="M")])
    for r in range(45):
        push(book, 0, r, 0, f"item_{r}")
        push(book, 0, r, 1, r)
    found = regions(book)
    with pytest.raises(RegionError) as e:
        unstructured("Nope", found, found[0], 0, book)
    names = ", ".join(f'"item_{r}"' for r in range(40))
    assert str(e.value) == (
        '"Nope" is neither a named cell nor a defined name. Cells are written by their name with _ for spaces and '
        f"signs; the cells that can be written so are [{names}] and 5 more. Any cell can be written by its address "
        "(Sheet!$B$1)."
    )


def test_rows_that_differ_are_exceptions_of_their_column() -> None:
    book = sample()
    own, plain, qty = at(book, 0, 5, 3), at(book, 0, 3, 3), at(book, 0, 4, 1)
    book.cells.formula[own] = "B6*C6*2"
    book.cells.formula[qty] = "B4+1"
    found = regions(book)
    assert (found[0].range(), found[1].kind) == ("A2:D6", "cells")
    q, amount = found[0].columns[1], found[0].columns[3]
    assert (q.formula, q.is_calculated()) == (None, True)
    assert q.exceptions == (RowException(row=4, formula="B4+1", logic="B4+1"),)
    assert amount.formula == "B3*C3*(1+Model!$B$1)"
    assert amount.exceptions == (RowException(row=5, formula="B6*C6*2", logic="[@qty]*[@price]*2"),)
    assert amount.formula_at(4, 2) == "B5*C5*(1+Model!$B$1)"
    assert amount.formula_at(5, 2) == "B6*C6*2"
    assert found[0].columns[0].formula_at(3, 2) is None
    assert not found[0].columns[0].is_calculated()
    # A formula the parser does not take moves as it is.
    assert amount.model_copy(update={"formula": "SUM(("}).formula_at(4, 2) == "SUM(("
    # Too many rows of their own: the column is neither one formula nor values; the block is single cells.
    book.cells.formula[plain] = None
    book.cells.formula[at(book, 0, 2, 3)] = "B3"
    assert all(r.kind != "table" for r in regions(book))


def test_known_regions_keep_their_names_and_ends() -> None:
    """`regions_like`: names of the known stay, a known table ends where it is known to end."""
    book = sample()
    found = regions(book)
    known = [Known.of(r) for r in found]
    # Renamed: the regions found where the known ones begin have their names.
    renamed = [k.model_copy(update={"name": f"K{n}"}) for n, k in enumerate(known)]
    assert [r.name for r in regions_like(book, renamed)] == ["K0", "K1", "K2", "K3"]
    # A table known to end a row above the block (a totals row below it) and one known to end with it.
    table = known[0]
    short = regions_like(book, [table.model_copy(update={"area": Area(0, 1, 0, 6, 3)})])
    assert [(r.name, r.range()) for r in short][:2] == [("Orders 2026", "A2:D7"), ("Sales", "G11:H13")]
    ends = regions_like(book, [table.model_copy(update={"area": Area(0, 1, 0, 5, 3)})])
    assert [(r.name, r.range()) for r in ends][:2] == [("Orders 2026", "A2:D6"), ("Orders 2026 totals", "A7:D7")]
    # A known name is not given to a region found anew; a known region of another kind does not count.
    other = Known(name="Orders 2026", kind="cells", area=table.area)
    assert [r.name for r in regions_like(book, [other])][:2] == ["Orders 2026_1", "Orders 2026 totals"]


def test_areas_and_written_names() -> None:
    book = sample()
    assert area_of(book, "Model", "B2:C4") == Area(1, 1, 1, 3, 2)
    assert area_of(book, "Model", "B2") == Area(1, 1, 1, 1, 1)
    assert area_of(book, "Nope", "B2") is None
    assert area_of(book, "Model", "B2:") is None
    assert [written_name(n) for n in ("Rate", "Tax rate", "1st try!", "  ", "a__b c", "x.y z")] == [
        "Rate", "Tax_rate", "_1st_try", "_", "a_b_c", "x.y_z",
    ]  # fmt: skip


def test_tables_without_a_tag_end_are_left_out() -> None:
    book = sample()
    book.sheets[0].tables = ['<table ref="A2:D6"', '<table name="x">']
    assert [r.name for r in regions(book)] == ["Orders 2026", "Orders 2026 totals", "Sales", "Model"]


# --- rows (`xl_engine::rows::tests`) ------------------------------------------------------------


def rows_book() -> Book:
    book = Book(sheets=[SheetInfo(name="S", merges=[(5, 0, 5, 1)]), SheetInfo(name="T")])
    for r in range(4):
        push(book, 0, r, 0, r)
        push(book, 0, r, 3, 1.0)
    push(book, 0, 5, 0, 6.0, "SUM(A1:A4)+$A$4+D5")
    push(book, 1, 0, 0, 6.0, "S!A6+SUM(S!A2:A9)+A6")
    return book


def formulas(book: Book) -> list[tuple[int, int, str]]:
    c = book.cells
    return [(c.sheet[i], c.row[i], f) for i in range(len(c)) if (f := c.formula[i]) is not None]


def test_rows_come_in_and_go_and_what_names_them_follows() -> None:
    book = rows_book()
    move_rows(book, 0, None, 4, 2)
    # The total moved down; what it reads above the new rows stays, what is below follows.
    assert formulas(book) == [(0, 7, "SUM(A1:A4)+$A$4+D7"), (1, 0, "S!A8+SUM(S!A2:A11)+A6")]
    assert book.sheets[0].merges == [(7, 0, 7, 1)]
    end_ranges(book, 0, (0, 0), 0, 3, 5)
    assert formulas(book)[0][2] == "SUM(A1:A6)+$A$4+D7"
    # And back.
    end_ranges(book, 0, (0, 0), 0, 5, 3)
    move_rows(book, 0, None, 6, -2)
    back = rows_book()
    assert formulas(book) == formulas(back)
    assert book.sheets[0].merges == back.sheets[0].merges
    assert book.cells.row == back.cells.row
    # A cell that goes is no more to what names it; a range keeps what is left of it.
    move_rows(book, 0, None, 4, -2)
    assert formulas(book)[0][2] == "SUM(A1:A2)+#REF!+D3"
    assert formulas(book)[1][2] == "S!A4+SUM(S!A2:A7)+A6"
    move_rows(book, 0, None, 4, 0)
    assert formulas(book)[0][2] == "SUM(A1:A2)+#REF!+D3"


def test_rows_of_some_columns_move_alone() -> None:
    book = rows_book()
    move_rows(book, 0, (0, 1), 4, 1)
    # Column D stays where it is, and so does the reference to it.
    assert formulas(book)[0] == (0, 6, "SUM(A1:A4)+$A$4+D5")
    assert used(book, 0, 0, 9).get(3) == [0, 3]


def test_what_lies_on_rows_moves_with_them() -> None:
    """Row formats, pictures, array formulas and the parts of a sheet that name cells (by `rewrite`)."""
    from xlframes.model._sheet import Comment, CondFormat, Hyperlink, Validation  # noqa: PLC0415 - only here

    book = rows_book()
    s = book.sheets[0]
    s.rows = [RowInfo(row=3, height=20.0), RowInfo(row=5, hidden=True)]
    s.drawings = [
        Drawing(anchor=Anchor(start=(0, 0, 6, 0), end=(2, 0, 8, 0))),
        Drawing(anchor=Anchor(start=(0, 0, 1, 0))),
    ]
    book.cells.array_ref[at(book, 0, 5, 0)] = "A6"
    s.auto_filter = "A1:D4"
    s.validations = [Validation(attrs=(("type", "list"), ("sqref", "A3 B7"))), Validation(attrs=(("sqref", "A3"),))]
    s.hyperlinks = [Hyperlink(cell="A3"), Hyperlink(cell="A7")]
    s.cond_formats = [CondFormat(sqref="A3", rules=()), CondFormat(sqref="A1:A9", rules=())]
    s.comments = [Comment(cell="A3", author="a", text="t"), Comment(cell="Z1:Z0", author="a", text="t")]
    s.tables = ['<table ref="A1:D6"><autoFilter ref="A1:D6"/></table>']
    s.extra = [("autoFilter", '<autoFilter ref="A1:D6"/>'), ("other", '<x ref="A9"/>')]
    move_rows(book, 0, None, 4, 2)
    assert [(r.row, r.height, r.hidden) for r in s.rows] == [(3, 20.0, False), (4, 20.0, False), (5, 20.0, False),
                                                             (7, None, True)]  # fmt: skip
    assert [(d.anchor.start[2], None if d.anchor.end is None else d.anchor.end[2]) for d in s.drawings] == [
        (8, 10), (1, None),
    ]  # fmt: skip
    assert book.cells.array_ref[at(book, 0, 7, 0)] == "A8"
    assert s.auto_filter == "A1:D4"
    assert s.tables == ['<table ref="A1:D8"><autoFilter ref="A1:D8"/></table>']
    assert s.extra == [("autoFilter", '<autoFilter ref="A1:D8"/>'), ("other", '<x ref="A9"/>')]
    # Rows go: what was only on them goes with them.
    move_rows(book, 0, None, 3, -1)
    assert [v.attrs for v in s.validations] == [(("type", "list"), ("sqref", "B8"))]
    assert [h.cell for h in s.hyperlinks] == ["A8"]
    assert [x.sqref for x in s.cond_formats] == ["A1:A10"]
    assert [x.cell for x in s.comments] == ["Z1:Z0"]
    assert [r.row for r in s.rows] == [2, 3, 4, 6]


# --- writing back (`xl-polars/tests/apply.rs`) -------------------------------------------------


def apply_sample() -> Book:
    book = Book(sheets=[SheetInfo(name="Sales")])
    for k, h in enumerate(["item", "qty", "price", "amount"]):
        push(book, 0, 0, k, h)
    for r in range(3):
        push(book, 0, 1 + r, 0, f"item{r}")
        push(book, 0, 1 + r, 1, r + 1)
        push(book, 0, 1 + r, 2, 2.5)
        push(book, 0, 1 + r, 3, (r + 1) * 2.5, f"B{r + 2}*C{r + 2}")
    push(book, 0, 6, 2, "Total")
    push(book, 0, 6, 3, 15.0, "SUM(D2:D4)")
    return book


def test_a_table_takes_new_rows_and_the_workbook_follows() -> None:
    book = apply_sample()
    table = regions(book)[0]
    assert (table.name, table.range()) == ("Sales", "A1:D4")
    df = pl.DataFrame({"item": ["a", "b", "c", "d", "e"], "qty": [1, 2, 3, 4, 5], "price": [1.0, 2.0, 3.0, 4.0, 5.0]})
    after = write_region(book, table, df)
    assert after.range() == "A1:D6"
    assert "SUM(D2:D6)" in book.cells.formula
    assert [f for f in book.cells.formula if f and f.startswith("B")] == [f"B{r}*C{r}" for r in range(2, 7)]
    again = regions(book)[0]
    after = write_region(book, again, df.slice(0, 2))
    assert after.range() == "A1:D3"
    assert "SUM(D2:D3)" in book.cells.formula


def test_differences_are_listed_by_cell() -> None:
    book = apply_sample()
    table = regions(book)[0]
    assert verify(book, table, region_frame(book, table)).height == 0
    other = pl.DataFrame({"item": ["item0", "x", "item2"], "amount": [2.5, 5.0, 8.0]})
    diff = verify(book, table, other)
    assert diff["cell"].to_list() == ["Sales!A3", "Sales!D4"]
    assert diff["expected"].to_list() == ["item1", "7.5"]


def test_differences_spell_numbers_as_rust_does() -> None:
    # Of two shortest spellings equally near, Rust takes the one further from zero, Python's
    # `repr` the even one (`0.5000076293945312`); a corpus file differed so.
    book = apply_sample()
    table = regions(book)[0]
    tie = 0.5 + 2**-17
    diff = verify(book, table, pl.DataFrame({"amount": [2.5, -tie, tie]}))
    assert diff["actual"].to_list() == ["-0.5000076293945313", "0.5000076293945313"]
    assert [rust_display(x) for x in (2**-18, 0.1 + 0.2, 9007199254740993.0)] == [
        "0.000003814697265625", "0.30000000000000004", "9007199254740992"
    ]  # fmt: skip


def test_several_regions_are_written_in_one_pass() -> None:
    """`write_regions`: what was written first lies where later rows moved it; rows that came in are used."""
    book = Book(sheets=[SheetInfo(name="Two"), SheetInfo(name="Other")])
    push(book, 1, 0, 0, "x")
    push(book, 1, 0, 1, 1)
    for k, h in enumerate(["a", "b", None, "c", "d"]):
        if h is not None:
            push(book, 0, 0, k, h)
    for r in range(1, 4):
        for k in (0, 1, 3, 4):
            push(book, 0, r, k, r * 10 + k)
    # Totals under both tables after an empty row: the first table takes whole rows (nothing beside it
    # goes on across its end), and the second table finds them empty.
    for k in (0, 1, 3, 4):
        push(book, 0, 5, k, 0.0, f"SUM({col_name(k + 1)}2:{col_name(k + 1)}4)")
    push(book, 0, 5, 2, "sum")
    found = regions(book)
    left, right = (r for r in found if r.kind == "table")
    assert (left.range(), right.range()) == ("A1:B4", "D1:E4")
    grown = [pl.concat([region_frame(book, r), region_frame(book, r).tail(2)]) for r in (left, right)]
    totals, other = (r for r in found if r.kind == "cells")
    items = [
        (totals, region_frame(book, totals)),
        (other, region_frame(book, other)),
        (left, grown[0]),
        (right, grown[1]),
    ]
    after = write_regions(book, items)
    assert [r.range() for r in after] == ["A8:E8", "A1:B1", "A1:B6", "D1:E6"]
    # The totals moved once, and read the longer columns.
    assert "SUM(D2:D6)" in book.cells.formula
    assert [book.cells.row[i] for i in range(len(book.cells)) if book.cells.text[i] == "sum"] == [7]
    with pytest.raises(RegionError, match=r'^Two: the frame for "Two" has no rows'):
        write_regions(book, [(after[2], grown[0].head(0))])


def test_moments_go_into_cells_with_a_date_format() -> None:
    book = apply_sample()
    table = regions(book)[0]
    day = pl.Series("qty", [dt.date(2026, 1, 1), None, dt.date(1900, 2, 1)])
    write_region(book, table, region_frame(book, table).with_columns(day))
    c = book.cells
    styles = {book.styles[c.style[i]].num_format for i in range(len(c)) if c.col[i] == 1 and c.row[i] in (1, 3)}
    assert styles == {"yyyy-mm-dd"}
    assert [c.num[at(book, 0, r, 1)] for r in (1, 3)] == [46023.0, 32.0]


def test_frames_of_types_a_cell_cannot_hold_are_refused() -> None:
    book = apply_sample()
    table = regions(book)[0]
    with pytest.raises(RegionError, match='column "item" has the type'):
        check_frame(pl.DataFrame({"item": [[1, 2]]}))
    big = pl.DataFrame({"qty": pl.Series([2**64 - 1, 1, 2], dtype=pl.UInt64)})
    with pytest.raises(RegionError, match='column "qty" holds whole numbers beyond'):
        write_region(book, table, big)
    assert [p.num for p in puts(pl.Series([1, None], dtype=pl.UInt8), date1904=False)] == [1.0, 0.0]


def test_what_is_not_found_is_named() -> None:
    book = sample()
    with pytest.raises(RegionError) as e:
        find_region(book, "a\tb" + chr(0xA0) + chr(1) + "e" + chr(0x301) + '"\\')
    assert str(e.value) == (
        'no region named "a\\tb\\u{a0}\\u{1}e\\u{301}\\"\\\\"; the regions are '
        '["Orders 2026", "Orders 2026 totals", "Sales", "Model"]'
    )


# --- columns as the engine has them (`xl_engine::data`, `view`) -------------------------------


def test_columns_take_the_engines_types() -> None:
    ns = pl.Series("t", [1_500_000_999, -1_500_000_999, None], dtype=pl.Int64).cast(pl.Datetime("ns"))
    assert canon(ns).cast(pl.Int64).to_list() == [1500, -1500, None]
    us = pl.Series("d", [2_500, None], dtype=pl.Int64).cast(pl.Duration("us"))
    assert canon(us).dtype == pl.Duration("ms")
    assert canon(pl.Series([1.5], dtype=pl.Float32)).dtype == pl.Float64
    assert canon(pl.Series(["a"], dtype=pl.Categorical)).dtype == pl.String
    assert canon(pl.Series([1], dtype=pl.Int16)).dtype == pl.Int64


def test_values_as_text() -> None:
    assert [float_text(x) for x in (float("nan"), float("inf"), -float("inf"), 3.0, -0.0, 0.5, 1e20, 2.5e-7, 1e16)] == [
        "NaN", "inf", "-inf", "3.0", "-0.0", "0.5", "1e20", "2.5e-7", "1e16",
    ]  # fmt: skip
    ms = pl.Series([86_400_000 + 3_723_004, None], dtype=pl.Int64).cast(pl.Datetime("ms"))
    assert [text(ms, 0), text(ms, 1), text(ms, 2)] == ["1970-01-02 01:02:03.004", None, None]
    clock = pl.Series([1, 1_000, 1_000_000, 0], dtype=pl.Int64).cast(pl.Time)
    assert [text(clock, k) for k in range(4)] == ["00:00:00.000000001", "00:00:00.000001", "00:00:00.001", "00:00:00"]
    span = pl.Series([0, -90_061_001, 5], dtype=pl.Int64).cast(pl.Duration("ms"))
    assert [text(span, k) for k in range(3)] == ["0ms", "-1d 1h 1m 1s 1ms", "5ms"]
    assert [text(pl.Series([True, False]), k) for k in range(2)] == ["true", "false"]
    assert text(pl.Series([None], dtype=pl.Null), 0) is None
    assert text(pl.Series([0.5]), 0) == "0.5"
    assert text(pl.Series([dt.date(2026, 1, 31)]), 0) == "2026-01-31"


def test_columns_one_below_the_other() -> None:
    nulls = pl.Series([None], dtype=pl.Null)
    assert concat([nulls, pl.Series([None], dtype=pl.String)], "x").dtype == pl.Null
    got = concat([pl.Series([1]), pl.Series([0.5]), nulls], "x")
    assert got.dtype == pl.Float64
    assert got.to_list() == [1.0, 0.5, None]
    got = concat([pl.Series([1]), pl.Series(["a"]), pl.Series([True])], "x")
    assert got.to_list() == ["1", "a", "true"]
    got = concat([pl.Series([dt.date(2026, 1, 1)]), pl.Series([None], dtype=pl.String)], "x")
    assert got.dtype == pl.Date
    assert got.to_list() == [dt.date(2026, 1, 1), None]


def test_dates_and_times_from_text() -> None:
    jan31 = 20_484  # 2026-01-31 in days since 1970 (`long::tests`)
    assert [parse_date(t) for t in ("2026-01-31", " 31.1.2026 ", "31.1.26", "1.1.95", "2026-02-30", "2026-13-01")] == [
        jan31, jan31, jan31, 9131, None, None,
    ]  # fmt: skip
    assert [parse_date(t) for t in ("x", "1-2", "a.b.c", "-1-1")] == [None, None, None, None]
    clocks = ("12:30", "12:30:00.25", "24:00", "1:2:3:4", "12:x", "1:2:3.1234567890", "1:2.a")
    assert [parse_clock(t) for t in clocks] == [45_000_000_000_000, 45_000_250_000_000, None, None, None, None, None]
    assert [parse_clock(t) for t in ("1:60", "1:1:60", "x:1", "1:1:x")] == [None, None, None, None]
    noon = jan31 * 86_400_000 + 43_200_000
    moments = ("2026-01-31", "2026-01-31 12:00", "2026-01-31T12:00:00", "x 12:00", "2026-01-31 x")
    assert [parse_datetime(t) for t in moments] == [jan31 * 86_400_000, noon, noon, None, None]
    assert [parse_duration(t) for t in ("1d 2h 3m 4s 5ms", "-1h", "", "5x", "abc", "h", "99999999999999999999d")] == [
        93_784_005, -3_600_000, 0, None, None, None, None,
    ]  # fmt: skip


# --- single cells as rows (`xl_engine::long::tests`) --------------------------------------------


def wide() -> pl.DataFrame:
    return pl.DataFrame(
        [
            pl.Series("Rate", [0.19]),
            pl.Series("Count", [4]),
            pl.Series("Open", [True]),
            pl.Series("Label", ["net"]),
            pl.Series("Due", [20_484], dtype=pl.Int32).cast(pl.Date),
            pl.Series("At", [45_000_000_000_000], dtype=pl.Int64).cast(pl.Time),
            pl.Series("Empty", [None], dtype=pl.String),
        ]
    )


def cells(df: pl.DataFrame) -> list[tuple[str, str]]:
    return [(c, f"B{k + 1}") for k, c in enumerate(df.columns)]


def test_single_cells_go_into_rows_and_come_back() -> None:
    w = wide()
    long = to_long(w, cells(w))
    assert is_long(long)
    assert not is_long(w)
    assert long.shape == (7, 5)
    assert long["dtype"].to_list() == ["Float64", "Int64", "Boolean", "String", "Date", "Time", "Null"]
    assert long["number"].to_list() == [0.19, 4.0, 1.0, None, None, None, None]
    assert long["text"].to_list()[3:6] == ["net", "2026-01-31", "12:30:00"]
    # A cell without a value has no type.
    assert_frame_equal(to_wide(long), w.with_columns(pl.Series("Empty", [None], dtype=pl.Null)))


def test_rows_are_changed_by_name() -> None:
    w = wide()
    long = to_long(w, cells(w))
    new = pl.DataFrame({"name": ["Rate", "Due", "Count"], "number": [0.07, None, None],
                        "text": [None, "2026-02-01", "many"]})  # fmt: skip
    back = to_wide(merged(long, new, "Model"))
    assert back["Rate"].to_list() == [0.07]
    assert back["Due"].to_list() == [dt.date(2026, 2, 1)]
    assert back["Count"].dtype == pl.String
    assert back["Count"].to_list() == ["many"]
    assert back["Open"].to_list() == [True]
    one = pl.DataFrame({"Count": [7], "Open": [False]})
    back = to_wide(merged(long, one, "Model"))
    assert back["Count"].dtype == pl.Int64
    assert (back["Count"].to_list(), back["Open"].to_list()) == ([7], [False])
    with pytest.raises(RegionError, match='has no cell "Nope"'):
        merged(long, pl.DataFrame({"Nope": [1]}), "Model")
    with pytest.raises(RegionError, match="one row each"):
        merged(long, long.with_columns(pl.lit(1.0).alias("Rate")), "Model")


def test_moments_and_numbers_by_their_type() -> None:
    long = pl.DataFrame({
        "name": ["a", "b", "c", "d", "e", "f", "g", "h"],
        "dtype": ["Datetime", "Time", "Duration", "Date", "Int64", "Int64", "Boolean", None],
        "number": [None, None, None, 3.0, 2.0, 2.5, 0.0, None],
        "text": ["2026-01-31 12:00", "08:15", "1d 2h", "no date", None, None, None, None],
    })  # fmt: skip
    got = to_wide(long)
    assert [str(s.dtype) for s in got.iter_columns()] == [
        "Datetime(time_unit='ms', time_zone=None)", "Time", "Duration(time_unit='ms')", "Float64", "Int64", "Float64",
        "Boolean", "Null",
    ]  # fmt: skip
    with pytest.raises(RegionError, match="row 1 has no name"):
        to_wide(pl.DataFrame({"name": [None], "number": [1.0]}, schema={"name": pl.String, "number": pl.Float64}))
    with pytest.raises(RegionError, match='the column name "a" is used twice'):
        to_wide(pl.DataFrame({"name": ["a", "a"], "number": [1.0, 2.0]}))
    with pytest.raises(RegionError, match="the column `number` holds Date"):
        to_wide(pl.DataFrame({"name": ["a"], "number": [dt.date(2026, 1, 1)]}))
    assert to_wide(pl.DataFrame({"name": ["a"], "number": [None], "text": [None]})).dtypes == [pl.Null]
    assert to_wide(pl.DataFrame({"name": ["a"]}, schema={"name": pl.String}).with_columns(pl.lit(1).alias("number")))[
        "a"
    ].to_list() == [1.0]


def test_single_cells_from_json_values() -> None:
    got = from_values([("a", None), ("b", True), ("c", 3), ("d", 2**70), ("e", 0.5), ("f", "2026-01-31")])
    assert got.columns == ["name", "dtype", "number", "text"]
    assert got["dtype"].to_list() == ["Null", "Boolean", "Int64", "Float64", "Float64", None]
    assert got["number"].to_list() == [None, 1.0, 3.0, float(2**70), 0.5, None]
    with pytest.raises(RegionError) as e:
        from_values([("x", [1, "ü"])])
    assert str(e.value) == 'the value of "x" must be a number, text, true, false or null, not [1,"ü"]'
    with pytest.raises(RegionError, match='has no cell "nobody"; it has'):
        merged(to_long(wide(), cells(wide())), pl.DataFrame({"name": ["nobody"], "number": [1.0]}), "M")
    many = pl.DataFrame({"name": [f"c{k}" for k in range(61)], "number": [1.0] * 61})
    with pytest.raises(RegionError, match=r'it has \[.*"c59"\] …$'):
        merged(many, pl.DataFrame({"name": ["nobody"], "number": [1.0]}), "M")


# --- stacks -------------------------------------------------------------------------------------


def stack_book(names: list[str], kinds: list[str | float]) -> tuple[Book, list[Region]]:
    book = Book(sheets=[SheetInfo(name=n) for n in names])
    for s, kind in enumerate(kinds):
        for k, h in enumerate(["k", "v"]):
            push(book, s, 0, k, h)
        for r in (1, 2):
            push(book, s, r, 0, f"r{r}")
            push(book, s, r, 1, kind)
    return book, regions(book)


def test_stacks_are_named_by_what_their_sheets_share() -> None:
    _, found = stack_book(["Plan 2025", "plan 2026", "PLAN-x"], [1, 2, 3])
    book, _ = stack_book(["Plan 2025", "plan 2026", "PLAN-x"], [1, 2, 3])
    assert [s.name for s in stacks(book, found)] == ["Plan"]
    book, found = stack_book(["Week 2026-01", "week 2026-02"], [1, 2])
    assert [s.name for s in stacks(book, found)] == ["Week"]
    book, found = stack_book(["A1", "A2"], [1, 2.5])
    assert [s.name for s in stacks(book, found)] == ["stack"]
    # Columns of different kinds are no stack; a name taken gets a number.
    book, found = stack_book(["Site 1", "Site 2"], ["x", 2])
    assert stacks(book, found) == []
    book, found = stack_book(["stack", "Stack_2", "x"], [1, 2, 3])
    assert [s.name for s in stacks(book, found)] == ["stack_3"]


def test_stacks_are_taken_apart_and_put_together() -> None:
    stack = Stack(name="S", columns=("k", "v"), members=(Member(sheet="A", region="a"), Member(sheet="B", region="b")),
                  differs=())  # fmt: skip
    with pytest.raises(RegionError, match='the stack "S" has 2 tables, 1 frames were given'):
        stacked(stack, [pl.DataFrame({"k": ["x"]})])
    both = stacked(stack, [pl.DataFrame({"K": ["x"], "v": [1]}), pl.DataFrame({"k": ["y"]})])
    assert both.to_dicts() == [{"sheet": "A", "k": "x", "v": 1}, {"sheet": "B", "k": "y", "v": None}]
    parts = unstacked(stack, both.with_columns(pl.col("sheet").str.to_lowercase()))
    assert [(name, part.to_dicts()) for name, part in parts] == [
        ("a", [{"k": "x", "v": 1}]),
        ("b", [{"k": "y", "v": None}]),
    ]
    assert unstacked(stack, both.head(1))[0][0] == "a"
    assert len(unstacked(stack, both.head(1))) == 1
