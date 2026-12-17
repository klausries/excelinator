# SPDX-License-Identifier: MIT OR Apache-2.0
"""The `_xHHHH_` escapes of ST_Xstring (ECMA-376 part 1, 22.9.2.19), as the writer writes and the reader reads them."""

from __future__ import annotations

import re

__all__ = ["escape_controls", "escape_text", "t_element", "unescape"]

_ESCAPE = re.compile(r"_x[0-9A-Fa-f]{4}_")
_RUN = re.compile(r"(?:_x[0-9A-Fa-f]{4}_)+")


def escape_text(s: str) -> str:
    """Text for element content.

    XML escapes, `_x005F_` before what would read as an escape, `_xHHHH_` for characters
    XML cannot carry (and carriage returns).
    """
    out: list[str] = []
    for i, c in enumerate(s):
        if c == "&":
            out.append("&amp;")
        elif c == "<":
            out.append("&lt;")
        elif c == ">":
            out.append("&gt;")
        elif c == "_" and _ESCAPE.match(s, i):
            out.append("_x005F_")
        elif c in "\t\n":
            out.append(c)
        elif ord(c) < 0x20 or c in "￾￿":
            out.append(f"_x{ord(c):04X}_")
        else:
            out.append(c)
    return "".join(out)


def escape_controls(s: str) -> str:
    """Only the ST_Xstring part of `escape_text`.

    Control characters (line breaks and tabs too, for attributes) as `_xHHHH_`, `_x005F_`
    before what would read as an escape.
    """
    out: list[str] = []
    for i, c in enumerate(s):
        if c == "_" and _ESCAPE.match(s, i):
            out.append("_x005F_")
        elif ord(c) < 0x20 or c in "￾￿":
            out.append(f"_x{ord(c):04X}_")
        else:
            out.append(c)
    return "".join(out)


def _run(m: re.Match[str]) -> str:
    text = m.group(0)
    units = [int(text[i + 2 : i + 6], 16) for i in range(0, len(text), 7)]
    data = b"".join(u.to_bytes(2, "little") for u in units)
    return data.decode("utf-16-le", errors="replace")


def unescape(s: str) -> str:
    """Decode `_xHHHH_` (consecutive escapes may form a surrogate pair)."""
    if "_x" not in s:
        return s
    return _RUN.sub(_run, s)


def t_element(text: str) -> str:
    """A `<t>` element of a text, with `xml:space="preserve"` where it has outer spaces."""
    space = ' xml:space="preserve"' if text != text.strip() else ""
    return f"<t{space}>{escape_text(text)}</t>"
