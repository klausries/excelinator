# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's classes share their private state, as those of xlcells do)
"""A workbook of the facade: its sheets, names, named styles and settings, and how it is written."""

from __future__ import annotations

import copy
import datetime as dt
import os
from collections.abc import Iterator
from typing import Protocol, cast, runtime_checkable

import polars as pl

from xlframes.openpyxl import _backend, _regions, _store
from xlframes.openpyxl._cell import Cell, CellValue
from xlframes.openpyxl._look import Looker
from xlframes.openpyxl._objects import LAST, ArrayFormula, DefinedName, DefinedNames
from xlframes.openpyxl._rich import CellRichText
from xlframes.openpyxl._serial import Element
from xlframes.openpyxl._spec import EPOCH_1900, EPOCH_1904, PLAIN, StyleKey, spec, to_serial
from xlframes.openpyxl._styles import (
    DEFAULT_ALIGNMENT,
    DEFAULT_BORDER,
    DEFAULT_FILL,
    DEFAULT_FONT,
    Alignment,
    Border,
    Fill,
    Font,
    Protection,
    _element,
)
from xlframes.openpyxl.packaging.core import DocumentProperties
from xlframes.openpyxl.packaging.custom import CustomPropertyList
from xlframes.openpyxl.styles.builtins import STYLES
from xlframes.openpyxl.styles.named_styles import NamedStyle, NamedStyleList
from xlframes.openpyxl.utils import coordinate_to_tuple, quote_sheetname
from xlframes.openpyxl.utils.exceptions import ReadOnlyWorkbookException, WorkbookAlreadySaved
from xlframes.openpyxl.workbook.properties import CalcProperties, WorkbookProperties
from xlframes.openpyxl.workbook.protection import WorkbookProtection
from xlframes.openpyxl.workbook.views import BookView, _BookViews
from xlframes.openpyxl.worksheet.dimensions import SheetFormatProperties
from xlframes.openpyxl.worksheet.header_footer import HeaderFooter
from xlframes.openpyxl.worksheet.page import PageMargins, PrintOptions, PrintPageSetup
from xlframes.openpyxl.worksheet.pagebreak import ColBreak, RowBreak
from xlframes.openpyxl.worksheet.properties import WorksheetProperties
from xlframes.openpyxl.worksheet.protection import SheetProtection
from xlframes.openpyxl.worksheet.views import SheetViewList
from xlframes.xlsx import Book, warn_lost
from xlframes.xlsx.compat import Writer

__all__ = ["CalcReport", "Workbook", "number"]

#: A named style as the writer takes it: name, format, builtin id (-1 none), hidden.
NamedEntry = tuple[str, str, int, bool]
#: Columns as read: first, last, width, customWidth, hidden, bestFit, level, collapsed, style, phonetic.
ColumnRead = tuple[int, int, float | None, bool, bool, bool, int, bool, int | None, bool]
#: A row as read: row, height, customHeight, hidden, level, collapsed, style, customFormat, thickTop,
#: thickBot, phonetic.
RowRead = tuple[int, float | None, bool, bool, int, bool, int | None, bool, bool, bool, bool]
#: What `Workbook.calculate` reports: formula cells, computed, changed, settled, rounds, not computed by reason.
CalcReport = dict[str, object]


@runtime_checkable
class Writable(Protocol):
    """A file object opened for writing bytes."""

    def write(self, data: bytes, /) -> object:
        """Write the bytes."""
        ...


def number(value: float, float_text: bool) -> int | float:
    """Openpyxl reads '42' as int and '42.0', '42.5' or '1E+20' as float; so do we."""
    return int(value) if not float_text and value == int(value) and abs(value) < 1e16 else value


def default_named_styles() -> NamedStyleList:
    """Normal alone, with the format new cells have."""
    styles = NamedStyleList()
    styles.append(
        NamedStyle(
            name="Normal",
            builtinId=0,
            font=DEFAULT_FONT,
            fill=DEFAULT_FILL,
            border=DEFAULT_BORDER,
            alignment=DEFAULT_ALIGNMENT,
        )
    )
    return styles


def named_spec(style: NamedStyle) -> str:
    """The format of a named style as the writer takes it."""
    return spec(style.number_format, style.font, style.fill, style.border, style.alignment, style.protection)


