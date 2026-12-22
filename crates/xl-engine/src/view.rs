//! Frames as an application shows and edits them: rows as JSON records, the rows of a
//! view (filtered, sorted), and a frame with rows changed.

use crate::data::{Column, Data, Frame};
use serde_json::{json, Value as J};
use std::collections::{HashMap, HashSet};

/// A number as it is shown: to 15 significant digits (7.140000000000001 is 7.14).
fn shown(x: f64) -> f64 {
    format!("{x:.14e}").parse().unwrap_or(x)
}

/// Rows of a frame as JSON records (dates and times as text), from `offset`, at most `limit`.
pub fn rows_json(df: &Frame, offset: usize, limit: usize) -> Result<J, String> {
    let part = df.slice(offset, limit);
    let mut columns: Vec<(String, Vec<J>)> = Vec::new();
    for c in &part.columns {
        let n = c.data.len();
        let values: Vec<J> = match &c.data {
            Data::Bool(v) => v.iter().map(|v| v.map_or(J::Null, J::Bool)).collect(),
            Data::Int64(v) => v.iter().map(|v| v.map_or(J::Null, |x| json!(x))).collect(),
            Data::Float64(v) => v.iter().map(|v| v.filter(|x| x.is_finite()).map_or(J::Null, |x| json!(shown(x)))).collect(),
            Data::Null(_) => vec![J::Null; n],
            d => (0..n).map(|k| d.text(k).map_or(J::Null, J::String)).collect(),
        };
        columns.push((c.name.clone(), values));
    }
    let rows: Vec<J> = (0..part.height).map(|k| J::Object(columns.iter().map(|(n, v)| (n.clone(), v[k].clone())).collect())).collect();
    Ok(J::Array(rows))
}

fn digits(s: &str) -> Option<i64> {
    (!s.is_empty() && s.bytes().all(|b| b.is_ascii_digit())).then(|| s.parse().ok()).flatten()
}

/// `2026-01-31` as days since 1970; also as it is written in German, `31.1.2026` (a
/// year of two digits is of this century up to 29, as in Excel). A day no month has is none.
pub fn parse_date(s: &str) -> Option<i64> {
    let s = s.trim();
    let part = |sep: char| -> Option<[i64; 3]> {
        let p: Vec<i64> = s.split(sep).map(digits).collect::<Option<_>>()?;
        <[i64; 3]>::try_from(p).ok()
    };
    let (y, m, d) = match (part('-'), part('.')) {
        (Some([y, m, d]), _) => (y, m, d),
        (_, Some([d, m, y])) => (if s.rsplit('.').next().is_some_and(|t| t.len() <= 2) { y + if y < 30 { 2000 } else { 1900 } } else { y }, m, d),
        _ => return None,
    };
    let days = crate::data::days_from_civil(y, m, d);
    ((1..=12).contains(&m) && crate::data::civil(days) == (y, m, d)).then_some(days)
}

/// `12:30:00`, `12:30:00.250`, `12:30` as nanoseconds since midnight.
pub fn parse_clock(s: &str) -> Option<i64> {
    let (main, frac) = s.trim().split_once('.').unwrap_or((s.trim(), ""));
    let parts: Vec<&str> = main.split(':').collect();
    if !(2..=3).contains(&parts.len()) {
        return None;
    }
    let (h, m) = (digits(parts[0])?, digits(parts[1])?);
    let sec = if parts.len() == 3 { digits(parts[2])? } else { 0 };
    if h > 23 || m > 59 || sec > 59 || frac.len() > 9 || (!frac.is_empty() && digits(frac).is_none()) {
        return None;
    }
    let f = if frac.is_empty() { 0 } else { digits(frac)? * 10i64.pow(9 - frac.len() as u32) };
    Some(((h * 60 + m) * 60 + sec) * 1_000_000_000 + f)
}

/// `2026-01-31 12:30:00` (or with `T`) as milliseconds since 1970; a date alone is midnight.
pub fn parse_datetime(s: &str) -> Option<i64> {
    let s = s.trim();
    let (date, time) = match s.find([' ', 'T']) {
        Some(k) => (&s[..k], Some(&s[k + 1..])),
        None => (s, None),
    };
    let days = parse_date(date)?;
    let ns = match time {
        Some(t) => parse_clock(t)?,
        None => 0,
    };
    Some(days * 86_400_000 + ns / 1_000_000)
}

