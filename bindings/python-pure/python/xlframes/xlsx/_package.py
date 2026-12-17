# SPDX-License-Identifier: MIT OR Apache-2.0
"""The package of a workbook: its parts in a zip file, and the relationships between them.

A port of `xl_opc` as far as reading goes: part names are compared without case, the
limits against zip bombs are the same, relationship targets resolve the same way.
"""

from __future__ import annotations

import io
import zipfile
import zlib
from enum import Enum

from pydantic import BaseModel, ConfigDict

from ._xml import Attrs, XmlError, walk

__all__ = ["Limits", "Package", "PackageError", "Relationship", "Relationships", "TargetMode", "normalize_key",
           "rels_part_for", "resolve_target"]  # fmt: skip


class PackageError(ValueError):
    """A file that is no package this reader takes."""


class Limits(BaseModel):
    """What a package may hold at most (against zip bombs)."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    max_entries: int = 100_000
    max_part_size: int = 2 << 30
    max_total_size: int = 8 << 30
    max_ratio: int = 2_000


def normalize_key(name: str) -> str:
    """The lookup key of a part name: no leading slash, forward slashes, ASCII lower case."""
    key = name.lstrip("/\\").replace("\\", "/")
    return "".join(c.lower() if c.isascii() else c for c in key)


def rels_part_for(source_part: str) -> str:
    """The name of the relationships part of `source_part` (the root is `_rels/.rels`)."""
    s = source_part.lstrip("/")
    i = s.rfind("/")
    if i < 0:
        return f"_rels/{s}.rels"
    return f"{s[:i]}/_rels/{s[i + 1 :]}.rels"


def resolve_target(source_part: str, target: str) -> str | None:
    """An internal relationship target against its source part; None where it leaves the root."""
    cut = len(target)
    for mark in "#?":
        i = target.find(mark)
        if 0 <= i < cut:
            cut = i
    t = target[:cut].replace("\\", "/")
    segments: list[str] = []
    if not t.startswith("/"):
        s = source_part.lstrip("/")
        i = s.rfind("/")
        if i >= 0:
            segments.extend(s[:i].split("/"))
    for seg in t.split("/"):
        if seg in ("", "."):
            continue
        if seg == "..":
            if not segments:
                return None
            segments.pop()
        else:
            segments.append(seg)
    return "/".join(segments)


class TargetMode(Enum):
    """Whether a relationship points into the package or out of it."""

    INTERNAL = "Internal"
    EXTERNAL = "External"


class Relationship(BaseModel):
    """One relationship of a part."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    id: str
    rel_type: str
    target: str
    target_mode: TargetMode


class Relationships(BaseModel):
    """The relationships of a part, in the order of the file."""

    model_config = ConfigDict(strict=True, frozen=True, extra="forbid")

    items: tuple[Relationship, ...] = ()

    def by_id(self, rid: str) -> Relationship | None:
        """The relationship with that id."""
        return next((r for r in self.items if r.id == rid), None)

    def first_ending(self, suffix: str) -> Relationship | None:
        """The first relationship whose type ends with `suffix`."""
        return next((r for r in self.items if r.rel_type.endswith(suffix)), None)


class _RelsReader:
    def __init__(self) -> None:
        self.root: str | None = None
        self.items: list[Relationship] = []

    def start(self, name: str, attrs: Attrs) -> None:
        if self.root is None:
            self.root = name
            return
        if name != "Relationship":
            return
        need = {k: attrs.get(k) for k in ("Id", "Type", "Target")}
        missing = [k for k, v in need.items() if v is None]
        if missing:
            raise PackageError(f"<Relationship> without {missing[0]}")
        mode = attrs.get("TargetMode")
        self.items.append(
            Relationship(
                id=need["Id"] or "",
                rel_type=need["Type"] or "",
                target=need["Target"] or "",
                target_mode=TargetMode.EXTERNAL
                if mode is not None and mode.lower() == "external"
                else TargetMode.INTERNAL,
            )
        )

    def end(self, name: str) -> None:
        pass

    def text(self, text: str) -> None:
        pass


def _parse_rels(data: bytes) -> Relationships:
    r = _RelsReader()
    try:
        walk(data, r)
    except XmlError as e:
        raise PackageError(str(e)) from e
    if r.root != "Relationships":
        raise PackageError("relationships part: root element is not <Relationships>")
    return Relationships(items=tuple(r.items))


class Package:
    """The parts of a zip package, read on demand."""

    def __init__(self, data: bytes, limits: Limits | None = None) -> None:
        """Open the zip file and check it against the limits."""
        self.limits = limits or Limits()
        try:
            self._zip = zipfile.ZipFile(io.BytesIO(data))
        except (zipfile.BadZipFile, ValueError) as e:
            raise PackageError(f"not a zip file: {e}") from e
        # Entries of the same name: the last one counts, as in the zip reader of the Rust side.
        infos = list({i.filename: i for i in self._zip.infolist()}.values())
        if len(infos) > self.limits.max_entries:
            raise PackageError(f"{len(infos)} entries, limit {self.limits.max_entries}")
        self._index: dict[str, zipfile.ZipInfo] = {}
        self.names: list[str] = []
        #: Every entry, directories included, in the order of the file.
        self.all_names: list[str] = []
        total = 0
        for info in infos:
            size, csize = info.file_size, info.compress_size
            if size > self.limits.max_part_size:
                raise PackageError(f"part {info.filename!r} declares {size} bytes")
            if size > (1 << 20) and csize > 0 and size // csize > self.limits.max_ratio:
                raise PackageError(f"part {info.filename!r} has compression ratio {size // csize}")
            total += size
            if total > self.limits.max_total_size:
                raise PackageError(f"package declares more than {self.limits.max_total_size} bytes")
            key = normalize_key(info.filename)
            if key in self._index:
                raise PackageError(f"duplicate part name {info.filename!r}")
            self._index[key] = info
            self.all_names.append(info.filename)
            if not info.is_dir():
                self.names.append(info.filename)

    def contains(self, name: str) -> bool:
        """Whether the package has that part."""
        return normalize_key(name) in self._index

    def read(self, name: str) -> bytes:
        """The bytes of a part."""
        info = self._index.get(normalize_key(name))
        if info is None:
            raise PackageError(f"no part {name!r}")
        cap = self.limits.max_part_size
        try:
            with self._zip.open(info) as f:
                out = f.read(cap + 1)
        except (zipfile.BadZipFile, zlib.error, EOFError, NotImplementedError, RuntimeError) as e:
            raise PackageError(f"part {name!r}: {e}") from e
        if len(out) > cap:  # pragma: no cover - the zip reader stops at the declared size, checked on opening
            raise PackageError(f"part {name!r} exceeds {cap} bytes")
        return out

    @staticmethod
    def parse_rels(data: bytes) -> Relationships:
        """A relationships part."""
        return _parse_rels(data)

    def relationships(self, source_part: str) -> Relationships:
        """The relationships of a part (none if it has no relationships part)."""
        rels = rels_part_for(source_part)
        if not self.contains(rels):
            return Relationships()
        return _parse_rels(self.read(rels))
