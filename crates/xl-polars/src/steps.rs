//! The steps a table is made by (`xl_engine::query`), run on Polars. The Python shim runs
//! them on the Polars of the environment by the same rules (`_polars_shim.run_steps`).

use crate::{expr, reshape, types};
use polars::prelude::*;
use serde_json::Value as J;

fn e(err: PolarsError) -> String {
    err.to_string()
}

fn names(v: &J) -> Vec<String> {
    v.as_array().into_iter().flatten().filter_map(|x| x.as_str().map(str::to_string)).collect()
}

/// The values of a group: each as its `how` of its `column`, or an expression.
fn group_values(values: &J) -> Result<Vec<Expr>, String> {
    let mut out = Vec::new();
    for v in values.as_array().into_iter().flatten() {
        let name = v["name"].as_str().or(v["column"].as_str()).ok_or("a value of a group needs a `name`")?;
        let of = || v["column"].as_str().map(col).ok_or_else(|| format!("the value {name:?} needs the `column` it is taken of"));
        let x = match (v["expr"].as_str(), v["how"].as_str().unwrap_or("sum")) {
            (Some(text), _) => expr::parse(text).map_err(|why| format!("{name} = {text}: {why}"))?,
            (None, "count") => len().cast(DataType::Int64),
            (None, "sum") => of()?.sum(),
            (None, "mean") => of()?.mean(),
            (None, "median") => of()?.median(),
            (None, "min") => of()?.min(),
            (None, "max") => of()?.max(),
            (None, "n_unique") => of()?.n_unique().cast(DataType::Int64),
            (None, "first") => of()?.first(),
            (None, "last") => of()?.last(),
            (None, other) => return Err(format!("{name}: {other:?} is no way to take the value of a group; there are sum, mean, median, min, max, count, n_unique, first, last")),
        };
        out.push(x.alias(name));
    }
    Ok(out)
}