/// A duration as `rows_json` writes it (`1d 2h 3m 4s 5ms`) in milliseconds.
pub fn parse_duration(s: &str) -> Option<i64> {
    let s = s.trim();
    let (sign, s) = s.strip_prefix('-').map_or((1, s), |r| (-1, r));
    let mut total = 0i64;
    for part in s.split_whitespace() {
        let k = part.find(|c: char| !c.is_ascii_digit())?;
        let n = digits(&part[..k])?;
        total += n * match &part[k..] {
            "d" => 86_400_000,
            "h" => 3_600_000,
            "m" => 60_000,
            "s" => 1000,
            "ms" => 1,
            _ => return None,
        };
    }
    Some(sign * total)
}

/// A frame from JSON records. The columns are those of `like` that the records name,
/// with its types (dates and times given as text, `2026-01-31`, `12:30:00`); other keys
/// follow, typed by their values.
pub fn frame_from_rows(rows: &J, like: &Frame) -> Result<Frame, String> {
    let rows = rows.as_array().ok_or("rows must be a list of objects, one per row: [{\"column\": value, …}, …]")?;
    let mut names: Vec<String> = like.names().into_iter().map(str::to_string).filter(|n| rows.iter().any(|r| r.get(n).is_some())).collect();
    for r in rows {
        for k in r.as_object().ok_or("every row must be an object: {\"column\": value, …}")?.keys() {
            if !names.contains(k) {
                names.push(k.clone());
            }
        }
    }
    let mut columns: Vec<Column> = Vec::new();
    for name in &names {
        let values: Vec<&J> = rows.iter().map(|r| r.get(name).unwrap_or(&J::Null)).collect();
        let want = like.column(name).map(|c| &c.data);
        let all = |f: fn(&J) -> bool| values.iter().all(|v| v.is_null() || f(v));
        // A date or a time is given as text; what is none is said (never lost as an empty cell).
        let moments = |what: &str, read: &dyn Fn(&str) -> Option<i64>| -> Result<Vec<Option<i64>>, String> {
            let read = |v: &&J| match v {
                J::Null => Ok(None),
                J::String(t) if t.trim().is_empty() => Ok(None),
                J::String(t) => read(t).map(Some).ok_or(()),
                _ => Err(()),
            };
            values.iter().map(|v| read(v).map_err(|_| format!("{name}: {} is no {what}", v.as_str().map_or(v.to_string(), str::to_string)))).collect()
        };
        let data = match want {
            Some(Data::Date(_)) => Data::Date(moments("date (2026-01-31 or 31.1.2026)", &parse_date)?.into_iter().map(|d| d.map(|d| d as i32)).collect()),
            Some(Data::Datetime(_)) => Data::Datetime(moments("date and time (2026-01-31 12:30 or 31.1.2026 12:30)", &parse_datetime)?),
            Some(Data::Time(_)) => Data::Time(moments("time of day (12:30 or 12:30:15)", &parse_clock)?),
            Some(Data::Duration(_)) => Data::Duration(moments("duration (1d 2h 3m 4s)", &parse_duration)?),
            _ if all(J::is_boolean) && values.iter().any(|v| v.is_boolean()) => Data::Bool(values.iter().map(|v| v.as_bool()).collect()),
            _ if all(J::is_number) && values.iter().any(|v| v.is_number()) => {
                if all(|v| v.is_i64()) && !matches!(want, Some(Data::Float64(_))) {
                    Data::Int64(values.iter().map(|v| v.as_i64()).collect())
                } else {
                    Data::Float64(values.iter().map(|v| v.as_f64()).collect())
                }
            }
            _ if values.iter().all(|v| v.is_null()) => Data::Null(values.len()),
            _ => Data::String(values.iter().map(|v| match v { J::Null => None, J::String(s) => Some(s.clone()), other => Some(other.to_string()) }).collect()),
        };
        columns.push(Column::new(name.clone(), data));
    }
    Frame::new(rows.len(), columns)
}

