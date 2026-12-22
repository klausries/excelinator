# SPDX-License-Identifier: MIT OR Apache-2.0
"""Which formula cells a formula reads, for the order of trust in `calculate` (`lift/deps.rs`).

Cells on a cycle, and cells that read (directly or through others) a cell whose value
could not be computed, must not take a computed value.
"""

from __future__ import annotations

from bisect import bisect_left, bisect_right
from dataclasses import dataclass, field

from xlframes.formula import (
    MAX_COL,
    MAX_ROW,
    Binary,
    BinaryOp,
    Call,
    FormulaError,
    Name,
    Paren,
    Ref,
    RefKind,
    Structured,
    parse,
    parse_cell_ref,
    unspaced,
    walk,
)
from xlframes.formula import Expr as Fx
from xlframes.model import parse_u32
from xlframes.model._rust import ascii_upper, eq_ascii, place_of
from xlframes.xlsx import Book

__all__ = ["DYNAMIC_FUNCTIONS", "Reads", "Rect", "block", "collect", "cyclic", "graph", "reads", "sheet_of"]

#: A block of cells: sheet, first row, first column, last row, last column (0-based).
Rect = tuple[int, int, int, int, int]


@dataclass
class Reads:
    """What a formula reads."""

    rects: list[Rect] = field(default_factory=list[Rect])
    #: It reads cells that are only known when it is evaluated (INDIRECT, OFFSET,
    #: structured references, 3D references, names this module cannot resolve).
    dynamic: bool = False


#: Functions whose result can be a reference not written in the formula.
DYNAMIC_FUNCTIONS = ("INDIRECT", "OFFSET", "CELL", "INFO", "EVALUATE", "GETPIVOTDATA")


def sheet_of(wb: Book, prefix: str | None, own: int) -> int | None:
    """The sheet a prefix names; `None` for another workbook, a 3D reference or an unknown sheet."""
    if prefix is None:
        return own
    if not prefix.endswith("!"):
        return None
    p = prefix[:-1]
    if len(p) >= 2 and p.startswith("'") and p.endswith("'"):
        p = p[1:-1].replace("''", "'")
    if ":" in p or p.startswith("["):
        return None  # 3D or another workbook
    return place_of([s.name for s in wb.sheets], p)


def block(wb: Book, e: Fx, own: int) -> Rect | None:
    """The block a reference (or two references joined by `:`) stands for."""
    match unspaced(e):
        case Ref(prefix=prefix, ref_kind=kind, text=text):
            sheet = sheet_of(wb, prefix, own)
            if sheet is None:
                return None
            max_r = MAX_ROW - 1
            max_c = MAX_COL - 1
            if kind is RefKind.CELL:
                r = parse_cell_ref(text)
                if r is None:
                    return None
                return (sheet, r.row - 1, r.col - 1, r.row - 1, r.col - 1)
            a, sep, b = text.partition(":")
            if not sep:
                return None
            if kind is RefKind.COLUMNS:

                def col(s: str) -> int | None:
                    r = parse_cell_ref(f"{s.lstrip('$')}1")
                    return r.col - 1 if r is not None else None

                ca, cb = col(a), col(b)
                if ca is None or cb is None:
                    return None
                return (sheet, 0, ca, max_r, cb)

            def row(s: str) -> int | None:
                r = parse_u32(s.lstrip("$"))
                return r - 1 if r is not None else None

            ra, rb = row(a), row(b)
            if ra is None or rb is None:
                return None
            return (sheet, ra, 0, rb, max_c)
        case Binary(op=BinaryOp.RANGE, lhs=lhs, rhs=rhs):
            # `Sheet1!A1:B2`: the sheet is written once, before the first end.
            x = block(wb, lhs, own)
            if x is None:
                return None
            y = block(wb, rhs, x[0])
            if y is None or x[0] != y[0]:
                return None
            return (x[0], min(x[1], y[1]), min(x[2], y[2]), max(x[3], y[3]), max(x[4], y[4]))
        case Paren(expr=inner):
            return block(wb, inner, own)
        case _:
            return None


def reads(wb: Book, formula: str, own: int) -> Reads:
    """What the formula of a cell on sheet `own` reads; names are followed (to depth 8)."""
    out = Reads()
    collect(wb, formula, own, out, 0)
    return out


def _trim_xlfn(name: str) -> str:
    """`trim_start_matches("_XLFN.")`: every leading repetition."""
    while name.startswith("_XLFN."):
        name = name[len("_XLFN.") :]
    return name


