//! What the app does with a store, and agents through some of the tools: JSON in, JSON
//! out. A store is named as `open_workbook` names it; a plain directory of Parquet files
//! with notes is taken as one too (data alone: what needs the workbook says so).
//!
//! Three levels: the workbook (`sheets`, `cells`, `set_cells`), the model (`tables`,
//! `set_logic`, `rename`, `run`, `verify`, `add_sheet`) and the data (`rows`, `patch`,
//! `recalculate`, `save_view`, `export`). Every change keeps the state before it
//! (`undo`), and a change that fails leaves the store as it was.

use crate::tools::text_arg;
use crate::Config;
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use xl_cells::{Kind, Workbook};
use crate::engine::{store, tables, view};

const VIEWS: &str = "views.json";

/// The workbook of a store, read once for as long as its file stays as it is (the
/// engine keeps the last few, and what `run` wrote).
fn workbook(dir: &Path) -> Result<Arc<Workbook>, String> {
    store::workbook_of(dir)
}

/// Who looked at which store lately, and when (in this program, while it runs).
static HERE: Mutex<Vec<(PathBuf, String, std::time::Instant)>> = Mutex::new(Vec::new());

/// How long one counts as here after one last looked (`XL_HERE_SECONDS`, else 20).
fn here_for() -> std::time::Duration {
    std::time::Duration::from_secs(std::env::var("XL_HERE_SECONDS").ok().and_then(|s| s.parse().ok()).unwrap_or(20))
}

/// `by` is at the store now; who is there (the last to look first).
fn here(dir: &Path, by: Option<&str>) -> J {
    let now = std::time::Instant::now();
    let mut all = HERE.lock().unwrap_or_else(|e| e.into_inner());
    if let Some(by) = by.filter(|b| !b.is_empty()) {
        all.retain(|(d, n, _)| !(d == dir && n == by));
        all.push((dir.to_path_buf(), by.to_string(), now));
    }
    all.retain(|(_, _, t)| now.duration_since(*t) < here_for());
    let mut there: Vec<&(PathBuf, String, std::time::Instant)> = all.iter().filter(|(d, _, _)| d == dir).collect();
    there.sort_by_key(|(_, _, t)| std::cmp::Reverse(*t));
    json!(there.iter().map(|(_, n, t)| json!({ "name": n, "ago": now.duration_since(*t).as_secs() })).collect::<Vec<_>>())
}

/// A change of a store: the state before it is kept (for `undo`) and comes back if the
/// change fails, leaving nothing behind (see `store::step`).
pub(crate) fn change<T>(dir: &Path, what: &str, f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    store::step(dir, what, f)
}

/// What a call does with its store.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(crate) enum Class {
    /// Reads: others may read at the same time.
    Read,
    /// Changes the store as a step of its history: refused if `seen` is not the store's.
    Change,
    /// Needs the store alone without a step of its history: it works in the store's
    /// scratch places (a preview, a try), or keeps what is no part of the history (the
    /// views; refused like a change if `seen` is not the store's).
    Alone,
    /// Keeps how a table lies on a screen: no step, no `seen`.
    Layout,
    /// Has no store, or makes one.
    Other,
}

/// Every call of the interface: what it does with its store, the tool an agent reaches it
/// by over MCP (`app_call` reaches each), and the method of the Python facade
/// (`xlcells.openpyxl.Store`) that does the same, or `-` with why not.
pub(crate) const OPS: &[(&str, Class, &str, &str)] = &[
    ("workspace", Class::Other, "list_workbooks", "- the folder: os.listdir"),
    ("open", Class::Other, "open_workbook", "Workbook.to_store"),
    ("tables", Class::Read, "describe", "tables"),
    ("rows", Class::Read, "read_region", "read"),
    ("cell", Class::Read, "app_call", "cell"),
    ("as_excel", Class::Other, "app_call", "- xl_engine::pl_excel in Rust"),
    ("profile", Class::Read, "app_call", "- read() and Polars"),
    ("preview", Class::Alone, "app_call", "- set_formula on a copy"),
    ("state", Class::Read, "app_call", "- the version: app_call"),
    ("step", Class::Read, "app_call", "- the history: app_call"),
    ("patch", Class::Change, "change_rows", "patch"),
    ("dedupe", Class::Change, "app_call", "- read(), unique(maintain_order=True) and write()"),
    ("recalculate", Class::Change, "recalculate", "recalculate"),
    ("run", Class::Change, "run", "run"),
    ("set_logic", Class::Change, "set_logic", "set_logic"),
    ("rename", Class::Change, "rename_region", "rename"),
    ("add_sheet", Class::Change, "add_sheet", "add_sheet"),
    ("define_table", Class::Change, "define_table", "define_table"),
    ("new_table", Class::Change, "new_table", "new_table"),
    ("add_column", Class::Change, "add_column", "add_column"),
    ("move_column", Class::Change, "move_column", "move_column"),
    ("rename_table", Class::Change, "rename_table", "rename_table"),
    ("derive", Class::Change, "derive_table", "derive"),
    ("words", Class::Other, "app_call", "- the names of functions: app_call"),
    ("codes", Class::Other, "app_call", "- the ids of refusals, for a program that translates them"),
    ("sample", Class::Other, "app_call", "- a workbook to try the app on: xlcells.openpyxl.load_workbook of any"),
    ("set_type", Class::Change, "app_call", "set_type"),
    ("set_format", Class::Change, "set_format", "set_format"),
    ("set_column", Class::Change, "set_column", "set_column"),
    ("query_preview", Class::Alone, "app_call", "- derive on a copy"),
    ("reshape", Class::Change, "reshape_table", "reshape"),
    ("set_key", Class::Change, "set_relation", "set_key"),
    ("set_relation", Class::Change, "set_relation", "set_relation"),
    ("drop_relation", Class::Change, "set_relation", "drop_relation"),
    ("lookup_column", Class::Change, "lookup_column", "lookup_column"),
    ("set_measure", Class::Change, "set_measure", "set_measure"),
    ("relations_proposed", Class::Read, "app_call", "relations_proposed"),
    ("database", Class::Read, "describe", "tables"),
    ("set_table", Class::Change, "set_table", "set_table"),
    ("rename_column", Class::Change, "rename_column", "rename_column"),
    ("drop_column", Class::Change, "drop_column", "drop_column"),
    ("drop_table", Class::Change, "drop_table", "drop_table"),
    ("detach", Class::Change, "detach", "detach"),
    ("refresh", Class::Change, "refresh", "refresh"),
    ("refresh_preview", Class::Read, "refresh_preview", "refresh_preview"),
    ("detach_preview", Class::Alone, "app_call", "- a preview: app_call"),
    ("undo", Class::Alone, "undo", "undo"),
    ("redo", Class::Alone, "app_call", "- redo: app_call"),
    ("journal", Class::Read, "app_call", "journal"),
    ("outside", Class::Alone, "app_call", "- files another program wrote: app_call"),
    ("ops", Class::Other, "app_call", "- the calls and what they do: app_call"),
    ("versions", Class::Read, "list_versions", "versions"),
    ("mark", Class::Alone, "save_version", "mark"),
    ("restore", Class::Change, "restore_version", "restore"),
    ("verify", Class::Read, "verify", "- Region.verify of the workbook"),
    ("sheets", Class::Read, "describe", "workbook"),
    ("cells", Class::Read, "read_range", "workbook"),
    ("set_cells", Class::Change, "set_value", "set_cells"),
    ("layout", Class::Layout, "app_call", "- how the app lays tables out"),
    ("replace", Class::Change, "app_call", "- find and replace: patch"),
    ("save_view", Class::Alone, "app_call", "- views of the app"),
    ("export", Class::Alone, "export_region", "- read() and Polars, or the workbook file"),
    ("polars", Class::Read, "polars_code", "- Workbook.to_polars_code"),
    ("port", Class::Read, "app_call", "- the program's folder"),
    ("export_port", Class::Alone, "export_port", "to_port"),
    ("check_port", Class::Read, "app_call", "- check.py in the program's folder"),
];

/// The call an agent's tool makes (see [`OPS`]), where one names it.
pub(crate) fn op_of_tool(tool: &str) -> Option<&'static str> {
    OPS.iter().find(|o| o.2 == tool && tool != "app_call").map(|o| o.0)
}

/// What `op` does with its store (see [`OPS`]).
pub(crate) fn class(op: &str) -> Class {
    OPS.iter().find(|o| o.0 == op).map_or(Class::Other, |o| o.1)
}

fn run_report(r: &store::RunReport) -> J {
    json!({
        "formula_cells": r.formula_cells,
        "computed": r.computed,
        "not_computed": r.not_computed.iter().map(|(why, cells)| json!({ "why": why, "cells": cells })).collect::<Vec<_>>(),
        "uncomputed": r.uncomputed.iter().map(|(cell, formula, why)| json!({ "cell": cell, "formula": formula, "why": why })).collect::<Vec<_>>(),
        "logic_changed": r.logic_changed,
        "regions_gone": r.regions_gone,
        "regions_new": r.regions_new,
        "kept_base": r.kept_base,
    })
}

fn recalculated(r: &crate::engine::plans::Recalculation) -> J {
    json!({
        "done": r.done.len(),
        "kept": r.kept.iter().map(|(region, name, formula, why)| json!({ "region": region, "name": name, "formula": formula, "why": why })).collect::<Vec<_>>(),
        "from_kept": r.from_kept.len(),
        // Calculated but for some rows, which keep their values.
        "partly": r.partly.iter().map(|(region, name, rows, why)| json!({ "region": region, "name": name, "rows": rows, "why": why })).collect::<Vec<_>>(),
    })
}

/// That a store is data alone (no workbook), which the changes of tables and columns
/// need: with a workbook, the workbook says what the tables are.
fn alone(dir: &Path) -> Result<(), String> {
    match store::paths(dir).1.exists() {
        true => Err(xl_engine::said::said("has_workbook", &[], "this data has its workbook, which says what its tables and columns are: change them there (the workbook level), or let the data go on without the workbook (detach)")),
        false => Ok(()),
    }
}

/// That a table can be changed here: the store is data alone, or the table is made from
/// others (an analysis, which stands beside the workbook).
fn free(dir: &Path, table: &str) -> Result<(), String> {
    match alone(dir) {
        Err(_) if tables::is_derived(dir, table) => Ok(()),
        other => other,
    }
}

/// What follows a change of data: the calculation from the notes (`recalculate`, the
/// default), the workbook's (`run`), or `nothing`.
fn follow(dir: &Path, then: Option<&str>) -> Result<J, String> {
    Ok(match then.unwrap_or("recalculate") {
        "nothing" => J::Null,
        // Data alone: plans that hold values of the data are made anew where it changed.
        "recalculate" | "run" if alone(dir).is_ok() => json!({ "recalculate": recalculated(&tables::recalculate(dir)?) }),
        "run" => json!({ "run": run_report(&store::run(dir)?) }),
        "recalculate" => json!({ "recalculate": recalculated(&store::recalculate(dir)?) }),
        other => return Err(format!("`then` is recalculate, run or nothing, not {other:?}")),
    })
}