/// The rows of a view of a frame, in the view's order. A view is
/// `{"filter": [{"column": "qty", "op": ">", "value": 2}], "search": "nor", "sort": [{"column": "qty", "desc": true}]}`.
/// Every filter must hold: `=`, `!=`, `<`, `<=`, `>`, `>=` (numbers as numbers, anything
/// else as text, without regard to case), `contains`, `empty`, `not empty`, `in` (`value` a
/// list: the row's value is one of them, `null` in it for rows without one). `search` is a
/// text some column of the row contains. Rows without a value come last when sorted.
pub fn rows(df: &Frame, view: &J) -> Result<Vec<usize>, String> {
    // A field of a struct column (`order.kunde`), as a column of its own: filtered and
    // sorted as one.
    let mut fields: HashMap<String, Data> = HashMap::new();
    for f in view["filter"].as_array().into_iter().flatten().chain(view["sort"].as_array().into_iter().flatten()) {
        if let Some(name) = f["column"].as_str().filter(|n| df.column(n).is_none()) {
            if let Some(data) = field_of(df, name) {
                fields.insert(name.to_string(), data);
            }
        }
    }
    let column = |name: &J| {
        let name = name.as_str().unwrap_or("");
        df.column(name).map(|c| &c.data).or_else(|| fields.get(name)).ok_or_else(|| format!("no column {name:?}; the columns are {:?}", df.names()))
    };
    let lower = |d: &Data, k: usize| d.text(k).map(|t| t.to_lowercase());
    let mut keep: Vec<usize> = (0..df.height).collect();
    for f in view["filter"].as_array().into_iter().flatten() {
        let data = column(&f["column"])?;
        let op = f["op"].as_str().unwrap_or("=");
        let numbers = data.numbers();
        let number = f["value"].as_f64().or_else(|| f["value"].as_str().and_then(|t| t.trim().parse().ok()));
        let text = match &f["value"] {
            J::String(t) => t.to_lowercase(),
            J::Null => String::new(),
            other => other.to_string(),
        };
        let listed: Vec<J> = f["value"].as_array().cloned().unwrap_or_default();
        let holds: Box<dyn Fn(usize) -> bool> = match op {
            "in" => Box::new(|k| {
                let (n, t) = (numbers[k], lower(data, k).filter(|t| !t.is_empty()));
                listed.iter().any(|v| match v {
                    J::Null => t.is_none(),
                    J::Number(x) => n.is_some_and(|n| Some(n) == x.as_f64()),
                    J::String(s) => t.as_deref() == Some(s.to_lowercase().as_str()) || n.is_some_and(|n| s.trim().parse::<f64>().ok() == Some(n)),
                    other => t.as_deref() == Some(other.to_string().as_str()),
                })
            }),
            "empty" => Box::new(|k| lower(data, k).is_none_or(|t| t.is_empty())),
            "not empty" => Box::new(|k| lower(data, k).is_some_and(|t| !t.is_empty())),
            "contains" => Box::new(|k| lower(data, k).is_some_and(|t| t.contains(&text))),
            "=" | "!=" | "<" | "<=" | ">" | ">=" => Box::new(|k| {
                let order = match (numbers[k], number) {
                    (Some(a), Some(b)) => a.partial_cmp(&b),
                    _ => lower(data, k).map(|t| t.cmp(&text)),
                };
                match (order, op) {
                    (None, _) => op == "!=",
                    (Some(o), "=") => o.is_eq(),
                    (Some(o), "!=") => o.is_ne(),
                    (Some(o), "<") => o.is_lt(),
                    (Some(o), "<=") => o.is_le(),
                    (Some(o), ">") => o.is_gt(),
                    (Some(o), _) => o.is_ge(),
                }
            }),
            other => return Err(format!("no filter {other:?}; there are =, !=, <, <=, >, >=, contains, empty, not empty, in")),
        };
        keep.retain(|&k| holds(k));
    }
    if let Some(search) = view["search"].as_str().map(str::to_lowercase).filter(|t| !t.is_empty()) {
        keep.retain(|&k| df.columns.iter().any(|c| lower(&c.data, k).is_some_and(|t| t.contains(&search))));
    }
    // The last key first: the sort keeps the order of what it finds equal.
    for key in view["sort"].as_array().into_iter().flatten().rev() {
        let data = column(&key["column"])?;
        let (numbers, desc) = (data.numbers(), key["desc"].as_bool().unwrap_or(false));
        let texts: Vec<Option<String>> = if matches!(data, Data::String(_)) { (0..df.height).map(|k| lower(data, k)).collect() } else { Vec::new() };
        keep.sort_by(|&a, &b| {
            let order = match texts.is_empty() {
                true => match (numbers[a], numbers[b]) {
                    (Some(x), Some(y)) => x.partial_cmp(&y).unwrap_or_else(|| x.is_nan().cmp(&y.is_nan())),
                    (x, y) => return y.is_some().cmp(&x.is_some()),
                },
                false => match (&texts[a], &texts[b]) {
                    (Some(x), Some(y)) => x.cmp(y),
                    (x, y) => return y.is_some().cmp(&x.is_some()),
                },
            };
            if desc { order.reverse() } else { order }
        });
    }
    Ok(keep)
}

