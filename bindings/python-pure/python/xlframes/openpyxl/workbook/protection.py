# SPDX-License-Identifier: MIT OR Apache-2.0
"""Workbook protection (`wb.security`).

Structure, windows and revisions, with Excel's legacy password hash or a hash given by
name, salt and spin count.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET

from typing_extensions import override

from xlframes.openpyxl._serial import Element
from xlframes.openpyxl.worksheet.protection import hash_password

__all__ = ["DocumentSecurity", "FileSharing", "WorkbookProtection"]


class WorkbookProtection(Element):
    """The `workbookProtection` element; a password set by attribute is hashed, as in openpyxl."""

    tagname = "workbookProtection"
    _attrs = (
        ("workbookPassword", str, None), ("workbookPasswordCharacterSet", str, None), ("revisionsPassword", str, None),
        ("revisionsPasswordCharacterSet", str, None), ("lockStructure", bool, None), ("lockWindows", bool, None),
        ("lockRevision", bool, None), ("revisionsAlgorithmName", str, None), ("revisionsHashValue", str, None),
        ("revisionsSaltValue", str, None), ("revisionsSpinCount", int, None), ("workbookAlgorithmName", str, None),
        ("workbookHashValue", str, None), ("workbookSaltValue", str, None), ("workbookSpinCount", int, None),
    )  # fmt: skip
    workbookPassword: str | None
    workbookPasswordCharacterSet: str | None
    revisionsPassword: str | None
    revisionsPasswordCharacterSet: str | None
    lockStructure: bool | None
    lockWindows: bool | None
    lockRevision: bool | None
    revisionsAlgorithmName: str | None
    revisionsHashValue: str | None
    revisionsSaltValue: str | None
    revisionsSpinCount: int | None
    workbookAlgorithmName: str | None
    workbookHashValue: str | None
    workbookSaltValue: str | None
    workbookSpinCount: int | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name; passwords given in plain text are hashed."""
        workbook, revisions = kw.pop("workbookPassword", None), kw.pop("revisionsPassword", None)
        Element.__init__(self, *args, **kw)
        if workbook is not None:
            self.workbookPassword = str(workbook)
        if revisions is not None:
            self.revisionsPassword = str(revisions)

    @override
    def __setattr__(self, key: str, value: object) -> None:
        """As openpyxl: a password set by attribute is hashed."""
        if key in {"workbookPassword", "revisionsPassword"} and value is not None:
            value = hash_password(str(value))
        object.__setattr__(self, key, value)

    def set_workbook_password(self, value: str = "", already_hashed: bool = False) -> None:
        """Protect with a password; `already_hashed` takes the stored form."""
        object.__setattr__(self, "workbookPassword", value if already_hashed else hash_password(value))

    @property
    def workbook_password(self) -> str | None:
        """The hash of the workbook password."""
        return self.workbookPassword

    @workbook_password.setter
    def workbook_password(self, value: str) -> None:
        self.set_workbook_password(value)

    def set_revisions_password(self, value: str = "", already_hashed: bool = False) -> None:
        """Protect revisions with a password; `already_hashed` takes the stored form."""
        object.__setattr__(self, "revisionsPassword", value if already_hashed else hash_password(value))

    @property
    def revision_password(self) -> str | None:
        """The hash of the revisions password."""
        return self.revisionsPassword

    @revision_password.setter
    def revision_password(self, value: str) -> None:
        self.set_revisions_password(value)

    @classmethod
    def from_tree(cls, node: ET.Element) -> WorkbookProtection:
        """The protection of an element of a parsed tree."""
        return cls._from_xml(ET.tostring(node, encoding="unicode"))


DocumentSecurity = WorkbookProtection


class FileSharing(Element):
    """The `fileSharing` element: read-only recommendation and reservation password."""

    tagname = "fileSharing"
    _attrs = (
        ("readOnlyRecommended", bool, None), ("userName", str, None), ("reservationPassword", str, None),
        ("algorithmName", str, None), ("hashValue", str, None), ("saltValue", str, None), ("spinCount", int, None),
    )  # fmt: skip
    readOnlyRecommended: bool | None
    userName: str | None
    reservationPassword: str | None
    algorithmName: str | None
    hashValue: str | None
    saltValue: str | None
    spinCount: int | None
