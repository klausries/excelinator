//! The engine of `xl-engine` on the Polars built into this crate.
//!
//! * [`builtin`]: the executor of the formula engine's expressions on Polars.
//! * [`convert`]: the engine's frames as Polars frames and back; [`Polars`], the
//!   backend of stores (Parquet files written and read by Polars).
//! * [`lift`], [`store`]: the engine's functions with this executor and backend.
//! * [`cells_frame`]: the cell table of a workbook as a Polars `DataFrame` (one row
//!   per cell).
//!
//! The other modules are those of `xl-engine`, unchanged.

pub mod builtin;
pub mod expr;
pub mod reshape;
pub mod types;
pub mod convert;

pub use xl_engine::{apply, codegen, data, frame, ir, long, plans, regions, rows, stack, view};

pub use polars::prelude::DataFrame;
use polars::prelude::*;
use polars_io::parquet::read::ParquetReader;
use polars_io::parquet::write::{KeyValueMetadata, ParquetWriter, StatisticsOptions};
use polars_io::SerReader;
use xl_cells::{Kind, Workbook};

/// The formula engine, its expressions run by the built-in Polars.
pub mod lift {
    pub use xl_engine::lift::*;
    use xl_cells::Workbook;

    /// The translation options of the entry points below: fixed cells as inputs
    /// (`Options::param`) when the environment variable `XL_PARAM` is set, to run the
    /// tests and measurements in that mode.
    pub fn default_options() -> Options {
        Options { param: std::env::var_os("XL_PARAM").is_some() }
    }

    /// Calculate the formulas of a workbook (see [`calculate_with`]).
    pub fn calculate(original: &Workbook) -> (Workbook, Calculation) {
        calculate_opts(&crate::builtin::PolarsExecutor::default(), original, default_options())
    }

    /// Lift every run of a workbook and check it against the stored values.
    pub fn lift(original: &Workbook) -> Report {
        lift_from(original, MIN_RUN)
    }

    /// As `lift`, for runs of at least `min_run` cells (1: every formula cell).
    pub fn lift_from(original: &Workbook, min_run: usize) -> Report {
        lift_opts(&crate::builtin::PolarsExecutor::default(), original, min_run, default_options())
    }
}

/// Stores (see `xl_engine::store`) with Parquet files written and read by Polars and
/// formulas calculated by the built-in Polars.
pub mod store {
    pub use xl_engine::store::*;
    use std::path::Path;
    use xl_cells::Workbook;
    use xl_engine::data::Frame;

    fn b() -> crate::Polars {
        crate::Polars::default()
    }

    pub fn create(dir: &Path, original: &[u8], wb: &Workbook, is_xlsx: bool) -> Result<Vec<(String, usize)>, String> {
        xl_engine::store::create(&b(), dir, original, wb, is_xlsx)
    }

    pub fn run(dir: &Path) -> Result<RunReport, String> {
        xl_engine::store::run(&b(), dir)
    }

    pub fn read_region(dir: &Path, name: &str) -> Result<Frame, String> {
        xl_engine::store::read_region(&b(), dir, name)
    }

    pub fn read_frame(dir: &Path, name: &str) -> Result<Frame, String> {
        xl_engine::store::read_frame(&b(), dir, name)
    }

    pub fn read_wide(dir: &Path, name: &str) -> Result<Frame, String> {
        xl_engine::store::read_wide(&b(), dir, name)
    }

    pub fn write_frame(dir: &Path, name: &str, df: &Frame) -> Result<(), String> {
        xl_engine::store::write_frame(&b(), dir, name, df)
    }

    pub fn recalculate(dir: &Path) -> Result<xl_engine::plans::Recalculation, String> {
        xl_engine::store::recalculate(&b(), dir)
    }

    pub fn add_sheet(dir: &Path, like: &str, name: &str) -> Result<Vec<String>, String> {
        xl_engine::store::add_sheet(&b(), dir, like, name)
    }

    pub fn rename_region(dir: &Path, region: &str, name: &str) -> Result<RunReport, String> {
        xl_engine::store::rename_region(&b(), dir, region, name)
    }

