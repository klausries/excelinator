# SPDX-License-Identifier: MIT OR Apache-2.0
"""What was done to a store, versions kept under a name, and files other programs wrote (`xl_engine::store`, part).

The journal (`.undo/journal`) has a line of JSON for each change, undo, redo, version
brought back and file taken in from outside: `version`, `at`, `by`, `what`, `kind`. It is
only added to. Versions live under `.undo/versions/<name>/`. The store as this program
left it is kept as `.undo/own/`: what another program wrote is told from it.
"""

from __future__ import annotations

import contextlib
import os
import shutil
import unicodedata
from collections.abc import Sequence
from pathlib import Path

from xlframes.regions._text import debug, debug_list

from . import _json, _plans, _said, _store, _tables, _undo
from ._backend import Backend
from ._said import StoreError

__all__ = [
    "HELD", "JOURNAL", "OWN", "SOURCES", "VERSIONS", "discard_outside", "journal", "journal_of", "keep_outside",
    "keep_own", "mark", "newer", "note_held", "note_source", "outside", "restore", "versions", "write_journal",
]  # fmt: skip

JOURNAL = "journal"
SOURCES = "sources.json"
HELD = "held.json"
OWN = "own"
VERSIONS = "versions"


def journal(dir_: Path, kind: str, what: str) -> None:
    """A line of the journal: at once where no call holds the store, else when the call is done."""
    if _undo.is_guarded(dir_):
        _undo.LOCAL.done.append((dir_, kind, what))
    else:
        write_journal(dir_, kind, what, _undo.user())


def write_journal(dir_: Path, kind: str, what: str, by: str) -> None:
    """A line written into the journal."""
    line = _json.dumps({"version": _undo.version(dir_), "at": _undo.now_secs(), "by": by, "what": what, "kind": kind})
    with contextlib.suppress(OSError), (dir_ / _undo.UNDO / JOURNAL).open("a", encoding="utf-8") as f:
        f.write(line + "\n")


def journal_of(dir_: Path, most: int) -> list[_json.JsonValue]:
    """What was done to the store, the last first (at most `most`)."""
    text = _store.read_text(dir_ / _undo.UNDO / JOURNAL) or ""
    out: list[_json.JsonValue] = []
    for line in reversed(text.splitlines()):
        if len(out) >= most:
            break
        try:
            out.append(_json.loads(line))
        except ValueError:
            continue
    return out


def _bad_version_name(name: str) -> bool:
    return (
        not name
        or len(name) > 60
        or name.startswith(".")
        or any(unicodedata.category(c) == "Cc" or c in '/\\:*?"<>|' for c in name)
    )


def mark(dir_: Path, name: str, by: str) -> None:
    """Keep the store as it is under a name, to come back to with `restore`."""
    name = name.strip()
    if _bad_version_name(name):
        raise StoreError(
            _said.said(
                "version_name",
                [name],
                f'{debug(name)} cannot be the name of a version: 1 to 60 characters, none of / \\ : * ? " < > |, '
                "not a point first",
            )
        )
    to = dir_ / _undo.UNDO / VERSIONS / name
    if to.exists():
        raise StoreError(_said.said("version_exists", [name], f"there is a version {debug(name)} already"))
    try:
        _undo.copy_all(dir_, to)
    except OSError as e:
        raise _undo.io_err(e, "cannot keep a copy in", to) from e
    for file, text in ((_undo.FILES, _undo.listed(to)), (".at", str(_undo.now_secs())), (".by", by), (".what", name)):
        with contextlib.suppress(OSError):
            (to / file).write_text(text, encoding="utf-8")


def versions(dir_: Path) -> list[_json.JsonValue]:
    """The versions kept of the store, the last first: `name`, `at`, `by`."""
    root = dir_ / _undo.UNDO / VERSIONS
    try:
        entries = [e for e in os.scandir(root) if e.is_dir()]
    except OSError:
        entries = []
    found: list[tuple[str, int, str]] = []
    for e in entries:
        at = _undo.parse_u64(_store.read_text(Path(e.path) / ".at") or "") or 0
        found.append((e.name, at, _store.read_text(Path(e.path) / ".by") or ""))
    found.sort(key=lambda v: (-v[1], v[0]))
    return [{"name": n, "at": at, "by": by} for n, at, by in found]


