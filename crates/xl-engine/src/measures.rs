//! Measures of a table (Power Pivot's »Measures«, Excel's »Kennzahlen«): a value of all
//! its rows, named, written once and used everywhere. In the note: `measures`
//! (`{"name": "Umsatz", "formula": "=SUMME(menge*preis)", "format": "#,##0.00"}`).
//!
//! A measure is a function of a column or of a calculation of the row: `SUM`/`SUMME`,
//! `AVERAGE`/`MITTELWERT`, `MIN`, `MAX`, `COUNT`/`ANZAHL`, `MEDIAN`, of names of columns
//! with numbers and `+ - * /` (`=SUMME(menge*preis)`); or a Polars expression that gives
//! one value (`pl.col("betrag").sum()`). It is worked out
//!
//! - in a group of a query (a PivotTable) for each group: `{"measure": "Umsatz"}`;
//! - for the table, shown below its rows;
//! - in a formula of the table by its name (`=betrag/Umsatz`): as the formula over the
//!   whole columns that Excel has too (`SUMPRODUCT(T[menge]*T[preis])`).

use crate::store::{self, Backend};
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_formula::Expr;

/// The function of a measure in English, from either language.
fn function(name: &str) -> Option<&'static str> {
    let up = name.to_uppercase();
    let english = crate::tables::GERMAN.iter().find(|(_, de)| de.eq_ignore_ascii_case(&up)).map_or(up.as_str(), |(en, _)| en);
    ["SUM", "AVERAGE", "MIN", "MAX", "COUNT", "MEDIAN"].into_iter().find(|f| *f == english)
}

/// The calculation of the row inside a measure, with `name` writing a column.
fn inner(e: &Expr, name: &dyn Fn(&str) -> Result<String, String>) -> Result<String, String> {
    let text = e.to_string();
    let mut failed: Option<String> = None;
    let out = crate::regions::rewritten(e, &mut |x| match x {
        Expr::Name { prefix: None, text } | Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text } => match name(text) {
            Ok(c) => Some(Expr::Name { prefix: None, text: c }),
            Err(why) => {
                failed = Some(why);
                None
            }
        },
        Expr::Structured { spec, .. } => match name(spec.trim_start_matches('[').trim_end_matches(']').trim_start_matches('@').trim_start_matches('[')) {
            Ok(c) => Some(Expr::Name { prefix: None, text: c }),
            Err(why) => {
                failed = Some(why);
                None
            }
        },
        Expr::Call { .. } => {
            failed = Some(format!("{text}: a measure is one function of columns (SUMME, MITTELWERT, MIN, MAX, ANZAHL, MEDIAN)"));
            None
        }
        _ => None,
    });
    match failed {
        Some(why) => Err(why),
        None => Ok(out.to_string()),
    }
}

/// The parts of a measure written as Excel writes it: its function and what it takes.
fn parts(formula: &str) -> Result<(&'static str, Expr), String> {
    let e = xl_formula::parse(formula.trim().trim_start_matches('=')).map_err(|why| format!("{formula}: {why:?}"))?;
    match e.unspaced().clone() {
        Expr::Call { name, args } if args.len() == 1 => {
            let f = function(&name).ok_or_else(|| format!("{name} is no function of a measure; there are SUMME, MITTELWERT, MIN, MAX, ANZAHL, MEDIAN"))?;
            Ok((f, args.into_iter().next().ok_or("an argument is missing")?.unspaced().clone()))
        }
        _ => Err(format!("{formula}: a measure is a function of columns, as =SUMME(menge*preis)")),
    }
}

/// A measure as the expression of Polars that gives its value of some rows.
pub fn polars(formula: &str, columns: &[String]) -> Result<String, String> {
    let f = formula.trim();
    if f.starts_with("pl.") || f.starts_with("(pl.") {
        return Ok(f.to_string());
    }
    let (func, arg) = parts(f)?;
    let col = |n: &str| columns.iter().find(|c| c.eq_ignore_ascii_case(n)).map(|c| format!("pl.col({})", serde_json::to_string(c).unwrap_or_default().replace('^', "\u{1}"))).ok_or_else(|| format!("{n} is no column of the table"));
    // (The sign for a power, not one in the name of a column.)
    let body = inner(&arg, &col)?.replace('^', "**").replace('\u{1}', "^");
    let method = match func {
        "SUM" => "sum",
        "AVERAGE" => "mean",
        "MIN" => "min",
        "MAX" => "max",
        "COUNT" => "count",
        _ => "median",
    };
    Ok(format!("({body}).{method}()"))
}

