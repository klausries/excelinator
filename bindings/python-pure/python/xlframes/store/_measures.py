# SPDX-License-Identifier: MIT OR Apache-2.0
"""Measures of a table (Power Pivot's »Measures«, Excel's »Kennzahlen«), `xl_engine::measures`.

A value of all its rows, named, written once and used everywhere. In the note: `measures`
(`{"name": "Umsatz", "formula": "=SUMME(menge*preis)", "format": "#,##0.00"}`).

A measure is a function of a column or of a calculation of the row: `SUM`/`SUMME`,
`AVERAGE`/`MITTELWERT`, `MIN`, `MAX`, `COUNT`/`ANZAHL`, `MEDIAN`, of names of columns with
numbers and `+ - * /`; or a Polars expression that gives one value. It is worked out in a
group of a query for each group (`{"measure": "Umsatz"}`), for the table, and in a formula
of the table by its name (`=betrag/Umsatz`) as the formula over the whole columns that Excel
has too (`SUMPRODUCT(T[menge]*T[preis])`).
"""

from __future__ import annotations

import itertools
import time
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

from xlframes.formula import (
    Call,
    Expr,
    FormulaError,
    Name,
    Ref,
    RefKind,
    Structured,
    parse,
    rebuilt,
    to_text,
    unspaced,
    walk,
)  # fmt: skip
from xlframes.model._rust import eq_ascii
from xlframes.regions._text import debug, is_alphanumeric

from . import _backend, _store, _tables, _view
from ._json import dumps
from ._said import StoreError

__all__ = ["Shape", "excel", "in_formula", "polars", "resolved", "set_", "shape", "values"]

#: The noted files of a folder: path and note (as `_tables.Files`).
Files = list[tuple[Path, dict[str, object]]]
#: A note of a table (as `_tables.Note`).
Note = dict[str, object]


_FUNCTIONS = ("SUM", "AVERAGE", "MIN", "MAX", "COUNT", "MEDIAN")
_METHODS = {"SUM": "sum", "AVERAGE": "mean", "MIN": "min", "MAX": "max", "COUNT": "count", "MEDIAN": "median"}


def function(name: str) -> str | None:
    """The function of a measure in English, from either language."""
    up = name.upper()
    english = next((en for en, de in _tables.GERMAN if eq_ascii(de, up)), up)
    return english if english in _FUNCTIONS else None


def inner(e: Expr, name: Callable[[str], str]) -> str:
    """The calculation of the row inside a measure, with `name` writing a column (raising `StoreError`)."""
    whole = to_text(e)
    failed: str | None = None

    def one(x: Expr) -> Expr | None:
        nonlocal failed
        written: str | None = None
        if (isinstance(x, Name) and x.prefix is None) or (
            isinstance(x, Ref) and x.prefix is None and x.ref_kind is RefKind.CELL
        ):
            written = x.text
        elif isinstance(x, Structured):
            written = x.spec.lstrip("[").rstrip("]").lstrip("@").lstrip("[")
        elif isinstance(x, Call):
            failed = f"{whole}: a measure is one function of columns (SUMME, MITTELWERT, MIN, MAX, ANZAHL, MEDIAN)"
            return None
        if written is None:
            return None
        try:
            return Name(prefix=None, text=name(written))
        except StoreError as why:
            failed = str(why)
            return None

    out = rebuilt(e, one)
    if failed is not None:
        raise StoreError(failed)
    return to_text(out)


def _debug_error(e: FormulaError) -> str:
    """A parse error as Rust's `{:?}` writes it."""
    return f"ParseError {{ pos: {e.pos}, message: {debug(e.message)} }}"


def parts(formula: str) -> tuple[str, Expr]:
    """The parts of a measure written as Excel writes it: its function and what it takes."""
    try:
        e = parse(formula.strip().lstrip("="))
    except FormulaError as why:
        raise StoreError(f"{formula}: {_debug_error(why)}") from why
    u = unspaced(e)
    if isinstance(u, Call) and len(u.args) == 1:
        f = function(u.name)
        if f is None:
            raise StoreError(
                f"{u.name} is no function of a measure; there are SUMME, MITTELWERT, MIN, MAX, ANZAHL, MEDIAN"
            )
        return f, unspaced(u.args[0])
    raise StoreError(f"{formula}: a measure is a function of columns, as =SUMME(menge*preis)")


def _column(columns: list[str], n: str) -> str | None:
    return next((c for c in columns if eq_ascii(c, n)), None)