    pub fn set_cells(dir: &Path, cells: &[(String, String, serde_json::Value)]) -> Result<RunReport, String> {
        xl_engine::store::set_cells(&b(), dir, cells)
    }

    pub fn patch(dir: &Path, region: &str, patch: &serde_json::Value) -> Result<usize, String> {
        xl_engine::store::patch(&b(), dir, region, patch)
    }

    pub fn tables(dir: &Path) -> Result<Vec<serde_json::Value>, String> {
        xl_engine::store::tables(&b(), dir)
    }
}

/// A Parquet file to read: the file itself, which Polars maps into memory.
#[cfg(not(any(target_family = "wasm", windows)))]
fn source(path: &std::path::Path) -> Result<std::fs::File, String> {
    std::fs::File::open(path).map_err(|e| e.to_string())
}

/// A Parquet file to read: its bytes. WebAssembly maps no files into memory; on Windows
/// a file mapped into memory cannot be replaced, so a write beside a read would fail.
#[cfg(any(target_family = "wasm", windows))]
fn source(path: &std::path::Path) -> Result<std::io::Cursor<Vec<u8>>, String> {
    std::fs::read(path).map(std::io::Cursor::new).map_err(|e| e.to_string())
}

/// A file to write beside the place of `path` (see `xl_engine::store::put`): what holds
/// the file as it was (a state kept for undo) keeps it.
fn fresh(path: &std::path::Path) -> Result<(std::fs::File, std::path::PathBuf), String> {
    let beside = xl_engine::store::beside(path);
    Ok((std::fs::File::create(&beside).map_err(|e| e.to_string())?, beside))
}

fn placed(beside: &std::path::Path, path: &std::path::Path) -> Result<(), String> {
    std::fs::rename(beside, path).map_err(|e| e.to_string())
}

/// A Parquet file to read and then to write anew: its bytes, not the file mapped into
/// memory (which writing it would pull away).
fn owned(path: &std::path::Path) -> Result<std::io::Cursor<Vec<u8>>, String> {
    std::fs::read(path).map(std::io::Cursor::new).map_err(|e| e.to_string())
}

/// The version of the Polars this crate is built with.
pub const POLARS_VERSION: &str = polars::VERSION;

/// The backend of stores on Polars: the built-in executor, Parquet by Polars.
#[derive(Default)]
pub struct Polars {
    executor: builtin::PolarsExecutor,
}

impl xl_engine::store::Backend for Polars {
    fn executor(&self) -> &dyn xl_engine::ir::Executor {
        &self.executor
    }

    fn write_parquet(&self, path: &std::path::Path, frame: &xl_engine::data::Frame, note: Option<&str>) -> Result<(), String> {
        // The columns the note gives a type of their own (see `types`).
        let noted: serde_json::Value = note.and_then(|n| serde_json::from_str(n).ok()).unwrap_or_default();
        let typed: Vec<(&str, &str)> = noted["columns"].as_array().into_iter().flatten().filter_map(|c| Some((c["name"].as_str()?, c["polars"].as_str()?))).collect();
        // What the file holds of them now: a column whose values are the same is written
        // as it is, to the last digit (a time in nanoseconds, a number the kind rounds).
        let old = if typed.is_empty() || !path.exists() { None } else { ParquetReader::new(owned(path)?).finish().ok() };
        let mut columns: Vec<Column> = Vec::with_capacity(frame.columns.len());
        for c in &frame.columns {
            let series = match typed.iter().find(|(name, _)| *name == c.name) {
                None => types::plain_series(&c.name, &c.data).map_err(|e| e.to_string())?,
                Some((_, text)) => {
                    let dtype = types::type_of(text)?;
                    let kept = old.as_ref().and_then(|df| df.column(&c.name).ok()).map(|o| o.as_materialized_series()).filter(|o| types::type_text(o.dtype()) == *text && o.len() == frame.height);
                    match kept.filter(|o| types::data_of(o).is_ok_and(|d| d == c.data)) {
                        Some(o) => o.clone(),
                        None => types::series_of(&c.name, &c.data, &dtype)?,
                    }
                }
            };
            columns.push(series.into());
        }
        let mut df = DataFrame::new(frame.height, columns).map_err(|e| e.to_string())?;
        let (file, beside) = fresh(path)?;
        let metadata = note.map(|n| KeyValueMetadata::from_static(vec![(xl_engine::store::NOTE_KEY.to_string(), n.to_string())]));
        // Statistics of a single row say nothing, and cost time for each of many columns.
        let statistics = if df.height() <= 1 { StatisticsOptions::empty() } else { StatisticsOptions::default() };
        ParquetWriter::new(file).with_key_value_metadata(metadata).with_statistics(statistics).finish(&mut df).map_err(|e| e.to_string())?;
        placed(&beside, path)
    }

