# SPDX-License-Identifier: MIT OR Apache-2.0
"""Reference geometry: A1 text to coordinates, formulas moved and in relative (R1C1) form.

A port of `xl_formula::refs`. Two formulas made by filling one cell down or across have
the same relative form; that is what makes a block of cells one column-wise computation.
"""

from __future__ import annotations

from collections.abc import Callable
from functools import lru_cache

from pydantic import BaseModel, ConfigDict, Field

from xlframes.model._rust import ascii_upper

from ._parse import MAX_COL, MAX_ROW
from ._tree import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Call,
    Expr,
    Paren,
    Postfix,
    Ref,
    RefKind,
    Spaced,
    Unary,
    children,
    to_text,
    unspaced,
)

__all__ = ["CellRef", "col_name", "map_cells", "map_refs", "parse_cell_ref", "rebuilt", "relative_form", "shift_ref",
           "shifted", "to_r1c1"]  # fmt: skip


class CellRef(BaseModel):
    """A single cell reference; columns and rows count from 1."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    col: int = Field(ge=1)
    row: int = Field(ge=0)
    abs_col: bool
    abs_row: bool


def _col_of(letters: str) -> int | None:
    # A to XFD: more letters, or a column past XFD, is a name (`Table1`, `Customers2`), not a cell.
    if not letters or len(letters) > 3 or not all(c.isascii() and c.isalpha() for c in letters):
        return None
    n = 0
    for c in ascii_upper(letters):
        n = n * 26 + ord(c) - ord("A") + 1
    return n if n <= MAX_COL else None


def _piece(s: str) -> tuple[bool, str]:
    return (True, s[1:]) if s.startswith("$") else (False, s)


def _uint(digits: str) -> int | None:
    """Rust's `str::parse::<u32>`: ASCII digits, an optional leading `+`."""
    body = digits.removeprefix("+")
    if not body or not all("0" <= c <= "9" for c in body):
        return None
    n = int(body)
    return n if n < 2**32 else None


@lru_cache(1 << 16)
def parse_cell_ref(text: str) -> CellRef | None:
    """The cell of a `RefKind.CELL` text such as `$B$12`."""
    abs_col, rest = _piece(text)
    split = next((i for i, c in enumerate(rest) if not (c.isascii() and c.isalpha())), None)
    if split is None:
        return None
    letters, rest = rest[:split], rest[split:]
    abs_row, digits = _piece(rest)
    col, row = _col_of(letters), _uint(digits)
    if col is None or row is None:
        return None
    return CellRef(col=col, row=row, abs_col=abs_col, abs_row=abs_row)


def _rel(axis: str, *, absolute: bool, target: int, origin: int) -> str:
    if absolute:
        return f"{axis}{target}"
    d = target - origin
    return axis if d == 0 else f"{axis}[{d}]"


def to_r1c1(kind: RefKind, text: str, row: int, col: int) -> str | None:
    """A reference in R1C1 notation relative to the cell (row, col), 1-based."""
    if kind is RefKind.CELL:
        r = parse_cell_ref(text)
        if r is None:
            return None
        return _rel("R", absolute=r.abs_row, target=r.row, origin=row) + _rel(
            "C", absolute=r.abs_col, target=r.col, origin=col
        )
    a, sep, b = text.partition(":")
    if not sep:
        return None
    (aa, al), (ba, bl) = _piece(a), _piece(b)
    if kind is RefKind.COLUMNS:
        ca, cb = _col_of(al), _col_of(bl)
        if ca is None or cb is None:
            return None
        return f"{_rel('C', absolute=aa, target=ca, origin=col)}:{_rel('C', absolute=ba, target=cb, origin=col)}"
    ra, rb = _uint(al), _uint(bl)
    if ra is None or rb is None:
        return None
    return f"{_rel('R', absolute=aa, target=ra, origin=row)}:{_rel('R', absolute=ba, target=rb, origin=row)}"


def col_name(n: int) -> str:
    """The letters of a 1-based column number."""
    out: list[str] = []
    while n > 0:
        n -= 1
        out.append(chr(ord("A") + n % 26))
        n //= 26
    return "".join(reversed(out))


def _moved(*, absolute: bool, v: int, d: int, most: int) -> int | None:
    if absolute:
        return v
    n = v + d
    return n if 1 <= n <= most else None


def _dollar(*, absolute: bool) -> str:
    return "$" if absolute else ""


def shift_ref(kind: RefKind, text: str, drow: int, dcol: int) -> str | None:
    """The reference moved by (drow, dcol); absolute parts stay. None where it leaves the grid."""
    if kind is RefKind.CELL:
        r = parse_cell_ref(text)
        if r is None:
            return None
        col = _moved(absolute=r.abs_col, v=r.col, d=dcol, most=MAX_COL)
        row = _moved(absolute=r.abs_row, v=r.row, d=drow, most=MAX_ROW)
        if col is None or row is None:
            return None
        return f"{_dollar(absolute=r.abs_col)}{col_name(col)}{_dollar(absolute=r.abs_row)}{row}"
    a, sep, b = text.partition(":")
    if not sep:
        return None
    (aa, al), (ba, bl) = _piece(a), _piece(b)
    if kind is RefKind.COLUMNS:
        ca, cb = _col_of(al), _col_of(bl)
        if ca is None or cb is None:
            return None
        c1 = _moved(absolute=aa, v=ca, d=dcol, most=MAX_COL)
        c2 = _moved(absolute=ba, v=cb, d=dcol, most=MAX_COL)
        if c1 is None or c2 is None:
            return None
        return f"{_dollar(absolute=aa)}{col_name(c1)}:{_dollar(absolute=ba)}{col_name(c2)}"
    ra, rb = _uint(al), _uint(bl)
    if ra is None or rb is None:
        return None
    r1 = _moved(absolute=aa, v=ra, d=drow, most=MAX_ROW)
    r2 = _moved(absolute=ba, v=rb, d=drow, most=MAX_ROW)
    if r1 is None or r2 is None:
        return None
    return f"{_dollar(absolute=aa)}{r1}:{_dollar(absolute=ba)}{r2}"


