# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (The facade's classes share their private state, as those of xlcells do.)
"""Charts in the shape of openpyxl.chart: BarChart, LineChart, PieChart, ScatterChart with Reference and Series.

    from xlframes.openpyxl.chart import BarChart, Reference
    chart = BarChart()
    chart.title = "Umsatz"
    chart.add_data(Reference(ws, min_col=2, min_row=1, max_col=3, max_row=7), titles_from_data=True)
    chart.set_categories(Reference(ws, min_col=1, min_row=2, max_row=7))
    ws.add_chart(chart, "E2")

Written: chart type, series with their cell references and names, categories, chart
title, axis titles, bar direction and grouping, legend, position and size. Colours,
data labels, trend lines, secondary axes, 3D and the other chart types are not
written yet. A chart read from a file is kept as it is and cannot be edited.
"""

from __future__ import annotations

import copy
from collections.abc import Iterator
from typing import Protocol, runtime_checkable

from typing_extensions import override

from .utils import coordinate_to_tuple, get_column_letter

__all__ = ["BarChart", "LineChart", "PieChart", "Reference", "ScatterChart", "Series"]

_NS = (
    'xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" '
    'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
)
_EMU_PER_CM = 360000
# Series colours are written out, so that a chart does not depend on a theme part
# (without one, some programs draw the series invisibly). The Office palette.
_PALETTE = ("4472C4", "ED7D31", "A5A5A5", "FFC000", "5B9BD5", "70AD47")

#: (column, column offset, row, row offset) of a corner, 0-based.
Corner = tuple[int, int, int, int]
#: What the writer takes for a drawing: start, end, size in EMU, picture, chart XML.
DrawingSpec = tuple[Corner, Corner | None, tuple[int, int] | None, tuple[str, bytes] | None, str | None]


@runtime_checkable
class Titled(Protocol):
    """A worksheet, as far as a reference needs it."""

    @property
    def title(self) -> str:
        """The sheet's name."""
        ...


@runtime_checkable
class Placed(Protocol):
    """A cell, as an anchor."""

    @property
    def coordinate(self) -> str:
        """`A1`."""
        ...


def _fill(index: int) -> str:
    return f'<a:solidFill><a:srgbClr val="{_PALETTE[index % len(_PALETTE)]}"/></a:solidFill>'


def _esc(text: object) -> str:
    return str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Reference:
    """A block of cells on a sheet, 1-based and inclusive."""

    def __init__(
        self,
        worksheet: Titled | None = None,
        min_col: int | None = None,
        min_row: int | None = None,
        max_col: int | None = None,
        max_row: int | None = None,
        range_string: str | None = None,
    ) -> None:
        """A block given by its sheet and bounds, or as `range_string` (`'Sheet'!$A$1:$B$5`)."""
        if range_string is not None:
            sheet, _, cells = range_string.rpartition("!")
            first, _, last = cells.replace("$", "").partition(":")
            min_row, min_col = coordinate_to_tuple(first)
            max_row, max_col = coordinate_to_tuple(last or first)
            self._title = sheet.strip("'").replace("''", "'")
        elif worksheet is not None:
            self._title = worksheet.title
        else:
            raise TypeError("a Reference needs a worksheet or a range_string")
        if min_col is None or min_row is None:
            raise TypeError("expected <class 'int'>")  # as openpyxl
        self.worksheet = worksheet
        self.min_col, self.min_row = min_col, min_row
        self.max_col = max_col if max_col is not None else min_col
        self.max_row = max_row if max_row is not None else min_row

    def _copy(self, **changes: int) -> Reference:
        new = copy.copy(self)
        for name, value in changes.items():
            setattr(new, name, value)
        return new

    @override
    def __str__(self) -> str:
        """`'Sheet'!$A$1:$B$5`."""
        sheet = self.sheetname
        first = f"${get_column_letter(self.min_col)}${self.min_row}"
        if (self.min_col, self.min_row) == (self.max_col, self.max_row):
            return f"{sheet}!{first}"
        return f"{sheet}!{first}:${get_column_letter(self.max_col)}${self.max_row}"

    def __len__(self) -> int:
        """The cells of a row, or the rows of a column."""
        return (self.max_col - self.min_col + 1) if self.min_row == self.max_row else (self.max_row - self.min_row + 1)

    @property
    def rows(self) -> Iterator[Reference]:
        """The block row by row."""
        for row in range(self.min_row, self.max_row + 1):
            yield self._copy(min_row=row, max_row=row)

    @property
    def cols(self) -> Iterator[Reference]:
        """The block column by column."""
        for col in range(self.min_col, self.max_col + 1):
            yield self._copy(min_col=col, max_col=col)

    @property
    def sheetname(self) -> str:
        """The sheet's name in quotes, as a formula writes it."""
        quoted = self._title.replace("'", "''")
        return f"'{quoted}'"

    def pop(self) -> str:
        """Take the first cell off the block and return its coordinate, as openpyxl does."""
        first = f"{get_column_letter(self.min_col)}{self.min_row}"
        if self.min_row == self.max_row:
            self.min_col += 1
        else:
            self.min_row += 1
        return first


