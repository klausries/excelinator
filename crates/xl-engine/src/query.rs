//! How a table is made from others, as a list of steps (Power Query's »Angewendete
//! Schritte«): `{"steps": [...], "chart": …}` in the note's `derived`.
//!
//! ```json
//! {"op": "source",  "table": "Bestellungen"}
//! {"op": "join",    "table": "Kunden", "on": [["kunde_id", "id"]], "how": "left" | "inner"}
//! {"op": "filter",  "when": "pl.col(\"menge\") > 2"}
//! {"op": "add",     "name": "netto", "expr": "pl.col(\"betrag\") / 1.19"}
//! {"op": "select",  "columns": ["a", "b"]}
//! {"op": "drop",    "columns": ["c"]}
//! {"op": "rename",  "columns": {"alt": "neu"}}
//! {"op": "cast",    "column": "menge", "dtype": "Int32"}
//! {"op": "group",   "by": ["region"], "every": {"datum": "month"},
//!                   "values": [{"name": "summe", "column": "betrag", "how": "sum"}, {"name": "n", "how": "count"},
//!                              {"name": "anteil", "expr": "pl.col(\"betrag\").sum() / 100"}, {"measure": "Umsatz"}]}
//! {"op": "unnest" | "nest" | "explode" | "implode" | "split" | "unpivot" | "pivot", …}   (as `tables::reshape`)
//! {"op": "sort",    "by": [{"column": "summe", "desc": true}]}
//! {"op": "unique",  "columns": ["region"]}
//! {"op": "head",    "n": 10}
//! {"op": "concat",  "tables": ["Januar", "Februar"]}
//! ```
//!
//! The first step is a `source`. A `group` is a PivotTable: one row per combination of
//! the values of `by` (none: one row of all), with `values`. The older form of a table
//! made from others (`source`, `join`, `filter`, `group`, `every`, `values`, `sort`) is
//! the same as these steps in this order ([`steps_of`]).

use serde_json::{json, Value as J};

/// The ways a step can be.
pub const OPS: &[&str] = &["source", "join", "filter", "add", "select", "drop", "rename", "cast", "group", "unnest", "nest", "explode", "implode", "split", "unpivot", "pivot", "sort", "unique", "head", "concat"];

/// The steps a table is made by, from either form.
pub fn steps_of(spec: &J) -> Vec<J> {
    if let Some(steps) = spec["steps"].as_array() {
        return steps.clone();
    }
    let mut out = Vec::new();
    if let Some(t) = spec["source"].as_str() {
        out.push(json!({ "op": "source", "table": t }));
    }
    if spec["join"]["table"].is_string() {
        let mut j = spec["join"].clone();
        j["op"] = json!("join");
        out.push(j);
    }
    if let Some(f) = spec["filter"].as_str().filter(|f| !f.trim().is_empty()) {
        out.push(json!({ "op": "filter", "when": f }));
    }
    let by = spec["group"].as_array().cloned().unwrap_or_default();
    let values = spec["values"].as_array().cloned().unwrap_or_default();
    if !by.is_empty() || !values.is_empty() {
        let mut g = json!({ "op": "group", "by": by, "values": values });
        if spec["every"].is_object() {
            g["every"] = spec["every"].clone();
        }
        out.push(g);
    }
    if spec["sort"].as_array().is_some_and(|s| !s.is_empty()) {
        out.push(json!({ "op": "sort", "by": spec["sort"] }));
    }
    out
}

/// The form the backends take: `{"steps": [...]}` with what else the spec says (its chart).
pub fn normalized(spec: &J) -> J {
    let mut out = json!({ "steps": steps_of(spec) });
    for (k, v) in spec.as_object().into_iter().flatten() {
        if !["source", "join", "filter", "group", "every", "values", "sort", "steps"].contains(&k.as_str()) {
            out[k] = v.clone();
        }
    }
    out
}

