# SPDX-License-Identifier: MIT OR Apache-2.0
"""Tables with their logic and no workbook (`xl_engine::tables`).

A directory of Parquet files whose notes say which columns are calculated and how. The
files are the document; a workbook is neither kept nor needed.

A formula is written as in Excel, with names for what it reads: `qty*price` (columns of the
own row), `SUMIF(Orders[region], region, Orders[amount])` (whole columns of a table), the
names of single values. It is translated by the formula engine as any formula of a
workbook is: `set_formula` lays the tables out as a small workbook in memory (the columns
the formula names, a few rows of each), writes the formula into it and takes the plan the
engine makes of it into the note. The plan then runs on all rows. A plan that holds values
of the data (a table it looks up in) is made from all rows, and anew when they change
(`recalculate`).

A table can also be made from other tables (`derive`): the rows of one, joined with
another, filtered, grouped with values of each group, sorted. It is made anew when what it
is made from changes; its rows are not changed themselves.

JSON values are the plain values of `_json` (dicts keep their keys in order). Where Rust
indexes a `serde_json::Value` mutably, a missing key comes in as null; where it removes a
key, the last key takes its place (`swap_remove`, as `preserve_order` does): the helpers
below do the same, so that the notes are written byte for byte as Rust writes them.
"""

from __future__ import annotations

import functools
import math
import struct
from collections.abc import Callable, Sequence
from pathlib import Path
from typing import TypeGuard, cast

import polars as pl

from xlframes.engine._core import Unsupported
from xlframes.formula import Expr, FormulaError, Name, Ref, RefKind, Structured, parse, rebuilt, to_text, walk
from xlframes.frame._typed import Area
from xlframes.regions import NamedCell, Region, RegionColumn, RegionError, RowException, is_long, unstructured
from xlframes.regions import written_name as _written_name_of
from xlframes.regions._apply import puts
from xlframes.regions._data import parse_datetime
from xlframes.regions._data import text as _text_at
from xlframes.regions._find import dtype_name
from xlframes.regions._text import ascii_eq, debug, debug_list, is_alphanumeric
from xlframes.xlsx import KIND_BLANK, KIND_BOOL, KIND_NUMBER, KIND_TEXT, Book, SheetInfo

from . import _backend, _checks, _excel, _marks, _measures, _plans, _query, _relations, _store
from ._json import JsonValue, dumps, loads
from ._said import StoreError, said

__all__ = [
    "COLUMN_PROPS", "FUNCTIONS", "GERMAN", "TABLE_PROPS", "add_column", "adopt", "call", "derive", "detach",
    "drop_column", "drop_table", "empty", "evaluate", "evaluate_all", "foreign", "from_csv", "from_pasted",
    "hash_data", "is_derived", "lifted", "misfits", "move_column", "new_table", "new_table_of", "recalculate",
    "rederive", "rename_column", "rename_table", "reshape", "rows_moved", "set_column_props", "set_format",
    "set_formula", "set_table_props", "set_type", "set_type_emptying",
]  # fmt: skip

#: A note of a table, as JSON.
Note = dict[str, object]
#: The noted files of a directory: path and note.
Files = list[tuple[Path, Note]]
#: Notes with the frames of their files.
Items = list[tuple[Note, pl.DataFrame]]


# --- JSON as serde_json's `Value` is read and changed ----------------------------------------


def obj(v: object) -> dict[str, object] | None:
    """`as_object`."""
    return cast("dict[str, object]", v) if isinstance(v, dict) else None


def arr(v: object) -> list[object] | None:
    """`as_array`."""
    return cast("list[object]", v) if isinstance(v, list) else None


def each(v: object) -> list[object]:
    """`as_array().into_iter().flatten()`: the elements of an array, none of anything else."""
    a = arr(v)
    return a if a is not None else []


def key(v: object, k: str) -> object:
    """`v[k]` read: null where `v` is no object or has no `k`."""
    o = obj(v)
    return None if o is None else o.get(k)


def text(v: object) -> str | None:
    """`as_str`."""
    return v if isinstance(v, str) else None


def either(a: object, b: object) -> str | None:
    """`a.as_str().or(b.as_str())`: the first that is a text (an empty one too)."""
    t = text(a)
    return t if t is not None else text(b)


def u64(v: object) -> int | None:
    """`as_u64`."""
    return v if isinstance(v, int) and not isinstance(v, bool) and v >= 0 else None


def is_true(v: object) -> bool:
    """`v == true` (not `1`)."""
    return v is True


def objects(v: object) -> list[dict[str, object]]:
    """The objects of an array (where Rust indexes each of them mutably)."""
    return [o for o in (obj(x) for x in each(v)) if o is not None]


def slot(d: dict[str, object], k: str) -> object:
    """`d[k]` indexed mutably: a missing key comes in as null."""
    if k not in d:
        d[k] = None
    return d[k]


def slot_obj(d: dict[str, object], k: str) -> dict[str, object]:
    """`d[k]` indexed mutably and indexed again: a null there becomes an empty object."""
    v = obj(slot(d, k))
    if v is None:
        v = {}
        d[k] = v
    return v


def swap_remove(d: dict[str, object], k: str) -> None:
    """`Map::remove` with `preserve_order`: the last key takes the place of the one removed."""
    if k not in d:
        return
    keys = list(d)
    last = keys[-1]
    if last == k:
        del d[k]
        return
    pairs = [(x, d[x]) for x in keys]
    pairs[keys.index(k)] = (last, d[last])
    pairs.pop()
    d.clear()
    d.update(pairs)


def steps_of(spec: object) -> list[object]:
    """`query::steps_of`."""
    return _query.steps_of(cast("JsonValue", spec))


def region_names(files: Files) -> list[str]:
    """The names of the tables of the files, as `{:?}` lists them."""
    return [r for r in (text(n.get("region")) for _, n in files) if r is not None]


def jtext(v: object) -> str:
    """`Value::to_string`: the value as serde_json writes it."""
    return dumps(cast("JsonValue", v))


def err(e: ValueError) -> StoreError:
    """An error of another layer as the store says it."""
    return e if isinstance(e, StoreError) else StoreError(str(e))


# --- DefaultHasher: SipHash 1-3 with keys 0, as `std::hash` feeds it ---------------------------

_MASK = (1 << 64) - 1


def _rotl(x: int, b: int) -> int:
    return ((x << b) | (x >> (64 - b))) & _MASK


class Hasher:
    """`std::collections::hash_map::DefaultHasher::new()`: what is written, then `finish`."""

    def __init__(self) -> None:
        """An empty hasher."""
        self.data = bytearray()

    def write(self, b: bytes) -> None:
        """`Hasher::write`."""
        self.data += b

    def usize(self, n: int) -> None:
        """`usize::hash`."""
        self.data += struct.pack("<Q", n)

    def str_(self, s: str) -> None:
        """`str::hash`: its bytes and 0xff."""
        self.data += s.encode()
        self.data.append(0xFF)

    def option(self, some: bool) -> None:  # noqa: FBT001 - the discriminant of an Option
        """The discriminant of an `Option` (an `isize`)."""
        self.data += struct.pack("<q", 1 if some else 0)

    def opt_str(self, s: str | None) -> None:
        """`Option<&str>::hash`."""
        self.option(s is not None)
        if s is not None:
            self.str_(s)

    def finish(self) -> int:
        """SipHash 1-3 of what was written."""
        v0, v1, v2, v3 = 0x736F6D6570736575, 0x646F72616E646F6D, 0x6C7967656E657261, 0x7465646279746573

        def rounds(n: int) -> None:
            nonlocal v0, v1, v2, v3
            for _ in range(n):
                v0 = (v0 + v1) & _MASK
                v1 = _rotl(v1, 13) ^ v0
                v0 = _rotl(v0, 32)
                v2 = (v2 + v3) & _MASK
                v3 = _rotl(v3, 16) ^ v2
                v0 = (v0 + v3) & _MASK
                v3 = _rotl(v3, 21) ^ v0
                v2 = (v2 + v1) & _MASK
                v1 = _rotl(v1, 17) ^ v2
                v2 = _rotl(v2, 32)

        data = bytes(self.data)
        n = len(data)
        end = n - n % 8
        for i in range(0, end, 8):
            m = int.from_bytes(data[i : i + 8], "little")
            v3 ^= m
            rounds(1)
            v0 ^= m
        b = ((n & 0xFF) << 56) | int.from_bytes(data[end:], "little")
        v3 ^= b
        rounds(1)
        v0 ^= b
        v2 ^= 0xFF
        rounds(3)
        return v0 ^ v1 ^ v2 ^ v3


def hash_data(h: Hasher, data: pl.Series) -> None:
    """A column into the hasher, as `Data` hashes (`Vec` with its length, a float by its bits)."""
    kind = dtype_name(data)
    if kind == "Null":
        h.usize(len(data))
        return
    values: list[object] = (
        data.to_physical().to_list() if kind not in ("Boolean", "String", "Float64") else data.to_list()
    )
    if kind != "Float64":
        h.usize(len(values))
    for v in values:
        h.option(v is not None)
        if v is None:
            continue
        if kind == "Boolean":
            h.write(b"\x01" if v else b"\x00")
        elif kind == "String":
            h.str_(cast("str", v))
        elif kind == "Float64":
            h.write(struct.pack("<d", cast("float", v)))
        elif kind == "Date":
            h.write(struct.pack("<i", cast("int", v)))
        else:
            h.write(struct.pack("<q", cast("int", v)))


# --- files and their place ---------------------------------------------------------------------


def file(dir_: Path, table: str) -> Path:
    """The file of a table: in `data` of a store's directory, else in the directory itself."""
    data = dir_ / "data"
    return (data if data.is_dir() else dir_) / f"{table}.parquet"


def with_book(dir_: Path) -> bool:
    """Whether the store of `dir_` has its workbook: only tables made from others are changed here then."""
    return _store.paths(dir_)[1].exists()


def changeable(dir_: Path, note: Note) -> None:
    """Refuse a change of the table of `note` where the workbook says what it is."""
    if with_book(dir_) and obj(note.get("derived")) is None:
        raise StoreError(
            said(
                "has_workbook",
                [],
                "this data has its workbook, which says what its tables and columns are: change them there (the "
                "workbook level), or let the data go on without the workbook (detach)",
            )
        )


def noted_files(b: _backend.Backend, dir_: Path) -> Files:
    """`store::noted_files`, each note an object."""
    return [(p, n) for p, raw in _store.noted_files(b, dir_) for n in [obj(raw)] if n is not None]


def loose(files: Files) -> list[tuple[Path, object]]:
    """The files as the store's functions take them."""
    return cast("list[tuple[Path, object]]", files)


def _noted(b: _backend.Backend, dir_: Path) -> Files:
    """`noted_files(..).unwrap_or_default()`."""
    try:
        return noted_files(b, dir_)
    except StoreError:
        return []


def is_derived(b: _backend.Backend, dir_: Path, table: str) -> bool:
    """Whether `table` of `dir_` is made from others (an analysis): it can be changed beside a workbook."""
    return any(n.get("region") == table and obj(n.get("derived")) is not None for _, n in _noted(b, dir_))


def settle(b: _backend.Backend, dir_: Path) -> _plans.Recalculation:
    """What follows a change of a table: all that is calculated, or beside a workbook the tables made from others."""
    done = rederive(b, dir_) if with_book(dir_) else recalculate(b, dir_)
    # What the folder tells other programs (its tables and their columns).
    _store.write_outside(b, dir_)
    return done


#: The functions of Excel a formula is most often written with, for an editor that proposes them.
FUNCTIONS: tuple[str, ...] = (
    "ABS", "AND", "AVERAGE", "AVERAGEIF", "AVERAGEIFS", "CHOOSE", "CONCATENATE", "CORREL", "COUNT", "COUNTA",
    "COUNTIF", "COUNTIFS", "DATE", "DAY", "EDATE", "EOMONTH", "EXACT", "EXP", "FIND", "FV", "HLOOKUP", "IF",
    "IFERROR", "IFS", "INDEX", "INT", "IPMT", "IRR", "ISBLANK", "ISERROR", "ISNA", "ISNUMBER", "ISTEXT", "LEFT",
    "LEN", "LN", "LOG10", "LOOKUP", "LOWER", "MATCH", "MAX", "MID", "MIN", "MOD", "MONTH", "NETWORKDAYS", "NOT",
    "NPV", "OR", "PERCENTILE", "PI", "PMT", "POWER", "PPMT", "PRODUCT", "PV", "RANK", "RIGHT", "ROUND",
    "ROUNDDOWN", "ROUNDUP", "SEARCH", "SIGN", "SQRT", "STDEV", "SUBTOTAL", "SUM", "SUMIF", "SUMIFS", "SUMPRODUCT",
    "TEXT", "TRIM", "TRUNC", "UPPER", "VALUE", "VAR", "VLOOKUP", "WEEKDAY", "WORKDAY", "XIRR", "XNPV", "YEAR",
    "YEARFRAC",
)  # fmt: skip