/// A measure as the formula of Excel over the whole columns of `table` (for formulas of
/// the table that name it, and for Excel).
pub fn excel(formula: &str, table: &str, columns: &[String]) -> Result<String, String> {
    let (func, arg) = parts(formula)?;
    let col = |n: &str| columns.iter().find(|c| c.eq_ignore_ascii_case(n)).map(|c| format!("{table}[{c}]")).ok_or_else(|| format!("{n} is no column of the table"));
    let body = inner(&arg, &col)?;
    let single = matches!(arg, Expr::Name { .. } | Expr::Structured { .. } | Expr::Ref { .. });
    Ok(match (func, single) {
        ("SUM", _) => format!("SUMPRODUCT({body})"),
        (f @ ("AVERAGE" | "MIN" | "MAX" | "COUNT"), true) => format!("{f}({body})"),
        // (As the mean of Polars: over the rows in which every column it names has a value.)
        ("AVERAGE", false) => format!("SUMPRODUCT({body})/SUMPRODUCT({})", with_values(&arg, &col)?),
        (f, _) => return Err(format!("{f} of a calculation has no formula in Excel: in formulas only SUMME of a calculation, and the others of a column")),
    })
}

/// 1 for a row in which every column a calculation names has a value: `(T[a]<>"")*(T[b]<>"")`.
fn with_values(arg: &Expr, column: &dyn Fn(&str) -> Result<String, String>) -> Result<String, String> {
    let named = std::cell::RefCell::new(Vec::<String>::new());
    inner(arg, &|n: &str| {
        let c = column(n)?;
        let mut all = named.borrow_mut();
        if !all.contains(&c) {
            all.push(c.clone());
        }
        Ok(c)
    })?;
    let mut named = named.into_inner();
    // (One comparison alone is a truth, which SUMPRODUCT does not add up.)
    if named.len() == 1 {
        named.extend_from_within(..);
    }
    Ok(named.iter().map(|c| format!("({c}<>\"\")")).collect::<Vec<_>>().join("*"))
}

