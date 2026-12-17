# SPDX-License-Identifier: MIT OR Apache-2.0
"""Conditional formatting: which rules hold for a cell, and what scales, bars and icons give it.

Rules over the values of their ranges (top/bottom, above average, duplicates, colour
scales, data bars, icon sets) are computed here. Rules Excel decides by their type
(blanks, errors, periods of time) too. Rules with a formula are decided by the formula
engine; without one they stay undecided, and nothing is guessed.
"""

from __future__ import annotations

import copy
import math
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Literal

from xlframes.engine import ERROR_RESULT, calculate
from xlframes.formula import (
    Call,
    FormulaError,
    Missing,
    Name,
    Number,
    Ref,
    RefKind,
    col_name,
    parse,
    rebuilt,
    shifted,
    to_text,
    unspaced,
)
from xlframes.formula import Expr as Fx
from xlframes.model import DateSystem, parse_f64, weekday, ymd_from_serial
from xlframes.model._style import rust_display
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_ERROR, KIND_NUMBER, KIND_TEXT, Book, SheetInfo

from ._color import Colors, Spec, channel, spec_of
from ._parts import Partial, Raw, of_dxf
from ._table import parse_range
from ._tree import Node, parse_tree

__all__ = ["Hit", "Mark", "Rule", "Value", "by_type", "range_rule", "rules", "value_of"]

#: A cell's value: (kind, number, text) with the kinds of the reader.
Value = tuple[int, float, str | None]
BLANK: Value = (0, 0.0, None)


def value_of(book: Book, i: int) -> Value:
    """The value of cell `i` of a workbook."""
    c = book.cells
    return c.kind[i], c.num[i], c.text[i]


@dataclass
class Rule:
    """One rule of a sheet."""

    sheet: int
    kind: str
    sqref: str
    areas: list[tuple[int, int, int, int]]
    priority: int
    stop: bool
    attrs: list[tuple[str, str]]
    formulas: list[str]
    content: Node
    look: Partial = field(default_factory=dict[str, Raw])

    def get(self, k: str) -> str | None:
        """An attribute of the rule."""
        return next((v for a, v in self.attrs if a == k), None)

    def covers(self, row: int, col: int) -> bool:
        """Whether the cell lies in the rule's range."""
        return any(r0 <= row <= r1 and c0 <= col <= c1 for r0, c0, r1, c1 in self.areas)

    def anchor(self) -> tuple[int, int] | None:
        """The cell the rule's formulas are written for: the top left of the range's bounding box."""
        if not self.areas:
            return None
        return min(a[0] for a in self.areas), min(a[1] for a in self.areas)

    def by_formula(self) -> bool:
        """Decided by a formula (every rule type but those over a range's values)."""
        return self.kind not in ("top10", "aboveAverage", "duplicateValues", "uniqueValues", "colorScale", "dataBar",
                                 "iconSet")  # fmt: skip


def _i64(v: str | None) -> int | None:
    if v is None:
        return None
    body = v[1:] if v[:1] in "+-" and v[:1] else v
    if not body or not all("0" <= c <= "9" for c in body):
        return None
    n = int(v)
    return n if -(2**63) <= n < 2**63 else None


def rules(book: Book) -> list[list[Rule]]:
    """The rules of every sheet, highest priority (lowest number) first."""
    out: list[list[Rule]] = []
    for s, sheet in enumerate(book.sheets):
        found: list[Rule] = []
        order = 0
        for cf in sheet.cond_formats:
            areas = [a for a in (parse_range(x) for x in cf.sqref.split()) if a is not None]
            for r in cf.rules:
                order += 1
                attrs = list(r.attrs)

                def get(k: str, attrs: list[tuple[str, str]] = attrs) -> str | None:
                    return next((v for a, v in attrs if a == k), None)

                content = parse_tree(r.inner) or Node()
                priority = _i64(get("priority"))
                found.append(
                    Rule(
                        sheet=s,
                        kind=get("type") or "",
                        sqref=cf.sqref,
                        areas=areas,
                        priority=(2**63 - 1) // 2 + order if priority is None else priority,
                        stop=get("stopIfTrue") in ("1", "true"),
                        attrs=attrs,
                        formulas=[f.text.strip().lstrip("=") for f in content.all("formula")],
                        look=of_dxf(r.dxf) if r.dxf is not None else {},
                        content=content,
                    )
                )
        found.sort(key=lambda r: r.priority)
        out.append(found)
    return out


