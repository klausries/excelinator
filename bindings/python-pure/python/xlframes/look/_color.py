# SPDX-License-Identifier: MIT OR Apache-2.0
"""Colours as SpreadsheetML states them, resolved to RGB as Excel shows them (`xl_look::color`).

Theme colours swap the light and dark pairs of the scheme; tints are worked out with the
integer HLS conversion of the Windows SDK (HLSMAX 240), which matches what Excel displays.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

from pydantic import BaseModel, ConfigDict

from xlframes.model import parse_f64, parse_u32
from xlframes.model._style import rust_display

from ._tree import Node, parse_tree

__all__ = ["DEFAULT_PALETTE", "OFFICE_SCHEME", "Colors", "Spec", "channel", "hex6", "spec_of", "spec_text", "tinted"]


class Spec(BaseModel):
    """A colour as a file states it: RGB, theme slot, palette index (each with a tint), or automatic."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    kind: Literal["rgb", "theme", "indexed", "auto"]
    rgb: str | None = None
    index: int | None = None
    tint: float = 0.0


def spec_of(n: Node) -> Spec | None:
    """The colour of a `<color>`, `<fgColor>` or `<bgColor>` element."""
    t = n.get("tint")
    tint = parse_f64(t) if t is not None else None
    tint = 0.0 if tint is None else tint
    if n.bool_attr("auto") is True:
        return Spec(kind="auto")
    rgb = n.get("rgb")
    if rgb is not None:
        h = hex6(rgb)
        return None if h is None else Spec(kind="rgb", rgb=h, tint=tint)
    for kind in ("theme", "indexed"):
        v = n.get(kind)
        i = parse_u32(v) if v is not None else None
        if i is not None:
            return Spec(kind="theme" if kind == "theme" else "indexed", index=i, tint=tint)
    return None


def spec_text(s: Spec) -> str:
    """How the file states a colour: `theme 4 tint 0.6`, `rgb FF0000`, `indexed 10`, `auto`."""
    tint = "" if s.tint == 0.0 else f" tint {rust_display(s.tint)}"
    if s.kind == "rgb":
        return f"rgb {s.rgb}{tint}"
    if s.kind == "auto":
        return "auto"
    return f"{s.kind} {s.index}{tint}"


#: Excel's default palette (BIFF8, indexes 0-63).
DEFAULT_PALETTE: tuple[str, ...] = (
    "000000", "FFFFFF", "FF0000", "00FF00", "0000FF", "FFFF00", "FF00FF", "00FFFF",
    "000000", "FFFFFF", "FF0000", "00FF00", "0000FF", "FFFF00", "FF00FF", "00FFFF",
    "800000", "008000", "000080", "808000", "800080", "008080", "C0C0C0", "808080",
    "9999FF", "993366", "FFFFCC", "CCFFFF", "660066", "FF8080", "0066CC", "CCCCFF",
    "000080", "FF00FF", "FFFF00", "00FFFF", "800080", "800000", "008080", "0000FF",
    "00CCFF", "CCFFFF", "CCFFCC", "FFFF99", "99CCFF", "FF99CC", "CC99FF", "FFCC99",
    "3366FF", "33CCCC", "99CC00", "FFCC00", "FF9900", "FF6600", "666699", "969696",
    "003366", "339966", "003300", "333300", "993300", "993366", "333399", "333333",
)  # fmt: skip

#: The colour scheme of the Office theme (2013 to 2022): dk1, lt1, dk2, lt2, accent1-6, hlink, folHlink.
OFFICE_SCHEME: tuple[str, ...] = (
    "000000", "FFFFFF", "44546A", "E7E6E6", "4472C4", "ED7D31", "A5A5A5", "FFC000", "5B9BD5", "70AD47", "0563C1",
    "954F72",
)  # fmt: skip

_SLOTS = ("dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink",
          "folHlink")  # fmt: skip


def hex6(text: str) -> str | None:
    """`RRGGBB` in upper case from `RRGGBB` or `AARRGGBB`; None for anything else."""
    t = text.strip()
    if len(t) not in (6, 8) or not all(c in "0123456789abcdefABCDEF" for c in t):
        return None
    return t[-6:].upper()


def channel(rgb: str, i: int) -> int:
    """The channel (0 red, 1 green, 2 blue) of `RRGGBB`; 0 where the text holds none."""
    h = rgb[2 * i : 2 * i + 2]
    if len(h) != 2 or not all(c in "0123456789abcdefABCDEF" for c in h):
        return 0
    return int(h, 16)