#: The functions of Excel by their German names, as Excel in German writes them.
GERMAN: tuple[tuple[str, str], ...] = (
    ("ABS", "ABS"), ("AND", "UND"), ("AVERAGE", "MITTELWERT"), ("AVERAGEA", "MITTELWERTA"),
    ("AVERAGEIF", "MITTELWERTWENN"), ("AVERAGEIFS", "MITTELWERTWENNS"), ("CEILING", "OBERGRENZE"),
    ("CHAR", "ZEICHEN"), ("CHOOSE", "WAHL"), ("CLEAN", "SÄUBERN"), ("CODE", "CODE"), ("COLUMN", "SPALTE"),
    ("COLUMNS", "SPALTEN"), ("COMBIN", "KOMBINATIONEN"), ("CONCAT", "TEXTKETTE"), ("CONCATENATE", "VERKETTEN"),
    ("CORREL", "KORREL"), ("COUNT", "ANZAHL"), ("COUNTA", "ANZAHL2"), ("COUNTBLANK", "ANZAHLLEEREZELLEN"),
    ("COUNTIF", "ZÄHLENWENN"), ("COUNTIFS", "ZÄHLENWENNS"), ("DATE", "DATUM"), ("DATEVALUE", "DATWERT"),
    ("DAY", "TAG"), ("DAYS", "TAGE"), ("DAYS360", "TAGE360"), ("EDATE", "EDATUM"), ("EOMONTH", "MONATSENDE"),
    ("EVEN", "GERADE"), ("EXACT", "IDENTISCH"), ("EXP", "EXP"), ("FACT", "FAKULTÄT"), ("FALSE", "FALSCH"),
    ("FILTER", "FILTER"), ("FIND", "FINDEN"), ("FIXED", "FEST"), ("FLOOR", "UNTERGRENZE"), ("FV", "ZW"),
    ("HLOOKUP", "WVERWEIS"), ("HOUR", "STUNDE"), ("HYPERLINK", "HYPERLINK"), ("IF", "WENN"),
    ("IFERROR", "WENNFEHLER"), ("IFNA", "WENNNV"), ("IFS", "WENNS"), ("INDEX", "INDEX"), ("INDIRECT", "INDIREKT"),
    ("INT", "GANZZAHL"), ("IPMT", "ZINSZ"), ("IRR", "IKV"), ("ISBLANK", "ISTLEER"), ("ISERR", "ISTFEHL"),
    ("ISERROR", "ISTFEHLER"), ("ISEVEN", "ISTGERADE"), ("ISLOGICAL", "ISTLOG"), ("ISNA", "ISTNV"),
    ("ISNUMBER", "ISTZAHL"), ("ISODD", "ISTUNGERADE"), ("ISTEXT", "ISTTEXT"), ("LARGE", "KGRÖSSTE"),
    ("LEFT", "LINKS"), ("LEN", "LÄNGE"), ("LET", "LET"), ("LN", "LN"), ("LOG", "LOG"), ("LOG10", "LOG10"),
    ("LOOKUP", "VERWEIS"), ("LOWER", "KLEIN"), ("MATCH", "VERGLEICH"), ("MAX", "MAX"), ("MAXA", "MAXA"),
    ("MAXIFS", "MAXWENNS"), ("MEDIAN", "MEDIAN"), ("MID", "TEIL"), ("MIN", "MIN"), ("MINA", "MINA"),
    ("MINIFS", "MINWENNS"), ("MINUTE", "MINUTE"), ("MOD", "REST"), ("MODE", "MODALWERT"), ("MONTH", "MONAT"),
    ("MROUND", "VRUNDEN"), ("NA", "NV"), ("NETWORKDAYS", "NETTOARBEITSTAGE"), ("NOT", "NICHT"), ("NOW", "JETZT"),
    ("NPER", "ZZR"), ("NPV", "NBW"), ("ODD", "UNGERADE"), ("OFFSET", "BEREICH.VERSCHIEBEN"), ("OR", "ODER"),
    ("PERCENTILE", "QUANTIL"), ("PI", "PI"), ("PMT", "RMZ"), ("POWER", "POTENZ"), ("PPMT", "KAPZ"),
    ("PRODUCT", "PRODUKT"), ("PROPER", "GROSS2"), ("PV", "BW"), ("QUOTIENT", "QUOTIENT"), ("RAND", "ZUFALLSZAHL"),
    ("RANDBETWEEN", "ZUFALLSBEREICH"), ("RANK", "RANG"), ("RATE", "ZINS"), ("REPLACE", "ERSETZEN"),
    ("REPT", "WIEDERHOLEN"), ("RIGHT", "RECHTS"), ("ROUND", "RUNDEN"), ("ROUNDDOWN", "ABRUNDEN"),
    ("ROUNDUP", "AUFRUNDEN"), ("ROW", "ZEILE"), ("ROWS", "ZEILEN"), ("SEARCH", "SUCHEN"), ("SECOND", "SEKUNDE"),
    ("SEQUENCE", "SEQUENZ"), ("SIGN", "VORZEICHEN"), ("SMALL", "KKLEINSTE"), ("SORT", "SORTIEREN"),
    ("SQRT", "WURZEL"), ("STDEV", "STABW"), ("STDEVP", "STABWN"), ("SUBSTITUTE", "WECHSELN"),
    ("SUBTOTAL", "TEILERGEBNIS"), ("SUM", "SUMME"), ("SUMIF", "SUMMEWENN"), ("SUMIFS", "SUMMEWENNS"),
    ("SUMPRODUCT", "SUMMENPRODUKT"), ("SWITCH", "ERSTERWERT"), ("TEXT", "TEXT"), ("TEXTJOIN", "TEXTVERKETTEN"),
    ("TIME", "ZEIT"), ("TODAY", "HEUTE"), ("TRIM", "GLÄTTEN"), ("TRUE", "WAHR"), ("TRUNC", "KÜRZEN"),
    ("UNIQUE", "EINDEUTIG"), ("UPPER", "GROSS"), ("VALUE", "WERT"), ("VAR", "VARIANZ"), ("VARP", "VARIANZEN"),
    ("VLOOKUP", "SVERWEIS"), ("WEEKDAY", "WOCHENTAG"), ("WEEKNUM", "KALENDERWOCHE"), ("WORKDAY", "ARBEITSTAG"),
    ("XIRR", "XINTZINSFUSS"), ("XLOOKUP", "XVERWEIS"), ("XMATCH", "XVERGLEICH"), ("XNPV", "XKAPITALWERT"),
    ("YEAR", "JAHR"), ("YEARFRAC", "BRTEILJAHRE"),
)  # fmt: skip


def _name_ok(name: str) -> bool:
    return bool(name) and all(is_alphanumeric(c) or c == "_" for c in name) and not ("0" <= name[0] <= "9")


def free_name(b: _backend.Backend, dir_: Path, name: str) -> None:
    """Whether a new table of `dir_` can have the name: there is none of it, and formulas can write it."""
    try:
        stacks = _store.stacks(dir_)
    except StoreError:
        stacks = []
    taken = any(ascii_eq(r, name) for r in (text(n.get("region")) for _, n in _noted(b, dir_)) if r is not None)
    if taken or file(dir_, name).exists() or any(ascii_eq(s.name, name) for s in stacks):
        raise StoreError(said("table_exists", [name], f"there is a table {debug(name)} already"))
    if not _name_ok(name):
        raise StoreError(
            said(
                "table_name",
                [name],
                f"{debug(name)} cannot be the name of a table: letters, digits and _, not a digit first (formulas "
                "write it as it is)",
            )
        )


def _mkdir(path: Path) -> None:
    try:
        path.mkdir(parents=True, exist_ok=True)
    except OSError as e:
        raise StoreError(f"cannot make {path}: {e}") from e


def frame_of(columns: list[pl.Series]) -> pl.DataFrame:
    """`Frame::of`: the columns side by side, as long as the first, each name once."""
    height = len(columns[0]) if columns else 0
    for c in columns:
        if len(c) != height:
            raise StoreError(f"column {debug(c.name)} has {len(c)} values, not {height}")
    seen: set[str] = set()
    for c in columns:
        if c.name in seen:
            raise StoreError(f"the column name {debug(c.name)} is used twice")
        seen.add(c.name)
    return pl.DataFrame(columns)


def new_table(b: _backend.Backend, dir_: Path, name: str, frame: pl.DataFrame) -> None:
    """A new table of the directory from a frame: every column is data."""
    path = file(dir_, name)
    free_name(b, dir_, name)
    _mkdir(path.parent)
    columns: list[object] = [{"name": c.name, "dtype": dtype_name(c)} for c in frame.iter_columns()]
    note: Note = {"version": 2, "region": name, "kind": "table", "columns": columns, "plans": []}
    _store.write_parquet(b, path, frame, note)


def new_table_of(b: _backend.Backend, dir_: Path, name: str, columns: Sequence[tuple[str, str]]) -> None:
    """A new table with one empty row, its columns by name and type (a kind of the engine, or of the backend)."""
    made: list[pl.Series] = []
    typed: list[tuple[str, str]] = []
    for column, dtype in columns:
        try:
            empty(dtype, 1)
            kind = dtype
        except StoreError:
            typed.append((column, dtype))
            kind = b.kind_of(dtype)
        made.append(empty(kind, 1).rename(column))
    new_table(b, dir_, name, frame_of(made))
    if not typed:
        return
    # The types of their own stand in the note; the file is written as they say.
    path = file(dir_, name)
    raw = b.read_note(path)
    note = obj(loads(raw)) if raw is not None else None
    if note is None:
        raise StoreError("the note of the new table is not read")
    for c in objects(slot(note, "columns")):
        found = next((d for n, d in typed if c.get("name") == n), None)
        if found is not None:
            c["polars"] = found
    frame = _store.read_parquet(b, path)
    try:
        _store.write_parquet(b, path, frame, note)
    except StoreError:
        path.unlink(missing_ok=True)
        raise


def _home(dir_: Path) -> Path:
    data = dir_ / "data"
    return data if data.is_dir() else dir_


def foreign(b: _backend.Backend, dir_: Path) -> list[Path]:
    """The Parquet files of a folder of data that carry no note: no tables of it until `adopt` takes them in."""
    home = _home(dir_)
    try:
        found = [p for p in home.iterdir() if p.suffix == ".parquet"]
    except OSError:
        return []
    out: list[Path] = []
    for p in found:
        try:
            if b.read_note(p) is None:
                out.append(p)
        except StoreError:
            continue
    return sorted(out)


def adopt(b: _backend.Backend, dir_: Path) -> list[str]:
    """Take the Parquet files that carry no note as tables: each gets a note naming its columns. Returns those taken."""
    home = _home(dir_)
    taken: list[str] = []
    try:
        names = sorted(p for p in home.iterdir() if p.suffix == ".parquet")
    except OSError as e:
        raise StoreError(f"cannot read {home}: {e}") from e
    known = [r.lower() for r in region_names(_noted(b, dir_))]
    for path in names:
        if b.read_note(path) is not None:
            continue
        # The name of the file as a name formulas can write.
        name = "".join(c if is_alphanumeric(c) or c == "_" else "_" for c in path.stem)
        if not name or "0" <= name[0] <= "9":
            name = "T" + name
        if name.lower() in known or any(ascii_eq(t, name) for t in taken):
            raise StoreError(f"{path} would be the table {debug(name)}, which there is already")
        frame = _store.read_parquet(b, path)
        types = b.types(path)
        columns: list[object] = []
        for c in frame.iter_columns():
            o: Note = {"name": c.name, "dtype": dtype_name(c)}
            t = next((t for n, t in types if n == c.name), None)
            if t is not None:
                o["polars"] = t
            columns.append(o)
        note: Note = {"version": 2, "region": name, "kind": "table", "columns": columns, "plans": []}
        # Under the name of its table (the file as it was stays if that is another).
        to = home / f"{name}.parquet"
        b.write_parquet(path, frame, dumps(note))
        if to != path:
            try:
                path.rename(to)
            except OSError as e:
                raise StoreError(f"cannot name {path} anew: {e}") from e
        taken.append(name)
    return taken


