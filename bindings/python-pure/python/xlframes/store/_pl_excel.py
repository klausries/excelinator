# SPDX-License-Identifier: MIT OR Apache-2.0
"""A Polars expression as an Excel formula, where Excel has what it says (`xl_engine::pl_excel`).

A column of the table written `pl.col("menge") * pl.col("preis")` is `=[@menge]*[@preis]` in Excel.
Read: `pl.col`, `pl.lit`, numbers, texts, `True`/`False`, `+ - * / ** %`, comparisons, `& | ~`,
`pl.when(…).then(…).otherwise(…)`, and the methods `abs`, `round`, `sqrt`, `log`, `exp`, `floor`,
`is_null`, `is_not_null`, `fill_null`, `str.to_uppercase`, `str.to_lowercase`, `str.len_chars`,
`str.strip_chars`, `str.contains` (a plain text), `dt.year`, `dt.month`, `dt.day`; of a whole
column `sum`, `mean`, `min`, `max`, `count`, `len`, `median`; and these `.over("group")`. What
else is said by name.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from xlframes.regions._text import debug

from ._said import StoreError

__all__ = ["formula"]

_OPS = ("**", "==", "!=", "<=", ">=", "+", "-", "*", "/", "%", "<", ">", "&", "|", "~", "(", ")", ",", ".", "=", "[",
        "]")  # fmt: skip


@dataclass(frozen=True)
class _Tok:
    #: `Name`, `Num`, `Text` or `Op`, as Rust's `Tok`.
    kind: str
    text: str

    def debug(self) -> str:
        """As Rust's `{:?}` writes it: `Name("x")`."""
        return f"{self.kind}({debug(self.text)})"


def _tokens(text: str) -> list[_Tok]:
    out: list[_Tok] = []
    cs = text
    k = 0
    while k < len(cs):
        c = cs[k]
        if c.isspace():
            k += 1
        elif (c.isascii() and c.isalpha()) or c == "_":
            j = k
            while j < len(cs) and ((cs[j].isascii() and cs[j].isalnum()) or cs[j] == "_"):
                j += 1
            out.append(_Tok("Name", cs[k:j]))
            k = j
        elif (c.isascii() and c.isdigit()) or (c == "." and k + 1 < len(cs) and cs[k + 1] in "0123456789"):
            j = k
            while j < len(cs) and (cs[j] in "0123456789._"):
                j += 1
            out.append(_Tok("Num", cs[k:j].replace("_", "")))
            k = j
        elif c in "\"'":
            s: list[str] = []
            k += 1
            while True:
                if k >= len(cs):
                    raise StoreError("a text lacks its closing quote")
                x = cs[k]
                if x == "\\":
                    s.append(cs[k + 1 : k + 2])
                    k += 2
                elif x == c:
                    k += 1
                    break
                else:
                    s.append(x)
                    k += 1
            out.append(_Tok("Text", "".join(s)))
        else:
            two = cs[k : k + 2]
            op = two if two in ("**", "==", "!=", "<=", ">=") else c
            if op not in _OPS:
                raise StoreError(f"{debug(op)} is not read in an expression")
            k += len(op)
            out.append(_Tok("Op", op))
    return out


@dataclass(frozen=True)
class _Row:
    """An Excel formula of the row."""

    text: str


@dataclass(frozen=True)
class _Col:
    """A column of the table (`pl.col("x")`), before anything is done with it."""

    name: str


@dataclass(frozen=True)
class _When:
    """The pieces of `pl.when(c).then(a)…`: the conditions with their values, and the rest."""

    arms: list[tuple[str, str]]
    rest: str | None


@dataclass(frozen=True)
class _Space:
    """`pl` itself or a namespace (`str`, `dt`) of something."""

    name: str
    of: _E | None


@dataclass(frozen=True)
class _Method:
    """A method looked up, not called yet."""

    of: _E
    name: str


@dataclass(frozen=True)
class _Whole:
    """An aggregation of a column, before `.over`: Excel's function and the column."""

    function: str
    column: str


_E = _Row | _Col | _When | _Space | _Method | _Whole


def _quoted(s: str) -> str:
    return '"' + s.replace('"', '""') + '"'


_WHOLE = {"sum": "SUM", "mean": "AVERAGE", "min": "MIN", "max": "MAX", "median": "MEDIAN", "count": "COUNT",
          "len": "ROWS"}  # fmt: skip
