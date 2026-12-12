//! Keys and relations between tables: set and checked, a column brought over by a
//! relation, a join by its name, the rows whose key is nowhere, names that follow.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_engine::{relations, tables};
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-rel-{name}-{}", std::process::id()));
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
    xl_engine::view::rows_json(&xl_polars::store::read_region(dir, name).unwrap(), 0, usize::MAX).unwrap()
}

fn note(dir: &Path, name: &str) -> J {
    xl_polars::store::tables(dir).unwrap().into_iter().find(|t| t["name"] == name).unwrap()
}

#[test]
fn a_relation_checks_brings_over_and_joins() {
    let b = Polars::default();
    let d = dir("all");
    table(&d, "Kunden", &[("id", "Int64"), ("name", "String")], json!([{"id": 10, "name": "Ada"}, {"id": 11, "name": "Kim"}]));
    table(&d, "Bestellungen", &[("nr", "Int64"), ("kunde_id", "Int64"), ("menge", "Int64")], json!([{"nr": 1, "kunde_id": 10, "menge": 3}, {"nr": 2, "kunde_id": 12, "menge": 1}, {"nr": 3, "kunde_id": 11, "menge": 5}]));

    // A key says which row it is; one that does not is refused.
    assert!(relations::set_key(&b, &d, "Bestellungen", &["kunde_id".into(), "menge".into()]).is_ok());
    assert!(relations::set_key(&b, &d, "Kunden", &["name".into()]).is_ok());
    relations::set_key(&b, &d, "Kunden", &["id".into()]).unwrap();
    assert_eq!(note(&d, "Kunden")["key"], json!(["id"]));

    // A column that is all in a key of another table is proposed as a relation.
    let proposed = relations::proposed(&b, &d, "Bestellungen").unwrap();
    assert!(proposed.is_empty(), "12 is no customer: {proposed:?}");
    relations::set_relation(&b, &d, "Bestellungen", &json!({ "name": "kunde", "columns": ["kunde_id"], "table": "Kunden" })).unwrap();
    assert_eq!(note(&d, "Bestellungen")["relations"], json!([{"name": "kunde", "columns": ["kunde_id"], "table": "Kunden", "to": ["id"]}]));
    let why = relations::set_relation(&b, &d, "Bestellungen", &json!({ "columns": ["nr"], "table": "Kunden", "to": ["name"] })).unwrap_err();
    assert!(why.contains("not alike"), "{why}");

    // The row whose customer is nowhere is said (soft).
    let broken = xl_engine::checks::of_table(&b, &d, "Bestellungen").unwrap();
    assert_eq!(broken.iter().map(|v| (v.row, v.rule)).collect::<Vec<_>>(), [(1, "relation")]);
    assert!(broken[0].said.contains("»12« steht in keiner Zeile von Kunden"));

    // A column of the customer by a click: a formula that looks it up.
    relations::lookup_column(&b, &d, "Bestellungen", "kunde", "name", None).unwrap();
    assert_eq!(rows(&d, "Bestellungen").as_array().unwrap().iter().map(|r| r["name_Kunden"].clone()).collect::<Vec<_>>(), [json!("Ada"), J::Null, json!("Kim")]);
    let entry = note(&d, "Bestellungen")["columns"].as_array().unwrap().iter().find(|c| c["name"] == "name_Kunden").unwrap().clone();
    assert_eq!(entry["via"], "kunde");

    // A join by the relation's name.
    tables::derive(&b, &d, "Q", &json!({ "steps": [{"op": "source", "table": "Bestellungen"}, {"op": "join", "relation": "kunde", "how": "inner"}, {"op": "select", "columns": ["nr", "name"]}] })).unwrap();
    assert_eq!(rows(&d, "Q"), json!([{"nr": 1, "name": "Ada"}, {"nr": 3, "name": "Kim"}]));

    // Names follow: a column of the key, a table.
    tables::rename_column(&b, &d, "Kunden", "id", "kundennr").unwrap();
    assert_eq!(note(&d, "Kunden")["key"], json!(["kundennr"]));
    assert_eq!(note(&d, "Bestellungen")["relations"][0]["to"], json!(["kundennr"]));
    tables::rename_table(&b, &d, "Kunden", "Kundschaft").unwrap();
    assert_eq!(note(&d, "Bestellungen")["relations"][0]["table"], "Kundschaft");
    tables::derive(&b, &d, "Q", &json!({ "steps": [{"op": "source", "table": "Bestellungen"}, {"op": "join", "relation": "kunde"}, {"op": "select", "columns": ["nr", "name"]}] })).unwrap();
    assert_eq!(rows(&d, "Q")[2]["name"], "Kim");
    relations::drop_relation(&b, &d, "Bestellungen", "kunde").unwrap();
    assert!(note(&d, "Bestellungen")["relations"].as_array().unwrap().is_empty());
}

#[test]
fn a_relation_is_proposed_where_a_column_is_all_in_a_key() {
    let b = Polars::default();
    let d = dir("propose");
    table(&d, "Kunden", &[("id", "Int64"), ("name", "String")], json!([{"id": 10, "name": "Ada"}, {"id": 11, "name": "Kim"}]));
    table(&d, "Bestellungen", &[("nr", "Int64"), ("kunde", "Int64")], json!([{"nr": 1, "kunde": 10}, {"nr": 2, "kunde": 10}]));
    let p = relations::proposed(&b, &d, "Bestellungen").unwrap();
    assert!(p.contains(&json!({"name": "kunden", "columns": ["kunde"], "table": "Kunden", "to": ["id"]})), "{p:?}");
}
