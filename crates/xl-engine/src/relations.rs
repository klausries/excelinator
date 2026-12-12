//! Keys of tables and relations between them (Excel's »Beziehungen« of the data model),
//! in the notes: `key` of a table (its columns whose values say which row it is), and
//! `relations` (`{"name", "columns", "table", "to"}`: the values of `columns` here are the
//! values of `to` in `table`). A relation joins in one step, brings a column of the other
//! table by a click (a formula that looks it up), and says the rows whose key is in no
//! row of the other table (`crate::checks::orphans`).

use crate::data::Frame;
use crate::plans::Recalculation;
use crate::store::{self, Backend};
use serde_json::{json, Value as J};
use std::collections::HashSet;
use std::path::{Path, PathBuf};

fn at(files: &[(PathBuf, J)], table: &str) -> Result<usize, String> {
    files.iter().position(|(_, n)| n["region"] == table).ok_or_else(|| format!("no table named {table:?}"))
}

fn names(v: &J) -> Vec<String> {
    match v {
        J::String(s) => vec![s.clone()],
        v => v.as_array().into_iter().flatten().filter_map(|x| x.as_str().map(str::to_string)).collect(),
    }
}

/// Whether the values of `columns` say which row of `frame` it is: each combination once,
/// none empty. Else why not.
fn unique(frame: &Frame, columns: &[String], table: &str) -> Result<(), String> {
    let data: Vec<&crate::data::Data> = columns.iter().map(|c| frame.column(c).map(|x| &x.data).ok_or_else(|| format!("{table:?} has no column {c:?}"))).collect::<Result<_, _>>()?;
    let mut seen = HashSet::new();
    for k in 0..frame.height {
        let key: Option<Vec<String>> = data.iter().map(|d| d.text(k)).collect();
        let Some(key) = key else { return Err(format!("row {} of {table} has no value in {}: a key has one in every row", k + 1, columns.join(", "))) };
        if !seen.insert(key.clone()) {
            return Err(format!("{} of {table} has {} more than once: a key says which row it is", columns.join(", "), key.join(", ")));
        }
    }
    Ok(())
}

fn write_note(b: &dyn Backend, file: &(PathBuf, J)) -> Result<(), String> {
    store::write_parquet(b, &file.0, &store::read_parquet(b, &file.0)?, Some(&file.1))
}

/// The key of a table: its columns whose values say which row it is (none: no key).
pub fn set_key(b: &dyn Backend, dir: &Path, table: &str, columns: &[String]) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let k = at(&files, table)?;
    if columns.is_empty() {
        files[k].1.as_object_mut().map(|o| o.remove("key"));
    } else {
        unique(&store::read_parquet(b, &files[k].0)?, columns, table)?;
        files[k].1["key"] = json!(columns);
    }
    write_note(b, &files[k])
}

/// A relation of `table` to another (see the module): `to` is the other's key where it is
/// not given. Its values there must say which row it is; the kinds of the columns must be
/// alike. A relation of that name is replaced.
pub fn set_relation(b: &dyn Backend, dir: &Path, table: &str, relation: &J) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let k = at(&files, table)?;
    let other = relation["table"].as_str().ok_or("a relation names the `table` it leads to")?;
    let o = at(&files, other)?;
    let columns = names(&relation["columns"]);
    let to = match names(&relation["to"]) {
        t if t.is_empty() => names(&files[o].1["key"]),
        t => t,
    };
    if columns.is_empty() || to.is_empty() {
        return Err(format!("a relation names its `columns` and the columns `to` of {other} (or {other} has a key)"));
    }
    if columns.len() != to.len() {
        return Err(format!("{} columns here, {} in {other}: as many on each side", columns.len(), to.len()));
    }
    let (mine, theirs) = (store::read_parquet(b, &files[k].0)?, store::read_parquet(b, &files[o].0)?);
    unique(&theirs, &to, other)?;
    for (a, z) in columns.iter().zip(&to) {
        let ka = mine.column(a).ok_or_else(|| format!("{table:?} has no column {a:?}"))?.data.type_name();
        let kz = theirs.column(z).ok_or_else(|| format!("{other:?} has no column {z:?}"))?.data.type_name();
        if ka != kz && !(matches!(ka, "Int64" | "Float64") && matches!(kz, "Int64" | "Float64")) {
            return Err(format!("{table}[{a}] holds {ka}, {other}[{z}] {kz}: they are not alike"));
        }
    }
    let name = relation["name"].as_str().map_or_else(|| other.to_lowercase(), str::to_string);
    let mut all: Vec<J> = files[k].1["relations"].as_array().cloned().unwrap_or_default();
    all.retain(|r| r["name"] != name.as_str());
    all.push(json!({ "name": name, "columns": columns, "table": other, "to": to }));
    files[k].1["relations"] = J::Array(all);
    write_note(b, &files[k])
}

/// Takes the relation `name` of `table` away.
pub fn drop_relation(b: &dyn Backend, dir: &Path, table: &str, name: &str) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let k = at(&files, table)?;
    let mut all: Vec<J> = files[k].1["relations"].as_array().cloned().unwrap_or_default();
    let before = all.len();
    all.retain(|r| r["name"] != name);
    if all.len() == before {
        return Err(format!("{table:?} has no relation {name:?}"));
    }
    files[k].1["relations"] = J::Array(all);
    write_note(b, &files[k])
}

/// The relation `name` of the table `note` says.
pub fn of(note: &J, name: &str) -> Option<J> {
    note["relations"].as_array()?.iter().find(|r| r["name"] == name).cloned()
}

