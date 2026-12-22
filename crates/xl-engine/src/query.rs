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
                    s[key] = json!(expr_renamed(e, from, to));
                }
            }
            // A step that gathers or chooses leaves only what it names; a value of a group
            // that is given the old name is another column.
            let there = |list: &J, key: &str| list.as_array().is_some_and(|a| a.iter().any(|v| *v == to || (v["name"].is_null() && v[key] == to)));
            match s["op"].as_str() {
                Some("group") => own = there(&s["by"], "column") || (there(&s["values"], "column") && !s["values"].as_array().is_some_and(|a| a.iter().any(|v| v["name"] == from))),
                Some("select") if s["columns"].is_array() => own = there(&s["columns"], "column"),
                _ => {}
            }
            // A step that renames it ends what is renamed here.
            if s["op"] == "rename" && s["columns"].as_object().is_some_and(|o| o.contains_key(to)) {
                own = false;
            }
            s
        })
        .collect()
}

/// The functions of `pl` whose texts given by place are columns (`pl.col("qty")`,
/// `pl.sum("qty")`, `pl.concat_str("a", "b")`); `.over("region")` is the one method.
const NAMING: [&str; 20] = [
    "col", "sum", "mean", "median", "min", "max", "first", "last", "count", "n_unique", "concat_str", "coalesce", "max_horizontal",
    "min_horizontal", "sum_horizontal", "mean_horizontal", "all_horizontal", "any_horizontal", "struct", "concat_list",
];