/// How the tables of a store are laid out on a screen: for a table the widths of its
/// columns and how many of them stay in sight at the left (`layout.json`).
/// A column of data alone that has no type yet (`Null`: it was made without one) gets
/// the type of the first value a patch puts into it: a number, a truth, a date, text.
fn typed_by_values(dir: &Path, region: &str, patch: &J) -> Result<(), String> {
    if alone(dir).is_err() {
        return Ok(());
    }
    let listed = store::tables(dir)?;
    let open: Vec<&str> = (listed.iter().filter(|t| t["name"] == region).flat_map(|t| t["columns"].as_array().into_iter().flatten())).filter(|c| c["dtype"] == "Null" && c["logic"].is_null()).filter_map(|c| c["name"].as_str()).collect();
    if open.is_empty() {
        return Ok(());
    }
    let sets = patch["set"].as_array().into_iter().flatten().filter_map(|s| Some((s["column"].as_str()?, &s["value"])));
    let rows = patch["insert"]["rows"].as_array().into_iter().flatten().flat_map(|r| r.as_object().into_iter().flatten()).map(|(k, v)| (k.as_str(), v));
    let mut first: Vec<(&str, &J)> = Vec::new();
    for (name, value) in sets.chain(rows) {
        if open.contains(&name) && !value.is_null() && !first.iter().any(|(n, _)| *n == name) {
            first.push((name, value));
        }
    }
    let digits = |t: &str, at: std::ops::Range<usize>| t.get(at).is_some_and(|d| d.bytes().all(|b| b.is_ascii_digit()));
    for (name, value) in first {
        let dtype = match value {
            J::Bool(_) => "Boolean",
            J::Number(_) => "Float64",
            J::String(t) if t.len() == 10 && digits(t, 0..4) && digits(t, 5..7) && digits(t, 8..10) && &t[4..5] == "-" && &t[7..8] == "-" => "Date",
            _ => "String",
        };
        tables::set_type(dir, region, name, dtype)?;
    }
    Ok(())
}

const LAYOUT: &str = "layout.json";

