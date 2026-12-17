# SPDX-License-Identifier: MIT OR Apache-2.0
"""The style sheet of a workbook (`xl/styles.xml`), read as `xl_cells::read::styles` reads it."""

from __future__ import annotations

from dataclasses import dataclass, field

from xlframes.model import builtin_num_format, parse_f64, parse_u32
from xlframes.model._style import Border, NamedStyle, Style, TableStyle, border_xml, fill_xml, font_xml

from ._xml import Attrs, Capture, escape_attr_plain, read_part, unescape_xstring, walk

__all__ = ["StyleSheet", "read_styles"]


@dataclass
class _Font:
    bold: bool = False
    italic: bool = False
    strike: bool = False
    underline: str | None = None
    name: str | None = None
    size: float | None = None
    color: str | None = None


@dataclass
class _Xf:
    num_format: str
    font: int | None
    fill: int | None
    border: int | None
    xf_id: int | None
    attrs: tuple[tuple[str, str], ...]
    alignment: tuple[str, list[tuple[str, str]]] | None = None
    protection: str | None = None


@dataclass
class StyleSheet:
    """What the style sheet holds."""

    styles: list[Style] = field(default_factory=list[Style])
    num_formats: list[tuple[int, str]] = field(default_factory=list[tuple[int, str]])
    dxfs: list[str] = field(default_factory=list[str])
    named_styles: list[NamedStyle] = field(default_factory=list[NamedStyle])
    style_xf_ids: list[tuple[str, int]] = field(default_factory=list[tuple[str, int]])
    style_xf_count: int = 0
    palette: list[str] = field(default_factory=list[str])
    table_styles: list[TableStyle] = field(default_factory=list[TableStyle])
    default_table_style: str | None = None
    default_pivot_style: str | None = None


def _argb(a: Attrs) -> str | None:
    c = a.get("rgb")
    return None if c is None or len(c) != 8 else c.upper()


def open_tag(name: str, a: Attrs) -> str:
    """A start tag of the main namespace with the element's own attributes."""
    return "<" + name + "".join(f' {k}="{escape_attr_plain(v)}"' for k, v in a.own()) + ">"


def _int(a: Attrs, k: str) -> int | None:
    v = a.get(k)
    return None if v is None else parse_u32(v)


def _yes(a: Attrs, k: str) -> bool:
    return a.get(k) in ("1", "true")


class _Normalized:
    """XML in the form `Capture` writes it, for comparing what was read with what the writer would write."""

    def __init__(self) -> None:
        self.cap = Capture()
        self.out: list[str] = []
        self.started = False
        self.root = ""

    def start(self, name: str, a: Attrs, /) -> None:
        if not self.started:
            self.out.append(open_tag(name, a))
            self.root = name
            self.cap.begin()
            self.started = True
        else:
            # (What the writer spells has one root and no text around it.)
            self.cap.start(name, a)

    def end(self, name: str, /) -> None:
        if self.cap.active() and self.cap.end(name):
            self.out.append(self.cap.take())

    def text(self, text: str, /) -> None:
        self.cap.text(text)


def normalized(xml: str) -> str:
    """XML in the form `Capture` writes it."""
    n = _Normalized()
    walk(xml.encode(), n)
    return "".join(n.out) + f"</{n.root}>"


