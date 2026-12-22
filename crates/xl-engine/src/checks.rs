//! What the values of a column must be (Excel's »Datenüberprüfung«), kept in the note of
//! its table as `check` of the column:
//!
//! ```json
//! {"required": true, "unique": true, "min": 0, "max": 100, "among": ["Nord", "Süd"],
//!  "when": "=menge<=bestand"}
//! ```
//!
//! - `required`: a value must be there (no empty cell, no empty text).
//! - `unique`: no value twice in the column.
//! - `min`, `max`: numbers (of a column of dates: a date, `2026-01-31`) at least, at most.
//! - `among`: one of these values.
//! - `when`: a formula of the row (as a calculated column has) that is TRUE where the row
//!   is right.
//!
//! What is typed in is checked hard: a change that breaks a check is refused (with the
//! reason) and nothing is written. What is there already, or comes in from a file, is
//! checked soft: it stays, and the cells that break a check are said (`violations`).
//! A relation of the table (`relations` in its note) checks too: a row whose key is in
//! no row of the other table is said, soft.

use crate::data::{Data, Frame};
use crate::store::Backend;
use serde_json::{json, Value as J};
use std::collections::HashMap;
use std::path::Path;

/// One cell that breaks a check: its row, its column, which check, and in words why.
#[derive(Debug, Clone, PartialEq)]
pub struct Violation {
    pub row: usize,
    pub column: String,
    pub rule: &'static str,
    pub said: String,
}

impl Violation {
    pub fn json(&self) -> J {
        json!({ "row": self.row, "column": self.column, "rule": self.rule, "said": self.said })
    }
}

/// Whether a check is written as it must be (before it is kept).
pub fn valid(check: &J) -> Result<(), String> {
    let Some(o) = check.as_object() else {
        return if check.is_null() { Ok(()) } else { Err("a check is an object: {\"required\": true, \"min\": 0, …}".into()) };
    };
    for (k, v) in o {
        match k.as_str() {
            "required" | "unique" if v.is_boolean() || v.is_null() => {}
            "min" | "max" if v.is_number() || v.is_string() || v.is_null() => {}
            "among" if v.as_array().is_some_and(|a| !a.is_empty()) || v.is_null() => {}
            "when" if v.as_str().is_some_and(|w| !w.trim().is_empty()) || v.is_null() => {}
            "required" | "unique" => return Err(format!("{k} is true or false, not {v}")),
            "min" | "max" => return Err(format!("{k} is a number or a date, not {v}")),
            "among" => return Err("among is a list of the values allowed".into()),
            "when" => return Err("when is a formula of the row that is TRUE where it is right".into()),
            other => return Err(format!("{other:?} is no check; there are required, unique, min, max, among, when")),
        }
    }
    Ok(())
}

fn number_of(data: &Data, bound: &J) -> Option<f64> {
    match (data, bound) {
        (Data::Date(_), J::String(t)) => crate::view::parse_date(t).map(|d| d as f64),
        (Data::Datetime(_), J::String(t)) => crate::view::parse_datetime(t).map(|d| d as f64),
        (_, b) => b.as_f64().or_else(|| b.as_str().and_then(|t| t.trim().replace(',', ".").parse().ok())),
    }
}