/// A Polars expression (`pl.col("qty") * 2`) with the column `from` named `to`: only the
/// texts that name a column (by place in `pl.col(…)` and the like, see [`NAMING`]) are
/// written anew, with `to` quoted as the text was; a text that is a value
/// (`pl.col("kind") == "status"`) stays. What cannot be read stays as it is.
pub fn expr_renamed(e: &str, from: &str, to: &str) -> String {
    let c: Vec<char> = e.chars().collect();
    // The tokens: (start, end, what: a name, a symbol, or a text with its quote).
    enum Tok {
        Name(String),
        Sym(char),
        Text(String, char),
    }
    let mut toks: Vec<(usize, usize, Tok)> = Vec::new();
    let mut i = 0;
    while let Some(&ch) = c.get(i) {
        let at = i;
        let next = c.get(i + 1).copied();
        if ch.is_whitespace() {
            i += 1;
        } else if matches!(ch, 'r' | 'R') && matches!(next, Some('"' | '\'')) {
            let q = next.unwrap_or('"');
            let Some(end) = c.iter().skip(i + 2).position(|&x| x == q).map(|k| k + i + 2) else { return e.to_string() };
            toks.push((at, end + 1, Tok::Text(c[i + 2..end].iter().collect(), q)));
            i = end + 1;
        } else if ch.is_alphanumeric() || ch == '_' {
            while c.get(i).is_some_and(|x| x.is_alphanumeric() || *x == '_') {
                i += 1;
            }
            toks.push((at, i, Tok::Name(c[at..i].iter().collect())));
        } else if matches!(ch, '"' | '\'') {
            let mut s = String::new();
            i += 1;
            loop {
                let Some(&x) = c.get(i) else { return e.to_string() };
                if x == ch {
                    break;
                }
                if x == '\\' {
                    i += 1;
                    let esc = c.get(i).copied().unwrap_or('\\');
                    s.push(match esc {
                        'n' => '\n',
                        't' => '\t',
                        other => other,
                    });
                } else {
                    s.push(x);
                }
                i += 1;
            }
            i += 1;
            toks.push((at, i, Tok::Text(s, ch)));
        } else {
            i += 1;
            toks.push((at, i, Tok::Sym(ch)));
        }
    }
    let sym = |k: Option<usize>, x: char| k.and_then(|k| toks.get(k)).is_some_and(|t| matches!(t.2, Tok::Sym(s) if s == x));
    let name = |k: Option<usize>| match k.and_then(|k| toks.get(k)) {
        Some((_, _, Tok::Name(n))) => Some(n.as_str()),
        _ => None,
    };
    // Each bracket open: whether the texts by place in it name columns.
    let mut open: Vec<bool> = Vec::new();
    let mut hits: Vec<(usize, usize, char)> = Vec::new();
    for (k, (start, end, t)) in toks.iter().enumerate() {
        let before = k.checked_sub(1);
        let by_place = sym(before, '(') || sym(before, ',') || sym(before, '[');
        match t {
            Tok::Sym('(') => {
                let called = name(before);
                let dot = sym(k.checked_sub(2), '.');
                let of_pl = name(k.checked_sub(3)) == Some("pl") && !sym(k.checked_sub(4), '.');
                open.push(dot && called.is_some_and(|n| if of_pl { NAMING.contains(&n) } else { n == "over" }));
            }
            Tok::Sym('[') => open.push(by_place && open.last().copied().unwrap_or(false)),
            Tok::Sym(')' | ']') => {
                open.pop();
            }
            Tok::Text(s, q) if s == from && by_place && open.last().copied().unwrap_or(false) => {
                let after = Some(k + 1);
                if sym(after, ')') || sym(after, ',') || sym(after, ']') {
                    hits.push((*start, *end, *q));
                }
            }
            _ => {}
        }
    }
    let mut out = String::new();
    let mut i = 0;
    for (start, end, q) in hits {
        out.extend(&c[i..start]);
        out.push(q);
        for x in to.chars() {
            match x {
                '\\' => out.push_str("\\\\"),
                '\n' => out.push_str("\\n"),
                '\t' => out.push_str("\\t"),
                x if x == q => {
                    out.push('\\');
                    out.push(x);
                }
                x => out.push(x),
            }
        }
        out.push(q);
        i = end;
    }
    out.extend(&c[i..]);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_column_is_renamed_where_it_is_named_and_a_text_that_is_a_value_stays() {
        let r = |e: &str, from: &str, to: &str| expr_renamed(e, from, to);
        let when = r#"pl.when(pl.col("kind") == "status").then(1).otherwise(0)"#;
        assert_eq!(r(when, "status", "state"), when);
        assert_eq!(r(when, "kind", "art"), r#"pl.when(pl.col("art") == "status").then(1).otherwise(0)"#);
        assert_eq!(r("pl.col('status').sum().over(\"status\", 'g') + pl.sum( 'status' )", "status", "s"), "pl.col('s').sum().over(\"s\", 'g') + pl.sum( 's' )");
        assert_eq!(r(r#"pl.concat_str(["a", "b"], separator="a") + pl.lit("a")"#, "a", "x"), r#"pl.concat_str(["x", "b"], separator="a") + pl.lit("a")"#);
        assert_eq!(r(r#"pl.col("a").str.contains("a") | pl.col("a" + "b") | x.pl.col("a")"#, "a", "x"), r#"pl.col("x").str.contains("a") | pl.col("a" + "b") | x.pl.col("a")"#);
        // The new name quoted as the text was; what is no expression stays.
        assert_eq!(r(r#"pl.col(r"a\d")"#, r"a\d", "q\"'\\\n\t"), r#"pl.col("q\"'\\\n\t")"#);
        assert_eq!(r("pl.col('a')", "a", "it's"), r"pl.col('it\'s')");
        assert_eq!(r(r#"pl.col("a\"b\n\t\x")"#, "a\"b\n\tx", "c"), r#"pl.col("c")"#);
        for broken in [r#"pl.col("a)"#, r#"pl.col(r"a)"#, r#"pl.col("a\"#, "pl.col(\"a\")) ) ] pl.col(\"a\")"] {
            assert_eq!(r(broken, "a", "b"), broken.replace("pl.col(\"a\")) ) ] pl.col(\"a\")", "pl.col(\"b\")) ) ] pl.col(\"b\")"));
        }
    }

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
