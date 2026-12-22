//! A workbook as a store: a directory with the data of its regions as Parquet files, a
//! model document that describes them and their logic, and the workbook itself as the
//! form the data returns to.
//!
//! ```text
//! store/
//!   model.json       the regions: tables, single cells, blocks; types; logic
//!   workbook.xlsx    the workbook (layout, formats, formulas)
//!   data/<region>.parquet
//!   notes.json       the notes of the Parquet files, once more
//! ```
//!
//! A table or block is a Parquet file with its columns. A group of single cells is one
//! with a row per cell: `name`, `cell`, `dtype`, `number`, `text` (see [`crate::long`]);
//! [`read_region`] gives it so, [`write_frame`] takes rows by name (or one row with a
//! column per cell), and [`read_wide`] gives it as one row with a column per cell.
//!
//! Every Parquet file carries a note in its file metadata (key [`NOTE_KEY`]): where the
//! data is from, and for each calculated column or cell the formula and, where the engine
//! has one, its translation as a plan over the data of the regions (see
//! [`crate::plans`]). The logic so travels with the data: [`recalculate`] works the
//! calculated columns and cells out again from the files alone, without the workbook.
//! A tool that writes a Parquet file anew usually drops the note; `notes.json` holds
//! them all once more for that case.
//!
//! ```text
//! {"version": 1, "region": "Orders", "kind": "table", "sheet": "Sales", "ref": "A2:D6",
//!  "source": "detected", "date1904": false,
//!  "columns": [
//!    {"name": "qty", "dtype": "Int64"},
//!    {"name": "amount", "dtype": "Float64", "formula": "B3*C3", "logic": "[@qty]*[@price]",
//!     "plan": 0, "inputs": [{"name": "i0", "column": "qty"}, {"name": "i2", "cell": ["Model", "Factor"]}, …],
//!     "first_row": 3, "rows": 4},
//!    {"name": "rank", "dtype": "Int64", "formula": "…", "why": "why there is no plan"}],
//!  "plans": [{"nodes": […], "steps": […], "outputs": […], "broadcast": true}]}
//! ```
//!
//! A column may have `"exceptions"`: the rows that are not as the column is, each with
//! its `row` (from 0 in the data) and, where it has a formula of its own, `formula`,
//! `logic`, `plan` and `inputs` as a single cell has them; without a formula the row
//! holds a plain value. A column of values with such rows has `exceptions` and no
//! `formula`. A calculated column that has no plan as a whole (`why`) but one for each
//! of its rows has them in `"each"`: `row`, `plan` and `inputs` for every row that is
//! not an exception; it is worked out row by row, top to bottom.
//!
//! The note of a group of single cells has `"form": "rows"`: its file has a row per cell,
//! and the `columns` of the note are the cells (`cell`: the address).
//!
//! `plan` is the number of one of `plans` (the same formula in many places is one plan);
//! `inputs` say where each input of the plan is in the data: a column of a region, a named
//! cell (by name in its own region, else `[region, name]`), a cell of a table (with
//! `"parse": true` a number in a column of mixed kinds, read from its text), the numbers
//! of a range, or a value that is not data; and `as` what it is taken as where that is not
//! a number.
//!
//! The Parquet files are the database: change them with whatever reads and writes
//! Parquet. [`run`] takes what is not calculated from them, puts it into the workbook,
//! calculates every formula with the engine and writes workbook, Parquet files and
//! model anew, so that all three agree again.
//!
//! The logic of a calculated column or cell can be changed in `model.json` (`logic`, in
//! the structured form: `[@qty]*[@price]`, `SUM(Orders[amount])`, names of single
//! cells); a column or cell that was not calculated becomes so by giving it a `logic`,
//! and stops being so by removing it. [`run`] carries such changes into the workbook.

use crate::regions::{regions, regions_like, unstructured, Known, Region, RegionKind};
use crate::data::{Column, Data, Frame};
pub use crate::view::{frame_from_rows, parse_clock, parse_date, parse_datetime, parse_duration, rows_json};
use crate::ir::Executor;
use serde_json::{json, Value as J};
use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};
use xl_cells::{Kind, Workbook};

/// What a store needs from outside the engine: something to run the formula
/// expressions, and Parquet files.
pub trait Backend {
    fn executor(&self) -> &dyn Executor;
    /// Write a frame; `note` goes into the metadata of the file under [`NOTE_KEY`].
    fn write_parquet(&self, path: &Path, frame: &Frame, note: Option<&str>) -> Result<(), String>;
    fn read_parquet(&self, path: &Path) -> Result<Frame, String>;
    /// The note of a file (its metadata under [`NOTE_KEY`]), if it has one.
    fn read_note(&self, path: &Path) -> Result<Option<String>, String>;

    // Types beyond the engine's nine kinds (every whole number width, decimals, lists,
    // structs, …) are the backend's: a column of such a type is held as the nearest kind,
    // and its own type stands in the note as `polars` of the column. `write_parquet`
    // writes the column as that type again.

    /// The columns of a file whose type is not one of the engine's kinds: (name, type).
    fn types(&self, _path: &Path) -> Result<Vec<(String, String)>, String> {
        Ok(Vec::new())
    }

    /// The rows of `data` whose value is no value of the type `dtype` (a cast would lose
    /// it): what changing a column to the type would refuse. Here for the engine's kinds;
    /// a backend with types of its own says it for those.
    fn misfits(&self, _path: &Path, _column: &str, dtype: &str, data: &Data) -> Result<Vec<usize>, String> {
        let like = Frame::of(vec![Column::new("v", crate::tables::empty(dtype, 1)?)])?;
        // As a cast of Polars reads a text: a whole number, a number, true or false; a
        // moment as the app writes it.
        let fits = |t: &str| match dtype {
            "Int64" => matches!(data, Data::Float64(_)) || t.trim().parse::<i64>().is_ok(),
            "Float64" => t.trim().parse::<f64>().is_ok(),
            "Boolean" => matches!(t.trim(), "true" | "false"),
            "String" | "Null" => true,
            _ => crate::view::frame_from_rows(&json!([{ "v": t }]), &like).is_ok(),
        };
        Ok((0..data.len()).filter(|&k| data.text(k).is_some_and(|t| !fits(&t))).collect())
    }

    /// Build the table at `path` anew from itself as `spec` says (see
    /// `crates/xl-polars/src/reshape.rs`): written with `note`, which the caller then
    /// makes fit the columns there are.
    fn reshape(&self, _path: &Path, _spec: &str, _note: &str) -> Result<(), String> {
        Err("a table is built anew where Polars is built in: not here".into())
    }

    /// The kind (`Int64`, `String`, …) that holds values of a type.
    fn kind_of(&self, dtype: &str) -> Result<String, String> {
        Err(format!("a column of the type {dtype:?} cannot be made here; the types are Int64, Float64, String, Boolean, Date"))
    }

    /// Give a column of a file another type: its values are cast, the file is written
    /// with `note`. What is no value of the type is said, and nothing is written.
    fn retype(&self, _path: &Path, _column: &str, dtype: &str, _note: &str) -> Result<(), String> {
        Err(format!("the type of a column cannot be changed to {dtype:?} here"))
    }

    /// Work out the columns of a file that are written as expressions of the backend's
    /// own (of Polars: `pl.col("a").rolling_mean(3)`), in their order: (column,
    /// expression); each may read the columns before it. The note says of each what
    /// type it came out as. The file is written if a value or the note is another now.
    /// Returns whether a value changed, and the note as it is written.
    fn expressions(&self, _path: &Path, _columns: &[(String, String)], _note: &str) -> Result<(bool, String), String> {
        Err("columns written as Polars expressions are worked out where Polars is built in: not here".into())
    }

    /// Make the table at `path` from other tables, as `spec` says (see
    /// [`crate::tables::derive`]); `sources` are the files of the tables it names. The
    /// file is written with `note`, in which the columns the table is made of are listed
    /// with their types; columns the note says are calculated stay, to be calculated.
    /// Returns whether the table is another than it was, and the note as it is written.
    fn derive(&self, _spec: &str, _sources: &[(String, PathBuf)], _path: &Path, _note: &str) -> Result<(bool, String), String> {
        Err("tables made from other tables are worked out where Polars is built in: not here".into())
    }

    /// The words an expression of the backend is written with, as they are typed: its
    /// functions (`pl.col`) and its methods (`.sum`, `.str.contains`). For an editor
    /// that proposes them.
    fn words(&self) -> Vec<String> {
        Vec::new()
    }
}

/// The key of a Parquet file's metadata that holds its note.
pub const NOTE_KEY: &str = "xlcells";

const MODEL: &str = "model.json";
pub(crate) const NOTES: &str = "notes.json";
const WORKBOOK: &str = "workbook.xlsx";

/// What [`run`] did.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct RunReport {
    pub formula_cells: u64,
    pub computed: u64,
    /// Cells the engine could not calculate, by reason.
    pub not_computed: Vec<(String, u64)>,
    /// The regions and their rows.
    pub regions: Vec<(String, usize)>,
    /// Logic taken from the model into the workbook: (region, column or cell).
    pub logic_changed: Vec<(String, String)>,
    /// The cells not calculated (the first 50): address, formula, reason.
    pub uncomputed: Vec<(String, String, String)>,
    /// Regions the store had that the workbook does not have any more, and regions it
    /// has now: the changes made the sheet read differently (tables that touch, say).
    pub regions_gone: Vec<String>,
    pub regions_new: Vec<String>,
    /// The workbook was written onto its old file (`true`), keeping what the engine does
    /// not model (charts, pivot tables, macros); `false`: it had to be written afresh.
    pub kept_base: bool,
}

const PENDING: &str = ".pending";

/// Data or logic of the store was changed since its last run.
pub fn pending(dir: &Path) -> bool {
    dir.join(PENDING).exists()
}

fn mark_pending(dir: &Path) {
    if dir.join(MODEL).exists() {
        let _ = fs::write(dir.join(PENDING), "");
    }
}

/// The formula cells of a workbook that hold no value (never calculated, or an error).
pub fn without_value(wb: &Workbook) -> usize {
    (0..wb.cells.len()).filter(|&i| wb.cells.formula[i].as_deref().is_some_and(|f| !f.is_empty()) && matches!(wb.cells.kind[i], Kind::Blank | Kind::Error)).count()
}

pub fn file_name(region: &str) -> String {
    format!("data/{}", bare_file_name(region))
}

/// The file of a region, a name every system takes (regions are named so that no two
/// have the same, see `regions::Names`).
pub(crate) fn bare_file_name(region: &str) -> String {
    let safe: String = region.chars().map(|c| if c.is_alphanumeric() || matches!(c, '-' | '_' | ' ' | '.') { c } else { '_' }).collect();
    let safe = safe.trim();
    if safe.len() <= 200 {
        return format!("{safe}.parquet");
    }
    // A name longer than file systems take: its beginning, and a number for the whole (FNV-1a).
    let mark = safe.bytes().fold(0xcbf2_9ce4_8422_2325u64, |h, b| (h ^ u64::from(b)).wrapping_mul(0x100_0000_01b3));
    let mut end = 160;
    while !safe.is_char_boundary(end) {
        end -= 1;
    }
    format!("{}_{mark:016x}.parquet", safe.get(..end).unwrap_or_default())
}

fn io<T>(r: std::io::Result<T>, what: &str, path: &Path) -> Result<T, String> {
    r.map_err(|e| format!("{what} {}: {e}", path.display()))
}

pub(crate) fn write_parquet(b: &dyn Backend, path: &Path, df: &Frame, note: Option<&J>) -> Result<(), String> {
    // A column without any value has no type to store: it is kept as text.
    let mut df = df.clone();
    for c in df.columns.iter_mut() {
        if let Data::Null(n) = c.data {
            c.data = Data::String(vec![None; n]);
        }
    }
    let note = note.map(|n| n.to_string());
    // What a value is not (a category outside an enum, say) is said of the table, not of a file.
    b.write_parquet(path, &df, note.as_deref()).map_err(|e| format!("cannot write {}: {e}", path.file_stem().map_or(path.display().to_string(), |n| n.to_string_lossy().into_owned())))
}

/// The notes of a workbook's regions (see the module), in the order of [`regions`].
pub fn notes(ex: &dyn Executor, wb: &Workbook) -> Vec<J> {
    notes_of(ex, wb, &regions(wb), false)
}

/// The notes of the regions `found`; `guarded`: plans that do not hold for every value
/// are noted too (see [`crate::plans::Mapper::guarded`]).
/// The number format of a cell, where it has one (not `General`).
fn format_at(wb: &Workbook, at: &crate::frame::CellIndex, sheet: u32, row: u32, col: u32) -> Option<String> {
    let i = *at.get(&(sheet, row, col))?;
    let f = &wb.styles.get(wb.cells.style[i] as usize)?.num_format;
    (!f.is_empty() && f != "General").then(|| f.clone())
}

/// The number format most cells of a column of a table have (a row of its own that is
/// formatted otherwise is not said).
fn format_of_column(wb: &Workbook, at: &crate::frame::CellIndex, r: &Region, col: u32) -> Option<String> {
    let (first, last) = r.data_rows()?;
    let mut count: HashMap<Option<String>, usize> = HashMap::new();
    for row in first..=last {
        *count.entry(format_at(wb, at, r.area.sheet, row, col)).or_default() += 1;
    }
    count.into_iter().max_by(|a, b| a.1.cmp(&b.1).then_with(|| b.0.cmp(&a.0))).and_then(|(f, _)| f)
}

