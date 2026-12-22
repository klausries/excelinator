# SPDX-License-Identifier: MIT OR Apache-2.0
"""The tables of a store as an Excel file of their own: for someone who has only Excel (`xl_engine::excel`).

Every table is a sheet with an Excel table (a list object, named as the table); single values are
rows of name and value. A calculated column gets its formula where it can be written as one (the
formula of the store, translated as `run` translates it); a PivotTable of a table in the file has
its values as formulas over that table (`_pivot_excel`). What cannot keeps its values, and the
file says which. The values are those of the store: Excel shows what the app shows.
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

import polars as pl

from xlframes.formula import Expr as Fx
from xlframes.formula import FormulaError, Name, Ref, RefKind, Structured, col_name, parse, rebuilt, to_text
from xlframes.model._rust import eq_ascii
from xlframes.model._sheet import Comment, CondFormat, CondRule, Validation
from xlframes.model._style import Style
from xlframes.regions import puts, regions
from xlframes.regions._data import civil, parse_date
from xlframes.regions._long import is_long
from xlframes.regions._text import debug
from xlframes.xlsx import KIND_BOOL, KIND_NUMBER, KIND_TEXT, Book, SheetInfo
from xlframes.xlsx._fresh import write_bytes

from . import _marks, _measures, _pivot_excel, _pl_excel, _query, _said, _store
from ._backend import Backend
from ._query import array, at, obj
from ._said import StoreError

__all__ = ["Values", "Which", "built", "taken_looks", "workbook"]


@dataclass(frozen=True)
class Which:
    """What goes into the file: every table (`all`), the tables made from others (`derived`), or one.

    One table (`one`, its name); with rows of its own (a view, `rows`), its values alone.
    """

    kind: Literal["all", "derived", "one"]
    name: str = ""
    rows: pl.DataFrame | None = None


#: Where the store has a formula and the file a value: (table, column, why).
Values = list[tuple[str, str, str]]


def workbook(b: Backend, dir_: Path, which: Which) -> tuple[bytes, Values]:
    """The file: its bytes, and the columns that are values in it."""
    wb, values = built(b, dir_, which)
    return write_bytes(wb), values


def _sheet_name(name: str, taken: list[SheetInfo]) -> str:
    r"""A name Excel takes for a sheet: at most 31 characters, none of `[]:*?/\`, and one no other sheet has."""
    clean = "".join("_" if c in "[]:*?/\\" else c for c in name)[:31]
    out = clean
    n = 2
    while any(eq_ascii(t.name, out) for t in taken):
        tail = f" ({n})"
        out = clean[: 31 - len(tail)] + tail
        n += 1
    return out


def table_name(name: str) -> str:
    """A name Excel takes for a table: letters, digits, `_` and `.`, not a digit first."""
    clean = "".join(c if c.isalnum() or c in "_." else "_" for c in name)
    return f"T_{clean}" if not clean or (clean[0].isascii() and clean[0].isdigit()) or clean[0] == "." else clean


def _escape(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def _table_xml(id_: int, name: str, columns: list[str], rows: int, *, stripes: bool) -> str:
    """The XML of an Excel table with its header in A1, of `rows` rows (at least one)."""
    range_ = f"A1:{col_name(len(columns))}{max(rows, 1) + 1}"
    cols = "".join(f'<tableColumn id="{i + 1}" name="{_escape(c)}"/>' for i, c in enumerate(columns))
    n = _escape(name)
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><table xmlns="http://schemas.openxmlformats.org/'
        f'spreadsheetml/2006/main" id="{id_}" name="{n}" displayName="{n}" ref="{range_}" totalsRowShown="0">'
        f'<autoFilter ref="{range_}"/><tableColumns count="{len(columns)}">{cols}</tableColumns><tableStyleInfo '
        f'name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="{int(stripes)}" '
        'showColumnStripes="0"/></table>'
    )


#: How a column's values stand (the note's `align` and `wrap`).
_Look = tuple[str | None, bool]


def _style_of(wb: Book, fmt: str, look: _Look) -> int:
    """The style of a number format, made where the workbook has none yet."""
    if not wb.styles:  # pragma: no cover - (a book of xlframes has its default style; Rust's starts without)
        wb.styles.append(Style())
    align, wrap = look
    for i, s in enumerate(wb.styles):
        if s.num_format == fmt and s.h_align == align and s.wrap == wrap:
            return i
    wb.styles.append(Style(num_format=fmt, h_align=align, wrap=wrap))
    return len(wb.styles) - 1


def _put_column(wb: Book, s: int, col: int, first: int, data: pl.Series, fmt: str | None, look: _Look) -> None:  # noqa: PLR0913, PLR0917 - as Rust's
    """The values of a column as cells from row `first` down."""
    plain = look == (None, False)
    formatted = None if fmt is None else _style_of(wb, fmt, look)
    # (Rust's `unwrap_or` works out its argument in any case: the general style of the look is made too.)
    general = 0 if plain else _style_of(wb, "General", look)
    shown = general if formatted is None else formatted
    for k, put in enumerate(puts(data, date1904=False)):
        r = first + k
        if put.kind == "number":
            wb.cells.push(s, r, col, KIND_NUMBER, put.num, None, None, shown)
        elif put.kind == "bool":
            wb.cells.push(s, r, col, KIND_BOOL, 1.0 if put.flag else 0.0, None, None, shown)
        elif put.kind == "text":
            wb.cells.push(s, r, col, KIND_TEXT, 0.0, put.text, None, shown)
        elif put.kind == "moment":
            # (A date as Excel shows dates where it is opened: its short date, number 14.)
            style = (
                shown if fmt is not None else _style_of(wb, "mm-dd-yy" if put.fmt == "yyyy-mm-dd" else put.fmt, look)
            )
            wb.cells.push(s, r, col, KIND_NUMBER, put.num, None, None, style)


def _format_of(note: object, name: str) -> str | None:
    """The number format the note gives a column or single value."""
    entry = next((c for c in array(at(note, "columns")) if at(c, "name") == name), None)
    f = at(entry, "format")
    return f if isinstance(f, str) else None


def _str(v: object) -> str | None:
    return v if isinstance(v, str) else None


def _values_only(note: object, column: object, *, view: bool) -> str | None:
    """Why a calculated column goes into the file as its values (None: it can be a formula)."""
    if view:
        return "the rows of a view"
    expr = _str(at(column, "expr"))
    if expr is not None:
        try:
            _pl_excel.formula(expr, table_name(_str(at(note, "region")) or ""))
        except StoreError:
            return "an expression of Polars that Excel has no formula for"
    if array(at(column, "exceptions")):
        return "rows with formulas or values of their own"
    return None


def _hex(c: object) -> str | None:
    return f"FF{c.lstrip('#').upper()}" if isinstance(c, str) else None


def _dxf(rule: object) -> str:
    """The differential format of a rule: its fill, the colour of its text, bold."""
    font = ""
    if at(rule, "bold") is True:
        font += "<b/>"
    c = _hex(at(rule, "color"))
    if c is not None:
        font += f'<color rgb="{c}"/>'
    out = f"<font>{font}</font>" if font else ""
    f = _hex(at(rule, "fill"))
    if f is not None:
        out += f'<fill><patternFill><bgColor rgb="{f}"/></patternFill></fill>'
    return out


def _of_row(formula: str, names: list[str], *, absolute: bool) -> str | None:
    """A formula of the row with names as Excel writes it in a rule of a range that begins in row 2.

    The columns as cells of that row (`C2`; `$C2` where the rule covers several columns). None
    where it names what is not a column of the table.
    """
    try:
        e = parse(formula.strip().lstrip("="))
    except FormulaError:
        return None
    ok = [True]

    def cell(n: str) -> str | None:
        k = next((k for k, x in enumerate(names) if eq_ascii(x, n)), None)
        return None if k is None else f"{'$' if absolute else ''}{col_name(k + 1)}2"

    def one(x: Fx) -> Fx | None:
        named: str | None
        if isinstance(x, Name) and x.prefix is None:
            named = x.text
        elif (
            isinstance(x, Ref) and x.prefix is None and x.ref_kind == RefKind.CELL
            and any(eq_ascii(n, x.text) for n in names)
        ):  # fmt: skip
            named = x.text
        elif isinstance(x, Structured) and x.table is None:
            spec = x.spec
            named = spec[2:-1].lstrip("[").rstrip("]") if spec.startswith("[@") and spec.endswith("]") else None
        elif isinstance(x, Structured | Name):
            ok[0] = False
            return None
        else:
            return None
        c = None if named is None else cell(named)
        if c is None:
            ok[0] = False
            return None
        return Ref(prefix=None, ref_kind=RefKind.CELL, text=c)

    out = rebuilt(e, one)
    return to_text(out) if ok[0] else None


def _looks(sheet: SheetInfo, note: object, names: list[str], rows: int) -> list[tuple[str, str]]:
    """The rules, checks and words of the columns of a table on its sheet (the table in A1 with `rows` rows).

    And of its rows. What Excel cannot have: (column, why).
    """
    left: list[tuple[str, str]] = []
    last = max(rows, 1) + 1
    priority = [0]

    def nxt() -> str:
        priority[0] += 1
        return str(priority[0])

    for k, name in enumerate(names):
        entry = next((e for e in array(at(note, "columns")) if at(e, "name") == name), None)
        if entry is None:
            continue
        letter = col_name(k + 1)
        range_ = f"{letter}2:{letter}{last}"
        rules: list[CondRule] = []
        for rule in array(at(entry, "rules")):
            kind = at(rule, "kind")
            if kind == "bar":
                fill = _hex(at(rule, "fill")) or "FF9ECAE1"
                made = (
                    "dataBar",
                    f'<dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="{fill}"/></dataBar>',
                    False,
                )
            elif kind == "scale":
                colors = [h for h in (_hex(c) for c in array(at(rule, "colors"))) if h is not None]
                mid = '<cfvo type="percentile" val="50"/>' if len(colors) == 3 else ""
                shades = "".join(f'<color rgb="{c}"/>' for c in colors)
                made = (
                    "colorScale",
                    f'<colorScale><cfvo type="min"/>{mid}<cfvo type="max"/>{shades}</colorScale>',
                    False,
                )
            elif kind == "when":
                w = _str(at(rule, "when"))
                f = None if w is None else _of_row(w, names, absolute=False)
                if f is None:
                    left.append(
                        (name, f"the rule {_marks.shown(at(rule, 'when'))} names what is no column of the table")
                    )
                    continue
                made = ("expression", f"<formula>{_escape(f)}</formula>", True)
            elif kind == "top":
                made = ("top10", "", True)
            elif kind == "duplicate":
                made = ("duplicateValues", "", True)
            else:
                continue
            kind_, inner, with_dxf = made
            attrs = [("type", kind_), ("priority", nxt())]
            if kind_ == "top10":
                n = at(rule, "n")
                attrs.append(("rank", str(n if isinstance(n, int) and not isinstance(n, bool) and n >= 0 else 10)))
                if at(rule, "bottom") is True:
                    attrs.append(("bottom", "1"))
            rules.append(CondRule(attrs=tuple(attrs), inner=inner, dxf=_dxf(rule) if with_dxf else None))
        if rules:
            sheet.cond_formats.append(CondFormat(sqref=range_, rules=tuple(rules)))
        _checks_of(sheet, entry, name, letter, range_, last, names, left)
        about = _str(at(entry, "about"))
        if about is not None:
            sheet.comments.append(Comment(cell=f"{letter}1", author="excelinator", text=about))
    # The rules of rows: every cell of the row, the columns fixed.
    whole = f"A2:{col_name(max(len(names), 1))}{last}"
    row_rules: list[CondRule] = []
    for rule in array(at(note, "row_rules")):
        w = _str(at(rule, "when"))
        f = None if w is None else _of_row(w, names, absolute=True)
        if f is None:
            left.append(
                ("(rows)", f"the rule of rows {_marks.shown(at(rule, 'when'))} names what is no column of the table")
            )
            continue
        row_rules.append(CondRule(attrs=(("type", "expression"), ("priority", nxt())),
                                  inner=f"<formula>{_escape(f)}</formula>", dxf=_dxf(rule)))  # fmt: skip
    if row_rules:
        sheet.cond_formats.append(CondFormat(sqref=whole, rules=tuple(row_rules)))
    return left


def _bound(v: object) -> str | None:
    if isinstance(v, int | float) and not isinstance(v, bool):
        return _f64_text(float(v))
    if isinstance(v, str):
        d = parse_date(v)
        return None if d is None else str(d + 25_569)
    return None


def _f64_text(x: float) -> str:
    """A float as Rust's `Display` writes it: the shortest digits, no exponent (`3`, `2.5`, `1e-7` as `0.0000001`)."""
    if not math.isfinite(x):
        return "NaN" if math.isnan(x) else ("inf" if x > 0 else "-inf")
    r = repr(x)
    sign = "-" if r.startswith("-") else ""
    mantissa, _, exp = r.lstrip("-").partition("e")
    whole, _, frac = mantissa.partition(".")
    frac = "" if frac == "0" else frac
    digits, point = whole + frac, len(whole) + (int(exp) if exp else 0)
    if point <= 0:
        return f"{sign}0.{'0' * -point}{digits}"
    if point >= len(digits):
        return f"{sign}{digits}{'0' * (point - len(digits))}"
    return f"{sign}{digits[:point]}.{digits[point:]}"


def _checks_of(  # noqa: PLR0913, PLR0917 - the closure of Rust, with what it closes over
    sheet: SheetInfo, entry: object, name: str, letter: str, range_: str, last: int, names: list[str],
    left: list[tuple[str, str]],
) -> None:  # fmt: skip
    check = at(entry, "check")
    if obj(check) is None:
        return
    cell = f"{letter}2"

    def base(kind: str) -> list[tuple[str, str]]:
        required = "0" if at(check, "required") is True else "1"
        return [("type", kind), ("allowBlank", required), ("showErrorMessage", "1"), ("sqref", range_)]

    among = at(check, "among")
    if _is_list(among):
        listed = [v if isinstance(v, str) else _marks.shown(v) for v in array(among)]
        sheet.validations.append(Validation(attrs=tuple(base("list")), formula1=f'"{",".join(listed)}"'))
    lo, hi = _bound(at(check, "min")), _bound(at(check, "max"))
    if lo is not None or hi is not None:
        kind = "date" if isinstance(at(check, "min"), str) or isinstance(at(check, "max"), str) else "decimal"
        attrs = base(kind)
        if lo is not None and hi is not None:
            op, f1, f2 = "between", lo, hi
        elif lo is not None:
            op, f1, f2 = "greaterThanOrEqual", lo, None
        else:
            op, f1, f2 = "lessThanOrEqual", hi or "", None
        attrs.insert(1, ("operator", op))
        sheet.validations.append(Validation(attrs=tuple(attrs), formula1=f1, formula2=f2))
    custom: list[str] = []
    if at(check, "unique") is True:
        custom.append(f"COUNTIF(${letter}$2:${letter}${last},{cell})=1")
    w = _str(at(check, "when"))
    if w is not None:
        f = _of_row(w, names, absolute=False)
        if f is not None:
            custom.append(f)
        else:
            left.append((name, f"the check {w} names what is no column of the table"))
    if custom:
        f = custom[0] if len(custom) == 1 else f"AND({','.join(custom)})"
        sheet.validations.append(Validation(attrs=tuple(base("custom")), formula1=f))


def built(b: Backend, dir_: Path, which: Which) -> tuple[Book, Values]:
    """The file as a workbook (see `workbook`)."""
    files = _store.noted_files(b, dir_)
    one = which.name if which.kind == "one" else None
    view = which.rows if which.kind == "one" else None
    if one is not None:
        chosen = [(p, n) for p, n in files if at(n, "region") == one]
    else:
        chosen = [(p, n) for p, n in files if which.kind != "derived" or obj(at(n, "derived")) is not None]
    # The tables by their names, those made from others after them.
    chosen.sort(key=lambda f: (obj(at(f[1], "derived")) is not None, _str(at(f[1], "region")) or ""))
    if one is not None and not chosen:
        # (Rows of their own without a file of their own: the sheets of a stack.)
        if view is None:
            raise StoreError(_said.said("no_table", [one], f"no table named {debug(one)}"))
        chosen.append((Path(), {"region": one, "kind": "table", "columns": []}))
    wb = Book()
    # (table, its sheet, the formulas to write there: column, formula)
    formulas: list[tuple[str, int, list[tuple[str, str]]]] = []
    values: Values = []
    for path, note in chosen:
        name = _str(at(note, "region")) or ""
        frame = view if view is not None else _store.read_parquet(b, path)
        s = len(wb.sheets)
        wb.sheets.append(SheetInfo(name=_sheet_name(name, wb.sheets)))
        if at(note, "kind") == "cells":
            # Single values: a row of name and value each.
            wide = _store.wide(frame) if is_long(frame) else frame
            for r, c in enumerate(wide.iter_columns()):
                wb.cells.push(s, r, 0, KIND_TEXT, 0.0, c.name, None, 0)
                _put_column(wb, s, 1, r, c, _format_of(note, c.name), (None, False))
        else:
            for k, c in enumerate(frame.iter_columns()):
                wb.cells.push(s, 0, k, KIND_TEXT, 0.0, c.name, None, 0)
                entry = next((e for e in array(at(note, "columns")) if at(e, "name") == c.name), None)
                look = (_str(at(entry, "align")), at(entry, "wrap") is True)
                _put_column(wb, s, k, 1, c, _format_of(note, c.name), look)
            names = frame.columns
            id_ = sum(len(x.tables) for x in wb.sheets) + 1
            banded = at(at(note, "style"), "banded") is not False
            wb.sheets[s].tables.append(_table_xml(id_, table_name(name), names, frame.height, stripes=banded))
            wb.sheets[s].freeze = (1, 0)
            # The rules, checks and words of the columns, as Excel has them.
            values.extend((name, c, why) for c, why in _looks(wb.sheets[s], note, names, frame.height))
        own: list[tuple[str, str]] = []
        for entry in array(at(note, "columns")):
            column = _str(at(entry, "name"))
            if column is None:
                continue
            # An expression of Polars goes in as the formula of Excel that says the same.
            expr = _str(at(entry, "expr"))
            translated: str | None = None
            if expr is not None:
                try:
                    translated = _pl_excel.formula(expr, table_name(name)).lstrip("=")
                except StoreError:
                    translated = None
            logic = next(
                (x for x in (_str(at(entry, "logic")), _str(at(entry, "formula")), translated) if x is not None), None
            )
            if logic is None and expr is None:
                continue
            why = _values_only(note, entry, view=view is not None)
            if why is not None:
                values.append((name, column, why))
            elif logic is not None:  # pragma: no branch - an expression with no formula is a value (above)
                try:
                    own.append((column, _measures.in_formula(note, table_name(name), logic)))
                except StoreError as e:
                    values.append((name, column, str(e)))
        # A PivotTable of a table in the file: its values as formulas over that table.
        spec = obj(at(note, "derived"))
        if spec is not None and view is None:
            _pivot_formulas(spec, chosen, name, own, values)
        formulas.append((name, s, own))
    # The formulas, where the workbook can have them: written as `run` writes them.
    found = regions(wb)
    for name, s, own in formulas:
        region = next(
            (r for r in found if r.area.sheet == s and (r.kind == "cells" or r.name == table_name(name))), None
        )
        for column, logic in own:
            if region is None:
                values.append((name, column, "the sheet is not read back as this table"))
                continue
            try:
                _store.set_logic(wb, found, region, column, logic)
            except (StoreError, ValueError) as e:
                values.append((name, column, str(e)))
    return wb, values


def _pivot_formulas(
    spec: dict[str, object], chosen: list[tuple[Path, object]], name: str, own: list[tuple[str, str]], values: Values
) -> None:
    steps = _query.steps_of(spec)
    source = _str(at(steps[0] if steps else None, "table")) or ""
    of = next((n for _, n in chosen if at(n, "region") == source), None)
    if of is None:
        values.append((name, "*", f"a table made from others: made from {source}, which is not in the file"))
        return
    try:
        each = _pivot_excel.formulas(steps, of, table_name(source))
    except StoreError as why:
        values.append((name, "*", f"a table made from others: {why}"))
        return
    for column, formula in each:
        if isinstance(formula, str):
            own.append((column, formula))
        else:
            values.append((name, column, str(formula)))


# --- what a workbook's sheet says of a table, as its note --------------------------------------


def _place(a1: str) -> tuple[int | None, int] | None:
    """A cell or column of A1 (`C3`, `$C$3`, `C`) as (row, column), 0-based; no row where only a column is written."""
    t = a1.replace("$", "")
    n = 0
    while n < len(t) and t[n].isascii() and t[n].isalpha():
        n += 1
    letters, digits = t[:n].upper(), t[n:]
    col = 0
    for ch in letters:
        col = col * 26 + (ord(ch) - ord("A") + 1)
        if col > 0xFFFF_FFFF:
            return None
    if col == 0:
        return None
    if not digits:
        return None, col - 1
    if not digits.isascii() or not (digits.isdigit() or (digits[0] == "+" and digits[1:].isdigit())):
        return None
    row = int(digits)
    if row == 0 or row > 0xFFFF_FFFF:
        return None
    return row - 1, col - 1


def _covers(sqref: str, col: int, first: int, last: int) -> bool:
    """Whether the ranges of `sqref` are the column `col` from at most row `first` to at least row `last`."""
    parts = sqref.split()
    if not parts:
        return False
    for r in parts:
        a, _, z = r.partition(":")
        z = z if _ else a
        pa, pz = _place(a), _place(z)
        if pa is None or pz is None:
            return False
        (r0, c0), (r1, c1) = pa, pz
        if not (c0 == col and c1 == col and (r0 is None or r0 <= first) and (r1 is None or r1 >= last)):
            return False
    return True


def _colour_of(rgb: str) -> str:
    return "#" + rgb[max(len(rgb) - 6, 0) :].lower()


def _colours(xml: str) -> list[str]:
    """The colours written in XML (`rgb="FF9ECAE1"`), in order."""
    return [_colour_of(p.split('"')[0]) for p in xml.split('rgb="')[1:]]


def _painted(rule: dict[str, object], dxf: str | None) -> None:
    """A differential format as the note writes it: fill, colour of the text, bold."""
    if dxf is None:
        return
    parts = dxf.split("<font>")
    if len(parts) > 1:
        font = parts[1].split("</font>")[0]
        if "<b/>" in font or '<b val="1"' in font:
            rule["bold"] = True
        c = _colours(font)
        if c:
            rule["color"] = c[0]
    parts = dxf.split("<fill>")
    if len(parts) > 1:
        c = _colours(parts[1].split("</fill>")[0])
        if c:
            rule["fill"] = c[0]


def _with_names(formula: str, columns: list[tuple[int, str]], first: int) -> str | None:
    """A formula of a rule over a column whose first cell is in row `first`, with the cells of that row as names.

    (`[@menge]`). None where it reads other cells.
    """
    try:
        e = parse(formula.strip().lstrip("="))
    except FormulaError:
        return None
    ok = [True]

    def one(x: Fx) -> Fx | None:
        if isinstance(x, Ref) and x.prefix is None and x.ref_kind == RefKind.CELL:
            p = _place(x.text)
            named = None
            if p is not None and p[0] == first:
                n = next((n for k, n in columns if k == p[1]), None)
                named = None if n is None else Structured(table=None, spec=f"[@{n}]")
            if named is None:
                ok[0] = False
            return named
        if isinstance(x, Ref | Name | Structured):
            ok[0] = False
        return None

    out = rebuilt(e, one)
    return f"={to_text(out)}" if ok[0] else None


def _formula_text(inner: str) -> str | None:
    parts = inner.split("<formula>")
    if len(parts) < 2:
        return None
    f = parts[1].split("</formula>")[0]
    return (
        f.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&apos;", "'").replace("&amp;", "&")
    )


_OPERATORS = {"greaterThan": ">", "lessThan": "<", "equal": "=", "notEqual": "<>", "greaterThanOrEqual": ">=",
              "lessThanOrEqual": "<="}  # fmt: skip


def _rule_of(r: CondRule, names: list[tuple[int, str]], first: int, name: str) -> dict[str, object] | None:
    def attr(k: str) -> str | None:
        return next((v for a, v in r.attrs if a == k), None)

    formula = _formula_text(r.inner)
    kind = attr("type")
    rule: dict[str, object]
    if kind == "dataBar":
        c = _colours(r.inner)
        rule = {"kind": "bar", "fill": c[0] if c else "#9ecae1"}
    elif kind == "colorScale":
        rule = {"kind": "scale", "colors": list[object](_colours(r.inner))}
    elif kind == "duplicateValues":
        rule = {"kind": "duplicate"}
    elif kind == "top10":
        rank = attr("rank")
        n = int(rank) if rank is not None and rank.isascii() and rank.isdigit() and int(rank) < 2**64 else 10
        rule = {"kind": "top", "n": n, "bottom": attr("bottom") == "1"}
    elif kind == "expression":
        f = None if formula is None else _with_names(formula, names, first)
        if f is None:
            return None
        rule = {"kind": "when", "when": f}
    elif kind == "cellIs":
        op = _OPERATORS.get(attr("operator") or "")
        if op is None:
            return None
        f = None if formula is None else _with_names(formula, names, first)
        if f is None:
            return None
        rule = {"kind": "when", "when": f"=[@{name}]{op}{f.lstrip('=')}"}
    else:
        return None
    _painted(rule, r.dxf)
    return rule


def taken_looks(wb: Book, note: object) -> tuple[dict[str, tuple[list[object], object]], int]:
    """What a workbook's sheet says of the columns of a table of it, as the note writes it once the data goes on alone.

    The conditional formatting and the data validation that lie on a whole column of the table
    become its `rules` and `check`. By column name; and how many rules and checks of the sheet stay
    behind (they lie on other cells).
    """
    out: dict[str, tuple[list[object], object]] = {}
    sheet_name = _str(at(note, "sheet"))
    sheet = None if sheet_name is None else next((s for s in wb.sheets if s.name == sheet_name), None)
    if sheet is None:
        return out, 0
    ref = _str(at(note, "ref"))
    if ref is None or ":" not in ref:
        return out, 0
    a, z = ref.split(":", 1)
    head, end = _place(a), _place(z)
    if head is None or end is None or head[0] is None or end[0] is None:
        return out, 0
    first, last_row = head[0] + 1, end[0]
    names = [(head[1] + k, n) for k, n in ((k, _str(at(c, "name"))) for k, c in enumerate(array(at(note, "columns"))))
             if n is not None]  # fmt: skip
    taken = 0
    for col, name in names:
        rules: list[object] = []
        for cf in sheet.cond_formats:
            if not _covers(cf.sqref, col, first, last_row):
                continue
            for r in cf.rules:
                rule = _rule_of(r, names, first, name)
                if rule is None:
                    continue
                try:
                    _marks.valid([rule])
                except StoreError:
                    continue
                rules.append(rule)
                taken += 1
        check: dict[str, object] = {}
        for v in sheet.validations:
            if _validation(v, col, first, last_row, names, check):
                taken += 1
        if rules or check:
            out[name] = (rules, check or None)
    every = sum(len(c.rules) for c in sheet.cond_formats) + len(sheet.validations)
    return out, max(every - taken, 0)


def _days_text(days: int) -> str:
    y, m, d = civil(days)
    return f"{y:04}-{m:02}-{d:02}"


def _validation(  # noqa: PLR0913, PLR0917 - the loop body of Rust, with what it uses
    v: Validation, col: int, first: int, last_row: int, names: list[tuple[int, str]], check: dict[str, object]
) -> bool:
    """Take a data validation into `check` where it lies on the column; whether it was taken."""

    def attr(k: str) -> str | None:
        return next((x for a, x in v.attrs if a == k), None)

    sqref = attr("sqref")
    if sqref is None or not _covers(sqref, col, first, last_row):
        return False
    if attr("allowBlank") == "0":
        check["required"] = True

    def number(f: str | None, *, date: bool) -> object:
        x = _rust_f64(f.strip()) if f is not None else None
        if x is None:
            return None
        if date:
            return _days_text((int(x) if math.isfinite(x) else 0) - 25_569)
        return x

    kind = attr("type")
    if kind == "list":
        f = v.formula1
        if f is not None and len(f) >= 2 and f.startswith('"') and f.endswith('"'):
            check["among"] = [x.strip() for x in f[1:-1].split(",")]
    elif kind in ("decimal", "whole", "date"):
        date = kind == "date"
        lo, hi = number(v.formula1, date=date), number(v.formula2, date=date)
        op = attr("operator") or "between"
        if op == "between":
            if lo is not None:
                check["min"] = lo
            if hi is not None:
                check["max"] = hi
        elif op in ("greaterThanOrEqual", "greaterThan"):
            if lo is not None:
                check["min"] = lo
        elif op in ("lessThanOrEqual", "lessThan"):
            if lo is not None:
                check["max"] = lo
        else:
            return False
    elif kind == "custom":
        f = None if v.formula1 is None else _with_names(v.formula1, names, first)
        if f is None:
            return False
        check["when"] = f
    else:
        return False
    return True


_F64 = r"[+-]?(?:inf|infinity|nan|(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)"


def _is_list(v: object) -> bool:
    return isinstance(v, list)


def _rust_f64(text: str) -> float | None:
    """Rust's `str::parse::<f64>`."""
    if re.fullmatch(_F64, text, re.IGNORECASE) is None:
        return None
    return float(text)
