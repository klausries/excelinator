# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every data type of Polars, for cells (`crates/xl-polars/src/types.rs`).

The engine's frames hold nine kinds of values. A column of another type is held as the
nearest of them, and its own type is written beside it, as text (`type_text`, read by
`type_of`): whole numbers of any width as `Int64`, `Float32` as `Float64`, date times of any
unit and time zone in milliseconds; and as text what has no kind of its own: decimals
(exactly), categories, bytes (hexadecimal), lists, arrays and structs (as JSON), whole
numbers beyond 64 bits.

`series_of` makes the column of its own type again. What is typed into a cell is checked
there: a text that is no number of the type, no category of the enum, no JSON of the list's
form is refused with the reason.
"""

from __future__ import annotations

import json
import re
from typing import TYPE_CHECKING, cast

import polars as pl
from polars.exceptions import PolarsError

from xlframes.regions._data import text as cell_text
from xlframes.regions._text import debug, trim

from . import _json
from ._backend import StoreError

if TYPE_CHECKING:
    DType = pl.DataType
else:
    # The checks while the tests run (beartype) take no `pl.DataType` as a hint: its metaclass
    # writes `DataType | int` otherwise than beartype expects. Mypy and pyright see the type.
    DType = object

__all__ = [
    "data_of",
    "is_plain",
    "kind_of",
    "plain_type",
    "polars_said",
    "series_of",
    "strict_cast",
    "type_of",
    "type_text",
]

# Typed by `cast`, not by an annotation: beartype refuses `pl.DataType` inside other hints (see engine/_exec.py).
_SIMPLE = cast("dict[str, pl.DataType]", {
    "Boolean": pl.Boolean(), "Int8": pl.Int8(), "Int16": pl.Int16(), "Int32": pl.Int32(), "Int64": pl.Int64(),
    "Int128": pl.Int128(), "UInt8": pl.UInt8(), "UInt16": pl.UInt16(), "UInt32": pl.UInt32(), "UInt64": pl.UInt64(),
    "UInt128": pl.UInt128(), "Float32": pl.Float32(), "Float64": pl.Float64(), "String": pl.String(),
    "Binary": pl.Binary(), "Date": pl.Date(), "Time": pl.Time(), "Null": pl.Null(), "Categorical": pl.Categorical(),
})  # fmt: skip
_UNITS = {"ns": "ns", "us": "us", "μs": "us", "ms": "ms"}
_WHOLE = frozenset(("Int8", "Int16", "Int32", "Int64", "UInt8", "UInt16", "UInt32"))
_PLAIN = frozenset(("Null", "Boolean", "Int64", "Float64", "String", "Date", "Time", "Datetime(ms)", "Duration(ms)"))
_NO_TYPE = (
    "is no type; the types are Boolean, Int8 to Int128, UInt8 to UInt128, Float32, Float64, Decimal(precision, scale), "
    "String, Binary, Date, Time, Datetime(unit, zone), Duration(unit), Categorical, Enum(a, b, …), List(Type), "
    "Array(Type, length), Struct(name: Type, …)"
)


def polars_said(e: Exception) -> str:
    """What Polars says of an error, as the Rust engine's Polars says it.

    The Python binding adds the expression it failed in (`This error occurred in the following
    expression: …`, with the plans before it); the Rust engine's message has no such part.
    """
    text = str(e)
    cut = text.find("\n\nThis error occurred")
    return text if cut < 0 else text[:cut]


def plain_type(d: object) -> DType:
    """A type as an instance (`pl.Int64` as `pl.Int64()`): what Polars hands over as inner types may be classes."""
    if isinstance(d, pl.DataType):
        return d
    return cast("type[pl.DataType]", d)()


def _name(d: DType) -> str:
    return d.base_type().__name__


def type_text(d: DType) -> str:
    """The type of a column as text: `Int8`, `Decimal(10, 2)`, `Datetime(us, Europe/Berlin)`, `List(Int64)`."""
    if isinstance(d, pl.Decimal):
        return f"Decimal({d.precision}, {d.scale})"
    if isinstance(d, pl.Datetime):
        return f"Datetime({d.time_unit})" if d.time_zone is None else f"Datetime({d.time_unit}, {d.time_zone})"
    if isinstance(d, pl.Duration):
        return f"Duration({d.time_unit})"
    if isinstance(d, pl.Array):
        return f"Array({type_text(plain_type(d.inner))}, {d.size})"
    if isinstance(d, pl.List):
        return f"List({type_text(plain_type(d.inner))})"
    if isinstance(d, pl.Struct):
        return "Struct(" + ", ".join(f"{f.name}: {type_text(plain_type(f.dtype))}" for f in d.fields) + ")"
    if isinstance(d, pl.Enum):
        return "Enum(" + ", ".join(str(c) for c in d.categories.to_list()) + ")"
    return _name(d)


def _parts(text: str) -> list[str]:
    """The parts of `a, b(c, d), e` at its commas, not those inside brackets."""
    out: list[str] = []
    depth, start = 0, 0
    for k, c in enumerate(text):
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
        elif c == "," and depth == 0:
            out.append(trim(text[start:k]))
            start = k + 1
    if trim(text[start:]):
        out.append(trim(text[start:]))
    return out


def _unit(u: str) -> str:
    got = _UNITS.get(u)
    if got is None:
        raise StoreError(f"{debug(u)} is no unit of time; there are ns, us and ms")
    return got


def _whole(text: str, why: str) -> int:
    if not text.isascii() or not text.isdigit():
        raise StoreError(f"{debug(text)} {why}")
    return int(text)


def type_of(text: str) -> DType:
    """The type a text names (see `type_text`)."""
    text = trim(text)
    name, bracket, rest = text.partition("(")
    name = trim(name)
    inner: str | None = None
    if bracket:
        if not rest.endswith(")"):
            raise StoreError(f"the type {debug(text)} lacks its closing bracket")
        inner = rest[:-1]
    args = [] if inner is None else _parts(inner)
    if not args and name in _SIMPLE:
        return _SIMPLE[name]
    if name == "Decimal" and len(args) == 2:
        p, s = args
        return pl.Decimal(_whole(p, "is no precision"), _whole(s, "is no scale"))
    if name in ("Datetime", "Duration") and len(args) <= (2 if name == "Datetime" else 1):
        unit = _unit(args[0]) if args else "us"
        if name == "Duration":
            return pl.Duration(unit)  # type: ignore[arg-type]
        return pl.Datetime(unit, args[1] if len(args) == 2 else None)  # type: ignore[arg-type]
    if name == "List" and len(args) == 1:
        return pl.List(type_of(args[0]))
    if name == "Array" and len(args) == 2:
        return pl.Array(type_of(args[0]), _whole(args[1], "is no length of an array"))
    if name == "Struct" and args:
        fields: list[pl.Field] = []
        for f in args:
            field, colon, dtype = f.partition(":")
            if not colon:
                raise StoreError(f"a field of a struct is written `name: Type`, not {debug(f)}")
            fields.append(pl.Field(trim(field), type_of(dtype)))
        return pl.Struct(fields)
    if name == "Enum" and args:
        if len(set(args)) != len(args):
            raise StoreError("categories must be unique")  # Polars' FrozenCategories::new refuses them
        return pl.Enum(args)
    raise StoreError(f"{debug(text)} {_NO_TYPE}")


def kind_of(d: DType) -> str:
    """The kind of the engine that holds a type (what `Data::type_name` says of it)."""
    name = _name(d)
    if name in ("Null", "Boolean", "Date", "Datetime", "Time", "Duration"):
        return name
    if name in ("Float32", "Float64"):
        return "Float64"
    if name in _WHOLE:
        return "Int64"
    return "String"


def is_plain(d: DType) -> bool:
    """Whether a type is one of the engine's own: such a column needs no type written beside it."""
    return type_text(d) in _PLAIN


