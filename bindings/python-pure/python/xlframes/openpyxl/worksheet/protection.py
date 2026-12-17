# SPDX-License-Identifier: MIT OR Apache-2.0
"""Sheet protection (`ws.protection`) and Excel's password hash."""

from __future__ import annotations

from typing import ClassVar

from typing_extensions import override

from xlframes.openpyxl._serial import Element, Kind

__all__ = ["SheetProtection", "hash_password"]


def hash_password(plaintext_password: str = "") -> str:
    """Excel's legacy 16-bit password verifier (ECMA-376 part 4, 14.7.1), as hex text."""
    value = 0
    for position, char in enumerate(plaintext_password, 1):
        shifted = ord(char) << position
        value ^= (shifted & 0x7FFF) | (shifted >> 15)
    value ^= len(plaintext_password)
    value ^= 0xCE4B
    return format(value, "X")


class SheetProtection(Element):
    """What a protected sheet allows; setting `password` stores its hash and protects the sheet."""

    tagname = "sheetProtection"
    _attrs: ClassVar[tuple[tuple[str, Kind, object], ...]] = (
        ("selectLockedCells", bool, False), ("selectUnlockedCells", bool, False), ("algorithmName", str, None),
        ("sheet", bool, False), ("objects", bool, False), ("insertRows", bool, True), ("insertHyperlinks", bool, True),
        ("autoFilter", bool, True), ("scenarios", bool, False), ("formatColumns", bool, True),
        ("deleteColumns", bool, True), ("insertColumns", bool, True), ("pivotTables", bool, True),
        ("deleteRows", bool, True), ("formatCells", bool, True), ("saltValue", str, None), ("formatRows", bool, True),
        ("sort", bool, True), ("spinCount", int, None), ("password", str, None), ("hashValue", str, None),
    )  # fmt: skip
    selectLockedCells: bool | None
    selectUnlockedCells: bool | None
    algorithmName: str | None
    sheet: bool | None
    objects: bool | None
    insertRows: bool | None
    insertHyperlinks: bool | None
    autoFilter: bool | None
    scenarios: bool | None
    formatColumns: bool | None
    deleteColumns: bool | None
    insertColumns: bool | None
    pivotTables: bool | None
    deleteRows: bool | None
    formatCells: bool | None
    saltValue: str | None
    formatRows: bool | None
    sort: bool | None
    spinCount: int | None
    password: str | None
    hashValue: str | None

    def __init__(self, *args: object, **kw: object) -> None:
        """Attributes by position or name; a `password` protects the sheet."""
        password = kw.pop("password", None)
        Element.__init__(self, *args, **kw)
        if password is not None:
            self.set_password(str(password))

    def set_password(self, value: str = "", already_hashed: bool = False) -> None:
        """Protect the sheet with a password (stored as Excel's hash)."""
        object.__setattr__(self, "password", value if already_hashed else hash_password(value))
        self.enable()

    @override
    def __setattr__(self, name: str, value: object) -> None:
        if name == "password" and value is not None:
            self.set_password(str(value))
            return
        object.__setattr__(self, name, value)

    @override
    def _xml(self, tag: str | None = None) -> str:
        # As openpyxl: an unprotected sheet has no protection element.
        return Element._xml(self, tag) if self.sheet else ""

    def enable(self) -> None:
        """Protect the sheet."""
        self.sheet = True

    def disable(self) -> None:
        """Unprotect the sheet."""
        self.sheet = False

    @property
    def enabled(self) -> bool:
        """Whether the sheet is protected."""
        return bool(self.sheet)

    def __bool__(self) -> bool:
        """Whether the sheet is protected."""
        return bool(self.sheet)
