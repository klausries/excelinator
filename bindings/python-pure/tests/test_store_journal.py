# SPDX-License-Identifier: MIT OR Apache-2.0
"""The journal, versions under a name, files other programs wrote, sources (`xlframes.store._journal`)."""

from __future__ import annotations

import json
from pathlib import Path

import polars as pl
import pytest

from xlframes.store import _entry, _journal, _plans, _store, _undo
from xlframes.store._said import StoreError

from .store_helpers import B, store


def test_versions_are_kept_and_brought_back(tmp_path: Path) -> None:
    d = store(tmp_path)
    _entry.store_mark(str(d), " v1 ")
    assert [v["name"] for v in json.loads(_entry.store_versions(str(d)))] == ["v1"]
    for bad in ("", ".x", "a/b", "x" * 61, "a\x01"):
        with pytest.raises(StoreError, match=r"^version_name\("):
            _journal.mark(d, bad, "me")
    with pytest.raises(StoreError, match=r'^version_exists\(v1\): there is a version "v1" already'):
        _journal.mark(d, "v1", "me")
    _entry.store_patch(str(d), "Orders", json.dumps({"delete": [0]}))
    _entry.store_restore(str(d), "v1")
    assert _store.read_region(B, d, "Orders").height == 4
    assert json.loads(_entry.store_journal(str(d), 1))[0]["kind"] == "restore"
    with pytest.raises(StoreError, match=r'^no_version\(v2\): there is no version "v2"; there are \["v1"\]'):
        _journal.restore(d, "v2")
    (d / ".undo" / "versions" / "v1" / "notes.json").write_text("changed in place")
    with pytest.raises(StoreError, match=r"^damaged_step\(v1\)"):
        _journal.restore(d, "v1")
    (d / ".undo" / "versions" / "file").write_text("")
    assert len(_journal.versions(d)) == 1
    assert _journal.versions(tmp_path) == []


def test_files_another_program_wrote_are_told_and_kept_or_taken_back(tmp_path: Path) -> None:
    d = store(tmp_path)
    assert _journal.outside(d) is None
    _entry.store_run(str(d))  # (the store as this program left it is kept)
    assert _journal.outside(d) is None
    pl.DataFrame({"x": [1]}).write_parquet(d / "data" / "Other.parquet")
    (d / "data" / "Model.parquet").unlink()
    found = _journal.outside(d)
    assert found == {"files": ["data/Model.parquet", "data/Other.parquet"], "discard": True}
    _journal.discard_outside(d)
    assert _journal.outside(d) is None
    assert (d / "data" / "Model.parquet").exists()
    assert not (d / "data" / "Other.parquet").exists()
    _journal.discard_outside(d)
    # Kept: a step of the history, the store to be run.
    pl.DataFrame({"x": [1]}).write_parquet(d / "data" / "Other.parquet")
    _journal.keep_outside(B, d)
    assert _undo.undoable(d)[0] == "files from outside"
    assert _store.pending(d)
    assert _journal.journal_of(d, 1)[0]["kind"] == "outside"  # type: ignore[index, call-overload]


def test_taken_back_only_while_the_state_kept_is_whole(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("XL_NO_CLONE", "1")
    d = store(tmp_path)
    _entry.store_run(str(d))
    with (d / "data" / "Orders.parquet").open("ab") as f:
        f.write(b"more")
    assert _journal.outside(d) == {"files": ["data/Orders.parquet"], "discard": False}
    with pytest.raises(StoreError, match=r"^lost_state\(\)"):
        _journal.discard_outside(d)
    # Without a history of its own: nothing is told.
    monkeypatch.setenv("XL_WHOLE_COPIES", "1")
    _journal.keep_own(d)
    monkeypatch.delenv("XL_WHOLE_COPIES")
    shutil_own = d / ".undo" / "own"
    assert shutil_own.is_dir()


def test_files_from_outside_in_a_folder_of_data_alone(tmp_path: Path) -> None:
    d = store(tmp_path)
    plain = tmp_path / "plain"
    (plain / "data").mkdir(parents=True)
    (plain / "data" / "Orders.parquet").write_bytes((d / "data" / "Orders.parquet").read_bytes())
    _undo.changed(plain, "me", None, "first", lambda: None)
    _store.patch(B, plain, "Orders", {"set": [{"row": 0, "column": "qty", "value": 5}]})
    _journal.keep_outside(B, plain)
    assert _store.read_region(B, plain, "Orders")["amount"][0] == 6.25


def test_where_the_data_came_from(tmp_path: Path) -> None:
    d = store(tmp_path)
    source = tmp_path / "source.csv"
    source.write_text("a")
    _journal.note_source(d, ["Orders"], source)
    _journal.note_source(d, None, source)
    every = json.loads((d / "sources.json").read_text())
    assert sorted(every) == ["Model", "Orders"]
    assert every["Orders"]["size"] == 1
    assert _journal.newer(d) == []
    source.write_text("ab")
    assert _journal.newer(d) == [{"file": str(source), "tables": ["Orders", "Model"]}]
    _journal.note_source(d, ["X"], tmp_path / "missing.csv")
    plain = tmp_path / "plain"
    plain.mkdir()
    pl.DataFrame({"x": [1]}).write_parquet(plain / "T.parquet")
    _journal.note_source(plain, None, source)
    assert list(json.loads((plain / "sources.json").read_text())) == ["T"]
    (plain / "sources.json").write_text('{"T": {"file": "/nowhere"}, "U": {}}')
    assert _journal.newer(plain) == []
    (plain / "sources.json").write_text("[")
    assert _journal.newer(plain) == []


def test_plans_that_did_not_hold_are_noted_beside(tmp_path: Path) -> None:
    d = store(tmp_path)
    files = _store.noted_files(B, d)
    report = _plans.Recalculation()
    report.kept.append(("Orders", "amount", "B3*C3", "a wildcard"))
    report.kept.append(("Orders", "qty", "", "not planned"))
    report.partly.append(("Model", "Gross", 1, "some rows"))
    _store.note_held(d, report, files, derived_only=False)
    held = json.loads((d / "held.json").read_text())
    assert held == {"Orders\tamount": "a wildcard", "Model\tGross": {"rows": 1, "why": "some rows"}}
    again = _plans.Recalculation()
    again.done.extend([("Orders", "amount"), ("Model", "Gross")])
    _journal.note_held(d, again, files, derived_only=True)
    assert not (d / "held.json").exists()


def test_the_journal_skips_what_it_cannot_read(tmp_path: Path) -> None:
    d = tmp_path / "f"
    (d / ".undo").mkdir(parents=True)
    (d / ".undo" / "journal").write_text('{"version": 1}\nnot json\n{"version": 2}\n')
    assert _journal.journal_of(d, 5) == [{"version": 2}, {"version": 1}]
    (d / ".undo").chmod(0o500)
    try:
        _journal.write_journal(d, "change", "x", "me")
    finally:
        (d / ".undo").chmod(0o700)
