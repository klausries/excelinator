# SPDX-License-Identifier: MIT OR Apache-2.0
"""The tests run as if numpy were not installed (see conftest.py): xlframes must not need it."""

from __future__ import annotations

import importlib

import pytest


def test_numpy_cannot_be_imported() -> None:
    with pytest.raises(ModuleNotFoundError, match="blocked in the tests"):
        importlib.import_module("numpy")
    with pytest.raises(ModuleNotFoundError, match="blocked in the tests"):
        importlib.import_module("numpy.random")