pub(crate) fn notes_of(ex: &dyn Executor, wb: &Workbook, found: &[Region], guarded: bool) -> Vec<J> {
    // (References to tables as the ranges they stand for, for the plans.)
    let resolved = crate::tablerefs::resolved(wb);
    let wb: &Workbook = &resolved;
    let at = crate::frame::cell_index(wb);
    let context = crate::plans::Context::new(wb, found);
    let mut mapper = crate::plans::Mapper::new(wb, found, &context, Some(ex));
    mapper.mixed = true;
    mapper.guarded = guarded;
    found
        .iter()
        .enumerate()
        .map(|(k, r)| {
            // The plans of the region, each once: the same formula in many places is one plan.
            let mut plans: Vec<J> = Vec::new();
            let mut plan_at: HashMap<String, usize> = HashMap::new();
            let mut planned = |o: &mut J, mapped: Result<crate::plans::Mapped, String>| match mapped {
                Ok(m) => {
                    for (key, v) in mapper.json(k, &m).as_object().into_iter().flatten() {
                        if key == "plan" {
                            let n = *plan_at.entry(v.to_string()).or_insert_with(|| {
                                plans.push(v.clone());
                                plans.len() - 1
                            });
                            o["plan"] = json!(n);
                        } else {
                            o[key.as_str()] = v.clone();
                        }
                    }
                }
                Err(why) => o["why"] = json!(why),
            };
            let said = |o: &mut J, logic: &Option<String>, formula: &str| {
                o["formula"] = json!(formula);
                if let Some(l) = logic.as_ref().filter(|l| *l != formula) {
                    o["logic"] = json!(l);
                }
            };
            let first = r.data_rows().map_or(0, |d| d.0);
            let columns: Vec<J> = if r.kind == RegionKind::Cells {
                r.cells
                    .iter()
                    .map(|c| {
                        let mut x = json!({ "name": c.name, "dtype": c.dtype, "cell": format!("{}{}", xl_formula::col_name(c.col + 1), c.row + 1) });
                        if let Some(f) = format_at(wb, &at, r.area.sheet, c.row, c.col) {
                            x["format"] = json!(f);
                        }
                        if let Some(f) = &c.formula {
                            said(&mut x, &c.logic, f);
                            planned(&mut x, mapper.map(k, &c.name));
                        }
                        x
                    })
                    .collect()
            } else {
                r.columns
                    .iter()
                    .map(|c| {
                        let mut x = json!({ "name": c.name, "dtype": c.dtype });
                        if let Some(f) = format_of_column(wb, &at, r, c.col) {
                            x["format"] = json!(f);
                        }
                        // A column without a translation as a whole is worked out row by
                        // row, where rows of it have one.
                        let mut each = false;
                        if let Some(f) = &c.formula {
                            said(&mut x, &c.logic, f);
                            let whole = mapper.map(k, &c.name);
                            let rows: Vec<u32> = r.data_rows().map(|(a, z)| (a..=z).filter(|row| c.exception(*row).is_none()).collect()).unwrap_or_default();
                            // (Tried on its first, middle and last row.)
                            let tried = [rows.first(), rows.get(rows.len() / 2), rows.last()];
                            each = whole.is_err() && tried.iter().flatten().any(|row| mapper.map_row(k, &c.name, **row, true).is_ok());
                            planned(&mut x, whole);
                            if each {
                                let list: Vec<J> = rows
                                    .iter()
                                    .map(|row| {
                                        let mut o = json!({ "row": row - first });
                                        if let Some(d) = crate::regions::moment_dtype(wb, &context.at, r.area.sheet, *row, c.col).filter(|_| c.dtype == "String") {
                                            o["dtype"] = json!(d);
                                        }
                                        planned(&mut o, mapper.map_row(k, &c.name, *row, true));
                                        o
                                    })
                                    .collect();
                                x["each"] = J::Array(list);
                                x["rows"] = json!(r.data_rows().map_or(0, |(a, z)| z - a + 1));
                            }
                        }
                        if !c.exceptions.is_empty() {
                            let list: Vec<J> = c
                                .exceptions
                                .iter()
                                .map(|e| {
                                    let mut o = json!({ "row": e.row - first });
                                    if let Some(d) = &e.dtype {
                                        o["dtype"] = json!(d);
                                    }
                                    if let Some(f) = &e.formula {
                                        said(&mut o, &e.logic, f);
                                        planned(&mut o, mapper.map_row(k, &c.name, e.row, each));
                                    }
                                    o
                                })
                                .collect();
                            x["exceptions"] = J::Array(list);
                        }
                        x
                    })
                    .collect()
            };
            let mut note = json!({
                "version": 1,
                "region": r.name,
                "kind": r.kind.as_str(),
                "sheet": wb.sheets[r.area.sheet as usize].name,
                "ref": r.range(),
                "source": r.source,
                "date1904": wb.date1904,
                "columns": columns,
                "plans": plans,
            });
            if r.kind == RegionKind::Cells {
                // The data is a row per cell (see `crate::long`); `columns` are the cells.
                note["form"] = json!("rows");
            }
            note
        })
        .collect()
}

/// The notes kept in the store beside the files: file name (as in the model) → note.
pub(crate) fn kept_notes(dir: &Path) -> serde_json::Map<String, J> {
    fs::read_to_string(dir.join(NOTES)).ok().and_then(|t| serde_json::from_str::<J>(&t).ok()).and_then(|v| v.as_object().cloned()).unwrap_or_default()
}

/// The note of a Parquet file of a store: its own, else the one kept beside it.
fn note_of(b: &dyn Backend, dir: &Path, file: &str, kept: &serde_json::Map<String, J>) -> Option<J> {
    let own = b.read_note(&dir.join(file)).ok().flatten().and_then(|t| serde_json::from_str::<J>(&t).ok());
    own.or_else(|| kept.get(file).cloned())
}

pub(crate) fn read_parquet(b: &dyn Backend, path: &Path) -> Result<Frame, String> {
    if !path.exists() {
        return Err(format!("cannot read {}: no such file", path.display()));
    }
    b.read_parquet(path).map_err(|e| format!("cannot read {}: {e}", path.display()))
}

/// The model document of a workbook.
pub fn model(wb: &Workbook) -> J {
    model_of(wb, &regions(wb))
}

/// The regions a model names, as what is known of the workbook's regions: what
/// [`regions_like`] is told, so that a region of a store stays the one it is.
fn known(model: &J, wb: &Workbook) -> Vec<Known> {
    let one = |r: &J| Some(Known { name: r["name"].as_str()?.to_string(), kind: RegionKind::of(r["kind"].as_str()?)?, area: crate::regions::area_of(wb, r["sheet"].as_str()?, r["ref"].as_str()?)? });
    model["regions"].as_array().into_iter().flatten().filter_map(one).collect()
}

/// The regions a store's model names, as [`regions_like`] is told them.
pub fn known_regions(model: &J, wb: &Workbook) -> Vec<Known> {
    known(model, wb)
}

/// Writes a store anew from its workbook (the file's bytes and what was read of it) and
/// the regions found in it: data, notes and model (see `define::define_table`).
pub fn save_found(b: &dyn Backend, dir: &Path, wb: &Workbook, bytes: &[u8], found: &[Region]) -> Result<Vec<(String, usize)>, String> {
    save(b, dir, wb, bytes, found, &[])
}

/// The regions of a store's workbook (see [`regions_like`]: they stay what they are).
pub fn regions_of(dir: &Path, wb: &Workbook) -> Vec<Region> {
    regions_like(wb, &read_model(dir).map(|m| known(&m, wb)).unwrap_or_default())
}

fn model_of(wb: &Workbook, found: &[Region]) -> J {
    let list: Vec<J> = found
        .iter()
        .map(|r| {
            let item = |name: &str, dtype: &str, logic: &Option<String>, formula: &Option<String>| {
                let mut o = json!({ "name": name, "dtype": dtype });
                if let Some(f) = formula {
                    o["logic"] = json!(logic.as_deref().unwrap_or(f));
                    o["formula"] = json!(f);
                }
                o
            };
            let mut o = json!({
                "name": r.name,
                "kind": r.kind.as_str(),
                "sheet": wb.sheets[r.area.sheet as usize].name,
                "ref": r.range(),
                "source": r.source,
                "data": file_name(&r.name),
            });
            if r.kind == RegionKind::Cells {
                o["cells"] = J::Array(
                    r.cells
                        .iter()
                        .map(|c| {
                            let mut x = item(&c.name, &c.dtype, &c.logic, &c.formula);
                            x["cell"] = json!(format!("{}{}", xl_formula::col_name(c.col + 1), c.row + 1));
                            x
                        })
                        .collect(),
                );
            } else {
                let first = r.data_rows().map_or(0, |d| d.0);
                o["columns"] = J::Array(
                    r.columns
                        .iter()
                        .map(|c| {
                            let mut x = item(&c.name, &c.dtype, &c.logic, &c.formula);
                            if !c.exceptions.is_empty() {
                                x["exceptions"] = c
                                    .exceptions
                                    .iter()
                                    .map(|e| {
                                        let mut o = json!({ "row": e.row - first, "cell": format!("{}{}", xl_formula::col_name(c.col + 1), e.row + 1) });
                                        if let Some(f) = &e.formula {
                                            o["logic"] = json!(e.logic.as_deref().unwrap_or(f));
                                            o["formula"] = json!(f);
                                        }
                                        o
                                    })
                                    .collect();
                            }
                            x
                        })
                        .collect(),
                );
            }
            o
        })
        .collect();
    let stacks: Vec<J> = crate::stack::stacks(wb, found).iter().map(stack_json).collect();
    json!({
        "version": 1,
        "workbook": WORKBOOK,
        "stacks": stacks,
        "about": "regions of the workbook; data/*.parquet hold their values. Change the Parquet files and the `logic` of calculated columns and cells, then run the store: the workbook, the Parquet files and this file are written anew. `formula` is the logic as the workbook has it (not read back). `exceptions` are the rows of a column (`row` from 0 in the data) that are not as the column is: a logic of their own, or a plain value in a calculated column; they stay as they are (not read back). `stacks` are tables of several sheets that are built alike (not read back): a stack is read and written by its name as one table with the column `sheet` in front.",
        "regions": list,
    })
}

fn stack_json(s: &crate::stack::Stack) -> J {
    json!({
        "name": s.name,
        "columns": s.columns,
        "members": s.members.iter().map(|m| json!({ "sheet": m.sheet, "region": m.region })).collect::<Vec<_>>(),
        "differs": s.differs.iter().map(|(column, logic)| json!({ "column": column, "logic": logic })).collect::<Vec<_>>(),
    })
}

/// The stacks of a store (see [`crate::stack`]), as its model has them.
pub fn stacks(dir: &Path) -> Result<Vec<crate::stack::Stack>, String> {
    let model = read_model(dir)?;
    let text = |v: &J| v.as_str().unwrap_or_default().to_string();
    Ok(model["stacks"]
        .as_array()
        .into_iter()
        .flatten()
        .map(|s| crate::stack::Stack {
            name: text(&s["name"]),
            columns: s["columns"].as_array().into_iter().flatten().map(text).collect(),
            members: s["members"].as_array().into_iter().flatten().map(|m| crate::stack::Member { sheet: text(&m["sheet"]), region: text(&m["region"]) }).collect(),
            differs: s["differs"].as_array().into_iter().flatten().map(|d| (text(&d["column"]), d["logic"].as_array().into_iter().flatten().map(|l| l.as_str().map(str::to_string)).collect())).collect(),
        })
        .collect())
}

fn stack_named(dir: &Path, name: &str) -> Option<crate::stack::Stack> {
    stacks(dir).ok()?.into_iter().find(|s| s.name == name)
}

/// Write a store: the workbook, a Parquet file with its note for each region, the notes
/// once more, the model. `was`: the files as they were read before (region, note, frame
/// as the file holds it); one that would be written as it is stays the file it is.
fn save(b: &dyn Backend, dir: &Path, wb: &Workbook, bytes: &[u8], found: &[Region], was: &[(String, Option<J>, u64)]) -> Result<Vec<(String, usize)>, String> {
    io(fs::create_dir_all(dir.join("data")), "cannot make", &dir.join("data"))?;
    let path = dir.join(WORKBOOK);
    io(put(&path, bytes), "cannot write", &path)?;
    let at = crate::frame::cell_index(wb);
    let notes = notes_of(b.executor(), wb, found, false);
    let mut items = Vec::new();
    for (r, note) in found.iter().zip(notes) {
        let mut df = crate::regions::region_frame_in(wb, &at, r).map_err(|e| e.to_string())?;
        if r.kind == RegionKind::Cells {
            let cells: Vec<(String, String)> = r.cells.iter().map(|c| (c.name.clone(), format!("{}{}", xl_formula::col_name(c.col + 1), c.row + 1))).collect();
            df = crate::long::to_long(&df, &cells);
        }
        items.push((note, df));
    }
    // What the workbook alone worked out so far and the data alone can (see there): in the
    // notes before anything is written, tried in memory.
    let notes = crate::tables::lifted(b, &items);
    let mut kept = serde_json::Map::new();
    let mut rows = Vec::new();
    for r in found {
        let path = dir.join(file_name(&r.name));
        let analysis = path.exists() && b.read_note(&path).ok().flatten().and_then(|t| serde_json::from_str::<J>(&t).ok()).is_some_and(|n| n["derived"].is_object());
        if analysis {
            let free = (2..).map(|n| format!("{}_{n}", r.name)).find(|n| !dir.join(file_name(n)).exists() && !found.iter().any(|f| f.name == *n)).unwrap_or_default();
            crate::tables::rename_table(b, dir, &r.name, &free)?;
        }
    }
    for ((r, note), (_, df)) in found.iter().zip(notes).zip(&items) {
        let path = dir.join(file_name(&r.name));
        // What was said of it beside the workbook stays.
        let mut note = note;
        if let Some(old) = was.iter().find(|(name, _, _)| *name == r.name).and_then(|(_, n, _)| n.as_ref()) {
            crate::tables::said_before(&mut note, old);
        }
        let note = &note;
        // What is as it was stays the file it was (the states kept for undo share it).
        let same = was.iter().any(|(name, n, f)| *name == r.name && n.as_ref() == Some(note) && *f == frame_mark(df)) && path.exists();
        if !same {
            write_parquet(b, &path, df, Some(note))?;
        }
        kept.insert(file_name(&r.name), note.clone());
        rows.push((r.name.clone(), df.height));
    }
    let path = dir.join(NOTES);
    io(put(&path, J::Object(kept).to_string()), "cannot write", &path)?;
    let path = dir.join(MODEL);
    io(put(&path, serde_json::to_string_pretty(&model_of(wb, found)).unwrap_or_default()), "cannot write", &path)?;
    Ok(rows)
}

/// Make a store in `dir` from a workbook file (xlsx or xls, as bytes). Returns the
/// regions and their rows.
pub fn create(b: &dyn Backend, dir: &Path, original: &[u8], wb: &Workbook, is_xlsx: bool) -> Result<Vec<(String, usize)>, String> {
    let bytes = if is_xlsx { original.to_vec() } else { xl_cells::write_bytes(wb).map_err(|e| e.to_string())? };
    save(b, dir, wb, &bytes, &regions(wb), &[])
}

/// The paths of a store: (model, workbook, data directory).
pub fn paths(dir: &Path) -> (PathBuf, PathBuf, PathBuf) {
    (dir.join(MODEL), dir.join(WORKBOOK), dir.join("data"))
}

pub fn read_model(dir: &Path) -> Result<J, String> {
    let path = dir.join(MODEL);
    let text = io(fs::read_to_string(&path), "cannot read", &path)?;
    serde_json::from_str(&text).map_err(|e| format!("{} is not valid JSON: {e}", path.display()))
}

/// The workbooks read last, by their file and the time it was written: a workbook is
/// read once while its file stays as it is (a large one takes seconds), and what `run`
/// wrote is kept as it wrote it.
type Read = (PathBuf, std::time::SystemTime, std::sync::Arc<Workbook>);
static READ: std::sync::Mutex<Vec<Read>> = std::sync::Mutex::new(Vec::new());

fn time_of(path: &Path) -> Option<std::time::SystemTime> {
    fs::metadata(path).and_then(|m| m.modified()).ok()
}

/// The workbook of a store, shared (read once while its file stays as it is).
pub fn workbook_of(dir: &Path) -> Result<std::sync::Arc<Workbook>, String> {
    let path = dir.join(WORKBOOK);
    let time = time_of(&path).ok_or_else(|| "this is data alone, without a workbook: what shows or changes the workbook cannot be done here".to_string())?;
    if let Some((_, _, wb)) = READ.lock().unwrap_or_else(|e| e.into_inner()).iter().find(|(p, t, _)| *p == path && *t == time) {
        return Ok(wb.clone());
    }
    let wb = std::sync::Arc::new(read_workbook(dir)?.0);
    keep_read(path, time, wb.clone());
    Ok(wb)
}

fn keep_read(path: PathBuf, time: std::time::SystemTime, wb: std::sync::Arc<Workbook>) {
    let mut read = READ.lock().unwrap_or_else(|e| e.into_inner());
    read.retain(|(p, _, _)| *p != path);
    read.insert(0, (path, time, wb));
    read.truncate(4);
}

/// The workbook of a store to change, and the bytes of its file: the one read before if
/// the file is as it was then (taken out, not copied, where nothing else holds it).
fn workbook_to_change(dir: &Path) -> Result<(Workbook, Vec<u8>), String> {
    let path = dir.join(WORKBOOK);
    let bytes = io(fs::read(&path), "cannot read", &path)?;
    let time = time_of(&path);
    let held = {
        let mut read = READ.lock().unwrap_or_else(|e| e.into_inner());
        let at = read.iter().position(|(p, t, _)| *p == path && Some(*t) == time);
        at.map(|k| read.remove(k).2)
    };
    let wb = match held {
        Some(wb) => std::sync::Arc::try_unwrap(wb).unwrap_or_else(|shared| (*shared).clone()),
        None => xl_cells::read_bytes(bytes.clone()).map_err(|e| format!("{}: {e}", path.display()))?,
    };
    Ok((wb, bytes))
}

