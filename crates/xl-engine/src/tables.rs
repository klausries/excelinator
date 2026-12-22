//! Tables with their logic and no workbook: a directory of Parquet files whose notes
//! (see [`crate::store`]) say which columns are calculated and how. The files are the
//! document; a workbook is neither kept nor needed.
//!
//! A formula is written as in Excel, with names for what it reads: `qty*price` (columns
//! of the own row), `SUMIF(Orders[region], region, Orders[amount])` (whole columns of a
//! table), the names of single values. It is translated by the formula engine as any
//! formula of a workbook is: [`set_formula`] lays the tables out as a small workbook in
//! memory (the columns the formula names, a few rows of each), writes the formula into it and takes the plan the engine
//! makes of it into the note. The plan then runs on all rows
//! ([`crate::store::recalculate_files`]). A plan that holds values of the data (a table
//! it looks up in) is made from all rows, and anew when they change ([`recalculate`]).
//!
//! A table can also be made from other tables ([`derive`]): the rows of one, joined
//! with another, filtered, grouped with values of each group, sorted. It is made anew
//! when what it is made from changes; its rows are not changed themselves.

use crate::data::{Column, Data, Frame};
use crate::plans::Recalculation;
use crate::frame::Area;
use crate::regions::{NamedCell, Region, RegionColumn, RegionKind};
use crate::store::{self, Backend};
use serde_json::{json, Value as J};
use std::path::{Path, PathBuf};
use xl_cells::{Sheet, Value, Workbook};
use xl_formula::Expr;

/// The file of a table: in `data` of a store's directory, else in the directory itself.
fn file(dir: &Path, table: &str) -> PathBuf {
    let data = dir.join("data");
    if data.is_dir() { data } else { dir.to_path_buf() }.join(format!("{table}.parquet"))
}

/// Whether the store of `dir` has its workbook: its tables are the workbook's then, and
/// only tables made from others (analyses) are changed here.
fn with_book(dir: &Path) -> bool {
    store::paths(dir).1.exists()
}

/// Refuses a change of the table of `note` where the workbook says what it is (a store
/// with its workbook): only a table made from others is changed beside it.
fn changeable(dir: &Path, note: &J) -> Result<(), String> {
    match with_book(dir) && !note["derived"].is_object() {
        true => Err(crate::said::said("has_workbook", &[], "this data has its workbook, which says what its tables and columns are: change them there (the workbook level), or let the data go on without the workbook (detach)")),
        false => Ok(()),
    }
}

/// Whether `table` of `dir` is made from others (an analysis): it can be changed beside a
/// workbook.
pub fn is_derived(b: &dyn Backend, dir: &Path, table: &str) -> bool {
    store::noted_files(b, dir).unwrap_or_default().iter().any(|(_, n)| n["region"] == table && n["derived"].is_object())
}

/// What follows a change of a table: all that is calculated in the directory, or with a
/// workbook only the tables made from others (the workbook's are as `run` left them).
fn settle(b: &dyn Backend, dir: &Path) -> Result<Recalculation, String> {
    let done = if with_book(dir) { rederive(b, dir) } else { recalculate(b, dir) }?;
    // What the folder tells other programs (its tables and their columns).
    store::write_outside(b, dir);
    Ok(done)
}

/// The functions of Excel a formula is most often written with, for an editor that
/// proposes them (the engine reads more; what it cannot translate it says).
pub const FUNCTIONS: &[&str] = &[
    "ABS", "AND", "AVERAGE", "AVERAGEIF", "AVERAGEIFS", "CHOOSE", "CONCATENATE", "CORREL", "COUNT", "COUNTA", "COUNTIF", "COUNTIFS", "DATE", "DAY", "EDATE", "EOMONTH", "EXACT", "EXP", "FIND", "FV",
    "HLOOKUP", "IF", "IFERROR", "IFS", "INDEX", "INT", "IPMT", "IRR", "ISBLANK", "ISERROR", "ISNA", "ISNUMBER", "ISTEXT", "LEFT", "LEN", "LN", "LOG10", "LOOKUP", "LOWER", "MATCH", "MAX", "MID", "MIN",
    "MOD", "MONTH", "NETWORKDAYS", "NOT", "NPV", "OR", "PERCENTILE", "PI", "PMT", "POWER", "PPMT", "PRODUCT", "PV", "RANK", "RIGHT", "ROUND", "ROUNDDOWN", "ROUNDUP", "SEARCH", "SIGN", "SQRT", "STDEV",
    "SUBTOTAL", "SUM", "SUMIF", "SUMIFS", "SUMPRODUCT", "TEXT", "TRIM", "TRUNC", "UPPER", "VALUE", "VAR", "VLOOKUP", "WEEKDAY", "WORKDAY", "XIRR", "XNPV", "YEAR", "YEARFRAC",
];

/// The functions of Excel by their German names, as Excel in German writes them: what a
/// person types and reads there is taken and shown so by the app (the formulas are kept
/// with the English names, which agents and the engine read). Every one of
/// [`FUNCTIONS`] is here (a test holds that), and the frequent others.
pub const GERMAN: &[(&str, &str)] = &[
    ("ABS", "ABS"), ("AND", "UND"), ("AVERAGE", "MITTELWERT"), ("AVERAGEA", "MITTELWERTA"), ("AVERAGEIF", "MITTELWERTWENN"), ("AVERAGEIFS", "MITTELWERTWENNS"),
    ("CEILING", "OBERGRENZE"), ("CHAR", "ZEICHEN"), ("CHOOSE", "WAHL"), ("CLEAN", "SÄUBERN"), ("CODE", "CODE"), ("COLUMN", "SPALTE"), ("COLUMNS", "SPALTEN"),
    ("COMBIN", "KOMBINATIONEN"), ("CONCAT", "TEXTKETTE"), ("CONCATENATE", "VERKETTEN"), ("CORREL", "KORREL"), ("COUNT", "ANZAHL"), ("COUNTA", "ANZAHL2"),
    ("COUNTBLANK", "ANZAHLLEEREZELLEN"), ("COUNTIF", "ZÄHLENWENN"), ("COUNTIFS", "ZÄHLENWENNS"), ("DATE", "DATUM"), ("DATEVALUE", "DATWERT"), ("DAY", "TAG"),
    ("DAYS", "TAGE"), ("DAYS360", "TAGE360"), ("EDATE", "EDATUM"), ("EOMONTH", "MONATSENDE"), ("EVEN", "GERADE"), ("EXACT", "IDENTISCH"), ("EXP", "EXP"),
    ("FACT", "FAKULTÄT"), ("FALSE", "FALSCH"), ("FILTER", "FILTER"), ("FIND", "FINDEN"), ("FIXED", "FEST"), ("FLOOR", "UNTERGRENZE"), ("FV", "ZW"),
    ("HLOOKUP", "WVERWEIS"), ("HOUR", "STUNDE"), ("HYPERLINK", "HYPERLINK"), ("IF", "WENN"), ("IFERROR", "WENNFEHLER"), ("IFNA", "WENNNV"), ("IFS", "WENNS"),
    ("INDEX", "INDEX"), ("INDIRECT", "INDIREKT"), ("INT", "GANZZAHL"), ("IPMT", "ZINSZ"), ("IRR", "IKV"), ("ISBLANK", "ISTLEER"), ("ISERR", "ISTFEHL"),
    ("ISERROR", "ISTFEHLER"), ("ISEVEN", "ISTGERADE"), ("ISLOGICAL", "ISTLOG"), ("ISNA", "ISTNV"), ("ISNUMBER", "ISTZAHL"), ("ISODD", "ISTUNGERADE"),
    ("ISTEXT", "ISTTEXT"), ("LARGE", "KGRÖSSTE"), ("LEFT", "LINKS"), ("LEN", "LÄNGE"), ("LET", "LET"), ("LN", "LN"), ("LOG", "LOG"), ("LOG10", "LOG10"),
    ("LOOKUP", "VERWEIS"), ("LOWER", "KLEIN"), ("MATCH", "VERGLEICH"), ("MAX", "MAX"), ("MAXA", "MAXA"), ("MAXIFS", "MAXWENNS"), ("MEDIAN", "MEDIAN"),
    ("MID", "TEIL"), ("MIN", "MIN"), ("MINA", "MINA"), ("MINIFS", "MINWENNS"), ("MINUTE", "MINUTE"), ("MOD", "REST"), ("MODE", "MODALWERT"), ("MONTH", "MONAT"),
    ("MROUND", "VRUNDEN"), ("NA", "NV"), ("NETWORKDAYS", "NETTOARBEITSTAGE"), ("NOT", "NICHT"), ("NOW", "JETZT"), ("NPER", "ZZR"), ("NPV", "NBW"), ("ODD", "UNGERADE"),
    ("OFFSET", "BEREICH.VERSCHIEBEN"), ("OR", "ODER"), ("PERCENTILE", "QUANTIL"), ("PI", "PI"), ("PMT", "RMZ"), ("POWER", "POTENZ"), ("PPMT", "KAPZ"),
    ("PRODUCT", "PRODUKT"), ("PROPER", "GROSS2"), ("PV", "BW"), ("QUOTIENT", "QUOTIENT"), ("RAND", "ZUFALLSZAHL"), ("RANDBETWEEN", "ZUFALLSBEREICH"), ("RANK", "RANG"),
    ("RATE", "ZINS"), ("REPLACE", "ERSETZEN"), ("REPT", "WIEDERHOLEN"), ("RIGHT", "RECHTS"), ("ROUND", "RUNDEN"), ("ROUNDDOWN", "ABRUNDEN"), ("ROUNDUP", "AUFRUNDEN"),
    ("ROW", "ZEILE"), ("ROWS", "ZEILEN"), ("SEARCH", "SUCHEN"), ("SECOND", "SEKUNDE"), ("SEQUENCE", "SEQUENZ"), ("SIGN", "VORZEICHEN"), ("SMALL", "KKLEINSTE"),
    ("SORT", "SORTIEREN"), ("SQRT", "WURZEL"), ("STDEV", "STABW"), ("STDEVP", "STABWN"), ("SUBSTITUTE", "WECHSELN"), ("SUBTOTAL", "TEILERGEBNIS"), ("SUM", "SUMME"),
    ("SUMIF", "SUMMEWENN"), ("SUMIFS", "SUMMEWENNS"), ("SUMPRODUCT", "SUMMENPRODUKT"), ("SWITCH", "ERSTERWERT"), ("TEXT", "TEXT"), ("TEXTJOIN", "TEXTVERKETTEN"),
    ("TIME", "ZEIT"), ("TODAY", "HEUTE"), ("TRIM", "GLÄTTEN"), ("TRUE", "WAHR"), ("TRUNC", "KÜRZEN"), ("UNIQUE", "EINDEUTIG"), ("UPPER", "GROSS"), ("VALUE", "WERT"),
    ("VAR", "VARIANZ"), ("VARP", "VARIANZEN"), ("VLOOKUP", "SVERWEIS"), ("WEEKDAY", "WOCHENTAG"), ("WEEKNUM", "KALENDERWOCHE"), ("WORKDAY", "ARBEITSTAG"),
    ("XIRR", "XINTZINSFUSS"), ("XLOOKUP", "XVERWEIS"), ("XMATCH", "XVERGLEICH"), ("XNPV", "XKAPITALWERT"), ("YEAR", "JAHR"), ("YEARFRAC", "BRTEILJAHRE"),
];

#[cfg(test)]
mod csv_as_excel_writes_it {
    #[test]
    fn points_between_thousands_dates_and_a_decimal_comma() {
        let f = super::from_csv("n;x;d\n1.234;2,5;31.01.2026\n12;1.000,25;01.02.2026\n").unwrap();
        assert_eq!(f.column("n").unwrap().data, crate::data::Data::Int64(vec![Some(1234), Some(12)]));
        assert_eq!(f.column("x").unwrap().data, crate::data::Data::Float64(vec![Some(2.5), Some(1000.25)]));
        assert_eq!(f.column("d").unwrap().data.type_name(), "Date");
    }
}

#[cfg(test)]
mod german {
    #[test]
    fn every_function_offered_has_its_german_name_and_each_name_one_function() {
        for f in super::FUNCTIONS {
            assert!(super::GERMAN.iter().any(|(en, _)| en == f), "no German name for {f}");
        }
        let mut de: Vec<&str> = super::GERMAN.iter().map(|(_, d)| *d).collect();
        de.sort();
        let n = de.len();
        de.dedup();
        assert_eq!(de.len(), n, "a German name twice");
    }
}

/// Whether a new table of `dir` can have the name: there is none of it, and formulas
/// can write it as it is.
fn free_name(b: &dyn Backend, dir: &Path, name: &str) -> Result<(), String> {
    let stacks = store::stacks(dir).unwrap_or_default();
    if store::noted_files(b, dir).unwrap_or_default().iter().any(|(_, n)| n["region"].as_str().is_some_and(|r| r.eq_ignore_ascii_case(name))) || file(dir, name).exists() || stacks.iter().any(|s| s.name.eq_ignore_ascii_case(name)) {
        return Err(crate::said::said("table_exists", &[name], format!("there is a table {name:?} already")));
    }
    if name.is_empty() || !name.chars().all(|c| c.is_alphanumeric() || c == '_') || name.starts_with(|c: char| c.is_ascii_digit()) {
        return Err(crate::said::said("table_name", &[name], format!("{name:?} cannot be the name of a table: letters, digits and _, not a digit first (formulas write it as it is)")));
    }
    Ok(())
}

/// A new table of the directory `dir` from a frame: every column is data.
pub fn new_table(b: &dyn Backend, dir: &Path, name: &str, frame: &Frame) -> Result<(), String> {
    let path = file(dir, name);
    free_name(b, dir, name)?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("cannot make {}: {e}", parent.display()))?;
    }
    let columns: Vec<J> = frame.columns.iter().map(|c| json!({ "name": c.name, "dtype": c.data.type_name() })).collect();
    let note = json!({ "version": 2, "region": name, "kind": "table", "columns": columns, "plans": [] });
    store::write_parquet(b, &path, frame, Some(&note))
}

