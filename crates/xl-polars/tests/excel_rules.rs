//! Rules of Excel on single formulas, each worked out by hand: either the value Excel
//! gives, or nothing at all. A value that is not Excel's is the one thing forbidden.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]

use xl_cells::{Sheet, Value, Workbook};
use xl_polars::lift::calculate;

/// The cells the formulas read, `A1` upwards.
fn sheet(cells: &[(&str, Value)]) -> Workbook {
    let mut wb = Workbook::default();
    wb.sheets.push(Sheet { name: "S".into(), ..Sheet::default() });
    for (at, value) in cells {
        let r = xl_formula::parse_cell_ref(at).unwrap();
        wb.cells.push(0, r.row - 1, r.col - 1, value.clone(), None, 0);
    }
    wb
}

fn n(v: f64) -> Value {
    Value::Number(v)
}

fn t(v: &str) -> Value {
    Value::Text(v.into())
}

/// What the formula gives in `Z50`; `None` if it is not computed.
fn answer(cells: &[(&str, Value)], formula: &str) -> Option<Value> {
    let mut wb = sheet(cells);
    wb.cells.push(0, 49, 25, Value::Blank, Some(formula.into()), 0);
    let (out, calc) = calculate(&wb);
    (calc.computed == 1).then(|| out.cells.value(out.cells.len() - 1))
}

fn gives(cells: &[(&str, Value)], cases: &[(&str, Option<Value>)]) {
    let mut wrong = String::new();
    for (formula, expected) in cases {
        let got = answer(cells, formula);
        let same = match (&got, expected) {
            (Some(Value::Number(a)), Some(Value::Number(b))) => (a - b).abs() <= 1e-9 * b.abs().max(1e-9),
            (a, b) => a == b,
        };
        if !same {
            wrong += &format!("{formula}: {got:?}, expected {expected:?}\n");
        }
    }
    assert!(wrong.is_empty(), "\n{wrong}");
}

#[test]
fn switch_compares_whole_values() {
    gives(
        &[("A1", n(7.0))],
        &[
            ("_xlfn.SWITCH(TRUE,A1>5,\"big\",\"small\")", Some(t("big"))),
            ("_xlfn.SWITCH(TRUE,A1>9,\"big\",\"small\")", Some(t("small"))),
            ("_xlfn.SWITCH(A1,1+6,\"seven\",\"other\")", Some(t("seven"))),
        ],
    );
}

#[test]
fn and_or_read_ranges_and_skip_what_is_no_truth_value() {
    let cells = [("A1", n(1.0)), ("A3", n(1.0)), ("B1", t("x")), ("B2", t("y")), ("C1", n(1.0)), ("C2", n(0.0))];
    gives(
        &cells,
        &[
            ("AND(A1:A3)", Some(Value::Bool(true))),
            ("AND(C1:C2)", Some(Value::Bool(false))),
            ("OR(C1:C2)", Some(Value::Bool(true))),
            ("AND(A1:B2)", Some(Value::Bool(true))),
            // Nothing that counts: #VALUE!.
            ("AND(B1:B2)", None),
        ],
    );
}

#[test]
fn a_function_that_gives_a_range_is_not_one_value() {
    let cells = [("A1", n(1.0)), ("B1", n(10.0)), ("A2", n(2.0)), ("B2", n(20.0))];
    for formula in ["SUM(INDEX(A1:B2,0,2))", "SUM(IF(TRUE,A1:A2,B1:B2))", "SUM(CHOOSE(2,A1:A2,B1:B2))"] {
        let right = if formula.contains("IF") { 3.0 } else { 30.0 };
        assert!(matches!(answer(&cells, formula), None) || answer(&cells, formula) == Some(n(right)), "{formula}");
    }
}

#[test]
fn truth_values_are_not_numbers() {
    let cells = [("A1", Value::Bool(true)), ("A2", n(1.0)), ("A3", Value::Bool(false))];
    gives(
        &cells,
        &[
            ("A1&\"\"", Some(t("TRUE"))),
            ("A1+1", Some(n(2.0))),
            ("ISNUMBER(A1)", Some(Value::Bool(false))),
            ("SUM(A1:A3)", Some(n(1.0))),
            ("COUNT(A1:A3)", Some(n(1.0))),
            ("IF(A1,5,6)", Some(n(5.0))),
            // Excel says FALSE, LibreOffice TRUE.
            ("A1=1", None),
        ],
    );
}

#[test]
fn text_that_reads_as_a_number() {
    let cells = [("A1", t("1,000")), ("A2", t("08:30")), ("A3", t("12 ")), ("A4", t("abc")), ("A5", t("$1,234.50"))];
    for (formula, value) in [("A1+1", 1001.0), ("A2*24", 8.5), ("A3+1", 13.0), ("A5+0", 1234.5)] {
        let got = answer(&cells, formula);
        assert!(got.is_none() || matches!(got, Some(Value::Number(x)) if (x - value).abs() < 1e-9), "{formula}: {got:?}");
    }
    gives(&cells, &[("IF(ISERROR(A4+1),1,2)", Some(n(1.0)))]);
}

