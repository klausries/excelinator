//! A table made from others (an analysis, a PivotTable) as formulas of Excel: in the file
//! for someone who has only Excel, its values follow the data of its source there too.
//!
//! The rows stay what the store made (the values of the groups, in their order); each
//! value of a group is a formula over the source's columns with the group's values as
//! conditions, as one would write it in Excel:
//!
//! - a sum, mean, minimum, maximum of a column: `SUMIFS(T[betrag],T[region],[@region])`,
//!   `AVERAGEIFS`, `MINIFS`, `MAXIFS`; the rows of a group: `COUNTIFS(T[region],[@region])`;
//! - a measure of a column the same; of a calculation of the row:
//!   `SUMPRODUCT((T[region]=[@region])*(T[menge]*T[preis]))` (an average divided by the
//!   rows of the group in which every column it names has a value);
//! - without groups the functions of the whole columns (`SUM(T[betrag])`, `ROWS(T)`).
//!
//! A condition of Excel reads some texts as more than a value (`A*`, `>5`), and takes `Nord`
//! and `nord` for one: a table with such groups keeps its values ([`plain_groups`]).
//!
//! A table made otherwise (with a join, a filter, columns added, a group by month …)
//! keeps its values; so does a value of no such formula (median, first, an expression of
//! Polars). New groups that come with new data are not rows in the file: the rows are
//! those of the store when it was written.

use crate::measures::{self, Shape};
use serde_json::Value as J;

/// A column of the own row (`[@region]`, `[@[mit Leerzeichen]]`).
fn own(c: &str) -> String {
    if c.chars().all(|x| x.is_alphanumeric() || x == '_') { format!("[@{c}]") } else { format!("[@[{c}]]") }
}

/// Whether each group (the values of the columns `by` in the rows of the analysis) is found
/// by a condition of Excel as it was gathered here; Err: the first that is not, and why.
pub fn plain_groups(by: &[&crate::data::Data]) -> Result<(), String> {
    use crate::data::Data;
    for data in by {
        let mut seen = std::collections::HashMap::new();
        for k in 0..data.len() {
            let Some(t) = data.text(k).filter(|t| !t.is_empty()) else { return Err("a group without a value, which a condition of Excel does not find".into()) };
            if !matches!(data, Data::String(_)) {
                continue;
            }
            if t.starts_with(['<', '>', '=']) || t.contains(['*', '?', '~']) {
                return Err(format!("the group {t:?} would be a pattern or a comparison in a condition of Excel"));
            }
            // (`01` and `1` are one number to a condition.)
            let as_excel = t.trim().parse::<f64>().map_or_else(|_| t.to_lowercase(), |n| n.to_string());
            if let Some(other) = seen.insert(as_excel, t.clone()).filter(|o| *o != t) {
                return Err(format!("the groups {other:?} and {t:?} are one to a condition of Excel"));
            }
        }
    }
    Ok(())
}

/// Each value of a group: its column, and its formula or why it stays a value.
pub type Formulas = Vec<(String, Result<String, String>)>;

