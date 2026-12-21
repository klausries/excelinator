# SPDX-License-Identifier: MIT OR Apache-2.0
"""What a file written anew lacks of the file it was read from (Python only, no Rust module).

A workbook is written onto the file it was read from, so that what this package does not cover
stays as it was. Where that cannot be done (a table added or made longer, say), the file is
written anew, and parts this package does not write are left behind. This module names them,
so that the facade can say so instead of losing them without a word.
"""

from __future__ import annotations

import io
import re
import warnings
import zipfile

__all__ = ["LostPartsWarning", "lost_parts", "warn_lost"]

#: The kinds of parts, by their names in the package, as a reader names them.
KINDS: tuple[tuple[str, re.Pattern[str]], ...] = tuple(
    (kind, re.compile(pattern))
    for kind, pattern in (
        ("VBA macros", r"vbaProject\.bin$"),
        ("pivot tables", r"/pivotTables/[^/]+\.xml$"),
        ("pivot caches", r"/pivotCache/pivotCacheDefinition[^/]*\.xml$"),
        ("charts", r"/charts/chart[^/]*\.xml$"),
        ("chart sheets", r"/chartsheets/[^/]+\.xml$"),
        ("drawings", r"/drawings/drawing[^/]*\.xml$"),
        ("images and media", r"/media/[^/]+$"),
        ("embedded objects", r"/embeddings/[^/]+$"),
        ("external links", r"/externalLinks/[^/]+\.xml$"),
        ("slicers", r"/slicers/[^/]+\.xml$"),
        ("timelines", r"/timelines/[^/]+\.xml$"),
        ("query tables", r"/queryTables/[^/]+\.xml$"),
        ("data connections", r"/connections\.xml$"),
        ("custom XML", r"^customXml/item\d*\.xml$"),
        ("ActiveX controls", r"/activeX/[^/]+\.xml$"),
        ("form controls", r"/ctrlProps/[^/]+\.xml$"),
        ("printer settings", r"/printerSettings/[^/]+$"),
        ("threaded comments", r"/threadedComments/[^/]+\.xml$"),
    )
)


class LostPartsWarning(UserWarning):
    """A workbook was written anew and lacks parts of the file it was read from."""


def _counts(data: bytes) -> dict[str, int]:
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            names = z.namelist()
    except zipfile.BadZipFile:
        return {}
    return {kind: n for kind, pattern in KINDS if (n := sum(1 for name in names if pattern.search(name)))}


def lost_parts(original: bytes, data: bytes) -> list[str]:
    """The kinds of parts `data` has fewer of than `original`, as `"2 of 2 pivot tables"`."""
    after = _counts(data)
    return [
        f"{n - after.get(kind, 0)} of {n} {kind}" for kind, n in _counts(original).items() if after.get(kind, 0) < n
    ]


def warn_lost(original: bytes, data: bytes) -> None:
    """Warn (`LostPartsWarning`) when the file written anew lacks parts of the original."""
    lost = lost_parts(original, data)
    if lost:
        msg = (
            "the workbook could not be written onto the file it was read from and was written anew; "
            f"it no longer has: {', '.join(lost)}"
        )
        warnings.warn(msg, LostPartsWarning, stacklevel=3)
