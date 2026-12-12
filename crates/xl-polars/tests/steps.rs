//! The steps a table is made by (gate P2 of the editor's plan): each list of steps in
//! tests/data/steps gives its expected rows here, on the Polars built in, and in the
//! Python tests on the Polars of the environment and in the WebAssembly module
//! (bindings/python/tests/test_openpyxl_tables.py, `test_steps_give_the_same_tables`).
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use xl_engine::tables;
use xl_polars::Polars;

#[test]
fn every_list_of_steps_gives_its_rows() {
    let b = Polars::default();
    let folder = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/data/steps");
    let mut cases: Vec<_> = std::fs::read_dir(&folder).unwrap().flatten().map(|e| e.path()).collect();
    cases.sort();
    assert!(cases.len() >= 7);
    for path in cases {
        let case: J = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
        let name = path.file_stem().unwrap().to_string_lossy().to_string();
        let dir = std::env::temp_dir().join(format!("xl-steps-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        for (table, t) in case["tables"].as_object().unwrap() {
            let columns: Vec<(String, String)> = t["columns"].as_array().unwrap().iter().map(|c| (c[0].as_str().unwrap().to_string(), c[1].as_str().unwrap().to_string())).collect();
            tables::new_table_of(&b, &dir, table, &columns).unwrap();
            xl_polars::store::patch(&dir, table, &json!({ "delete": [0], "insert": { "rows": t["rows"] } })).unwrap();
        }
        let spec = if case["spec"].is_object() { case["spec"].clone() } else { json!({ "steps": case["steps"] }) };
        tables::derive(&b, &dir, "Q", &spec).unwrap_or_else(|why| panic!("{name}: {why}"));
        let got = xl_engine::view::rows_json(&xl_polars::store::read_region(&dir, "Q").unwrap(), 0, usize::MAX).unwrap();
        assert_eq!(got, case["expect"], "{name}");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