/// The values at a path into a column of lists or structs (JSON in its cells), as a
/// column: `order.kunde`, `order.posten[0].menge`. Numbers where every value there is
/// one (whole numbers as such), truth values where all are, else text.
pub fn field_of(df: &Frame, name: &str) -> Option<Data> {
    // The longest start of the name that is a column; the rest is the path.
    let (column, rest) = name.char_indices().filter(|(_, c)| *c == '.' || *c == '[').map(|(k, _)| (&name[..k], &name[k..])).filter(|(c, _)| df.column(c).is_some()).last()?;
    let steps = crate::path::parse(rest.strip_prefix('.').unwrap_or(rest)).ok()?;
    let data = &df.column(column)?.data;
    let values: Vec<J> = (0..df.height).map(|k| data.text(k).and_then(|t| serde_json::from_str::<J>(&t).ok()).and_then(|v| crate::path::get(&v, &steps).cloned()).unwrap_or(J::Null)).collect();
    let present = || values.iter().filter(|v| !v.is_null());
    Some(if present().all(|v| v.as_i64().is_some()) {
        Data::Int64(values.iter().map(J::as_i64).collect())
    } else if present().all(J::is_number) {
        Data::Float64(values.iter().map(J::as_f64).collect())
    } else if present().all(J::is_boolean) {
        Data::Bool(values.iter().map(J::as_bool).collect())
    } else {
        Data::String(values.iter().map(|v| match v {
            J::Null => None,
            J::String(t) => Some(t.clone()),
            other => Some(other.to_string()),
        }).collect())
    })
}

/// What the columns of numbers add up to in some rows of a frame: by column its
/// `count` (of values), `sum`, `min` and `max`.
pub fn summary(df: &Frame, rows: &[usize]) -> J {
    let mut out = serde_json::Map::new();
    for c in df.columns.iter().filter(|c| matches!(c.data, Data::Int64(_) | Data::Float64(_))) {
        let numbers = c.data.numbers();
        let values: Vec<f64> = rows.iter().filter_map(|&k| numbers[k]).filter(|x| x.is_finite()).collect();
        if !values.is_empty() {
            let sum: f64 = values.iter().sum();
            out.insert(c.name.clone(), json!({ "count": values.len(), "sum": shown(sum), "min": values.iter().copied().fold(f64::INFINITY, f64::min), "max": values.iter().copied().fold(f64::NEG_INFINITY, f64::max) }));
        }
    }
    J::Object(out)
}