class _Reader:
    def __init__(self) -> None:
        self.formats: dict[int, str] = {}
        self.declared: list[tuple[int, str]] = []
        self.fonts: list[_Font] = []
        self.fills: list[str | None] = []
        self.solid = False
        self.borders: list[list[Border | None]] = []
        self.side: int | None = None
        self.raw_fonts: list[str] = []
        self.raw_fills: list[str] = []
        self.raw_borders: list[str] = []
        self.part = Capture()
        self.part_open = ""
        self.cell_xfs: list[_Xf] = []
        self.style_xfs: list[_Xf] = []
        self.cell_styles: list[tuple[str, int, int | None, bool, bool, int | None]] = []
        self.path: list[str] = []
        self.dxfs: list[str] = []
        self.dxf = Capture()
        self.palette: list[str] = []
        self.table_styles: list[tuple[str, bool, bool, list[tuple[str, int | None, int | None]]]] = []
        self.default_table_style: str | None = None
        self.default_pivot_style: str | None = None
        self.choice = 0

    def start(self, name: str, a: Attrs, /) -> None:
        # Markup compatibility: the fallback counts, the choice (an extension) does not, and
        # the wrapper is no element of its own.
        if name == "Choice" or self.choice > 0:
            self.choice += 1
            return
        if name in ("AlternateContent", "Fallback"):
            return
        if self.dxf.active():
            self.dxf.start(name, a)
            return
        if self.part.active():
            self.part.start(name, a)
        path = self.path
        parent = path[-1] if path else ""
        grand = path[-2] if len(path) >= 2 else ""
        if name == "dxf" and parent == "dxfs" and len(path) == 2:
            self.dxf.begin()
            self.path.append(name)
            return
        if len(path) == 2 and (parent, name) in (("fonts", "font"), ("fills", "fill"), ("borders", "border")):
            self.part.begin()
            self.part_open = open_tag(name, a)
        self._element(grand, parent, name, a)
        path.append(name)

    def _element(self, grand: str, parent: str, name: str, a: Attrs) -> None:
        if (grand, parent, name) == ("colors", "indexedColors", "rgbColor"):
            self.palette.append((a.get("rgb") or "FF000000").upper())
        elif (parent, name) == ("styleSheet", "tableStyles"):
            self.default_table_style = a.get("defaultTableStyle")
            self.default_pivot_style = a.get("defaultPivotStyle")
        elif (parent, name) == ("tableStyles", "tableStyle"):

            def flag(k: str) -> bool:
                v = a.get(k)
                return True if v is None else v not in ("0", "false")

            self.table_styles.append((a.get("name") or "", flag("table"), flag("pivot"), []))
        elif (grand, parent, name) == ("tableStyles", "tableStyle", "tableStyleElement"):
            # (The path says a `tableStyle` was opened: there is one.)
            self.table_styles[-1][3].append((a.get("type") or "", _int(a, "size"), _int(a, "dxfId")))
        elif (parent, name) == ("numFmts", "numFmt"):
            fid = _int(a, "numFmtId")
            if fid is not None:
                code = unescape_xstring(a.get("formatCode") or "")
                self.declared.append((fid, code))
                self.formats[fid] = code
        elif (parent, name) == ("fonts", "font"):
            self.fonts.append(_Font())
        elif (grand, parent) == ("fonts", "font"):
            self._font(self.fonts[-1], name, a)
        elif (parent, name) == ("fills", "fill"):
            self.fills.append(None)
        elif (grand, parent, name) == ("fills", "fill", "patternFill"):
            self.solid = a.get("patternType") == "solid"
        elif (grand, parent, name) == ("fill", "patternFill", "fgColor"):
            if self.solid and self.fills:
                self.fills[-1] = _argb(a)
        elif (parent, name) == ("borders", "border"):
            self.borders.append([None, None, None, None])
        elif (grand, parent) == ("borders", "border"):
            sides = {"left": 0, "right": 1, "top": 2, "bottom": 3, "start": 0, "end": 1}
            self.side = sides.get(name)
            style = a.get("style")
            if self.side is not None and style is not None and style != "none" and self.borders:
                self.borders[-1][self.side] = Border(style=style)
        elif grand == "border" and name == "color" and self.side is not None and self.borders:
            b = self.borders[-1][self.side]
            if b is not None:
                self.borders[-1][self.side] = Border(style=b.style, color=_argb(a))
        elif parent in ("cellXfs", "cellStyleXfs") and name == "xf":
            self._xf(parent, a)
        elif grand in ("cellXfs", "cellStyleXfs") and parent == "xf" and name in ("alignment", "protection"):
            self._xf_part(grand, name, a)
        elif (parent, name) == ("cellStyles", "cellStyle"):
            self.cell_styles.append(
                (
                    a.get("name") or "",
                    _int(a, "xfId") or 0,
                    _int(a, "builtinId"),
                    _yes(a, "hidden"),
                    _yes(a, "customBuiltin"),
                    _int(a, "iLevel"),
                )
            )

    @staticmethod
    def _font(f: _Font, name: str, a: Attrs) -> None:
        if name == "b":
            f.bold = a.flag()
        elif name == "i":
            f.italic = a.flag()
        elif name == "strike":
            f.strike = a.flag()
        elif name == "u":
            u = a.get("val") or "single"
            f.underline = None if u == "none" else u
        elif name == "name":
            v = a.get("val")
            f.name = None if v is None else unescape_xstring(v)
        elif name == "sz":
            v = a.get("val")
            f.size = None if v is None else parse_f64(v)
        elif name == "color":
            f.color = _argb(a)

    def _xf(self, parent: str, a: Attrs) -> None:
        fid = _int(a, "numFmtId") or 0
        code = self.formats.get(fid)
        if code is None:
            code = builtin_num_format(fid)
        xf = _Xf(
            num_format="General" if code is None else code,
            font=_int(a, "fontId"),
            fill=_int(a, "fillId"),
            border=_int(a, "borderId"),
            xf_id=_int(a, "xfId"),
            attrs=tuple((k, v) for k, v in a.all() if k in ("quotePrefix", "pivotButton")),
        )
        (self.cell_xfs if parent == "cellXfs" else self.style_xfs).append(xf)

    def _xf_part(self, grand: str, name: str, a: Attrs) -> None:
        xfs = self.cell_xfs if grand == "cellXfs" else self.style_xfs
        tag = "<" + name + "".join(f' {k}="{escape_attr_plain(v)}"' for k, v in a.own()) + "/>"
        if name == "alignment":
            xfs[-1].alignment = (tag, list(a.all()))
        else:
            xfs[-1].protection = tag

    def end(self, name: str, /) -> None:
        if self.choice > 0:
            self.choice -= 1
            return
        if name in ("AlternateContent", "Fallback"):
            return
        if self.dxf.active():
            if self.dxf.end(name):
                self.dxfs.append(self.dxf.take())
                self.path.pop()
            return
        if self.part.active() and self.part.end(name):
            body = self.part.take()
            # Markup-compatibility branches lose their namespace in the capture: such a
            # part is kept by its fields only.
            x = "" if "<AlternateContent" in body else f"{self.part_open}{body}</{name}>"
            if name == "font":
                self.raw_fonts.append(x)
            elif name == "fill":
                self.raw_fills.append(x)
            else:
                self.raw_borders.append(x)
        self.path.pop()

    def text(self, text: str, /) -> None:
        if self.choice > 0:
            return
        if self.dxf.active():
            self.dxf.text(text)
        elif self.part.active():
            self.part.text(text)

    # --- styles of the parts ---------------------------------------------------------

    def build(self, x: _Xf) -> Style:
        font = self.fonts[x.font] if x.font is not None and x.font < len(self.fonts) else _Font()
        name, size = font.name, font.size
        # The writer's default font is Calibri 11; a font given only by name or only by
        # size gets the other default.
        if name is not None or size is not None:
            name = "Calibri" if name is None else name
            size = 11.0 if size is None else size
        default_font = name == "Calibri" and size == 11.0
        fill = self.fills[x.fill] if x.fill is not None and x.fill < len(self.fills) else None
        borders = self.borders[x.border] if x.border is not None and x.border < len(self.borders) else None
        fields: dict[str, object] = {}
        if x.alignment is not None:
            tag, attrs = x.alignment

            def get(k: str) -> str | None:
                return next((v for a, v in attrs if a == k), None)

            rot, ind = get("textRotation"), get("indent")
            fields = {
                "h_align": get("horizontal"),
                "v_align": get("vertical"),
                "wrap": get("wrapText") in ("1", "true"),
                "rotation": (parse_u32(rot) if rot is not None else None) or 0,
                "indent": (parse_u32(ind) if ind is not None else None) or 0,
            }
            known = ("horizontal", "vertical", "wrapText", "textRotation", "indent")
            plain = all(k in known and not (k == "wrapText" and v not in ("1", "true")) for k, v in attrs)
            if not plain:
                fields["alignment_xml"] = tag
        style = Style(
            num_format=x.num_format,
            bold=font.bold,
            italic=font.italic,
            underline=font.underline,
            strike=font.strike,
            font_name=None if default_font else name,
            font_size=None if default_font else size,
            font_color=font.color,
            fill=fill,
            borders=(borders[0], borders[1], borders[2], borders[3]) if borders else (None, None, None, None),
            xf_attrs=x.attrs,
            protection_xml=x.protection,
            h_align=_str(fields.get("h_align")),
            v_align=_str(fields.get("v_align")),
            wrap=fields.get("wrap") is True,
            rotation=_num(fields.get("rotation")),
            indent=_num(fields.get("indent")),
            alignment_xml=_str(fields.get("alignment_xml")),
        )
        # The XML of a part, where the fields do not say all of it.
        updates: dict[str, str] = {}
        for index, raws, writer, key in (
            (x.font, self.raw_fonts, font_xml, "font_xml"),
            (x.fill, self.raw_fills, fill_xml, "fill_xml"),
            (x.border, self.raw_borders, border_xml, "border_xml"),
        ):
            raw = raws[index] if index is not None and index < len(raws) else ""
            if raw and normalized(writer(style)) != raw:
                updates[key] = raw
        return style.model_copy(update=updates) if updates else style


