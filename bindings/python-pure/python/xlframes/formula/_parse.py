# SPDX-License-Identifier: MIT OR Apache-2.0
"""The parser of formulas as stored in a file (English names, comma, no leading `=`).

A port of `xl_formula::parser`, decision for decision. Operator precedence, highest
first (as in Excel): range `:` > intersection (space) > union `,` > unary `-` `+` `@`
> `%` > `^` > `*` `/` > `+` `-` > `&` > comparisons. All binary operators associate to
the left, `^` included. Offsets in errors count characters (Rust counts bytes).
"""

from __future__ import annotations

import re
import unicodedata
from collections.abc import Callable
from functools import cache, lru_cache
from typing import Literal

from xlframes.model._rust import ascii_upper

from ._tree import (
    Apply,
    Array,
    Binary,
    BinaryOp,
    Bool,
    Call,
    Error,
    Expr,
    Missing,
    Name,
    Number,
    Paren,
    Postfix,
    Ref,
    RefKind,
    Spaced,
    Str,
    Structured,
    Unary,
)


class FormulaError(ValueError):
    """A formula the parser does not accept; `pos` is the offset where it stopped."""

    def __init__(self, pos: int, message: str) -> None:
        """Remember where and what."""
        super().__init__(f"{message} at offset {pos}")
        self.pos = pos
        self.message = message


MAX_DEPTH = 200
MAX_COL = 16_384
MAX_ROW = 1_048_576

#: Error literals, longest first so that the longest match wins.
ERRORS: tuple[str, ...] = (
    "#GETTING_DATA", "#BLOCKED!", "#CONNECT!", "#UNKNOWN!", "#PYTHON!", "#DIV/0!", "#VALUE!", "#SPILL!", "#FIELD!",
    "#NULL!", "#NAME?", "#CALC!", "#BUSY!", "#REF!", "#NUM!", "#N/A",
)  # fmt: skip
_ERRORS_UPPER = tuple(e.upper() for e in ERRORS)


def _is_ws(c: str) -> bool:
    return c in " \n\r\t"


def _alpha(c: str) -> bool:
    # Rust's `is_alphabetic` also takes letter numbers (Nl) and the marks with the
    # property Other_Alphabetic; Python's database does not have that property.
    return c.isalpha() or unicodedata.category(c) == "Nl"


def _alnum(c: str) -> bool:
    return c.isalpha() or c.isnumeric()


def _is_name_start(c: str) -> bool:
    return _alpha(c) or c in "_\\"


def _is_name_char(c: str) -> bool:
    return _alnum(c) or c in "_.\\?"


def _is_sheet_char(c: str) -> bool:
    return not (_is_ws(c) or unicodedata.category(c) == "Cc" or c in "+-*/^&=<>,;(){}[]\"'!#%@$")


def _ascii_alpha(c: str) -> bool:
    return c.isascii() and c.isalpha()


def _ascii_digit(c: str) -> bool:
    return "0" <= c <= "9"


@cache
def _ascii_run(f: Callable[[str], bool]) -> re.Pattern[str]:
    """What matches the ASCII characters `f` takes, at a stretch."""
    return re.compile("[" + "".join(re.escape(c) for c in map(chr, range(128)) if f(c)) + "]*")


def _col_number(letters: str) -> int | None:
    if not letters or len(letters) > 3 or not all(_ascii_alpha(c) for c in letters):
        return None
    n = 0
    for c in ascii_upper(letters):
        n = n * 26 + ord(c) - ord("A") + 1
    return n if n <= MAX_COL else None


def _spaced(before: str, expr: Expr, after: str) -> Expr:
    if not before and not after:
        return expr
    return Spaced(before=before, expr=expr, after=after)


_TWO: dict[str, tuple[BinaryOp, int]] = {"<>": (BinaryOp.NE, 1), "<=": (BinaryOp.LE, 1), ">=": (BinaryOp.GE, 1)}
_ONE: dict[str, tuple[BinaryOp, int]] = {
    "=": (BinaryOp.EQ, 1),
    "<": (BinaryOp.LT, 1),
    ">": (BinaryOp.GT, 1),
    "&": (BinaryOp.CONCAT, 2),
    "+": (BinaryOp.ADD, 3),
    "-": (BinaryOp.SUB, 3),
    "*": (BinaryOp.MUL, 4),
    "/": (BinaryOp.DIV, 4),
    "^": (BinaryOp.POW, 5),
    ",": (BinaryOp.UNION, 8),
    ":": (BinaryOp.RANGE, 10),
}


