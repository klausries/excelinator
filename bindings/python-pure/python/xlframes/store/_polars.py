# SPDX-License-Identifier: MIT OR Apache-2.0
"""The backend of stores on Polars (`crates/xl-polars/src/lib.rs`, `impl Backend for Polars`).

Parquet files written and read by Polars, the formula engine's plans run by `xlframes.engine`.
The types beyond the engine's kinds are `_polars_types`, the reshaping of a table
`_polars_reshape`, expressions written as Polars writes them `_polars_expr`, and the steps a
table is made by `_polars_steps`.
"""

from __future__ import annotations

from pathlib import Path

import polars as pl
from polars.exceptions import PolarsError

from xlframes.engine import Executor, run
from xlframes.regions._text import debug

from . import _json, _polars_expr, _polars_reshape, _polars_steps, _polars_types, _query, _undo
from ._backend import NOTE_KEY, StoreError
from ._polars_types import DType

__all__ = ["Polars"]


def _said(e: Exception) -> StoreError:
    return StoreError(_polars_types.polars_said(e))


def _read(path: Path) -> pl.DataFrame:
    try:
        return pl.read_parquet(path)
    except (OSError, PolarsError) as e:
        raise _said(e) from None


def _write(path: Path, df: pl.DataFrame, note: str | None, *, statistics: bool = True) -> None:
    """Beside its place first, then into it in one step: what holds the file as it was keeps it."""
    new = _undo.beside(path)
    try:
        df.write_parquet(new, metadata=None if note is None else {NOTE_KEY: note}, statistics=statistics)
        _undo.synced(new)
        new.replace(path)
    except (OSError, PolarsError) as e:
        raise _said(e) from None


def _object(text: str | None) -> dict[str, object]:
    """A note as a JSON object; what is no JSON object is an empty one (`unwrap_or_default`)."""
    if text is None:
        return {}
    try:
        v = _json.loads(text)
    except ValueError:
        return {}
    return v if isinstance(v, dict) else {}


def _note(text: str) -> dict[str, object]:
    try:
        v = _json.loads(text)
    except ValueError as e:
        raise StoreError(f"the note is not JSON: {e}") from None
    return v if isinstance(v, dict) else {}


def _columns(noted: dict[str, object]) -> list[dict[str, object]]:
    """`noted["columns"]` as Rust reads it: its objects, nothing where it is no list."""
    got = noted.get("columns")
    if not isinstance(got, list):
        return []
    items: list[object] = got  # pyright: ignore[reportUnknownVariableType]
    return [c for c in map(_query.obj, items) if c is not None]


def _str(v: object) -> str | None:
    return v if isinstance(v, str) else None


def _same(a: pl.Series, b: pl.Series) -> bool:
    """`dtype == dtype && equals_missing`: the same type and the same values, nulls where they are."""
    return a.dtype == b.dtype and a.equals(b, check_dtypes=True, check_names=False, null_equal=True)


def _nested(d: DType) -> bool:
    """A type whose values hold values: what a text becomes only through JSON."""
    return isinstance(d, pl.List | pl.Array | pl.Struct)


