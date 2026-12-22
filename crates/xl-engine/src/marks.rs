//! How the cells of a table are marked by rules (Excel's »Bedingte Formatierung«), kept
//! in the note: `rules` of a column, `row_rules` of the table.
//!
//! ```json
//! "rules": [{"kind": "bar", "fill": "#9ecae1"},
//!           {"kind": "scale", "colors": ["#f8696b", "#ffeb84", "#63be7b"]},
//!           {"kind": "when", "when": "=betrag>1000", "fill": "#fff2cc", "color": "#9c0006", "bold": true},
//!           {"kind": "top", "n": 3, "bottom": false, "fill": "#c6efce"},
//!           {"kind": "duplicate", "fill": "#ffc7ce"}]
//! "row_rules": [{"when": "=region=\"Summe\"", "bold": true, "fill": "#eeeeee"}]
//! ```
//!
//! - `bar`: a bar as long as the value's place between the least and the greatest of the
//!   column.
//! - `scale`: a fill between two or three colours by that place (three: the middle at the
//!   middle of the range).
//! - `when`: a formula of the row; where it is TRUE, the cell gets `fill`, `color`, `bold`.
//! - `top`: the `n` greatest values (`bottom`: the least).
//! - `duplicate`: the values that stand more than once.
//! - `row_rules`: a formula of the row; where it is TRUE, every cell of the row.
//!
//! What a later rule sets wins over an earlier one; the rules of the row come first.
//! Only the rows shown are marked; what a rule needs of all rows (least, greatest, the
//! greatest n, counts) is worked out over the column once.

use crate::data::{Data, Frame};
use serde_json::{json, Map, Value as J};
use std::collections::HashMap;

/// Whether rules are written as they must be (before they are kept).
pub fn valid(rules: &J) -> Result<(), String> {
    if rules.is_null() {
        return Ok(());
    }
    let list = rules.as_array().ok_or("rules are a list: [{\"kind\": \"bar\"}, …]")?;
    for r in list {
        let colour = |k: &str| r[k].as_str().is_none_or(|c| c.len() == 7 && c.starts_with('#') && c[1..].bytes().all(|b| b.is_ascii_hexdigit()));
        if !(colour("fill") && colour("color")) {
            return Err(format!("a colour is written #rrggbb: {r}"));
        }
        match r["kind"].as_str() {
            Some("bar" | "duplicate") => {}
            Some("scale") if r["colors"].as_array().is_some_and(|c| (2..=3).contains(&c.len())) => {}
            Some("scale") => return Err("a colour scale has two or three colours".into()),
            Some("when") if r["when"].as_str().is_some_and(|w| !w.trim().is_empty()) => {}
            Some("when") => return Err("a rule `when` has a formula of the row".into()),
            Some("top") if r["n"].as_u64().is_some_and(|n| n > 0) => {}
            Some("top") => return Err("a rule `top` says how many: n".into()),
            other => return Err(format!("{} is no kind of rule; there are bar, scale, when, top, duplicate", other.map_or("nothing".to_string(), |o| format!("{o:?}")))),
        }
    }
    Ok(())
}

/// Whether the rules of rows are written as they must be.
pub fn valid_rows(rules: &J) -> Result<(), String> {
    if rules.is_null() {
        return Ok(());
    }
    for r in rules.as_array().ok_or("rules of rows are a list: [{\"when\": \"=…\", \"bold\": true}]")? {
        if !r["when"].as_str().is_some_and(|w| !w.trim().is_empty()) {
            return Err("a rule of rows has a formula of the row: when".into());
        }
    }
    valid(&J::Array(rules.as_array().into_iter().flatten().map(|r| { let mut r = r.clone(); r["kind"] = json!("when"); r }).collect()))
}

fn rgb(hex: &str) -> Option<(f64, f64, f64)> {
    let v = u32::from_str_radix(hex.trim_start_matches('#'), 16).ok()?;
    Some((f64::from((v >> 16) & 255), f64::from((v >> 8) & 255), f64::from(v & 255)))
}

