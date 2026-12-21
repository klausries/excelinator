# SPDX-License-Identifier: MIT OR Apache-2.0
"""Sheets as lazy Polars frames that keep where each value came from, its format and its formula.

Every column `x` of a sheet has two companions that Polars carries along like any column
(through `filter`, `sort`, `head`, `join` …) but that the frame does not show:

- `x·s`, the cell's format (an index into the workbook's formats), and
- `x·f`, the cell's formula (without `=`), or null.

A hidden column `·row` keeps the row each data row came from. `xf.col("x").look.bold`
and the like read the format, `xf.col("x").formula` the formula, and
`xf.col("x").look.set(bold=True)` gives cells new formats. Writing the frame back puts
values, formulas and formats into the workbook; whatever else it holds stays.
"""

from __future__ import annotations

import datetime as dt
import os
from collections.abc import Callable, Iterable, Mapping
from dataclasses import dataclass, field
from decimal import Decimal
from typing import Protocol, cast, runtime_checkable

import polars as pl
from typing_extensions import override

from xlframes.formula import (
    Binary,
    BinaryOp,
    FormulaError,
    Ref,
    RefKind,
    col_name,
    parse,
    parse_cell_ref,
    shifted,
    to_text,
    unspaced,
    walk,
)
from xlframes.look import Colors, spec_text
from xlframes.look._parts import Raw, of_style
from xlframes.model import DateSystem, is_date_format, serial_from_ymd
from xlframes.model._style import Style
from xlframes.xlsx import (
    KIND_BLANK,
    KIND_BOOL,
    KIND_NUMBER,
    KIND_TEXT,
    Book,
    CellColumns,
    new_workbook,
    read_book,
    update_bytes,
)
from xlframes.xlsx._cells import parse_range

from ._cells import Source, read_bytes
from ._typed import Area, cell_index, frame_of, used_area

__all__ = ["ROW", "XlExpr", "XlFrame", "XlLazyFrame", "col", "from_polars", "read_excel", "scan_xlsx"]

#: The hidden column with the sheet row each data row came from.
ROW = "·row"
_STYLE, _FORMULA = "·s", "·f"


def style_of(name: str) -> str:
    """The hidden column with the formats of a column."""
    return name + _STYLE


def formula_of(name: str) -> str:
    """The hidden column with the formulas of a column."""
    return name + _FORMULA


def _hidden(name: str) -> bool:
    return name == ROW or name.endswith((_STYLE, _FORMULA))


@dataclass
class Sheet:
    """Where a frame comes from: the file, its workbook, the sheet and the area of the table."""

    data: bytes
    book: Book
    sheet: int
    area: Area
    header_rows: int
    #: The sheet column of each column of the table, by name.
    origin: dict[str, int]
    #: The name each sheet column had when it was read (a rename leaves it).
    labels: dict[int, str] = field(default_factory=dict[int, str])


@dataclass
class Context:
    """What expressions of formats resolve against: the formats of the workbook and its colours."""

    styles: list[Style]
    colors: Colors
    index: dict[Style, int] = field(default_factory=dict[Style, int])

    def intern(self, s: Style) -> int:
        """The index of a format, appended when it is new."""
        if not self.index:
            for i, x in enumerate(self.styles):
                self.index.setdefault(x, i)
        found = self.index.get(s)
        if found is not None:
            return found
        self.styles.append(s)
        self.index[s] = len(self.styles) - 1
        return len(self.styles) - 1


Builder = Callable[[Context], pl.Expr]

_LOOK_KEYS = (
    "font_name", "font_size", "bold", "italic", "underline", "strike", "font_color", "font_script", "fill_pattern",
    "fill_color", "fill_background", "border_left", "border_right", "border_top", "border_bottom", "horizontal",
    "vertical", "wrap", "rotation", "indent", "shrink", "num_format", "locked", "hidden",
)  # fmt: skip


def _value(raw: Raw | None, colors: Colors, key: str) -> str | float | bool | None:
    if raw is None or raw.kind == "nothing":
        return None
    if raw.kind == "text":
        return raw.text
    if raw.kind == "number":
        return raw.number
    if raw.kind == "flag":
        return raw.flag
    if raw.color is None:  # pragma: no cover - a colour value has its colour
        return None
    return colors.rgb(raw.color, "FFFFFF" if key == "fill_background" else "000000")


def _as_expr(v: object) -> pl.Expr:
    """A value as an expression: an expression stays, anything else is a literal."""
    return v if isinstance(v, pl.Expr) else pl.lit(v)


def _resolve(x: object, ctx: Context) -> object:
    if isinstance(x, XlExpr):
        return x.build(ctx)
    if isinstance(x, list):
        return [_resolve(v, ctx) for v in cast("list[object]", x)]
    if isinstance(x, tuple):
        return tuple(_resolve(v, ctx) for v in cast("tuple[object, ...]", x))
    return x


