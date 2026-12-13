"""The formula engine's expressions on the Polars of this Python environment.

The engine is written in Rust and translates formulas into plans of column expressions
(see `xl_engine::ir::wire` for their form). This module is all there is between them and
Polars: every node becomes the Polars operation of the same name. Rust calls `run` with
a plan and an input table (as an Arrow stream) and takes the result back as one.
"""
import json
import os

import polars as pl

_DTYPES = {"Boolean": pl.Boolean, "Int64": pl.Int64, "UInt32": pl.UInt32, "Float64": pl.Float64, "String": pl.String}
_LITERALS = {"bool": pl.Boolean, "i32": pl.Int32, "i64": pl.Int64, "u32": pl.UInt32, "u64": pl.UInt64, "f64": pl.Float64, "str": pl.String}
_SERIES = {"f64": pl.Float64, "i64": pl.Int64, "str": pl.String, "bool": pl.Boolean}

_BINARY = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
    "*": lambda a, b: a * b,
    "/": lambda a, b: a / b,
    "%": lambda a, b: a % b,
    "==": lambda a, b: a.eq(b),
    "!=": lambda a, b: a.ne(b),
    "<": lambda a, b: a.lt(b),
    "<=": lambda a, b: a.le(b),
    ">": lambda a, b: a.gt(b),
    ">=": lambda a, b: a.ge(b),
    "and": lambda a, b: a.and_(b),
    "or": lambda a, b: a.or_(b),
}


def _replace_strict(e, has_default, dtype):
    kw = {"return_dtype": _DTYPES[dtype] if dtype else None}
    if has_default:
        kw["default"] = e[3]
    return e[0].replace_strict(e[1], e[2], **kw)


# name: (expressions, parameters) -> expression
_FUNCTIONS = {
    "not_": lambda e: e[0].not_(),
    "is_null": lambda e: e[0].is_null(),
    "is_not_null": lambda e: e[0].is_not_null(),
    "is_nan": lambda e: e[0].is_nan(),
    "is_finite": lambda e: e[0].is_finite(),
    "fill_null": lambda e: e[0].fill_null(e[1]),
    "abs": lambda e: e[0].abs(),
    "floor": lambda e: e[0].floor(),
    "ceil": lambda e: e[0].ceil(),
    "sqrt": lambda e: e[0].sqrt(),
    "exp": lambda e: e[0].exp(),
    "log": lambda e: e[0].log(e[1]),
    "pow": lambda e: e[0].pow(e[1]),
    "sum": lambda e: e[0].sum(),
    "min": lambda e: e[0].min(),
    "max": lambda e: e[0].max(),
    "product": lambda e: e[0].product(),
    "count": lambda e: e[0].count(),
    "first": lambda e: e[0].first(),
    "last": lambda e: e[0].last(),
    "reverse": lambda e: e[0].reverse(),
    "any": lambda e, n: e[0].any(ignore_nulls=n),
    "all": lambda e, n: e[0].all(ignore_nulls=n),
    "cum_sum": lambda e, r: e[0].cum_sum(reverse=r),
    "cum_prod": lambda e, r: e[0].cum_prod(reverse=r),
    "cum_min": lambda e, r: e[0].cum_min(reverse=r),
    "cum_max": lambda e, r: e[0].cum_max(reverse=r),
    "shift": lambda e: e[0].shift(e[1]),
    "replace_strict": _replace_strict,
    "search_sorted": lambda e, side, descending: e[0].search_sorted(e[1], side=side, descending=descending),
    "gather": lambda e, oob: e[0].gather(e[1], null_on_oob=oob),
    "get": lambda e, oob: e[0].get(e[1], null_on_oob=oob),
    "filter": lambda e: e[0].filter(e[1]),
    "slice": lambda e: e[0].slice(e[1], e[2]),
    "str.to_lowercase": lambda e: e[0].str.to_lowercase(),
    "str.to_uppercase": lambda e: e[0].str.to_uppercase(),
    "str.len_chars": lambda e: e[0].str.len_chars(),
    "str.head": lambda e: e[0].str.head(e[1]),
    "str.tail": lambda e: e[0].str.tail(e[1]),
    "str.slice": lambda e: e[0].str.slice(e[1], e[2]),
    "str.contains": lambda e, strict: e[0].str.contains(e[1], literal=False, strict=strict),
    "str.replace_all": lambda e, literal: e[0].str.replace_all(e[1], e[2], literal=literal),
    "str.strip_chars": lambda e: e[0].str.strip_chars(e[1]),
    "str.split": lambda e: e[0].str.split(e[1], literal=True),
    "str.find_literal": lambda e: e[0].str.find(e[1], literal=True),
    "str.extract": lambda e, group: e[0].str.extract(e[1], group_index=group),
    "list.first": lambda e: e[0].list.first(),
    "min_horizontal": lambda e: pl.min_horizontal(*e),
    "max_horizontal": lambda e: pl.max_horizontal(*e),
}