_OVER = {"SUM": "SUMIFS", "AVERAGE": "AVERAGEIFS", "MIN": "MINIFS", "MAX": "MAXIFS"}
_SIMPLE = {"abs": "ABS({x})", "sqrt": "SQRT({x})", "exp": "EXP({x})", "floor": "INT({x})", "is_null": "ISBLANK({x})",
           "is_not_null": "NOT(ISBLANK({x}))"}  # fmt: skip


@dataclass
class _P:
    t: list[_Tok]
    table: str
    k: int = 0

    def peek(self) -> _Tok | None:
        return self.t[self.k] if self.k < len(self.t) else None

    def op(self, o: str) -> bool:
        if self.peek() == _Tok("Op", o):
            self.k += 1
            return True
        return False

    def need(self, o: str) -> None:
        if not self.op(o):
            raise StoreError(f"{debug(o)} is missing")

    def row(self, e: _E) -> str:
        if isinstance(e, _Row):
            return e.text
        if isinstance(e, _Col):
            return f"[@{e.name}]"
        if isinstance(e, _Whole):
            return f"{e.function}({self.table}[{e.column}])"
        if isinstance(e, _When):
            out = e.rest if e.rest is not None else '""'
            for c, v in reversed(e.arms):
                out = f"IF({c},{v},{out})"
            return out
        raise StoreError("an expression stops half-way")

    def expr(self) -> str:
        return self.row(self.or_())

    def binary(self, ops: tuple[str, ...], nxt: Callable[[], _E], made: Callable[[str, str, str], str]) -> _E:
        left = nxt()
        while True:
            o = next((o for o in ops if self.peek() == _Tok("Op", o)), None)
            if o is None:
                return left
            self.k += 1
            right = nxt()
            a = self.row(left)
            left = _Row(made(o, a, self.row(right)))

    def or_(self) -> _E:
        return self.binary(("|",), self.and_, lambda _, a, b: f"OR({a},{b})")

    def and_(self) -> _E:
        return self.binary(("&",), self.compare, lambda _, a, b: f"AND({a},{b})")

    def compare(self) -> _E:
        return self.binary(
            ("==", "!=", "<=", ">=", "<", ">"), self.sum, lambda o, a, b: f"{a}{ {'==': '=', '!=': '<>'}.get(o, o) }{b}"
        )

    def sum(self) -> _E:
        return self.binary(("+", "-"), self.product, lambda o, a, b: f"{a}{o}{b}")

    def product(self) -> _E:
        def made(o: str, a: str, b: str) -> str:
            if o == "%":
                return f"MOD({a},{b})"
            return f"{a}{o}({b})" if o == "/" and any(x in b for x in "+-*/") else f"{a}{o}{b}"

        return self.binary(("*", "/", "%"), self.unary, made)

    def unary(self) -> _E:
        if self.op("-"):
            return _Row(f"-{self.row(self.unary())}")
        if self.op("~"):
            return _Row(f"NOT({self.row(self.unary())})")
        return self.power()

    def power(self) -> _E:
        base = self.postfix()
        if self.op("**"):
            exp = self.unary()
            b = self.row(base)
            return _Row(f"{b}^{self.row(exp)}")
        return base

    def args(self) -> list[tuple[str | None, str]]:
        out: list[tuple[str | None, str]] = []
        if self.op(")"):
            return out
        while True:
            named: str | None = None
            a = self.t[self.k] if self.k < len(self.t) else None
            b = self.t[self.k + 1] if self.k + 1 < len(self.t) else None
            if a is not None and a.kind == "Name" and b == _Tok("Op", "="):
                self.k += 2
                named = a.text
            out.append((named, self.expr()))
            if self.op(")"):
                return out
            self.need(",")

    def atom(self) -> _E:
        t = self.peek()
        if t is None:
            raise StoreError("the expression ends too soon")
        if t.kind == "Num":
            self.k += 1
            return _Row(t.text)
        if t.kind == "Text":
            self.k += 1
            return _Row(_quoted(t.text))
        if t.kind == "Name" and t.text in ("True", "False"):
            self.k += 1
            return _Row(t.text.upper())
        if t.kind == "Name" and t.text in ("pl", "polars"):
            self.k += 1
            return _Space("pl", None)
        if t == _Tok("Op", "("):
            self.k += 1
            e = self.or_()
            self.need(")")
            return _Row(f"({self.row(e)})")
        raise StoreError(f"{t.debug()} is not read here")

    def postfix(self) -> _E:
        e = self.atom()
        while True:
            if self.op("."):
                t = self.peek()
                if t is None or t.kind != "Name":
                    raise StoreError("a name is missing after the dot")
                self.k += 1
                n = t.text
                spaced = isinstance(e, _Space | _When | _Row | _Col | _Whole) and e != _Space("pl", None)
                e = _Space(n, e) if n in ("str", "dt") and spaced else _Method(e, n)
            elif self.op("("):
                args = self.args()
                if not isinstance(e, _Method):
                    raise StoreError("only a function or method is called")
                e = self.call(e.of, e.name, args)
            else:
                return e

    def call(self, of: _E, name: str, args: list[tuple[str | None, str]]) -> _E:
        def arg(k: int) -> str:
            if k < len(args):
                return args[k][1]
            raise StoreError(f".{name} needs its argument")

        def text(k: int) -> str | None:
            if k >= len(args):
                return None
            v = args[k][1]
            return v[1:-1].replace('""', '"') if len(v) >= 2 and v.startswith('"') and v.endswith('"') else None

        if of == _Space("pl", None):
            if name == "col":
                c = text(0)
                if c is None:
                    raise StoreError("pl.col takes the name of a column, in quotes")
                return _Col(c)
            if name == "lit":
                return _Row(arg(0))
            if name == "when":
                return _When([(arg(0), "")], None)
            raise StoreError(f"pl.{name} has no formula in Excel")
        if isinstance(of, _When) and of.rest is None:
            arms = list(of.arms)
            if name == "then" and arms and not arms[-1][1]:
                arms[-1] = (arms[-1][0], arg(0))
                return _When(arms, None)
            if name == "when":
                arms.append((arg(0), ""))
                return _When(arms, None)
            if name == "otherwise":
                return _When(arms, arg(0))
            raise StoreError(f".{name} after pl.when is not read")
        if isinstance(of, _Space) and of.name == "str" and of.of is not None:
            return self._str(self.row(of.of), name, args, arg, text)
        if isinstance(of, _Space) and of.name == "dt" and of.of is not None:
            x = self.row(of.of)
            got = {"year": "YEAR", "month": "MONTH", "day": "DAY"}.get(name)
            if got is None:
                raise StoreError(f".dt.{name} has no formula in Excel")
            return _Row(f"{got}({x})")
        if isinstance(of, _Whole) and name == "over":
            g = text(0)
            if g is None:
                raise StoreError(".over takes the name of a column, in quotes")
            t, f, c = self.table, of.function, of.column
            if f in _OVER:
                return _Row(f"{_OVER[f]}({t}[{c}],{t}[{g}],[@{g}])")
            if f in ("COUNT", "ROWS"):
                return _Row(f"COUNTIFS({t}[{g}],[@{g}])")
            raise StoreError(f"{f} of a group has no formula in Excel")
        if isinstance(of, _Col) and name in _WHOLE:
            return _Whole(_WHOLE[name], of.name)
        x = self.row(of)
        if name in _SIMPLE:
            return _Row(_SIMPLE[name].replace("{x}", x))
        if name == "round":
            return _Row(f"ROUND({x},{args[0][1] if args else '0'})")
        if name == "log":
            return _Row(f"LN({x})" if not args else f"LOG({x},{arg(0)})")
        if name == "fill_null":
            return _Row(f"IF(ISBLANK({x}),{arg(0)},{x})")
        if name == "alias":
            return _Row(x)
        raise StoreError(f".{name} has no formula in Excel")

    @staticmethod
    def _str(
        x: str,
        name: str,
        args: list[tuple[str | None, str]],
        arg: Callable[[int], str],
        text: Callable[[int], str | None],
    ) -> _E:
        if name == "to_uppercase":
            return _Row(f"UPPER({x})")
        if name == "to_lowercase":
            return _Row(f"LOWER({x})")
        if name == "len_chars":
            return _Row(f"LEN({x})")
        if name == "strip_chars":
            return _Row(f"TRIM({x})")
        if name == "contains":
            literal = any(k == "literal" and v == "TRUE" for k, v in args)
            plain = text(0)
            if literal or (plain is not None and not any(c in plain for c in ".*+?[(^$|\\")):
                return _Row(f"ISNUMBER(SEARCH({arg(0)},{x}))")
        if name == "starts_with":
            a = arg(0)
            return _Row(f"LEFT({x},LEN({a}))={a}")
        raise StoreError(f".str.{name} has no formula in Excel")


def formula(expr: str, table: str) -> str:
    """The Excel formula of a Polars expression of the table `table`.

    With `=`, columns of the row as `[@name]`, whole columns as `Table[name]`.
    """
    t = _tokens(expr)
    p = _P(t, table)
    out = p.expr()
    if p.k != len(t):
        raise StoreError(f"the expression goes on after {out}")
    return f"={out}"
