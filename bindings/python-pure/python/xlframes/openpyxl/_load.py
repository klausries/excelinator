# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's classes share their private state, as those of xlcells do)
"""Reading a workbook into the objects of the facade (`load_workbook`)."""

from __future__ import annotations

import contextlib
import datetime as dt
import os

from xlframes.openpyxl._cell import Cell, CellValue, MergedCellRange
from xlframes.openpyxl._objects import (
    EMU_PER_PIXEL,
    ArrayFormula,
    Comment,
    DataValidation,
    DefinedName,
    DrawingSpec,
    Hyperlink,
    Image,
    LoadedChart,
    Readable,
    read_input,
)
from xlframes.openpyxl._rich import _from_xml as rich_from_xml
from xlframes.openpyxl._serial import Element
from xlframes.openpyxl._spec import EPOCH_1900, EPOCH_1904, from_serial, is_date_format, objects
from xlframes.openpyxl._workbook import Workbook, named_spec, number
from xlframes.openpyxl._worksheet import Worksheet
from xlframes.openpyxl.formatting.rule import Rule
from xlframes.openpyxl.packaging.core import DocumentProperties
from xlframes.openpyxl.packaging.custom import CustomPropertyList
from xlframes.openpyxl.styles.named_styles import NamedStyle, NamedStyleList
from xlframes.openpyxl.utils import coordinate_to_tuple, get_column_letter
from xlframes.openpyxl.workbook.properties import CalcProperties, WorkbookProperties
from xlframes.openpyxl.workbook.protection import WorkbookProtection
from xlframes.openpyxl.workbook.views import _BookViews
from xlframes.openpyxl.worksheet.dimensions import ColumnDimension, RowDimension
from xlframes.openpyxl.worksheet.table import Table
from xlframes.xlsx.compat import read_xlsx, table_of

__all__ = ["load_workbook"]

_XLS = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"
_ISO_FORMATS = {1: "yyyy-mm-dd", 2: "yyyy-mm-dd h:mm:ss", 3: "h:mm:ss"}
_EXTRA_ATTRS = {
    "sheetPr": "sheet_properties", "sheetViews": "views", "sheetFormatPr": "sheet_format",
    "sheetProtection": "protection", "printOptions": "print_options", "pageMargins": "page_margins",
    "pageSetup": "page_setup", "headerFooter": "HeaderFooter", "rowBreaks": "row_breaks", "colBreaks": "col_breaks",
    "autoFilter": "auto_filter",
}  # fmt: skip


def _value(
    kind: int, num: float, text: str | None, form: int, float_text: bool, *, date_format: str | None, date1904: bool
) -> tuple[CellValue, bool]:
    """The value of a cell as openpyxl reads it, and whether it is an error."""
    if kind == 1 and form:
        # An ISO date cell: a date, date and time, or time whatever its number format (as openpyxl).
        try:
            moment = from_serial(num, date1904, _ISO_FORMATS[form])
        except (OverflowError, ValueError):
            return "#VALUE!", True
        if form == 1 and isinstance(moment, dt.datetime):
            return moment.date(), False
        if form == 3 and isinstance(moment, dt.datetime):
            return moment.time(), False
        return moment, False
    if kind == 1:
        if date_format is not None:
            try:
                return from_serial(num, date1904, date_format), False
            except (OverflowError, ValueError):
                return "#VALUE!", True
        return number(num, float_text), False
    if kind == 3:
        return num != 0.0, False
    if kind == 4:
        return text, True
    return None, False