def build(nodes):
    """The expressions of a plan's nodes, each built once."""
    out = []
    for n in nodes:
        kind = n[0]
        if kind == "col":
            e = pl.col(n[1])
        elif kind == "lit":
            if n[1] == "null":
                e = pl.lit(None)
            else:
                # A number that is not finite is written as text ("inf", "-inf", "nan").
                e = pl.lit(float(n[2]) if n[1] == "f64" else n[2], dtype=_LITERALS[n[1]])
        elif kind == "series":
            values = n[3]
            if n[2] == "f64" and any(isinstance(v, str) for v in values):
                values = [float(v) if isinstance(v, str) else v for v in values]
            e = pl.lit(pl.Series(n[1], values, dtype=_SERIES[n[2]]))
        elif kind == "bin":
            e = _BINARY[n[1]](out[n[2]], out[n[3]])
        elif kind == "when":
            e = pl.when(out[n[1]]).then(out[n[2]]).otherwise(out[n[3]])
        elif kind == "cast":
            e = out[n[1]].cast(_DTYPES[n[2]], strict=False)
        elif kind == "fn":
            e = _FUNCTIONS[n[1]]([out[i] for i in n[2]], *n[3:])
        else:
            raise ValueError("unknown node {0!r}".format(kind))
        out.append(e)
    return out


_prepared = {}


def run(key, plan, table):
    """Run a plan on a table (anything with `__arrow_c_stream__`); `plan` (JSON) is given
    the first time a key is used, and kept for the runs that follow."""
    p = _prepared.get(key)
    if p is None:
        spec = json.loads(plan)
        exprs = build(spec["nodes"])
        p = (
            [[exprs[i].alias(n) for n, i in step] for step in spec["steps"]],
            [exprs[i].alias(n) for n, i in spec["outputs"]],
            [n for n, _ in spec["outputs"]],
            spec["broadcast"],
        )
        _prepared.clear()
        _prepared[key] = p
    steps, outputs, names, broadcast = p
    lf = pl.DataFrame(table).lazy()
    for step in steps:
        lf = lf.with_columns(step)
    lf = lf.with_columns(outputs).select(names) if broadcast else lf.select(outputs)
    return lf.collect()


# Every data type of Polars, for cells (as `xl_polars::types` has it in Rust): a column of
# a type that is none of the engine's nine kinds travels as the nearest of them (decimals,
# categories, bytes, lists, structs as text), and its own type stands in the note of the
# file as `polars` of the column, written as `type_text` writes it.

_UNITS = {"ns", "us", "ms"}
_SIMPLE = {
    "Boolean": pl.Boolean, "Int8": pl.Int8, "Int16": pl.Int16, "Int32": pl.Int32, "Int64": pl.Int64, "Int128": pl.Int128,
    "UInt8": pl.UInt8, "UInt16": pl.UInt16, "UInt32": pl.UInt32, "UInt64": pl.UInt64, "Float32": pl.Float32, "Float64": pl.Float64,
    "String": pl.String, "Binary": pl.Binary, "Date": pl.Date, "Time": pl.Time, "Null": pl.Null, "Categorical": pl.Categorical,
}


def type_text(d):
    """The type of a column as text: Int8, Decimal(10, 2), Datetime(us, Europe/Berlin), List(Int64), …"""
    if isinstance(d, pl.Decimal):
        return "Decimal({0}, {1})".format(d.precision, d.scale)
    if isinstance(d, pl.Datetime):
        return "Datetime({0})".format(d.time_unit) if d.time_zone is None else "Datetime({0}, {1})".format(d.time_unit, d.time_zone)
    if isinstance(d, pl.Duration):
        return "Duration({0})".format(d.time_unit)
    if isinstance(d, pl.Array):
        return "Array({0}, {1})".format(type_text(d.inner), d.size)
    if isinstance(d, pl.List):
        return "List({0})".format(type_text(d.inner))
    if isinstance(d, pl.Struct):
        return "Struct({0})".format(", ".join("{0}: {1}".format(f.name, type_text(f.dtype)) for f in d.fields))
    if isinstance(d, pl.Enum):
        return "Enum({0})".format(", ".join(d.categories.to_list()))
    for name, t in _SIMPLE.items():
        if d == t:
            return name
    return str(d)


