# SPDX-License-Identifier: MIT OR Apache-2.0
"""The history of a store and the one door every change goes through (`xl_engine::store`, part).

A store keeps the states before its changes under `.undo/<n>/` (clones or links of its
files where the file system has them), the states undone under `.undo/redo/<n>/`, and
counts its changes in `.undo/.version`. A change holds the store alone (`.undo/.lock`,
with `.undo/.door` before it), as the Rust engine does: both hold the same files with
`flock`, so a Python program and a Rust program that change one store wait for each other.
"""

from __future__ import annotations

import contextlib
import ctypes
import importlib
import os
import shutil
import sys
import threading
import time
from collections.abc import Callable
from enum import Enum
from pathlib import Path
from typing import TypeVar

from xlframes.regions._text import debug

from . import _journal, _said
from ._said import StoreError

__all__ = [
    "BUSY",
    "FILES",
    "FLAGS",
    "LOCAL",
    "REDO",
    "UNDO",
    "VERSION",
    "Access",
    "Held",
    "before",
    "beside",
    "bring_back",
    "changed",
    "copies",
    "copy_all",
    "count_up",
    "empty_but_history",
    "guarded",
    "half_changed",
    "hold",
    "intact",
    "io_err",
    "io_text",
    "is_guarded",
    "keep",
    "kept_bytes",
    "list_files",
    "listed",
    "now_secs",
    "opened",
    "parse_u64",
    "put",
    "recover",
    "redo",
    "redoable",
    "remember",
    "roll_back",
    "sign",
    "step",
    "steps",
    "steps_in",
    "synced",
    "tried",
    "underway",
    "undo",
    "undo_steps",
    "undoable",
    "user",
    "version",
    "whole_copies",
]  # fmt: skip

T = TypeVar("T")

UNDO = ".undo"
REDO = "redo"
VERSION = ".version"
LOCK = ".lock"
#: Who holds the store alone, and since when (beside the lock, which may not be read).
HOLDER = ".holder"
#: The door before the lock: a call that will change the store holds it while it waits,
#: and a reading passes through it first.
DOOR = ".door"
BUSY = ".busy"
FILES = ".files"
#: The system (a plain text: the type checkers do not take a branch of another system as unreachable).
SYSTEM: str = str(sys.platform)


def io_text(e: OSError) -> str:
    """An error of the file system as Rust's `io::Error` writes it."""
    if e.errno is None:
        return str(e)
    return f"{e.strerror} (os error {e.errno})"


def io_err(e: OSError, what: str, path: Path) -> StoreError:
    """`io(r, what, path)` of the Rust store: the error said with what was done and where."""
    return StoreError(f"{what} {path}: {io_text(e)}")


def _read_text(path: Path) -> str | None:
    try:
        return path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None


def parse_u64(text: str) -> int | None:
    t = text.strip()
    if not t or not t.lstrip("+").isdigit() or not t.isascii():
        return None
    n = int(t)
    return n if n < 1 << 64 else None


def version(dir_: Path) -> int:
    """How often the store has changed (a change, an undo and a redo each count one up)."""
    text = _read_text(dir_ / UNDO / VERSION)
    return (parse_u64(text) if text is not None else None) or 0


def count_up(dir_: Path) -> None:
    """One change more."""
    with contextlib.suppress(OSError):
        put(dir_ / UNDO / VERSION, str(version(dir_) + 1))


class Access(Enum):
    """How a call uses a store: it only reads it, or it needs it alone."""

    READ = "read"
    ALONE = "alone"


class Held:
    """A store held for a call: while it lives, no other program changes the store.

    `here` is False where holding is not possible (a folder that cannot be written): then
    nothing is held.
    """

    def __init__(self, file: int | None, *, here: bool) -> None:
        self._file = file
        self.here = here

    def release(self) -> None:
        """Let go of the store."""
        if self._file is not None:
            os.close(self._file)
            self._file = None


def patience() -> float:
    """How long a call waits for a store another program holds (`XL_LOCK_WAIT`, seconds)."""
    try:
        return float(os.environ.get("XL_LOCK_WAIT", "30"))
    except ValueError:
        return 30.0


def now_secs() -> int:
    """Seconds since 1970."""
    return int(time.time())