def rebuilt(e: Expr, f: Callable[[Expr], Expr | None]) -> Expr:
    """A copy of the tree in which every part `f` gives another expression for is that one.

    The parts of the others are asked in turn, from the outside in. Iterative, so that
    trees as deep as a long chain of operators are no problem.
    """
    # Post-order over an explicit stack: a node is rebuilt once its parts are.
    done: list[Expr] = []
    stack: list[tuple[Expr, bool]] = [(e, False)]
    while stack:
        node, expanded = stack.pop()
        if expanded:
            n = len(children(node))
            parts = done[len(done) - n :] if n else []
            del done[len(done) - n :]
            done.append(_with_parts(node, parts))
            continue
        other = f(node)
        if other is not None:
            done.append(other)
            continue
        stack.append((node, True))
        stack.extend((c, False) for c in reversed(children(node)))
    return done[0]


def _with_parts(e: Expr, parts: list[Expr]) -> Expr:
    """The node with its direct parts replaced, in the order of `children`."""
    match e:
        case Call(name=name):
            return Call(name=name, args=tuple(parts))
        case Apply():
            return Apply(callee=parts[0], args=tuple(parts[1:]))
        case Unary(op=op):
            return Unary(op=op, expr=parts[0])
        case Postfix(op=op):
            return Postfix(expr=parts[0], op=op)
        case Binary(op=op, op_text=t):
            return Binary(op=op, op_text=t, lhs=parts[0], rhs=parts[1])
        case Paren():
            return Paren(expr=parts[0])
        case Array(rows=rows):
            it = iter(parts)
            return Array(rows=tuple(tuple(next(it) for _ in row) for row in rows))
        case Spaced(before=b, after=a):
            return Spaced(before=b, expr=parts[0], after=a)
        case _:
            return e


def map_refs(e: Expr, f: Callable[[RefKind, str], str]) -> Expr:
    """A copy of the tree with the text of every reference replaced by `f(kind, text)`."""

    def one(x: Expr) -> Expr | None:
        if isinstance(x, Ref):
            return Ref(prefix=x.prefix, ref_kind=x.ref_kind, text=f(x.ref_kind, x.text))
        return None

    return rebuilt(e, one)


def _lost(x: Expr) -> bool:
    u = unspaced(x)
    return isinstance(u, Ref) and u.text == "#REF!"


def _collapse(e: Expr) -> Expr:
    """A range one of whose ends has left the grid is `#REF!` as a whole (as Excel writes it)."""

    def one(x: Expr) -> Expr | None:
        if isinstance(x, Binary) and x.op is BinaryOp.RANGE and (_lost(x.lhs) or _lost(x.rhs)):
            lhs = unspaced(x.lhs)
            prefix = lhs.prefix if isinstance(lhs, Ref) else None
            return Ref(prefix=prefix, ref_kind=RefKind.CELL, text="#REF!")
        return None

    return rebuilt(e, one)


def shifted(e: Expr, drow: int, dcol: int) -> Expr:
    """The formula after being filled (drow, dcol) cells away.

    Relative references move, absolute ones stay, references leaving the grid become `#REF!`.
    """

    def move(kind: RefKind, text: str) -> str:
        moved = shift_ref(kind, text, drow, dcol)
        return "#REF!" if moved is None else moved

    return _collapse(map_refs(e, move))


CellMap = Callable[[str | None, str, str | None], tuple[str, str | None] | None]


def map_cells(e: Expr, f: CellMap) -> Expr:
    """A copy of the tree with other cells referred to.

    `f(prefix, first, last)` is asked for every reference to a cell (`last` is None) and
    every range of two cells (`A1:B9`), and gives their new texts, or None to leave them.
    """

    def cell(prefix: str | None, text: str) -> Ref:
        return Ref(prefix=prefix, ref_kind=RefKind.CELL, text=text)

    def one(x: Expr) -> Expr | None:
        if isinstance(x, Binary) and x.op is BinaryOp.RANGE:
            lhs, rhs = unspaced(x.lhs), unspaced(x.rhs)
            if (
                isinstance(lhs, Ref)
                and lhs.ref_kind is RefKind.CELL
                and isinstance(rhs, Ref)
                and rhs.prefix is None
                and rhs.ref_kind is RefKind.CELL
            ):
                got = f(lhs.prefix, lhs.text, rhs.text)
                if got is None or got[1] is None:
                    return x
                return Binary(
                    op=BinaryOp.RANGE, op_text=x.op_text, lhs=cell(lhs.prefix, got[0]), rhs=cell(None, got[1])
                )
            return None
        if isinstance(x, Ref) and x.ref_kind is RefKind.CELL:
            got = f(x.prefix, x.text, None)
            return x if got is None else cell(x.prefix, got[0])
        return None

    return rebuilt(e, one)


def relative_form(e: Expr, row: int, col: int) -> str:
    """The formula with all references in R1C1 notation relative to the cell (row, col)."""

    def rel(kind: RefKind, text: str) -> str:
        r = to_r1c1(kind, text, row, col)
        return text if r is None else r

    return to_text(map_refs(e, rel))
