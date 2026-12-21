# SPDX-License-Identifier: MIT OR Apache-2.0
r"""How a table is made from others, as a list of steps (`crates/xl-engine/src/query.rs`).

Power Query's »Angewendete Schritte«: `{"steps": [...], "chart": …}` in the note's `derived`.

    {"op": "source",  "table": "Bestellungen"}
    {"op": "join",    "table": "Kunden", "on": [["kunde_id", "id"]], "how": "left" | "inner"}
    {"op": "filter",  "when": "pl.col(\"menge\") > 2"}
    {"op": "add",     "name": "netto", "expr": "pl.col(\"betrag\") / 1.19"}
    {"op": "select",  "columns": ["a", "b"]}
    {"op": "drop",    "columns": ["c"]}
    {"op": "rename",  "columns": {"alt": "neu"}}
    {"op": "cast",    "column": "menge", "dtype": "Int32"}
    {"op": "group",   "by": ["region"], "every": {"datum": "month"}, "values": [...]}
    {"op": "unnest" | "nest" | "explode" | "implode" | "split" | "unpivot" | "pivot", …}
    {"op": "sort",    "by": [{"column": "summe", "desc": true}]}
    {"op": "unique",  "columns": ["region"]}
    {"op": "head",    "n": 10}
    {"op": "concat",  "tables": ["Januar", "Februar"]}

The first step is a `source`. The older form of a table made from others (`source`, `join`,
`filter`, `group`, `every`, `values`, `sort`) is the same as these steps in this order
(`steps_of`).

JSON values are those of `_json`: a `serde_json::Value` indexed by a key that is not there is
null (`at`), and a key removed from an object leaves the last key in its place
(`swap_remove`, as serde_json's `Map::remove` does with `preserve_order`).
"""

from __future__ import annotations

import copy

from xlframes.regions._text import WHITESPACE, debug, is_alphanumeric, trim

from ._backend import StoreError
from ._json import JsonValue

__all__ = [
    "OPS",
    "array",
    "at",
    "column_renamed",
    "expr_renamed",
    "names_column",
    "normalized",
    "obj",
    "sources",
    "steps_of",
    "swap_remove",
    "table_renamed",
    "valid",
]  # fmt: skip

#: The ways a step can be.
OPS = ("source", "join", "filter", "add", "select", "drop", "rename", "cast", "group", "unnest", "nest", "explode",
       "implode", "split", "unpivot", "pivot", "sort", "unique", "head", "concat")  # fmt: skip


def at(v: object, key: str | int) -> object:
    """`v[key]` of serde_json: null where `v` is no object (no array) or has no such key."""
    if isinstance(key, str):
        if isinstance(v, dict):
            mapped: dict[str, object] = v  # pyright: ignore[reportUnknownVariableType]
            return mapped.get(key)
        return None
    if isinstance(v, list):
        items: list[object] = v  # pyright: ignore[reportUnknownVariableType]
        return items[key] if 0 <= key < len(items) else None
    return None


def array(v: object) -> list[object]:
    """`v.as_array().into_iter().flatten()`: its items where it is an array, else none."""
    if isinstance(v, list):
        items: list[object] = v  # pyright: ignore[reportUnknownVariableType]
        return items
    return []


def obj(v: object) -> dict[str, object] | None:
    """`v.as_object_mut()`: the object itself (to change it in place), None where it is none."""
    if isinstance(v, dict):
        mapped: dict[str, object] = v  # pyright: ignore[reportUnknownVariableType]
        return mapped
    return None


def swap_remove(o: dict[str, object], key: str) -> object:
    """`Map::remove` of serde_json with `preserve_order`: the last entry takes the place of the one removed."""
    if key not in o:
        return None
    keys = list(o)
    k = keys.index(key)
    value = o[key]
    last = keys[-1]
    if last == key:
        del o[key]
        return value
    moved = o.pop(last)
    items = list(o.items())
    items[k] = (last, moved)
    o.clear()
    o.update(items)
    return value


