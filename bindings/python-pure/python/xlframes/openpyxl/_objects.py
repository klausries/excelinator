# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the facade's modules share the XML of the style objects through `_xml` and `_from`)
"""The things on a sheet besides cells: pictures, charts as loaded, comments, links, names, validations.

Also the format of a conditional rule (`DifferentialStyle`) and array formulas.
"""

from __future__ import annotations

import builtins
import os
from collections.abc import Iterable, Iterator
from typing import Protocol, runtime_checkable

from typing_extensions import override

from xlframes.openpyxl._styles import Alignment, Border, Fill, Font, Protection, _element, _local
from xlframes.openpyxl.utils import coordinate_to_tuple, get_column_letter

__all__ = [
    "EMU_PER_PIXEL", "ArrayFormula", "Comment", "DataValidation", "DefinedName", "DifferentialStyle", "Hyperlink",
    "Image", "LoadedChart",
]  # fmt: skip

EMU_PER_PIXEL = 9525
#: Where a drawing sits: (column, column offset, row, row offset), offsets in EMU.
Point = tuple[int, int, int, int]
#: A drawing as the writer takes it: start, end, size, picture (extension, content), chart XML.
DrawingSpec = tuple[Point, Point | None, tuple[int, int] | None, tuple[str, bytes] | None, str | None]
#: The place of a thing that comes after all that were read.
LAST = 1 << 30


@runtime_checkable
class Readable(Protocol):
    """A file object opened for reading bytes."""

    def read(self) -> bytes:
        """The content."""
        ...


@runtime_checkable
class Coordinated(Protocol):
    """Something with a coordinate (a cell, or an anchor of openpyxl's)."""

    @property
    def coordinate(self) -> str:
        """`A1`."""
        ...


def read_input(source: bytes | bytearray | Readable | str | os.PathLike[str]) -> bytes:
    """The content of bytes, a file object or a file name."""
    if isinstance(source, (bytes, bytearray)):
        return bytes(source)
    if isinstance(source, Readable):
        return source.read()
    with builtins.open(source, "rb") as f:  # noqa: PTH123 - a name or path, as openpyxl takes it
        return f.read()


def image_info(data: bytes) -> tuple[str, int, int]:
    """(extension, width, height) of a PNG, JPEG, GIF or BMP file, read from its header."""
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        return "png", int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")
    if data[:6] in {b"GIF87a", b"GIF89a"}:
        return "gif", int.from_bytes(data[6:8], "little"), int.from_bytes(data[8:10], "little")
    if data[:2] == b"BM" and len(data) >= 26:
        return "bmp", int.from_bytes(data[18:22], "little"), abs(int.from_bytes(data[22:26], "little", signed=True))
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}:
                return "jpeg", int.from_bytes(data[i + 7 : i + 9], "big"), int.from_bytes(data[i + 5 : i + 7], "big")
            i += 2 + int.from_bytes(data[i + 2 : i + 4], "big")
    raise ValueError("not a PNG, JPEG, GIF or BMP picture")


class Image:
    """A picture to place on a sheet: a file name, a file object or the file content.

    `width` and `height` are in pixels and can be changed before saving.
    """

    def __init__(self, img: bytes | bytearray | Readable | str | os.PathLike[str]) -> None:
        """A picture from its file."""
        self._bytes = read_input(img)
        self.format, width, height = image_info(self._bytes)
        self.width: float | int = width
        self.height: float | int = height
        self.anchor: str | Coordinated = "A1"
        #: (the drawing right after loading, the drawing as read).
        self._loaded: tuple[DrawingSpec, DrawingSpec] | None = None

    def _data(self) -> bytes:
        return self._bytes

    def _drawing(self) -> DrawingSpec:
        row, column = coordinate_to_tuple(self.anchor if isinstance(self.anchor, str) else self.anchor.coordinate)
        size = (int(self.width * EMU_PER_PIXEL), int(self.height * EMU_PER_PIXEL))
        spec: DrawingSpec = ((column - 1, 0, row - 1, 0), None, size, (self.format, self._bytes), None)
        if self._loaded is not None and self._loaded[0] == spec:
            return self._loaded[1]  # untouched: exactly as it was in the file
        return spec


class LoadedChart:
    """A chart read from a file: written back unchanged, except where it sits.

    Setting `anchor` to another cell moves it (size and offsets within the cell kept);
    removing it from `ws._charts` removes it. Its content (series, titles, axes) is not
    modelled and cannot be changed.
    """

    def __init__(self, spec: DrawingSpec) -> None:
        """A chart (or a picture only passed through) as read."""
        self._spec = spec
        self.anchor: str = f"{get_column_letter(spec[0][0] + 1)}{spec[0][2] + 1}"
        self._anchor_at_load = self.anchor

    def _drawing(self) -> DrawingSpec:
        if self.anchor == self._anchor_at_load:
            return self._spec
        row, col = coordinate_to_tuple(self.anchor)
        start, end, size, picture, chart = self._spec
        dc, dr = col - 1 - start[0], row - 1 - start[2]
        start = (start[0] + dc, start[1], start[2] + dr, start[3])
        if end is not None:
            end = (end[0] + dc, end[1], end[2] + dr, end[3])
        return (start, end, size, picture, chart)