@dataclass(frozen=True)
class Hit:
    """Whether a rule holds for a cell: yes, no, or not decided and why."""

    state: Literal["yes", "no", "unknown"]
    why: str = ""


YES, NO = Hit("yes"), Hit("no")


def _yes(b: bool) -> Hit:  # noqa: FBT001 - a value, not an option
    return YES if b else NO


def by_type(rule: Rule, value: Value, now: float, *, date1904: bool) -> Hit | None:
    """A rule Excel decides by its type rather than by its formula; None for other rules."""
    kind, num, text = value
    blank = kind == 0 or (kind == KIND_TEXT and not (text or "").strip())
    error = kind == KIND_ERROR
    k = rule.kind
    if k == "containsBlanks":
        return _yes(blank)
    if k == "notContainsBlanks":
        return _yes(not blank)
    if k == "containsErrors":
        return _yes(error)
    if k == "notContainsErrors":
        return _yes(not error)
    if k != "timePeriod":
        return None
    if kind != KIND_NUMBER:
        return NO
    system = DateSystem.V1904 if date1904 else DateSystem.V1900
    day, today = math.floor(num), math.floor(now)

    def week_of(d: int) -> int | None:
        w = weekday(d, system)
        return None if w is None else d - (w - 1)

    def month_of(d: int) -> int | None:
        ymd = ymd_from_serial(d, system)
        return None if ymd is None else ymd[0] * 12 + ymd[1] - 1

    period = rule.get("timePeriod") or ""
    if period == "today":
        return _yes(day == today)
    if period == "yesterday":
        return _yes(day == today - 1)
    if period == "tomorrow":
        return _yes(day == today + 1)
    if period == "last7Days":
        return _yes(today - 6 <= day <= today)
    if period in ("thisWeek", "lastWeek", "nextWeek"):
        w, t = week_of(day), week_of(today)
        if w is None or t is None:
            return NO
        return _yes(w - t == {"lastWeek": -7, "nextWeek": 7}.get(period, 0))
    if period in ("thisMonth", "lastMonth", "nextMonth"):
        m, t = month_of(day), month_of(today)
        if m is None or t is None:
            return NO
        return _yes(m - t == {"lastMonth": -1, "nextMonth": 1}.get(period, 0))
    return None


def numbers(book: Book, rule: Rule) -> list[float]:
    """The numbers of the cells a rule covers."""
    c = book.cells
    return [
        c.num[i]
        for i in range(len(c.row))
        if c.sheet[i] == rule.sheet and c.kind[i] == KIND_NUMBER and rule.covers(c.row[i], c.col[i])
    ]


def percentile(xs: list[float], p: float) -> float:
    if not xs:
        return 0.0
    h = min(max(p, 0.0), 1.0) * (len(xs) - 1)
    lo = math.floor(h)
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (h - lo) * (xs[hi] - xs[lo])


CellNumber = Callable[[str], float | None]


class _UndecidedError(Exception):
    def __init__(self, why: str) -> None:
        super().__init__(why)
        self.why = why


def _cfvo(n: Node, xs: list[float], cell: CellNumber) -> float:
    lo, hi = (xs[0], xs[-1]) if xs else (0.0, 0.0)

    def val() -> float:
        raw = n.get("val")
        v = (raw or "").strip().lstrip("=")
        f = parse_f64(v)
        if f is None:
            f = cell(v)
        if f is None:
            raise _UndecidedError(f"cfvo value {rust_option(raw)} is neither a number nor a cell with one")
        return f

    t = n.get("type") or ""
    if t in ("min", "autoMin"):
        return lo
    if t in ("max", "autoMax"):
        return hi
    if t in ("num", "formula"):
        return val()
    if t == "percent":
        return lo + (hi - lo) * val() / 100.0
    if t == "percentile":
        return percentile(xs, val() / 100.0)
    raise _UndecidedError(f"cfvo type {t} not understood")


