//! Tables with their logic and no workbook: formulas by names, calculated from the notes.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use std::fs;
use std::path::PathBuf;
use xl_engine::data::Frame;
use xl_engine::tables::{add_column, derive, detach, drop_column, drop_table, move_column, new_table, rename_column, rename_table, set_formula};
use xl_engine::store::Backend;
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-tables-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

fn numbers(dir: &PathBuf, table: &str, column: &str) -> Vec<f64> {
    let df: Frame = Polars::default().read_parquet(&dir.join(format!("{table}.parquet"))).unwrap();
    df.column(column).unwrap().data.numbers().into_iter().map(|v| v.unwrap()).collect()
}

#[test]
fn a_column_gets_a_formula_by_names_and_is_calculated_without_a_workbook() {
    let dir = dir("formula");
    let orders = xl_engine::frame![("region", vec!["north", "south", "north", "west"]), ("qty", vec![1i64, 2, 3, 4]), ("price", vec![2.0, 2.5, 2.0, 5.0])].unwrap();
    new_table(&Polars::default(), &dir, "Orders", &orders).unwrap();
    new_table(&Polars::default(), &dir, "Regions", &xl_engine::frame![("region", vec!["north", "south", "east"])].unwrap()).unwrap();

    // A new column of the own row, by bare names.
    let done = set_formula(&Polars::default(), &dir, "Orders", "amount", Some("=qty*price")).unwrap();
    assert_eq!(done.done, vec![("Orders".to_string(), "amount".to_string())]);
    assert_eq!(numbers(&dir, "Orders", "amount"), vec![2.0, 5.0, 6.0, 20.0]);

    // A column that reads another table, and one that reads a calculated column.
    set_formula(&Polars::default(), &dir, "Regions", "total", Some("=SUMIF(Orders[region], region, Orders[amount])")).unwrap();
    assert_eq!(numbers(&dir, "Regions", "total"), vec![8.0, 5.0, 0.0]);
    set_formula(&Polars::default(), &dir, "Orders", "share", Some("=amount/SUM(Orders[amount])")).unwrap();
    assert_eq!(numbers(&dir, "Orders", "share"), vec![2.0 / 33.0, 5.0 / 33.0, 6.0 / 33.0, 20.0 / 33.0]);

    // Another formula for a column: what reads it follows.
    set_formula(&Polars::default(), &dir, "Orders", "amount", Some("=qty*price*2")).unwrap();
    assert_eq!(numbers(&dir, "Regions", "total"), vec![16.0, 10.0, 0.0]);

    // What cannot be is said, and nothing is changed.
    let why = set_formula(&Polars::default(), &dir, "Orders", "amount", Some("=qty*prize")).unwrap_err();
    assert!(why.contains("prize"), "{why}");
    assert_eq!(numbers(&dir, "Orders", "amount"), vec![4.0, 10.0, 12.0, 40.0]);
}

/// How long a formula takes on many rows (not a test of values): `XL_ROWS=1000000 cargo test … -- --ignored --nocapture`.
#[test]
#[ignore]
fn measure() {
    let n: usize = std::env::var("XL_ROWS").ok().and_then(|v| v.parse().ok()).unwrap_or(100_000);
    let dir = dir("measure");
    let regions: Vec<String> = (0..n).map(|k| format!("r{}", k % 1000)).collect();
    let orders = xl_engine::frame![("region", regions.iter().map(|r| r.as_str()).collect::<Vec<&str>>()), ("qty", (0..n as i64).collect::<Vec<i64>>()), ("price", vec![2.5; n])].unwrap();
    new_table(&Polars::default(), &dir, "Orders", &orders).unwrap();
    new_table(&Polars::default(), &dir, "Regions", &xl_engine::frame![("region", regions[..1000.min(n)].iter().map(|r| r.as_str()).collect::<Vec<&str>>())].unwrap()).unwrap();
    let t = std::time::Instant::now();
    set_formula(&Polars::default(), &dir, "Orders", "amount", Some("=qty*price")).unwrap();
    eprintln!("{n} rows: qty*price {:?}", t.elapsed());
    let t = std::time::Instant::now();
    let r = set_formula(&Polars::default(), &dir, "Regions", "total", Some("=SUMIF(Orders[region], region, Orders[amount])"));
    eprintln!("{n} rows: SUMIF into 1000 rows {:?} {:?}", t.elapsed(), r.map(|r| (r.done, r.kept)));
    let t = std::time::Instant::now();
    let r = set_formula(&Polars::default(), &dir, "Orders", "share", Some("=amount/SUMIF(Orders[region], region, Orders[amount])"));
    eprintln!("{n} rows: SUMIF in every row {:?} {:?}", t.elapsed(), r.map(|r| (r.done, r.kept)));
}

