//! The data of a file built alike (next month's), into the tables of a store: what the
//! store has become (formulas, names, types, tables made from others) stays, the data is
//! the file's. A table's rows are replaced, the file's are added below them, or they are
//! matched by a key (rows found are replaced, new ones added below, the rest stays).
//! Every column of data is checked first: it fits, it can be cast (some values would be
//! empty: counted), or it does not fit; then nothing is written.
use crate::data::{Column, Data, Frame};
use crate::regions::RegionKind;
use crate::store::{self, Backend};
use serde_json::{json, Value as J};
use std::path::Path;

/// How the rows of the file come in.
#[derive(Clone, Debug, PartialEq)]
pub enum How {
    /// The table's rows are the file's.
    Replace,
    /// The file's rows are added below the table's.
    Append,
    /// Matched by the values of these columns: rows found are replaced, new ones are
    /// added below, the others stay. No row moves.
    Upsert(Vec<String>),
}

impl How {
    pub fn of(how: Option<&str>, key: &[String]) -> Result<How, String> {
        match how.unwrap_or("replace") {
            "replace" => Ok(How::Replace),
            "append" => Ok(How::Append),
            "upsert" if key.is_empty() => Err("upsert needs `key`: the columns whose values say which row is which".into()),
            "upsert" => Ok(How::Upsert(key.to_vec())),
            other => Err(format!("`how` is replace, append or upsert, not {other:?}")),
        }
    }
}

/// The text of a file: UTF-8, else Windows-1252 (what Excel writes as »CSV« here).
pub fn text_of(bytes: &[u8]) -> String {
    match std::str::from_utf8(bytes) {
        Ok(t) => t.to_string(),
        Err(_) => bytes
            .iter()
            .map(|&b| match b {
                0x80 => '€',
                0x82 => '‚',
                0x83 => 'ƒ',
                0x84 => '„',
                0x85 => '…',
                0x86 => '†',
                0x87 => '‡',
                0x88 => 'ˆ',
                0x89 => '‰',
                0x8A => 'Š',
                0x8B => '‹',
                0x8C => 'Œ',
                0x8E => 'Ž',
                0x91 => '\u{2018}',
                0x92 => '\u{2019}',
                0x93 => '\u{201C}',
                0x94 => '\u{201D}',
                0x95 => '•',
                0x96 => '–',
                0x97 => '—',
                0x98 => '˜',
                0x99 => '™',
                0x9A => 'š',
                0x9B => '›',
                0x9C => 'œ',
                0x9E => 'ž',
                0x9F => 'Ÿ',
                b => b as char,
            })
            .collect(),
    }
}

/// A table of a file, by its name (empty: the file is one table) and its kind.
pub struct Found {
    pub name: String,
    pub cells: bool,
    pub frame: Frame,
}

/// The tables of a file (CSV, TSV, Parquet, an Excel file: its tables and single values),
/// or of all files of a folder, one after the other (tables of a name added up).
pub fn read(b: &dyn Backend, path: &Path) -> Result<Vec<Found>, String> {
    if path.is_dir() {
        let mut names: Vec<_> = std::fs::read_dir(path).map_err(|e| format!("cannot read {}: {e}", path.display()))?.flatten().map(|e| e.path()).filter(|p| p.is_file() && !p.file_name().is_some_and(|n| n.to_string_lossy().starts_with(['.', '~']))).collect();
        names.sort();
        let mut all: Vec<Found> = Vec::new();
        for p in names {
            for f in read(b, &p)? {
                match all.iter_mut().find(|a| a.name == f.name && a.cells == f.cells) {
                    Some(a) if !f.cells => a.frame = stacked(&a.frame, &f.frame).map_err(|why| format!("{}: {why}", p.display()))?,
                    Some(a) => a.frame = f.frame,
                    None => all.push(f),
                }
            }
        }
        return Ok(all);
    }
    let name = path.file_name().map(|n| n.to_string_lossy().to_lowercase()).unwrap_or_default();
    if name.ends_with(".csv") || name.ends_with(".tsv") || name.ends_with(".txt") {
        let bytes = std::fs::read(path).map_err(|e| format!("cannot read {}: {e}", path.display()))?;
        return Ok(vec![Found { name: String::new(), cells: false, frame: crate::tables::from_csv(&text_of(&bytes)).map_err(|why| format!("{name}: {why}"))? }]);
    }
    if name.ends_with(".parquet") {
        return Ok(vec![Found { name: String::new(), cells: false, frame: store::read_parquet(b, path)? }]);
    }
    let bytes = std::fs::read(path).map_err(|e| format!("cannot read {}: {e}", path.display()))?;
    let wb = xl_compat::read_any(bytes).map_err(|e| format!("{name}: {e}"))?;
    let at = crate::frame::cell_index(&wb);
    let mut out = Vec::new();
    for r in crate::regions::regions(&wb) {
        let cells = r.kind == RegionKind::Cells;
        if r.kind != RegionKind::Table && !cells {
            continue;
        }
        let frame = crate::regions::region_frame_in(&wb, &at, &r).map_err(|e| e.to_string())?;
        out.push(Found { name: r.name.clone(), cells, frame });
    }
    Ok(out)
}