class Comment:
    """A note on a cell. `width` and `height` are accepted; boxes get a standard size."""

    def __init__(
        self,
        text: str | None,
        author: str | None,
        height: float | int = 79,  # noqa: PYI041 - beartype takes no int for float
        width: float | int = 144,  # noqa: PYI041 - beartype takes no int for float
    ) -> None:
        """A note by `author`."""
        self.text, self.author, self.height, self.width = text, author, height, width
        self._order = LAST

    @property
    def content(self) -> str | None:
        """The text."""
        return self.text

    @override
    def __eq__(self, other: object) -> bool:
        """Equal: the same text by the same author."""
        return isinstance(other, Comment) and (self.text, self.author) == (other.text, other.author)

    __hash__ = None  # type: ignore[assignment]  # compared by value and changeable, as in xlcells

    @override
    def __repr__(self) -> str:
        """`Comment: text by author`."""
        return f"Comment: {self.text} by {self.author}"


class Hyperlink:
    """A link on a cell: `target` is an address outside the workbook, `location` a place inside it."""

    def __init__(
        self,
        ref: str | None = None,
        location: str | None = None,
        tooltip: str | None = None,
        display: str | None = None,
        id: str | None = None,
        target: str | None = None,
    ) -> None:
        """A link; `id` (the relationship of openpyxl) is not needed here."""
        del id
        self.ref, self.location, self.tooltip, self.display, self.target = ref, location, tooltip, display, target
        self._order = LAST

    def _key(self) -> tuple[str | None, ...]:
        return (self.ref, self.target, self.location, self.tooltip, self.display)


class DefinedName:
    """A name for a range or formula. `attr_text` is what it stands for, such as `Sheet1!$A$1:$B$5`."""

    def __init__(
        self,
        name: str | None = None,
        comment: str | None = None,
        localSheetId: int | None = None,
        hidden: object = None,
        attr_text: str | None = None,
        **other: object,
    ) -> None:
        """A defined name; the other attributes of openpyxl are accepted and not kept."""
        del comment, other
        self.name = name
        self.attr_text = attr_text
        self.localSheetId = localSheetId
        self.hidden = bool(hidden)
        self._order = LAST

    @property
    def value(self) -> str | None:
        """As `attr_text`."""
        return self.attr_text

    @property
    def destinations(self) -> Iterator[tuple[str, str]]:
        """(sheet title, range) pairs the name points to."""
        for piece in (self.attr_text or "").split(","):
            sheet, _, cells = piece.rpartition("!")
            if sheet:
                yield sheet.strip("'").replace("''", "'"), cells


class DefinedNames(dict[str, DefinedName]):
    """The defined names of a workbook or sheet, by name."""

    def add(self, defn: DefinedName) -> None:
        """Add a name (under its name)."""
        self[defn.name or ""] = defn


#: A validation as the writer takes it: attributes as written, formula1, formula2.
ValidationSpec = tuple[list[tuple[str, str]], str | None, str | None]


def _flag(d: dict[str, str], key: str) -> bool:
    return d.get(key) in {"1", "true"}


