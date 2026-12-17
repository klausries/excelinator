# SPDX-License-Identifier: MIT OR Apache-2.0
# pyright: reportPrivateUsage=false
# (the tests read the XML the objects write, through their private `_xml` and `_from`)
# ruff: noqa: E501 - expected XML and reprs one to a line, as xlcells gives them
"""The style and rich-text objects of the openpyxl facade.

Expected values: the xlcells facade, run on the same expressions (the XML and reprs agree
character for character).
"""

from __future__ import annotations

from typing import cast

import pytest

from xlframes.openpyxl._rich import (
    CellRichText,
    InlineFont,
    PhoneticProperties,
    PhoneticText,
    RichText,
    Text,
    TextBlock,
    _from_xml,
    _run_xml,
)
from xlframes.openpyxl._styles import (
    DEFAULT_FONT,
    Alignment,
    Border,
    Color,
    Fill,
    Font,
    GradientFill,
    PatternFill,
    Protection,
    Side,
    Stop,
    _argb,
    _element,
    _num,
)


def test_styles() -> None:
    assert _num(1.0) == "1"
    assert _num(2.5) == "2.5"
    assert _num(1e20) == "1e+20"
    assert _num("3") == "3"
    assert _argb(None) is None
    assert _argb(Color("FF0000")) == "00FF0000"
    assert _argb("FF0000") == "00FF0000"
    assert _argb("80FF0000") == "80FF0000"
    assert (Color(index=3).type, Color(index=3).value) == ("indexed", 3)
    assert (Color(theme=4, tint=0.5)._xml()) == '<color theme="4" tint="0.5"/>'
    assert Color(auto=True)._xml() == '<color auto="1"/>'
    assert Color(auto=True).value is True
    assert Color(indexed=5).index == 5
    assert (Color("FFAABBCC", tint=-0.25)._xml("fgColor")) == '<fgColor rgb="FFAABBCC" tint="-0.25"/>'
    assert repr(Color(theme=1)) == "Color(rgb=None, indexed=None, auto=None, theme=1, tint=0.0, type='theme')"
    assert dict(Color(theme=1)) == {"theme": "1", "tint": "0.0", "type": "theme"}
    assert (
        repr(Color._from(_element('<color indexed="7" tint="0.1"/>')))
        == "Color(rgb=None, indexed=7, auto=None, theme=None, tint=0.1, type='indexed')"
    )
    assert (
        repr(Color._from(_element('<color theme="2"/>')))
        == "Color(rgb=None, indexed=None, auto=None, theme=2, tint=0.0, type='theme')"
    )
    assert (
        repr(Color._from(_element('<color auto="1"/>')))
        == "Color(rgb=None, indexed=None, auto=True, theme=None, tint=0.0, type='auto')"
    )
    assert (
        repr(Color._from(_element('<color rgb="FF112233"/>')))
        == "Color(rgb='FF112233', indexed=None, auto=None, theme=None, tint=0.0, type='rgb')"
    )
    assert (
        repr(Color._from(_element("<color/>")))
        == "Color(rgb='00000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb')"
    )
    assert (
        (
            Font(
                name="Arial",
                size=12,
                bold=True,
                italic=True,
                underline="double",
                strikethrough=True,
                color="FF0000",
                vertAlign="superscript",
                family=2,
                charset=1,
                scheme="minor",
                outline=False,
                shadow=True,
                condense=False,
                extend=True,
            )._xml()
        )
        == '<font><b/><i/><strike/><outline val="0"/><shadow/><condense val="0"/><extend/><u val="double"/><vertAlign val="superscript"/><sz val="12"/><color rgb="00FF0000"/><name val="Arial"/><family val="2"/><charset val="1"/><scheme val="minor"/></font>'
    )
    assert (Font(u="single", strike=False)._xml()) == '<font><strike val="0"/><u/></font>'
    assert Font()._xml("rPr") == "<rPr></rPr>"
    assert (
        repr(Font(name="Arial", sz=12))
        == "Font(name='Arial', charset=None, family=None, b=False, i=False, strike=None, outline=None, shadow=None, condense=None, color=None, extend=None, sz=12.0, u=None, vertAlign=None, scheme=None)"
    )
    assert dict(Font(name="Arial", sz=12, color="FF0000")) == {
        "name": "Arial",
        "b": "False",
        "i": "False",
        "sz": "12.0",
    }
    assert (
        repr(
            Font._from(
                _element(
                    '<font><b/><i val="0"/><strike val="1"/><outline/><u/><sz val="9"/><color theme="1"/><name val="X"/><vertAlign val="subscript"/><scheme val="major"/><family val="2"/><charset val="0"/><foo/></font>'
                )
            )
        )
        == "Font(name='X', charset=0, family=2.0, b=True, i=False, strike=True, outline=True, shadow=None, condense=None, color=Color(rgb=None, indexed=None, auto=None, theme=1, tint=0.0, type='theme'), extend=None, sz=9.0, u='single', vertAlign='subscript', scheme='major')"
    )
    assert (
        repr(
            Font._from(
                _element(
                    '<font><u val="none"/><rFont val="Y"/><shadow val="false"/><condense/><extend val="0"/></font>'
                )
            )
        )
        == "Font(name='Y', charset=None, family=None, b=False, i=False, strike=None, outline=None, shadow=False, condense=True, color=None, extend=False, sz=None, u=None, vertAlign=None, scheme=None)"
    )
    assert (
        repr(Font._from(_element('<font><u val="double"/></font>')))
        == "Font(name=None, charset=None, family=None, b=False, i=False, strike=None, outline=None, shadow=None, condense=None, color=None, extend=None, sz=None, u='double', vertAlign=None, scheme=None)"
    )
    assert PatternFill(fill_type="none").patternType is None
    assert (
        (PatternFill(fill_type="solid", start_color="FF0000", end_color="00FF00")._xml())
        == '<fill><patternFill patternType="solid"><fgColor rgb="00FF0000"/><bgColor rgb="0000FF00"/></patternFill></fill>'
    )
    assert (
        PatternFill("solid", fgColor=Color(theme=4))._xml()
    ) == '<fill><patternFill patternType="solid"><fgColor theme="4"/></patternFill></fill>'
    assert PatternFill()._xml() == "<fill><patternFill/></fill>"
    assert PatternFill("gray125")._xml() == '<fill><patternFill patternType="gray125"/></fill>'
    assert (
        repr(
            Fill._from(
                _element(
                    '<fill><patternFill patternType="solid"><fgColor rgb="FFFF0000"/><bgColor indexed="64"/><x/></patternFill></fill>'
                )
            )
        )
        == "PatternFill(patternType='solid', fgColor=Color(rgb='FFFF0000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), bgColor=Color(rgb=None, indexed=64, auto=None, theme=None, tint=0.0, type='indexed'))"
    )
    assert (
        repr(
            Fill._from(
                _element(
                    '<fill><gradientFill type="path" degree="90" left="0.5" right="0.5" top="0.1" bottom="0.2"><stop position="0"><color rgb="FF000000"/></stop><stop position="1"><color theme="1"/></stop><stop/><x/></gradientFill></fill>'
                )
            )
        )
        == "GradientFill(type='path', degree=90.0, left=0.5, right=0.5, top=0.1, bottom=0.2, stop=(Stop(color=Color(rgb='FF000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=0.0), Stop(color=Color(rgb=None, indexed=None, auto=None, theme=1, tint=0.0, type='theme'), position=1.0), Stop(color=Color(rgb='00000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=0.0)))"
    )
    assert (
        repr(Fill._from(_element("<fill><x/></fill>")))
        == "PatternFill(patternType=None, fgColor=Color(rgb='00000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), bgColor=Color(rgb='00000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'))"
    )
    assert (
        repr(Fill._from(_element("<fill/>")))
        == "PatternFill(patternType=None, fgColor=Color(rgb='00000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), bgColor=Color(rgb='00000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'))"
    )
    assert (
        repr(GradientFill(stop=("FF0000", "00FF00", "0000FF")))
        == "GradientFill(type='linear', degree=0.0, left=0.0, right=0.0, top=0.0, bottom=0.0, stop=(Stop(color=Color(rgb='00FF0000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=0.0), Stop(color=Color(rgb='0000FF00', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=0.5), Stop(color=Color(rgb='000000FF', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=1.0)))"
    )
    assert (
        repr(GradientFill(stop=("FF0000",)))
        == "GradientFill(type='linear', degree=0.0, left=0.0, right=0.0, top=0.0, bottom=0.0, stop=(Stop(color=Color(rgb='00FF0000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=0.0),))"
    )
    assert (
        repr(GradientFill(fill_type="path", degree=45, stop=[Stop("FF0000", 0), Stop(Color(theme=1), 1)]))
        == "GradientFill(type='path', degree=45.0, left=0.0, right=0.0, top=0.0, bottom=0.0, stop=(Stop(color=Color(rgb='00FF0000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'), position=0.0), Stop(color=Color(rgb=None, indexed=None, auto=None, theme=1, tint=0.0, type='theme'), position=1.0)))"
    )
    assert (
        (
            GradientFill(
                fill_type="path",
                degree=45,
                left=1,
                right=2,
                top=3,
                bottom=4,
                stop=[Stop("FF0000", 0), Stop(Color(theme=1), 1)],
            )._xml()
        )
        == '<fill><gradientFill type="path" degree="45" left="1" right="2" top="3" bottom="4"><stop position="0"><color rgb="00FF0000"/></stop><stop position="1"><color theme="1"/></stop></gradientFill></fill>'
    )
    assert GradientFill().fill_type == "linear"
    assert (
        Side(border_style="thin", color="FF0000")._xml("left")
    ) == '<left style="thin"><color rgb="00FF0000"/></left>'
    assert Side()._xml("top") == "<top/>"
    assert Side("thick")._xml("top") == '<top style="thick"/>'
    assert repr(Side._from(_element('<left style="none"/>'))) == "Side(style=None, color=None)"
    assert (
        repr(Side._from(_element('<left style="thin"><color rgb="FF000000"/></left>')))
        == "Side(style='thin', color=Color(rgb='FF000000', indexed=None, auto=None, theme=None, tint=0.0, type='rgb'))"
    )
    assert Side(style="thin").border_style == "thin"
    assert (
        (
            Border(
                left=Side("thin"),
                diagonalUp=True,
                diagonalDown=True,
                outline=False,
                vertical=Side("thin"),
                horizontal=Side(),
            )._xml()
        )
        == '<border diagonalUp="1" diagonalDown="1" outline="0"><left style="thin"/><right/><top/><bottom/><diagonal/><vertical style="thin"/><horizontal/></border>'
    )
    assert Border()._xml() == "<border><left/><right/><top/><bottom/><diagonal/></border>"
    assert (
        repr(
            Border._from(
                _element(
                    '<border diagonalUp="1" outline="0"><start style="thin"/><end style="thick"/><top/><bottom/><diagonal/><vertical style="dotted"/><horizontal/><x/></border>'
                )
            )
        )
        == "Border(left=Side(style='thin', color=None), right=Side(style='thick', color=None), top=Side(style=None, color=None), bottom=Side(style=None, color=None), diagonal=Side(style=None, color=None), vertical=Side(style='dotted', color=None), horizontal=Side(style=None, color=None), diagonalUp=True, diagonalDown=False, outline=False, start=None, end=None)"
    )
    assert (
        (
            Alignment(
                horizontal="center",
                vertical="top",
                text_rotation=45,
                wrap_text=True,
                shrink_to_fit=False,
                indent=2,
                relativeIndent=1,
                justifyLastLine=True,
                readingOrder=1,
            )._xml()
        )
        == '<alignment horizontal="center" vertical="top" textRotation="45" wrapText="1" shrinkToFit="0" indent="2" relativeIndent="1" justifyLastLine="1" readingOrder="1"/>'
    )
    assert Alignment()._xml() == "<alignment/>"
    assert (
        Alignment(text_rotation=45).text_rotation,
        Alignment(wrap_text=True).wrap_text,
        Alignment(shrink_to_fit=True).shrink_to_fit,
    ) == (45, True, True)
    assert (
        repr(
            Alignment._from(
                _element(
                    '<alignment horizontal="left" vertical="center" textRotation="90.0" wrapText="1" shrinkToFit="0" justifyLastLine="true" indent="3" relativeIndent="1" readingOrder="2" other="x"/>'
                )
            )
        )
        == "Alignment(horizontal='left', vertical='center', textRotation=90, wrapText=True, shrinkToFit=False, indent=3.0, relativeIndent=1.0, justifyLastLine=True, readingOrder=2.0)"
    )
    assert (Protection(False, True)._xml()) == '<protection locked="0" hidden="1"/>'
    assert repr(Protection._from(_element('<protection locked="0"/>'))) == "Protection(locked=False, hidden=False)"
    assert (
        DEFAULT_FONT._xml()
        == '<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>'
    )
    assert hash(Color()) == hash(Color())
    assert (Color() == Color(), Color() != Color(theme=1), Color() == Font()) == (True, True, False)
    assert Font(b=True).copy(i=True)._xml() == "<font><b/><i/></font>"
    assert Font(b=True).__copy__() == Font(b=True)