def builtin_style(name: object) -> NamedStyle | None:
    """One of Excel's built-in styles by name; None for another name."""
    for entry in STYLES:
        if entry[0] == name:
            sname, builtin, fmt, font, fill, border, align, locked, hidden = entry
            return NamedStyle(
                name=sname, builtinId=builtin, number_format=fmt, font=Font._from(_element(font)),
                fill=Fill._from(_element(fill)), border=Border._from(_element(border)),
                alignment=Alignment._from(_element(align)) if align else Alignment(),
                protection=Protection(locked, hidden),
            )  # fmt: skip
    return None


def _book_views_xml(views: list[BookView] | None) -> str:
    holder = _BookViews()
    holder.workbookView = views
    return holder._xml()


_NORMAL: list[NamedEntry] = [("Normal", named_spec(default_named_styles()[0]), 0, False)]

_DEFAULT_WB_XML = {
    "workbookPr": WorkbookProperties()._xml(), "workbookProtection": "", "calcPr": CalcProperties()._xml(),
    "bookViews": _book_views_xml([BookView()]),
}  # fmt: skip

_DEFAULT_XML = {
    "sheetPr": WorksheetProperties()._xml(), "sheetViews": SheetViewList()._xml(),
    "sheetFormatPr": SheetFormatProperties()._xml(), "sheetProtection": SheetProtection()._xml(),
    "printOptions": PrintOptions()._xml(), "pageMargins": PageMargins()._xml(), "pageSetup": PrintPageSetup()._xml(),
    "headerFooter": HeaderFooter()._xml(), "rowBreaks": RowBreak()._xml(), "colBreaks": ColBreak()._xml(),
    "autoFilter": "",
}  # fmt: skip


def frozen_views_xml(cell: str | None) -> str | None:
    """The sheet view the writer writes for frozen panes alone."""
    if not cell or cell == "A1":
        return None
    row, col = coordinate_to_tuple(cell)
    rows, cols = row - 1, col - 1
    pane = "topRight" if rows == 0 else "bottomLeft" if cols == 0 else "bottomRight"
    split = (f' xSplit="{cols}"' if cols else "") + (f' ySplit="{rows}"' if rows else "")
    return (
        f'<sheetViews><sheetView workbookViewId="0"><pane{split} topLeftCell="{cell}" activePane="{pane}" '
        'state="frozen"/></sheetView></sheetViews>'
    )


