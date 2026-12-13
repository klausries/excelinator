//! A table built anew from itself (the editor's »Umformen«): a struct into its fields
//! and back, a list into rows and back, a text split, columns into rows and back.
//!
//! The same is done by the Python shim (`xlcells._polars_shim.reshape`) on the Polars
//! of the environment: both follow the rules written here, so that both give the same
//! table (gate P2 of the plan for the editor).
//!
//! `spec` is one of
//!
//! ```json
//! {"op": "unnest",  "column": "adresse"}
//! {"op": "nest",    "columns": ["ort", "plz"], "into": "adresse"}
//! {"op": "explode", "column": "posten"}
//! {"op": "explode", "column": "posten", "unnest": true}
//! {"op": "implode", "by": ["nr"]}
//! {"op": "split",   "column": "tags", "sep": ",", "into": "list" | "columns"}
//! {"op": "unpivot", "on": ["jan", "feb"], "variable": "monat", "value": "wert"}
//! {"op": "pivot",   "on": "monat", "values": "wert"}
//! ```
//!
//! - `unnest`: the fields take the struct's place, in its order; a field named as another
//!   column is `<struct>_<field>`.
//! - `nest`: the columns become one struct where the first of them was.
//! - `explode`: a row for each element of the list; an empty list or none gives one row
//!   without a value. With `unnest`, a list of structs: the fields take its place as
//!   `unnest` says, in the same step.
//! - `implode`: a row for each combination of the values of `by`, in the order they come
//!   first; every other column a list of its values there. The columns stay in their order.
//! - `split`: the text at each `sep` (exactly, no space taken away); as a list of texts in
//!   place of the column, or as columns `<column>_1`, `<column>_2` … in its place, as many
//!   as the longest has parts.
//! - `unpivot`: the other columns stay; for each column of `on` in turn, all rows with its
//!   name in `variable` and its value in `value` (whole numbers if all are, numbers if all
//!   are numbers, else text).
//! - `pivot`: a row for each combination of the other columns, in the order they come
//!   first; a column for each value of `on` (as text, in the order they come first) with
//!   the first value of `values` there.

use polars::prelude::*;
use serde_json::Value as J;

fn e(err: PolarsError) -> String {
    err.to_string()
}

fn names(spec: &J, key: &str) -> Result<Vec<String>, String> {
    spec[key].as_array().filter(|a| !a.is_empty()).map(|a| a.iter().filter_map(J::as_str).map(str::to_string).collect()).ok_or_else(|| format!("{} needs `{key}`: a list of columns", spec["op"]))
}

fn name(spec: &J, key: &str) -> Result<String, String> {
    spec[key].as_str().filter(|s| !s.is_empty()).map(str::to_string).ok_or_else(|| format!("{} needs `{key}`", spec["op"]))
}

fn column<'a>(df: &'a DataFrame, c: &str) -> Result<&'a Column, String> {
    df.column(c).map_err(|_| format!("there is no column {c:?}; the columns are {:?}", df.get_column_names()))
}