/// The tables the steps read: the source, what is joined, what is put below.
pub fn sources(steps: &[J]) -> Vec<String> {
    let mut out = Vec::new();
    for s in steps {
        match s["op"].as_str() {
            Some("source" | "join") => out.extend(s["table"].as_str().map(str::to_string)),
            Some("concat") => out.extend(s["tables"].as_array().into_iter().flatten().filter_map(J::as_str).map(str::to_string)),
            _ => {}
        }
    }
    out.dedup();
    out
}

/// Whether the steps are written as they must be (before they are kept).
pub fn valid(steps: &[J]) -> Result<(), String> {
    let first = steps.first().ok_or("a table made from others needs its steps: the first is a source")?;
    if first["op"] != "source" || !first["table"].is_string() {
        return Err("the first step is a source: {\"op\": \"source\", \"table\": …}".into());
    }
    for (k, s) in steps.iter().enumerate() {
        let op = s["op"].as_str().unwrap_or("");
        let need = |key: &str| if s[key].is_null() { Err(format!("step {} ({op}) needs `{key}`", k + 1)) } else { Ok(()) };
        match op {
            "source" if k > 0 => return Err(format!("step {}: only the first step is a source", k + 1)),
            "source" => need("table")?,
            "join" if s["relation"].is_string() => {}
            "join" => {
                need("table")?;
                need("on")?;
            }
            "filter" => need("when")?,
            "add" => {
                need("name")?;
                need("expr")?;
            }
            "select" | "drop" => need("columns")?,
            "rename" => need("columns")?,
            "cast" => {
                need("column")?;
                need("dtype")?;
            }
            "group" => {}
            "sort" => need("by")?,
            "head" => need("n")?,
            "concat" => need("tables")?,
            "unique" => {}
            "unnest" | "explode" | "split" => need("column")?,
            "nest" => need("columns")?,
            "implode" => need("by")?,
            "unpivot" => need("on")?,
            "pivot" => {
                need("on")?;
                need("values")?;
            }
            other => return Err(format!("step {}: {other:?} is no step; there are {}", k + 1, OPS.join(", "))),
        }
    }
    Ok(())
}

/// The names of columns a step names (of the frame before it), where they stand.
fn named_in(s: &J) -> Vec<String> {
    let mut out = Vec::new();
    let mut push = |v: &J| out.extend(v.as_str().map(str::to_string));
    for key in ["column", "values"] {
        push(&s[key]);
    }
    if s["op"] != "group" && s["op"] != "pivot" {
        push(&s["on"]);
    }
    for key in ["columns", "by", "on"] {
        for v in s[key].as_array().into_iter().flatten() {
            push(v);
            push(&v["column"]);
            push(&v[0]);
        }
    }
    if let Some(o) = s["columns"].as_object() {
        out.extend(o.keys().cloned());
    }
    for v in s["values"].as_array().into_iter().flatten() {
        out.extend(v["column"].as_str().map(str::to_string));
    }
    out
}

/// Whether the steps name the column `column` of the table `table` (where it is read:
/// the source's columns before a step makes others, a joined table's in the join).
pub fn names_column(steps: &[J], table: &str, column: &str) -> bool {
    let mut own = false;
    for s in steps {
        match s["op"].as_str() {
            Some("source") => own = s["table"] == table,
            Some("join") if s["table"] == table => {
                if s["on"].as_array().into_iter().flatten().any(|p| p[1] == column) {
                    return true;
                }
            }
            _ => {}
        }
        if own && (named_in(s).iter().any(|n| n == column) || [&s["when"], &s["expr"]].iter().any(|e| e.as_str().is_some_and(|e| e.contains(&format!("\"{column}\"")) || e.contains(&format!("'{column}'"))))) {
            return true;
        }
    }
    false
}

