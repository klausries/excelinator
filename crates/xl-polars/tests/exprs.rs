//! Polars expressions as Python writes them, read and worked out by the Polars built in.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use polars::prelude::*;
use std::path::PathBuf;
use xl_engine::store::Backend;
use xl_engine::tables;
use xl_polars::expr::parse;
use xl_polars::Polars;

fn frame() -> DataFrame {
    let mut df = df!(
        "g" => ["a", "a", "b", "b", "b"],
        "n" => [1i64, 2, 3, 4, 5],
        "x" => [1.5f64, -2.0, 0.25, 8.0, f64::NAN],
        "t" => [Some("Hello World"), Some(" pad "), Some("a,b,c"), None, Some("2024-03-05")],
        "d" => ["2024-01-31", "2024-02-29", "2024-03-05", "2025-12-31", "2024-07-04"],
    )
    .unwrap();
    df = df.lazy().with_columns([col("d").str().to_date(StrptimeOptions::default()), concat_list([col("n"), col("n") * lit(10)]).unwrap().alias("l"), as_struct(vec![col("n"), col("g")]).alias("s")]).collect().unwrap();
    df
}

/// What an expression gives on the test frame, each value as Polars writes it.
fn run(text: &str) -> Vec<String> {
    let e = parse(text).unwrap_or_else(|why| panic!("{text}: {why}"));
    let out = frame().lazy().with_column(e.alias("out")).collect().unwrap_or_else(|why| panic!("{text}: {why}"));
    out.column("out").unwrap().as_materialized_series().iter().map(|v| v.str_value().to_string()).collect()
}

