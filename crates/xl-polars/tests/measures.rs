//! Measures of a table: worked out for the table, in each group of a query, in a formula
//! of the table by name, and in Excel.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::path::Path;
use xl_engine::{excel, measures, tables};
use xl_polars::Polars;

fn rows(dir: &Path, name: &str) -> J {
    xl_engine::view::rows_json(&xl_polars::store::read_region(dir, name).unwrap(), 0, usize::MAX).unwrap()
}

#[test]
fn a_measure_is_worked_out_everywhere_it_is_named() {
    let b = Polars::default();
    let d = std::env::temp_dir().join(format!("xl-measures-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    tables::new_table_of(&b, &d, "T", &[("region".into(), "String".into()), ("menge".into(), "Int64".into()), ("preis".into(), "Float64".into())]).unwrap();
    xl_polars::store::patch(&d, "T", &json!({ "delete": [0], "insert": { "rows": [{"region": "Nord", "menge": 2, "preis": 1.5}, {"region": "Süd", "menge": 3, "preis": 2.0}, {"region": "Nord", "menge": 1, "preis": 4.0}] } })).unwrap();

    measures::set(&b, &d, "T", "Umsatz", Some("=SUMME(menge*preis)"), Some("#,##0.00")).unwrap();
    assert_eq!(measures::values(&b, &d, "T").unwrap(), vec![("Umsatz".to_string(), json!(13.0), json!("#,##0.00"))]);
    assert!(measures::set(&b, &d, "T", "menge", Some("=SUM(menge)"), None).unwrap_err().contains("column"));
    assert!(measures::set(&b, &d, "T", "X", Some("=SUM(region)"), None).is_err(), "a sum of texts gives no value");

    // In each group of a PivotTable.
    tables::derive(&b, &d, "P", &json!({ "steps": [{"op": "source", "table": "T"}, {"op": "group", "by": ["region"], "values": [{"measure": "Umsatz"}]}] })).unwrap();
    assert_eq!(rows(&d, "P"), json!([{"region": "Nord", "Umsatz": 7.0}, {"region": "Süd", "Umsatz": 6.0}]));
    let p = xl_polars::store::tables(&d).unwrap().into_iter().find(|t| t["name"] == "P").unwrap();
    assert_eq!(p["columns"].as_array().unwrap().iter().find(|c| c["name"] == "Umsatz").unwrap()["format"], "#,##0.00", "the measure's format");

    // In a formula of the table by its name; it follows the measure.
    tables::set_formula(&b, &d, "T", "anteil", Some("=menge*preis/Umsatz")).unwrap();
    assert_eq!(rows(&d, "T").as_array().unwrap().iter().map(|r| (r["anteil"].as_f64().unwrap() * 13.0).round() as i64).collect::<Vec<_>>(), [3, 6, 4]);
    let listed = xl_polars::store::tables(&d).unwrap();
    assert_eq!(listed.iter().find(|t| t["name"] == "T").unwrap()["columns"].as_array().unwrap().iter().find(|c| c["name"] == "anteil").unwrap()["formula"], "menge*preis/Umsatz");
    measures::set(&b, &d, "T", "Umsatz", Some("=SUMME(menge)"), None).unwrap();
    assert_eq!(rows(&d, "T")[1]["anteil"], json!(1.0), "6 of 6");

    // In Excel: the formula over the whole columns.
    let (bytes, left) = excel::workbook(&b, &d, excel::Which::One("T", None)).unwrap();
    assert!(left.is_empty(), "{left:?}");
    let wb = xl_cells::read_bytes(bytes).unwrap();
    let f = (0..wb.cells.len()).filter(|&i| wb.cells.col[i] == 3 && wb.cells.row[i] == 1).find_map(|i| wb.cells.formula[i].clone()).unwrap();
    assert!(f.contains("SUMPRODUCT") || f.contains("SUM"), "{f}");
    let _ = std::fs::remove_dir_all(&d);
}