def load_workbook(
    filename: str | os.PathLike[str] | bytes | bytearray | Readable,
    read_only: bool = False,
    keep_vba: bool = False,
    data_only: bool = False,
    keep_links: bool = True,
    rich_text: bool = False,
) -> Workbook:
    """Open a workbook file, file-like object or bytes."""
    del keep_vba, keep_links  # what openpyxl drops without them is kept here anyway
    data = read_input(filename)
    book = read_xlsx(data)
    t = table_of(book)
    wb = Workbook()
    wb._sheets = []
    wb._read_only, wb._data_only, wb._rich_text = bool(read_only), bool(data_only), bool(rich_text)
    date1904 = t["date1904"]
    wb.epoch = EPOCH_1904 if date1904 else EPOCH_1900
    for name, kind in zip(t["sheet_names"], t["sheet_kind"], strict=True):
        ws = Worksheet(wb, name)
        ws._kind = kind
        ws._origin = len(wb._sheets)
        wb._sheets.append(ws)
    # An .xls file (read beyond openpyxl, which refuses it) is saved as a new .xlsx.
    wb._original = None if data[:8] == _XLS else data
    wb._original_book = book
    wb._specs = t["style_spec"]
    wb._style_objects = styles = [objects(s) for s in wb._specs]
    if styles:  # pragma: no branch - the reader gives at least one format
        wb._defaults = styles[0]
    _named_styles(wb, t["named_styles"])
    formats = t["num_format"]
    dates = [is_date_format(f) for f in formats]
    rich = dict(t["rich"])
    iso = dict(t["iso"])
    for index, sheet in enumerate(t["sheet"]):
        row, col, kind, num, float_text = (
            t["row"][index],
            t["col"][index],
            t["kind"][index],
            t["num"][index],
            t["float_text"][index],
        )
        text, formula, style, array_ref = (
            t["text"][index],
            t["formula"][index],
            t["style"][index],
            t["array_ref"][index],
        )
        ws = wb._sheets[sheet]
        cell = Cell(ws, row + 1, col + 1)
        (
            cell.number_format, cell.font, cell.fill, cell.border, cell.alignment, cell.protection, cell._style_name,
            cell.quotePrefix, cell.pivotButton,
        ) = styles[style]  # fmt: skip
        runs = rich.get(index)
        form = iso.get(index, 0)
        cell._raw = (kind, num, text, formula, style, array_ref, float_text, runs, form)
        cell._dirty = False
        value: CellValue
        error = False
        if kind == 2 and runs is not None and rich_text:
            value = rich_from_xml(runs)
        elif kind == 2:
            value = text if (text or not formula) else None  # an empty formula result is no value in openpyxl
        else:
            value, error = _value(
                kind, num, text, 0 if formula else form, float_text,
                date_format=formats[style] if dates[style] else None, date1904=date1904,
            )  # fmt: skip
        if formula and not data_only:
            cell._value = _formula(formula, array_ref)
            cell._cached = value
        else:
            cell._value = value
            cell._error = error
            cell._literal = kind == 2
        ws._cells[(row + 1, col + 1)] = cell
        ws._current_row = max(ws._current_row, row + 1)
    for sheet, r1, c1, r2, c2 in t["merges"]:
        merged = MergedCellRange(c1 + 1, r1 + 1, c2 + 1, r2 + 1)
        wb._sheets[sheet].merged_cells.ranges.append(merged)
        wb._sheets[sheet]._fill_merged(merged, clear=False)
    for order, (name, local_sheet, text, hidden) in enumerate(t["defined_names"]):
        if local_sheet >= 0 and name in {"_xlnm.Print_Area", "_xlnm.Print_Titles"} and not hidden:
            ws = wb._sheets[local_sheet]
            if ws._read_print_name(name, text):
                ws._loaded_print[name] = (text, order, None)
                continue
        defn = DefinedName(name, attr_text=text, hidden=hidden, localSheetId=None if local_sheet < 0 else local_sheet)
        defn._order = order
        (wb.defined_names if local_sheet < 0 else wb._sheets[local_sheet].defined_names)[name] = defn
    for sheet, ref in t["auto_filter"]:
        wb._sheets[sheet].auto_filter.ref = ref
    for sheet, start, end, size, picture, chart in t["drawings"]:
        _drawing(wb._sheets[sheet], (start, end, size, picture, chart))
    for order, (sheet, where, author, text) in enumerate(t["comments"]):
        comment = Comment(text, author)
        comment._order = order
        with contextlib.suppress(ValueError):
            wb._sheets[sheet].cell(*coordinate_to_tuple(where)).comment = comment
    _workbook_parts(wb, t["workbook_extra"], t["properties"])
    for sheet, xml in t["tables"]:
        table = Table._from_table_xml(xml)
        wb._sheets[sheet]._tables[table.name or ""] = table
    for sheet, sqref, rules in t["cond_formats"]:
        for attrs, inner, dxf in rules:
            wb._sheets[sheet].conditional_formatting.add(sqref, Rule._load(attrs, inner, dxf))
    for sheet, attrs, formula1, formula2 in t["validations"]:
        wb._sheets[sheet].data_validations.dataValidation.append(DataValidation._load(attrs, formula1, formula2))
    for order, (sheet, ref, target, location, tooltip, display) in enumerate(t["hyperlinks"]):
        link = Hyperlink(ref=ref, target=target, location=location, tooltip=tooltip, display=display)
        link._order = order
        ws = wb._sheets[sheet]
        if ":" in ref or coordinate_to_tuple(ref) not in ws._cells:
            ws._range_links.append(link)
        else:
            ws._cells[coordinate_to_tuple(ref)]._hyperlink = link
    for sheet, line, height, custom_height, hidden, level, collapsed, fmt_index, custom_format, top, bot, phonetic in t[
        "rows"
    ]:
        ws = wb._sheets[sheet]
        rdim = RowDimension(
            ws, index=line + 1, ht=height, hidden=hidden, outlineLevel=level, collapsed=collapsed, thickTop=top or None,
            thickBot=bot or None, s=styles[fmt_index] if fmt_index is not None and custom_format else None,
        )  # fmt: skip
        read = (line, height, custom_height, hidden, level, collapsed, fmt_index, custom_format, top, bot, phonetic)
        rdim._loaded = (rdim._state(), read)
        ws.row_dimensions[line + 1] = rdim
    for sheet, rows, cols in t["freeze"]:
        wb._sheets[sheet]._freeze_loaded = f"{get_column_letter(cols + 1)}{rows + 1}"
    for sheet, first, last, width, custom_width, hidden, best_fit, level, collapsed, fmt_index, phonetic in t[
        "columns"
    ]:
        ws = wb._sheets[sheet]
        letter = get_column_letter(first + 1)
        cdim = ColumnDimension(
            ws, index=letter, width=width, bestFit=best_fit, hidden=hidden, outlineLevel=level, collapsed=collapsed,
            style=styles[fmt_index] if fmt_index is not None else None, min=first + 1, max=last + 1,
        )  # fmt: skip
        read_cols = (first, last, width, custom_width, hidden, best_fit, level, collapsed, fmt_index, phonetic)
        cdim._loaded = (cdim._state(), read_cols)
        ws.column_dimensions[letter] = cdim
    _sheet_parts(wb, t["extra"])
    for sheet, r1, c1, r2, c2 in t["dimensions"]:
        wb._sheets[sheet]._file_dimension = (c1 + 1, r1 + 1, c2 + 1, r2 + 1)
    if wb._read_only:
        for ws in wb._sheets:
            if ws._kind == 0:
                _streaming.make_read_only(ws)
    return wb