/// A new table with one empty row (a table has at least one), its columns by name and
/// type: one of the engine's kinds, or any type of the backend (`Decimal(10, 2)`,
/// `List(String)`, …).
pub fn new_table_of(b: &dyn Backend, dir: &Path, name: &str, columns: &[(String, String)]) -> Result<(), String> {
    let mut made = Vec::new();
    let mut typed = Vec::new();
    for (column, dtype) in columns {
        let kind = match empty(dtype, 1) {
            Ok(_) => dtype.clone(),
            Err(_) => {
                typed.push((column.clone(), dtype.clone()));
                b.kind_of(dtype)?
            }
        };
        made.push(Column::new(column.clone(), empty(&kind, 1)?));
    }
    new_table(b, dir, name, &Frame::of(made)?)?;
    if typed.is_empty() {
        return Ok(());
    }
    // The types of their own stand in the note; the file is written as they say.
    let path = file(dir, name);
    let mut note: J = b.read_note(&path)?.and_then(|n| serde_json::from_str(&n).ok()).ok_or("the note of the new table is not read")?;
    for c in note["columns"].as_array_mut().into_iter().flatten() {
        if let Some((_, dtype)) = typed.iter().find(|(n, _)| c["name"] == n.as_str()) {
            c["polars"] = json!(dtype);
        }
    }
    let frame = store::read_parquet(b, &path)?;
    store::write_parquet(b, &path, &frame, Some(&note)).inspect_err(|_| {
        let _ = std::fs::remove_file(&path);
    })
}

/// The Parquet files of a folder of data that carry no note: put there by another
/// program, they are no tables of it until [`adopt`] takes them in.
pub fn foreign(b: &dyn Backend, dir: &Path) -> Vec<PathBuf> {
    let data = dir.join("data");
    let home = if data.is_dir() { data } else { dir.to_path_buf() };
    let mut out: Vec<PathBuf> = std::fs::read_dir(&home).into_iter().flatten().flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "parquet")).filter(|p| b.read_note(p).is_ok_and(|n| n.is_none())).collect();
    out.sort();
    out
}

/// Take the Parquet files of a directory that carry no note (written by other programs)
/// as tables: each gets a note that names its columns, with the type of those that are of
/// none of the engine's kinds. The data is not changed. Returns the tables taken.
pub fn adopt(b: &dyn Backend, dir: &Path) -> Result<Vec<String>, String> {
    let data = dir.join("data");
    let home = if data.is_dir() { data } else { dir.to_path_buf() };
    let mut taken = Vec::new();
    let mut names: Vec<PathBuf> = std::fs::read_dir(&home).map_err(|e| format!("cannot read {}: {e}", home.display()))?.flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "parquet")).collect();
    names.sort();
    let known: Vec<String> = store::noted_files(b, dir).unwrap_or_default().iter().filter_map(|(_, n)| n["region"].as_str().map(str::to_lowercase)).collect();
    for path in names {
        if b.read_note(&path)?.is_some() {
            continue;
        }
        // The name of the file as a name formulas can write.
        let stem = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
        let mut name: String = stem.chars().map(|c| if c.is_alphanumeric() || c == '_' { c } else { '_' }).collect();
        if name.is_empty() || name.starts_with(|c: char| c.is_ascii_digit()) {
            name.insert(0, 'T');
        }
        if known.contains(&name.to_lowercase()) || taken.iter().any(|t: &String| t.eq_ignore_ascii_case(&name)) {
            return Err(format!("{} would be the table {name:?}, which there is already", path.display()));
        }
        // Under the name of its table (the file as it was stays if that is another).
        let to = home.join(format!("{name}.parquet"));
        if to != path && to.exists() {
            return Err(format!("{} would be the table {name:?}, but there is a file {} already: give one of them another name", path.display(), to.display()));
        }
        let frame = store::read_parquet(b, &path)?;
        let types = b.types(&path)?;
        let columns: Vec<J> = (frame.columns.iter())
            .map(|c| {
                let mut o = json!({ "name": c.name, "dtype": c.data.type_name() });
                if let Some((_, t)) = types.iter().find(|(n, _)| *n == c.name) {
                    o["polars"] = json!(t);
                }
                o
            })
            .collect();
        let note = json!({ "version": 2, "region": name, "kind": "table", "columns": columns, "plans": [] });
        b.write_parquet(&path, &frame, Some(&note.to_string()))?;
        if to != path {
            std::fs::rename(&path, &to).map_err(|e| format!("cannot name {} anew: {e}", path.display()))?;
        }
        taken.push(name);
    }
    Ok(taken)
}

/// A few rows of a frame that show what its columns hold: the first ones, and for each
/// column the first row with a value in it.
fn sample(frame: &Frame) -> Vec<usize> {
    let mut rows: Vec<usize> = (0..frame.height.min(3)).collect();
    rows.extend(frame.columns.iter().filter_map(|c| (0..frame.height).find(|k| c.data.text(*k).is_some())));
    rows.sort();
    rows.dedup();
    rows
}

/// The formula of a column translated: the tables are laid out as a small workbook in
/// memory, each on a sheet of its own with the columns the formula names, in all rows or
/// (`!all`) a [`sample`] of them, and `column` of `table` with `formula` filled down. The
/// engine's plan for that column, with its inputs (as [`crate::plans::Mapper::json`]).
fn translated(b: &dyn Backend, items: &[(J, Frame)], all: bool, table: &str, column: &str, formula: &str, row: Option<usize>) -> Result<J, String> {
    let said = formula.to_lowercase();
    let named = |name: &str| said.contains(&name.to_lowercase());
    let mut wb = Workbook::default();
    let mut regions: Vec<Region> = Vec::new();
    let mut home = None;
    for (note, frame) in items {
        let name = note["region"].as_str().unwrap_or_default();
        let own = name == table;
        let s = wb.sheets.len() as u32;
        if note["kind"] == "cells" {
            // Single values: a name and its value in each row.
            let wide = store::wide(frame.clone())?;
            let read: Vec<&Column> = wide.columns.iter().filter(|c| own || named(&crate::regions::written_name(&c.name))).collect();
            if read.is_empty() && !own {
                continue;
            }
            wb.sheets.push(Sheet { name: format!("t{s}"), ..Default::default() });
            let mut cells = Vec::new();
            let mut names: Vec<(&str, Option<Value>, &str)> = Vec::new();
            for c in &read {
                names.push((&c.name, if c.name == column && own { None } else { crate::apply::cell_values(&c.data, false)?.into_iter().next() }, c.data.type_name()));
            }
            if own && !read.iter().any(|c| c.name == column) {
                names.push((column, None, "Float64"));
            }
            for (r, (cell, value, dtype)) in names.into_iter().enumerate() {
                wb.cells.push(s, r as u32, 0, Value::Text(cell.to_string()), None, 0);
                wb.cells.push(s, r as u32, 1, value.unwrap_or(Value::Blank), None, 0);
                cells.push(NamedCell { name: cell.to_string(), row: r as u32, col: 1, dtype: dtype.to_string(), formula: None, logic: None });
            }
            if own {
                home = Some(regions.len());
            }
            let area = Area { sheet: s, first_row: 0, first_col: 0, last_row: cells.len().max(1) as u32 - 1, last_col: 1 };
            regions.push(Region { name: name.to_string(), kind: RegionKind::Cells, area, has_header: false, header_rows: 0, source: "detected", columns: Vec::new(), cells });
            continue;
        }
        // What the formula can read: columns of its own table, and of the tables it names.
        let read: Vec<&Column> = frame.columns.iter().filter(|c| (!own || c.name != column) && named(&c.name) && (own || named(name))).collect();
        // (A formula of one row is laid out with all rows: the row is where it is.)
        let all = all || (own && row.is_some());
        if read.is_empty() && !own {
            continue;
        }
        let rows: Vec<usize> = if all { (0..frame.height).collect() } else { sample(frame) };
        if own && rows.is_empty() {
            return Err(format!("the table {table:?} has no rows"));
        }
        wb.sheets.push(Sheet { name: format!("t{s}"), ..Default::default() });
        let mut columns = Vec::new();
        for (c, col) in read.iter().enumerate() {
            wb.cells.push(s, 0, c as u32, Value::Text(col.name.clone()), None, 0);
            let values = crate::apply::cell_values(&if all { col.data.clone() } else { col.data.take(&rows) }, false)?;
            for (r, v) in values.into_iter().enumerate() {
                wb.cells.push(s, r as u32 + 1, c as u32, v, None, 0);
            }
            columns.push(RegionColumn { name: col.name.clone(), col: c as u32, dtype: col.data.type_name().to_string(), formula: None, logic: None, exceptions: Vec::new() });
        }
        if own {
            let c = columns.len() as u32;
            wb.cells.push(s, 0, c, Value::Text(column.to_string()), None, 0);
            columns.push(RegionColumn { name: column.to_string(), col: c, dtype: "Float64".into(), formula: None, logic: None, exceptions: Vec::new() });
            home = Some(regions.len());
        }
        let area = Area { sheet: s, first_row: 0, first_col: 0, last_row: rows.len().max(1) as u32, last_col: columns.len() as u32 - 1 };
        regions.push(Region { name: name.to_string(), kind: RegionKind::Table, area, has_header: true, header_rows: 1, source: "excel table", columns, cells: Vec::new() });
    }
    let home = home.ok_or_else(|| crate::said::said("no_table", &[table], format!("no table named {table:?}; the tables are {:?}", items.iter().filter_map(|(n, _)| n["region"].as_str()).collect::<Vec<_>>())))?;
    let sheet = regions[home].area.sheet;
    // Names of the own table that read as addresses of cells are those names.
    let is_table = regions[home].kind == RegionKind::Table;
    let own: Vec<String> = if is_table { regions[home].columns.iter().map(|c| c.name.clone()).collect() } else { regions[home].cells.iter().map(|c| crate::regions::written_name(&c.name)).collect() };
    let formula = &names_first(formula, &own, is_table);
    // What still reads a cell by its address would read a cell of the small workbook laid
    // out here, which is another cell than the one meant: no plan.
    if let Some(at) = by_address(formula) {
        return Err(crate::said::said("by_address", &[&at], format!("reads cells by address ({at}): data has no cells, only columns and named values")));
    }
    // A formula of one row of a column: in that row only, as a row that is not as its column is.
    if let Some(r) = row {
        let (sheet_row, c) = (r as u32 + 1, regions[home].columns.len() as u32 - 1);
        if sheet_row > regions[home].area.last_row {
            return Err(format!("{table:?} has no row {}", r + 1));
        }
        let a1 = crate::regions::unstructured(formula, &regions, &regions[home], sheet_row, &wb)?;
        wb.cells.push(sheet, sheet_row, c, Value::Blank, Some(a1.clone()), 0);
        regions[home].columns[c as usize].exceptions = vec![crate::regions::Exception { row: sheet_row, formula: Some(a1), logic: None, dtype: None }];
        let context = crate::plans::Context::new(&wb, &regions);
        let mut mapper = crate::plans::Mapper::new(&wb, &regions, &context, Some(b.executor()));
        mapper.mixed = true;
        mapper.guarded = true;
        let mapped = mapper.map_row(home, column, sheet_row, false).map_err(|why| format!("{table}[{column}], row {}: {formula}: {why}", r + 1))?;
        return Ok(mapper.json(home, &mapped));
    }
    store::set_logic(&mut wb, &regions, &regions[home], column, Some(formula))?;
    // The formula as the engine reads it: that of the column's first row, or of the cell.
    let formula_at = |wb: &Workbook, row: u32, col: u32| (0..wb.cells.len()).find(|&i| (wb.cells.sheet[i], wb.cells.row[i], wb.cells.col[i]) == (sheet, row, col)).and_then(|i| wb.cells.formula[i].clone());
    match regions[home].kind {
        RegionKind::Cells => {
            let cell = regions[home].cells.iter_mut().find(|c| c.name == column).ok_or("the cell is not found again")?;
            cell.formula = formula_at(&wb, cell.row, cell.col);
        }
        _ => {
            let c = regions[home].columns.len() - 1;
            regions[home].columns[c].formula = formula_at(&wb, 1, c as u32);
        }
    }
    let context = crate::plans::Context::new(&wb, &regions);
    let mut mapper = crate::plans::Mapper::new(&wb, &regions, &context, Some(b.executor()));
    mapper.mixed = true;
    mapper.guarded = true;
    let mapped = mapper.map(home, column).map_err(|why| format!("{table}[{column}] = {formula}: {why}"))?;
    Ok(mapper.json(home, &mapped))
}

/// What a plan that holds values of the data was made from: the values of the columns
/// it reads (`reads` of its entry), and how long every table is.
fn seen(items: &[(J, Frame)], reads: &J) -> String {
    use std::hash::{Hash, Hasher};
    let mut h = std::collections::hash_map::DefaultHasher::new();
    for (note, frame) in items {
        (note["region"].as_str(), frame.height).hash(&mut h);
    }
    for read in reads.as_array().into_iter().flatten() {
        let column = items.iter().find(|(n, _)| n["region"] == read[0]).and_then(|(_, f)| f.column(read[1].as_str().unwrap_or_default()));
        read.to_string().hash(&mut h);
        if let Some(column) = column {
            hash_data(&mut h, &column.data);
        }
    }
    format!("{:016x}", h.finish())
}

pub(crate) fn hash_data(h: &mut impl std::hash::Hasher, data: &Data) {
    use std::hash::Hash;
    match data {
        Data::Null(n) => n.hash(h),
        Data::Bool(v) => v.hash(h),
        Data::Int64(v) | Data::Datetime(v) | Data::Time(v) | Data::Duration(v) => v.hash(h),
        Data::Date(v) => v.hash(h),
        Data::Float64(v) => v.iter().for_each(|x| x.map(f64::to_bits).hash(h)),
        Data::String(v) => v.hash(h),
    }
}

