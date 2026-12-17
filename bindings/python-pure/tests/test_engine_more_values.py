# SPDX-License-Identifier: MIT OR Apache-2.0
"""The value functions of `_more.py` (dates, text, numbers, finance) against the Rust engine.

Each golden case (`tests/golden/more_values.json`, written by `tests_rust/golden_more_values.py` with
the Rust engine) is a small workbook and the Rust engine's `recalculation` of it; the Python engine
must give the same text. The small helpers that stand in for Rust's own (`as` casts, `f64::max`,
`powf`, `trim_start_matches` …) are checked directly where no workbook reaches a branch: the
expected values are what the Rust standard library gives.
"""

# The helpers that stand in for Rust's own are private to the module: checked here directly.
# ruff: noqa: SLF001
# pyright: reportPrivateUsage=false

from __future__ import annotations

import base64
import json
import math
import pathlib

import pytest

from xlframes.engine import _more, recalculation, run
from xlframes.engine._ir import lit
from xlframes.xlsx import read_book

GOLDEN = pathlib.Path(__file__).parent / "golden" / "more_values.json"


def _cases() -> list[tuple[str, str, str]]:
    raw: object = json.loads(GOLDEN.read_text(encoding="utf-8"))
    assert isinstance(raw, list)
    out: list[tuple[str, str, str]] = []
    for item in raw:  # pyright: ignore[reportUnknownVariableType]
        assert isinstance(item, dict)
        name, xlsx, rust = item["name"], item["xlsx"], item["rust"]  # pyright: ignore[reportUnknownVariableType]
        assert isinstance(name, str)
        assert isinstance(xlsx, str)
        assert isinstance(rust, str)
        out.append((name, xlsx, rust))
    return out


CASES = _cases()


@pytest.mark.parametrize(("xlsx", "rust"), [(x, r) for _, x, r in CASES], ids=[n for n, _, _ in CASES])
def test_like_rust(xlsx: str, rust: str) -> None:
    book = read_book(base64.b64decode(xlsx))
    assert recalculation(run, book) == rust


def test_as_casts_like_rust() -> None:
    # `f64 as i64`: NaN is 0, infinities and large values saturate, the rest is cut toward zero.
    assert _more._as_i64(math.nan) == 0
    assert _more._as_i64(math.inf) == 2**63 - 1
    assert _more._as_i64(-math.inf) == -(2**63)
    assert _more._as_i64(1e300) == 2**63 - 1
    assert _more._as_i64(-2.7) == -2
    assert _more._as_usize(-3.0) == 0
    assert _more._as_usize(7.9) == 7


def test_comparisons_like_rust() -> None:
    # `partial_cmp(..).unwrap_or(Equal)` and `str::cmp`.
    assert [_more._cmp(1.0, 2.0), _more._cmp(2.0, 1.0), _more._cmp(1.0, 1.0)] == [-1, 1, 0]
    assert _more._cmp(math.nan, 1.0) == 0
    assert [_more._cmp_str("a", "b"), _more._cmp_str("b", "a"), _more._cmp_str("a", "a")] == [-1, 1, 0]


def test_sum_and_product_like_rust() -> None:
    # `Iterator::sum` of f64 starts from -0.0; `product` from 1.0.
    empty = _more._sum([])
    assert empty == 0.0
    assert math.copysign(1.0, empty) == -1.0
    assert _more._sum([1.5, 2.0]) == 3.5
    assert _more._product([]) == 1.0
    assert _more._product([2.0, 3.0]) == 6.0


def test_max_min_pow_like_rust() -> None:
    # `f64::max` and `f64::min` give way to the other value for NaN.
    assert _more._fmax(math.nan, 1.0) == 1.0
    assert _more._fmax(1.0, math.nan) == 1.0
    assert _more._fmax(1.0, 2.0) == 2.0
    assert _more._fmin(math.nan, 1.0) == 1.0
    assert _more._fmin(1.0, math.nan) == 1.0
    assert _more._fmin(1.0, 2.0) == 1.0
    # `powf`: overflow is infinity, 0 to a negative power infinity, a negative base to a fraction NaN.
    assert _more._powf(2.0, 3.0) == 8.0
    assert _more._powf(10.0, 400.0) == math.inf
    assert _more._powf(0.0, -1.0) == math.inf
    assert math.isnan(_more._powf(-8.0, 0.5))


def test_trim_matches_like_rust() -> None:
    # `trim_start_matches` / `trim_end_matches` with a text pattern: every repeat goes; "" changes nothing.
    assert _more._trim_start_matches("aab", "a") == "b"
    assert _more._trim_start_matches("aab", "") == "aab"
    assert _more._trim_end_matches("baa", "a") == "b"
    assert _more._trim_end_matches("baa", "") == "baa"


def test_windows_1252() -> None:
    # CHAR's codes run from 1 to 255; `char::from_u32` refuses surrogates and codes above 0x10FFFF.
    assert _more.windows_1252(65) == "A"
    assert _more.windows_1252(128) == "€"
    assert _more.windows_1252(0xD800) == ""
    assert _more.windows_1252(0x110000) == ""
    assert _more.windows_1252(-1) == ""


def test_zfill_of_no_width_is_the_text() -> None:
    s = lit("7")
    assert _more.zfill(s, 0) is s