/// What a measure is, for a formula of Excel: a function (`sum`, `mean`, `min`, `max`,
/// `count`, `median`) of a column, or of a calculation of the row (written with `column`
/// writing each column it names) with what is 1 where each of these has a value.
pub enum Shape {
    Column(&'static str, String),
    Calculation(&'static str, String, String),
}

/// The shape of a measure (see [`Shape`]); Err for one written in Polars.
pub fn shape(formula: &str, column: &dyn Fn(&str) -> Result<String, String>) -> Result<Shape, String> {
    let f = formula.trim();
    if f.starts_with("pl.") || f.starts_with("(pl.") {
        return Err("a measure written in Polars has no formula in Excel".into());
    }
    let (func, arg) = parts(f)?;
    let how = match func {
        "SUM" => "sum",
        "AVERAGE" => "mean",
        "MIN" => "min",
        "MAX" => "max",
        "COUNT" => "count",
        _ => "median",
    };
    if matches!(arg, Expr::Name { .. } | Expr::Structured { .. } | Expr::Ref { .. }) {
        Ok(Shape::Column(how, inner(&arg, &|n: &str| Ok(n.to_string()))?))
    } else {
        Ok(Shape::Calculation(how, inner(&arg, column)?, with_values(&arg, column)?))
    }
}

fn columns_of(note: &J) -> Vec<String> {
    note["columns"].as_array().into_iter().flatten().filter_map(|c| c["name"].as_str().map(str::to_string)).collect()
}

/// Sets the measure `name` of `table` (`formula` None: takes it away). Its name must be
/// none of a column; it must give a value.
pub fn set(b: &dyn Backend, dir: &Path, table: &str, name: &str, formula: Option<&str>, format: Option<&str>) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let k = files.iter().position(|(_, n)| n["region"] == table).ok_or_else(|| format!("no table named {table:?}"))?;
    let mut all: Vec<J> = files[k].1["measures"].as_array().cloned().unwrap_or_default();
    all.retain(|m| m["name"] != name);
    if let Some(f) = formula.map(str::trim).filter(|f| !f.is_empty()) {
        let columns = columns_of(&files[k].1);
        if columns.iter().any(|c| c.eq_ignore_ascii_case(name)) {
            return Err(format!("{table} has a column {name:?}: a measure is named otherwise"));
        }
        if name.trim().is_empty() || !name.chars().all(|c| c.is_alphanumeric() || c == '_') {
            return Err(format!("{name:?}: a measure is named as a formula can write it (letters, digits, _)"));
        }
        polars(f, &columns)?;
        let before = files[k].1.clone();
        all.push(json!({ "name": name, "formula": f, "format": format }));
        files[k].1["measures"] = J::Array(all);
        let frame = store::read_parquet(b, &files[k].0)?;
        store::write_parquet(b, &files[k].0, &frame, Some(&files[k].1))?;
        // It must give a value (a column of text summed is said now, not later): what
        // does not leaves the note as it was.
        if let Err(why) = values(b, dir, table) {
            store::write_parquet(b, &files[k].0, &frame, Some(&before))?;
            return Err(format!("the measure {name} gives no value: {}", why.lines().next().unwrap_or_default()));
        }
        again(b, dir, table, name)
    } else {
        files[k].1["measures"] = J::Array(all);
        store::write_parquet(b, &files[k].0, &store::read_parquet(b, &files[k].0)?, Some(&files[k].1))
    }
}

/// The formulas of `table` that name the measure `name`, translated anew (they take its
/// formula as it is now).
fn again(b: &dyn Backend, dir: &Path, table: &str, name: &str) -> Result<(), String> {
    let files = store::noted_files(b, dir)?;
    let Some((_, note)) = files.iter().find(|(_, n)| n["region"] == table) else { return Ok(()) };
    let naming: Vec<(String, String)> = note["columns"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|c| Some((c["name"].as_str()?.to_string(), c["formula"].as_str().or(c["logic"].as_str())?.to_string())))
        .filter(|(_, f)| xl_formula::parse(f.trim_start_matches('=')).is_ok_and(|e| {
            let mut hit = false;
            crate::regions::rewritten(&e, &mut |x| {
                if matches!(x, Expr::Name { prefix: None, text } if text.eq_ignore_ascii_case(name)) {
                    hit = true;
                }
                None
            });
            hit
        }))
        .collect();
    for (column, formula) in naming {
        crate::tables::formula_again(b, dir, table, &column, &formula)?;
    }
    Ok(())
}

/// The values of the measures of `table`, of all its rows: (name, value, format).
pub fn values(b: &dyn Backend, dir: &Path, table: &str) -> Result<Vec<(String, J, J)>, String> {
    let files = store::noted_files(b, dir)?;
    let Some((path, note)) = files.iter().find(|(_, n)| n["region"] == table) else { return Err(format!("no table named {table:?}")) };
    let measures = note["measures"].as_array().cloned().unwrap_or_default();
    if measures.is_empty() {
        return Ok(Vec::new());
    }
    let columns = columns_of(note);
    let values: Vec<J> = measures.iter().map(|m| Ok(json!({ "name": m["name"], "expr": polars(m["formula"].as_str().unwrap_or(""), &columns)? }))).collect::<Result<_, String>>()?;
    let spec = json!({ "steps": [{ "op": "source", "table": table }, { "op": "group", "by": [], "values": values }] });
    // (Worked out into a file of its own beside the tables, read, and taken away.)
    let scratch = dir.join(".undo");
    std::fs::create_dir_all(&scratch).map_err(|e| format!("cannot make {}: {e}", scratch.display()))?;
    // (A name of its own for each: no process number in WebAssembly.)
    static N: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
    let nanos = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_nanos());
    let out: PathBuf = scratch.join(format!("measures-{nanos}-{}.parquet", N.fetch_add(1, std::sync::atomic::Ordering::Relaxed)));
    let made = b.derive(&spec.to_string(), &[(table.to_string(), path.clone())], &out, &json!({ "region": "measures", "kind": "derived", "columns": [], "plans": [] }).to_string());
    let frame = made.and_then(|_| store::read_parquet(b, &out));
    let _ = std::fs::remove_file(&out);
    let row = crate::view::rows_json(&frame?, 0, 1)?;
    Ok(measures.iter().map(|m| (m["name"].as_str().unwrap_or_default().to_string(), row[0][m["name"].as_str().unwrap_or_default()].clone(), m["format"].clone())).collect())
}