@runtime_checkable
class _ExprMethod(Protocol):
    def __call__(self, *args: object, **kwargs: object) -> XlExpr: ...


@runtime_checkable
class _Verb(Protocol):
    def __call__(self, *args: object, **kwargs: object) -> XlLazyFrame: ...


class XlExpr:
    """A Polars expression that may read the formats and formulas of the cells.

    It becomes a `pl.Expr` when a frame uses it; everything a `pl.Expr` offers it offers too.
    """

    __slots__ = ("_build",)

    def __init__(self, build: Builder) -> None:
        """An expression from what builds it."""
        self._build = build

    def build(self, ctx: Context) -> pl.Expr:
        """The Polars expression for the formats of a frame."""
        return self._build(ctx)

    def __getattr__(self, name: str) -> _ExprMethod:
        """A method of `pl.Expr`, called on the expression once it is built."""

        def call(*args: object, **kwargs: object) -> XlExpr:
            def build(ctx: Context) -> pl.Expr:
                method = getattr(self.build(ctx), name)
                got = method(*[_resolve(a, ctx) for a in args], **{k: _resolve(v, ctx) for k, v in kwargs.items()})
                if not isinstance(got, pl.Expr):  # pragma: no cover - expressions give expressions
                    raise TypeError(f"{name} gives no expression")
                return got

            return XlExpr(build)

        return call

    def _op(self, other: object, op: Callable[[pl.Expr, pl.Expr], pl.Expr]) -> XlExpr:
        return XlExpr(lambda ctx: op(self.build(ctx), _as_expr(_resolve(other, ctx))))

    def __add__(self, o: object) -> XlExpr:
        """`+`."""
        return self._op(o, lambda a, b: a + b)

    def __radd__(self, o: object) -> XlExpr:
        """`+` from the right."""
        return self._op(o, lambda a, b: b + a)

    def __sub__(self, o: object) -> XlExpr:
        """`-`."""
        return self._op(o, lambda a, b: a - b)

    def __rsub__(self, o: object) -> XlExpr:
        """`-` from the right."""
        return self._op(o, lambda a, b: b - a)

    def __mul__(self, o: object) -> XlExpr:
        """`*`."""
        return self._op(o, lambda a, b: a * b)

    def __rmul__(self, o: object) -> XlExpr:
        """`*` from the right."""
        return self._op(o, lambda a, b: b * a)

    def __truediv__(self, o: object) -> XlExpr:
        """`/`."""
        return self._op(o, lambda a, b: a / b)

    def __rtruediv__(self, o: object) -> XlExpr:
        """`/` from the right."""
        return self._op(o, lambda a, b: b / a)

    @override
    def __eq__(self, o: object) -> XlExpr:  # type: ignore[override]
        """`==`."""
        return self._op(o, lambda a, b: a.eq(b))

    @override
    def __ne__(self, o: object) -> XlExpr:  # type: ignore[override]
        """`!=`."""
        return self._op(o, lambda a, b: a.ne(b))

    def __lt__(self, o: object) -> XlExpr:
        """`<`."""
        return self._op(o, lambda a, b: a < b)

    def __le__(self, o: object) -> XlExpr:
        """`<=`."""
        return self._op(o, lambda a, b: a <= b)

    def __gt__(self, o: object) -> XlExpr:
        """`>`."""
        return self._op(o, lambda a, b: a > b)

    def __ge__(self, o: object) -> XlExpr:
        """`>=`."""
        return self._op(o, lambda a, b: a >= b)

    def __and__(self, o: object) -> XlExpr:
        """`&`."""
        return self._op(o, lambda a, b: a & b)

    def __or__(self, o: object) -> XlExpr:
        """`|`."""
        return self._op(o, lambda a, b: a | b)

    def __invert__(self) -> XlExpr:
        """`~`."""
        return XlExpr(lambda ctx: ~self.build(ctx))

    def __neg__(self) -> XlExpr:
        """Unary `-`."""
        return XlExpr(lambda ctx: -self.build(ctx))

    __hash__ = None  # type: ignore[assignment]