@dataclass
class Colors:
    """What colours resolve against: the theme's scheme and the palette."""

    scheme: list[str] = field(default_factory=lambda: list(OFFICE_SCHEME))
    palette: list[str] = field(default_factory=lambda: list(DEFAULT_PALETTE))
    own_theme: bool = False

    @classmethod
    def of(cls, theme: str | None, palette: list[str]) -> Colors:
        """From a theme part (None: the Office theme) and the file's own palette (empty: the default)."""
        c = cls()
        root = parse_tree(theme) if theme is not None else None
        scheme = root.find("clrScheme") if root is not None else None
        if scheme is not None:
            for i, slot in enumerate(_SLOTS):
                n = scheme.child(slot)
                if n is None:
                    continue
                srgb, sys = n.child("srgbClr"), n.child("sysClr")
                rgb = srgb.get("val") if srgb is not None else None
                if rgb is None and sys is not None:
                    rgb = sys.get("lastClr")
                h = hex6(rgb) if rgb is not None else None
                if h is not None:
                    c.scheme[i] = h
            c.own_theme = True
        # An entry that is no colour leaves the default of its index (black beyond the
        # default palette, to keep the indexes of the entries after it).
        for i, p in enumerate(palette):
            h = hex6(p)
            inside = i < len(c.palette)
            if h is not None and inside:
                c.palette[i] = h
            elif h is not None:
                c.palette.append(h)
            elif not inside:
                c.palette.append("000000")
        return c

    def rgb(self, spec: Spec, auto: str | None) -> str | None:
        """The RGB of a colour; `auto` is what automatic means in the context.

        None: automatic with nothing given for it, or a palette index beyond the palette.
        """
        if spec.kind == "auto":
            return auto
        if spec.kind == "rgb":
            base = spec.rgb or "000000"
        elif spec.kind == "theme":
            i = spec.index or 0
            # Theme indexes swap the light and dark pairs of the scheme.
            slot = {0: 1, 1: 0, 2: 3, 3: 2}.get(i, i)
            if slot >= len(self.scheme):
                return None
            base = self.scheme[slot]
        else:
            i = spec.index or 0
            if i == 64:
                return "000000" if auto is None else auto
            if i == 65:
                base = "FFFFFF"
            elif i < len(self.palette):
                base = self.palette[i]
            else:
                return None
        return base if spec.tint == 0.0 else tinted(base, spec.tint)


_M = 240


def _div(a: int, b: int) -> int:
    """Integer division truncating toward zero, as in C and Rust."""
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b >= 0) else -q


def tinted(rgb: str, tint: float) -> str:
    """A colour lightened (tint > 0) or darkened (tint < 0) in HLS space, as Excel shows it."""
    m = _M
    r, g, b = channel(rgb, 0), channel(rgb, 1), channel(rgb, 2)
    hi, lo = max(r, g, b), min(r, g, b)
    lum = _div((hi + lo) * m + 255, 510)
    if hi == lo:
        hue, sat = _div(m * 2, 3), 0
    else:
        if lum <= m // 2:
            sat = _div((hi - lo) * m + _div(hi + lo, 2), hi + lo)
        else:
            sat = _div((hi - lo) * m + _div(510 - hi - lo, 2), 510 - hi - lo)

        def delta(c: int) -> int:
            return _div((hi - c) * (m // 6) + _div(hi - lo, 2), hi - lo)

        if r == hi:
            hue = delta(b) - delta(g)
        elif g == hi:
            hue = m // 3 + delta(r) - delta(b)
        else:
            hue = 2 * m // 3 + delta(g) - delta(r)
        if hue < 0:
            hue += m
        if hue > m:  # pragma: no cover - kept as in the Windows SDK; the deltas stay within a sixth
            hue -= m
    lf = lum * (1.0 + tint) if tint < 0.0 else lum * (1.0 - tint) + m * tint
    lv = min(max(int(lf), 0), m)
    if sat == 0:
        v = _div(lv * 255 + m // 2, m)
        return f"{v:02X}{v:02X}{v:02X}"
    m2 = _div(lv * (m + sat) + m // 2, m) if lv <= m // 2 else lv + sat - _div(lv * sat + m // 2, m)
    m1 = 2 * lv - m2

    def part(h: int) -> int:
        h = h + m if h < 0 else h - m if h > m else h
        if h < m // 6:
            return m1 + _div((m2 - m1) * h + m // 12, m // 6)
        if h < m // 2:
            return m2
        if h < m * 2 // 3:
            return m1 + _div((m2 - m1) * (m * 2 // 3 - h) + m // 12, m // 6)
        return m1

    def q(h: int) -> int:
        return min(max(_div(part(h) * 255 + m // 2, m), 0), 255)

    return f"{q(hue + m // 3):02X}{q(hue):02X}{q(hue - m // 3):02X}"
