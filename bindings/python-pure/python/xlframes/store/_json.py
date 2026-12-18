# SPDX-License-Identifier: MIT OR Apache-2.0
r"""JSON as serde_json writes it in the Rust engine (`preserve_order`, `float_roundtrip`).

Keys keep their order, `dumps` is `serde_json::to_string` and `dumps(..., pretty=True)` is
`to_string_pretty` (two spaces). Numbers are written as ryu writes them: `1e+16`, `0.00001`,
`1e-6`, `1.0`; a float that is not finite is `null`. Strings escape `"`, `\\` and the control
characters, as serde_json does, and nothing else.
"""

from __future__ import annotations

import json
import math

__all__ = ["JsonValue", "dumps", "float_json", "loads"]

#: A JSON value; nested values are `object` (beartype takes no recursive alias on Python 3.11).
JsonValue = bool | int | float | str | list[object] | dict[str, object] | None

_ESCAPES = {'"': '\\"', "\\": "\\\\", "\n": "\\n", "\r": "\\r", "\t": "\\t", "\b": "\\b", "\f": "\\f"}


def float_json(x: float) -> str:
    """A float as serde_json writes it (ryu)."""
    if not math.isfinite(x):
        return "null"
    r = repr(x)
    mantissa, e, exponent = r.partition("e")
    if not e:
        return r
    power = int(exponent)
    if power == -5:  # ryu writes 1e-5 to 9.99e-5 as decimals, Python's repr does not
        sign = "-" if mantissa.startswith("-") else ""
        digits = mantissa.lstrip("-").replace(".", "")
        return f"{sign}0.0000{digits.rstrip('0') or '0'}"
    return f"{mantissa}e{'+' if power > 0 else '-'}{abs(power)}"


def _text(s: str) -> str:
    out = ['"']
    for c in s:
        esc = _ESCAPES.get(c)
        if esc is not None:
            out.append(esc)
        elif ord(c) < 0x20:  # the control characters
            out.append(f"\\u{ord(c):04x}")
        else:
            out.append(c)
    out.append('"')
    return "".join(out)


def _write(v: object, out: list[str], indent: str | None, depth: int) -> None:
    if v is None:
        out.append("null")
    elif v is True:
        out.append("true")
    elif v is False:
        out.append("false")
    elif isinstance(v, int):
        out.append(str(v))
    elif isinstance(v, float):
        out.append(float_json(v))
    elif isinstance(v, str):
        out.append(_text(v))
    elif isinstance(v, list):
        listed: list[object] = v  # pyright: ignore[reportUnknownVariableType]
        _items(out, "[]", [(None, x) for x in listed], indent, depth)
    elif isinstance(v, dict):
        mapped: dict[object, object] = v  # pyright: ignore[reportUnknownVariableType]
        _items(out, "{}", [(str(k), x) for k, x in mapped.items()], indent, depth)
    else:
        msg = f"no JSON value: {v!r}"
        raise TypeError(msg)


def _items(
    out: list[str], brackets: str, items: list[tuple[str | None, object]], indent: str | None, depth: int
) -> None:
    if not items:
        out.append(brackets)
        return
    out.append(brackets[0])
    inner = None if indent is None else "\n" + indent * (depth + 1)
    for k, (key, value) in enumerate(items):
        if k:
            out.append(",")
        if inner is not None:
            out.append(inner)
        if key is not None:
            out.append(_text(key))
            out.append(":" if indent is None else ": ")
        _write(value, out, indent, depth + 1)
    if indent is not None:
        out.append("\n" + indent * depth)
    out.append(brackets[1])


def dumps(value: JsonValue, *, pretty: bool = False) -> str:
    """`serde_json::to_string` (or `to_string_pretty`) of the value."""
    out: list[str] = []
    _write(value, out, "  " if pretty else None, 0)
    return "".join(out)


def loads(text: str | bytes) -> JsonValue:
    """JSON read as serde_json reads it into a `Value` (keys in order)."""
    value: JsonValue = json.loads(text)
    return value