def _quoted(name: str) -> str:
    """A name in single quotes, as Polars writes the column of a failed conversion."""
    return f"'{name}'"


def _hex(b: bytes) -> str:
    return b.hex()


def _unhex(text: str) -> bytes:
    t = "".join(c for c in text if not c.isspace())
    if len(t) % 2 != 0 or any(c not in "0123456789abcdefABCDEF" for c in t):
        raise StoreError(f"{debug(text)} is no bytes: two hexadecimal digits for each")
    return bytes.fromhex(t)


def _jsonable(d: DType) -> DType:
    """The type whose Python values are those `json_of` writes: what JSON has no value of as text."""
    if isinstance(d, pl.List):
        return pl.List(_jsonable(plain_type(d.inner)))
    if isinstance(d, pl.Array):
        return pl.Array(_jsonable(plain_type(d.inner)), d.size)
    if isinstance(d, pl.Struct):
        return pl.Struct([pl.Field(f.name, _jsonable(plain_type(f.dtype))) for f in d.fields])
    name = _name(d)
    if name in ("Boolean", "String", "Binary", "Null", "UInt64"):
        return d
    if name in _WHOLE:
        return pl.Int64()
    if name in ("Float32", "Float64"):
        return pl.Float64()
    return pl.String()


def _decoded(d: DType) -> DType:
    """The type of the values of a nested type as JSON holds them (texts for what JSON has no value of)."""
    if isinstance(d, pl.List):
        return pl.List(_decoded(plain_type(d.inner)))
    if isinstance(d, pl.Array):
        return pl.Array(_decoded(plain_type(d.inner)), d.size)
    if isinstance(d, pl.Struct):
        return pl.Struct([pl.Field(f.name, _decoded(plain_type(f.dtype))) for f in d.fields])
    name = _name(d)
    if name in ("Boolean", "Null", "UInt64", "UInt128", "Int128"):
        return d
    if name in _WHOLE:
        return pl.Int64()
    if name in ("Float32", "Float64"):
        return pl.Float64()
    return pl.String()