def polars(formula: str, columns: list[str]) -> str:
    """A measure as the expression of Polars that gives its value of some rows."""
    f = formula.strip()
    if f.startswith(("pl.", "(pl.")):
        return f
    func, arg = parts(f)

    def col(n: str) -> str:
        c = _column(columns, n)
        if c is None:
            raise StoreError(f"{n} is no column of the table")
        return f"pl.col({dumps(c)})"

    body = inner(arg, col).replace("^", "**")
    return f"({body}).{_METHODS[func]}()"


def _single(arg: Expr) -> bool:
    return isinstance(arg, Name | Structured | Ref)


def excel(formula: str, table: str, columns: list[str]) -> str:
    """A measure as the formula of Excel over the whole columns of `table`."""
    func, arg = parts(formula)

    def col(n: str) -> str:
        c = _column(columns, n)
        if c is None:
            raise StoreError(f"{n} is no column of the table")
        return f"{table}[{c}]"

    body = inner(arg, col)
    single = _single(arg)
    if func == "SUM":
        return f"SUMPRODUCT({body})"
    if func in ("AVERAGE", "MIN", "MAX", "COUNT") and single:
        return f"{func}({body})"
    if func == "AVERAGE":
        return f"SUMPRODUCT({body})/ROWS({table})"
    raise StoreError(
        f"{func} of a calculation has no formula in Excel: in formulas only SUMME of a calculation, and the others of "
        "a column"
    )


@dataclass(frozen=True)
class Shape:
    """What a measure is, for a formula of Excel: a function of a column (`column`), or of a calculation of the row."""

    #: `sum`, `mean`, `min`, `max`, `count` or `median`.
    how: str
    #: The column, or the calculation written with the columns as `column` wrote them.
    what: str
    #: Whether it is of one column (`Shape::Column`), else of a calculation (`Shape::Calculation`).
    column: bool


def shape(formula: str, column: Callable[[str], str]) -> Shape:
    """The shape of a measure; `StoreError` for one written in Polars."""
    f = formula.strip()
    if f.startswith(("pl.", "(pl.")):
        raise StoreError("a measure written in Polars has no formula in Excel")
    func, arg = parts(f)
    how = _METHODS[func]
    if _single(arg):
        return Shape(how, inner(arg, lambda n: n), column=True)
    return Shape(how, inner(arg, column), column=False)


def columns_of(note: object) -> list[str]:
    """The names of the columns of a note."""
    return [
        n
        for n in (_tables.text(_tables.key(c, "name")) for c in _tables.each(_tables.key(note, "columns")))
        if n is not None
    ]


def _name_ok(name: str) -> bool:
    return bool(name.strip()) and all(is_alphanumeric(c) or c == "_" for c in name)


def set_(  # noqa: PLR0913, PLR0917 - as the Rust function (`set`, a builtin's name in Python)
    b: _backend.Backend, dir_: Path, table: str, name: str, formula: str | None, fmt: str | None
) -> None:
    """Set the measure `name` of `table` (`formula` None: take it away). Its name is no column's; it gives a value."""
    files = _tables.noted_files(b, dir_)
    k = next((k for k, (_, n) in enumerate(files) if n.get("region") == table), None)
    if k is None:
        raise StoreError(f"no table named {debug(table)}")
    every = [m for m in _tables.each(files[k][1].get("measures")) if _tables.key(m, "name") != name]
    f = None if formula is None else formula.strip()
    if f:
        columns = columns_of(files[k][1])
        if any(eq_ascii(c, name) for c in columns):
            raise StoreError(f"{table} has a column {debug(name)}: a measure is named otherwise")
        if not _name_ok(name):
            raise StoreError(f"{debug(name)}: a measure is named as a formula can write it (letters, digits, _)")
        polars(f, columns)
        before = _tables.clone_note(files[k][1])
        every.append({"name": name, "formula": f, "format": fmt})
        files[k][1]["measures"] = every
        frame = _store.read_parquet(b, files[k][0])
        _store.write_parquet(b, files[k][0], frame, files[k][1])
        # It must give a value: what does not leaves the note as it was.
        try:
            values(b, dir_, table)
        except StoreError as why:
            _store.write_parquet(b, files[k][0], frame, before)
            first = next(iter(str(why).splitlines()), "")
            raise StoreError(f"the measure {name} gives no value: {first}") from why
        again(b, dir_, table, name)
    else:
        files[k][1]["measures"] = every
        _store.write_parquet(b, files[k][0], _store.read_parquet(b, files[k][0]), files[k][1])


def _names_measure(formula: str, name: str) -> bool:
    try:
        e = parse(formula.lstrip("="))
    except FormulaError:
        return False
    return any(isinstance(x, Name) and x.prefix is None and eq_ascii(x.text, name) for x in walk(e))