class Workbook:
    """A workbook: sheets, defined names, named styles, settings and document properties."""

    def __init__(self, write_only: bool = False, iso_dates: bool = False) -> None:
        """A new workbook with one sheet (none when `write_only`)."""
        self._sheets: list[Worksheet] = []
        self._active = 0
        self.defined_names = DefinedNames()
        #: The bytes of the file this workbook was loaded from.
        self._original: bytes | None = None
        #: The same file as it was read, for telling at saving what changed.
        self._original_book: Book | None = None
        #: Its styles, by index, as descriptions and as objects.
        self._specs: list[str] | None = None
        self._style_objects: list[StyleKey] | None = None
        self.epoch = EPOCH_1900
        self._read_only = False
        self._data_only = False
        self._write_only = bool(write_only)
        self._rich_text = False
        self.template = False
        self.iso_dates = iso_dates
        self._named_styles = default_named_styles()
        self._defaults: StyleKey = PLAIN
        #: The named styles as read: (name, spec, builtin id, hidden).
        self._named_loaded: list[NamedEntry] | None = None
        self._named_at_load: dict[str, str] = {}
        self.security: WorkbookProtection | None = None
        self.properties = DocumentProperties()
        self.custom_doc_props = CustomPropertyList()
        self.calculation: CalcProperties | None = CalcProperties()
        self.views: list[BookView] = [BookView()]
        self._workbook_pr = WorkbookProperties()
        #: Element name -> (XML as read or None, XML of the objects right after loading).
        self._loaded_wb_extra: dict[str, tuple[str | None, str]] = {}
        #: Children of `<workbook>` passed through as read.
        self._other_wb_extra: list[tuple[str, str]] = []
        #: Document property part -> (XML as read, XML of the object right after loading).
        self._loaded_props: dict[str, tuple[str, str | None]] = {}
        self._core_at_load: tuple[object, ...] | None = None
        self._kept_original = False
        if not self._write_only:
            self.create_sheet("Sheet")

    @property
    def code_name(self) -> str | None:
        """The code name of the workbook (VBA)."""
        return self._workbook_pr.codeName

    @code_name.setter
    def code_name(self, value: str | None) -> None:
        self._workbook_pr.codeName = value

    def _wb_extra_objects(self) -> tuple[tuple[str, Element | None], ...]:
        views = _BookViews()
        views.workbookView = list(self.views)
        return (
            ("workbookPr", self._workbook_pr), ("workbookProtection", self.security), ("bookViews", views),
            ("calcPr", self.calculation),
        )  # fmt: skip

    # --- named styles -----------------------------------------------------------
    @property
    def named_styles(self) -> list[str]:
        """The names of the workbook's named cell styles."""
        return self._named_styles.names

    def add_named_style(self, style: NamedStyle) -> None:
        """Add a named style."""
        self._named_styles.append(style)
        style.bind(self)

    def _duplicate_name(self, name: str) -> bool:
        """Whether a table or defined name already has this name (case ignored)."""
        name = name.lower()
        for sheet in self._sheets:
            for t in sheet.tables:
                if name == t.lower():
                    return True
        return any(name == n.lower() for n in self.defined_names)

    def _named_style(self, value: object) -> NamedStyle:
        """The named style for `cell.style = value`; Excel's built-in styles join the workbook when first used."""
        if isinstance(value, NamedStyle):
            if value.name not in self._named_styles.names:
                self.add_named_style(value)
            return self._named_styles[value.name]
        if value not in self._named_styles.names:
            builtin = builtin_style(value)
            if builtin is None:
                raise ValueError(f"{value} is not a known style")
            self.add_named_style(builtin)
        return self._named_styles[str(value)]

    @property
    def style_names(self) -> list[str]:
        """As `named_styles`."""
        return self.named_styles

    def _named_untouched(self) -> set[str]:
        return {s.name for s in self._named_styles if self._named_at_load.get(s.name) == named_spec(s)}

    @property
    def read_only(self) -> bool:
        """Loaded with `read_only=True`."""
        return self._read_only

    @property
    def data_only(self) -> bool:
        """Loaded with `data_only=True`."""
        return self._data_only

    @property
    def write_only(self) -> bool:
        """Made with `write_only=True`."""
        return self._write_only

    @property
    def excel_base_date(self) -> dt.datetime:
        """As `epoch`."""
        return self.epoch

    # --- the names openpyxl kept from earlier versions --------------------------
    def get_sheet_by_name(self, name: str) -> Worksheet:
        """The sheet of that name."""
        return self[name]

    def get_sheet_names(self) -> list[str]:
        """As `sheetnames`."""
        return self.sheetnames

    def remove_sheet(self, worksheet: Worksheet) -> None:
        """As `remove`."""
        self.remove(worksheet)

    def get_index(self, worksheet: Worksheet) -> int:
        """As `index`."""
        return self.index(worksheet)

    def create_named_range(
        self, name: str, worksheet: Worksheet | None = None, value: str | None = None, scope: object = None
    ) -> None:
        """Define a name for `value` (a range of `worksheet`)."""
        del scope
        defn = DefinedName(name=name)
        defn.attr_text = f"{quote_sheetname(worksheet.title)}!{value}" if worksheet is not None else value
        self.defined_names[name] = defn

    def move_sheet(self, sheet: Worksheet | str, offset: int = 0) -> None:
        """Move a sheet (or the sheet of that name) by `offset` places."""
        if not isinstance(sheet, Worksheet):
            sheet = self[sheet]
        index = self._sheets.index(sheet)
        del self._sheets[index]
        self._sheets.insert(index + offset, sheet)

    def copy_worksheet(self, from_worksheet: Worksheet) -> Worksheet:
        """A copy of a sheet of this workbook, as the last sheet.

        Cells with their values and formats, merged ranges, row heights, column widths, frozen
        panes, printing and view settings (as openpyxl; pictures and charts are not copied).
        """
        if self._read_only or self._write_only:
            raise ValueError("Cannot copy worksheets in read-only or write-only mode")
        if from_worksheet.parent is not self:
            raise ValueError("Cannot copy between worksheets from different workbooks")
        ws = self.create_sheet(self._unique_title(f"{from_worksheet.title} Copy"))
        for (row, col), cell in from_worksheet._cells.items():
            new = ws.cell(row, col)
            new._value, new._cached, new._error, new._literal = cell._value, cell._cached, cell._error, cell._literal
            new.number_format, new.font, new.fill, new.border = cell.number_format, cell.font, cell.fill, cell.border
            new.alignment, new.protection, new._style_name = cell.alignment, cell.protection, cell._style_name
            new.quotePrefix, new.pivotButton = cell.quotePrefix, cell.pivotButton
            if cell._raw is not None:
                new._raw = cell._raw
            new._dirty = True
        for merged in from_worksheet.merged_cells.ranges:
            ws.merged_cells.ranges.append(MergedCellRange(*merged.bounds))
        for key, rdim in from_worksheet.row_dimensions.items():
            rnew = copy.copy(rdim)
            rnew.parent, rnew._loaded = ws, None
            ws.row_dimensions[key] = rnew
        for ckey, cdim in from_worksheet.column_dimensions.items():
            cnew = copy.copy(cdim)
            cnew.parent, cnew._loaded = ws, None
            ws.column_dimensions[ckey] = cnew
        ws.sheet_format = copy.deepcopy(from_worksheet.sheet_format)
        ws.sheet_properties = copy.deepcopy(from_worksheet.sheet_properties)
        ws.page_margins = copy.deepcopy(from_worksheet.page_margins)
        ws.page_setup = copy.deepcopy(from_worksheet.page_setup)
        ws.print_options = copy.deepcopy(from_worksheet.print_options)
        ws.views = copy.deepcopy(from_worksheet.views)
        ws.HeaderFooter = copy.deepcopy(from_worksheet.HeaderFooter)
        ws.row_breaks = copy.deepcopy(from_worksheet.row_breaks)
        ws.col_breaks = copy.deepcopy(from_worksheet.col_breaks)
        ws.page_setup._parent = ws
        ws.page_setup.id = None  # the printer settings part belongs to the original sheet
        ws._print_area, ws._print_rows, ws._print_cols = (
            from_worksheet._print_area, from_worksheet._print_rows, from_worksheet._print_cols,
        )  # fmt: skip
        ws._current_row = from_worksheet._current_row
        return ws

    # --- sheets ------------------------------------------------------------
    def _unique_title(self, base: str) -> str:
        titles = {s.title.lower() for s in self._sheets}
        if base.lower() not in titles:
            return base
        n = 1
        while f"{base}{n}".lower() in titles:
            n += 1
        return f"{base}{n}"

    def create_sheet(self, title: str | None = None, index: int | None = None) -> Worksheet:
        """A new sheet (at `index`, default last); a title taken gets a number appended."""
        if self._read_only:
            raise ReadOnlyWorkbookException("Cannot create new sheet in a read-only workbook")
        ws = Worksheet(self, self._unique_title(title or "Sheet"))
        if self._write_only:
            _streaming.make_write_only(ws)
        if index is None:
            self._sheets.append(ws)
        else:
            self._sheets.insert(index, ws)
        return ws

    def remove(self, worksheet: Worksheet) -> None:
        """Remove a sheet."""
        self._sheets.remove(worksheet)
        self._active = min(self._active, max(len(self._sheets) - 1, 0))

    @property
    def active(self) -> Worksheet | None:
        """The active sheet; set a sheet or its index."""
        return self._sheets[self._active] if self._sheets else None

    @active.setter
    def active(self, value: Worksheet | int) -> None:
        self._active = value if isinstance(value, int) else self._sheets.index(value)

    @property
    def worksheets(self) -> list[Worksheet]:
        """The worksheets (no chart sheets)."""
        return [s for s in self._sheets if s._kind == 0]

    @property
    def chartsheets(self) -> list[Worksheet]:
        """The chart sheets."""
        return [s for s in self._sheets if s._kind == 1]

    @property
    def sheetnames(self) -> list[str]:
        """The titles of the sheets."""
        return [s.title for s in self._sheets]

    def index(self, worksheet: Worksheet) -> int:
        """The position of a sheet."""
        return self._sheets.index(worksheet)

    def __getitem__(self, name: str) -> Worksheet:
        """The sheet of that title."""
        for sheet in self._sheets:
            if sheet.title == name:
                return sheet
        raise KeyError(f"Worksheet {name} does not exist.")

    def __delitem__(self, name: str) -> None:
        """Remove the sheet of that title."""
        self.remove(self[name])

    def __contains__(self, name: object) -> bool:
        """Whether a sheet has that title."""
        return name in self.sheetnames

    def __iter__(self) -> Iterator[Worksheet]:
        """The sheets."""
        return iter(self._sheets)

    def close(self) -> None:
        """Nothing to close: the file was read whole."""

    # --- regions, stores, programs (not in openpyxl)
    @property
    def regions(self) -> _regions.Regions:
        """What the workbook holds, for moving it elsewhere (not in openpyxl).

        Its tables, groups of single cells (named by their labels) and blocks, by name.
        """
        return _regions.regions_of(self)

    def _regions_of(self, sheet: Worksheet) -> _regions.Regions:
        return _regions.regions_of(self, sheet)

    def to_store(self, path: str | os.PathLike[str]) -> _store.Store:
        """Make a store of the workbook in the directory `path` (not in openpyxl)."""
        return _store.to_store(self, path)

    def evaluate(self, frames: dict[str, pl.DataFrame] | None = None) -> _regions.Evaluation:
        """The workbook's regions as Polars DataFrames after calculating (not in openpyxl)."""
        return _regions.evaluate(self, frames)

    def to_polars_code(self, path: str = "workbook.xlsx", accuracy: str = "auto") -> _regions.PolarsCode:
        """The workbook as a Polars program in Python (not in openpyxl)."""
        return _regions.polars_code(self, path, accuracy)

    def _reload(self, data: bytes) -> None:
        """Take the state of the file `data` (this workbook, changed elsewhere).

        The workbook and its worksheets stay the objects they are.
        """
        new = load_workbook(data, data_only=self._data_only, rich_text=self._rich_text)
        old_sheets = list(self._sheets)
        self.__dict__.clear()
        self.__dict__.update(new.__dict__)
        for k, ws in enumerate(self._sheets):
            sheet = ws
            if k < len(old_sheets):
                kept = old_sheets[k]
                kept.__dict__.clear()
                kept.__dict__.update(ws.__dict__)
                self._sheets[k] = sheet = kept
                for cell in sheet._cells.values():
                    cell.parent = sheet
            sheet.parent = self

    def looker(self) -> Looker:
        """The looks of the workbook as it is now (not in openpyxl).

        `looker.look(cell)`, `looker.looks(ws, "A1:C10")`. Written and read once, however many
        cells are asked for; changes made afterwards are not seen.
        """
        return Looker(self)

    # --- output ------------------------------------------------------------
    def to_bytes(self) -> bytes:
        """The xlsx file.

        A loaded workbook is written onto its original file, so that everything this module does
        not cover stays as it was.
        """
        w = Writer()
        date1904 = self.epoch == EPOCH_1904
        w.set_date1904(date1904)
        styles: dict[StyleKey, int] = {}
        local: list[tuple[int, str, str, int | None, bool]] = []
        loaded = self._style_objects or []
        if self._specs is not None:
            w.set_styles(self._specs)
            # A format equal to one of the file's keeps that one's number.
            for i, key in enumerate(loaded):
                styles.setdefault(key, i)
        named: list[NamedEntry] = [
            (n.name, named_spec(n), -1 if n.builtinId is None else n.builtinId, n.hidden) for n in self._named_styles
        ]
        if self._named_loaded is not None:
            # As read where unchanged, so that the file keeps its own formats for them.
            loaded_by_name = {entry[0]: entry for entry in self._named_loaded}
            untouched = self._named_untouched()
            named = [loaded_by_name.get(n[0], n) if n[0] in untouched else n for n in named]
        if named != _NORMAL:
            w.set_named_styles(named)
        for index, ws in enumerate(self._sheets):
            self._write_sheet(w, index, ws, styles, loaded, local, date1904=date1904)
        names = local + [(d._order, n, d.attr_text or "", None, d.hidden) for n, d in self.defined_names.items()]
        for _, name, text, sheet, hidden in sorted(names, key=lambda n: n[0]):
            w.add_defined_name(name, text, sheet, hidden)
        # Workbook settings: as read where unchanged, left out where new and default.
        if self.views and 0 <= self._active < len(self._sheets):
            self.views[0].activeTab = self._active
        for name, obj in self._wb_extra_objects():
            xml = obj._xml() if obj is not None else ""
            as_read = self._loaded_wb_extra.get(name)
            if as_read is not None and xml == as_read[1]:
                if as_read[0] is not None:
                    w.set_workbook_xml(name, as_read[0])
                continue
            if as_read is None and xml == _DEFAULT_WB_XML[name]:
                continue
            w.set_workbook_xml(name, xml)
        for name, xml in self._other_wb_extra:
            w.set_workbook_xml(name, xml)
        self._write_properties(w)
        if self._original is not None:
            data, self._kept_original = w.to_bytes_onto(self._original, self._original_book)
            if not self._kept_original:
                warn_lost(self._original, data)
            return data
        return w.to_bytes()

    def _write_properties(self, w: Writer) -> None:
        """Document properties; as openpyxl, the time of saving is the time of change."""
        self.properties.modified = dt.datetime.now(tz=dt.UTC).replace(tzinfo=None)
        core = self.properties
        xml: str | None = core._xml()
        as_read = self._loaded_props.get("core")
        if as_read is not None and xml == as_read[1]:
            xml = as_read[0]
        elif as_read is not None:
            xml = core._xml_onto(as_read[0])  # usually only the time of saving changes
        elif self._original is not None and core._key(dates=False) == self._core_at_load:
            xml = None  # a file without document properties gets none unless some are set
        if xml is not None:
            w.set_properties_xml("core", xml)
        custom = self.custom_doc_props._xml() if len(self.custom_doc_props) else ""
        as_read = self._loaded_props.get("custom")
        if as_read is not None and custom == as_read[1]:
            custom = as_read[0]
        w.set_properties_xml("custom", custom)
        if "app" in self._loaded_props:
            w.set_properties_xml("app", self._loaded_props["app"][0])

    def _write_sheet(
        self,
        w: Writer,
        index: int,
        ws: Worksheet,
        styles: dict[StyleKey, int],
        loaded: list[StyleKey],
        local: list[tuple[int, str, str, int | None, bool]],
        *,
        date1904: bool,
    ) -> None:
        w.add_sheet(ws.title)
        if ws._kind:
            w.set_sheet_kind(index, ws._kind)
        if ws._origin is not None and self._original is not None:
            w.set_sheet_origin(index, ws._origin)
        for (row, column), cell in sorted(ws._cells.items()):
            self._write_cell(w, index, row, column, cell, styles, loaded, date1904=date1904)
        for merged in ws.merged_cells.ranges:
            w.merge(index, merged.min_row - 1, merged.max_row - 1, merged.min_col - 1, merged.max_col - 1)
        self._write_dimensions(w, index, ws, styles)
        if ws.auto_filter.ref:
            w.set_auto_filter(index, ws.auto_filter.ref)
        for dv in ws.data_validations.dataValidation:
            w.add_validation(index, *dv._spec())
        for item in ws._drawings():
            w.add_drawing(index, *item._drawing())
        noted = [
            (c.comment._order, c.coordinate, c.comment) for _, c in sorted(ws._cells.items()) if c.comment is not None
        ]
        for _, where, comment in sorted(noted, key=lambda n: n[0]):
            w.add_comment(index, where, comment.author or "", comment.text or "")
        for table in ws.tables.values():
            table._prepare(ws)
            w.add_table(index, table._spec())
        for cf in ws.conditional_formatting:
            w.add_cond_format(index, str(cf.sqref), [rule._spec() for rule in cf.rules])
        links = [c._hyperlink for _, c in sorted(ws._cells.items()) if c._hyperlink is not None] + ws._range_links
        for link in sorted(links, key=lambda h: h._order):
            w.add_hyperlink(index, link.ref or "", link.target, link.location, link.tooltip, link.display)
        local.extend(
            (defn._order, name, defn.attr_text or "", index, defn.hidden) for name, defn in ws.defined_names.items()
        )
        frozen = ws.freeze_panes
        if frozen and frozen != "A1":
            frozen_row, frozen_col = coordinate_to_tuple(frozen)
            w.set_freeze(index, frozen_row - 1, frozen_col - 1)
        for name, obj in ws._extra_objects():
            xml = obj._xml()
            as_read = ws._loaded_extra.get(name)
            if as_read is not None and xml == as_read[1]:
                # Untouched: as it was read, or (not in the file) not at all.
                if as_read[0] is not None:
                    w.set_sheet_xml(index, name, as_read[0])
                continue
            if as_read is None and xml == _DEFAULT_XML[name]:
                continue
            if name == "sheetViews" and xml == frozen_views_xml(frozen):
                continue  # the frozen panes say it all
            w.set_sheet_xml(index, name, xml)
        managed = {name for name, _ in ws._extra_objects()}
        for name, xml in ws._other_extra:
            if name not in managed:
                w.set_sheet_xml(index, name, xml)
        current = dict(ws._print_names())
        for name in sorted(set(current) | set(ws._loaded_print)):
            text = current.get(name)
            if text is None:
                continue
            order = LAST
            if name in ws._loaded_print:
                raw, order, at_load = ws._loaded_print[name]
                if text == at_load:
                    text = raw
            local.append((order, name, text, index, False))

    def _write_cell(
        self,
        w: Writer,
        index: int,
        row: int,
        column: int,
        cell: Cell,
        styles: dict[StyleKey, int],
        loaded: list[StyleKey],
        *,
        date1904: bool,
    ) -> None:
        raw = cell._raw
        key = cell._style_key()
        if raw is not None and not cell._dirty:
            as_read = loaded[raw[4]]
            if (
                key[0] == as_read[0]
                and all(a is b for a, b in zip(key[1:6], as_read[1:6], strict=True))
                and key[6:] == as_read[6:]
            ):
                w.write(index, row - 1, column - 1, *raw)
                return
        if raw is None and cell._value is None and key == self._defaults:
            return  # an empty cell without formatting is no cell
        style = styles.get(key)
        if style is None:
            style = styles[key] = w.add_style_spec(spec(*key))
        if raw is not None and not cell._dirty:
            w.write(index, row - 1, column - 1, raw[0], raw[1], raw[2], raw[3], style, *raw[5:])
            return
        value: CellValue = cell._value
        formula: str | None = None
        if isinstance(value, CellRichText):
            text = str(value)
            if text:
                w.write(
                    index, row - 1, column - 1, 2, 0.0, text, None, style, None, float_text=False, rich=value._xml()
                )
            elif style:
                w.write(index, row - 1, column - 1, 0, 0.0, None, None, style)
            return
        if isinstance(value, ArrayFormula):
            w.write(index, row - 1, column - 1, 0, 0.0, None, (value.text or "=").lstrip("="), style, value.ref)
            return
        if (
            isinstance(value, str)
            and len(value) > 1
            and value.startswith("=")
            and not cell._error
            and not cell._literal
        ):
            formula, value = value[1:], cell._cached
        kind, num, text_value = _cell_content(value, cell, formula, date1904=date1904)
        if kind == 0 and formula is None and style == 0:
            return
        # As openpyxl with iso_dates: dates, times and dates with times as ISO 8601 cells.
        form = 0
        if self.iso_dates and formula is None and isinstance(value, (dt.date, dt.time)):
            form = 3 if isinstance(value, dt.time) else 2 if isinstance(value, dt.datetime) else 1
        w.write(index, row - 1, column - 1, kind, num, text_value, formula, style, None, float_text=False, iso=form)

    def _write_dimensions(self, w: Writer, index: int, ws: Worksheet, styles: dict[StyleKey, int]) -> None:
        def dim_style(key: StyleKey, has_style: bool) -> int | None:
            if not has_style:
                return None
            if key not in styles:
                styles[key] = w.add_style_spec(spec(*key))
            return styles[key]

        outline_cols, dims_changed = 0, False
        for cdim in ws.column_dimensions.values():
            cdim.reindex()
        for cdim in sorted(ws.column_dimensions.values(), key=lambda d: d.min or 0):
            first, last = cdim.min or 0, cdim.max or 0
            if cdim._loaded is not None and cdim._state() == cdim._loaded[0]:
                w.set_columns(index, *cast("ColumnRead", cdim._loaded[1]))
            elif not cdim._is_plain():
                dims_changed = True
                w.set_columns(
                    index, first - 1, last - 1, cdim._width, cdim.customWidth, cdim.hidden, cdim.bestFit,
                    cdim.outlineLevel or 0, cdim.collapsed, dim_style(cdim._style_key(), cdim.has_style),
                )  # fmt: skip
            else:
                continue
            outline_cols = max(outline_cols, cdim.outlineLevel or 0)
        outline_rows = 0
        for row_number, rdim in sorted(ws.row_dimensions.items()):
            if rdim._loaded is not None and rdim._state() == rdim._loaded[0]:
                w.set_row(index, *cast("RowRead", rdim._loaded[1]))
            elif not rdim._is_plain():
                dims_changed = True
                w.set_row(
                    index, row_number - 1, rdim.ht, rdim.ht is not None, rdim.hidden, rdim.outlineLevel or 0,
                    rdim.collapsed, dim_style(rdim._style_key(), rdim.has_style), rdim.has_style, bool(rdim.thickTop),
                    bool(rdim.thickBot),
                )  # fmt: skip
            else:
                continue
            outline_rows = max(outline_rows, rdim.outlineLevel or 0)
        # Excel shows the outline buttons up to the level the sheet format names
        # (rows and columns as read stay as they were).
        fmt = ws.sheet_format
        if dims_changed and outline_rows > (fmt.outlineLevelRow or 0):
            fmt.outlineLevelRow = outline_rows
        if dims_changed and outline_cols > (fmt.outlineLevelCol or 0):
            fmt.outlineLevelCol = outline_cols

    def calculate(self) -> CalcReport:
        """Calculate the workbook's formulas (not in openpyxl, which leaves that to Excel).

        Formulas filled down columns become Polars expressions; each formula cell whose
        expression holds gets its value, also as the value saved with the file. Cells on a
        cycle, cells whose formula has no translation, and every cell that reads one of them
        keep the value they had; if there are any, Excel is asked to calculate everything when
        it opens the file. Returns what happened: formula cells, computed, changed, and the
        cells not computed by reason.
        """
        if self._data_only:
            raise ValueError("A workbook loaded with data_only=True has no formulas to calculate")
        result = _backend.calculate(self.to_bytes())
        for sheet, row, col, kind, num, text in result["values"]:
            cell = self._sheets[sheet]._cells.get((row + 1, col + 1))
            if cell is None:  # pragma: no cover - the cells come from this workbook's own file
                continue
            value: CellValue = (
                number(num, float_text=False)
                if kind == 1
                else text
                if kind in {2, 4}
                else (num != 0.0)
                if kind == 3
                else None
            )
            if cell._raw is not None and not cell._dirty:
                raw = cell._raw
                cell._raw = (kind, num, text if kind in {2, 4} else None, raw[3], raw[4], raw[5], raw[6], None, 0)
            if isinstance(cell._value, ArrayFormula) or (
                isinstance(cell._value, str) and cell._value.startswith("=")
            ):  # pragma: no branch - formula cells only
                cell._cached = value
        not_computed = dict(result["not_computed"])
        report: CalcReport = {
            "formula_cells": result["formula_cells"], "computed": result["computed"], "changed": result["changed"],
            "settled": result["settled"], "rounds": result["rounds"], "not_computed": not_computed,
        }  # fmt: skip
        if not_computed:
            if self.calculation is None:
                self.calculation = CalcProperties()
            self.calculation.fullCalcOnLoad = True
        return report

    def save(self, filename: str | os.PathLike[str] | Writable) -> None:
        """Write the workbook to a file name or file object."""
        if self._read_only:
            raise TypeError("Workbook is read-only")
        if self._write_only:
            if not self.worksheets:
                self.create_sheet()
            if any(cast("_streaming.WriteOnlyWorksheet", ws).closed for ws in self.worksheets):
                raise WorkbookAlreadySaved("Workbook has already been saved and cannot be modified or saved anymore.")
        data = self.to_bytes()
        if self._write_only:
            for ws in self.worksheets:
                cast("_streaming.WriteOnlyWorksheet", ws).close()
        if isinstance(filename, Writable):
            filename.write(data)
        else:
            with open(filename, "wb") as f:  # noqa: PTH123 - a file name or path, as openpyxl takes it
                f.write(data)


def _cell_content(
    value: CellValue, cell: Cell, formula: str | None, *, date1904: bool
) -> tuple[int, float, str | None]:
    """(kind, number, text) of a value as the writer takes it."""
    if value is None:
        return 0, 0.0, None
    if isinstance(value, bool):
        return 3, float(value), None
    if isinstance(value, str):
        return (4 if cell._error or (formula and value.startswith("#")) else 2), 0.0, value
    if isinstance(value, (int, float)):
        return 1, float(value), None
    if isinstance(value, (ArrayFormula, CellRichText)):
        return 2, 0.0, str(value)
    return 1, to_serial(value, date1904), None


from xlframes.openpyxl import _streaming  # noqa: E402 - it imports this module
from xlframes.openpyxl._cell import MergedCellRange  # noqa: E402
from xlframes.openpyxl._load import load_workbook  # noqa: E402 - the reader imports this module
from xlframes.openpyxl._worksheet import Worksheet  # noqa: E402 - the sheet module imports this one