def _formula(formula: str, array_ref: str | None) -> CellValue:
    return ArrayFormula(array_ref, "=" + formula) if array_ref else "=" + formula


def _named_styles(wb: Workbook, entries: list[tuple[str, str, int, bool, bool, int]]) -> None:
    if not entries:
        return
    wb._named_styles = NamedStyleList()
    for name, description, builtin, hidden, _custom, _level in entries:
        fmt, font, fill, border, alignment, protection = objects(description)[:6]
        style = NamedStyle(
            name=name, font=font, fill=fill, border=border, alignment=alignment, number_format=fmt,
            protection=protection, builtinId=None if builtin < 0 else builtin, hidden=hidden,
        )  # fmt: skip
        if name not in wb._named_styles.names:
            wb._named_styles.append(style)
            style.bind(wb)
    wb._named_loaded = [(n, d, b, h) for n, d, b, h, _c, _l in entries]
    wb._named_at_load = {s.name: named_spec(s) for s in wb._named_styles}


def _drawing(ws: Worksheet, spec: DrawingSpec) -> None:
    if ws._drawing_order is None:
        ws._drawing_order = []
    start, _end, size, picture, _chart = spec
    if picture is None:
        chart = LoadedChart(spec)
        ws._charts.append(chart)
        ws._drawing_order.append(chart)
        return
    try:
        item = Image(bytes(picture[1]))
    except ValueError:
        passed = LoadedChart(spec)  # a picture type we only pass through
        ws._charts.append(passed)
        ws._drawing_order.append(passed)
        return
    item.anchor = f"{get_column_letter(start[0] + 1)}{start[2] + 1}"
    if size is not None:
        item.width, item.height = size[0] / EMU_PER_PIXEL, size[1] / EMU_PER_PIXEL
    item._loaded = (item._drawing(), spec)
    ws._images.append(item)
    ws._drawing_order.append(item)