def _parts(text):
    out, depth, start = [], 0, 0
    for k, c in enumerate(text):
        depth += (c == "(") - (c == ")")
        if c == "," and depth == 0:
            out.append(text[start:k].strip())
            start = k + 1
    if text[start:].strip():
        out.append(text[start:].strip())
    return out


def type_of(text):
    """The type a text names (see `type_text`)."""
    text = text.strip()
    name, _, rest = text.partition("(")
    name = name.strip()
    if not rest:
        if name in _SIMPLE:
            return _SIMPLE[name]
        if name == "Datetime":
            return pl.Datetime("us")
        if name == "Duration":
            return pl.Duration("us")
        raise ValueError("{0!r} is no type".format(text))
    if not rest.endswith(")"):
        raise ValueError("the type {0!r} lacks its closing bracket".format(text))
    args = _parts(rest[:-1])
    if name == "Decimal" and len(args) == 2:
        return pl.Decimal(int(args[0]), int(args[1]))
    if name in ("Datetime", "Duration") and args and args[0] in _UNITS:
        return pl.Datetime(args[0], args[1] if len(args) > 1 else None) if name == "Datetime" else pl.Duration(args[0])
    if name == "List" and len(args) == 1:
        return pl.List(type_of(args[0]))
    if name == "Array" and len(args) == 2:
        return pl.Array(type_of(args[0]), int(args[1]))
    if name == "Struct" and args:
        return pl.Struct([pl.Field(f.split(":", 1)[0].strip(), type_of(f.split(":", 1)[1])) for f in args])
    if name == "Enum" and args:
        return pl.Enum(args)
    raise ValueError("{0!r} is no type".format(text))


_PLAIN = ("Null", "Boolean", "Int64", "Float64", "String", "Date", "Time", "Datetime(ms)", "Duration(ms)")
_WHOLE = (pl.Int8, pl.Int16, pl.Int32, pl.Int64, pl.UInt8, pl.UInt16, pl.UInt32)


def _kind(d):
    """The kind of the engine that holds a type."""
    if d in _WHOLE:
        return "Int64"
    if d in (pl.Float32, pl.Float64):
        return "Float64"
    for kind, t in (("Null", pl.Null), ("Boolean", pl.Boolean), ("Date", pl.Date), ("Time", pl.Time)):
        if d == t:
            return kind
    if isinstance(d, pl.Datetime):
        return "Datetime"
    if isinstance(d, pl.Duration):
        return "Duration"
    return "String"


def kind_of(text):
    return _kind(type_of(text))


def _cells(s):
    """A column as the engine holds it (see above)."""
    d = s.dtype
    if type_text(d) in _PLAIN:
        return s
    if d in _WHOLE:
        return s.cast(pl.Int64)
    if d == pl.Float32:
        return s.cast(pl.Float64)
    if isinstance(d, pl.Datetime):
        return (s.dt.replace_time_zone(None) if d.time_zone else s).cast(pl.Datetime("ms"))
    if isinstance(d, pl.Duration):
        return s.cast(pl.Duration("ms"))
    if d == pl.Binary:
        return s.bin.encode("hex")
    if isinstance(d, (pl.List, pl.Array, pl.Struct)):
        return pl.Series(s.name, [None if v is None else json.dumps(v, separators=(",", ":"), default=str) for v in s.to_list()], dtype=pl.String)
    return s.cast(pl.String)


def _nested_ok(v, d):
    """Whether a value read from JSON is one of the nested type `d`, by the same rules as
    the engine's own Polars (crates/xl-polars/src/types.rs, any_of): no number becomes
    text, no text a number. Raises ValueError saying what is not."""
    if v is None:
        return
    no = ValueError("{0} is no {1}".format(json.dumps(v), type_text(d)))
    if d == pl.Boolean:
        if not isinstance(v, bool):
            raise no
    elif d == pl.String:
        if not isinstance(v, str):
            raise no
    elif d in (pl.Float32, pl.Float64):
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            raise no
    elif d.is_integer():
        if isinstance(v, bool) or not isinstance(v, int):
            raise no
    elif isinstance(d, pl.List):
        if not isinstance(v, list):
            raise no
        for x in v:
            _nested_ok(x, d.inner)
    elif isinstance(d, pl.Array):
        if not isinstance(v, list) or len(v) != d.size:
            raise ValueError("{0} is no array of {1} values".format(json.dumps(v), d.size))
        for x in v:
            _nested_ok(x, d.inner)
    elif isinstance(d, pl.Struct):
        if not isinstance(v, dict):
            raise no
        names = [f.name for f in d.fields]
        other = next((k for k in v if k not in names), None)
        if other is not None:
            raise ValueError("the struct has no field {0!r}; its fields are {1}".format(other, names))
        for f in d.fields:
            _nested_ok(v.get(f.name), f.dtype)
    elif not isinstance(v, str):
        raise no