/// Two frames of the same columns one below the other (a column the second lacks is
/// empty there; values of another type are cast).
fn stacked(a: &Frame, b: &Frame) -> Result<Frame, String> {
    let columns = a
        .columns
        .iter()
        .map(|c| {
            let below = match b.column(&c.name) {
                Some(x) => cast(&x.data, &c.data).0,
                None => c.data.nulls_like(b.height),
            };
            Column::new(c.name.clone(), joined(&c.data, &below))
        })
        .collect();
    Frame::new(a.height + b.height, columns)
}

/// A number as it is written here or as a program writes it (`1.234,5`, `1234.5`,
/// `1,234.56`). One sign alone is the decimal sign; of both, the last is. What stands
/// between thousands must do so: `01.02.2026` and `1.2.3` are no numbers.
fn number(t: &str) -> Option<f64> {
    let t = t.trim();
    let (points, commas) = (t.matches('.').count(), t.matches(',').count());
    // (What separates thousands, what the fraction.)
    let (thousands, fraction) = match (points, commas) {
        (0 | 1, 0) => return t.parse::<f64>().ok().filter(|x| x.is_finite()),
        (0, 1) => ('.', ','),
        (_, 0) => ('.', ','),
        (0, _) => (',', '.'),
        _ if t.rfind(',') > t.rfind('.') => ('.', ','),
        _ => (',', '.'),
    };
    let (whole, rest) = t.split_once(fraction).unwrap_or((t, ""));
    let groups: Vec<&str> = whole.trim_start_matches(['-', '+']).split(thousands).collect();
    let grouped = groups.len() == 1 || (groups.first().is_some_and(|g| (1..=3).contains(&g.len())) && groups.iter().skip(1).all(|g| g.len() == 3));
    if !grouped || !groups.iter().all(|g| g.bytes().all(|b| b.is_ascii_digit())) {
        return None;
    }
    format!("{}.{rest}", whole.replace(thousands, "")).parse::<f64>().ok().filter(|x| x.is_finite())
}

