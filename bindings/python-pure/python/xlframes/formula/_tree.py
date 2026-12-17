# SPDX-License-Identifier: MIT OR Apache-2.0
"""The tree of a formula, lossless: every character of the source is kept.

The same tree as `xl_formula::Expr` of the Rust engine: whitespace, the spelling of
numbers and the case of names survive, so `str(parse(text)) == text` for every formula
the parser accepts.
"""

from __future__ import annotations

from enum import Enum
from typing import Annotated, Literal, assert_never

from pydantic import BaseModel, ConfigDict, Field


class BinaryOp(Enum):
    """A binary operator."""

    RANGE = "range"
    INTERSECT = "intersect"
    UNION = "union"
    POW = "pow"
    MUL = "mul"
    DIV = "div"
    ADD = "add"
    SUB = "sub"
    CONCAT = "concat"
    EQ = "eq"
    NE = "ne"
    LT = "lt"
    GT = "gt"
    LE = "le"
    GE = "ge"


class RefKind(Enum):
    """What a reference covers: `A1`, `A:C` or `1:3`."""

    CELL = "cell"
    COLUMNS = "columns"
    ROWS = "rows"


class _Node(BaseModel):
    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")


class Number(_Node):
    """A number literal exactly as written (`1.50`, `1E+3`)."""

    kind: Literal["number"] = "number"
    text: str


class Str(_Node):
    """A string literal with its quotes and doubled inner quotes."""

    kind: Literal["str"] = "str"
    text: str


class Bool(_Node):
    """`TRUE` or `FALSE` in the case written."""

    kind: Literal["bool"] = "bool"
    text: str


class Error(_Node):
    """An error literal such as `#N/A`, possibly qualified (`Sheet1!#REF!`)."""

    kind: Literal["error"] = "error"
    text: str


class Ref(_Node):
    """A cell, column or row reference; `prefix` is the qualifier with its `!`."""

    kind: Literal["ref"] = "ref"
    prefix: str | None
    ref_kind: RefKind
    text: str


class Name(_Node):
    """A defined name, possibly qualified."""

    kind: Literal["name"] = "name"
    prefix: str | None
    text: str


class Structured(_Node):
    """A structured reference: optional table name and the bracket part."""

    kind: Literal["structured"] = "structured"
    table: str | None
    spec: str


class Call(_Node):
    """A function call; omitted arguments are `Missing`."""

    kind: Literal["call"] = "call"
    name: str
    args: tuple[Expr, ...]


class Apply(_Node):
    """The call of a computed function value: `LAMBDA(x,x+1)(5)`."""

    kind: Literal["apply"] = "apply"
    callee: Expr
    args: tuple[Expr, ...]


class Unary(_Node):
    """A prefix operator `-`, `+` or `@`."""

    kind: Literal["unary"] = "unary"
    op: Literal["-", "+", "@"]
    expr: Expr


class Postfix(_Node):
    """A postfix operator `%` or `#` (spill range)."""

    kind: Literal["postfix"] = "postfix"
    expr: Expr
    op: Literal["%", "#"]


class Binary(_Node):
    """A binary operation; `op_text` is the operator as written (whitespace for an intersection)."""

    kind: Literal["binary"] = "binary"
    op: BinaryOp
    op_text: str
    lhs: Expr
    rhs: Expr


class Paren(_Node):
    """An expression in parentheses."""

    kind: Literal["paren"] = "paren"
    expr: Expr


class Array(_Node):
    """An array constant `{1,2;3,4}` as rows of elements."""

    kind: Literal["array"] = "array"
    rows: tuple[tuple[Expr, ...], ...]


class Missing(_Node):
    """An omitted function argument or array element."""

    kind: Literal["missing"] = "missing"


class Spaced(_Node):
    """Whitespace around an expression that carries no meaning."""

    kind: Literal["spaced"] = "spaced"
    before: str
    expr: Expr
    after: str


Expr = Annotated[
    Number
    | Str
    | Bool
    | Error
    | Ref
    | Name
    | Structured
    | Call
    | Apply
    | Unary
    | Postfix
    | Binary
    | Paren
    | Array
    | Missing
    | Spaced,
    Field(discriminator="kind"),
]

for _model in (Call, Apply, Unary, Postfix, Binary, Paren, Array, Spaced):
    _model.model_rebuild()


def unspaced(e: Expr) -> Expr:
    """The expression without insignificant whitespace wrappers."""
    while isinstance(e, Spaced):
        e = e.expr
    return e


def children(e: Expr) -> tuple[Expr, ...]:
    """The direct parts of an expression, in source order."""
    match e:
        case Call(args=args):
            return args
        case Apply(callee=callee, args=args):
            return (callee, *args)
        case Unary(expr=x) | Postfix(expr=x) | Paren(expr=x) | Spaced(expr=x):
            return (x,)
        case Binary(lhs=lhs, rhs=rhs):
            return (lhs, rhs)
        case Array(rows=rows):
            return tuple(x for row in rows for x in row)
        case _:
            return ()


def walk(e: Expr) -> list[Expr]:
    """This node and all below it, parents first."""
    out: list[Expr] = []
    stack: list[Expr] = [e]
    while stack:
        x = stack.pop()
        out.append(x)
        stack.extend(reversed(children(x)))
    return out


def functions(e: Expr) -> list[str]:
    """Names of the functions called, upper case, in order of first appearance."""
    out: list[str] = []
    for x in walk(e):
        if isinstance(x, Call):
            n = x.name.upper()
            if n not in out:
                out.append(n)
    return out


def to_text(e: Expr) -> str:
    """The formula as text: the source it was parsed from.

    Iterative, so that a long chain of operators (a tree as deep as the formula is long)
    prints without recursion.
    """
    out: list[str] = []
    stack: list[Expr | str] = [e]
    while stack:
        x = stack.pop()
        if isinstance(x, str):
            out.append(x)
            continue
        stack.extend(reversed(_pieces(x)))
    return "".join(out)


def _args(args: tuple[Expr, ...]) -> list[Expr | str]:
    out: list[Expr | str] = ["("]
    for i, a in enumerate(args):
        if i:
            out.append(",")
        out.append(a)
    out.append(")")
    return out


def _pieces(e: Expr) -> list[Expr | str]:
    """The text of a node as its literal pieces and its parts, in order."""
    match e:
        case Number(text=t) | Str(text=t) | Bool(text=t) | Error(text=t):
            return [t]
        case Ref(prefix=p, text=t) | Name(prefix=p, text=t):
            return [(p or "") + t]
        case Structured(table=t, spec=sp):
            return [(t or "") + sp]
        case Call(name=name, args=args):
            return [name, *_args(args)]
        case Apply(callee=callee, args=args):
            return [callee, *_args(args)]
        case Unary(op=op, expr=x):
            return [op, x]
        case Postfix(expr=x, op=op):
            return [x, op]
        case Binary(op_text=op_text, lhs=lhs, rhs=rhs):
            return [lhs, op_text, rhs]
        case Paren(expr=x):
            return ["(", x, ")"]
        case Array(rows=rows):
            out: list[Expr | str] = ["{"]
            for r, row in enumerate(rows):
                if r:
                    out.append(";")
                for c, x in enumerate(row):
                    if c:
                        out.append(",")
                    out.append(x)
            out.append("}")
            return out
        case Missing():
            return []
        case Spaced(before=b, expr=x, after=a):
            return [b, x, a]
        case _:  # pragma: no cover - every kind of node has its case
            assert_never(e)