def rust_option(v: str | None) -> str:
    """`{:?}` of an `Option<&str>`."""
    if v is None:
        return "None"
    return 'Some("' + v.replace("\\", "\\\\").replace('"', '\\"') + '")'


@dataclass(frozen=True)
class Mark:
    """What a range rule gives a cell: a hit, a fill, a data bar or an icon."""

    kind: Literal["hit", "fill", "bar", "icon"]
    hit: Hit | None = None
    fill: Spec | None = None
    color: Spec | None = None
    fraction: float = 0.0
    icon_set: str = ""
    index: int = 0


def _hit(b: bool) -> Mark:  # noqa: FBT001 - a value, not an option
    return Mark("hit", hit=_yes(b))


_MISS = Mark("hit", hit=NO)


def _unknown(why: str) -> Mark:
    return Mark("hit", hit=Hit("unknown", why))


def _lerp(a: str, b: str, t: float) -> str:
    out: list[str] = []
    for i in range(3):
        x, y = channel(a, i), channel(b, i)
        v = x + math.trunc((y - x) * t)
        out.append(f"{min(max(int(v), 0), 255):02X}")
    return "".join(out)


def value_key(v: Value) -> str | None:
    kind, num, text = v
    if kind == KIND_NUMBER:
        return "n" + rust_display(num)
    if kind == KIND_TEXT and text:
        return "t" + text.lower()
    if kind == KIND_BOOL:
        return "b" + ("true" if num != 0.0 else "false")
    if kind == KIND_ERROR:
        return "e" + (text or "")
    return None


def range_rule(  # noqa: PLR0913
    rule: Rule, value: Value, xs: list[float], every: list[Value], *, colors: Colors, cell: CellNumber
) -> Mark:
    """A range rule for a cell's value; `xs` the sorted numbers of the rule's cells, `every` all their values."""
    kind, v, _ = value
    num = v if kind == KIND_NUMBER else None
    k = rule.kind
    try:
        if k == "top10":
            return _top10(rule, num, xs)
        if k == "aboveAverage":
            return _above_average(rule, num, xs)
        if k in ("duplicateValues", "uniqueValues"):
            key = value_key(value)
            if key is None:
                return _MISS
            count = sum(1 for x in every if value_key(x) == key)
            return _hit(count > 1 if k == "duplicateValues" else count == 1)
        if k == "colorScale":
            return _color_scale(rule, num, xs, colors, cell)
        if k == "dataBar":
            return _data_bar(rule, num, xs, cell)
        if k == "iconSet":
            return _icon_set(rule, num, xs, cell)
    except _UndecidedError as e:
        return _unknown(e.why)
    return _unknown(f"rule type {k} not understood")


def _flag(rule: Rule, k: str) -> bool:
    return rule.get(k) in ("1", "true")


def _top10(rule: Rule, num: float | None, xs: list[float]) -> Mark:
    if num is None:
        return _MISS
    r = rule.get("rank")
    rank = parse_f64(r) if r is not None else None
    rank = 10.0 if rank is None else rank
    n = len(xs)
    raw = math.floor(n * rank / 100.0) if _flag(rule, "percent") else rank
    count = min(max(_usize(float(raw)), 1), max(n, 1))
    if n == 0:
        return _MISS
    if _flag(rule, "bottom"):
        return _hit(num <= xs[count - 1])
    return _hit(num >= xs[n - count])


def _usize(f: float) -> int:
    """Rust's `as usize`: NaN 0, saturating."""
    if math.isnan(f) or f <= 0:
        return 0
    return 2**64 - 1 if f >= 2**64 else int(f)


def _above_average(rule: Rule, num: float | None, xs: list[float]) -> Mark:
    if num is None or not xs:
        return _MISS
    n = float(len(xs))
    mean = sum(xs) / n
    above = rule.get("aboveAverage") not in ("0", "false")
    equal = _flag(rule, "equalAverage")
    sd_text = rule.get("stdDev")
    sd_count = parse_f64(sd_text) if sd_text is not None else None
    sd_count = 0.0 if sd_count is None else sd_count
    bound = mean
    if sd_count != 0.0:
        # The standard deviation of the population (STDEV.P).
        sd = math.sqrt(sum((x - mean) ** 2 for x in xs) / n)
        bound = mean + sd_count * sd if above else mean - sd_count * sd
    if above:
        return _hit(num > bound or (equal and num == bound))
    return _hit(num < bound or (equal and num == bound))