/// The steps of a query with each value `{"measure": name}` of a group written as the
/// expression of the measure of its source.
pub fn resolved(files: &[(PathBuf, J)], steps: &[J]) -> Result<Vec<J>, String> {
    let source = steps.first().and_then(|s| s["table"].as_str()).unwrap_or_default();
    let note = files.iter().find(|(_, n)| n["region"] == source).map(|(_, n)| n.clone()).unwrap_or(J::Null);
    let columns = columns_of(&note);
    steps
        .iter()
        .map(|s| {
            if s["op"] != "group" {
                return Ok(s.clone());
            }
            let mut out = s.clone();
            for v in out["values"].as_array_mut().into_iter().flatten() {
                let Some(name) = v["measure"].as_str().map(str::to_string) else { continue };
                let m = note["measures"].as_array().into_iter().flatten().find(|m| m["name"] == name.as_str()).ok_or_else(|| format!("{source:?} has no measure {name:?}"))?;
                *v = json!({ "name": name, "expr": polars(m["formula"].as_str().unwrap_or(""), &columns)?, "measure": name });
            }
            Ok(out)
        })
        .collect()
}

/// A formula of `table` with the names of its measures written as their formula over the
/// whole columns (`=betrag/Umsatz` → `=betrag/(SUMPRODUCT(T[menge]*T[preis]))`).
pub fn in_formula(note: &J, table: &str, formula: &str) -> Result<String, String> {
    let measures = note["measures"].as_array().cloned().unwrap_or_default();
    if measures.is_empty() {
        return Ok(formula.to_string());
    }
    let Ok(e) = xl_formula::parse(formula.trim().trim_start_matches('=')) else { return Ok(formula.to_string()) };
    let columns = columns_of(note);
    let mut failed = None;
    let out = crate::regions::rewritten(&e, &mut |x| {
        let Expr::Name { prefix: None, text } = x else { return None };
        let m = measures.iter().find(|m| m["name"].as_str().is_some_and(|n| n.eq_ignore_ascii_case(text)))?;
        match excel(m["formula"].as_str().unwrap_or(""), table, &columns) {
            Ok(f) => xl_formula::parse(&format!("({f})")).ok(),
            Err(why) => {
                failed = Some(format!("the measure {text}: {why}"));
                None
            }
        }
    });
    match failed {
        Some(why) => Err(why),
        None => Ok(out.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_measure_as_polars_and_as_excel() {
        let cols = vec!["menge".to_string(), "preis".to_string()];
        assert_eq!(polars("=SUMME(menge*preis)", &cols).unwrap(), r#"(pl.col("menge")*pl.col("preis")).sum()"#);
        assert_eq!(polars("=AVERAGE([@menge])", &cols).unwrap(), r#"(pl.col("menge")).mean()"#);
        assert_eq!(excel("=SUMME(menge*preis)", "T", &cols).unwrap(), "SUMPRODUCT(T[menge]*T[preis])");
        assert_eq!(excel("=MAX(menge)", "T", &cols).unwrap(), "MAX(T[menge])");
        assert!(polars("=SUMME(gewicht)", &cols).unwrap_err().contains("gewicht"));
        assert!(polars("=menge*2", &cols).is_err());
        let note = json!({"columns": [{"name": "menge"}, {"name": "preis"}], "measures": [{"name": "Umsatz", "formula": "=SUMME(menge*preis)"}]});
        assert_eq!(in_formula(&note, "T", "=menge/Umsatz").unwrap(), "menge/(SUMPRODUCT(T[menge]*T[preis]))");
    }
}
