//! The tables of a store as an Excel file of their own: for someone who has only Excel.
//!
//! Every table is a sheet with an Excel table (a list object, named as the table); single
//! values are rows of name and value. A calculated column gets its formula where it can be
//! written as one (the formula of the store, translated as `run` translates it: names of
//! the own row, other tables by `Table[column]`, single values by name); a PivotTable of a
//! table in the file has its values as formulas over that table
//! ([`crate::pivot_excel`]). What cannot keeps its values, and the file says which (a
//! column written in Polars, a table made otherwise from others, a column with rows of
//! their own, a formula that names what is not in the file). The values are those of the
//! store: Excel shows what the app shows.
use crate::data::{Data, Frame};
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
    // (Nor what reads as a cell: Q1, FY24, R, C, R1C1.)
    let up = clean.to_ascii_uppercase();
    let by_number = up.strip_prefix('R').map(|r| r.trim_start_matches(|c: char| c.is_ascii_digit())).unwrap_or(&up);
    let by_number = by_number.strip_prefix('C').unwrap_or(by_number).trim_start_matches(|c: char| c.is_ascii_digit()).is_empty();
    if clean.starts_with(|c: char| c.is_ascii_digit() || c == '.') || by_number || xl_formula::parse_cell_ref(&clean).is_some() { format!("T_{clean}") } else { clean }
}

pub(crate) fn unescape(text: &str) -> String {
    text.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'").replace("&amp;", "&")
}