/// What a column holds in some rows of a frame, to show beside it: how many `rows`, how
/// many of them have a value (`count`) or none (`empty`), how many values are `distinct`.
/// Of numbers their `min`, `max` and `mean`; of other values the first and the last
/// (`min`, `max`). `top`: the values there are most of (`value`, as a filter takes it,
/// and `n`); of numbers with more values than that, `bins`: ranges of one width
/// (`from`, `to`, `n`).
pub fn profile(df: &Frame, rows: &[usize], column: &str, most: usize, search: Option<&str>) -> Result<J, String> {
    const MOST: usize = 8;
    let data = &df.column(column).ok_or_else(|| format!("no column {column:?}; the columns are {:?}", df.names()))?.data;
    let texts: Vec<String> = rows.iter().filter_map(|&k| data.text(k)).filter(|t| !t.is_empty()).collect();
    let mut counts: HashMap<&str, usize> = HashMap::new();
    for t in &texts {
        *counts.entry(t.as_str()).or_default() += 1;
    }
    let mut top: Vec<(&str, usize)> = counts.iter().map(|(t, n)| (*t, *n)).collect();
    top.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    let numeric = matches!(data, Data::Int64(_) | Data::Float64(_));
    let mut out = json!({ "column": column, "kind": if numeric { "number" } else { "text" }, "rows": rows.len(), "count": texts.len(), "empty": rows.len() - texts.len(), "distinct": counts.len() });
    if numeric {
        let numbers = data.numbers();
        let values: Vec<f64> = rows.iter().filter_map(|&k| numbers[k]).filter(|x| x.is_finite()).collect();
        if let (Some(min), Some(max)) = (values.iter().copied().reduce(f64::min), values.iter().copied().reduce(f64::max)) {
            out["min"] = json!(min);
            out["max"] = json!(max);
            out["mean"] = json!(shown(values.iter().sum::<f64>() / values.len() as f64));
            if counts.len() > MOST && max > min && search.is_none() {
                let mut bins = vec![0usize; MOST];
                for x in &values {
                    bins[(((x - min) / (max - min) * MOST as f64) as usize).min(MOST - 1)] += 1;
                }
                let edge = |k: usize| shown(min + (max - min) * k as f64 / MOST as f64);
                out["bins"] = bins.iter().enumerate().map(|(k, n)| json!({ "from": edge(k), "to": edge(k + 1), "n": n })).collect();
                return Ok(out);
            }
        }
        // (Few numbers: each as a value, in their order.)
        top.sort_by(|a, b| a.0.parse::<f64>().unwrap_or(0.0).total_cmp(&b.0.parse::<f64>().unwrap_or(0.0)));
    } else {
        out["min"] = json!(texts.iter().min());
        out["max"] = json!(texts.iter().max());
    }
    // (Searched among all of them, not only those shown.)
    if let Some(q) = search.map(str::to_lowercase) {
        top.retain(|(t, _)| t.to_lowercase().contains(&q));
    }
    out["top"] = top.iter().take(most).map(|(value, n)| json!({ "value": value, "n": n })).collect();
    Ok(out)
}

/// What differs between two states of a table: the `cells` whose value is another one
/// (`row`, `column`, and what it `was`; the first `most` of them, `count` says how many
/// there are), where both have the same rows; else the rows `before` and `after`. And
/// the columns `added` and `removed`.
pub fn differs(was: &Frame, now: &Frame, most: usize) -> J {
    let added: Vec<&str> = now.names().into_iter().filter(|n| was.column(n).is_none()).collect();
    let removed: Vec<&str> = was.names().into_iter().filter(|n| now.column(n).is_none()).collect();
    let mut out = json!({ "added": added, "removed": removed, "before": was.height, "after": now.height });
    if was.height == now.height {
        let (mut cells, mut count) = (Vec::new(), 0usize);
        for c in &now.columns {
            let Some(old) = was.column(&c.name).filter(|old| old.data != c.data) else { continue };
            for k in 0..now.height {
                let before = old.data.text(k);
                if before != c.data.text(k) {
                    count += 1;
                    if cells.len() < most {
                        cells.push(json!({ "row": k, "column": c.name, "was": before }));
                    }
                }
            }
        }
        out["cells"] = json!(cells);
        out["count"] = json!(count);
    }
    out
}

/// The rows of a frame in another order or a part of them.
pub fn taken(df: &Frame, rows: &[usize]) -> Frame {
    Frame { height: rows.len(), columns: df.columns.iter().map(|c| Column::new(c.name.clone(), c.data.take(rows))).collect() }
}