/// The formulas of the values of the analysis made by `steps` from the table `table`
/// (as the file names it, with `note` its note): (column, formula or why it stays a value).
/// Err: why the whole table stays values.
pub fn formulas(steps: &[J], note: &J, table: &str) -> Result<Formulas, String> {
    let mut rest = steps.iter();
    if rest.next().map(|s| &s["op"]) != Some(&J::from("source")) {
        return Err("it does not start from a table".into());
    }
    let group = rest.next().filter(|s| s["op"] == "group").ok_or("made in other steps than a PivotTable of its source")?;
    if let Some(s) = rest.find(|s| !matches!(s["op"].as_str(), Some("sort" | "head"))) {
        return Err(format!("a step {} after its groups", s["op"]));
    }
    if group["every"].as_object().is_some_and(|e| !e.is_empty()) {
        return Err("grouped by month or year".into());
    }
    let columns: Vec<String> = note["columns"].as_array().into_iter().flatten().filter_map(|c| c["name"].as_str().map(str::to_string)).collect();
    let column = |c: &str| -> Result<String, String> {
        let name = columns.iter().find(|x| x.eq_ignore_ascii_case(c)).ok_or_else(|| format!("{c} is no column of {table}"))?;
        if name.contains(['[', ']', '#', '\'']) {
            return Err(format!("the column {name:?} has a sign Excel's references do not take"));
        }
        Ok(format!("{table}[{name}]"))
    };
    let by: Vec<String> = group["by"].as_array().into_iter().flatten().filter_map(J::as_str).map(str::to_string).collect();
    let mut conditions = Vec::new();
    let mut mask = Vec::new();
    for k in &by {
        let c = column(k)?;
        conditions.push(format!("{c},{}", own(k)));
        mask.push(format!("({c}={})", own(k)));
    }
    let (conditions, mask) = (conditions.join(","), mask.join("*"));
    let grouped = !by.is_empty();
    // A function of a column, with the conditions of the group.
    let of_column = |how: &str, c: &str| -> Result<String, String> {
        let c = column(c)?;
        Ok(match (how, grouped) {
            ("sum", true) => format!("SUMIFS({c},{conditions})"),
            ("mean", true) => format!("AVERAGEIFS({c},{conditions})"),
            ("min", true) => format!("MINIFS({c},{conditions})"),
            ("max", true) => format!("MAXIFS({c},{conditions})"),
            ("count", true) => format!("COUNTIFS({conditions},{c},\"<>\")"),
            ("sum", false) => format!("SUM({c})"),
            ("mean", false) => format!("AVERAGE({c})"),
            ("min", false) => format!("MIN({c})"),
            ("max", false) => format!("MAX({c})"),
            ("count", false) => format!("COUNTA({c})"),
            (how, _) => return Err(format!("{how} has no formula in Excel here")),
        })
    };
    let rows = if grouped { format!("COUNTIFS({conditions})") } else { format!("ROWS({table})") };
    let mut out = Vec::new();
    for v in group["values"].as_array().into_iter().flatten() {
        let name = v["name"].as_str().or(v["measure"].as_str()).or(v["column"].as_str()).unwrap_or_default().to_string();
        let formula = if let Some(m) = v["measure"].as_str() {
            let found = note["measures"].as_array().into_iter().flatten().find(|x| x["name"] == m).ok_or_else(|| format!("{table} has no measure {m:?}"));
            found.and_then(|x| measures::shape(x["formula"].as_str().unwrap_or(""), &|c: &str| column(c))).and_then(|shape| match shape {
                Shape::Column(how, c) => of_column(how, &c),
                Shape::Calculation("sum", body, _) => Ok(if grouped { format!("SUMPRODUCT({mask}*({body}))") } else { format!("SUMPRODUCT({body})") }),
                Shape::Calculation("mean", body, held) => Ok(if grouped { format!("SUMPRODUCT({mask}*({body}))/SUMPRODUCT({mask}*{held})") } else { format!("SUMPRODUCT({body})/SUMPRODUCT({held})") }),
                Shape::Calculation(how, ..) => Err(format!("{how} of a calculation has no formula in Excel")),
            })
        } else if v["expr"].is_string() {
            Err("an expression of Polars".to_string())
        } else {
            match (v["how"].as_str().unwrap_or("sum"), v["column"].as_str()) {
                ("count", None) => Ok(rows.clone()),
                ("count", Some(_)) if grouped => Ok(rows.clone()),
                (how, Some(c)) => of_column(how, c),
                (how, None) => Err(format!("{how} without a column")),
            }
        };
        out.push((name, formula));
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn a_pivot_table_as_formulas() {
        let note = json!({"columns": [{"name": "region"}, {"name": "menge"}, {"name": "preis"}], "measures": [{"name": "Umsatz", "formula": "=SUMME(menge*preis)"}, {"name": "Teuerster", "formula": "=MAX(preis)"}]});
        let steps = vec![
            json!({"op": "source", "table": "T"}),
            json!({"op": "group", "by": ["region"], "values": [{"name": "n", "how": "count"}, {"name": "summe", "column": "menge", "how": "sum"}, {"measure": "Umsatz"}, {"measure": "Teuerster"}, {"name": "mitte", "column": "menge", "how": "median"}]}),
            json!({"op": "sort", "by": [{"column": "Umsatz", "desc": true}]}),
        ];
        let got = formulas(&steps, &note, "T").unwrap();
        assert_eq!(got[0], ("n".into(), Ok("COUNTIFS(T[region],[@region])".into())));
        assert_eq!(got[1], ("summe".into(), Ok("SUMIFS(T[menge],T[region],[@region])".into())));
        assert_eq!(got[2], ("Umsatz".into(), Ok("SUMPRODUCT((T[region]=[@region])*(T[menge]*T[preis]))".into())));
        assert_eq!(got[3], ("Teuerster".into(), Ok("MAXIFS(T[preis],T[region],[@region])".into())));
        assert!(got[4].1.is_err());
        let all = formulas(&[steps[0].clone(), json!({"op": "group", "by": [], "values": [{"measure": "Umsatz"}]})], &note, "T").unwrap();
        assert_eq!(all[0].1, Ok("SUMPRODUCT(T[menge]*T[preis])".into()));
        assert!(formulas(&[steps[0].clone(), json!({"op": "filter", "when": "pl.col(\"menge\") > 1"}), steps[1].clone()], &note, "T").is_err());
    }
}
