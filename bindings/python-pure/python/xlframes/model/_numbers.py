# SPDX-License-Identifier: MIT OR Apache-2.0
"""Numbers and dates as the file spells them: Rust's parsing rules, date serials, number formats.

Ports of `xl_serial` and of the number-format helpers of `xl_cells::model`.
"""

from __future__ import annotations

import math
import re
from enum import Enum

__all__ = ["MAX_SERIAL_1900", "MAX_SERIAL_1904", "DateSystem", "IsoDate", "builtin_num_format",
           "builtin_num_format_id", "is_date_format", "iso_date", "iso_format", "parse_f64", "parse_i32", "parse_i64",
           "parse_u32", "parse_usize", "serial_from_ymd", "weekday", "ymd_from_serial"]  # fmt: skip

_SPECIAL = {"inf", "+inf", "-inf", "infinity", "+infinity", "-infinity", "nan", "+nan", "-nan"}
_NUMBER = re.compile(r"[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?")


def parse_f64(s: str) -> float | None:
    """Rust's `str::parse::<f64>`: no whitespace, no underscores; `inf` and `nan` in any case."""
    if _NUMBER.fullmatch(s) is None and s.lower() not in _SPECIAL:
        return None
    return float(s)


def _parse_int(s: str, lo: int, hi: int) -> int | None:
    if not (s.isascii() and s.isdigit()):  # the plain case first: this is asked for every cell
        body = s[1:] if s[:1] in ("+", "-") else s
        if not (body.isascii() and body.isdigit()) or (s.startswith("-") and lo == 0):
            return None
    n = int(s)
    return n if lo <= n <= hi else None


def parse_u32(s: str) -> int | None:
    """Rust's `str::parse::<u32>`."""
    return _parse_int(s, 0, 2**32 - 1)


def parse_i32(s: str) -> int | None:
    """Rust's `str::parse::<i32>`."""
    return _parse_int(s, -(2**31), 2**31 - 1)


def parse_i64(s: str) -> int | None:
    """Rust's `str::parse::<i64>`."""
    return _parse_int(s, -(2**63), 2**63 - 1)


def parse_usize(s: str) -> int | None:
    """Rust's `str::parse::<usize>` (64 bits)."""
    return _parse_int(s, 0, 2**64 - 1)


class DateSystem(Enum):
    """The two date systems of SpreadsheetML (`workbookPr/@date1904`)."""

    V1900 = "1900"
    V1904 = "1904"


MAX_SERIAL_1900 = 2_958_465
MAX_SERIAL_1904 = 2_957_003
_EPOCH_1900 = -25_569
_EPOCH_1904 = -24_107


def _days_from_civil(y: int, m: int, d: int) -> int:
    y = y - 1 if m <= 2 else y
    era = y // 400
    yoe = y - era * 400
    doy = (153 * (m - 3 if m > 2 else m + 9) + 2) // 5 + d - 1
    doe = yoe * 365 + yoe // 4 - yoe // 100 + doy
    return era * 146_097 + doe - 719_468


