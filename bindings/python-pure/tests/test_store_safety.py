# SPDX-License-Identifier: MIT OR Apache-2.0
"""What keeps a store whole: names in expressions, changes cut off, frames that do not fit, locks on Windows.

The Rust engine is held to the same in `crates/xl-polars/tests/store.rs` and `tables.rs`.
"""

from __future__ import annotations

import json
import os
import sys
import types
from pathlib import Path

import polars as pl
import pytest

import xlframes.openpyxl as xo
from xlframes.store import _entry, _query, _store, _undo
from xlframes.store._said import StoreError
from xlframes.store._undo import Access

from .store_helpers import store
from .store_tables_common import call, folder, note


def test_a_column_is_renamed_where_it_is_named_and_a_text_that_is_a_value_stays() -> None:
    r = _query.expr_renamed
    when = 'pl.when(pl.col("kind") == "status").then(1).otherwise(0)'
    assert r(when, "status", "state") == when
    assert r(when, "kind", "art") == 'pl.when(pl.col("art") == "status").then(1).otherwise(0)'
    got = r("pl.col('status').sum().over(\"status\", 'g') + pl.sum( 'status' )", "status", "s")
    assert got == "pl.col('s').sum().over(\"s\", 'g') + pl.sum( 's' )"
    got = r('pl.concat_str(["a", "b"], separator="a") + pl.lit("a")', "a", "x")
    assert got == 'pl.concat_str(["x", "b"], separator="a") + pl.lit("a")'
    got = r('pl.col("a").str.contains("a") | pl.col("a" + "b") | x.pl.col("a")', "a", "x")
    assert got == 'pl.col("x").str.contains("a") | pl.col("a" + "b") | x.pl.col("a")'
    # The new name quoted as the text was; what is no expression stays.
    assert r(r'pl.col(r"a\d")', r"a\d", "q\"'\\\n\t") == r'pl.col("q\"' + "'" + r'\\\n\t")'
    assert r("pl.col('a')", "a", "it's") == r"pl.col('it\'s')"
    assert r(r'pl.col("a\"b\n\t\x")', 'a"b\n\tx', "c") == 'pl.col("c")'
    for broken in ('pl.col("a)', 'pl.col(r"a)', 'pl.col("a\\'):
        assert r(broken, "a", "b") == broken
    assert r('pl.col("a")) ) ] pl.col("a")', "a", "b") == 'pl.col("b")) ) ] pl.col("b")'


def test_rename_column_leaves_a_text_alone_that_is_a_value(tmp_path: Path) -> None:
    d = folder(tmp_path, T=pl.DataFrame({"kind": ["status", "other"], "status": [1, 2]}))
    call(d, "adopt")
    call(d, "set_formula", table="T", column="flag", formula='pl.when(pl.col("kind") == "status").then(1).otherwise(0)')

    def expr() -> object:
        return json.loads(note(d, "T"))["columns"][2]["expr"]

    call(d, "rename_column", table="T", column="status", to="state")
    assert expr() == 'pl.when(pl.col("kind") == "status").then(1).otherwise(0)'
    call(d, "rename_column", table="T", column="kind", to='the "kind"')
    assert expr() == r'pl.when(pl.col("the \"kind\"") == "status").then(1).otherwise(0)'
    call(d, "recalculate")
    assert pl.read_parquet(d / "T.parquet")["flag"].to_list() == [1, 0]


def _cut_off(d: Path) -> str:
    """A change whose program ended half way: `.busy` stays, the model is half written; the model before."""
    model = (d / "model.json").read_text(encoding="utf-8")
    busy: list[str] = []

    def half() -> None:
        busy.append((d / ".undo" / ".busy").read_text(encoding="utf-8"))
        (d / "model.json").write_text("{half", encoding="utf-8")

    _undo.changed(d, "me", None, "cut off", half)
    (d / ".undo" / ".busy").write_text(busy[0], encoding="utf-8")
    return model