/// A column of the table at the other end of a relation, beside the rows of `table`: a
/// formula that looks it up (`INDEX(Kunden[name], MATCH([@kunde_id], Kunden[id], 0))`),
/// which Excel has too. Its entry says `via` the relation.
pub fn lookup_column(b: &dyn Backend, dir: &Path, table: &str, relation: &str, column: &str, name: Option<&str>) -> Result<Recalculation, String> {
    let files = store::noted_files(b, dir)?;
    let k = at(&files, table)?;
    let r = of(&files[k].1, relation).ok_or_else(|| format!("{table:?} has no relation {relation:?}"))?;
    let (mine, to, other) = (names(&r["columns"]), names(&r["to"]), r["table"].as_str().unwrap_or_default().to_string());
    let (Some(m), Some(t), 1) = (mine.first(), to.first(), mine.len()) else {
        return Err(format!("the relation {relation} has a key of several columns: a column is brought over one column"));
    };
    // Its own name where the table has no column of it yet, else the other table's behind it.
    let taken = files[k].1["columns"].as_array().into_iter().flatten().any(|c| c["name"].as_str().is_some_and(|n| n.eq_ignore_ascii_case(column)));
    let name = name.map_or_else(|| if taken { format!("{column}_{other}") } else { column.to_string() }, str::to_string);
    let formula = format!("INDEX({other}[{column}],MATCH([@{m}],{other}[{t}],0))");
    let done = crate::tables::set_formula(b, dir, table, &name, Some(&formula))?;
    let mut files = store::noted_files(b, dir)?;
    let k = at(&files, table)?;
    if let Some(e) = files[k].1["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == name.as_str()) {
        e["via"] = json!(relation);
    }
    write_note(b, &files[k])?;
    Ok(done)
}

/// Relations that could be: a column of `table` whose values are all values of the key
/// (or of a column of unique values) of another table, of the same kind.
pub fn proposed(b: &dyn Backend, dir: &Path, table: &str) -> Result<Vec<J>, String> {
    let files = store::noted_files(b, dir)?;
    let k = at(&files, table)?;
    let mine = store::read_parquet(b, &files[k].0)?;
    let had: Vec<String> = files[k].1["relations"].as_array().into_iter().flatten().flat_map(|r| names(&r["columns"])).collect();
    let mut out = Vec::new();
    for (j, (path, note)) in files.iter().enumerate() {
        if j == k || note["kind"] == "cells" || note["derived"].is_object() {
            continue;
        }
        let theirs = store::read_parquet(b, path)?;
        let keys: Vec<String> = match names(&note["key"]) {
            key if key.len() == 1 => key,
            _ => theirs.columns.iter().map(|c| c.name.clone()).filter(|c| unique(&theirs, std::slice::from_ref(c), "").is_ok()).collect(),
        };
        for key in keys {
            let Some(t) = theirs.column(&key) else { continue };
            let values: HashSet<String> = (0..theirs.height).filter_map(|r| t.data.text(r)).collect();
            for c in mine.columns.iter().filter(|c| !had.contains(&c.name) && c.data.type_name() == t.data.type_name() && c.data.type_name() != "Float64") {
                let present: Vec<String> = (0..mine.height).filter_map(|r| c.data.text(r)).collect();
                if !present.is_empty() && present.iter().all(|v| values.contains(v)) && !(c.name == key && files[k].1["key"] == json!([key])) {
                    out.push(json!({ "name": note["region"].as_str().unwrap_or_default().to_lowercase(), "columns": [c.name], "table": note["region"], "to": [key] }));
                }
            }
        }
    }
    Ok(out)
}

/// Keys and relations as tables and columns are named now: after a table `from` is named
/// `to` (`column` None), or a column `from` of `table` is.
pub fn renamed(b: &dyn Backend, dir: &Path, table: &str, column: Option<&str>, from: &str, to: &str) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    for f in files.iter_mut() {
        let home = f.1["region"].as_str().unwrap_or_default().to_string();
        let mut changed = false;
        let swap = |v: &mut J, changed: &mut bool| {
            for x in v.as_array_mut().into_iter().flatten() {
                if *x == from {
                    *x = json!(to);
                    *changed = true;
                }
            }
        };
        if column.is_some() && home == table {
            swap(&mut f.1["key"], &mut changed);
        }
        for r in f.1["relations"].as_array_mut().into_iter().flatten() {
            match column {
                None if r["table"] == from => {
                    r["table"] = json!(to);
                    changed = true;
                }
                Some(_) if home == table => swap(&mut r["columns"], &mut changed),
                Some(_) if r["table"] == table => swap(&mut r["to"], &mut changed),
                _ => {}
            }
        }
        if changed {
            write_note(b, f)?;
        }
    }
    Ok(())
}

/// The steps of a query with each join by a relation (`{"op": "join", "relation": …}`)
/// written as the join it is (table and columns), from the relations of its source.
pub fn joins_resolved(files: &[(PathBuf, J)], steps: &[J]) -> Result<Vec<J>, String> {
    let source = steps.first().and_then(|s| s["table"].as_str()).unwrap_or_default();
    let note = files.iter().find(|(_, n)| n["region"] == source).map(|(_, n)| n.clone()).unwrap_or(J::Null);
    steps
        .iter()
        .map(|s| {
            let Some(name) = s["relation"].as_str().filter(|_| s["op"] == "join") else { return Ok(s.clone()) };
            let r = of(&note, name).ok_or_else(|| format!("{source:?} has no relation {name:?}"))?;
            let on: Vec<J> = names(&r["columns"]).into_iter().zip(names(&r["to"])).map(|(a, z)| json!([a, z])).collect();
            let mut out = s.clone();
            out["table"] = r["table"].clone();
            out["on"] = J::Array(on);
            Ok(out)
        })
        .collect()
}