class Polars:
    """The backend of stores on Polars: the executor of `xlframes.engine`, Parquet by Polars."""

    def executor(self) -> Executor:
        """The executor of the formula engine's plans on Polars."""
        return run

    def write_parquet(self, path: Path, frame: pl.DataFrame, note: str | None) -> None:
        """Write a frame; a column the note gives a type of its own is written as that type."""
        noted = _object(note)
        typed = [(n, p) for c in _columns(noted) if (n := _str(c.get("name"))) is not None
                 and (p := _str(c.get("polars"))) is not None]  # fmt: skip
        # What the file holds of them now: a column whose values are the same is written as
        # it is, to the last digit (a time in nanoseconds, a number the kind rounds).
        old: pl.DataFrame | None = None
        if typed and path.exists():
            try:
                old = pl.read_parquet(path)
            except (OSError, PolarsError):
                old = None
        columns: list[pl.Series] = []
        for c in frame.get_columns():
            text = next((p for n, p in typed if n == c.name), None)
            if text is None:
                columns.append(c)
                continue
            dtype = _polars_types.type_of(text)
            kept = old.get_column(c.name) if old is not None and c.name in old.columns else None
            if kept is not None and (_polars_types.type_text(kept.dtype) != text or len(kept) != frame.height):
                kept = None
            if kept is not None and _same(_polars_types.data_of(kept), c):
                columns.append(kept)
            else:
                columns.append(_polars_types.series_of(c.name, c, dtype))
        df = pl.DataFrame(columns, height=frame.height) if columns else pl.DataFrame(height=frame.height)
        # Statistics of a single row say nothing, and cost time for each of many columns.
        _write(path, df, note, statistics=df.height > 1)

    def types(self, path: Path) -> list[tuple[str, str]]:
        """The columns of a file whose type is not one of the engine's kinds: (name, type)."""
        df = _read(path)
        return [(c.name, _polars_types.type_text(c.dtype)) for c in df.get_columns()
                if not _polars_types.is_plain(c.dtype)]  # fmt: skip

    def reshape(self, path: Path, spec: str, note: str) -> None:
        """Build the table at `path` anew from itself as `spec` says; written with `note`."""
        try:
            got = _json.loads(spec)
        except ValueError as e:
            raise StoreError(f"how the table is built anew is not JSON: {e}") from None
        df = _read(path)
        df = _polars_reshape.reshape(df, got)
        _write(path, df, note)

    def misfits(self, path: Path, column: str, dtype: str, data: pl.Series) -> list[int]:  # noqa: ARG002
        """The rows of `data` whose value is no value of `dtype`: Polars' cast, else as a cell holds it."""
        to = _polars_types.type_of(dtype)
        out: list[int] = []
        for k in range(len(data)):
            if data.dtype == pl.Null or data[k] is None:
                continue
            one = data.slice(k, 1)
            try:
                kind = _polars_types.type_of(one.dtype.base_type().__name__)
            except StoreError:
                kind = pl.String()
            try:
                cast = _polars_types.strict_cast(_polars_types.series_of("v", one, kind), to)
                fits = not _nested(to) and cast.null_count() == 0
            except StoreError:
                fits = False
            if fits:
                continue
            try:
                _polars_types.series_of("v", one, to)
            except StoreError:
                out.append(k)
        return out

    def kind_of(self, dtype: str) -> str:
        """The kind of the engine that holds values of a type."""
        return _polars_types.kind_of(_polars_types.type_of(dtype))

    def derive(self, spec: str, sources: list[tuple[str, Path]], path: Path, note: str) -> tuple[bool, str]:
        """Make the table at `path` from other tables, as `spec` says (see `tables::derive`)."""
        try:
            got = _json.loads(spec)
        except ValueError as e:
            raise StoreError(f"how the table is made is not JSON: {e}") from None
        spec_of: dict[str, object] = got if isinstance(got, dict) else {}
        noted = _note(note)

        def read(name: str) -> pl.DataFrame:
            file = next((f for n, f in sources if n == name), None)
            if file is None:
                raise StoreError(f"no table named {debug(name)}")
            return _read(file)

        # The steps it is made by (the older form is the same steps: xl_engine::query).
        steps = _polars_steps.steps_of(spec_of)
        upto = spec_of.get("upto")
        df = _polars_steps.run(steps, upto if isinstance(upto, int) and not isinstance(upto, bool) and upto >= 0
                               else None, read)  # fmt: skip
        made = list(df.columns)
        # A type given here to a column it is made of stays its type.
        casts: list[tuple[str, str]] = []
        for c in _columns(noted):
            n, t = _str(c.get("name")), _str(c.get("cast"))
            if c.get("derived") is True and n is not None and t is not None:
                casts.append((n, t))
        for name, to in casts:
            if name in df.columns:
                dtype = _polars_types.type_of(to)
                try:
                    cast = df.get_column(name).cast(dtype, strict=False)
                except PolarsError as e:
                    raise StoreError(f"{name} as {to}: {e}") from None
                df = df.with_columns(cast)

        # What the table had before: whether it is another now, and its calculated columns,
        # which stay (with their values while the rows are as many).
        old = _read(path) if path.exists() else None
        changed = not (
            old is not None
            and old.height == df.height
            and all(n in old.columns and _same(old.get_column(n), df.get_column(n)) for n in made)
        )
        columns: list[dict[str, object]] = []
        for name in made:
            dtype = df.get_column(name).dtype
            entry: dict[str, object] = {"name": name, "dtype": _polars_types.kind_of(dtype), "derived": True}
            if not _polars_types.is_plain(dtype):
                entry["polars"] = _polars_types.type_text(dtype)
            cast_to = next((t for n, t in casts if n == name), None)
            if cast_to is not None:
                entry["cast"] = cast_to
            columns.append(entry)
        for c in _columns(noted):
            if c.get("derived") is True:
                continue
            own = _str(c.get("name"))
            if own is None:
                continue
            if own in made:
                msg = (
                    f"the table would have two columns {debug(own)}: one it is made of, and a calculated one of its own"
                )
                raise StoreError(msg)
            if old is not None and own in old.columns and old.height == df.height:
                kept = old.get_column(own)
            else:
                kept = pl.Series(own, [None] * df.height, dtype=pl.Null)
            df = df.with_columns(kept.alias(own))
            columns.append(c)
        # The columns in the order they were put in here (what is new: at the end).
        order = noted.get("order")
        if isinstance(order, list):
            listed: list[object] = order  # pyright: ignore[reportUnknownVariableType]

            def at(c: dict[str, object]) -> int:
                n = c.get("name")
                n = n if isinstance(n, str) else ""
                return next((k for k, o in enumerate(listed) if o == n), 2**64)

            columns.sort(key=at)
            names = [n for c in columns if (n := _str(c.get("name"))) is not None]
            try:
                df = df.select(names)
            except PolarsError as e:
                raise _said(e) from None
        noted["columns"] = list(columns)
        # Written where the table or what its file says of it (how it is made) is another.
        note_now = _json.dumps(noted)
        said = self.read_note(path) if old is not None else None
        if changed or said != note_now:
            _write(path, df, note_now)
        return changed, note_now

    def words(self) -> list[str]:
        """The functions (`pl.col`) and methods (`.sum`, `.str.contains`) of expressions, as typed."""
        methods = [m if m.startswith(".") else f".{m}" for m in _polars_expr.METHODS]
        return [f"pl.{f}" for f in _polars_expr.FUNCTIONS] + methods

    def expressions(self, path: Path, columns: list[tuple[str, str]], note: str) -> tuple[bool, str]:
        """Work out the columns written as Polars expressions, in their order; write where another now."""
        old = _read(path)
        noted = _note(note)
        df = old
        for name, text in columns:

            def said(why: str, name: str = name, text: str = text) -> StoreError:
                return StoreError(f"{name} = {text}: {why}")

            try:
                e = _polars_expr.parse(text)
            except StoreError as why:
                raise said(str(why)) from None
            try:
                made = df.lazy().with_columns(e.alias(name)).collect()
            except PolarsError as why:
                raise said(_polars_types.polars_said(why)) from None
            if made.height != df.height:  # pragma: no cover - the Polars of this environment refuses it first
                raise said(f"it gives {made.height} rows for the {df.height} of the table")
            df = made
            # What it came out as, for the note.
            dtype = df.get_column(name).dtype
            c = next((c for c in _columns(noted) if c.get("name") == name), None)
            if c is not None:
                c["dtype"] = _polars_types.kind_of(dtype)
                if _polars_types.is_plain(dtype):
                    c.pop("polars", None)
                else:
                    c["polars"] = _polars_types.type_text(dtype)
        changed = any(
            name not in old.columns or not _same(old.get_column(name), df.get_column(name)) for name, _ in columns
        )
        note_now = _json.dumps(noted)
        if changed or note_now != note:
            _write(path, df, note_now)
        return changed, note_now

    def retype(self, path: Path, column: str, dtype: str, note: str) -> None:
        """Give a column of a file another type: its values cast, the file written with `note`."""
        to = _polars_types.type_of(dtype)
        df = _read(path)
        if column not in df.columns:
            raise StoreError(f"column {column!r} not found")  # Polars' "not found" error
        old = df.get_column(column)
        # Through the values as a cell holds them where Polars has no cast of its own (text to
        # a list, say), else by Polars' cast, which keeps what it can. A category is its text
        # (Polars would give its number in the list of categories).
        if isinstance(old.dtype, pl.Categorical | pl.Enum):
            old = old.cast(pl.String)
        # A text to a list, an array or a struct is read as JSON: Polars' cast would make each
        # text a list of itself and lose what it held without a word.
        try:
            if old.dtype == pl.String and _nested(to):
                raise StoreError("read as JSON")  # noqa: TRY301 - the same way as a failed cast
            new = _polars_types.strict_cast(old, to)
        except StoreError:
            new = _polars_types.series_of(column, _polars_types.data_of(old), to)
        df = df.with_columns(new.alias(column))
        _write(path, df, note)

    def read_note(self, path: Path) -> str | None:
        """The note of a file (its metadata under `xlcells`), if it has one."""
        try:
            return pl.read_parquet_metadata(path).get(NOTE_KEY)
        except (OSError, PolarsError) as e:
            raise _said(e) from None

    def read_parquet(self, path: Path) -> pl.DataFrame:
        """A file's table, each column as the engine's kind."""
        df = _read(path)
        return pl.DataFrame([_polars_types.data_of(c) for c in df.get_columns()], height=df.height)