class Look:
    """The format of the cells of a column, attribute by attribute: `xf.col("x").look.bold`."""

    __slots__ = ("_name",)

    def __init__(self, name: str) -> None:
        """For column `name`."""
        self._name = name

    def attr(self, key: str) -> XlExpr:
        """One attribute of the cells' own format (theme colours resolved), from `KEYS` of the look."""
        if key not in _LOOK_KEYS:
            raise AttributeError(f"no attribute {key!r} of a look; there are {', '.join(_LOOK_KEYS)}")
        source = style_of(self._name)

        def build(ctx: Context) -> pl.Expr:
            values = [_value(of_style(s).get(key), ctx.colors, key) for s in ctx.styles]
            kinds = {type(v) for v in values if v is not None}
            dtype = pl.Boolean if kinds == {bool} else pl.Float64 if kinds <= {float, int} and kinds else pl.String
            mapped = [None if v is None else (v if dtype is not pl.String else str(v)) for v in values]
            return (
                pl.col(source)
                .replace_strict(list(range(len(values))), mapped, default=None, return_dtype=dtype)
                .alias(f"{self._name}.{key}")
            )

        return XlExpr(build)

    def source(self, key: str) -> XlExpr:
        """How the file states a colour attribute: `theme 4 tint 0.6`, `rgb FF0000`, `indexed 10`, `auto`."""
        source = style_of(self._name)

        def build(ctx: Context) -> pl.Expr:
            raws = [of_style(s).get(key) for s in ctx.styles]
            specs = [spec_text(r.color) if r is not None and r.color is not None else None for r in raws]
            return (
                pl.col(source)
                .replace_strict(list(range(len(specs))), specs, default=None, return_dtype=pl.String)
                .alias(f"{self._name}.{key}.source")
            )

        return XlExpr(build)

    def __getattr__(self, key: str) -> XlExpr:
        """An attribute by name: `look.bold`, `look.fill_color`, `look.num_format` and the others."""
        return self.attr(key)

    def set(self, **changes: object) -> XlExpr:
        """New formats for the cells: their own with these changes (bold, italic, num_format, fill, font_color …).

        The result is the column of formats; give it to `with_columns` under the column's
        format name, which `XlLazyFrame.with_columns` does for an expression of this kind.
        """
        unknown = set(changes) - {"bold", "italic", "num_format", "fill", "font_color", "h_align", "v_align", "wrap"}
        if unknown:
            raise ValueError(f"cannot set {', '.join(sorted(unknown))}")
        source = style_of(self._name)

        def build(ctx: Context) -> pl.Expr:
            mapping = [ctx.intern(_changed(s, changes)) for s in list(ctx.styles)]
            return (
                pl.col(source).replace_strict(list(range(len(mapping))), mapping, return_dtype=pl.UInt32).alias(source)
            )

        return XlExpr(build)


def _font_flag(xml: str, tag: str, *, on: bool) -> str:
    """A font's XML with `<b/>` or `<i/>` set or removed."""
    import re  # noqa: PLC0415 - one use

    body = re.sub(rf"<{tag}(\s[^>]*)?/>|<{tag}(\s[^>]*)?></{tag}>", "", xml)
    return body.replace("<font>", f"<font><{tag}/>", 1) if on else body


def _font_color(xml: str, rgb: str) -> str:
    import re  # noqa: PLC0415 - one use

    without = re.sub(r"<color(\s[^>]*)?/>|<color(\s[^>]*)?></color>", "", xml)
    return without.replace("</font>", f'<color rgb="{rgb}"/></font>', 1)


def _argb(color: object) -> str:
    text = str(color).lstrip("#").upper()
    if len(text) == 6:
        text = "FF" + text
    if len(text) != 8 or any(c not in "0123456789ABCDEF" for c in text):
        raise ValueError(f"{color!r} is no colour (RRGGBB or AARRGGBB)")
    return text


def _changed(s: Style, changes: Mapping[str, object]) -> Style:
    update: dict[str, object] = {}
    font_xml = s.font_xml
    for key in ("bold", "italic"):
        if key in changes:
            on = bool(changes[key])
            update[key] = on
            if font_xml is not None:
                font_xml = _font_flag(font_xml, "b" if key == "bold" else "i", on=on)
    if "font_color" in changes:
        rgb = _argb(changes["font_color"])
        update["font_color"] = rgb
        if font_xml is not None:
            font_xml = _font_color(font_xml, rgb)
    if font_xml != s.font_xml:
        update["font_xml"] = font_xml
    if "fill" in changes:
        update["fill"] = None if changes["fill"] is None else _argb(changes["fill"])
        update["fill_xml"] = None
    if "num_format" in changes:
        update["num_format"] = str(changes["num_format"])
    for key in ("h_align", "v_align"):
        if key in changes:
            update[key] = None if changes[key] is None else str(changes[key])
            update["alignment_xml"] = None
    if "wrap" in changes:
        update["wrap"] = bool(changes["wrap"])
        update["alignment_xml"] = None
    return s.model_copy(update=update)


class _Col(XlExpr):
    """`xf.col(name)`: the column, its formats (`look`) and formulas (`formula`)."""

    __slots__ = ("look", "name")

    def __init__(self, name: str) -> None:
        super().__init__(lambda _: pl.col(name))
        self.name = name
        self.look = Look(name)

    @property
    def formula(self) -> XlExpr:
        """The formulas of the cells (without `=`), null where a cell has none."""
        name = self.name
        return XlExpr(lambda _: pl.col(formula_of(name)).alias(f"{name}.formula"))


def col(name: str) -> _Col:
    """A column of a sheet frame, with its formats and formulas at hand."""
    return _Col(name)