fn formula_of(dir: &PathBuf, table: &str, column: &str) -> Option<String> {
    let tables = xl_polars::store::tables(dir).unwrap();
    let t = tables.iter().find(|t| t["name"] == table).unwrap();
    t["columns"].as_array().unwrap().iter().find(|c| c["name"] == column).and_then(|c| c["formula"].as_str().map(str::to_string))
}

#[test]
fn columns_are_added_renamed_and_taken_away_and_the_formulas_follow() {
    let dir = dir("columns");
    let b = Polars::default();
    new_table(&b, &dir, "Orders", &xl_engine::frame![("region", vec!["north", "south"]), ("qty", vec![1i64, 2]), ("price", vec![2.0, 2.5])].unwrap()).unwrap();
    new_table(&b, &dir, "Regions", &xl_engine::frame![("region", vec!["north", "south"])].unwrap()).unwrap();
    set_formula(&b, &dir, "Orders", "amount", Some("=qty*price")).unwrap();
    set_formula(&b, &dir, "Regions", "total", Some("=SUMIF(Orders[region], region, Orders[amount])")).unwrap();

    // Another name for a column: every formula that names it is written with the new one.
    rename_column(&b, &dir, "Orders", "amount", "net").unwrap();
    assert_eq!(formula_of(&dir, "Regions", "total").unwrap().replace(' ', ""), "SUMIF(Orders[region],region,Orders[net])");
    rename_column(&b, &dir, "Orders", "qty", "units").unwrap();
    assert_eq!(formula_of(&dir, "Orders", "net").unwrap(), "units*price");
    assert_eq!(numbers(&dir, "Regions", "total"), vec![2.0, 5.0]);
    // Only the column of that table: `region` of Regions is another one.
    rename_column(&b, &dir, "Orders", "region", "area").unwrap();
    assert_eq!(formula_of(&dir, "Regions", "total").unwrap().replace(' ', ""), "SUMIF(Orders[area],region,Orders[net])");
    assert_eq!(numbers(&dir, "Regions", "total"), vec![2.0, 5.0]);

    // A column a formula reads stays; one that nothing reads can go. So with a table.
    let why = drop_column(&b, &dir, "Orders", "price").unwrap_err();
    assert!(why.contains("Orders[net]"), "{why}");
    assert!(drop_table(&b, &dir, "Orders").unwrap_err().contains("Regions[total]"));
    add_column(&b, &dir, "Orders", "note", "String").unwrap();
    assert!(add_column(&b, &dir, "Orders", "note", "String").is_err());
    drop_column(&b, &dir, "Orders", "note").unwrap();
    drop_column(&b, &dir, "Regions", "total").unwrap();
    drop_table(&b, &dir, "Orders").unwrap();
    assert_eq!(xl_polars::store::tables(&dir).unwrap().len(), 1);
    assert!(new_table(&b, &dir, "Regions", &xl_engine::frame![("x", vec![1i64])].unwrap()).is_err(), "a name is taken once");
}