def steps_of(spec: JsonValue) -> list[object]:
    """The steps a table is made by, from either form."""
    if isinstance(at(spec, "steps"), list):
        return copy.deepcopy(array(at(spec, "steps")))
    out: list[object] = []
    t = at(spec, "source")
    if isinstance(t, str):
        out.append({"op": "source", "table": t})
    join = obj(at(spec, "join"))
    if join is not None and isinstance(join.get("table"), str):
        j = copy.deepcopy(join)
        j["op"] = "join"
        out.append(j)
    f = at(spec, "filter")
    if isinstance(f, str) and trim(f):
        out.append({"op": "filter", "when": f})
    by = copy.deepcopy(array(at(spec, "group")))
    values = copy.deepcopy(array(at(spec, "values")))
    if by or values:
        g: dict[str, object] = {"op": "group", "by": by, "values": values}
        every = at(spec, "every")
        if isinstance(every, dict):
            g["every"] = copy.deepcopy(every)  # pyright: ignore[reportUnknownArgumentType]
        out.append(g)
    sort = at(spec, "sort")
    if isinstance(sort, list) and sort:
        out.append({"op": "sort", "by": copy.deepcopy(sort)})  # pyright: ignore[reportUnknownArgumentType]
    return out


def normalized(spec: JsonValue) -> dict[str, object]:
    """The form the backends take: `{"steps": [...]}` with what else the spec says (its chart)."""
    out: dict[str, object] = {"steps": steps_of(spec)}
    if isinstance(spec, dict):
        for k, v in spec.items():
            if k not in ("source", "join", "filter", "group", "every", "values", "sort", "steps"):
                out[k] = copy.deepcopy(v)
    return out


def sources(steps: list[object]) -> list[str]:
    """The tables the steps read: the source, what is joined, what is put below."""
    out: list[str] = []
    for s in steps:
        op = at(s, "op")
        if op in ("source", "join"):
            t = at(s, "table")
            if isinstance(t, str):
                out.append(t)
        elif op == "concat":
            out.extend(t for t in array(at(s, "tables")) if isinstance(t, str))
    # `Vec::dedup`: what follows the same name is taken away.
    return [t for k, t in enumerate(out) if k == 0 or out[k - 1] != t]


def valid(steps: list[object]) -> None:
    """Whether the steps are written as they must be (before they are kept); raises why not."""
    if not steps:
        raise StoreError("a table made from others needs its steps: the first is a source")
    first = steps[0]
    if at(first, "op") != "source" or not isinstance(at(first, "table"), str):
        raise StoreError('the first step is a source: {"op": "source", "table": …}')
    for k, s in enumerate(steps):
        op = at(s, "op")
        op = op if isinstance(op, str) else ""

        def need(key: str, k: int = k, s: object = s, op: str = op) -> None:
            if at(s, key) is None:
                raise StoreError(f"step {k + 1} ({op}) needs `{key}`")

        if op == "source":
            if k > 0:
                raise StoreError(f"step {k + 1}: only the first step is a source")
            need("table")
        elif op == "join":
            if not isinstance(at(s, "relation"), str):
                need("table")
                need("on")
        elif op == "filter":
            need("when")
        elif op == "add":
            need("name")
            need("expr")
        elif op in ("select", "drop", "rename", "nest"):
            need("columns")
        elif op == "cast":
            need("column")
            need("dtype")
        elif op in ("sort", "implode"):
            need("by")
        elif op == "head":
            need("n")
        elif op == "concat":
            need("tables")
        elif op in ("unnest", "explode", "split"):
            need("column")
        elif op == "unpivot":
            need("on")
        elif op == "pivot":
            need("on")
            need("values")
        elif op not in ("group", "unique"):
            raise StoreError(f"step {k + 1}: {debug(op)} is no step; there are {', '.join(OPS)}")


