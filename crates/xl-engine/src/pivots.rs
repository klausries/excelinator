//! The pivot tables of a workbook, as the parts of its file say them (build plan, stage
//! 27): where each stands, what it is made from, its row and column fields and its values.
//! One made from a table of the store, with rows and values only, is offered as an
//! analysis of that table (a table made from another, [`crate::tables::derive`]); one
//! that is not stays in the workbook, and `why` says what keeps it there.
use serde_json::{json, Value as J};

const PIVOT_TABLE: &str = "/relationships/pivotTable";
const PIVOT_CACHE: &str = "/relationships/pivotCacheDefinition";
const SHEET: &str = "/relationships/worksheet";

/// The start tags of the elements named `tag` in `xml`, each as the text inside `<…>`.
fn heads<'a>(xml: &'a str, tag: &str) -> Vec<&'a str> {
    let open = format!("<{tag}");
    let mut out = Vec::new();
    let mut at = 0;
    while let Some(k) = xml[at..].find(&open) {
        let start = at + k;
        let after = start + open.len();
        at = after;
        // `<field` is not `<fields`: the name ends where a space, `>` or `/` comes.
        if !matches!(xml.as_bytes().get(after), Some(b' ' | b'>' | b'/' | b'\n' | b'\r' | b'\t')) {
            continue;
        }
        let Some(end) = xml[start..].find('>') else { break };
        out.push(&xml[start + 1..start + end]);
    }
    out
}

/// The value of the attribute `name` in a start tag (as [`heads`] gives it).
fn attr(head: &str, name: &str) -> Option<String> {
    let key = format!(" {name}=\"");
    let at = head.find(&key)? + key.len();
    let value = &head[at..at + head[at..].find('"')?];
    Some(value.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'"))
}

/// What lies between `<tag …>` and `</tag>` (empty if the element is not there or closes itself).
fn inside<'a>(xml: &'a str, tag: &str) -> &'a str {
    let Some(head) = heads(xml, tag).first().copied() else { return "" };
    if head.ends_with('/') {
        return "";
    }
    let start = xml.find(head).map(|k| k + head.len() + 1).unwrap_or(0);
    let end = xml[start..].find(&format!("</{tag}>")).map_or(xml.len(), |k| start + k);
    &xml[start..end]
}

fn text(p: &xl_opc::Package, name: &str) -> Option<String> {
    xl_opc::decode_xml(&p.read(name).ok()?).ok()
}