def _locking() -> Callable[[int, int, int], None]:
    """`msvcrt.locking` (Windows): typed here, as the type checkers see no `msvcrt` on other systems."""
    locking: Callable[[int, int, int], None] = getattr(importlib.import_module("msvcrt"), "locking")  # noqa: B009
    return locking


#: `msvcrt.LK_UNLCK` and `msvcrt.LK_NBLCK`.
_LK_UNLCK, _LK_NBLCK = 0, 2


def _try_lock(fd: int, *, alone: bool) -> bool:
    """`File::try_lock` (alone) or `try_lock_shared`: False where another holds it.

    On Windows the first byte, alone either way (`msvcrt` has no shared lock): Rust's
    `LockFileEx` holds every byte, so the two keep out each other.
    """
    if SYSTEM == "win32":
        os.lseek(fd, 0, os.SEEK_SET)
        try:
            _locking()(fd, _LK_NBLCK, 1)
        except OSError:
            return False
        return True
    import fcntl  # noqa: PLC0415 - not on Windows

    try:
        fcntl.flock(fd, (fcntl.LOCK_EX if alone else fcntl.LOCK_SH) | fcntl.LOCK_NB)
    except BlockingIOError:
        return False
    return True


def _unlock(fd: int) -> None:
    if SYSTEM == "win32":
        os.lseek(fd, 0, os.SEEK_SET)
        _locking()(fd, _LK_UNLCK, 1)
        return
    import fcntl  # noqa: PLC0415 - not on Windows

    fcntl.flock(fd, fcntl.LOCK_UN)


def _open(path: Path, *, make: bool) -> int | None:
    try:
        return os.open(path, os.O_RDWR | os.O_CREAT) if make else os.open(path, os.O_RDONLY)
    except OSError:
        return None


def hold(dir_: Path, access: Access, by: str) -> Held:
    """Hold `dir_` for a call (see `Held`); a call that waits longer than `patience` is told who holds it."""
    alone = access == Access.ALONE
    undo = dir_ / UNDO
    path = undo / LOCK
    # A reader makes nothing: where there is no lock file, nobody of ours writes.
    if alone:
        with contextlib.suppress(OSError):
            undo.mkdir(parents=True, exist_ok=True)
    file = _open(path, make=alone)
    if file is None:
        if alone:
            raise StoreError(
                _said.said("not_writable", [str(dir_)], f"{dir_} cannot be changed here: its folder cannot be written")
            )
        return Held(None, here=False)
    start = time.monotonic()
    # Through the door first: held by who changes until the store is theirs, passed by
    # who reads (where there is no door, nobody of ours waits to change the store).
    door = _open(undo / DOOR, make=alone)
    through = door is None
    try:
        while True:
            if door is not None and not through:
                if _try_lock(door, alone=alone):
                    through = True
                    if not alone:
                        _unlock(door)
                    continue
            elif _try_lock(file, alone=alone):
                break
            if time.monotonic() - start < patience():
                time.sleep(0.02)
                continue
            holder = _read_text(undo / HOLDER) or ""
            who, _, since_text = holder.partition("\t")
            since = parse_u64(since_text) or 0
            ago = max(now_secs() - since, 0)
            who = who.strip() or "another program"
            os.close(file)
            raise StoreError(_said.said("held", [who, str(ago)], f"held by {who} for {ago} s: try again in a moment"))
        if alone:
            with contextlib.suppress(OSError):
                (undo / HOLDER).write_text(f"{by}\t{now_secs()}", encoding="utf-8")
    finally:
        # The store is held: the door is open again.
        if door is not None:
            os.close(door)
    held = Held(file, here=True)
    if alone:
        try:
            recover(dir_)
        except BaseException:
            held.release()
            raise
    return held


def recover(dir_: Path) -> None:
    """A change that was cut off (its program ended while it was under way) taken back.

    Called by who holds the store alone: nobody is changing it, so a `.busy` left behind
    belongs to a change that did not end; the store comes back as it was before it.
    """
    busy = dir_ / UNDO / BUSY
    n = _read_text(busy)
    if n is None:
        return
    last = undo_steps(dir_)
    if last and n.strip() == str(last[-1]):
        try:
            roll_back(dir_)
        except (StoreError, OSError) as e:
            raise StoreError(half_changed(dir_, "a change was cut off", str(e))) from None
    with contextlib.suppress(OSError):
        busy.unlink()