pub(crate) fn escape(text: &str) -> String {
    text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

/// The XML of an Excel table with its header in A1, of `rows` rows (at least one).
fn table_xml(id: usize, name: &str, columns: &[String], rows: usize, stripes: bool) -> String {
    let range = format!("A1:{}{}", xl_formula::col_name(columns.len() as u32), rows.max(1) + 1);
    let cols: String = columns.iter().enumerate().map(|(i, c)| format!(r#"<tableColumn id="{}" name="{}"/>"#, i + 1, escape(c))).collect();
    format!(
        r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?><table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="{id}" name="{n}" displayName="{n}" ref="{range}" totalsRowShown="0"><autoFilter ref="{range}"/><tableColumns count="{}">{cols}</tableColumns><tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="{}" showColumnStripes="0"/></table>"#,
        columns.len(),
        u8::from(stripes),
        n = escape(name)
    )
}

/// The style of a number format, made where the workbook has none yet.
fn style_of(wb: &mut Workbook, format: &str, look: Look) -> u32 {
    if wb.styles.is_empty() {
        wb.styles.push(xl_cells::Style::default());
    }
    let align = look.0.map(str::to_string);
    if let Some(i) = wb.styles.iter().position(|s| s.num_format == format && s.h_align == align && s.wrap == look.1) {
        return i as u32;
    }
    wb.styles.push(xl_cells::Style { num_format: format.into(), h_align: align, wrap: look.1, ..Default::default() });
    (wb.styles.len() - 1) as u32
}

/// How a column's values stand (the note's `align` and `wrap`).
type Look<'a> = (Option<&'a str>, bool);

/// The values of a column as cells from row `first` down.
fn put_column(wb: &mut Workbook, s: u32, col: u32, first: u32, data: &crate::data::Data, format: Option<&str>, look: Look) -> Result<(), String> {
    use crate::apply::Put;
    let plain = look == (None, false);
    let shown = format.map(|f| style_of(wb, f, look)).unwrap_or(if plain { 0 } else { style_of(wb, "General", look) });
    for (k, put) in crate::apply::puts(data, false)?.into_iter().enumerate() {
        let r = first + k as u32;
        match put {
            Put::Blank => {}
            Put::Number(n) => wb.cells.push(s, r, col, Value::Number(n), None, shown),
            Put::Bool(v) => wb.cells.push(s, r, col, Value::Bool(v), None, shown),
            Put::Text(t) => wb.cells.push(s, r, col, Value::Text(t), None, shown),
            Put::Moment(n, kind) => {
                // (A date as Excel shows dates where it is opened: its short date, number 14.)
                let style = match format {
                    Some(_) => shown,
                    None => style_of(wb, if kind == "yyyy-mm-dd" { "mm-dd-yy" } else { kind }, look),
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
    } else if column["expr"].as_str().is_some_and(|e| crate::pl_excel::formula(e, &table_name(note["region"].as_str().unwrap_or_default())).is_err()) {
        Some("an expression of Polars that Excel has no formula for")
    } else if column["exceptions"].as_array().is_some_and(|e| !e.is_empty()) {
        Some("rows with formulas or values of their own")
    } else {
        None
    }
}

fn hex(c: &J) -> Option<String> {
    c.as_str().map(|h| format!("FF{}", h.trim_start_matches('#').to_uppercase()))
}

/// The differential format of a rule: its fill, the colour of its text, bold.
fn dxf(rule: &J) -> String {
    let mut font = String::new();
    if rule["bold"] == true {
        font.push_str("<b/>");
    }
    if let Some(c) = hex(&rule["color"]) {
        font.push_str(&format!(r#"<color rgb="{c}"/>"#));
    }
    let mut out = if font.is_empty() { String::new() } else { format!("<font>{font}</font>") };
    if let Some(f) = hex(&rule["fill"]) {
        out.push_str(&format!(r#"<fill><patternFill><bgColor rgb="{f}"/></patternFill></fill>"#));
    }
    out
}

/// A formula of the row with names (`=menge*preis`, `[@menge]`) as Excel writes it in a
/// rule of a range that begins in row 2: the columns as cells of that row (`C2`; `$C2`
/// where the rule covers several columns). `None` where it names what is not a column
/// of the table.
fn of_row(formula: &str, names: &[String], absolute: bool) -> Option<String> {
    let e = xl_formula::parse(formula.trim().trim_start_matches('=')).ok()?;
    let mut ok = true;
    let cell = |n: &str| names.iter().position(|x| x.eq_ignore_ascii_case(n)).map(|k| format!("{}{}2", if absolute { "$" } else { "" }, xl_formula::col_name(k as u32 + 1)));
    let out = crate::regions::rewritten(&e, &mut |x| {
        let named = match x {
            xl_formula::Expr::Name { prefix: None, text } => Some(text.clone()),
            xl_formula::Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text } if names.iter().any(|n| n.eq_ignore_ascii_case(text)) => Some(text.clone()),
            xl_formula::Expr::Structured { table: None, spec } => spec.strip_prefix("[@").and_then(|s| s.strip_suffix(']')).map(|s| s.trim_start_matches('[').trim_end_matches(']').to_string()),
            xl_formula::Expr::Structured { .. } | xl_formula::Expr::Name { .. } => {
                ok = false;
                None
            }
            _ => return None,
        };
        match named.as_deref().and_then(cell) {
            Some(c) => Some(xl_formula::Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text: c }),
            None => {
                ok = false;
                None
            }
        }
    });
    ok.then(|| out.to_string())
}

/// The rules (conditional formatting), checks (data validation) and words (a comment on
/// the head) of the columns of a table on its sheet, the table in A1 with `rows` rows;
/// and of its rows. What Excel cannot have: (column, why).
fn looks(sheet: &mut Sheet, note: &J, names: &[String], rows: usize) -> Vec<(String, String)> {
    let mut left = Vec::new();
    let last = rows.max(1) + 1;
    let mut priority = 0;
    let mut next = || {
        priority += 1;
        priority.to_string()
    };
    for (k, name) in names.iter().enumerate() {
        let Some(entry) = note["columns"].as_array().and_then(|a| a.iter().find(|e| e["name"] == name.as_str())) else { continue };
        let letter = xl_formula::col_name(k as u32 + 1);
        let range = format!("{letter}2:{letter}{last}");
        let mut rules = Vec::new();
        for rule in entry["rules"].as_array().into_iter().flatten() {
            let (kind, inner, with_dxf): (&str, String, bool) = match rule["kind"].as_str() {
                Some("bar") => ("dataBar", format!(r#"<dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="{}"/></dataBar>"#, hex(&rule["fill"]).unwrap_or_else(|| "FF9ECAE1".into())), false),
                Some("scale") => {
                    let colors: Vec<String> = rule["colors"].as_array().into_iter().flatten().filter_map(hex).collect();
                    let mid = if colors.len() == 3 { r#"<cfvo type="percentile" val="50"/>"# } else { "" };
                    ("colorScale", format!(r#"<colorScale><cfvo type="min"/>{mid}<cfvo type="max"/>{}</colorScale>"#, colors.iter().map(|c| format!(r#"<color rgb="{c}"/>"#)).collect::<String>()), false)
                }
                Some("when") => match rule["when"].as_str().and_then(|f| of_row(f, names, false)) {
                    Some(f) => ("expression", format!("<formula>{}</formula>", escape(&f)), true),
                    None => {
                        left.push((name.clone(), format!("the rule {} names what is no column of the table", rule["when"])));
                        continue;
                    }
                },
                Some("top") => ("top10", String::new(), true),
                Some("duplicate") => ("duplicateValues", String::new(), true),
                _ => continue,
            };
            let mut attrs = vec![("type".to_string(), kind.to_string()), ("priority".to_string(), next())];
            if kind == "top10" {
                attrs.push(("rank".into(), rule["n"].as_u64().unwrap_or(10).to_string()));
                if rule["bottom"] == true {
                    attrs.push(("bottom".into(), "1".into()));
                }
            }
            rules.push(xl_cells::CondRule { attrs, inner, dxf: with_dxf.then(|| dxf(rule)) });
        }
        if !rules.is_empty() {
            sheet.cond_formats.push(xl_cells::CondFormat { sqref: range.clone(), rules });
        }
        let check = &entry["check"];
        if check.is_object() {
            let cell = format!("{letter}2");
            let base = |kind: &str| vec![("type".to_string(), kind.to_string()), ("allowBlank".to_string(), if check["required"] == true { "0" } else { "1" }.to_string()), ("showErrorMessage".to_string(), "1".to_string()), ("sqref".to_string(), range.clone())];
            if let Some(among) = check["among"].as_array() {
                let list: Vec<String> = among.iter().map(|v| v.as_str().map_or(v.to_string(), str::to_string)).collect();
                let text = list.join(",");
                // (Excel separates the values by commas, and takes 255 characters.)
                if list.iter().any(|v| v.contains([',', '"'])) || text.chars().count() > 255 {
                    left.push((name.clone(), "the values allowed hold a comma or a quote, or more than 255 characters, which a list in Excel does not take".into()));
                } else {
                    sheet.validations.push(xl_cells::Validation { attrs: base("list"), formula1: Some(format!("\"{text}\"")), formula2: None });
                }
            }
            let bound = |v: &J| v.as_f64().map(|x| x.to_string()).or_else(|| v.as_str().and_then(crate::view::parse_date).map(|d| (d + 25_569).to_string()));
            match (bound(&check["min"]), bound(&check["max"])) {
                (None, None) => {}
                (min, max) => {
                    let kind = if check["min"].is_string() || check["max"].is_string() { "date" } else { "decimal" };
                    let mut attrs = base(kind);
                    let (op, f1, f2) = match (min, max) {
                        (Some(a), Some(b)) => ("between", a, Some(b)),
                        (Some(a), None) => ("greaterThanOrEqual", a, None),
                        (None, Some(b)) => ("lessThanOrEqual", b, None),
                        (None, None) => continue,
                    };
                    attrs.insert(1, ("operator".into(), op.into()));
                    sheet.validations.push(xl_cells::Validation { attrs, formula1: Some(f1), formula2: f2 });
                }
            }
            let mut custom = Vec::new();
            if check["unique"] == true {
                custom.push(format!("COUNTIF(${letter}$2:${letter}${last},{cell})=1"));
            }
            if let Some(w) = check["when"].as_str() {
                match of_row(w, names, false) {
                    Some(f) => custom.push(f),
                    None => left.push((name.clone(), format!("the check {w} names what is no column of the table"))),
                }
            }
            if !custom.is_empty() {
                let f = if custom.len() == 1 { custom.remove(0) } else { format!("AND({})", custom.join(",")) };
                sheet.validations.push(xl_cells::Validation { attrs: base("custom"), formula1: Some(f), formula2: None });
            }
        }
        if let Some(about) = entry["about"].as_str() {
            sheet.comments.push(xl_cells::Comment { cell: format!("{letter}1"), author: "excelinator".into(), text: about.to_string() });
        }
    }
    // The rules of rows: every cell of the row, the columns fixed.
    let whole = format!("A2:{}{last}", xl_formula::col_name(names.len().max(1) as u32));
    let mut rules = Vec::new();
    for rule in note["row_rules"].as_array().into_iter().flatten() {
        match rule["when"].as_str().and_then(|f| of_row(f, names, true)) {
            Some(f) => rules.push(xl_cells::CondRule { attrs: vec![("type".into(), "expression".into()), ("priority".into(), next())], inner: format!("<formula>{}</formula>", escape(&f)), dxf: Some(dxf(rule)) }),
            None => left.push(("(rows)".into(), format!("the rule of rows {} names what is no column of the table", rule["when"]))),
        }
    }
    if !rules.is_empty() {
        sheet.cond_formats.push(xl_cells::CondFormat { sqref: whole, rules });
    }
    left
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
        let single = note["kind"] == "cells";
        let frame = if single && crate::long::holds_cells(&frame) { store::wide(frame)? } else { frame };
        let s = wb.sheets.len() as u32;
        let title = sheet_name(&name, &wb.sheets);
        wb.sheets.push(Sheet { name: title, ..Default::default() });
        if single {
            // Single values: a row of name and value each.
            for (r, c) in frame.columns.iter().enumerate() {
                wb.cells.push(s, r as u32, 0, Value::Text(c.name.clone()), None, 0);
                put_column(&mut wb, s, 1, r as u32, &c.data, format_of(note, &c.name), (None, false))?;
            }
        } else {
            for (k, c) in frame.columns.iter().enumerate() {
                wb.cells.push(s, 0, k as u32, Value::Text(c.name.clone()), None, 0);
                let entry = note["columns"].as_array().and_then(|a| a.iter().find(|e| e["name"] == c.name.as_str()));
                let look = (entry.and_then(|e| e["align"].as_str()), entry.is_some_and(|e| e["wrap"] == true));
                put_column(&mut wb, s, k as u32, 1, &c.data, format_of(note, &c.name), look)?;
            }
            let names: Vec<String> = frame.columns.iter().map(|c| c.name.clone()).collect();
            let id = wb.sheets.iter().map(|x| x.tables.len()).sum::<usize>() + 1;
            wb.sheets[s as usize].tables.push(table_xml(id, &table_name(&name), &names, frame.height, note["style"]["banded"] != false));
            wb.sheets[s as usize].freeze = Some((1, 0));
            // The rules, checks and words of the columns, as Excel has them.
            if let Some(sheet) = wb.sheets.get_mut(s as usize) {
                values.extend(looks(sheet, note, &names, frame.height).into_iter().map(|(c, why)| (name.clone(), c, why)));
            }
        }
        let mut own = Vec::new();
        for c in note["columns"].as_array().into_iter().flatten() {
            let Some(column) = c["name"].as_str() else { continue };
            // An expression of Polars goes in as the formula of Excel that says the same.
            let translated = c["expr"].as_str().and_then(|e| crate::pl_excel::formula(e, &table_name(&name)).ok()).map(|f| f.trim_start_matches('=').to_string());
            let logic = c["logic"].as_str().or(c["formula"].as_str()).or(translated.as_deref());
            if logic.is_none() && !c["expr"].is_string() {
                continue;
            }
            match (values_only(note, c, view.is_some()), logic) {
                (Some(why), _) => values.push((name.clone(), column.to_string(), why.to_string())),
                (None, Some(logic)) => match crate::measures::in_formula(note, &table_name(&name), logic) {
                    Ok(f) => own.push((column.to_string(), f)),
                    Err(why) => values.push((name.clone(), column.to_string(), why)),
                },
                (None, None) => {}
            }
        }
        // A PivotTable of a table in the file: its values as formulas over that table.
        if let (Some(spec), None) = (note["derived"].as_object(), &view) {
            let steps = crate::query::steps_of(&J::Object(spec.clone()));
            let source = steps.first().and_then(|x| x["table"].as_str()).unwrap_or_default();
            let made = match chosen.iter().find(|(_, n)| n["region"] == source) {
                Some((_, of)) => {
                    let by = steps.iter().find(|s| s["op"] == "group").and_then(|s| s["by"].as_array()).into_iter().flatten();
                    let groups: Vec<&Data> = by.filter_map(|c| frame.column(c.as_str()?)).map(|c| &c.data).collect();
                    crate::pivot_excel::plain_groups(&groups).and_then(|()| crate::pivot_excel::formulas(&steps, of, &table_name(source)))
                }
                None => Err(format!("made from {source}, which is not in the file")),
            };
            match made {
                Ok(each) => {
                    for (column, formula) in each {
                        match formula {
                            Ok(f) => own.push((column, f)),
                            Err(why) => values.push((name.clone(), column, why)),
                        }
                    }
                }
                Err(why) => values.push((name.clone(), "*".into(), format!("a table made from others: {why}"))),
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

/// A cell or column of A1 (`C3`, `$C$3`, `C`) as (row, column), 0-based; the row `None`
/// where only a column is written.
fn place(a1: &str) -> Option<(Option<u32>, u32)> {
    let t = a1.replace('$', "");
    let letters: String = t.chars().take_while(char::is_ascii_alphabetic).collect();
    let digits = &t[letters.len()..];
    let col = letters.to_ascii_uppercase().bytes().try_fold(0u32, |n, b| n.checked_mul(26)?.checked_add(u32::from(b - b'A' + 1)))?.checked_sub(1)?;
    let row = if digits.is_empty() { None } else { Some(digits.parse::<u32>().ok()?.checked_sub(1)?) };
    Some((row, col))
}

/// Whether the ranges of `sqref` are the column `col` from at most row `first` to at least
/// row `last` (a whole column too).
fn covers(sqref: &str, col: u32, first: u32, last: u32) -> bool {
    let parts: Vec<&str> = sqref.split_whitespace().collect();
    !parts.is_empty()
        && parts.iter().all(|r| {
            let (a, b) = r.split_once(':').unwrap_or((r, r));
            match (place(a), place(b)) {
                (Some((r0, c0)), Some((r1, c1))) => c0 == col && c1 == col && r0.is_none_or(|r| r <= first) && r1.is_none_or(|r| r >= last),
                _ => false,
            }
        })
}

fn colour_of(rgb: &str) -> String {
    format!("#{}", rgb.get(rgb.len().saturating_sub(6)..).unwrap_or(rgb).to_lowercase())
}

/// The colours written in XML (`rgb="FF9ECAE1"`), in order.
fn colours(xml: &str) -> Vec<String> {
    xml.split("rgb=\"").skip(1).filter_map(|p| p.split('"').next()).map(colour_of).collect()
}

/// A differential format as the note writes it: fill, colour of the text, bold.
fn painted(rule: &mut J, dxf: Option<&str>) {
    let Some(d) = dxf else { return };
    if let Some(font) = d.split("<font>").nth(1).and_then(|f| f.split("</font>").next()) {
        if font.contains("<b/>") || font.contains("<b val=\"1\"") {
            rule["bold"] = J::Bool(true);
        }
        if let Some(c) = colours(font).first() {
            rule["color"] = J::String(c.clone());
        }
    }
    if let Some(fill) = d.split("<fill>").nth(1).and_then(|f| f.split("</fill>").next()) {
        if let Some(c) = colours(fill).first() {
            rule["fill"] = J::String(c.clone());
        }
    }
}

/// A formula of a rule over a column whose first cell is in row `first` (0-based), with
/// the cells of that row as the names of the table's columns (`[@menge]`). `None` where it
/// reads other cells.
fn with_names(formula: &str, columns: &[(u32, String)], first: u32) -> Option<String> {
    let e = xl_formula::parse(formula.trim().trim_start_matches('=')).ok()?;
    let mut ok = true;
    let out = crate::regions::rewritten(&e, &mut |x| match x {
        xl_formula::Expr::Ref { prefix: None, kind: xl_formula::RefKind::Cell, text } => {
            let named = place(text).filter(|(r, _)| *r == Some(first)).and_then(|(_, c)| columns.iter().find(|(k, _)| *k == c)).map(|(_, n)| xl_formula::Expr::Structured { table: None, spec: format!("[@{n}]") });
            if named.is_none() {
                ok = false;
            }
            named
        }
        xl_formula::Expr::Ref { .. } | xl_formula::Expr::Name { .. } | xl_formula::Expr::Structured { .. } => {
            ok = false;
            None
        }
        _ => None,
    });
    ok.then(|| format!("={out}"))
}

/// What a workbook's sheet says of the columns of a table of it, as the note writes it once
/// the data goes on alone: the conditional formatting and the data validation that lie on
/// a whole column of the table become its `rules` and `check`. By column name; and how
/// many rules and checks of the sheet stay behind (they lie on other cells).
pub fn taken_looks(wb: &Workbook, note: &J) -> (std::collections::HashMap<String, (Vec<J>, J)>, usize) {
    let mut out: std::collections::HashMap<String, (Vec<J>, J)> = std::collections::HashMap::new();
    let Some(sheet) = note["sheet"].as_str().and_then(|n| wb.sheets.iter().find(|s| s.name == n)) else { return (out, 0) };
    let Some((head, last)) = note["ref"].as_str().and_then(|r| r.split_once(':')).and_then(|(a, b)| Some((place(a)?, place(b)?))) else { return (out, 0) };
    let (Some(head_row), Some(last_row)) = (head.0, last.0) else { return (out, 0) };
    let first = head_row + 1;
    let names: Vec<(u32, String)> = note["columns"].as_array().into_iter().flatten().enumerate().filter_map(|(k, c)| Some((head.1 + k as u32, c["name"].as_str()?.to_string()))).collect();
    let mut taken = 0;
    for (col, name) in &names {
        let mut rules = Vec::new();
        for cf in sheet.cond_formats.iter().filter(|cf| covers(&cf.sqref, *col, first, last_row)) {
            for r in &cf.rules {
                let attr = |k: &str| r.attrs.iter().find(|(a, _)| a == k).map(|(_, v)| v.as_str());
                let formula = r.inner.split("<formula>").nth(1).and_then(|f| f.split("</formula>").next()).map(unescape);
                let mut rule = match attr("type") {
                    Some("dataBar") => serde_json::json!({ "kind": "bar", "fill": colours(&r.inner).first().cloned().unwrap_or_else(|| "#9ecae1".into()) }),
                    Some("colorScale") => serde_json::json!({ "kind": "scale", "colors": colours(&r.inner) }),
                    Some("duplicateValues") => serde_json::json!({ "kind": "duplicate" }),
                    // (A share of the rows is no number of them.)
                    Some("top10") if matches!(attr("percent"), Some("1" | "true")) => continue,
                    Some("top10") => serde_json::json!({ "kind": "top", "n": attr("rank").and_then(|n| n.parse::<u64>().ok()).unwrap_or(10), "bottom": attr("bottom") == Some("1") }),
                    Some("expression") => match formula.as_deref().and_then(|f| with_names(f, &names, first)) {
                        Some(f) => serde_json::json!({ "kind": "when", "when": f }),
                        None => continue,
                    },
                    Some("cellIs") => {
                        let op = match attr("operator") {
                            Some("greaterThan") => ">",
                            Some("lessThan") => "<",
                            Some("equal") => "=",
                            Some("notEqual") => "<>",
                            Some("greaterThanOrEqual") => ">=",
                            Some("lessThanOrEqual") => "<=",
                            _ => continue,
                        };
                        match formula.as_deref().and_then(|f| with_names(f, &names, first)) {
                            Some(f) => serde_json::json!({ "kind": "when", "when": format!("=[@{name}]{op}{}", f.trim_start_matches('=')) }),
                            None => continue,
                        }
                    }
                    _ => continue,
                };
                painted(&mut rule, r.dxf.as_deref());
                if crate::marks::valid(&J::Array(vec![rule.clone()])).is_ok() {
                    rules.push(rule);
                    taken += 1;
                }
            }
        }
        let mut check = serde_json::Map::new();
        for v in sheet.validations.iter() {
            let attr = |k: &str| v.attrs.iter().find(|(a, _)| a == k).map(|(_, x)| x.as_str());
            if !attr("sqref").is_some_and(|q| covers(q, *col, first, last_row)) {
                continue;
            }
            if attr("allowBlank") == Some("0") {
                check.insert("required".into(), J::Bool(true));
            }
            let number = |f: &Option<String>, date: bool| -> Option<J> {
                let x: f64 = f.as_deref()?.trim().parse().ok()?;
                Some(if date { J::String(crate::data::days_text(x as i64 - if wb.date1904 { 24_107 } else { 25_569 })) } else { serde_json::json!(x) })
            };
            match attr("type") {
                Some("list") => {
                    if let Some(list) = v.formula1.as_deref().and_then(|f| f.strip_prefix('"')).and_then(|f| f.strip_suffix('"')) {
                        check.insert("among".into(), J::Array(list.split(',').map(|x| J::String(x.trim().to_string())).collect()));
                    }
                }
                Some(kind @ ("decimal" | "whole" | "date")) => {
                    let date = kind == "date";
                    let (a, b) = (number(&v.formula1, date), number(&v.formula2, date));
                    // (A bound that is itself not allowed: a whole number has a next one.)
                    let next = |by: i64| (kind == "whole").then(|| v.formula1.as_deref()?.trim().parse::<i64>().ok()?.checked_add(by).map(|x| serde_json::json!(x))).flatten();
                    match attr("operator").unwrap_or("between") {
                        "between" => {
                            check.extend(a.map(|a| ("min".to_string(), a)));
                            check.extend(b.map(|b| ("max".to_string(), b)));
                        }
                        "greaterThan" | "lessThan" if kind != "whole" => continue,
                        "greaterThan" => check.extend(next(1).map(|a| ("min".to_string(), a))),
                        "lessThan" => check.extend(next(-1).map(|a| ("max".to_string(), a))),
                        "greaterThanOrEqual" => check.extend(a.map(|a| ("min".to_string(), a))),
                        "lessThanOrEqual" => check.extend(a.map(|a| ("max".to_string(), a))),
                        _ => continue,
                    }
                }
                Some("custom") => match v.formula1.as_deref().and_then(|f| with_names(f, &names, first)) {
                    Some(f) => {
                        check.insert("when".into(), J::String(f));
                    }
                    None => continue,
                },
                _ => continue,
            }
            taken += 1;
        }
        if !rules.is_empty() || !check.is_empty() {
            out.insert(name.clone(), (rules, if check.is_empty() { J::Null } else { J::Object(check) }));
        }
    }
    let all = sheet.cond_formats.iter().map(|c| c.rules.len()).sum::<usize>() + sheet.validations.len();
    (out, all.saturating_sub(taken))
}