/// The pivot tables of the workbook in `bytes`, each as
/// `{"name", "sheet", "at", "source": {"table"} or {"sheet", "ref"}, "rows", "columns",
/// "values": [{"name", "column", "how"}], "why"}`; `why` (missing when there is nothing)
/// says what keeps it from being an analysis: `columns` (column fields), `calculated`
/// (calculated fields or items), `filtered` (items hidden or a filter set), `grouped`
/// (dates or numbers grouped), `shown_as` (values shown as shares or differences),
/// `function <f>` (values summed up with another function), `source` (made from another
/// file or a query).
pub fn read(bytes: &[u8]) -> Vec<J> {
    let Ok(p) = xl_opc::Package::open(bytes.to_vec()) else { return Vec::new() };
    // Where each pivot table stands: the sheet whose part refers to it.
    let mut stands: Vec<(String, String)> = Vec::new();
    let book = "/xl/workbook.xml";
    if let (Some(xml), Ok(rels)) = (text(&p, book), p.relationships(book)) {
        for head in heads(&xml, "sheet") {
            let (Some(name), Some(id)) = (attr(head, "name"), attr(head, "r:id")) else { continue };
            let Some(rel) = rels.by_id(&id).filter(|r| r.rel_type.ends_with(SHEET)) else { continue };
            let Some(part) = xl_opc::resolve_target(book, &rel.target) else { continue };
            let Ok(own) = p.relationships(&part) else { continue };
            for r in own.items.iter().filter(|r| r.rel_type.ends_with(PIVOT_TABLE)) {
                if let Some(t) = xl_opc::resolve_target(&part, &r.target) {
                    stands.push((t.trim_start_matches('/').to_lowercase(), name.clone()));
                }
            }
        }
    }
    let mut parts: Vec<String> = p.part_names().filter(|n| n.trim_start_matches('/').to_lowercase().starts_with("xl/pivottables/pivottable") && n.ends_with(".xml")).map(|n| format!("/{}", n.trim_start_matches('/'))).collect();
    parts.sort_by_key(|n| (n.len(), n.clone()));
    let mut out = Vec::new();
    for part in parts {
        let Some(xml) = text(&p, &part) else { continue };
        let Some(root) = heads(&xml, "pivotTableDefinition").first().copied() else { continue };
        let cache = p.relationships(&part).ok().and_then(|r| r.items.iter().find(|r| r.rel_type.ends_with(PIVOT_CACHE)).and_then(|r| xl_opc::resolve_target(&part, &r.target)));
        let Some(cache) = cache.and_then(|c| text(&p, &c)) else { continue };
        let mut why: Option<String> = None;
        let mut because = |w: &str| {
            why.get_or_insert_with(|| w.to_string());
        };
        // The fields of the cache: their names; a formula makes one calculated, a group grouped.
        let fields: Vec<String> = heads(inside(&cache, "cacheFields"), "cacheField").iter().map(|h| attr(h, "name").unwrap_or_default()).collect();
        if heads(inside(&cache, "cacheFields"), "cacheField").iter().any(|h| attr(h, "formula").is_some()) {
            because("calculated");
        }
        if cache.contains("<fieldGroup") {
            because("grouped");
        }
        let source = match heads(&cache, "worksheetSource").first() {
            Some(h) if attr(h, "r:id").is_some() => {
                because("source");
                J::Null
            }
            Some(h) => match (attr(h, "name"), attr(h, "sheet"), attr(h, "ref")) {
                (Some(name), _, _) => json!({ "table": name }),
                (None, Some(sheet), Some(r)) => json!({ "sheet": sheet, "ref": r }),
                _ => J::Null,
            },
            None => J::Null,
        };
        if source.is_null() {
            because("source");
        }
        let field = |h: &str| attr(h, "x").or_else(|| attr(h, "fld")).and_then(|x| x.parse::<i64>().ok()).filter(|x| *x >= 0).and_then(|x| fields.get(x as usize).cloned());
        let rows: Vec<String> = heads(inside(&xml, "rowFields"), "field").iter().filter_map(|h| field(h)).collect();
        let columns: Vec<String> = heads(inside(&xml, "colFields"), "field").iter().filter_map(|h| field(h)).collect();
        if !columns.is_empty() {
            because("columns");
        }
        if xml.contains("<calculatedItems") || inside(&xml, "pivotFields").contains("t=\"formula\"") {
            because("calculated");
        }
        // Items hidden in a field, or a filter field with one item picked.
        if inside(&xml, "pivotFields").contains(" h=\"1\"") || heads(inside(&xml, "pageFields"), "pageField").iter().any(|h| attr(h, "item").is_some()) || xml.contains("<filters") {
            because("filtered");
        }
        let mut values = Vec::new();
        for h in heads(inside(&xml, "dataFields"), "dataField") {
            let column = field(h).unwrap_or_default();
            let function = attr(h, "subtotal").unwrap_or_else(|| "sum".into());
            let how = match function.as_str() {
                "sum" => "sum",
                "count" => "count",
                "average" => "mean",
                "max" => "max",
                "min" => "min",
                other => {
                    because(&format!("function {other}"));
                    other
                }
            };
            if attr(h, "showDataAs").is_some_and(|s| s != "normal") {
                because("shown_as");
            }
            values.push(json!({ "name": attr(h, "name").unwrap_or_else(|| format!("{how} {column}")), "column": column, "how": how }));
        }
        let name = attr(root, "name").unwrap_or_default();
        let at = heads(&xml, "location").first().and_then(|h| attr(h, "ref")).unwrap_or_default();
        let sheet = stands.iter().find(|(t, _)| *t == part.trim_start_matches('/').to_lowercase()).map(|(_, s)| s.clone());
        let mut one = json!({ "name": name, "sheet": sheet, "at": at, "source": source, "rows": rows, "columns": columns, "values": values });
        if let Some(w) = why {
            one["why"] = json!(w);
        }
        out.push(one);
    }
    out
}

