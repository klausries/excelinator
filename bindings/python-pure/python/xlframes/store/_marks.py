# SPDX-License-Identifier: MIT OR Apache-2.0
r"""How the cells of a table are marked by rules (conditional formatting), kept in the note (`xl_engine::marks`).

```json
"rules": [{"kind": "bar", "fill": "#9ecae1"},
          {"kind": "scale", "colors": ["#f8696b", "#ffeb84", "#63be7b"]},
          {"kind": "when", "when": "=betrag>1000", "fill": "#fff2cc", "color": "#9c0006", "bold": true},
          {"kind": "top", "n": 3, "bottom": false, "fill": "#c6efce"},
          {"kind": "duplicate", "fill": "#ffc7ce"}]
"row_rules": [{"when": "=region=\\"Summe\\"", "bold": true, "fill": "#eeeeee"}]
```

What a later rule sets wins over an earlier one; the rules of the row come first. Only the rows
shown are marked; what a rule needs of all rows (least, greatest, the greatest n, counts) is
worked out over the column once.
"""

from __future__ import annotations

import math
import re
from collections.abc import Callable, Sequence

import polars as pl

from xlframes.regions._data import text
from xlframes.regions._find import dtype_name
from xlframes.regions._text import debug

from . import _json, _view
from ._query import array, at, obj
from ._said import StoreError

__all__ = ["between", "marks", "shown", "valid", "valid_rows"]


def _u64(v: object) -> int | None:
    """`as_u64`: a whole number from 0 written as such."""
    return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v < 2**64 else None


def _colour(r: object, key: str) -> bool:
    c = at(r, key)
    return not isinstance(c, str) or (
        len(c.encode()) == 7 and c.startswith("#") and re.fullmatch(r"[0-9A-Fa-f]{6}", c[1:]) is not None
    )


def _is_list(v: object) -> bool:
    return isinstance(v, list)


def shown(v: object) -> str:
    """A JSON value as serde_json displays it (`{}` of a `Value`)."""
    return _json.dumps(_json_value(v))


def _json_value(v: object) -> _json.JsonValue:
    o = obj(v)
    if o is not None:
        return o
    if _is_list(v):
        return array(v)
    return v if isinstance(v, str | int | float) else None


def valid(rules: object) -> None:
    """Whether rules are written as they must be (before they are kept); raises `StoreError` if not."""
    if rules is None:
        return
    if not _is_list(rules):
        raise StoreError('rules are a list: [{"kind": "bar"}, …]')
    for r in array(rules):
        if not (_colour(r, "fill") and _colour(r, "color")):
            raise StoreError(f"a colour is written #rrggbb: {shown(r)}")
        kind = at(r, "kind")
        colors = at(r, "colors")
        when = at(r, "when")
        n = _u64(at(r, "n"))
        if kind in ("bar", "duplicate"):
            continue
        if kind == "scale":
            if _is_list(colors) and 2 <= len(array(colors)) <= 3:
                continue
            raise StoreError("a colour scale has two or three colours")
        if kind == "when":
            if isinstance(when, str) and when.strip():
                continue
            raise StoreError("a rule `when` has a formula of the row")
        if kind == "top":
            if n is not None and n > 0:
                continue
            raise StoreError("a rule `top` says how many: n")
        name = debug(kind) if isinstance(kind, str) else "nothing"
        raise StoreError(f"{name} is no kind of rule; there are bar, scale, when, top, duplicate")


def valid_rows(rules: object) -> None:
    """Whether the rules of rows are written as they must be; raises `StoreError` if not."""
    if rules is None:
        return
    if not _is_list(rules):
        raise StoreError('rules of rows are a list: [{"when": "=…", "bold": true}]')
    for r in array(rules):
        when = at(r, "when")
        if not (isinstance(when, str) and when.strip()):
            raise StoreError("a rule of rows has a formula of the row: when")
    valid([{**o, "kind": "when"} if (o := obj(r)) is not None else r for r in array(rules)])


def _rgb(hex_: str) -> tuple[float, float, float] | None:
    h = hex_.lstrip("#")
    if re.fullmatch(r"\+?[0-9A-Fa-f]+", h) is None:
        return None
    v = int(h, 16)
    if v >= 2**32:
        return None
    return float((v >> 16) & 255), float((v >> 8) & 255), float(v & 255)


def _round(x: float) -> float:
    """Rust's `f64::round`: halves away from zero (NaN stays NaN)."""
    return x if math.isnan(x) else math.copysign(math.floor(abs(x) + 0.5), x)