/// The values of `data` as the type of `like` takes them, and how many values would be
/// empty for it (a value that is no value of the type).
pub fn cast(data: &Data, like: &Data) -> (Data, usize) {
    let n = data.len();
    let texts = || (0..n).map(|k| data.text(k)).collect::<Vec<_>>();
    let out = match (like, data) {
        (Data::Null(_), _) => data.clone(),
        (Data::Int64(_), Data::Int64(v)) => Data::Int64(v.clone()),
        (Data::Int64(_), _) => Data::Int64(match data {
            Data::Float64(v) => v.iter().map(|x| x.filter(|x| x.fract() == 0.0).map(|x| x as i64)).collect(),
            _ => texts().iter().map(|t| t.as_deref().and_then(number).filter(|x| x.fract() == 0.0 && x.abs() < 9e15).map(|x| x as i64)).collect(),
        }),
        (Data::Float64(_), Data::Float64(v)) => Data::Float64(v.clone()),
        (Data::Float64(_), Data::Int64(v)) => Data::Float64(v.iter().map(|x| x.map(|x| x as f64)).collect()),
        (Data::Float64(_), _) => Data::Float64(texts().iter().map(|t| t.as_deref().and_then(number)).collect()),
        (Data::Bool(_), Data::Bool(v)) => Data::Bool(v.clone()),
        (Data::Bool(_), _) => Data::Bool(
            texts()
                .iter()
                .map(|t| match t.as_deref().map(|t| t.trim().to_lowercase()).as_deref() {
                    Some("true" | "wahr" | "1" | "ja") => Some(true),
                    Some("false" | "falsch" | "0" | "nein") => Some(false),
                    _ => None,
                })
                .collect(),
        ),
        (Data::Date(_), Data::Date(v)) => Data::Date(v.clone()),
        (Data::Date(_), Data::Datetime(v)) => Data::Date(v.iter().map(|x| x.map(|ms| ms.div_euclid(86_400_000) as i32)).collect()),
        (Data::Date(_), _) => Data::Date(texts().iter().map(|t| t.as_deref().and_then(|t| crate::view::parse_date(t.trim())).map(|d| d as i32)).collect()),
        (Data::Datetime(_), Data::Datetime(v)) => Data::Datetime(v.clone()),
        (Data::Datetime(_), Data::Date(v)) => Data::Datetime(v.iter().map(|x| x.map(|d| d as i64 * 86_400_000)).collect()),
        (Data::Datetime(_), _) => Data::Datetime(texts().iter().map(|t| t.as_deref().and_then(|t| crate::view::parse_datetime(t.trim()))).collect()),
        (Data::Time(_), Data::Time(v)) => Data::Time(v.clone()),
        (Data::Time(_), _) => Data::Time(texts().iter().map(|t| t.as_deref().and_then(|t| crate::view::parse_clock(t.trim()))).collect()),
        (Data::Duration(_), Data::Duration(v)) => Data::Duration(v.clone()),
        (Data::Duration(_), _) => Data::Duration(texts().iter().map(|t| t.as_deref().and_then(|t| crate::view::parse_duration(t.trim()))).collect()),
        (Data::String(_), Data::String(v)) => Data::String(v.clone()),
        (Data::String(_), _) => Data::String(texts()),
    };
    let had = (0..n).filter(|&k| data.text(k).is_some_and(|t| !t.trim().is_empty())).count();
    let has = (0..n).filter(|&k| out.text(k).is_some()).count();
    (out, had.saturating_sub(has))
}

/// Two columns of one type, one below the other.
fn joined(a: &Data, b: &Data) -> Data {
    match (a, b) {
        (Data::Null(x), Data::Null(y)) => Data::Null(x + y),
        (Data::Null(x), other) => joined(&other.nulls_like(*x), other),
        (Data::Bool(x), Data::Bool(y)) => Data::Bool([x.clone(), y.clone()].concat()),
        (Data::Int64(x), Data::Int64(y)) => Data::Int64([x.clone(), y.clone()].concat()),
        (Data::Float64(x), Data::Float64(y)) => Data::Float64([x.clone(), y.clone()].concat()),
        (Data::String(x), Data::String(y)) => Data::String([x.clone(), y.clone()].concat()),
        (Data::Date(x), Data::Date(y)) => Data::Date([x.clone(), y.clone()].concat()),
        (Data::Datetime(x), Data::Datetime(y)) => Data::Datetime([x.clone(), y.clone()].concat()),
        (Data::Time(x), Data::Time(y)) => Data::Time([x.clone(), y.clone()].concat()),
        (Data::Duration(x), Data::Duration(y)) => Data::Duration([x.clone(), y.clone()].concat()),
        (x, y) => joined(x, &cast(y, x).0),
    }
}

/// Row `k` of `from` in place of row `at` of `data` (one type).
fn put(data: &mut Data, at: usize, from: &Data, k: usize) {
    match (data, from) {
        (Data::Bool(x), Data::Bool(y)) => x[at] = y[k],
        (Data::Int64(x), Data::Int64(y)) => x[at] = y[k],
        (Data::Float64(x), Data::Float64(y)) => x[at] = y[k],
        (Data::String(x), Data::String(y)) => x[at] = y[k].clone(),
        (Data::Date(x), Data::Date(y)) => x[at] = y[k],
        (Data::Datetime(x), Data::Datetime(y)) | (Data::Time(x), Data::Time(y)) | (Data::Duration(x), Data::Duration(y)) => x[at] = y[k],
        _ => {}
    }
}

/// A file taken into the store as one change (see [`take`]), and the store calculated
/// after it: with a workbook by `run`, else from the notes. What it did, by table.
pub fn into_store(b: &dyn Backend, dir: &Path, file: &Path, how: &How, values: bool) -> Result<Vec<J>, String> {
    let found = read(b, file)?;
    let report = take(b, dir, &found, how, values, true)?;
    if store::paths(dir).1.exists() {
        store::run(b, dir)?;
    } else {
        crate::tables::recalculate(b, dir)?;
    }
    Ok(report)
}

