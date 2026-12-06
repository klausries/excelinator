//! The tables of a store as an Excel file of their own: for someone who has only Excel.
//!
//! Every table is a sheet with an Excel table (a list object, named as the table); single
//! values are rows of name and value. A calculated column gets its formula where it can be
//! written as one (the formula of the store, translated as `run` translates it: names of
//! the own row, other tables by `Table[column]`, single values by name); what cannot keeps
//! its values, and the file says which (a column written in Polars, a table made from
//! others, a column with rows of their own, a formula that names what is not in the
//! file). The values are those of the store: Excel shows what the app shows.
use crate::data::Frame;
use crate::regions::RegionKind;
use crate::store::{self, Backend};
use serde_json::Value as J;
use std::path::Path;
use xl_cells::{Sheet, Value, Workbook};

/// What goes into the file.
pub enum Which<'a> {
    /// Every table of the store.
    All,
    /// The tables made from others (beside a workbook, which goes back on its own).
    Derived,
    /// One table; with rows of its own (a view), its values alone.
    One(&'a str, Option<Frame>),
}

/// Where the store has a formula and the file a value: (table, column, why).
pub type Values = Vec<(String, String, String)>;

/// The file: its bytes, and the columns that are values in it.
pub fn workbook(b: &dyn Backend, dir: &Path, which: Which) -> Result<(Vec<u8>, Values), String> {
    let (wb, values) = built(b, dir, which)?;
    Ok((xl_cells::write_bytes(&wb).map_err(|e| e.to_string())?, values))
}

/// A name Excel takes for a sheet: at most 31 characters, none of `[]:*?/\`, and one no
/// other sheet has.
fn sheet_name(name: &str, taken: &[Sheet]) -> String {
    let clean: String = name.chars().map(|c| if "[]:*?/\\".contains(c) { '_' } else { c }).take(31).collect();
    let mut out = clean.clone();
    let mut n = 2;
    while taken.iter().any(|t| t.name.eq_ignore_ascii_case(&out)) {
        let tail = format!(" ({n})");
        out = format!("{}{tail}", clean.chars().take(31 - tail.chars().count()).collect::<String>());
        n += 1;
    }
    out
}

/// A name Excel takes for a table: letters, digits, `_` and `.`, not a digit first.
fn table_name(name: &str) -> String {
    let clean: String = name.chars().map(|c| if c.is_alphanumeric() || c == '_' || c == '.' { c } else { '_' }).collect();
    if clean.is_empty() || clean.starts_with(|c: char| c.is_ascii_digit() || c == '.') { format!("T_{clean}") } else { clean }
}

fn escape(text: &str) -> String {
    text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

/// The XML of an Excel table with its header in A1, of `rows` rows (at least one).
fn table_xml(id: usize, name: &str, columns: &[String], rows: usize) -> String {
    let range = format!("A1:{}{}", xl_formula::col_name(columns.len() as u32), rows.max(1) + 1);
    let cols: String = columns.iter().enumerate().map(|(i, c)| format!(r#"<tableColumn id="{}" name="{}"/>"#, i + 1, escape(c))).collect();
    format!(
        r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?><table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="{id}" name="{n}" displayName="{n}" ref="{range}" totalsRowShown="0"><autoFilter ref="{range}"/><tableColumns count="{}">{cols}</tableColumns><tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/></table>"#,
        columns.len(),
        n = escape(name)
    )
}

/// The style of a number format, made where the workbook has none yet.
fn style_of(wb: &mut Workbook, format: &str) -> u32 {
    if wb.styles.is_empty() {
        wb.styles.push(xl_cells::Style::default());
    }
    if let Some(i) = wb.styles.iter().position(|s| s.num_format == format) {
        return i as u32;
    }
    wb.styles.push(xl_cells::Style { num_format: format.into(), ..Default::default() });
    (wb.styles.len() - 1) as u32
}

/// The values of a column as cells from row `first` down.
fn put_column(wb: &mut Workbook, s: u32, col: u32, first: u32, data: &crate::data::Data, format: Option<&str>) -> Result<(), String> {
    use crate::apply::Put;
    let shown = format.map(|f| style_of(wb, f)).unwrap_or(0);
    for (k, put) in crate::apply::puts(data, false)?.into_iter().enumerate() {
        let r = first + k as u32;
        match put {
            Put::Blank => {}
            Put::Number(n) => wb.cells.push(s, r, col, Value::Number(n), None, shown),
            Put::Bool(v) => wb.cells.push(s, r, col, Value::Bool(v), None, 0),
            Put::Text(t) => wb.cells.push(s, r, col, Value::Text(t), None, 0),
            Put::Moment(n, kind) => {
                // (A date as Excel shows dates where it is opened: its short date, number 14.)
                let style = match format {
                    Some(_) => shown,
                    None => style_of(wb, if kind == "yyyy-mm-dd" { "mm-dd-yy" } else { kind }),
                };
                wb.cells.push(s, r, col, Value::Number(n), None, style);
            }
        }
    }
    Ok(())
}

/// The number format the note gives a column or single value.
fn format_of<'a>(note: &'a J, name: &str) -> Option<&'a str> {
    note["columns"].as_array()?.iter().find(|c| c["name"] == name)?["format"].as_str()
}

/// Why a calculated column goes into the file as its values (`None`: it can be a formula).
fn values_only(note: &J, column: &J, view: bool) -> Option<&'static str> {
    if view {
        Some("the rows of a view")
    } else if note["derived"].is_object() {
        Some("a table made from others")
    } else if column["expr"].is_string() {
        Some("an expression of Polars")
    } else if column["exceptions"].as_array().is_some_and(|e| !e.is_empty()) {
        Some("rows with formulas or values of their own")
    } else {
        None
    }
}