# --- frames --------------------------------------------------------------------------


def _visible(names: Iterable[str]) -> list[str]:
    return [n for n in names if not _hidden(n)]


_VERBS_KEEPING = frozenset({
    "filter", "sort", "head", "tail", "slice", "limit", "unique", "drop_nulls", "fill_null", "fill_nan", "reverse",
    "with_row_index", "cache", "shift", "gather_every", "top_k", "bottom_k", "join", "join_asof", "explode",
    "drop_nans", "sample",
})  # fmt: skip


class XlLazyFrame:
    """A lazy Polars frame of a sheet that keeps formats and formulas; see the module."""

    def __init__(self, lf: pl.LazyFrame, ctx: Context, sheet: Sheet | None) -> None:
        """Wrap a lazy frame with its hidden columns."""
        self._lf = lf
        self._ctx = ctx
        self._sheet = sheet

    def _with(self, lf: pl.LazyFrame, sheet: Sheet | None = None) -> XlLazyFrame:
        return XlLazyFrame(lf, self._ctx, self._sheet if sheet is None else sheet)

    @property
    def columns(self) -> list[str]:
        """The columns, without the hidden ones."""
        return _visible(self._lf.collect_schema().names())

    def plan(self) -> pl.LazyFrame:
        """The lazy frame with its hidden columns (formats, formulas, rows)."""
        return self._lf

    def collect_schema(self) -> dict[str, object]:
        """The schema (name to Polars type), without the hidden columns."""
        s = self._lf.collect_schema()
        return {n: s[n] for n in _visible(s.names())}

    def lazy_polars(self) -> pl.LazyFrame:
        """The plain Polars frame, without the hidden columns."""
        return self._lf.select(self.columns)

    def collect(self) -> XlFrame:
        """Run the plan."""
        return XlFrame(self._lf.collect(), self._ctx, self._sheet)

    def _exprs(self, exprs: tuple[object, ...], named: Mapping[str, object]) -> tuple[list[object], dict[str, object]]:
        return [_resolve(e, self._ctx) for e in exprs], {k: _resolve(v, self._ctx) for k, v in named.items()}

    def select(self, *exprs: object, **named: object) -> XlLazyFrame:
        """`select`, keeping the formats and formulas of the columns that keep their names."""
        args, kw = self._exprs(exprs, named)
        picked = self._lf.select(*args, **kw)  # type: ignore[arg-type]
        names = picked.collect_schema().names()
        have = set(self._lf.collect_schema().names())
        keep = [c for n in names for c in (style_of(n), formula_of(n)) if c in have]
        if ROW in have:
            keep.append(ROW)
        return self._with(self._lf.with_columns(*args, **kw).select([*names, *keep]))  # type: ignore[arg-type]

    def with_columns(self, *exprs: object, **named: object) -> XlLazyFrame:
        """`with_columns`; a new column gets the default format, a format set by `look.set` replaces the old.

        A column given new values loses its formula, so that the values are what is written.
        """
        args, kw = self._exprs(exprs, named)
        lf = self._lf.with_columns(*args, **kw)  # type: ignore[arg-type]
        have = set(lf.collect_schema().names())
        replaced = self._replaced(args, kw)
        stale = [formula_of(n) for n in replaced if not _hidden(n) and formula_of(n) in have
                 and formula_of(n) not in replaced]  # fmt: skip
        extra = [
            pl.lit(0, dtype=pl.UInt32).alias(style_of(n))
            for n in lf.collect_schema().names()
            if not _hidden(n) and style_of(n) not in have
        ]
        extra += [pl.lit(None, dtype=pl.String).alias(f) for f in stale]
        return self._with(lf.with_columns(extra) if extra else lf)

    def _replaced(self, args: list[object], kw: Mapping[str, object]) -> set[str]:
        """The columns `with_columns` gives new values; a bare `pl.col(x)` for `x` itself gives none."""
        out: set[str] = set()
        for a in args:
            if isinstance(a, pl.Expr) and a.meta.is_column():
                continue
            out.update(self._lf.select(a).collect_schema().names())  # type: ignore[arg-type]
        for k, v in kw.items():
            if not (isinstance(v, pl.Expr) and v.meta.is_column() and v.meta.output_name() == k):
                out.add(k)
        return out

    def drop(self, *names: str) -> XlLazyFrame:
        """Drop columns with their formats and formulas."""
        have = set(self._lf.collect_schema().names())
        gone = [c for n in names for c in (n, style_of(n), formula_of(n)) if c in have]
        return self._with(self._lf.drop(gone))

    def rename(self, mapping: Mapping[str, str]) -> XlLazyFrame:
        """Rename columns with their formats and formulas."""
        have = set(self._lf.collect_schema().names())
        full: dict[str, str] = {}
        for a, b in mapping.items():
            full[a] = b
            for f in (style_of, formula_of):
                if f(a) in have:
                    full[f(a)] = f(b)
        sheet = self._sheet
        if sheet is not None:
            origin = {mapping.get(k, k): v for k, v in sheet.origin.items()}
            sheet = Sheet(sheet.data, sheet.book, sheet.sheet, sheet.area, sheet.header_rows, origin, sheet.labels)
        return self._with(self._lf.rename(full), sheet)

    def __getattr__(self, name: str) -> _Verb:
        """Verbs that keep every column (`filter`, `sort`, `head`, `join` …), with `xf.col` resolved."""
        if name not in _VERBS_KEEPING:
            raise AttributeError(f"{name!r}: use .lazy_polars() for what does not keep the cells' formats")

        def call(*args: object, **kwargs: object) -> XlLazyFrame:
            a, k = self._exprs(args, kwargs)
            a = [_plain_other(x) for x in a]
            k = {key: _plain_other(v) for key, v in k.items()}
            got = getattr(self._lf, name)(*a, **k)
            if not isinstance(got, pl.LazyFrame):  # pragma: no cover - these verbs give frames
                raise TypeError(name)
            names = got.collect_schema().names()
            have = set(names)
            plain = [pl.lit(0, dtype=pl.UInt32).alias(style_of(n)) for n in names
                     if not _hidden(n) and style_of(n) not in have]  # fmt: skip
            return self._with(got.with_columns(plain) if plain else got)

        return call

    @override
    def __repr__(self) -> str:
        """The plan, without the hidden columns."""
        return f"<XlLazyFrame {self.columns}>"


