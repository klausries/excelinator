# SPDX-License-Identifier: MIT OR Apache-2.0
"""Text as Rust handles it: its whitespace, ASCII-only case folding, `{:?}` of strings and lists."""

from __future__ import annotations

import unicodedata
from collections.abc import Iterable

__all__ = ["ascii_eq", "ascii_lower", "debug", "debug_list", "is_alphabetic", "is_alphanumeric", "trim"]

#: The characters Rust's `char::is_whitespace` accepts (Unicode `White_Space`).
WHITESPACE = "".join(
    map(
        chr,
        (*range(0x09, 0x0E), 0x20, 0x85, 0xA0, 0x1680, *range(0x2000, 0x200B), 0x2028, 0x2029, 0x202F, 0x205F, 0x3000),
    )
)
_ASCII_LOWER = str.maketrans("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz")
_ESCAPES = {"\0": "\\0", "\t": "\\t", "\r": "\\r", "\n": "\\n", "\\": "\\\\", '"': '\\"'}
#: Categories Rust writes as `\u{…}` in `{:?}`: not printable, or extending the character before.
_HIDDEN = frozenset(("Cc", "Cf", "Zl", "Zp", "Zs", "Co", "Cs", "Cn", "Mn", "Me"))
_NUMERIC = frozenset(("Nd", "Nl", "No"))


def trim(s: str) -> str:
    """Rust `str::trim`: whitespace off both ends."""
    return s.strip(WHITESPACE)


def ascii_lower(s: str) -> str:
    """ASCII letters in lower case, others as they are."""
    return s.translate(_ASCII_LOWER)


def ascii_eq(a: str, b: str) -> bool:
    """Rust `eq_ignore_ascii_case`."""
    return len(a) == len(b) and ascii_lower(a) == ascii_lower(b)


def is_alphabetic(c: str) -> bool:
    """Rust `char::is_alphabetic` (letters and letter numbers)."""
    return c.isalpha() or unicodedata.category(c) == "Nl"


def is_alphanumeric(c: str) -> bool:
    """Rust `char::is_alphanumeric`."""
    return is_alphabetic(c) or unicodedata.category(c) in _NUMERIC


def debug(s: str) -> str:
    """A string as Rust's `{:?}` writes it: in double quotes, with escapes."""
    out = ['"']
    for c in s:
        esc = _ESCAPES.get(c)
        if esc is not None:
            out.append(esc)
        elif c != " " and unicodedata.category(c) in _HIDDEN:
            out.append(f"\\u{{{ord(c):x}}}")
        else:
            out.append(c)
    out.append('"')
    return "".join(out)


def debug_list(items: Iterable[str]) -> str:
    """A list of strings as Rust's `{:?}` writes it: `["a", "b"]`."""
    return "[" + ", ".join(debug(s) for s in items) + "]"