def _rust_value(v: object, d: DType) -> object:
    """A value read from JSON as the engine's Polars makes one of the type `d` of it (`any_of`, then not strict).

    A text becomes a text, a category, one of an enum's values (else nothing) or bytes (its own,
    not read as hexadecimal); a date, a time, a duration or a decimal is not read from a text.
    """
    if v is None:
        return None
    if isinstance(d, pl.List | pl.Array):
        inner = plain_type(d.inner)
        return [_rust_value(x, inner) for x in _items(v)]
    if isinstance(d, pl.Struct):
        fields = _fields(v)
        return {f.name: _rust_value(fields.get(f.name), plain_type(f.dtype)) for f in d.fields}
    if not isinstance(v, str):
        return v
    if isinstance(d, pl.Enum):
        return v if v in d.categories.to_list() else None
    name = _name(d)
    if name == "Binary":
        return v.encode()
    return None if name in ("Date", "Datetime", "Time", "Duration", "Decimal") else v


def _items(v: object) -> list[object]:
    items: list[object] = v  # type: ignore[assignment]
    return items


def _fields(v: object) -> dict[str, object]:
    fields: dict[str, object] = v  # type: ignore[assignment]
    return fields


def _plain_json(v: object) -> object:
    """A Python value of a `_jsonable` column as the JSON value: bytes as hexadecimal."""
    if isinstance(v, bytes):
        return _hex(v)
    if isinstance(v, list):
        items: list[object] = v  # pyright: ignore[reportUnknownVariableType]
        return [_plain_json(x) for x in items]
    if isinstance(v, dict):
        fields: dict[str, object] = v  # pyright: ignore[reportUnknownVariableType]
        return {k: _plain_json(x) for k, x in fields.items()}
    return v


def _json_texts(s: pl.Series) -> list[str | None]:
    """The values of a nested column as JSON (`json_of`, `json_column`)."""
    loose = s.cast(_jsonable(s.dtype))
    return [None if v is None else _json.dumps(_plain_json(v)) for v in loose.to_list()]  # type: ignore[arg-type]


