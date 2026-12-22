//! Every data type of Polars in a table: read, shown, changed in a cell, and written
//! as its own type again.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use polars::prelude::*;
use serde_json::json;
use std::path::PathBuf;
use xl_engine::store::Backend;
use xl_engine::tables;
use xl_polars::types::{type_of, type_text};
use xl_polars::Polars;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-types-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

/// A column of two values and a null, cast from what is easy to write.
fn column(name: &str, from: Series, dtype: &str) -> Column {
    from.strict_cast(&type_of(dtype).unwrap()).unwrap_or_else(|e| panic!("{name} as {dtype}: {e}")).with_name(name.into()).into()
}

fn all_types() -> DataFrame {
    let text = |v: [Option<&str>; 3]| Series::new("".into(), v.to_vec());
    let whole = Series::new("".into(), [Some(1i64), Some(100), None]);
    let lists = Series::new("".into(), [Some(Series::new("".into(), [1i64, 2])), Some(Series::new("".into(), [3i64, 4])), None]);
    let mut df = DataFrame::new(
        3,
        vec![
            column("i8", whole.clone(), "Int8"),
            column("i16", whole.clone(), "Int16"),
            column("i32", whole.clone(), "Int32"),
            column("i64", whole.clone(), "Int64"),
            column("u8", whole.clone(), "UInt8"),
            column("u16", whole.clone(), "UInt16"),
            column("u32", whole.clone(), "UInt32"),
            column("u64", whole.clone(), "UInt64"),
            column("i128", whole.clone(), "Int128"),
            column("f32", Series::new("".into(), [Some(1.5f64), Some(-2.25), None]), "Float32"),
            column("f64", Series::new("".into(), [Some(1.5f64), Some(0.1), None]), "Float64"),
            column("dec", text([Some("1.50"), Some("1234.05"), None]), "Decimal(10, 2)"),
            column("bool", Series::new("".into(), [Some(true), Some(false), None]), "Boolean"),
            column("text", text([Some("a"), Some("b"), None]), "String"),
            column("cat", text([Some("low"), Some("high"), None]), "Categorical"),
            column("enum", text([Some("low"), Some("high"), None]), "Enum(low, mid, high)"),
            column("date", Series::new("".into(), [Some(19_000i32), Some(19_001), None]), "Date"),
            column("time", Series::new("".into(), [Some(3_600_000_000_000i64), Some(1), None]), "Time"),
            // An instant to the nanosecond, which a cell (milliseconds) does not hold.
            column("stamp", Series::new("".into(), [Some(1_700_000_000_123_456_789i64), Some(1), None]), "Datetime(ns)"),
            column("zoned", Series::new("".into(), [Some(1_700_000_000_000_000i64), Some(0), None]).cast(&DataType::Datetime(TimeUnit::Microseconds, None)).unwrap(), "Datetime(us, Europe/Berlin)"),
            column("span", Series::new("".into(), [Some(90_000_000_000i64), Some(5), None]), "Duration(ns)"),
            column("list", lists.clone(), "List(Int64)"),
            column("array", lists, "Array(Int32, 2)"),
        ],
    )
    .unwrap();
    df = df.lazy().with_columns([as_struct(vec![col("i64").alias("n"), col("text").alias("t")]).alias("struct"), col("text").cast(DataType::Binary).alias("bytes")]).collect().unwrap();
    df
}

fn read(path: &PathBuf) -> DataFrame {
    ParquetReader::new(std::fs::File::open(path).unwrap()).finish().unwrap()
}