/// The cells of `frame` (the table `note` says) that break a check, in the rows `only`
/// (all where `None`). `when` gives the values of a formula over the table's rows (see
/// [`crate::tables::evaluate`]); its checks are left out where it is `None`.
pub fn violations(frame: &Frame, note: &J, only: Option<&[usize]>, when: Option<&dyn Fn(&str) -> Result<Data, String>>) -> Result<Vec<Violation>, String> {
    let mut out = Vec::new();
    let all: Vec<usize> = (0..frame.height).collect();
    let rows = only.unwrap_or(&all);
    for entry in note["columns"].as_array().into_iter().flatten() {
        let check = &entry["check"];
        let (Some(name), true) = (entry["name"].as_str(), check.is_object()) else { continue };
        let Some(column) = frame.column(name) else { continue };
        let data = &column.data;
        let numbers = data.numbers();
        let text = |k: usize| data.text(k).filter(|t| !t.is_empty());
        let mut push = |row: usize, rule: &'static str, said: String| out.push(Violation { row, column: name.to_string(), rule, said });
        if check["required"] == true {
            for &k in rows {
                if text(k).is_none() {
                    push(k, "required", format!("{name}: ein Wert muss da sein (Zeile {})", k + 1));
                }
            }
        }
        if check["unique"] == true {
            let mut seen: HashMap<String, usize> = HashMap::new();
            for k in 0..frame.height {
                if let Some(t) = text(k) {
                    *seen.entry(t).or_default() += 1;
                }
            }
            for &k in rows {
                if let Some(t) = text(k).filter(|t| seen.get(t).is_some_and(|n| *n > 1)) {
                    push(k, "unique", format!("{name}: »{t}« steht mehr als einmal (Zeile {})", k + 1));
                }
            }
        }
        for (key, below) in [("min", true), ("max", false)] {
            let Some(bound) = number_of(data, &check[key]) else { continue };
            for &k in rows {
                if let Some(x) = numbers.get(k).copied().flatten() {
                    if (below && x < bound) || (!below && x > bound) {
                        let shown = check[key].as_str().map_or(check[key].to_string(), str::to_string);
                        push(k, if below { "min" } else { "max" }, format!("{name}: {} ist {} als {shown} (Zeile {})", text(k).unwrap_or_default(), if below { "kleiner" } else { "größer" }, k + 1));
                    }
                }
            }
        }
        if let Some(among) = check["among"].as_array() {
            let allowed: Vec<String> = among.iter().map(|v| v.as_str().map_or(v.to_string(), str::to_string).to_lowercase()).collect();
            // (A number is the number that is allowed, however it is written.)
            let number = |k: usize| matches!(data, Data::Int64(_) | Data::Float64(_)).then(|| numbers.get(k).copied().flatten()).flatten();
            let numbers_allowed: Vec<f64> = among.iter().filter_map(|v| v.as_f64().or_else(|| v.as_str()?.trim().parse().ok())).collect();
            for &k in rows {
                if number(k).is_some_and(|x| numbers_allowed.contains(&x)) {
                    continue;
                }
                if let Some(t) = text(k).filter(|t| !allowed.contains(&t.to_lowercase())) {
                    push(k, "among", format!("{name}: »{t}« ist keiner der erlaubten Werte ({}) (Zeile {})", among.iter().map(|v| v.as_str().map_or(v.to_string(), str::to_string)).collect::<Vec<_>>().join(", "), k + 1));
                }
            }
        }
        if let (Some(formula), Some(when)) = (check["when"].as_str(), when) {
            let truth = when(formula)?;
            let held = truth.numbers();
            for &k in rows {
                let ok = match &truth {
                    Data::Bool(v) => v.get(k).copied().flatten().unwrap_or(true),
                    _ => held.get(k).copied().flatten().is_none_or(|x| x != 0.0),
                };
                if !ok {
                    push(k, "when", format!("{name}: die Regel {formula} gilt nicht (Zeile {})", k + 1));
                }
            }
        }
    }
    Ok(out)
}

/// Every cell of a table of a store that breaks a check of its columns, and every row
/// whose key is in no row of the table a relation names (soft: what is there stays).
pub fn of_table(b: &dyn Backend, dir: &Path, table: &str) -> Result<Vec<Violation>, String> {
    let files = crate::store::noted_files(b, dir)?;
    let Some((path, note)) = files.iter().find(|(_, n)| n["region"] == table) else {
        return Err(format!("no table named {table:?}"));
    };
    let checked = note["columns"].as_array().into_iter().flatten().any(|c| c["check"].is_object());
    let related = note["relations"].as_array().is_some_and(|r| !r.is_empty());
    if !checked && !related {
        return Ok(Vec::new());
    }
    let frame = crate::store::read_parquet(b, path)?;
    let when = |f: &str| crate::tables::evaluate(b, dir, table, f);
    of_rows(b, &files, note, &frame, &when)
}

