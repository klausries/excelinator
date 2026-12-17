# SPDX-License-Identifier: MIT OR Apache-2.0
"""Document properties (`wb.properties`, docProps/core.xml).

Title, subject, author (`creator`), keywords, description, dates and the rest of Dublin Core
and OPC. Behaves like openpyxl's `DocumentProperties` (same names and defaults: creator
"openpyxl", created and modified now; modified is set when saving). Elements the class does
not know are kept as read.
"""

from __future__ import annotations

import datetime as dt
import re
import xml.etree.ElementTree as ET

from typing_extensions import override

from xlframes.openpyxl._serial import esc

__all__ = ["DocumentProperties"]

CP = "http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
DC = "http://purl.org/dc/elements/1.1/"
DCTERMS = "http://purl.org/dc/terms/"
XSI = "http://www.w3.org/2001/XMLSchema-instance"
_PREFIX = {CP: "cp", DC: "dc", DCTERMS: "dcterms", XSI: "xsi"}

# (attribute, namespace, element) in openpyxl's order.
_FIELDS = (
    ("creator", DC, "creator"), ("title", DC, "title"), ("description", DC, "description"),
    ("subject", DC, "subject"), ("identifier", DC, "identifier"), ("language", DC, "language"),
    ("created", DCTERMS, "created"), ("modified", DCTERMS, "modified"), ("lastModifiedBy", CP, "lastModifiedBy"),
    ("category", CP, "category"), ("contentStatus", CP, "contentStatus"), ("version", CP, "version"),
    ("revision", CP, "revision"), ("keywords", CP, "keywords"), ("lastPrinted", CP, "lastPrinted"),
)  # fmt: skip
_DATES = ("created", "modified", "lastPrinted")
_MODIFIED = re.compile(r"(<(?:[A-Za-z_][\w.-]*:)?modified\b[^>]*>)[^<]*(</(?:[A-Za-z_][\w.-]*:)?modified>)")


def _now() -> dt.datetime:
    return dt.datetime.now(tz=dt.UTC).replace(tzinfo=None)


def _six_digits(m: re.Match[str]) -> str:
    return "." + (m.group(1) + "000000")[:6]


def _parse_date(text: str | None) -> dt.datetime | None:
    text = (text or "").strip()
    if not text:
        return None
    text = text.removesuffix("Z")
    # Files have any number of digits in fractions of a second (`22.00`, `22.8702135`).
    text = re.sub(r"\.(\d+)", _six_digits, text, count=1)
    try:
        value = dt.datetime.fromisoformat(text)
    except ValueError:
        return None
    if value.tzinfo is not None:
        value = value.astimezone(dt.UTC).replace(tzinfo=None)
    return value


def _stamp(value: dt.datetime) -> str:
    return value.replace(tzinfo=None).isoformat(timespec="seconds") + "Z"


