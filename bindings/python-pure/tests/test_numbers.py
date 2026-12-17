# SPDX-License-Identifier: MIT OR Apache-2.0
"""Numbers, date serials and number formats (the rules of xl-serial and xl-cells)."""

from __future__ import annotations

import datetime as dt
import math

from hypothesis import given
from hypothesis import strategies as st

from xlframes.model import (
    MAX_SERIAL_1900,
    MAX_SERIAL_1904,
    DateSystem,
    IsoDate,
    builtin_num_format,
    builtin_num_format_id,
    is_date_format,
    iso_date,
    parse_f64,
    parse_i32,
    parse_u32,
    serial_from_ymd,
    ymd_from_serial,
)


def test_rust_parsing_rules() -> None:
    assert parse_f64("1.5") == 1.5
    assert parse_f64("+.5e1") == 5.0
    assert parse_f64("-Infinity") == -math.inf
    assert math.isnan(parse_f64("NaN") or 0.0)
    for bad in ("", "1_0", " 1", "0x1", "e5", "1e"):
        assert parse_f64(bad) is None
    assert parse_u32("+7") == 7
    assert parse_u32("-1") is None
    assert parse_u32("4294967296") is None
    assert parse_u32("") is None
    assert parse_i32("-5") == -5
    assert parse_i32("2147483648") is None


def test_the_1900_system() -> None:
    v = DateSystem.V1900
    assert serial_from_ymd(1900, 1, 0, v) == 0
    assert serial_from_ymd(1900, 1, 1, v) == 1
    assert serial_from_ymd(1900, 2, 28, v) == 59
    assert serial_from_ymd(1900, 2, 29, v) == 60
    assert serial_from_ymd(1900, 3, 1, v) == 61
    assert serial_from_ymd(9999, 12, 31, v) == MAX_SERIAL_1900
    assert serial_from_ymd(1899, 12, 31, v) is None
    assert serial_from_ymd(2021, 2, 29, v) is None
    assert serial_from_ymd(2021, 13, 1, v) is None
    assert serial_from_ymd(10000, 1, 1, v) is None
    assert serial_from_ymd(2000, 2, 29, v) == 36585
    assert serial_from_ymd(2021, 4, 31, v) is None
    assert ymd_from_serial(0, v) == (1900, 1, 0)
    assert ymd_from_serial(60, v) == (1900, 2, 29)
    assert ymd_from_serial(59, v) == (1900, 2, 28)
    assert ymd_from_serial(61, v) == (1900, 3, 1)
    assert ymd_from_serial(-1, v) is None
    assert ymd_from_serial(MAX_SERIAL_1900 + 1, v) is None


def test_the_1904_system() -> None:
    v = DateSystem.V1904
    assert serial_from_ymd(1904, 1, 1, v) == 0
    assert serial_from_ymd(1903, 12, 31, v) is None
    assert serial_from_ymd(9999, 12, 31, v) == MAX_SERIAL_1904
    assert ymd_from_serial(0, v) == (1904, 1, 1)
    assert ymd_from_serial(MAX_SERIAL_1904 + 1, v) is None


@given(st.dates(min_value=dt.date(1900, 3, 1), max_value=dt.date(9999, 12, 31)), st.sampled_from(list(DateSystem)))
def test_dates_go_there_and_back(d: dt.date, system: DateSystem) -> None:
    if system is DateSystem.V1904 and d.year < 1904:
        return
    s = serial_from_ymd(d.year, d.month, d.day, system)
    assert s is not None
    assert ymd_from_serial(s, system) == (d.year, d.month, d.day)


def test_iso_cells() -> None:
    assert iso_date("2021-01-02", date1904=False) == (44198.0, IsoDate.DATE)
    assert iso_date(" 2021-01-02T06:00:00Z ", date1904=False) == (44198.25, IsoDate.DATE_TIME)
    assert iso_date("24:00", date1904=False) == (1.0, IsoDate.TIME)
    for bad in ("24:01", "1:60", "1:2:60", "1:2:3:4", "1", "x:1", "1:2:x", "2021-01", "2021-x-1", "2021-01-02Tx",
                "xT01:00", "2021-02-30", "1:2:nan"):  # fmt: skip
        assert iso_date(bad, date1904=False) is None, bad


def test_number_formats() -> None:
    assert builtin_num_format(14) == "mm-dd-yy"
    assert builtin_num_format(23) is None
    assert builtin_num_format_id("@") == 49
    assert builtin_num_format_id("nope") is None
    dates = ["yyyy-mm-dd", "[h]:mm", "[MM]", "[ss]", "h", "D"]
    plain = ["0.00", '"day"0', "\\d0", "_d0", "*d0", "[Red]0", "[$-409]0", "[]0", "General", '"unterminated']
    assert all(is_date_format(f) for f in dates)
    assert not any(is_date_format(f) for f in plain)


def test_an_unclosed_bracket_ends_the_format() -> None:
    assert is_date_format("[hh")
    assert not is_date_format("[Red")