def _plain_other(x: object) -> object:
    """The other frame of a `join`: its values only, since its formats and rows belong to another context."""
    if isinstance(x, XlFrame):
        x = x.lazy()
    return x.lazy_polars() if isinstance(x, XlLazyFrame) else x


class XlFrame:
    """A frame of a sheet that keeps formats and formulas; Polars' frame is `to_polars()`."""

    def __init__(self, df: pl.DataFrame, ctx: Context, sheet: Sheet | None) -> None:
        """Wrap a frame with its hidden columns."""
        self._df = df
        self._ctx = ctx
        self._sheet = sheet

    def to_polars(self) -> pl.DataFrame:
        """The plain Polars frame, without the hidden columns."""
        return self._df.select(_visible(self._df.columns))

    def lazy(self) -> XlLazyFrame:
        """The frame as a lazy one."""
        return XlLazyFrame(self._df.lazy(), self._ctx, self._sheet)

    @property
    def columns(self) -> list[str]:
        """The columns, without the hidden ones."""
        return _visible(self._df.columns)

    @property
    def shape(self) -> tuple[int, int]:
        """(rows, columns), without the hidden ones."""
        return self._df.height, len(self.columns)

    @property
    def height(self) -> int:
        """The number of rows."""
        return self._df.height

    def select(self, *exprs: object, **named: object) -> pl.DataFrame:
        """Evaluate expressions (formats and formulas included) into a plain Polars frame."""
        args = [_resolve(e, self._ctx) for e in exprs]
        kw = {k: _resolve(v, self._ctx) for k, v in named.items()}
        return self._df.select(*args, **kw)  # type: ignore[arg-type]

    def styles(self) -> list[Style]:
        """The formats the hidden columns refer to."""
        return self._ctx.styles

    @override
    def __repr__(self) -> str:
        """The frame as Polars shows it, without the hidden columns."""
        return repr(self.to_polars())

    def write_xlsx(self, target: str | os.PathLike[str] | None = None, *, sheet: str | None = None) -> bytes:
        """The frame into a workbook: onto the one it came from (its table replaced), or a new one.

        Values, formulas and formats go into the cells; everything else of the workbook
        stays. Returns the bytes and writes them to `target` if one is given.
        """
        data = _written(self._df, self._ctx, self._sheet, self.columns, sheet)
        if target is not None:
            with open(target, "wb") as f:  # noqa: PTH123
                f.write(data)
        return data


# --- reading -------------------------------------------------------------------------


def _pick_sheet(book: Book, sheet: str | int | None) -> int:
    names = [s.name for s in book.sheets]
    if sheet is None:
        return next((i for i, s in enumerate(book.sheets) if s.kind == "worksheet"), 0)
    if isinstance(sheet, int):
        if not 0 <= sheet < len(names):
            raise ValueError(f"no sheet {sheet}; the workbook has {len(names)} (counted from 0)")
        return sheet
    if sheet not in names:
        raise ValueError(f"no sheet named {sheet!r}; sheets are {names}")
    return names.index(sheet)