_UNARY: dict[str, Literal["-", "+", "@"]] = {"-": "-", "+": "+", "@": "@"}


def parse(text: str) -> Expr:
    """The tree of a formula; raises `FormulaError` where it is no formula."""
    return _parsed(text)


# Trees do not change, so the last ones are kept: the engine asks for the same formula several times.
@lru_cache(maxsize=1 << 15)
def _parsed(text: str) -> Expr:
    p = _Parser(text)
    e = p.expr(0, union_ok=True)
    if p.pos < len(text):
        raise p.err("unexpected character")
    return e


class _Parser:
    def __init__(self, s: str) -> None:
        self.s = s
        self.pos = 0
        self.depth = 0

    def err(self, message: str) -> FormulaError:
        return FormulaError(self.pos, message)

    def peek(self) -> str | None:
        return self.s[self.pos] if self.pos < len(self.s) else None

    def peek_at(self, pos: int) -> str | None:
        return self.s[pos] if pos < len(self.s) else None

    def bump(self) -> str | None:
        c = self.peek()
        if c is not None:
            self.pos += 1
        return c

    def eat(self, c: str) -> bool:
        if self.peek() == c:
            self.pos += 1
            return True
        return False

    def ws(self) -> str:
        start = self.pos
        while (c := self.peek()) is not None and _is_ws(c):
            self.pos += 1
        return self.s[start : self.pos]

    def scan(self, pos: int, f: Callable[[str], bool]) -> int:
        """The index after the characters from `pos` on that `f` takes."""
        n = len(self.s)
        ascii_run = _ascii_run(f)
        while pos < n:
            run = ascii_run.match(self.s, pos)
            assert run is not None  # noqa: S101 - it matches the empty text too
            pos = run.end()
            if pos >= n or self.s[pos].isascii() or not f(self.s[pos]):
                break
            pos += 1
        return pos

    def binary_op(self) -> tuple[BinaryOp, int, int] | None:
        two = self.s[self.pos : self.pos + 2]
        if two in _TWO:
            op, bp = _TWO[two]
            return op, 2, bp
        c = self.peek()
        if c is not None and c in _ONE:
            op, bp = _ONE[c]
            return op, 1, bp
        return None

    def expr(self, min_bp: int, *, union_ok: bool) -> Expr:
        self.depth += 1
        if self.depth > MAX_DEPTH:
            raise self.err("formula is nested too deeply")
        before = self.ws()
        lhs = _spaced(before, self.prefix(union_ok=union_ok), "")
        while True:
            save = self.pos
            ws = self.ws()
            found = self.binary_op()
            if found is not None and found[0] is BinaryOp.UNION and not union_ok:
                found = None
            if found is None and ws:
                c = self.peek()
                if c is not None and (_is_name_start(c) or c in "$'[("):
                    found = (BinaryOp.INTERSECT, 0, 9)
            if found is None:
                lhs = _spaced("", lhs, ws)
                break
            op, length, bp = found
            if bp < min_bp:
                self.pos = save
                break
            if op is BinaryOp.INTERSECT:
                op_text = ws
            else:
                lhs = _spaced("", lhs, ws)
                op_text = self.s[self.pos : self.pos + length]
                self.pos += length
            rhs = self.expr(bp + 1, union_ok=union_ok)
            lhs = Binary(op=op, op_text=op_text, lhs=lhs, rhs=rhs)
        self.depth -= 1
        return lhs

    def prefix(self, *, union_ok: bool) -> Expr:
        c = self.peek()
        op = _UNARY.get(c or "")
        if op is not None:
            self.pos += 1
            # Unary operators bind tighter than `^` but looser than reference operators.
            inner = self.expr(6, union_ok=union_ok)
            return Unary(op=op, expr=inner)
        return self.postfix(self.atom())

    def postfix(self, e: Expr) -> Expr:
        while True:
            c = self.peek()
            if c == "%":
                self.pos += 1
                e = Postfix(expr=e, op="%")
            elif c == "#" and self.error_at(self.pos) is None:
                self.pos += 1
                e = Postfix(expr=e, op="#")
            elif c == "(" and isinstance(e, Call | Apply | Paren):
                self.pos += 1
                e = Apply(callee=e, args=self.args())
            else:
                return e

    def error_at(self, pos: int) -> str | None:
        head = ascii_upper(self.s[pos : pos + 13])
        for e, u in zip(ERRORS, _ERRORS_UPPER, strict=True):
            if head.startswith(u):
                return e
        return None

    def atom(self) -> Expr:
        c = self.peek()
        if c is None:
            raise self.err("unexpected end of formula")
        if c == '"':
            return self.string()
        if c == "{":
            return self.array()
        if c == "(":
            self.pos += 1
            e = self.expr(0, union_ok=True)
            if not self.eat(")"):
                raise self.err("expected ')'")
            return Paren(expr=e)
        if c == "#":
            found = self.error_at(self.pos)
            if found is None:
                raise self.err("unknown error literal")
            t = self.s[self.pos : self.pos + len(found)]
            self.pos += len(found)
            return Error(text=t)
        if c == "[":
            prefix = self.qualifier()
            if prefix is not None:
                return self.reference(prefix)
            return Structured(table=None, spec=self.bracket_spec())
        if c == "'":
            prefix = self.qualifier()
            if prefix is None:
                raise self.err("quoted sheet name without '!'")
            return self.reference(prefix)
        if _ascii_digit(c) or c == ".":
            r = self.row_range()
            if r is not None:
                return r
            # A sheet name may start with a digit: `2024!A1`.
            prefix = self.qualifier()
            if prefix is not None:
                return self.reference(prefix)
            return self.number()
        if c == "$" or _is_name_start(c):
            return self.reference(self.qualifier())
        raise self.err("unexpected character")

    def qualifier(self) -> str | None:
        """`Sheet1!`, `'My Sheet'!`, `[1]Sheet1!`, `Sheet1:Sheet3!`, `[1]!`, with the `!`."""
        start = self.pos
        pos = start
        if self.peek() == "'":
            pos += 1
            while True:
                c = self.peek_at(pos)
                if c is None:
                    return None
                if c == "'" and self.peek_at(pos + 1) == "'":
                    pos += 2
                elif c == "'":
                    pos += 1
                    break
                else:
                    pos += 1
        else:
            if self.peek() == "[":
                pos += 1
                while True:
                    c = self.peek_at(pos)
                    if c is None:
                        return None
                    if c == "]":
                        pos += 1
                        break
                    if c == "'":
                        pos += 1
                        while True:
                            q = self.peek_at(pos)
                            if q is None:
                                return None
                            if q == "'":
                                break
                            pos += 1
                        pos += 1
                    elif _is_ws(c) or c in '[!(),"':
                        return None
                    else:
                        pos += 1
            pos = self.scan(pos, _is_sheet_char)
            if pos == start:
                return None
        if self.peek_at(pos) != "!":
            return None
        self.pos = pos + 1
        return self.s[start : self.pos]

    def col_piece(self, pos: int) -> int | None:
        p = pos + 1 if self.peek_at(pos) == "$" else pos
        end = self.scan(p, _ascii_alpha)
        return end if _col_number(self.s[p:end]) is not None else None

    def row_piece(self, pos: int) -> int | None:
        p = pos + 1 if self.peek_at(pos) == "$" else pos
        end = self.scan(p, _ascii_digit)
        digits = self.s[p:end]
        if not digits or len(digits) > 7 or digits.startswith("0"):
            return None
        return end if int(digits) <= MAX_ROW else None

    def ends_token(self, pos: int) -> bool:
        c = self.peek_at(pos)
        return not (c is not None and (_is_name_char(c) or c in "($"))

    def row_range(self) -> Ref | None:
        a = self.row_piece(self.pos)
        if a is None or self.peek_at(a) != ":":
            return None
        b = self.row_piece(a + 1)
        if b is None or not self.ends_token(b):
            return None
        text = self.s[self.pos : b]
        self.pos = b
        return Ref(prefix=None, ref_kind=RefKind.ROWS, text=text)

    def reference(self, prefix: str | None) -> Expr:
        start = self.pos
        if prefix is not None:
            found = self.error_at(start)
            if found is not None:
                self.pos += len(found)
                return Error(text=prefix + self.s[start : self.pos])
        rows = self.row_range()
        if rows is not None:
            return Ref(prefix=prefix, ref_kind=rows.ref_kind, text=rows.text)
        a = self.col_piece(start)
        if a is not None:
            if self.peek_at(a) == ":":
                b = self.col_piece(a + 1)
                # (A digit after the letters would be a name character: `ends_token` covers it.)
                if b is not None and self.ends_token(b):
                    self.pos = b
                    return Ref(prefix=prefix, ref_kind=RefKind.COLUMNS, text=self.s[start:b])
            b = self.row_piece(a)
            if b is not None and self.ends_token(b):
                self.pos = b
                return Ref(prefix=prefix, ref_kind=RefKind.CELL, text=self.s[start:b])
        c = self.peek()
        if c is None or not _is_name_start(c):
            raise self.err("expected a reference or name")
        end = self.scan(start, _is_name_char)
        ident = self.s[start:end]
        self.pos = end
        nxt = self.peek()
        if nxt == "(":
            self.pos += 1
            args = self.args()
            return Call(name=(prefix or "") + ident, args=args)
        if nxt == "[" and prefix is None:
            return Structured(table=ident, spec=self.bracket_spec())
        if prefix is None and ascii_upper(ident) in ("TRUE", "FALSE"):
            return Bool(text=ident)
        return Name(prefix=prefix, text=ident)

    def bracket_spec(self) -> str:
        start = self.pos
        depth = 0
        while True:
            c = self.bump()
            if c is None:
                raise self.err("unterminated structured reference")
            if c == "[":
                depth += 1
            elif c == "]":
                depth -= 1
                if depth == 0:
                    return self.s[start : self.pos]
            elif c == "'":
                self.bump()

    def args(self) -> tuple[Expr, ...]:
        args: list[Expr] = []
        while True:
            save = self.pos
            ws = self.ws()
            c = self.peek()
            if c == ")" and not args and not ws:
                self.pos += 1
                return ()
            if c in (",", ")"):
                arg = _spaced(ws, Missing(), "")
            else:
                self.pos = save
                arg = self.expr(0, union_ok=False)
            args.append(arg)
            c = self.bump()
            if c == ",":
                continue
            if c == ")":
                return tuple(args)
            self.pos = min(self.pos, len(self.s))
            raise self.err("expected ',' or ')'")

    def string(self) -> Str:
        start = self.pos
        self.pos += 1
        while True:
            c = self.bump()
            if c is None:
                raise self.err("unterminated string")
            if c == '"' and not self.eat('"'):
                return Str(text=self.s[start : self.pos])

    def number(self) -> Number:
        start = self.pos
        end = self.scan(start, _ascii_digit)
        if self.peek_at(end) == ".":
            end = self.scan(end + 1, _ascii_digit)
        if not any(_ascii_digit(c) for c in self.s[start:end]):
            raise self.err("expected a number")
        if self.peek_at(end) in ("e", "E"):
            p = end + 1
            if self.peek_at(p) in ("+", "-"):
                p += 1
            e = self.scan(p, _ascii_digit)
            if e > p:
                end = e
        self.pos = end
        return Number(text=self.s[start:end])

    def array(self) -> Array:
        self.pos += 1
        rows: list[tuple[Expr, ...]] = []
        row: list[Expr] = []
        while True:
            # Elements may be empty: `{1,,2;,,}` occurs in defined names of real workbooks.
            save = self.pos
            ws = self.ws()
            if self.peek() in (",", ";", "}"):
                e = _spaced(ws, Missing(), "")
            else:
                self.pos = save
                e = self.expr(0, union_ok=False)
            row.append(e)
            c = self.bump()
            if c == ",":
                continue
            if c == ";":
                rows.append(tuple(row))
                row = []
                continue
            if c == "}":
                rows.append(tuple(row))
                return Array(rows=tuple(rows))
            raise self.err("expected ',', ';' or '}' in array constant")
