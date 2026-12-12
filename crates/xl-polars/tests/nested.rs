//! Values of lists and structs changed deep inside, at a path (gate P1 of the plan for the
//! editor of the Polars database): the column keeps its type exactly, what is not
//! touched stays as it was, and what is no value of the type is refused.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use polars::prelude::*;
use proptest::prelude::*;
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_engine::tables;
use xl_polars::types::type_text;
use xl_polars::Polars;

const ORDER: &str = "Struct(kunde: String, posten: List(Struct(menge: Int64, sku: String)))";

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-nested-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn read(path: &Path) -> DataFrame {
    ParquetReader::new(std::fs::File::open(path).unwrap()).finish().unwrap()
}

/// A table `orders` with a number and an order of a customer with its lines.
fn orders(dir: &Path) -> PathBuf {
    let b = Polars::default();
    tables::new_table_of(&b, dir, "orders", &[("nr".into(), "Int64".into()), ("bestellung".into(), ORDER.into())]).unwrap();
    let rows = json!([
        {"nr": 10, "bestellung": r#"{"kunde": "Kim", "posten": [{"menge": 1, "sku": "a"}, {"menge": 2, "sku": "b"}]}"#},
        {"nr": 11, "bestellung": r#"{"kunde": "Lu", "posten": []}"#}]);
    xl_polars::store::patch(dir, "orders", &json!({ "delete": [0], "insert": { "rows": rows } })).unwrap();
    dir.join("orders.parquet")
}

fn change(dir: &Path, set: J) -> Result<usize, String> {
    xl_polars::store::patch(dir, "orders", &json!({ "set": [set] }))
}

fn order(dir: &Path, row: usize) -> J {
    let frame = xl_polars::store::read_region(dir, "orders").unwrap();
    serde_json::from_str(&frame.column("bestellung").unwrap().data.text(row).unwrap()).unwrap()
}

#[test]
fn a_value_deep_in_a_struct_of_lists_is_changed_and_the_type_stays() {
    let dir = dir("deep");
    let path = orders(&dir);
    let before = read(&path);

    change(&dir, json!({"row": 0, "column": "bestellung", "path": "posten[1].menge", "value": 7})).unwrap();
    change(&dir, json!({"row": 1, "column": "bestellung", "path": "posten", "insert": 0, "value": {"menge": 3, "sku": "c"}})).unwrap();
    change(&dir, json!({"row": 0, "column": "bestellung", "path": "posten", "remove": 0})).unwrap();
    change(&dir, json!({"row": 0, "column": "bestellung", "path": "kunde", "value": "Kai"})).unwrap();

    let after = read(&path);
    assert_eq!(type_text(after.column("bestellung").unwrap().dtype()), ORDER, "the type is as it was");
    assert!(after.column("nr").unwrap().equals_missing(before.column("nr").unwrap()), "the other column is untouched");
    assert_eq!(order(&dir, 0), json!({"kunde": "Kai", "posten": [{"menge": 7, "sku": "b"}]}));
    assert_eq!(order(&dir, 1), json!({"kunde": "Lu", "posten": [{"menge": 3, "sku": "c"}]}));

    // What is no value of the type there is refused, and the file stays as it is.
    let kept = read(&path);
    let why = change(&dir, json!({"row": 0, "column": "bestellung", "path": "posten[0].menge", "value": "viele"})).unwrap_err();
    assert!(!why.is_empty());
    assert!(read(&path).equals_missing(&kept), "nothing is written: {why}");
    // A place that is not there is said.
    let why = change(&dir, json!({"row": 0, "column": "bestellung", "path": "posten[4].menge", "value": 1})).unwrap_err();
    assert!(why.contains("1 elements") && why.contains("row 0"), "{why}");
    assert!(read(&path).equals_missing(&kept));
}

/// What can be done to the lines of an order, and the same done to the JSON in memory.
#[derive(Debug, Clone)]
enum Op {
    Set(usize, i64),
    Insert(usize, i64),
    Remove(usize),
}

fn op() -> impl Strategy<Value = Op> {
    prop_oneof![(0usize..4, -1000i64..1000).prop_map(|(k, v)| Op::Set(k, v)), (0usize..4, -1000i64..1000).prop_map(|(k, v)| Op::Insert(k, v)), (0usize..4).prop_map(Op::Remove)]
}

proptest! {
    #![proptest_config(ProptestConfig { cases: 24, ..ProptestConfig::default() })]

    /// Any sequence of changes gives what the same changes give to the value in memory;
    /// those that cannot be done are refused and change nothing.
    #[test]
    fn changes_at_paths_are_those_of_the_value(ops in prop::collection::vec(op(), 1..6)) {
        let dir = dir("prop");
        let path = orders(&dir);
        let mut expected = order(&dir, 0);
        for op in ops {
            let lines = expected["posten"].as_array().map_or(0, Vec::len);
            let (set, ok) = match op {
                Op::Set(k, v) => (json!({"row": 0, "column": "bestellung", "path": format!("posten[{k}].menge"), "value": v}), k < lines),
                Op::Insert(k, v) => (json!({"row": 0, "column": "bestellung", "path": "posten", "insert": k, "value": {"menge": v, "sku": "x"}}), k <= lines),
                Op::Remove(k) => (json!({"row": 0, "column": "bestellung", "path": "posten", "remove": k}), k < lines),
            };
            let before = read(&path);
            let done = change(&dir, set.clone());
            prop_assert_eq!(done.is_ok(), ok, "{} gave {:?}", set, done);
            if ok {
                expected = xl_engine::path::change(&expected, &set).unwrap();
            } else {
                prop_assert!(read(&path).equals_missing(&before));
            }
            prop_assert_eq!(order(&dir, 0), expected.clone());
            prop_assert_eq!(type_text(read(&path).column("bestellung").unwrap().dtype()), ORDER);
        }
        let _ = std::fs::remove_dir_all(&dir);
    }
}