def scan_xlsx(
    source: Source, *, sheet: str | int | None = None, cells: str | None = None, header_rows: int = 1
) -> XlLazyFrame:
    """A sheet's table as a lazy frame with formats and formulas.

    `sheet` is a name or an index from 0 (default: the first worksheet); `cells` the range
    of the table (`A1:E20`; default: the block of all cells that hold something);
    `header_rows` rows above the data name the columns.
    """
    data = read_bytes(source)
    book = read_book(data)
    s = _pick_sheet(book, sheet)
    ctx = Context(list(book.styles), Colors.of(book.theme, book.palette))
    if cells is not None:
        got = parse_range(cells)
        if got is None:
            raise ValueError(f"{cells!r} is no range of cells (such as A1:E20)")
        area: Area | None = Area(s, got[0], got[1], got[2], got[3])
    else:
        area = used_area(book, s)
    if area is None:
        return XlLazyFrame(pl.LazyFrame(), ctx, Sheet(data, book, s, Area(s, 0, 0, 0, 0), header_rows, {}, {}))
    at = cell_index(book)
    values = frame_of(book, area, header_rows, at)
    first = min(area.first_row + header_rows, area.last_row + 1)
    rows = list(range(first, area.last_row + 1))
    hidden: dict[str, pl.Series] = {ROW: pl.Series(ROW, rows, dtype=pl.UInt32)}
    origin: dict[str, int] = {}
    c = book.cells
    for k, name in enumerate(values.columns):
        sheet_col = area.first_col + k
        origin[name] = sheet_col
        idx = [at.get((s, r, sheet_col)) for r in rows]
        hidden[style_of(name)] = pl.Series(
            style_of(name), [0 if i is None else c.style[i] for i in idx], dtype=pl.UInt32
        )
        hidden[formula_of(name)] = pl.Series(formula_of(name), [None if i is None else c.formula[i] for i in idx],
                                             dtype=pl.String)  # fmt: skip
    df = values.with_columns(list(hidden.values()))
    labels = {k: n for n, k in origin.items()}
    return XlLazyFrame(df.lazy(), ctx, Sheet(data, book, s, area, header_rows, origin, labels))


def read_excel(
    source: Source, *, sheet: str | int | None = None, cells: str | None = None, header_rows: int = 1
) -> XlFrame:
    """A sheet's table as a frame with formats and formulas (`scan_xlsx(...).collect()`)."""
    return scan_xlsx(source, sheet=sheet, cells=cells, header_rows=header_rows).collect()


# --- writing -------------------------------------------------------------------------


def _serial(value: object, *, date1904: bool) -> tuple[float, str] | None:
    """A date, time or duration as a serial with a number format that shows it."""
    system = DateSystem.V1904 if date1904 else DateSystem.V1900
    if isinstance(value, dt.datetime):
        day = serial_from_ymd(value.year, value.month, value.day, system)
        if day is None:
            return None
        secs = value.hour * 3600 + value.minute * 60 + value.second + value.microsecond / 1e6
        return day + secs / 86400.0, "yyyy-mm-dd h:mm:ss"
    if isinstance(value, dt.date):
        day = serial_from_ymd(value.year, value.month, value.day, system)
        return None if day is None else (float(day), "yyyy-mm-dd")
    if isinstance(value, dt.time):
        secs = value.hour * 3600 + value.minute * 60 + value.second + value.microsecond / 1e6
        return secs / 86400.0, "h:mm:ss"
    if isinstance(value, dt.timedelta):
        return value.total_seconds() / 86400.0, "[h]:mm:ss"
    return None


@dataclass
class _Cell:
    kind: int
    num: float
    text: str | None
    formula: str | None
    style: int


def _cell(value: object, formula: str | None, style: int, ctx: Context, *, date1904: bool) -> _Cell:
    if value is None:
        return _Cell(KIND_BLANK, 0.0, None, formula, style)
    if isinstance(value, bool):
        return _Cell(KIND_BOOL, 1.0 if value else 0.0, None, formula, style)
    if isinstance(value, int | float | Decimal):
        return _Cell(KIND_NUMBER, float(value), None, formula, style)
    moment = _serial(value, date1904=date1904)
    if moment is not None:
        serial, fmt = moment
        own = ctx.styles[style] if style < len(ctx.styles) else Style()
        if not is_date_format(own.num_format):
            style = ctx.intern(own.model_copy(update={"num_format": fmt}))
        return _Cell(KIND_NUMBER, serial, None, formula, style)
    return _Cell(KIND_TEXT, 0.0, str(value), formula, style)


def _moved(formula: str | None, drow: int, dcol: int) -> str | None:
    """A formula moved with its cell, as Excel moves it when the cell is cut and pasted."""
    if formula is None or (drow == 0 and dcol == 0):
        return formula
    try:
        return to_text(shifted(parse(formula), drow, dcol))
    except FormulaError:
        return formula


Pos = tuple[int, int]
#: A rectangle of cells (first row, first column, last row, last column), from 0, both ends included.
_Rect = tuple[int, int, int, int]
_MAX = 1 << 32