/// A mark of the values of a frame (to tell whether a table is as it was without
/// holding a copy of it).
fn frame_mark(df: &Frame) -> u64 {
    use std::hash::{Hash, Hasher};
    let mut h = std::collections::hash_map::DefaultHasher::new();
    df.height.hash(&mut h);
    for c in &df.columns {
        c.name.hash(&mut h);
        std::mem::discriminant(&c.data).hash(&mut h);
        crate::tables::hash_data(&mut h, &c.data);
    }
    h.finish()
}

/// The workbook of a store and the bytes of its file.
pub fn read_workbook(dir: &Path) -> Result<(Workbook, Vec<u8>), String> {
    let path = dir.join(WORKBOOK);
    let bytes = io(fs::read(&path), "cannot read", &path)?;
    let wb = xl_cells::read_bytes(bytes.clone()).map_err(|e| format!("{}: {e}", path.display()))?;
    Ok((wb, bytes))
}

/// The frame of a region of a store, from its Parquet file.
pub fn read_region(b: &dyn Backend, dir: &Path, name: &str) -> Result<Frame, String> {
    if !dir.join(MODEL).exists() {
        return read_parquet(b, &file_of(b, dir, name)?.0);
    }
    let model = read_model(dir)?;
    let names: Vec<&str> = model["regions"].as_array().map(|a| a.iter().filter_map(|r| r["name"].as_str()).collect()).unwrap_or_default();
    if !names.contains(&name) {
        // A stack: its tables one below the other.
        if let Some(stack) = stack_named(dir, name) {
            let parts: Vec<Frame> = stack.members.iter().map(|m| read_parquet(b, &dir.join(file_name(&m.region)))).collect::<Result<_, _>>()?;
            return crate::stack::stacked(&stack, &parts);
        }
        // A table made from others, beside the workbook's.
        let own = dir.join(file_name(name));
        if own.exists() && b.read_note(&own).ok().flatten().and_then(|t| serde_json::from_str::<J>(&t).ok()).is_some_and(|n| n["region"] == name && n["derived"].is_object()) {
            return read_parquet(b, &own);
        }
        let stacks: Vec<String> = model["stacks"].as_array().into_iter().flatten().filter_map(|s| s["name"].as_str().map(str::to_string)).collect();
        return Err(format!("no region named {name:?}; the regions are {names:?}{}", if stacks.is_empty() { String::new() } else { format!(", the stacks {stacks:?}") }));
    }
    read_parquet(b, &dir.join(file_name(name)))
}

/// The frame of a region known to be of the store, from its Parquet file (no look into
/// the model: for many regions).
pub fn read_frame(b: &dyn Backend, dir: &Path, name: &str) -> Result<Frame, String> {
    read_parquet(b, &dir.join(file_name(name)))
}

/// The frame of a region of a store with single cells as one row, a column per cell
/// (the form regions are written back and compared in).
pub fn read_wide(b: &dyn Backend, dir: &Path, name: &str) -> Result<Frame, String> {
    wide(read_frame(b, dir, name)?)
}

pub(crate) fn wide(df: Frame) -> Result<Frame, String> {
    if crate::long::holds_cells(&df) {
        crate::long::to_wide(&df)
    } else {
        Ok(df)
    }
}

/// Replace the frame of a region of a store (its Parquet file). [`run`] takes it into
/// the workbook. Of single cells, rows by name replace those rows (see [`crate::long`]);
/// one row with a column per cell is taken as well.
pub fn write_frame(b: &dyn Backend, dir: &Path, name: &str, df: &Frame) -> Result<(), String> {
    // A stack: every sheet's rows go to its table.
    if let Some(stack) = stack_named(dir, name) {
        for (region, part) in crate::stack::unstacked(&stack, df)? {
            write_frame(b, dir, &region, &part)?;
        }
        return Ok(());
    }
    let old = read_region(b, dir, name)?;
    let (path, note) = file_of(b, dir, name)?;
    if crate::long::holds_cells(&old) {
        let merged = crate::long::merged(&old, df, name)?;
        write_parquet(b, &path, &merged, note.as_ref())?;
        mark_pending(dir);
        return Ok(());
    }
    // A column the region does not have would be lost (the model and the workbook do not
    // know it): the frame is refused, with those columns named.
    let unknown: Vec<&str> = df.columns.iter().map(|c| c.name.as_str()).filter(|n| old.column(n).is_none()).collect();
    if !unknown.is_empty() {
        let have: Vec<&str> = old.columns.iter().map(|c| c.name.as_str()).collect();
        return Err(format!("{name:?} has no columns {unknown:?}: a frame written to it has only columns it has, of {have:?}"));
    }
    // Columns not given stay: with their values while the rows are the same, empty
    // (to be calculated, or to be filled) when the number of rows changes. A plain value
    // in a calculated column (an exception of the column) stays at its row either way,
    // as it stays in the workbook.
    let fixed = |column: &str| -> Vec<usize> {
        let of = note.as_ref().and_then(|n| n["columns"].as_array()).and_then(|a| a.iter().find(|c| c["name"] == column));
        of.and_then(|c| c["exceptions"].as_array()).map(|a| a.iter().filter(|e| e.get("formula").is_none()).filter_map(|e| e["row"].as_u64().map(|r| r as usize)).collect()).unwrap_or_default()
    };
    let mut columns: Vec<Column> = Vec::new();
    for c in &old.columns {
        columns.push(match df.column(&c.name) {
            Some(new) => new.clone(),
            None if old.height == df.height => c.clone(),
            None => Column::new(c.name.clone(), c.data.nulls_keeping(df.height, &fixed(&c.name))),
        });
    }
    let merged = Frame::new(df.height, columns)?;
    write_parquet(b, &path, &merged, note.as_ref())?;
    mark_pending(dir);
    Ok(())
}

/// The file of a region and its note: in a store by the region's name; in a plain
/// directory of Parquet files the one whose note names the region.
fn file_of(b: &dyn Backend, dir: &Path, name: &str) -> Result<(PathBuf, Option<J>), String> {
    if dir.join(MODEL).exists() {
        let file = file_name(name);
        return Ok((dir.join(&file), note_of(b, dir, &file, &kept_notes(dir))));
    }
    let files = noted_files(b, dir)?;
    let have: Vec<&str> = files.iter().filter_map(|(_, n)| n["region"].as_str()).collect();
    files.iter().find(|(_, n)| n["region"] == name).map(|(p, n)| (p.clone(), Some(n.clone()))).ok_or_else(|| format!("no table named {name:?} among the Parquet files of {}; there are {have:?}", dir.display()))
}

/// Change rows of a region of a store, or of a plain directory of Parquet files with
/// notes (see [`crate::view::patched`]): values set, rows removed, rows added. Single
/// cells are set by name: `{"set": [{"name": "Tax rate", "value": 0.07}]}`. Returns the
/// rows the region has afterwards.
pub fn patch(b: &dyn Backend, dir: &Path, region: &str, patch: &J) -> Result<usize, String> {
    if let Ok((_, Some(note))) = file_of(b, dir, region) {
        if let Some(from) = crate::query::sources(&crate::query::steps_of(&note["derived"])).first() {
            return Err(format!("{region:?} is made from {from:?}: its rows are changed there, and it follows"));
        }
    }
    let old = read_region(b, dir, region)?;
    if crate::long::holds_cells(&old) {
        if !patch["delete"].is_null() || !patch["insert"].is_null() {
            return Err(format!("{region:?} is single cells: they are set by name, and none can be added or removed"));
        }
        let values: Vec<(String, J)> = patch["set"].as_array().into_iter().flatten().map(|s| s["name"].as_str().map(|n| (n.to_string(), s["value"].clone())).ok_or("a change of a single cell needs `name` and `value`")).collect::<Result<_, _>>()?;
        write_frame(b, dir, region, &crate::long::from_values(&values)?)?;
        return Ok(old.height);
    }
    let new = crate::view::patched(&old, patch)?;
    write_frame(b, dir, region, &new)?;
    // What is typed in is checked hard (crate::checks): the rows it touched; a check
    // broken leaves the table as it was.
    if let Ok((path, Some(note))) = file_of(b, dir, region) {
        if note["columns"].as_array().into_iter().flatten().any(|c| c["check"].is_object()) {
            let moved = crate::view::moved(old.height, patch);
            let mut touched: Vec<usize> = patch["set"].as_array().into_iter().flatten().filter_map(|s| s["row"].as_u64().and_then(|r| moved.get(r as usize).copied().flatten())).collect();
            let kept: HashSet<usize> = moved.iter().flatten().copied().collect();
            touched.extend((0..new.height).filter(|k| !kept.contains(k)));
            touched.sort_unstable();
            touched.dedup();
            let when = |f: &str| crate::tables::evaluate(b, dir, region, f);
            let broken = crate::checks::violations(&read_parquet(b, &path)?, &note, Some(&touched), Some(&when));
            match broken {
                Ok(v) if v.is_empty() => {}
                Ok(v) => {
                    write_frame(b, dir, region, &old)?;
                    let more = if v.len() > 1 { format!(" (und {} weitere)", v.len() - 1) } else { String::new() };
                    return Err(format!("{}{more}. Nichts wurde geändert.", v.first().map_or(String::new(), |x| x.said.clone())));
                }
                Err(why) => {
                    write_frame(b, dir, region, &old)?;
                    return Err(why);
                }
            }
        }
    }
    // Data alone: a row that is not as its column is goes with its row (with a workbook
    // it stays where it lies in the sheet).
    if !dir.join(WORKBOOK).exists() {
        crate::tables::rows_moved(b, dir, region, &crate::view::moved(old.height, patch))?;
    }
    Ok(new.height)
}

const UNDO: &str = ".undo";
const REDO: &str = "redo";
const VERSION: &str = ".version";

/// How often the store has changed (a change, an undo and a redo each count one up):
/// who holds another number has not seen the store as it is.
pub fn version(dir: &Path) -> u64 {
    fs::read_to_string(dir.join(UNDO).join(VERSION)).ok().and_then(|t| t.trim().parse().ok()).unwrap_or(0)
}

fn count_up(dir: &Path) {
    let _ = put(&dir.join(UNDO).join(VERSION), (version(dir) + 1).to_string());
}

/// How a call uses a store: it only reads it (others may read at the same time), or it
/// needs it alone (a change, or a reading that works in the store's scratch places).
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Access {
    Read,
    Alone,
}

/// A store held for a call: while it lives, no other program changes the store (and, if
/// held alone, none reads it). `here` is false where holding is not possible (a folder
/// that cannot be written, a host that does not hold): then nothing is held.
pub struct Held {
    _file: Option<fs::File>,
    host: Option<(PathBuf, bool)>,
    pub here: bool,
}

impl Drop for Held {
    fn drop(&mut self) {
        if let (Some((dir, alone)), Some(hook)) = (&self.host, HOST_HOLD.get()) {
            let _ = hook(dir, *alone, false);
        }
    }
}

/// How a host holds a store where this program cannot (WebAssembly): `(dir, alone, on)`;
/// `on` false lets go. `Ok(false)`: the host cannot hold it either.
pub type HostHold = Box<dyn Fn(&Path, bool, bool) -> Result<bool, String> + Send + Sync>;
static HOST_HOLD: std::sync::OnceLock<HostHold> = std::sync::OnceLock::new();

/// Let the host hold stores (see [`HostHold`]); the first one set stays.
pub fn set_host_hold(f: HostHold) {
    let _ = HOST_HOLD.set(f);
}

/// How long a call waits for a store another program holds (`XL_LOCK_WAIT`, seconds).
#[cfg(not(target_family = "wasm"))]
fn patience() -> std::time::Duration {
    std::time::Duration::from_secs_f64(std::env::var("XL_LOCK_WAIT").ok().and_then(|v| v.parse().ok()).unwrap_or(30.0))
}

#[cfg(not(target_family = "wasm"))]
const LOCK: &str = ".lock";
/// Who holds the store alone, and since when (beside the lock, which may not be read).
#[cfg(not(target_family = "wasm"))]
const HOLDER: &str = ".holder";
/// The door before the lock: a call that will change the store holds it while it waits,
/// and a reading passes through it first. So readings that follow each other closely do
/// not keep a change waiting for ever (they wait for it instead, a moment each).
#[cfg(not(target_family = "wasm"))]
const DOOR: &str = ".door";

/// Hold `dir` for a call (see [`Held`]). Who holds it alone says so in the lock file;
/// a call that waits longer than [`patience`] is told who. Who holds it alone first takes
/// back a change that was cut off (see [`recover`]).
pub fn hold(dir: &Path, access: Access, by: &str) -> Result<Held, String> {
    let held = take_hold(dir, access, by)?;
    if access == Access::Alone && held.here {
        recover(dir)?;
    }
    Ok(held)
}

/// A change that was cut off (its program ended while it was under way) taken back.
/// Called by who holds the store alone: nobody is changing it, so a `.busy` left behind
/// belongs to a change that did not end; the store comes back as it was before it.
pub fn recover(dir: &Path) -> Result<(), String> {
    let busy = dir.join(UNDO).join(BUSY);
    let Ok(n) = fs::read_to_string(&busy) else { return Ok(()) };
    if undo_steps(dir).last().is_some_and(|last| n.trim() == last.to_string()) {
        roll_back(dir).map_err(|e| half_changed(dir, "a change was cut off", &e))?;
    }
    let _ = fs::remove_file(&busy);
    Ok(())
}

/// What is said where a change failed and taking it back failed too.
pub fn half_changed(dir: &Path, why: &str, err: &str) -> String {
    format!("{why}, and the store could not be put back as it was ({err}): {} may be half changed", dir.display())
}

fn take_hold(dir: &Path, access: Access, by: &str) -> Result<Held, String> {
    let alone = access == Access::Alone;
    if let Some(hook) = HOST_HOLD.get() {
        let here = hook(dir, alone, true)?;
        return Ok(Held { _file: None, host: here.then(|| (dir.to_path_buf(), alone)), here });
    }
    #[cfg(not(target_family = "wasm"))]
    {
        let undo = dir.join(UNDO);
        let path = undo.join(LOCK);
        // A reader makes nothing: where there is no lock file, nobody of ours writes.
        let file = match alone {
            true => fs::create_dir_all(&undo).and_then(|_| fs::OpenOptions::new().create(true).truncate(false).read(true).write(true).open(&path)),
            false => fs::File::open(&path),
        };
        let Ok(file) = file else {
            return match alone {
                true => Err(crate::said::said("not_writable", &[&dir.display().to_string()], format!("{} cannot be changed here: its folder cannot be written", dir.display()))),
                false => Ok(Held { _file: None, host: None, here: false }),
            };
        };
        let start = std::time::Instant::now();
        // Through the door first: held by who changes until the store is his, passed by
        // who reads (where there is no door, nobody of ours waits to change the store).
        let door = match alone {
            true => fs::OpenOptions::new().create(true).truncate(false).read(true).write(true).open(undo.join(DOOR)).ok(),
            false => fs::File::open(undo.join(DOOR)).ok(),
        };
        let mut through = door.is_none();
        loop {
            let got = match (&door, through) {
                (Some(d), false) => match if alone { d.try_lock() } else { d.try_lock_shared() } {
                    Ok(()) => {
                        through = true;
                        if !alone {
                            let _ = d.unlock();
                        }
                        continue;
                    }
                    Err(e) => Err(e),
                },
                _ => if alone { file.try_lock() } else { file.try_lock_shared() },
            };
            match got {
                Ok(()) => break,
                Err(fs::TryLockError::WouldBlock) if start.elapsed() < patience() => std::thread::sleep(std::time::Duration::from_millis(20)),
                Err(fs::TryLockError::WouldBlock) => {
                    // (Beside the lock: Windows lets nobody read a file another holds.)
                    let holder = fs::read_to_string(undo.join(HOLDER)).unwrap_or_default();
                    let (who, since) = holder.split_once('\t').unwrap_or((holder.as_str(), ""));
                    let since: u64 = since.trim().parse().unwrap_or(0);
                    let ago = now_secs().saturating_sub(since);
                    let who = if who.trim().is_empty() { "another program" } else { who.trim() };
                    return Err(crate::said::said("held", &[who, &ago.to_string()], format!("held by {who} for {ago} s: try again in a moment")));
                }
                Err(fs::TryLockError::Error(e)) => return Err(format!("cannot hold {}: {e}", dir.display())),
            }
        }
        if alone {
            let _ = fs::write(undo.join(HOLDER), format!("{by}\t{}", now_secs()));
        }
        // The store is held: the door is open again (dropping it would let go too).
        drop(door);
        Ok(Held { _file: Some(file), host: None, here: true })
    }
    #[cfg(target_family = "wasm")]
    {
        let _ = (dir, by, alone);
        Ok(Held { _file: None, host: None, here: false })
    }
}

