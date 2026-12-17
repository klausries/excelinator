# SPDX-License-Identifier: MIT OR Apache-2.0
"""The conditional formatting of a sheet: rules per cell range (openpyxl's `formatting.formatting`)."""

from __future__ import annotations

from collections.abc import Iterable, Iterator

from typing_extensions import override

from xlframes.openpyxl.worksheet.cell_range import CellRange, MultiCellRange

from .rule import Rule

__all__ = ["ConditionalFormatting", "ConditionalFormattingList"]


class ConditionalFormatting:
    """The rules for one set of ranges (`sqref`, alias `cells`)."""

    tagname = "conditionalFormatting"

    def __init__(
        self,
        sqref: str | Iterable[CellRange] | MultiCellRange = (),
        pivot: bool | None = None,
        cfRule: Iterable[Rule] = (),
        extLst: object = None,
    ) -> None:
        """The rules `cfRule` for the ranges `sqref`."""
        del extLst  # openpyxl's argument, not kept
        self.sqref = sqref if isinstance(sqref, MultiCellRange) else MultiCellRange(sqref)
        self.pivot = pivot
        self.cfRule = list(cfRule)

    @property
    def rules(self) -> list[Rule]:
        """The rules."""
        return self.cfRule

    @rules.setter
    def rules(self, value: list[Rule]) -> None:
        self.cfRule = value

    @property
    def cells(self) -> MultiCellRange:
        """The ranges."""
        return self.sqref

    @override
    def __eq__(self, other: object) -> bool:
        """Equal: for the same ranges."""
        return isinstance(other, ConditionalFormatting) and self.sqref == other.sqref

    @override
    def __hash__(self) -> int:
        """The hash of the ranges."""
        return hash(str(self.sqref))

    @override
    def __repr__(self) -> str:
        """`<ConditionalFormatting A1:B2>`."""
        return f"<{type(self).__name__} {self.sqref}>"

    def __contains__(self, coord: str | CellRange) -> bool:
        """Whether a cell or range lies in the ranges."""
        return coord in self.sqref


class ConditionalFormattingList:
    """Conditional formatting rules of a sheet, in the order they were added."""

    def __init__(self) -> None:
        """No rules."""
        self._cf_rules: dict[ConditionalFormatting, list[Rule]] = {}
        self.max_priority = 0

    def add(self, range_string: str | ConditionalFormatting, cfRule: object) -> None:
        """Add a rule (ColorScaleRule, FormulaRule, CellIsRule, ...); without a priority it gets the next one."""
        cf = ConditionalFormatting(range_string) if isinstance(range_string, str) else range_string
        if not isinstance(cfRule, Rule):
            raise ValueError("Only instances of openpyxl.formatting.rule.Rule may be added")  # noqa: TRY004 - openpyxl's error
        self.max_priority += 1
        if not cfRule.priority:
            cfRule.priority = self.max_priority
        self._cf_rules.setdefault(cf, []).append(cfRule)

    def __bool__(self) -> bool:
        """Whether there are rules."""
        return bool(self._cf_rules)

    def __len__(self) -> int:
        """The number of sets of ranges."""
        return len(self._cf_rules)

    def __iter__(self) -> Iterator[ConditionalFormatting]:
        """The sets of ranges, each with its rules."""
        for cf, rules in self._cf_rules.items():
            cf.rules = rules
            yield cf

    def __getitem__(self, key: str | ConditionalFormatting) -> list[Rule]:
        """The rules of ranges."""
        if isinstance(key, str):
            key = ConditionalFormatting(sqref=key)
        return self._cf_rules[key]

    def __delitem__(self, key: str) -> None:
        """Remove the rules of ranges."""
        del self._cf_rules[ConditionalFormatting(sqref=key)]

    def __setitem__(self, key: str | ConditionalFormatting, rule: object) -> None:
        """Add a rule for ranges."""
        self.add(key, rule)