def again(b: _backend.Backend, dir_: Path, table: str, name: str) -> None:
    """The formulas of `table` that name the measure `name`, translated anew."""
    files = _tables.noted_files(b, dir_)
    note = next((n for _, n in files if n.get("region") == table), None)
    if note is None:  # pragma: no cover - the table was found just before
        return
    naming: list[tuple[str, str]] = []
    for c in _tables.each(note.get("columns")):
        column, formula = (
            _tables.text(_tables.key(c, "name")),
            _tables.either(_tables.key(c, "formula"), _tables.key(c, "logic")),
        )
        if column is not None and formula is not None and _names_measure(formula, name):
            naming.append((column, formula))
    for column, formula in naming:
        _tables.set_formula(b, dir_, table, column, formula)


_SCRATCH = itertools.count()


def values(b: _backend.Backend, dir_: Path, table: str) -> list[tuple[str, object, object]]:
    """The values of the measures of `table`, of all its rows: (name, value, format)."""
    files = _tables.noted_files(b, dir_)
    found = next(((p, n) for p, n in files if n.get("region") == table), None)
    if found is None:
        raise StoreError(f"no table named {debug(table)}")
    path, note = found
    measures = list(_tables.each(note.get("measures")))
    if not measures:
        return []
    columns = columns_of(note)
    exprs: list[object] = [
        {"name": _tables.key(m, "name"), "expr": polars(_tables.text(_tables.key(m, "formula")) or "", columns)}
        for m in measures
    ]
    spec: dict[str, object] = {"steps": [{"op": "source", "table": table}, {"op": "group", "by": [], "values": exprs}]}
    # (Worked out into a file of its own beside the tables, read, and taken away.)
    scratch = dir_ / ".undo"
    try:
        scratch.mkdir(parents=True, exist_ok=True)
    except OSError as e:
        raise StoreError(f"cannot make {scratch}: {e}") from e
    out = scratch / f"measures-{time.time_ns()}-{next(_SCRATCH)}.parquet"
    blank: dict[str, object] = {"region": "measures", "kind": "derived", "columns": [], "plans": []}
    try:
        b.derive(dumps(spec), [(table, path)], out, dumps(blank))
        frame = _store.read_parquet(b, out)
    finally:
        out.unlink(missing_ok=True)
    rows = _tables.arr(_view.rows_json(frame, 0, 1)) or []
    first = _tables.obj(rows[0]) if rows else None
    return [
        (
            _tables.text(_tables.key(m, "name")) or "",
            (first or {}).get(_tables.text(_tables.key(m, "name")) or ""),
            _tables.key(m, "format"),
        )
        for m in measures
    ]


def resolved(files: Files, steps: list[object]) -> list[object]:
    """The steps of a query with each value `{"measure": name}` of a group written as the measure's expression."""
    source = (_tables.text(_tables.key(steps[0], "table")) if steps else None) or ""
    note = next((n for _, n in files if n.get("region") == source), None)
    columns = columns_of(note)
    out: list[object] = []
    for s in steps:
        if _tables.key(s, "op") != "group":
            out.append(s)
            continue
        made = _tables.obj(_tables.clone(s)) or {}
        group_values = _tables.each(_tables.slot(made, "values"))
        for i, v in enumerate(group_values):
            name = _tables.text(_tables.key(v, "measure"))
            if name is None:
                continue
            m = next((m for m in _tables.each(_tables.key(note, "measures")) if _tables.key(m, "name") == name), None)
            if m is None:
                raise StoreError(f"{debug(source)} has no measure {debug(name)}")
            group_values[i] = {
                "name": name,
                "expr": polars(_tables.text(_tables.key(m, "formula")) or "", columns),
                "measure": name,
            }
        out.append(made)
    return out


def in_formula(note: object, table: str, formula: str) -> str:
    """A formula of `table` with the names of its measures written as their formula over the whole columns."""
    measures = list(_tables.each(_tables.key(note, "measures")))
    if not measures:
        return formula
    try:
        e = parse(formula.strip().lstrip("="))
    except FormulaError:
        return formula
    columns = columns_of(note)
    failed: str | None = None

    def one(x: Expr) -> Expr | None:
        nonlocal failed
        if not isinstance(x, Name) or x.prefix is not None:
            return None
        m = next(
            (m for m in measures if (n := _tables.text(_tables.key(m, "name"))) is not None and eq_ascii(n, x.text)),
            None,
        )
        if m is None:
            return None
        try:
            f = excel(_tables.text(_tables.key(m, "formula")) or "", table, columns)
        except StoreError as why:
            failed = f"the measure {x.text}: {why}"
            return None
        try:
            return parse(f"({f})")
        except FormulaError:  # pragma: no cover - what `excel` writes parses (Rust: `.ok()`)
            return None

    out = rebuilt(e, one)
    if failed is not None:
        raise StoreError(failed)
    return to_text(out)