/// How a table is made, as the backends take it: its steps, each join by a relation
/// written as the join it is.
fn backend_spec(files: &[(PathBuf, J)], spec: &J) -> Result<String, String> {
    let mut out = crate::query::normalized(spec);
    let steps = crate::measures::resolved(files, &crate::relations::joins_resolved(files, &crate::query::steps_of(spec))?)?;
    out["steps"] = J::Array(steps);
    Ok(out.to_string())
}

/// The tables a table is made from, as its note says (none: it is a table of data).
fn sources_of(spec: &J) -> Vec<String> {
    crate::query::sources(&crate::query::steps_of(spec))
}

/// What a table made from others was made from: how it is made, and those tables as
/// they are.
fn seen_sources(items: &[(J, Frame)], spec: &J) -> String {
    use std::hash::{Hash, Hasher};
    let mut h = std::collections::hash_map::DefaultHasher::new();
    spec.to_string().hash(&mut h);
    for name in sources_of(spec) {
        for (_, frame) in items.iter().filter(|(n, _)| n["region"] == name.as_str()) {
            (&name, frame.height).hash(&mut h);
            for c in &frame.columns {
                c.name.hash(&mut h);
                hash_data(&mut h, &c.data);
            }
        }
    }
    format!("{:016x}", h.finish())
}

/// The files of the tables a table is made from.
fn source_files(files: &[(PathBuf, J)], spec: &J) -> Result<Vec<(String, PathBuf)>, String> {
    sources_of(spec).into_iter().map(|name| Ok((name.clone(), files[table_at(files, &name)?].0.clone()))).collect()
}

/// Make the table `name` from other tables, or change how it is made. `spec` says how:
///
/// ```json
/// {"source": "Orders",
///  "join": {"table": "Regions", "on": [["region", "name"]]},
///  "filter": "pl.col(\"qty\") > 2",
///  "group": ["region"],
///  "every": {"date": "month"},
///  "values": [{"name": "amount", "column": "amount", "how": "sum"}, {"name": "n", "how": "count"},
///             {"name": "share", "expr": "pl.col(\"amount\").sum() / 100"}],
///  "sort": [{"column": "amount", "desc": true}]}
/// ```
///
/// The rows of `source`; with `join`, beside each the columns of the row of another
/// table that has the same values in the columns of `on` (the first such row; a name
/// both tables have gets the other table's name behind it); of these the rows for which
/// `filter` holds (an expression of the backend); with `group`, one row for each
/// combination of values of those columns (a column of dates named in `every` by its
/// `month` or `year`: the first day of it), with `values` of its rows (`how` is `sum`,
/// `mean`, `median`, `min`, `max`, `count`, `n_unique`, `first` or `last`; or an
/// expression of the backend); `values` without `group`: one row, of all rows (as a
/// PivotTable with fields in »Werte« only); in the order `sort` says. `chart` says how the app
/// draws it (`{"kind": "bar"|"line"|"spread", "x": column, "y": column}`). The table is made anew whenever
/// what it is made from is another ([`recalculate`]); it can have calculated columns of
/// its own ([`set_formula`]).
pub fn derive(b: &dyn Backend, dir: &Path, name: &str, spec: &J) -> Result<Recalculation, String> {
    let files = store::noted_files(b, dir)?;
    // A join by a relation keeps its name and says the table and columns it is now.
    let mut spec = spec.clone();
    if spec["steps"].is_array() {
        spec["steps"] = J::Array(crate::relations::joins_resolved(&files, &crate::query::steps_of(&spec))?);
    }
    let spec = &spec;
    let sources = sources_of(spec);
    if spec["source"].as_str().is_none() && !spec["steps"].is_array() {
        return Err("a table made from another needs `source`: the table it is made from (or `steps`, the first a source)".into());
    }
    crate::query::valid(&crate::query::steps_of(spec))?;
    for s in &sources {
        if files[table_at(&files, s)?].1["kind"] == "cells" {
            return Err(crate::said::said("derive_cells", &[s], format!("{s:?} holds single values, no rows: a table is made from a table")));
        }
    }
    // No circle: none of the tables it is made from is made from it.
    let (mut todo, mut met) = (sources.clone(), std::collections::HashSet::new());
    while let Some(t) = todo.pop() {
        if t == name {
            return Err(format!("{name:?} would be made from itself"));
        }
        if met.insert(t.clone()) {
            todo.extend(sources_of(&files[table_at(&files, &t)?].1["derived"]));
        }
    }
    let (path, mut note) = match files.iter().find(|(_, n)| n["region"] == name) {
        Some((_, n)) if !n["derived"].is_object() => return Err(format!("{name:?} is a table of data: a table made from others has a name of its own")),
        Some((path, n)) => (path.clone(), n.clone()),
        None => {
            free_name(b, dir, name)?;
            (file(dir, name), json!({ "version": 2, "region": name, "kind": "derived", "columns": [], "plans": [] }))
        }
    };
    note["derived"] = spec.clone();
    note["seen"] = json!(seen_sources(&read_all(b, &files)?, spec));
    note.as_object_mut().map(|o| o.remove("failed"));
    b.derive(&backend_spec(&files, spec)?, &source_files(&files, spec)?, &path, &note.to_string())?;
    measure_formats(b, dir, name)?;
    settle(b, dir)
}

/// A value of a group that is a measure has the number format of the measure, where the
/// column has none of its own yet.
fn measure_formats(b: &dyn Backend, dir: &Path, name: &str) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let Some(k) = files.iter().position(|(_, n)| n["region"] == name) else { return Ok(()) };
    let steps = crate::query::steps_of(&files[k].1["derived"]);
    let source = steps.first().and_then(|s| s["table"].as_str()).unwrap_or_default().to_string();
    let measures = files.iter().find(|(_, n)| n["region"] == source.as_str()).map(|(_, n)| n["measures"].clone()).unwrap_or(J::Null);
    let mut changed = false;
    for v in steps.iter().filter(|s| s["op"] == "group").flat_map(|s| s["values"].as_array().cloned().unwrap_or_default()) {
        let Some(m) = v["measure"].as_str() else { continue };
        let Some(format) = measures.as_array().into_iter().flatten().find(|x| x["name"] == m).and_then(|x| x["format"].as_str()) else { continue };
        let column = v["name"].as_str().unwrap_or(m);
        if let Some(entry) = files[k].1["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == column && c["format"].is_null()) {
            entry["format"] = json!(format);
            changed = true;
        }
    }
    if changed {
        store::write_parquet(b, &files[k].0, &store::read_parquet(b, &files[k].0)?, Some(&files[k].1))?;
    }
    Ok(())
}

/// The tables made from `table` (from its `column`, if one is named).
fn made_from(files: &[(PathBuf, J)], table: &str, column: Option<&str>) -> Vec<String> {
    let names = |v: &J| -> Vec<String> { v.as_array().into_iter().flatten().filter_map(|x| x.as_str().or(x["column"].as_str()).map(str::to_string)).collect() };
    (files.iter())
        .filter(|(_, n)| sources_of(&n["derived"]).iter().any(|s| s == table))
        .filter(|(_, n)| {
            let (spec, Some(column)) = (&n["derived"], column) else { return true };
            if spec["steps"].is_array() {
                return crate::query::names_column(&crate::query::steps_of(spec), table, column);
            }
            let own = spec["source"] == table;
            let on = spec["join"]["on"].as_array().into_iter().flatten().any(|pair| (own && pair[0] == column) || (spec["join"]["table"] == table && pair[1] == column));
            on || (own && (names(&spec["group"]).iter().any(|c| c == column) || names(&spec["values"]).iter().any(|c| c == column)))
        })
        .filter_map(|(_, n)| n["region"].as_str().map(str::to_string))
        .collect()
}

/// Refuses a change of what a table made from others is made of.
fn not_derived(note: &J, table: &str, column: Option<&str>) -> Result<(), String> {
    if !note["derived"].is_object() {
        return Ok(());
    }
    let from = crate::query::sources(&crate::query::steps_of(&note["derived"])).into_iter().next().unwrap_or_default();
    let made = |c: &str| note["columns"].as_array().into_iter().flatten().any(|e| e["name"] == c && e["derived"] == true);
    match column {
        Some(c) if !made(c) => Ok(()),
        Some(c) => Err(format!("{table}[{c}] is what {table:?} is made of (from {from:?}): change how the table is made")),
        None => Err(format!("{table:?} is made from {from:?}: it has the columns that gives, and calculated columns of its own")),
    }
}

/// The entry of a calculated column in the note of its table, and its plan. A plan made
/// from a few rows runs on all of them, unless it holds values of the data (a table it
/// looks up in): then it is made from all rows.
fn planned(b: &dyn Backend, items: &[(J, Frame)], table: &str, column: &str, written: &str) -> Result<(J, J), String> {
    // A measure named in it is its formula over the whole columns (crate::measures).
    let note = items.iter().find(|(n, _)| n["region"] == table).map_or(J::Null, |(n, _)| n.clone());
    let formula = &crate::measures::in_formula(&note, table, written)?;
    let mut new = translated(b, items, false, table, column, formula, None)?;
    if new["baked"] == true {
        new = translated(b, items, true, table, column, formula, None)?;
        // A plan that holds values of the data is made anew when what it read changes;
        // one that does not say what it read would hold them for ever.
        if new["reads"].as_array().is_none_or(|r| r.is_empty()) && !names(formula).is_empty() {
            return Err(format!("the plan would hold the values of {} as they are now", names(formula).iter().map(|(_, n)| n.as_str()).collect::<Vec<_>>().join(", ")));
        }
        new["seen"] = json!(seen(items, &new["reads"]));
    }
    // The formula as written is the formula of the column: there is no other form of it.
    let plan = new["plan"].take();
    new["name"] = json!(column);
    new["formula"] = json!(written);
    if written != formula {
        new["logic"] = json!(written.trim().trim_start_matches('=').trim());
    }
    Ok((new, plan))
}

fn read_all(b: &dyn Backend, files: &[(PathBuf, J)]) -> Result<Vec<(J, Frame)>, String> {
    files.iter().map(|(p, n)| Ok((n.clone(), store::read_parquet(b, p)?))).collect()
}

/// Put the entry of a column into the note of its table, with its plan (if it has one);
/// plans no column uses any more leave the note.
fn noted(note: &mut J, mut entry: J, plan: Option<J>) {
    let column = entry["name"].clone();
    let mut plans = note["plans"].as_array().cloned().unwrap_or_default();
    if let Some(p) = plan {
        plans.push(p);
        entry["plan"] = json!(plans.len() - 1);
    }
    let mut columns = note["columns"].as_array().cloned().unwrap_or_default();
    match columns.iter_mut().find(|c| c["name"] == column) {
        Some(c) => {
            // How its numbers are shown and what it says beside its data stay the column's.
            for key in COLUMN_PROPS.iter().chain(&["format"]) {
                if entry[key].is_null() && !c[key].is_null() {
                    entry[key] = c[key].clone();
                }
            }
            *c = entry
        }
        None => columns.push(entry),
    }
    // The numbers of the plans in use, in the order of their first use.
    let mut kept: Vec<J> = Vec::new();
    let mut number = std::collections::HashMap::new();
    let mut renumber = |o: &mut J| {
        if let Some(n) = o["plan"].as_u64() {
            let to = *number.entry(n).or_insert_with(|| {
                kept.push(plans[n as usize].clone());
                kept.len() - 1
            });
            o["plan"] = json!(to);
        }
    };
    for c in columns.iter_mut() {
        renumber(c);
        for key in ["exceptions", "each"] {
            c[key].as_array_mut().into_iter().flatten().for_each(&mut renumber);
        }
        // (Indexing made the keys; a column without them has none.)
        if let Some(o) = c.as_object_mut() {
            o.retain(|_, v| !v.is_null());
        }
    }
    note["columns"] = J::Array(columns);
    note["plans"] = J::Array(kept);
}

/// Calculate all that is calculated in the directory. A plan that holds values of the
/// data it was made from (a table it looks up in) is made anew where that data is
/// another now, until nothing changes any more.
pub fn recalculate(b: &dyn Backend, dir: &Path) -> Result<Recalculation, String> {
    recalculating(b, dir, false)
}

/// Beside a workbook: the tables made from others made anew where what they are made from
/// is another now, and their own calculated columns; the workbook's tables stay as they
/// are (`run` made them). A table that cannot be made any more (what it is made from is
/// gone) keeps its rows and says why (`failed` in its note); the others go on.
pub fn rederive(b: &dyn Backend, dir: &Path) -> Result<Recalculation, String> {
    recalculating(b, dir, true)
}