#[cfg(not(target_family = "wasm"))]
fn now_secs() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs())
}

thread_local! {
    static GUARDED: std::cell::RefCell<Vec<PathBuf>> = const { std::cell::RefCell::new(Vec::new()) };
    /// What a call did, for the journal: written when it is done, with who did it.
    static DONE: std::cell::RefCell<Vec<(PathBuf, &'static str, String)>> = const { std::cell::RefCell::new(Vec::new()) };
}

/// A call on the store `dir`, by one program at a time where it changes the store (see
/// [`Access`]): the one door every change of a store goes through, whatever asks for it
/// (the server, the desktop app, the Python packages, the WebAssembly module).
///
/// A call that needs the store alone is refused if `seen` (the [`version`] the caller
/// last read) is not the store's: it was changed in between, and what the caller means
/// (a row by its number, say) may be something else by now. The change it makes is
/// signed with `by`. Calls inside a call on the same store go through (the door is held).
pub fn guarded<T>(dir: &Path, access: Access, by: &str, seen: Option<u64>, f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    if GUARDED.with(|g| g.borrow().iter().any(|d| d == dir)) {
        return f();
    }
    // (A store that is made by this call has nobody else at it yet.)
    if !dir.is_dir() {
        let out = f();
        if out.is_ok() {
            sign(dir, by);
        }
        return out;
    }
    let held = hold(dir, access, by)?;
    let door = Door::open(dir);
    let before = version(dir);
    let out = match seen.filter(|seen| access == Access::Alone && *seen != before) {
        Some(_) => {
            let last = undoable(dir).into_iter().next().unwrap_or_default();
            let who = steps(dir).into_iter().next().map(|s| s.1).filter(|b| !b.is_empty()).map(|b| format!(" by {b}")).unwrap_or_default();
            let by = steps(dir).into_iter().next().map(|s| s.1).unwrap_or_default();
            Err(crate::said::said("changed_meanwhile", &[&by, &last], format!("changed meanwhile{who}: {last}")))
        }
        None => f(),
    };
    if version(dir) != before {
        sign(dir, by);
    }
    // What it did goes into the journal, if it did it (a change that failed did nothing).
    let done: Vec<(&str, String)> = DONE.with(|p| {
        let mut p = p.borrow_mut();
        let (mine, others): (Vec<_>, Vec<_>) = p.drain(..).partition(|(d, _, _)| d == dir);
        *p = others;
        mine.into_iter().map(|(_, kind, what)| (kind, what)).collect()
    });
    if version(dir) != before {
        for (kind, what) in done {
            write_journal(dir, kind, &what, by);
        }
        // The state this program made: what another program writes is told from it.
        keep_own(dir);
    }
    drop(door);
    drop(held);
    out
}

/// The store a call of this thread is at (see [`guarded`]): let go of also where the call panics.
struct Door<'a>(&'a Path);

impl<'a> Door<'a> {
    fn open(dir: &'a Path) -> Door<'a> {
        GUARDED.with(|g| g.borrow_mut().push(dir.to_path_buf()));
        Door(dir)
    }
}

impl Drop for Door<'_> {
    fn drop(&mut self) {
        GUARDED.with(|g| g.borrow_mut().retain(|d| d != self.0));
        DONE.with(|p| p.borrow_mut().retain(|(d, _, _)| d != self.0));
    }
}

/// A change of a store as one step: the state before it is kept (for [`undo`]) and comes
/// back if the change fails, leaving nothing behind (no step to redo, the version as it
/// was). Call it inside [`guarded`].
pub fn step<T>(dir: &Path, what: &str, f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    remember(dir, what)?;
    // While it is under way, what reads the store may read the state before it (see
    // [`underway`]): a whole state, the last one done.
    let busy = dir.join(UNDO).join(BUSY);
    let _ = fs::write(&busy, undo_steps(dir).last().map_or(String::new(), |n| n.to_string()));
    // (A panic is a change that failed: taken back like one, then passed on.)
    let out = match std::panic::catch_unwind(std::panic::AssertUnwindSafe(f)) {
        Ok(Ok(out)) => out,
        Err(panic) => {
            if roll_back(dir).is_ok() {
                let _ = fs::remove_file(&busy);
            }
            std::panic::resume_unwind(panic)
        }
        Ok(Err(e)) => {
            // (Where it cannot be taken back, `.busy` stays: the next change tries again, and a
            // reading reads the state before.)
            roll_back(dir).map_err(|err| half_changed(dir, &e, &err))?;
            let _ = fs::remove_file(&busy);
            return Err(e);
        }
    };
    let _ = fs::remove_file(&busy);
    Ok(out)
}

const BUSY: &str = ".busy";

/// While a change of the store is under way (by another call, which holds the store
/// alone): the state before it, kept for undo, to read instead of waiting (it is the last
/// whole state); and the version that state was.
pub fn underway(dir: &Path) -> Option<(PathBuf, u64)> {
    let n = fs::read_to_string(dir.join(UNDO).join(BUSY)).ok()?;
    let state = dir.join(UNDO).join(n.trim());
    (!n.trim().is_empty() && state.is_dir()).then(|| (state, version(dir).saturating_sub(1)))
}

/// Whether a reading of the store would have to wait: another call holds it alone.
pub fn held_alone(dir: &Path) -> bool {
    let Ok(file) = fs::OpenOptions::new().read(true).write(true).open(dir.join(UNDO).join(".lock")) else { return false };
    match file.try_lock_shared() {
        Ok(()) => {
            let _ = file.unlock();
            false
        }
        Err(_) => true,
    }
}

/// [`guarded`] and [`step`] together: the change of a store by `by`, refused if the
/// store is not at `seen`.
pub fn changed<T>(dir: &Path, by: &str, seen: Option<u64>, what: &str, f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    guarded(dir, Access::Alone, by, seen, || step(dir, what, f))
}

/// A file opened (again) into the store `dir`, made by `f`: a store that is there is
/// emptied but for its history and made anew as one step of it (it can be undone); a new
/// one is made beside its place and put there in one go, so two that open the same file
/// at the same time do not make one store of two halves.
pub fn opened<T>(dir: &Path, by: &str, what: &str, f: impl FnOnce(&Path) -> Result<T, String>) -> Result<T, String> {
    if dir.is_dir() {
        return changed(dir, by, None, what, || {
            for e in io(fs::read_dir(dir), "cannot read", dir)?.flatten().filter(|e| e.file_name() != UNDO) {
                let path = e.path();
                io(if path.is_dir() { fs::remove_dir_all(&path) } else { fs::remove_file(&path) }, "cannot remove", &path)?;
            }
            f(dir)
        });
    }
    let mut name = dir.file_name().map(|n| n.to_os_string()).unwrap_or_default();
    // (A name of its own for each: the time and a count; WebAssembly has no process ids.)
    static MADE: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
    let nanos = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_nanos());
    name.push(format!(".new~{nanos}-{}", MADE.fetch_add(1, std::sync::atomic::Ordering::Relaxed)));
    let fresh = dir.with_file_name(name);
    let _ = fs::remove_dir_all(&fresh);
    io(fs::create_dir_all(&fresh), "cannot make", &fresh)?;
    let out = f(&fresh);
    if out.is_err() {
        let _ = fs::remove_dir_all(&fresh);
        return out;
    }
    if fs::rename(&fresh, dir).is_err() {
        let _ = fs::remove_dir_all(&fresh);
        return Err(format!("{} was made meanwhile by someone else: open it", dir.display()));
    }
    sign(dir, by);
    keep_own(dir);
    out
}

/// Take back the last step without keeping anything to redo: a change that failed.
pub fn roll_back(dir: &Path) -> Result<(), String> {
    let undone = bring_back(dir, &dir.join(UNDO))?;
    if undone.is_some() {
        let _ = put(&dir.join(UNDO).join(VERSION), version(dir).saturating_sub(1).to_string());
    }
    Ok(())
}

/// Who works at this machine (for what a call does not say it is done by).
pub fn user() -> String {
    std::env::var("USER").or_else(|_| std::env::var("USERNAME")).unwrap_or_default()
}

/// Who made the last change, where it does not say so yet (see [`steps`]).
pub fn sign(dir: &Path, by: &str) {
    if let Some(last) = undo_steps(dir).pop() {
        let at = dir.join(UNDO).join(last.to_string()).join(".by");
        if !at.exists() && !by.is_empty() {
            let _ = fs::write(at, by);
        }
    }
}

/// When each change that can be undone was made (seconds since 1970) and by whom (""
/// if it does not say), the last first: one for each of [`undoable`].
pub fn steps(dir: &Path) -> Vec<(u64, String)> {
    let read = |n: &u64, name: &str| fs::read_to_string(dir.join(UNDO).join(n.to_string()).join(name)).unwrap_or_default();
    undo_steps(dir).iter().rev().map(|n| (read(n, ".at").trim().parse().unwrap_or(0), read(n, ".by"))).collect()
}

/// Write a file of a store: beside its place first, then into it in one step. What held
/// the file before (a state kept for [`undo`], which shares its files with the store)
/// keeps what it had.
pub fn put(path: &Path, bytes: impl AsRef<[u8]>) -> std::io::Result<()> {
    // The same bytes again: the file stays the one it is.
    if fs::read(path).is_ok_and(|was| was == bytes.as_ref()) {
        return Ok(());
    }
    let beside = beside(path);
    fs::write(&beside, bytes)?;
    synced(&beside)?;
    fs::rename(&beside, path)
}

/// What was written to `path` is on the disk (before it takes its place: a crash leaves no
/// empty file). WebAssembly has no disk of its own to wait for.
pub fn synced(path: &Path) -> std::io::Result<()> {
    #[cfg(not(target_family = "wasm"))]
    fs::OpenOptions::new().write(true).open(path)?.sync_all()?;
    #[cfg(target_family = "wasm")]
    let _ = path;
    Ok(())
}

/// Where a file is written before it takes its place (see [`put`]).
pub fn beside(path: &Path) -> PathBuf {
    let mut name = path.file_name().map(|n| n.to_os_string()).unwrap_or_default();
    name.push(".new~");
    path.with_file_name(name)
}

/// A file of a store as a file of a kept state: a copy that shares the blocks of the
/// file where the file system can (a clone: APFS, Btrfs, XFS; nothing is copied, and a
/// program that writes into the file later does not change the copy), else the same file
/// under another name (a hard link: a program that writes into it in place changes the
/// kept state too, see [`intact`]), else a copy.
fn keep_file(from: &Path, to: &Path) -> std::io::Result<()> {
    let _ = fs::remove_file(to);
    if std::env::var_os("XL_NO_CLONE").is_none() && clone(from, to) {
        return Ok(());
    }
    if fs::hard_link(from, to).is_ok() {
        return Ok(());
    }
    COPIED.store(true, std::sync::atomic::Ordering::Relaxed);
    fs::copy(from, to).map(|_| ())
}

/// A clone of `from` at `to` (see [`keep_file`]); false where the file system has none.
#[cfg(target_os = "macos")]
#[allow(unsafe_code, reason = "clonefile is a system call")]
fn clone(from: &Path, to: &Path) -> bool {
    use std::os::unix::ffi::OsStrExt;
    let (Ok(a), Ok(b)) = (std::ffi::CString::new(from.as_os_str().as_bytes()), std::ffi::CString::new(to.as_os_str().as_bytes())) else { return false };
    // SAFETY: both paths are NUL-terminated C strings that live through the call.
    unsafe { libc::clonefile(a.as_ptr(), b.as_ptr(), 0) == 0 }
}

#[cfg(target_os = "linux")]
#[allow(unsafe_code, reason = "FICLONE is an ioctl")]
fn clone(from: &Path, to: &Path) -> bool {
    use std::os::fd::AsRawFd;
    const FICLONE: libc::c_ulong = 0x4004_9409;
    let Ok(src) = fs::File::open(from) else { return false };
    let Ok(dst) = fs::File::create(to) else { return false };
    // SAFETY: both descriptors belong to files open for the whole call; FICLONE takes
    // the source descriptor as its argument.
    let ok = unsafe { libc::ioctl(dst.as_raw_fd(), FICLONE as _, src.as_raw_fd()) } == 0;
    // (The time goes with it, as with a clone of macOS: a kept file says whether it was
    // written since by its time.)
    let ok = ok && src.metadata().and_then(|m| m.modified()).and_then(|t| dst.set_modified(t)).is_ok();
    if !ok {
        drop(dst);
        let _ = fs::remove_file(to);
    }
    ok
}

#[cfg(not(any(target_os = "macos", target_os = "linux")))]
fn clone(_: &Path, _: &Path) -> bool {
    false
}

/// The files of a directory in another, as they are (see [`keep_file`]).
fn copy_all(from: &Path, to: &Path) -> std::io::Result<()> {
    fs::create_dir_all(to)?;
    for e in fs::read_dir(from)?.flatten() {
        let (path, name) = (e.path(), e.file_name());
        if path.is_dir() && name != UNDO {
            copy_all(&path, &to.join(&name))?;
        } else if path.is_file() {
            keep_file(&path, &to.join(&name))?;
        }
    }
    Ok(())
}

const FILES: &str = ".files";

/// The files of a kept state with their size and time, as they were kept: what tells
/// later whether a program wrote into one of them in place ([`intact`]).
fn list_files(dir: &Path, base: &Path, out: &mut String) {
    for e in fs::read_dir(dir).into_iter().flatten().flatten() {
        let path = e.path();
        let name = e.file_name();
        if path.is_dir() {
            list_files(&path, base, out);
        } else if !name.to_string_lossy().starts_with('.') {
            if let Ok(m) = fs::metadata(&path) {
                let time = m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_nanos());
                let rel = path.strip_prefix(base).unwrap_or(&path).to_string_lossy().replace('\\', "/");
                out.push_str(&format!("{rel}\t{}\t{time}\n", m.len()));
            }
        }
    }
}

/// Whether a kept state is as it was kept: no program wrote into one of its files in
/// place (which, where the files are hard links of the store's, changes the state kept
/// with them). A state kept before the list was written counts as intact.
pub fn intact(state: &Path) -> bool {
    // (Where every state is a whole copy of its own, as in the browser, nothing else
    // writes into it; and there times are those of loading.)
    if whole_copies() {
        return true;
    }
    let Ok(listed) = fs::read_to_string(state.join(FILES)) else { return true };
    let mut now = String::new();
    list_files(state, state, &mut now);
    let sorted = |t: &str| {
        let mut v: Vec<String> = t.lines().map(str::to_string).collect();
        v.sort();
        v
    };
    sorted(&listed) == sorted(&now)
}

fn steps_in(dir: &Path) -> Vec<u64> {
    let mut steps: Vec<u64> = fs::read_dir(dir).into_iter().flatten().flatten().filter_map(|e| e.file_name().to_str()?.parse().ok()).collect();
    steps.sort_unstable();
    steps
}

fn undo_steps(dir: &Path) -> Vec<u64> {
    steps_in(&dir.join(UNDO))
}