#[test]
fn a_store_leaves_its_workbook_and_calculates_as_before() {
    use xl_cells::{Sheet, Value, Workbook};
    let dir = dir("detach");
    let mut wb = Workbook::default();
    wb.sheets.push(Sheet { name: "Sales".into(), ..Default::default() });
    wb.sheets.push(Sheet { name: "Model".into(), ..Default::default() });
    let c = &mut wb.cells;
    for (k, h) in ["item", "qty", "price", "amount"].iter().enumerate() {
        c.push(0, 0, k as u32, Value::Text(h.to_string()), None, 0);
    }
    for r in 0..3u32 {
        c.push(0, 1 + r, 0, Value::Text(format!("item{r}")), None, 0);
        c.push(0, 1 + r, 1, Value::Number((r + 1) as f64), None, 0);
        c.push(0, 1 + r, 2, Value::Number(2.0), None, 0);
        c.push(0, 1 + r, 3, Value::Number((r + 1) as f64 * 6.0), Some(format!("B{0}*C{0}*Model!$B$1", r + 2)), 0);
    }
    c.push(1, 0, 0, Value::Text("Factor".into()), None, 0);
    c.push(1, 0, 1, Value::Number(3.0), None, 0);
    c.push(1, 1, 0, Value::Text("Gross".into()), None, 0);
    c.push(1, 1, 1, Value::Number(36.0), Some("SUM(Sales!D2:D4)".into()), 0);
    let bytes = xl_cells::write_bytes(&wb).unwrap();
    xl_polars::store::create(&dir, &bytes, &wb, true).unwrap();
    let b = Polars::default();

    let done = detach(&b, &dir).unwrap();
    assert!(done.kept.is_empty(), "{:?}", done.kept);
    assert!(!dir.join("workbook.xlsx").exists());
    assert_eq!(formula_of(&dir, "Sales", "amount").unwrap(), "[@qty]*[@price]*Factor");
    let read = |name: &str| xl_polars::store::read_wide(&dir, name).unwrap();
    assert_eq!(read("Model").column("Gross").unwrap().data.numbers(), vec![Some(36.0)]);

    // Data changed, a single value changed: all that reads them follows, without a workbook.
    xl_polars::store::patch(&dir, "Sales", &serde_json::json!({ "set": [{ "row": 0, "column": "qty", "value": 10 }] })).unwrap();
    xl_polars::store::patch(&dir, "Model", &serde_json::json!({ "set": [{ "name": "Factor", "value": 2 }] })).unwrap();
    xl_engine::tables::recalculate(&b, &dir).unwrap();
    assert_eq!(read("Sales").column("amount").unwrap().data.numbers(), vec![Some(40.0), Some(8.0), Some(12.0)]);
    assert_eq!(read("Model").column("Gross").unwrap().data.numbers(), vec![Some(60.0)]);

    // A formula of a single value, by names.
    set_formula(&b, &dir, "Model", "Gross", Some("=SUM(Sales[amount])*2")).unwrap();
    assert_eq!(read("Model").column("Gross").unwrap().data.numbers(), vec![Some(120.0)]);
}

#[test]
fn a_formula_reads_dates_and_its_number_is_shown_as_a_date() {
    use xl_engine::data::{Column, Data};
    let dir = dir("dates");
    let b = Polars::default();
    // 2026-01-31 and 2026-03-15, as days since 1970.
    let frame = Frame::of(vec![Column::new("day", Data::Date(vec![Some(20_484), Some(20_527)])), Column::new("n", Data::Int64(vec![Some(1), Some(2)]))]).unwrap();
    new_table(&b, &dir, "T", &frame).unwrap();
    set_formula(&b, &dir, "T", "year", Some("=YEAR(day)")).unwrap();
    set_formula(&b, &dir, "T", "month", Some("=MONTH(day)+n")).unwrap();
    set_formula(&b, &dir, "T", "due", Some("=day+30")).unwrap();
    assert_eq!(numbers(&dir, "T", "year"), vec![2026.0, 2026.0]);
    assert_eq!(numbers(&dir, "T", "month"), vec![2.0, 5.0]);
    // A formula gives the number of the day; shown as a date it is one in the file.
    assert_eq!(numbers(&dir, "T", "due"), vec![46_083.0, 46_126.0]);
    xl_engine::tables::set_type(&b, &dir, "T", "due", "Date").unwrap();
    let read = |c: &str| b.read_parquet(&dir.join("T.parquet")).unwrap().column(c).unwrap().data.clone();
    assert_eq!(read("due"), Data::Date(vec![Some(20_514), Some(20_557)]));
    // It stays a date when the data changes, and a formula that reads it reads its number.
    xl_polars::store::patch(&dir, "T", &serde_json::json!({ "set": [{ "row": 0, "column": "day", "value": "2026-02-01" }] })).unwrap();
    xl_engine::tables::recalculate(&b, &dir).unwrap();
    assert_eq!(read("due"), Data::Date(vec![Some(20_515), Some(20_557)]));
    set_formula(&b, &dir, "T", "late", Some("=IF(due>DATE(2026,3,10), \"late\", \"ok\")")).unwrap();
    assert_eq!(read("late"), Data::String(vec![Some("ok".into()), Some("late".into())]));
}