def _named_in(s: object) -> list[str]:
    """The names of columns a step names (of the frame before it), where they stand."""
    out: list[str] = []

    def push(v: object) -> None:
        if isinstance(v, str):
            out.append(v)

    for key in ("column", "values"):
        push(at(s, key))
    if at(s, "op") not in ("group", "pivot"):
        push(at(s, "on"))
    for key in ("columns", "by", "on"):
        for v in array(at(s, key)):
            push(v)
            push(at(v, "column"))
            push(at(v, 0))
    columns = at(s, "columns")
    if isinstance(columns, dict):
        mapped: dict[str, object] = columns  # pyright: ignore[reportUnknownVariableType]
        out.extend(mapped)
    for v in array(at(s, "values")):
        c = at(v, "column")
        if isinstance(c, str):
            out.append(c)
    return out


def names_column(steps: list[object], table: str, column: str) -> bool:
    """Whether the steps name the column `column` of the table `table` (where it is read)."""
    own = False
    for s in steps:
        op = at(s, "op")
        if op == "source":
            own = at(s, "table") == table
        elif op == "join" and at(s, "table") == table and any(at(p, 1) == column for p in array(at(s, "on"))):
            return True
        texts = [e for e in (at(s, "when"), at(s, "expr")) if isinstance(e, str)]
        if own and (column in _named_in(s) or any(f'"{column}"' in e or f"'{column}'" in e for e in texts)):
            return True
    return False


def table_renamed(steps: list[object], from_: str, to: str) -> list[object]:
    """The steps with the table `from_` named `to`."""
    out: list[object] = []
    for step in steps:
        s = copy.deepcopy(step)
        d = obj(s)
        if d is not None and d.get("table") == from_:
            d["table"] = to
        tables = at(s, "tables")
        if isinstance(tables, list):
            listed: list[object] = tables  # pyright: ignore[reportUnknownVariableType]
            for k, t in enumerate(listed):
                if t == from_:
                    listed[k] = to
        out.append(s)
    return out


def column_renamed(steps: list[object], table: str, from_: str, to: str) -> list[object]:
    """The steps with the column `from_` of the source named `to` (until a step names it otherwise)."""
    own = False
    out: list[object] = []
    for step in steps:
        s = copy.deepcopy(step)
        out.append(s)
        if not isinstance(s, dict):
            continue
        d: dict[str, object] = s  # pyright: ignore[reportUnknownVariableType]
        op = d.get("op")
        if op == "source":
            own = d.get("table") == table
        elif op == "join" and d.get("table") == table:
            for p in array(d.get("on")):
                if isinstance(p, list) and len(p) > 1 and p[1] == from_:  # pyright: ignore[reportUnknownArgumentType]
                    p[1] = to
            continue
        if not own:
            continue
        for key in ("column", "values", "on"):
            if d.get(key) == from_:
                d[key] = to
        join = op == "join"
        for key in ("columns", "by", "on", "values"):
            v_list = d.get(key)
            if not isinstance(v_list, list):
                continue
            items: list[object] = v_list  # pyright: ignore[reportUnknownVariableType]
            for k, v in enumerate(items):
                if v == from_:
                    items[k] = to
                    continue
                o = obj(v)
                if o is not None and o.get("column") == from_:
                    o["column"] = to
                if join and isinstance(v, list) and v and v[0] == from_:
                    v[0] = to
        columns = d.get("columns")
        if isinstance(columns, dict):
            mapped: dict[str, object] = columns  # pyright: ignore[reportUnknownVariableType]
            if from_ in mapped:
                moved = swap_remove(mapped, from_)
                mapped[to] = moved
        for key in ("when", "expr"):
            e = d.get(key)
            if isinstance(e, str):
                d[key] = expr_renamed(e, from_, to)
        # A step that renames it ends what is renamed here.
        renamed = d.get("columns")
        if op == "rename" and isinstance(renamed, dict) and to in renamed:
            own = False
    return out