#[test]
fn a_file_of_every_type_is_taken_shown_changed_and_written_as_it_was() {
    let dir = dir("all");
    let path = dir.join("all types.parquet");
    let mut df = all_types();
    ParquetWriter::new(std::fs::File::create(&path).unwrap()).finish(&mut df).unwrap();
    let types: Vec<String> = df.columns().iter().map(|c| type_text(c.dtype())).collect();
    let b = Polars::default();

    // A file written by another program becomes a table, under a name formulas can write.
    assert_eq!(tables::adopt(&b, &dir).unwrap(), vec!["all_types"]);
    let path = dir.join("all_types.parquet");
    assert_eq!(read(&path).columns().iter().map(|c| type_text(c.dtype())).collect::<Vec<_>>(), types, "taking a file changes no type");
    assert!(read(&path).equals_missing(&df), "nor a value");
    let listed = xl_polars::store::tables(&dir).unwrap();
    let of = |name: &str| listed[0]["columns"].as_array().unwrap().iter().find(|c| c["name"] == name).unwrap().clone();
    assert_eq!((of("i8")["dtype"].clone(), of("i8")["polars"].clone()), (json!("Int64"), json!("Int8")));
    assert_eq!(of("dec")["polars"], "Decimal(10, 2)");
    assert_eq!(of("enum")["polars"], "Enum(low, mid, high)");
    assert_eq!(of("zoned")["polars"], "Datetime(us, Europe/Berlin)");
    assert_eq!(of("struct")["polars"], "Struct(n: Int64, t: String)");
    assert!(of("i64")["polars"].is_null() && of("text")["polars"].is_null(), "the engine's own kinds need no type beside them");

    // What a cell shows of each.
    let frame = xl_polars::store::read_region(&dir, "all_types").unwrap();
    let shown = |name: &str| frame.column(name).unwrap().data.text(0).unwrap();
    assert_eq!(shown("dec"), "1.50");
    assert_eq!(shown("cat"), "low");
    assert_eq!(shown("list"), "[1,2]");
    assert_eq!(shown("array"), "[1,2]");
    assert_eq!(shown("struct"), r#"{"n":1,"t":"a"}"#);
    assert_eq!(shown("bytes"), "61");
    assert_eq!(shown("i128"), "1");

    // A value typed into a cell of each type; the others of the row stay.
    let set = |column: &str, value: serde_json::Value| xl_polars::store::patch(&dir, "all_types", &json!({ "set": [{ "row": 1, "column": column, "value": value }] }));
    for (column, value) in [
        ("i8", json!(-7)),
        ("u16", json!(65535)),
        ("i128", json!("170141183460469231731687303715884105727")),
        ("f32", json!(0.5)),
        ("dec", json!("99.99")),
        ("cat", json!("new")),
        ("enum", json!("mid")),
        ("list", json!("[7, 8, 9]")),
        ("array", json!("[7, 8]")),
        ("struct", json!(r#"{"n": 5, "t": "z"}"#)),
        ("bytes", json!("00ff")),
        ("span", json!("1h")),
    ] {
        set(column, value.clone()).unwrap_or_else(|why| panic!("{column} = {value}: {why}"));
    }
    let after = read(&path);
    assert_eq!(after.columns().iter().map(|c| type_text(c.dtype())).collect::<Vec<_>>(), types, "every column is of its type still");
    let cell = |name: &str| after.column(name).unwrap().get(1).unwrap().str_value().to_string();
    assert_eq!(cell("i8"), "-7");
    assert_eq!(cell("u16"), "65535");
    assert_eq!(cell("i128"), "170141183460469231731687303715884105727");
    assert_eq!(cell("f32"), "0.5");
    assert_eq!(cell("dec"), "99.99");
    assert_eq!(cell("cat"), "new");
    assert_eq!(cell("enum"), "mid");
    assert_eq!(after.column("list").unwrap().get(1).unwrap(), AnyValue::List(Series::new("".into(), [7i64, 8, 9])));
    assert_eq!(after.column("array").unwrap().get(1).unwrap().str_value(), "[7, 8]");
    assert_eq!(cell("struct"), "{5,\"z\"}");
    assert_eq!(after.column("bytes").unwrap().get(1).unwrap(), AnyValue::Binary(&[0, 255]));
    assert_eq!(after.column("span").unwrap().cast(&DataType::Int64).unwrap().get(1).unwrap(), AnyValue::Int64(3_600_000_000_000));
    // What was not typed in is as it was, to the nanosecond.
    assert_eq!(after.column("stamp").unwrap().get(0).unwrap(), df.column("stamp").unwrap().get(0).unwrap());
    assert!(after.column("zoned").unwrap().equals_missing(df.column("zoned").unwrap()));

    // What is no value of the type is refused with the reason, and nothing is changed.
    for (column, value, word) in [("i8", json!(300), "Int8"), ("enum", json!("other"), "Enum"), ("list", json!("[1, \"x\"]"), "is no Int64"), ("array", json!("[1, 2, 3]"), "array of 2"), ("dec", json!("abc"), "Decimal"), ("bytes", json!("xyz"), "bytes"), ("struct", json!(r#"{"q": 1}"#), "no field")] {
        let why = set(column, value.clone()).unwrap_err();
        assert!(why.contains(word), "{column} = {value}: {why}");
    }
    assert!(read(&path).equals_missing(&after), "a refused value changes nothing");
}

#[test]
fn columns_of_any_type_are_made_and_a_type_is_changed() {
    let dir = dir("made");
    let b = Polars::default();
    tables::new_table(&b, &dir, "T", &xl_engine::frame![("n", vec![1i64, 2, 300]), ("t", vec!["1.5", "2", "x"])].unwrap()).unwrap();
    for dtype in ["Int8", "UInt64", "Float32", "Decimal(12, 3)", "Categorical", "Enum(a, b)", "List(String)", "Array(Float64, 2)", "Struct(x: Float64, y: Float64)", "Binary", "Datetime(ns, UTC)", "Duration(us)", "Time", "Date", "Boolean"] {
        tables::add_column(&b, &dir, "T", &format!("c_{}", dtype.split('(').next().unwrap()), dtype).unwrap_or_else(|why| panic!("{dtype}: {why}"));
    }
    let df = read(&dir.join("T.parquet"));
    assert_eq!(type_text(df.column("c_Decimal").unwrap().dtype()), "Decimal(12, 3)");
    assert_eq!(type_text(df.column("c_Struct").unwrap().dtype()), "Struct(x: Float64, y: Float64)");
    assert_eq!(type_text(df.column("c_Datetime").unwrap().dtype()), "Datetime(ns, UTC)");
    assert!(tables::add_column(&b, &dir, "T", "bad", "Int7").unwrap_err().contains("is no type"));

    // Another type for a column: its values are cast; what is none of the type is said.
    tables::set_type(&b, &dir, "T", "n", "Int16").unwrap();
    assert_eq!(type_text(read(&dir.join("T.parquet")).column("n").unwrap().dtype()), "Int16");
    let why = tables::set_type(&b, &dir, "T", "n", "Int8").unwrap_err();
    assert!(why.contains("300") || why.contains("Int8"), "{why}");
    assert_eq!(type_text(read(&dir.join("T.parquet")).column("n").unwrap().dtype()), "Int16", "what failed changed nothing");
    assert!(tables::set_type(&b, &dir, "T", "t", "Float64").is_err(), "x is no number");
    // A text that is a list in JSON becomes that list, not a list holding one empty value.
    tables::new_table(&b, &dir, "L", &xl_engine::frame![("l", vec!["[1, 2]", "[3]"]), ("bad", vec!["[1]", "x"])].unwrap()).unwrap();
    tables::set_type(&b, &dir, "L", "l", "List(Int64)").unwrap();
    let lists = read(&dir.join("L.parquet"));
    let l = lists.column("l").unwrap().as_materialized_series().clone();
    assert_eq!(format!("{:?}", l.list().unwrap().get_as_series(0).unwrap().i64().unwrap().to_vec()), "[Some(1), Some(2)]");
    assert_eq!(format!("{:?}", l.list().unwrap().get_as_series(1).unwrap().i64().unwrap().to_vec()), "[Some(3)]");
    let why = tables::set_type(&b, &dir, "L", "bad", "List(Int64)").unwrap_err();
    assert!(why.contains("no JSON") || why.contains("\"x\""), "{why}");
    assert_eq!(type_text(read(&dir.join("L.parquet")).column("bad").unwrap().dtype()), "String", "what failed changed nothing");
    // A formula reads a column of a narrower type as it reads any number.
    tables::set_formula(&b, &dir, "T", "twice", Some("=n*2")).unwrap();
    let twice = b.read_parquet(&dir.join("T.parquet")).unwrap();
    assert_eq!(twice.column("twice").unwrap().data.numbers(), vec![Some(2.0), Some(4.0), Some(600.0)]);
}

/// Rows nobody touched keep what a cell does not hold (microseconds), a struct its dates.
#[test]
fn rows_not_touched_keep_their_values_to_the_last_digit() {
    let dir = dir("kept");
    let stamps = [1_700_000_000_123_456i64, -1_500, 1_700_000_000_654_321];
    let since = Series::new("since".into(), [19_000i32, 19_001, 19_002]).cast(&DataType::Date).unwrap();
    let mut df = DataFrame::new(3, vec![
        Series::new("n".into(), [1i64, 2, 3]).into(),
        Series::new("at".into(), stamps).cast(&DataType::Datetime(TimeUnit::Microseconds, None)).unwrap().into(),
        since.into(),
    ]).unwrap().lazy().with_column(as_struct(vec![col("n").alias("a"), col("since").alias("since")]).alias("s")).collect().unwrap();
    let path = dir.join("t.parquet");
    ParquetWriter::new(std::fs::File::create(&path).unwrap()).finish(&mut df).unwrap();
    let b = Polars::default();
    tables::adopt(&b, &dir).unwrap();
    xl_polars::store::patch(&dir, "t", &json!({ "delete": [0] })).unwrap();
    let left = read(&path);
    let physical = left.column("at").unwrap().as_materialized_series().to_physical_repr().into_owned();
    assert_eq!(physical.i64().unwrap().iter().collect::<Vec<_>>(), [Some(stamps[1]), Some(stamps[2])]);
    assert_eq!(left.column("s").unwrap().as_materialized_series(), df.slice(1, 2).column("s").unwrap().as_materialized_series());
    // A number the field cannot hold is refused, not made nothing; a fraction is no whole number.
    let float = xl_engine::data::Data::Float64(vec![Some(19.9), Some(2.0), None]);
    assert_eq!(b.misfits(&path, "n", "Int64", &float).unwrap(), [0]);
}