def data_of(s: pl.Series) -> pl.Series:
    """A Polars column as the engine's values (see the module)."""
    d = s.dtype
    name = _name(d)
    if name in ("Null", "Boolean", "String", "Date", "Time"):
        return s
    if isinstance(d, pl.Datetime):
        # A cell of a column with a time zone shows the time of day there.
        plain = s.dt.replace_time_zone(None) if d.time_zone is not None else s
        return plain.cast(pl.Datetime("ms"))
    if isinstance(d, pl.Duration):
        return s.cast(pl.Duration("ms"))
    if name in ("Float32", "Float64"):
        return s.cast(pl.Float64)
    if name in _WHOLE:
        return s.cast(pl.Int64)
    if name == "Binary":
        return s.bin.encode("hex")
    if isinstance(d, pl.List | pl.Array | pl.Struct):
        return pl.Series(s.name, _json_texts(s), dtype=pl.String)
    # Decimals, categories, whole numbers beyond 64 bits: as Polars writes them.
    return s.cast(pl.String)


def _json_kind(v: object) -> str:
    if isinstance(v, bool):
        return "bool"
    if isinstance(v, int):
        return "int"
    if isinstance(v, float):
        return "float"
    if isinstance(v, str):
        return "str"
    return "list" if isinstance(v, list) else "dict"


def _any_of(v: object, d: DType) -> None:
    """Whether a JSON value is one of a type inside a list, an array or a struct (`any_of`); says why not."""
    if v is None:
        return
    kind = _json_kind(v)
    no = StoreError(f"{_json.dumps(v)} is no {type_text(d)}")  # type: ignore[arg-type]
    name = _name(d)
    if name == "Boolean":
        if kind != "bool":
            raise no
    elif name in ("Float32", "Float64"):
        if kind not in ("int", "float"):
            raise no
    elif d.is_integer():
        if kind != "int" or not -(2**63) <= v < 2**64:  # type: ignore[operator]
            raise no
    elif isinstance(d, pl.List):
        if not isinstance(v, list):
            raise no
        items: list[object] = v  # pyright: ignore[reportUnknownVariableType]
        for x in items:
            _any_of(x, plain_type(d.inner))
    elif isinstance(d, pl.Array):
        if not isinstance(v, list) or len(v) != d.size:  # pyright: ignore[reportUnknownArgumentType]
            raise StoreError(f"{_json.dumps(v)} is no array of {d.size} values")  # type: ignore[arg-type]
        items = v  # pyright: ignore[reportUnknownVariableType]
        for x in items:
            _any_of(x, plain_type(d.inner))
    elif isinstance(d, pl.Struct):
        if not isinstance(v, dict):
            raise no
        fields: dict[str, object] = v  # pyright: ignore[reportUnknownVariableType]
        names = [f.name for f in d.fields]
        other = next((k for k in fields if k not in names), None)
        if other is not None:
            raise StoreError(f"the struct has no field {debug(other)}; its fields are [{', '.join(map(debug, names))}]")
        for f in d.fields:
            _any_of(fields.get(f.name), plain_type(f.dtype))
    # What is written as text in JSON is read by Polars as its type.
    elif kind != "str":
        raise no


def _as_list(s: pl.Series) -> pl.Series:
    d = s.dtype
    return s.cast(pl.List(d.inner)) if isinstance(d, pl.Array) else s


def _nulls(s: pl.Series, d: DType) -> int:
    """How many items of the lists in a column (at every depth) are null."""
    if isinstance(d, pl.List | pl.Array):
        items = _as_list(s).explode()
        return items.null_count() + _nulls(items, plain_type(d.inner))
    if isinstance(d, pl.Struct):
        total = 0
        for f in d.fields:
            total += _nulls(s.struct.field(f.name), plain_type(f.dtype))
        return total
    return 0


def _lost(loose: pl.Series, made: pl.Series, d: DType) -> str | None:
    """What a list whose values did not become ones of its type holds (`nested`), said; None: nothing lost."""
    if isinstance(d, pl.List | pl.Array):
        a, b = _as_list(loose), _as_list(made)
        for items, got in zip(a.to_list(), b.to_list(), strict=True):
            if items is not None and sum(x is None for x in items) != sum(x is None for x in got):
                listed = _json.dumps([_plain_json(x) for x in items])
                return f"{listed} holds what is no {type_text(plain_type(d.inner))}"
        return _lost(a.explode(), b.explode(), plain_type(d.inner))
    if isinstance(d, pl.Struct):
        for f in d.fields:
            found = _lost(loose.struct.field(f.name), made.struct.field(f.name), plain_type(f.dtype))
            if found is not None:
                return found
    return None


