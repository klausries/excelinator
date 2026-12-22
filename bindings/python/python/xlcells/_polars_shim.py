"""The formula engine's expressions on the Polars of this Python environment.

The engine is written in Rust and translates formulas into plans of column expressions
(see `xl_engine::ir::wire` for their form). This module is all there is between them and
Polars: every node becomes the Polars operation of the same name. Rust calls `run` with
a plan and an input table (as an Arrow stream) and takes the result back as one.
"""
import itertools
import json
import math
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
_PLANS = 32


def has(key):
    """Whether the plan of a key is kept (see `run`)."""
    return key in _prepared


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
        # (Those of other threads stay: each runs its plan again without sending it.)
        for k in list(_prepared)[:-_PLANS]:
            _prepared.pop(k, None)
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

_UNITS = {"ns": "ns", "us": "us", "μs": "us", "ms": "ms"}
_SIMPLE = {
    "Boolean": pl.Boolean, "Int8": pl.Int8, "Int16": pl.Int16, "Int32": pl.Int32, "Int64": pl.Int64, "Int128": pl.Int128,
    "UInt8": pl.UInt8, "UInt16": pl.UInt16, "UInt32": pl.UInt32, "UInt64": pl.UInt64, "UInt128": pl.UInt128, "Float32": pl.Float32, "Float64": pl.Float64,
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
        unit = _UNITS[args[0]]
        return pl.Datetime(unit, args[1] if len(args) > 1 else None) if name == "Datetime" else pl.Duration(unit)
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


def _plain_json(v):
    """A value inside a list, an array or a struct as JSON has it: bytes as hexadecimal
    digits, a number that is none as null, dates and decimals as text."""
    if v is None or isinstance(v, (bool, int, str)):
        return v
    if isinstance(v, float):
        return v if math.isfinite(v) else None
    if isinstance(v, bytes):
        return v.hex()
    if isinstance(v, dict):
        return {k: _plain_json(x) for k, x in v.items()}
    if isinstance(v, (list, pl.Series)):
        return [_plain_json(x) for x in v]
    return str(v)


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
        return pl.Series(s.name, [None if v is None else json.dumps(_plain_json(v), separators=(",", ":"), ensure_ascii=False) for v in s.to_list()], dtype=pl.String)
    return s.cast(pl.String)


def _nested(v, d):
    """A value read from JSON as one of the nested type `d`, by the same rules as the
    engine's own Polars (crates/xl-polars/src/types.rs, any_of): no number becomes text, no
    text a number, and none becomes null. Raises ValueError saying what is not."""
    if v is None:
        return None
    no = ValueError("{0} is no {1}".format(json.dumps(v, ensure_ascii=False), type_text(d)))
    if d == pl.Boolean:
        if not isinstance(v, bool):
            raise no
        return v
    if d == pl.String:
        if not isinstance(v, str):
            raise no
        return v
    if d in (pl.Float32, pl.Float64):
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            raise no
        return float(v)
    if d.is_integer():
        name = type_text(d)
        bits = int(name.rsplit("t", 1)[1])
        low, high = (0, 2**bits) if name.startswith("U") else (-(2 ** (bits - 1)), 2 ** (bits - 1))
        if isinstance(v, bool) or not isinstance(v, int) or not low <= v < high:
            raise no
        return v
    if isinstance(d, pl.List):
        if not isinstance(v, list):
            raise no
        return [_nested(x, d.inner) for x in v]
    if isinstance(d, pl.Array):
        if not isinstance(v, list) or len(v) != d.size:
            raise ValueError("{0} is no array of {1} values".format(json.dumps(v, ensure_ascii=False), d.size))
        return [_nested(x, d.inner) for x in v]
    if isinstance(d, pl.Struct):
        if not isinstance(v, dict):
            raise no
        names = [f.name for f in d.fields]
        other = next((k for k in v if k not in names), None)
        if other is not None:
            raise ValueError("the struct has no field {0!r}; its fields are {1}".format(other, names))
        return {f.name: _nested(v.get(f.name), f.dtype) for f in d.fields}
    # What is written as text in JSON is read as a column of its type would be.
    if not isinstance(v, str):
        raise no
    try:
        return _typed(pl.Series("", [v]), type_text(d))[0]
    except ValueError:
        raise no from None


def _from_text(s, d):
    """Texts as dates, times or date times (a cast does not read them since Polars 2)."""
    if d == pl.Date:
        return s.str.to_date(strict=True)
    if d == pl.Time:
        return s.str.to_time("%H:%M:%S%.f", strict=True)
    return s.str.to_datetime(time_unit=d.time_unit, strict=True)


def _typed(s, text):
    """The engine's values as a column of the type `text`; what is no value of it is said."""
    d = type_of(text)
    try:
        if d == pl.Binary:
            made = s.cast(pl.String).str.replace_all(r"\s", "").str.decode("hex")
        elif isinstance(d, (pl.List, pl.Array, pl.Struct)):
            made = pl.Series(s.name, [None if v is None else _nested(json.loads(v), d) for v in s.cast(pl.String).to_list()], dtype=d)
        elif s.dtype == pl.String and (d in (pl.Date, pl.Time) or isinstance(d, pl.Datetime) and not d.time_zone):
            made = _from_text(s, d)
        elif isinstance(d, pl.Datetime) and d.time_zone:
            plain = pl.Datetime(d.time_unit)
            made = (_from_text(s, plain) if s.dtype == pl.String else s.cast(plain)).dt.replace_time_zone(d.time_zone, ambiguous="earliest", non_existent="null")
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


_made = itertools.count(1)


def _write(path, df, key, note):
    """Beside its place first (each write under a name of its own), then into it in one
    step: what holds the file as it was (a state kept for undo, which shares its files with
    the store) keeps it."""
    beside = "{0}.new~{1}-{2}".format(path, os.getpid(), next(_made))
    try:
        with open(beside, "wb") as f:
            df.write_parquet(f, metadata=None if note is None else {key: note})
            f.flush()
            os.fsync(f.fileno())
        os.replace(beside, path)
    except BaseException:
        if os.path.exists(beside):
            os.remove(beside)
        raise


def _kept(old, new):
    """For each row of a new state of a column the row of the state before it that holds the
    same, or None (as `kept_rows` in crates/xl-polars/src/types.rs)."""
    if len(old) == len(new):
        return [k if same else None for k, same in enumerate(old.eq_missing(new))]
    most = min(len(old), len(new))

    def alike(a, b):
        other = (~a.eq_missing(b)).arg_true()
        return most if other.is_empty() else other[0]

    head = alike(old.head(most), new.head(most))
    tail = alike(old.tail(most).reverse(), new.tail(most).reverse())
    from_end = len(new) - tail
    # Rows that could be either's: values that look alike beside the change.
    return [k if k < head and k < from_end else k + len(old) - len(new) if k >= head and k >= from_end else None for k in range(len(new))]


def write_parquet(path, table, key=None, note=None):
    """Write a table as a Parquet file; `note` goes into the metadata of the file under
    `key`. A column the note gives a type of its own is written as that type; the rows whose
    values the file holds already keep them, to the last digit."""
    df = pl.DataFrame(table)
    typed = _noted(note)
    if typed:
        try:
            old = pl.read_parquet(path) if os.path.exists(path) else None
        except Exception:  # (a file that cannot be read has nothing to keep)
            old = None
        columns = []
        for s in df:
            text = typed.get(s.name)
            if text is None:
                columns.append(s)
                continue
            was = old[s.name] if old is not None and s.name in old.columns and type_text(old[s.name].dtype) == text else None
            now = None if was is None else _cells(was)
            if now is None or now.dtype != s.dtype or not len(was):
                columns.append(_typed(s, text))
            elif now.equals(s, null_equal=True):
                columns.append(was)
            else:
                rows = _kept(now, s)
                kept = was.gather([k or 0 for k in rows])
                columns.append(kept.zip_with(pl.Series([k is not None for k in rows], dtype=pl.Boolean), _typed(s, text)).alias(s.name))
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
    to = type_of(dtype)
    try:
        # (Polars' cast would make each text a list of itself; it is read as JSON.)
        new = None if to.is_nested() and old.dtype == pl.String else old.cast(to, strict=True)
    except Exception:
        new = None
    if new is None:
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
            # (Polars' cast to a whole number cuts a fraction off.)
            if to.is_integer() and one.dtype.is_float() and one[0] % 1 != 0:
                out.append(k)
                continue
            if not to.is_nested() and one.cast(to, strict=True).null_count() == 0:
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
# note: built from their syntax, not run as Python. A note may come from anyone, so only
# what stands in these lists is taken, the same as the engine's own reader takes
# (crates/xl-polars/src/expr.rs): `pl` itself leads to modules of Python and to files.

_READ_FUNCTIONS = set("""
    col lit when len sum mean median min max first last count n_unique concat_str coalesce max_horizontal min_horizontal sum_horizontal
    mean_horizontal struct concat_list int_range all_horizontal any_horizontal
""".split())
_READ_TYPES = set("""
    Utf8 String Boolean Int8 Int16 Int32 Int64 Int128 UInt8 UInt16 UInt32 UInt64 Float32 Float64 Binary Date Time Null Categorical Datetime Duration
    Decimal List Array Struct Enum
""".split())
_SPACES = ("str", "dt", "list", "arr", "struct", "cat")
# As `space.name` (the space empty for the methods of an expression itself).
_READ_METHODS = set("""
    .alias .cast .sum .mean .median .min .max .std .var .count .len .n_unique .null_count .first .last .product .quantile .mode .any .all .abs .sqrt
    .cbrt .exp .log .log10 .log1p .pow .sign .round .round_sig_figs .floor .ceil .clip .sin .cos .tan .arcsin .arccos .arctan .sinh .cosh .tanh
    .degrees .radians .is_null .is_not_null .is_nan .is_not_nan .is_finite .is_infinite .is_in .is_between .is_duplicated .is_unique
    .is_first_distinct .is_last_distinct .not_ .eq .ne .lt .le .gt .ge .and_ .or_ .xor .add .sub .mul .truediv .floordiv .mod .neg .fill_null
    .fill_nan .forward_fill .backward_fill .interpolate .replace .replace_strict .shift .diff .pct_change .cum_sum .cum_prod .cum_min .cum_max
    .cum_count .rolling_mean .rolling_sum .rolling_min .rolling_max .rolling_std .rolling_var .rolling_median .ewm_mean .rank .over .sort .reverse
    .skew .kurtosis .rle_id .when .then .otherwise str.len_chars str.len_bytes str.to_uppercase str.to_lowercase str.strip_chars
    str.strip_chars_start str.strip_chars_end str.strip_prefix str.strip_suffix str.starts_with str.ends_with str.contains str.find str.replace
    str.replace_all str.slice str.head str.tail str.split str.zfill str.pad_start str.pad_end str.extract str.extract_all str.count_matches
    str.reverse str.to_integer str.to_date str.to_datetime str.to_time str.strptime str.to_decimal str.join str.json_decode dt.year dt.month dt.day
    dt.hour dt.minute dt.second dt.millisecond dt.microsecond dt.nanosecond dt.weekday dt.week dt.ordinal_day dt.quarter dt.iso_year dt.is_leap_year
    dt.days_in_month dt.date dt.time dt.to_string dt.strftime dt.truncate dt.round dt.offset_by dt.month_start dt.month_end dt.total_days
    dt.total_hours dt.total_minutes dt.total_seconds dt.total_milliseconds dt.timestamp dt.epoch dt.cast_time_unit dt.replace_time_zone
    dt.convert_time_zone list.len list.sum list.mean list.median list.min list.max list.std list.var list.get list.first list.last list.join
    list.sort list.slice list.head list.tail list.contains list.arg_min list.arg_max list.to_array arr.len arr.sum arr.mean arr.median arr.min
    arr.max arr.std arr.var arr.get arr.join arr.sort arr.to_list arr.arg_min arr.arg_max struct.field cat.get_categories cat.len_chars cat.len_bytes
""".split())


def _like(name, among):
    near = [m for m in among if name in m or m.lstrip(".") in name or len(os.path.commonprefix([m, name])) >= 4][:8]
    return "; like it there are " + ", ".join(near) if near else ""


def expression(text):
    import ast
    import operator as op

    from polars.expr.whenthen import ChainedWhen, When

    binary = {ast.Add: op.add, ast.Sub: op.sub, ast.Mult: op.mul, ast.Div: op.truediv, ast.FloorDiv: op.floordiv, ast.Mod: op.mod, ast.Pow: op.pow, ast.BitAnd: op.and_, ast.BitOr: op.or_, ast.BitXor: op.xor}
    compare = {ast.Eq: op.eq, ast.NotEq: op.ne, ast.Lt: op.lt, ast.LtE: op.le, ast.Gt: op.gt, ast.GtE: op.ge}
    unary = {ast.USub: op.neg, ast.UAdd: op.pos, ast.Invert: op.invert}

    def attribute(of, name):
        if isinstance(of, ast.Name) and of.id in ("pl", "polars"):
            if name not in _READ_FUNCTIONS and name not in _READ_TYPES:
                raise ValueError("pl.{0} is not read here{1}".format(name, _like(name, sorted(_READ_FUNCTIONS))))
            return getattr(pl, name)
        space = ""
        if isinstance(of, ast.Attribute) and of.attr in _SPACES and not (isinstance(of.value, ast.Name) and of.value.id in ("pl", "polars")):
            space, of = of.attr, of.value
        full = "{0}.{1}".format(space, name)
        if full not in _READ_METHODS:
            raise ValueError("the method {0} is not read here{1}".format(full, _like(full, sorted(_READ_METHODS))))
        e = value(of)
        if not isinstance(e, (pl.Expr, When, ChainedWhen)):
            raise ValueError("{0} is a method of a column, not of {1!r}".format(full, e))
        return getattr(getattr(e, space) if space else e, name)

    def value(n):
        if isinstance(n, ast.Constant) and (n.value is None or isinstance(n.value, (bool, int, float, str))):
            return n.value
        if isinstance(n, ast.Name):
            raise ValueError("{0!r} is not understood: a column is written pl.col({0!r})".format(n.id))
        if isinstance(n, ast.List):
            return [value(x) for x in n.elts]
        if isinstance(n, ast.Attribute):
            return attribute(n.value, n.attr)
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
    if isinstance(made, pl.Expr):
        return made
    try:
        return pl.lit(made)
    except TypeError:
        raise ValueError("the expression gives no value") from None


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

    spec, noted, files = json.loads(spec), json.loads(note), dict(sources)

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
