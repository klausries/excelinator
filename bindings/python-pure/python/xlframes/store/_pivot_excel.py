# SPDX-License-Identifier: MIT OR Apache-2.0
"""A table made from others (an analysis, a PivotTable) as formulas of Excel (`xl_engine::pivot_excel`).

The rows stay what the store made (the values of the groups, in their order); each value of a
group is a formula over the source's columns with the group's values as conditions, as one would
write it in Excel: `SUMIFS(T[betrag],T[region],[@region])`, `AVERAGEIFS`, `MINIFS`, `MAXIFS`,
`COUNTIFS(T[region],[@region])`; a measure of a calculation of the row as
`SUMPRODUCT((T[region]=[@region])*(T[menge]*T[preis]))`; without groups the functions of the
whole columns (`SUM(T[betrag])`, `ROWS(T)`). A table made otherwise keeps its values.
"""

from __future__ import annotations

from collections.abc import Callable

from xlframes.model._rust import eq_ascii
from xlframes.regions._text import debug, is_alphanumeric

from . import _marks, _measures
from ._query import array, at, obj
from ._said import StoreError

__all__ = ["Formulas", "formulas"]

#: Each value of a group: its column, and its formula or why it stays a value.
Formulas = list[tuple[str, str | StoreError]]


def _own(c: str) -> str:
    """A column of the own row (`[@region]`, `[@[mit Leerzeichen]]`)."""
    return f"[@{c}]" if all(is_alphanumeric(x) or x == "_" for x in c) else f"[@[{c}]]"


def formulas(steps: list[object], note: object, table: str) -> Formulas:
    """The formulas of the values of the analysis made by `steps` from the table `table`.

    (as the file names it, with `note` its note): (column, formula or why it stays a value).
    Raises `StoreError`: why the whole table stays values.
    """
    if not steps or at(steps[0], "op") != "source":
        raise StoreError("it does not start from a table")
    group = steps[1] if len(steps) > 1 else None
    if group is None or at(group, "op") != "group":
        raise StoreError("made in other steps than a PivotTable of its source")
    for s in steps[2:]:
        if at(s, "op") not in ("sort", "head"):
            raise StoreError(f"a step {_marks.shown(at(s, 'op'))} after its groups")
    every = obj(at(group, "every"))
    if every:
        raise StoreError("grouped by month or year")
    columns = [n for n in (at(c, "name") for c in array(at(note, "columns"))) if isinstance(n, str)]

    def column(c: str) -> str:
        name = next((x for x in columns if eq_ascii(x, c)), None)
        if name is None:
            raise StoreError(f"{c} is no column of {table}")
        if any(x in name for x in "[]#'"):
            raise StoreError(f"the column {debug(name)} has a sign Excel's references do not take")
        return f"{table}[{name}]"

    by = [k for k in array(at(group, "by")) if isinstance(k, str)]
    conditions: list[str] = []
    mask: list[str] = []
    for k in by:
        c = column(k)
        conditions.append(f"{c},{_own(k)}")
        mask.append(f"({c}={_own(k)})")
    joined, product = ",".join(conditions), "*".join(mask)
    grouped = bool(by)

    def of_column(how: str, c: str) -> str:
        """A function of a column, with the conditions of the group."""
        ref = column(c)
        if grouped:
            made = {
                "sum": f"SUMIFS({ref},{joined})", "mean": f"AVERAGEIFS({ref},{joined})",
                "min": f"MINIFS({ref},{joined})", "max": f"MAXIFS({ref},{joined})",
                "count": f'COUNTIFS({joined},{ref},"<>")',
            }.get(how)  # fmt: skip
        else:
            made = {"sum": f"SUM({ref})", "mean": f"AVERAGE({ref})", "min": f"MIN({ref})", "max": f"MAX({ref})",
                    "count": f"COUNTA({ref})"}.get(how)  # fmt: skip
        if made is None:
            raise StoreError(f"{how} has no formula in Excel here")
        return made

    rows = f"COUNTIFS({joined})" if grouped else f"ROWS({table})"
    out: Formulas = []
    for v in array(at(group, "values")):
        name = next((x for x in (at(v, "name"), at(v, "measure"), at(v, "column")) if isinstance(x, str)), "")
        try:
            formula = _value(v, note, table, column, of_column, rows, product, grouped=grouped)
        except StoreError as why:
            out.append((name, why))
            continue
        out.append((name, formula))
    return out


def _value(  # noqa: PLR0913, PLR0917 - the closures of Rust, with what they close over
    v: object,
    note: object,
    table: str,
    column: Callable[[str], str],
    of_column: Callable[[str, str], str],
    rows: str,
    mask: str,
    *,
    grouped: bool,
) -> str:
    m = at(v, "measure")
    if isinstance(m, str):
        found = next((x for x in array(at(note, "measures")) if at(x, "name") == m), None)
        if found is None:
            raise StoreError(f"{table} has no measure {debug(m)}")
        f = at(found, "formula")
        shape = _measures.shape(f if isinstance(f, str) else "", column)
        if shape.column:
            return of_column(shape.how, shape.what)
        body = shape.what
        if shape.how == "sum":
            return f"SUMPRODUCT({mask}*({body}))" if grouped else f"SUMPRODUCT({body})"
        if shape.how == "mean":
            return f"SUMPRODUCT({mask}*({body}))/{rows}" if grouped else f"SUMPRODUCT({body})/{rows}"
        raise StoreError(f"{shape.how} of a calculation has no formula in Excel")
    if isinstance(at(v, "expr"), str):
        raise StoreError("an expression of Polars")
    how = at(v, "how")
    how = how if isinstance(how, str) else "sum"
    c = at(v, "column")
    if how == "count" and (not isinstance(c, str) or grouped):
        return rows
    if isinstance(c, str):
        return of_column(how, c)
    raise StoreError(f"{how} without a column")