class DataValidation:
    """A rule for what may be entered into cells."""

    _ATTRS = (
        "type", "errorStyle", "operator", "allowBlank", "showDropDown", "showInputMessage", "showErrorMessage",
        "errorTitle", "error", "promptTitle", "prompt",
    )  # fmt: skip

    def __init__(
        self,
        type: str | None = None,
        formula1: str | None = None,
        formula2: str | None = None,
        showErrorMessage: bool = False,
        showInputMessage: bool = False,
        showDropDown: bool = False,
        allowBlank: bool = False,
        sqref: str | Iterable[str] = (),
        promptTitle: str | None = None,
        errorStyle: str | None = None,
        error: str | None = None,
        prompt: str | None = None,
        errorTitle: str | None = None,
        imeMode: str | None = None,
        operator: str | None = None,
        allow_blank: bool | None = None,
    ) -> None:
        """A validation of the cells of `sqref` (a range text or a list of ranges)."""
        del imeMode
        self.type, self.formula1, self.formula2, self.operator, self.errorStyle = (
            type, formula1, formula2, operator, errorStyle,
        )  # fmt: skip
        self.showErrorMessage, self.showInputMessage, self.showDropDown = (
            showErrorMessage,
            showInputMessage,
            showDropDown,
        )
        self.allowBlank = allowBlank if allow_blank is None else allow_blank
        self.promptTitle, self.prompt, self.errorTitle, self.error = promptTitle, prompt, errorTitle, error
        if isinstance(sqref, str):
            self._ranges = [sqref] if sqref else []
        else:
            self._ranges = list(sqref)
        self._extra: list[tuple[str, str]] = []
        self._loaded: ValidationSpec | None = None
        self._snapshot: ValidationSpec | None = None

    @property
    def allow_blank(self) -> bool:
        """As `allowBlank`."""
        return self.allowBlank

    @allow_blank.setter
    def allow_blank(self, value: bool) -> None:
        self.allowBlank = value

    @property
    def hide_drop_down(self) -> bool:
        """As `showDropDown` (which, in the file, hides the list)."""
        return self.showDropDown

    @property
    def sqref(self) -> str:
        """The ranges, space separated."""
        return " ".join(self._ranges)

    def add(self, cell: str | Coordinated) -> None:
        """Add a cell or range."""
        self._ranges.append(cell.coordinate if isinstance(cell, Coordinated) else str(cell))

    def _attrs(self) -> list[tuple[str, str]]:
        out: list[tuple[str, str]] = []
        for attr in self._ATTRS:
            v: object = getattr(self, attr)
            if isinstance(v, bool):
                if v:
                    out.append((attr, "1"))
            elif v is not None:
                out.append((attr, str(v)))
        return [*out, *self._extra, ("sqref", self.sqref)]

    @classmethod
    def _load(cls, attrs: list[tuple[str, str]], formula1: str | None, formula2: str | None) -> DataValidation:
        d = dict(attrs)
        dv = cls(
            type=d.get("type"), formula1=formula1, formula2=formula2, operator=d.get("operator"),
            errorStyle=d.get("errorStyle"), showErrorMessage=_flag(d, "showErrorMessage"),
            showInputMessage=_flag(d, "showInputMessage"), showDropDown=_flag(d, "showDropDown"),
            allowBlank=_flag(d, "allowBlank"), promptTitle=d.get("promptTitle"), prompt=d.get("prompt"),
            errorTitle=d.get("errorTitle"), error=d.get("error"), sqref=d.get("sqref", ""),
        )  # fmt: skip
        known = {*cls._ATTRS, "sqref"}
        dv._extra = [(k, v) for k, v in attrs if k not in known]
        dv._loaded = (list(attrs), formula1, formula2)
        dv._snapshot = (dv._attrs(), dv.formula1, dv.formula2)
        return dv

    def _spec(self) -> ValidationSpec:
        """(attributes, formula1, formula2); for an untouched loaded rule exactly as read."""
        spec = (self._attrs(), self.formula1, self.formula2)
        if self._snapshot == spec and self._loaded is not None:
            return self._loaded
        return spec


class DataValidations:
    """The validations of a sheet (`ws.data_validations.dataValidation`)."""

    def __init__(self) -> None:
        """No validations."""
        self.dataValidation: list[DataValidation] = []

    @property
    def count(self) -> int:
        """How many there are."""
        return len(self.dataValidation)


def _escape_attr(text: object) -> str:
    return str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


class DifferentialStyle:
    """The format a conditional rule applies: font, fill, border (and number format, alignment, protection)."""

    def __init__(
        self,
        font: Font | None = None,
        numFmt: NumberFormat | None = None,
        fill: Fill | None = None,
        alignment: Alignment | None = None,
        border: Border | None = None,
        protection: Protection | None = None,
    ) -> None:
        """A format; what is None is not set."""
        self.font, self.fill, self.border = font, fill, border
        self.numFmt, self.alignment, self.protection = numFmt, alignment, protection

    def _xml(self) -> str:
        x = ""
        if self.font is not None:
            x += self.font._xml()
        if self.numFmt is not None:
            x += f'<numFmt numFmtId="{self.numFmt.numFmtId}" formatCode="{_escape_attr(self.numFmt.formatCode)}"/>'
        if self.fill is not None:
            x += self.fill._xml()
        if self.alignment is not None:
            x += self.alignment._xml()
        if self.border is not None:
            x += self.border._xml()
        if self.protection is not None:
            x += self.protection._xml()
        return x

    @classmethod
    def _load(cls, xml: str) -> DifferentialStyle:
        root = _element(f"<dxf>{xml}</dxf>")
        dxf = cls()
        for child in root:
            name = _local(child.tag)
            if name == "font":
                dxf.font = Font._from(child)
            elif name == "fill":
                dxf.fill = Fill._from(child)
            elif name == "border":
                dxf.border = Border._from(child)
            elif name == "alignment":
                dxf.alignment = Alignment._from(child)
            elif name == "protection":
                dxf.protection = Protection._from(child)
            elif name == "numFmt":
                dxf.numFmt = NumberFormat(int(child.attrib.get("numFmtId", 0)), child.attrib.get("formatCode"))
        return dxf


class ArrayFormula:
    """An array formula: the range it fills and its text with the leading '='."""

    def __init__(self, ref: str, text: str | None = None) -> None:
        """An array formula over `ref`."""
        self.ref = ref
        self.text = text

    @override
    def __eq__(self, other: object) -> bool:
        """Equal: the same range and text."""
        return isinstance(other, ArrayFormula) and (self.ref, self.text) == (other.ref, other.text)

    __hash__ = None  # type: ignore[assignment]  # compared by value and changeable, as in xlcells

    @override
    def __repr__(self) -> str:
        """`ArrayFormula('A1:A3', '=...')`."""
        return f"ArrayFormula({self.ref!r}, {self.text!r})"


from xlframes.openpyxl.styles.numbers import NumberFormat  # noqa: E402 - the styles package imports this module