/// The state of `dir` as it is, kept as the next step of `stack`.
fn keep(dir: &Path, stack: &Path, what: &str) -> Result<(), String> {
    let steps = steps_in(stack);
    new_step(dir, stack, what, true)?;
    for old in steps.iter().rev().skip(199) {
        let _ = fs::remove_dir_all(stack.join(old.to_string()));
    }
    if COPIED.swap(false, std::sync::atomic::Ordering::Relaxed) {
        let _ = fs::write(dir.join(UNDO).join(".copies"), "");
    }
    // What the steps take, under its limit: the oldest go first (the last stays).
    let limit = undo_limit();
    let mut left = steps_in(stack);
    while left.len() > 1 && kept_bytes(dir) > limit {
        let _ = fs::remove_dir_all(stack.join(left.remove(0).to_string()));
    }
    Ok(())
}

/// The files of `from` as the next step of `stack`, a step only once it is whole. `list`:
/// its files are as they should be, and are listed so (see [`intact`]).
fn new_step(from: &Path, stack: &Path, what: &str, list: bool) -> Result<(), String> {
    let to = stack.join(steps_in(stack).last().map_or(0, |n| n + 1).to_string());
    let half = stack.join(HALF);
    let _ = fs::remove_dir_all(&half);
    io(copy_all(from, &half), "cannot keep a copy in", &half)?;
    if list {
        let _ = fs::remove_file(half.join(FILES));
        let mut listed = String::new();
        list_files(&half, &half, &mut listed);
        let _ = fs::write(half.join(FILES), listed);
    }
    io(fs::write(half.join(".what"), what), "cannot write in", &half)?;
    let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
    let _ = fs::write(half.join(".at"), now.to_string());
    let _ = fs::remove_file(half.join(".by"));
    io(fs::rename(&half, &to), "cannot keep a copy in", &to)
}

/// A step that is being made or taken away.
const HALF: &str = ".half";

/// That a file of a kept state had to be copied whole (see [`copies`]).
static COPIED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// The last step of `stack` in place of what `dir` holds; what the step was.
fn bring_back(dir: &Path, stack: &Path) -> Result<Option<String>, String> {
    let Some(last) = steps_in(stack).pop() else { return Ok(None) };
    let from = stack.join(last.to_string());
    let what = fs::read_to_string(from.join(".what")).unwrap_or_default();
    for e in io(fs::read_dir(dir), "cannot read", dir)?.flatten().filter(|e| e.file_name() != UNDO) {
        let path = e.path();
        io(if path.is_dir() { fs::remove_dir_all(&path) } else { fs::remove_file(&path) }, "cannot remove", &path)?;
    }
    io(copy_all(&from, dir), "cannot bring back", dir)?;
    for name in [".what", ".at", ".by", FILES] {
        let _ = fs::remove_file(dir.join(name));
    }
    // (No step any more before its files go one by one.)
    let half = stack.join(HALF);
    let _ = fs::remove_dir_all(&half);
    let _ = fs::remove_dir_all(if fs::rename(&from, &half).is_ok() { &half } else { &from });
    Ok(Some(what))
}

/// Keep the state of a store or directory of Parquet files as it is, to come back to
/// with [`undo`]; `what` says what is about to change. The last 200 states are kept
/// (each shares the files that did not change with the others). What was undone
/// before cannot be done again after a new change.
pub fn remember(dir: &Path, what: &str) -> Result<(), String> {
    let _ = fs::remove_dir_all(dir.join(UNDO).join(REDO));
    keep(dir, &dir.join(UNDO), what)?;
    count_up(dir);
    let kind = if what.starts_with("version ") {
        "restore"
    } else if what == "files from outside" {
        "outside"
    } else {
        "change"
    };
    journal(dir, kind, what);
    Ok(())
}

const JOURNAL: &str = "journal";

const SOURCES: &str = "sources.json";

const HELD: &str = "held.json";

/// The columns and cells that have a plan which did not hold when it last ran (a value it
/// is not right for: a wildcard in a criterion), with why: beside the notes, not in them
/// (the files are shared with the states kept for undo). `derived_only`: only the tables
/// made from others were calculated; what is said of the others stays.
pub(crate) fn note_held(dir: &Path, report: &crate::plans::Recalculation, files: &[(PathBuf, J)], derived_only: bool) {
    let planned = |region: &str, name: &str| {
        files.iter().filter(|(_, n)| n["region"] == region).flat_map(|(_, n)| n["columns"].as_array().cloned().unwrap_or_default()).any(|c| c["name"] == name && (c["plan"].is_u64() || c["each"].is_array()))
    };
    let mut all: serde_json::Map<String, J> = if derived_only { fs::read_to_string(dir.join(HELD)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default() } else { serde_json::Map::new() };
    for (region, name, _, why) in &report.kept {
        if planned(region, name) {
            all.insert(format!("{region}\t{name}"), json!(why));
        }
    }
    for (region, name) in &report.done {
        all.remove(&format!("{region}\t{name}"));
    }
    // Calculated but for some rows, which keep their values.
    for (region, name, rows, why) in &report.partly {
        all.insert(format!("{region}\t{name}"), json!({ "rows": rows, "why": why }));
    }
    if all.is_empty() {
        let _ = fs::remove_file(dir.join(HELD));
    } else {
        let _ = put(&dir.join(HELD), serde_json::to_string_pretty(&J::Object(all)).unwrap_or_default());
    }
}

/// That the data of tables (all: `None`) came from a file: its path, the time it was
/// written and its size, to tell later that the file is newer (see [`newer`]).
pub fn note_source(dir: &Path, tables: Option<&[String]>, file: &Path) {
    let mut all: serde_json::Map<String, J> = fs::read_to_string(dir.join(SOURCES)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    let names: Vec<String> = match tables {
        Some(t) => t.to_vec(),
        None => {
            let model = read_model(dir).ok();
            let mut n: Vec<String> = model.as_ref().and_then(|m| m["regions"].as_array().cloned()).unwrap_or_default().iter().filter_map(|r| r["name"].as_str().map(str::to_string)).collect();
            if n.is_empty() {
                n = fs::read_dir(dir).into_iter().flatten().flatten().filter_map(|e| e.file_name().to_str().and_then(|f| f.strip_suffix(".parquet")).map(str::to_string)).collect();
            }
            n
        }
    };
    let Ok(m) = fs::metadata(file) else { return };
    let at = m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_secs());
    // (The file was looked at: whatever else came from it is as of now too.)
    let same: Vec<String> = all.iter().filter(|(_, s)| s["file"].as_str() == Some(&*file.to_string_lossy())).map(|(n, _)| n.clone()).collect();
    for name in names.into_iter().chain(same) {
        all.insert(name, json!({ "file": file.to_string_lossy(), "at": at, "size": m.len() }));
    }
    let _ = put(&dir.join(SOURCES), serde_json::to_string_pretty(&J::Object(all)).unwrap_or_default());
}

/// The files the data of tables came from that were written since (a new month's file in
/// the same place): `[{file, tables}]`.
pub fn newer(dir: &Path) -> Vec<J> {
    let all: serde_json::Map<String, J> = fs::read_to_string(dir.join(SOURCES)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    let mut out: Vec<(String, Vec<String>)> = Vec::new();
    for (table, s) in &all {
        let Some(file) = s["file"].as_str() else { continue };
        let Ok(m) = fs::metadata(file) else { continue };
        let at = m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_secs());
        if Some(at) != s["at"].as_u64() || Some(m.len()) != s["size"].as_u64() {
            match out.iter_mut().find(|(f, _)| f == file) {
                Some((_, t)) => t.push(table.clone()),
                None => out.push((file.to_string(), vec![table.clone()])),
            }
        }
    }
    out.into_iter().map(|(file, tables)| json!({ "file": file, "tables": tables })).collect()
}

const OWN: &str = "own";

/// The store as this program left it, kept beside the history (clones or links of its
/// files): what another program writes into its files is told from it, and taken back.
/// Not where every state is a whole copy (there it would double the data).
fn keep_own(dir: &Path) {
    if copies(dir) || !dir.join(UNDO).is_dir() {
        return;
    }
    let own = dir.join(UNDO).join(OWN);
    let fresh = dir.join(UNDO).join("own.new~");
    let _ = fs::remove_dir_all(&fresh);
    if copy_all(dir, &fresh).is_err() {
        let _ = fs::remove_dir_all(&fresh);
        return;
    }
    let mut listed = String::new();
    list_files(&fresh, &fresh, &mut listed);
    let _ = fs::write(fresh.join(FILES), listed);
    let _ = fs::remove_dir_all(&own);
    let _ = fs::rename(&fresh, &own);
    COPIED.store(false, std::sync::atomic::Ordering::Relaxed);
}

/// The Parquet files of the store as they are (name, size, time).
fn parquet_now(dir: &Path) -> Vec<(String, String)> {
    let mut listed = String::new();
    list_files(dir, dir, &mut listed);
    listed
        .lines()
        .filter(|l| l.split('\t').next().is_some_and(|r| r.ends_with(".parquet") && !r.starts_with(".undo")))
        .filter_map(|l| l.split_once('\t').map(|(r, rest)| (r.to_string(), rest.to_string())))
        .collect()
}

/// Parquet files another program wrote, added or took away since this program last
/// changed the store: `{files: [...], discard: whether the state of before is still there
/// to go back to}`; `None` if there are none (or the store keeps no state of its own yet).
pub fn outside(dir: &Path) -> Option<J> {
    let own = dir.join(UNDO).join(OWN);
    let listed = fs::read_to_string(own.join(FILES)).ok()?;
    let was: Vec<(String, String)> = listed.lines().filter(|l| l.split('\t').next().is_some_and(|r| r.ends_with(".parquet"))).filter_map(|l| l.split_once('\t').map(|(r, rest)| (r.to_string(), rest.to_string()))).collect();
    let now = parquet_now(dir);
    let mut files: Vec<String> = now.iter().filter(|n| !was.contains(n)).map(|n| n.0.clone()).collect();
    files.extend(was.iter().filter(|w| !now.iter().any(|n| n.0 == w.0)).map(|w| w.0.clone()));
    files.sort();
    files.dedup();
    if files.is_empty() {
        return None;
    }
    Some(json!({ "files": files, "discard": intact(&own) }))
}

/// What another program wrote, kept: a step of the history (undo goes back to the state
/// this program had left), and the store calculated with it.
pub fn keep_outside(b: &dyn Backend, dir: &Path) -> Result<(), String> {
    let own = dir.join(UNDO).join(OWN);
    let stack = dir.join(UNDO);
    let _ = fs::remove_dir_all(stack.join(REDO));
    // (A state another program wrote into keeps its list, which says that it did.)
    new_step(&own, &stack, "files from outside", intact(&own))?;
    count_up(dir);
    journal(dir, "outside", "files from outside");
    if paths(dir).1.exists() {
        mark_pending(dir);
    } else {
        crate::tables::recalculate(b, dir)?;
    }
    Ok(())
}

/// What another program wrote, taken back: the files as this program left them.
pub fn discard_outside(dir: &Path) -> Result<(), String> {
    let own = dir.join(UNDO).join(OWN);
    let Some(changed) = outside(dir) else { return Ok(()) };
    if changed["discard"] != true {
        return Err(crate::said::said("lost_state", &[], "the state before cannot be brought back: another program wrote into the files in place, which changed the state kept with them"));
    }
    for rel in changed["files"].as_array().into_iter().flatten().filter_map(|f| f.as_str()) {
        let (from, to) = (own.join(rel), dir.join(rel));
        if from.exists() {
            io(fs::copy(&from, beside(&to)), "cannot bring back", &to)?;
            io(fs::rename(beside(&to), &to), "cannot bring back", &to)?;
        } else {
            let _ = fs::remove_file(&to);
        }
    }
    keep_own(dir);
    Ok(())
}

/// A line of the journal of `dir` (see [`journal_of`]): at once where no call holds the
/// store, else when the call is done (with who did it, and only if it did change it).
fn journal(dir: &Path, kind: &'static str, what: &str) {
    if GUARDED.with(|g| g.borrow().iter().any(|d| d == dir)) {
        DONE.with(|p| p.borrow_mut().push((dir.to_path_buf(), kind, what.to_string())));
    } else {
        write_journal(dir, kind, what, &user());
    }
}

fn write_journal(dir: &Path, kind: &str, what: &str, by: &str) {
    use std::io::Write;
    let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
    let line = json!({ "version": version(dir), "at": now, "by": by, "what": what, "kind": kind }).to_string();
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(dir.join(UNDO).join(JOURNAL)) {
        let _ = writeln!(f, "{line}");
    }
}

/// What was done to the store, the last first (at most `most`): each with the `version`
/// it made, when (`at`, seconds since 1970), `by` whom, `what`, and its `kind`: `change`,
/// `undo`, `redo`, `restore` (a version brought back) or `outside` (files another
/// program wrote, taken in). The journal is only added to; undo does not take lines out.
pub fn journal_of(dir: &Path, most: usize) -> Vec<J> {
    let text = fs::read_to_string(dir.join(UNDO).join(JOURNAL)).unwrap_or_default();
    text.lines().rev().filter_map(|l| serde_json::from_str(l).ok()).take(most).collect()
}

const VERSIONS: &str = "versions";

/// The name of a version: that of one folder, nothing that leads elsewhere.
fn version_name(name: &str) -> Result<&str, String> {
    if name.is_empty() || name.chars().count() > 60 || name.starts_with('.') || name.chars().any(|c| c.is_control() || matches!(c, '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|')) {
        return Err(crate::said::said("version_name", &[name], format!("{name:?} cannot be the name of a version: 1 to 60 characters, none of / \\ : * ? \" < > |, not a point first")));
    }
    Ok(name)
}

/// Keep the store as it is under a name, to come back to with [`restore`] (not one of
/// the steps of undo, and not counted in what they may take).
pub fn mark(dir: &Path, name: &str, by: &str) -> Result<(), String> {
    let name = version_name(name.trim())?;
    let to = dir.join(UNDO).join(VERSIONS).join(name);
    if to.exists() {
        return Err(crate::said::said("version_exists", &[name], format!("there is a version {name:?} already")));
    }
    io(copy_all(dir, &to), "cannot keep a copy in", &to)?;
    // (Where the page keeps it, the files get other times on their way out of it.)
    if !whole_copies() {
        let mut listed = String::new();
        list_files(&to, &to, &mut listed);
        let _ = fs::write(to.join(FILES), listed);
    }
    let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs());
    let _ = fs::write(to.join(".at"), now.to_string());
    let _ = fs::write(to.join(".by"), by);
    let _ = fs::write(to.join(".what"), name);
    Ok(())
}

/// The versions kept of the store (see [`mark`]), the last first: `name`, `at`, `by`.
pub fn versions(dir: &Path) -> Vec<J> {
    let root = dir.join(UNDO).join(VERSIONS);
    let read = |n: &Path, f: &str| fs::read_to_string(n.join(f)).unwrap_or_default();
    let mut out: Vec<J> = fs::read_dir(&root)
        .into_iter()
        .flatten()
        .flatten()
        .filter(|e| e.path().is_dir())
        .map(|e| json!({ "name": e.file_name().to_string_lossy(), "at": read(&e.path(), ".at").trim().parse::<u64>().unwrap_or(0), "by": read(&e.path(), ".by") }))
        .collect();
    out.sort_by(|a, b| b["at"].as_u64().cmp(&a["at"].as_u64()).then_with(|| a["name"].as_str().cmp(&b["name"].as_str())));
    out
}

/// The version `name` in place of what the store holds. Call it as a change ([`changed`]
/// with the step `version <name>`): it can be undone, and the version stays.
pub fn restore(dir: &Path, name: &str) -> Result<(), String> {
    let from = dir.join(UNDO).join(VERSIONS).join(version_name(name)?);
    if !from.is_dir() {
        let have: Vec<String> = versions(dir).iter().filter_map(|v| v["name"].as_str().map(str::to_string)).collect();
        return Err(crate::said::said("no_version", &[name], format!("there is no version {name:?}; there are {have:?}")));
    }
    if !intact(&from) {
        return Err(crate::said::said("damaged_step", &[name], format!("the version {name:?} cannot be brought back: another program wrote into the files of the data in place")));
    }
    for e in io(fs::read_dir(dir), "cannot read", dir)?.flatten().filter(|e| e.file_name() != UNDO) {
        let path = e.path();
        io(if path.is_dir() { fs::remove_dir_all(&path) } else { fs::remove_file(&path) }, "cannot remove", &path)?;
    }
    io(copy_all(&from, dir), "cannot bring back", dir)?;
    for name in [".what", ".at", ".by", FILES] {
        let _ = fs::remove_file(dir.join(name));
    }
    Ok(())
}