/// The file as a workbook (see [`workbook`]).
pub fn built(b: &dyn Backend, dir: &Path, which: Which) -> Result<(Workbook, Values), String> {
    let files = store::noted_files(b, dir)?;
    let derived_only = matches!(which, Which::Derived);
    let (one, view) = match which {
        Which::One(name, rows) => (Some(name.to_string()), rows),
        _ => (None, None),
    };
    let mut chosen: Vec<(std::path::PathBuf, J)> = files
        .iter()
        .filter(|(_, n)| match &one {
            Some(name) => n["region"] == name.as_str(),
            None => !derived_only || n["derived"].is_object(),
        })
        .cloned()
        .collect();
    // The tables by their names, those made from others after them.
    chosen.sort_by_key(|(_, n)| (n["derived"].is_object(), n["region"].as_str().unwrap_or_default().to_string()));
    if let (Some(name), true) = (&one, chosen.is_empty()) {
        // (Rows of their own without a file of their own: the sheets of a stack.)
        if view.is_none() {
            return Err(crate::said::said("no_table", &[name], format!("no table named {name:?}")));
        }
        chosen.push((std::path::PathBuf::new(), serde_json::json!({ "region": name, "kind": "table", "columns": [] })));
    }
    let mut wb = Workbook::default();
    // (table, its sheet, the formulas to write there: column, formula)
    let mut formulas: Vec<(String, u32, Vec<(String, String)>)> = Vec::new();
    let mut values: Values = Vec::new();
    for (path, note) in &chosen {
        let name = note["region"].as_str().unwrap_or_default().to_string();
        let frame = match &view {
            Some(rows) => rows.clone(),
            None => store::read_parquet(b, path)?,
        };
        let s = wb.sheets.len() as u32;
        let title = sheet_name(&name, &wb.sheets);
        wb.sheets.push(Sheet { name: title, ..Default::default() });
        if note["kind"] == "cells" {
            // Single values: a row of name and value each.
            let wide = if crate::long::is_long(&frame) { store::wide(frame)? } else { frame };
            for (r, c) in wide.columns.iter().enumerate() {
                wb.cells.push(s, r as u32, 0, Value::Text(c.name.clone()), None, 0);
                put_column(&mut wb, s, 1, r as u32, &c.data, format_of(note, &c.name))?;
            }
        } else {
            for (k, c) in frame.columns.iter().enumerate() {
                wb.cells.push(s, 0, k as u32, Value::Text(c.name.clone()), None, 0);
                put_column(&mut wb, s, k as u32, 1, &c.data, format_of(note, &c.name))?;
            }
            let names: Vec<String> = frame.columns.iter().map(|c| c.name.clone()).collect();
            let id = wb.sheets.iter().map(|x| x.tables.len()).sum::<usize>() + 1;
            wb.sheets[s as usize].tables.push(table_xml(id, &table_name(&name), &names, frame.height));
            wb.sheets[s as usize].freeze = Some((1, 0));
        }
        let mut own = Vec::new();
        for c in note["columns"].as_array().into_iter().flatten() {
            let Some(column) = c["name"].as_str() else { continue };
            let logic = c["logic"].as_str().or(c["formula"].as_str());
            if logic.is_none() && !c["expr"].is_string() {
                continue;
            }
            match (values_only(note, c, view.is_some()), logic) {
                (Some(why), _) => values.push((name.clone(), column.to_string(), why.to_string())),
                (None, Some(logic)) => own.push((column.to_string(), logic.to_string())),
                (None, None) => {}
            }
        }
        formulas.push((name, s, own));
    }
    // The formulas, where the workbook can have them: written as `run` writes them.
    let found = crate::regions::regions(&wb);
    for (name, s, own) in formulas {
        let region = found.iter().find(|r| r.area.sheet == s && (r.kind == RegionKind::Cells || r.name == table_name(&name))).cloned();
        for (column, logic) in own {
            let done = match &region {
                Some(region) => store::set_logic(&mut wb, &found, region, &column, Some(&logic)),
                None => Err("the sheet is not read back as this table".to_string()),
            };
            if let Err(why) = done {
                values.push((name.clone(), column, why));
            }
        }
    }
    Ok((wb, values))
}