def _typed(s, text):
    """The engine's values as a column of the type `text`; what is no value of it is said."""
    d = type_of(text)
    try:
        if d == pl.Binary:
            made = s.cast(pl.String).str.decode("hex")
        elif isinstance(d, (pl.List, pl.Array, pl.Struct)):
            for v in s.cast(pl.String).to_list():
                if v is not None:
                    _nested_ok(json.loads(v), d)
            made = s.cast(pl.String).str.json_decode(d)
        elif isinstance(d, pl.Datetime) and d.time_zone:
            made = s.cast(pl.Datetime(d.time_unit)).dt.replace_time_zone(d.time_zone, ambiguous="earliest", non_existent="null")
        else:
            made = s.cast(d, strict=True)
    except Exception as e:  # in the words of the type, with what Polars says
        raise ValueError("column {0!r} as {1}: {2}".format(s.name, text, str(e).splitlines()[0])) from None
    if made.null_count() != s.null_count():
        k = next(k for k, (a, b) in enumerate(zip(s.to_list(), made.to_list())) if a is not None and b is None)
        raise ValueError("{0}, row {1}: {2!r} is no {3}".format(s.name, k + 1, s[k], text))
    return made.alias(s.name)


def _noted(note):
    return {c["name"]: c["polars"] for c in (json.loads(note).get("columns") or []) if c.get("polars")} if note else {}


def _write(path, df, key, note):
    """Beside its place first, then into it in one step: what holds the file as it was
    (a state kept for undo, which shares its files with the store) keeps it."""
    import os

    beside = "{0}.new~".format(path)
    df.write_parquet(beside, metadata=None if note is None else {key: note})
    os.replace(beside, path)


def write_parquet(path, table, key=None, note=None):
    """Write a table as a Parquet file; `note` goes into the metadata of the file under
    `key`. A column the note gives a type of its own is written as that type; one whose
    values are those the file holds already is written as it is, to the last digit."""
    df = pl.DataFrame(table)
    typed = _noted(note)
    if typed:
        import os

        old = pl.read_parquet(path) if os.path.exists(path) else None
        columns = []
        for s in df:
            text = typed.get(s.name)
            if text is None:
                columns.append(s)
            elif old is not None and s.name in old.columns and type_text(old[s.name].dtype) == text and old.height == df.height and _cells(old[s.name]).equals(s, null_equal=True):
                columns.append(old[s.name])
            else:
                columns.append(_typed(s, text))
        df = pl.DataFrame(columns)
    _write(path, df, key, note)


def read_note(path, key):
    return pl.read_parquet_metadata(path).get(key)


def read_parquet(path):
    df = pl.read_parquet(path)
    return df.select([_cells(df[c]) for c in df.columns])


def types(path):
    """The columns of a file whose type is none of the engine's kinds: [name, type]."""
    return [(name, type_text(d)) for name, d in pl.read_parquet_schema(path).items() if type_text(d) not in _PLAIN]


def retype(path, column, dtype, key, note):
    """Give a column of a file another type: its values are cast, the file written with `note`."""
    df = pl.read_parquet(path)
    old = df[column]
    if isinstance(old.dtype, (pl.Categorical, pl.Enum)):
        old = old.cast(pl.String)
    try:
        new = old.cast(type_of(dtype), strict=True)
    except Exception:
        new = _typed(_cells(old), dtype)
    _write(path, df.with_columns(new.alias(column)), key, note)