    fn types(&self, path: &std::path::Path) -> Result<Vec<(String, String)>, String> {
        let df = ParquetReader::new(source(path)?).finish().map_err(|e| e.to_string())?;
        Ok(df.columns().iter().filter(|c| !types::is_plain(c.dtype())).map(|c| (c.name().to_string(), types::type_text(c.dtype()))).collect())
    }

    fn reshape(&self, path: &std::path::Path, spec: &str, note: &str) -> Result<(), String> {
        let spec: serde_json::Value = serde_json::from_str(spec).map_err(|e| format!("how the table is built anew is not JSON: {e}"))?;
        let df = ParquetReader::new(owned(path)?).finish().map_err(|e| e.to_string())?;
        let mut df = reshape::reshape(df, &spec)?;
        let (file, beside) = fresh(path)?;
        let metadata = KeyValueMetadata::from_static(vec![(xl_engine::store::NOTE_KEY.to_string(), note.to_string())]);
        ParquetWriter::new(file).with_key_value_metadata(Some(metadata)).finish(&mut df).map_err(|e| e.to_string())?;
        placed(&beside, path)
    }

    fn misfits(&self, _path: &std::path::Path, _column: &str, dtype: &str, data: &xl_engine::data::Data) -> Result<Vec<usize>, String> {
        let to = types::type_of(dtype)?;
        // Each value as `retype` takes it: Polars' cast, else as a cell holds it.
        Ok((0..data.len())
            .filter(|&k| data.text(k).is_some())
            .filter(|&k| {
                let one = data.take(&[k]);
                let fits = types::series_of("v", &one, &types::type_of(one.type_name()).unwrap_or(DataType::String)).ok().and_then(|s| s.strict_cast(&to).ok()).is_some_and(|s| s.null_count() == 0);
                !fits && types::series_of("v", &one, &to).is_err()
            })
            .collect())
    }

    fn kind_of(&self, dtype: &str) -> Result<String, String> {
        types::type_of(dtype).map(|d| types::kind_of(&d).to_string())
    }