def sample(frame: pl.DataFrame) -> list[int]:
    """A few rows that show what the columns hold: the first ones, and for each column its first row with a value."""
    rows = list(range(min(frame.height, 3)))
    for c in frame.iter_columns():
        # (A value has a text, and only a value: its first row is the first that is not null.)
        present = c.is_not_null().arg_true()
        if len(present):
            rows.append(int(present[0]))
    return sorted(set(rows))


def cell_values(data: pl.Series) -> list[tuple[int, float, str | None]]:
    """`apply::cell_values(data, false)`: the values as cells hold them (kind, number, text)."""
    try:
        values = puts(data, date1904=False)
    except RegionError as e:
        raise err(e) from e
    out: list[tuple[int, float, str | None]] = []
    for p in values:
        if p.kind in ("number", "moment"):
            out.append((KIND_NUMBER, p.num, None))
        elif p.kind == "bool":
            out.append((KIND_BOOL, 1.0 if p.flag else 0.0, None))
        elif p.kind == "text":
            out.append((KIND_TEXT, 0.0, p.text))
        else:
            out.append((KIND_BLANK, 0.0, None))
    return out


_BLANK_CELL: tuple[int, float, str | None] = (KIND_BLANK, 0.0, None)


def _push(book: Book, s: int, r: int, c: int, value: tuple[int, float, str | None], formula: str | None = None) -> None:  # noqa: PLR0913, PLR0917 - the place and value of a cell
    kind, num, txt = value
    book.cells.push(s, r, c, kind, num, txt, formula, 0)


def _mapper(b: _backend.Backend, book: Book, regions: list[Region]) -> _plans.Mapper:
    context = _plans.Context.new(book, regions)
    mapper = _plans.Mapper.new(book, regions, context, b.executor())
    mapper.mixed = True
    mapper.guarded = True
    return mapper


@functools.lru_cache(maxsize=65536)
def _written_name(name: str) -> str:
    """`regions::written_name`, kept: a formula of single values asks it of every value."""
    return _written_name_of(name)


#: Frames of single values made wide, by the frame they were made of (`_wide`).
WIDE: dict[int, tuple[pl.DataFrame, pl.DataFrame]] = {}


def wide_of(frame: pl.DataFrame) -> pl.DataFrame:
    """`store::wide` of a frame, kept for the next formula of the same frames (Rust makes it anew, cheaply)."""
    kept = WIDE.get(id(frame))
    if kept is not None and kept[0] is frame:
        return kept[1]
    if len(WIDE) > 512:
        WIDE.clear()
    made = _store.wide(frame)
    WIDE[id(frame)] = (frame, made)
    return made


def translated(  # noqa: PLR0913, PLR0917 - as the Rust function
    b: _backend.Backend,
    items: Items,
    all_: bool,  # noqa: FBT001 - as the Rust function
    table: str,
    column: str,
    formula: str,
    row: int | None,
) -> Note:
    """The formula of a column translated on a small workbook laid out in memory: the engine's plan, with its inputs."""
    said_ = formula.lower()

    def named(name: str) -> bool:
        return name.lower() in said_

    book = Book()
    regions: list[Region] = []
    home: int | None = None
    for note, frame in items:
        name = text(note.get("region")) or ""
        own = name == table
        s = len(book.sheets)
        if note.get("kind") == "cells":
            # Single values: a name and its value in each row.
            wide = wide_of(frame)
            read = [c for c in wide.iter_columns() if own or named(_written_name(c.name))]
            if not read and not own:
                continue
            book.sheets.append(SheetInfo(name=f"t{s}"))
            cells: list[NamedCell] = []
            listed: list[tuple[str, tuple[int, float, str | None] | None, str]] = []
            for c in read:
                value = None if c.name == column and own else next(iter(cell_values(c)), None)
                listed.append((c.name, value, dtype_name(c)))
            if own and not any(c.name == column for c in read):
                listed.append((column, None, "Float64"))
            for r, (cell, value, dtype) in enumerate(listed):
                _push(book, s, r, 0, (KIND_TEXT, 0.0, cell))
                _push(book, s, r, 1, value if value is not None else _BLANK_CELL)
                cells.append(NamedCell(name=cell, row=r, col=1, dtype=dtype, formula=None, logic=None))
            if own:
                home = len(regions)
            area = Area(sheet=s, first_row=0, first_col=0, last_row=max(len(cells), 1) - 1, last_col=1)
            regions.append(
                Region(name=name, kind="cells", area=area, has_header=False, header_rows=0, source="detected",
                       cells=tuple(cells))
            )  # fmt: skip
            continue
        # What the formula can read: columns of its own table, and of the tables it names.
        read = [
            c for c in frame.iter_columns() if (not own or c.name != column) and named(c.name) and (own or named(name))
        ]
        # (A formula of one row is laid out with all rows: the row is where it is.)
        whole = all_ or (own and row is not None)
        if not read and not own:
            continue
        rows = list(range(frame.height)) if whole else sample(frame)
        if own and not rows:
            raise StoreError(f"the table {debug(table)} has no rows")
        book.sheets.append(SheetInfo(name=f"t{s}"))
        columns: list[RegionColumn] = []
        for k, col in enumerate(read):
            _push(book, s, 0, k, (KIND_TEXT, 0.0, col.name))
            for r, v in enumerate(cell_values(col if whole else col.gather(rows))):
                _push(book, s, r + 1, k, v)
            columns.append(RegionColumn(name=col.name, col=k, dtype=dtype_name(col), formula=None, logic=None))
        if own:
            k = len(columns)
            _push(book, s, 0, k, (KIND_TEXT, 0.0, column))
            columns.append(RegionColumn(name=column, col=k, dtype="Float64", formula=None, logic=None))
            home = len(regions)
        area = Area(sheet=s, first_row=0, first_col=0, last_row=max(len(rows), 1), last_col=len(columns) - 1)
        regions.append(
            Region(name=name, kind="table", area=area, has_header=True, header_rows=1, source="excel table",
                   columns=tuple(columns))
        )  # fmt: skip
    if home is None:
        names = [r for r in (text(n.get("region")) for n, _ in items) if r is not None]
        raise StoreError(
            said("no_table", [table], f"no table named {debug(table)}; the tables are {debug_list(names)}")
        )
    sheet = regions[home].area.sheet
    # Names of the own table that read as addresses of cells are those names.
    is_table = regions[home].kind == "table"
    own_names = (
        [c.name for c in regions[home].columns] if is_table else [_written_name(c.name) for c in regions[home].cells]
    )
    formula = names_first(formula, own_names, table=is_table)
    # What still reads a cell by its address would read a cell of the small workbook laid out here.
    at = by_address(formula)
    if at is not None:
        raise StoreError(
            said("by_address", [at], f"reads cells by address ({at}): data has no cells, only columns and named values")
        )
    # A formula of one row of a column: in that row only, as a row that is not as its column is.
    if row is not None:
        sheet_row, last = row + 1, len(regions[home].columns) - 1
        if sheet_row > regions[home].area.last_row:
            raise StoreError(f"{debug(table)} has no row {row + 1}")
        try:
            a1 = unstructured(formula, regions, regions[home], sheet_row, book)
        except RegionError as e:
            raise err(e) from e
        _push(book, sheet, sheet_row, last, _BLANK_CELL, a1)
        cols = list(regions[home].columns)
        cols[last] = cols[last].model_copy(update={"exceptions": (RowException(row=sheet_row, formula=a1),)})
        regions[home] = regions[home].model_copy(update={"columns": tuple(cols)})
        mapper = _mapper(b, book, regions)
        try:
            mapped = mapper.map_row(home, column, sheet_row, False)  # noqa: FBT003 - as the Rust call
        except (ValueError, Unsupported) as e:
            raise StoreError(f"{table}[{column}], row {row + 1}: {formula}: {e}") from e
        return mapper.json(home, mapped)
    _store.set_logic(book, regions, regions[home], column, formula)

    # The formula as the engine reads it: that of the column's first row, or of the cell.
    def formula_at(r: int, col: int) -> str | None:
        cs = book.cells
        return next(
            (cs.formula[i] for i in range(len(cs)) if (cs.sheet[i], cs.row[i], cs.col[i]) == (sheet, r, col)), None
        )

    if regions[home].kind == "cells":
        cells_ = list(regions[home].cells)
        at_cell = next((i for i, x in enumerate(cells_) if x.name == column), None)
        if at_cell is None:  # pragma: no cover - the cell was laid out above
            raise StoreError("the cell is not found again")
        found = cells_[at_cell]
        cells_[at_cell] = found.model_copy(update={"formula": formula_at(found.row, found.col)})
        regions[home] = regions[home].model_copy(update={"cells": tuple(cells_)})
    else:
        cols = list(regions[home].columns)
        last = len(cols) - 1
        cols[last] = cols[last].model_copy(update={"formula": formula_at(1, last)})
        regions[home] = regions[home].model_copy(update={"columns": tuple(cols)})
    mapper = _mapper(b, book, regions)
    try:
        mapped = mapper.map(home, column)
    except (ValueError, Unsupported) as e:
        raise StoreError(f"{table}[{column}] = {formula}: {e}") from e
    return mapper.json(home, mapped)


def seen(items: Items, reads: object) -> str:
    """What a plan that holds values of the data was made from: the columns it reads, and how long every table is."""
    h = Hasher()
    for note, frame in items:
        h.opt_str(text(note.get("region")))
        h.usize(frame.height)
    for read in each(reads):
        first = _first(read, 0)
        read_frame = next((f for n, f in items if n.get("region") == first), None)
        name = text(_first(read, 1)) or ""
        column = read_frame.get_column(name) if read_frame is not None and name in read_frame.columns else None
        h.str_(jtext(read))
        if column is not None:
            hash_data(h, column)
    return f"{h.finish():016x}"


def _first(v: object, k: int) -> object:
    """`v[k]` of an array read: null past its end or of anything else."""
    a = arr(v)
    return a[k] if a is not None and k < len(a) else None


def backend_spec(files: Files, spec: object) -> str:
    """How a table is made, as the backends take it: its steps, each join by a relation written as the join it is."""
    out = _query.normalized(cast("JsonValue", spec))
    steps = _measures.resolved(files, _relations.joins_resolved(files, steps_of(spec)))
    out["steps"] = steps
    return dumps(out)


def sources_of(spec: object) -> list[str]:
    """The tables a table is made from, as its note says (none: it is a table of data)."""
    return _query.sources(steps_of(spec))


def seen_sources(items: Items, spec: object) -> str:
    """What a table made from others was made from: how it is made, and those tables as they are."""
    h = Hasher()
    h.str_(jtext(spec))
    for name in sources_of(spec):
        for note, frame in items:
            if note.get("region") != name:
                continue
            h.str_(name)
            h.usize(frame.height)
            for c in frame.iter_columns():
                h.str_(c.name)
                hash_data(h, c)
    return f"{h.finish():016x}"


def source_files(files: Files, spec: object) -> list[tuple[str, Path]]:
    """The files of the tables a table is made from."""
    return [(name, files[table_at(files, name)][0]) for name in sources_of(spec)]


