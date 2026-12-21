# SPDX-License-Identifier: MIT OR Apache-2.0
"""Plans of the formula engine as Python source for Polars (`xl_engine::pycode`).

Every node of a plan becomes the Polars call of the same name (see `xlframes.engine._exec`).
A part used more than once, or a part so deeply nested that Python's parser would refuse it,
is assigned to a variable first. The text is that of the Rust side, character for character.
"""

from __future__ import annotations

import math

from xlframes.engine._ir import DataType, Expr, F, Lit, Op, Plan, Series, rust_debug

from ._said import StoreError

__all__ = ["MAX_HEIGHT", "plan_python", "quote"]

#: How deep an inline expression may nest before it gets a variable (Python's parser stops at
#: 200 levels of brackets; every level here costs one or two).
MAX_HEIGHT = 24

_OPS = {
    Op.PLUS: "+", Op.MINUS: "-", Op.MULTIPLY: "*", Op.TRUE_DIVIDE: "/", Op.MODULUS: "%", Op.EQ: "==",
    Op.NOT_EQ: "!=", Op.LT: "<", Op.LT_EQ: "<=", Op.GT: ">", Op.GT_EQ: ">=", Op.AND: "&", Op.OR: "|",
}  # fmt: skip

_DTYPES = {
    DataType.BOOLEAN: "pl.Boolean", DataType.INT64: "pl.Int64", DataType.UINT32: "pl.UInt32",
    DataType.FLOAT64: "pl.Float64", DataType.STRING: "pl.String",
}  # fmt: skip

_SERIES_DTYPES = {"f64": "pl.Float64", "i64": "pl.Int64", "str": "pl.String", "bool": "pl.Boolean"}


def plan_python(plan: Plan, df: str, out: str, prefix: str) -> list[str]:
    """A plan as statements.

    `df` is a Polars DataFrame with the plan's input columns: the steps add columns to it, and
    the outputs end up in the DataFrame `out`, which holds the plan's outputs and nothing else.
    `prefix` begins the names of the helper variables.
    """
    if not plan.outputs:
        raise StoreError("a plan without outputs")
    w = _Writer(prefix)
    w.count(plan)
    steps = [[(n, w.expr(e)) for n, e in step] for step in plan.steps]
    outputs = [(n, w.expr(e)) for n, e in plan.outputs]
    lines = w.statements
    for step in steps:
        lines.append(f"{df} = {df}.with_columns(")
        lines.extend(f"    {code}.alias({quote(name)})," for name, code in step)
        lines.append(")")
    lines.append(f"{out} = {df}.with_columns(")
    lines.extend(f"    {code}.alias({quote(name)})," for name, code in outputs)
    lines.append(f").select({', '.join(quote(n) for n, _ in outputs)})")
    return lines


def _control(c: str) -> bool:
    """Rust's `char::is_control`: the characters of the category Cc."""
    n = ord(c)
    return n < 0x20 or 0x7F <= n <= 0x9F


def quote(s: str) -> str:
    """A Python string literal of `s`, as the Rust side writes it.

    Besides the quote and the backslash, every character that would end a line, or that is no
    character to show, is written as its escape.
    """
    out = ['"']
    for c in s:
        if c == '"':
            out.append('\\"')
        elif c == "\\":
            out.append("\\\\")
        elif c == "\n":
            out.append("\\n")
        elif c == "\r":
            out.append("\\r")
        elif c == "\t":
            out.append("\\t")
        elif _control(c):
            out.append(f"\\x{ord(c):02x}")
        elif c in "\u2028\u2029":
            out.append(f"\\u{ord(c):04x}")
        else:
            out.append(c)
    out.append('"')
    return "".join(out)


def comment(s: str) -> str:
    """A text in a comment of a program, so that a name never becomes code.

    What would end the line (or is no character to show) becomes a space.
    """
    return "".join(" " if _control(c) or c in "\u2028\u2029" else c for c in s)


def doc(s: str) -> str:
    """A text in a docstring: as in a comment, and neither a quote nor a backslash (an escape)."""
    return comment(s).replace('"', "'").replace("\\", "/")


def _float(x: float) -> str:
    if math.isnan(x):
        return 'float("nan")'
    if math.isinf(x):
        return 'float("inf")' if x > 0 else 'float("-inf")'
    if x == math.floor(x) and abs(x) < 1e15:
        return f"{x:.1f}"
    return rust_debug(x)


def _bool(x: bool) -> str:  # noqa: FBT001 - a value
    return "True" if x else "False"


def _one(kind: str, v: float | int | str | bool | None) -> str:  # noqa: FBT001, PYI041 - a value of a series; beartype takes no int for float
    if v is None:
        return "None"
    if isinstance(v, bool):
        return _bool(v)
    if isinstance(v, str):
        return quote(v)
    if kind == "i64":
        return str(int(v))
    return _float(float(v))


def _series(s: Series) -> str:
    items = ", ".join(_one(s.kind, v) for v in s.values)
    return f"pl.Series({quote(s.name)}, [{items}], dtype={_SERIES_DTYPES[s.kind]})"


def _literal(x: Lit) -> str:
    v = x.value
    if x.kind == "null" or v is None:
        return "pl.lit(None)"
    if isinstance(v, Series):
        return f"pl.lit({_series(v)})"
    if isinstance(v, bool):
        return f"pl.lit({_bool(v)})"
    if isinstance(v, str):
        return f"pl.lit({quote(v)})"
    if x.kind == "f64":
        return f"pl.lit({_float(float(v))})"
    dtype = {"i32": "pl.Int32", "i64": "pl.Int64", "u32": "pl.UInt32", "u64": "pl.UInt64"}[x.kind]
    return f"pl.lit({v}, dtype={dtype})"