fn recalculating(b: &dyn Backend, dir: &Path, derived_only: bool) -> Result<Recalculation, String> {
    let mut files = store::noted_files(b, dir)?;
    if derived_only && !files.iter().any(|(_, n)| n["derived"].is_object()) {
        return Ok(Recalculation::default());
    }
    let ours = |n: &J| !derived_only || n["derived"].is_object();
    let mut rounds = 0;
    loop {
        let report = store::recalculate_files_where(b, &files, &ours)?;
        let items = read_all(b, &files)?;
        let mut changed = false;
        let mine: Vec<usize> = (0..files.len()).filter(|&k| ours(&files[k].1)).collect();
        for k in mine {
            let table = files[k].1["region"].as_str().unwrap_or_default().to_string();
            let baked: Vec<J> = files[k].1["columns"].as_array().into_iter().flatten().filter(|c| c["baked"] == true).cloned().collect();
            for c in baked {
                if c["seen"] == seen(&items, &c["reads"]).as_str() {
                    continue;
                }
                let (Some(column), Some(formula)) = (c["name"].as_str(), c["logic"].as_str().or(c["formula"].as_str())) else { continue };
                let (entry, plan) = planned(b, &items, &table, column, formula)?;
                noted(&mut files[k].1, as_before(entry, &c), Some(plan));
                changed = true;
            }
            // What a calculated column holds says of what type it is.
            let mut typed = false;
            for c in files[k].1["columns"].as_array_mut().into_iter().flatten() {
                let dtype = c["name"].as_str().and_then(|n| items[k].1.column(n)).map(|col| col.data.type_name());
                if c["formula"].is_string() && c["shown"].is_null() && dtype.is_some_and(|d| c["dtype"] != d) {
                    c["dtype"] = json!(dtype);
                    typed = true;
                }
            }
            if typed {
                store::write_parquet(b, &files[k].0, &items[k].1, Some(&files[k].1))?;
            }
        }
        if changed {
            for ((path, note), (_, frame)) in files.iter().zip(&items).filter(|((_, n), _)| ours(n)) {
                store::write_parquet(b, path, frame, Some(note))?;
            }
        }
        // The tables made from others, where what they are made from is another now;
        // what reads them is calculated in the next round.
        let mut moved = false;
        for k in 0..files.len() {
            let spec = files[k].1["derived"].clone();
            if !spec.is_object() {
                continue;
            }
            let now = seen_sources(&items, &spec);
            if files[k].1["seen"] == now.as_str() {
                continue;
            }
            files[k].1["seen"] = json!(now);
            files[k].1.as_object_mut().map(|o| o.remove("failed"));
            let made = source_files(&files, &spec).and_then(|sources| b.derive(&backend_spec(&files, &spec)?, &sources, &files[k].0, &files[k].1.to_string()));
            match made {
                Ok((_, noted)) => files[k].1 = serde_json::from_str(&noted).map_err(|e| format!("the note is not JSON: {e}"))?,
                // It keeps the rows it has and says why; the rest is calculated on.
                Err(why) => {
                    files[k].1["failed"] = json!(why);
                    store::write_parquet(b, &files[k].0, &items[k].1, Some(&files[k].1))?;
                }
            }
            moved = true;
        }
        // The columns written as expressions of the backend (Polars), on the files as
        // they are now; what reads them is calculated in the next round.
        for (path, note) in files.iter_mut().filter(|(_, n)| ours(n)) {
            let written: Vec<(String, String)> = note["columns"].as_array().into_iter().flatten().filter_map(|c| Some((c["name"].as_str()?.to_string(), c["expr"].as_str()?.to_string()))).collect();
            if !written.is_empty() {
                let (other, now) = b.expressions(path, &written, &note.to_string())?;
                *note = serde_json::from_str(&now).map_err(|e| format!("the note is not JSON: {e}"))?;
                moved |= other;
            }
        }
        if !changed && !moved {
            store::note_held(dir, &report, &files, derived_only);
            return Ok(report);
        }
        rounds += 1;
        if rounds > 20 {
            return Err("the calculation does not come to rest: columns read each other in a circle".into());
        }
    }
}

/// Give `column` of `table` a formula (see the module), or make it data again (`None`:
/// it keeps the values it has). A column the table does not have yet is added. All that
/// is calculated in the directory is calculated anew.
pub fn set_formula(b: &dyn Backend, dir: &Path, table: &str, column: &str, formula: Option<&str>) -> Result<Recalculation, String> {
    formula_set(b, dir, table, column, formula, noted_new)
}

/// The formula a column has, translated anew (what it names is another now): the rows that
/// are not as the column is stay what they are.
pub(crate) fn formula_again(b: &dyn Backend, dir: &Path, table: &str, column: &str, formula: &str) -> Result<Recalculation, String> {
    formula_set(b, dir, table, column, Some(formula), noted_again)
}

fn noted_new(note: &mut J, entry: J, plan: J) {
    noted(note, entry, Some(plan));
}

fn formula_set(b: &dyn Backend, dir: &Path, table: &str, column: &str, formula: Option<&str>, put: fn(&mut J, J, J)) -> Result<Recalculation, String> {
    let mut files = store::noted_files(b, dir)?;
    let at = files.iter().position(|(_, n)| n["region"] == table).ok_or_else(|| crate::said::said("no_table", &[table], format!("no table named {table:?}; the tables are {:?}", files.iter().filter_map(|(_, n)| n["region"].as_str()).collect::<Vec<_>>())))?;
    changeable(dir, &files[at].1)?;
    not_derived(&files[at].1, table, Some(column))?;
    let mut frame = store::read_parquet(b, &files[at].0)?;
    match formula.map(|f| f.trim().trim_start_matches('=').trim()) {
        // An expression of Polars: kept as written, worked out by the backend.
        Some(f) if f.starts_with("pl.") || f.starts_with("(pl.") => {
            let kept = files[at].1.clone();
            noted(&mut files[at].1, json!({ "name": column, "dtype": "Null", "expr": f }), None);
            if frame.column(column).is_none() {
                frame.columns.push(Column::new(column, Data::Null(frame.height)));
            }
            store::write_parquet(b, &files[at].0, &frame, Some(&files[at].1))?;
            // What cannot be worked out leaves the table as it was.
            return settle(b, dir).inspect_err(|_| {
                let _ = store::read_parquet(b, &files[at].0).map(|mut f| {
                    if !kept["columns"].as_array().into_iter().flatten().any(|c| c["name"] == column) {
                        f.columns.retain(|c| c.name != column);
                    }
                    store::write_parquet(b, &files[at].0, &f, Some(&kept))
                });
            });
        }
        Some(f) => {
            let (entry, plan) = planned(b, &read_all(b, &files)?, table, column, f)?;
            put(&mut files[at].1, entry, plan);
            if frame.column(column).is_none() {
                frame.columns.push(Column::new(column, Data::Null(frame.height)));
            }
        }
        None => {
            let dtype = frame.column(column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?.data.type_name();
            noted(&mut files[at].1, json!({ "name": column, "dtype": dtype }), None);
        }
    }
    store::write_parquet(b, &files[at].0, &frame, Some(&files[at].1))?;
    settle(b, dir)
}

/// A formula in which the names that read as addresses of cells (`c2`, `ab12`) are
/// written as the columns or single values they name (`[@c2]`): in data without a
/// workbook there are no cells, and a name of the own table is that. Other text of the
/// formula stays as it is.
fn names_first(formula: &str, own: &[String], table: bool) -> String {
    let Ok(e) = xl_formula::parse(formula.trim().trim_start_matches('=')) else { return formula.to_string() };
    let mut hit = false;
    let out = crate::regions::rewritten(&e, &mut |x| match x {
        Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text } => own.iter().find(|n| n.eq_ignore_ascii_case(text)).map(|n| {
            hit = true;
            if table { Expr::Structured { table: None, spec: format!("[@{n}]") } } else { Expr::Name { prefix: None, text: n.clone() } }
        }),
        _ => None,
    });
    if hit { out.to_string() } else { formula.to_string() }
}

/// The first reference of a formula to cells by their address (`B3`, `E15:E17`, `A:A`,
/// `Rates!B1`), if it has one.
fn by_address(formula: &str) -> Option<String> {
    let e = xl_formula::parse(formula.trim().trim_start_matches('=')).ok()?;
    let mut first = None;
    crate::regions::rewritten(&e, &mut |x| {
        if let (None, Expr::Ref { prefix, text, .. }) = (&first, x) {
            first = Some(format!("{}{text}", prefix.as_deref().unwrap_or_default()));
        }
        None
    });
    first
}

/// The columns and single values a formula names: (table if it is said, name; own row).
fn names(formula: &str) -> Vec<(Option<String>, String)> {
    let mut out = Vec::new();
    let Ok(e) = xl_formula::parse(formula.trim().trim_start_matches('=')) else { return out };
    let bare = |s: &str| s.trim().trim_start_matches('[').trim_end_matches(']').trim_start_matches('@').to_string();
    crate::regions::rewritten(&e, &mut |x| {
        match x {
            Expr::Name { prefix: None, text } => out.push((None, text.clone())),
            // (A name that reads as the address of a cell: see `names_first`.)
            Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text } => out.push((None, text.clone())),
            Expr::Structured { table, spec } => {
                let inner = spec.strip_prefix('[').and_then(|s| s.strip_suffix(']')).unwrap_or(spec);
                out.extend(inner.split("]:[").filter(|p| !p.trim().is_empty()).map(|p| (table.clone(), bare(p))));
            }
            _ => {}
        }
        None
    });
    out
}

/// A formula of `home` with the column `old` of `table` written as `new`; `None` if it
/// does not name it.
fn renamed(formula: &str, home: &str, table: &str, old: &str, new: &str) -> Option<String> {
    let e = xl_formula::parse(formula).ok()?;
    let mut hit = false;
    let same = |a: &str| a.eq_ignore_ascii_case(old);
    let out = crate::regions::rewritten(&e, &mut |x| match x {
        Expr::Name { prefix: None, text } | Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text } if home == table && same(text) => {
            hit = true;
            Some(Expr::Name { prefix: None, text: new.to_string() })
        }
        Expr::Structured { table: t, spec } if t.as_deref().map_or(home == table, |t| t.eq_ignore_ascii_case(table)) => {
            // Each name between brackets, with or without the @ of the own row.
            let mut to = String::new();
            let mut rest = spec.as_str();
            while let Some(open) = rest.find(|c: char| c != '[' && c != '@' && c != ':' && c != ']' && c != ' ') {
                let end = rest[open..].find(']').map_or(rest.len(), |k| open + k);
                to.push_str(&rest[..open]);
                if same(rest[open..end].trim()) {
                    hit = true;
                    to.push_str(new);
                } else {
                    to.push_str(&rest[open..end]);
                }
                rest = &rest[end..];
            }
            to.push_str(rest);
            Some(Expr::Structured { table: t.clone(), spec: to })
        }
        _ => None,
    });
    hit.then(|| out.to_string())
}

/// The calculated columns that name `column` of `table`: (table, column).
fn readers(files: &[(PathBuf, J)], table: &str, column: Option<&str>) -> Vec<(String, String)> {
    let mut out = Vec::new();
    for (_, note) in files {
        let home = note["region"].as_str().unwrap_or_default();
        for c in note["columns"].as_array().into_iter().flatten() {
            // An expression of Polars names the columns of its own table, in quotes.
            if let (Some(name), Some(e), Some(col)) = (c["name"].as_str(), c["expr"].as_str(), column) {
                if home == table && name != col && (e.contains(&format!("\"{col}\"")) || e.contains(&format!("'{col}'"))) {
                    out.push((home.to_string(), name.to_string()));
                }
                continue;
            }
            let (Some(name), Some(formula)) = (c["name"].as_str(), c["formula"].as_str()) else { continue };
            let reads = names(formula).iter().any(|(t, n)| match column {
                Some(col) => n.eq_ignore_ascii_case(col) && t.as_deref().map_or(home == table, |t| t.eq_ignore_ascii_case(table)),
                None => t.as_deref().is_some_and(|t| t.eq_ignore_ascii_case(table)),
            });
            if reads && !(home == table && column == Some(name)) {
                out.push((home.to_string(), name.to_string()));
            }
        }
    }
    out
}

fn table_at(files: &[(PathBuf, J)], table: &str) -> Result<usize, String> {
    files.iter().position(|(_, n)| n["region"] == table).ok_or_else(|| crate::said::said("no_table", &[table], format!("no table named {table:?}; the tables are {:?}", files.iter().filter_map(|(_, n)| n["region"].as_str()).collect::<Vec<_>>())))
}

/// A new column of data in a table, empty: `dtype` is `Int64`, `Float64`, `String`,
/// `Boolean` or `Date`.
pub fn add_column(b: &dyn Backend, dir: &Path, table: &str, column: &str, dtype: &str) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    not_derived(&files[at].1, table, None)?;
    let mut frame = store::read_parquet(b, &files[at].0)?;
    if column.trim().is_empty() || frame.column(column).is_some() {
        return Err(format!("{table:?} has a column {column:?} already, or the name is empty"));
    }
    // One of the engine's kinds, or a type of the backend held as one of them.
    let entry = match empty(dtype, frame.height) {
        Ok(data) => {
            frame.columns.push(Column::new(column, data));
            json!({ "name": column, "dtype": dtype })
        }
        Err(_) => {
            let kind = b.kind_of(dtype)?;
            frame.columns.push(Column::new(column, empty(&kind, frame.height)?));
            json!({ "name": column, "dtype": kind, "polars": dtype })
        }
    };
    noted(&mut files[at].1, entry, None);
    store::write_parquet(b, &files[at].0, &frame, Some(&files[at].1))
}

/// How the numbers of a column (of single values: of one, by its name) are shown: a number
/// format as Excel writes it (`#,##0.00 "€"`, `0.0%`, `dd.mm.yyyy`); `None` as their type
/// says. The data stays as it is; the file for Excel takes it.
pub fn set_format(b: &dyn Backend, dir: &Path, table: &str, column: &str, format: Option<&str>) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    let entry = files[at].1["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?;
    match format.map(str::trim).filter(|f| !f.is_empty() && *f != "General") {
        Some(f) => entry["format"] = json!(f),
        None => {
            entry.as_object_mut().map(|o| o.remove("format"));
        }
    }
    store::write_parquet(b, &files[at].0, &store::read_parquet(b, &files[at].0)?, Some(&files[at].1))
}

/// The values a formula of the row gives over the rows of `table`, without keeping it
/// (what a check or a rule with `when` asks): translated and run as a calculated column
/// would be, on the data as it is.
pub fn evaluate(b: &dyn Backend, dir: &Path, table: &str, formula: &str) -> Result<Data, String> {
    evaluate_all(b, dir, table, &[formula], None)?.into_iter().next().ok_or_else(|| format!("the formula {formula} gives no values"))
}