    fn derive(&self, spec: &str, sources: &[(String, std::path::PathBuf)], path: &std::path::Path, note: &str) -> Result<(bool, String), String> {
        use serde_json::{json, Value as J};
        let spec: J = serde_json::from_str(spec).map_err(|e| format!("how the table is made is not JSON: {e}"))?;
        let mut noted: J = serde_json::from_str(note).map_err(|e| format!("the note is not JSON: {e}"))?;
        let read = |name: &str| -> Result<DataFrame, String> {
            let (_, file) = sources.iter().find(|(n, _)| n == name).ok_or_else(|| format!("no table named {name:?}"))?;
            ParquetReader::new(owned(file)?).finish().map_err(|e| e.to_string())
        };
        let names = |v: &J| -> Vec<String> { v.as_array().into_iter().flatten().filter_map(|x| x.as_str().map(str::to_string)).collect() };
        let mut lf = read(spec["source"].as_str().ok_or("a table made from another needs `source`")?)?.lazy();
        // Beside each row, the first row of another table with the same values in some columns.
        if let Some(other) = spec["join"]["table"].as_str() {
            let on: Vec<(String, String)> = spec["join"]["on"].as_array().into_iter().flatten().filter_map(|p| Some((p[0].as_str()?.to_string(), p[1].as_str()?.to_string()))).collect();
            if on.is_empty() {
                return Err(format!("joined with {other:?}, the table needs `on`: pairs of columns [its own, that of {other}] whose values are the same"));
            }
            let theirs: Vec<Expr> = on.iter().map(|(_, r)| col(r.as_str())).collect();
            let right = read(other)?.lazy().unique_stable_generic(Some(theirs.clone()), UniqueKeepStrategy::First);
            let mine: Vec<Expr> = on.iter().map(|(l, _)| col(l.as_str())).collect();
            lf = lf.join(right, mine, theirs, JoinArgs { maintain_order: MaintainOrderJoin::Left, ..JoinArgs::new(JoinType::Left).with_suffix(Some(format!("_{other}").into())) });
        }
        if let Some(text) = spec["filter"].as_str().filter(|t| !t.trim().is_empty()) {
            lf = lf.filter(expr::parse(text).map_err(|why| format!("filter {text}: {why}"))?);
        }
        let group = names(&spec["group"]);
        // Values without a group: one row, of all rows (as a PivotTable with fields in
        // »Werte« only gives the total).
        let total = group.is_empty() && spec["values"].as_array().is_some_and(|v| !v.is_empty());
        if !group.is_empty() || total {
            let mut values = Vec::new();
            for v in spec["values"].as_array().into_iter().flatten() {
                let name = v["name"].as_str().or(v["column"].as_str()).ok_or("a value of a group needs a `name`")?;
                let of = || v["column"].as_str().map(col).ok_or_else(|| format!("the value {name:?} needs the `column` it is taken of"));
                let e = match (v["expr"].as_str(), v["how"].as_str().unwrap_or("sum")) {
                    (Some(text), _) => expr::parse(text).map_err(|why| format!("{name} = {text}: {why}"))?,
                    (None, "count") => len().cast(DataType::Int64),
                    (None, "sum") => of()?.sum(),
                    (None, "mean") => of()?.mean(),
                    (None, "median") => of()?.median(),
                    (None, "min") => of()?.min(),
                    (None, "max") => of()?.max(),
                    (None, "n_unique") => of()?.n_unique().cast(DataType::Int64),
                    (None, "first") => of()?.first(),
                    (None, "last") => of()?.last(),
                    (None, other) => return Err(format!("{name}: {other:?} is no way to take the value of a group; there are sum, mean, median, min, max, count, n_unique, first, last")),
                };
                values.push(e.alias(name));
            }
            // A column of dates grouped by month or year (`every`): the first day of each.
            let mut by = Vec::new();
            for g in &group {
                by.push(match spec["every"][g.as_str()].as_str() {
                    None => col(g.as_str()),
                    Some("month") => col(g.as_str()).dt().truncate(lit("1mo")).alias(g.as_str()),
                    Some("year") => col(g.as_str()).dt().truncate(lit("1y")).alias(g.as_str()),
                    Some(other) => return Err(format!("{g} every {other:?}: dates are grouped by month or year")),
                });
            }
            lf = if total { lf.select(values) } else { lf.group_by_stable(by).agg(values) };
        }
        let order: Vec<(String, bool)> = spec["sort"].as_array().into_iter().flatten().filter_map(|x| Some((x["column"].as_str()?.to_string(), x["desc"] == true))).collect();
        if !order.is_empty() {
            let by: Vec<Expr> = order.iter().map(|(c, _)| col(c.as_str())).collect();
            lf = lf.sort_by_exprs(by, SortMultipleOptions::default().with_order_descending_multi(order.iter().map(|(_, d)| *d)).with_maintain_order(true).with_nulls_last(true));
        }
        let mut df = lf.collect().map_err(|e| e.to_string())?;
        let made: Vec<String> = df.get_column_names().iter().map(|n| n.to_string()).collect();
        // A type given here to a column it is made of stays its type.
        let casts: Vec<(String, String)> = noted["columns"].as_array().into_iter().flatten().filter(|c| c["derived"] == true).filter_map(|c| Some((c["name"].as_str()?.to_string(), c["cast"].as_str()?.to_string()))).collect();
        for (name, to) in &casts {
            if let Ok(c) = df.column(name) {
                let cast = c.cast(&types::type_of(to)?).map_err(|e| format!("{name} as {to}: {e}"))?;
                df.with_column(cast).map_err(|e| e.to_string())?;
            }
        }

        // What the table had before: whether it is another now, and its calculated
        // columns, which stay (with their values while the rows are as many).
        let old = match path.exists() {
            true => Some(ParquetReader::new(owned(path)?).finish().map_err(|e| e.to_string())?),
            false => None,
        };
        let changed = !old.as_ref().is_some_and(|old| {
            old.height() == df.height() && made.iter().all(|n| matches!((old.column(n), df.column(n)), (Ok(a), Ok(b)) if a.dtype() == b.dtype() && a.as_materialized_series().equals_missing(b.as_materialized_series())))
        });
        let mut columns: Vec<J> = Vec::new();
        for name in &made {
            let dtype = df.column(name).map_err(|e| e.to_string())?.dtype().clone();
            let mut entry = json!({ "name": name, "dtype": types::kind_of(&dtype), "derived": true });
            if !types::is_plain(&dtype) {
                entry["polars"] = json!(types::type_text(&dtype));
            }
            if let Some((_, to)) = casts.iter().find(|(n, _)| n == name) {
                entry["cast"] = json!(to);
            }
            columns.push(entry);
        }
        for c in noted["columns"].as_array().into_iter().flatten().filter(|c| c["derived"] != true) {
            let Some(name) = c["name"].as_str() else { continue };
            if made.iter().any(|n| n == name) {
                return Err(format!("the table would have two columns {name:?}: one it is made of, and a calculated one of its own"));
            }
            let kept = old.as_ref().and_then(|o| o.column(name).ok()).filter(|_| old.as_ref().is_some_and(|o| o.height() == df.height())).cloned();
            df.with_column(kept.unwrap_or_else(|| Column::full_null(name.into(), df.height(), &DataType::Null))).map_err(|e| e.to_string())?;
            columns.push(c.clone());
        }
        // The columns in the order they were put in here (what is new: at the end).
        if let Some(order) = noted["order"].as_array().cloned() {
            let at = |name: &str| order.iter().position(|o| o == name).unwrap_or(usize::MAX);
            columns.sort_by_key(|c| at(c["name"].as_str().unwrap_or_default()));
            let names: Vec<String> = columns.iter().filter_map(|c| c["name"].as_str().map(str::to_string)).collect();
            df = df.select(names).map_err(|e| e.to_string())?;
        }
        noted["columns"] = J::Array(columns);
        // Written where the table or what its file says of it (how it is made) is another.
        let note_now = noted.to_string();
        let said = if old.is_some() { self.read_note(path)? } else { None };
        if changed || said.as_deref() != Some(note_now.as_str()) {
            let (file, beside) = fresh(path)?;
            let metadata = KeyValueMetadata::from_static(vec![(xl_engine::store::NOTE_KEY.to_string(), note_now.clone())]);
            ParquetWriter::new(file).with_key_value_metadata(Some(metadata)).finish(&mut df).map_err(|e| e.to_string())?;
            placed(&beside, path)?;
        }
        Ok((changed, note_now))
    }

