//! What a change of a store must not lose or alter on the way: other files, what is noted
//! of a column, codes that look like numbers, names in formulas, rules and relations.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_cells::{Sheet, Value, Workbook};
use xl_engine::{checks, frame, measures, pivot_excel, pl_excel, query, refresh, relations, store::Backend, tables, view};
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-kept-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn table(dir: &Path, name: &str, columns: &[(&str, &str)], rows: J) {
    let named: Vec<(String, String)> = columns.iter().map(|(n, t)| (n.to_string(), t.to_string())).collect();
    tables::new_table_of(&Polars::default(), dir, name, &named).unwrap();
    xl_polars::store::patch(dir, name, &json!({ "delete": [0], "insert": { "rows": rows } })).unwrap();
}

fn rows(dir: &Path, name: &str) -> J {
    view::rows_json(&xl_polars::store::read_region(dir, name).unwrap(), 0, usize::MAX).unwrap()
}

fn note(dir: &Path, name: &str) -> J {
    xl_polars::store::tables(dir).unwrap().into_iter().find(|t| t["name"] == name).unwrap()
}

fn column(dir: &Path, name: &str, column: &str) -> J {
    note(dir, name)["columns"].as_array().unwrap().iter().find(|c| c["name"] == column).unwrap().clone()
}

#[test]
fn a_file_taken_in_never_takes_the_place_of_another() {
    let (b, d) = (Polars::default(), dir("adopt"));
    b.write_parquet(&d.join("a b.parquet"), &xl_engine::frame![("x", vec![1i64])].unwrap(), None).unwrap();
    b.write_parquet(&d.join("a_b.parquet"), &xl_engine::frame![("x", vec![2i64])].unwrap(), None).unwrap();
    assert!(tables::adopt(&b, &d).is_err());
    for (file, value) in [("a b", 1.0), ("a_b", 2.0)] {
        let kept = b.read_parquet(&d.join(format!("{file}.parquet"))).unwrap();
        assert_eq!(kept.column("x").unwrap().data.numbers(), [Some(value)], "{file}");
    }
}

#[test]
fn numbers_of_a_file_are_read_by_their_groups() {
    use xl_engine::data::Data;
    let texts = ["1,234.56", "1.234,56", "1234.5", "3,5", "01.02.2026", "1.2.3", "1.234.567", "-1,234,567.5", "12,34,56", "abc"];
    let from = Data::String(texts.iter().map(|t| Some(t.to_string())).collect());
    let (Data::Float64(got), lost) = refresh::cast(&from, &Data::Float64(vec![])) else { panic!() };
    assert_eq!(got, [Some(1234.56), Some(1234.56), Some(1234.5), Some(3.5), None, None, Some(1_234_567.0), Some(-1_234_567.5), None, None]);
    assert_eq!(lost, 4);
}

#[test]
fn codes_of_a_csv_stay_text() {
    let f = tables::from_csv("plz,telefon,konto,menge\n01067,+4930123,12345678901234567890,3\n10115,+4940555,22345678901234567890,4\n").unwrap();
    let types: Vec<&str> = f.columns.iter().map(|c| c.data.type_name()).collect();
    assert_eq!(types, ["String", "String", "String", "Int64"]);
    assert_eq!(f.column("plz").unwrap().data.text(0).as_deref(), Some("01067"));
}

#[test]
fn what_is_noted_of_a_column_outlives_a_change_of_its_formula_and_its_name() {
    let (b, d) = (Polars::default(), dir("noted"));
    table(&d, "T", &[("menge", "Int64"), ("preis", "Float64")], json!([{"menge": 2, "preis": 1.5}, {"menge": 3, "preis": 2.0}]));
    tables::set_formula(&b, &d, "T", "umsatz", Some("=menge*preis")).unwrap();
    tables::set_column_props(&b, &d, "T", "umsatz", &json!({ "about": "je Zeile", "align": "right" })).unwrap();
    tables::set_column_props(&b, &d, "T", "menge", &json!({ "check": { "min": 0 } })).unwrap();
    tables::set_formula(&b, &d, "T", "umsatz", Some("=menge*preis*2")).unwrap();
    tables::rename_column(&b, &d, "T", "umsatz", "erloes").unwrap();
    tables::rename_column(&b, &d, "T", "menge", "stueck").unwrap();
    let kept = column(&d, "T", "erloes");
    assert_eq!((&kept["about"], &kept["align"]), (&json!("je Zeile"), &json!("right")), "{kept}");
    assert_eq!(column(&d, "T", "stueck")["check"]["min"], json!(0));
    tables::rename_table(&b, &d, "T", "U").unwrap();
    assert_eq!(column(&d, "U", "erloes")["about"], "je Zeile");
    assert_eq!(rows(&d, "U")[0]["erloes"], json!(6));
}