/// A frame with rows changed:
/// `{"set": [{"row": 0, "column": "qty", "value": 5}], "delete": [3], "insert": {"at": 1, "rows": [{"qty": 1}]}}`.
/// Rows are counted from 0 in the frame as it is; new rows come in before its row `at`
/// (at its end without `at`). A value is taken as its column is (see [`frame_from_rows`]).
pub fn patched(df: &Frame, patch: &J) -> Result<Frame, String> {
    let n = df.height;
    let list = |v: &'_ J| v.as_array().cloned().unwrap_or_default();
    let row_of = |v: &J| v.as_u64().map(|r| r as usize).filter(|r| *r < n).ok_or_else(|| format!("row {v} is not a row of the table: it has the rows 0 to {}", n.saturating_sub(1)));
    let known = |name: &str| df.column(name).map(|_| ()).ok_or_else(|| format!("no column {name:?}; the columns are {:?}", df.names()));
    let gone: HashSet<usize> = list(&patch["delete"]).iter().map(row_of).collect::<Result<_, _>>()?;
    let mut sets: HashMap<(usize, String), J> = HashMap::new();
    for set in list(&patch["set"]) {
        let name = set["column"].as_str().ok_or("a change needs `row`, `column` and `value`")?;
        known(name)?;
        let key = (row_of(&set["row"])?, name.to_string());
        // A change inside a value of lists and structs (JSON in its cell): `path` and what
        // is done there (see `crate::path::change`); several on one cell follow each other.
        let value = if set.get("path").is_some() {
            let before = match sets.get(&key) {
                Some(v) => v.clone(),
                None => df.column(name).and_then(|c| c.data.text(key.0)).map_or(J::Null, J::String),
            };
            let parsed = match &before {
                J::String(text) => serde_json::from_str(text).map_err(|_| format!("row {} of {name:?} holds no list or struct: {text:?}", key.0))?,
                other => other.clone(),
            };
            match crate::path::change(&parsed, &set).map_err(|why| format!("row {} of {name:?}: {why}", key.0))? {
                J::Null => J::Null,
                changed => J::String(changed.to_string()),
            }
        } else {
            set["value"].clone()
        };
        sets.insert(key, value);
    }
    let new = list(&patch["insert"]["rows"]);
    for name in new.iter().flat_map(|r| r.as_object().into_iter().flat_map(|o| o.keys())) {
        known(name)?;
    }
    let at = patch["insert"]["at"].as_u64().map_or(n, |a| (a as usize).min(n));
    // The rows to be: one there is (by its number), or a new one.
    let mut order: Vec<Result<usize, &J>> = Vec::new();
    for k in 0..=n {
        if k == at {
            order.extend(new.iter().map(Err));
        }
        if k < n && !gone.contains(&k) {
            order.push(Ok(k));
        }
    }
    let mut columns = Vec::new();
    for c in &df.columns {
        let one = |v: &J| frame_from_rows(&json!([{ c.name.as_str(): v }]), df).map(|f| f.columns.into_iter().next().map_or(Data::Null(1), |x| x.data));
        let (mut parts, mut run): (Vec<Data>, Vec<usize>) = (Vec::new(), Vec::new());
        for src in &order {
            let value = match src {
                Ok(k) => sets.get(&(*k, c.name.clone())),
                Err(row) => Some(row.get(&c.name).unwrap_or(&J::Null)),
            };
            match (src, value) {
                (Ok(k), None) => run.push(*k),
                (_, Some(v)) => {
                    parts.push(c.data.take(&std::mem::take(&mut run)));
                    parts.push(one(v)?);
                }
                (Err(_), None) => {}
            }
        }
        parts.push(c.data.take(&run));
        columns.push(Column::new(c.name.clone(), Data::concat(&parts.iter().collect::<Vec<_>>())));
    }
    Frame::new(order.len(), columns)
}

/// Where the rows of a frame of `n` rows are after a patch (see [`patched`]): for each,
/// its number then, or `None` if the patch deletes it.
pub fn moved(n: usize, patch: &J) -> Vec<Option<usize>> {
    let gone: HashSet<usize> = patch["delete"].as_array().into_iter().flatten().filter_map(|v| v.as_u64().map(|r| r as usize)).collect();
    let new = patch["insert"]["rows"].as_array().map_or(0, Vec::len);
    let at = patch["insert"]["at"].as_u64().map_or(n, |a| (a as usize).min(n));
    let mut next = 0;
    (0..n)
        .map(|k| {
            if k == at {
                next += new;
            }
            (!gone.contains(&k)).then(|| {
                next += 1;
                next - 1
            })
        })
        .collect()
}

#[cfg(test)]
mod tests {

    #[test]
    fn a_field_of_a_struct_column_is_filtered_and_sorted_as_a_column() {
        let order = |k: &str, n: i64| Some(format!("{{\"kunde\": \"{k}\", \"posten\": [{{\"menge\": {n}}}]}}"));
        let df = Frame::of(vec![Column::new("order", Data::String(vec![order("Kim", 3), order("Lu", 1), None, order("Ada", 2)]))]).unwrap();
        assert_eq!(rows(&df, &json!({"sort": [{"column": "order.kunde"}]})).unwrap(), vec![3, 0, 1, 2]);
        assert_eq!(rows(&df, &json!({"filter": [{"column": "order.posten[0].menge", "op": ">", "value": 1}]})).unwrap(), vec![0, 3]);
        assert!(matches!(field_of(&df, "order.posten[0].menge"), Some(Data::Int64(_))));
        assert!(field_of(&df, "other.x").is_none());
    }
    use super::*;