def series_of(name: str, data: pl.Series, dtype: DType) -> pl.Series:
    """The engine's values as a Polars column of the type `dtype`; what is none of the type is said, with the row."""
    plain = data.alias(name)
    if type_text(plain.dtype) == type_text(dtype):
        return plain

    def fail(e: Exception) -> StoreError:
        return StoreError(f"column {debug(name)} as {type_text(dtype)}: {polars_said(e)}")

    def texts() -> list[str | None]:
        kind = _name(plain.dtype)
        if kind == "String":
            return plain.to_list()
        if kind == "Null":
            return []
        raise StoreError(f"column {debug(name)} is {type_text(dtype)} and holds {kind}")

    def row(k: int, why: str) -> StoreError:
        return StoreError(f"{name}, row {k + 1}: {why}")

    if isinstance(dtype, pl.Binary):
        values = texts()
        if not values:
            made = plain.cast(dtype)
        else:
            out: list[bytes | None] = []
            for k, t in enumerate(values):
                try:
                    out.append(None if t is None else _unhex(t))
                except StoreError as why:
                    raise row(k, str(why)) from None
            made = pl.Series(name, out, dtype=pl.Binary)
    elif isinstance(dtype, pl.List | pl.Array | pl.Struct) and texts():
        values = texts()
        for k, t in enumerate(values):
            if t is None:
                continue
            try:
                v = json.loads(t)
            except ValueError as e:
                raise row(k, f"{debug(t)} is no JSON: {e}") from None
            try:
                _any_of(v, dtype)
            except StoreError as why:
                raise row(k, str(why)) from None
        # The values as JSON has them, then each as the engine's Polars makes a value of the
        # type from it (`Series::from_any_values_and_dtype`, not strict).
        loose = pl.Series(name, [None if t is None else json.loads(t) for t in values], dtype=_decoded(dtype))
        made = pl.Series(name, [_rust_value(v, dtype) for v in loose.to_list()], dtype=dtype, strict=False)
        if _nulls(loose, dtype) != _nulls(made, dtype):
            for k in range(len(plain)):  # pragma: no branch - a list in some row lost what it held
                lost = _lost(loose.slice(k, 1), made.slice(k, 1), dtype)
                if lost is not None:
                    raise row(k, lost)
    elif isinstance(dtype, pl.Datetime) and dtype.time_zone is not None:
        # What a cell holds is the time of day in the column's zone.
        try:
            made = plain.cast(pl.Datetime(dtype.time_unit)).dt.replace_time_zone(
                dtype.time_zone, ambiguous="earliest", non_existent="null"
            )
        except PolarsError as e:
            raise fail(e) from None
    else:
        try:
            made = plain.cast(dtype, strict=True)
        except PolarsError as e:
            raise fail(e) from None
    # A value that did not become one of the type must not be lost without a word.
    if made.null_count() != plain.null_count():
        mask = made.is_null() & plain.is_not_null()
        k = next(k for k, m in enumerate(mask.to_list()) if m)
        raise row(k, f"{cell_text(plain, k) or ''} is no {type_text(dtype)}")
    return made.alias(name)


_SHORT = {
    "Int8": "i8", "Int16": "i16", "Int32": "i32", "Int64": "i64", "Int128": "i128", "UInt8": "u8", "UInt16": "u16",
    "UInt32": "u32", "UInt64": "u64", "UInt128": "u128", "Float32": "f32", "Float64": "f64", "String": "str",
    "Boolean": "bool", "Date": "date", "Time": "time", "Null": "null", "Binary": "binary", "Categorical": "cat",
    "Enum": "enum",
}  # fmt: skip
_UNIT = {"ns": "ns", "us": "μs", "ms": "ms"}


