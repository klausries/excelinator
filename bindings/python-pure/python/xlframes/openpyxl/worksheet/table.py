# SPDX-License-Identifier: MIT OR Apache-2.0
"""Tables (list objects) as openpyxl's `worksheet.table`.

`Table`, `TableColumn`, `TableStyleInfo`, `ws.add_table`, `ws.tables`. Attributes and
children the classes do not know are kept as read; a table left unchanged is written as it
was read.
"""

from __future__ import annotations

import warnings
from collections.abc import Iterable, Sequence
from typing import ClassVar, Protocol, cast, runtime_checkable

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind, TextElement
from xlframes.openpyxl._xstring import escape_controls, unescape
from xlframes.openpyxl.utils.cell import full_bounds

from .filters import AutoFilter, SortState

__all__ = [
    "PIVOTSTYLES", "TABLESTYLES", "Table", "TableColumn", "TableFormula", "TableList", "TablePartList",
    "TableStyleInfo", "XMLColumnProps",
]  # fmt: skip

TABLESTYLES = tuple(
    [f"TableStyleMedium{i}" for i in range(1, 29)]
    + [f"TableStyleLight{i}" for i in range(1, 22)]
    + [f"TableStyleDark{i}" for i in range(1, 12)]
)
PIVOTSTYLES = tuple(
    [f"PivotStyleMedium{i}" for i in range(1, 29)]
    + [f"PivotStyleLight{i}" for i in range(1, 29)]
    + [f"PivotStyleDark{i}" for i in range(1, 29)]
)

_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"


@runtime_checkable
class _Cell(Protocol):
    @property
    def data_type(self) -> str: ...
    @property
    def value(self) -> object: ...


class _Sheet(Protocol):
    def __getitem__(self, key: str) -> Sequence[Sequence[_Cell]]: ...


class TableStyleInfo(Element):
    """The style of a table and which of its parts it marks."""

    tagname = "tableStyleInfo"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("name", str, None), ("showFirstColumn", bool, None), ("showLastColumn", bool, None),
        ("showRowStripes", bool, None), ("showColumnStripes", bool, None),
    )  # fmt: skip
    name: str | None
    showFirstColumn: bool | None
    showLastColumn: bool | None
    showRowStripes: bool | None
    showColumnStripes: bool | None


class XMLColumnProps(Element):
    """The XML mapping of a column."""

    tagname = "xmlColumnPr"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("mapId", int, None), ("xpath", str, None), ("denormalized", bool, None), ("xmlDataType", str, None),
    )  # fmt: skip
    mapId: int | None
    xpath: str | None
    denormalized: bool | None
    xmlDataType: str | None


class TableFormula(TextElement):
    """A formula of a column (`calculatedColumnFormula`, `totalsRowFormula`).

    `text` (alias `attr_text`) without the leading `=`.
    """

    tagname = "tableFormula"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (("array", bool, None),)
    array: bool | None

    def __init__(self, array: bool | None = None, attr_text: str | None = None) -> None:
        """A formula; `array` for an array formula."""
        TextElement.__init__(self, array=array)
        self.text = attr_text

    @property
    def attr_text(self) -> str | None:
        """The formula."""
        return self.text

    @attr_text.setter
    def attr_text(self, value: str | None) -> None:
        self.text = value