def _color_scale(rule: Rule, num: float | None, xs: list[float], colors: Colors, cell: CellNumber) -> Mark:
    if num is None:
        return _MISS
    cs = rule.content.child("colorScale")
    if cs is None:
        return _unknown("colour scale without content")
    points = [_cfvo(n, xs, cell) for n in cs.all("cfvo")]
    cols: list[str | None] = []
    for c in cs.all("color"):
        s = spec_of(c)
        cols.append(None if s is None else colors.rgb(s, "000000"))
    if len(points) < 2 or len(cols) != len(points) or any(c is None for c in cols):
        return _unknown("colour scale not understood")
    rgb = [c or "" for c in cols]
    if num <= points[0]:
        out = rgb[0]
    elif num >= points[-1]:
        out = rgb[-1]
    else:
        k = next((k for k in range(1, len(points)) if num <= points[k]), len(points) - 1)
        span = points[k] - points[k - 1]
        t = 1.0 if span == 0.0 else (num - points[k - 1]) / span
        out = _lerp(rgb[k - 1], rgb[k], t)
    return Mark("fill", fill=Spec(kind="rgb", rgb=out))


def _data_bar(rule: Rule, num: float | None, xs: list[float], cell: CellNumber) -> Mark:
    if num is None:
        return _MISS
    db = rule.content.child("dataBar")
    if db is None:
        return _unknown("data bar without content")
    p = [_cfvo(n, xs, cell) for n in db.all("cfvo")]
    if len(p) != 2:
        return _unknown("data bar not understood")
    span = p[1] - p[0]
    fraction = 1.0 if span <= 0.0 else min(max((num - p[0]) / span, 0.0), 1.0)
    c = db.child("color")
    return Mark("bar", color=spec_of(c) if c is not None else None, fraction=fraction)


def _icon_set(rule: Rule, num: float | None, xs: list[float], cell: CellNumber) -> Mark:
    if num is None:
        return _MISS
    node = rule.content.child("iconSet")
    if node is None:
        return _unknown("icon set without content")
    icon_set = node.get("iconSet") or "3TrafficLights1"
    reverse = node.bool_attr("reverse") is True
    index = 0
    items = node.all("cfvo")
    for k, n in enumerate(items):
        if k == 0:
            continue
        t = _cfvo(n, xs, cell)
        gte = n.bool_attr("gte")
        if (num >= t) if gte is None or gte else (num > t):
            index = k
    if reverse:
        index = max(len(items) - 1, 0) - index
    return Mark("icon", icon_set=icon_set, index=index)


# --- rules with a formula: decided by the formula engine -------------------------------


def _quote_sheet(name: str) -> str:
    return "'" + name.replace("'", "''") + "'!"


def _ascii_upper(s: str) -> str:
    return "".join(chr(ord(c) - 32) if "a" <= c <= "z" else c for c in s)


def _qualified(e: Fx, prefix: str, local: Callable[[str], bool], cell: str, now: float) -> Fx:
    """The formula with unqualified references and local names qualified, ROW(), COLUMN(), TODAY() and NOW() fixed."""

    def one(x: Fx) -> Fx | None:
        if isinstance(x, Call):
            empty = not x.args or (len(x.args) == 1 and isinstance(unspaced(x.args[0]), Missing))
            upper = _ascii_upper(x.name)
            if empty and upper in ("ROW", "COLUMN"):
                return Call(name=x.name, args=(Ref(prefix=prefix, ref_kind=RefKind.CELL, text=cell),))
            if empty and upper == "TODAY":
                return Number(text=rust_display(float(math.floor(now))))
            if empty and upper == "NOW":
                return Number(text=rust_display(now))
            return None
        if isinstance(x, Ref) and x.prefix is None:
            return Ref(prefix=prefix, ref_kind=x.ref_kind, text=x.text)
        if isinstance(x, Name) and x.prefix is None and local(x.text):
            return Name(prefix=prefix, text=x.text)
        return None

    return rebuilt(e, one)