/// What breaks the checks and relations of a table whose rows (`frame`) and note are
/// given, with `when` giving the values of a formula (as [`of_table`]).
pub fn of_rows(b: &dyn Backend, files: &[(std::path::PathBuf, J)], note: &J, frame: &Frame, when: &dyn Fn(&str) -> Result<Data, String>) -> Result<Vec<Violation>, String> {
    let mut out = violations(frame, note, None, Some(when))?;
    for r in note["relations"].as_array().into_iter().flatten() {
        out.extend(orphans(b, files, frame, r)?);
    }
    Ok(out)
}

/// The formulas a page of a table works out over all its rows: of its checks and of the
/// rules that mark its cells and rows.
pub fn formulas_of(note: &J) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    let columns = note["columns"].as_array().into_iter().flatten();
    let checks = columns.clone().filter_map(|c| c["check"]["when"].as_str());
    let rules = columns.flat_map(|c| c["rules"].as_array().into_iter().flatten()).chain(note["row_rules"].as_array().into_iter().flatten()).filter_map(|r| r["when"].as_str());
    for f in checks.chain(rules) {
        if !out.iter().any(|o| o == f) {
            out.push(f.to_string());
        }
    }
    out
}

/// The rows whose key (the columns of a relation) is in no row of the other table.
pub fn orphans(b: &dyn Backend, files: &[(std::path::PathBuf, J)], frame: &Frame, relation: &J) -> Result<Vec<Violation>, String> {
    let other = relation["table"].as_str().unwrap_or("");
    let Some((path, _)) = files.iter().find(|(_, n)| n["region"] == other) else { return Ok(Vec::new()) };
    let theirs = crate::store::read_parquet(b, path)?;
    let mine: Vec<&str> = relation["columns"].as_array().into_iter().flatten().filter_map(J::as_str).collect();
    let to: Vec<&str> = relation["to"].as_array().into_iter().flatten().filter_map(J::as_str).collect();
    let key = |f: &Frame, names: &[&str], k: usize| -> Option<Vec<String>> { names.iter().map(|n| f.column(n).and_then(|c| c.data.key(k))).collect() };
    let known: std::collections::HashSet<Vec<String>> = (0..theirs.height).filter_map(|k| key(&theirs, &to, k)).collect();
    let name = relation["name"].as_str().unwrap_or(other);
    Ok((0..frame.height)
        .filter_map(|k| key(frame, &mine, k).filter(|v| !known.contains(v)).map(|v| (k, v)))
        .map(|(k, v)| Violation { row: k, column: mine.first().copied().unwrap_or_default().to_string(), rule: "relation", said: format!("{}: »{}« steht in keiner Zeile von {other} (Beziehung {name}, Zeile {})", mine.join(", "), v.join(", "), k + 1) })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::data::Column;

    #[test]
    fn each_check_says_the_cells_that_break_it() {
        let frame = Frame::of(vec![
            Column::new("region", Data::String(vec![Some("Nord".into()), Some("West".into()), None, Some("Nord".into())])),
            Column::new("menge", Data::Int64(vec![Some(5), Some(-1), Some(200), Some(7)])),
        ])
        .unwrap();
        let note = json!({"columns": [
            {"name": "region", "check": {"required": true, "among": ["Nord", "Süd"]}},
            {"name": "menge", "check": {"min": 0, "max": 100, "unique": true}}]});
        let v = violations(&frame, &note, None, None).unwrap();
        let said: Vec<(usize, &str, &str)> = v.iter().map(|x| (x.row, x.column.as_str(), x.rule)).collect();
        assert_eq!(said, vec![(2, "region", "required"), (1, "region", "among"), (1, "menge", "min"), (2, "menge", "max")]);
        // Only the rows asked for (a change of one row checks that row).
        assert_eq!(violations(&frame, &note, Some(&[0]), None).unwrap(), vec![]);
        assert!(v.iter().any(|x| x.said.contains("»West« ist keiner der erlaubten Werte (Nord, Süd)")));
    }

    #[test]
    fn a_check_is_written_as_it_must_be() {
        assert!(valid(&json!({"required": true, "min": 0, "among": ["a"], "when": "=a>1"})).is_ok());
        assert!(valid(&json!({"required": "yes"})).is_err());
        assert!(valid(&json!({"often": 2})).unwrap_err().contains("required, unique"));
    }
}