def derive(b: _backend.Backend, dir_: Path, name: str, spec: object) -> _plans.Recalculation:
    """Make the table `name` from other tables, or change how it is made (see the module of Rust for `spec`)."""
    files = noted_files(b, dir_)
    # A join by a relation keeps its name and says the table and columns it is now.
    spec = clone(spec)
    s = obj(spec)
    if s is not None and arr(s.get("steps")) is not None:
        s["steps"] = _relations.joins_resolved(files, steps_of(spec))
    sources = sources_of(spec)
    if text(key(spec, "source")) is None and arr(key(spec, "steps")) is None:
        raise StoreError(
            "a table made from another needs `source`: the table it is made from (or `steps`, the first a source)"
        )
    _query.valid(steps_of(spec))
    for src in sources:
        if files[table_at(files, src)][1].get("kind") == "cells":
            raise StoreError(
                said("derive_cells", [src], f"{debug(src)} holds single values, no rows: a table is made from a table")
            )
    # No circle: none of the tables it is made from is made from it.
    todo, met = list(sources), set[str]()
    while todo:
        t = todo.pop()
        if t == name:
            raise StoreError(f"{debug(name)} would be made from itself")
        if t not in met:
            met.add(t)
            todo.extend(sources_of(files[table_at(files, t)][1].get("derived")))
    found = next(((p, n) for p, n in files if n.get("region") == name), None)
    if found is not None and obj(found[1].get("derived")) is None:
        raise StoreError(f"{debug(name)} is a table of data: a table made from others has a name of its own")
    note: Note
    if found is not None:
        path, note = found[0], clone_note(found[1])
    else:
        free_name(b, dir_, name)
        fresh: Note = {"version": 2, "region": name, "kind": "derived", "columns": [], "plans": []}
        path, note = file(dir_, name), fresh
    note["derived"] = clone(spec)
    note["seen"] = seen_sources(read_all(b, files), spec)
    swap_remove(note, "failed")
    b.derive(backend_spec(files, spec), source_files(files, spec), path, dumps(note))
    measure_formats(b, dir_, name)
    return settle(b, dir_)


def clone(v: object) -> object:
    """A deep copy of a JSON value."""
    return loads(jtext(v))


def clone_note(n: Note) -> Note:
    copied = obj(clone(n))
    return copied if copied is not None else {}


def measure_formats(b: _backend.Backend, dir_: Path, name: str) -> None:
    """A value of a group that is a measure has the number format of the measure, where the column has none yet."""
    files = noted_files(b, dir_)
    k = next((k for k, (_, n) in enumerate(files) if n.get("region") == name), None)
    if k is None:
        return
    steps = steps_of(files[k][1].get("derived"))
    source = (text(key(steps[0], "table")) if steps else None) or ""
    measures = next((n.get("measures") for _, n in files if n.get("region") == source), None)
    changed = False
    for s in steps:
        if key(s, "op") != "group":
            continue
        for v in list(each(key(s, "values"))):
            m = text(key(v, "measure"))
            if m is None:
                continue
            fmt = next((text(key(x, "format")) for x in each(measures) if key(x, "name") == m), None)
            if fmt is None:
                continue
            column = either(key(v, "name"), m)
            entry = next(
                (
                    c
                    for c in objects(slot(files[k][1], "columns"))
                    if c.get("name") == column and c.get("format") is None
                ),
                None,
            )
            if entry is not None:
                entry["format"] = fmt
                changed = True
    if changed:
        _store.write_parquet(b, files[k][0], _store.read_parquet(b, files[k][0]), files[k][1])


def made_from(files: Files, table: str, column: str | None) -> list[str]:
    """The tables made from `table` (from its `column`, if one is named)."""

    def names(v: object) -> list[str]:
        out: list[str] = []
        for x in each(v):
            n = either(x, key(x, "column"))
            if n is not None:
                out.append(n)
        return out

    def uses(n: Note) -> bool:
        spec = n.get("derived")
        if column is None:
            return True
        if arr(key(spec, "steps")) is not None:
            return _query.names_column(steps_of(spec), table, column)
        own = key(spec, "source") == table
        join = key(spec, "join")
        on = any(
            (own and _first(pair, 0) == column) or (key(join, "table") == table and _first(pair, 1) == column)
            for pair in each(key(join, "on"))
        )
        return on or (own and (column in names(key(spec, "group")) or column in names(key(spec, "values"))))

    return [
        r
        for _, n in files
        if table in sources_of(n.get("derived")) and uses(n)
        for r in [text(n.get("region"))]
        if r is not None
    ]


def not_derived(note: Note, table: str, column: str | None) -> None:
    """Refuse a change of what a table made from others is made of."""
    if obj(note.get("derived")) is None:
        return
    from_ = next(iter(_query.sources(steps_of(note.get("derived")))), "")

    def made(c: str) -> bool:
        return any(key(e, "name") == c and is_true(key(e, "derived")) for e in each(note.get("columns")))

    if column is not None and not made(column):
        return
    if column is not None:
        raise StoreError(
            f"{table}[{column}] is what {debug(table)} is made of (from {debug(from_)}): change how the table is made"
        )
    raise StoreError(
        f"{debug(table)} is made from {debug(from_)}: it has the columns that gives, and calculated columns of its own"
    )


def planned(b: _backend.Backend, items: Items, table: str, column: str, written: str) -> tuple[Note, object]:
    """The entry of a calculated column in the note of its table, and its plan."""
    # A measure named in it is its formula over the whole columns.
    note = next((n for n, _ in items if n.get("region") == table), None)
    formula = _measures.in_formula(note, table, written)
    new = translated(b, items, False, table, column, formula, None)  # noqa: FBT003
    if is_true(new.get("baked")):
        new = translated(b, items, True, table, column, formula, None)  # noqa: FBT003
        # A plan that holds values of the data is made anew when what it read changes.
        reads = arr(new.get("reads"))
        if (reads is None or not reads) and names(formula):
            listed = ", ".join(n for _, n in names(formula))
            raise StoreError(f"the plan would hold the values of {listed} as they are now")
        new["seen"] = seen(items, new.get("reads"))
    # The formula as written is the formula of the column: there is no other form of it.
    plan = new.get("plan")
    new["plan"] = None
    new["name"] = column
    new["formula"] = written
    if written != formula:
        new["logic"] = written.strip().lstrip("=").strip()
    return new, plan


def read_all(b: _backend.Backend, files: Files) -> Items:
    """The notes with the frames of their files."""
    return [(n, _store.read_parquet(b, p)) for p, n in files]


def noted(note: Note, entry: Note, plan: object | None, *, with_plan: bool) -> None:
    """Put the entry of a column into the note, with its plan (`with_plan`); plans no column uses leave the note."""
    column = entry.get("name")
    plans = list(each(note.get("plans")))
    if with_plan:
        plans.append(plan)
        entry["plan"] = len(plans) - 1
    columns = list(each(note.get("columns")))
    at = next((k for k, c in enumerate(columns) if key(c, "name") == column and obj(c) is not None), None)
    if at is not None:
        # How its numbers are shown stays the column's.
        old = key(columns[at], "format")
        if entry.get("format") is None and old is not None:
            entry["format"] = old
        columns[at] = entry
    else:
        columns.append(entry)
    # The numbers of the plans in use, in the order of their first use.
    kept: list[object] = []
    number: dict[int, int] = {}

    def renumber(o: object) -> None:
        d = obj(o)
        n = u64(key(d, "plan"))
        if d is None or n is None:
            return
        if n not in number:
            kept.append(plans[n])
            number[n] = len(kept) - 1
        d["plan"] = number[n]

    for c in columns:
        renumber(c)
        d = obj(c)
        if d is None:
            continue
        for k in ("exceptions", "each"):
            for x in each(slot(d, k)):
                renumber(x)
        # (Indexing made the keys; a column without them has none.)
        for k in [k for k, v in d.items() if v is None]:
            del d[k]
    note["columns"] = columns
    note["plans"] = kept


def recalculate(b: _backend.Backend, dir_: Path) -> _plans.Recalculation:
    """Calculate all that is calculated in the directory, making plans that hold values of the data anew."""
    return recalculating(b, dir_, derived_only=False)


def rederive(b: _backend.Backend, dir_: Path) -> _plans.Recalculation:
    """Beside a workbook: the tables made from others made anew where what they are made from changed."""
    return recalculating(b, dir_, derived_only=True)


def recalculating(b: _backend.Backend, dir_: Path, *, derived_only: bool) -> _plans.Recalculation:
    """`recalculate` and `rederive`."""
    files = noted_files(b, dir_)
    if derived_only and not any(obj(n.get("derived")) is not None for _, n in files):
        return _plans.Recalculation()

    def ours(n: Note) -> bool:
        return not derived_only or obj(n.get("derived")) is not None

    rounds = 0
    while True:
        report = recalculation(_store.recalculate_files_where(b, loose(files), lambda n: ours(obj(n) or {})))
        items = read_all(b, files)
        changed = False
        mine = [k for k in range(len(files)) if ours(files[k][1])]
        for k in mine:
            table = text(files[k][1].get("region")) or ""
            baked = [c for c in each(files[k][1].get("columns")) if is_true(key(c, "baked"))]
            for c in baked:
                if key(c, "seen") == seen(items, key(c, "reads")):
                    continue
                column, formula = text(key(c, "name")), either(key(c, "logic"), key(c, "formula"))
                if column is None or formula is None:
                    continue
                entry, plan = planned(b, items, table, column, formula)
                noted(files[k][1], as_before(entry, c), plan, with_plan=True)
                changed = True
            # What a calculated column holds says of what type it is.
            typed = False
            frame = items[k][1]
            for c in objects(slot(files[k][1], "columns")):
                n = text(c.get("name"))
                dtype = dtype_name(frame.get_column(n)) if n is not None and n in frame.columns else None
                calculated = isinstance(c.get("formula"), str) and c.get("shown") is None
                if calculated and dtype is not None and c.get("dtype") != dtype:
                    c["dtype"] = dtype
                    typed = True
            if typed:
                _store.write_parquet(b, files[k][0], items[k][1], files[k][1])
        if changed:
            for (path, note), (_, frame) in zip(files, items, strict=True):
                if ours(note):
                    _store.write_parquet(b, path, frame, note)
        # The tables made from others, where what they are made from is another now.
        moved = False
        for k in range(len(files)):
            spec = clone(files[k][1].get("derived"))
            if obj(spec) is None:
                continue
            now = seen_sources(items, spec)
            if files[k][1].get("seen") == now:
                continue
            files[k][1]["seen"] = now
            swap_remove(files[k][1], "failed")
            try:
                sources = source_files(files, spec)
                _, made = b.derive(backend_spec(files, spec), sources, files[k][0], dumps(files[k][1]))
                files[k] = (files[k][0], note_json(made))
            except StoreError as why:
                # It keeps the rows it has and says why; the rest is calculated on.
                files[k][1]["failed"] = str(why)
                _store.write_parquet(b, files[k][0], items[k][1], files[k][1])
            moved = True
        # The columns written as expressions of the backend, on the files as they are now.
        for k, (path, note) in enumerate(files):
            if not ours(note):
                continue
            written: list[tuple[str, str]] = []
            for c in each(note.get("columns")):
                n, e = text(key(c, "name")), text(key(c, "expr"))
                if n is not None and e is not None:
                    written.append((n, e))
            if written:
                other, now_note = b.expressions(path, written, dumps(note))
                files[k] = (path, note_json(now_note))
                moved |= other
        if not changed and not moved:
            _store.note_held(dir_, report, loose(files), derived_only=derived_only)
            return report
        rounds += 1
        if rounds > 20:
            raise StoreError("the calculation does not come to rest: columns read each other in a circle")


def recalculation(o: object) -> _plans.Recalculation:
    """A report of the store's functions, which give it untyped."""
    if not isinstance(o, _plans.Recalculation):  # pragma: no cover - they give one
        raise StoreError("no report of a recalculation")
    return o


def note_json(raw: str) -> Note:
    try:
        n = obj(loads(raw))
    except ValueError as e:
        raise StoreError(f"the note is not JSON: {e}") from e
    if n is None:  # pragma: no cover - the backends give back the note they were given
        raise StoreError("the note is not JSON: no object")
    return n


def _null_column(frame: pl.DataFrame, column: str) -> pl.DataFrame:
    """The frame with a column of nulls, if it has none of that name."""
    if column in frame.columns:
        return frame
    return frame.hstack([pl.Series(column, [None] * frame.height, dtype=pl.Null)])