def restore(dir_: Path, name: str) -> None:
    """The version `name` in place of what the store holds (call it as a change)."""
    from_ = dir_ / _undo.UNDO / VERSIONS / name
    if not from_.is_dir():
        have = [n for v in versions(dir_) if (n := _store.text(_store.at(v, "name"))) is not None]
        msg = f"there is no version {debug(name)}; there are {debug_list(have)}"
        raise StoreError(_said.said("no_version", [name], msg))
    if not _undo.intact(from_):
        msg = (
            f"the version {debug(name)} cannot be brought back: another program wrote into the files of the data in "
            "place"
        )
        raise StoreError(_said.said("damaged_step", [name], msg))
    _undo.empty_but_history(dir_)
    try:
        _undo.copy_all(from_, dir_)
    except OSError as e:
        raise _undo.io_err(e, "cannot bring back", dir_) from e
    for file in (".what", ".at", ".by", _undo.FILES):
        with contextlib.suppress(OSError):
            (dir_ / file).unlink()


def keep_own(dir_: Path) -> None:
    """The store as this program left it, kept beside the history (not where every state is a whole copy)."""
    if _undo.copies(dir_) or not (dir_ / _undo.UNDO).is_dir():
        return
    own = dir_ / _undo.UNDO / OWN
    fresh = dir_ / _undo.UNDO / "own.new~"
    shutil.rmtree(fresh, ignore_errors=True)
    try:
        _undo.copy_all(dir_, fresh)
    except OSError:
        shutil.rmtree(fresh, ignore_errors=True)
        return
    with contextlib.suppress(OSError):
        (fresh / _undo.FILES).write_text(_undo.listed(fresh), encoding="utf-8")
    shutil.rmtree(own, ignore_errors=True)
    with contextlib.suppress(OSError):
        fresh.rename(own)
    _undo.FLAGS.copied = False


def _parquet_lines(text: str, *, skip_undo: bool) -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    for line in text.splitlines():
        rel, sep, rest = line.partition("\t")
        if rel.endswith(".parquet") and not (skip_undo and rel.startswith(".undo")) and sep:
            out.append((rel, rest))
    return out


def outside(dir_: Path) -> dict[str, object] | None:
    """Parquet files another program wrote, added or took away since this program last changed the store."""
    own = dir_ / _undo.UNDO / OWN
    text = _store.read_text(own / _undo.FILES)
    if text is None:
        return None
    was = _parquet_lines(text, skip_undo=False)
    now = _parquet_lines(_undo.listed(dir_), skip_undo=True)
    files = [n[0] for n in now if n not in was]
    files.extend(w[0] for w in was if not any(n[0] == w[0] for n in now))
    files = sorted(set(files))
    if not files:
        return None
    return {"files": list[object](files), "discard": _undo.intact(own)}


def keep_outside(b: Backend, dir_: Path) -> None:
    """What another program wrote, kept: a step of the history, and the store calculated with it."""
    own = dir_ / _undo.UNDO / OWN
    stack = dir_ / _undo.UNDO
    shutil.rmtree(stack / _undo.REDO, ignore_errors=True)
    have = _undo.steps_in(stack)
    to = stack / str(have[-1] + 1 if have else 0)
    try:
        _undo.copy_all(own, to)
    except OSError as e:
        raise _undo.io_err(e, "cannot keep a copy in", to) from e
    with contextlib.suppress(OSError):
        (to / _undo.FILES).unlink()
    for file, text in (
        (_undo.FILES, _undo.listed(to)),
        (".what", "files from outside"),
        (".at", str(_undo.now_secs())),
    ):
        with contextlib.suppress(OSError):
            (to / file).write_text(text, encoding="utf-8")
    _undo.count_up(dir_)
    journal(dir_, "outside", "files from outside")
    if _store.paths(dir_)[1].exists():
        _store.mark_pending(dir_)
    else:
        _tables.recalculate(b, dir_)