def half_changed(dir_: Path, why: str, err: str) -> str:
    """What is said where a change failed and taking it back failed too."""
    return f"{why}, and the store could not be put back as it was ({err}): {dir_} may be half changed"


class _Local(threading.local):
    def __init__(self) -> None:
        self.guarded: list[Path] = []
        #: What a call did, for the journal: written when it is done, with who did it.
        self.done: list[tuple[Path, str, str]] = []


LOCAL = _Local()


def is_guarded(dir_: Path) -> bool:
    """Whether a call on this thread holds the store."""
    return dir_ in LOCAL.guarded


def guarded(dir_: Path, access: Access, by: str, seen: int | None, f: Callable[[], T]) -> T:
    """A call on the store `dir_`, by one program at a time where it changes the store.

    A call that needs the store alone is refused if `seen` (the version the caller last
    read) is not the store's. The change it makes is signed with `by`. Calls inside a call
    on the same store go through.
    """
    if is_guarded(dir_):
        return f()
    # (A store that is made by this call has nobody else at it yet.)
    if not dir_.is_dir():
        out = f()
        sign(dir_, by)
        return out
    held = hold(dir_, access, by)
    LOCAL.guarded.append(dir_)
    before_ = version(dir_)
    try:
        if seen is not None and access == Access.ALONE and seen != before_:
            last = next(iter(undoable(dir_)), "")
            first = next(iter(steps(dir_)), None)
            by_last = "" if first is None else first[1]
            who = f" by {by_last}" if by_last else ""
            msg = _said.said("changed_meanwhile", [by_last, last], f"changed meanwhile{who}: {last}")
            raise StoreError(msg)
        return f()
    finally:
        changed_now = version(dir_) != before_
        if changed_now:
            sign(dir_, by)
        # What it did goes into the journal, if it did it (a change that failed did nothing).
        mine = [(kind, what) for d, kind, what in LOCAL.done if d == dir_]
        LOCAL.done = [x for x in LOCAL.done if x[0] != dir_]
        if changed_now:
            for kind, what in mine:
                _journal.write_journal(dir_, kind, what, by)
            # The state this program made: what another program writes is told from it.
            _journal.keep_own(dir_)
        LOCAL.guarded = [d for d in LOCAL.guarded if d != dir_]
        held.release()


def step(dir_: Path, what: str, f: Callable[[], T]) -> T:
    """A change of a store as one step: the state before it is kept, and comes back if the change fails."""
    remember(dir_, what)
    busy = dir_ / UNDO / BUSY
    last = undo_steps(dir_)
    with contextlib.suppress(OSError):
        busy.write_text("" if not last else str(last[-1]), encoding="utf-8")
    try:
        out = f()
    except BaseException as e:
        try:
            roll_back(dir_)
        except (StoreError, OSError) as err:
            # (`.busy` stays: the next change tries again, and a reading reads the state before.)
            raise StoreError(half_changed(dir_, str(e), str(err))) from e
        with contextlib.suppress(OSError):
            busy.unlink()
        raise
    with contextlib.suppress(OSError):
        busy.unlink()
    return out


def underway(dir_: Path) -> tuple[Path, int] | None:
    """While a change is under way: the state before it, kept for undo, and the version it was."""
    n = _read_text(dir_ / UNDO / BUSY)
    if n is None:
        return None
    state = dir_ / UNDO / n.strip()
    return (state, max(version(dir_) - 1, 0)) if n.strip() and state.is_dir() else None


def held_alone(dir_: Path) -> bool:
    """Whether a reading of the store would have to wait: another call holds it alone."""
    fd = _open(dir_ / UNDO / LOCK, make=False)
    if fd is None:
        return False
    try:
        if _try_lock(fd, alone=False):
            _unlock(fd)
            return False
        return True
    finally:
        os.close(fd)


def changed(dir_: Path, by: str, seen: int | None, what: str, f: Callable[[], T]) -> T:
    """`guarded` and `step` together: the change of a store by `by`, refused if the store is not at `seen`."""
    return guarded(dir_, Access.ALONE, by, seen, lambda: step(dir_, what, f))


def empty_but_history(dir_: Path) -> None:
    """Everything of a store taken away but its history."""
    try:
        entries = list(os.scandir(dir_))
    except OSError as e:
        raise io_err(e, "cannot read", dir_) from e
    for entry in entries:
        if entry.name == UNDO:
            continue
        path = Path(entry.path)
        try:
            if path.is_dir():
                shutil.rmtree(path)
            else:
                path.unlink()
        except OSError as err:
            raise io_err(err, "cannot remove", path) from err


