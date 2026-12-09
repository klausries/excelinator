//! A table where the person says it is, as Excel's »Tabelle erstellen« (Ctrl+T) makes one:
//! an Excel table over a range of a sheet, written into the store's workbook. The regions
//! are found anew from it: an Excel table is taken as it is, and what it covers of a
//! region found before is no part of that one any more (the range given wins). The other
//! regions keep their names, analyses are worked out anew, and all of it is one step of
//! the store's history.
use crate::store::Backend;
use crate::regions::{area_of, regions_like, RegionKind};
use crate::store;
use serde_json::Value as J;
use std::path::Path;
use xl_cells::{Kind, Workbook};

const SHEET: &str = "/relationships/worksheet";
const TABLE_REL: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/table";
const TABLE_TYPE: &str = "application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml";
const R_NS: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

fn escaped(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

/// Whether `name` can name an Excel table: letters, digits, `_` and `.`, beginning with a
/// letter or `_`, not a cell's address (`A1`, `R1C1`), at most 255 characters.
pub fn table_name_ok(name: &str) -> bool {
    let mut chars = name.chars();
    let first_ok = chars.next().is_some_and(|c| c.is_alphabetic() || c == '_');
    first_ok && name.chars().count() <= 255 && name.chars().all(|c| c.is_alphanumeric() || c == '_' || c == '.') && xl_formula::parse_cell_ref(name).is_none() && !matches!(name.to_ascii_uppercase().as_str(), "R" | "C")
}

/// The value of an attribute in the head of an element (`<sheet name="…" r:id="…"/>`).
fn attr(head: &str, name: &str) -> Option<String> {
    let key = format!(" {name}=\"");
    let at = head.find(&key)? + key.len();
    Some(head[at..at + head[at..].find('"')?].replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'"))
}

/// The heads of the elements named `tag` (`<tag …>` without the closing `>`).
fn heads<'a>(xml: &'a str, tag: &str) -> Vec<&'a str> {
    let open = format!("<{tag} ");
    let mut out = Vec::new();
    let mut rest = xml;
    while let Some(at) = rest.find(&open) {
        let head = &rest[at..];
        let end = head.find('>').unwrap_or(head.len());
        out.push(&head[..end]);
        rest = &head[end..];
    }
    out
}