/// How many bytes the steps kept for undo and redo take (versions not counted): each file
/// once, however many states share it (a clone or a link costs nothing more; a file of
/// the same name, size and time is taken to be shared).
pub fn kept_bytes(dir: &Path) -> u64 {
    let mut seen = std::collections::HashSet::new();
    let mut total = 0u64;
    let undo = dir.join(UNDO);
    for stack in [undo.clone(), undo.join(REDO)] {
        for n in steps_in(&stack) {
            for line in fs::read_to_string(stack.join(n.to_string()).join(FILES)).unwrap_or_default().lines() {
                let parts: Vec<&str> = line.split('\t').collect();
                if let [rel, size, time] = parts.as_slice() {
                    if seen.insert((rel.to_string(), size.to_string(), time.to_string())) {
                        total += size.parse::<u64>().unwrap_or(0);
                    }
                }
            }
        }
    }
    total
}

/// What the steps of undo may take at most (`XL_UNDO_BYTES`, else 2 GB), besides the
/// count of 200.
fn undo_limit() -> u64 {
    std::env::var("XL_UNDO_BYTES").ok().and_then(|v| v.parse().ok()).unwrap_or(2_000_000_000)
}

/// Whether the history of `dir` keeps whole copies of its files (the file system has
/// neither clones nor links): then each step takes as much as the data.
pub fn copies(dir: &Path) -> bool {
    whole_copies() || dir.join(UNDO).join(".copies").exists()
}

/// Whether the place the files are kept in holds each state as a whole copy of its own
/// (`XL_WHOLE_COPIES`, as the page in the browser says).
fn whole_copies() -> bool {
    std::env::var_os("XL_WHOLE_COPIES").is_some()
}

/// The state of a store before one of its last changes (`back` 1: before the last one),
/// as a store of its own to read; `None` if so many changes are not kept.
pub fn before(dir: &Path, back: usize) -> Option<PathBuf> {
    let step = *undo_steps(dir).iter().rev().nth(back.checked_sub(1)?)?;
    Some(dir.join(UNDO).join(step.to_string()))
}

/// What `f` makes of a copy of the store, which is gone afterwards: the store stays as
/// it is, whatever `f` does (the copy shares the files it does not change).
pub fn tried<T>(dir: &Path, f: impl FnOnce(&Path) -> Result<T, String>) -> Result<T, String> {
    // (A place of its own for each: tries may run beside each other, as readings do.)
    static TRIES: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
    let nanos = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_nanos());
    let copy = dir.join(UNDO).join(format!("try-{nanos}-{}", TRIES.fetch_add(1, std::sync::atomic::Ordering::Relaxed)));
    let _ = fs::remove_dir_all(&copy);
    io(copy_all(dir, &copy), "cannot keep a copy in", &copy)?;
    let out = f(&copy);
    let _ = fs::remove_dir_all(&copy);
    out
}

/// What can be undone, the last change first.
pub fn undoable(dir: &Path) -> Vec<String> {
    undo_steps(dir).iter().rev().map(|n| fs::read_to_string(dir.join(UNDO).join(n.to_string()).join(".what")).unwrap_or_default()).collect()
}

/// What was undone and can be done again, the last first.
pub fn redoable(dir: &Path) -> Vec<String> {
    let stack = dir.join(UNDO).join(REDO);
    steps_in(&stack).iter().rev().map(|n| fs::read_to_string(stack.join(n.to_string()).join(".what")).unwrap_or_default()).collect()
}

/// Bring back the state before the last change (see [`remember`]). Returns what was
/// undone, or `None` if there is nothing to undo. [`redo`] does it again.
pub fn undo(dir: &Path) -> Result<Option<String>, String> {
    let Some(last) = undo_steps(dir).pop() else { return Ok(None) };
    let what = fs::read_to_string(dir.join(UNDO).join(last.to_string()).join(".what")).unwrap_or_default();
    if !intact(&dir.join(UNDO).join(last.to_string())) {
        return Err(crate::said::said("damaged_step", &[&what], format!("the state before {what:?} cannot be brought back: another program wrote into the files of the data in place, which changed the state kept with them (this file system keeps no copies of its own)")));
    }
    keep(dir, &dir.join(UNDO).join(REDO), &what)?;
    count_up(dir);
    journal(dir, "undo", &what);
    bring_back(dir, &dir.join(UNDO))
}

/// Do again what [`undo`] took back last. Returns what it was, or `None`.
pub fn redo(dir: &Path) -> Result<Option<String>, String> {
    let stack = dir.join(UNDO).join(REDO);
    let Some(last) = steps_in(&stack).pop() else { return Ok(None) };
    let what = fs::read_to_string(stack.join(last.to_string()).join(".what")).unwrap_or_default();
    keep(dir, &dir.join(UNDO), &what)?;
    count_up(dir);
    journal(dir, "redo", &what);
    bring_back(dir, &stack)
}