def between(colors: Sequence[str], t: float) -> str | None:
    """The colour at `t` (0 to 1) between colours spread evenly."""
    points: list[tuple[float, float, float]] = []
    for c in colors:
        p = _rgb(c)
        if p is None:
            return None
        points.append(p)
    n = len(points) - 1
    if n < 0:
        return None
    at = min(max(t, 0.0), 1.0) * n
    k = min(0 if math.isnan(at) else math.floor(at), max(n - 1, 0))  # (Rust casts NaN to 0)
    a = points[k]
    b = points[k + 1] if k + 1 < len(points) else a
    f = at - k

    def mix(x: float, y: float) -> int:
        v = _round(x + (y - x) * f)
        return 0 if math.isnan(v) else int(min(max(v, 0.0), 255.0))

    return f"#{mix(a[0], b[0]):02x}{mix(a[1], b[1]):02x}{mix(a[2], b[2]):02x}"


def _truth(data: pl.Series, k: int) -> bool:
    if dtype_name(data) == "Boolean":
        v = data[k] if k < len(data) else None
        return bool(v)
    numbers = _view.numbers(data)
    x = numbers[k] if k < len(numbers) else None
    return x is not None and x != 0.0


def _paint(mark: dict[str, object], rule: object) -> None:
    for key in ("fill", "color", "bold"):
        v = at(rule, key)
        if v is not None:
            mark[key] = v


def marks(
    frame: pl.DataFrame, note: object, page: Sequence[int], when: Callable[[str], pl.Series]
) -> dict[str, object]:
    """The marks of the cells of the rows `page` of a table (`frame`, its `note`).

    `{"<row>": {"<column>": {"fill", "color", "bold", "bar"}}}`. `when` gives the values of a
    formula over all rows of the table.
    """
    out: dict[tuple[int, str], dict[str, object]] = {}
    names = frame.columns

    def cell(row: int, column: str) -> dict[str, object]:
        return out.setdefault((row, column), {})

    for rule in array(at(note, "row_rules")):
        formula = at(rule, "when")
        if not isinstance(formula, str):
            continue
        held = when(formula)
        for k in page:
            if _truth(held, k):
                for n in names:
                    _paint(cell(k, n), rule)
    for entry in array(at(note, "columns")):
        name, rules = at(entry, "name"), at(entry, "rules")
        if not isinstance(name, str) or not _is_list(rules) or name not in names:
            continue
        column = frame.get_column(name)
        numbers = _view.numbers(column)
        present = [x for x in numbers if x is not None and math.isfinite(x)]
        least, most = (min(present), max(present)) if present else (math.inf, -math.inf)

        def place(x: float, least: float = least, most: float = most) -> float:
            return (x - least) / (most - least) if most > least else 1.0

        def number(k: int, numbers: list[float | None] = numbers) -> float | None:
            return numbers[k] if 0 <= k < len(numbers) else None

        for rule in array(rules):
            kind = at(rule, "kind")
            if kind == "bar":
                fill = at(rule, "fill")
                for k in page:
                    x = number(k)
                    if x is not None and math.isfinite(x):
                        m = cell(k, name)
                        m["bar"] = _round(place(x) * 1000.0) / 1000.0
                        if isinstance(fill, str):
                            m["fill"] = fill
            elif kind == "scale":
                colors = [c for c in array(at(rule, "colors")) if isinstance(c, str)]
                for k in page:
                    x = number(k)
                    c = between(colors, place(x)) if x is not None and math.isfinite(x) else None
                    if c is not None:
                        cell(k, name)["fill"] = c
            elif kind == "when":
                formula = at(rule, "when")
                if not isinstance(formula, str):
                    continue
                held = when(formula)
                for k in page:
                    if _truth(held, k):
                        _paint(cell(k, name), rule)
            elif kind == "top":
                asked = _u64(at(rule, "n"))
                count = 10 if asked is None else asked
                bottom = at(rule, "bottom") is True
                ordered = sorted(present, reverse=True)
                if bottom:
                    ordered.reverse()
                if not ordered:
                    continue
                edge = ordered[max(min(count, len(ordered)) - 1, 0)]
                for k in page:
                    x = number(k)
                    if x is not None and ((not bottom and x >= edge) or (bottom and x <= edge)):
                        _paint(cell(k, name), rule)
            elif kind == "duplicate":
                seen: dict[str, int] = {}
                for k in range(frame.height):
                    value = text(column, k)
                    if value is not None:
                        seen[value] = seen.get(value, 0) + 1
                for k in page:
                    value = text(column, k)
                    if value is not None and seen.get(value, 0) > 1:
                        _paint(cell(k, name), rule)
    every: dict[str, dict[str, object]] = {}
    for (row, name), mark in out.items():
        if mark:
            every.setdefault(str(row), {})[name] = mark
    return dict(every)