    fn words(&self) -> Vec<String> {
        let methods = expr::METHODS.iter().map(|m| if m.starts_with('.') { m.to_string() } else { format!(".{m}") });
        expr::FUNCTIONS.iter().map(|f| format!("pl.{f}")).chain(methods).collect()
    }

    fn expressions(&self, path: &std::path::Path, columns: &[(String, String)], note: &str) -> Result<(bool, String), String> {
        let old = ParquetReader::new(owned(path)?).finish().map_err(|e| e.to_string())?;
        let mut noted: serde_json::Value = serde_json::from_str(note).map_err(|e| format!("the note is not JSON: {e}"))?;
        let mut df = old.clone();
        for (name, text) in columns {
            let said = |why: String| format!("{name} = {text}: {why}");
            let e = expr::parse(text).map_err(said)?;
            let made = df.clone().lazy().with_column(e.alias(name.as_str())).collect().map_err(|e| said(e.to_string()))?;
            if made.height() != df.height() {
                return Err(said(format!("it gives {} rows for the {} of the table", made.height(), df.height())));
            }
            df = made;
            // What it came out as, for the note.
            let dtype = df.column(name).map_err(|e| e.to_string())?.dtype().clone();
            if let Some(c) = noted["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == name.as_str()) {
                c["dtype"] = serde_json::json!(types::kind_of(&dtype));
                match types::is_plain(&dtype) {
                    true => c.as_object_mut().map(|o| o.remove("polars")).map(|_| ()).unwrap_or(()),
                    false => c["polars"] = serde_json::json!(types::type_text(&dtype)),
                }
            }
        }
        let changed = columns.iter().any(|(name, _)| match (old.column(name), df.column(name)) {
            (Ok(a), Ok(b)) => a.dtype() != b.dtype() || !a.as_materialized_series().equals_missing(b.as_materialized_series()),
            _ => true,
        });
        let note_now = noted.to_string();
        if changed || note_now != note {
            let (file, beside) = fresh(path)?;
            let metadata = KeyValueMetadata::from_static(vec![(xl_engine::store::NOTE_KEY.to_string(), note_now.clone())]);
            ParquetWriter::new(file).with_key_value_metadata(Some(metadata)).finish(&mut df).map_err(|e| e.to_string())?;
            placed(&beside, path)?;
        }
        Ok((changed, note_now))
    }