    #[test]
    fn dates_and_times_come_back_from_their_text() {
        assert_eq!(parse_date("2026-01-31"), Some(20_484));
        assert_eq!((parse_date("31.1.2026"), parse_date("31.01.26"), parse_datetime("31.1.2026 12:30")), (Some(20_484), Some(20_484), Some(20_484 * 86_400_000 + 45_000_000)));
        assert_eq!((parse_date("31.2.2026"), parse_date("2026-13-01"), parse_date("5.1"), parse_date("soon")), (None, None, None, None));
        assert_eq!(parse_datetime("1970-01-02 00:00:01.500"), Some(86_401_500));
        assert_eq!(parse_clock("12:30:00"), Some(45_000_000_000_000));
        assert_eq!(parse_duration("1d 2h"), Some(93_600_000));
        let like = Frame::of(vec![Column::new("d", Data::Duration(vec![Some(1)]))]).unwrap();
        let back = frame_from_rows(&json!([{"d": "1d 2h 3m 4s 5ms"}]), &like).unwrap();
        assert_eq!(rows_json(&back, 0, 10).unwrap(), json!([{"d": "1d 2h 3m 4s 5ms"}]));
        // What is no date is said, not lost as an empty cell; an empty text is an empty cell.
        let like = Frame::of(vec![Column::new("due", Data::Date(vec![Some(1)]))]).unwrap();
        assert_eq!(frame_from_rows(&json!([{"due": "next week"}]), &like).unwrap_err(), "due: next week is no date (2026-01-31 or 31.1.2026)");
        assert_eq!(frame_from_rows(&json!([{"due": 2026}]), &like).unwrap_err(), "due: 2026 is no date (2026-01-31 or 31.1.2026)");
        assert_eq!(frame_from_rows(&json!([{"due": "5.1.2026"}, {"due": ""}, {"due": null}]), &like).unwrap().column("due").unwrap().data, Data::Date(vec![Some(20_458), None, None]));
    }

    #[test]
    fn a_view_filters_and_sorts_and_a_patch_changes_rows() {
        let df = crate::frame![("item", vec!["b", "a", "c", "d"]), ("qty", vec![2i64, 1, 3, 4]), ("price", vec![2.5, 1.0, 2.5, 9.0])].unwrap();
        // One of some values (and the rows without one).
        assert_eq!(rows(&df, &json!({"filter": [{"column": "item", "op": "in", "value": ["B", "x"]}]})).unwrap().len(), rows(&df, &json!({"filter": [{"column": "item", "op": "=", "value": "b"}]})).unwrap().len());
        let view = json!({"filter": [{"column": "qty", "op": "<", "value": 4}], "sort": [{"column": "price", "desc": true}, {"column": "item"}]});
        assert_eq!(rows(&df, &view).unwrap(), vec![0, 2, 1]);
        assert_eq!(rows(&df, &json!({"search": "D"})).unwrap(), vec![3]);
        assert_eq!(summary(&df, &[0, 2])["qty"], json!({"count": 2, "sum": 5.0, "min": 2.0, "max": 3.0}));
        assert!(rows(&df, &json!({"filter": [{"column": "nope"}]})).unwrap_err().contains("the columns are"));

        let patch = json!({"set": [{"row": 1, "column": "qty", "value": 10}], "delete": [2], "insert": {"at": 0, "rows": [{"item": "new", "price": 1}]}});
        let got = patched(&df, &patch).unwrap();
        assert_eq!(rows_json(&got, 0, 9).unwrap(), json!([
            {"item": "new", "qty": null, "price": 1.0},
            {"item": "b", "qty": 2, "price": 2.5},
            {"item": "a", "qty": 10, "price": 1.0},
            {"item": "d", "qty": 4, "price": 9.0}]));
        assert!(patched(&df, &json!({"delete": [9]})).unwrap_err().contains("0 to 3"));
    }
}