def _civil_from_days(z: int) -> tuple[int, int, int]:
    z += 719_468
    era = z // 146_097
    doe = z - era * 146_097
    yoe = (doe - doe // 1460 + doe // 36_524 - doe // 146_096) // 365
    doy = doe - (365 * yoe + yoe // 4 - yoe // 100)
    mp = (5 * doy + 2) // 153
    d = doy - (153 * mp + 2) // 5 + 1
    m = mp + 3 if mp < 10 else mp - 9
    return (yoe + era * 400 + 1 if m <= 2 else yoe + era * 400), m, d


def _is_leap(y: int) -> bool:
    return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0


def _days_in_month(y: int, m: int) -> int:
    if m in (1, 3, 5, 7, 8, 10, 12):
        return 31
    if m in (4, 6, 9, 11):
        return 30
    return 29 if _is_leap(y) else 28


def serial_from_ymd(year: int, month: int, day: int, system: DateSystem) -> int | None:
    """The serial of a date; in the 1900 system (1900, 2, 29) is 60 and (1900, 1, 0) is 0."""
    if not 1 <= month <= 12 or year > 9999:
        return None
    if system is DateSystem.V1900:
        if (year, month, day) == (1900, 1, 0):
            return 0
        if (year, month, day) == (1900, 2, 29):
            return 60
        if year < 1900 or day < 1 or day > _days_in_month(year, month):
            return None
        s = _days_from_civil(year, month, day) - _EPOCH_1900
        return s - 1 if s < 61 else s
    if year < 1904 or day < 1 or day > _days_in_month(year, month):
        return None
    return _days_from_civil(year, month, day) - _EPOCH_1904


def ymd_from_serial(serial: int, system: DateSystem) -> tuple[int, int, int] | None:
    """The date of a serial as (year, month, day), or None out of range."""
    if system is DateSystem.V1900:
        if not 0 <= serial <= MAX_SERIAL_1900:
            return None
        if serial == 0:
            return 1900, 1, 0
        if serial == 60:
            return 1900, 2, 29
        days = serial + 1 + _EPOCH_1900 if serial < 60 else serial + _EPOCH_1900
    else:
        if not 0 <= serial <= MAX_SERIAL_1904:
            return None
        days = serial + _EPOCH_1904
    return _civil_from_days(days)


def weekday(serial: int, system: DateSystem) -> int | None:
    """Excel's `WEEKDAY(serial, 1)`: 1 Sunday … 7 Saturday (before 1900-03-01 one off, as in Excel)."""
    if system is DateSystem.V1900:
        if not 0 <= serial <= MAX_SERIAL_1900:
            return None
        offset = serial + 6
    else:
        if not 0 <= serial <= MAX_SERIAL_1904:
            return None
        offset = serial + 5  # 1904-01-01 was a Friday
    return offset % 7 + 1


class IsoDate(Enum):
    """The form of an ISO 8601 date cell (`t="d"`)."""

    NO = 0
    DATE = 1
    DATE_TIME = 2
    TIME = 3


def _time(s: str) -> float | None:
    parts = s.split(":")
    if len(parts) < 2 or len(parts) > 3:
        return None
    h, m = parse_u32(parts[0]), parse_u32(parts[1])
    sec = parse_f64(parts[2] if len(parts) == 3 else "0")
    if h is None or m is None or sec is None or math.isnan(sec):
        return None
    if h > 24 or (h == 24 and (m > 0 or sec > 0.0)) or m > 59 or not 0.0 <= sec < 60.0:
        return None
    return (h * 3600.0 + m * 60.0 + sec) / 86400.0


def _date(s: str, system: DateSystem) -> float | None:
    parts = s.split("-", 2)
    if len(parts) < 3:
        return None
    y, mo, d = parse_i32(parts[0]), parse_u32(parts[1]), parse_u32(parts[2])
    if y is None or mo is None or d is None:
        return None
    n = serial_from_ymd(y, mo, d, system)
    return None if n is None else float(n)


def iso_format(form: IsoDate, serial: float, *, date1904: bool) -> str | None:
    """The ISO 8601 text of a serial in a form (milliseconds where there are any)."""
    system = DateSystem.V1904 if date1904 else DateSystem.V1900
    if not math.isfinite(serial) or serial < 0.0 or form is IsoDate.NO:
        return None
    total = _round_half_away(serial * 86_400_000.0)
    day, ms = divmod(total, 86_400_000)
    h, m, s, f = ms // 3_600_000, ms // 60_000 % 60, ms // 1000 % 60, ms % 1000
    clock = f"{h:02}:{m:02}:{s:02}" if f == 0 else f"{h:02}:{m:02}:{s:02}.{f:03}"
    ymd = ymd_from_serial(day, system)
    date = None if ymd is None else f"{ymd[0]:04}-{ymd[1]:02}-{ymd[2]:02}"
    if form is IsoDate.DATE and ms == 0:
        return date
    if form is IsoDate.TIME and day == 0:
        return clock
    return None if date is None else f"{date}T{clock}"


def _round_half_away(x: float) -> int:
    """Rust's `f64::round`: halves away from zero."""
    return math.floor(x + 0.5) if x >= 0 else -math.floor(-x + 0.5)


def iso_date(text: str, *, date1904: bool) -> tuple[float, IsoDate] | None:
    """The serial of an ISO 8601 date, date and time, or time, with its form."""
    system = DateSystem.V1904 if date1904 else DateSystem.V1900
    t = text.strip()
    t = t.removesuffix("Z")
    d, sep, tm = t.partition("T")
    if sep:
        a, b = _date(d, system), _time(tm)
        return None if a is None or b is None else (a + b, IsoDate.DATE_TIME)
    if ":" in t:
        b = _time(t)
        return None if b is None else (b, IsoDate.TIME)
    a = _date(t, system)
    return None if a is None else (a, IsoDate.DATE)


_BUILTIN: dict[int, str] = {
    0: "General", 1: "0", 2: "0.00", 3: "#,##0", 4: "#,##0.00", 5: "$#,##0_);($#,##0)",
    6: "$#,##0_);[Red]($#,##0)", 7: "$#,##0.00_);($#,##0.00)", 8: "$#,##0.00_);[Red]($#,##0.00)", 9: "0%",
    10: "0.00%", 11: "0.00E+00", 12: "# ?/?", 13: "# ??/??", 14: "mm-dd-yy", 15: "d-mmm-yy", 16: "d-mmm",
    17: "mmm-yy", 18: "h:mm AM/PM", 19: "h:mm:ss AM/PM", 20: "h:mm", 21: "h:mm:ss", 22: "m/d/yy h:mm",
    37: "#,##0_);(#,##0)", 38: "#,##0_);[Red](#,##0)", 39: "#,##0.00_);(#,##0.00)",
    40: "#,##0.00_);[Red](#,##0.00)", 41: '_(* #,##0_);_(* \\(#,##0\\);_(* "-"_);_(@_)',
    42: '_($* #,##0_);_($* \\(#,##0\\);_($* "-"_);_(@_)', 43: '_(* #,##0.00_);_(* \\(#,##0.00\\);_(* "-"??_);_(@_)',
    44: '_($* #,##0.00_);_($* \\(#,##0.00\\);_($* "-"??_);_(@_)', 45: "mm:ss", 46: "[h]:mm:ss", 47: "mmss.0",
    48: "##0.0E+0", 49: "@",
}  # fmt: skip


def builtin_num_format(fmt_id: int) -> str | None:
    """A built-in number format by id (ECMA-376 part 1, 18.8.30, en-US)."""
    return _BUILTIN.get(fmt_id)


def builtin_num_format_id(code: str) -> int | None:
    """The id of a built-in number format code."""
    return next((i for i in range(50) if _BUILTIN.get(i) == code), None)


def is_date_format(code: str) -> bool:
    """Whether a number format shows a date or time (so a number is a date serial).

    Quoted text, escaped characters and bracketed colour, condition and locale sections are
    ignored; `[h]`, `[m]`, `[s]` (elapsed time) count.
    """
    it = iter(code)
    for c in it:
        if c == '"':
            for d in it:
                if d == '"':
                    break
        elif c in "\\_*":
            next(it, None)
        elif c == "[":
            inner: list[str] = []
            for d in it:
                if d == "]":
                    break
                inner.append(d.lower() if d.isascii() else d)
            s = "".join(inner)
            if s and (set(s) == {"h"} or set(s) == {"m"} or set(s) == {"s"}):
                return True
        elif c in "dDmMyYhHsS":
            return True
    return False
