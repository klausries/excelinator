# SPDX-License-Identifier: MIT OR Apache-2.0
"""The history of a store and its one door (`xlframes.store._undo`), on folders of plain files."""

from __future__ import annotations

import os
import threading
import time
from pathlib import Path

import pytest

from xlframes.store import _journal, _said, _undo
from xlframes.store._said import StoreError
from xlframes.store._undo import Access


def folder(tmp: Path) -> Path:
    d = tmp / "f"
    (d / "data").mkdir(parents=True)
    (d / "a.txt").write_text("one")
    (d / "data" / "t.parquet").write_bytes(b"x")
    return d


def test_said_and_taken_apart() -> None:
    text = _said.said("held", ["me|you", "a): b"], "held by me")
    assert text == "held(me you|a) b): held by me"
    assert _said.of(text) == ("held", ["me you", "a) b"], "held by me")
    assert _said.of("lost_state(): gone") == ("lost_state", [], "gone")
    assert _said.of("no refusal") is None
    assert _said.of("nope(x): y") is None
    assert _said.of("held(x") is None


def test_steps_undo_redo_and_the_version(tmp_path: Path) -> None:
    d = folder(tmp_path)
    assert _undo.version(d) == 0
    assert _undo.undo(d) is None
    assert _undo.redo(d) is None
    _undo.remember(d, "first")
    (d / "a.txt").write_text("two")
    _undo.remember(d, "second")
    (d / "a.txt").write_text("three")
    assert _undo.version(d) == 2
    assert _undo.undoable(d) == ["second", "first"]
    assert [s[1] for s in _undo.steps(d)] == ["", ""]
    assert _undo.before(d, 1) == d / ".undo" / "1"
    assert _undo.before(d, 3) is None
    assert _undo.before(d, 0) is None
    assert _undo.undo(d) == "second"
    assert (d / "a.txt").read_text() == "two"
    assert _undo.redoable(d) == ["second"]
    assert _undo.redo(d) == "second"
    assert (d / "a.txt").read_text() == "three"
    assert _undo.version(d) == 4
    kinds = [str(_journal.journal_of(d, 10)[k]) for k in range(4)]
    assert "'kind': 'redo'" in kinds[0]
    assert "'kind': 'change'" in kinds[3]
    assert len(_journal.journal_of(d, 2)) == 2
    # A new change: what was undone cannot be done again.
    _undo.undo(d)
    _undo.remember(d, "third")
    assert _undo.redoable(d) == []
    assert _undo.kept_bytes(d) > 0


