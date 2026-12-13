//! A table built anew from itself (»Umformen«): each way, its way back, and what refuses.
//! The Python shim does the same by the same rules (bindings/python/tests,
//! `test_a_table_is_built_anew`, with the same values): gate P2 of the editor's plan.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_engine::tables;
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-reshape-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

/// A table of `columns` (name, type) with `rows`.
fn table(dir: &Path, name: &str, columns: &[(&str, &str)], rows: J) {
    let named: Vec<(String, String)> = columns.iter().map(|(n, t)| (n.to_string(), t.to_string())).collect();
    tables::new_table_of(&Polars::default(), dir, name, &named).unwrap();
    xl_polars::store::patch(dir, name, &json!({ "delete": [0], "insert": { "rows": rows } })).unwrap();
}

fn reshape(dir: &Path, name: &str, spec: J) -> Result<(), String> {
    tables::reshape(&Polars::default(), dir, name, &spec).map(|_| ())
}

fn rows(dir: &Path, name: &str) -> J {
    xl_engine::view::rows_json(&xl_polars::store::read_region(dir, name).unwrap(), 0, usize::MAX).unwrap()
}

fn columns(dir: &Path, name: &str) -> Vec<(String, String)> {
    let listed = xl_polars::store::tables(dir).unwrap();
    let t = listed.iter().find(|t| t["name"] == name).unwrap();
    t["columns"].as_array().unwrap().iter().map(|c| (c["name"].as_str().unwrap().to_string(), c["polars"].as_str().or(c["dtype"].as_str()).unwrap().to_string())).collect()
}

#[test]
fn a_struct_opens_into_its_fields_and_back() {
    let dir = dir("struct");
    table(&dir, "T", &[("nr", "Int64"), ("adresse", "Struct(ort: String, nr: Int64)")], json!([{"nr": 1, "adresse": "{\"ort\": \"Köln\", \"nr\": 5}"}, {"nr": 2, "adresse": null}]));
    let before = rows(&dir, "T");
    reshape(&dir, "T", json!({"op": "unnest", "column": "adresse"})).unwrap();
    // The field `nr` meets the column `nr`: it is named after its struct.
    assert_eq!(columns(&dir, "T"), [("nr".into(), "Int64".into()), ("ort".into(), "String".into()), ("adresse_nr".into(), "Int64".into())]);
    assert_eq!(rows(&dir, "T"), json!([{"nr": 1, "ort": "Köln", "adresse_nr": 5}, {"nr": 2, "ort": null, "adresse_nr": null}]));
    reshape(&dir, "T", json!({"op": "nest", "columns": ["ort", "adresse_nr"], "into": "adresse"})).unwrap();
    assert_eq!(columns(&dir, "T")[1], ("adresse".into(), "Struct(ort: String, adresse_nr: Int64)".into()));
    assert_eq!(rows(&dir, "T")[0]["adresse"], before[0]["adresse"].as_str().unwrap().replace("\"nr\"", "\"adresse_nr\""));
}

#[test]
fn a_list_opens_into_rows_and_rows_gather_into_a_list() {
    let dir = dir("list");
    table(&dir, "T", &[("nr", "Int64"), ("tags", "List(String)")], json!([{"nr": 1, "tags": "[\"a\", \"b\"]"}, {"nr": 2, "tags": "[]"}, {"nr": 3, "tags": "[\"c\"]"}]));
    reshape(&dir, "T", json!({"op": "explode", "column": "tags"})).unwrap();
    assert_eq!(columns(&dir, "T")[1].1, "String");
    assert_eq!(rows(&dir, "T"), json!([{"nr": 1, "tags": "a"}, {"nr": 1, "tags": "b"}, {"nr": 2, "tags": null}, {"nr": 3, "tags": "c"}]));
    reshape(&dir, "T", json!({"op": "implode", "by": ["nr"]})).unwrap();
    assert_eq!(columns(&dir, "T")[1].1, "List(String)");
    assert_eq!(rows(&dir, "T"), json!([{"nr": 1, "tags": "[\"a\",\"b\"]"}, {"nr": 2, "tags": "[null]"}, {"nr": 3, "tags": "[\"c\"]"}]));
}