def test_rich_text() -> None:
    assert (
        (
            InlineFont(
                rFont="Arial",
                charset=1,
                family=2,
                b=True,
                i=False,
                strike=False,
                outline=True,
                shadow=None,
                condense=False,
                extend=True,
                color="FF0000",
                sz=10,
                u="double",
                vertAlign="superscript",
                scheme="minor",
            )._xml()
        )
        == '<rPr><rFont val="Arial"/><charset val="1"/><family val="2"/><b/><strike val="0"/><outline/><condense val="0"/><extend/><color rgb="00FF0000"/><sz val="10"/><u val="double"/><vertAlign val="superscript"/><scheme val="minor"/></rPr>'
    )
    assert InlineFont(u="single")._xml() == "<rPr><u/></rPr>"
    assert InlineFont()._xml("x") == "<x></x>"
    assert (
        (
            InlineFont(rFont="A").name,
            InlineFont(b=True).bold,
            InlineFont(i=True).italic,
            InlineFont(sz=3).size,
            InlineFont(u="single").underline,
        )
    ) == ("A", True, True, 3.0, "single")
    assert (
        repr(
            InlineFont._from(
                _element(
                    '<rPr><b/><i val="0"/><strike val="1"/><u val="none"/><color theme="1"/><rFont val="A"/><vertAlign val="x"/><scheme val="minor"/><sz val="11"/><family val="2"/><charset val="1"/><q/></rPr>'
                )
            )
        )
        == "InlineFont(rFont='A', charset=1, family=2.0, b=True, i=False, strike=True, outline=None, shadow=None, condense=None, extend=None, color=Color(rgb=None, indexed=None, auto=None, theme=1, tint=0.0, type='theme'), sz=11.0, u=None, vertAlign='x', scheme='minor')"
    )
    assert (
        repr(InlineFont._from(_element('<rPr><u/><name val="B"/><sz/><charset/></rPr>')))
        == "InlineFont(rFont='B', charset=None, family=None, b=False, i=False, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u='single', vertAlign=None, scheme=None)"
    )
    assert (
        repr(InlineFont._from(_element('<rPr><u val="double"/></rPr>')))
        == "InlineFont(rFont=None, charset=None, family=None, b=False, i=False, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u='double', vertAlign=None, scheme=None)"
    )
    assert ((RichText(InlineFont(), "a").font, RichText(None, "a").text)) == (
        InlineFont(
            rFont=None,
            charset=None,
            family=None,
            b=False,
            i=False,
            strike=None,
            outline=None,
            shadow=None,
            condense=None,
            extend=None,
            color=None,
            sz=None,
            u=None,
            vertAlign=None,
            scheme=None,
        ),
        "a",
    )
    assert (PhoneticText(1, 2, "x").text) == "x"
    assert (
        repr(PhoneticProperties(1, "fullwidthKatakana", "left"))
        == "PhoneticProperties(fontId=1, type='fullwidthKatakana', alignment='left')"
    )
    assert (
        repr(
            Text._from(
                _element(
                    '<si><t>abc</t><rPh sb="1" eb="2"><t>x</t></rPh><rPh/><phoneticPr fontId="1" type="t"/><phoneticPr/><q/></si>'
                )
            )
        )
        == "Text(t='abc', r=[], rPh=[PhoneticText(sb=1, eb=2, t='x'), PhoneticText(sb=0, eb=0, t=None)], phoneticPr=PhoneticProperties(fontId=None, type=None, alignment=None))"
    )
    assert Text._from(_element("<si><r><rPr><b/></rPr><t>a</t><q/></r><r><t>b</t></r><r/></si>")).content == "ab"
    assert ((Text("a").plain, Text(r=[RichText(None, "x")]).formatted, Text(rPh=[PhoneticText()]).phonetic)) == (
        "a",
        [RichText(rPr=None, t="x")],
        [PhoneticText(sb=None, eb=None, t=None)],
    )
    assert (_run_xml(None, " a&b ")) == '<r><t xml:space="preserve"> a&amp;b </t></r>'
    assert (_run_xml(InlineFont(b=True), "x")) == "<r><rPr><b/></rPr><t>x</t></r>"
    with pytest.raises(TypeError, match="expected InlineFont, got 'notafont'"):
        TextBlock("notafont", "x")
    assert TextBlock(InlineFont(), 5) == TextBlock(InlineFont(), "5")
    assert hash(TextBlock(InlineFont(), "a")) == hash(TextBlock(InlineFont(), "a"))
    assert (str(TextBlock(InlineFont(), "a"))) == "a"
    assert repr(TextBlock(InlineFont(), "a")) == "TextBlock text=a, font=default"
    assert (
        repr(TextBlock(InlineFont(b=True), "a"))
        == "TextBlock text=a, font=InlineFont(rFont=None, charset=None, family=None, b=True, i=False, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u=None, vertAlign=None, scheme=None)"
    )
    assert repr(TextBlock(InlineFont(), "a").__copy__()) == "TextBlock text=a, font=default"
    assert (
        repr(CellRichText(["a", TextBlock(InlineFont(), "b")])) == "CellRichText(['a', TextBlock text=b, font=default])"
    )
    assert repr(CellRichText(("a", 1))) == "CellRichText(['a', 1])"
    assert repr(CellRichText("a")) == "CellRichText(['a'])"
    assert repr(CellRichText("a", "b", 2.5)) == "CellRichText(['a', 'b', 2.5])"
    with pytest.raises(TypeError, match="Illegal CellRichText element None"):
        repr(CellRichText(None))
    with pytest.raises(TypeError, match="Illegal CellRichText element None"):
        repr(CellRichText("a", None))
    assert repr(CellRichText.from_tree(_element("<si><t>plain</t></si>"))) == "('plain',)"
    assert (
        repr(CellRichText.from_tree(_element("<si><r><rPr><b/></rPr><t>a</t></r><r><t>b</t></r><r/></si>")))
        == "CellRichText([TextBlock text=a, font=InlineFont(rFont=None, charset=None, family=None, b=True, i=False, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u=None, vertAlign=None, scheme=None), 'b', ''])"
    )
    assert (
        repr(
            CellRichText(
                [
                    "a",
                    "",
                    "b",
                    TextBlock(InlineFont(), "c"),
                    TextBlock(InlineFont(), "d"),
                    TextBlock(InlineFont(b=True), ""),
                    TextBlock(InlineFont(b=True), "e"),
                    1,
                    2,
                ]
            )._opt()
        )
        == "CellRichText(['ab', TextBlock text=cd, font=default, TextBlock text=e, font=InlineFont(rFont=None, charset=None, family=None, b=True, i=False, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u=None, vertAlign=None, scheme=None), 1, 2])"
    )
    assert (
        repr(CellRichText("a") + ["b", TextBlock(InlineFont(), "c")])  # noqa: RUF005 - the + of rich text
        == "CellRichText(['ab', TextBlock text=c, font=default])"
    )
    assert (str(CellRichText("a", TextBlock(InlineFont(), "b"), 3))) == "ab3"
    assert (CellRichText("a", TextBlock(InlineFont(), "b"), 3).as_list()) == ["a", "b", "3"]
    assert (
        CellRichText("a ", TextBlock(InlineFont(b=True), "b")).as_list()
        and CellRichText("a ", TextBlock(InlineFont(b=True), "b"))._xml()
    ) == '<r><t xml:space="preserve">a </t></r><r><rPr><b/></rPr><t>b</t></r>'
    assert repr(_from_xml("<t>x</t>")) == "'x'"
    assert repr(_from_xml("")) == "''"
    assert repr(_from_xml("<r><t>only</t></r>")) == "'only'"
    assert (
        repr(_from_xml("<r><rPr><b/></rPr><t>bold</t></r>"))
        == "CellRichText([TextBlock text=bold, font=InlineFont(rFont=None, charset=None, family=None, b=True, i=False, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u=None, vertAlign=None, scheme=None)])"
    )
    assert (
        repr(_from_xml("<r><t>a</t></r><r><rPr><i/></rPr><t>b</t></r>"))
        == "CellRichText(['a', TextBlock text=b, font=InlineFont(rFont=None, charset=None, family=None, b=False, i=True, strike=None, outline=None, shadow=None, condense=None, extend=None, color=None, sz=None, u=None, vertAlign=None, scheme=None)])"
    )