def _workbook_parts(wb: Workbook, extra: list[tuple[str, str]], properties: list[tuple[str, str]]) -> None:
    raw_wb = dict(extra)
    # As openpyxl reads them: no window list and no calculation settings unless the file has them.
    wb.views, wb.calculation = [], None
    managed = {name for name, _ in wb._wb_extra_objects()}
    wb._other_wb_extra = [(n, x) for n, x in extra if n not in managed]
    for name in sorted(managed):
        xml = raw_wb.get(name)
        if xml is None:
            continue
        try:
            if name == "workbookPr":
                wb._workbook_pr = WorkbookProperties._from_xml(xml)
            elif name == "workbookProtection":
                wb.security = WorkbookProtection._from_xml(xml)
            elif name == "calcPr":
                wb.calculation = CalcProperties._from_xml(xml)
            else:
                wb.views = list(_BookViews._from_xml(xml).workbookView or [])
        except Exception:  # noqa: BLE001 - an element we cannot read: passed through as it is
            wb._other_wb_extra.append((name, xml))
    if wb.views and 0 <= (wb.views[0].activeTab or 0) < len(wb._sheets):
        wb._active = wb.views[0].activeTab or 0
    for name, obj in wb._wb_extra_objects():
        kept = raw_wb.get(name) if not any(n == name for n, _ in wb._other_wb_extra) else None
        wb._loaded_wb_extra[name] = (kept, obj._xml() if obj is not None else "")
    wb._core_at_load = wb.properties._key(dates=False)
    for kind, xml in properties:
        try:
            if kind == "core":
                wb.properties = DocumentProperties._from_xml(xml)
                wb._loaded_props[kind] = (xml, wb.properties._xml())
            elif kind == "custom":
                wb.custom_doc_props = CustomPropertyList._from_xml(xml)
                wb._loaded_props[kind] = (xml, wb.custom_doc_props._xml())
            else:
                wb._loaded_props[kind] = (xml, None)
        except Exception:  # noqa: BLE001 - parts we cannot read are kept as they are
            wb._loaded_props[kind] = (xml, None)


def _sheet_parts(wb: Workbook, extra: list[tuple[int, str, str]]) -> None:
    raw: dict[tuple[int, str], str] = {}
    for sheet, name, part in extra:
        raw[(sheet, name)] = part
        wb._sheets[sheet]._other_extra.append((name, part))
    for index, ws in enumerate(wb._sheets):
        for name, obj in ws._extra_objects():
            xml = raw.get((index, name))
            if xml is None:
                continue
            loaded: Element | None
            try:
                loaded = type(obj)._from_xml(xml)
            except Exception:  # noqa: BLE001 - an element we cannot read: kept as it is
                loaded = None
            if loaded is not None:
                setattr(ws, _EXTRA_ATTRS[name], loaded)
                if name == "pageSetup":
                    ws.page_setup._parent = ws
        if ws._freeze_loaded is not None and ws.sheet_view.pane is None:
            ws.freeze_panes = ws._freeze_loaded
        for name, obj in ws._extra_objects():
            ws._loaded_extra[name] = (raw.get((index, name)), obj._xml())
        names = dict(ws._print_names())
        for name, (text, order, _) in list(ws._loaded_print.items()):
            ws._loaded_print[name] = (text, order, names.get(name))


from xlframes.openpyxl import _streaming  # noqa: E402 - it imports the workbook module