/// The colour at `t` (0 to 1) between colours spread evenly.
fn between(colors: &[&str], t: f64) -> Option<String> {
    let points: Vec<(f64, f64, f64)> = colors.iter().map(|c| rgb(c)).collect::<Option<_>>()?;
    let n = points.len().checked_sub(1)?;
    let at = t.clamp(0.0, 1.0) * n as f64;
    let k = (at.floor() as usize).min(n.saturating_sub(1));
    let (a, b) = (points.get(k)?, points.get(k + 1).or(points.get(k))?);
    let f = at - k as f64;
    let mix = |x: f64, y: f64| (x + (y - x) * f).round().clamp(0.0, 255.0) as u32;
    Some(format!("#{:02x}{:02x}{:02x}", mix(a.0, b.0), mix(a.1, b.1), mix(a.2, b.2)))
}

fn truths(data: &Data) -> Vec<bool> {
    match data {
        Data::Bool(v) => v.iter().map(|x| x.unwrap_or(false)).collect(),
        other => other.numbers().iter().map(|x| x.is_some_and(|x| x != 0.0)).collect(),
    }
}

fn paint(mark: &mut Map<String, J>, rule: &J) {
    for key in ["fill", "color", "bold"] {
        if !rule[key].is_null() {
            mark.insert(key.to_string(), rule[key].clone());
        }
    }
}