fn layout(dir: &Path) -> J {
    std::fs::read_to_string(dir.join(LAYOUT)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_else(|| json!({}))
}

/// Replace `find` by `with` in the data of a table (not in what is calculated): in text
/// wherever it stands, in numbers where the whole number is it. In one column, or in
/// all. Returns how many values changed.
/// Finds and replaces in the columns of data: in texts wherever it stands, of numbers the
/// whole number (`numbers`: what is looked for and what comes there, where the caller read
/// them; a page in German knows `1.000` for a thousand).
fn replace(dir: &Path, region: &str, (find, with): (&str, &str), numbers: (Option<f64>, Option<f64>), column: Option<&str>) -> Result<usize, String> {
    use crate::engine::data::Data;
    if find.is_empty() {
        return Err("what to look for is empty".into());
    }
    let listed = store::tables(dir)?;
    let table = listed.iter().find(|t| t["name"] == region).ok_or_else(|| format!("no table named {region:?}"))?;
    if table["kind"] == "cells" {
        return Err(format!("{region:?} is single values: they are set one by one"));
    }
    let calculated: Vec<&str> = table["columns"].as_array().into_iter().flatten().filter(|c| !c["logic"].is_null()).filter_map(|c| c["name"].as_str()).collect();
    let mut frame = store::read_region(dir, region)?;
    if let Some(c) = column.filter(|c| frame.column(c).is_none()) {
        return Err(format!("{region:?} has no column {c:?}"));
    }
    let (number, to) = (numbers.0.or_else(|| find.trim().parse::<f64>().ok()), numbers.1.or_else(|| with.trim().parse::<f64>().ok()));
    let mut changed = 0;
    for c in frame.columns.iter_mut().filter(|c| column.is_none_or(|n| n == c.name) && !calculated.contains(&c.name.as_str())) {
        match &mut c.data {
            Data::String(values) => {
                for v in values.iter_mut().filter(|v| v.as_deref().is_some_and(|t| t.contains(find))) {
                    let new = v.as_deref().unwrap_or_default().replace(find, with);
                    *v = (!new.is_empty()).then_some(new);
                    changed += 1;
                }
            }
            Data::Float64(values) => {
                if let (Some(x), Some(y)) = (number, to) {
                    values.iter_mut().filter(|v| **v == Some(x)).for_each(|v| {
                        *v = Some(y);
                        changed += 1;
                    });
                }
            }
            Data::Int64(values) => {
                if let (Some(x), Some(y)) = (number.filter(|x| x.fract() == 0.0), to.filter(|y| y.fract() == 0.0)) {
                    values.iter_mut().filter(|v| **v == Some(x as i64)).for_each(|v| {
                        *v = Some(y as i64);
                        changed += 1;
                    });
                }
            }
            _ => {}
        }
    }
    if changed > 0 {
        store::write_frame(dir, region, &frame)?;
    }
    Ok(changed)
}

fn views(dir: &Path) -> J {
    std::fs::read_to_string(dir.join(VIEWS)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_else(|| json!({}))
}

/// The cells of a region as an agent or a person reads them: name, address and value.
fn cells_of(long: &crate::engine::data::Frame) -> Result<J, String> {
    crate::tools::cells_json(long).map(J::Array)
}

/// Rows of a region, or of a view of it: `view` filters and sorts (see
/// `xl_engine::view::rows`), `offset` and `limit` page, `columns` picks. `index` gives
/// the number of each row in the region (what `patch` takes).
/// What a page of a table needs of all its rows (the table, what breaks its checks, its
/// measures, the values of the formulas of its rules), worked out once for each state of
/// its store: paging through a large table then costs the page alone (gate P6 of the
/// editor's plan). The state is the size and time of each file of the store's folder; a
/// host without times keeps nothing.
#[derive(Clone)]
struct Whole {
    frame: Arc<xl_engine::data::Frame>,
    broken: Arc<Vec<xl_engine::checks::Violation>>,
    measures: Option<J>,
    whens: Arc<Mutex<std::collections::HashMap<String, xl_engine::data::Data>>>,
}

type Stamp = Vec<(std::ffi::OsString, u64, std::time::SystemTime)>;

static WHOLE: Mutex<Vec<(PathBuf, String, Stamp, Whole)>> = Mutex::new(Vec::new());

fn stamp(dir: &Path) -> Option<Stamp> {
    // (The folders of the store's own keeping, as its undo, start with a dot: not its data.)
    fn walk(dir: &Path, at: &std::ffi::OsStr, out: &mut Stamp) -> Option<()> {
        for e in std::fs::read_dir(dir).ok()?.flatten() {
            let (m, name) = (e.metadata().ok()?, e.file_name());
            let mut here = at.to_os_string();
            here.push("/");
            here.push(&name);
            if m.is_file() {
                out.push((here, m.len(), m.modified().ok()?));
            } else if m.is_dir() && !name.to_string_lossy().starts_with('.') {
                walk(&e.path(), &here, out)?;
            }
        }
        Some(())
    }
    let mut out = Vec::new();
    walk(dir, std::ffi::OsStr::new(""), &mut out)?;
    out.sort();
    Some(out)
}

fn whole(dir: &Path, region: &str) -> Result<Whole, String> {
    let now = stamp(dir);
    if let (Some(now), Ok(kept)) = (&now, WHOLE.lock())
        && let Some((.., w)) = kept.iter().find(|(d, r, s, _)| d == dir && r == region && s == now)
    {
        return Ok(w.clone());
    }
    let frame = store::read_region(dir, region)?;
    let b = crate::engine::backend();
    let whens: Arc<Mutex<std::collections::HashMap<String, xl_engine::data::Data>>> = Arc::default();
    // What breaks a check of a column, or a relation (soft: it stays and is said); the
    // formulas of checks and rules worked out together, once.
    let files = xl_engine::store::noted_files(&*b, dir).unwrap_or_default();
    let broken = match files.iter().find(|(_, n)| n["region"] == region) {
        Some((_, note)) if !crate::engine::long::holds_cells(&frame) => {
            let formulas = xl_engine::checks::formulas_of(note);
            let asked: Vec<&str> = formulas.iter().map(String::as_str).collect();
            if let (false, Ok(values), Ok(mut m)) = (asked.is_empty(), xl_engine::tables::evaluate_all(&*b, dir, region, &asked, Some(&frame)), whens.lock()) {
                m.extend(formulas.iter().cloned().zip(values));
            }
            let when = |f: &str| match whens.lock().ok().and_then(|m| m.get(f).cloned()) {
                Some(d) => Ok(d),
                None => xl_engine::tables::evaluate(&*b, dir, region, f),
            };
            xl_engine::checks::of_rows(&*b, &files, note, &frame, &when).unwrap_or_default()
        }
        _ => Vec::new(),
    };
    let measures = match xl_engine::measures::values(&*b, dir, region) {
        Ok(m) if !m.is_empty() => Some(J::Array(m.into_iter().map(|(name, value, format)| json!({ "name": name, "value": value, "format": format })).collect())),
        _ => None,
    };
    let w = Whole { frame: Arc::new(frame), broken: Arc::new(broken), measures, whens };
    if let (Some(now), Ok(mut kept)) = (now, WHOLE.lock()) {
        kept.retain(|(d, r, ..)| !(d == dir && r == region));
        kept.push((dir.to_path_buf(), region.to_string(), now, w.clone()));
        while kept.len() > 4 {
            kept.remove(0);
        }
    }
    Ok(w)
}

pub(crate) fn rows(dir: &Path, args: &J) -> Result<J, String> {
    let whole = whole(dir, text_arg(args, "region")?)?;
    let df: &xl_engine::data::Frame = &whole.frame;
    let mut keep = view::rows(df, &args["view"])?;
    // With the view's `invalid`, only the rows that break a check.
    let broken: &[xl_engine::checks::Violation] = &whole.broken;
    if args["view"]["invalid"] == true {
        let rows: std::collections::HashSet<usize> = broken.iter().map(|v| v.row).collect();
        keep.retain(|k| rows.contains(k));
    }
    let (offset, limit) = (args["offset"].as_u64().unwrap_or(0) as usize, args["limit"].as_u64().unwrap_or(200) as usize);
    let page: Vec<usize> = keep.iter().skip(offset).take(limit).copied().collect();
    let mut part = view::taken(df, &page);
    let rows = if crate::engine::long::holds_cells(df) {
        cells_of(&part)?
    } else {
        if let Some(names) = args["columns"].as_array() {
            part = part.select(names.iter().filter_map(J::as_str)).map_err(|why| format!("{why}; the columns are {:?}", df.names()))?;
        }
        store::rows_json(&part, 0, usize::MAX)?
    };
    let mut rows = rows;
    // Struct columns opened in the grid: each field beside, as `order.kunde`.
    for name in args["expand"].as_array().into_iter().flatten().filter_map(J::as_str) {
        let Some(c) = part.column(name) else { continue };
        let values: Vec<Option<J>> = (0..part.height).map(|k| c.data.text(k).and_then(|t| serde_json::from_str::<J>(&t).ok())).collect();
        for (k, row) in rows.as_array_mut().into_iter().flatten().enumerate() {
            let Some(J::Object(fields)) = values.get(k).cloned().flatten() else { continue };
            for (field, v) in fields {
                let shown = match v {
                    J::Array(_) | J::Object(_) => J::String(v.to_string()),
                    other => other,
                };
                row[format!("{name}.{field}")] = shown;
            }
        }
    }
    let mut out = json!({ "total": keep.len(), "all": df.height, "offset": offset, "index": page, "rows": rows });
    // The measures of the table, of all its rows.
    if let Some(m) = &whole.measures {
        out["measures"] = m.clone();
    }
    // How the cells shown are marked by rules (crate::marks): `marks` by row of the table.
    if !crate::engine::long::holds_cells(df) {
        let b = crate::engine::backend();
        let region = text_arg(args, "region")?;
        if let Some((_, note)) = xl_engine::store::noted_files(&*b, dir).unwrap_or_default().into_iter().find(|(_, n)| n["region"] == region) {
            let ruled = note["row_rules"].as_array().is_some_and(|r| !r.is_empty()) || note["columns"].as_array().into_iter().flatten().any(|c| c["rules"].as_array().is_some_and(|r| !r.is_empty()));
            if ruled {
                let when = |f: &str| -> Result<xl_engine::data::Data, String> {
                    if let Some(d) = whole.whens.lock().ok().and_then(|m| m.get(f).cloned()) {
                        return Ok(d);
                    }
                    let d = xl_engine::tables::evaluate(&*b, dir, region, f)?;
                    if let Ok(mut m) = whole.whens.lock() {
                        m.insert(f.to_string(), d.clone());
                    }
                    Ok(d)
                };
                out["marks"] = xl_engine::marks::marks(df, &note, &page, &when)?;
            }
        }
    }
    if !broken.is_empty() {
        let on_page: std::collections::HashSet<usize> = page.iter().copied().collect();
        out["broken"] = J::Array(broken.iter().filter(|v| on_page.contains(&v.row)).map(xl_engine::checks::Violation::json).collect());
        out["broken_rows"] = json!(broken.iter().map(|v| v.row).collect::<std::collections::BTreeSet<_>>().len());
    }
    // Lists and structs: each value short, as a cell shows it (`3 Werte: 12, 15, 9`).
    let nested = nested_types(dir, text_arg(args, "region")?);
    if !nested.is_empty() {
        let mut short = serde_json::Map::new();
        for (name, t) in &nested {
            let Some(c) = part.column(name) else { continue };
            let values: Vec<J> = (0..part.height).map(|k| c.data.text(k).map_or(J::Null, |text| json!(t.short(&serde_json::from_str(&text).unwrap_or(J::String(text)), 60)))).collect();
            short.insert(name.clone(), J::Array(values));
        }
        out["short"] = J::Object(short);
    }
    if args["summary"] == true {
        out["summary"] = view::summary(df, &keep);
    }
    Ok(out)
}

/// The columns of a table whose values have parts (lists, arrays, structs), with their type.
fn nested_types(dir: &Path, region: &str) -> Vec<(String, xl_engine::dtype::Type)> {
    let Ok(listed) = store::tables(dir) else { return Vec::new() };
    let Some(table) = listed.iter().find(|t| t["name"] == region) else { return Vec::new() };
    table["columns"].as_array().into_iter().flatten().filter_map(|c| Some((c["name"].as_str()?.to_string(), xl_engine::dtype::Type::parse(c["polars"].as_str()?).ok()?))).filter(|(_, t)| t.nested()).collect()
}

/// One cell for the inspector of the app: its value (lists and structs as JSON), its
/// type as a tree (`xl_engine::dtype::Type::tree`) and how it is shown short.
fn cell(dir: &Path, args: &J) -> Result<J, String> {
    let region = text_arg(args, "region")?;
    let column = text_arg(args, "column")?;
    let row = args["row"].as_u64().ok_or("`row` is the row of the table, counted from 0")? as usize;
    let df = store::read_region(dir, region)?;
    let c = df.column(column).ok_or_else(|| format!("{region:?} has no column {column:?}"))?;
    if row >= df.height {
        return Err(format!("{region:?} has the rows 0 to {}", df.height.saturating_sub(1)));
    }
    let listed = store::tables(dir)?;
    let entry = listed.iter().find(|t| t["name"] == region).and_then(|t| t["columns"].as_array()?.iter().find(|x| x["name"] == column).cloned()).unwrap_or(J::Null);
    let t = xl_engine::dtype::Type::parse(entry["polars"].as_str().or(entry["dtype"].as_str()).unwrap_or(c.data.type_name())).unwrap_or(xl_engine::dtype::Type::Plain(c.data.type_name().into()));
    let text = c.data.text(row);
    let value = match (&text, t.nested()) {
        (Some(text), true) => serde_json::from_str(text).unwrap_or(J::String(text.clone())),
        _ => store::rows_json(&df.slice(row, 1).select([column])?, 0, 1)?[0][column].clone(),
    };
    Ok(json!({ "region": region, "row": row, "column": column, "type": t.tree(), "value": value, "short": t.short(&value, 60), "format": entry["format"], "logic": entry["logic"] }))
}

/// A number of a cell as its format shows it, roughly: dates, percent, fixed decimals
/// and thousands; anything else as short as it can be written.
fn shown(wb: &Workbook, i: usize) -> String {
    let c = &wb.cells;
    let n = c.num[i];
    match c.kind[i] {
        Kind::Blank => String::new(),
        Kind::Text | Kind::Error => c.text[i].as_deref().unwrap_or("").to_string(),
        Kind::Bool => (if n != 0.0 { "TRUE" } else { "FALSE" }).to_string(),
        Kind::Number => {
            let format = wb.styles.get(c.style[i] as usize).map_or("General", |s| s.num_format.as_str());
            if xl_cells::is_date_format(format) {
                let form = if n < 1.0 { xl_cells::IsoDate::Time } else if n.fract() == 0.0 { xl_cells::IsoDate::Date } else { xl_cells::IsoDate::DateTime };
                return form.format(n, wb.date1904).map_or_else(|| n.to_string(), |t| t.replace('T', " "));
            }
            let first = format.split(';').next().unwrap_or("");
            let Some(dot) = first.find(['0', '#']).map(|_| first.find('.')) else {
                return format!("{}", (n * 1e10).round() / 1e10);
            };
            let decimals = dot.map_or(0, |d| first[d + 1..].chars().take_while(|ch| matches!(ch, '0' | '#')).count());
            let percent = first.contains('%');
            let text = format!("{:.*}", decimals, if percent { n * 100.0 } else { n });
            let (whole, rest) = text.split_once('.').map_or((text.as_str(), None), |(a, b)| (a, Some(b)));
            let (sign, digits) = whole.strip_prefix('-').map_or(("", whole), |d| ("-", d));
            let grouped = if first.contains(",0") || first.contains(",#") {
                digits.as_bytes().rchunks(3).rev().map(|g| std::str::from_utf8(g).unwrap_or("")).collect::<Vec<_>>().join(",")
            } else {
                digits.to_string()
            };
            format!("{sign}{grouped}{}{}", rest.map(|r| format!(".{r}")).unwrap_or_default(), if percent { "%" } else { "" })
        }
    }
}

/// A colour of a style as CSS, where it is written as RGB.
fn css(colour: &Option<String>) -> Option<String> {
    let c = colour.as_deref()?;
    let hex = if c.len() == 8 { &c[2..] } else { c };
    (hex.len() == 6 && hex.bytes().all(|b| b.is_ascii_hexdigit())).then(|| format!("#{hex}"))
}

/// A part of a sheet as the workbook has it: the cells that hold something or have a
/// look of their own, as `[row, column, text shown, formula or null, style]`, the styles
/// they name, and the merged ranges and column widths of the part.
fn cells(dir: &Path, args: &J) -> Result<J, String> {
    let wb = workbook(dir)?;
    let name = text_arg(args, "sheet")?;
    let s = wb.sheets.iter().position(|x| x.name.eq_ignore_ascii_case(name)).ok_or_else(|| format!("no sheet named {name:?}; the sheets are {:?}", wb.sheets.iter().map(|x| x.name.as_str()).collect::<Vec<_>>()))?;
    let number = |key: &str, default: u64| args[key].as_u64().unwrap_or(default) as u32;
    let (top, left) = (number("top", 0), number("left", 0));
    let (bottom, right) = (top + number("rows", 200), left + number("cols", 60));
    let c = &wb.cells;
    let mut cells = Vec::new();
    let mut styles = serde_json::Map::new();
    for i in (0..c.len()).filter(|&i| c.sheet[i] == s as u32 && (top..bottom).contains(&c.row[i]) && (left..right).contains(&c.col[i])) {
        let style = c.style[i];
        if c.kind[i] == Kind::Blank && c.formula[i].is_none() && style == 0 {
            continue;
        }
        if let (Some(st), false) = (wb.styles.get(style as usize), styles.contains_key(&style.to_string())) {
            styles.insert(style.to_string(), json!({ "bold": st.bold, "italic": st.italic, "fill": css(&st.fill), "color": css(&st.font_color), "align": st.h_align, "format": st.num_format }));
        }
        // What it holds: a number and a truth as they are (a date is its text), for a page that
        // writes numbers in its own way.
        let format = wb.styles.get(style as usize).map_or("General", |s| s.num_format.as_str());
        let held = match c.kind[i] {
            Kind::Number if !xl_cells::is_date_format(format) => json!(c.num[i]),
            Kind::Bool => json!(c.num[i] != 0.0),
            _ => J::Null,
        };
        cells.push(json!([c.row[i], c.col[i], shown(&wb, i), c.formula[i].as_ref().map(|f| format!("={f}")), style, held]));
    }
    let sheet = &wb.sheets[s];
    let merges: Vec<_> = sheet.merges.iter().filter(|m| m.0 < bottom && m.2 >= top && m.1 < right && m.3 >= left).collect();
    let widths: Vec<J> = sheet.columns.iter().filter(|col| col.first < right && col.width.is_some()).map(|col| json!([col.first, col.last.min(right), col.width])).collect();
    Ok(json!({ "sheet": sheet.name, "top": top, "left": left, "cells": cells, "styles": styles, "merges": merges, "widths": widths }))
}

/// A table as text with commas.
fn csv(df: &crate::engine::data::Frame) -> String {
    let field = |t: &str| if t.contains([',', '"', '\n', '\r']) { format!("\"{}\"", t.replace('"', "\"\"")) } else { t.to_string() };
    let mut out = df.names().iter().map(|n| field(n)).collect::<Vec<_>>().join(",") + "\n";
    for k in 0..df.height {
        out += &df.columns.iter().map(|c| field(&c.data.text(k).unwrap_or_default())).collect::<Vec<_>>().join(",");
        out.push('\n');
    }
    out
}

/// A table as Excel in German opens a CSV file: `;` between the fields, a decimal comma,
/// dates as 31.01.2026, WAHR and FALSCH, and a mark in front that says UTF-8.
fn csv_for_excel(df: &crate::engine::data::Frame) -> String {
    use crate::engine::data::Data;
    let field = |t: &str| if t.contains([';', '"', '\n', '\r']) { format!("\"{}\"", t.replace('"', "\"\"")) } else { t.to_string() };
    let date = |t: &str| match (t.get(0..4), t.get(5..7), t.get(8..10)) {
        (Some(y), Some(m), Some(d)) => format!("{d}.{m}.{y}{}", t.get(10..).unwrap_or("").replacen('T', " ", 1)),
        _ => t.to_string(),
    };
    let mut out = String::from("\u{feff}") + &df.names().iter().map(|n| field(n)).collect::<Vec<_>>().join(";") + "\r\n";
    for k in 0..df.height {
        let row: Vec<String> = df
            .columns
            .iter()
            .map(|c| {
                let t = c.data.text(k).unwrap_or_default();
                field(&match &c.data {
                    Data::Float64(_) => t.replace('.', ","),
                    Data::Bool(v) => v[k].map_or(String::new(), |b| if b { "WAHR".into() } else { "FALSCH".into() }),
                    Data::Date(_) | Data::Datetime(_) => date(&t),
                    _ => t,
                })
            })
            .collect();
        out += &row.join(";");
        out += "\r\n";
    }
    out
}

/// The files of a store's folder in a Zip file (not the history kept for undo).
pub(crate) fn zipped(dir: &Path, top: &str) -> Result<Vec<u8>, String> {
    use std::io::Write;
    let mut zip = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
    let options = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
    let mut todo = vec![dir.to_path_buf()];
    while let Some(d) = todo.pop() {
        let mut entries: Vec<_> = std::fs::read_dir(&d).map_err(|e| e.to_string())?.flatten().collect();
        entries.sort_by_key(|e| e.file_name());
        for e in entries {
            let path = e.path();
            let name = path.strip_prefix(dir).unwrap_or(&path).to_string_lossy().replace('\\', "/");
            if name.starts_with('.') {
                continue;
            }
            if path.is_dir() {
                todo.push(path);
            } else {
                zip.start_file(format!("{top}{name}"), options).map_err(|e| e.to_string())?;
                zip.write_all(&std::fs::read(&path).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
            }
        }
    }
    Ok(zip.finish().map_err(|e| e.to_string())?.into_inner())
}

/// Where the file has values for formulas of the store, as the answer says it.
fn values_json(values: &crate::engine::excel::Values) -> J {
    json!(values.iter().map(|(t, c, why)| json!({ "table": t, "column": c, "why": why })).collect::<Vec<_>>())
}

/// Write the workbook of a store (run first, if data or logic changed; data alone: its
/// tables as a workbook of their own; beside a workbook, its analyses as a file of their
/// own), one table as an Excel file (`xlsx`, the rows of a view if one is given), as CSV
/// (`csv`; `csv_excel` as Excel in German opens it), its Parquet file with its note, or
/// the folder as a Zip file.
fn export(cfg: &Config, dir: &Path, args: &J) -> Result<J, String> {
    let stem = cfg.shown(dir).trim_end_matches(".store").rsplit(['/', '\\']).next().unwrap_or("data").to_string();
    let what = args["what"].as_str().unwrap_or("workbook");
    let region = || text_arg(args, "region");
    let bare = crate::tools::own_stem(dir);
    let default = match what {
        "workbook" => format!("{bare}.new.xlsx"),
        "xlsx" => format!("{bare}.{}.xlsx", region()?),
        "csv" | "parquet" => format!("{stem}.{}.{what}", region()?),
        "csv_excel" => format!("{stem}.{}.csv", region()?),
        "zip" => format!("{stem}.zip"),
        other => return Err(format!("`what` is workbook, xlsx, csv, csv_excel, parquet or zip, not {other:?}")),
    };
    let name = args["path"].as_str().map_or(default, str::to_string);
    let path = cfg.place(&name)?;
    let write = |data: &[u8]| std::fs::write(&path, data).map_err(|e| format!("cannot write {name}: {e}"));
    let mut out = json!({ "file": name });
    use crate::engine::excel::{self, Which};
    match what {
        // Data alone: its tables as a workbook of their own.
        "workbook" if alone(dir).is_ok() => {
            let (bytes, values) = excel::workbook(dir, Which::All)?;
            write(&bytes)?;
            out["values"] = values_json(&values);
        }
        "workbook" => {
            workbook(dir)?;
            if store::pending(dir) {
                out["run"] = change(dir, "run", || store::run(dir)).map(|r| run_report(&r))?;
            }
            write(&std::fs::read(store::paths(dir).1).map_err(|e| e.to_string())?)?;
            // The analyses beside it are not in it: they come as a file of their own.
            if store::tables(dir)?.iter().any(|t| t["derived"].is_object()) {
                let file = format!("{}.Auswertungen.xlsx", name.trim_end_matches(".xlsx"));
                let (bytes, values) = excel::workbook(dir, Which::Derived)?;
                std::fs::write(cfg.place(&file)?, bytes).map_err(|e| format!("cannot write {file}: {e}"))?;
                out["analyses"] = json!({ "file": file, "values": values_json(&values) });
            }
        }
        "xlsx" => {
            let df = store::read_region(dir, region()?)?;
            // (A stack has no file of its own: its rows are what goes in.)
            let stack = store::tables(dir)?.iter().all(|t| t["name"] != region().unwrap_or(""));
            let rows = match (args["view"].is_null(), stack) {
                (true, false) => None,
                _ => Some(view::taken(&df, &view::rows(&df, &args["view"])?)),
            };
            let (bytes, values) = excel::workbook(dir, Which::One(region()?, rows))?;
            write(&bytes)?;
            out["values"] = values_json(&values);
        }
        "zip" => write(&zipped(dir, "")?)?,
        "csv" => {
            let df = store::read_region(dir, region()?)?;
            write(csv(&view::taken(&df, &view::rows(&df, &args["view"])?)).as_bytes())?;
        }
        "csv_excel" => {
            let df = store::read_region(dir, region()?)?;
            write(csv_for_excel(&view::taken(&df, &view::rows(&df, &args["view"])?)).as_bytes())?;
        }
        _ => {
            let file = store::tables(dir)?.iter().find(|t| t["name"] == region().unwrap_or("")).and_then(|t| t["file"].as_str().map(str::to_string)).ok_or_else(|| format!("no table named {:?} (a stack has no file of its own: export its sheets, or CSV)", region().unwrap_or("")))?;
            write(&std::fs::read(dir.join(&file)).map_err(|e| format!("cannot read {file}: {e}"))?)?;
        }
    }
    if let Some(base) = &cfg.files_url {
        out["url"] = json!(format!("{base}/{}", crate::http::encode(&name)));
    }
    Ok(out)
}

/// The data of a file (or folder of files) built like the store's, in its tables (see
/// `xl_engine::refresh`): `how` replace (the default), append, or upsert by `key`. What the
/// store has become stays; only data comes from the file. `write` false: what it would do.
fn refresh(cfg: &Config, dir: &Path, args: &J, then: Option<&str>, write: bool) -> Result<J, String> {
    let file = text_arg(args, "file")?;
    let key: Vec<String> = args["key"].as_array().into_iter().flatten().filter_map(|k| k.as_str().map(str::to_string)).chain(args["key"].as_str().map(str::to_string)).collect();
    let how = crate::engine::refresh::How::of(args["how"].as_str(), &key)?;
    let found = crate::engine::refresh::read(&*crate::engine::backend(), &cfg.place(file)?)?;
    let report = crate::engine::refresh::take(&*crate::engine::backend(), dir, &found, &how, args["values"] == true, write).map_err(|why| why.replacen("not_alike(|", &format!("not_alike({file}|"), 1).replacen(": the file is not built", &format!(": {file} is not built"), 1))?;
    if write {
        let taken: Vec<String> = report.iter().filter(|t| t["after"].is_u64() || t["cells"] == true).filter_map(|t| t["name"].as_str().map(str::to_string)).collect();
        store::note_source(dir, Some(&taken), &cfg.place(file)?);
    }
    let mut out = match write {
        true => follow(dir, then.or(Some("run")))?,
        false => J::Null,
    };
    if out.is_null() {
        out = json!({});
    }
    out["tables"] = json!(report);
    out["file"] = json!(file);
    Ok(out)
}

/// The files the store's data came from that are newer now, by their name in the
/// workspace (where it has one).
fn newer(cfg: &Config, dir: &Path) -> J {
    json!(store::newer(dir)
        .into_iter()
        .map(|mut n| {
            let path = PathBuf::from(n["file"].as_str().unwrap_or_default());
            n["file"] = json!(match &cfg.workspace {
                Some(w) => path.strip_prefix(w).map_or_else(|_| cfg.shown(&path), |p| p.to_string_lossy().into_owned()),
                None => cfg.shown(&path),
            });
            n
        })
        .collect::<Vec<_>>())
}

/// Whether rows added to tables of the workbook could change how it is built: something
/// beside a table in its rows (rows that come in are whole rows, and tear apart what runs
/// beside it). Then a preview tries it in a copy, as far as `run`.
fn may_tear(dir: &Path, tables: &J) -> Result<bool, String> {
    let grown: Vec<&str> = tables.as_array().into_iter().flatten().filter(|t| t["after"].as_u64() > t["before"].as_u64()).filter_map(|t| t["name"].as_str()).collect();
    if grown.is_empty() {
        return Ok(false);
    }
    let (model, wb) = (store::read_model(dir)?, workbook(dir)?);
    for r in model["regions"].as_array().into_iter().flatten().filter(|r| r["name"].as_str().is_some_and(|n| grown.contains(&n))) {
        let Some(area) = crate::engine::regions::area_of(&wb, r["sheet"].as_str().unwrap_or_default(), r["ref"].as_str().unwrap_or_default()) else { return Ok(true) };
        let c = &wb.cells;
        let beside = (0..c.len()).any(|i| c.sheet[i] == area.sheet && c.row[i] >= area.first_row && c.row[i] <= area.last_row && (c.col[i] < area.first_col || c.col[i] > area.last_col) && c.kind[i] != Kind::Blank);
        if beside {
            return Ok(true);
        }
    }
    Ok(false)
}

/// Something done with the store that `args` names, through the one door of the engine
/// (`store::guarded`): a call that reads waits only for one that changes; one that
/// changes the store is refused if `seen` (the `version` the caller last read) is not the
/// store's, and what it changes is signed with `by`, or with `who` if the caller does
/// not say who it is.
pub(crate) fn held<T>(cfg: &Config, args: &J, who: &str, access: store::Access, f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    let by = args["by"].as_str().unwrap_or(who);
    let Some(dir) = args["store"].as_str().and_then(|s| cfg.place(s).ok()) else { return f() };
    store::guarded(&dir, access, by, args["seen"].as_u64(), f)
}

/// One call of the interface.
pub(crate) fn call(cfg: &Config, op: &str, args: &J) -> Result<J, String> {
    let access = match class(op) {
        Class::Read => store::Access::Read,
        _ => store::Access::Alone,
    };
    // How a table lies on a screen is no change anyone else's view depends on.
    let args = &match class(op) {
        Class::Layout | Class::Read | Class::Other => { let mut a = args.clone(); a.as_object_mut().map(|o| o.remove("seen")); a }
        _ => args.clone(),
    };
    // Parquet files another program put into a folder of data are its tables: taken in as
    // a change of their own before the folder is read.
    if op == "tables" {
        if let Ok(dir) = text_arg(args, "store").and_then(|s| cfg.place(s)) {
            if alone(&dir).is_ok() && !tables::foreign(&dir).is_empty() {
                held(cfg, args, &store::user(), store::Access::Alone, || change(&dir, "files from outside", || tables::adopt(&dir)))?;
            }
        }
    }
    // Where a store is: the version of now, read without waiting (its file is replaced
    // whole).
    if op == "state" {
        return act(cfg, op, args);
    }
    // A reading while another call changes the store reads the last whole state instead of
    // waiting for the change (which may take long: a large workbook calculating).
    // (Only what reads the data alone: the state kept knows neither the history nor the files
    // beside the store, and is reached by a path no caller may name.)
    if matches!(op, "tables" | "rows" | "cell" | "profile" | "cells" | "sheets") {
        if let Some(dir) = args["store"].as_str().and_then(|s| cfg.place(s).ok()) {
            if store::held_alone(&dir) {
                if let Some((state, version)) = store::underway(&dir) {
                    let mut at = args.clone();
                    at["store"] = json!(state.to_string_lossy());
                    let mut out = act(&cfg.on_paths(), op, &at)?;
                    if out.get("version").is_some() {
                        out["version"] = json!(version);
                    }
                    if op == "tables" {
                        history(cfg, &dir, &mut out);
                    }
                    return Ok(out);
                }
            }
        }
    }
    held(cfg, args, &store::user(), access, || act(cfg, op, args))
}

/// What `tables` says of the store beside its data: where it lies, and its history.
fn history(cfg: &Config, dir: &Path, out: &mut J) {
    // Where the store lies (its tables are files there, for other programs too).
    out["folder"] = json!(cfg.shown(dir));
    out["steps"] = store::steps(dir).iter().map(|(at, by)| json!({ "at": at, "by": by })).collect();
    out["undo"] = json!(store::undoable(dir));
    out["redo"] = json!(store::redoable(dir));
    // What the history takes, whether each step is a whole copy, the versions kept.
    out["kept"] = json!(store::kept_bytes(dir));
    out["copies"] = json!(store::copies(dir));
    out["versions"] = json!(store::versions(dir));
    out["journal"] = json!(store::journal_of(dir, 30));
    // Files the data came from that are newer now.
    out["newer"] = json!(newer(cfg, dir));
}

fn act(cfg: &Config, op: &str, args: &J) -> Result<J, String> {
    let dir = || text_arg(args, "store").and_then(|s| cfg.place(s));
    let then = || args["then"].as_str();
    match op {
        // The workspace: its Excel files, and what there is of stores and plain data.
        "workspace" => {
            // A server that works on paths of its machine has no workspace to list.
            let Some(w) = cfg.workspace.as_ref() else { return Ok(json!({ "files": [], "stores": [], "files_url": null })) };
            let files: Vec<J> = cfg.workbooks()?.iter().map(|(name, has)| json!({ "name": name, "store": has.then(|| format!("{name}.store")) })).collect();
            let mut data: Vec<J> = Vec::new();
            for e in std::fs::read_dir(w).map_err(|e| format!("cannot read the workspace: {e}"))?.flatten().filter(|e| e.path().is_dir()) {
                let (name, path) = (e.file_name().to_string_lossy().into_owned(), e.path());
                if crate::is_store(&path) {
                    data.push(json!({ "name": name, "workbook": store::paths(&path).1.exists() }));
                }
            }
            data.sort_by_key(|d| d["name"].as_str().map(str::to_lowercase));
            Ok(json!({ "files": files, "stores": data, "files_url": cfg.files_url }))
        }
        // A Parquet file: a folder of data that holds a copy of it, taken as a table.
        "open" if text_arg(args, "file")?.to_ascii_lowercase().ends_with(".parquet") => {
            let file = text_arg(args, "file")?;
            let (from, dir) = (cfg.place(file)?, cfg.place(&format!("{file}.store"))?);
            let by = args["by"].as_str().map_or_else(store::user, str::to_string);
            let taken = store::opened(&dir, &by, &format!("open {file}"), |d| {
                // (By its name alone: a path joined whole would be the file itself, and a copy
                // onto itself empties it.)
                let name = from.file_name().ok_or_else(|| format!("{file} names no file"))?;
                let to = d.join(name);
                if to == from {
                    return Err(format!("{file} lies in its own store"));
                }
                std::fs::copy(&from, &to).map_err(|e| format!("cannot read {file}: {e}"))?;
                tables::adopt(d)
            })?;
            store::note_source(&dir, None, &from);
            Ok(json!({ "store": format!("{file}.store"), "text": format!("table {}", taken.join(", ")) }))
        }
        // A CSV file: a folder of data with its table, the columns typed as their values read.
        "open" if [".csv", ".tsv"].iter().any(|x| text_arg(args, "file").is_ok_and(|f| f.to_ascii_lowercase().ends_with(x))) => {
            let file = text_arg(args, "file")?;
            let (from, dir) = (cfg.place(file)?, cfg.place(&format!("{file}.store"))?);
            let bytes = std::fs::read(&from).map_err(|e| format!("cannot read {file}: {e}"))?;
            // (UTF-8, else Windows-1252, as Excel writes »CSV« here.)
            let text = crate::engine::refresh::text_of(&bytes);
            let frame = xl_engine::tables::from_csv(&text).map_err(|why| format!("{file}: {why}"))?;
            // The name of the file as a name formulas can write.
            let stem = file.rsplit_once('.').map_or(file, |x| x.0);
            let mut name: String = stem.chars().map(|c| if c.is_alphanumeric() || c == '_' { c } else { '_' }).collect();
            if name.is_empty() || name.starts_with(|c: char| c.is_ascii_digit()) {
                name.insert(0, 'T');
            }
            let by = args["by"].as_str().map_or_else(store::user, str::to_string);
            store::opened(&dir, &by, &format!("open {file}"), |d| tables::new_table(d, &name, &frame))?;
            store::note_source(&dir, None, &from);
            Ok(json!({ "store": format!("{file}.store"), "text": format!("table {name}: {} rows, {} columns", frame.height, frame.columns.len()) }))
        }
        "open" => {
            let by = args["by"].as_str().map_or_else(store::user, str::to_string);
            let text = crate::tools::call(cfg, "open_workbook", &json!({ "path": text_arg(args, "file")?, "by": by }))?;
            let file = text_arg(args, "file")?;
            store::note_source(&cfg.place(&format!("{file}.store"))?, None, &cfg.place(file)?);
            Ok(json!({ "store": format!("{file}.store"), "text": text }))
        }
        "tables" => {
            let dir = dir()?;
            let model = store::read_model(&dir).ok();
            let mut out = json!({
                "tables": store::tables(&dir)?,
                "stacks": model.as_ref().map_or(json!([]), |m| m["stacks"].clone()),
                "workbook": store::paths(&dir).1.exists(),
                "pending": store::pending(&dir),
                "version": store::version(&dir),
                // What the first run said of the workbook against Excel (see store::ARRIVAL).
                "arrival": std::fs::read_to_string(dir.join(store::ARRIVAL)).ok().and_then(|t| serde_json::from_str::<J>(&t).ok()),
                // Files another program wrote.
                "outside": store::outside(&dir),
                "views": views(&dir),
                "layout": layout(&dir),
            });
            history(cfg, &dir, &mut out);
            Ok(out)
        }
        "rows" => rows(&dir()?, args),
        // What a column holds in the rows of a view, to show beside it.
        "cell" => cell(&dir()?, args),
        // A Polars expression as the Excel formula that says the same (or why there is none).
        "as_excel" => xl_engine::pl_excel::formula(text_arg(args, "expr")?, args["region"].as_str().unwrap_or("Tabelle")).map(|f| json!({ "formula": f })),
        "profile" => {
            let df = store::read_region(&dir()?, text_arg(args, "region")?)?;
            view::profile(&df, &view::rows(&df, &args["view"])?, text_arg(args, "column")?, args["most"].as_u64().map_or(8, |n| n as usize), args["search"].as_str())
        }
        // What a formula would give, without taking it: the values of the rows asked for.
        "preview" => {
            let (dir, region, name, logic) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?, text_arg(args, "logic")?);
            if alone(&dir).is_err() {
                // (With its workbook, working it out is the workbook's: only whether it reads.)
                workbook(&dir)?;
                return store::check_logic(&dir, region, name, logic).map(|_| json!({ "values": null }));
            }
            let asked: Vec<usize> = args["rows"].as_array().into_iter().flatten().filter_map(|r| r.as_u64().map(|r| r as usize)).collect();
            store::tried(&dir, |copy| {
                tables::set_formula(copy, region, name, Some(logic))?;
                let df = store::read_region(copy, region)?;
                if crate::engine::long::holds_cells(&df) {
                    let value = cells_of(&df)?.as_array().into_iter().flatten().find(|c| c["name"] == name).map_or(J::Null, |c| c["value"].clone());
                    return Ok(json!({ "values": [value] }));
                }
                let part = view::taken(&df.select([name])?, &asked.iter().copied().filter(|&r| r < df.height).collect::<Vec<_>>());
                let values: Vec<J> = store::rows_json(&part, 0, usize::MAX)?.as_array().into_iter().flatten().map(|r| r[name].clone()).collect();
                Ok(json!({ "values": values }))
            })
        }
        // One of the last changes (`back` 1 is the last): what it changed in which table,
        // and the rows of one table as they were after it, with the cells it changed.
        // What a page asks again and again to see whether someone else changed the store.
        "state" => {
            let dir = dir()?;
            // (What was done last, by whom and when: the journal's last line.)
            let last = store::journal_of(&dir, 1).into_iter().next().unwrap_or(J::Null);
            let what = match last["kind"].as_str() {
                Some("undo") => last["what"].as_str().map(|w| format!("undo of {w}")),
                Some("redo") => last["what"].as_str().map(|w| format!("redo of {w}")),
                _ => last["what"].as_str().map(str::to_string),
            };
            Ok(json!({ "version": store::version(&dir), "what": what, "by": last["by"], "at": last["at"], "kind": last["kind"], "here": here(&dir, args["by"].as_str()), "newer": newer(cfg, &dir), "outside": store::outside(&dir) }))
        }
        "step" => {
            let (dir, back) = (dir()?, args["back"].as_u64().unwrap_or(1) as usize);
            let was = store::before(&dir, back).ok_or("so many changes are not kept")?;
            let now = if back == 1 { dir.clone() } else { store::before(&dir, back - 1).ok_or("so many changes are not kept")? };
            let names = |d: &Path| -> Vec<String> { store::tables(d).unwrap_or_default().iter().filter_map(|t| t["name"].as_str().map(str::to_string)).collect() };
            let (before, after) = (names(&was), names(&now));
            let mut tables = Vec::new();
            for name in after.iter().chain(before.iter().filter(|n| !after.contains(n))) {
                let (old, new) = (before.contains(name).then(|| store::read_region(&was, name)).transpose()?, after.contains(name).then(|| store::read_region(&now, name)).transpose()?);
                let mut t = match (&old, &new) {
                    (Some(old), Some(new)) => view::differs(old, new, 2000),
                    _ => json!({}),
                };
                t["name"] = json!(name);
                t["new"] = json!(old.is_none());
                t["gone"] = json!(new.is_none());
                tables.push(t);
            }
            let changed = |t: &J| t["new"] == true || t["gone"] == true || t["count"].as_u64().is_none_or(|n| n > 0) || [&t["added"], &t["removed"]].iter().any(|l| l.as_array().is_some_and(|l| !l.is_empty()));
            // The table asked for, else the first one the change touched.
            let shown = args["region"].as_str().filter(|r| after.iter().any(|n| n == r)).map(str::to_string).or_else(|| tables.iter().find(|t| changed(t) && t["gone"] != true).or(tables.first()).and_then(|t| t["name"].as_str().map(str::to_string)));
            let mut out = json!({ "tables": tables.iter().filter(|t| changed(t)).collect::<Vec<_>>(), "region": shown });
            if let Some(region) = shown.filter(|r| after.contains(r)) {
                out["rows"] = rows(&now, &json!({ "region": region, "limit": args["limit"].as_u64().unwrap_or(300) }))?;
                let listed = store::tables(&now)?;
                let table = listed.iter().find(|t| t["name"] == region.as_str());
                out["columns"] = table.map_or(J::Null, |t| t["columns"].clone());
                out["kind"] = table.map_or(J::Null, |t| t["kind"].clone());
            }
            Ok(out)
        }
        "patch" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            change(&dir, &format!("rows of {region}"), || {
                typed_by_values(&dir, region, &args["patch"])?;
                let rows = store::patch(&dir, region, &args["patch"])?;
                let then = follow(&dir, then())?;
                Ok(json!({ "rows": rows, "then": then, "pending": store::pending(&dir) }))
            })
        }
        // Rows that are the same as one above them go (Excel's »Duplikate entfernen»): the
        // first of each stays.
        "dedupe" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            change(&dir, &format!("rows of {region}"), || {
                let rows = store::rows_json(&store::read_region(&dir, region)?, 0, usize::MAX)?;
                let mut seen = std::collections::HashSet::new();
                let gone: Vec<usize> = rows.as_array().into_iter().flatten().enumerate().filter(|(_, r)| !seen.insert(r.to_string())).map(|(k, _)| k).collect();
                if gone.is_empty() {
                    return Ok(json!({ "removed": 0, "rows": seen.len() }));
                }
                let left = store::patch(&dir, region, &json!({ "delete": gone }))?;
                let then = follow(&dir, then())?;
                Ok(json!({ "removed": gone.len(), "rows": left, "then": then, "pending": store::pending(&dir) }))
            })
        }
        "recalculate" | "run" => {
            let dir = dir()?;
            change(&dir, op, || follow(&dir, Some(op)))
        }
        "set_logic" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            if free(&dir, region).is_ok() {
                // Data alone, or an analysis: the formula is written with names and translated for the data.
                return change(&dir, &format!("formula of {region}[{name}]"), || Ok(json!({ "recalculate": recalculated(&tables::set_formula(&dir, region, name, args["logic"].as_str())?) })));
            }
            workbook(&dir)?;
            change(&dir, &format!("logic of {region}[{name}]"), || {
                if let Some(logic) = args["logic"].as_str() {
                    store::check_logic(&dir, region, name, logic)?;
                }
                store::set_model_logic(&dir, region, name, args["logic"].as_str())?;
                Ok(json!({ "run": run_report(&store::run(&dir)?) }))
            })
        }
        "rename" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            workbook(&dir)?;
            let done = change(&dir, &format!("name of {region}"), || Ok(json!({ "run": run_report(&store::rename_region(&dir, region, name)?) })))?;
            // The views of the region are its views still.
            let mut all = views(&dir);
            for v in all.as_object_mut().into_iter().flat_map(|o| o.values_mut()).filter(|v| v["region"] == region) {
                v["region"] = json!(name);
            }
            let _ = store::put(&dir.join(VIEWS), serde_json::to_string_pretty(&all).unwrap_or_default());
            Ok(done)
        }
        // A table where the person says it is (Excel's »Tabelle erstellen«).
        "define_table" => {
            let (dir, sheet, range, name) = (dir()?, text_arg(args, "sheet")?, text_arg(args, "range")?, text_arg(args, "name")?);
            let header = args["header"].as_bool().unwrap_or(true);
            change(&dir, &format!("table {name}"), || {
                let regions = store::define_table(&dir, sheet, range, header, name)?;
                Ok(json!({ "table": name, "regions": regions.iter().map(|(n, rows)| json!({ "name": n, "rows": rows })).collect::<Vec<_>>() }))
            })
        }
        "add_sheet" => {
            let (dir, like, name) = (dir()?, text_arg(args, "like")?, text_arg(args, "name")?);
            change(&dir, &format!("sheet {name}"), || {
                let regions = store::add_sheet(&dir, like, name)?;
                Ok(json!({ "regions": regions, "run": run_report(&store::run(&dir)?) }))
            })
        }
        // Data alone: tables and columns are made, named anew and taken away.
        "new_table" => {
            let (dir, name) = (dir()?, text_arg(args, "name")?);
            std::fs::create_dir_all(&dir).map_err(|e| format!("cannot make {}: {e}", cfg.shown(&dir)))?;
            alone(&dir)?;
            // From cells copied out of a spreadsheet: the table they are.
            if let Some(text) = args["text"].as_str() {
                let frame = xl_engine::tables::from_pasted(text)?;
                return change(&dir, &format!("table {name}"), || tables::new_table(&dir, name, &frame).map(|_| json!({ "table": name, "rows": frame.height, "columns": frame.columns.len() })));
            }
            let columns = args["columns"].as_array().filter(|c| !c.is_empty()).ok_or("a table needs `columns`: a name and a type for each")?;
            let named: Vec<(String, String)> = columns.iter().map(|c| Ok((text_arg(c, "name")?.to_string(), c["dtype"].as_str().unwrap_or("String").to_string()))).collect::<Result<_, String>>()?;
            change(&dir, &format!("table {name}"), || tables::new_table_of(&dir, name, &named).map(|_| json!({ "table": name })))
        }
        "add_column" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            free(&dir, region)?;
            change(&dir, &format!("column {region}[{name}]"), || {
                let made = match args["logic"].as_str() {
                    Some(logic) => json!({ "recalculate": recalculated(&tables::set_formula(&dir, region, name, Some(logic))?) }),
                    None => tables::add_column(&dir, region, name, args["dtype"].as_str().unwrap_or("Float64")).map(|_| json!({}))?,
                };
                // Where it is to stand (else it is the last).
                if let Some(at) = args["at"].as_u64() {
                    tables::move_column(&dir, region, name, at as usize)?;
                }
                Ok(made)
            })
        }
        "move_column" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            free(&dir, region)?;
            let at = args["at"].as_u64().ok_or("move_column needs `at`: the number of the column it is to be, from 0")?;
            change(&dir, &format!("place of {region}[{name}]"), || tables::move_column(&dir, region, name, at as usize).map(|_| json!({})))
        }
        "rename_table" => {
            let (dir, region, to) = (dir()?, text_arg(args, "region")?, text_arg(args, "to")?);
            free(&dir, region)?;
            let done = change(&dir, &format!("name of {region}"), || Ok(json!({ "recalculate": recalculated(&tables::rename_table(&dir, region, to)?) })))?;
            // Its views and the way it lies on the screen are the table's still.
            let mut all = views(&dir);
            for v in all.as_object_mut().into_iter().flat_map(|o| o.values_mut()).filter(|v| v["region"] == region) {
                v["region"] = json!(to);
            }
            let _ = store::put(&dir.join(VIEWS), serde_json::to_string_pretty(&all).unwrap_or_default());
            let mut lay = layout(&dir);
            if let Some(was) = lay.as_object_mut().and_then(|o| o.remove(region)) {
                lay[to] = was;
                let _ = store::put(&dir.join(LAYOUT), serde_json::to_string_pretty(&lay).unwrap_or_default());
            }
            Ok(done)
        }
        // A table made from others (rows filtered, joined, grouped), or made another way.
        // What the steps of a table made from others give up to one of them (`upto`; all
        // where it is not given), on a copy: its first rows, and of each step the number of
        // rows and the columns after it (or why it fails).
        "query_preview" => {
            let (dir, name) = (dir()?, text_arg(args, "name")?);
            let steps = xl_engine::query::steps_of(&args["spec"]);
            let upto = args["upto"].as_u64().map_or(steps.len(), |n| n as usize).min(steps.len());
            // On the first rows of its source (as Power Query previews the top 1 000 rows):
            // `sample` (0: all of them).
            let sample = args["sample"].as_u64().map_or(1000, |n| n as usize);
            store::tried(&dir, |copy| {
                let mut sampled = J::Null;
                if let (Some(source), true) = (steps.first().and_then(|x| x["table"].as_str()), sample > 0) {
                    let b = crate::engine::backend();
                    if let Some((path, note)) = store::noted_files(&*b, copy)?.into_iter().find(|(_, n)| n["region"] == source) {
                        let frame = b.read_parquet(&path)?;
                        if frame.height > sample {
                            b.write_parquet(&path, &frame.slice(0, sample), Some(&note.to_string()))?;
                            sampled = json!(sample);
                        }
                    }
                }
                let mut each = Vec::new();
                let mut rows = J::Null;
                for k in 1..=upto {
                    let mut spec = xl_engine::query::normalized(&args["spec"]);
                    spec["steps"] = J::Array(steps[..k].to_vec());
                    match tables::derive(copy, name, &spec) {
                        Ok(_) => {
                            let df = store::read_region(copy, name)?;
                            each.push(json!({ "rows": df.height, "columns": df.columns.iter().map(|c| json!({ "name": c.name, "dtype": c.data.type_name() })).collect::<Vec<_>>() }));
                            if k == upto {
                                rows = store::rows_json(&df, 0, args["limit"].as_u64().unwrap_or(20) as usize)?;
                            }
                        }
                        Err(why) => {
                            each.push(json!({ "error": why }));
                            break;
                        }
                    }
                }
                Ok(json!({ "steps": each, "rows": rows, "sample": sampled }))
            })
        }
        "derive" => {
            let (dir, name) = (dir()?, text_arg(args, "name")?);
            change(&dir, &format!("table {name}"), || Ok(json!({ "table": name, "recalculate": recalculated(&tables::derive(&dir, name, &args["spec"])?) })))
        }
        // What formulas are written with, for an editor that proposes it.
        "words" => Ok(json!({ "excel": xl_engine::tables::FUNCTIONS, "polars": crate::engine::backend().words(), "german": xl_engine::tables::GERMAN.iter().map(|(en, de)| json!([en, de])).collect::<Vec<_>>() })),
        // A small workbook to try the app on (the first start): put into the workspace.
        "sample" => {
            let name = "Beispiel.xlsx";
            let path = cfg.place(name)?;
            if !path.exists() {
                std::fs::write(&path, include_bytes!("../../../docs/demo/sales-plan.xlsx")).map_err(|e| format!("cannot write {name}: {e}"))?;
            }
            Ok(json!({ "file": name }))
        }
        // The ids of refusals, with their arguments: what the app has a text of its own for.
        "codes" => Ok(json!({ "codes": xl_engine::said::IDS.iter().map(|(id, args)| json!({ "id": id, "args": args })).collect::<Vec<_>>() })),
        "set_format" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            free(&dir, region)?;
            change(&dir, &format!("format of {region}[{name}]"), || tables::set_format(&dir, region, name, args["format"].as_str()).map(|_| json!({})))
        }
        // What a column or a table says beside its data (its description, alignment,
        // checks, rules): `set` holds the keys to change, `null` takes one away.
        // Keys and relations between tables (xl_engine::relations).
        "set_key" | "set_relation" | "drop_relation" | "lookup_column" | "set_measure" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            let mut a = args.clone();
            a["table"] = json!(region);
            change(&dir, &format!("{op} of {region}"), || Ok(json!({ "recalculate": recalculated(&xl_engine::tables::call(&*crate::engine::backend(), &dir, op, &a)?) })))
        }
        // The database as a whole, for its map: each table with its kind, rows, key,
        // relations, the tables it is made from, its measures and how many rows break a
        // check.
        "database" => {
            let dir = dir()?;
            let b = crate::engine::backend();
            let files = xl_engine::store::noted_files(&*b, &dir)?;
            let tables: Vec<J> = files
                .iter()
                .map(|(path, note)| {
                    let name = note["region"].as_str().unwrap_or_default();
                    let rows = b.read_parquet(path).map_or(0, |f| f.height);
                    let kind = match (note["derived"].is_object(), note["kind"].as_str()) {
                        (true, _) if xl_engine::query::steps_of(&note["derived"]).iter().any(|s| s["op"] == "group") => "pivot",
                        (true, _) => "query",
                        (false, Some("cells")) => "cells",
                        _ => "table",
                    };
                    let sources = if note["derived"].is_object() { xl_engine::query::sources(&xl_engine::query::steps_of(&note["derived"])) } else { Vec::new() };
                    let broken = xl_engine::checks::of_table(&*b, &dir, name).map_or(0, |v| v.iter().map(|x| x.row).collect::<std::collections::BTreeSet<_>>().len());
                    json!({ "name": name, "kind": kind, "rows": rows, "key": note["key"], "relations": note["relations"], "sources": sources,
                            "measures": note["measures"].as_array().into_iter().flatten().filter_map(|m| m["name"].as_str()).collect::<Vec<_>>(), "broken": broken })
                })
                .collect();
            Ok(json!({ "tables": tables }))
        }
        "relations_proposed" => Ok(json!({ "proposed": xl_engine::relations::proposed(&*crate::engine::backend(), &dir()?, text_arg(args, "region")?)? })),
        // A table built anew from itself (see `xl_engine::tables::reshape`): `spec` says how.
        "reshape" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            // `dry`: what it gives, on a copy: the columns with their types, the number of
            // rows before and after, the first rows.
            if args["dry"] == true {
                let before = store::read_region(&dir, region)?.height;
                return store::tried(&dir, |copy| {
                    tables::reshape(copy, region, &args["spec"])?;
                    let df = store::read_region(copy, region)?;
                    let listed = store::tables(copy)?;
                    let columns = listed.iter().find(|t| t["name"] == region).map_or(J::Null, |t| t["columns"].clone());
                    Ok(json!({ "rows_before": before, "rows": df.height, "columns": columns, "first": store::rows_json(&df, 0, 5)? }))
                });
            }
            free(&dir, region)?;
            change(&dir, &format!("{region} built anew"), || Ok(json!({ "recalculate": recalculated(&tables::reshape(&dir, region, &args["spec"])?) })))
        }
        "set_column" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            change(&dir, &format!("properties of {region}[{name}]"), || tables::set_column_props(&dir, region, name, &args["set"]).map(|_| json!({})))
        }
        "set_table" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            change(&dir, &format!("properties of {region}"), || tables::set_table_props(&dir, region, &args["set"]).map(|_| json!({})))
        }
        "set_type" => {
            let (dir, region, name, dtype) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?, text_arg(args, "dtype")?);
            // `dry`: only what would be refused (how many values are none of the type, the
            // first ten); `force`: those become empty, then the type is changed.
            if args["dry"] == true {
                let (count, first) = tables::misfits(&dir, region, name, dtype)?;
                return Ok(json!({ "misfits": count, "first": first.iter().map(|(row, value)| json!({ "row": row, "value": value })).collect::<Vec<_>>() }));
            }
            free(&dir, region)?;
            let force = args["force"] == true;
            change(&dir, &format!("type of {region}[{name}]"), || Ok(json!({ "recalculate": recalculated(&if force { tables::set_type_emptying(&dir, region, name, dtype)? } else { tables::set_type(&dir, region, name, dtype)? }) })))
        }
        "rename_column" => {
            let (dir, region, name, to) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?, text_arg(args, "to")?);
            free(&dir, region)?;
            change(&dir, &format!("name of {region}[{name}]"), || Ok(json!({ "recalculate": recalculated(&tables::rename_column(&dir, region, name, to)?) })))
        }
        "drop_column" => {
            let (dir, region, name) = (dir()?, text_arg(args, "region")?, text_arg(args, "name")?);
            free(&dir, region)?;
            change(&dir, &format!("column {region}[{name}]"), || tables::drop_column(&dir, region, name).map(|_| json!({})))
        }
        "drop_table" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            free(&dir, region)?;
            change(&dir, &format!("table {region}"), || tables::drop_table(&dir, region).map(|_| json!({})))
        }
        // The data goes on without its workbook.
        "detach" => {
            let dir = dir()?;
            workbook(&dir)?;
            change(&dir, "the workbook", || Ok(json!({ "recalculate": recalculated(&tables::detach(&dir)?) })))
        }
        // What letting the workbook go would do, without doing it: which formulas go on
        // (`done`) and which would keep their values (`kept`, with why).
        // The data of a file built alike, in place of the data here; and what that would do.
        "refresh" => {
            let (dir, file) = (dir()?, text_arg(args, "file")?);
            change(&dir, &format!("data from {file}"), || refresh(cfg, &dir, args, then(), true))
        }
        // What taking a file in would do: with a workbook tried in a copy, as far as `run`
        // (which refuses what would not keep the workbook's build: a table grown into a
        // row of totals below it); without one, worked out without writing.
        "refresh_preview" => {
            let dir = dir()?;
            let plain = refresh(cfg, &dir, args, Some("nothing"), false)?;
            match alone(&dir).is_err() && may_tear(&dir, &plain["tables"])? {
                false => Ok(plain),
                true => store::tried(&dir, |copy| refresh(cfg, copy, args, Some("run"), true)),
            }
        }
        "detach_preview" => {
            let dir = dir()?;
            workbook(&dir)?;
            store::tried(&dir, |copy| Ok(recalculated(&tables::detach(copy)?)))
        }
        "undo" => {
            // The views are not part of what is taken back.
            let (dir, kept) = (dir()?, std::fs::read(dir()?.join(VIEWS)).ok());
            // (`steps`: so many of the last changes at once.)
            let mut undone = store::undo(&dir)?;
            for _ in 1..args["steps"].as_u64().unwrap_or(1) {
                match store::undo(&dir)? {
                    None => break,
                    more => undone = more,
                }
            }
            if let Some(views) = kept.filter(|_| undone.is_some()) {
                let _ = store::put(&dir.join(VIEWS), views);
            }
            Ok(json!({ "undone": undone }))
        }
        "redo" => {
            let (dir, kept) = (dir()?, std::fs::read(dir()?.join(VIEWS)).ok());
            let mut redone = store::redo(&dir)?;
            for _ in 1..args["steps"].as_u64().unwrap_or(1) {
                match store::redo(&dir)? {
                    None => break,
                    more => redone = more,
                }
            }
            if let Some(views) = kept.filter(|_| redone.is_some()) {
                let _ = store::put(&dir.join(VIEWS), views);
            }
            Ok(json!({ "redone": redone }))
        }
        // The calls there are, and what each does with its store (`read`, `change`, …).
        "ops" => Ok(json!({ "ops": OPS.iter().map(|o| json!({ "op": o.0, "class": format!("{:?}", o.1).to_lowercase() })).collect::<Vec<_>>() })),
        // Files another program wrote into the store: kept (a step of the history) or
        // taken back (`keep` false).
        "outside" => {
            let dir = dir()?;
            match args["keep"].as_bool().unwrap_or(true) {
                true => crate::engine::store::keep_outside(&*crate::engine::backend(), &dir)?,
                false => store::discard_outside(&dir)?,
            }
            Ok(json!({ "outside": store::outside(&dir) }))
        }
        // What was done to the store, the last first: change, undo, redo, restore, outside.
        "journal" => Ok(json!({ "journal": store::journal_of(&dir()?, args["most"].as_u64().unwrap_or(200) as usize) })),
        // Versions kept under a name, to come back to.
        "versions" => Ok(json!({ "versions": store::versions(&dir()?) })),
        "mark" => {
            let (dir, name) = (dir()?, text_arg(args, "name")?);
            store::mark(&dir, name, args["by"].as_str().unwrap_or(""))?;
            Ok(json!({ "versions": store::versions(&dir) }))
        }
        "restore" => {
            let (dir, name) = (dir()?, text_arg(args, "name")?);
            // (The views are the person's: not part of what comes back.)
            let kept = std::fs::read(dir.join(VIEWS)).ok();
            let done = change(&dir, &format!("version {name}"), || store::restore(&dir, name).map(|_| json!({ "restored": name })))?;
            if let Some(views) = kept {
                let _ = store::put(&dir.join(VIEWS), views);
            }
            Ok(done)
        }
        "verify" => Ok(json!({ "text": crate::tools::call(cfg, "verify", args)? })),
        "sheets" => {
            let dir = dir()?;
            let wb = workbook(&dir)?;
            let model = store::read_model(&dir)?;
            let sheets: Vec<J> = (wb.sheets.iter().enumerate())
                .map(|(i, s)| {
                    let area = crate::engine::frame::used_area(&wb, i as u32);
                    let regions: Vec<J> = model["regions"].as_array().into_iter().flatten().filter(|r| r["sheet"] == s.name.as_str()).map(|r| json!({ "name": r["name"], "kind": r["kind"], "ref": r["ref"] })).collect();
                    json!({ "name": s.name, "rows": area.map_or(0, |a| a.last_row + 1), "cols": area.map_or(0, |a| a.last_col + 1), "regions": regions })
                })
                .collect();
            Ok(json!({ "sheets": sheets }))
        }
        "cells" => cells(&dir()?, args),
        "set_cells" => {
            let (dir, sheet) = (dir()?, text_arg(args, "sheet")?);
            let typed: Vec<(String, String, J)> = args["cells"].as_array().into_iter().flatten().map(|c| text_arg(c, "cell").map(|at| (sheet.to_string(), at.to_string(), c["value"].clone()))).collect::<Result<_, _>>()?;
            workbook(&dir)?;
            change(&dir, &format!("cells of {sheet}"), || Ok(json!({ "run": run_report(&store::set_cells(&dir, &typed)?) })))
        }
        // How a table lies on the screen: the widths of columns, the columns that stay in sight.
        "layout" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            let mut all = layout(&dir);
            for key in ["widths", "frozen", "open"] {
                if !args[key].is_null() {
                    all[region][key] = args[key].clone();
                }
            }
            store::put(&dir.join(LAYOUT), serde_json::to_string_pretty(&all).unwrap_or_default()).map_err(|e| format!("cannot write the layout: {e}"))?;
            Ok(all)
        }
        "replace" => {
            let (dir, region) = (dir()?, text_arg(args, "region")?);
            change(&dir, &format!("values of {region}"), || {
                let changed = replace(&dir, region, (text_arg(args, "find")?, args["with"].as_str().unwrap_or("")), (args["find_number"].as_f64(), args["with_number"].as_f64()), args["column"].as_str())?;
                let then = if changed > 0 { follow(&dir, then())? } else { J::Null };
                Ok(json!({ "changed": changed, "then": then, "pending": store::pending(&dir) }))
            })
        }
        "save_view" => {
            let (dir, name) = (dir()?, text_arg(args, "name")?);
            let mut all = views(&dir);
            match args["view"].is_null() {
                true => all.as_object_mut().and_then(|o| o.remove(name)).map(|_| ()).unwrap_or(()),
                false => all[name] = json!({ "region": text_arg(args, "region")?, "view": args["view"] }),
            }
            store::put(&dir.join(VIEWS), serde_json::to_string_pretty(&all).unwrap_or_default()).map_err(|e| format!("cannot write the views: {e}"))?;
            Ok(all)
        }
        "export" => export(cfg, &dir()?, args),
        // The program (a port of the workbook, see xl_engine::port): its state, made or
        // made anew, checked where Python can run it.
        // The calculated columns and cells as Polars writes them (no project is written).
        "polars" => crate::engine::port::polars_of(&*crate::engine::backend(), &dir()?),
        "port" => port_state(cfg, &dir()?),
        "export_port" => {
            let text = crate::tools::call(cfg, "export_port", &json!({ "store": args["store"], "replace": args["replace"] }))?;
            let mut state = port_state(cfg, &dir()?)?;
            state["text"] = json!(text);
            Ok(state)
        }
        "check_port" => {
            let dir = dir()?;
            let check = crate::engine::port_check().ok_or("checking the program needs Python: the server xlcells-mcp (of the Python package) can, the program xl-mcp cannot; run check.py in the program's folder")?;
            check(&crate::tools::port_folder(&dir))?;
            port_state(cfg, &dir)
        }
        other => Err(format!("no call named {other:?}")),
    }
}