#: The functions of `pl` whose texts given by place are columns (`pl.col("qty")`, `pl.sum("qty")`,
#: `pl.concat_str("a", "b")`); `.over("region")` is the one method.
NAMING = (
    "col", "sum", "mean", "median", "min", "max", "first", "last", "count", "n_unique", "concat_str", "coalesce",
    "max_horizontal", "min_horizontal", "sum_horizontal", "mean_horizontal", "all_horizontal", "any_horizontal",
    "struct", "concat_list",
)  # fmt: skip

#: What a backslash before these stands for in a text.
_ESCAPED = {"n": "\n", "t": "\t"}


def _expr_tokens(c: str) -> list[tuple[int, int, str, str]] | None:
    """The tokens of an expression: (start, end, kind, what); kind is "name", "sym" or a quote (a text).

    None where a text does not end.
    """
    toks: list[tuple[int, int, str, str]] = []
    i = 0
    while i < len(c):
        at, ch = i, c[i]
        nxt = c[i + 1] if i + 1 < len(c) else ""
        if ch in WHITESPACE:
            i += 1
        elif ch in "rR" and nxt in ('"', "'"):
            end = c.find(nxt, i + 2)
            if end < 0:
                return None
            toks.append((at, end + 1, nxt, c[i + 2 : end]))
            i = end + 1
        elif is_alphanumeric(ch) or ch == "_":
            while i < len(c) and (is_alphanumeric(c[i]) or c[i] == "_"):
                i += 1
            toks.append((at, i, "name", c[at:i]))
        elif ch in "\"'":
            s: list[str] = []
            i += 1
            while True:
                if i >= len(c):
                    return None
                x = c[i]
                if x == ch:
                    break
                if x == "\\":
                    i += 1
                    esc = c[i] if i < len(c) else "\\"
                    s.append(_ESCAPED.get(esc, esc))
                else:
                    s.append(x)
                i += 1
            i += 1
            toks.append((at, i, ch, "".join(s)))
        else:
            i += 1
            toks.append((at, i, "sym", ch))
    return toks


def expr_renamed(e: str, from_: str, to: str) -> str:
    """A Polars expression (`pl.col("qty") * 2`) with the column `from_` named `to`.

    Only the texts that name a column (by place in `pl.col(…)` and the like, see `NAMING`) are
    written anew, with `to` quoted as the text was; a text that is a value
    (`pl.col("kind") == "status"`) stays. What cannot be read stays as it is.
    """
    toks = _expr_tokens(e)
    if toks is None:
        return e

    def sym(k: int, x: str) -> bool:
        return 0 <= k < len(toks) and toks[k][2] == "sym" and toks[k][3] == x

    def name(k: int) -> str | None:
        return toks[k][3] if 0 <= k < len(toks) and toks[k][2] == "name" else None

    # Each bracket open: whether the texts by place in it name columns.
    open_: list[bool] = []
    hits: list[tuple[int, int, str]] = []
    for k, (start, end, kind, what) in enumerate(toks):
        by_place = sym(k - 1, "(") or sym(k - 1, ",") or sym(k - 1, "[")
        top = bool(open_) and open_[-1]
        if kind == "sym" and what == "(":
            called = name(k - 1)
            of_pl = name(k - 3) == "pl" and not sym(k - 4, ".")
            open_.append(sym(k - 2, ".") and called is not None and (called in NAMING if of_pl else called == "over"))
        elif kind == "sym" and what == "[":
            open_.append(by_place and top)
        elif kind == "sym" and what in ")]":
            del open_[-1:]
        elif kind not in ("sym", "name") and what == from_ and by_place and top and any(sym(k + 1, x) for x in ")],"):
            hits.append((start, end, kind))
    out: list[str] = []
    i = 0
    for start, end, q in hits:
        out.append(e[i:start])
        escaped = {"\\": "\\\\", "\n": "\\n", "\t": "\\t", q: "\\" + q}
        body = "".join(escaped.get(x, x) for x in to)
        out.append(f"{q}{body}{q}")
        i = end
    out.append(e[i:])
    return "".join(out)