#[test]
fn expressions_are_read_as_python_writes_them() {
    let cases: &[(&str, &[&str])] = &[
        // Arithmetic, as Python ranks the operators.
        ("pl.col('n') * 2 + 1", &["3", "5", "7", "9", "11"]),
        ("(pl.col(\"n\") + 1) ** 2", &["4", "9", "16", "25", "36"]),
        ("pl.col('n') // 2", &["0", "1", "1", "2", "2"]),
        ("pl.col('n') % 2 == 0", &["false", "true", "false", "true", "false"]),
        ("-pl.col('n')", &["-1", "-2", "-3", "-4", "-5"]),
        ("(pl.col('n') > 1) & (pl.col('n') < 5) | (pl.col('g') == 'a')", &["true", "true", "true", "true", "false"]),
        ("~(pl.col('n') > 2)", &["true", "true", "false", "false", "false"]),
        // Whole columns, windows, running values.
        ("pl.col('n').sum()", &["15", "15", "15", "15", "15"]),
        ("pl.col('n').sum().over('g')", &["3", "3", "12", "12", "12"]),
        ("(pl.col('n') / pl.col('n').sum().over('g')).round(2)", &["0.33", "0.67", "0.25", "0.33", "0.42"]),
        ("pl.col('n') / 2", &["0.5", "1.0", "1.5", "2.0", "2.5"]),
        ("pl.col('n').cum_sum()", &["1", "3", "6", "10", "15"]),
        ("pl.col('n').rolling_mean(2)", &["null", "1.5", "2.5", "3.5", "4.5"]),
        ("pl.col('n').rolling_sum(window_size=3, min_samples=1)", &["1", "3", "6", "9", "12"]),
        ("pl.col('n').shift(1)", &["null", "1", "2", "3", "4"]),
        ("pl.col('n').shift(-1, fill_value=0)", &["2", "3", "4", "5", "0"]),
        ("pl.col('n').diff()", &["null", "1", "1", "1", "1"]),
        ("pl.col('n').rank(method='dense', descending=True)", &["5", "4", "3", "2", "1"]),
        ("pl.col('n').max() - pl.col('n').min()", &["4", "4", "4", "4", "4"]),
        ("pl.len()", &["5", "5", "5", "5", "5"]),
        ("pl.int_range(pl.len())", &["0", "1", "2", "3", "4"]),
        // Choices, nulls, casts.
        ("pl.when(pl.col('n') > 3).then(pl.lit('big')).when(pl.col('n') > 1).then(pl.lit('mid')).otherwise(pl.lit('small'))", &["small", "mid", "mid", "big", "big"]),
        ("pl.when(pl.col('n') > 3).then(1)", &["null", "null", "null", "1", "1"]),
        ("pl.col('x').fill_nan(0).round(1)", &["1.5", "-2.0", "0.2", "8.0", "0.0"]),
        ("pl.col('x').is_nan()", &["false", "false", "false", "false", "true"]),
        ("pl.col('t').fill_null('none').str.len_chars()", &["11", "5", "5", "4", "10"]),
        ("pl.col('n').cast(pl.Float64) / 2", &["0.5", "1.0", "1.5", "2.0", "2.5"]),
        ("pl.col('n').cast(pl.Utf8) + '!'", &["1!", "2!", "3!", "4!", "5!"]),
        ("pl.col('n').is_in([1, 5])", &["true", "false", "false", "false", "true"]),
        ("pl.col('n').is_between(2, 4)", &["false", "true", "true", "true", "false"]),
        ("pl.col('n').clip(2, 4)", &["2", "2", "3", "4", "4"]),
        ("pl.col('n').replace([1, 2], [10, 20])", &["10", "20", "3", "4", "5"]),
        ("pl.coalesce(pl.col('t'), pl.lit('-'))", &["Hello World", " pad ", "a,b,c", "-", "2024-03-05"]),
        ("pl.max_horizontal('n', pl.col('x').fill_nan(0))", &["1.5", "2.0", "3.0", "8.0", "5.0"]),
        ("pl.concat_str([pl.col('g'), pl.col('n')], separator='-')", &["a-1", "a-2", "b-3", "b-4", "b-5"]),
        // Text.
        ("pl.col('t').str.to_uppercase()", &["HELLO WORLD", " PAD ", "A,B,C", "null", "2024-03-05"]),
        ("pl.col('t').str.strip_chars()", &["Hello World", "pad", "a,b,c", "null", "2024-03-05"]),
        ("pl.col('t').str.contains('o W')", &["true", "false", "false", "null", "false"]),
        ("pl.col('t').str.replace_all('[aeiou]', '_')", &["H_ll_ W_rld", " p_d ", "_,b,c", "null", "2024-03-05"]),
        ("pl.col('t').str.slice(0, 3)", &["Hel", " pa", "a,b", "null", "202"]),
        ("pl.col('t').str.split(',').list.len()", &["1", "1", "3", "null", "1"]),
        ("pl.col('t').str.extract(r'(\\d{4})', 1)", &["null", "null", "null", "null", "2024"]),
        ("pl.col('g').str.zfill(3)", &["00a", "00a", "00b", "00b", "00b"]),
        // Dates.
        ("pl.col('d').dt.year() * 100 + pl.col('d').dt.month()", &["202401", "202402", "202403", "202512", "202407"]),
        ("pl.col('d').dt.weekday()", &["3", "4", "2", "3", "4"]),
        ("pl.col('d').dt.month_end()", &["2024-01-31", "2024-02-29", "2024-03-31", "2025-12-31", "2024-07-31"]),
        ("pl.col('d').dt.offset_by('1mo')", &["2024-02-29", "2024-03-29", "2024-04-05", "2026-01-31", "2024-08-04"]),
        ("pl.col('d').dt.to_string('%d.%m.%Y')", &["31.01.2024", "29.02.2024", "05.03.2024", "31.12.2025", "04.07.2024"]),
        ("(pl.col('d') - pl.col('d').min()).dt.total_days()", &["0", "29", "34", "700", "155"]),
        ("pl.col('t').str.to_date('%Y-%m-%d', strict=False).dt.quarter()", &["null", "null", "null", "null", "1"]),
        // Lists and structs.
        ("pl.col('l').list.sum()", &["11", "22", "33", "44", "55"]),
        ("pl.col('l').list.get(1)", &["10", "20", "30", "40", "50"]),
        ("pl.col('t').str.split(',').list.join('|')", &["Hello World", " pad ", "a|b|c", "null", "2024-03-05"]),
        ("pl.col('l').list.contains(20)", &["false", "true", "false", "false", "false"]),
        ("pl.col('s').struct.field('g')", &["a", "a", "b", "b", "b"]),
        ("pl.struct(pl.col('n'), pl.col('g')).struct.field('n') + 1", &["2", "3", "4", "5", "6"]),
        ("pl.concat_list('n', 'n').list.len()", &["2", "2", "2", "2", "2"]),
    ];
    for (text, want) in cases {
        assert_eq!(run(text), want.iter().map(|w| w.to_string()).collect::<Vec<_>>(), "{text}");
    }
}