def set_formula(b: _backend.Backend, dir_: Path, table: str, column: str, formula: str | None) -> _plans.Recalculation:
    """Give `column` of `table` a formula, or make it data again (`None`). All that is calculated is calculated anew."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    not_derived(files[at][1], table, column)
    frame = _store.read_parquet(b, files[at][0])
    f = None if formula is None else formula.strip().lstrip("=").strip()
    if f is not None and (f.startswith(("pl.", "(pl."))):
        # An expression of Polars: kept as written, worked out by the backend.
        kept = clone_note(files[at][1])
        noted(files[at][1], {"name": column, "dtype": "Null", "expr": f}, None, with_plan=False)
        frame = _null_column(frame, column)
        _store.write_parquet(b, files[at][0], frame, files[at][1])
        try:
            return settle(b, dir_)
        except StoreError:
            # What cannot be worked out leaves the table as it was.
            try:
                now = _store.read_parquet(b, files[at][0])
                if not any(key(c, "name") == column for c in each(kept.get("columns"))):
                    now = now.drop(column, strict=False)
                _store.write_parquet(b, files[at][0], now, kept)
            except StoreError:  # pragma: no cover - the file was just written
                pass
            raise
    if f is not None:
        entry, plan = planned(b, read_all(b, files), table, column, f)
        noted(files[at][1], entry, plan, with_plan=True)
        frame = _null_column(frame, column)
    else:
        if column not in frame.columns:
            raise StoreError(no_column(table, column))
        noted(files[at][1], {"name": column, "dtype": dtype_name(frame.get_column(column))}, None, with_plan=False)
    _store.write_parquet(b, files[at][0], frame, files[at][1])
    return settle(b, dir_)


def no_column(table: str, column: str) -> str:
    """The refusal for a column a table does not have."""
    return said("no_column", [table, column], f"{debug(table)} has no column {debug(column)}")


def _parsed(formula: str) -> Expr | None:
    try:
        return parse(formula)
    except FormulaError:
        return None


def names_first(formula: str, own: list[str], *, table: bool) -> str:
    """A formula with the names that read as addresses of cells (`c2`) written as the columns or values they name."""
    e = _parsed(formula.strip().lstrip("="))
    if e is None:
        return formula
    hit = False

    def one(x: Expr) -> Expr | None:
        nonlocal hit
        if isinstance(x, Ref) and x.prefix is None and x.ref_kind is RefKind.CELL:
            n = next((n for n in own if ascii_eq(n, x.text)), None)
            if n is not None:
                hit = True
                return Structured(table=None, spec=f"[@{n}]") if table else Name(prefix=None, text=n)
        return None

    out = rebuilt(e, one)
    return to_text(out) if hit else formula


def by_address(formula: str) -> str | None:
    """The first reference of a formula to cells by their address (`B3`, `Rates!B1`), if it has one."""
    e = _parsed(formula.strip().lstrip("="))
    if e is None:
        return None
    for x in walk(e):
        if isinstance(x, Ref):
            return f"{x.prefix or ''}{x.text}"
    return None


def _bare(x: Expr) -> TypeGuard[Name | Ref]:
    """A name, or a reference that reads as the address of a cell (see `names_first`)."""
    return (isinstance(x, Name) and x.prefix is None) or (
        isinstance(x, Ref) and x.prefix is None and x.ref_kind is RefKind.CELL
    )


def names(formula: str) -> list[tuple[str | None, str]]:
    """The columns and single values a formula names: (table if it is said, name)."""
    out: list[tuple[str | None, str]] = []
    e = _parsed(formula.strip().lstrip("="))
    if e is None:
        return out

    def bare(s: str) -> str:
        return s.strip().lstrip("[").rstrip("]").lstrip("@")

    for x in walk(e):
        if _bare(x):
            out.append((None, x.text))
        elif isinstance(x, Structured):
            spec = x.spec
            inner = spec[1:-1] if spec.startswith("[") and spec.endswith("]") and len(spec) >= 2 else spec
            out.extend((x.table, bare(p)) for p in inner.split("]:[") if p.strip())
    return out


def renamed(formula: str, home: str, table: str, old: str, new: str) -> str | None:
    """A formula of `home` with the column `old` of `table` written as `new`; None if it does not name it."""
    e = _parsed(formula)
    if e is None:
        return None
    hit = False

    def same_(a: str) -> bool:
        return ascii_eq(a, old)

    def one(x: Expr) -> Expr | None:
        nonlocal hit
        if _bare(x) and home == table and same_(x.text):
            hit = True
            return Name(prefix=None, text=new)
        if isinstance(x, Structured) and (home == table if x.table is None else ascii_eq(x.table, table)):
            # Each name between brackets, with or without the @ of the own row.
            to: list[str] = []
            rest = x.spec
            while True:
                start = next((k for k, ch in enumerate(rest) if ch not in "[@:] "), None)
                if start is None:
                    break
                close = rest.find("]", start)
                end = len(rest) if close < 0 else close
                to.append(rest[:start])
                if same_(rest[start:end].strip()):
                    hit = True
                    to.append(new)
                else:
                    to.append(rest[start:end])
                rest = rest[end:]
            to.append(rest)
            return Structured(table=x.table, spec="".join(to))
        return None

    out = rebuilt(e, one)
    return to_text(out) if hit else None


def readers(files: Files, table: str, column: str | None) -> list[tuple[str, str]]:
    """The calculated columns that name `column` of `table`: (table, column)."""
    out: list[tuple[str, str]] = []
    for _, note in files:
        home = text(note.get("region")) or ""
        for c in each(note.get("columns")):
            name, e = text(key(c, "name")), text(key(c, "expr"))
            # An expression of Polars names the columns of its own table, in quotes.
            if name is not None and e is not None and column is not None:
                if home == table and name != column and (f'"{column}"' in e or f"'{column}'" in e):
                    out.append((home, name))
                continue
            formula = text(key(c, "formula"))
            if name is None or formula is None:
                continue
            if column is not None:
                reads = any(
                    ascii_eq(n, column) and (home == table if t is None else ascii_eq(t, table))
                    for t, n in names(formula)
                )
            else:
                reads = any(t is not None and ascii_eq(t, table) for t, _ in names(formula))
            if reads and not (home == table and column == name):
                out.append((home, name))
    return out


def table_at(files: Files, table: str) -> int:
    """Where the table `table` is among the files."""
    k = next((k for k, (_, n) in enumerate(files) if n.get("region") == table), None)
    if k is None:
        raise StoreError(
            said(
                "no_table", [table], f"no table named {debug(table)}; the tables are {debug_list(region_names(files))}"
            )
        )
    return k


def add_column(b: _backend.Backend, dir_: Path, table: str, column: str, dtype: str) -> None:
    """A new column of data in a table, empty: `dtype` a kind of the engine, or a type of the backend."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    not_derived(files[at][1], table, None)
    frame = _store.read_parquet(b, files[at][0])
    if not column.strip() or column in frame.columns:
        raise StoreError(f"{debug(table)} has a column {debug(column)} already, or the name is empty")
    # One of the engine's kinds, or a type of the backend held as one of them.
    entry: Note
    try:
        data = empty(dtype, frame.height)
        entry = {"name": column, "dtype": dtype}
    except StoreError:
        kind = b.kind_of(dtype)
        data = empty(kind, frame.height)
        entry = {"name": column, "dtype": kind, "polars": dtype}
    frame = frame.hstack([data.rename(column)])
    noted(files[at][1], entry, None, with_plan=False)
    _store.write_parquet(b, files[at][0], frame, files[at][1])


def _entry(note: Note, table: str, column: str) -> dict[str, object]:
    """The entry of a column in the note (the columns indexed mutably), or no_column."""
    found = next((c for c in objects(slot(note, "columns")) if c.get("name") == column), None)
    if found is None:
        raise StoreError(no_column(table, column))
    return found


def _rewrite(b: _backend.Backend, f: tuple[Path, Note]) -> None:
    """The file written anew with its note."""
    _store.write_parquet(b, f[0], _store.read_parquet(b, f[0]), f[1])


def set_format(b: _backend.Backend, dir_: Path, table: str, column: str, fmt: str | None) -> None:
    """How the numbers of a column are shown: a number format as Excel writes it; None as their type says."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    entry = _entry(files[at][1], table, column)
    f = None if fmt is None else fmt.strip()
    if f and f != "General":
        entry["format"] = f
    else:
        swap_remove(entry, "format")
    _rewrite(b, files[at])


def evaluate(b: _backend.Backend, dir_: Path, table: str, formula: str) -> pl.Series:
    """The values a formula of the row gives over the rows of `table`, without keeping it."""
    out = evaluate_all(b, dir_, table, [formula], None)
    return out[0]


def evaluate_all(
    b: _backend.Backend, dir_: Path, table: str, formulas: Sequence[str], own: pl.DataFrame | None
) -> list[pl.Series]:
    """The values of several formulas over the rows of `table`, with one reading of the tables and one calculation."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    items: Items = [
        (n, own if k == at and own is not None else _store.read_parquet(b, p)) for k, (p, n) in enumerate(files)
    ]
    notes = [clone_note(n) for _, n in files]
    labels = [f"__wenn{k}" for k in range(len(formulas))]
    for label, formula in zip(labels, formulas, strict=True):
        entry, plan = planned(b, items, table, label, formula.strip().lstrip("=").strip())
        noted(notes[at], entry, plan, with_plan=True)
    frames = [_store.wide(f) if n.get("kind") == "cells" else f for (_, f), (_, n) in zip(items, files, strict=True)]
    frame = frames[at]
    for label in labels:
        frame = _null_column(frame, label)
    frames[at] = frame
    _plans.recalculate(b.executor(), notes, frames)
    frame = frames[at]
    out: list[pl.Series] = []
    for label, formula in zip(labels, formulas, strict=True):
        if label not in frame.columns:  # pragma: no cover - the column was added above
            raise StoreError(f"the formula {formula} gives no values")
        out.append(frame.get_column(label))
    return out


#: What a column says beside its data, set in its note (`null` takes one away).
COLUMN_PROPS: tuple[str, ...] = ("about", "align", "wrap", "check", "rules")

#: What a table says beside its data.
TABLE_PROPS: tuple[str, ...] = ("about", "style", "row_rules")


def set_column_props(b: _backend.Backend, dir_: Path, table: str, column: str, props: object) -> None:
    """Set what a column says beside its data (`COLUMN_PROPS`); a key with null goes."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    given = obj(props)
    if given is None:
        raise StoreError('the properties of a column are an object: {"about": "…"}')
    bad = next((k for k in given if k not in COLUMN_PROPS), None)
    if bad is not None:
        raise StoreError(f"{debug(bad)} is nothing a column says; there are {', '.join(COLUMN_PROPS)}")
    check_props(given)
    entry = _entry(files[at][1], table, column)
    for k, v in given.items():
        if v is None:
            swap_remove(entry, k)
        else:
            entry[k] = v
    _rewrite(b, files[at])


def set_table_props(b: _backend.Backend, dir_: Path, table: str, props: object) -> None:
    """Set what a table says beside its data (`TABLE_PROPS`); a key with null goes."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    given = obj(props)
    if given is None:
        raise StoreError('the properties of a table are an object: {"about": "…"}')
    bad = next((k for k in given if k not in TABLE_PROPS), None)
    if bad is not None:
        raise StoreError(f"{debug(bad)} is nothing a table says; there are {', '.join(TABLE_PROPS)}")
    if "row_rules" in given:
        _marks.valid_rows(given["row_rules"])
    for k, v in given.items():
        if v is None:
            swap_remove(files[at][1], k)
        else:
            files[at][1][k] = v
    _rewrite(b, files[at])


def check_props(given: dict[str, object]) -> None:
    """Whether the properties given are written as they must be."""
    a = given.get("align")
    if a is not None and a not in ("left", "center", "right"):
        raise StoreError(f"align is left, center or right, not {jtext(a)}")
    w = given.get("wrap")
    if w is not None and not isinstance(w, bool):
        raise StoreError(f"wrap is true or false, not {jtext(w)}")
    about = given.get("about")
    if about is not None and not isinstance(about, str):
        raise StoreError(f"about is a text, not {jtext(about)}")
    if "check" in given:
        _checks.valid(given["check"])
    if "rules" in given:
        _marks.valid(given["rules"])