/// The program of a store as the app shows it: every calculated column and cell with how
/// it is ported, whether the last check found it right, and its lines of port/calc.py.
fn port_state(cfg: &Config, dir: &Path) -> Result<J, String> {
    let folder = crate::tools::port_folder(dir);
    let can_check = crate::engine::port_check().is_some();
    let read = |name: &str| std::fs::read_to_string(folder.join(name)).ok();
    let Some(logic) = read("logic.json").and_then(|t| serde_json::from_str::<J>(&t).ok()) else {
        return Ok(json!({ "exists": false, "folder": cfg.shown(&folder), "can_check": can_check }));
    };
    let status = read("status.json").and_then(|t| serde_json::from_str::<J>(&t).ok());
    let calc = read("port/calc.py").unwrap_or_default();
    let lines: Vec<&str> = calc.lines().collect();
    let mut items = logic["items"].as_array().cloned().unwrap_or_default();
    // Each item's line is that of its comment in the program as it is now (lines move as
    // it is changed); logic.json's where the comment is gone.
    for i in items.iter_mut() {
        let (region, name) = (i["region"].as_str().unwrap_or(""), i["name"].as_str().unwrap_or(""));
        let marks = [format!("# {region}[{name}]"), format!("# {region}: {name}")];
        if let Some(k) = lines.iter().position(|l| marks.iter().any(|m| l.trim_start().starts_with(m.as_str()))) {
            i["line"] = json!(k + 1);
        }
    }
    let mut starts: Vec<usize> = items.iter().filter_map(|i| i["line"].as_u64().map(|l| l as usize)).collect();
    starts.sort();
    let results = lines.iter().position(|l| l.trim_start().starts_with("results = {")).map_or(lines.len(), |k| k + 1);
    let out: Vec<J> = items
        .iter()
        .map(|i| {
            let line = i["line"].as_u64().unwrap_or(0) as usize;
            let end = starts.iter().copied().find(|&s| s > line).unwrap_or(results).min(lines.len() + 1);
            let code = if line >= 1 && line < end { lines[line - 1..end - 1].join("\n") } else { String::new() };
            let state = status.as_ref().and_then(|s| s["items"].as_array()).and_then(|list| list.iter().find(|x| x["region"] == i["region"] && x["name"] == i["name"])).map(|x| x["state"].clone()).unwrap_or(J::Null);
            json!({ "region": i["region"], "name": i["name"], "formula": i["formula"], "logic": i["logic"], "how": i["how"], "reason": i["reason"], "line": i["line"], "state": state, "code": code })
        })
        .collect();
    let zip = folder.with_file_name(format!("{}.zip", folder.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default()));
    let url = match (&cfg.files_url, zip.exists(), zip.file_name()) {
        (Some(base), true, Some(name)) => json!(format!("{base}/{}", crate::http::encode(&name.to_string_lossy()))),
        _ => J::Null,
    };
    Ok(json!({ "exists": true, "folder": cfg.shown(&folder), "items": out, "checked": status.is_some(), "can_check": can_check, "url": url, "file": cfg.shown(&folder) }))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The calls `act` answers, as written in its source.
    fn answered() -> Vec<String> {
        let src = include_str!("api.rs");
        let body = &src[src.find("fn act(").unwrap()..src.find("other => Err(format!(\"no call named").unwrap()];
        let mut out: Vec<String> = Vec::new();
        // (The arms of the match: eight spaces in, a name in quotes, then `=>` or `if`.)
        for line in body.lines().filter(|l| l.starts_with("        \"") && (l.contains(" => ") || l.contains(" if "))).map(str::trim_start) {
            for name in line.split(" => ").next().unwrap_or("").split(" if ").next().unwrap_or("").split('|') {
                let name = name.trim().trim_matches('"');
                if !name.is_empty() && name.chars().all(|c| c.is_ascii_lowercase() || c == '_') && !out.iter().any(|o| o == name) {
                    out.push(name.to_string());
                }
            }
        }
        out
    }

    #[test]
    fn every_call_says_what_it_does_with_its_store_and_how_agents_and_python_reach_it() {
        let listed: Vec<&str> = OPS.iter().map(|o| o.0).collect();
        let calls = answered();
        assert!(calls.len() > 30, "{calls:?}");
        for c in &calls {
            assert!(listed.contains(&c.as_str()), "the call {c:?} is not in OPS: say what it does with its store, its tool and its Python method");
        }
        for o in OPS {
            assert!(calls.contains(&o.0.to_string()), "OPS lists {:?}, which no call answers", o.0);
        }
        // The tool an agent reaches it by is one of the server's tools.
        let (local, remote) = (crate::tools::tools(false), crate::tools::tools(true));
        let names: Vec<&str> = local.as_array().unwrap().iter().chain(remote.as_array().unwrap()).filter_map(|t| t["name"].as_str()).collect();
        // The method of the Python facade is one of `Store` (or of the openpyxl module).
        let facade = concat!(include_str!("../../../bindings/python/python/xlcells/openpyxl/_store.py"), include_str!("../../../bindings/python/python/xlcells/openpyxl/__init__.py"));
        for (op, _, tool, method) in OPS {
            assert!(names.contains(tool), "{op}: no tool named {tool:?}");
            if let Some(why) = method.strip_prefix("- ") {
                assert!(!why.trim().is_empty(), "{op}: say why Python has no method of its own");
                continue;
            }
            let name = method.rsplit('.').next().unwrap();
            assert!(facade.contains(&format!("def {name}(")), "{op}: the facade has no method {method:?}");
        }
    }
}