def _ref_rect(ref: Ref) -> _Rect:
    """The cells of a reference: a cell, whole columns (`B:D`) or whole rows (`3:5`)."""
    a, _, b = ref.text.partition(":")
    if ref.ref_kind is RefKind.CELL:
        x, y = parse_cell_ref(a), parse_cell_ref(a)
    elif ref.ref_kind is RefKind.COLUMNS:
        x, y = parse_cell_ref(a + "1"), parse_cell_ref(b + "1")
    else:
        x, y = parse_cell_ref("A" + a), parse_cell_ref("A" + b)
    if x is None or y is None:  # pragma: no cover - the parser gives valid references
        return (-1, -1, -2, -2)
    columns, rows = ref.ref_kind is RefKind.COLUMNS, ref.ref_kind is RefKind.ROWS
    return (
        0 if columns else x.row - 1,
        0 if rows else x.col - 1,
        _MAX if columns else y.row - 1,
        _MAX if rows else y.col - 1,
    )


def _prefix_sheet(prefix: str | None) -> str | None:
    """The sheet a qualifier such as `Daten!` or `'Mein Blatt'!` names."""
    if prefix is None:
        return None
    name = prefix.removesuffix("!")
    if name.startswith("'") and name.endswith("'"):
        name = name[1:-1].replace("''", "'")
    return name.casefold()


def _reads(formula: str) -> list[tuple[str | None, _Rect]]:
    """The cells a formula reads, with the sheet its qualifier names (lower case) or None for its own."""
    try:
        tree = parse(formula)
    except FormulaError:
        return []
    out: list[tuple[str | None, _Rect]] = []
    for node in walk(tree):
        if isinstance(node, Ref):
            out.append((_prefix_sheet(node.prefix), _ref_rect(node)))
        elif isinstance(node, Binary) and node.op is BinaryOp.RANGE:
            lhs, rhs = unspaced(node.lhs), unspaced(node.rhs)
            if isinstance(lhs, Ref) and isinstance(rhs, Ref):
                a, b = _ref_rect(lhs), _ref_rect(rhs)
                rect = (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))
                out.append((_prefix_sheet(lhs.prefix), rect))
    return out


def _name(pos: Pos) -> str:
    return f"{col_name(pos[1] + 1)}{pos[0] + 1}"


def _names(cells: Iterable[Pos]) -> str:
    got = sorted(cells)
    more = f" and {len(got) - 5} more" if len(got) > 5 else ""
    return ", ".join(_name(p) for p in got[:5]) + more


def _check_room(
    book: Book, s: int, targets: Iterable[Pos], area_cells: set[Pos], at: Mapping[tuple[int, int, int], int]
) -> None:
    """Refuse to write over cells outside the table's area that hold a value or a formula."""
    c = book.cells
    taken = [p for p in targets if p not in area_cells and (i := at.get((s, *p))) is not None
             and (c.kind[i] != KIND_BLANK or c.formula[i] is not None)]  # fmt: skip
    if taken:
        raise ValueError(
            f"the table would grow onto cells outside its area that hold something: {_names(taken)}; "
            "make room in the workbook or write the frame into a new one (xf.from_polars(df.to_polars()))"
        )


def _check_dropped(book: Book, s: int, gone: set[Pos], formulas: Iterable[tuple[int, Pos, str]]) -> None:
    """Refuse to clear cells of dropped columns that formulas still read."""
    if not gone:
        return
    own = book.sheets[s].name.casefold()
    rows = [p[0] for p in gone]
    cols = [p[1] for p in gone]
    box = (min(rows), min(cols), max(rows), max(cols))
    readers: list[str] = []
    for sheet, pos, formula in formulas:
        here = book.sheets[sheet].name.casefold()
        for named, (r1, c1, r2, c2) in _reads(formula):
            if (named or here) != own or r2 < box[0] or r1 > box[2] or c2 < box[1] or c1 > box[3]:
                continue
            if any(r1 <= r <= r2 and c1 <= k <= c2 for r, k in gone):
                prefix = "" if sheet == s else f"{book.sheets[sheet].name}!"
                readers.append(f"{prefix}{_name(pos)} (={formula})")
                break
    if readers:
        more = f" and {len(readers) - 5} more" if len(readers) > 5 else ""
        raise ValueError(
            f"dropped columns hold cells that formulas still read: {', '.join(readers[:5])}{more}; "
            "keep the columns in the frame or change those formulas first"
        )


