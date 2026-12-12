//! Format, rules and checks of the columns on the way to Excel and back (gate P4 of the
//! editor's plan): the file has them as Excel's own (alignment, conditional formatting,
//! data validation, a comment on the head), and a workbook that has them on whole columns
//! of a table gives them to its columns when its data goes on alone.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::path::PathBuf;
use xl_engine::{excel, tables};
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-look-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn attr<'a>(attrs: &'a [(String, String)], key: &str) -> Option<&'a str> {
    attrs.iter().find(|(k, _)| k == key).map(|(_, v)| v.as_str())
}

#[test]
fn rules_checks_and_words_go_to_excel_and_come_back() {
    let b = Polars::default();
    let data = dir("data");
    tables::new_table_of(&b, &data, "Orders", &[("region".into(), "String".into()), ("betrag".into(), "Int64".into())]).unwrap();
    xl_polars::store::patch(&data, "Orders", &json!({ "delete": [0], "insert": { "rows": [{"region": "Nord", "betrag": 500}, {"region": "Süd", "betrag": 1500}] } })).unwrap();
    tables::set_column_props(&b, &data, "Orders", "region", &json!({ "check": {"among": ["Nord", "Süd"], "required": true}, "align": "center", "about": "Verkaufsgebiet" })).unwrap();
    tables::set_column_props(&b, &data, "Orders", "betrag", &json!({ "check": {"min": 0, "max": 10000}, "rules": [{"kind": "bar", "fill": "#9ecae1"}, {"kind": "when", "when": "=betrag>1000", "fill": "#ffc7ce", "bold": true}] })).unwrap();
    tables::set_table_props(&b, &data, "Orders", &json!({ "row_rules": [{"when": "=region=\"Süd\"", "color": "#9c0006"}], "style": {"banded": false} })).unwrap();

    let (bytes, left) = excel::workbook(&b, &data, excel::Which::All).unwrap();
    assert!(left.is_empty(), "{left:?}");
    let wb = xl_cells::read_bytes(bytes.clone()).unwrap();
    let sheet = &wb.sheets[0];
    // Conditional formatting: the bar and the rule on B, the rule of rows on A:B.
    let on = |sqref: &str| sheet.cond_formats.iter().find(|c| c.sqref == sqref).unwrap_or_else(|| panic!("no rules on {sqref}: {:?}", sheet.cond_formats));
    let b_rules = &on("B2:B3").rules;
    assert_eq!(b_rules.iter().map(|r| attr(&r.attrs, "type").unwrap()).collect::<Vec<_>>(), ["dataBar", "expression"]);
    assert!(b_rules[1].inner.contains("B2&gt;1000"), "{}", b_rules[1].inner);
    assert!(b_rules[1].dxf.as_deref().unwrap().contains("FFFFC7CE"));
    assert!(on("A2:B3").rules[0].inner.contains("$A2=\"Süd\""), "{}", on("A2:B3").rules[0].inner);
    // Data validation: the list, the range.
    let list = sheet.validations.iter().find(|v| attr(&v.attrs, "type") == Some("list")).unwrap();
    assert_eq!((list.formula1.as_deref(), attr(&list.attrs, "allowBlank"), attr(&list.attrs, "sqref")), (Some("\"Nord,Süd\""), Some("0"), Some("A2:A3")));
    let range = sheet.validations.iter().find(|v| attr(&v.attrs, "type") == Some("decimal")).unwrap();
    assert_eq!((attr(&range.attrs, "operator"), range.formula1.as_deref(), range.formula2.as_deref()), (Some("between"), Some("0"), Some("10000")));
    // The words of the column as a comment on its head; its alignment; no bands.
    assert_eq!((sheet.comments[0].cell.as_str(), sheet.comments[0].text.as_str()), ("A1", "Verkaufsgebiet"));
    let a2 = (0..wb.cells.len()).find(|&i| wb.cells.sheet[i] == 0 && wb.cells.row[i] == 1 && wb.cells.col[i] == 0).unwrap();
    assert_eq!(wb.styles[wb.cells.style[a2] as usize].h_align.as_deref(), Some("center"));
    assert!(sheet.tables[0].contains("showRowStripes=\"0\""));

    // And back: the workbook as a store, its data on alone; the columns keep what the
    // sheet says of them (the rules of rows are the sheet's: they cover more than a column).
    let store = dir("store");
    xl_polars::store::create(&store, &bytes, &wb, true).unwrap();
    xl_polars::store::run(&store).unwrap();
    tables::detach(&b, &store).unwrap();
    let listed = xl_polars::store::tables(&store).unwrap();
    let column = |name: &str| -> J { listed[0]["columns"].as_array().unwrap().iter().find(|c| c["name"] == name).unwrap().clone() };
    assert_eq!(column("region")["check"], json!({"required": true, "among": ["Nord", "Süd"]}));
    assert_eq!(column("betrag")["check"], json!({"min": 0.0, "max": 10000.0}));
    assert_eq!(column("betrag")["rules"], json!([{"kind": "bar", "fill": "#9ecae1"}, {"kind": "when", "when": "=[@betrag]>1000", "fill": "#ffc7ce", "bold": true}]));
}

#[test]
fn a_polars_expression_goes_to_excel_as_the_formula_that_says_the_same() {
    let b = Polars::default();
    let data = dir("expr");
    tables::new_table_of(&b, &data, "T", &[("region".into(), "String".into()), ("betrag".into(), "Int64".into())]).unwrap();
    xl_polars::store::patch(&data, "T", &json!({ "delete": [0], "insert": { "rows": [{"region": "Nord", "betrag": 3}, {"region": "Süd", "betrag": 1}, {"region": "Nord", "betrag": 5}] } })).unwrap();
    tables::set_formula(&b, &data, "T", "je_region", Some(r#"pl.col("betrag").sum().over("region")"#)).unwrap();
    tables::set_formula(&b, &data, "T", "gleitend", Some(r#"pl.col("betrag").rolling_mean(2)"#)).unwrap();
    let (bytes, left) = excel::workbook(&b, &data, excel::Which::All).unwrap();
    // What Excel has no formula for stays a value, and is said.
    assert_eq!(left.iter().map(|(_, c, _)| c.as_str()).collect::<Vec<_>>(), ["gleitend"]);
    let wb = xl_cells::read_bytes(bytes).unwrap();
    let f = (0..wb.cells.len()).filter(|&i| wb.cells.col[i] == 2 && wb.cells.row[i] == 1).find_map(|i| wb.cells.formula[i].clone()).unwrap();
    assert!(f.contains("SUMIFS"), "{f}");
    // Excel calculates it as the data says.
    let n = (0..wb.cells.len()).find(|&i| wb.cells.col[i] == 2 && wb.cells.row[i] == 2).unwrap();
    assert_eq!(wb.cells.num[n], 1.0);
}