#[test]
fn changes_are_taken_back_and_done_again_and_kept_states_share_their_files() {
    use xl_engine::store::{redo, redoable, remember, undo, undoable};
    let dir = dir("undo");
    let b = Polars::default();
    new_table(&b, &dir, "A", &xl_engine::frame![("n", vec![1i64, 2, 3])].unwrap()).unwrap();
    new_table(&b, &dir, "B", &xl_engine::frame![("m", vec![10i64])].unwrap()).unwrap();
    let change = |what: &str, value: i64| {
        remember(&dir, what).unwrap();
        xl_polars::store::patch(&dir, "A", &serde_json::json!({ "set": [{ "row": 0, "column": "n", "value": value }] })).unwrap();
    };
    change("first", 100);
    change("second", 200);
    change("third", 300);
    assert_eq!(numbers(&dir, "A", "n")[0], 300.0);
    assert_eq!(undoable(&dir), vec!["third", "second", "first"]);

    // Back two steps, forth one, and a new change: what was undone cannot be done again then.
    assert_eq!(undo(&dir).unwrap().as_deref(), Some("third"));
    assert_eq!(undo(&dir).unwrap().as_deref(), Some("second"));
    assert_eq!(numbers(&dir, "A", "n")[0], 100.0);
    assert_eq!(redoable(&dir), vec!["second", "third"]);
    assert_eq!(redo(&dir).unwrap().as_deref(), Some("second"));
    assert_eq!(numbers(&dir, "A", "n")[0], 200.0);
    assert_eq!((undoable(&dir), redoable(&dir)), (vec!["second".to_string(), "first".to_string()], vec!["third".to_string()]));
    change("another", 7);
    assert!(redoable(&dir).is_empty() && redo(&dir).unwrap().is_none());
    assert_eq!(undo(&dir).unwrap().as_deref(), Some("another"));
    assert_eq!(numbers(&dir, "A", "n")[0], 200.0);
    assert_eq!(undo(&dir).unwrap().as_deref(), Some("second"));
    assert_eq!(undo(&dir).unwrap().as_deref(), Some("first"));
    assert_eq!(numbers(&dir, "A", "n"), vec![1.0, 2.0, 3.0]);
    assert!(undo(&dir).unwrap().is_none());

    // A kept state holds the files that did not change as the same files (or, where the
    // file system has them, as clones that share their blocks: macOS), not as copies.
    #[cfg(unix)]
    {
        use std::os::unix::fs::MetadataExt;
        change("again", 5);
        let kept = dir.join(".undo").join("0");
        let same = std::fs::metadata(dir.join("B.parquet")).unwrap().ino() == std::fs::metadata(kept.join("B.parquet")).unwrap().ino();
        assert!(same || (cfg!(target_os = "macos") && std::fs::read(dir.join("B.parquet")).unwrap() == std::fs::read(kept.join("B.parquet")).unwrap()), "the table that did not change is one file, or a clone of it");
        assert_ne!(std::fs::metadata(dir.join("A.parquet")).unwrap().ino(), std::fs::metadata(kept.join("A.parquet")).unwrap().ino(), "the changed one is a new file");
        assert_eq!(Polars::default().read_parquet(&kept.join("A.parquet")).unwrap().column("n").unwrap().data.numbers()[0], Some(1.0), "and the state kept has what it had");
    }
}

