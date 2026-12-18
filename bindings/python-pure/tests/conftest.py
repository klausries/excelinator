# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every annotation of xlframes is checked at every call while the tests run, without numpy.

numpy is installed for the type checkers only (Polars names its types in signatures); xlframes
does not need it, and neither does Polars. Blocked here, a call that would need it (such as
`Series.to_numpy`) fails in the tests as it would where numpy is not installed.
"""

import importlib.abc
import importlib.machinery
import sys
from collections.abc import Sequence
from types import ModuleType

from beartype.claw import beartype_package
from typing_extensions import override


class _NoNumpy(importlib.abc.MetaPathFinder):
    """numpy cannot be imported: as if it were not installed."""

    @override
    def find_spec(
        self, fullname: str, path: Sequence[str] | None, target: ModuleType | None = None
    ) -> importlib.machinery.ModuleSpec | None:
        del path, target
        if fullname == "numpy" or fullname.startswith("numpy."):
            raise ModuleNotFoundError(f"No module named {fullname!r} (blocked in the tests)", name=fullname)
        return None


assert "numpy" not in sys.modules, "numpy was imported before the tests could block it"
sys.meta_path.insert(0, _NoNumpy())

# Every checked call adds a frame of beartype's: the parser's limit of 200 levels needs more room.
sys.setrecursionlimit(5000)

beartype_package("xlframes")