/// The marks of the cells of the rows `page` of a table (`frame`, its `note`):
/// `{"<row>": {"<column>": {"fill", "color", "bold", "bar"}}}`. `when` gives the values
/// of a formula over all rows of the table.
pub fn marks(frame: &Frame, note: &J, page: &[usize], when: &dyn Fn(&str) -> Result<Data, String>) -> Result<J, String> {
    let mut out: HashMap<(usize, String), Map<String, J>> = HashMap::new();
    let names: Vec<String> = frame.columns.iter().map(|c| c.name.clone()).collect();
    fn cell<'a>(out: &'a mut HashMap<(usize, String), Map<String, J>>, row: usize, column: &str) -> &'a mut Map<String, J> {
        out.entry((row, column.to_string())).or_default()
    }
    for rule in note["row_rules"].as_array().into_iter().flatten() {
        let Some(formula) = rule["when"].as_str() else { continue };
        let held = truths(&when(formula)?);
        for &k in page.iter().filter(|&&k| held.get(k) == Some(&true)) {
            for n in &names {
                paint(cell(&mut out, k, n), rule);
            }
        }
    }
    for entry in note["columns"].as_array().into_iter().flatten() {
        let (Some(name), Some(rules)) = (entry["name"].as_str(), entry["rules"].as_array()) else { continue };
        let Some(column) = frame.column(name) else { continue };
        let numbers = column.data.numbers();
        let present: Vec<f64> = numbers.iter().flatten().copied().filter(|x| x.is_finite()).collect();
        let (least, most) = present.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(a, b), &x| (a.min(x), b.max(x)));
        let place = |x: f64| if most > least { (x - least) / (most - least) } else { 1.0 };
        for rule in rules {
            match rule["kind"].as_str() {
                Some("bar") => {
                    for &k in page {
                        if let Some(x) = numbers.get(k).copied().flatten().filter(|x| x.is_finite()) {
                            let m = cell(&mut out, k, name);
                            m.insert("bar".into(), json!((place(x) * 1000.0).round() / 1000.0));
                            if let Some(f) = rule["fill"].as_str() {
                                m.insert("fill".into(), json!(f));
                            }
                        }
                    }
                }
                Some("scale") => {
                    let colors: Vec<&str> = rule["colors"].as_array().into_iter().flatten().filter_map(J::as_str).collect();
                    for &k in page {
                        if let Some(c) = numbers.get(k).copied().flatten().filter(|x| x.is_finite()).and_then(|x| between(&colors, place(x))) {
                            cell(&mut out, k, name).insert("fill".into(), json!(c));
                        }
                    }
                }
                Some("when") => {
                    let Some(formula) = rule["when"].as_str() else { continue };
                    let held = truths(&when(formula)?);
                    for &k in page.iter().filter(|&&k| held.get(k) == Some(&true)) {
                        paint(cell(&mut out, k, name), rule);
                    }
                }
                Some("top") => {
                    let n = rule["n"].as_u64().unwrap_or(10) as usize;
                    let mut sorted = present.clone();
                    sorted.sort_by(|a, b| b.partial_cmp(a).unwrap_or(std::cmp::Ordering::Equal));
                    if rule["bottom"] == true {
                        sorted.reverse();
                    }
                    let Some(&edge) = sorted.get(n.min(sorted.len()).saturating_sub(1)) else { continue };
                    for &k in page {
                        if let Some(x) = numbers.get(k).copied().flatten() {
                            if (rule["bottom"] != true && x >= edge) || (rule["bottom"] == true && x <= edge) {
                                paint(cell(&mut out, k, name), rule);
                            }
                        }
                    }
                }
                Some("duplicate") => {
                    let mut seen: HashMap<String, usize> = HashMap::new();
                    for k in 0..frame.height {
                        if let Some(t) = column.data.text(k) {
                            *seen.entry(t).or_default() += 1;
                        }
                    }
                    for &k in page {
                        if column.data.text(k).is_some_and(|t| seen.get(&t).is_some_and(|n| *n > 1)) {
                            paint(cell(&mut out, k, name), rule);
                        }
                    }
                }
                _ => {}
            }
        }
    }
    let mut all = Map::new();
    for ((row, column), mark) in out {
        if mark.is_empty() {
            continue;
        }
        if let J::Object(row) = all.entry(row.to_string()).or_insert_with(|| J::Object(Map::new())) {
            row.insert(column, J::Object(mark));
        }
    }
    Ok(J::Object(all))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::data::Column;

    #[test]
    fn rules_mark_the_rows_shown() {
        let frame = Frame::of(vec![
            Column::new("region", Data::String(vec![Some("Nord".into()), Some("Süd".into()), Some("Nord".into())])),
            Column::new("betrag", Data::Int64(vec![Some(0), Some(50), Some(100)])),
        ])
        .unwrap();
        let note = json!({"columns": [
            {"name": "region", "rules": [{"kind": "duplicate", "fill": "#ffc7ce"}]},
            {"name": "betrag", "rules": [{"kind": "bar"}, {"kind": "scale", "colors": ["#000000", "#ffffff"]}, {"kind": "top", "n": 1, "bold": true}]}],
            "row_rules": [{"when": "=betrag>60", "color": "#9c0006"}]});
        let when = |_: &str| Ok(Data::Bool(vec![Some(false), Some(false), Some(true)]));
        let m = marks(&frame, &note, &[0, 1, 2], &when).unwrap();
        assert_eq!(m["0"]["region"]["fill"], "#ffc7ce");
        assert!(m["1"].get("region").is_none());
        assert_eq!(m["1"]["betrag"], json!({"bar": 0.5, "fill": "#808080"}));
        assert_eq!(m["2"]["betrag"]["bold"], true);
        assert_eq!(m["2"]["region"]["color"], "#9c0006");
        // Only the rows asked for.
        assert!(marks(&frame, &note, &[1], &when).unwrap().get("0").is_none());
    }

    #[test]
    fn rules_are_written_as_they_must_be() {
        assert!(valid(&json!([{"kind": "bar"}, {"kind": "when", "when": "=a>1", "fill": "#ffeeee"}])).is_ok());
        assert!(valid(&json!([{"kind": "scale", "colors": ["#000000"]}])).is_err());
        assert!(valid(&json!([{"kind": "when", "when": "=a", "fill": "red"}])).unwrap_err().contains("#rrggbb"));
        assert!(valid(&json!([{"kind": "glow"}])).unwrap_err().contains("bar, scale"));
    }
}