/// The values of several formulas over the rows of `table` (as [`evaluate`]), with one
/// reading of the tables and one calculation; `own`: the rows of `table`, read already.
pub fn evaluate_all(b: &dyn Backend, dir: &Path, table: &str, formulas: &[&str], own: Option<&Frame>) -> Result<Vec<Data>, String> {
    let files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    let items: Vec<(J, Frame)> = files
        .iter()
        .enumerate()
        .map(|(k, (p, n))| match (k == at, own) {
            (true, Some(f)) => Ok((n.clone(), f.clone())),
            _ => Ok((n.clone(), store::read_parquet(b, p)?)),
        })
        .collect::<Result<_, String>>()?;
    let mut notes: Vec<J> = files.iter().map(|(_, n)| n.clone()).collect();
    let names: Vec<String> = (0..formulas.len()).map(|k| format!("__wenn{k}")).collect();
    for (name, formula) in names.iter().zip(formulas) {
        let (entry, plan) = planned(b, &items, table, name, formula.trim().trim_start_matches('=').trim())?;
        if let Some(note) = notes.get_mut(at) {
            noted(note, entry, Some(plan));
        }
    }
    let mut frames: Vec<Frame> = items.into_iter().zip(&files).map(|((_, f), (_, n))| if n["kind"] == "cells" { store::wide(f) } else { Ok(f) }).collect::<Result<_, _>>()?;
    let frame = frames.get_mut(at).ok_or("no such table")?;
    for name in &names {
        frame.columns.push(Column::new(name, Data::Null(frame.height)));
    }
    crate::plans::recalculate(b.executor(), &notes, &mut frames)?;
    let frame = frames.get(at).ok_or("no such table")?;
    names.iter().zip(formulas).map(|(name, formula)| frame.column(name).map(|c| c.data.clone()).ok_or_else(|| format!("the formula {formula} gives no values"))).collect()
}

/// What a column says beside its data, set in its note (`null` takes one away): `about`
/// (what it holds, in words), `align` (`left`, `center`, `right`), `wrap` (a truth),
/// `check` (what its values must be, see [`checked`]) and `rules` (how it is marked,
/// see the plan's conditional formatting). The data stays as it is.
pub const COLUMN_PROPS: &[&str] = &["about", "align", "wrap", "check", "rules"];

/// What a table says beside its data: `about`, `style` (`{"header": true, "banded": true}`)
/// and `row_rules` (rows marked by a condition).
pub const TABLE_PROPS: &[&str] = &["about", "style", "row_rules"];

/// What was said of a region of a workbook beside the workbook (its key, relations and
/// measures, the properties of table and columns), from its note `old` into the one made
/// from the workbook anew.
pub(crate) fn said_before(note: &mut J, old: &J) {
    fn over(new: &mut J, old: &J, keys: &mut dyn Iterator<Item = &&str>) {
        for key in keys {
            if let (Some(v), None) = (old.get(*key).filter(|v| !v.is_null()), new.get(*key)) {
                new[*key] = v.clone();
            }
        }
    }
    over(note, old, &mut TABLE_PROPS.iter().chain(&["key", "relations", "measures"]));
    for c in note.get_mut("columns").and_then(J::as_array_mut).into_iter().flatten() {
        if let Some(was) = old["columns"].as_array().into_iter().flatten().find(|o| o["name"] == c["name"]) {
            over(c, was, &mut COLUMN_PROPS.iter());
        }
    }
}

/// Sets what a column says beside its data ([`COLUMN_PROPS`]); a key with `null` goes.
pub fn set_column_props(b: &dyn Backend, dir: &Path, table: &str, column: &str, props: &J) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    let given = props.as_object().ok_or("the properties of a column are an object: {\"about\": \"…\"}")?;
    if let Some(bad) = given.keys().find(|k| !COLUMN_PROPS.contains(&k.as_str())) {
        return Err(format!("{bad:?} is nothing a column says; there are {}", COLUMN_PROPS.join(", ")));
    }
    check_props(given)?;
    let entry = files[at].1["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?;
    for (k, v) in given {
        match v {
            J::Null => {
                entry.as_object_mut().map(|o| o.remove(k));
            }
            v => entry[k] = v.clone(),
        }
    }
    store::write_parquet(b, &files[at].0, &store::read_parquet(b, &files[at].0)?, Some(&files[at].1))
}

/// Sets what a table says beside its data ([`TABLE_PROPS`]); a key with `null` goes.
pub fn set_table_props(b: &dyn Backend, dir: &Path, table: &str, props: &J) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    let given = props.as_object().ok_or("the properties of a table are an object: {\"about\": \"…\"}")?;
    if let Some(bad) = given.keys().find(|k| !TABLE_PROPS.contains(&k.as_str())) {
        return Err(format!("{bad:?} is nothing a table says; there are {}", TABLE_PROPS.join(", ")));
    }
    if let Some(r) = given.get("row_rules") {
        crate::marks::valid_rows(r)?;
    }
    for (k, v) in given {
        match v {
            J::Null => {
                files[at].1.as_object_mut().map(|o| o.remove(k));
            }
            v => files[at].1[k] = v.clone(),
        }
    }
    store::write_parquet(b, &files[at].0, &store::read_parquet(b, &files[at].0)?, Some(&files[at].1))
}

/// Whether the properties given are written as they must be.
fn check_props(given: &serde_json::Map<String, J>) -> Result<(), String> {
    if let Some(a) = given.get("align").filter(|a| !a.is_null()) {
        if !matches!(a.as_str(), Some("left" | "center" | "right")) {
            return Err(format!("align is left, center or right, not {a}"));
        }
    }
    if let Some(w) = given.get("wrap").filter(|w| !w.is_null() && !w.is_boolean()) {
        return Err(format!("wrap is true or false, not {w}"));
    }
    if let Some(a) = given.get("about").filter(|a| !a.is_null() && !a.is_string()) {
        return Err(format!("about is a text, not {a}"));
    }
    if let Some(c) = given.get("check") {
        crate::checks::valid(c)?;
    }
    if let Some(r) = given.get("rules") {
        crate::marks::valid(r)?;
    }
    Ok(())
}