class _Series:
    def __init__(
        self,
        values: Reference,
        xvalues: Reference | None = None,
        title: str | None = None,
        title_ref: str | None = None,
    ) -> None:
        self.values, self.xvalues, self.title, self.title_ref = values, xvalues, title, title_ref
        self.categories: Reference | None = None


def Series(
    values: Reference,
    xvalues: Reference | None = None,
    zvalues: Reference | None = None,
    title: str | None = None,
    title_from_data: bool = False,
) -> _Series:
    """A data series; with `title_from_data` the first cell of `values` is its name."""
    del zvalues  # openpyxl's argument, not kept
    title_ref = None
    if title_from_data:
        values = values._copy()
        title_ref = f"{values.sheetname}!{values.pop()}"
    return _Series(values, xvalues, title, title_ref)


class _Axis:
    def __init__(self) -> None:
        self.title: str | None = None


class _Legend:
    def __init__(self) -> None:
        self.position = "r"


class _Chart:
    _outline = False  # series drawn as lines rather than areas

    def __init__(self) -> None:
        self.title: str | None = None
        self.series: list[_Series] = []
        self.x_axis, self.y_axis = _Axis(), _Axis()
        self.legend: _Legend | None = _Legend()
        self.width: int | float = 15  # centimetres
        self.height: int | float = 7.5
        self.anchor: str | Placed = "E15"
        self.style: int | None = None

    @property
    def ser(self) -> list[_Series]:
        """The series."""
        return self.series

    def append(self, series: _Series) -> None:
        """Add a series."""
        self.series.append(series)

    def add_data(self, data: Reference, from_rows: bool = False, titles_from_data: bool = False) -> None:
        """A series for each column (or row) of `data`."""
        for block in data.rows if from_rows else data.cols:
            self.series.append(Series(block, title_from_data=titles_from_data))

    def set_categories(self, labels: Reference) -> None:
        """The categories of every series."""
        for series in self.series:
            series.categories = labels

    # --- XML -----------------------------------------------------------------
    @staticmethod
    def _title(text: str | None) -> str:
        if text is None:
            return ""
        return (
            "<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r>"
            f'<a:t>{_esc(text)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>'
        )

    @staticmethod
    def _source(tag: str, ref: Reference | None, kind: str = "numRef") -> str:
        return "" if ref is None else f"<c:{tag}><c:{kind}><c:f>{_esc(ref)}</c:f></c:{kind}></c:{tag}>"

    def _series_head(self, index: int, series: _Series) -> str:
        x = f'<c:ser><c:idx val="{index}"/><c:order val="{index}"/>'
        if series.title_ref is not None:
            x += f"<c:tx><c:strRef><c:f>{_esc(series.title_ref)}</c:f></c:strRef></c:tx>"
        elif series.title is not None:
            x += f"<c:tx><c:v>{_esc(series.title)}</c:v></c:tx>"
        if self._outline:
            return x + f'<c:spPr><a:ln w="28575" cap="rnd">{_fill(index)}<a:round/></a:ln></c:spPr>'
        return x + f"<c:spPr>{_fill(index)}</c:spPr>"

    def _series(self, index: int, series: _Series) -> str:
        return (
            self._series_head(index, series)
            + self._source("cat", series.categories)
            + self._source("val", series.values)
            + "</c:ser>"
        )

    def _axis(self, tag: str, ident: int, cross: int, position: str, axis: _Axis, gridlines: bool = False) -> str:
        grid = "<c:majorGridlines/>" if gridlines else ""
        return (
            f'<c:{tag}><c:axId val="{ident}"/><c:scaling><c:orientation val="minMax"/></c:scaling>'
            f'<c:delete val="0"/><c:axPos val="{position}"/>{grid}{self._title(axis.title)}'
            f'<c:crossAx val="{cross}"/></c:{tag}>'
        )

    def _axes(self) -> str:
        return self._axis("catAx", 10, 100, "b", self.x_axis) + self._axis(
            "valAx", 100, 10, "l", self.y_axis, gridlines=True
        )

    def _plot(self) -> str:
        raise NotImplementedError

    def _xml(self) -> str:
        legend = "" if self.legend is None else f'<c:legend><c:legendPos val="{self.legend.position}"/></c:legend>'
        deleted = 0 if self.title is not None else 1
        return (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<c:chartSpace {_NS}><c:chart>'
            f'{self._title(self.title)}<c:autoTitleDeleted val="{deleted}"/>'
            f"<c:plotArea><c:layout/>{self._plot()}</c:plotArea>{legend}"
            '<c:plotVisOnly val="1"/></c:chart></c:chartSpace>'
        )

    def _drawing(self) -> DrawingSpec:
        where = self.anchor if isinstance(self.anchor, str) else self.anchor.coordinate
        row, column = coordinate_to_tuple(where)
        size = (int(self.width * _EMU_PER_CM), int(self.height * _EMU_PER_CM))
        return ((column - 1, 0, row - 1, 0), None, size, None, self._xml())


