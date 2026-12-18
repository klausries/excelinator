# SPDX-License-Identifier: MIT OR Apache-2.0
# ruff: noqa: E501 - the cases are tables, one case a line
"""How the cells of a table are marked by rules (`xlframes.store._marks`), as the Rust engine marks them."""

from __future__ import annotations

import polars as pl
import pytest

from xlframes.store import _marks
from xlframes.store._said import StoreError


def frame() -> pl.DataFrame:
    return pl.DataFrame({
        "region": ["Nord", "Süd", "Nord", None], "betrag": [0, 50, 100, None], "f": [1.5, float("inf"), 2.5, 2.5],
    })  # fmt: skip


def test_rules_mark_the_rows_shown() -> None:
    # The Rust side's test.
    df = frame().head(3)
    note = {"columns": [
        {"name": "region", "rules": [{"kind": "duplicate", "fill": "#ffc7ce"}]},
        {"name": "betrag", "rules": [{"kind": "bar"}, {"kind": "scale", "colors": ["#000000", "#ffffff"]},
                                     {"kind": "top", "n": 1, "bold": True}]}],
        "row_rules": [{"when": "=betrag>60", "color": "#9c0006"}]}  # fmt: skip

    def when(_: str) -> pl.Series:
        return pl.Series([False, False, True])

    m = _marks.marks(df, note, [0, 1, 2], when)
    assert m["0"]["region"]["fill"] == "#ffc7ce"  # type: ignore[index]
    assert "region" not in m["1"]  # type: ignore[operator]
    assert m["1"]["betrag"] == {"bar": 0.5, "fill": "#808080"}  # type: ignore[index]
    assert m["2"]["betrag"]["bold"] is True  # type: ignore[index]
    assert m["2"]["region"]["color"] == "#9c0006"  # type: ignore[index]
    assert "0" not in _marks.marks(df, note, [1], when)


def test_every_kind_of_rule() -> None:
    note: dict[str, object] = {
        "row_rules": [{"bold": True}, {"when": "=x"}],
        "columns": [
            {"name": "missing", "rules": [{"kind": "bar"}]}, {"name": "f"}, {"rules": []},
            {"name": "f", "rules": [
                {"kind": "bar", "fill": "#123456"}, {"kind": "scale", "colors": ["#000000", "#ff0000", "#ffffff"]},
                {"kind": "scale", "colors": ["bad", "#ffffff"]}, {"kind": "when"}, {"kind": "when", "when": "=n"},
                {"kind": "top", "bottom": True, "fill": "#eeeeee"}, {"kind": "top", "n": 0}, {"kind": "glow"},
            ]},
            {"name": "region", "rules": [{"kind": "top"}, {"kind": "duplicate", "bold": False}]},
        ],
    }  # fmt: skip
    seen: list[str] = []

    def when(formula: str) -> pl.Series:
        seen.append(formula)
        return pl.Series([1.0, 0.0, None, 2.0]) if formula == "=n" else pl.Series([None, True, False, True])

    m = _marks.marks(frame(), note, [0, 1, 2, 3, 9], when)
    assert seen == ["=x", "=n"]
    # (A rule of rows without a formula, a rule that sets nothing: no mark.)
    assert m == {
        "0": {"f": {"bar": 0.0, "fill": "#eeeeee"}, "region": {"bold": False}},
        "2": {"f": {"bar": 1.0, "fill": "#eeeeee"}, "region": {"bold": False}},
        "3": {"f": {"bar": 1.0, "fill": "#eeeeee"}},
    }  # fmt: skip


def test_one_value_everywhere_is_at_the_top() -> None:
    df = pl.DataFrame({"v": [3, 3], "t": [None, None]}, schema={"v": pl.Int64, "t": pl.String})
    note = {"columns": [{"name": "v", "rules": [{"kind": "bar"}, {"kind": "top", "n": 5, "bold": True}]},
                        {"name": "t", "rules": [{"kind": "top"}]}]}  # fmt: skip
    m = _marks.marks(df, note, [0, 1], lambda _: pl.Series([True]))
    assert m == {"0": {"v": {"bar": 1.0, "bold": True}}, "1": {"v": {"bar": 1.0, "bold": True}}}


@pytest.mark.parametrize(("colors", "t", "out"), [
    (["#000000", "#ffffff"], 0.5, "#808080"), (["#000000", "#ffffff"], 2.0, "#ffffff"), (["#000000"], 0.5, "#000000"),
    ([], 0.5, None), (["#zz0000"], 0.5, None), (["#1ffffffff"], 0.5, None), (["+ff0000", "#00ff00"], 0.25, "#bf4000"),
    (["#000000", "#ffffff", "#000000"], 0.75, "#808080"), (["#000000", "#ffffff"], float("nan"), "#000000"),
])  # fmt: skip
def test_colours_between(colors: list[str], t: float, out: str | None) -> None:
    assert _marks.between(colors, t) == out


GOOD = [None, [], [{"kind": "bar"}, {"kind": "when", "when": "=a>1", "fill": "#ffeeee"}],
        [{"kind": "scale", "colors": ["#000000", "#ffffff"]}, {"kind": "top", "n": 3}, {"kind": "duplicate"}],
        [{"kind": "bar", "fill": 3}]]  # fmt: skip


@pytest.mark.parametrize("rules", GOOD)
def test_rules_written_as_they_must_be(rules: object) -> None:
    _marks.valid(rules)


BAD: list[tuple[object, str]] = [
    ({"kind": "bar"}, 'rules are a list: [{"kind": "bar"}, …]'),
    ([{"kind": "scale", "colors": ["#000000"]}], "a colour scale has two or three colours"),
    ([{"kind": "when", "when": "=a", "fill": "red"}], 'a colour is written #rrggbb: {"kind":"when","when":"=a","fill":"red"}'),
    ([{"kind": "bar", "color": "#ääääää"}], 'a colour is written #rrggbb: {"kind":"bar","color":"#ääääää"}'),
    ([{"kind": "when", "when": " "}], "a rule `when` has a formula of the row"),
    ([{"kind": "top", "n": 0}], "a rule `top` says how many: n"), ([{"kind": "top", "n": 2.0}], "a rule `top` says how many: n"),
    ([{"kind": "glow"}], '"glow" is no kind of rule; there are bar, scale, when, top, duplicate'),
    ([{}], "nothing is no kind of rule; there are bar, scale, when, top, duplicate"),
    ([3], "nothing is no kind of rule; there are bar, scale, when, top, duplicate"),
]  # fmt: skip


@pytest.mark.parametrize(("rules", "why"), BAD)
def test_rules_that_are_not_as_they_must_be(rules: object, why: str) -> None:
    with pytest.raises(StoreError) as e:
        _marks.valid(rules)
    assert str(e.value) == why


def test_rules_of_rows() -> None:
    _marks.valid_rows(None)
    _marks.valid_rows([{"when": "=a>1", "bold": True}])
    with pytest.raises(StoreError, match="rules of rows are a list"):
        _marks.valid_rows({"when": "=a"})
    with pytest.raises(StoreError, match="a rule of rows has a formula of the row: when"):
        _marks.valid_rows([{"when": ""}])
    with pytest.raises(StoreError, match="#rrggbb"):
        _marks.valid_rows([{"when": "=a", "fill": "red"}])


def test_json_values_as_serde_shows_them() -> None:
    assert _marks.shown([1, "a"]) == '[1,"a"]'
    assert _marks.shown(1.5) == "1.5"
    assert _marks.shown(None) == "null"
    assert _marks.shown(object()) == "null"