def misfits(dtype, path, column):
    """The rows of a column of a file whose value is no value of `dtype` (as `retype`
    takes it: Polars' cast, else as a cell holds it)."""
    old = pl.read_parquet(path)[column]
    if isinstance(old.dtype, (pl.Categorical, pl.Enum)):
        old = old.cast(pl.String)
    to = type_of(dtype)
    out = []
    for k, v in enumerate(old):
        if v is None:
            continue
        one = old.slice(k, 1)
        try:
            if one.cast(to, strict=True).null_count() == 0:
                continue
        except Exception:
            pass
        try:
            _typed(_cells(one), dtype)
        except Exception:
            out.append(k)
    return out


def reshape(path, spec, key, note):
    """The table of a file built anew from itself, as `crates/xl-polars/src/reshape.rs`
    says (the same rules, so that both give the same table); written with `note`."""
    _write(path, _reshaped(pl.read_parquet(path), json.loads(spec)), key, note)


def _reshaped(df, spec):
    order = df.columns
    op = spec.get("op")

    def need(k):
        v = spec.get(k)
        if not v:
            raise ValueError("{0} needs `{1}`".format(op, k))
        return v

    def has(c):
        if c not in order:
            raise ValueError("there is no column {0!r}; the columns are {1}".format(c, order))

    if op == "unnest":
        c = need("column")
        has(c)
        if not isinstance(df.schema[c], pl.Struct):
            raise ValueError("{0!r} is no struct: only a struct is opened into its fields".format(c))
        out = []
        for n in order:
            if n != c:
                out.append(pl.col(n))
                continue
            for f in df.schema[c].fields:
                out.append(pl.col(c).struct.field(f.name).alias("{0}_{1}".format(c, f.name) if f.name in order and f.name != c else f.name))
        df = df.select(out)
    elif op == "nest":
        cols, into = need("columns"), need("into")
        for c in cols:
            has(c)
        if into in order and into not in cols:
            raise ValueError("there is a column {0!r} already".format(into))
        first = next(k for k, o in enumerate(order) if o in cols)
        out = []
        for k, n in enumerate(order):
            if k == first:
                out.append(pl.struct([pl.col(c) for c in cols]).alias(into))
            if n not in cols:
                out.append(pl.col(n))
        df = df.select(out)
    elif op == "explode":
        c = need("column")
        has(c)
        if not isinstance(df.schema[c], (pl.List, pl.Array)):
            raise ValueError("{0!r} is no list: only a list is opened into rows".format(c))
        inner = df.schema[c].inner
        if spec.get("unnest") is True and not isinstance(inner, pl.Struct):
            raise ValueError("{0!r} is a list of {1}, not of structs: there are no fields to open into columns".format(c, inner))
        df = df.explode(c, empty_as_null=True, keep_nulls=True)
        if spec.get("unnest") is True:
            return _reshaped(df, {"op": "unnest", "column": c})
    elif op == "implode":
        by = need("by")
        for c in by:
            has(c)
        others = [o for o in order if o not in by]
        if not others:
            raise ValueError("every column is a key: nothing is left to gather into lists")
        df = df.group_by(by, maintain_order=True).agg([pl.col(o) for o in others]).select(order)
    elif op == "split":
        c, sep = need("column"), need("sep")
        has(c)
        if df.schema[c] != pl.String:
            raise ValueError("{0!r} is no text: only a text is split".format(c))
        listed = df.with_columns(pl.col(c).str.split(sep))
        if spec.get("into") != "columns":
            df = listed
        else:
            n = listed.select(pl.col(c).list.len().max()).item() or 0
            parts = [pl.col(c).list.get(k, null_on_oob=True).alias("{0}_{1}".format(c, k + 1)) for k in range(n)]
            out = []
            for o in order:
                out.extend(parts if o == c else [pl.col(o)])
            df = listed.select(out)
    elif op == "unpivot":
        on = need("on")
        for c in on:
            has(c)
        variable, value = spec.get("variable") or "variable", spec.get("value") or "value"
        index = [o for o in order if o not in on]
        if variable in index or value in index or variable == value:
            raise ValueError("the columns {0!r} and {1!r} would stand twice: other names".format(variable, value))
        types = [df.schema[c] for c in on]
        if all(t == types[0] for t in types):
            to = types[0]
        elif all(t.is_integer() for t in types):
            to = pl.Int64
        elif all(t.is_numeric() for t in types):
            to = pl.Float64
        else:
            to = pl.String
        df = pl.concat([df.select([*[pl.col(i) for i in index], pl.lit(c).alias(variable), pl.col(c).cast(to).alias(value)]) for c in on])
    elif op == "pivot":
        on, values = need("on"), need("values")
        has(on)
        has(values)
        index = [o for o in order if o not in (on, values)]
        keys = [k for k in df[on].cast(pl.String).unique(maintain_order=True).to_list() if k is not None]
        clash = next((k for k in keys if k in index), None)
        if clash is not None:
            raise ValueError("a value of {0!r} is {1!r}, which is a column already".format(on, clash))
        if not keys:
            raise ValueError("{0!r} has no values: no column to make".format(on))
        aggs = [pl.col(values).filter(pl.col(on).cast(pl.String) == k).first().alias(k) for k in keys]
        df = df.select(aggs) if not index else df.group_by(index, maintain_order=True).agg(aggs)
    else:
        raise ValueError("{0!r} is no way to build a table anew; there are unnest, nest, explode, implode, split, unpivot, pivot".format(op))
    return df