def _str(v: object) -> str | None:
    return v if isinstance(v, str) else None


def _num(v: object) -> int:
    return v if isinstance(v, int) and not isinstance(v, bool) else 0


def read_styles(data: bytes) -> StyleSheet:
    """The style sheet of a workbook."""
    r = read_part(data, _Reader)
    sheet = StyleSheet(
        num_formats=r.declared,
        dxfs=r.dxfs,
        style_xf_ids=[(c[0], c[1]) for c in r.cell_styles],
        style_xf_count=len(r.style_xfs),
        palette=r.palette,
        default_table_style=r.default_table_style,
        default_pivot_style=r.default_pivot_style,
    )
    # Named styles, unless the file has the plain Normal alone.
    first = r.cell_styles[0] if r.cell_styles else None
    plain_normal = (
        len(r.cell_styles) <= 1
        and (first is None or (first[0] == "Normal" and first[1] == 0 and first[2] == 0 and not first[3]))
        and len(r.style_xfs) <= 1
        and (not r.style_xfs or r.build(r.style_xfs[0]) == Style())
    )
    if not plain_normal:
        # In the order of their formats (Normal, at 0, first), as the writer lays them out.
        for name, xf_id, builtin_id, hidden, custom_builtin, i_level in sorted(r.cell_styles, key=lambda c: c[1]):
            style = r.build(r.style_xfs[xf_id]) if xf_id < len(r.style_xfs) else Style()
            sheet.named_styles.append(
                NamedStyle(
                    name=name,
                    style=style,
                    builtin_id=builtin_id,
                    hidden=hidden,
                    custom_builtin=custom_builtin,
                    i_level=i_level,
                )
            )
    # The base of all formats is the named style with the lowest xfId (normally 0, Normal).
    base_xf = min((c[1] for c in r.cell_styles), default=0)
    for x in r.cell_xfs:
        style = r.build(x)
        xf_id = x.xf_id or 0
        named = next((c[0] for c in r.cell_styles if c[1] == xf_id and xf_id != base_xf and c[2] != 0), None)
        if named is not None and not plain_normal:
            style = style.model_copy(update={"named": named})
        sheet.styles.append(style)
    if not sheet.styles:
        sheet.styles.append(Style())
    sheet.table_styles = [
        TableStyle(
            name=name,
            table=table,
            pivot=pivot,
            elements=tuple(
                (t, size, r.dxfs[d] if d is not None and d < len(r.dxfs) else "") for t, size, d in elements
            ),
        )
        for name, table, pivot, elements in r.table_styles
    ]
    return sheet