/// The pivot tables of [`read`] with the table of the store each is made from (`table`,
/// matched by the name of the Excel table or by sheet and range) and, for one that can be
/// an analysis of it, the `spec` of that analysis (rows in `group`, sorted as the pivot
/// table shows them, and its values); without such a table `why` is `no_table`.
/// `regions`: the regions of the store as (name, sheet, range).
pub fn offered(pivots: Vec<J>, regions: &[(String, String, String)], tables: &[(String, String, String)]) -> Vec<J> {
    let same = |a: &str, b: &str| a.eq_ignore_ascii_case(b);
    pivots
        .into_iter()
        .map(|mut p| {
            let s = &p["source"];
            // The sheet and range it is made from: an Excel table's, or the one written there.
            let place = match (s["table"].as_str(), s["sheet"].as_str(), s["ref"].as_str()) {
                (Some(t), _, _) => tables.iter().find(|(n, _, _)| same(n, t)).map(|(_, sh, r)| (sh.clone(), r.clone())),
                (None, Some(sh), Some(r)) => Some((sh.to_string(), r.replace('$', ""))),
                _ => None,
            };
            let by_name = s["table"].as_str().and_then(|t| regions.iter().find(|(n, _, _)| same(n, t)));
            let by_place = place.as_ref().and_then(|(sh, r)| regions.iter().find(|(_, s2, r2)| same(s2, sh) && same(r2, r)));
            match by_name.or(by_place) {
                Some((table, _, _)) => {
                    p["table"] = json!(table);
                    if p["why"].is_null() {
                        p["as"] = json!(table_name(p["name"].as_str().unwrap_or_default()));
                        let rows = p["rows"].clone();
                        let sort: Vec<J> = rows.as_array().into_iter().flatten().map(|c| json!({ "column": c, "desc": false })).collect();
                        p["spec"] = json!({ "source": table, "group": rows, "values": p["values"], "sort": sort });
                    }
                }
                None if p["why"].is_null() => p["why"] = json!("no_table"),
                None => {}
            }
            p.as_object_mut().map(|o| o.remove("why").filter(|w| !w.is_null()).map(|w| o.insert("why".into(), w)));
            p
        })
        .collect()
}

/// A name a table can have for the name of a pivot table: what is not a letter, a digit
/// or `_` becomes `_` (`Umsatz je Region` → `Umsatz_je_Region`), not a digit first.
pub fn table_name(name: &str) -> String {
    let mut out = String::new();
    for ch in name.chars() {
        let ch = if ch.is_alphanumeric() || ch == '_' { ch } else { '_' };
        if !(ch == '_' && out.ends_with('_')) {
            out.push(ch);
        }
    }
    let out = out.trim_matches('_').to_string();
    match out.chars().next() {
        None => "Pivot".into(),
        Some(c) if c.is_ascii_digit() => format!("_{out}"),
        _ => out,
    }
}

/// The Excel tables of a workbook as (name, sheet, range).
pub fn excel_tables(wb: &xl_cells::Workbook) -> Vec<(String, String, String)> {
    let mut out = Vec::new();
    for sheet in &wb.sheets {
        for xml in &sheet.tables {
            let Some(head) = heads(xml, "table").first().copied() else { continue };
            if let (Some(name), Some(r)) = (attr(head, "displayName").or_else(|| attr(head, "name")), attr(head, "ref")) {
                out.push((name, sheet.name.clone(), r));
            }
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn heads_tell_a_tag_from_a_longer_one() {
        let xml = r#"<rowFields count="1"><field x="0"/></rowFields><fields a="1"/>"#;
        assert_eq!(heads(xml, "field"), vec![r#"field x="0"/"#]);
        assert_eq!(inside(xml, "rowFields"), r#"<field x="0"/>"#);
        assert_eq!(attr(heads(xml, "rowFields")[0], "count").as_deref(), Some("1"));
        assert_eq!((table_name("Umsatz je Region"), table_name("2024 (Plan)"), table_name("--")), ("Umsatz_je_Region".into(), "_2024_Plan".into(), "Pivot".into()));
    }
}