def display(d: DType) -> str:
    """A type as Rust's Polars writes it with `{}`: `i64`, `str`, `list[f64]`, `datetime[μs]`."""
    if isinstance(d, pl.List):
        return f"list[{display(plain_type(d.inner))}]"
    if isinstance(d, pl.Array):
        return f"array[{display(plain_type(d.inner))}, {d.size}]"
    if isinstance(d, pl.Struct):
        return f"struct[{len(d.fields)}]"
    if isinstance(d, pl.Decimal):
        return f"decimal[{d.precision},{d.scale}]"
    if isinstance(d, pl.Datetime):
        zone = "" if d.time_zone is None else f", {d.time_zone}"
        return f"datetime[{_UNIT[d.time_unit]}{zone}]"
    if isinstance(d, pl.Duration):
        return f"duration[{_UNIT[d.time_unit]}]"
    name = d.base_type().__name__
    return _SHORT.get(name, name.lower())


_RFC3339 = re.compile(r"\d{4}-\d{1,2}-\d{1,2}T\d{1,2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:?\d{2})?")


def _moment(s: pl.Series, to: DType) -> pl.Series:
    """Texts as the engine's Polars casts them to a date (`2026-1-31`), a moment (RFC 3339) or a time (never)."""
    if isinstance(to, pl.Date):
        return s.str.to_date("%Y-%m-%d", strict=False)
    if not isinstance(to, pl.Datetime):
        return pl.Series(s.name, [None] * len(s), dtype=to)
    # The time of day as written: a zone or an offset written with it is not taken into account.
    texts = [None if t is None or not (m := _RFC3339.fullmatch(t)) else t[: m.start(2)] if m.group(2) else t
             for t in s.to_list()]  # fmt: skip
    stamps = pl.Series(s.name, texts, dtype=pl.String).str.to_datetime(
        "%Y-%m-%dT%H:%M:%S%.f", time_unit="ns", strict=False
    )
    plain = stamps.cast(pl.Datetime(to.time_unit))
    return plain if to.time_zone is None else plain.dt.replace_time_zone(to.time_zone, non_existent="null")


def _listed(s: pl.Series, to: DType) -> pl.Series:
    """Each text a list of itself (at every depth), cast as it can be (`strict_cast` to a list)."""
    inner = plain_type(to.inner)  # type: ignore[attr-defined]
    made = _listed(s, inner) if isinstance(inner, pl.List) else s.cast(inner, strict=False)
    return pl.Series(s.name, [None if t is None else [v] for t, v in zip(s.to_list(), made.to_list(), strict=True)],
                     dtype=to)  # fmt: skip


def strict_cast(s: pl.Series, to: DType) -> pl.Series:
    """`Series::strict_cast` of the Polars built into the Rust engine.

    That Polars still casts a text to a date, a time of day or a moment, which the Polars of
    this environment has given up (`str.to_date` and its kin parse them as the cast did).
    """
    if s.dtype == pl.String and isinstance(to, pl.List):
        # Each text a list of itself, cast as it can be (a text that is no number: a list with an
        # empty value): what the engine's Polars does, and the cast says nothing of what it lost.
        return _listed(s, to)
    if s.dtype == pl.String and isinstance(to, pl.Date | pl.Datetime | pl.Time):
        made = _moment(s, to)
        if made.null_count() != s.null_count():
            failed = [v for v, m in zip(s.to_list(), made.to_list(), strict=True) if v is not None and m is None]
            shown = ", ".join(debug(v) for v in failed[:10])
            msg = (
                f"conversion from `str` to `{display(to)}` failed in column {_quoted(s.name)} "
                f"for {len(failed)} out of {len(s)} values: [{shown}]\n\nYou might want to try:\n- setting "
                "`strict=False` to set values that cannot be converted to `null`\n- using `str.strptime`, "
                "`str.to_date`, or `str.to_datetime` and providing a format string"
            )
            raise StoreError(msg)
        return made
    try:
        return s.cast(to, strict=True)
    except PolarsError as e:
        raise StoreError(polars_said(e)) from None