_MADE = [0]


def opened(dir_: Path, by: str, what: str, f: Callable[[Path], T]) -> T:
    """A file opened (again) into the store `dir_`, made by `f`.

    A store that is there is emptied but for its history and made anew as one step; a new
    one is made beside its place and put there in one go.
    """
    if dir_.is_dir():

        def anew() -> T:
            empty_but_history(dir_)
            return f(dir_)

        return changed(dir_, by, None, what, anew)
    _MADE[0] += 1
    fresh = dir_.with_name(f"{dir_.name}.new~{time.time_ns()}-{_MADE[0] - 1}")
    shutil.rmtree(fresh, ignore_errors=True)
    try:
        fresh.mkdir(parents=True)
    except OSError as e:
        raise io_err(e, "cannot make", fresh) from e
    try:
        out = f(fresh)
    except BaseException:
        shutil.rmtree(fresh, ignore_errors=True)
        raise
    try:
        fresh.rename(dir_)
    except OSError:
        shutil.rmtree(fresh, ignore_errors=True)
        raise StoreError(f"{dir_} was made meanwhile by someone else: open it") from None
    sign(dir_, by)
    _journal.keep_own(dir_)
    return out


def roll_back(dir_: Path) -> None:
    """Take back the last step without keeping anything to redo: a change that failed."""
    if bring_back(dir_, dir_ / UNDO) is not None:
        with contextlib.suppress(OSError):
            put(dir_ / UNDO / VERSION, str(max(version(dir_) - 1, 0)))


def user() -> str:
    """Who works at this machine."""
    return os.environ.get("USER") or os.environ.get("USERNAME") or ""


def sign(dir_: Path, by: str) -> None:
    """Who made the last change, where it does not say so yet."""
    last = undo_steps(dir_)
    if last:
        at = dir_ / UNDO / str(last[-1]) / ".by"
        if not at.exists() and by:
            with contextlib.suppress(OSError):
                at.write_text(by, encoding="utf-8")


def steps(dir_: Path) -> list[tuple[int, str]]:
    """When each change that can be undone was made and by whom, the last first."""

    def read(n: int, name: str) -> str:
        return _read_text(dir_ / UNDO / str(n) / name) or ""

    return [(parse_u64(read(n, ".at")) or 0, read(n, ".by")) for n in reversed(undo_steps(dir_))]


def put(path: Path, data: str | bytes) -> None:
    """Write a file of a store: beside its place first, then into it in one step (raises `OSError`)."""
    raw = data.encode("utf-8") if isinstance(data, str) else data
    # The same bytes again: the file stays the one it is.
    try:
        if path.read_bytes() == raw:
            return
    except OSError:
        pass
    at = beside(path)
    at.write_bytes(raw)
    synced(at)
    at.replace(path)


def synced(path: Path) -> None:
    """What was written to `path` is on the disk (before it takes its place: a crash leaves no empty file)."""
    fd = os.open(path, os.O_RDWR)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def beside(path: Path) -> Path:
    """Where a file is written before it takes its place."""
    return path.with_name(path.name + ".new~")


class _Flags:
    def __init__(self) -> None:
        #: That a file of a kept state had to be copied whole (see `copies`).
        self.copied = False


FLAGS = _Flags()


def _clone(from_: Path, to: Path) -> bool:
    """A clone of `from_` at `to`; False where the file system has none."""
    if SYSTEM == "darwin":
        libc = ctypes.CDLL(None, use_errno=True)
        clonefile = libc.clonefile
        clonefile.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_uint32]
        clonefile.restype = ctypes.c_int
        return int(clonefile(os.fsencode(from_), os.fsencode(to), 0)) == 0
    if SYSTEM == "linux":  # pragma: no cover - tested where the tests run on Linux
        import fcntl  # noqa: PLC0415

        ficlone = 0x40049409
        try:
            with from_.open("rb") as src, to.open("wb") as dst:
                fcntl.ioctl(dst.fileno(), ficlone, src.fileno())
        except OSError:
            with contextlib.suppress(OSError):
                to.unlink()
            return False
        return True
    return False  # pragma: no cover - other systems


