# SPDX-License-Identifier: MIT OR Apache-2.0
"""Formatting attributes one layer sets (`xl_look::parts`).

From a cell format every attribute has a value, the defaults included; from a
differential format (conditional formats, table styles) only what it names.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict

from xlframes.model import parse_f64
from xlframes.model._style import Style, part_xml
from xlframes.xlsx import unescape_xstring

from ._color import Spec, spec_of
from ._tree import Node, parse_tree

__all__ = ["KEYS", "SIDE_KEYS", "Partial", "Raw", "alignment", "border", "fill", "font", "of_dxf", "of_style",
           "protection"]  # fmt: skip


class Raw(BaseModel):
    """A value of a formatting attribute before colours are resolved."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    kind: Literal["text", "number", "flag", "color", "nothing"]
    text: str | None = None
    number: float | None = None
    flag: bool | None = None
    color: Spec | None = None


def text(t: str) -> Raw:
    """A text value."""
    return Raw(kind="text", text=t)


def number(n: float) -> Raw:
    """A number value."""
    return Raw(kind="number", number=n)


def flag(b: bool) -> Raw:  # noqa: FBT001 - a value, not an option
    """A yes or no."""
    return Raw(kind="flag", flag=b)


def color(s: Spec) -> Raw:
    """A colour as stated."""
    return Raw(kind="color", color=s)


NOTHING = Raw(kind="nothing")
YES = Raw(kind="flag", flag=True)
NO = Raw(kind="flag", flag=False)

#: The attributes a layer sets, by name.
Partial = dict[str, Raw]

SIDES = ("left", "right", "top", "bottom", "diagonal", "vertical", "horizontal")
SIDE_KEYS: tuple[tuple[str, str], ...] = (
    ("border_left", "border_left_color"),
    ("border_right", "border_right_color"),
    ("border_top", "border_top_color"),
    ("border_bottom", "border_bottom_color"),
    ("border_diagonal", "border_diagonal_color"),
    ("border_vertical", "border_vertical_color"),
    ("border_horizontal", "border_horizontal_color"),
)

#: All attributes of a cell's look, in a fixed order.
KEYS: tuple[str, ...] = (
    "font_name", "font_size", "bold", "italic", "underline", "strike", "font_color", "font_script",
    "fill_pattern", "fill_color", "fill_background",
    "border_left", "border_left_color", "border_right", "border_right_color", "border_top", "border_top_color",
    "border_bottom", "border_bottom_color", "border_diagonal", "border_diagonal_color", "diagonal_up",
    "diagonal_down", "horizontal", "vertical", "wrap", "rotation", "indent", "shrink", "num_format", "locked",
    "hidden",
)  # fmt: skip


def font(n: Node, p: Partial, *, complete: bool) -> None:
    """Font attributes; in a cell format's font a missing element is the default."""
    for key, el in (("bold", "b"), ("italic", "i"), ("strike", "strike")):
        c = n.child(el)
        if c is not None:
            p[key] = flag(c.flag())
        elif complete:
            p[key] = NO
    u = n.child("u")
    if u is not None:
        p["underline"] = text(u.get("val") or "single")
    elif complete:
        p["underline"] = text("none")
    va = n.child("vertAlign")
    v = va.get("val") if va is not None else None
    if v is not None:
        p["font_script"] = text(v)
    elif complete:
        p["font_script"] = text("baseline")
    nm = n.child("name") or n.child("rFont")
    name = nm.get("val") if nm is not None else None
    if name is not None:
        p["font_name"] = text(unescape_xstring(name))
    sz = n.child("sz")
    size = sz.get("val") if sz is not None else None
    f = parse_f64(size) if size is not None else None
    if f is not None:
        p["font_size"] = number(f)
    cn = n.child("color")
    fc = spec_of(cn) if cn is not None else None
    if fc is not None:
        p["font_color"] = color(fc)
    elif complete:
        p["font_color"] = color(Spec(kind="auto"))


def _none_fill(p: Partial) -> None:
    p["fill_pattern"] = text("none")
    p["fill_color"] = NOTHING
    p["fill_background"] = NOTHING


def fill(n: Node, p: Partial, *, differential: bool) -> None:
    """Fill attributes; in a differential format a solid fill's colour is its `bgColor`."""
    g = n.child("gradientFill")
    if g is not None:
        p["fill_pattern"] = text("gradient")
        stops: list[Spec] = []
        for st in g.all("stop"):
            c = st.child("color")
            sp = spec_of(c) if c is not None else None
            if sp is not None:
                stops.append(sp)
        p["fill_color"] = color(stops[0]) if stops else NOTHING
        p["fill_background"] = color(stops[-1]) if stops else NOTHING
        return
    pf = n.child("patternFill")
    if pf is None:
        if not differential:
            _none_fill(p)
        return
    fgn, bgn = pf.child("fgColor"), pf.child("bgColor")
    fg = spec_of(fgn) if fgn is not None else None
    bg = spec_of(bgn) if bgn is not None else None
    pattern = pf.get("patternType")
    if pattern is None:
        # A differential fill without a pattern is solid when it gives a colour.
        if differential and (fg is not None or bg is not None):
            pattern = "solid"
        elif differential:
            return
        else:
            pattern = "none"
    if pattern == "none":
        _none_fill(p)
        return
    background: Spec | None
    if differential and pattern == "solid":
        fore, background = (bg if bg is not None else fg), None
    elif pattern == "solid":
        fore, background = (fg if fg is not None else Spec(kind="auto")), None
    else:
        # A pattern: its colour on the background.
        fore = fg if fg is not None or differential else Spec(kind="auto")
        background = bg if bg is not None or differential else Spec(kind="indexed", index=65)
    p["fill_pattern"] = text(pattern)
    if fore is not None:
        p["fill_color"] = color(fore)
    elif not differential:  # pragma: no cover - a cell format's fill always has a colour by now (as in Rust)
        p["fill_color"] = NOTHING
    if background is not None:
        p["fill_background"] = color(background)
    elif not differential or pattern == "solid":
        p["fill_background"] = NOTHING