/// Give a column of data another type: its values are cast (what is no value of the
/// type is said, and nothing is changed). All that is calculated is calculated anew.
pub fn set_type(b: &dyn Backend, dir: &Path, table: &str, column: &str, dtype: &str) -> Result<Recalculation, String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    let made = files[at].1["columns"].as_array().into_iter().flatten().any(|c| c["name"] == column && c["derived"] == true);
    if made {
        // A column a table is made of: the type is given each time it is made.
        let entry = files[at].1["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == column).ok_or("no such column")?;
        entry["cast"] = json!(dtype);
        files[at].1.as_object_mut().map(|o| o.remove("seen"));
        store::write_parquet(b, &files[at].0, &store::read_parquet(b, &files[at].0)?, Some(&files[at].1))?;
        return settle(b, dir);
    }
    let entry = files[at].1["columns"].as_array_mut().into_iter().flatten().find(|c| c["name"] == column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?;
    if entry["expr"].is_string() {
        return Err(format!("{table}[{column}] is a Polars expression: its type is what the expression gives (a cast in it gives another)"));
    }
    if entry["formula"].is_string() {
        // A formula gives a number; whether that is a date, a time or a plain number is said here.
        if !matches!(dtype, "Date" | "Datetime" | "Time" | "Duration" | "Float64" | "Int64") {
            return Err(format!("{table}[{column}] is calculated by a formula, which gives a number: it can be shown as Date, Datetime, Time, Duration or as the number it is (Float64)"));
        }
        entry["dtype"] = json!(dtype);
        entry["shown"] = json!(dtype);
        store::write_parquet(b, &files[at].0, &store::read_parquet(b, &files[at].0)?, Some(&files[at].1))?;
        return recalculate(b, dir);
    }
    let kind = match empty(dtype, 0) {
        Ok(_) => dtype.to_string(),
        Err(_) => b.kind_of(dtype)?,
    };
    entry["dtype"] = json!(kind);
    match kind == dtype {
        true => entry.as_object_mut().map(|o| o.remove("polars")).map(|_| ()).unwrap_or(()),
        false => entry["polars"] = json!(dtype),
    }
    b.retype(&files[at].0, column, dtype, &files[at].1.to_string())?;
    settle(b, dir)
}

/// What changing the type of a column of data would refuse: how many of its values are no
/// value of `dtype`, and the first ten of them (row, value as text).
pub fn misfits(b: &dyn Backend, dir: &Path, table: &str, column: &str, dtype: &str) -> Result<(usize, Vec<(usize, String)>), String> {
    let files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    let frame = store::read_parquet(b, &files[at].0)?;
    let data = &frame.column(column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?.data;
    let rows = b.misfits(&files[at].0, column, dtype, data)?;
    Ok((rows.len(), rows.iter().take(10).map(|&k| (k, data.text(k).unwrap_or_default())).collect()))
}

/// Change the type of a column of data even where values are no values of it: those
/// become empty first (a step of the history like any other), then the type is changed.
pub fn set_type_emptying(b: &dyn Backend, dir: &Path, table: &str, column: &str, dtype: &str) -> Result<Recalculation, String> {
    let files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    let frame = store::read_parquet(b, &files[at].0)?;
    let data = &frame.column(column).ok_or_else(|| format!("{table:?} has no column {column:?}"))?.data;
    let rows = b.misfits(&files[at].0, column, dtype, data)?;
    if !rows.is_empty() {
        let sets: Vec<J> = rows.iter().map(|&k| json!({ "row": k, "column": column, "value": null })).collect();
        store::patch(b, dir, table, &json!({ "set": sets }))?;
    }
    set_type(b, dir, table, column, dtype)
}

/// Build a table of data anew from itself (»Umformen«): a struct into its fields and
/// back, a list into rows and back, a text split, columns into rows and back; `spec` as
/// `crates/xl-polars/src/reshape.rs` says. Refused where a column it takes away or turns
/// is calculated, or is read by a formula or made into another table; and where rows
/// change while some keep a value or formula of their own. Columns that stay keep what
/// their note says; what is calculated is calculated anew.
pub fn reshape(b: &dyn Backend, dir: &Path, table: &str, spec: &J) -> Result<Recalculation, String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    not_derived(&files[at].1, table, None)?;
    let op = spec["op"].as_str().unwrap_or("");
    let list = |key: &str| -> Vec<String> { spec[key].as_array().into_iter().flatten().filter_map(J::as_str).map(str::to_string).collect() };
    let one = |key: &str| -> Vec<String> { spec[key].as_str().map(|s| vec![s.to_string()]).unwrap_or_default() };
    let columns: Vec<String> = files[at].1["columns"].as_array().into_iter().flatten().filter_map(|c| c["name"].as_str().map(str::to_string)).collect();
    // The columns it takes away or turns into others, and whether the rows change.
    let (touched, rows_change): (Vec<String>, bool) = match op {
        "unnest" | "explode" => (one("column"), op == "explode"),
        "split" => (one("column"), false),
        "nest" => (list("columns"), false),
        "implode" => (columns.iter().filter(|c| !list("by").contains(c)).cloned().collect(), true),
        "unpivot" => (list("on"), true),
        "pivot" => ([one("on"), one("values")].concat(), true),
        other => return Err(format!("{other:?} is no way to build a table anew; there are unnest, nest, explode, implode, split, unpivot, pivot")),
    };
    for c in &touched {
        let entry = files[at].1["columns"].as_array().into_iter().flatten().find(|e| e["name"] == c.as_str()).ok_or_else(|| crate::said::said("no_column", &[table, c], format!("{table:?} has no column {c:?}")))?;
        if entry["formula"].is_string() || entry["expr"].is_string() || entry["logic"].is_string() {
            return Err(format!("{table}[{c}] is calculated: turn it into values first (»In Daten umwandeln«)"));
        }
        let read_by = readers(&files, table, Some(c));
        if !read_by.is_empty() {
            return Err(format!("{table}[{c}] is read by {}: change those formulas first", read_by.iter().map(|(t, x)| format!("{t}[{x}]")).collect::<Vec<_>>().join(", ")));
        }
        let made = made_from(&files, table, Some(c));
        if !made.is_empty() {
            return Err(format!("{table}[{c}] is what {} is made from: change that first", made.join(", ")));
        }
    }
    if rows_change {
        let own = files[at].1["columns"].as_array().into_iter().flatten().filter(|c| c["exceptions"].as_array().is_some_and(|a| !a.is_empty())).filter_map(|c| c["name"].as_str()).collect::<Vec<_>>();
        if !own.is_empty() {
            return Err(format!("rows of {} keep a value or formula of their own, which would not know their row afterwards: make them as their column is first", own.join(", ")));
        }
        // A calculated column whose formula reads other rows would read other rows then: it is calculated anew.
    }
    let path = files[at].0.clone();
    b.reshape(&path, &spec.to_string(), &files[at].1.to_string())?;
    // The note as the columns are now: those that stay keep their entry.
    let frame = store::read_parquet(b, &path)?;
    let own: std::collections::HashMap<String, String> = b.types(&path)?.into_iter().collect();
    let old: Vec<J> = files[at].1["columns"].as_array().cloned().unwrap_or_default();
    let entries: Vec<J> = frame
        .columns
        .iter()
        .map(|c| {
            let kept = old.iter().find(|e| e["name"] == c.name.as_str() && !touched.contains(&c.name)).cloned();
            kept.unwrap_or_else(|| {
                let mut e = json!({ "name": c.name, "dtype": c.data.type_name() });
                if let Some(t) = own.get(&c.name) {
                    e["polars"] = json!(t);
                }
                e
            })
        })
        .collect();
    files[at].1["columns"] = J::Array(entries);
    store::write_parquet(b, &path, &frame, Some(&files[at].1))?;
    settle(b, dir)
}

/// Take a column out of a table. Not while a formula names it.
pub fn drop_column(b: &dyn Backend, dir: &Path, table: &str, column: &str) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    not_derived(&files[at].1, table, Some(column))?;
    let read_by = readers(&files, table, Some(column));
    if !read_by.is_empty() {
        return Err(format!("{table}[{column}] is read by {}: change those formulas first", read_by.iter().map(|(t, c)| format!("{t}[{c}]")).collect::<Vec<_>>().join(", ")));
    }
    let made = made_from(&files, table, Some(column));
    if !made.is_empty() {
        return Err(format!("{table}[{column}] is what {} is made from: change that first", made.join(", ")));
    }
    let mut frame = store::read_parquet(b, &files[at].0)?;
    let before = frame.columns.len();
    frame.columns.retain(|c| c.name != column);
    if frame.columns.len() == before {
        return Err(crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")));
    }
    if frame.columns.is_empty() {
        return Err(format!("{column:?} is the last column of {table:?}: a table keeps at least one"));
    }
    let columns: Vec<J> = files[at].1["columns"].as_array().into_iter().flatten().filter(|c| c["name"] != column).cloned().collect();
    files[at].1["columns"] = J::Array(columns);
    store::write_parquet(b, &files[at].0, &frame, Some(&files[at].1))
}

/// Give a column another name. The formulas that name it are written with the new one.
pub fn rename_column(b: &dyn Backend, dir: &Path, table: &str, column: &str, to: &str) -> Result<Recalculation, String> {
    // (Keys and relations first: what is made anew by a relation finds it as it is named.)
    crate::relations::renamed(b, dir, table, Some(column), column, to)?;
    rename_column_only(b, dir, table, column, to)
}

fn rename_column_only(b: &dyn Backend, dir: &Path, table: &str, column: &str, to: &str) -> Result<Recalculation, String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    not_derived(&files[at].1, table, Some(column))?;
    let mut frame = store::read_parquet(b, &files[at].0)?;
    if to.trim().is_empty() || frame.column(to).is_some() {
        return Err(format!("{table:?} has a column {to:?} already, or the name is empty"));
    }
    frame.columns.iter_mut().find(|c| c.name == column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?.name = to.to_string();
    for c in files[at].1["columns"].as_array_mut().into_iter().flatten().filter(|c| c["name"] == column) {
        c["name"] = json!(to);
    }
    // Expressions of Polars of this table name it in quotes.
    for c in files[at].1["columns"].as_array_mut().into_iter().flatten() {
        if let Some(e) = c["expr"].as_str() {
            c["expr"] = json!(crate::query::expr_renamed(e, column, to));
        }
    }
    store::write_parquet(b, &files[at].0, &frame, Some(&files[at].1))?;
    // The tables made from this one name the column as it is named now, and are made
    // anew; where the column is one of theirs too, it has the new name there (`passed`),
    // and so on through the tables made from those.
    let quoted = |text: &str| crate::query::expr_renamed(text, column, to);
    let mut passed = vec![table.to_string()];
    let mut done = std::collections::HashSet::new();
    for _ in 0..files.len() {
        for k in 0..files.len() {
            let name = files[k].1["region"].as_str().unwrap_or_default().to_string();
            let mut spec = files[k].1["derived"].clone();
            if !spec.is_object() || done.contains(&name) || !sources_of(&spec).iter().any(|s| passed.contains(s)) {
                continue;
            }
            done.insert(name.clone());
            if spec["steps"].is_array() {
                // Steps: the column is named anew in each that names it; it passes on where no
                // step gathers rows or chooses columns.
                let mut steps = crate::query::steps_of(&spec);
                for t in &passed {
                    steps = crate::query::column_renamed(&steps, t, column, to);
                }
                if !steps.iter().any(|s| matches!(s["op"].as_str(), Some("group" | "select" | "pivot" | "unpivot" | "implode" | "nest" | "unnest" | "rename"))) {
                    passed.push(name.clone());
                }
                spec["steps"] = J::Array(steps);
                files[k].1["derived"] = spec.clone();
                files[k].1["seen"] = J::Null;
                let (_, noted) = b.derive(&backend_spec(&files, &spec)?, &source_files(&files, &spec)?, &files[k].0, &files[k].1.to_string())?;
                files[k].1 = serde_json::from_str(&noted).map_err(|e| format!("the note is not JSON: {e}"))?;
                continue;
            }
            let (own, other) = (passed.iter().any(|t| spec["source"] == t.as_str()), passed.iter().any(|t| spec["join"]["table"] == t.as_str()));
            let rows = spec["group"].as_array().is_none_or(|g| g.is_empty()) && spec["values"].as_array().is_none_or(|v| v.is_empty());
            let grouped = spec["group"].as_array().is_some_and(|g| g.iter().any(|g| g == column));
            for pair in spec["join"]["on"].as_array_mut().into_iter().flatten() {
                for (side, is) in [(0, own), (1, other)] {
                    if is && pair[side] == column {
                        pair[side] = json!(to);
                    }
                }
            }
            if own {
                for o in spec["sort"].as_array_mut().into_iter().flatten().filter(|o| o["column"] == column && (grouped || rows)) {
                    o["column"] = json!(to);
                }
                for g in spec["group"].as_array_mut().into_iter().flatten().filter(|g| **g == column) {
                    *g = json!(to);
                }
                for v in spec["values"].as_array_mut().into_iter().flatten() {
                    if v["column"] == column {
                        v["column"] = json!(to);
                    }
                    if let Some(e) = v["expr"].as_str() {
                        v["expr"] = json!(quoted(e));
                    }
                }
                if let Some(f) = spec["filter"].as_str() {
                    spec["filter"] = json!(quoted(f));
                }
            }
            // (A value of a group keeps the name it was given.)
            if (own && (grouped || rows)) || (other && rows) {
                passed.push(name);
            }
            files[k].1["derived"] = spec.clone();
            files[k].1["seen"] = J::Null;
            let (_, noted) = b.derive(&backend_spec(&files, &spec)?, &source_files(&files, &spec)?, &files[k].0, &files[k].1.to_string())?;
            files[k].1 = serde_json::from_str(&noted).map_err(|e| format!("the note is not JSON: {e}"))?;
        }
    }
    // The formulas that named it, written anew and translated anew.
    let mut again: Vec<(usize, String, String)> = Vec::new();
    for (k, (_, note)) in files.iter().enumerate() {
        let home = note["region"].as_str().unwrap_or_default();
        for c in note["columns"].as_array().into_iter().flatten() {
            let (Some(name), Some(formula)) = (c["name"].as_str(), c["formula"].as_str()) else { continue };
            let mut new: Option<String> = None;
            for t in &passed {
                if let Some(next) = renamed(new.as_deref().unwrap_or(formula), home, t, column, to) {
                    new = Some(next);
                }
            }
            if let Some(new) = new {
                again.push((k, name.to_string(), new));
            }
        }
    }
    let items = read_all(b, &files)?;
    // (Measures, checks and rules are formulas too.)
    for k in 0..files.len() {
        let home = files[k].1["region"].as_str().unwrap_or_default().to_string();
        let changed = said_anew(&mut files[k].1, &|formula| {
            let mut new: Option<String> = None;
            for t in &passed {
                new = renamed(new.as_deref().unwrap_or(formula), &home, t, column, to).or(new);
            }
            new
        }, &|e| (home == table).then(|| crate::query::expr_renamed(e, column, to)));
        if changed {
            store::write_parquet(b, &files[k].0, &items[k].1, Some(&files[k].1))?;
        }
    }
    for (k, name, formula) in again {
        let home = files[k].1["region"].as_str().unwrap_or_default().to_string();
        let (entry, plan) = planned(b, &items, &home, &name, &formula)?;
        noted_again(&mut files[k].1, entry, plan);
        store::write_parquet(b, &files[k].0, &items[k].1, Some(&files[k].1))?;
    }
    settle(b, dir)
}

/// The formulas a note says beside those of its columns (its measures, the `when` of its
/// checks and rules) written anew: `formula` gives the new text of one, or `None` where it
/// stays, `polars` that of an expression of Polars. Whether any changed.
fn said_anew(note: &mut J, formula: &dyn Fn(&str) -> Option<String>, polars: &dyn Fn(&str) -> Option<String>) -> bool {
    let mut changed = false;
    let mut one = |v: &mut J| {
        let Some(text) = v.as_str() else { return };
        let body = text.trim_start();
        let new = match body.starts_with("pl.") || body.starts_with("(pl.") {
            true => polars(text),
            false => {
                let bare = body.trim_start_matches('=');
                formula(bare).map(|f| format!("{}{f}", if bare.len() < body.len() { "=" } else { "" }))
            }
        };
        if let Some(new) = new.filter(|n| n != text) {
            *v = json!(new);
            changed = true;
        }
    };
    for m in note["measures"].as_array_mut().into_iter().flatten() {
        one(&mut m["formula"]);
    }
    for r in note["row_rules"].as_array_mut().into_iter().flatten() {
        if r["when"].is_string() {
            one(&mut r["when"]);
        }
    }
    for c in note["columns"].as_array_mut().into_iter().flatten() {
        if c["check"]["when"].is_string() {
            one(&mut c["check"]["when"]);
        }
        for r in c.get_mut("rules").and_then(J::as_array_mut).into_iter().flatten() {
            if r["when"].is_string() {
                one(&mut r["when"]);
            }
        }
    }
    // (Indexing made the keys; a note without them has none.)
    if let Some(o) = note.as_object_mut() {
        o.retain(|k, v| !(v.is_null() && matches!(k.as_str(), "measures" | "row_rules")));
    }
    changed
}

/// Put a column where the column number `at` of its table is now (counted from 0; past
/// the last: at the end). The data is the same; the table shows its columns in this order.
pub fn move_column(b: &dyn Backend, dir: &Path, table: &str, column: &str, at: usize) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let k = table_at(&files, table)?;
    changeable(dir, &files[k].1)?;
    let mut frame = store::read_parquet(b, &files[k].0)?;
    let from = frame.columns.iter().position(|c| c.name == column).ok_or_else(|| crate::said::said("no_column", &[table, column], format!("{table:?} has no column {column:?}")))?;
    let moved = frame.columns.remove(from);
    frame.columns.insert(at.min(frame.columns.len()), moved);
    // The note names the columns in the order of the table.
    let mut entries = files[k].1["columns"].as_array().cloned().unwrap_or_default();
    entries.sort_by_key(|e| frame.columns.iter().position(|c| e["name"] == c.name.as_str()).unwrap_or(usize::MAX));
    files[k].1["columns"] = J::Array(entries);
    // A table made from others keeps the order each time it is made.
    if files[k].1["derived"].is_object() {
        files[k].1["order"] = json!(frame.columns.iter().map(|c| c.name.as_str()).collect::<Vec<_>>());
    }
    store::write_parquet(b, &files[k].0, &frame, Some(&files[k].1))
}

/// A formula with the table `old` written as `new`; `None` if it does not name it.
fn renamed_table(formula: &str, old: &str, new: &str) -> Option<String> {
    let e = xl_formula::parse(formula).ok()?;
    let mut hit = false;
    let out = crate::regions::rewritten(&e, &mut |x| match x {
        Expr::Structured { table: Some(t), spec } if t.eq_ignore_ascii_case(old) => {
            hit = true;
            Some(Expr::Structured { table: Some(new.to_string()), spec: spec.clone() })
        }
        _ => None,
    });
    hit.then(|| out.to_string())
}

/// Give a table another name: its file has it, and the formulas that name the table are
/// written with it.
pub fn rename_table(b: &dyn Backend, dir: &Path, table: &str, to: &str) -> Result<Recalculation, String> {
    crate::relations::renamed(b, dir, table, None, table, to)?;
    rename_table_only(b, dir, table, to)
}

fn rename_table_only(b: &dyn Backend, dir: &Path, table: &str, to: &str) -> Result<Recalculation, String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    free_name(b, dir, to)?;
    let old = files[at].0.clone();
    files[at].0 = file(dir, to);
    files[at].1["region"] = json!(to);
    // The tables made from this one name it as it is named now.
    for (path, note) in files.iter_mut().filter(|(_, n)| sources_of(&n["derived"]).iter().any(|s| s == table)) {
        for key in ["/derived/source", "/derived/join/table"] {
            if let Some(v) = note.pointer_mut(key).filter(|v| **v == table) {
                *v = json!(to);
            }
        }
        if let Some(steps) = note["derived"]["steps"].as_array() {
            note["derived"]["steps"] = J::Array(crate::query::table_renamed(steps, table, to));
        }
        store::write_parquet(b, path, &store::read_parquet(b, path)?, Some(note))?;
    }
    store::write_parquet(b, &files[at].0, &store::read_parquet(b, &old)?, Some(&files[at].1))?;
    std::fs::remove_file(&old).map_err(|e| format!("cannot remove {}: {e}", old.display()))?;
    // The formulas of the table and those that name it, translated anew.
    let mut again: Vec<(usize, String, String)> = Vec::new();
    for (k, (_, note)) in files.iter().enumerate() {
        for c in note["columns"].as_array().into_iter().flatten() {
            let (Some(name), Some(formula)) = (c["name"].as_str(), c["formula"].as_str()) else { continue };
            match renamed_table(formula, table, to) {
                Some(new) => again.push((k, name.to_string(), new)),
                None if k == at => again.push((k, name.to_string(), formula.to_string())),
                None => {}
            }
        }
    }
    let items = read_all(b, &files)?;
    for k in 0..files.len() {
        if said_anew(&mut files[k].1, &|formula| renamed_table(formula, table, to), &|_| None) {
            store::write_parquet(b, &files[k].0, &items[k].1, Some(&files[k].1))?;
        }
    }
    for (k, name, formula) in again {
        let home = files[k].1["region"].as_str().unwrap_or_default().to_string();
        let (entry, plan) = planned(b, &items, &home, &name, &formula)?;
        noted_again(&mut files[k].1, entry, plan);
        store::write_parquet(b, &files[k].0, &items[k].1, Some(&files[k].1))?;
    }
    settle(b, dir)
}