def formula_for(book: Book, rule: Rule, row: int, col: int, now: float) -> str:
    """The formula of a rule as it reads for the cell (row, col), qualified, without `=`.

    Raises `ValueError` with the reason where there is none.
    """
    sheet = book.sheets[rule.sheet]
    prefix = _quote_sheet(sheet.name)
    anchor = rule.anchor()
    if anchor is None:
        raise ValueError("no range")
    r0, c0 = anchor

    def local(n: str) -> bool:
        return any(d.local_sheet == rule.sheet and _ascii_upper(d.name) == _ascii_upper(n) for d in book.defined_names)

    cell_ref = f"${col_name(col + 1)}${row + 1}"

    def fill(f: str) -> str:
        try:
            e = parse(f)
        except FormulaError as err:
            why = f'ParseError {{ pos: {err.pos}, message: "{err.message}" }}'
            raise ValueError(f"formula not understood: {why}") from err
        return to_text(_qualified(shifted(e, row - r0, col - c0), prefix, local, cell_ref, now))

    cell = f"{prefix}${col_name(col + 1)}${row + 1}"
    if rule.kind == "cellIs":
        if not rule.formulas:
            raise ValueError("no formula")
        a = fill(rule.formulas[0])
        b = fill(rule.formulas[1]) if len(rule.formulas) > 1 else None
        op = rule.get("operator") or "equal"
        if op == "between" and b is not None:
            return f"OR(AND({cell}>=({a}),{cell}<=({b})),AND({cell}>=({b}),{cell}<=({a})))"
        if op == "notBetween" and b is not None:
            return f"NOT(OR(AND({cell}>=({a}),{cell}<=({b})),AND({cell}>=({b}),{cell}<=({a}))))"
        simple = {"equal": "=", "notEqual": "<>", "greaterThan": ">", "lessThan": "<", "greaterThanOrEqual": ">=",
                  "lessThanOrEqual": "<="}  # fmt: skip
        if op in simple:
            return f"{cell}{simple[op]}({a})"
        raise ValueError(f"cellIs operator {op} not understood")
    if not rule.formulas:
        raise ValueError(f"{rule.kind} rule without a formula")
    return fill(rule.formulas[0])


def decide(book: Book, every: list[list[Rule]], targets: list[tuple[int, int, int, int]], now: float) -> list[Hit]:
    """Formula rules for many cells at once, (sheet, rule index, row, col) each, by the formula engine."""
    out: list[Hit] = [Hit("unknown", "") for _ in targets]
    scratch = copy.copy(book)
    cells = book.cells.copy()
    # The rules see the values the file holds: formula cells with a stored value become it.
    for i in range(len(cells.row)):
        if cells.formula[i] is not None and cells.kind[i] != KIND_BLANK:
            cells.formula[i] = None
            cells.array_ref[i] = None
    scratch.cells = cells
    s = len(book.sheets)
    name = "xl-look scratch"
    while any(_ascii_upper(x.name) == _ascii_upper(name) for x in book.sheets):
        name += "_"
    scratch.sheets = [*book.sheets, SheetInfo(name=name)]
    placed: list[tuple[int, int]] = []
    for k, (sheet, r, row, col) in enumerate(targets):
        try:
            f = formula_for(book, every[sheet][r], row, col, now)
        except ValueError as e:
            out[k] = Hit("unknown", str(e))
            continue
        i = len(cells.row)
        cells.push(s, len(placed), 0, KIND_BLANK, 0.0, None, f, 0)
        placed.append((k, i))
    if not placed:
        return out
    done, calc = calculate(scratch)
    unknown = dict(calc.uncomputed)
    for k, i in placed:
        why = unknown.get(i)
        if why is not None:
            # A formula whose result is an error does not apply its format.
            out[k] = NO if why == ERROR_RESULT else Hit("unknown", f"formula not computed: {why}")
            continue
        kind, num, _ = value_of(done, i)
        if kind in (KIND_BOOL, KIND_NUMBER):
            out[k] = _yes(num != 0.0)
        elif kind == KIND_BLANK:  # pragma: no cover - the engine gives every cell it works out a value
            out[k] = Hit("unknown", "formula not computed")
        else:
            out[k] = NO
    return out