    fn retype(&self, path: &std::path::Path, column: &str, dtype: &str, note: &str) -> Result<(), String> {
        let to = types::type_of(dtype)?;
        let mut df = ParquetReader::new(owned(path)?).finish().map_err(|e| e.to_string())?;
        let old = df.column(column).map_err(|e| e.to_string())?.as_materialized_series().clone();
        // Through the values as a cell holds them where Polars has no cast of its own
        // (text to a list, say), else by Polars' cast, which keeps what it can.
        // A category is its text (Polars would give its number in the list of categories).
        let old = if matches!(old.dtype(), DataType::Categorical(_, _) | DataType::Enum(_, _)) { old.cast(&DataType::String).map_err(|e| e.to_string())? } else { old };
        let new = match old.strict_cast(&to) {
            Ok(new) => new,
            Err(_) => types::series_of(column, &types::data_of(&old)?, &to)?,
        };
        df.with_column(new.with_name(column.into()).into()).map_err(|e| e.to_string())?;
        let (file, beside) = fresh(path)?;
        let metadata = KeyValueMetadata::from_static(vec![(xl_engine::store::NOTE_KEY.to_string(), note.to_string())]);
        ParquetWriter::new(file).with_key_value_metadata(Some(metadata)).finish(&mut df).map_err(|e| e.to_string())?;
        placed(&beside, path)
    }

    fn read_note(&self, path: &std::path::Path) -> Result<Option<String>, String> {
        let mut reader = ParquetReader::new(source(path)?);
        let metadata = reader.get_metadata().map_err(|e| e.to_string())?;
        Ok(metadata.key_value_metadata().iter().flatten().find(|kv| kv.key == xl_engine::store::NOTE_KEY).and_then(|kv| kv.value.clone()))
    }

    fn read_parquet(&self, path: &std::path::Path) -> Result<xl_engine::data::Frame, String> {
        let df = ParquetReader::new(source(path)?).finish().map_err(|e| e.to_string())?;
        convert::from_polars(&df)
    }
}

/// The cells of a workbook as a frame with the columns sheet, row, col (0-based),
/// kind (0 blank, 1 number, 2 text, 3 bool, 4 error), num, text, formula, style.
pub fn cells_frame(wb: &Workbook) -> PolarsResult<DataFrame> {
    let c = &wb.cells;
    let num: Vec<Option<f64>> = (0..c.len()).map(|i| matches!(c.kind[i], Kind::Number | Kind::Bool).then_some(c.num[i])).collect();
    let text: Vec<Option<&str>> = c.text.iter().map(|t| t.as_deref()).collect();
    let formula: Vec<Option<&str>> = c.formula.iter().map(|f| f.as_deref()).collect();
    let kind: Vec<u8> = c.kind.iter().map(|k| *k as u8).collect();
    df!(
        "sheet" => &c.sheet,
        "row" => &c.row,
        "col" => &c.col,
        "kind" => kind,
        "num" => num,
        "text" => text,
        "formula" => formula,
        "style" => &c.style,
    )
}