# Expressions of Polars as a person writes them (`pl.col("a").rolling_mean(3)`), from a
# note: built from their syntax, not run as Python. Only `pl`, its functions and types,
# methods of what they give, numbers, texts, True, False, None, lists and the operators
# are taken; nothing that runs code of the note's own (map_elements, pipe, …).

_NOT_READ = {"map_elements", "map_batches", "pipe", "apply", "map", "deserialize", "from_json", "meta", "register_plugin", "inspect"}


def expression(text):
    import ast
    import operator as op

    binary = {ast.Add: op.add, ast.Sub: op.sub, ast.Mult: op.mul, ast.Div: op.truediv, ast.FloorDiv: op.floordiv, ast.Mod: op.mod, ast.Pow: op.pow, ast.BitAnd: op.and_, ast.BitOr: op.or_, ast.BitXor: op.xor}
    compare = {ast.Eq: op.eq, ast.NotEq: op.ne, ast.Lt: op.lt, ast.LtE: op.le, ast.Gt: op.gt, ast.GtE: op.ge}
    unary = {ast.USub: op.neg, ast.UAdd: op.pos, ast.Invert: op.invert}

    def value(n):
        if isinstance(n, ast.Constant) and (n.value is None or isinstance(n.value, (bool, int, float, str))):
            return n.value
        if isinstance(n, ast.Name) and n.id in ("pl", "polars"):
            return pl
        if isinstance(n, ast.Name):
            raise ValueError("{0!r} is not understood: a column is written pl.col({0!r})".format(n.id))
        if isinstance(n, ast.List):
            return [value(x) for x in n.elts]
        if isinstance(n, ast.Attribute):
            if n.attr.startswith("_") or n.attr in _NOT_READ:
                raise ValueError(".{0} is not read here".format(n.attr))
            return getattr(value(n.value), n.attr)
        if isinstance(n, ast.Call):
            if any(k.arg is None for k in n.keywords) or any(isinstance(a, ast.Starred) for a in n.args):
                raise ValueError("arguments are given one by one")
            return value(n.func)(*[value(a) for a in n.args], **{k.arg: value(k.value) for k in n.keywords})
        if isinstance(n, ast.BinOp) and type(n.op) in binary:
            return binary[type(n.op)](value(n.left), value(n.right))
        if isinstance(n, ast.UnaryOp) and type(n.op) in unary:
            return unary[type(n.op)](value(n.operand))
        if isinstance(n, ast.Compare) and len(n.ops) == 1 and type(n.ops[0]) in compare:
            return compare[type(n.ops[0])](value(n.left), value(n.comparators[0]))
        raise ValueError("{0} is not read in an expression".format(type(n).__name__))

    try:
        made = value(ast.parse(text.strip(), mode="eval").body)
    except SyntaxError as e:
        raise ValueError("the expression is not understood: {0}".format(e.msg)) from None
    except AttributeError as e:
        # As the engine's own Polars says it: the names that are like the one written.
        name = getattr(e, "name", None) or str(e).rsplit("'", 2)[-2]
        among = [m for m in dir(pl.Expr) if not m.startswith("_")]
        near = [m for m in among if name in m or m in name or len(os.path.commonprefix([m, name])) >= 4][:8]
        raise ValueError("the method .{0} is not read here{1}".format(name, "; like it there are " + ", ".join("." + m for m in near) if near else "")) from None
    if not isinstance(made, pl.Expr):
        made = pl.lit(made)
    return made