def test_a_kept_state_written_into_in_place_is_not_brought_back(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("XL_NO_CLONE", "1")
    d = folder(tmp_path)
    _undo.remember(d, "change")
    # A hard link: writing into the file in place changes the kept state too.
    with (d / "a.txt").open("a") as f:
        f.write("more")
    assert not _undo.intact(d / ".undo" / "0")
    with pytest.raises(StoreError, match=r"^damaged_step\(change\): the state before \"change\""):
        _undo.undo(d)
    monkeypatch.setenv("XL_WHOLE_COPIES", "1")
    assert _undo.intact(d / ".undo" / "0")
    assert _undo.copies(d)
    assert _undo.intact(tmp_path)  # (no list: as kept before lists were written)


def test_files_are_copied_where_they_cannot_be_linked(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("XL_NO_CLONE", "1")

    def no_link(a: object, b: object) -> None:
        del a, b
        raise OSError(1, "no links here")

    monkeypatch.setattr(os, "link", no_link)
    d = folder(tmp_path)
    _undo.remember(d, "change")
    assert _undo.copies(d)
    assert (d / ".undo" / ".copies").exists()


def test_the_steps_kept_stay_under_their_limit(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path)
    monkeypatch.setenv("XL_UNDO_BYTES", "1")
    monkeypatch.setenv("XL_NO_CLONE", "1")
    for k in range(3):
        (d / "a.txt").write_text("x" * (k + 5))
        _undo.remember(d, f"step {k}")
    assert _undo.undoable(d) == ["step 2"]
    monkeypatch.setenv("XL_UNDO_BYTES", "nope")
    assert _undo.undo_limit() == 2_000_000_000


def test_at_most_200_steps_are_kept(tmp_path: Path) -> None:
    d = tmp_path / "f"
    d.mkdir()
    for k in range(202):
        (d / ".undo" / str(k)).mkdir(parents=True)
    _undo.keep(d, d / ".undo", "one more")
    assert len(_undo.undo_steps(d)) == 200
    assert _undo.undo_steps(d)[-1] == 202


def test_put_writes_beside_first_and_leaves_the_same_bytes(tmp_path: Path) -> None:
    p = tmp_path / "x.json"
    _undo.put(p, "a")
    inode = p.stat().st_ino
    _undo.put(p, b"a")
    assert p.stat().st_ino == inode
    assert _undo.beside(p).name == "x.json.new~"
    _undo.put(p, "b")
    assert p.read_text() == "b"
    assert not _undo.beside(p).exists()


def test_a_change_holds_the_store_and_is_signed(tmp_path: Path) -> None:
    d = folder(tmp_path)

    def change() -> str:
        (d / "a.txt").write_text("changed")
        return "done"

    assert _undo.changed(d, "me", None, "the change", change) == "done"
    assert _undo.steps(d)[0][1] == "me"
    assert _undo.version(d) == 1
    assert (d / ".undo" / "own" / "a.txt").exists()
    lines = _journal.journal_of(d, 5)
    assert lines[0] == {"version": 1, "at": lines[0]["at"], "by": "me", "what": "the change", "kind": "change"}  # type: ignore[index, call-overload]
    # Seen another version: refused, saying who changed it and what.
    with pytest.raises(StoreError, match=r"^changed_meanwhile\(me\|the change\): changed meanwhile by me: the change"):
        _undo.changed(d, "you", 0, "another", change)
    # A change that fails leaves nothing behind.
    with pytest.raises(StoreError, match=r"no"):
        _undo.changed(d, "me", 1, "failing", lambda: (_ for _ in ()).throw(StoreError("no")))
    assert _undo.version(d) == 1
    assert _undo.undoable(d) == ["the change"]
    assert (d / "a.txt").read_text() == "changed"
    # Inside a call on the same store, calls go through.
    assert _undo.guarded(d, Access.READ, "", None, lambda: _undo.guarded(d, Access.ALONE, "x", 5, lambda: 7)) == 7
    # A store made by the call: nobody else is at it yet.
    fresh = tmp_path / "new"
    assert _undo.guarded(fresh, Access.ALONE, "me", None, lambda: 3) == 3


def test_what_is_under_way_reads_the_state_before(tmp_path: Path) -> None:
    d = folder(tmp_path)
    assert _undo.underway(d) is None

    def look() -> tuple[Path, int] | None:
        return _undo.underway(d)

    seen = _undo.step(d, "busy", look)
    assert seen == (d / ".undo" / "0", 0)
    assert _undo.underway(d) is None
    (d / ".undo" / ".busy").write_text(" ")
    assert _undo.underway(d) is None


def test_a_store_held_by_another_is_waited_for_and_named(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    d = folder(tmp_path)
    assert not _undo.held_alone(d)
    held = _undo.hold(d, Access.ALONE, "the app")
    assert held.here
    assert _undo.held_alone(d)
    monkeypatch.setenv("XL_LOCK_WAIT", "0.05")
    with pytest.raises(StoreError, match=r"^held\(the app\|\d+\): held by the app for \d+ s"):
        _undo.hold(d, Access.READ, "reader")
    (d / ".undo" / ".holder").write_text("")
    with pytest.raises(StoreError, match=r"held by another program"):
        _undo.hold(d, Access.ALONE, "writer")
    held.release()
    held.release()
    assert not _undo.held_alone(d)
    # A reading through the door, while a writer waits at it.
    reader = _undo.hold(d, Access.READ, "")
    assert reader.here
    reader.release()
    monkeypatch.setenv("XL_LOCK_WAIT", "nope")
    assert _undo.patience() == 30.0


def test_a_writer_comes_in_between_readers(tmp_path: Path) -> None:
    d = folder(tmp_path)
    _undo.hold(d, Access.ALONE, "x").release()
    stop = threading.Event()

    def reading() -> None:
        while not stop.is_set():
            h = _undo.hold(d, Access.READ, "reader")
            time.sleep(0.03)
            h.release()

    threads = [threading.Thread(target=reading) for _ in range(3)]
    for t in threads:
        t.start()
    time.sleep(0.05)
    start = time.monotonic()
    held = _undo.hold(d, Access.ALONE, "writer")
    waited = time.monotonic() - start
    stop.set()
    held.release()
    for t in threads:
        t.join()
    assert waited < 2


def test_a_folder_that_cannot_be_written_is_not_held(tmp_path: Path) -> None:
    d = tmp_path / "ro"
    d.mkdir()
    reader = _undo.hold(d, Access.READ, "")
    assert not reader.here
    d.chmod(0o500)
    try:
        with pytest.raises(StoreError, match=r"^not_writable\("):
            _undo.hold(d, Access.ALONE, "me")
    finally:
        d.chmod(0o700)


def test_opened_makes_a_store_in_one_go_or_anew_as_a_step(tmp_path: Path) -> None:
    d = tmp_path / "s"

    def make(at: Path) -> int:
        (at / "model.json").write_text("{}")
        return 1

    assert _undo.opened(d, "me", "open", make) == 1
    assert (d / "model.json").exists()
    assert not (d / ".undo").exists()
    (d / "old.txt").write_text("x")
    (d / "sub").mkdir()
    assert _undo.opened(d, "me", "open again", make) == 1
    assert not (d / "old.txt").exists()
    assert not (d / "sub").exists()
    assert _undo.undoable(d) == ["open again"]

    def fail(at: Path) -> int:
        del at
        raise StoreError("cannot")

    with pytest.raises(StoreError, match=r"cannot"):
        _undo.opened(tmp_path / "t", "me", "open", fail)
    assert not list(tmp_path.glob("t.new~*"))

    def taken(at: Path) -> int:
        del at
        (tmp_path / "u").mkdir()
        (tmp_path / "u" / "x").write_text("x")
        return 1

    with pytest.raises(StoreError, match=r"was made meanwhile by someone else"):
        _undo.opened(tmp_path / "u", "me", "open", taken)


def test_tried_works_on_a_copy(tmp_path: Path) -> None:
    d = folder(tmp_path)

    def change(at: Path) -> str:
        (at / "a.txt").write_text("other")
        return (at / "a.txt").read_text()

    assert _undo.tried(d, change) == "other"
    assert (d / "a.txt").read_text() == "one"
    assert not list((d / ".undo").glob("try-*"))


def test_who_and_when(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("USER", "")
    monkeypatch.setenv("USERNAME", "win")
    assert _undo.user() == "win"
    d = folder(tmp_path)
    _undo.sign(d, "nobody")
    _undo.remember(d, "x")
    _undo.sign(d, "")
    _undo.sign(d, "me")
    _undo.sign(d, "you")
    assert _undo.steps(d)[0][1] == "me"
    assert _undo.parse_u64(" 12 ") == 12
    assert _undo.parse_u64("x") is None
    assert _undo.parse_u64(str(1 << 64)) is None
    assert _undo.io_text(OSError("plain")) == "plain"
    assert _undo.steps_in(tmp_path / "none") == []


def test_a_roll_back_without_steps_does_nothing(tmp_path: Path) -> None:
    d = folder(tmp_path)
    _undo.roll_back(d)
    assert _undo.version(d) == 0