def discard_outside(dir_: Path) -> None:
    """What another program wrote, taken back: the files as this program left them."""
    own = dir_ / _undo.UNDO / OWN
    found = outside(dir_)
    if found is None:
        return
    if found["discard"] is not True:
        msg = (
            "the state before cannot be brought back: another program wrote into the files in place, which changed "
            "the state kept with them"
        )
        raise StoreError(_said.said("lost_state", [], msg))
    for rel in _store.items(found["files"]):
        if not isinstance(rel, str):  # pragma: no cover - (the files are names)
            continue
        from_, to = own / rel, dir_ / rel
        if from_.exists():
            try:
                shutil.copyfile(from_, _undo.beside(to))
                _undo.beside(to).replace(to)
            except OSError as e:
                raise _undo.io_err(e, "cannot bring back", to) from e
        else:
            with contextlib.suppress(OSError):
                to.unlink()
    keep_own(dir_)


def _read_map(path: Path) -> dict[str, object]:
    text = _store.read_text(path)
    if text is None:
        return {}
    try:
        v = _json.loads(text)
    except ValueError:
        return {}
    return _store.obj(v) or {}


def note_held(
    dir_: Path, report: _plans.Recalculation, files: Sequence[tuple[Path, object]], *, derived_only: bool
) -> None:
    """The columns and cells whose plan did not hold when it last ran, with why (`held.json`)."""

    def planned(region: str, name: str) -> bool:
        for _, n in files:
            if _store.at(n, "region") != region:
                continue
            for c in _store.items(_store.at(n, "columns")):
                if _store.at(c, "name") == name and (
                    _store.u64(_store.at(c, "plan")) is not None or isinstance(_store.at(c, "each"), dict)
                ):
                    return True
        return False

    held: dict[str, object] = _read_map(dir_ / HELD) if derived_only else {}
    for region, name, _, why in report.kept:
        if planned(region, name):
            held[f"{region}\t{name}"] = why
    for region, name in report.done:
        held.pop(f"{region}\t{name}", None)
    # Calculated but for some rows, which keep their values.
    for region, name, rows, why in report.partly:
        held[f"{region}\t{name}"] = {"rows": rows, "why": why}
    if not held:
        with contextlib.suppress(OSError):
            (dir_ / HELD).unlink()
    else:
        with contextlib.suppress(OSError):
            _undo.put(dir_ / HELD, _json.dumps(held, pretty=True))


def _mtime(path: Path) -> tuple[int, int] | None:
    try:
        m = path.stat()
    except OSError:
        return None
    return m.st_mtime_ns // 1_000_000_000, m.st_size


def note_source(dir_: Path, tables: list[str] | None, file: Path) -> None:
    """That the data of tables (all: None) came from a file: its path, time and size."""
    every = _read_map(dir_ / SOURCES)
    if tables is not None:
        names = list(tables)
    else:
        try:
            model: object = _store.read_model(dir_)
        except StoreError:
            model = None
        names = [n for r in _store.items(_store.at(model, "regions")) if (n := _store.text(_store.at(r, "name")))]
        if not names:
            with contextlib.suppress(OSError):
                names = [e.name.removesuffix(".parquet") for e in os.scandir(dir_) if e.name.endswith(".parquet")]
    m = _mtime(file)
    if m is None:
        return
    at, size = m
    whole = str(file)
    # (The file was looked at: whatever else came from it is as of now too.)
    same = [n for n, s in every.items() if _store.at(s, "file") == whole]
    for name in [*names, *same]:
        every[name] = {"file": whole, "at": at, "size": size}
    with contextlib.suppress(OSError):
        _undo.put(dir_ / SOURCES, _json.dumps(every, pretty=True))


def newer(dir_: Path) -> list[_json.JsonValue]:
    """The files the data of tables came from that were written since: `[{file, tables}]`."""
    out: list[tuple[str, list[str]]] = []
    for table, s in _read_map(dir_ / SOURCES).items():
        file = _store.text(_store.at(s, "file"))
        if file is None:
            continue
        m = _mtime(Path(file))
        if m is None:
            continue
        if m[0] != _store.u64(_store.at(s, "at")) or m[1] != _store.u64(_store.at(s, "size")):
            hit = next((t for f, t in out if f == file), None)
            if hit is not None:
                hit.append(table)
            else:
                out.append((file, [table]))
    return [{"file": f, "tables": list[object](t)} for f, t in out]
