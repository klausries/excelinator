# SPDX-License-Identifier: MIT OR Apache-2.0
"""Columns as the Rust engine's `Data` has them (`xl_engine::data`, and the parsers of `view`).

The engine knows nine types: `Null`, `Boolean`, `Int64`, `Float64`, `String`, `Date`,
`Datetime` (milliseconds), `Time` (nanoseconds) and `Duration` (milliseconds). A Polars
column of another type is taken as Arrow hands it over to the engine (`canon`).
"""

from __future__ import annotations

import math
import re

import polars as pl

from xlframes.model._style import rust_display

from ._find import dtype_name
from ._model import RegionError
from ._text import WHITESPACE, debug, trim

__all__ = ["canon", "civil", "concat", "days_from_civil", "float_text", "parse_clock", "parse_date", "parse_datetime",
           "parse_duration", "text"]  # fmt: skip

_DAY_MS = 86_400_000


def civil(days: int) -> tuple[int, int, int]:
    """(year, month, day) of days since 1970-01-01."""
    z = days + 719_468
    era, doe = divmod(z, 146_097)
    yoe = (doe - doe // 1460 + doe // 36_524 - doe // 146_096) // 365
    doy = doe - (365 * yoe + yoe // 4 - yoe // 100)
    mp = (5 * doy + 2) // 153
    d = doy - (153 * mp + 2) // 5 + 1
    m = mp + 3 if mp < 10 else mp - 9
    return (yoe + era * 400 + int(m <= 2), m, d)


def days_from_civil(y: int, m: int, d: int) -> int:
    """Days since 1970-01-01 of a date."""
    y = y - 1 if m <= 2 else y
    era, yoe = divmod(y, 400)
    mp = (m + 9) % 12
    doy = (153 * mp + 2) // 5 + d - 1
    doe = yoe * 365 + yoe // 4 - yoe // 100 + doy
    return era * 146_097 + doe - 719_468


def _tdiv(a: int, b: int) -> int:
    q = abs(a) // b
    return q if a >= 0 else -q


def _to_ms(values: list[int | None], unit: str) -> list[int | None]:
    per = {"ms": 1, "us": 1000, "ns": 1_000_000}[unit]
    return [None if v is None else _tdiv(v, per) for v in values]


def canon(s: pl.Series) -> pl.Series:
    """The column in one of the engine's nine types, as the engine reads it from Arrow."""
    d = s.dtype
    if dtype_name(s) in ("Null", "Boolean", "Int64", "Float64", "String", "Date", "Time"):
        return s
    if d.is_integer():
        whole = s.cast(pl.Int64, strict=False)
        if whole.null_count() > s.null_count():
            raise RegionError(f"column {debug(s.name)} holds whole numbers beyond those a cell can hold")
        return whole
    if d.is_float() or d.is_decimal():
        return s.cast(pl.Float64)
    if dtype_name(s) in ("Categorical", "Enum"):
        return s.cast(pl.String)
    if isinstance(d, pl.Datetime | pl.Duration):
        ms = _to_ms(s.to_physical().to_list(), str(d.time_unit))
        target = pl.Datetime("ms") if isinstance(d, pl.Datetime) else pl.Duration("ms")
        return pl.Series(s.name, ms, dtype=pl.Int64).cast(target)
    raise RegionError(f"column {debug(s.name)} has the type {d}, which a cell cannot hold")


def float_text(x: float) -> str:
    """A float as Polars casts it to text: `1.0`, `0.5`, `1e20`."""
    if math.isnan(x):
        return "NaN"
    if math.isinf(x):
        return "inf" if x > 0 else "-inf"
    if x == math.trunc(x) and abs(x) < 1e16:
        return f"{x:.1f}"
    a = abs(x)
    if a >= 1e16 or a < 1e-5:
        mantissa, _, exponent = repr(x).partition("e")
        return f"{mantissa}e{int(exponent)}"
    return rust_display(x)


def _date_text(days: int) -> str:
    y, m, d = civil(days)
    return f"{y:04}-{m:02}-{d:02}"


def _clock_text(ns: int) -> str:
    """A time of day in nanoseconds as `hh:mm:ss`, a fraction in 3, 6 or 9 digits as needed."""
    s, frac = divmod(ns, 1_000_000_000)
    base = f"{s // 3600:02}:{s // 60 % 60:02}:{s % 60:02}"
    if frac == 0:
        return base
    if frac % 1_000_000 == 0:
        return f"{base}.{frac // 1_000_000:03}"
    if frac % 1000 == 0:
        return f"{base}.{frac // 1000:06}"
    return f"{base}.{frac:09}"


def _duration_text(ms: int) -> str:
    """A duration in milliseconds as Polars shows it: `1d 2h 3m 4s 5ms`, `0ms`."""
    if ms == 0:
        return "0ms"
    sign = "-" if ms < 0 else ""
    rest = abs(ms)
    parts: list[str] = []
    for unit, size in (("d", 86_400_000), ("h", 3_600_000), ("m", 60_000), ("s", 1000), ("ms", 1)):
        if rest >= size:
            parts.append(f"{rest // size}{unit}")
            rest %= size
    return sign + " ".join(parts)


def text(s: pl.Series, k: int) -> str | None:
    """The value at a row as text, the way Polars casts it to a string; None for null (or past the end)."""
    if k >= len(s):
        return None
    name = dtype_name(s)
    if name == "Null":
        return None
    v = s.to_physical()[k]
    if v is None:
        return None
    if name == "Boolean":
        return "true" if v else "false"
    if name == "Float64":
        return float_text(float(v))
    if name == "Date":
        return _date_text(int(v))
    if name == "Datetime":
        day, rest = divmod(int(v), _DAY_MS)
        return f"{_date_text(day)} {_clock_text(rest // 1000 * 1_000_000_000)}.{rest % 1000:03}"
    if name == "Time":
        return _clock_text(int(v))
    if name == "Duration":
        return _duration_text(int(v))
    return str(v)


def _empty(s: pl.Series) -> bool:
    return s.dtype == pl.Null or (s.dtype == pl.String and s.null_count() == len(s))


def concat(parts: list[pl.Series], name: str) -> pl.Series:
    """Columns one below the other.

    Parts of one type keep it; whole numbers and fractions together are fractions; a part
    without any value takes the type of the others; anything else becomes text.
    """
    n = sum(len(p) for p in parts)
    types = sorted({dtype_name(p) for p in parts if not _empty(p)})
    if not types:
        return pl.Series(name, [None] * n, dtype=pl.Null)
    if len(types) == 1 or types == ["Float64", "Int64"]:
        target = parts[[dtype_name(p) for p in parts].index(types[0])].dtype
        pieces = [p.cast(target) if dtype_name(p) in types else pl.Series([None] * len(p), dtype=target) for p in parts]
        return pl.concat(pieces).alias(name)
    return pl.Series(name, [text(p, k) for p in parts for k in range(len(p))], dtype=pl.String)


def _digits(s: str) -> int | None:
    return int(s) if s and s.isascii() and s.isdigit() and int(s) < 2**63 else None


def parse_date(s: str) -> int | None:
    """`2026-01-31` as days since 1970; also as written in German, `31.1.2026` (two-digit years up to 29 are 20xx)."""
    s = trim(s)

    def part(sep: str) -> list[int] | None:
        got = [_digits(x) for x in s.split(sep)]
        return [x for x in got if x is not None] if len(got) == 3 and all(x is not None for x in got) else None

    iso, german = part("-"), part(".")
    if iso is not None:
        y, m, d = iso
    elif german is not None:
        d, m, y = german
        if len(s.rsplit(".", 1)[-1]) <= 2:
            y += 2000 if y < 30 else 1900
    else:
        return None
    days = days_from_civil(y, m, d)
    return days if 1 <= m <= 12 and civil(days) == (y, m, d) else None


def parse_clock(s: str) -> int | None:
    """`12:30:00`, `12:30:00.250`, `12:30` as nanoseconds since midnight."""
    main, _, frac = trim(s).partition(".")
    parts = main.split(":")
    if not 2 <= len(parts) <= 3:
        return None
    h, m = _digits(parts[0]), _digits(parts[1])
    sec = _digits(parts[2]) if len(parts) == 3 else 0
    if h is None or m is None or sec is None:
        return None
    if h > 23 or m > 59 or sec > 59 or len(frac) > 9 or (frac and _digits(frac) is None):
        return None
    f = int(frac.ljust(9, "0")) if frac else 0
    return ((h * 60 + m) * 60 + sec) * 1_000_000_000 + f


def parse_datetime(s: str) -> int | None:
    """`2026-01-31 12:30:00` (or with `T`) as milliseconds since 1970; a date alone is midnight."""
    s = trim(s)
    k = next((i for i, c in enumerate(s) if c in " T"), None)
    date, time = (s, None) if k is None else (s[:k], s[k + 1 :])
    days = parse_date(date)
    ns = 0 if time is None else parse_clock(time)
    if days is None or ns is None:
        return None
    return days * _DAY_MS + ns // 1_000_000


def parse_duration(s: str) -> int | None:
    """A duration as Polars writes it (`1d 2h 3m 4s 5ms`) in milliseconds."""
    s = trim(s)
    sign, s = (-1, s[1:]) if s.startswith("-") else (1, s)
    sizes = {"d": 86_400_000, "h": 3_600_000, "m": 60_000, "s": 1000, "ms": 1}
    total = 0
    for part in (p for p in re.split(f"[{WHITESPACE}]", s) if p):
        k = next((i for i, c in enumerate(part) if not ("0" <= c <= "9")), None)
        n = None if k is None else _digits(part[:k])
        size = None if k is None else sizes.get(part[k:])
        if n is None or size is None:
            return None
        total += n * size
    return sign * total