/// The table the steps make, reading the tables they name with `read`; of the first
/// `upto` steps only where it is given.
pub fn run(steps: &[J], upto: Option<usize>, read: &dyn Fn(&str) -> Result<DataFrame, String>) -> Result<DataFrame, String> {
    let steps = &steps[..upto.unwrap_or(steps.len()).min(steps.len())];
    let mut lf: Option<LazyFrame> = None;
    for (k, s) in steps.iter().enumerate() {
        let op = s["op"].as_str().unwrap_or("");
        let at = |why: String| format!("step {} ({op}): {why}", k + 1);
        if op == "source" {
            lf = Some(read(s["table"].as_str().ok_or_else(|| at("needs `table`".into()))?)?.lazy());
            continue;
        }
        let now = lf.take().ok_or("the first step is a source")?;
        lf = Some(match op {
            // Beside each row, the first row of another table with the same values in some columns.
            "join" => {
                let other = s["table"].as_str().ok_or_else(|| at("needs `table`".into()))?;
                let on: Vec<(String, String)> = s["on"].as_array().into_iter().flatten().filter_map(|p| Some((p[0].as_str()?.to_string(), p[1].as_str()?.to_string()))).collect();
                if on.is_empty() {
                    return Err(at(format!("joined with {other:?}, the table needs `on`: pairs of columns [its own, that of {other}] whose values are the same")));
                }
                let theirs: Vec<Expr> = on.iter().map(|(_, r)| col(r.as_str())).collect();
                let right = read(other)?.lazy().unique_stable_generic(Some(theirs.clone()), UniqueKeepStrategy::First);
                let mine: Vec<Expr> = on.iter().map(|(l, _)| col(l.as_str())).collect();
                let how = if s["how"] == "inner" { JoinType::Inner } else { JoinType::Left };
                now.join(right, mine, theirs, JoinArgs { maintain_order: MaintainOrderJoin::Left, ..JoinArgs::new(how).with_suffix(Some(format!("_{other}").into())) })
            }
            "filter" => {
                let text = s["when"].as_str().unwrap_or("");
                now.filter(expr::parse(text).map_err(|why| at(format!("{text}: {why}")))?)
            }
            "add" => {
                let (name, text) = (s["name"].as_str().unwrap_or(""), s["expr"].as_str().unwrap_or(""));
                now.with_column(expr::parse(text).map_err(|why| at(format!("{name} = {text}: {why}")))?.alias(name))
            }
            "select" => now.select(names(&s["columns"]).iter().map(|c| col(c.as_str())).collect::<Vec<_>>()),
            "drop" => {
                let gone = names(&s["columns"]);
                let df = now.collect().map_err(e)?;
                df.drop_many(gone).lazy()
            }
            "rename" => {
                let map = s["columns"].as_object().cloned().unwrap_or_default();
                let (old, new): (Vec<String>, Vec<String>) = map.iter().filter_map(|(k, v)| Some((k.clone(), v.as_str()?.to_string()))).unzip();
                now.rename(old, new, true)
            }
            "cast" => {
                let (c, to) = (s["column"].as_str().unwrap_or(""), s["dtype"].as_str().unwrap_or(""));
                now.with_column(col(c).strict_cast(types::type_of(to).map_err(at)?))
            }
            "group" => {
                let by = names(&s["by"]);
                let values = group_values(&s["values"])?;
                let mut keys = Vec::new();
                for g in &by {
                    keys.push(match s["every"][g.as_str()].as_str() {
                        None => col(g.as_str()),
                        Some("month") => col(g.as_str()).dt().truncate(lit("1mo")).alias(g.as_str()),
                        Some("year") => col(g.as_str()).dt().truncate(lit("1y")).alias(g.as_str()),
                        Some(other) => return Err(at(format!("{g} every {other:?}: dates are grouped by month or year"))),
                    });
                }
                match (by.is_empty(), values.is_empty()) {
                    (true, true) => now,
                    (true, false) => now.select(values),
                    (false, _) => now.group_by_stable(keys).agg(values),
                }
            }
            "unnest" | "nest" | "explode" | "implode" | "split" | "unpivot" | "pivot" => reshape::reshape(now.collect().map_err(e)?, s).map_err(at)?.lazy(),
            "sort" => {
                let order: Vec<(String, bool)> = s["by"].as_array().into_iter().flatten().filter_map(|x| Some((x["column"].as_str()?.to_string(), x["desc"] == true))).collect();
                if order.is_empty() {
                    now
                } else {
                    let by: Vec<Expr> = order.iter().map(|(c, _)| col(c.as_str())).collect();
                    now.sort_by_exprs(by, SortMultipleOptions::default().with_order_descending_multi(order.iter().map(|(_, d)| *d)).with_maintain_order(true).with_nulls_last(true))
                }
            }
            "unique" => {
                let cols = names(&s["columns"]);
                now.unique_stable_generic(if cols.is_empty() { None } else { Some(cols.iter().map(|c| col(c.as_str())).collect()) }, UniqueKeepStrategy::First)
            }
            "head" => now.limit(s["n"].as_u64().unwrap_or(10) as IdxSize),
            // The rows of other tables below: their columns by name, what one lacks empty,
            // each column of the type all its values fit.
            "concat" => {
                let mut frames = vec![now.collect().map_err(e)?];
                for t in names(&s["tables"]) {
                    frames.push(read(&t)?);
                }
                let mut all: Vec<(String, DataType)> = Vec::new();
                for f in &frames {
                    for c in f.columns() {
                        if !all.iter().any(|(n, _)| n == c.name().as_str()) {
                            all.push((c.name().to_string(), c.dtype().clone()));
                        }
                    }
                }
                let parts: Vec<LazyFrame> = frames
                    .into_iter()
                    .map(|f| {
                        let cols: Vec<Expr> = all.iter().map(|(n, t)| if f.column(n).is_ok() { col(n.as_str()) } else { lit(NULL).cast(t.clone()).alias(n.as_str()) }).collect();
                        f.lazy().select(cols)
                    })
                    .collect();
                concat(parts, UnionArgs { to_supertypes: true, ..UnionArgs::default() }).map_err(|err| at(err.to_string()))?
            }
            other => return Err(at(format!("{other:?} is no step"))),
        });
    }
    lf.ok_or("the first step is a source")?.collect().map_err(e)
}