/// Take a table away. Not while a formula of another table names it.
pub fn drop_table(b: &dyn Backend, dir: &Path, table: &str) -> Result<(), String> {
    let files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    changeable(dir, &files[at].1)?;
    let read_by: Vec<String> = readers(&files, table, None).into_iter().filter(|(t, _)| t != table).map(|(t, c)| format!("{t}[{c}]")).collect();
    if !read_by.is_empty() {
        return Err(format!("{table:?} is read by {}: change those formulas first", read_by.join(", ")));
    }
    let made = made_from(&files, table, None);
    if !made.is_empty() {
        return Err(format!("{} is made from {table:?}: take that away first", made.join(", ")));
    }
    std::fs::remove_file(&files[at].0).map_err(|e| format!("cannot remove {}: {e}", files[at].0.display()))
}

/// A row that is not as its column is, as the note of data alone has it: a formula of
/// its own (`logic`) it keeps, written with names and translated for that row; where
/// that cannot be, or it has none, it keeps the value it has.
fn own_row(b: &dyn Backend, items: &[(J, Frame)], home: &str, column: &str, row: usize, logic: Option<&str>) -> J {
    let mut x = json!({ "row": row });
    // (Not a plan that holds values of the data: it is not made anew when they change.)
    if let Some((logic, mut made)) = logic.and_then(|l| Some((l, translated(b, items, true, home, column, l, Some(row)).ok().filter(|m| m["baked"] != true)?))) {
        x["formula"] = json!(logic);
        x["plan"] = made["plan"].take();
        for key in ["inputs", "first_row", "rows", "bool", "guards"] {
            if !made[key].is_null() {
                x[key] = made[key].take();
            }
        }
    }
    x
}

/// The rows of a table are in other places now (`to`: for each row there was, its number
/// now, or `None` if it is gone): a row that is not as its column is (a value or a
/// formula of its own) is that still, where it is now.
pub fn rows_moved(b: &dyn Backend, dir: &Path, table: &str, to: &[Option<usize>]) -> Result<(), String> {
    let mut files = store::noted_files(b, dir)?;
    let at = table_at(&files, table)?;
    let own = |c: &J| c["exceptions"].as_array().is_some_and(|a| !a.is_empty());
    if to.iter().enumerate().all(|(k, t)| *t == Some(k)) || !files[at].1["columns"].as_array().is_some_and(|a| a.iter().any(own)) {
        return Ok(());
    }
    let items = read_all(b, &files)?;
    let mut columns = files[at].1["columns"].as_array().cloned().unwrap_or_default();
    for c in columns.iter_mut().filter(|c| own(c)) {
        let name = c["name"].as_str().unwrap_or_default().to_string();
        let rows: Vec<J> = (c["exceptions"].as_array().into_iter().flatten())
            .filter_map(|e| {
                let was = e["row"].as_u64()? as usize;
                let now = to.get(was).copied().flatten()?;
                Some(if now == was { e.clone() } else { own_row(b, &items, table, &name, now, e["formula"].as_str()) })
            })
            .collect();
        match rows.is_empty() {
            true => c.as_object_mut().map(|o| o.remove("exceptions")).map(|_| ()).unwrap_or(()),
            false => c["exceptions"] = J::Array(rows),
        }
    }
    files[at].1["columns"] = J::Array(columns);
    store::write_parquet(b, &files[at].0, &items[at].1, Some(&files[at].1))
}

/// Put the entry of a column that was translated anew (its formula says what it said)
/// into the note: what the column is besides its plan stays (the rows that are not as it
/// is, how its number is shown).
fn noted_again(note: &mut J, mut entry: J, plan: J) {
    if let Some(old) = note["columns"].as_array().into_iter().flatten().find(|c| c["name"] == entry["name"]) {
        for key in ["exceptions", "cell", "shown", "via"] {
            if !old[key].is_null() {
                entry[key] = old[key].clone();
            }
        }
        if !old["shown"].is_null() {
            entry["dtype"] = old["dtype"].clone();
        }
    }
    noted(note, entry, Some(plan));
}

/// The new entry of a column that had one: what the old one says besides its plan (in a
/// store with its workbook: the formula as the workbook has it, and its logic) stays.
fn as_before(mut entry: J, old: &J) -> J {
    if old["logic"].is_string() {
        entry["formula"] = old["formula"].clone();
    }
    for (key, v) in old.as_object().into_iter().flatten().filter(|(key, _)| !["why", "plan", "seen", "inputs", "reads", "baked"].contains(&key.as_str())) {
        if entry[key.as_str()].is_null() {
            entry[key.as_str()] = v.clone();
        }
    }
    entry
}

/// Whether two columns hold the same: numbers but for what two ways of calculating differ by.
#[allow(clippy::float_cmp, reason = "equal numbers, infinities among them, are the same")]
fn same(a: &Data, b: &Data) -> bool {
    let number = |d: &Data, k: usize| match d {
        Data::Float64(v) => v[k],
        Data::Int64(v) => v[k].map(|n| n as f64),
        _ => None,
    };
    a == b || (a.len() == b.len() && (0..a.len()).all(|k| match (number(a, k), number(b, k)) {
        (Some(x), Some(y)) => x == y || (x - y).abs() <= 1e-9 * x.abs().max(y.abs()),
        _ => a.text(k) == b.text(k),
    }))
}

/// The columns and cells of `items` (notes with the frames as their files hold them) that
/// a plan of the data alone would calculate, tried in memory: each gets the plan
/// [`detach`] would give it if, on the data as it is, the plan gives the values the
/// frames hold (the workbook's, right after it calculated). `which` picks the entries to
/// try. Returns the notes with the plans that hold, and for every entry tried that does
/// not, why (the first row it differs in, or what the plan could not).
fn tried_plans(b: &dyn Backend, items: &[(J, Frame)], which: impl Fn(&J) -> bool) -> (Vec<J>, Vec<(usize, String, String)>) {
    let mut notes: Vec<J> = items.iter().map(|(n, _)| n.clone()).collect();
    let mut tried: Vec<(usize, J)> = Vec::new();
    let mut failed = Vec::new();
    for k in 0..items.len() {
        let table = notes[k]["region"].as_str().unwrap_or_default().to_string();
        let candidates: Vec<J> = notes[k]["columns"].as_array().into_iter().flatten().filter(|c| which(c)).cloned().collect();
        for c in candidates {
            let (Some(name), Some(logic)) = (c["name"].as_str(), c["logic"].as_str().or(c["formula"].as_str())) else { continue };
            match planned(b, items, &table, name, logic) {
                Ok((entry, plan)) => {
                    noted(&mut notes[k], as_before(entry, &c), Some(plan));
                    tried.push((k, c));
                }
                Err(why) => failed.push((k, name.to_string(), why)),
            }
        }
    }
    let names: Vec<(usize, String)> = tried.iter().map(|(k, c)| (*k, c["name"].as_str().unwrap_or_default().to_string())).collect();
    for (k, name, why) in differing(b, items, &notes, &names) {
        let old = tried.iter().find(|(t, c)| *t == k && c["name"] == name.as_str()).map(|(_, c)| c.clone()).unwrap_or_default();
        noted(&mut notes[k], old, None);
        failed.push((k, name, why));
    }
    (notes, failed)
}

/// Which of the plans `names` ((table, column) of `notes`) do not give, on the data of
/// `items`, the values the data holds now (the workbook's, right after it calculated):
/// tried in memory, all at once, and where that fails each on its own. For each, why.
fn differing(b: &dyn Backend, items: &[(J, Frame)], notes: &[J], names: &[(usize, String)]) -> Vec<(usize, String, String)> {
    let mut out = Vec::new();
    if names.is_empty() {
        return out;
    }
    // Single values are one row with a column per value to the plans.
    let before: Result<Vec<Frame>, String> = items.iter().map(|(n, f)| if n["kind"] == "cells" && crate::long::holds_cells(f) { store::wide(f.clone()) } else { Ok(f.clone()) }).collect();
    let Ok(before) = before else {
        return names.iter().map(|(k, n)| (*k, n.clone(), "the data cannot be read as it is".to_string())).collect();
    };
    let trial = |notes: &[J]| -> Result<Vec<Frame>, String> {
        let mut after = before.clone();
        crate::plans::recalculate(b.executor(), notes, &mut after)?;
        Ok(after)
    };
    let holds = |k: usize, name: &str, after: &[Frame]| -> Result<(), String> {
        let (Some(was), Some(now)) = (before[k].column(name), after[k].column(name)) else { return Err("the plan gave no column".into()) };
        match (0..was.data.len()).find(|&r| !same(&was.data.take(&[r]), &now.data.take(&[r]))) {
            None => Ok(()),
            Some(r) => Err(format!("its translation gives other values than the workbook (row {}: {}, the workbook {})", r + 1, now.data.text(r).unwrap_or_default(), was.data.text(r).unwrap_or_default())),
        }
    };
    let together = trial(notes);
    for (k, name) in names {
        let verdict = match &together {
            Ok(after) => holds(*k, name, after),
            Err(_) => {
                // The note of this table with this plan alone; the others as they were.
                let mut alone: Vec<J> = items.iter().map(|(n, _)| n.clone()).collect();
                alone[*k] = notes[*k].clone();
                for c in alone[*k]["columns"].as_array_mut().into_iter().flatten().filter(|c| c["name"] != name.as_str() && c["plan"].is_u64()) {
                    if let Some(o) = c.as_object_mut() {
                        o.remove("plan");
                    }
                }
                trial(&alone).and_then(|after| holds(*k, name, &after))
            }
        };
        if let Err(why) = verdict {
            out.push((*k, name.clone(), why));
        }
    }
    out
}

/// In a store that has its workbook, right after the workbook calculated: a formula its
/// translation leaves to the workbook because the plan would hold values of the data (a
/// table it looks up in, the cells a condition is counted over) gets the plan [`detach`]
/// would give it, made for the data alone and made anew when that data changes
/// ([`recalculate`]), if that plan gives the values the workbook has. So it calculates
/// along with every change, and the workbook is asked only for what nothing else can.
/// `items` are the notes and frames about to be written; the notes to write instead.
pub fn lifted(b: &dyn Backend, items: &[(J, Frame)]) -> Vec<J> {
    let open = |c: &J| c["formula"].is_string() && c["logic"].is_string() && c["plan"].is_null() && c["each"].is_null() && c["exceptions"].as_array().is_none_or(|e| e.is_empty());
    tried_plans(b, items, open).0
}

/// Make a store (data with its workbook) data alone: the workbook leaves, and every
/// calculated column and single value keeps its formula in the written form (names in
/// place of addresses), translated anew for the data alone. What has no such form, or
/// none the engine translates, or one that does not give the workbook's values, keeps
/// its values and says why.
pub fn detach(b: &dyn Backend, dir: &Path) -> Result<Recalculation, String> {
    // The values compared with are the workbook's of the data of now: a workbook not
    // calculated with it is first. (If it cannot be, the data does not go on without it.)
    if store::pending(dir) {
        store::run(b, dir).map_err(|why| format!("the workbook is not calculated with the data of now, and cannot be: {why}"))?;
    }
    let mut files = store::noted_files(b, dir)?;
    let items = read_all(b, &files)?;
    // What the sheets say of whole columns of their tables (conditional formatting, data
    // validation) the columns keep as their rules and checks.
    let book = store::workbook_of(dir).ok();
    for k in 0..files.len() {
        let looks = book.as_deref().map(|wb| crate::excel::taken_looks(wb, &files[k].1).0).unwrap_or_default();
        // A table made from others is of the data alone already.
        if files[k].1["derived"].is_object() {
            continue;
        }
        let home = files[k].1["region"].as_str().unwrap_or_default().to_string();
        let columns: Vec<J> = files[k].1["columns"].as_array().cloned().unwrap_or_default();
        files[k].1["plans"] = json!([]);
        files[k].1["version"] = json!(2);
        for key in ["sheet", "ref", "source"] {
            files[k].1.as_object_mut().map(|o| o.remove(key));
        }
        // What a column or cell is besides its logic stays: its place among single values,
        // and the rows that are not as the column is (they keep the values they have).
        let plain = |c: &J| {
            let mut o = json!({ "name": c["name"], "dtype": c["dtype"] });
            for key in ["cell", "format", "about", "align", "wrap", "check", "rules"] {
                if !c[key].is_null() {
                    o[key] = c[key].clone();
                }
            }
            if let Some((rules, check)) = c["name"].as_str().and_then(|n| looks.get(n)) {
                if !rules.is_empty() && o["rules"].is_null() {
                    o["rules"] = J::Array(rules.clone());
                }
                if !check.is_null() && o["check"].is_null() {
                    o["check"] = check.clone();
                }
            }
            if let Some(rows) = c["exceptions"].as_array() {
                // A row with a formula of its own keeps it, written with names and translated
                // for the data alone; where that cannot be, it keeps the value it has.
                let name = c["name"].as_str().unwrap_or_default();
                o["exceptions"] = rows.iter().map(|e| own_row(b, &items, &home, name, e["row"].as_u64().unwrap_or(0) as usize, e["logic"].as_str().or(e["formula"].as_str()))).collect();
            }
            o
        };
        files[k].1["columns"] = columns.iter().map(plain).collect();
        for c in columns.iter().filter(|c| c["formula"].is_string()) {
            let (Some(name), Some(logic)) = (c["name"].as_str(), c["logic"].as_str().or(c["formula"].as_str())) else { continue };
            match planned(b, &items, &home, name, logic) {
                Ok((mut entry, plan)) => {
                    for (key, v) in plain(c).as_object().into_iter().flatten() {
                        entry[key.as_str()] = v.clone();
                    }
                    noted(&mut files[k].1, entry, Some(plan));
                }
                Err(why) => {
                    let mut entry = plain(c);
                    entry["formula"] = json!(logic);
                    entry["why"] = json!(why);
                    noted(&mut files[k].1, entry, None);
                }
            }
        }
    }
    // A plan takes the place of the workbook's values only where it gives them.
    let notes: Vec<J> = files.iter().map(|(_, n)| n.clone()).collect();
    let planned_now: Vec<(usize, String)> = (0..notes.len()).flat_map(|k| notes[k]["columns"].as_array().into_iter().flatten().filter(|c| c["plan"].is_u64()).filter_map(move |c| Some((k, c["name"].as_str()?.to_string())))).collect();
    for (k, name, why) in differing(b, &items, &notes, &planned_now) {
        let Some(c) = files[k].1["columns"].as_array().and_then(|cs| cs.iter().find(|c| c["name"] == name.as_str())).cloned() else { continue };
        let mut entry = json!({ "name": c["name"], "dtype": c["dtype"], "formula": c["logic"].as_str().or(c["formula"].as_str()), "why": why });
        for key in ["cell", "exceptions", "format"] {
            if !c[key].is_null() {
                entry[key] = c[key].clone();
            }
        }
        noted(&mut files[k].1, entry, None);
    }
    for (k, (path, note)) in files.iter().enumerate() {
        store::write_parquet(b, path, &items[k].1, Some(note))?;
    }
    // The files are the document now: they lie in the directory itself.
    for name in ["workbook.xlsx", "model.json", store::NOTES, ".pending"] {
        let _ = std::fs::remove_file(dir.join(name));
    }
    recalculate(b, dir)
}

