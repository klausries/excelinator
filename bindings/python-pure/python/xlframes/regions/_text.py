# SPDX-License-Identifier: MIT OR Apache-2.0
"""Text as Rust handles it: its whitespace, `{:?}` of strings and lists."""

from __future__ import annotations

import unicodedata
from collections.abc import Iterable

from xlframes.model import _rust

__all__ = ["debug", "debug_list", "is_alphabetic", "is_alphanumeric", "trim"]

#: The characters Rust's `char::is_whitespace` accepts (Unicode `White_Space`).
WHITESPACE = "".join(
    map(
        chr,
        (*range(0x09, 0x0E), 0x20, 0x85, 0xA0, 0x1680, *range(0x2000, 0x200B), 0x2028, 0x2029, 0x202F, 0x205F, 0x3000),
    )
)
_NUMERIC = frozenset(("Nd", "Nl", "No"))


def trim(s: str) -> str:
    """Rust `str::trim`: whitespace off both ends."""
    return s.strip(WHITESPACE)


def is_alphabetic(c: str) -> bool:
    """Rust `char::is_alphabetic` (letters and letter numbers)."""
    return c.isalpha() or unicodedata.category(c) == "Nl"


def is_alphanumeric(c: str) -> bool:
    """Rust `char::is_alphanumeric`."""
    return is_alphabetic(c) or unicodedata.category(c) in _NUMERIC


def debug(s: str) -> str:
    """A string as Rust's `{:?}` writes it: in double quotes, with escapes (`model._rust`)."""
    return _rust.debug_str(s)


def debug_list(items: Iterable[str]) -> str:
    """A list of strings as Rust's `{:?}` writes it: `["a", "b"]`."""
    return "[" + ", ".join(debug(s) for s in items) + "]"