/// The table `df` built anew as `spec` says (see the module).
pub fn reshape(df: DataFrame, spec: &J) -> Result<DataFrame, String> {
    let order: Vec<String> = df.get_column_names().iter().map(|n| n.to_string()).collect();
    match spec["op"].as_str().unwrap_or("") {
        "unnest" => {
            let c = name(spec, "column")?;
            let s = column(&df, &c)?.as_materialized_series().clone();
            let fields = s.struct_().map_err(|_| format!("{c:?} is no struct: only a struct is opened into its fields"))?.fields_as_series();
            let mut out: Vec<Column> = Vec::new();
            for n in &order {
                if *n != c {
                    out.push(column(&df, n)?.clone());
                    continue;
                }
                for f in &fields {
                    let field = f.name().to_string();
                    let taken = order.iter().any(|o| *o == field && *o != c);
                    out.push(f.clone().with_name(if taken { format!("{c}_{field}") } else { field }.into()).into());
                }
            }
            DataFrame::new(df.height(), out).map_err(e)
        }
        "nest" => {
            let cols = names(spec, "columns")?;
            let into = name(spec, "into")?;
            if order.iter().any(|o| *o == into && !cols.contains(o)) {
                return Err(format!("there is a column {into:?} already"));
            }
            for c in &cols {
                column(&df, c)?;
            }
            let first = order.iter().position(|o| cols.contains(o)).unwrap_or(0);
            let made = df.clone().lazy().select([as_struct(cols.iter().map(|c| col(c.as_str())).collect()).alias(into.as_str())]).collect().map_err(e)?;
            let mut out: Vec<Column> = Vec::new();
            for (k, n) in order.iter().enumerate() {
                if k == first {
                    out.push(column(&made, &into)?.clone());
                }
                if !cols.contains(n) {
                    out.push(column(&df, n)?.clone());
                }
            }
            DataFrame::new(df.height(), out).map_err(e)
        }
        "explode" => {
            let c = name(spec, "column")?;
            let inner = match column(&df, &c)?.dtype() {
                DataType::List(t) | DataType::Array(t, _) => t.as_ref().clone(),
                _ => return Err(format!("{c:?} is no list: only a list is opened into rows")),
            };
            let opened = spec["unnest"] == true;
            if opened && !matches!(inner, DataType::Struct(_)) {
                return Err(format!("{c:?} is a list of {inner}, not of structs: there are no fields to open into columns"));
            }
            let rows = df.explode([c.as_str()], ExplodeOptions { empty_as_null: true, keep_nulls: true }).map_err(e)?;
            if opened { reshape(rows, &serde_json::json!({ "op": "unnest", "column": c })) } else { Ok(rows) }
        }
        "implode" => {
            let by = names(spec, "by")?;
            for c in &by {
                column(&df, c)?;
            }
            let others: Vec<Expr> = order.iter().filter(|o| !by.contains(o)).map(|o| col(o.as_str())).collect();
            if others.is_empty() {
                return Err("every column is a key: nothing is left to gather into lists".into());
            }
            let keys: Vec<Expr> = by.iter().map(|c| col(c.as_str())).collect();
            let out = df.lazy().group_by_stable(keys).agg(others).collect().map_err(e)?;
            out.select(order.iter().map(String::as_str)).map_err(e)
        }
        "split" => {
            let c = name(spec, "column")?;
            let sep = spec["sep"].as_str().filter(|s| !s.is_empty()).ok_or("split needs `sep`: what the parts are separated by")?.to_string();
            if column(&df, &c)?.dtype() != &DataType::String {
                return Err(format!("{c:?} is no text: only a text is split"));
            }
            let listed = df.clone().lazy().with_column(col(c.as_str()).str().split(lit(sep.as_str()))).collect().map_err(e)?;
            if spec["into"].as_str() != Some("columns") {
                return Ok(listed);
            }
            let most = listed.clone().lazy().select([col(c.as_str()).list().len().max()]).collect().map_err(e)?;
            let n = most.columns().first().and_then(|m| m.get(0).ok()).and_then(|v| v.extract::<u64>()).unwrap_or(0) as usize;
            let parts: Vec<Expr> = (0..n).map(|k| col(c.as_str()).list().get(lit(k as i64), true).alias(format!("{c}_{}", k + 1).as_str())).collect();
            let made = listed.lazy().select(parts).collect().map_err(e)?;
            let mut out: Vec<Column> = Vec::new();
            for o in &order {
                if *o == c {
                    out.extend(made.columns().iter().cloned());
                } else {
                    out.push(column(&df, o)?.clone());
                }
            }
            DataFrame::new(df.height(), out).map_err(e)
        }
        "unpivot" => {
            let on = names(spec, "on")?;
            let variable = spec["variable"].as_str().unwrap_or("variable").to_string();
            let value = spec["value"].as_str().unwrap_or("value").to_string();
            let index: Vec<String> = order.iter().filter(|o| !on.contains(o)).cloned().collect();
            for c in &on {
                column(&df, c)?;
            }
            if index.contains(&variable) || index.contains(&value) || variable == value {
                return Err(format!("the columns {variable:?} and {value:?} would stand twice: other names"));
            }
            let types: Vec<DataType> = on.iter().map(|c| column(&df, c).map(|x| x.dtype().clone())).collect::<Result<_, _>>()?;
            let whole = types.iter().all(|t| t.is_integer());
            let numbers = types.iter().all(|t| t.is_primitive_numeric());
            let to = if types.windows(2).all(|w| w.first() == w.get(1)) { types.first().cloned().unwrap_or(DataType::String) } else if whole { DataType::Int64 } else if numbers { DataType::Float64 } else { DataType::String };
            let mut parts = Vec::new();
            for c in &on {
                let mut exprs: Vec<Expr> = index.iter().map(|i| col(i.as_str())).collect();
                exprs.push(lit(c.as_str()).alias(variable.as_str()));
                exprs.push(col(c.as_str()).cast(to.clone()).alias(value.as_str()));
                parts.push(df.clone().lazy().select(exprs));
            }
            concat(parts, UnionArgs::default()).and_then(LazyFrame::collect).map_err(e)
        }
        "pivot" => {
            let on = name(spec, "on")?;
            let values = name(spec, "values")?;
            let index: Vec<String> = order.iter().filter(|o| **o != on && **o != values).cloned().collect();
            column(&df, &values)?;
            let keys = column(&df, &on)?.as_materialized_series().cast(&DataType::String).map_err(e)?.unique_stable().map_err(e)?;
            let keys: Vec<String> = keys.str().map_err(e)?.iter().flatten().map(str::to_string).collect();
            if let Some(clash) = keys.iter().find(|k| index.contains(k)) {
                return Err(format!("a value of {on:?} is {clash:?}, which is a column already"));
            }
            let aggs: Vec<Expr> = keys.iter().map(|k| col(values.as_str()).filter(col(on.as_str()).cast(DataType::String).eq(lit(k.as_str()))).first().alias(k.as_str())).collect();
            if aggs.is_empty() {
                return Err(format!("{on:?} has no values: no column to make"));
            }
            let lf = df.lazy();
            let out = if index.is_empty() { lf.select(aggs) } else { lf.group_by_stable(index.iter().map(|i| col(i.as_str())).collect::<Vec<_>>()).agg(aggs) };
            out.collect().map_err(e)
        }
        other => Err(format!("{other:?} is no way to build a table anew; there are unnest, nest, explode, implode, split, unpivot, pivot")),
    }
}