/// The steps with the table `from` named `to`.
pub fn table_renamed(steps: &[J], from: &str, to: &str) -> Vec<J> {
    steps
        .iter()
        .map(|s| {
            let mut s = s.clone();
            if s["table"] == from {
                s["table"] = json!(to);
            }
            for t in s["tables"].as_array_mut().into_iter().flatten() {
                if *t == from {
                    *t = json!(to);
                }
            }
            s
        })
        .collect()
}

/// The steps with the column `from` of the source named `to` (until a step names it
/// otherwise).
pub fn column_renamed(steps: &[J], table: &str, from: &str, to: &str) -> Vec<J> {
    let mut own = false;
    let swap = |v: &mut J| {
        if *v == from {
            *v = json!(to);
        }
    };
    steps
        .iter()
        .map(|s| {
            let mut s = s.clone();
            match s["op"].as_str() {
                Some("source") => own = s["table"] == table,
                Some("join") if s["table"] == table => {
                    for p in s["on"].as_array_mut().into_iter().flatten() {
                        if let Some(x) = p.get_mut(1) {
                            swap(x);
                        }
                    }
                    return s;
                }
                _ => {}
            }
            if !own {
                return s;
            }
            for key in ["column", "values", "on"] {
                if s[key].is_string() {
                    swap(&mut s[key]);
                }
            }
            let join = s["op"] == "join";
            for key in ["columns", "by", "on", "values"] {
                for v in s[key].as_array_mut().into_iter().flatten() {
                    swap(v);
                    if v["column"] == from {
                        v["column"] = json!(to);
                    }
                    if let Some(x) = v.get_mut(0).filter(|_| join) {
                        swap(x);
                    }
                }
            }
            if let Some(o) = s["columns"].as_object_mut() {
                if let Some(v) = o.remove(from) {
                    o.insert(to.to_string(), v);
                }
            }
            for key in ["when", "expr"] {
                if let Some(e) = s[key].as_str() {
                    s[key] = json!(e.replace(&format!("\"{from}\""), &format!("\"{to}\"")).replace(&format!("'{from}'"), &format!("'{to}'")));
                }
            }
            // A step that renames it ends what is renamed here.
            if s["op"] == "rename" && s["columns"].as_object().is_some_and(|o| o.contains_key(to)) {
                own = false;
            }
            s
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_older_form_is_these_steps() {
        let old = json!({"source": "Orders", "join": {"table": "Regions", "on": [["region", "name"]]}, "filter": "pl.col(\"qty\") > 2", "group": ["region"], "values": [{"name": "n", "how": "count"}], "sort": [{"column": "n", "desc": true}], "chart": {"kind": "bar"}});
        let steps = steps_of(&old);
        assert_eq!(steps.iter().map(|s| s["op"].as_str().unwrap()).collect::<Vec<_>>(), ["source", "join", "filter", "group", "sort"]);
        assert_eq!(normalized(&old)["chart"]["kind"], "bar");
        assert_eq!(sources(&steps), ["Orders", "Regions"]);
        assert!(valid(&steps).is_ok());
        assert!(names_column(&steps, "Orders", "qty") && names_column(&steps, "Regions", "name") && !names_column(&steps, "Orders", "price"));
        let renamed = column_renamed(&steps, "Orders", "qty", "menge");
        assert_eq!(renamed[2]["when"], "pl.col(\"menge\") > 2");
        assert_eq!(table_renamed(&steps, "Regions", "Gebiete")[1]["table"], "Gebiete");
    }

    #[test]
    fn steps_are_written_as_they_must_be() {
        assert!(valid(&[json!({"op": "filter", "when": "x"})]).unwrap_err().contains("first step"));
        assert!(valid(&[json!({"op": "source", "table": "T"}), json!({"op": "fly"})]).unwrap_err().contains("no step"));
        assert!(valid(&[json!({"op": "source", "table": "T"}), json!({"op": "add", "name": "x"})]).unwrap_err().contains("`expr`"));
    }
}