class DocumentProperties:
    """The core document properties."""

    tagname = "coreProperties"

    def __init__(
        self,
        category: str | None = None,
        contentStatus: str | None = None,
        keywords: str | None = None,
        lastModifiedBy: str | None = None,
        lastPrinted: dt.datetime | None = None,
        revision: str | None = None,
        version: str | None = None,
        created: dt.datetime | None = None,
        creator: str | None = "openpyxl",
        description: str | None = None,
        identifier: str | None = None,
        language: str | None = None,
        modified: dt.datetime | None = None,
        subject: str | None = None,
        title: str | None = None,
    ) -> None:
        """The properties; created and modified default to now."""
        now = _now()
        self.category, self.contentStatus, self.keywords = category, contentStatus, keywords
        self.lastModifiedBy, self.lastPrinted, self.revision = lastModifiedBy, lastPrinted, revision
        self.version, self.creator = version, creator
        self.created: dt.datetime | None = created or now
        self.modified: dt.datetime | None = modified or now
        self.description, self.identifier, self.language = description, identifier, language
        self.subject, self.title = subject, title
        self._other: list[str] = []  # elements this class does not know, as XML

    @property
    def last_modified_by(self) -> str | None:
        """Who changed the file last."""
        return self.lastModifiedBy

    @last_modified_by.setter
    def last_modified_by(self, value: str | None) -> None:
        self.lastModifiedBy = value

    def _get(self, attr: str) -> object:
        value: object = getattr(self, attr)
        return value

    @override
    def __eq__(self, other: object) -> bool:
        """The same properties and the same unknown elements."""
        return (
            isinstance(other, DocumentProperties)
            and type(other) is type(self)
            and all(self._get(f[0]) == other._get(f[0]) for f in _FIELDS)
            and self._other == other._other
        )

    __hash__ = None  # type: ignore[assignment]  # mutable: not hashable, as with __eq__ alone in xlcells

    @override
    def __repr__(self) -> str:
        """The properties that are set."""
        parts = ", ".join(f"{f[0]}={self._get(f[0])!r}" for f in _FIELDS if self._get(f[0]) is not None)
        return f"<DocumentProperties {parts}>"

    def _xml(self) -> str:
        head = (
            f'<cp:coreProperties xmlns:cp="{CP}" xmlns:dc="{DC}" xmlns:dcterms="{DCTERMS}" '
            f'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="{XSI}">'
        )
        x = [head]
        for attr, ns, name in _FIELDS:
            value = self._get(attr)
            if value is None:
                continue
            tag = f"{_PREFIX[ns]}:{name}"
            if attr in _DATES:
                text = _stamp(value) if isinstance(value, dt.datetime) else str(value)
                kind = ' xsi:type="dcterms:W3CDTF"' if ns == DCTERMS else ""
                x.append(f"<{tag}{kind}>{text}</{tag}>")
            else:
                x.append(f"<{tag}>{esc(value, quote=False)}</{tag}>")
        x.extend(self._other)
        x.append("</cp:coreProperties>")
        return "".join(x)

    @classmethod
    def _from_xml(cls, xml: str) -> DocumentProperties:
        root = ET.fromstring(xml)  # noqa: S314 - a part of a file the reader of xlframes read
        # As openpyxl: what the file leaves out takes the defaults (author "openpyxl", created and modified now).
        obj = cls()
        # By local name: some writers put cp: elements under dc: (as openpyxl, accepted).
        known = {name: attr for attr, _ns, name in _FIELDS}
        for child in root:
            attr = known.get(child.tag.rsplit("}", 1)[-1])
            if attr is None:
                obj._other.append(ET.tostring(child, encoding="unicode"))
            elif attr in _DATES:
                value = _parse_date(child.text)
                if value is not None or attr == "lastPrinted":
                    setattr(obj, attr, value)
            else:
                setattr(obj, attr, child.text or None)
        return obj

    def _key(self, dates: bool = True) -> tuple[object, ...]:
        return tuple(self._get(f[0]) for f in _FIELDS if dates or f[0] not in {"created", "modified"}) + tuple(
            self._other
        )

    def _xml_onto(self, raw: str) -> str:
        """The XML as read with only the modification time changed, if nothing else changed; else the object's XML."""
        try:
            before = DocumentProperties._from_xml(raw)
        except ET.ParseError:
            return self._xml()
        if (
            any(before._get(f[0]) != self._get(f[0]) for f in _FIELDS if f[0] != "modified")
            or before._other != self._other
        ):
            return self._xml()
        if self.modified is None or len(_MODIFIED.findall(raw)) != 1:
            return self._xml()
        stamp = _stamp(self.modified)
        return _MODIFIED.sub(lambda m: m.group(1) + stamp + m.group(2), raw)

    @classmethod
    def from_tree(cls, node: ET.Element) -> DocumentProperties:
        """The properties of an element of a parsed tree."""
        return cls._from_xml(ET.tostring(node, encoding="unicode"))