/// A store with its workbook: what is set beside the workbook's own logic stays after `run`.
#[test]
fn keys_and_words_outlive_a_run_of_the_workbook() {
    let (b, d) = (Polars::default(), dir("workbook"));
    let mut wb = Workbook::default();
    wb.sheets.push(Sheet { name: "S".into(), ..Sheet::default() });
    for (c, h) in ["id", "menge", "doppelt"].iter().enumerate() {
        wb.cells.push(0, 0, c as u32, Value::Text(h.to_string()), None, 0);
    }
    for r in 1..=4u32 {
        wb.cells.push(0, r, 0, Value::Number(f64::from(r)), None, 0);
        wb.cells.push(0, r, 1, Value::Number(f64::from(r * 10)), None, 0);
        wb.cells.push(0, r, 2, Value::Number(f64::from(r * 20)), Some(format!("B{}*2", r + 1)), 0);
    }
    let bytes = xl_cells::write_bytes(&wb).unwrap();
    xl_polars::store::create(&d, &bytes, &wb, false).unwrap();
    let name = xl_polars::store::tables(&d).unwrap()[0]["name"].as_str().unwrap().to_string();
    relations::set_key(&b, &d, &name, &["id".into()]).unwrap();
    tables::set_column_props(&b, &d, &name, "menge", &json!({ "about": "Stück" })).unwrap();
    xl_polars::store::patch(&d, &name, &json!({ "set": [{"row": 0, "column": "menge", "value": 7}] })).unwrap();
    xl_polars::store::run(&d).unwrap();
    assert_eq!(rows(&d, &name)[0]["doppelt"], json!(14));
    assert_eq!(note(&d, &name)["key"], json!(["id"]));
    assert_eq!(column(&d, &name, "menge")["about"], "Stück");
}

#[test]
fn a_renamed_column_is_renamed_in_measures_checks_and_rules() {
    let (b, d) = (Polars::default(), dir("rename"));
    table(&d, "T", &[("menge", "Int64"), ("preis", "Float64")], json!([{"menge": 2, "preis": 1.5}, {"menge": 3, "preis": 2.0}]));
    measures::set(&b, &d, "T", "Umsatz", Some("=SUMME(menge*preis)"), None).unwrap();
    tables::set_column_props(&b, &d, "T", "preis", &json!({ "check": { "when": "preis<menge" } })).unwrap();
    tables::rename_column(&b, &d, "T", "menge", "stueck").unwrap();
    assert_eq!(measures::values(&b, &d, "T").unwrap()[0].1, json!(9.0));
    assert!(column(&d, "T", "preis")["check"]["when"].as_str().unwrap().contains("stueck"));
    assert!(checks::of_table(&b, &d, "T").unwrap().is_empty());
}

#[test]
fn a_name_given_anew_in_a_group_is_another_column() {
    let steps = [
        json!({"op": "source", "table": "T"}),
        json!({"op": "group", "by": ["region"], "values": [{"name": "menge", "column": "preis", "how": "sum"}]}),
        json!({"op": "filter", "when": "pl.col(\"menge\") > 1"}),
    ];
    let out = query::column_renamed(&steps, "T", "menge", "stueck");
    assert_eq!(out[2]["when"], "pl.col(\"menge\") > 1", "the column of the group, not of the table");
}