def _params(f: F) -> list[str]:
    """The wire's parameters after the argument list (`,true,"Float64"` → `["true", "Float64"]`)."""
    return [p.strip('"') for p in f.params.split(",")[1:]] if f.params else []


def _function(f: F, a: list[str]) -> str:
    """`receiver.method(arguments…)` for a function of the plan; `a[0]` is the receiver."""
    p = _params(f)

    def flag(k: int) -> str:
        return _bool(p[k] == "true")

    def call(name: str, extra: str = "") -> str:
        args = [*a[1:], extra] if extra else a[1:]
        return f"{a[0]}.{name}({', '.join(args)})"

    name = f.name
    if name in ("any", "all"):
        return call(name, f"ignore_nulls={flag(0)}")
    if name in ("cum_sum", "cum_prod", "cum_min", "cum_max"):
        return call(name, f"reverse={flag(0)}")
    if name == "replace_strict":
        # The arguments are old, new and, if there is one, the default.
        extra: list[str] = []
        if p[0] == "true":
            extra.append(f"default={a[3]}")
        if p[1] != "null":
            extra.append(f"return_dtype={_DTYPES[DataType(p[1])]}")
        return f"{a[0]}.replace_strict({a[1]}, {a[2]}{', ' if extra else ''}{', '.join(extra)})"
    if name == "search_sorted":
        return call(name, f'side="{p[0]}", descending={flag(1)}')
    if name in ("gather", "get"):
        return call(name, f"null_on_oob={flag(0)}")
    if name == "str.contains":
        return f"{a[0]}.str.contains({a[1]}, literal=False, strict={flag(0)})"
    if name == "str.replace_all":
        return f"{a[0]}.str.replace_all({a[1]}, {a[2]}, literal={flag(0)})"
    if name == "str.extract":
        return f"{a[0]}.str.extract({a[1]}, group_index={p[0]})"
    if name == "str.split":
        return f"{a[0]}.str.split({a[1]}, literal=True)"
    if name == "str.find_literal":
        return f"{a[0]}.str.find({a[1]}, literal=True)"
    if name in ("str.head", "str.tail", "str.slice", "str.strip_chars", "str.to_lowercase", "str.to_uppercase",
                "str.len_chars", "list.first"):  # fmt: skip
        return f"{a[0]}.{name}({', '.join(a[1:])})"
    if name in ("min_horizontal", "max_horizontal"):
        return f"pl.{name}({', '.join(a)})"
    return call(name)


class _Writer:
    def __init__(self, prefix: str) -> None:
        self.prefix = prefix
        #: How often each node is used.
        self.uses: dict[int, int] = {}
        #: The code of each node written, and its height inline (0 for a variable).
        self.done: dict[int, tuple[str, int]] = {}
        self.statements: list[str] = []
        #: Kept so that no address is reused while the plan is written.
        self.keep: list[Expr] = []
        self.variables = 0

    def count(self, plan: Plan) -> None:
        """Count the uses of every node, over the whole plan."""
        seen: set[int] = set()
        stack: list[Expr] = [e for step in plan.steps for _, e in step] + [e for _, e in plan.outputs]
        # Every root is used once by its statement; a node reached again is used again.
        for r in stack:
            self.uses[id(r)] = self.uses.get(id(r), 0) + 1
        while stack:
            e = stack.pop()
            if id(e) in seen:
                continue
            seen.add(id(e))
            for c in e.args:
                self.uses[id(c)] = self.uses.get(id(c), 0) + 1
                stack.append(c)

    def expr(self, root: Expr) -> str:
        """The code of an expression, its nodes written (bottom-up, without recursion)."""
        stack: list[tuple[Expr, bool]] = [(root, False)]
        while stack:
            e, ready = stack.pop()
            if id(e) in self.done:
                continue
            if not ready and any(id(c) not in self.done for c in e.args):
                stack.append((e, True))
                stack.extend((c, False) for c in reversed(e.args))
                continue
            code, height = self._write(e)
            d = e.data
            trivial = e.kind == "col" or (isinstance(d, Lit) and d.kind != "series")
            shared = self.uses.get(id(e), 1) > 1
            big = isinstance(d, Lit) and isinstance(d.value, Series) and len(d.value.values) > 8
            if not trivial and (shared or height >= MAX_HEIGHT or big):
                name = f"{self.prefix}{self.variables}"
                self.variables += 1
                self.statements.append(f"{name} = {code}")
                self.done[id(e)] = (name, 0)
            else:
                self.done[id(e)] = (code, height)
            self.keep.append(e)
        return self.done[id(root)][0]

    def _write(self, e: Expr) -> tuple[str, int]:
        parts = [self.done[id(x)] for x in e.args]
        d = e.data
        if e.kind == "col" and isinstance(d, str):
            return f"pl.col({quote(d)})", 0
        if e.kind == "lit" and isinstance(d, Lit):
            return _literal(d), 0
        height = 1 + max((h for _, h in parts), default=0)
        codes = [c for c, _ in parts]
        if e.kind == "bin" and isinstance(d, Op):
            return f"({codes[0]} {_OPS[d]} {codes[1]})", height
        if e.kind == "when":
            return f"pl.when({codes[0]}).then({codes[1]}).otherwise({codes[2]})", height
        if e.kind == "cast" and isinstance(d, DataType):
            return f"{codes[0]}.cast({_DTYPES[d]}, strict=False)", height
        if e.kind == "fn" and isinstance(d, F):
            return _function(d, codes), height
        raise StoreError(f"a {e.kind} node holding {d!r}")  # pragma: no cover - the builders make no other nodes