def expressions(path, columns, key, note):
    """Work out the columns of a file written as expressions, in their order: [column,
    expression]. The file is written if a value or the note is another now. Returns
    whether a value changed, and the note as it is written."""
    old = pl.read_parquet(path)
    noted = json.loads(note)
    df = old
    for name, text in columns:
        try:
            made = df.with_columns(expression(text).alias(name))
        except Exception as e:
            raise ValueError("{0} = {1}: {2}".format(name, text, str(e).splitlines()[0])) from None
        if made.height != df.height:
            raise ValueError("{0} = {1}: it gives {2} rows for the {3} of the table".format(name, text, made.height, df.height))
        df = made
        d = df[name].dtype
        for c in noted.get("columns") or []:
            if c["name"] == name:
                c["dtype"] = _kind(d)
                c.pop("polars", None)
                if type_text(d) not in _PLAIN:
                    c["polars"] = type_text(d)
    changed = any(name not in old.columns or old[name].dtype != df[name].dtype or not old[name].equals(df[name], null_equal=True) for name, _ in columns)
    now = json.dumps(noted, separators=(",", ":"), ensure_ascii=False)
    if changed or json.loads(now) != json.loads(note):
        _write(path, df, key, now)
    return (changed, now)


_HOW = {
    "sum": lambda c: c.sum(), "mean": lambda c: c.mean(), "median": lambda c: c.median(), "min": lambda c: c.min(), "max": lambda c: c.max(),
    "n_unique": lambda c: c.n_unique().cast(pl.Int64), "first": lambda c: c.first(), "last": lambda c: c.last(),
}


def _steps_of(spec):
    """The steps a table is made by (see the engine's `query::steps_of`)."""
    if spec.get("steps") is not None:
        return spec["steps"]
    out = [{"op": "source", "table": spec["source"]}]
    if (spec.get("join") or {}).get("table"):
        out.append({"op": "join", **spec["join"]})
    if (spec.get("filter") or "").strip():
        out.append({"op": "filter", "when": spec["filter"]})
    if spec.get("group") or spec.get("values"):
        out.append({"op": "group", "by": spec.get("group") or [], "values": spec.get("values") or [], "every": spec.get("every") or {}})
    if spec.get("sort"):
        out.append({"op": "sort", "by": spec["sort"]})
    return out


def _group_values(values):
    out = []
    for v in values or []:
        name = v.get("name") or v.get("column")
        if name is None:
            raise ValueError("a value of a group needs a `name`")
        how = v.get("how") or "sum"
        if v.get("expr"):
            try:
                e = expression(v["expr"])
            except Exception as why:
                raise ValueError("{0} = {1}: {2}".format(name, v["expr"], str(why).splitlines()[0])) from None
        elif how == "count":
            e = pl.len().cast(pl.Int64)
        elif how not in _HOW:
            raise ValueError("{0}: {1!r} is no way to take the value of a group; there are sum, mean, median, min, max, count, n_unique, first, last".format(name, how))
        elif v.get("column") is None:
            raise ValueError("the value {0!r} needs the `column` it is taken of".format(name))
        else:
            e = _HOW[how](pl.col(v["column"]))
        out.append(e.alias(name))
    return out