/// The tables of a store or of a plain directory of Parquet files, as their notes
/// describe them: for each its `name`, `kind`, `sheet` and `ref` (where it is from) and
/// its `columns` (of single cells: the cells), each with `name`, `dtype`, and if
/// calculated its `formula` and `logic`, what it `reads`, `state` (`calculated`: worked
/// out from the data alone; `kept`: only the workbook can work it out, `why` says why)
/// and the `exceptions` of its rows.
pub fn tables(b: &dyn Backend, dir: &Path) -> Result<Vec<J>, String> {
    let read = |input: &J| -> Option<String> {
        let name = |v: &J| v.as_str().map(str::to_string);
        if let Some(c) = name(&input["column"]) {
            return Some(c);
        }
        if let Some([region, cell]) = input["cell"].as_array().map(Vec::as_slice) {
            return Some(format!("{}.{}", name(region)?, name(cell)?));
        }
        if let Some([region, columns]) = input["range"]["columns"].as_array().map(Vec::as_slice) {
            return Some(format!("{}[{}]", name(region)?, columns.as_array()?.iter().filter_map(name).collect::<Vec<_>>().join(", ")));
        }
        name(&input["cell"])
    };
    let item = |c: &J| {
        let mut o = json!({ "name": c["name"], "dtype": c["dtype"] });
        for key in ["cell", "formula", "why", "polars", "expr", "derived", "format", "about", "align", "wrap", "check", "rules", "via"] {
            if !c[key].is_null() {
                o[key] = c[key].clone();
            }
        }
        if let Some(e) = c["expr"].as_str() {
            // An expression of Polars: it is its own logic, and always worked out.
            o["logic"] = json!(e);
            o["state"] = json!("calculated");
        }
        if let Some(f) = c["formula"].as_str() {
            o["logic"] = json!(c["logic"].as_str().unwrap_or(f));
            o["state"] = json!(if c["plan"].is_null() && c["each"].is_null() { "kept" } else { "calculated" });
            let mut reads: Vec<String> = c["inputs"].as_array().into_iter().flatten().filter_map(read).collect();
            reads.dedup();
            o["reads"] = json!(reads);
        }
        if let Some(list) = c["exceptions"].as_array() {
            o["exceptions"] = list.iter().map(|e| json!({ "row": e["row"], "logic": e["logic"].as_str().or(e["formula"].as_str()) })).collect();
        }
        o
    };
    // A plan that did not hold when it last ran: the column is kept, and why is said.
    let held: serde_json::Map<String, J> = fs::read_to_string(dir.join(HELD)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    Ok(noted_files(b, dir)?
        .iter()
        .map(|(path, note)| {
            let region = note["region"].as_str().unwrap_or_default();
            let columns: Vec<J> = note["columns"]
                .as_array()
                .into_iter()
                .flatten()
                .map(|c| {
                    let mut o = item(c);
                    match c["name"].as_str().and_then(|n| held.get(&format!("{region}\t{n}"))) {
                        // Some rows only: they keep their values (the workbook calculates them).
                        Some(J::Object(part)) => {
                            o["held_rows"] = part["rows"].clone();
                            o["held_why"] = part["why"].clone();
                        }
                        Some(why) => {
                            o["state"] = json!("kept");
                            o["why"] = why.clone();
                            o["held"] = json!(true);
                        }
                        None => {}
                    }
                    o
                })
                .collect();
            let mut table = json!({
                "name": note["region"], "kind": note["kind"], "sheet": note["sheet"], "ref": note["ref"],
                "file": path.strip_prefix(dir).unwrap_or(path).display().to_string(),
                "columns": columns,
            });
            // What the table says beside its data (crate::tables::TABLE_PROPS), its key, the
            // relations to other tables and its measures.
            for key in ["about", "style", "row_rules", "key", "relations", "measures", "query"] {
                if !note[key].is_null() {
                    table[key] = note[key].clone();
                }
            }
            // A table made from others: how.
            if note["derived"].is_object() {
                table["derived"] = note["derived"].clone();
                // Why it could not be made anew (it keeps the rows it had).
                if !note["failed"].is_null() {
                    table["failed"] = note["failed"].clone();
                }
            }
            table
        })
        .collect())
}

/// Whether a logic (structured form) can be the formula of a column or cell of a
/// region of the store: `Err` says what is wrong with it.
pub fn check_logic(dir: &Path, region: &str, name: &str, logic: &str) -> Result<(), String> {
    if let Some(stack) = stack_named(dir, region) {
        return stack.members.iter().try_for_each(|m| check_logic(dir, &m.region, name, logic));
    }
    let (wb, _) = read_workbook(dir)?;
    let found = regions_of(dir, &wb);
    let r = found.iter().find(|r| r.name == region).ok_or_else(|| format!("no region named {region:?}; the regions are {:?}", found.iter().map(|r| r.name.as_str()).collect::<Vec<_>>()))?;
    let row = match r.kind {
        RegionKind::Cells => r.cells.iter().find(|c| c.name == name).map(|c| c.row),
        _ => r.columns.iter().find(|c| c.name == name).and_then(|_| r.data_rows().map(|x| x.0)),
    };
    let have: Vec<&str> = if r.kind == RegionKind::Cells { r.cells.iter().map(|c| c.name.as_str()).collect() } else { r.columns.iter().map(|c| c.name.as_str()).collect() };
    let row = row.ok_or_else(|| format!("{region:?} has no column or cell {name:?}; it has {have:?}"))?;
    unstructured(logic, &found, r, row, &wb).map(|_| ())
}

/// Give a column or cell the logic (structured form) as its formula, filled down a
/// table's column; `None` makes it a value again (the one it has).
pub(crate) fn set_logic(wb: &mut Workbook, all: &[Region], region: &Region, item: &str, logic: Option<&str>) -> Result<(), String> {
    let s = region.area.sheet;
    let targets: Vec<(u32, u32)> = match region.kind {
        RegionKind::Cells => {
            let cell = region.cells.iter().find(|c| c.name == item).ok_or_else(|| format!("{:?} has no cell {item:?}", region.name))?;
            vec![(cell.row, cell.col)]
        }
        _ => {
            let col = region.columns.iter().find(|c| c.name == item).ok_or_else(|| format!("{:?} has no column {item:?}", region.name))?;
            let (first, last) = region.data_rows().ok_or_else(|| format!("{:?} has no rows", region.name))?;
            // The rows that are exceptions of the column stay what they are.
            (first..=last).filter(|r| col.exception(*r).is_none()).map(|r| (r, col.col)).collect()
        }
    };
    if targets.is_empty() {
        return Ok(());
    }
    let first = match logic {
        Some(l) => Some(xl_formula::parse(&unstructured(l, all, region, targets[0].0, wb)?).map_err(|e| format!("{l:?}: {e:?}"))?),
        None => None,
    };
    let at: HashMap<(u32, u32, u32), usize> = (0..wb.cells.len()).map(|i| ((wb.cells.sheet[i], wb.cells.row[i], wb.cells.col[i]), i)).collect();
    for (r, col) in targets.iter() {
        let k = r - targets[0].0;
        let i = match at.get(&(s, *r, *col)) {
            Some(&i) => i,
            None => {
                wb.cells.push_raw(s, *r, *col, Kind::Blank, 0.0, None, None, 0);
                wb.cells.len() - 1
            }
        };
        wb.cells.formula[i] = first.as_ref().map(|e| e.shifted(k as i64, 0).to_string());
        wb.cells.array_ref[i] = None;
    }
    Ok(())
}

/// Bring a store up to date: logic changed in the model and the data of the Parquet
/// files go into the workbook, every formula is calculated, and workbook, Parquet
/// files and model are written anew.
pub fn run(b: &dyn Backend, dir: &Path) -> Result<RunReport, String> {
    run_with(b, dir, &[])
}

/// Set cells of a store's workbook as typed into them (see [`crate::apply::set_cells`]):
/// `cells` are (sheet, address, input). The store is run with them ([`run`]), so data,
/// model and workbook agree afterwards; what the cells mean for the regions is found anew.
pub fn set_cells(b: &dyn Backend, dir: &Path, cells: &[(String, String, J)]) -> Result<RunReport, String> {
    run_with(b, dir, cells)
}

/// With `XL_PROFILE` set, the steps of a run say how long they took (on stderr).
struct Steps(Option<(std::time::Instant, String)>);

impl Steps {
    fn new(what: &str) -> Steps {
        Steps(std::env::var_os("XL_PROFILE").map(|_| (std::time::Instant::now(), what.to_string())))
    }
    fn mark(&mut self, step: &str) {
        if let Some((t, what)) = &mut self.0 {
            eprintln!("{what}: {step} {:.2} s", t.elapsed().as_secs_f64());
            *t = std::time::Instant::now();
        }
    }
}

fn run_with(b: &dyn Backend, dir: &Path, cells: &[(String, String, J)]) -> Result<RunReport, String> {
    let mut steps = Steps::new("run");
    let wanted = read_model(dir)?;
    let (mut wb, bytes) = workbook_to_change(dir)?;
    steps.mark("read the workbook");
    let mut report = RunReport::default();
    // 1. Logic the model states differently from the workbook.
    let tables = known(&wanted, &wb);
    let found = regions_like(&wb, &tables);
    let empty = Vec::new();
    for m in wanted["regions"].as_array().unwrap_or(&empty) {
        let Some(name) = m["name"].as_str() else { continue };
        let region = found.iter().find(|r| r.name == name).ok_or_else(|| format!("{MODEL} names a region {name:?} the workbook does not have; its regions are {:?} (regions cannot be added or renamed in the model)", found.iter().map(|r| r.name.as_str()).collect::<Vec<_>>()))?;
        let items = m["columns"].as_array().or(m["cells"].as_array()).unwrap_or(&empty);
        for it in items {
            let Some(item) = it["name"].as_str() else { continue };
            let have: Option<(Option<&str>, Option<&str>)> = match region.kind {
                RegionKind::Cells => region.cells.iter().find(|c| c.name == item).map(|c| (c.logic.as_deref(), c.formula.as_deref())),
                _ => region.columns.iter().find(|c| c.name == item).map(|c| (c.logic.as_deref(), c.formula.as_deref())),
            };
            let Some((logic, formula)) = have else {
                return Err(format!("{MODEL}: {name:?} has no column or cell {item:?} in the workbook (columns and cells cannot be added or renamed in the model)"));
            };
            let want = it["logic"].as_str().map(|l| l.trim().trim_start_matches('=')).filter(|l| !l.is_empty());
            if want != logic.or(formula) {
                set_logic(&mut wb, &found, region, item, want).map_err(|why| format!("{MODEL}, {name}[{item}]: {why}"))?;
                report.logic_changed.push((name.to_string(), item.to_string()));
            }
        }
    }
    steps.mark("logic of the model");
    // 2. The data: what is not calculated, from the Parquet files.
    let mut items = Vec::new();
    let mut was = Vec::new();
    // (The regions as found above, unless logic was set into the workbook since.)
    let regions = if report.logic_changed.is_empty() { found } else { regions_like(&wb, &tables) };
    for region in regions {
        let path = dir.join(file_name(&region.name));
        if path.exists() {
            let df = read_parquet(b, &path)?;
            let note = b.read_note(&path).ok().flatten().and_then(|n| serde_json::from_str::<J>(&n).ok());
            was.push((region.name.clone(), note, frame_mark(&df)));
            let df = if region.kind == RegionKind::Cells { wide(df).map_err(|why| format!("{}: {why}", region.name))? } else { df };
            items.push((region, df));
        }
    }
    // Where the regions lie afterwards: they stay what they are, by name and by kind.
    steps.mark("read the data");
    let tables: Vec<Known> = crate::apply::write_regions(&mut wb, &items)?.iter().map(Known::from).collect();
    steps.mark("data into the workbook");
    let mut typed = Vec::new();
    for (sheet, at, input) in cells {
        let s = wb.sheets.iter().position(|x| x.name.eq_ignore_ascii_case(sheet)).ok_or_else(|| format!("no sheet named {sheet:?}; the sheets are {:?}", wb.sheets.iter().map(|x| x.name.as_str()).collect::<Vec<_>>()))?;
        let cell = xl_formula::parse_cell_ref(&at.replace('$', "")).ok_or_else(|| format!("{at:?} is not the address of a cell; write it like B7"))?;
        if let Some(f) = input.as_str().and_then(|t| t.strip_prefix('=')).filter(|f| !f.is_empty()) {
            xl_formula::parse(f).map_err(|e| format!("{sheet}!{at}: the formula ={f} cannot be read: {e:?}"))?;
        }
        typed.push((s as u32, cell.row - 1, cell.col - 1, input.clone()));
    }
    crate::apply::set_cells(&mut wb, &typed);
    // 3. Calculate, and write everything anew.
    let (done, calc) = crate::lift::calculate_with(b.executor(), &wb);
    steps.mark("calculate");
    report.formula_cells = calc.formula_cells;
    report.computed = calc.computed;
    report.not_computed = calc.not_computed.clone().into_iter().collect();
    report.uncomputed = calc
        .uncomputed
        .iter()
        .take(50)
        .map(|(i, why)| {
            let c = &done.cells;
            let at = format!("{}!{}{}", done.sheets[c.sheet[*i] as usize].name, xl_formula::col_name(c.col[*i] + 1), c.row[*i] + 1);
            (at, c.formula[*i].clone().unwrap_or_default(), why.clone())
        })
        .collect();
    // What would be no region any more, and what would be one now: the sheet reads
    // differently (a table that touches what is beside it is read as one with it, rows
    // that come in tear apart what runs beside the table). With new data alone that is
    // not what was asked for, and the store stays as it is.
    let after = regions_like(&done, &tables);
    steps.mark("regions afterwards");
    let before: Vec<&str> = wanted["regions"].as_array().into_iter().flatten().filter_map(|r| r["name"].as_str()).collect();
    report.regions_gone = before.iter().filter(|n| !after.iter().any(|r| r.name == **n)).map(|n| n.to_string()).collect();
    report.regions_new = after.iter().filter(|r| !before.contains(&r.name.as_str())).map(|r| r.name.clone()).collect();
    if cells.is_empty() && (pending(dir) || outside(dir).is_some()) && !(report.regions_gone.is_empty() && report.regions_new.is_empty()) {
        return Err(crate::said::said("regions_change", &[], format!("with this data the workbook would not be built as it was: its regions would be others (no more: {:?}; new: {:?}). A table that gets more or fewer rows moves what lies below it, and here that joins or tears apart what lies beside or below it. Nothing was changed; give the table another number of rows, or make room for it in the workbook", report.regions_gone, report.regions_new)));
    }
    // The first run after the file was opened: what the engine calculates against what
    // Excel stored in the file (later runs compare the engine with itself).
    if !dir.join(ARRIVAL).exists() {
        let _ = put(&dir.join(ARRIVAL), serde_json::to_string_pretty(&arrival(&wb, &done, &calc, &bytes, &after)).unwrap_or_default());
    }
    let (out, kept_base) = xl_cells::update_bytes_report(bytes, &done).map_err(|e| e.to_string())?;
    report.kept_base = kept_base;
    steps.mark("write the workbook");
    report.regions = save(b, dir, &done, &out, &after, &was)?;
    write_outside(b, dir);
    steps.mark("save data, notes and lifted plans");
    // What was written is what the next reading of the workbook gets.
    // (In the order of a workbook read from its file: what reads it next sees the same.)
    if let Some(time) = time_of(&dir.join(WORKBOOK)) {
        let mut done = done;
        done.cells.in_order();
        keep_read(dir.join(WORKBOOK), time, std::sync::Arc::new(done));
    }
    // What is no region any more (after cells were typed into) leaves no file behind.
    for gone in &report.regions_gone {
        let _ = fs::remove_file(dir.join(file_name(gone)));
    }
    let _ = fs::remove_file(dir.join(PENDING));
    // (The workbook calculated it all: no plan is said to have not held.)
    let _ = fs::remove_file(dir.join(HELD));
    // The tables made from the workbook's (analyses) follow them.
    crate::tables::rederive(b, dir)?;
    steps.mark("tables made from others");
    Ok(report)
}

/// What a store says of the workbook it was opened from (written by its first run):
/// how many calculated values agree with what Excel stored, which do not, and what the
/// file holds that is not shown here (charts, pivot tables, macros, queries).
pub const ARRIVAL: &str = "arrival.json";

fn arrival(stored: &Workbook, done: &Workbook, calc: &crate::lift::Calculation, bytes: &[u8], regions: &[crate::regions::Region]) -> J {
    let left: HashSet<usize> = calc.uncomputed.iter().map(|(i, _)| *i).collect();
    let at = crate::frame::cell_index(done);
    let (mut same, mut differ, mut open) = (0u64, Vec::new(), 0u64);
    let (s, d) = (&stored.cells, &done.cells);
    for i in 0..s.len() {
        if s.formula[i].is_none() {
            continue;
        }
        let Some(&k) = at.get(&(s.sheet[i], s.row[i], s.col[i])) else { continue };
        let (was, now) = (s.value(i), d.value(k));
        if left.contains(&k) || matches!(was, xl_cells::Value::Blank) {
            open += 1;
            continue;
        }
        #[allow(clippy::float_cmp, reason = "equal numbers, infinities among them, agree")]
        let agree = match (&was, &now) {
            (xl_cells::Value::Number(x), xl_cells::Value::Number(y)) => x == y || (x - y).abs() <= 1e-9 * x.abs().max(y.abs()),
            (a, b) => a == b,
        };
        if agree {
            same += 1;
        } else {
            let name = format!("{}!{}{}", done.sheets[d.sheet[k] as usize].name, xl_formula::col_name(d.col[k] + 1), d.row[k] + 1);
            differ.push(json!({ "cell": name, "excel": shown_value(&was), "here": shown_value(&now) }));
        }
    }
    let names: Vec<String> = xl_opc::Package::open(bytes.to_vec()).map(|p| p.part_names().map(str::to_string).collect()).unwrap_or_default();
    let count = |pre: &str| names.iter().filter(|n| n.trim_start_matches('/').starts_with(pre)).count();
    let functions: Vec<J> = calc.not_computed.iter().filter(|(why, _)| why.starts_with("function ")).map(|(why, n)| json!({ "why": why, "cells": n })).collect();
    json!({
        "same": same,
        "different": differ.len(),
        "first_different": differ.into_iter().take(20).collect::<Vec<_>>(),
        "not_compared": open,
        "charts": count("xl/charts/chart"),
        "pivots": count("xl/pivotTables/pivotTable"),
        // Each pivot table: what it is made from, and whether it can be an analysis here.
        "pivot_tables": crate::pivots::offered(
            crate::pivots::read(bytes),
            &regions.iter().map(|r| (r.name.clone(), done.sheets[r.area.sheet as usize].name.clone(), r.range())).collect::<Vec<_>>(),
            &crate::pivots::excel_tables(stored),
        ),
        "macros": names.iter().any(|n| n.ends_with("vbaProject.bin")),
        "queries": count("xl/queryTables/") + count("xl/connections.xml"),
        "functions": functions,
    })
}

fn shown_value(v: &xl_cells::Value) -> J {
    match v {
        xl_cells::Value::Number(n) => json!(n),
        xl_cells::Value::Text(t) | xl_cells::Value::Error(t) => json!(t),
        xl_cells::Value::Bool(b) => json!(b),
        xl_cells::Value::Blank => J::Null,
    }
}

/// A copy of a sheet in the workbook `wb`, as its last sheet: cells with values, formulas
/// and formats, merged ranges, widths and heights, validations and conditional formats.
/// Excel tables, pictures and charts of the sheet are not copied. Returns its index.
pub fn copy_sheet(wb: &mut Workbook, from: u32, name: &str) -> u32 {
    let to = wb.sheets.len() as u32;
    let mut sheet = wb.sheets[from as usize].clone();
    sheet.name = name.to_string();
    sheet.origin = None;
    sheet.tables.clear();
    sheet.drawings.clear();
    // A code name is unique in a workbook.
    for (element, xml) in sheet.extra.iter_mut().filter(|(e, _)| e == "sheetPr") {
        let _ = element;
        if let Some(at) = xml.find(" codeName=\"") {
            if let Some(end) = xml[at + 11..].find('"') {
                xml.replace_range(at..at + 11 + end + 1, "");
            }
        }
    }
    wb.sheets.push(sheet);
    let c = &mut wb.cells;
    for i in (0..c.len()).filter(|&i| c.sheet[i] == from).collect::<Vec<_>>() {
        c.push_raw(to, c.row[i], c.col[i], c.kind[i], c.num[i], c.text[i].clone(), c.formula[i].clone(), c.style[i]);
        let n = c.len() - 1;
        c.float_text[n] = c.float_text[i];
        c.array_ref[n] = c.array_ref[i].clone();
        c.rich[n] = c.rich[i].clone();
        c.iso[n] = c.iso[i];
    }
    to
}

/// Add a sheet to a store's workbook as a copy of the sheet `like` (see [`copy_sheet`]):
/// one more sheet of a stack, with the layout and the formulas of the one copied and its
/// data, to be replaced. Changes not yet run stay as they are. Returns the regions of
/// the new sheet.
pub fn add_sheet(b: &dyn Backend, dir: &Path, like: &str, name: &str) -> Result<Vec<String>, String> {
    let (mut wb, bytes) = read_workbook(dir)?;
    let have: Vec<String> = wb.sheets.iter().map(|s| s.name.clone()).collect();
    let from = have.iter().position(|s| s.eq_ignore_ascii_case(like)).ok_or_else(|| format!("no sheet named {like:?}; the sheets are {have:?}"))? as u32;
    let name = name.trim();
    if name.is_empty() || name.chars().count() > 31 || name.contains(['[', ']', ':', '*', '?', '/', '\\']) || name.starts_with('\'') || name.ends_with('\'') {
        return Err(format!("{name:?} cannot be the name of a sheet: 1 to 31 characters, none of [ ] : * ? / \\, no ' at either end"));
    }
    if have.iter().any(|s| s.eq_ignore_ascii_case(name)) {
        return Err(format!("there is a sheet named {name:?} already; the sheets are {have:?}"));
    }
    let tables = known(&read_model(dir)?, &wb);
    let before: HashSet<String> = regions_like(&wb, &tables).into_iter().map(|r| r.name).collect();
    let to = copy_sheet(&mut wb, from, name);
    let found = regions_like(&wb, &tables);
    if let Some(gone) = before.iter().find(|n| !found.iter().any(|r| r.name == **n)) {
        return Err(format!("with a sheet {name:?} the region {gone:?} would not be what it is"));
    }
    let out = xl_cells::update_bytes(bytes, &wb).map_err(|e| e.to_string())?;
    let path = dir.join(WORKBOOK);
    io(put(&path, &out), "cannot write", &path)?;
    // The data and notes of the new sheet's regions; those of the others stay.
    let at = crate::frame::cell_index(&wb);
    let all = notes_of(b.executor(), &wb, &found, false);
    let mut kept = kept_notes(dir);
    let mut new = Vec::new();
    for (r, note) in found.iter().zip(&all).filter(|(r, _)| r.area.sheet == to) {
        let mut df = crate::regions::region_frame_in(&wb, &at, r).map_err(|e| e.to_string())?;
        if r.kind == RegionKind::Cells {
            let cells: Vec<(String, String)> = r.cells.iter().map(|c| (c.name.clone(), format!("{}{}", xl_formula::col_name(c.col + 1), c.row + 1))).collect();
            df = crate::long::to_long(&df, &cells);
        }
        write_parquet(b, &dir.join(file_name(&r.name)), &df, Some(note))?;
        kept.insert(file_name(&r.name), note.clone());
        new.push(r.name.clone());
    }
    let path = dir.join(NOTES);
    io(put(&path, J::Object(kept).to_string()), "cannot write", &path)?;
    // The model: what it says of the regions it has stays (logic may be changed there).
    let mut wanted = read_model(dir)?;
    let fresh = model_of(&wb, &found);
    if let Some(list) = wanted["regions"].as_array_mut() {
        list.extend(fresh["regions"].as_array().into_iter().flatten().filter(|r| r["name"].as_str().is_some_and(|n| new.iter().any(|x| x == n))).cloned());
    }
    wanted["stacks"] = fresh["stacks"].clone();
    let path = dir.join(MODEL);
    io(put(&path, serde_json::to_string_pretty(&wanted).unwrap_or_default()), "cannot write", &path)?;
    Ok(new)
}

/// Give a region of a store another name: its data, the notes and the logic that names it
/// follow (the store is run, before and after, so that nothing is left that says the old
/// name). The workbook is not changed by it: the name is the store's.
pub fn rename_region(b: &dyn Backend, dir: &Path, region: &str, name: &str) -> Result<RunReport, String> {
    let name = name.trim();
    if name.is_empty() || name.chars().count() > 60 || name.chars().any(|c| c.is_control() || matches!(c, '[' | ']' | '!' | '\'' | '"')) {
        return Err(format!("{name:?} cannot be the name of a region: 1 to 60 characters, none of [ ] ! ' \""));
    }
    if pending(dir) {
        run(b, dir)?;
    }
    let mut model = read_model(dir)?;
    let taken = |list: &J| list.as_array().into_iter().flatten().any(|x| x["name"].as_str().is_some_and(|n| n.eq_ignore_ascii_case(name) || file_name(n).eq_ignore_ascii_case(&file_name(name))));
    let analysis = !name.eq_ignore_ascii_case(region) && dir.join(file_name(name)).exists();
    if taken(&model["regions"]) || taken(&model["stacks"]) || analysis {
        return Err(crate::said::said("table_exists", &[name], format!("there is a region, stack or table named {name:?} already")));
    }
    // The model anew, from the workbook read with the new name: the logic of other
    // regions that names this one says the new name too.
    let (wb, _) = read_workbook(dir)?;
    let mut hints = known(&model, &wb);
    let names: Vec<String> = hints.iter().map(|k| k.name.clone()).collect();
    hints.iter_mut().find(|k| k.name == region).ok_or_else(|| format!("no region named {region:?} (a stack is named after its tables); the regions are {names:?}"))?.name = name.to_string();
    model = model_of(&wb, &regions_like(&wb, &hints));
    let (from, to) = (dir.join(file_name(region)), dir.join(file_name(name)));
    io(fs::rename(&from, &to), "cannot rename", &from)?;
    let path = dir.join(MODEL);
    io(put(&path, serde_json::to_string_pretty(&model).unwrap_or_default()), "cannot write", &path)?;
    // The tables made from it name it as it is named now.
    for (path, mut note) in noted_files(b, dir)? {
        let mut hit = false;
        for r in note.get_mut("relations").and_then(J::as_array_mut).into_iter().flatten().filter(|r| r["table"] == region) {
            r["table"] = json!(name);
            hit = true;
        }
        if let Some(steps) = note["derived"]["steps"].as_array() {
            let new = crate::query::table_renamed(steps, region, name);
            hit |= new != *steps;
            note["derived"]["steps"] = J::Array(new);
        }
        for key in ["/derived/source", "/derived/join/table"] {
            if let Some(v) = note.pointer_mut(key).filter(|v| **v == region) {
                *v = json!(name);
                hit = true;
            }
        }
        if hit {
            write_parquet(b, &path, &read_parquet(b, &path)?, Some(&note))?;
        }
    }
    run(b, dir)
}

/// Calculate the data of Parquet files again from their notes, without a workbook: every
/// calculated column and cell that has a plan, in the order of what reads what; the
/// files are written anew. `files` are (path, note): all regions the plans read must be
/// among them. What has no plan keeps its values and is named in the result.
pub fn recalculate_files(b: &dyn Backend, files: &[(PathBuf, J)]) -> Result<crate::plans::Recalculation, String> {
    recalculate_files_where(b, files, &|_| true)
}

/// [`recalculate_files`], writing only the files whose note `write` takes (all are read).
pub fn recalculate_files_where(b: &dyn Backend, files: &[(PathBuf, J)], write: &dyn Fn(&J) -> bool) -> Result<crate::plans::Recalculation, String> {
    let notes: Vec<J> = files.iter().map(|(_, n)| n.clone()).collect();
    // Single cells are rows in the files, and one row with a column per cell to the plans.
    let mut frames = Vec::new();
    let mut rows: Vec<bool> = Vec::new();
    for (path, note) in files {
        let df = read_parquet(b, path)?;
        rows.push(note["kind"] == "cells" && crate::long::holds_cells(&df));
        frames.push(if note["kind"] == "cells" { wide(df).map_err(|why| format!("{}: {why}", path.display()))? } else { df });
    }
    let report = crate::plans::recalculate(b.executor(), &notes, &mut frames)?;
    let changed: HashSet<&str> = report.done.iter().map(|(r, _)| r.as_str()).collect();
    for (((path, note), frame), as_rows) in files.iter().zip(&frames).zip(rows) {
        if note["region"].as_str().is_some_and(|r| changed.contains(r)) && write(note) {
            if as_rows {
                let cells: Vec<(String, String)> = note["columns"].as_array().into_iter().flatten().filter_map(|c| Some((c["name"].as_str()?.to_string(), c["cell"].as_str().unwrap_or("").to_string()))).collect();
                write_parquet(b, path, &crate::long::to_long(frame, &cells), Some(note))?;
            } else {
                write_parquet(b, path, frame, Some(note))?;
            }
        }
    }
    Ok(report)
}

/// The Parquet files of a store, or of a plain directory, that have a note, with it
/// (see [`recalculate_files`]).
pub fn noted_files(b: &dyn Backend, dir: &Path) -> Result<Vec<(PathBuf, J)>, String> {
    let kept = kept_notes(dir);
    // A store has its files in `data`; a plain directory holds them itself.
    let sub = if dir.join("data").is_dir() { "data/" } else { "" };
    let data = dir.join(sub);
    let mut names: Vec<String> = kept.keys().cloned().collect();
    let mut others: Vec<String> = io(fs::read_dir(&data), "cannot read", &data)?.flatten().filter_map(|e| e.file_name().into_string().ok()).filter(|n| n.ends_with(".parquet")).map(|n| format!("{sub}{n}")).filter(|n| !kept.contains_key(n)).collect();
    others.sort();
    names.extend(others);
    Ok(names.into_iter().filter(|n| dir.join(n).exists()).filter_map(|n| note_of(b, dir, &n, &kept).map(|note| (dir.join(&n), note))).collect())
}

/// What a folder tells other programs that read it (docs/FORMAT.md; build plan, stage
/// 29): every table's file with its name, kind and columns.
pub const CATALOG: &str = "catalog.json";

/// The tables of a folder as views of DuckDB, each reading its own file by name.
pub const CONNECT: &str = "connect.sql";

/// The catalog of a folder: `{"format": 1, "tables": [{"name", "kind", "file", "columns": [{"name", "dtype"}]}]}`,
/// the file relative to the folder.
pub fn catalog(b: &dyn Backend, dir: &Path) -> Result<J, String> {
    let tables: Vec<J> = noted_files(b, dir)?
        .iter()
        .map(|(path, note)| {
            let file = path.strip_prefix(dir).map(|p| p.to_string_lossy().replace('\\', "/")).unwrap_or_default();
            let columns: Vec<J> = note["columns"].as_array().into_iter().flatten().map(|c| json!({ "name": c["name"], "dtype": c["dtype"] })).collect();
            json!({ "name": note["region"], "kind": note["kind"], "file": file, "columns": columns })
        })
        .collect();
    Ok(json!({ "format": 1, "tables": tables }))
}

/// The views of DuckDB for a [`catalog`]: a table as its file reads; single values as
/// one row with a column for each.
pub fn connect_sql(catalog: &J) -> String {
    let id = |s: &str| format!("\"{}\"", s.replace('"', "\"\""));
    let text = |s: &str| format!("'{}'", s.replace('\'', "''"));
    let mut out = String::from("-- The tables of this folder as views of DuckDB (see catalog.json and docs/FORMAT.md).\n-- In this folder: duckdb -init connect.sql\n-- Each view reads its own file; never read the folder as a whole (.undo/ is private).\n");
    for t in catalog["tables"].as_array().into_iter().flatten() {
        let (Some(name), Some(file)) = (t["name"].as_str(), t["file"].as_str()) else { continue };
        let read = format!("read_parquet({})", text(file));
        if t["kind"] == "cells" {
            let columns: Vec<String> = (t["columns"].as_array().into_iter().flatten())
                .filter_map(|c| {
                    let n = c["name"].as_str()?;
                    let of = if matches!(c["dtype"].as_str(), Some("Int64" | "Float64" | "Boolean")) { "number" } else { "text" };
                    Some(format!("max({of}) FILTER (WHERE name = {}) AS {}", text(n), id(n)))
                })
                .collect();
            if !columns.is_empty() {
                out += &format!("CREATE OR REPLACE VIEW {} AS SELECT {} FROM {read};\n", id(name), columns.join(", "));
            }
        } else {
            out += &format!("CREATE OR REPLACE VIEW {} AS SELECT * FROM {read};\n", id(name));
        }
    }
    out
}

/// Writes [`CATALOG`] and [`CONNECT`] into the folder, where they would say another
/// than they do: after what changes its tables or their columns.
pub fn write_outside(b: &dyn Backend, dir: &Path) {
    let Ok(c) = catalog(b, dir) else { return };
    for (name, text) in [(CATALOG, serde_json::to_string_pretty(&c).unwrap_or_default()), (CONNECT, connect_sql(&c))] {
        let path = dir.join(name);
        if fs::read_to_string(&path).ok().as_deref() != Some(text.as_str()) {
            let _ = put(&path, text.as_bytes());
        }
    }
}

/// Calculate the data of a store again from the notes of its Parquet files (see
/// [`recalculate_files`]): the calculation of the workbook, on the data alone. The
/// workbook of the store is not touched; [`run`] brings it in line.
pub fn recalculate(b: &dyn Backend, dir: &Path) -> Result<crate::plans::Recalculation, String> {
    // Data alone: its plans may hold values of the data and are made anew where it changed.
    if !dir.join(WORKBOOK).exists() {
        return crate::tables::recalculate(b, dir);
    }
    // (Plans that hold values of the data are made anew where it changed.)
    let report = crate::tables::recalculate(b, dir)?;
    mark_pending(dir);
    Ok(report)
}

/// Change the logic of a column or cell in the model document of a store (`None`:
/// plain data again). [`run`] carries it into the workbook.
pub fn set_model_logic(dir: &Path, region: &str, name: &str, logic: Option<&str>) -> Result<(), String> {
    // A stack: the column of every sheet's table.
    if let Some(stack) = stack_named(dir, region) {
        for m in &stack.members {
            set_model_logic(dir, &m.region, name, logic)?;
        }
        return Ok(());
    }
    let mut model = read_model(dir)?;
    let names: Vec<String> = model["regions"].as_array().map(|a| a.iter().filter_map(|r| r["name"].as_str().map(str::to_string)).collect()).unwrap_or_default();
    let regions = model["regions"].as_array_mut().ok_or("the model has no regions")?;
    let r = regions.iter_mut().find(|r| r["name"] == region).ok_or_else(|| format!("no region named {region:?}; the regions are {names:?}"))?;
    let key = if r["cells"].is_array() { "cells" } else { "columns" };
    let items = r[key].as_array_mut().ok_or_else(|| format!("{region:?} has no {key}"))?;
    let have: Vec<String> = items.iter().filter_map(|i| i["name"].as_str().map(str::to_string)).collect();
    let item = items.iter_mut().find(|i| i["name"] == name).ok_or_else(|| format!("{region:?} has no column or cell {name:?}; it has {have:?}"))?;
    match (logic, item.as_object_mut()) {
        (Some(l), Some(o)) => {
            o.insert("logic".into(), json!(l.trim().trim_start_matches('=')));
        }
        (None, Some(o)) => {
            o.remove("logic");
        }
        _ => {}
    }
    let path = dir.join(MODEL);
    io(put(&path, serde_json::to_string_pretty(&model).unwrap_or_default()), "cannot write", &path)?;
    mark_pending(dir);
    Ok(())
}

/// Write a changed model document (`model.json`, the JSON text of an object) as the store
/// writes it; [`run`] takes the logic changed there into the workbook.
pub fn save_model(dir: &Path, model: &str) -> Result<(), String> {
    let model: J = serde_json::from_str(model).map_err(|e| format!("the model is not JSON: {e}"))?;
    if !model.is_object() {
        return Err("the model is no JSON object".to_string());
    }
    let path = dir.join(MODEL);
    io(put(&path, serde_json::to_string_pretty(&model).unwrap_or_default()), "cannot write", &path)?;
    mark_pending(dir);
    Ok(())
}

/// Whether a folder is a store of format 1 (docs/FORMAT.md) as other programs read it:
/// for each table whether its file reads, carries a note whose columns are those of the
/// file, and what of it is calculated. The lines to show, and whether all holds.
pub fn check(b: &dyn Backend, dir: &Path) -> (Vec<String>, bool) {
    let mut out = Vec::new();
    let mut ok = true;
    let data = dir.join("data");
    let home = if data.is_dir() { data } else { dir.to_path_buf() };
    let mut files: Vec<PathBuf> = fs::read_dir(&home).into_iter().flatten().flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "parquet")).collect();
    files.sort();
    if files.is_empty() {
        return (vec![format!("{}: no Parquet files (looked in {})", dir.display(), home.display())], false);
    }
    let mut bad = |out: &mut Vec<String>, line: String| {
        ok = false;
        out.push(line);
    };
    for path in &files {
        let name = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
        let frame = match b.read_parquet(path) {
            Ok(f) => f,
            Err(why) => {
                bad(&mut out, format!("{name}: NOT READ: {why}"));
                continue;
            }
        };
        let note: J = match b.read_note(path) {
            Ok(Some(text)) => match serde_json::from_str(&text) {
                Ok(n) => n,
                Err(e) => {
                    bad(&mut out, format!("{name}: its note is NOT JSON: {e}"));
                    continue;
                }
            },
            Ok(None) => {
                bad(&mut out, format!("{name}: NO NOTE (key {NOTE_KEY:?}): written by another program, no table yet"));
                continue;
            }
            Err(why) => {
                bad(&mut out, format!("{name}: its note is NOT READ: {why}"));
                continue;
            }
        };
        let mut wrong = Vec::new();
        if !matches!(note["version"].as_u64(), Some(1 | 2)) {
            wrong.push(format!("version {} (1 or 2)", note["version"]));
        }
        if note["region"].as_str() != Some(name.as_str()) {
            wrong.push(format!("region {} (the file is {name:?})", note["region"]));
        }
        let kind = note["kind"].as_str().unwrap_or("");
        if !["table", "block", "cells", "derived"].contains(&kind) {
            wrong.push(format!("kind {:?} (table, block, cells or derived)", kind));
        }
        let columns: Vec<&J> = note["columns"].as_array().map(|c| c.iter().collect()).unwrap_or_default();
        let listed: Vec<&str> = columns.iter().filter_map(|c| c["name"].as_str()).collect();
        if kind == "cells" {
            for need in ["name", "dtype"] {
                if frame.column(need).is_none() {
                    wrong.push(format!("a group of single values without the column {need:?}"));
                }
            }
            let named: Vec<String> = frame.column("name").map(|c| (0..frame.height).filter_map(|k| c.data.text(k)).collect()).unwrap_or_default();
            if let Some(n) = listed.iter().find(|n| !named.iter().any(|x| x == *n)) {
                wrong.push(format!("the note names the value {n:?}, which the file has no row of"));
            }
        } else {
            let names = frame.names();
            if let Some(n) = listed.iter().find(|n| !names.iter().any(|x| x == *n)) {
                wrong.push(format!("the note names the column {n:?}, which the file does not have"));
            }
            if let Some(n) = names.iter().find(|n| !listed.contains(n)) {
                wrong.push(format!("the file has the column {n:?}, which the note does not name"));
            }
        }
        if let Some(c) = columns.iter().find(|c| c["dtype"].as_str().is_none()) {
            wrong.push(format!("the column {} says no dtype", c["name"]));
        }
        let calculated = columns.iter().filter(|c| c["formula"].is_string() || c["expr"].is_string()).count();
        let planned = columns.iter().filter(|c| c["plan"].is_u64() || c["expr"].is_string() || c["each"].is_array()).count();
        let made = if note["derived"].is_object() { ", made from other tables" } else { "" };
        match wrong.is_empty() {
            true => out.push(format!("{name}: {kind}, {} {}, {} rows; {calculated} calculated, {planned} of them without the workbook{made}", listed.len(), if kind == "cells" { "values" } else { "columns" }, if kind == "cells" { 1 } else { frame.height })),
            false => bad(&mut out, format!("{name}: NOT AS PROMISED: {}", wrong.join("; "))),
        }
    }
    out.push(if ok { "format 1: yes".into() } else { "format 1: no".into() });
    (out, ok)
}