class TableColumn(Element):
    """A column of a table: its name, totals and formulas."""

    tagname = "tableColumn"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("id", int, None), ("uniqueName", str, None), ("name", str, None), ("totalsRowFunction", str, None),
        ("totalsRowLabel", str, None), ("queryTableFieldId", int, None), ("headerRowDxfId", int, None),
        ("dataDxfId", int, None), ("totalsRowDxfId", int, None), ("headerRowCellStyle", str, None),
        ("dataCellStyle", str, None), ("totalsRowCellStyle", str, None),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (
        ("calculatedColumnFormula", TableFormula), ("totalsRowFormula", TableFormula), ("xmlColumnPr", XMLColumnProps),
    )  # fmt: skip
    _FUNCTIONS: ClassVar[tuple[str, ...]] = (
        "sum", "min", "max", "average", "count", "countNums", "stdDev", "var", "custom",
    )  # fmt: skip
    id: int | None
    uniqueName: str | None
    name: str | None
    totalsRowFunction: str | None
    totalsRowLabel: str | None
    queryTableFieldId: int | None
    headerRowDxfId: int | None
    dataDxfId: int | None
    totalsRowDxfId: int | None
    headerRowCellStyle: str | None
    dataCellStyle: str | None
    totalsRowCellStyle: str | None
    calculatedColumnFormula: TableFormula | None
    totalsRowFormula: TableFormula | None
    xmlColumnPr: XMLColumnProps | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes and children by position or name."""
        kw.pop("extLst", None)
        Element.__init__(self, *args, **kw)
        if self.totalsRowFunction is not None and self.totalsRowFunction not in self._FUNCTIONS:
            raise ValueError(f"Value must be one of {set(self._FUNCTIONS)}")

    @override
    def _attr_xml(self) -> str:
        # Control characters in the name go as _xHHHH_ (an attribute would lose line breaks).
        name = self.name
        try:
            if name is not None:
                self.name = escape_controls(name)
            return Element._attr_xml(self)
        finally:
            self.name = name

    @override
    def _loaded(self) -> None:
        if self.name is not None:
            self.name = unescape(self.name)


class _TableColumns(Element):
    tagname = "tableColumns"
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (("tableColumn", TableColumn),)
    _lists: ClassVar[tuple[str, ...]] = ("tableColumn",)
    tableColumn: list[TableColumn] | None


class Table(Element):
    """A table over `ref` (such as `A1:D10`) with a display name (no spaces), its columns, filter, sort state, style."""

    tagname = "table"
    mime_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"
    _path = "/tables/table{0}.xml"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("id", int, 1), ("displayName", str, None), ("ref", str, None), ("name", str, None), ("comment", str, None),
        ("tableType", str, None), ("headerRowCount", int, 1), ("insertRow", bool, None),
        ("insertRowShift", bool, None), ("totalsRowCount", int, None), ("totalsRowShown", bool, None),
        ("published", bool, None), ("headerRowDxfId", int, None), ("dataDxfId", int, None),
        ("totalsRowDxfId", int, None), ("headerRowBorderDxfId", int, None), ("tableBorderDxfId", int, None),
        ("totalsRowBorderDxfId", int, None), ("headerRowCellStyle", str, None), ("dataCellStyle", str, None),
        ("totalsRowCellStyle", str, None), ("connectionId", int, None),
    )  # fmt: skip
    _children: ClassVar[tuple[tuple[str, type[Element]], ...]] = (
        ("autoFilter", AutoFilter), ("sortState", SortState), ("tableColumns", _TableColumns),
        ("tableStyleInfo", TableStyleInfo),
    )  # fmt: skip
    id: int | None
    displayName: str | None
    ref: str | None
    name: str | None
    comment: str | None
    tableType: str | None
    headerRowCount: int | None
    insertRow: bool | None
    insertRowShift: bool | None
    totalsRowCount: int | None
    totalsRowShown: bool | None
    published: bool | None
    headerRowDxfId: int | None
    dataDxfId: int | None
    totalsRowDxfId: int | None
    headerRowBorderDxfId: int | None
    tableBorderDxfId: int | None
    totalsRowBorderDxfId: int | None
    headerRowCellStyle: str | None
    dataCellStyle: str | None
    totalsRowCellStyle: str | None
    connectionId: int | None
    autoFilter: AutoFilter | None
    sortState: SortState | None
    tableColumns: list[TableColumn]
    tableStyleInfo: TableStyleInfo | None
    #: (XML as written right after reading, XML as read) of a table read from a file.
    _as_read: tuple[str, str] | None

    def __init__(
        self,
        id: int = 1,
        displayName: str | None = None,
        ref: str | None = None,
        name: str | None = None,
        comment: str | None = None,
        tableType: str | None = None,
        headerRowCount: int = 1,
        insertRow: bool | None = None,
        insertRowShift: bool | None = None,
        totalsRowCount: int | None = None,
        totalsRowShown: bool | None = None,
        published: bool | None = None,
        headerRowDxfId: int | None = None,
        dataDxfId: int | None = None,
        totalsRowDxfId: int | None = None,
        headerRowBorderDxfId: int | None = None,
        tableBorderDxfId: int | None = None,
        totalsRowBorderDxfId: int | None = None,
        headerRowCellStyle: str | None = None,
        dataCellStyle: str | None = None,
        totalsRowCellStyle: str | None = None,
        connectionId: int | None = None,
        autoFilter: AutoFilter | None = None,
        sortState: SortState | None = None,
        tableColumns: Iterable[TableColumn] = (),
        tableStyleInfo: TableStyleInfo | None = None,
        extLst: object = None,
    ) -> None:
        """A table; `name` defaults to `displayName`."""
        del extLst
        Element.__init__(
            self,
            id=id,
            ref=ref,
            comment=comment,
            tableType=tableType,
            headerRowCount=headerRowCount,
            insertRow=insertRow,
            insertRowShift=insertRowShift,
            totalsRowCount=totalsRowCount,
            totalsRowShown=totalsRowShown,
            published=published,
            headerRowDxfId=headerRowDxfId,
            dataDxfId=dataDxfId,
            totalsRowDxfId=totalsRowDxfId,
            headerRowBorderDxfId=headerRowBorderDxfId,
            tableBorderDxfId=tableBorderDxfId,
            totalsRowBorderDxfId=totalsRowBorderDxfId,
            headerRowCellStyle=headerRowCellStyle,
            dataCellStyle=dataCellStyle,
            totalsRowCellStyle=totalsRowCellStyle,
            connectionId=connectionId,
            autoFilter=autoFilter,
            sortState=sortState,
            tableStyleInfo=tableStyleInfo,
        )
        if tableType is not None and tableType not in {"worksheet", "xml", "queryTable"}:
            raise ValueError("Value must be one of {'worksheet', 'xml', 'queryTable'}")
        self.displayName = displayName
        self.name = displayName if name is None else name
        self.tableColumns = list(tableColumns)
        self._as_read = None

    @override
    def __setattr__(self, key: str, value: object) -> None:
        if key == "displayName" and isinstance(value, str) and " " in value:
            raise ValueError("Table names cannot have spaces")
        object.__setattr__(self, key, value)

    @override
    def _loaded(self) -> None:
        columns = cast("_TableColumns | None", getattr(self, "tableColumns"))  # noqa: B009 - read as the element of the file
        self.tableColumns = list(columns.tableColumn or []) if columns is not None else []
        self._as_read = None

    @override
    def _inner_xml(self) -> str:
        out: list[str] = [part._xml() for part in (self.autoFilter, self.sortState) if part is not None]
        if self.tableColumns:
            columns = "".join(c._xml() for c in self.tableColumns)
            out.append(f'<tableColumns count="{len(self.tableColumns)}">{columns}</tableColumns>')
        if self.tableStyleInfo is not None:
            out.append(self.tableStyleInfo._xml())
        out.extend(self._other_children)
        return "".join(out)

    @override
    def _xml(self, tag: str | None = None) -> str:
        x = Element._xml(self, tag)
        return x.replace("<table", f'<table xmlns="{_NS}"', 1)

    @property
    def path(self) -> str:
        """The part of the table in the file."""
        return "/xl" + self._path.format(self.id)

    def _initialise_columns(self) -> None:
        """Columns `Column1`, `Column2`, ... over the range, and a filter over it when the table has a header row."""
        if self.ref is None:
            raise TypeError("expected string or bytes-like object, got 'NoneType'")
        min_col, _, max_col, _ = full_bounds(self.ref)
        for idx in range(min_col, max_col + 1):
            self.tableColumns.append(TableColumn(id=idx, name=f"Column{idx}"))
        if self.headerRowCount and not self.autoFilter:
            self.autoFilter = AutoFilter(ref=self.ref)

    @property
    def column_names(self) -> list[str | None]:
        """The names of the columns."""
        return [column.name for column in self.tableColumns]

    def _prepare(self, ws: object) -> None:
        """As openpyxl does when saving: columns named after the header cells."""
        if self.tableColumns:
            return
        self._initialise_columns()
        if self.headerRowCount:
            try:
                row = cast("_Sheet", ws)[cast("str", self.ref)][0]
                for cell, col in zip(row, self.tableColumns, strict=False):
                    if cell.data_type != "s":
                        warnings.warn("File may not be readable: column headings must be strings.", stacklevel=2)
                    col.name = str(cell.value)
            except TypeError:
                warnings.warn("Column headings are missing, file may not be readable", stacklevel=2)

    @classmethod
    def _from_table_xml(cls, xml: str) -> Table:
        table = cls._from_xml(xml)
        object.__setattr__(table, "_as_read", (table._xml(), xml))
        return table

    def _spec(self) -> str:
        x = self._xml()
        as_read = self._as_read
        return as_read[1] if as_read is not None and as_read[0] == x else x


class TablePartList:
    """Kept for openpyxl's name; the writer writes the table parts itself."""

    tagname = "tableParts"

    def __init__(self, count: int | None = None, tablePart: Iterable[object] = ()) -> None:
        """The parts."""
        del count
        self.tablePart = list(tablePart)

    def append(self, part: object) -> None:
        """Add a part."""
        self.tablePart.append(part)

    @property
    def count(self) -> int:
        """The number of parts."""
        return len(self.tablePart)

    def __bool__(self) -> bool:
        """Whether there are parts."""
        return bool(self.tablePart)


class TableList(dict[str, Table]):
    """The tables of a sheet by name."""

    def add(self, table: object) -> None:
        """Add a table under its name."""
        if not isinstance(table, Table):
            raise TypeError("You can only add tables")
        self[table.name or ""] = table

    @override
    def get(  # type: ignore[override]  # openpyxl's signature: by name or by range
        self, name: str | None = None, table_range: str | None = None
    ) -> Table | None:
        """The table of a name, or else the one over `table_range`."""
        if name is not None:
            return super().get(name)
        for table in self.values():
            if table_range == table.ref:
                return table
        return None

    @override
    def items(self) -> list[tuple[str, str | None]]:  # type: ignore[override]  # openpyxl's: (name, range) pairs
        """(name, range) of the tables."""
        return [(name, table.ref) for name, table in super().items()]
