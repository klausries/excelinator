//! A PivotTable of the store in Excel: its values are formulas over its source, which
//! Excel (and the engine, reading the file as a workbook) works out to what the store
//! has, and which follow when the data in the file changes.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_engine::{excel, measures, tables};
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-pivot-excel-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn rows(dir: &Path, name: &str) -> J {
    xl_engine::view::rows_json(&xl_polars::store::read_region(dir, name).unwrap(), 0, usize::MAX).unwrap()
}

/// The rows with every number as a number with a point (Excel has no whole numbers).
fn numbers(rows: J) -> J {
    J::Array(rows.as_array().unwrap().iter().map(|r| J::Object(r.as_object().unwrap().iter().map(|(k, v)| (k.clone(), v.as_f64().map_or(v.clone(), |x| json!(x)))).collect())).collect())
}

#[test]
fn a_pivot_table_goes_to_excel_as_formulas_that_follow_the_data() {
    let b = Polars::default();
    let d = dir("data");
    tables::new_table_of(&b, &d, "Bestellungen", &[("region".into(), "String".into()), ("menge".into(), "Int64".into()), ("preis".into(), "Float64".into())]).unwrap();
    xl_polars::store::patch(&d, "Bestellungen", &json!({ "delete": [0], "insert": { "rows": [{"region": "Nord", "menge": 2, "preis": 1.5}, {"region": "Süd", "menge": 3, "preis": 2.0}, {"region": "Nord", "menge": 1, "preis": 4.0}] } })).unwrap();
    measures::set(&b, &d, "Bestellungen", "Umsatz", Some("=SUMME(menge*preis)"), Some("#,##0.00")).unwrap();
    let values = json!([{"measure": "Umsatz"}, {"name": "Stück", "column": "menge", "how": "sum"}, {"name": "Posten", "how": "count"}, {"name": "Höchstpreis", "column": "preis", "how": "max"}, {"name": "Mitte", "column": "preis", "how": "median"}]);
    tables::derive(&b, &d, "JeRegion", &json!({ "steps": [{"op": "source", "table": "Bestellungen"}, {"op": "group", "by": ["region"], "values": values}, {"op": "sort", "by": [{"column": "Umsatz", "desc": true}]}] })).unwrap();
    // A table made otherwise keeps its values.
    tables::derive(&b, &d, "Grosse", &json!({ "steps": [{"op": "source", "table": "Bestellungen"}, {"op": "filter", "when": "pl.col(\"menge\") > 1"}, {"op": "group", "by": ["region"], "values": [{"name": "n", "how": "count"}]}] })).unwrap();
    let before = rows(&d, "JeRegion");
    assert_eq!(before, json!([{"region": "Nord", "Umsatz": 7.0, "Stück": 3, "Posten": 2, "Höchstpreis": 4.0, "Mitte": 2.75}, {"region": "Süd", "Umsatz": 6.0, "Stück": 3, "Posten": 1, "Höchstpreis": 2.0, "Mitte": 2.0}]));

    let (bytes, left) = excel::workbook(&b, &d, excel::Which::All).unwrap();
    let mut left: Vec<(String, String)> = left.into_iter().map(|(t, c, _)| (t, c)).collect();
    left.sort();
    assert_eq!(left, [("Grosse".into(), "*".into()), ("JeRegion".into(), "Mitte".into())], "only what has no formula stays a value");
    let wb = xl_cells::read_bytes(bytes.clone()).unwrap();
    let formula = |sheet: &str, row: u32, col: u32| {
        let s = wb.sheets.iter().position(|x| x.name == sheet).unwrap() as u32;
        (0..wb.cells.len()).find(|&i| wb.cells.sheet[i] == s && wb.cells.row[i] == row && wb.cells.col[i] == col).and_then(|i| wb.cells.formula[i].clone())
    };
    let umsatz = formula("JeRegion", 1, 1).unwrap();
    assert!(umsatz.starts_with("SUMPRODUCT(('Bestellungen'!$A$2:$A$4=A2)"), "{umsatz}");
    assert!(formula("JeRegion", 1, 2).unwrap().contains("SUMIFS"));
    assert_eq!(formula("JeRegion", 1, 0), None, "the groups are values");

    // The file as a workbook: worked out by the engine, the same values; then the data
    // in the file changes and the analysis follows it.
    let store = dir("store");
    xl_polars::store::create(&store, &bytes, &wb, true).unwrap();
    xl_polars::store::run(&store).unwrap();
    assert_eq!(numbers(rows(&store, "JeRegion")), numbers(before));
    xl_polars::store::patch(&store, "Bestellungen", &json!({ "set": [{"row": 1, "column": "menge", "value": 10}] })).unwrap();
    xl_polars::store::run(&store).unwrap();
    let after = numbers(rows(&store, "JeRegion"));
    assert_eq!((after[1]["Umsatz"].clone(), after[1]["Stück"].clone(), after[1]["Posten"].clone()), (json!(20.0), json!(10.0), json!(1.0)));
    let _ = std::fs::remove_dir_all(&d);
    let _ = std::fs::remove_dir_all(&store);
}