def test_a_change_that_was_cut_off_is_taken_back_by_the_next_one(tmp_path: Path) -> None:
    d = store(tmp_path)
    model = _cut_off(d)
    v = _undo.version(d)
    _undo.hold(d, Access.ALONE, "next").release()
    assert not (d / ".undo" / ".busy").exists()
    assert (d / "model.json").read_text(encoding="utf-8") == model
    assert _undo.version(d) == v - 1
    # A `.busy` that is no step of this store is only taken away.
    (d / ".undo" / ".busy").write_text("999", encoding="utf-8")
    _undo.changed(d, "me", None, "next", lambda: None)
    assert not (d / ".undo" / ".busy").exists()
    assert (d / "model.json").read_text(encoding="utf-8") == model


def test_a_change_that_cannot_be_taken_back_says_so(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = store(tmp_path)
    _cut_off(d)

    def fails(_d: Path) -> None:
        raise StoreError("cannot remove x")

    with monkeypatch.context() as m:
        m.setattr(_undo, "roll_back", fails)
        with pytest.raises(
            StoreError, match=r"^a change was cut off, and the store could not be put back as it was \("
        ):
            _undo.hold(d, Access.ALONE, "next")
        # The store was let go again; `.busy` stays for the next.
        assert (d / ".undo" / ".busy").exists()

        def bad() -> None:
            raise StoreError("it failed")

        (d / ".undo" / ".busy").unlink()
        with pytest.raises(StoreError, match=r"may be half changed$") as e:
            _undo.changed(d, "me", None, "fails", bad)
        assert str(e.value).startswith("it failed, and the store could not be put back as it was (cannot remove x)")
        assert (d / ".undo" / ".busy").exists()
    # The next change takes the failed one back: the store as it was before it (as the cut-off one left it).
    _undo.changed(d, "me", None, "next", lambda: None)
    assert not (d / ".undo" / ".busy").exists()
    assert (d / "model.json").read_text(encoding="utf-8") == "{half"


def test_a_frame_with_columns_the_table_has_not_is_refused(tmp_path: Path) -> None:
    d = store(tmp_path)
    before = _entry.store_read(str(d), "Orders")
    frame = pl.DataFrame({"item": ["a"], "zzz": [1], "yyy": [2]})
    with pytest.raises(StoreError, match=r'^"Orders" has no columns \["zzz", "yyy"\]: '):
        _entry.store_write(str(d), "Orders", frame)
    assert _entry.store_read(str(d), "Orders").equals(before)


def test_a_model_saved_is_a_change_of_the_store(tmp_path: Path) -> None:
    d = store(tmp_path)
    was = (d / "model.json").read_text(encoding="utf-8")
    s = xo.open_store(str(d))
    m = s.model
    m["x_extra"] = 1e-05
    v = s.version
    s.save_model(m)
    assert s.version == v + 1
    assert '"x_extra": 0.00001' in (d / "model.json").read_text(encoding="utf-8")
    with pytest.raises(StoreError, match="no JSON object"):
        _store.save_model(d, "[1]")
    with pytest.raises(StoreError, match=r"^the model is not JSON"):
        _store.save_model(d, "{")
    s.undo()
    assert (d / "model.json").read_text(encoding="utf-8") == was


def test_windows_holds_the_first_byte_with_msvcrt(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    held: dict[str, int] = {}
    calls: list[tuple[int, int]] = []

    def locking(fd: int, mode: int, n: int) -> None:
        # (A lock of the file, not of the descriptor, as Windows holds it.)
        key = str(os.fstat(fd).st_ino)
        calls.append((mode, n))
        assert os.lseek(fd, 0, os.SEEK_CUR) == 0
        if mode == 0:
            held.pop(key, None)
        elif key in held and held[key] != fd:
            raise OSError(36, "Resource deadlock avoided")
        else:
            held[key] = fd

    fake = types.ModuleType("msvcrt")
    fake.locking = locking  # type: ignore[attr-defined]
    monkeypatch.setitem(sys.modules, "msvcrt", fake)
    monkeypatch.setattr(_undo, "SYSTEM", "win32")
    monkeypatch.setenv("XL_LOCK_WAIT", "0")
    d = tmp_path / "w"
    d.mkdir()
    first = _undo.hold(d, Access.ALONE, "me")
    with pytest.raises(StoreError, match="held by me"):
        _undo.hold(d, Access.ALONE, "you")
    first.release()
    held.clear()
    reader = _undo.hold(d, Access.READ, "")
    assert reader.here
    reader.release()
    assert (0, 1) in calls
    assert (2, 1) in calls