def border(n: Node, p: Partial, *, complete: bool) -> None:
    """Border attributes; the sides a cell format leaves out have none; `start`, `end` are left, right."""
    for i, side in enumerate(SIDES):
        el = n.child(side)
        if el is None and side in ("left", "right"):
            el = n.child("start" if side == "left" else "end")
        sk, ck = SIDE_KEYS[i]
        if el is not None:
            style = el.get("style") or "none"
            none = style == "none"
            p[sk] = text(style)
            cn = el.child("color")
            c = spec_of(cn) if cn is not None else None
            if c is not None and not none:
                p[ck] = color(c)
            elif none:
                p[ck] = NOTHING
            else:
                p[ck] = color(Spec(kind="auto"))
        elif complete and i < 5:
            p[sk] = text("none")
            p[ck] = NOTHING
    for key, attr in (("diagonal_up", "diagonalUp"), ("diagonal_down", "diagonalDown")):
        v = n.bool_attr(attr)
        if v is not None:
            p[key] = flag(v)
        elif complete:
            p[key] = NO


def alignment(n: Node | None, p: Partial, *, complete: bool) -> None:
    """Alignment attributes."""

    def get(k: str) -> str | None:
        return None if n is None else n.get(k)

    for key, attr, default in (("horizontal", "horizontal", "general"), ("vertical", "vertical", "bottom")):
        v = get(attr)
        if v is not None:
            p[key] = text(v)
        elif complete:
            p[key] = text(default)
    for key, attr in (("rotation", "textRotation"), ("indent", "indent")):
        raw = get(attr)
        f = parse_f64(raw) if raw is not None else None
        if f is not None:
            p[key] = number(f)
        elif complete:
            p[key] = number(0.0)
    for key, attr in (("wrap", "wrapText"), ("shrink", "shrinkToFit")):
        b = None if n is None else n.bool_attr(attr)
        if b is not None:
            p[key] = flag(b)
        elif complete:
            p[key] = NO


def protection(n: Node | None, p: Partial, *, complete: bool) -> None:
    """Protection attributes (a cell is locked and not hidden by default)."""
    for key, default in (("locked", True), ("hidden", False)):
        b = None if n is None else n.bool_attr(key)
        if b is not None:
            p[key] = flag(b)
        elif complete:
            p[key] = YES if default else NO


def of_style(s: Style) -> Partial:
    """Every attribute of a cell format."""
    p: Partial = {}
    font_x, fill_x, border_x = part_xml(s)
    t = parse_tree(font_x)
    f = t.child("font") if t is not None else None
    if f is not None:
        font(f, p, complete=True)
    t = parse_tree(fill_x)
    if t is not None:
        fill(t.child("fill") or Node(), p, differential=False)
    t = parse_tree(border_x)
    b = t.child("border") if t is not None else None
    if b is not None:
        border(b, p, complete=True)
    # The defaults of a font that names neither.
    p.setdefault("font_name", text("Calibri"))
    p.setdefault("font_size", number(11.0))
    if s.alignment_xml is not None:
        t = parse_tree(s.alignment_xml)
        alignment(t.child("alignment") if t is not None else None, p, complete=True)
    else:
        a = Node(name="alignment")
        if s.h_align is not None:
            a.attrs.append(("horizontal", s.h_align))
        if s.v_align is not None:
            a.attrs.append(("vertical", s.v_align))
        if s.wrap:
            a.attrs.append(("wrapText", "1"))
        a.attrs.append(("textRotation", str(s.rotation)))
        a.attrs.append(("indent", str(s.indent)))
        alignment(a, p, complete=True)
    prot = parse_tree(s.protection_xml) if s.protection_xml is not None else None
    protection(prot.child("protection") if prot is not None else None, p, complete=True)
    p["num_format"] = text(s.num_format)
    return p


def of_dxf(xml: str) -> Partial:
    """The attributes a differential format (the content of a `<dxf>`) sets."""
    p: Partial = {}
    t = parse_tree(xml)
    if t is None:
        return p
    t = t.child("dxf") or t
    for name, reader in (("font", "font"), ("fill", "fill"), ("border", "border")):
        n = t.child(name)
        if n is None:
            continue
        if reader == "font":
            font(n, p, complete=False)
        elif reader == "fill":
            fill(n, p, differential=True)
        else:
            border(n, p, complete=False)
    a = t.child("alignment")
    if a is not None:
        alignment(a, p, complete=False)
    pr = t.child("protection")
    if pr is not None:
        protection(pr, p, complete=False)
    nf = t.child("numFmt")
    code = nf.get("formatCode") if nf is not None else None
    if code is not None:
        p["num_format"] = text(code)
    return p
