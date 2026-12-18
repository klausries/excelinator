# SPDX-License-Identifier: MIT OR Apache-2.0
"""The notes of a workbook's regions (`xlframes.store._notes`), as the Rust engine writes them (`golden/notes.json`)."""

from __future__ import annotations

import base64
import json
import pathlib

import pytest

from xlframes.engine import run
from xlframes.store import _notes
from xlframes.store._json import dumps
from xlframes.xlsx import read_book

GOLDEN = json.loads((pathlib.Path(__file__).parent / "golden" / "notes.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("case", GOLDEN, ids=[c["name"] for c in GOLDEN])
def test_notes_as_rust_writes_them(case: dict[str, str]) -> None:
    book = read_book(base64.b64decode(case["xlsx"]))
    assert dumps(_notes.notes(run, book), pretty=True) == case["notes"]  # type: ignore[arg-type]