#[test]
fn a_row_with_a_formula_of_its_own_keeps_it_when_the_workbook_leaves() {
    use xl_cells::{Sheet, Value, Workbook};
    let dir = dir("exception");
    let mut wb = Workbook::default();
    // An Excel table, so that its rows are a table whatever they hold.
    wb.sheets.push(Sheet { name: "Sales".into(), tables: vec![r#"<table id="1" name="Sales" displayName="Sales" ref="A1:D6"/>"#.to_string()], ..Default::default() });
    let c = &mut wb.cells;
    for (k, h) in ["item", "qty", "price", "amount"].iter().enumerate() {
        c.push(0, 0, k as u32, Value::Text(h.to_string()), None, 0);
    }
    for r in 0..5u32 {
        c.push(0, 1 + r, 0, Value::Text(format!("item{r}")), None, 0);
        c.push(0, 1 + r, 1, Value::Number((r + 1) as f64), None, 0);
        c.push(0, 1 + r, 2, Value::Number(2.0), None, 0);
        // The fourth row has a formula of its own (a surcharge), the second a fixed value.
        match r {
            3 => c.push(0, 1 + r, 3, Value::Number(108.0), Some(format!("B{0}*C{0}+100", r + 2)), 0),
            1 => c.push(0, 1 + r, 3, Value::Number(999.0), None, 0),
            _ => c.push(0, 1 + r, 3, Value::Number((r + 1) as f64 * 2.0), Some(format!("B{0}*C{0}", r + 2)), 0),
        }
    }
    let bytes = xl_cells::write_bytes(&wb).unwrap();
    xl_polars::store::create(&dir, &bytes, &wb, true).unwrap();
    let b = Polars::default();
    detach(&b, &dir).unwrap();
    let amount = || xl_polars::store::read_region(&dir, "Sales").unwrap().column("amount").unwrap().data.numbers();
    assert_eq!(amount(), vec![Some(2.0), Some(999.0), Some(6.0), Some(108.0), Some(10.0)]);
    let listed = xl_polars::store::tables(&dir).unwrap();
    let column = listed[0]["columns"].as_array().unwrap().iter().find(|c| c["name"] == "amount").unwrap().clone();
    // (Three of five rows share a formula: fewer than two thirds, so the column is one of
    // values and every row with a formula is a row of its own. Each keeps its formula.)
    assert_eq!(column["exceptions"], serde_json::json!([{ "row": 0, "logic": "[@qty]*[@price]" }, { "row": 2, "logic": "[@qty]*[@price]" }, { "row": 3, "logic": "[@qty]*[@price]+100" }, { "row": 4, "logic": "[@qty]*[@price]" }]));

    // New data: the column by its formula, the row by its own, the fixed value as it is.
    xl_polars::store::patch(&dir, "Sales", &serde_json::json!({ "set": [{ "row": 0, "column": "qty", "value": 10 }, { "row": 3, "column": "qty", "value": 10 }, { "row": 1, "column": "qty", "value": 10 }] })).unwrap();
    xl_engine::tables::recalculate(&b, &dir).unwrap();
    assert_eq!(amount(), vec![Some(20.0), Some(999.0), Some(6.0), Some(120.0), Some(10.0)]);
}

#[test]
fn a_row_that_is_not_as_its_column_is_goes_with_its_row() {
    use serde_json::json;
    let (dir, b) = (dir("ownrows"), Polars::default());
    new_table(&b, &dir, "T", &xl_engine::frame![("qty", vec![1i64, 2, 3, 4]), ("price", vec![2.0, 2.0, 2.0, 2.0])].unwrap()).unwrap();
    set_formula(&b, &dir, "T", "amount", Some("=qty*price")).unwrap();
    // Row 2 holds a plain value in the calculated column, as a workbook left it.
    let path = dir.join("T.parquet");
    let mut note: serde_json::Value = serde_json::from_str(&b.read_note(&path).unwrap().unwrap()).unwrap();
    note["columns"][2]["exceptions"] = json!([{ "row": 2 }]);
    let mut frame = b.read_parquet(&path).unwrap();
    frame.columns[2] = xl_engine::data::Column::new("amount", xl_engine::data::Data::Float64(vec![Some(2.0), Some(4.0), Some(99.0), Some(8.0)]));
    b.write_parquet(&path, &frame, Some(&note.to_string())).unwrap();
    let patch = |p: serde_json::Value| {
        xl_polars::store::patch(&dir, "T", &p).unwrap();
        xl_engine::tables::recalculate(&b, &dir).unwrap();
        numbers(&dir, "T", "amount")
    };
    assert_eq!(patch(json!({ "set": [{ "row": 0, "column": "qty", "value": 5 }] })), vec![10.0, 4.0, 99.0, 8.0]);
    // A row above it: the value goes down with its row. A row below it: it stays.
    assert_eq!(patch(json!({ "insert": { "at": 1, "rows": [{ "qty": 7, "price": 1.0 }] } })), vec![10.0, 7.0, 4.0, 99.0, 8.0]);
    assert_eq!(patch(json!({ "insert": { "rows": [{ "qty": 1, "price": 1.0 }] } })), vec![10.0, 7.0, 4.0, 99.0, 8.0, 1.0]);
    // Rows above it deleted: it comes up. A column named anew that the formula reads: it is that row still.
    assert_eq!(patch(json!({ "delete": [0, 2] })), vec![7.0, 99.0, 8.0, 1.0]);
    rename_column(&b, &dir, "T", "qty", "units").unwrap();
    assert_eq!(patch(json!({ "set": [{ "row": 1, "column": "units", "value": 50 }, { "row": 2, "column": "units", "value": 5 }] })), vec![7.0, 99.0, 10.0, 1.0]);
    // Deleted itself, the column is as it is in every row.
    assert_eq!(patch(json!({ "delete": [1] })), vec![7.0, 10.0, 1.0]);
    assert_eq!(patch(json!({ "insert": { "at": 0, "rows": [{ "units": 2, "price": 2.0 }] } })), vec![4.0, 7.0, 10.0, 1.0]);
}

#[test]
fn a_column_named_like_a_cell_is_the_column() {
    let dir = dir("names");
    let b = Polars::default();
    // c2 and ab12 are addresses of cells in a sheet; here they are columns.
    new_table(&b, &dir, "T", &xl_engine::frame![("c0", vec![1i64, 2]), ("c2", vec![10i64, 20]), ("ab12", vec![100i64, 200])].unwrap()).unwrap();
    set_formula(&b, &dir, "T", "sum", Some("=c0+c2+ab12")).unwrap();
    assert_eq!(numbers(&dir, "T", "sum"), vec![111.0, 222.0]);
    set_formula(&b, &dir, "T", "d4", Some("=sum*2")).unwrap();
    set_formula(&b, &dir, "T", "more", Some("=d4+SUM(T[c2])")).unwrap();
    assert_eq!(numbers(&dir, "T", "more"), vec![252.0, 474.0]);
    // Named anew, the formulas follow; read by a formula, a column stays.
    rename_column(&b, &dir, "T", "c2", "price").unwrap();
    assert_eq!(formula_of(&dir, "T", "sum").unwrap(), "c0+price+ab12");
    assert_eq!(numbers(&dir, "T", "more"), vec![252.0, 474.0]);
    assert!(drop_column(&b, &dir, "T", "ab12").unwrap_err().contains("T[sum]"));
}

#[test]
fn a_column_moves_and_a_table_is_named_anew_and_the_formulas_follow() {
    let (dir, b) = (dir("move"), Polars::default());
    new_table(&b, &dir, "Orders", &xl_engine::frame![("region", vec!["north", "south", "north"]), ("qty", vec![1i64, 2, 3]), ("price", vec![2.0, 2.5, 2.0])].unwrap()).unwrap();
    new_table(&b, &dir, "Regions", &xl_engine::frame![("region", vec!["north", "south"])].unwrap()).unwrap();
    set_formula(&b, &dir, "Orders", "amount", Some("=qty*price")).unwrap();
    set_formula(&b, &dir, "Regions", "total", Some("=SUMIF(Orders[region], region, Orders[amount])")).unwrap();
    let columns = |table: &str| -> Vec<String> {
        let all = xl_polars::store::tables(&dir).unwrap();
        let t = all.iter().find(|t| t["name"] == table).unwrap();
        t["columns"].as_array().unwrap().iter().map(|c| c["name"].as_str().unwrap().to_string()).collect()
    };

    // A column in another place: the table lists it there, the file holds it there, the values are the same.
    move_column(&b, &dir, "Orders", "amount", 0).unwrap();
    assert_eq!(columns("Orders"), ["amount", "region", "qty", "price"]);
    assert_eq!(b.read_parquet(&dir.join("Orders.parquet")).unwrap().names(), ["amount", "region", "qty", "price"]);
    move_column(&b, &dir, "Orders", "region", 99).unwrap();
    assert_eq!(columns("Orders"), ["amount", "qty", "price", "region"]);
    assert_eq!(numbers(&dir, "Orders", "amount"), vec![2.0, 5.0, 6.0]);
    assert!(move_column(&b, &dir, "Orders", "nope", 0).is_err());

    // Another name for the table: its file, and the formulas that name it.
    rename_table(&b, &dir, "Orders", "Sales").unwrap();
    assert!(dir.join("Sales.parquet").exists() && !dir.join("Orders.parquet").exists());
    assert_eq!(formula_of(&dir, "Regions", "total").unwrap().replace(' ', ""), "SUMIF(Sales[region],region,Sales[amount])");
    assert_eq!(formula_of(&dir, "Sales", "amount").unwrap(), "qty*price");
    // It calculates on as before.
    let patch = serde_json::json!({ "set": [{ "row": 0, "column": "qty", "value": 10 }] });
    xl_polars::store::patch(&dir, "Sales", &patch).unwrap();
    xl_engine::tables::recalculate(&b, &dir).unwrap();
    assert_eq!(numbers(&dir, "Sales", "amount"), vec![20.0, 5.0, 6.0]);
    assert_eq!(numbers(&dir, "Regions", "total"), vec![26.0, 5.0]);
    assert!(rename_table(&b, &dir, "Sales", "Regions").unwrap_err().contains("already"));
    assert!(rename_table(&b, &dir, "Sales", "my table").unwrap_err().contains("cannot be the name"));
}

#[test]
fn a_table_is_made_from_others_and_follows_them() {
    use serde_json::json;
    let (dir, b) = (dir("derived"), Polars::default());
    let orders = xl_engine::frame![("region", vec!["north", "south", "north", "west", "south"]), ("qty", vec![1i64, 2, 3, 4, 5]), ("price", vec![2.0, 2.5, 2.0, 5.0, 1.0])].unwrap();
    new_table(&b, &dir, "Orders", &orders).unwrap();
    new_table(&b, &dir, "Regions", &xl_engine::frame![("name", vec!["north", "south"]), ("head", vec!["Ann", "Bo"])].unwrap()).unwrap();
    set_formula(&b, &dir, "Orders", "amount", Some("=qty*price")).unwrap();
    let texts = |table: &str, column: &str| -> Vec<String> {
        let df: Frame = b.read_parquet(&dir.join(format!("{table}.parquet"))).unwrap();
        (0..df.height).map(|r| df.column(column).unwrap().data.text(r).unwrap_or_default()).collect()
    };
    let patch = |table: &str, p: serde_json::Value| {
        xl_polars::store::patch(&dir, table, &p).unwrap();
        xl_engine::tables::recalculate(&b, &dir).unwrap();
    };

    // Grouped: one row for each region, with the sum of a calculated column and how many rows.
    let spec = json!({ "source": "Orders", "group": ["region"], "values": [{ "name": "amount", "column": "amount", "how": "sum" }, { "name": "orders", "how": "count" }] });
    derive(&b, &dir, "ByRegion", &spec).unwrap();
    assert_eq!(texts("ByRegion", "region"), ["north", "south", "west"]);
    assert_eq!(numbers(&dir, "ByRegion", "amount"), vec![8.0, 10.0, 20.0]);
    assert_eq!(numbers(&dir, "ByRegion", "orders"), vec![2.0, 2.0, 1.0]);
    // It follows its source: a value changed, a row more.
    patch("Orders", json!({ "set": [{ "row": 0, "column": "qty", "value": 10 }], "insert": { "rows": [{ "region": "east", "qty": 1, "price": 1.0 }] } }));
    assert_eq!(texts("ByRegion", "region"), ["north", "south", "west", "east"]);
    assert_eq!(numbers(&dir, "ByRegion", "amount"), vec![26.0, 10.0, 20.0, 1.0]);
    // A calculated column of its own, and a formula of another table that reads it.
    set_formula(&b, &dir, "ByRegion", "mean", Some("=amount/orders")).unwrap();
    assert_eq!(numbers(&dir, "ByRegion", "mean"), vec![13.0, 5.0, 20.0, 1.0]);
    set_formula(&b, &dir, "Regions", "sold", Some("=SUMIF(ByRegion[region], name, ByRegion[amount])")).unwrap();
    assert_eq!(numbers(&dir, "Regions", "sold"), vec![26.0, 10.0]);
    patch("Orders", json!({ "delete": [5] }));
    assert_eq!(numbers(&dir, "ByRegion", "mean"), vec![13.0, 5.0, 20.0]);

    // Made another way: filtered, joined with another table, sorted; an expression of Polars as a value.
    let spec = json!({
        "source": "Orders", "join": { "table": "Regions", "on": [["region", "name"]] }, "filter": "pl.col(\"qty\") > 1",
        "group": ["region", "head"], "values": [{ "name": "most", "expr": "pl.col(\"amount\").max()" }], "sort": [{ "column": "most", "desc": true }, { "column": "region" }],
    });
    derive(&b, &dir, "Top", &spec).unwrap();

    assert_eq!(texts("Top", "region"), ["north", "west", "south"]);
    assert_eq!(texts("Top", "head"), ["Ann", "", "Bo"]);
    assert_eq!(numbers_or(&dir, "Top", "most"), vec![20.0, 20.0, 5.0]);
    // Made another way that gives the same rows: how it is made is kept all the same.
    derive(&b, &dir, "Top", &json!({ "source": spec["source"], "join": spec["join"], "filter": "pl.col(\"qty\") > 1.5", "group": spec["group"], "values": spec["values"], "sort": spec["sort"] })).unwrap();
    let listed = xl_polars::store::tables(&dir).unwrap();
    assert_eq!(listed.iter().find(|t| t["name"] == "Top").unwrap()["derived"]["filter"], "pl.col(\"qty\") > 1.5");
    // Without groups: the rows themselves, with the columns of the row joined to each.
    derive(&b, &dir, "Rows", &json!({ "source": "Orders", "join": { "table": "Regions", "on": [["region", "name"]] }, "filter": "pl.col(\"head\").is_not_null()" })).unwrap();
    assert_eq!(texts("Rows", "head"), ["Ann", "Bo", "Ann", "Bo"]);
    // A table made from one made from others follows too.
    derive(&b, &dir, "Heads", &json!({ "source": "Rows", "group": ["head"], "values": [{ "name": "qty", "column": "qty", "how": "sum" }] })).unwrap();
    assert_eq!(numbers(&dir, "Heads", "qty"), vec![13.0, 7.0]);
    patch("Orders", json!({ "set": [{ "row": 1, "column": "qty", "value": 20 }] }));
    assert_eq!(numbers(&dir, "Heads", "qty"), vec![13.0, 25.0]);
    // Values without a group: one row, of all rows (a PivotTable with »Werte« only).
    derive(&b, &dir, "Total", &json!({ "source": "Rows", "values": [{ "name": "qty", "column": "qty", "how": "sum" }, { "name": "rows", "how": "count" }] })).unwrap();
    assert_eq!((numbers(&dir, "Total", "qty"), numbers(&dir, "Total", "rows")), (vec![38.0], vec![4.0]));
    drop_table(&b, &dir, "Total").unwrap();

    // What it is made of is not changed in it; what it is made from stays while it is.
    assert!(xl_polars::store::patch(&dir, "ByRegion", &json!({ "set": [{ "row": 0, "column": "amount", "value": 1 }] })).unwrap_err().contains("made from \"Orders\""));
    assert!(set_formula(&b, &dir, "ByRegion", "amount", Some("=1")).unwrap_err().contains("made of"));
    assert!(add_column(&b, &dir, "ByRegion", "note", "String").unwrap_err().contains("made from"));
    assert!(drop_table(&b, &dir, "Orders").unwrap_err().contains("ByRegion"));
    assert!(drop_column(&b, &dir, "Orders", "region").unwrap_err().contains("ByRegion"));
    assert!(derive(&b, &dir, "Rows", &json!({ "source": "Heads" })).unwrap_err().contains("made from itself"));
    assert!(derive(&b, &dir, "Orders", &json!({ "source": "Regions" })).unwrap_err().contains("table of data"));
    // Its source named anew, and a column of it: the table follows.
    rename_column(&b, &dir, "Orders", "region", "area").unwrap();
    rename_table(&b, &dir, "Orders", "Sales").unwrap();
    patch("Sales", json!({ "set": [{ "row": 0, "column": "qty", "value": 1 }] }));
    assert_eq!(texts("ByRegion", "area"), ["north", "south", "west"]);
    assert_eq!(formula_of(&dir, "Regions", "sold").unwrap().replace(' ', ""), "SUMIF(ByRegion[area],name,ByRegion[amount])", "a formula that reads the table made follows the name too");
    assert_eq!(numbers(&dir, "Regions", "sold"), vec![8.0, 55.0]);
    assert_eq!(numbers(&dir, "ByRegion", "amount"), vec![8.0, 55.0, 20.0]);
    let listed = xl_polars::store::tables(&dir).unwrap();
    let t = listed.iter().find(|t| t["name"] == "ByRegion").unwrap();
    assert_eq!((t["kind"].as_str(), t["derived"]["source"].as_str(), t["columns"][0]["derived"].as_bool()), (Some("derived"), Some("Sales"), Some(true)));
}

fn numbers_or(dir: &PathBuf, table: &str, column: &str) -> Vec<f64> {
    let df: Frame = Polars::default().read_parquet(&dir.join(format!("{table}.parquet"))).unwrap();
    df.column(column).unwrap().data.numbers().into_iter().map(|v| v.unwrap_or(f64::NAN)).collect()
}

#[test]
fn a_column_named_anew_leaves_a_text_alone_that_is_a_value() {
    let (dir, b) = (dir("literal"), Polars::default());
    new_table(&b, &dir, "T", &xl_engine::frame![("kind", vec!["status", "other"]), ("status", vec![1i64, 2])].unwrap()).unwrap();
    set_formula(&b, &dir, "T", "flag", Some(r#"pl.when(pl.col("kind") == "status").then(1).otherwise(0)"#)).unwrap();
    let expr = || {
        let note: serde_json::Value = serde_json::from_str(&b.read_note(&dir.join("T.parquet")).unwrap().unwrap()).unwrap();
        note["columns"][2]["expr"].as_str().unwrap().to_string()
    };
    rename_column(&b, &dir, "T", "status", "state").unwrap();
    assert_eq!(expr(), r#"pl.when(pl.col("kind") == "status").then(1).otherwise(0)"#);
    // A name with a quote in it is quoted as Python quotes it.
    rename_column(&b, &dir, "T", "kind", "the \"kind\"").unwrap();
    assert_eq!(expr(), r#"pl.when(pl.col("the \"kind\"") == "status").then(1).otherwise(0)"#);
    xl_engine::tables::recalculate(&b, &dir).unwrap();
    assert_eq!(numbers(&dir, "T", "flag"), vec![1.0, 0.0]);
}