def set_type(b: _backend.Backend, dir_: Path, table: str, column: str, dtype: str) -> _plans.Recalculation:
    """Give a column of data another type: its values are cast. All that is calculated is calculated anew."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    made = any(key(c, "name") == column and is_true(key(c, "derived")) for c in each(files[at][1].get("columns")))
    if made:
        # A column a table is made of: the type is given each time it is made.
        entry = _entry(files[at][1], table, column)
        entry["cast"] = dtype
        swap_remove(files[at][1], "seen")
        _rewrite(b, files[at])
        return settle(b, dir_)
    entry = _entry(files[at][1], table, column)
    if isinstance(entry.get("expr"), str):
        raise StoreError(
            f"{table}[{column}] is a Polars expression: its type is what the expression gives (a cast in it gives "
            "another)"
        )
    if isinstance(entry.get("formula"), str):
        # A formula gives a number; whether that is a date, a time or a plain number is said here.
        if dtype not in ("Date", "Datetime", "Time", "Duration", "Float64", "Int64"):
            raise StoreError(
                f"{table}[{column}] is calculated by a formula, which gives a number: it can be shown as Date, "
                "Datetime, Time, Duration or as the number it is (Float64)"
            )
        entry["dtype"] = dtype
        entry["shown"] = dtype
        _rewrite(b, files[at])
        return recalculate(b, dir_)
    try:
        empty(dtype, 0)
        kind = dtype
    except StoreError:
        kind = b.kind_of(dtype)
    entry["dtype"] = kind
    if kind == dtype:
        swap_remove(entry, "polars")
    else:
        entry["polars"] = dtype
    b.retype(files[at][0], column, dtype, dumps(files[at][1]))
    return settle(b, dir_)


def misfits(b: _backend.Backend, dir_: Path, table: str, column: str, dtype: str) -> tuple[int, list[tuple[int, str]]]:
    """How many values of a column are no value of `dtype`, and the first ten of them (row, value as text)."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    frame = _store.read_parquet(b, files[at][0])
    if column not in frame.columns:
        raise StoreError(no_column(table, column))
    data = frame.get_column(column)
    rows = b.misfits(files[at][0], column, dtype, data)
    return len(rows), [(k, _text_at(data, k) or "") for k in rows[:10]]


def set_type_emptying(b: _backend.Backend, dir_: Path, table: str, column: str, dtype: str) -> _plans.Recalculation:
    """Change the type of a column even where values are no values of it: those become empty first."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    frame = _store.read_parquet(b, files[at][0])
    if column not in frame.columns:
        raise StoreError(f"{debug(table)} has no column {debug(column)}")
    rows = b.misfits(files[at][0], column, dtype, frame.get_column(column))
    if rows:
        sets: list[object] = [{"row": k, "column": column, "value": None} for k in rows]
        _store.patch(b, dir_, table, {"set": sets})
    return set_type(b, dir_, table, column, dtype)


def _strings(v: object) -> list[str]:
    return [s for s in (text(x) for x in each(v)) if s is not None]


def reshape(b: _backend.Backend, dir_: Path, table: str, spec: object) -> _plans.Recalculation:
    """Build a table of data anew from itself (»Umformen«), as `crates/xl-polars/src/reshape.rs` says."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    not_derived(files[at][1], table, None)
    op = text(key(spec, "op")) or ""

    def one(k: str) -> list[str]:
        s = text(key(spec, k))
        return [s] if s is not None else []

    columns = [n for n in (text(key(c, "name")) for c in each(files[at][1].get("columns"))) if n is not None]
    # The columns it takes away or turns into others, and whether the rows change.
    if op in ("unnest", "explode"):
        touched, rows_change = one("column"), op == "explode"
    elif op == "split":
        touched, rows_change = one("column"), False
    elif op == "nest":
        touched, rows_change = _strings(key(spec, "columns")), False
    elif op == "implode":
        by = _strings(key(spec, "by"))
        touched, rows_change = [c for c in columns if c not in by], True
    elif op == "unpivot":
        touched, rows_change = _strings(key(spec, "on")), True
    elif op == "pivot":
        touched, rows_change = one("on") + one("values"), True
    else:
        raise StoreError(
            f"{debug(op)} is no way to build a table anew; there are unnest, nest, explode, implode, split, unpivot, "
            "pivot"
        )
    for c in touched:
        entry = next((e for e in each(files[at][1].get("columns")) if key(e, "name") == c), None)
        if entry is None:
            raise StoreError(no_column(table, c))
        if any(isinstance(key(entry, k), str) for k in ("formula", "expr", "logic")):
            raise StoreError(f"{table}[{c}] is calculated: turn it into values first (»In Daten umwandeln«)")
        read_by = readers(files, table, c)
        if read_by:
            listed = ", ".join(f"{t}[{x}]" for t, x in read_by)
            raise StoreError(f"{table}[{c}] is read by {listed}: change those formulas first")
        made = made_from(files, table, c)
        if made:
            raise StoreError(f"{table}[{c}] is what {', '.join(made)} is made from: change that first")
    if rows_change:
        own = [
            n
            for e in each(files[at][1].get("columns"))
            if each(key(e, "exceptions"))
            for n in [text(key(e, "name"))]
            if n is not None
        ]
        if own:
            raise StoreError(
                f"rows of {', '.join(own)} keep a value or formula of their own, which would not know their row "
                "afterwards: make them as their column is first"
            )
    path = files[at][0]
    b.reshape(path, jtext(spec), dumps(files[at][1]))
    # The note as the columns are now: those that stay keep their entry.
    frame = _store.read_parquet(b, path)
    types = dict(b.types(path))
    old = list(each(files[at][1].get("columns")))
    entries: list[object] = []
    for s in frame.iter_columns():
        kept = next((e for e in old if key(e, "name") == s.name and s.name not in touched), None)
        if kept is not None:
            entries.append(kept)
            continue
        fresh: Note = {"name": s.name, "dtype": dtype_name(s)}
        if s.name in types:
            fresh["polars"] = types[s.name]
        entries.append(fresh)
    files[at][1]["columns"] = entries
    _store.write_parquet(b, path, frame, files[at][1])
    return settle(b, dir_)


def drop_column(b: _backend.Backend, dir_: Path, table: str, column: str) -> None:
    """Take a column out of a table. Not while a formula names it."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    not_derived(files[at][1], table, column)
    read_by = readers(files, table, column)
    if read_by:
        listed = ", ".join(f"{t}[{c}]" for t, c in read_by)
        raise StoreError(f"{table}[{column}] is read by {listed}: change those formulas first")
    made = made_from(files, table, column)
    if made:
        raise StoreError(f"{table}[{column}] is what {', '.join(made)} is made from: change that first")
    frame = _store.read_parquet(b, files[at][0])
    if column not in frame.columns:
        raise StoreError(no_column(table, column))
    frame = frame.drop(column)
    if not frame.columns:
        raise StoreError(f"{debug(column)} is the last column of {debug(table)}: a table keeps at least one")
    files[at][1]["columns"] = [c for c in each(files[at][1].get("columns")) if key(c, "name") != column]
    _store.write_parquet(b, files[at][0], frame, files[at][1])


def rename_column(b: _backend.Backend, dir_: Path, table: str, column: str, to: str) -> _plans.Recalculation:
    """Give a column another name. The formulas that name it are written with the new one."""
    # (Keys and relations first: what is made anew by a relation finds it as it is named.)
    _relations.renamed(b, dir_, table, column, column, to)
    return rename_column_only(b, dir_, table, column, to)


def _derive_again(b: _backend.Backend, files: Files, k: int, spec: dict[str, object]) -> None:
    files[k][1]["derived"] = clone(spec)
    files[k][1]["seen"] = None
    _, made = b.derive(backend_spec(files, spec), source_files(files, spec), files[k][0], dumps(files[k][1]))
    files[k] = (files[k][0], note_json(made))


def rename_column_only(b: _backend.Backend, dir_: Path, table: str, column: str, to: str) -> _plans.Recalculation:
    """`rename_column` without the keys and relations."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    not_derived(files[at][1], table, column)
    frame = _store.read_parquet(b, files[at][0])
    if not to.strip() or to in frame.columns:
        raise StoreError(f"{debug(table)} has a column {debug(to)} already, or the name is empty")
    if column not in frame.columns:
        raise StoreError(no_column(table, column))
    frame = frame.rename({column: to})

    def quoted(t: str) -> str:
        return t.replace(f'"{column}"', f'"{to}"').replace(f"'{column}'", f"'{to}'")

    for c in objects(slot(files[at][1], "columns")):
        if c.get("name") == column:
            c["name"] = to
    # Expressions of Polars of this table name it in quotes.
    for c in objects(slot(files[at][1], "columns")):
        e = text(c.get("expr"))
        if e is not None:
            c["expr"] = quoted(e)
    _store.write_parquet(b, files[at][0], frame, files[at][1])
    # The tables made from this one name the column as it is named now, and are made anew.
    passed = [table]
    done: set[str] = set()
    for _ in range(len(files)):
        for k in range(len(files)):
            name = text(files[k][1].get("region")) or ""
            spec = obj(clone(files[k][1].get("derived")))
            if spec is None or name in done or not any(s in passed for s in sources_of(spec)):
                continue
            done.add(name)
            if arr(spec.get("steps")) is not None:
                # Steps: the column is named anew in each that names it; it passes on where no step gathers
                # rows or chooses columns.
                steps = steps_of(spec)
                for t in passed:
                    steps = _query.column_renamed(steps, t, column, to)
                gathers = ("group", "select", "pivot", "unpivot", "implode", "nest", "unnest", "rename")
                if not any(key(s, "op") in gathers for s in steps):
                    passed.append(name)
                spec["steps"] = steps
                _derive_again(b, files, k, spec)
                continue
            own = any(spec.get("source") == t for t in passed)
            other = any(key(spec.get("join"), "table") == t for t in passed)
            group, values = arr(spec.get("group")), arr(spec.get("values"))
            rows = not group and not values
            grouped = any(g == column for g in group or [])
            for pair in each(slot(slot_obj(spec, "join"), "on")):
                p = arr(pair)
                for side, is_ in ((0, own), (1, other)):
                    if is_ and p is not None and side < len(p) and p[side] == column:
                        p[side] = to
            if own:
                for o in objects(slot(spec, "sort")):
                    if o.get("column") == column and (grouped or rows):
                        o["column"] = to
                g = arr(slot(spec, "group"))
                if g is not None:
                    g[:] = [to if x == column else x for x in g]
                for v in objects(slot(spec, "values")):
                    if v.get("column") == column:
                        v["column"] = to
                    e = text(v.get("expr"))
                    if e is not None:
                        v["expr"] = quoted(e)
                f = text(spec.get("filter"))
                if f is not None:
                    spec["filter"] = quoted(f)
            # (A value of a group keeps the name it was given.)
            if (own and (grouped or rows)) or (other and rows):
                passed.append(name)
            _derive_again(b, files, k, spec)
    # The formulas that named it, written anew and translated anew.
    again: list[tuple[int, str, str]] = []
    for k, (_, note) in enumerate(files):
        home = text(note.get("region")) or ""
        for written in each(note.get("columns")):
            named, formula = text(key(written, "name")), text(key(written, "formula"))
            if named is None or formula is None:
                continue
            new: str | None = None
            for t in passed:
                nxt = renamed(new if new is not None else formula, home, t, column, to)
                if nxt is not None:
                    new = nxt
            if new is not None:
                again.append((k, named, new))
    _translate_again(b, files, again)
    return settle(b, dir_)


def _translate_again(b: _backend.Backend, files: Files, again: list[tuple[int, str, str]]) -> None:
    items = read_all(b, files)
    for k, name, formula in again:
        home = text(files[k][1].get("region")) or ""
        entry, plan = planned(b, items, home, name, formula)
        noted_again(files[k][1], entry, plan)
        _store.write_parquet(b, files[k][0], items[k][1], files[k][1])


def move_column(b: _backend.Backend, dir_: Path, table: str, column: str, at: int) -> None:
    """Put a column where the column number `at` of its table is now (past the last: at the end)."""
    files = noted_files(b, dir_)
    k = table_at(files, table)
    changeable(dir_, files[k][1])
    frame = _store.read_parquet(b, files[k][0])
    if column not in frame.columns:
        raise StoreError(no_column(table, column))
    order = [c for c in frame.columns if c != column]
    order.insert(min(at, len(order)), column)
    frame = frame.select(order)
    # The note names the columns in the order of the table.
    entries = list(each(files[k][1].get("columns")))
    entries.sort(key=lambda e: order.index(n) if (n := text(key(e, "name"))) in order else len(order) + 1)
    files[k][1]["columns"] = entries
    # A table made from others keeps the order each time it is made.
    if obj(files[k][1].get("derived")) is not None:
        files[k][1]["order"] = list[object](order)
    _store.write_parquet(b, files[k][0], frame, files[k][1])