/// The part of a sheet, by its name.
fn sheet_part(p: &xl_opc::Package, sheet: &str) -> Result<String, String> {
    let book = "/xl/workbook.xml";
    let xml = xl_opc::decode_xml(&p.read(book).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    let rels = p.relationships(book).map_err(|e| e.to_string())?;
    for head in heads(&xml, "sheet") {
        if attr(head, "name").is_some_and(|n| n.eq_ignore_ascii_case(sheet)) {
            let id = attr(head, "r:id").ok_or("a sheet without its part")?;
            let rel = rels.by_id(&id).filter(|r| r.rel_type.ends_with(SHEET)).ok_or("a sheet without its part")?;
            // (Part names with their leading / as the package lists them.)
            return xl_opc::resolve_target(book, &rel.target).map(|p| format!("/{}", p.trim_start_matches('/'))).ok_or_else(|| "a sheet without its part".to_string());
        }
    }
    Err(format!("no sheet named {sheet:?}"))
}

/// The names of the columns of a table over `area`: the labels of its first row (`header`),
/// else `Spalte1`, `Spalte2`, … as Excel names them.
fn column_names(wb: &Workbook, area: &crate::frame::Area, header: bool) -> Result<Vec<String>, String> {
    let width = (area.last_col - area.first_col + 1) as usize;
    if !header {
        return Ok((1..=width).map(|k| format!("Spalte{k}")).collect());
    }
    let c = &wb.cells;
    let mut names = vec![String::new(); width];
    for i in 0..c.len() {
        if c.sheet[i] == area.sheet && c.row[i] == area.first_row && (area.first_col..=area.last_col).contains(&c.col[i]) {
            let text = match c.kind[i] {
                Kind::Text => c.text[i].as_deref().unwrap_or_default().trim().to_string(),
                _ => String::new(),
            };
            names[(c.col[i] - area.first_col) as usize] = text;
        }
    }
    let at = |k: usize| format!("{}{}", xl_formula::col_name(area.first_col + k as u32 + 1), area.first_row + 1);
    if let Some(k) = names.iter().position(|n| n.is_empty()) {
        return Err(crate::said::said("header_empty", &[&at(k)], format!("the first row is to be the header, but {} holds no label: write one there, or say that the range has no header", at(k))));
    }
    for k in 0..width {
        if names[..k].iter().any(|n| n.eq_ignore_ascii_case(&names[k])) {
            return Err(crate::said::said("header_twice", &[&names[k]], format!("the label {:?} stands twice in the header: each column of a table has a name of its own", names[k])));
        }
    }
    Ok(names)
}

/// The workbook's file with an Excel table `name` over `range` of `sheet`: a part of its
/// own (or the part of the table of that name, given anew), the sheet's relationship to it
/// and its place in the sheet.
fn with_table(bytes: &[u8], wb: &Workbook, sheet: &str, range: &str, header: bool, name: &str) -> Result<Vec<u8>, String> {
    let area = area_of(wb, sheet, range).ok_or_else(|| format!("{range:?} is no range of the sheet {sheet:?}: write it like A1:D20"))?;
    if area.last_row < area.first_row + u32::from(header) {
        return Err(crate::said::said("table_rows", &[range], format!("{range} has no row of data{}", if header { " under its header" } else { "" })));
    }
    let names = column_names(wb, &area, header)?;
    let mut p = xl_opc::Package::open(bytes.to_vec()).map_err(|e| e.to_string())?;
    let sheet_part = sheet_part(&p, sheet)?;
    let mut rels = p.relationships(&sheet_part).map_err(|e| e.to_string())?;
    // The tables there are: their parts, ids, names and ranges.
    let mut tables: Vec<(String, u32, String, String, String)> = Vec::new();
    let all_sheets: Vec<String> = p.part_names().filter(|n| n.trim_start_matches('/').to_lowercase().starts_with("xl/worksheets/sheet") && n.ends_with(".xml")).map(|n| format!("/{}", n.trim_start_matches('/'))).collect();
    for s in &all_sheets {
        let Ok(r) = p.relationships(s) else { continue };
        for rel in r.items.iter().filter(|r| r.rel_type == TABLE_REL) {
            let Some(part) = xl_opc::resolve_target(s, &rel.target).map(|p| format!("/{}", p.trim_start_matches('/'))) else { continue };
            let Some(xml) = p.read(&part).ok().and_then(|b| xl_opc::decode_xml(&b).ok()) else { continue };
            let Some(head) = heads(&xml, "table").first().copied() else { continue };
            tables.push((part, attr(head, "id").and_then(|v| v.parse().ok()).unwrap_or(0), attr(head, "displayName").or_else(|| attr(head, "name")).unwrap_or_default(), attr(head, "ref").unwrap_or_default(), s.clone()));
        }
    }
    let same = tables.iter().find(|t| t.2.eq_ignore_ascii_case(name)).cloned();
    if let Some(other) = tables.iter().find(|t| !t.2.eq_ignore_ascii_case(name) && t.4 == sheet_part && crate::regions::area_of(wb, sheet, &t.3).is_some_and(|a| a.first_row <= area.last_row && area.first_row <= a.last_row && a.first_col <= area.last_col && area.first_col <= a.last_col)) {
        return Err(crate::said::said("tables_overlap", &[range, &other.2], format!("{range} overlaps the Excel table {:?} ({}): tables do not overlap", other.2, other.3)));
    }
    let id = same.as_ref().map_or_else(|| tables.iter().map(|t| t.1).max().unwrap_or(0) + 1, |t| t.1);
    let columns: String = names.iter().enumerate().map(|(k, n)| format!("<tableColumn id=\"{}\" name=\"{}\"/>", k + 1, escaped(n))).collect();
    let xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n<table xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" id=\"{id}\" name=\"{n}\" displayName=\"{n}\" ref=\"{range}\"{head} totalsRowShown=\"0\">{filter}<tableColumns count=\"{count}\">{columns}</tableColumns><tableStyleInfo name=\"TableStyleMedium2\" showFirstColumn=\"0\" showLastColumn=\"0\" showRowStripes=\"1\" showColumnStripes=\"0\"/></table>",
        n = escaped(name),
        range = area_range(&area),
        head = if header { "" } else { " headerRowCount=\"0\"" },
        filter = if header { format!("<autoFilter ref=\"{}\"/>", area_range(&area)) } else { String::new() },
        count = names.len(),
    );
    match same {
        // The table of that name, given anew where it stands: its part takes the new range.
        Some((part, ..)) if part_sheet(&tables, &part) == sheet_part => p.set(&part, xml.into_bytes()),
        Some((_, _, other, ..)) => return Err(crate::said::said("table_exists", &[&other], format!("there is an Excel table {other:?} on another sheet"))),
        None => {
            let mut k = 1;
            while p.contains(&format!("/xl/tables/table{k}.xml")) {
                k += 1;
            }
            let part = format!("/xl/tables/table{k}.xml");
            p.set(&part, xml.into_bytes());
            let mut ct = p.content_types().map_err(|e| e.to_string())?;
            ct.set_override(&part, TABLE_TYPE);
            p.set_content_types(&ct);
            let rid = rels.add(TABLE_REL, &format!("../tables/table{k}.xml"), xl_opc::TargetMode::Internal);
            p.set_relationships(&sheet_part, &rels);
            // Its place in the sheet: among the sheet's table parts (at the end, before
            // what extends the sheet).
            let sheet_xml = xl_opc::decode_xml(&p.read(&sheet_part).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
            let ns = if sheet_xml.contains(&format!("xmlns:r=\"{R_NS}\"")) { String::new() } else { format!(" xmlns:r=\"{R_NS}\"") };
            let one = format!("<tablePart{ns} r:id=\"{rid}\"/>");
            let sheet_xml = if let Some(at) = sheet_xml.find("</tableParts>") {
                let start = sheet_xml.find("<tableParts").unwrap_or(at);
                let count = sheet_xml[start..at].matches("<tablePart ").count() + 1;
                let head_end = start + sheet_xml[start..].find('>').unwrap_or(0) + 1;
                format!("{}<tableParts count=\"{count}\">{}{one}{}", &sheet_xml[..start], &sheet_xml[head_end..at], &sheet_xml[at..])
            } else if let Some(empty) = sheet_xml.find("<tableParts count=\"0\"/>") {
                format!("{}<tableParts count=\"1\">{one}</tableParts>{}", &sheet_xml[..empty], &sheet_xml[empty + "<tableParts count=\"0\"/>".len()..])
            } else {
                let at = sheet_xml.find("<extLst").or_else(|| sheet_xml.rfind("</worksheet>")).ok_or("a sheet without its end")?;
                format!("{}<tableParts count=\"1\">{one}</tableParts>{}", &sheet_xml[..at], &sheet_xml[at..])
            };
            p.set(&sheet_part, sheet_xml.into_bytes());
        }
    }
    p.to_bytes().map_err(|e| e.to_string())
}

fn part_sheet(tables: &[(String, u32, String, String, String)], part: &str) -> String {
    tables.iter().find(|t| t.0 == part).map(|t| t.4.clone()).unwrap_or_default()
}

fn area_range(a: &crate::frame::Area) -> String {
    format!("{}{}:{}{}", xl_formula::col_name(a.first_col + 1), a.first_row + 1, xl_formula::col_name(a.last_col + 1), a.last_row + 1)
}

/// Makes the range `range` of `sheet` an Excel table named `name` (with its first row as
/// its header, or without one), in the workbook of the store `dir`, and the store's
/// regions anew from it. A table of that name is given the range anew. The store's data
/// are to be in its workbook (run it before). What it gives: the regions with their rows.
pub fn define_table(b: &dyn Backend, dir: &Path, sheet: &str, range: &str, header: bool, name: &str) -> Result<Vec<(String, usize)>, String> {
    let name = name.trim();
    if !table_name_ok(name) {
        return Err(crate::said::said("table_name", &[name], format!("{name:?} cannot be the name of a table: letters, digits and _, beginning with a letter or _, not a cell's address")));
    }
    // (The data changed since go into the workbook first: the table is made of them.)
    if store::pending(dir) {
        store::run(b, dir)?;
    }
    let (wb, bytes) = store::read_workbook(dir)?;
    let range = range.trim().replace('$', "").to_uppercase();
    let out = with_table(&bytes, &wb, sheet, &range, header, name)?;
    let wb = xl_cells::read_bytes(out.clone()).map_err(|e| e.to_string())?;
    // The regions known stay what they are, but for the one of that name (which is the
    // table now) and those the table covers (found anew around it).
    let model = store::read_model(dir)?;
    let area = area_of(&wb, sheet, &range).ok_or("the range is gone")?;
    let known: Vec<crate::regions::Known> = store::known_regions(&model, &wb)
        .into_iter()
        .filter(|k| !k.name.eq_ignore_ascii_case(name) && !(k.area.sheet == area.sheet && k.area.first_row <= area.last_row && area.first_row <= k.area.last_row && k.area.first_col <= area.last_col && area.first_col <= k.area.last_col))
        .collect();
    let found = regions_like(&wb, &known);
    if !found.iter().any(|r| r.name == name && r.kind == RegionKind::Table) {
        return Err(format!("the table {name:?} was not found in the workbook again"));
    }
    // Regions there are no more: their files go (analyses stay, they are worked out anew).
    for r in model["regions"].as_array().into_iter().flatten() {
        let Some(gone) = r["name"].as_str().filter(|n| !found.iter().any(|f| f.name == *n)) else { continue };
        let _ = std::fs::remove_file(dir.join(store::file_name(gone)));
    }
    store::save_found(b, dir, &wb, &out, &found)?;
    // Calculated as Excel does, the analyses after it.
    let report = store::run(b, dir)?;
    crate::tables::rederive(b, dir)?;
    store::write_outside(b, dir);
    Ok(report.regions)
}

/// What a store says of a table to give it anew (the sheet and range it has), for the
/// dialog »Tabelle erstellen«.
pub fn where_is(model: &J, name: &str) -> Option<(String, String)> {
    let r = model["regions"].as_array()?.iter().find(|r| r["name"].as_str().is_some_and(|n| n.eq_ignore_ascii_case(name)))?;
    Some((r["sheet"].as_str()?.to_string(), r["ref"].as_str()?.to_string()))
}