/// One of the changes of this module by its name, its arguments as JSON (for what
/// reaches the engine through one door: the Python packages). What was calculated anew,
/// if anything was:
///
/// * `new_table` `{name, columns: [{name, dtype}]}`: a table with one empty row;
/// * `set_formula` `{table, column, formula}` (no `formula`: data again);
/// * `add_column` `{table, column, dtype}`, `rename_column` `{table, column, to}`,
///   `move_column` `{table, column, at}`, `drop_column` `{table, column}`,
///   `rename_table` `{table, to}`, `drop_table` `{table}`, `set_format` `{table, column, format}`;
/// * `derive` `{table, spec}`: a table made from others (see [`derive`]);
/// * `detach` and `recalculate`, without arguments.
pub fn call(b: &dyn Backend, dir: &Path, op: &str, a: &J) -> Result<Recalculation, String> {
    let text = |key: &str| a[key].as_str().ok_or_else(|| format!("{op} needs `{key}`"));
    let nothing = |r: Result<(), String>| r.map(|_| Recalculation::default());
    match op {
        "new_table" => {
            let columns = a["columns"].as_array().filter(|c| !c.is_empty()).ok_or("new_table needs `columns`: a name and a type for each")?;
            std::fs::create_dir_all(dir).map_err(|e| format!("cannot make {}: {e}", dir.display()))?;
            let named: Vec<(String, String)> = columns.iter().map(|c| Ok((c["name"].as_str().ok_or("a column needs a `name`")?.to_string(), c["dtype"].as_str().unwrap_or("String").to_string()))).collect::<Result<_, String>>()?;
            nothing(new_table_of(b, dir, text("name")?, &named))
        }
        "set_formula" => set_formula(b, dir, text("table")?, text("column")?, a["formula"].as_str()),
        "add_column" => nothing(add_column(b, dir, text("table")?, text("column")?, a["dtype"].as_str().unwrap_or("Float64"))),
        "set_type" if a["force"] == true => set_type_emptying(b, dir, text("table")?, text("column")?, text("dtype")?),
        "set_type" => set_type(b, dir, text("table")?, text("column")?, text("dtype")?),
        "set_format" => nothing(set_format(b, dir, text("table")?, text("column")?, a["format"].as_str())),
        "reshape" => reshape(b, dir, text("table")?, &a["spec"]),
        "set_measure" => nothing(crate::measures::set(b, dir, text("table")?, text("name")?, a["formula"].as_str(), a["format"].as_str())),
        "set_key" => nothing(crate::relations::set_key(b, dir, text("table")?, &a["columns"].as_array().into_iter().flatten().filter_map(J::as_str).map(str::to_string).collect::<Vec<_>>())),
        "set_relation" => nothing(crate::relations::set_relation(b, dir, text("table")?, &a["relation"])),
        "drop_relation" => nothing(crate::relations::drop_relation(b, dir, text("table")?, text("name")?)),
        "lookup_column" => crate::relations::lookup_column(b, dir, text("table")?, text("relation")?, text("column")?, a["name"].as_str()),
        "set_column" => nothing(set_column_props(b, dir, text("table")?, text("column")?, &a["set"])),
        "set_table" => nothing(set_table_props(b, dir, text("table")?, &a["set"])),
        "adopt" => nothing(adopt(b, dir).map(|_| ())),
        "rename_column" => rename_column(b, dir, text("table")?, text("column")?, text("to")?),
        "drop_column" => nothing(drop_column(b, dir, text("table")?, text("column")?)),
        "drop_table" => nothing(drop_table(b, dir, text("table")?)),
        "move_column" => nothing(move_column(b, dir, text("table")?, text("column")?, a["at"].as_u64().ok_or("move_column needs `at`: the number of the column it is to be, from 0")? as usize)),
        "rename_table" => rename_table(b, dir, text("table")?, text("to")?),
        "derive" => derive(b, dir, text("table")?, &a["spec"]),
        "detach" => detach(b, dir),
        "recalculate" => recalculate(b, dir),
        other => Err(format!("{other:?} is no change of tables; there are new_table, set_formula, add_column, set_type, set_format, rename_column, move_column, drop_column, rename_table, drop_table, derive, adopt, detach, recalculate")),
    }
}

/// An empty column of a type, of `n` rows.
pub fn empty(dtype: &str, n: usize) -> Result<Data, String> {
    Ok(match dtype {
        "Int64" => Data::Int64(vec![None; n]),
        "Float64" => Data::Float64(vec![None; n]),
        "String" => Data::String(vec![None; n]),
        "Boolean" => Data::Bool(vec![None; n]),
        "Date" => Data::Date(vec![None; n]),
        "Datetime" => Data::Datetime(vec![None; n]),
        "Time" => Data::Time(vec![None; n]),
        "Duration" => Data::Duration(vec![None; n]),
        "Null" => Data::Null(n),
        other => return Err(format!("a column of the type {other:?} cannot be made; the types are Int64, Float64, String, Boolean, Date")),
    })
}

/// A table from the text of a CSV file. What separates the values is found in the first
/// line (`;`, a tab or `,`); values may stand in quotes (`""` for a quote in them). The
/// first line names the columns. A column is whole numbers, numbers, truth values, dates
/// (`2026-01-31`) or text, as all of its values read; with `;` between values a comma is
/// the decimal sign, as German programs write it. An empty value is null.
pub fn from_csv(text: &str) -> Result<Frame, String> {
    let text = text.strip_prefix('\u{feff}').unwrap_or(text);
    let first = text.lines().next().ok_or("the file is empty")?;
    let count = |c: char| first.chars().filter(|x| *x == c).count();
    let by = [';', '\t', ','].into_iter().max_by_key(|c| count(*c)).filter(|c| count(*c) > 0).unwrap_or(',');
    from_text(text, by, by == ';', true)
}

/// A table from cells copied out of a spreadsheet (lines of values with tabs between;
/// without a tab, as [`from_csv`] reads a file). The first line names the columns if
/// none of its values is a number or empty; else they are `spalte1`, `spalte2`, …. A
/// comma between digits is the decimal sign, as a German Excel copies numbers.
pub fn from_pasted(text: &str) -> Result<Frame, String> {
    let first = text.lines().next().ok_or("nothing was pasted")?;
    if !text.contains('\t') && [';', ','].iter().any(|c| first.contains(*c)) {
        return from_csv(text);
    }
    let digit = |c: Option<char>| c.is_some_and(|c| c.is_ascii_digit());
    let chars: Vec<char> = text.chars().collect();
    let comma = (1..chars.len()).any(|k| chars[k] == ',' && digit(chars.get(k - 1).copied()) && digit(chars.get(k + 1).copied()));
    let number = |t: &str| (if comma { t.replace('.', "").replace(',', ".") } else { t.to_string() }).trim().parse::<f64>().is_ok();
    let named = first.split('\t').all(|v| !v.trim().is_empty() && !number(v)) && text.lines().filter(|l| !l.trim().is_empty()).count() > 1;
    from_text(text, '\t', comma, named)
}

/// A table from text: values with `by` between them, a comma as the decimal sign or
/// not, the first line the names of the columns or a row like the others.
fn from_text(text: &str, by: char, comma: bool, named: bool) -> Result<Frame, String> {
    // The records: values between separators, quoted ones as they are.
    let mut records: Vec<Vec<String>> = Vec::new();
    let mut record: Vec<String> = Vec::new();
    let (mut value, mut quoted, mut was_quoted) = (String::new(), false, false);
    let mut chars = text.chars().peekable();
    while let Some(c) = chars.next() {
        match c {
            '"' if quoted && chars.peek() == Some(&'"') => {
                chars.next();
                value.push('"');
            }
            '"' if quoted => quoted = false,
            '"' if value.is_empty() && !was_quoted => {
                quoted = true;
                was_quoted = true;
            }
            c if c == by && !quoted => {
                record.push(std::mem::take(&mut value));
                was_quoted = false;
            }
            '\r' if !quoted => {}
            '\n' if !quoted => {
                record.push(std::mem::take(&mut value));
                records.push(std::mem::take(&mut record));
                was_quoted = false;
            }
            c => value.push(c),
        }
    }
    if quoted {
        return Err("a value in quotes does not end".into());
    }
    if !value.is_empty() || !record.is_empty() {
        record.push(value);
    }
    records.push(record);
    records.retain(|r| !(r.is_empty() || r.len() == 1 && r[0].is_empty()));
    let mut rows = records.into_iter().peekable();
    let head = match named {
        true => rows.next().ok_or("the file is empty")?,
        false => (1..=rows.peek().map_or(0, Vec::len)).map(|k| format!("spalte{k}")).collect(),
    };
    let rows: Vec<Vec<String>> = rows.collect();
    if let Some((k, r)) = rows.iter().enumerate().find(|(_, r)| r.len() > head.len()) {
        return Err(format!("line {} has {} values, the first line names {} columns", k + 2, r.len(), head.len()));
    }
    let number = |t: &str| -> Option<f64> {
        let t = t.trim();
        let t = if comma { t.replace('.', "").replace(',', ".") } else { t.to_string() };
        t.parse::<f64>().ok().filter(|x| x.is_finite() && !t.is_empty() && !t.eq_ignore_ascii_case("nan") && !t.eq_ignore_ascii_case("inf") && !t.eq_ignore_ascii_case("infinity"))
    };
    let truth = |t: &str| match t.trim().to_ascii_lowercase().as_str() {
        "true" | "wahr" => Some(true),
        "false" | "falsch" => Some(false),
        _ => None,
    };
    let day = |t: &str| store::parse_datetime(t.trim()).filter(|ms| ms % 86_400_000 == 0 && t.trim().len() == 10).map(|ms| (ms / 86_400_000) as i32);
    let mut columns = Vec::new();
    let mut seen = std::collections::HashSet::new();
    for (k, name) in head.iter().enumerate() {
        let mut name = if name.trim().is_empty() { format!("column_{}", k + 1) } else { name.trim().to_string() };
        while !seen.insert(name.to_lowercase()) {
            name.push('_');
        }
        let values: Vec<Option<&str>> = rows.iter().map(|r| r.get(k).map(String::as_str).filter(|v| !v.trim().is_empty())).collect();
        let all = |f: &dyn Fn(&str) -> bool| values.iter().flatten().next().is_some() && values.iter().flatten().all(|v| f(v));
        // (Where the comma is the decimal sign, points stand between thousands: 1.234.)
        let thousands = |v: &str| {
            let v = v.trim().trim_start_matches(['-', '+']);
            let groups: Vec<&str> = v.split('.').collect();
            comma && groups.len() > 1 && (1..=3).contains(&groups[0].len()) && groups[1..].iter().all(|g| g.len() == 3) && groups.iter().all(|g| g.bytes().all(|b| b.is_ascii_digit()))
        };
        // (A point that is no point between thousands makes no number here: 31.01.2026.)
        let grouped = |v: &str| !comma || !v.contains('.') || thousands(v.split(',').next().unwrap_or(""));
        // Digits that say which one, not how many (01067, +49 30…, a card number): as a number
        // they would lose what a zero in front, a sign or the sixteenth digit says.
        let code = |v: &str| {
            let v = v.trim();
            let digits = v.trim_start_matches(['-', '+']);
            digits.bytes().all(|b| b.is_ascii_digit()) && (v.starts_with('+') || digits.len() > 15 || (digits.len() > 1 && digits.starts_with('0')))
        };
        let data = if values.iter().flatten().any(|v| code(v)) {
            Data::String(values.iter().map(|v| v.map(str::to_string)).collect())
        } else if all(&|v| number(v).is_some_and(|x| x.fract() == 0.0 && x.abs() < 9e15) && !v.contains([',', 'e', 'E']) && grouped(v)) {
            Data::Int64(values.iter().map(|v| v.and_then(number).map(|x| x as i64)).collect())
        } else if all(&|v| number(v).is_some() && grouped(v)) {
            Data::Float64(values.iter().map(|v| v.and_then(number)).collect())
        } else if all(&|v| truth(v).is_some()) {
            Data::Bool(values.iter().map(|v| v.and_then(truth)).collect())
        } else if all(&|v| day(v).is_some()) {
            Data::Date(values.iter().map(|v| v.and_then(day)).collect())
        } else {
            Data::String(values.iter().map(|v| v.map(str::to_string)).collect())
        };
        columns.push(Column::new(name, data));
    }
    if rows.is_empty() {
        return Err("the file names columns and holds no rows".into());
    }
    Frame::of(columns)
}