#[cfg(all(test, not(target_family = "wasm")))]
mod tests {
    use super::*;

    /// Readings that follow each other closely, each holding the store a while, overlap
    /// without a gap: a change still comes in soon (through the door), not after the
    /// patience is spent.
    #[test]
    fn a_change_comes_in_between_readings_that_never_stop() {
        let dir = std::env::temp_dir().join(format!("xl-door-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        drop(hold(&dir, Access::Alone, "test").unwrap());
        let stop = std::sync::atomic::AtomicBool::new(false);
        let waited = std::thread::scope(|scope| {
            for i in 0..4 {
                let (dir, stop) = (&dir, &stop);
                scope.spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(i * 15));
                    while !stop.load(std::sync::atomic::Ordering::Relaxed) {
                        let held = hold(dir, Access::Read, "reader").unwrap();
                        std::thread::sleep(std::time::Duration::from_millis(60));
                        drop(held);
                    }
                });
            }
            std::thread::sleep(std::time::Duration::from_millis(200));
            let start = std::time::Instant::now();
            let held = hold(&dir, Access::Alone, "writer");
            let waited = start.elapsed();
            // (The readings stop also when the change was refused: told, not waited on.)
            stop.store(true, std::sync::atomic::Ordering::Relaxed);
            (waited, held.map(drop))
        });
        let _ = fs::remove_dir_all(&dir);
        let (waited, held) = waited;
        assert!(held.is_ok() && waited < std::time::Duration::from_secs(2), "the change waited {waited:?}: {held:?}");
    }
}