#[test]
fn every_method_named_is_read() {
    // Each with arguments it takes: reading it must not fail (what it gives is Polars').
    let with = |m: &str| -> String {
        let args = match m {
            ".alias" => "'out'",
            ".cast" => "pl.Float64",
            ".quantile" => "0.5",
            ".pow" | ".eq" | ".ne" | ".lt" | ".le" | ".gt" | ".ge" | ".add" | ".sub" | ".mul" | ".truediv" | ".floordiv" | ".mod" | ".fill_null" | ".fill_nan" | ".round_sig_figs" => "2",
            ".and_" | ".or_" | ".xor" => "pl.col('n') > 1",
            ".is_in" => "[1, 2]",
            ".is_between" | ".replace" | ".replace_strict" => if m == ".is_between" { "1, 3" } else { "[1], [2]" },
            ".over" => "'g'",
            ".then" | ".otherwise" | ".when" => return "pl.when(pl.col('n') > 1).then(1).otherwise(0)".into(),
            m if m.starts_with(".rolling_") => "2",
            ".ewm_mean" => "span=3",
            "str.strip_prefix" | "str.strip_suffix" | "str.starts_with" | "str.ends_with" | "str.contains" | "str.find" | "str.split" | "str.extract" | "str.extract_all" | "str.count_matches" => "'a'",
            "str.replace" | "str.replace_all" => "'a', 'b'",
            "str.slice" | "str.head" | "str.tail" | "str.zfill" | "str.pad_start" | "str.pad_end" => "2",
            "str.strptime" => "pl.Date, '%Y-%m-%d'",
            "str.json_decode" => "pl.List(pl.Int64)",
            "dt.offset_by" | "dt.truncate" | "dt.round" => "'1mo'",
            "dt.cast_time_unit" => "'ms'",
            "dt.replace_time_zone" | "dt.convert_time_zone" => "'UTC'",
            "list.get" | "list.slice" | "list.contains" | "arr.get" | "list.to_array" => "1",
            "struct.field" => "'n'",
            _ => "",
        };
        let (space, name) = m.split_once('.').unwrap();
        let column = match space {
            "str" => "pl.col('t').str",
            "dt" => "pl.col('d').dt",
            "list" => "pl.col('l').list",
            "arr" => "pl.col('l').list.to_array(2).arr",
            "struct" => "pl.col('s').struct",
            "cat" => "pl.col('g').cast(pl.Categorical).cat",
            _ => if matches!(name, "not_" | "any" | "all") { "(pl.col('n') > 1)" } else { "pl.col('n')" },
        };
        format!("{column}.{name}({args})")
    };
    for m in xl_polars::expr::METHODS {
        let text = with(m);
        let _ = parse(&text).unwrap_or_else(|why| panic!("{text}: {why}"));
    }
    assert!(xl_polars::expr::METHODS.len() > 200, "{} methods", xl_polars::expr::METHODS.len());
}