def keep_file(from_: Path, to: Path) -> None:
    """A file of a store as a file of a kept state: a clone, else a hard link, else a copy."""
    with contextlib.suppress(OSError):
        to.unlink()
    if "XL_NO_CLONE" not in os.environ and _clone(from_, to):
        return
    try:
        os.link(from_, to)
    except OSError:
        pass
    else:
        return
    FLAGS.copied = True
    shutil.copyfile(from_, to)


def copy_all(from_: Path, to: Path) -> None:
    """The files of a directory in another, as they are (raises `OSError`)."""
    to.mkdir(parents=True, exist_ok=True)
    for e in list(os.scandir(from_)):
        path, name = Path(e.path), e.name
        if path.is_dir() and name != UNDO:
            copy_all(path, to / name)
        elif path.is_file():
            keep_file(path, to / name)


def list_files(dir_: Path, base: Path, out: list[str]) -> None:
    """The files of a kept state with their size and time, as lines `rel<TAB>size<TAB>nanos`."""
    try:
        entries = list(os.scandir(dir_))
    except OSError:
        return
    for e in entries:
        path = Path(e.path)
        if path.is_dir():
            list_files(path, base, out)
        elif not e.name.startswith("."):
            try:
                m = path.stat()
            except OSError:
                continue
            rel = path.relative_to(base).as_posix() if path.is_relative_to(base) else str(path)
            out.append(f"{rel}\t{m.st_size}\t{m.st_mtime_ns}\n")


def listed(dir_: Path) -> str:
    """`list_files` of a directory as one text."""
    out: list[str] = []
    list_files(dir_, dir_, out)
    return "".join(out)


def whole_copies() -> bool:
    """Whether the place the files are kept in holds each state as a whole copy (`XL_WHOLE_COPIES`)."""
    return "XL_WHOLE_COPIES" in os.environ


def intact(state: Path) -> bool:
    """Whether a kept state is as it was kept: no program wrote into one of its files in place."""
    if whole_copies():
        return True
    was = _read_text(state / FILES)
    if was is None:
        return True
    return sorted(was.splitlines()) == sorted(listed(state).splitlines())


def steps_in(dir_: Path) -> list[int]:
    """The numbered steps in a directory, in order."""
    try:
        names = [e.name for e in os.scandir(dir_)]
    except OSError:
        return []
    return sorted(n for name in names if (n := _parse_u64_name(name)) is not None)


def _parse_u64_name(name: str) -> int | None:
    # (`str::parse::<u64>`: digits, a `+` before them allowed.)
    return parse_u64(name) if name == name.strip() else None


def undo_steps(dir_: Path) -> list[int]:
    """The steps kept for undo."""
    return steps_in(dir_ / UNDO)


def _write(path: Path, text: str) -> None:
    with contextlib.suppress(OSError):
        path.write_text(text, encoding="utf-8")


def keep(dir_: Path, stack: Path, what: str) -> None:
    """The state of `dir_` as it is, kept as the next step of `stack`."""
    have = steps_in(stack)
    to = stack / str(have[-1] + 1 if have else 0)
    try:
        copy_all(dir_, to)
    except OSError as e:
        raise io_err(e, "cannot keep a copy in", to) from e
    _write(to / FILES, listed(to))
    try:
        (to / ".what").write_text(what, encoding="utf-8")
    except OSError as e:  # pragma: no cover - the folder was just made
        raise io_err(e, "cannot write in", to) from e
    _write(to / ".at", str(now_secs()))
    with contextlib.suppress(OSError):
        (to / ".by").unlink()
    for old in list(reversed(have))[199:]:
        shutil.rmtree(stack / str(old), ignore_errors=True)
    if FLAGS.copied:
        FLAGS.copied = False
        _write(dir_ / UNDO / ".copies", "")
    # What the steps take, under its limit: the oldest go first (the last stays).
    limit = undo_limit()
    left = steps_in(stack)
    while len(left) > 1 and kept_bytes(dir_) > limit:
        shutil.rmtree(stack / str(left.pop(0)), ignore_errors=True)


