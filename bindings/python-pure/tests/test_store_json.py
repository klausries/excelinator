# SPDX-License-Identifier: MIT OR Apache-2.0
"""JSON as serde_json writes it: the outputs below were written by serde_json 1 (preserve_order, float_roundtrip)."""

from __future__ import annotations

import pytest

from xlframes.store._json import dumps, float_json, loads

FLOATS = [
    (0.1, "0.1"), (1.0, "1.0"), (1e15, "1000000000000000.0"), (1e16, "1e+16"),
    (123456789012345678.0, "1.2345678901234568e+17"), (1e20, "1e+20"), (0.0001, "0.0001"), (0.00001, "0.00001"),
    (-1.5e-5, "-0.000015"), (0.000001, "1e-6"), (1e-7, "1e-7"), (1.5e300, "1.5e+300"), (-2.5e-10, "-2.5e-10"),
    (5e-324, "5e-324"), (1.7976931348623157e308, "1.7976931348623157e+308"), (100.0, "100.0"), (-0.0, "-0.0"),
    (float("nan"), "null"), (float("inf"), "null"),
]  # fmt: skip


@pytest.mark.parametrize(("x", "text"), FLOATS)
def test_floats_are_written_as_ryu_writes_them(x: float, text: str) -> None:
    assert float_json(x) == text


def test_compact_and_pretty() -> None:
    assert dumps({"a": 'é\x01/\x7f\u2028"\\\n\r\t\b\f'}) == '{"a":"é\\u0001/\x7f\u2028\\"\\\\\\n\\r\\t\\b\\f"}'
    assert dumps([None, True, False, 3, 2.5, [], {}]) == "[null,true,false,3,2.5,[],{}]"
    assert (
        dumps({"a": [1, {"b": []}], "c": {}}, pretty=True)
        == '{\n  "a": [\n    1,\n    {\n      "b": []\n    }\n  ],\n  "c": {}\n}'
    )
    with pytest.raises(TypeError, match="no JSON value"):
        dumps([{1, 2}])
    assert loads('{"z":1,"a":[2]}') == {"z": 1, "a": [2]}
