# SPDX-License-Identifier: MIT OR Apache-2.0
"""A package being written: parts in order, relationships and content types (`xl_opc`, the writing side).

Parts keep their place when replaced and new ones go to the end, as in the Rust package;
relationships and content types are written as the Rust side writes them.
"""

from __future__ import annotations

import io
import zipfile
from dataclasses import dataclass, field

from ._package import Package, PackageError, Relationship, TargetMode, normalize_key, rels_part_for
from ._xml import Attrs, read_part

__all__ = ["CONTENT_TYPES_PART", "ContentTypes", "Parts", "Rels", "ascii_lower"]

CONTENT_TYPES_PART = "[Content_Types].xml"
_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'


_UPPER = str.maketrans("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz")


def ascii_lower(s: str) -> str:
    """ASCII letters in lower case, others as they are (for Rust's `eq_ignore_ascii_case`)."""
    return s.translate(_UPPER)


def _esc(s: str) -> str:
    return (
        s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
        .replace("\n", "&#10;").replace("\r", "&#13;").replace("\t", "&#9;")
    )  # fmt: skip


@dataclass
class Rels:
    """Relationships in document order, to be added to (`xl_opc::Relationships`)."""

    items: list[Relationship] = field(default_factory=list[Relationship])

    def by_id(self, rid: str) -> Relationship | None:
        """The relationship with that id."""
        return next((r for r in self.items if r.id == rid), None)

    def first_ending(self, suffix: str) -> Relationship | None:
        """The first relationship whose type ends with `suffix`."""
        return next((r for r in self.items if r.rel_type.endswith(suffix)), None)

    def add(self, rel_type: str, target: str, mode: TargetMode = TargetMode.INTERNAL) -> str:
        """Add a relationship with the next free `rIdN` and return its id."""
        n = len(self.items) + 1
        while self.by_id(f"rId{n}") is not None:
            n += 1
        rid = f"rId{n}"
        self.items.append(Relationship(id=rid, rel_type=rel_type, target=target, target_mode=mode))
        return rid

    def remove(self, rid: str) -> None:
        """Drop the relationships with that id."""
        self.items = [r for r in self.items if r.id != rid]

    def to_xml(self) -> str:
        """The relationships part."""
        body = "".join(
            f'<Relationship Id="{_esc(r.id)}" Type="{_esc(r.rel_type)}" Target="{_esc(r.target)}"'
            + (' TargetMode="External"' if r.target_mode is TargetMode.EXTERNAL else "")
            + "/>"
            for r in self.items
        )
        return f'{_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{body}</Relationships>'


class _Types:
    def __init__(self) -> None:
        self.root: str | None = None
        self.items: list[tuple[str, str, str]] = []

    def start(self, name: str, a: Attrs, /) -> None:
        if self.root is None:
            self.root = name
            return
        if name not in ("Default", "Override"):
            return
        key = a.get("Extension" if name == "Default" else "PartName")
        if key is None:
            raise PackageError(
                f"[Content_Types].xml: <{name}> without {'Extension' if name == 'Default' else 'PartName'}"
            )
        ct = a.get("ContentType")
        if ct is None:
            raise PackageError(f"[Content_Types].xml: <{name}> without ContentType")
        self.items.append((name, key, ct))

    def end(self, name: str, /) -> None:
        del name

    def text(self, text: str, /) -> None:
        del text


@dataclass
class ContentTypes:
    """`[Content_Types].xml`: (`Default`, extension, type) and (`Override`, part name, type) in order."""

    items: list[tuple[str, str, str]] = field(default_factory=list[tuple[str, str, str]])

    @staticmethod
    def parse(data: bytes) -> ContentTypes:
        """The content types of a package."""
        t = read_part(data, _Types)
        if t.root != "Types":
            raise PackageError("[Content_Types].xml: root element is not <Types>")
        return ContentTypes(t.items)

    def has_default(self, extension: str, *, ignore_case: bool) -> bool:
        """Whether there is a `Default` for the extension."""
        if ignore_case:
            want = ascii_lower(extension)
            return any(k == "Default" and ascii_lower(e) == want for k, e, _ in self.items)
        return any(k == "Default" and e == extension for k, e, _ in self.items)

    def set_override(self, part: str, content_type: str) -> None:
        """Set the content type of one part (adds or replaces an `Override`)."""
        key = normalize_key(part)
        for i, (kind, name, _) in enumerate(self.items):
            if kind == "Override" and normalize_key(name) == key:
                self.items[i] = (kind, name, content_type)
                return
        self.items.append(("Override", "/" + part.lstrip("/"), content_type))

    def drop_override(self, part: str) -> None:
        """Remove the `Override` of a part."""
        key = normalize_key(part)
        self.items = [x for x in self.items if not (x[0] == "Override" and normalize_key(x[1]) == key)]

    def to_xml(self) -> str:
        """The content types part."""
        body = "".join(
            f'<{k} {"Extension" if k == "Default" else "PartName"}="{_esc(a)}" ContentType="{_esc(b)}"/>'
            for k, a, b in self.items
        )
        return f'{_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">{body}</Types>'


class Parts:
    """The parts of a package: those of an original (read when asked) and those set since."""

    def __init__(self, source: Package | None = None) -> None:
        """A new package, or one on top of `source`."""
        self.source = source
        #: Lookup key -> (name as stored, bytes; None while it is the source's).
        self.entries: dict[str, tuple[str, bytes | None]] = {}
        if source is not None:
            for name in source.all_names:
                self.entries[normalize_key(name)] = (name, None)

    def contains(self, name: str) -> bool:
        """Whether the package has that part (or directory)."""
        return normalize_key(name) in self.entries

    def read(self, name: str) -> bytes:
        """The bytes of a part."""
        entry = self.entries.get(normalize_key(name))
        if entry is None:
            raise PackageError(f"no part {name!r}")
        stored, body = entry
        if body is not None:
            return body
        if self.source is None:  # pragma: no cover - entries without bytes come from a source
            raise PackageError(f"no part {name!r}")
        return self.source.read(stored)

    def set(self, name: str, data: bytes) -> None:
        """Replace a part (it keeps its place and stored name) or add one at the end."""
        key = normalize_key(name)
        old = self.entries.get(key)
        self.entries[key] = (name.lstrip("/") if old is None else old[0], data)

    def remove(self, name: str) -> None:
        """Remove a part."""
        self.entries.pop(normalize_key(name), None)

    def relationships(self, source_part: str) -> Rels:
        """The relationships of a part (none if it has no relationships part)."""
        name = rels_part_for(source_part)
        if not self.contains(name):
            return Rels()
        return Rels(list(Package.parse_rels(self.read(name)).items))

    def set_relationships(self, source_part: str, rels: Rels) -> None:
        """Write the relationships of a part."""
        self.set(rels_part_for(source_part), rels.to_xml().encode())

    def content_types(self) -> ContentTypes:
        """The content types."""
        return ContentTypes.parse(self.read(CONTENT_TYPES_PART))

    def set_content_types(self, ct: ContentTypes) -> None:
        """Write the content types."""
        self.set(CONTENT_TYPES_PART, ct.to_xml().encode())

    def parts(self) -> dict[str, bytes]:
        """Every part by its stored name, in package order (directories left out)."""
        return {stored: self.read(stored) for stored, _ in self.entries.values() if not stored.endswith("/")}

    def to_bytes(self) -> bytes:
        """The package as a zip file, deflated, with a fixed time stamp."""
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
            for stored, body in self.parts().items():
                info = zipfile.ZipInfo(stored, date_time=(1980, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(info, body)
        return out.getvalue()