#[test]
fn what_is_not_read_is_said_with_what_is_like_it() {
    for (text, word) in [
        ("pl.col('n').rolling_meen(2)", "rolling_mean"),
        ("pl.col('t').str.upper()", "str.to_uppercase"),
        ("pl.col('n').sum(1)", "takes 0 arguments"),
        ("pl.col('n').round(digits=2)", "takes no `digits`"),
        ("pl.col('n') +", "is missing"),
        ("n * 2", "pl.col(\"n\")"),
        ("pl.col('n').cast(pl.Int7)", "Int7"),
        ("pl.when(pl.col('n') > 1).otherwise(1)", ".then"),
        ("pl.col('n'", "is missing"),
    ] {
        let why = parse(text).err().unwrap_or_else(|| panic!("{text} was read"));
        assert!(why.contains(word), "{text}: {why}");
    }
}

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("xl-exprs-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn a_column_is_a_polars_expression_beside_columns_that_are_excel_formulas() {
    let dir = dir("table");
    let b = Polars::default();
    tables::new_table(&b, &dir, "Sales", &xl_engine::frame![("region", vec!["n", "n", "s", "s"]), ("qty", vec![1i64, 2, 3, 4]), ("price", vec![2.0, 2.0, 5.0, 5.0])].unwrap()).unwrap();
    // (To the tenth digit: the engine's ROUND is right to the last but one.)
    let numbers = |column: &str| b.read_parquet(&dir.join("Sales.parquet")).unwrap().column(column).unwrap().data.numbers().into_iter().map(|v| v.map(|x| (x * 1e10).round() / 1e10)).collect::<Vec<_>>();
    // An Excel formula, a Polars expression that reads it, and an Excel formula that reads that.
    tables::set_formula(&b, &dir, "Sales", "amount", Some("=qty*price")).unwrap();
    tables::set_formula(&b, &dir, "Sales", "share", Some("pl.col(\"amount\") / pl.col(\"amount\").sum().over(\"region\")")).unwrap();
    tables::set_formula(&b, &dir, "Sales", "percent", Some("=ROUND(share*100, 1)")).unwrap();
    assert_eq!(numbers("share"), vec![Some(0.3333333333), Some(0.6666666667), Some(0.4285714286), Some(0.5714285714)]);
    assert_eq!(numbers("percent"), vec![Some(33.3), Some(66.7), Some(42.9), Some(57.1)]);
    let listed = xl_polars::store::tables(&dir).unwrap();
    let share = listed[0]["columns"].as_array().unwrap().iter().find(|c| c["name"] == "share").unwrap().clone();
    assert_eq!((share["logic"].as_str().unwrap(), share["state"].as_str().unwrap()), ("pl.col(\"amount\") / pl.col(\"amount\").sum().over(\"region\")", "calculated"));

    // Data changed: all three follow, in their order.
    xl_polars::store::patch(&dir, "Sales", &serde_json::json!({ "set": [{ "row": 0, "column": "qty", "value": 4 }] })).unwrap();
    tables::recalculate(&b, &dir).unwrap();
    assert_eq!(numbers("percent"), vec![Some(66.7), Some(33.3), Some(42.9), Some(57.1)]);

    // A result of a type of its own: a list, written and read as one.
    tables::set_formula(&b, &dir, "Sales", "pair", Some("pl.concat_list('qty', pl.col('qty') * 2)")).unwrap();
    let listed = xl_polars::store::tables(&dir).unwrap();
    assert_eq!(listed[0]["columns"].as_array().unwrap().iter().find(|c| c["name"] == "pair").unwrap()["polars"], "List(Int64)");
    assert_eq!(b.read_parquet(&dir.join("Sales.parquet")).unwrap().column("pair").unwrap().data.text(1).unwrap(), "[2,4]");

    // Another name for a column: the expression follows. A column it reads cannot go.
    tables::rename_column(&b, &dir, "Sales", "amount", "net").unwrap();
    assert_eq!(numbers("percent"), vec![Some(66.7), Some(33.3), Some(42.9), Some(57.1)]);
    assert!(tables::drop_column(&b, &dir, "Sales", "net").unwrap_err().contains("Sales[share]"));
    // What cannot be worked out is said, and the table is as it was.
    let why = tables::set_formula(&b, &dir, "Sales", "bad", Some("pl.col('nothing') + 1")).unwrap_err();
    assert!(why.contains("nothing"), "{why}");
    assert!(b.read_parquet(&dir.join("Sales.parquet")).unwrap().column("bad").is_none());
    let why = tables::set_formula(&b, &dir, "Sales", "bad", Some("pl.col('qty').unique()")).unwrap_err();
    assert!(why.contains("unique"), "{why}");
}

#[test]
fn an_expression_nested_without_end_is_refused() {
    for text in [format!("{}1{}", "(".repeat(100_000), ")".repeat(100_000)), format!("{}1", "-".repeat(100_000)), format!("pl.col(\"a\"){}", " + 1".repeat(50_000))] {
        assert!(parse(&text).is_err());
    }
}