def _written(df: pl.DataFrame, ctx: Context, src: Sheet | None, columns: list[str], sheet_name: str | None) -> bytes:
    if src is None:
        name = sheet_name or "Sheet1"
        data = new_workbook([name])
        book = read_book(data)
        s, area, origin, header_rows, labels = 0, Area(0, 0, 0, 0, 0), dict[str, int](), 1, dict[int, str]()
    else:
        data, book, s, area, origin, header_rows, labels = (
            src.data, read_book(src.data), src.sheet, src.area, src.origin, src.header_rows, src.labels
        )  # fmt: skip
    c = book.cells
    area_cells: set[Pos] = (
        set()
        if src is None
        else {
            (c.row[i], c.col[i])
            for i in range(len(c.row))
            if c.sheet[i] == s
            and area.first_row <= c.row[i] <= area.last_row
            and area.first_col <= c.col[i] <= area.last_col
        }
    )
    # Where each column goes: where it was, new ones to the right of the table.
    right = max([area.first_col - 1, *origin.values()], default=area.first_col - 1)
    place: dict[str, int] = {}
    for n in columns:
        if n in origin:
            place[n] = origin[n]
        else:
            right += 1
            place[n] = right
    first_data = area.first_row + header_rows
    at = cell_index(book)
    targets: dict[Pos, _Cell] = {}
    kept: set[Pos] = set()
    if header_rows == 1:
        # One header row: it keeps its cells' formats; its text is the column's name.
        head = area.first_row
        for n in columns:
            k = place[n]
            found = at.get((s, head, k))
            style = c.style[found] if found is not None and (head, k) in area_cells else 0
            targets[head, k] = _Cell(KIND_TEXT, 0.0, n, None, style)
    else:
        # Several header rows (or none) stay as they are; a new column is named in the last of them.
        for n in columns:
            if n not in origin:
                if header_rows:
                    targets[first_data - 1, place[n]] = _Cell(KIND_TEXT, 0.0, n, None, 0)
                continue
            if header_rows and labels.get(origin[n], n) != n:
                raise ValueError(
                    f"column {labels[origin[n]]!r} was renamed to {n!r}, but its name comes from "
                    f"{header_rows} header rows, which are written back unchanged; rename it in the "
                    "workbook, or read the table with header_rows=1"
                )
            kept.update((r, origin[n]) for r in range(area.first_row, first_data))
    rows: list[object] = df.get_column(ROW).to_list() if ROW in df.columns else [None] * df.height
    for j, src_row in enumerate(rows):
        r = first_data + j
        for n in columns:
            k = place[n]
            value = df.get_column(n)[j]
            style_col, formula_col = style_of(n), formula_of(n)
            style = df.get_column(style_col)[j] if style_col in df.columns else 0
            formula = df.get_column(formula_col)[j] if formula_col in df.columns else None
            from_row = src_row if isinstance(src_row, int) else r
            formula = _moved(formula if isinstance(formula, str) else None, r - from_row, k - origin.get(n, k))
            cell = _cell(value, formula, 0 if style is None else int(style), ctx, date1904=book.date1904)
            if cell.kind == KIND_BLANK and cell.formula is None and cell.style == 0:
                continue
            targets[r, k] = cell
    _check_room(book, s, targets, area_cells, at)
    cleared = area_cells - kept
    keep = [i for i in range(len(c.row)) if c.sheet[i] != s or ((p := (c.row[i], c.col[i])) not in cleared
            and p not in targets)]  # fmt: skip
    dropped = set(origin.values()) - set(place.values())
    gone = {p for p in cleared if p[1] in dropped and p not in targets}
    formulas = [(c.sheet[i], (c.row[i], c.col[i]), f) for i in keep if (f := c.formula[i]) is not None]
    formulas += [(s, p, x.formula) for p, x in targets.items() if x.formula is not None]
    _check_dropped(book, s, gone, formulas)
    out = CellColumns()
    for i in keep:
        _copy(c, i, out)
    for (r, k), cell in targets.items():
        _push(out, s, r, k, cell)
    book.cells = out
    book.styles = list(ctx.styles)
    return update_bytes(data, book)


def _copy(c: CellColumns, i: int, out: CellColumns) -> None:
    for name in ("sheet", "row", "col", "kind", "num", "text", "formula", "style", "float_text", "array_ref", "rich",
                 "iso"):  # fmt: skip
        getattr(out, name).append(getattr(c, name)[i])


def _push(out: CellColumns, sheet: int, row: int, col: int, cell: _Cell) -> None:
    out.sheet.append(sheet)
    out.row.append(row)
    out.col.append(col)
    out.kind.append(cell.kind)
    out.num.append(cell.num)
    out.text.append(cell.text)
    out.formula.append(cell.formula)
    out.style.append(cell.style)
    out.float_text.append(False)
    out.array_ref.append(None)
    out.rich.append(None)
    out.iso.append(0)


def from_polars(df: pl.DataFrame | pl.LazyFrame) -> XlLazyFrame:
    """A Polars frame as a sheet frame of a new workbook: every cell in the default format."""
    lf = df.lazy() if isinstance(df, pl.DataFrame) else df
    names = lf.collect_schema().names()
    lf = lf.with_columns([pl.lit(0, dtype=pl.UInt32).alias(style_of(n)) for n in names])
    return XlLazyFrame(lf, Context([Style()], Colors()), None)