def bring_back(dir_: Path, stack: Path) -> str | None:
    """The last step of `stack` in place of what `dir_` holds; what the step was."""
    have = steps_in(stack)
    if not have:
        return None
    from_ = stack / str(have[-1])
    what = _read_text(from_ / ".what") or ""
    empty_but_history(dir_)
    try:
        copy_all(from_, dir_)
    except OSError as e:
        raise io_err(e, "cannot bring back", dir_) from e
    for name in (".what", ".at", ".by", FILES):
        with contextlib.suppress(OSError):
            (dir_ / name).unlink()
    shutil.rmtree(from_, ignore_errors=True)
    return what


def remember(dir_: Path, what: str) -> None:
    """Keep the state of a store as it is, to come back to with `undo`; `what` says what is about to change."""
    shutil.rmtree(dir_ / UNDO / REDO, ignore_errors=True)
    keep(dir_, dir_ / UNDO, what)
    count_up(dir_)
    kind = "restore" if what.startswith("version ") else "outside" if what == "files from outside" else "change"
    _journal.journal(dir_, kind, what)


def kept_bytes(dir_: Path) -> int:
    """How many bytes the steps kept for undo and redo take (each file once)."""
    seen: set[tuple[str, str, str]] = set()
    total = 0
    undo_ = dir_ / UNDO
    for stack in (undo_, undo_ / REDO):
        for n in steps_in(stack):
            for line in (_read_text(stack / str(n) / FILES) or "").splitlines():
                parts = line.split("\t")
                if len(parts) == 3:
                    key = (parts[0], parts[1], parts[2])
                    if key not in seen:
                        seen.add(key)
                        total += parse_u64(parts[1]) or 0
    return total


def undo_limit() -> int:
    """What the steps of undo may take at most (`XL_UNDO_BYTES`, else 2 GB)."""
    return parse_u64(os.environ.get("XL_UNDO_BYTES", "")) or 2_000_000_000


def copies(dir_: Path) -> bool:
    """Whether the history of `dir_` keeps whole copies of its files."""
    return whole_copies() or (dir_ / UNDO / ".copies").exists()


def before(dir_: Path, back: int) -> Path | None:
    """The state of a store before one of its last changes (`back` 1: before the last one)."""
    have = undo_steps(dir_)
    if back < 1 or back > len(have):
        return None
    return dir_ / UNDO / str(have[-back])


_TRIES = [0]


def tried(dir_: Path, f: Callable[[Path], T]) -> T:
    """What `f` makes of a copy of the store, which is gone afterwards."""
    _TRIES[0] += 1
    copy = dir_ / UNDO / f"try-{time.time_ns()}-{_TRIES[0] - 1}"
    shutil.rmtree(copy, ignore_errors=True)
    try:
        copy_all(dir_, copy)
    except OSError as e:
        shutil.rmtree(copy, ignore_errors=True)
        raise io_err(e, "cannot keep a copy in", copy) from e
    try:
        return f(copy)
    finally:
        shutil.rmtree(copy, ignore_errors=True)


def undoable(dir_: Path) -> list[str]:
    """What can be undone, the last change first."""
    return [_read_text(dir_ / UNDO / str(n) / ".what") or "" for n in reversed(undo_steps(dir_))]


def redoable(dir_: Path) -> list[str]:
    """What was undone and can be done again, the last first."""
    stack = dir_ / UNDO / REDO
    return [_read_text(stack / str(n) / ".what") or "" for n in reversed(steps_in(stack))]


def undo(dir_: Path) -> str | None:
    """Bring back the state before the last change; what was undone, or None."""
    have = undo_steps(dir_)
    if not have:
        return None
    state = dir_ / UNDO / str(have[-1])
    what = _read_text(state / ".what") or ""
    if not intact(state):
        raise StoreError(
            _said.said(
                "damaged_step",
                [what],
                f"the state before {debug(what)} cannot be brought back: another program wrote into the files of "
                "the data in place, which changed the state kept with them (this file system keeps no copies of its "
                "own)",
            )
        )
    keep(dir_, dir_ / UNDO / REDO, what)
    count_up(dir_)
    _journal.journal(dir_, "undo", what)
    return bring_back(dir_, dir_ / UNDO)


def redo(dir_: Path) -> str | None:
    """Do again what `undo` took back last; what it was, or None."""
    stack = dir_ / UNDO / REDO
    have = steps_in(stack)
    if not have:
        return None
    what = _read_text(stack / str(have[-1]) / ".what") or ""
    keep(dir_, dir_ / UNDO, what)
    count_up(dir_)
    _journal.journal(dir_, "redo", what)
    return bring_back(dir_, stack)