def test_rich_text_changes() -> None:
    r = CellRichText("a")
    r += ["x", "y"]
    assert repr(r) == "CellRichText(['axy'])"
    with pytest.raises(TypeError, match="Illegal CellRichText element None"):
        r += [None]
    r = CellRichText("a", TextBlock(InlineFont(), "b"))
    r[0] = "z"
    assert repr(r) == "CellRichText(['z', TextBlock text=b, font=default])"
    with pytest.raises(TypeError, match="Illegal CellRichText element None"):
        r[0] = cast("str", None)  # a wrong part on purpose
    r = CellRichText("a", TextBlock(InlineFont(), "b"))
    r[0:1] = "zz"
    assert repr(r) == "CellRichText(['zz', TextBlock text=b, font=default])"
    with pytest.raises(TypeError, match="must assign iterable to extended slice"):
        r[0:1] = cast("str", TextBlock(InlineFont(), "q"))  # not iterable on purpose
    r = CellRichText("a")
    r.append("b")
    assert repr(r) == "CellRichText(['a', 'b'])"
    with pytest.raises(TypeError, match="Illegal CellRichText element None"):
        r.append(None)
    r.extend(["c"])
    assert repr(r) == "CellRichText(['a', 'b', 'c'])"
    with pytest.raises(TypeError, match="Illegal CellRichText element None"):
        r.extend([None])