def renamed_table(formula: str, old: str, new: str) -> str | None:
    """A formula with the table `old` written as `new`; None if it does not name it."""
    e = _parsed(formula)
    if e is None:
        return None
    hit = False

    def one(x: Expr) -> Expr | None:
        nonlocal hit
        if isinstance(x, Structured) and x.table is not None and ascii_eq(x.table, old):
            hit = True
            return Structured(table=new, spec=x.spec)
        return None

    out = rebuilt(e, one)
    return to_text(out) if hit else None


def rename_table(b: _backend.Backend, dir_: Path, table: str, to: str) -> _plans.Recalculation:
    """Give a table another name: its file has it, and the formulas that name the table are written with it."""
    _relations.renamed(b, dir_, table, None, table, to)
    return rename_table_only(b, dir_, table, to)


def rename_table_only(b: _backend.Backend, dir_: Path, table: str, to: str) -> _plans.Recalculation:
    """`rename_table` without the keys and relations."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    free_name(b, dir_, to)
    old = files[at][0]
    files[at] = (file(dir_, to), files[at][1])
    files[at][1]["region"] = to
    # The tables made from this one name it as it is named now.
    for path, note in files:
        if table not in sources_of(note.get("derived")):
            continue
        # (Made from a table, so an object.)
        derived = obj(note.get("derived")) or {}
        if derived.get("source") == table:
            derived["source"] = to
        join = obj(derived.get("join"))
        if join is not None and join.get("table") == table:
            join["table"] = to
        steps = arr(derived.get("steps"))
        if steps is not None:
            derived["steps"] = _query.table_renamed(steps, table, to)
        _store.write_parquet(b, path, _store.read_parquet(b, path), note)
    _store.write_parquet(b, files[at][0], _store.read_parquet(b, old), files[at][1])
    try:
        old.unlink()
    except OSError as e:
        raise StoreError(f"cannot remove {old}: {e}") from e
    # The formulas of the table and those that name it, translated anew.
    again: list[tuple[int, str, str]] = []
    for k, (_, note) in enumerate(files):
        for c in each(note.get("columns")):
            name, formula = text(key(c, "name")), text(key(c, "formula"))
            if name is None or formula is None:
                continue
            new = renamed_table(formula, table, to)
            if new is not None:
                again.append((k, name, new))
            elif k == at:
                again.append((k, name, formula))
    _translate_again(b, files, again)
    return settle(b, dir_)


def drop_table(b: _backend.Backend, dir_: Path, table: str) -> None:
    """Take a table away. Not while a formula of another table names it."""
    files = noted_files(b, dir_)
    at = table_at(files, table)
    changeable(dir_, files[at][1])
    read_by = [f"{t}[{c}]" for t, c in readers(files, table, None) if t != table]
    if read_by:
        raise StoreError(f"{debug(table)} is read by {', '.join(read_by)}: change those formulas first")
    made = made_from(files, table, None)
    if made:
        raise StoreError(f"{', '.join(made)} is made from {debug(table)}: take that away first")
    try:
        files[at][0].unlink()
    except OSError as e:
        raise StoreError(f"cannot remove {files[at][0]}: {e}") from e


def own_row(b: _backend.Backend, items: Items, home: str, column: str, row: int, logic: str | None) -> Note:  # noqa: PLR0913, PLR0917 - as the Rust function
    """A row that is not as its column is: a formula of its own it keeps, translated for that row; else its value."""
    x: Note = {"row": row}
    # (Not a plan that holds values of the data: it is not made anew when they change.)
    if logic is None:
        return x
    try:
        made = translated(b, items, True, home, column, logic, row)  # noqa: FBT003
    except StoreError:
        return x
    if is_true(made.get("baked")):
        return x
    x["formula"] = logic
    x["plan"] = made.get("plan")
    for k in ("inputs", "first_row", "rows", "bool", "guards"):
        if made.get(k) is not None:
            x[k] = made[k]
    return x


def rows_moved(b: _backend.Backend, dir_: Path, table: str, to: Sequence[int | None]) -> None:
    """The rows of a table are in other places now: a row not as its column is stays so, where it is now."""
    files = noted_files(b, dir_)
    at = table_at(files, table)

    def own(c: object) -> bool:
        return bool(each(key(c, "exceptions")))

    if all(t == k for k, t in enumerate(to)) or not any(own(c) for c in each(files[at][1].get("columns"))):
        return
    items = read_all(b, files)
    columns = list(each(files[at][1].get("columns")))
    for c in columns:
        d = obj(c)
        if d is None or not own(d):
            continue
        name = text(d.get("name")) or ""
        rows: list[object] = []
        for e in each(d.get("exceptions")):
            was = u64(key(e, "row"))
            if was is None or was >= len(to):
                continue
            now = to[was]
            if now is None:
                continue
            rows.append(e if now == was else own_row(b, items, table, name, now, text(key(e, "formula"))))
        if rows:
            d["exceptions"] = rows
        else:
            swap_remove(d, "exceptions")
    files[at][1]["columns"] = columns
    _store.write_parquet(b, files[at][0], items[at][1], files[at][1])


def noted_again(note: Note, entry: Note, plan: object) -> None:
    """The entry of a column translated anew into the note: what the column is besides its plan stays."""
    old = next((c for c in each(note.get("columns")) if key(c, "name") == entry.get("name")), None)
    if old is not None:
        for k in ("exceptions", "cell", "shown"):
            if key(old, k) is not None:
                entry[k] = key(old, k)
        if key(old, "shown") is not None:
            entry["dtype"] = key(old, "dtype")
    noted(note, entry, plan, with_plan=True)


def as_before(entry: Note, old: object) -> Note:
    """The new entry of a column that had one: what the old one says besides its plan stays."""
    if isinstance(key(old, "logic"), str):
        entry["formula"] = key(old, "formula")
    for k, v in (obj(old) or {}).items():
        if k in ("why", "plan", "seen", "inputs", "reads", "baked"):
            continue
        if entry.get(k) is None:
            entry[k] = v
    return entry


def _number(kind: str, v: object) -> float | None:
    if v is None or kind not in ("Float64", "Int64"):
        return None
    return float(cast("float", v))


def same_at(a: pl.Series, b: pl.Series, r: int) -> bool:
    """Whether two columns hold the same in row `r`: numbers but for what two ways of calculating differ by."""
    ka, kb = dtype_name(a), dtype_name(b)
    va, vb = a[r], b[r]
    if ka == kb and va == vb and not (isinstance(va, float) and math.isnan(va)):
        return True
    x, y = _number(ka, va), _number(kb, vb)
    if x is not None and y is not None:
        return x == y or abs(x - y) <= 1e-9 * max(abs(x), abs(y))
    return _text_at(a, r) == _text_at(b, r)


def tried_plans(
    b: _backend.Backend, items: Items, which: Callable[[object], bool]
) -> tuple[list[Note], list[tuple[int, str, str]]]:
    """The entries `which` picks, each with the plan `detach` would give it where that plan gives the frames' values."""
    notes = [clone_note(n) for n, _ in items]
    tried: list[tuple[int, object]] = []
    failed: list[tuple[int, str, str]] = []
    for k in range(len(items)):
        table = text(notes[k].get("region")) or ""
        candidates = [clone(c) for c in each(notes[k].get("columns")) if which(c)]
        for c in candidates:
            name, logic = text(key(c, "name")), either(key(c, "logic"), key(c, "formula"))
            if name is None or logic is None:
                continue
            try:
                entry, plan = planned(b, items, table, name, logic)
            except StoreError as why:
                failed.append((k, name, str(why)))
                continue
            noted(notes[k], as_before(entry, c), plan, with_plan=True)
            tried.append((k, c))
    listed = [(k, text(key(c, "name")) or "") for k, c in tried]
    for k, name, reason in differing(b, items, notes, listed):
        old = next((c for t, c in tried if t == k and key(c, "name") == name), None)
        noted(notes[k], obj(clone(old)) or {}, None, with_plan=False)
        failed.append((k, name, reason))
    return notes, failed


def differing(
    b: _backend.Backend, items: Items, notes: list[Note], listed: list[tuple[int, str]]
) -> list[tuple[int, str, str]]:
    """Which plans `listed` do not give, on the data of `items`, the values the data holds now; for each, why."""
    out: list[tuple[int, str, str]] = []
    if not listed:
        return out
    # Single values are one row with a column per value to the plans.
    try:
        before = [_store.wide(f) if n.get("kind") == "cells" and is_long(f) else f for n, f in items]
    except StoreError:
        return [(k, n, "the data cannot be read as it is") for k, n in listed]

    def trial(ns: list[Note]) -> list[pl.DataFrame]:
        after = list(before)
        _plans.recalculate(b.executor(), ns, after)
        return after

    def holds(k: int, name: str, after: list[pl.DataFrame]) -> str | None:
        if name not in before[k].columns or name not in after[k].columns:
            return "the plan gave no column"
        was, now = before[k].get_column(name), after[k].get_column(name)
        r = next((r for r in range(len(was)) if not same_at(was, now, r)), None)
        if r is None:
            return None
        return (
            f"its translation gives other values than the workbook (row {r + 1}: {_text_at(now, r) or ''}, the "
            f"workbook {_text_at(was, r) or ''})"
        )

    together: list[pl.DataFrame] | None
    try:
        together = trial(notes)
    except StoreError:
        together = None
    for k, name in listed:
        if together is not None:
            verdict = holds(k, name, together)
        else:
            # The note of this table with this plan alone; the others as they were.
            alone = [clone_note(n) for n, _ in items]
            alone[k] = clone_note(notes[k])
            for c in objects(slot(alone[k], "columns")):
                if c.get("name") != name and u64(c.get("plan")) is not None:
                    swap_remove(c, "plan")
            try:
                verdict = holds(k, name, trial(alone))
            except StoreError as why:
                verdict = str(why)
        if verdict is not None:
            out.append((k, name, verdict))
    return out


def lifted(b: _backend.Backend, items: Items) -> list[Note]:
    """Beside a workbook, right after it calculated: what is left to it gets the plan `detach` gives, where it holds."""

    def open_(c: object) -> bool:
        return (
            isinstance(key(c, "formula"), str)
            and isinstance(key(c, "logic"), str)
            and key(c, "plan") is None
            and key(c, "each") is None
            and not each(key(c, "exceptions"))
        )

    return tried_plans(b, items, open_)[0]


def detach(b: _backend.Backend, dir_: Path) -> _plans.Recalculation:
    """Make a store data alone: the workbook leaves, and every formula is translated anew for the data alone."""
    # The values compared with are the workbook's of the data of now.
    if _store.pending(dir_):
        try:
            _store.run(b, dir_)
        except StoreError as why:
            raise StoreError(f"the workbook is not calculated with the data of now, and cannot be: {why}") from why
    files = noted_files(b, dir_)
    items = read_all(b, files)
    # What the sheets say of whole columns of their tables the columns keep as their rules and checks.
    try:
        book: Book | None = _store.workbook_of(dir_)
    except StoreError:
        book = None
    for k in range(len(files)):
        looks: dict[str, tuple[list[object], object]] = {} if book is None else _excel.taken_looks(book, files[k][1])[0]
        # A table made from others is of the data alone already.
        if obj(files[k][1].get("derived")) is not None:
            continue
        home = text(files[k][1].get("region")) or ""
        columns = list(each(files[k][1].get("columns")))
        files[k][1]["plans"] = []
        files[k][1]["version"] = 2
        for drop in ("sheet", "ref", "source"):
            swap_remove(files[k][1], drop)

        def plain(c: object, looks: dict[str, tuple[list[object], object]] = looks, home: str = home) -> Note:
            o: Note = {"name": key(c, "name"), "dtype": key(c, "dtype")}
            for k2 in ("cell", "format", "about", "align", "wrap", "check", "rules"):
                if key(c, k2) is not None:
                    o[k2] = key(c, k2)
            n = text(key(c, "name"))
            if n is not None and n in looks:
                rules, check = looks[n]
                if rules and o.get("rules") is None:
                    o["rules"] = list(rules)
                if check is not None and o.get("check") is None:
                    o["check"] = check
            rows = arr(key(c, "exceptions"))
            if rows is not None:
                # A row with a formula of its own keeps it, translated for the data alone; else its value.
                o["exceptions"] = [
                    own_row(
                        b,
                        items,
                        home,
                        n or "",
                        u64(key(e, "row")) or 0,
                        either(key(e, "logic"), key(e, "formula")),
                    )
                    for e in rows
                ]
            return o

        files[k][1]["columns"] = [plain(c) for c in columns]
        for c in columns:
            if not isinstance(key(c, "formula"), str):
                continue
            name, logic = text(key(c, "name")), either(key(c, "logic"), key(c, "formula"))
            if name is None or logic is None:  # pragma: no cover - a column has a name
                continue
            try:
                entry, plan = planned(b, items, home, name, logic)
            except StoreError as why:
                entry = plain(c)
                entry["formula"] = logic
                entry["why"] = str(why)
                noted(files[k][1], entry, None, with_plan=False)
                continue
            for k2, v in plain(c).items():
                entry[k2] = v
            noted(files[k][1], entry, plan, with_plan=True)
    # A plan takes the place of the workbook's values only where it gives them.
    notes = [n for _, n in files]
    planned_now = [
        (k, n)
        for k in range(len(notes))
        for c in each(notes[k].get("columns"))
        if u64(key(c, "plan")) is not None
        for n in [text(key(c, "name"))]
        if n is not None
    ]
    for k, name, reason in differing(b, items, notes, planned_now):
        c = next((c for c in each(files[k][1].get("columns")) if key(c, "name") == name), None)
        if c is None:  # pragma: no cover - the column was planned above
            continue
        held: Note = {
            "name": key(c, "name"),
            "dtype": key(c, "dtype"),
            "formula": either(key(c, "logic"), key(c, "formula")),
            "why": reason,
        }
        for k2 in ("cell", "exceptions", "format"):
            if key(c, k2) is not None:
                held[k2] = key(c, k2)
        noted(files[k][1], held, None, with_plan=False)
    for k, (path, note) in enumerate(files):
        _store.write_parquet(b, path, items[k][1], note)
    # The files are the document now: they lie in the directory itself.
    for name in ("workbook.xlsx", "model.json", _store.NOTES, ".pending"):
        (dir_ / name).unlink(missing_ok=True)
    return recalculate(b, dir_)