def run_steps(steps, upto, read):
    """The table the steps make (as `crates/xl-polars/src/steps.rs`), reading tables
    with `read`; of the first `upto` steps where it is given."""
    steps = steps[: len(steps) if upto is None else upto]
    lf = None
    for k, s in enumerate(steps):
        op = s.get("op")

        def at(why):
            return ValueError("step {0} ({1}): {2}".format(k + 1, op, why))

        if op == "source":
            lf = read(s["table"]).lazy()
            continue
        if lf is None:
            raise ValueError("the first step is a source")
        try:
            if op == "join":
                other, on = s["table"], [(p[0], p[1]) for p in s.get("on") or []]
                if not on:
                    raise at("joined with {0!r}, the table needs `on`: pairs of columns [its own, that of {0}] whose values are the same".format(other))
                right = read(other).lazy().unique(subset=[r for _, r in on], keep="first", maintain_order=True)
                lf = lf.join(right, left_on=[m for m, _ in on], right_on=[r for _, r in on], how="inner" if s.get("how") == "inner" else "left", suffix="_" + other, maintain_order="left")
            elif op == "filter":
                lf = lf.filter(expression(s["when"]))
            elif op == "add":
                lf = lf.with_columns(expression(s["expr"]).alias(s["name"]))
            elif op == "select":
                lf = lf.select([pl.col(c) for c in s["columns"]])
            elif op == "drop":
                lf = lf.drop(s["columns"])
            elif op == "rename":
                lf = lf.rename(s["columns"])
            elif op == "cast":
                lf = lf.with_columns(pl.col(s["column"]).cast(type_of(s["dtype"]), strict=True))
            elif op == "group":
                by, values, every = list(s.get("by") or []), _group_values(s.get("values")), s.get("every") or {}
                keys = []
                for g in by:
                    if g not in every:
                        keys.append(pl.col(g))
                    elif every[g] in ("month", "year"):
                        keys.append(pl.col(g).dt.truncate("1mo" if every[g] == "month" else "1y").alias(g))
                    else:
                        raise at("{0} every {1!r}: dates are grouped by month or year".format(g, every[g]))
                if by:
                    lf = lf.group_by(keys, maintain_order=True).agg(values)
                elif values:
                    lf = lf.select(values)
            elif op in ("unnest", "nest", "explode", "implode", "split", "unpivot", "pivot"):
                lf = _reshaped(lf.collect(), s).lazy()
            elif op == "sort":
                order = [(o["column"], bool(o.get("desc"))) for o in s.get("by") or []]
                if order:
                    lf = lf.sort([c for c, _ in order], descending=[d for _, d in order], nulls_last=True, maintain_order=True)
            elif op == "unique":
                lf = lf.unique(subset=s.get("columns") or None, keep="first", maintain_order=True)
            elif op == "head":
                lf = lf.head(int(s.get("n") or 10))
            elif op == "concat":
                lf = pl.concat([lf.collect(), *[read(t) for t in s["tables"]]], how="diagonal_relaxed").lazy()
            else:
                raise at("{0!r} is no step".format(op))
        except ValueError as e:
            if str(e).startswith("step "):
                raise
            raise at(str(e).splitlines()[0]) from None
    if lf is None:
        raise ValueError("the first step is a source")
    return lf.collect()


def derive(spec, sources, path, key, note):
    """Make the table at `path` from other tables as `spec` says (see the engine's
    `tables::derive`): the rows of a source, joined, filtered, grouped, sorted.
    `sources` are [name, file] of the tables it names. Columns the note says are
    calculated stay, to be calculated. Returns whether the table is another than it
    was, and the note as it is written."""
    import os

    spec, noted, files = json.loads(spec), json.loads(note), dict(sources)

    def said(what, text, e):
        return ValueError("{0} {1}: {2}".format(what, text, str(e).splitlines()[0]))

    try:
        df = run_steps(_steps_of(spec), spec.get("upto"), lambda name: pl.read_parquet(files[name]))
    except pl.exceptions.PolarsError as e:
        raise ValueError(str(e).splitlines()[0]) from None

    made = list(df.columns)
    # A type given here to a column it is made of stays its type.
    casts = {c["name"]: c["cast"] for c in noted.get("columns") or [] if c.get("derived") and c.get("cast")}
    for name, to in casts.items():
        if name in made:
            df = df.with_columns(pl.col(name).cast(type_of(to), strict=False))
    old = pl.read_parquet(path) if os.path.exists(path) else None
    same = old is not None and old.height == df.height and all(n in old.columns and old[n].dtype == df[n].dtype and old[n].equals(df[n], null_equal=True) for n in made)
    columns = []
    for name in made:
        d = df[name].dtype
        entry = {"name": name, "dtype": _kind(d), "derived": True}
        if type_text(d) not in _PLAIN:
            entry["polars"] = type_text(d)
        if name in casts:
            entry["cast"] = casts[name]
        columns.append(entry)
    for c in noted.get("columns") or []:
        if c.get("derived"):
            continue
        name = c["name"]
        if name in made:
            raise ValueError("the table would have two columns {0!r}: one it is made of, and a calculated one of its own".format(name))
        kept = old[name] if old is not None and name in old.columns and old.height == df.height else pl.Series(name, [None] * df.height, dtype=pl.Null)
        df = df.with_columns(kept.alias(name))
        columns.append(c)
    # The columns in the order they were put in here (what is new: at the end).
    if noted.get("order"):
        at = {n: i for i, n in enumerate(noted["order"])}
        columns.sort(key=lambda c: at.get(c["name"], len(at)))
        df = df.select([c["name"] for c in columns])
    noted["columns"] = columns
    now = json.dumps(noted, separators=(",", ":"), ensure_ascii=False)
    # Written where the table or what its file says of it (how it is made) is another.
    said = read_note(path, key) if old is not None else None
    if not same or said is None or json.loads(said) != json.loads(now):
        _write(path, df, key, now)
    return (not same, now)


def version():
    return pl.__version__