#[test]
fn keys_are_the_same_number_whatever_their_type() {
    let (b, d) = (Polars::default(), dir("orphans"));
    table(&d, "K", &[("id", "Int64")], json!([{"id": 1}, {"id": 2}]));
    table(&d, "B", &[("k", "Float64")], json!([{"k": 1.0}, {"k": 3.0}]));
    relations::set_key(&b, &d, "K", &["id".into()]).unwrap();
    relations::set_relation(&b, &d, "B", &json!({ "name": "k", "columns": ["k"], "table": "K" })).unwrap();
    assert_eq!(checks::of_table(&b, &d, "B").unwrap().iter().map(|v| v.row).collect::<Vec<_>>(), [1]);
    tables::set_column_props(&b, &d, "B", "k", &json!({ "check": { "among": ["1", "3"] } })).unwrap();
    assert!(checks::of_table(&b, &d, "B").unwrap().iter().all(|v| v.rule == "relation"));
}

#[test]
fn rows_without_a_key_are_added_and_a_key_twice_is_one_row() {
    let (b, d) = (Polars::default(), dir("upsert"));
    table(&d, "T", &[("id", "Int64"), ("x", "Int64")], json!([{"id": 1, "x": 1}, {"id": null, "x": 2}]));
    let file = d.join("neu.csv");
    std::fs::write(&file, "id,x\n1,10\n,20\n,21\n5,50\n5,51\n").unwrap();
    refresh::into_store(&b, &d, &file, &refresh::How::Upsert(vec!["id".into()]), false).unwrap();
    let now: Vec<(J, J)> = rows(&d, "T").as_array().unwrap().iter().map(|r| (r["id"].clone(), r["x"].clone())).collect();
    assert_eq!(now, [(json!(1), json!(10)), (J::Null, json!(2)), (J::Null, json!(20)), (J::Null, json!(21)), (json!(5), json!(51))]);
}

#[test]
fn numbers_that_are_none_have_a_place_in_the_order() {
    let f = xl_engine::frame![("x", vec![2.0, f64::NAN, 1.0, f64::NAN, 3.0])].unwrap();
    let order = view::rows(&f, &json!({ "sort": [{"column": "x"}] })).unwrap();
    assert_eq!(order.iter().copied().filter(|k| k % 2 == 0).collect::<Vec<_>>(), [2, 0, 4]);
    assert_eq!(order.len(), 5);
}

#[test]
fn words_that_a_program_reads_as_numbers_are_text_in_a_cell() {
    let mut wb = Workbook::default();
    wb.sheets.push(Sheet { name: "S".into(), ..Sheet::default() });
    let cells: Vec<_> = ["nan", "inf", "-infinity", "1.5"].iter().enumerate().map(|(k, t)| (0u32, k as u32, 0u32, json!(t))).collect();
    xl_engine::apply::set_cells(&mut wb, &cells);
    let at = frame::cell_index(&wb);
    let value = |r: u32| wb.cells.value(at[&(0, r, 0)]);
    assert_eq!((value(0), value(1), value(2)), (Value::Text("nan".into()), Value::Text("inf".into()), Value::Text("-infinity".into())));
}

#[test]
fn a_polars_expression_keeps_its_order_in_excel() {
    let f = |e: &str| pl_excel::formula(e, "T").unwrap();
    // Python: a ** (2 ** 3) and -(a ** 2); Excel would read a^2^3 from the left, -a^2 as (-a)^2.
    assert_eq!(f("pl.col('a') ** 2 ** 3"), "=[@a]^(2^3)");
    assert!(!f("-pl.col('a') ** 2").starts_with("=-[@a]^"), "{}", f("-pl.col('a') ** 2"));
    assert!(f("pl.col('a').str.contains('x', literal=True)").contains("FIND("), "capitals count");
    assert_eq!(f("pl.col('a').count()"), "=COUNTA(T[a])");
}

#[test]
fn groups_that_a_condition_of_excel_reads_otherwise_stay_values() {
    use xl_engine::data::Data;
    let texts = |t: &[&str]| Data::String(t.iter().map(|t| Some(t.to_string())).collect());
    assert!(pivot_excel::plain_groups(&[&texts(&["Nord", "Süd"])]).is_ok());
    for bad in [&["Nord", "nord"][..], &["A*"], &[">5"], &["01", "1"], &[""]] {
        assert!(pivot_excel::plain_groups(&[&texts(bad)]).is_err(), "{bad:?}");
    }
}