def call(b: _backend.Backend, dir_: Path, op: str, a: object) -> _plans.Recalculation:
    """One of the changes of this module by its name, its arguments as JSON; what was calculated anew."""

    def txt(k: str) -> str:
        v = text(key(a, k))
        if v is None:
            raise StoreError(f"{op} needs `{k}`")
        return v

    nothing = _plans.Recalculation
    if op == "new_table":
        columns = arr(key(a, "columns"))
        if not columns:
            raise StoreError("new_table needs `columns`: a name and a type for each")
        _mkdir(dir_)
        listed: list[tuple[str, str]] = []
        for c in columns:
            n = text(key(c, "name"))
            if n is None:
                raise StoreError("a column needs a `name`")
            listed.append((n, either(key(c, "dtype"), "String") or ""))
        new_table_of(b, dir_, txt("name"), listed)
        return nothing()
    if op == "set_formula":
        return set_formula(b, dir_, txt("table"), txt("column"), text(key(a, "formula")))
    if op == "add_column":
        add_column(b, dir_, txt("table"), txt("column"), either(key(a, "dtype"), "Float64") or "")
        return nothing()
    if op == "set_type" and is_true(key(a, "force")):
        return set_type_emptying(b, dir_, txt("table"), txt("column"), txt("dtype"))
    if op == "set_type":
        return set_type(b, dir_, txt("table"), txt("column"), txt("dtype"))
    if op == "set_format":
        set_format(b, dir_, txt("table"), txt("column"), text(key(a, "format")))
        return nothing()
    if op == "reshape":
        return reshape(b, dir_, txt("table"), key(a, "spec"))
    if op == "set_measure":
        _measures.set_(b, dir_, txt("table"), txt("name"), text(key(a, "formula")), text(key(a, "format")))
        return nothing()
    if op == "set_key":
        _relations.set_key(b, dir_, txt("table"), _strings(key(a, "columns")))
        return nothing()
    if op == "set_relation":
        _relations.set_relation(b, dir_, txt("table"), key(a, "relation"))
        return nothing()
    if op == "drop_relation":
        _relations.drop_relation(b, dir_, txt("table"), txt("name"))
        return nothing()
    if op == "lookup_column":
        return _relations.lookup_column(b, dir_, txt("table"), txt("relation"), txt("column"), text(key(a, "name")))
    if op == "set_column":
        set_column_props(b, dir_, txt("table"), txt("column"), key(a, "set"))
        return nothing()
    if op == "set_table":
        set_table_props(b, dir_, txt("table"), key(a, "set"))
        return nothing()
    if op == "adopt":
        adopt(b, dir_)
        return nothing()
    if op == "rename_column":
        return rename_column(b, dir_, txt("table"), txt("column"), txt("to"))
    if op == "drop_column":
        drop_column(b, dir_, txt("table"), txt("column"))
        return nothing()
    if op == "drop_table":
        drop_table(b, dir_, txt("table"))
        return nothing()
    if op == "move_column":
        table, column = txt("table"), txt("column")
        to = u64(key(a, "at"))
        if to is None:
            raise StoreError("move_column needs `at`: the number of the column it is to be, from 0")
        move_column(b, dir_, table, column, to)
        return nothing()
    if op == "rename_table":
        return rename_table(b, dir_, txt("table"), txt("to"))
    if op == "derive":
        return derive(b, dir_, txt("table"), key(a, "spec"))
    if op == "detach":
        return detach(b, dir_)
    if op == "recalculate":
        return recalculate(b, dir_)
    raise StoreError(
        f"{debug(op)} is no change of tables; there are new_table, set_formula, add_column, set_type, set_format, "
        "rename_column, move_column, drop_column, rename_table, drop_table, derive, adopt, detach, recalculate"
    )


_EMPTY = {  # (no annotation: beartype takes no `pl.DataType` as a hint)
    "Int64": pl.Int64(), "Float64": pl.Float64(), "String": pl.String(), "Boolean": pl.Boolean(), "Date": pl.Date(),
    "Datetime": pl.Datetime("ms"), "Time": pl.Time(), "Duration": pl.Duration("ms"), "Null": pl.Null(),
}  # fmt: skip


def empty(dtype: str, n: int) -> pl.Series:
    """An empty column of a type, of `n` rows."""
    t = _EMPTY.get(dtype)
    if t is None:
        raise StoreError(
            f"a column of the type {debug(dtype)} cannot be made; the types are Int64, Float64, String, Boolean, Date"
        )
    return pl.Series("", [None] * n, dtype=t)


def from_csv(source: str) -> pl.DataFrame:
    """A table from the text of a CSV file: `;`, a tab or `,` between values, the first line naming the columns."""
    source = source.removeprefix("\ufeff")
    lines = source.splitlines()
    if not lines:
        raise StoreError("the file is empty")
    first = lines[0]
    counts = {c: first.count(c) for c in (";", "\t", ",")}
    # (`max_by_key` takes the last of equals.)
    by = max(reversed(counts), key=lambda c: counts[c])
    if counts[by] == 0:
        by = ","
    return from_text(source, by, comma=by == ";", named=True)


def from_pasted(source: str) -> pl.DataFrame:
    """A table from cells copied out of a spreadsheet: lines of values with tabs between."""
    lines = source.splitlines()
    if not lines:
        raise StoreError("nothing was pasted")
    first = lines[0]
    if "\t" not in source and any(c in first for c in (";", ",")):
        return from_csv(source)
    comma = any(
        source[k] == "," and source[k - 1].isascii() and source[k - 1].isdigit() and k + 1 < len(source)
        and source[k + 1].isascii() and source[k + 1].isdigit()
        for k in range(1, len(source))
    )  # fmt: skip

    def number(t: str) -> bool:
        v = (t.replace(".", "").replace(",", ".") if comma else t).strip()
        return _rust_float(v) is not None

    named = all(v.strip() and not number(v) for v in first.split("\t")) and sum(1 for x in lines if x.strip()) > 1
    return from_text(source, "\t", comma=comma, named=named)


def _rust_float(t: str) -> float | None:
    """`str::parse::<f64>`: what Rust reads as a number (no spaces, no `_`, `inf`, `nan`, `infinity` too)."""
    if not t or t != t.strip() or "_" in t:
        return None
    try:
        return float(t)
    except ValueError:
        return None


def _parse_records(source: str, by: str) -> list[list[str]]:
    records: list[list[str]] = []
    record: list[str] = []
    value: list[str] = []
    quoted = was_quoted = False
    k = 0
    while k < len(source):
        c = source[k]
        k += 1
        if c == '"' and quoted and k < len(source) and source[k] == '"':
            k += 1
            value.append('"')
        elif c == '"' and quoted:
            quoted = False
        elif c == '"' and not value and not was_quoted:
            quoted = was_quoted = True
        elif c == by and not quoted:
            record.append("".join(value))
            value = []
            was_quoted = False
        elif c == "\r" and not quoted:
            pass
        elif c == "\n" and not quoted:
            record.append("".join(value))
            value = []
            records.append(record)
            record = []
            was_quoted = False
        else:
            value.append(c)
    if quoted:
        raise StoreError("a value in quotes does not end")
    if value or record:
        record.append("".join(value))
    records.append(record)
    return [r for r in records if not (not r or (len(r) == 1 and not r[0]))]


def from_text(source: str, by: str, *, comma: bool, named: bool) -> pl.DataFrame:
    """A table from text: values with `by` between them, a comma as the decimal sign or not, named or not."""
    records = _parse_records(source, by)
    if named:
        if not records:
            raise StoreError("the file is empty")
        head, rows = records[0], records[1:]
    else:
        head, rows = [f"spalte{k}" for k in range(1, (len(records[0]) if records else 0) + 1)], records
    for k, r in enumerate(rows):
        if len(r) > len(head):
            raise StoreError(f"line {k + 2} has {len(r)} values, the first line names {len(head)} columns")

    def number(t: str) -> float | None:
        t = t.strip()
        t = t.replace(".", "").replace(",", ".") if comma else t
        x = _rust_float(t)
        if x is None or not math.isfinite(x) or not t or t.lower() in ("nan", "inf", "infinity"):
            return None
        return x

    def truth(t: str) -> bool | None:
        low = t.strip().lower()
        return True if low in ("true", "wahr") else False if low in ("false", "falsch") else None

    def day(t: str) -> int | None:
        ms = parse_datetime(t.strip())
        return ms // 86_400_000 if ms is not None and ms % 86_400_000 == 0 and len(t.strip()) == 10 else None

    def thousands(v: str) -> bool:
        groups = v.strip().lstrip("-+").split(".")
        return (
            comma and len(groups) > 1 and 1 <= len(groups[0]) <= 3 and all(len(g) == 3 for g in groups[1:])
            and all((g.isascii() and g.isdigit()) or not g for g in groups)
        )  # fmt: skip

    def grouped(v: str) -> bool:
        return not comma or "." not in v or thousands(v.split(",", maxsplit=1)[0])

    columns: list[pl.Series] = []
    seen_names: set[str] = set()
    for k, head_name in enumerate(head):
        name = head_name.strip() or f"column_{k + 1}"
        while name.lower() in seen_names:
            name += "_"
        seen_names.add(name.lower())
        values = [r[k] if k < len(r) and r[k].strip() else None for r in rows]
        present = [v for v in values if v is not None]

        def all_(f: Callable[[str], bool], present: list[str] = present) -> bool:
            return bool(present) and all(f(v) for v in present)

        def whole(v: str) -> bool:
            x = number(v)
            return x is not None and x == int(x) and abs(x) < 9e15 and not any(c in v for c in ",eE") and grouped(v)

        data: pl.Series
        if all_(whole):
            data = pl.Series(
                name, [None if v is None else int(cast("float", number(v))) for v in values], dtype=pl.Int64
            )
        elif all_(lambda v: number(v) is not None and grouped(v)):
            data = pl.Series(name, [None if v is None else number(v) for v in values], dtype=pl.Float64)
        elif all_(lambda v: truth(v) is not None):
            data = pl.Series(name, [None if v is None else truth(v) for v in values], dtype=pl.Boolean)
        elif all_(lambda v: day(v) is not None):
            days = [None if v is None else day(v) for v in values]
            data = pl.Series(name, days, dtype=pl.Int32).cast(pl.Date)
        else:
            data = pl.Series(name, values, dtype=pl.String)
        columns.append(data)
    if not rows:
        raise StoreError("the file names columns and holds no rows")
    return frame_of(columns)