def test_fill_base_writes_nothing() -> None:
    with pytest.raises(NotImplementedError, match="Fill is no fill to write"):
        Fill()._xml()


def test_font_element_without_value() -> None:
    with pytest.raises(TypeError, match="float"):
        Font._from(_element("<font><sz/></font>"))
    with pytest.raises(TypeError, match="float"):
        Font._from(_element("<font><family/></font>"))
    with pytest.raises(TypeError, match="float"):
        Font._from(_element("<font><charset/></font>"))


def test_value_protocol() -> None:
    assert list(Font(name="Arial", color="FF0000")) == [("name", "Arial"), ("b", "False"), ("i", "False")]
    assert (
        GradientFill(stop=[Stop(None, 0)])._xml()
    ) == '<fill><gradientFill type="linear"><stop position="0"></stop></gradientFill></fill>'
    assert (PhoneticText(1, 2, "x").text) == "x"


def test_aliases() -> None:
    font = Font(sz=9, b=True, i=True, u="single", strike=True)
    assert (font.bold, font.italic, font.size, font.underline, font.strikethrough) == (True, True, 9.0, "single", True)
    fill = PatternFill("solid", "FF0000", "00FF00")
    assert (fill.fill_type, fill.start_color.rgb, fill.end_color.rgb) == ("solid", "00FF0000", "0000FF00")