class BarChart(_Chart):
    """Bars, upright (`type` "col") or lying ("bar")."""

    def __init__(self) -> None:
        """An empty bar chart."""
        super().__init__()
        self.type = "col"  # "col" upright, "bar" lying
        self.grouping = "clustered"
        self.gapWidth: int | float = 150
        self.overlap: int | float | None = None

    @override
    def _axes(self) -> str:
        # Lying bars: categories run up the left side, values along the bottom.
        cat, val = ("l", "b") if self.type == "bar" else ("b", "l")
        return self._axis("catAx", 10, 100, cat, self.x_axis) + self._axis(
            "valAx", 100, 10, val, self.y_axis, gridlines=True
        )

    @override
    def _plot(self) -> str:
        series = "".join(self._series(i, s) for i, s in enumerate(self.series))
        overlap = "" if self.overlap is None else f'<c:overlap val="{int(self.overlap)}"/>'
        return (
            f'<c:barChart><c:barDir val="{self.type}"/><c:grouping val="{self.grouping}"/><c:varyColors val="0"/>'
            f'{series}<c:gapWidth val="{int(self.gapWidth)}"/>{overlap}'
            '<c:axId val="10"/><c:axId val="100"/></c:barChart>'
        ) + self._axes()


class LineChart(_Chart):
    """Lines."""

    _outline = True

    def __init__(self) -> None:
        """An empty line chart."""
        super().__init__()
        self.grouping = "standard"

    @override
    def _series(self, index: int, series: _Series) -> str:
        return (
            self._series_head(index, series)
            + '<c:marker><c:symbol val="none"/></c:marker>'
            + self._source("cat", series.categories)
            + self._source("val", series.values)
            + '<c:smooth val="0"/></c:ser>'
        )

    @override
    def _plot(self) -> str:
        series = "".join(self._series(i, s) for i, s in enumerate(self.series))
        return (
            f'<c:lineChart><c:grouping val="{self.grouping}"/><c:varyColors val="0"/>{series}'
            '<c:axId val="10"/><c:axId val="100"/></c:lineChart>'
        ) + self._axes()


class PieChart(_Chart):
    """A pie, one colour per slice."""

    @override
    def _series(self, index: int, series: _Series) -> str:
        head = f'<c:ser><c:idx val="{index}"/><c:order val="{index}"/>'
        if series.title_ref is not None:
            head += f"<c:tx><c:strRef><c:f>{_esc(series.title_ref)}</c:f></c:strRef></c:tx>"
        elif series.title is not None:
            head += f"<c:tx><c:v>{_esc(series.title)}</c:v></c:tx>"
        points = "".join(
            f'<c:dPt><c:idx val="{i}"/><c:bubble3D val="0"/><c:spPr>{_fill(i)}</c:spPr></c:dPt>'
            for i in range(len(series.values))
        )
        return head + points + self._source("cat", series.categories) + self._source("val", series.values) + "</c:ser>"

    @override
    def _plot(self) -> str:
        series = "".join(self._series(i, s) for i, s in enumerate(self.series))
        return f'<c:pieChart><c:varyColors val="1"/>{series}<c:firstSliceAng val="0"/></c:pieChart>'


class ScatterChart(_Chart):
    """Points (x, y) joined by lines."""

    _outline = True

    def __init__(self) -> None:
        """An empty scatter chart."""
        super().__init__()
        self.scatterStyle = "lineMarker"

    @override
    def _series(self, index: int, series: _Series) -> str:
        return (
            self._series_head(index, series)
            + self._source("xVal", series.xvalues)
            + self._source("yVal", series.values)
            + '<c:smooth val="0"/></c:ser>'
        )

    @override
    def _axes(self) -> str:
        return self._axis("valAx", 10, 100, "b", self.x_axis) + self._axis(
            "valAx", 100, 10, "l", self.y_axis, gridlines=True
        )

    @override
    def _plot(self) -> str:
        series = "".join(self._series(i, s) for i, s in enumerate(self.series))
        return (
            f'<c:scatterChart><c:scatterStyle val="{self.scatterStyle}"/><c:varyColors val="0"/>{series}'
            '<c:axId val="10"/><c:axId val="100"/></c:scatterChart>'
        ) + self._axes()