#[test]
fn criteria_as_excel_reads_them() {
    let cells = [
        ("A1", t("$US")), ("A2", t("US$")), ("A3", n(5.0)), ("A4", t("5")), ("A6", t("")),
        ("B1", n(1.0)), ("B2", n(2.0)), ("B3", n(4.0)), ("B4", n(8.0)), ("B5", n(16.0)), ("B6", n(32.0)),
        ("C1", t("$US")), ("C2", n(5.0)),
    ];
    gives(
        &cells,
        &[
            ("COUNTIF(A1:A4,\"US$\")", Some(n(1.0))),
            ("COUNTIF(A1:A4,C1)", Some(n(1.0))),
            ("SUMIF(A1:A4,5,B1:B4)", Some(n(12.0))),
            ("SUMIF(A1:A4,C2,B1:B4)", Some(n(12.0))),
            // The sum range takes the size of the criteria range.
            ("SUMIF(A1:A4,\"US$\",B1)", Some(n(2.0))),
            // "=" is met only by a cell with nothing in it, "" by the empty text too.
            ("COUNTIF(A1:A6,\"=\")", Some(n(1.0))),
            ("COUNTIF(A1:A6,\"\")", Some(n(2.0))),
            // Ranges of another shape: #VALUE!.
            ("SUMIFS(B1:B4,A1:A3,5)", None),
        ],
    );
}

#[test]
fn powers_logarithms_and_rounding() {
    gives(
        &[("A1", n(0.0)), ("A2", n(1000.0)), ("A3", n(2.5e15 + 1.0)), ("A4", n(2.675)), ("A5", n(1.005))],
        &[
            ("A1^A1", None),
            ("IF(ISERROR(A1^0),1,2)", Some(n(1.0))),
            ("LOG10(A2)=3", Some(Value::Bool(true))),
            ("INT(LOG10(A2))", Some(n(3.0))),
            ("ROUND(A3,0)-A3", Some(n(0.0))),
            ("ROUND(A4,2)", Some(n(2.68))),
            ("ROUND(A5,2)", Some(n(1.01))),
        ],
    );
}

#[test]
fn deviations_of_large_numbers_that_differ_little() {
    let cells = [("A1", n(1e9 + 1.0)), ("A2", n(1e9 + 2.0)), ("A3", n(1e9 + 3.0))];
    gives(&cells, &[("VAR(A1:A3)", Some(n(1.0))), ("STDEV(A1:A3)", Some(n(1.0))), ("VARP(A1:A3)", Some(n(2.0 / 3.0)))]);
}

#[test]
fn an_empty_key_is_zero() {
    let cells = [("A1", n(3.0)), ("A2", n(0.0)), ("B1", t("three")), ("B2", t("zero"))];
    gives(&cells, &[("MATCH(D1,A1:A2,0)", Some(n(2.0))), ("VLOOKUP(D1,A1:B2,2,FALSE)", Some(t("zero")))]);
}

#[test]
fn formats_of_text() {
    // Either Excel's text or nothing: these forms differ in the last sign.
    for (formula, text) in [
        ("TEXT(A1,\"0.##\")", "5."),
        ("TEXT(A2,\"#,##0,\")", "1,235"),
        ("TEXT(A2,\"0,000\")", "1,234,567"),
        ("TEXT(A3,\"0.00%\")", "4.00%"),
        ("TEXT(A2,\"#,##0\")", "1,234,567"),
    ] {
        let got = answer(&[("A1", n(5.0)), ("A2", n(1_234_567.0)), ("A3", n(0.04))], formula);
        assert!(got.is_none() || got == Some(t(text)), "{formula}: {got:?}");
    }
    gives(&[("A3", n(0.04)), ("A2", n(1_234_567.0))], &[("TEXT(A3,\"0.00%\")", Some(t("4.00%"))), ("TEXT(A2,\"#,##0\")", Some(t("1,234,567")))]);
}

#[test]
fn dates_at_the_edges() {
    gives(
        &[("A1", n(1900.0)), ("A2", n(9999.0))],
        &[("DATE(A1,2,29)", Some(n(60.0))), ("DATE(A1,1,1)", Some(n(1.0))), ("DATE(A2,12,31)", Some(n(2_958_465.0))), ("DATE(A2,12,32)", None), ("DATE(A1,1,-1)", None)],
    );
}

#[test]
fn order_of_texts_beyond_letters_is_left_open() {
    let cells = [("A1", t("a-b")), ("A2", t("ab")), ("A3", t("apple")), ("A4", t("Banana"))];
    gives(&cells, &[("A3<A4", Some(Value::Bool(true))), ("A1=A2", Some(Value::Bool(false)))]);
    assert_eq!(answer(&cells, "A1<A2"), None);
}

/// A calculated sum range read through `SUMIF(…,…,B1)` is calculated before the sum.
#[test]
fn a_resized_sum_range_is_calculated_first() {
    let mut wb = sheet(&[("A1", n(1.0)), ("A2", n(1.0)), ("C1", n(2.0)), ("C2", n(3.0))]);
    wb.cells.push(0, 0, 25, Value::Blank, Some("SUMIF(A1:A2,1,B1)".into()), 0);
    wb.cells.push(0, 0, 1, Value::Blank, Some("C1*10".into()), 0);
    wb.cells.push(0, 1, 1, Value::Blank, Some("C2*100".into()), 0);
    let (out, calc) = calculate(&wb);
    assert_eq!(calc.computed, 3, "{calc:?}");
    let at = (0..out.cells.len()).find(|&i| (out.cells.row[i], out.cells.col[i]) == (0, 25)).unwrap();
    assert_eq!(out.cells.value(at), n(320.0));
}