#[test]
fn a_text_is_split_into_a_list_or_columns() {
    let dir = dir("split");
    table(&dir, "T", &[("name", "String")], json!([{"name": "Ada,Lovelace"}, {"name": "Kim"}]));
    reshape(&dir, "T", json!({"op": "split", "column": "name", "sep": ",", "into": "columns"})).unwrap();
    assert_eq!(rows(&dir, "T"), json!([{"name_1": "Ada", "name_2": "Lovelace"}, {"name_1": "Kim", "name_2": null}]));
    table(&dir, "U", &[("tags", "String")], json!([{"tags": "a;b"}]));
    reshape(&dir, "U", json!({"op": "split", "column": "tags", "sep": ";"})).unwrap();
    assert_eq!(columns(&dir, "U")[0].1, "List(String)");
}

#[test]
fn columns_go_into_rows_and_back() {
    let dir = dir("pivot");
    table(&dir, "T", &[("region", "String"), ("jan", "Int64"), ("feb", "Int64")], json!([{"region": "Nord", "jan": 1, "feb": 2}, {"region": "Süd", "jan": 3, "feb": null}]));
    let before = rows(&dir, "T");
    reshape(&dir, "T", json!({"op": "unpivot", "on": ["jan", "feb"], "variable": "monat", "value": "wert"})).unwrap();
    assert_eq!(rows(&dir, "T"), json!([{"region": "Nord", "monat": "jan", "wert": 1}, {"region": "Süd", "monat": "jan", "wert": 3}, {"region": "Nord", "monat": "feb", "wert": 2}, {"region": "Süd", "monat": "feb", "wert": null}]));
    reshape(&dir, "T", json!({"op": "pivot", "on": "monat", "values": "wert"})).unwrap();
    assert_eq!(rows(&dir, "T"), before);
}

#[test]
fn what_would_lose_a_formula_or_a_row_of_its_own_is_refused() {
    let dir = dir("refused");
    table(&dir, "T", &[("tags", "List(String)"), ("n", "Int64")], json!([{"tags": "[\"a\"]", "n": 1}]));
    tables::set_formula(&Polars::default(), &dir, "T", "twice", Some("=n*2")).unwrap();
    // A calculated column is not turned; a column a formula reads is not taken away.
    let why = reshape(&dir, "T", json!({"op": "unpivot", "on": ["twice"]})).unwrap_err();
    assert!(why.contains("calculated"), "{why}");
    let why = reshape(&dir, "T", json!({"op": "unpivot", "on": ["n"]})).unwrap_err();
    assert!(why.contains("T[twice]"), "{why}");
    // What stays calculated is calculated anew: a row per element, each with its formula.
    reshape(&dir, "T", json!({"op": "explode", "column": "tags"})).unwrap();
    assert_eq!(rows(&dir, "T"), json!([{"tags": "a", "n": 1, "twice": 2}]));
    assert!(reshape(&dir, "T", json!({"op": "rotate"})).unwrap_err().contains("unnest"));
    assert!(reshape(&dir, "T", json!({"op": "explode", "column": "tags"})).unwrap_err().contains("no list"));
}

#[test]
fn a_list_of_structs_opens_into_rows_and_columns_in_one_step() {
    let dir = dir("posten");
    table(&dir, "T", &[("nr", "Int64"), ("posten", "List(Struct(artikel: String, menge: Int64))")], json!([{"nr": 1, "posten": "[{\"artikel\": \"A\", \"menge\": 2}, {\"artikel\": \"B\", \"menge\": 1}]"}, {"nr": 2, "posten": "[]"}]));
    // Only a list of structs has fields to open.
    let tags = dir.join("tags");
    std::fs::create_dir_all(&tags).unwrap();
    table(&tags, "L", &[("tags", "List(String)")], json!([{"tags": "[\"a\"]"}]));
    assert!(reshape(&tags, "L", json!({"op": "explode", "column": "tags", "unnest": true})).unwrap_err().contains("not of structs"));
    reshape(&dir, "T", json!({"op": "explode", "column": "posten", "unnest": true})).unwrap();
    assert_eq!(columns(&dir, "T"), [("nr".into(), "Int64".into()), ("artikel".into(), "String".into()), ("menge".into(), "Int64".into())]);
    assert_eq!(rows(&dir, "T"), json!([{"nr": 1, "artikel": "A", "menge": 2}, {"nr": 1, "artikel": "B", "menge": 1}, {"nr": 2, "artikel": null, "menge": null}]));
}