def collect(wb: Book, formula: str, own: int, out: Reads, depth: int) -> None:
    """What a formula reads, added to `out`; `depth` counts the names followed."""
    try:
        expr = parse(formula)
    except FormulaError:
        out.dynamic = True
        return
    nodes = walk(expr)
    ranges = [e for e in nodes if isinstance(e, Binary) and e.op is BinaryOp.RANGE]
    # References inside a range are part of its block.
    inside: set[int] = set()
    for r in ranges:
        inside.update(id(e) for e in walk(r.lhs))
        inside.update(id(e) for e in walk(r.rhs))
    names: list[tuple[str | None, str]] = []
    for e in nodes:
        match e:
            case Binary(op=BinaryOp.RANGE) if id(e) not in inside:
                b = block(wb, e, own)
                if b is not None:
                    out.rects.append(b)
                else:
                    # A range with a name or function at one end, or over several sheets:
                    # what it spans is known when evaluated.
                    out.dynamic = True
            case Ref(prefix=prefix) if id(e) not in inside:
                b = block(wb, e, own)
                if b is not None:
                    out.rects.append(b)
                elif prefix is not None and not prefix.startswith("[") and not prefix.startswith("'["):
                    # Another workbook or a 3D reference: no formula cells of this
                    # workbook, or (3D) several sheets.
                    out.dynamic = True
            case Name(prefix=prefix, text=text):
                names.append((prefix, text))
            case Structured():
                out.dynamic = True
            case Call(name=name) if _trim_xlfn(ascii_upper(name)) in DYNAMIC_FUNCTIONS:
                out.dynamic = True
            case _:
                pass
    for prefix, name in names:
        if depth >= 8:
            out.dynamic = True
            continue
        # A name of another workbook ([1]!Rate) is also followed into a name of this one
        # with the same text: more edges only make fewer cells trusted, and LibreOffice
        # writes names of the own workbook that way when it converts .xls files.
        local = sheet_of(wb, prefix, own) if prefix is not None else None
        if local is None:
            local = own
        found = next((n for n in wb.defined_names if n.local_sheet == local and eq_ascii(n.name, name)), None)
        if found is None:
            found = next((n for n in wb.defined_names if n.local_sheet is None and eq_ascii(n.name, name)), None)
        # TRUE/FALSE-like words, LAMBDA parameters, ...: nothing to read; an unknown
        # name is an error in Excel, so reading nothing is right.
        if found is not None:
            collect(wb, found.value, own, out, depth + 1)


def graph(wb: Book) -> tuple[dict[int, list[int]], list[int]]:
    """For each formula cell (by cell index): the formula cells it reads, and which cells read dynamically.

    A block with several formula cells is a node of its own (numbered from -1 down) between its
    readers and its cells: thousands of formulas over one table then share its cells, instead
    of each listing them.
    """
    c = wb.cells
    # Formula cells by sheet and column, sorted by row, for looking up blocks.
    by_col: dict[tuple[int, int], list[tuple[int, int]]] = {}
    formulas: list[int] = []
    for i in range(len(c.sheet)):
        f = c.formula[i]
        if f:
            by_col.setdefault((c.sheet[i], c.col[i]), []).append((c.row[i], i))
            formulas.append(i)
    for v in by_col.values():
        v.sort()
    cols_of_sheet: dict[int, list[int]] = {}
    for s, column in by_col:
        cols_of_sheet.setdefault(s, []).append(column)
    edges: dict[int, list[int]] = {}
    dynamic: list[int] = []
    known: dict[Rect, list[int]] = {}

    def node(rect: Rect) -> list[int]:
        """What a reader of the block points at: its cells, or the block where it has several."""
        s, r1, c1, r2, c2 = rect
        cells: list[int] = []
        for column in cols_of_sheet.get(s, []):
            if c1 <= column <= c2:
                rows = by_col[(s, column)]
                start = bisect_left(rows, r1, key=lambda x: x[0])
                cells.extend(j for _, j in rows[start : bisect_right(rows, r2, key=lambda x: x[0])])
        if len(cells) < 2:
            return cells
        own = -1 - len(blocks)
        blocks[own] = sorted(cells)
        return [own]

    blocks: dict[int, list[int]] = {}
    for i in formulas:
        r = reads(wb, c.formula[i] or "", c.sheet[i])
        if r.dynamic:
            dynamic.append(i)
        targets: set[int] = set()
        for rect in r.rects:
            if rect not in known:
                known[rect] = node(rect)
            targets.update(known[rect])
        edges[i] = sorted(targets)
    return edges | blocks, dynamic


def cyclic(edges: dict[int, list[int]]) -> list[int]:
    """Cells on a cycle (a strongly connected group of more than one, or reading itself).

    The nodes of blocks (negative, see `graph`) are followed, not returned.
    """
    # Tarjan, without recursion.
    index: dict[int, int] = {}
    low: dict[int, int] = {}
    on_stack: set[int] = set()
    stack: list[int] = []
    out: list[int] = []
    next_index = 0
    for start in sorted(edges):
        if start in index:
            continue
        work: list[list[int]] = [[start, 0]]
        index[start] = next_index
        low[start] = next_index
        next_index += 1
        stack.append(start)
        on_stack.add(start)
        while work:
            top = work[-1]
            v, k = top[0], top[1]
            succ = edges.get(v, [])
            if k < len(succ):
                w = succ[k]
                top[1] = k + 1
                if w not in edges:
                    continue
                if w not in index:
                    index[w] = next_index
                    low[w] = next_index
                    next_index += 1
                    stack.append(w)
                    on_stack.add(w)
                    work.append([w, 0])
                elif w in on_stack:
                    low[v] = min(low[v], index[w])
            else:
                work.pop()
                if work:
                    parent = work[-1][0]
                    low[parent] = min(low[parent], low[v])
                if low[v] == index[v]:
                    group: list[int] = []
                    while True:  # `v` is on the stack: the loop ends there
                        w = stack.pop()
                        on_stack.discard(w)
                        group.append(w)
                        if w == v:
                            break
                    if len(group) > 1 or v in edges.get(v, []):
                        out.extend(w for w in group if w >= 0)
    return out