/// What taking a file in would do (`write`: whether it is done): for each table of the
/// store its `name`, whether the file has it (`found`), and then `before` and `after`
/// rows, rows `new`, `changed`, `same` and `here` (only in the store; with `upsert` they
/// stay, with `replace` they go), columns of the file the table lacks (`more`), values
/// that would be empty in a column of another type (`lost`). Single values come too
/// where `values` says so (each by its name; else they stay what they are here).
/// Refused, with nothing written, if a column of the table is not in the file or does
/// not fit at all.
pub fn take(b: &dyn Backend, dir: &Path, found: &[Found], how: &How, values: bool, write: bool) -> Result<Vec<J>, String> {
    let (mut report, mut used, mut wrong) = (Vec::new(), Vec::new(), Vec::new());
    // (Where: `Table[column]`, for the words of a program that shows it.)
    let mut wrong_at: Vec<String> = Vec::new();
    let mut writes: Vec<(String, Frame)> = Vec::new();
    let mut sets: Vec<(String, J)> = Vec::new();
    for t in store::tables(b, dir)?.iter().filter(|t| (t["kind"] == "table" || (values && t["kind"] == "cells")) && t["derived"].is_null()) {
        let name = t["name"].as_str().unwrap_or_default();
        let cells = t["kind"] == "cells";
        let typed: Vec<&str> = t["columns"].as_array().into_iter().flatten().filter(|c| c["logic"].is_null()).filter_map(|c| c["name"].as_str()).collect();
        let lacks = |f: &Frame| typed.iter().filter(|c| f.column(c).is_none()).map(|c| c.to_string()).collect::<Vec<_>>();
        let free = |k: &usize| !used.contains(k) && found[*k].cells == cells;
        let alike: Vec<usize> = (0..found.len()).filter(free).filter(|k| lacks(&found[*k].frame).is_empty()).collect();
        let same = (0..found.len()).filter(free).find(|k| found[*k].name == name);
        // (A file with one table is meant as that table: what it lacks is said. Single
        // values are found by the name of their region only.)
        let guess = if cells { None } else { (if alike.len() == 1 { Some(alike[0]) } else { None }).or(Some(0).filter(|k| found.len() == 1 && free(k))) };
        let Some(k) = same.or(guess) else {
            report.push(json!({ "name": name, "found": false }));
            continue;
        };
        let file = &found[k].frame;
        let current = store::read_region(b, dir, name)?;
        if cells {
            // Single values: each by its name (those the file has), cast to its type.
            let now = store::wide(current)?;
            let mut changed = Vec::new();
            for c in typed.iter().filter_map(|c| file.column(c).map(|f| (c, f))) {
                let Some(old) = now.column(c.0) else { continue };
                let (v, lost) = cast(&c.1.data, &old.data);
                if lost > 0 {
                    wrong.push(format!("{name}.{}: {} is no value of type {}", c.0, c.1.data.text(0).unwrap_or_default(), old.data.type_name()));
                    wrong_at.push(format!("{name}.{}", c.0));
                    continue;
                }
                if v.text(0) != old.data.text(0) {
                    let value = crate::view::rows_json(&Frame::new(1, vec![Column::new(*c.0, v)])?, 0, 1)?[0][*c.0].clone();
                    sets.push((name.to_string(), json!({ "name": c.0, "value": value })));
                    changed.push(c.0.to_string());
                }
            }
            used.push(k);
            report.push(json!({ "name": name, "found": true, "cells": true, "changed": changed }));
            continue;
        }
        let missing = lacks(file);
        if !missing.is_empty() {
            report.push(json!({ "name": name, "found": true, "missing": missing }));
            continue;
        }
        used.push(k);
        // Each column of data as the table's type takes the file's values.
        let mut columns = Vec::new();
        let mut lost = Vec::new();
        for c in &typed {
            let like = &current.column(c).ok_or_else(|| format!("{name} has no column {c}"))?.data;
            let (data, n) = cast(&file.column(c).ok_or_else(|| format!("the file for {name} has no column {c}"))?.data, like);
            let had = (0..file.height).filter(|&r| file.column(c).and_then(|x| x.data.text(r)).is_some_and(|t| !t.trim().is_empty())).count();
            if n > 0 && n == had {
                wrong.push(format!("{name}[{c}]: no value of the file is of type {}", like.type_name()));
                wrong_at.push(format!("{name}[{c}]"));
            } else if n > 0 {
                lost.push(json!({ "column": c, "empty": n }));
            }
            columns.push(Column::new(*c, data));
        }
        let incoming = Frame::new(file.height, columns)?;
        let mine = current.select(typed.iter().copied())?;
        let more: Vec<&str> = file.columns.iter().map(|c| c.name.as_str()).filter(|c| !t["columns"].as_array().into_iter().flatten().any(|o| o["name"] == *c)).collect();
        let (after, new, changed, unchanged, here) = match how {
            How::Replace => (incoming.clone(), incoming.height, 0, 0, current.height),
            How::Append => (stacked(&mine, &incoming)?, incoming.height, 0, 0, current.height),
            How::Upsert(key) => {
                if let Some(c) = key.iter().find(|c| !typed.contains(&c.as_str())) {
                    return Err(format!("{name}: the key {c:?} is no column of data of the table"));
                }
                let key_of = |f: &Frame, r: usize| key.iter().map(|c| f.column(c).and_then(|x| x.data.text(r)).unwrap_or_default()).collect::<Vec<_>>().join("\u{1}");
                // (A row without a key is none that is there.)
                let keyed = |f: &Frame, r: usize| key.iter().any(|c| f.column(c).and_then(|x| x.data.text(r)).is_some_and(|t| !t.is_empty()));
                let mut at: std::collections::HashMap<String, usize> = std::collections::HashMap::new();
                for r in (0..mine.height).filter(|&r| keyed(&mine, r)) {
                    at.entry(key_of(&mine, r)).or_insert(r);
                }
                let mut came: std::collections::HashMap<String, usize> = std::collections::HashMap::new();
                let mut out = mine.clone();
                let (mut changed, mut same, mut added, mut matched) = (0, 0, Vec::new(), std::collections::HashSet::new());
                for r in 0..incoming.height {
                    if !keyed(&incoming, r) {
                        added.push(r);
                        continue;
                    }
                    match at.get(&key_of(&incoming, r)) {
                        Some(&row) => {
                            matched.insert(row);
                            let differs = out.columns.iter().any(|c| incoming.column(&c.name).is_some_and(|x| x.data.text(r) != c.data.text(row)));
                            if differs {
                                for c in out.columns.iter_mut() {
                                    if let Some(x) = incoming.column(&c.name) {
                                        put(&mut c.data, row, &x.data, r);
                                    }
                                }
                                changed += 1;
                            } else {
                                same += 1;
                            }
                        }
                        // A new key that comes twice is one row: the later one holds.
                        None => match came.get(&key_of(&incoming, r)).and_then(|&n: &usize| added.get_mut(n)) {
                            Some(before) => *before = r,
                            None => {
                                came.insert(key_of(&incoming, r), added.len());
                                added.push(r);
                            }
                        },
                    }
                }
                let new = added.len();
                let below = Frame::new(new, incoming.columns.iter().map(|c| Column::new(c.name.clone(), c.data.take(&added))).collect())?;
                (stacked(&out, &below)?, new, changed, same, mine.height - matched.len())
            }
        };
        report.push(json!({ "name": name, "found": true, "before": current.height, "after": after.height, "new": new, "changed": changed, "same": unchanged, "here": here, "more": more, "lost": lost }));
        writes.push((name.to_string(), after));
    }
    if !wrong.is_empty() {
        return Err(crate::said::said("not_fitting", &[&wrong_at.join(", ")], format!("the file does not fit: {}; nothing was taken", wrong.join("; "))));
    }
    if used.is_empty() {
        let why: Vec<String> = report
            .iter()
            .map(|r| match r["missing"].as_array() {
                Some(m) => format!("{}: the file has no column {}", r["name"], m.iter().map(|c| c.to_string()).collect::<Vec<_>>().join(", ")),
                None => format!("{}: no table of the file has its columns", r["name"]),
            })
            .collect();
        return Err(crate::said::said("not_alike", &["", &why.join("; ")], format!("the file is not built like this data ({})", why.join("; "))));
    }
    if write {
        for (name, frame) in &writes {
            store::write_frame(b, dir, name, frame)?;
        }
        for (name, set) in sets {
            store::patch(b, dir, &name, &json!({ "set": [set] }))?;
        }
    }
    Ok(report)
}
