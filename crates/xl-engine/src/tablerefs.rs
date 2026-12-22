//! References to Excel tables in the formulas of a workbook (`Orders[amount]`,
//! `Orders[[#This Row],[qty]]`, `Umsätze_2024[#Totals]`) as the ranges they stand for, for
//! what calculates and translates formulas: a working copy of the workbook gets them; the
//! formulas the file keeps stay as they are written.
use std::collections::HashMap;
use xl_cells::Workbook;
use xl_formula::{BinaryOp, Expr, RefKind};

/// An Excel table of a workbook, as its part says it.
#[derive(Clone, Debug)]
struct Table {
    sheet: u32,
    first_row: u32,
    first_col: u32,
    last_row: u32,
    header: u32,
    totals: u32,
    columns: Vec<String>,
}

/// The value of an attribute of the first element named `tag` in a part.
fn attr(xml: &str, tag: &str, name: &str) -> Option<String> {
    let start = xml.find(&format!("<{tag} "))?;
    let end = xml[start..].find('>')? + start;
    let head = &xml[start..end];
    let key = format!(" {name}=\"");
    let at = head.find(&key)? + key.len();
    let value = &head[at..at + head[at..].find('"')?];
    Some(value.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'"))
}

/// The tables of a workbook by their names (as Excel compares them: any case).
fn tables(wb: &Workbook) -> HashMap<String, Table> {
    let mut out = HashMap::new();
    for (s, sheet) in wb.sheets.iter().enumerate() {
        for xml in &sheet.tables {
            let (Some(name), Some(range)) = (attr(xml, "table", "displayName").or_else(|| attr(xml, "table", "name")), attr(xml, "table", "ref")) else { continue };
            let Some((a, z)) = range.split_once(':') else { continue };
            let (Some(a), Some(z)) = (xl_formula::parse_cell_ref(a), xl_formula::parse_cell_ref(z)) else { continue };
            let header = attr(xml, "table", "headerRowCount").and_then(|v| v.parse().ok()).unwrap_or(1);
            let totals = attr(xml, "table", "totalsRowCount").and_then(|v| v.parse().ok()).unwrap_or(0);
            let mut columns = Vec::new();
            let mut rest = xml.as_str();
            while let Some(at) = rest.find("<tableColumn ") {
                rest = &rest[at..];
                if let Some(n) = attr(rest, "tableColumn", "name") {
                    columns.push(n);
                }
                rest = &rest[1..];
            }
            out.insert(name.to_lowercase(), Table { sheet: s as u32, first_row: a.row - 1, first_col: a.col - 1, last_row: z.row - 1, header, totals, columns });
        }
    }
    out
}

/// The range a reference to a table stands for, from the cell at (sheet, row): `None` if
/// it is of a form not read here.
fn range_of(t: &Table, spec: &str, sheet: u32, row: u32, sheets: &[String]) -> Option<Expr> {
    // `[[#This Row],[qty]]`, `[amount]`, `[#Totals]`, `[[#Data],[a]:[b]]`, `[@qty]`, `[]`.
    let inner = spec.trim().strip_prefix('[').and_then(|s| s.strip_suffix(']')).unwrap_or(spec).trim();
    let mut parts: Vec<String> = Vec::new();
    let mut depth = 0;
    let mut part = String::new();
    for c in inner.chars() {
        match c {
            '[' => {
                depth += 1;
                if depth > 1 {
                    part.push(c);
                }
            }
            ']' => {
                depth -= 1;
                if depth > 0 {
                    part.push(c);
                } else {
                    parts.push(std::mem::take(&mut part));
                }
            }
            ',' if depth == 0 => {}
            ':' if depth == 0 => parts.push(":".into()),
            c if depth > 0 => part.push(c),
            c if !c.is_whitespace() => part.push(c),
            _ => {}
        }
    }
    if !part.trim().is_empty() {
        parts.push(part.trim().to_string());
    }
    let unescape = |s: &str| s.replace("'[", "[").replace("']", "]").replace("'#", "#").replace("''", "'").trim().to_string();
    let data = (t.first_row + t.header, t.last_row.saturating_sub(t.totals));
    let (mut rows, mut cols): (Option<(u32, u32)>, Vec<u32>) = (None, Vec::new());
    let mut this_row = false;
    // Several items ([[#Headers],[#Data]]) are the rows from the first to the last of them.
    let join = |rows: Option<(u32, u32)>, more: (u32, u32)| Some(rows.map_or(more, |r| (r.0.min(more.0), r.1.max(more.1))));
    for p in &parts {
        let p = p.trim();
        let (p, at) = match p.strip_prefix('@') {
            Some(rest) => (rest, true),
            None => (p, false),
        };
        this_row |= at;
        match p.to_ascii_lowercase().as_str() {
            "" | ":" => {}
            "#this row" => this_row = true,
            "#data" => rows = join(rows, data),
            "#headers" if t.header > 0 => rows = join(rows, (t.first_row, t.first_row + t.header - 1)),
            "#totals" if t.totals > 0 => rows = join(rows, (t.last_row, t.last_row)),
            "#all" => rows = join(rows, (t.first_row, t.last_row)),
            _ => cols.push(t.columns.iter().position(|c| c.eq_ignore_ascii_case(&unescape(p)))? as u32 + t.first_col),
        }
    }
    let (r0, r1) = if this_row {
        if sheet != t.sheet || row < data.0 || row > data.1 {
            return None;
        }
        (row, row)
    } else {
        rows.unwrap_or(data)
    };
    let (c0, c1) = match cols.as_slice() {
        [] => (t.first_col, t.first_col + t.columns.len().saturating_sub(1) as u32),
        [c] => (*c, *c),
        [a, .., z] => ((*a).min(*z), (*a).max(*z)),
    };
    // (The own row is relative: a formula taken for a whole column moves with its rows.)
    let cell = |r: u32, c: u32| if this_row { format!("${}{}", xl_formula::col_name(c + 1), r + 1) } else { format!("${}${}", xl_formula::col_name(c + 1), r + 1) };
    let prefix = (sheet != t.sheet).then(|| format!("'{}'!", sheets[t.sheet as usize].replace('\'', "''")));
    Some(if (r0, c0) == (r1, c1) {
        Expr::Ref { prefix, kind: RefKind::Cell, text: cell(r0, c0) }
    } else {
        Expr::Binary { op: BinaryOp::Range, op_text: ":".into(), lhs: Box::new(Expr::Ref { prefix, kind: RefKind::Cell, text: cell(r0, c0) }), rhs: Box::new(Expr::Ref { prefix: None, kind: RefKind::Cell, text: cell(r1, c1) }) }
    })
}

/// A formula of the cell at (sheet, row, col) with its references to tables written as
/// the ranges they stand for (what cannot be stays as it is).
pub fn resolve_formula(wb: &Workbook, formula: &str, sheet: u32, row: u32, col: u32) -> String {
    let modern = crate::modern::has_modern(formula);
    if !formula.contains('[') && !modern {
        return formula.to_string();
    }
    let all = tables(wb);
    let Ok(e) = xl_formula::parse(formula.trim_start_matches('=')) else { return formula.to_string() };
    if all.is_empty() {
        return if modern { crate::modern::classic(&e).to_string() } else { formula.to_string() };
    }
    let sheets: Vec<String> = wb.sheets.iter().map(|s| s.name.clone()).collect();
    let home = all.values().find(|t| t.sheet == sheet && row >= t.first_row && row <= t.last_row && col >= t.first_col && col < t.first_col + t.columns.len() as u32);
    let mut hit = false;
    let new = crate::regions::rewritten(&e, &mut |x| match x {
        Expr::Structured { table, spec } => {
            let t = match table {
                Some(name) => all.get(&name.to_lowercase()),
                None => home,
            }?;
            let range = range_of(t, spec, sheet, row, &sheets)?;
            hit = true;
            Some(range)
        }
        _ => None,
    });
    // Today's functions as the classic ones (after the tables: a result column is seen).
    let new = if modern { crate::modern::classic(&new) } else { new };
    if hit || modern { new.to_string() } else { formula.to_string() }
}

/// The workbook with its formulas' references to tables written as ranges (what cannot
/// be stays as it is). Cells keep their places: values worked out on it belong to the
/// cells of the workbook it was made from.
pub fn resolved(wb: &Workbook) -> std::borrow::Cow<'_, Workbook> {
    let all = tables(wb);
    let any_modern = wb.cells.formula.iter().flatten().any(|f| crate::modern::has_modern(f));
    if (all.is_empty() || !wb.cells.formula.iter().flatten().any(|f| f.contains('['))) && !any_modern {
        return std::borrow::Cow::Borrowed(wb);
    }
    let sheets: Vec<String> = wb.sheets.iter().map(|s| s.name.clone()).collect();
    // The table a cell lies in (for `[@qty]` without a table name).
    let home = |s: u32, r: u32, c: u32| all.values().find(|t| t.sheet == s && r >= t.first_row && r <= t.last_row && c >= t.first_col && c < t.first_col + t.columns.len() as u32);
    let mut out = wb.clone();
    for i in 0..wb.cells.len() {
        let Some(f) = &wb.cells.formula[i] else { continue };
        let modern = crate::modern::has_modern(f);
        if !f.contains('[') && !modern {
            continue;
        }
        let Ok(e) = xl_formula::parse(f) else { continue };
        let (s, r, c) = (wb.cells.sheet[i], wb.cells.row[i], wb.cells.col[i]);
        let mut hit = false;
        let new = crate::regions::rewritten(&e, &mut |x| match x {
            Expr::Structured { table, spec } => {
                let t = match table {
                    Some(name) => all.get(&name.to_lowercase()),
                    None => home(s, r, c),
                }?;
                let range = range_of(t, spec, s, r, &sheets)?;
                hit = true;
                Some(range)
            }
            _ => None,
        });
        let new = if modern { crate::modern::classic(&new) } else { new };
        if hit || modern {
            out.cells.formula[i] = Some(new.to_string());
        }
    }
    std::borrow::Cow::Owned(out)
}
