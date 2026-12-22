//! Polars expressions as they are written in Python, read into expressions of the
//! Polars in this crate: `pl.col("revenue").rolling_mean(3).over("region")`,
//! `pl.when(pl.col("qty") > 10).then(pl.lit("many")).otherwise(pl.lit("few"))`,
//! `pl.col("name").str.to_uppercase()`, `(pl.col("a") + pl.col("b")) / 2`.
//!
//! What is read: the functions of `pl` and the methods of an expression and of its
//! `str`, `dt`, `list`, `arr`, `struct` and `cat` named in [`METHODS`], with their
//! arguments by place or by name as Python takes them; numbers, texts, `True`, `False`,
//! `None`, lists; the operators `+ - * / // % **`, the comparisons, `& | ^ ~`. A name
//! that is not read is said, with those that are like it.

use polars::prelude::*;

/// What a part of an expression is while it is read.
#[derive(Clone)]
enum V {
    /// The module `pl`.
    Pl,
    Expr(Expr),
    /// The `str`, `dt`, … of an expression.
    Space(Expr, &'static str),
    /// `pl.when(…).then(…)` so far: the pairs, and a condition that waits for its value.
    When(Vec<(Expr, Expr)>, Option<Expr>),
    Int(i64),
    Float(f64),
    Text(String),
    Bool(bool),
    None,
    List(Vec<V>),
    Type(DataType),
}

type R<T> = Result<T, String>;

fn expr(v: V) -> R<Expr> {
    Ok(match v {
        V::Expr(e) => e,
        V::Int(x) => lit(x),
        V::Float(x) => lit(x),
        V::Text(s) => lit(s),
        V::Bool(b) => lit(b),
        V::None => lit(NULL),
        V::When(done, None) => done.into_iter().rev().fold(lit(NULL), |rest, (c, t)| when(c).then(t).otherwise(rest)),
        V::When(_, Some(_)) => return Err("a `when` without its `then`".into()),
        V::List(items) => lit(series(&items)?),
        V::Pl => return Err("`pl` alone is no expression".into()),
        V::Space(_, name) => return Err(format!("`.{name}` alone is no expression: a method of it is missing")),
        V::Type(d) => return Err(format!("the type {d} is no expression")),
    })
}

/// A list of plain values as a series (for `is_in`, `replace`, …).
fn series(items: &[V]) -> R<Series> {
    let name: PlSmallStr = "".into();
    if items.iter().all(|v| matches!(v, V::Int(_) | V::None)) {
        return Ok(Series::new(name, items.iter().map(|v| if let V::Int(x) = v { Some(*x) } else { None }).collect::<Vec<_>>()));
    }
    if items.iter().all(|v| matches!(v, V::Int(_) | V::Float(_) | V::None)) {
        return Ok(Series::new(name, items.iter().map(|v| match v { V::Int(x) => Some(*x as f64), V::Float(x) => Some(*x), _ => None }).collect::<Vec<_>>()));
    }
    if items.iter().all(|v| matches!(v, V::Text(_) | V::None)) {
        return Ok(Series::new(name, items.iter().map(|v| if let V::Text(x) = v { Some(x.clone()) } else { None }).collect::<Vec<_>>()));
    }
    if items.iter().all(|v| matches!(v, V::Bool(_) | V::None)) {
        return Ok(Series::new(name, items.iter().map(|v| if let V::Bool(x) = v { Some(*x) } else { None }).collect::<Vec<_>>()));
    }
    Err("a list holds numbers, or texts, or truth values, not a mixture (lists of expressions go where a function takes several, such as pl.concat_str)".into())
}

/// The arguments of a call: by place, and by name.
struct Args {
    what: String,
    place: Vec<V>,
    named: Vec<(String, V)>,
    /// How many were taken by place, and which by name: what is left over is said.
    used: std::cell::Cell<usize>,
    seen: std::cell::RefCell<Vec<String>>,
}

impl Args {
    fn take(&self, k: usize, name: &str) -> Option<V> {
        if let Some((_, v)) = self.named.iter().find(|(n, _)| n == name) {
            self.seen.borrow_mut().push(name.to_string());
            return Some(v.clone());
        }
        let v = self.place.get(k).cloned();
        if v.is_some() {
            self.used.set(self.used.get().max(k + 1));
        }
        v
    }
    fn need(&self, k: usize, name: &str) -> R<V> {
        self.take(k, name).ok_or_else(|| format!("{} needs `{name}`", self.what))
    }
    fn expr(&self, k: usize, name: &str) -> R<Expr> {
        expr(self.need(k, name)?)
    }
    fn expr_or(&self, k: usize, name: &str, default: Expr) -> R<Expr> {
        self.take(k, name).map_or(Ok(default), expr)
    }
    fn int(&self, k: usize, name: &str, default: Option<i64>) -> R<i64> {
        match (self.take(k, name), default) {
            (Some(V::Int(x)), _) => Ok(x),
            (Some(V::Float(x)), _) if x.fract() == 0.0 => Ok(x as i64),
            (None, Some(d)) => Ok(d),
            (None, None) => Err(format!("{} needs `{name}`", self.what)),
            _ => Err(format!("`{name}` of {} is a whole number", self.what)),
        }
    }
    fn bool(&self, k: usize, name: &str, default: bool) -> R<bool> {
        match self.take(k, name) {
            Some(V::Bool(b)) => Ok(b),
            None => Ok(default),
            _ => Err(format!("`{name}` of {} is True or False", self.what)),
        }
    }
    fn text(&self, k: usize, name: &str) -> R<String> {
        match self.need(k, name)? {
            V::Text(s) => Ok(s),
            _ => Err(format!("`{name}` of {} is a text", self.what)),
        }
    }
    fn text_or(&self, k: usize, name: &str, default: &str) -> R<String> {
        match self.take(k, name) {
            Some(V::Text(s)) => Ok(s),
            None | Some(V::None) => Ok(default.to_string()),
            _ => Err(format!("`{name}` of {} is a text", self.what)),
        }
    }
    fn dtype(&self, k: usize, name: &str) -> R<DataType> {
        match self.need(k, name)? {
            V::Type(d) => Ok(d),
            _ => Err(format!("`{name}` of {} is a type such as pl.Int64", self.what)),
        }
    }
    /// All arguments by place as expressions; a list in the first place is its items,
    /// a text the column of that name.
    fn exprs(&self) -> R<Vec<Expr>> {
        self.used.set(self.place.len());
        let items: Vec<V> = match self.place.as_slice() {
            [V::List(items)] => items.clone(),
            other => other.to_vec(),
        };
        items.into_iter().map(|v| if let V::Text(name) = v { Ok(col(name)) } else { expr(v) }).collect()
    }
    /// Nothing was given that the call does not take.
    fn done(&self) -> R<()> {
        if self.used.get() < self.place.len() {
            return Err(format!("{} takes {} arguments by place, not {}", self.what, self.used.get(), self.place.len()));
        }
        match self.named.iter().find(|(n, _)| !self.seen.borrow().contains(n)) {
            Some((n, _)) => Err(format!("{} takes no `{n}`", self.what)),
            None => Ok(()),
        }
    }
}

fn window(a: &Args) -> R<RollingOptionsFixedWindow> {
    let size = a.int(0, "window_size", None)? as usize;
    let min = match a.take(2, "min_samples").or_else(|| a.take(9, "min_periods")) {
        Some(V::Int(x)) => x as usize,
        _ => size,
    };
    Ok(RollingOptionsFixedWindow { window_size: size, min_periods: min, weights: None, center: a.bool(3, "center", false)?, fn_params: None })
}

fn sorted(a: &Args) -> R<SortOptions> {
    Ok(SortOptions::default().with_order_descending(a.bool(0, "descending", false)?).with_nulls_last(a.bool(1, "nulls_last", false)?))
}

fn unit(text: &str) -> R<TimeUnit> {
    match text {
        "ns" => Ok(TimeUnit::Nanoseconds),
        "us" => Ok(TimeUnit::Microseconds),
        "ms" => Ok(TimeUnit::Milliseconds),
        other => Err(format!("{other:?} is no unit of time; there are ns, us and ms")),
    }
}

fn parsing(a: &Args, k: usize) -> R<StrptimeOptions> {
    let format = match a.take(k, "format") {
        Some(V::Text(f)) => Some(f.into()),
        _ => None,
    };
    Ok(StrptimeOptions { format, strict: a.bool(9, "strict", true)?, exact: a.bool(9, "exact", true)?, cache: true })
}

/// The methods read, as `space.name` (the space empty for those of an expression itself).
pub const METHODS: &[&str] = &[
    ".alias", ".cast", ".sum", ".mean", ".median", ".min", ".max", ".std", ".var", ".count", ".len", ".n_unique", ".null_count", ".first", ".last", ".product", ".quantile", ".mode", ".any", ".all",
    ".abs", ".sqrt", ".cbrt", ".exp", ".log", ".log10", ".log1p", ".pow", ".sign", ".round", ".round_sig_figs", ".floor", ".ceil", ".clip", ".sin", ".cos", ".tan", ".arcsin", ".arccos", ".arctan", ".sinh", ".cosh", ".tanh", ".degrees", ".radians",
    ".is_null", ".is_not_null", ".is_nan", ".is_not_nan", ".is_finite", ".is_infinite", ".is_in", ".is_between", ".is_duplicated", ".is_unique", ".is_first_distinct", ".is_last_distinct", ".not_", ".eq", ".ne", ".lt", ".le", ".gt", ".ge", ".and_", ".or_", ".xor",
    ".add", ".sub", ".mul", ".truediv", ".floordiv", ".mod", ".neg",
    ".fill_null", ".fill_nan", ".forward_fill", ".backward_fill", ".interpolate", ".replace", ".replace_strict", ".shift", ".diff", ".pct_change", ".cum_sum", ".cum_prod", ".cum_min", ".cum_max", ".cum_count",
    ".rolling_mean", ".rolling_sum", ".rolling_min", ".rolling_max", ".rolling_std", ".rolling_var", ".rolling_median", ".ewm_mean", ".rank", ".over", ".sort", ".reverse", ".skew", ".kurtosis", ".rle_id",
    ".when", ".then", ".otherwise",
    "str.len_chars", "str.len_bytes", "str.to_uppercase", "str.to_lowercase", "str.strip_chars", "str.strip_chars_start", "str.strip_chars_end", "str.strip_prefix", "str.strip_suffix", "str.starts_with", "str.ends_with", "str.contains", "str.find",
    "str.replace", "str.replace_all", "str.slice", "str.head", "str.tail", "str.split", "str.zfill", "str.pad_start", "str.pad_end", "str.extract", "str.extract_all", "str.count_matches", "str.reverse", "str.to_integer", "str.to_date", "str.to_datetime",
    "str.to_time", "str.strptime", "str.to_decimal", "str.join", "str.json_decode",
    "dt.year", "dt.month", "dt.day", "dt.hour", "dt.minute", "dt.second", "dt.millisecond", "dt.microsecond", "dt.nanosecond", "dt.weekday", "dt.week", "dt.ordinal_day", "dt.quarter", "dt.iso_year", "dt.is_leap_year", "dt.days_in_month", "dt.date",
    "dt.time", "dt.to_string", "dt.strftime", "dt.truncate", "dt.round", "dt.offset_by", "dt.month_start", "dt.month_end", "dt.total_days", "dt.total_hours", "dt.total_minutes", "dt.total_seconds", "dt.total_milliseconds", "dt.timestamp", "dt.epoch",
    "dt.cast_time_unit", "dt.replace_time_zone", "dt.convert_time_zone",
    "list.len", "list.sum", "list.mean", "list.median", "list.min", "list.max", "list.std", "list.var", "list.get", "list.first", "list.last", "list.join", "list.sort", "list.slice", "list.head", "list.tail", "list.contains",
    "list.arg_min", "list.arg_max", "list.to_array",
    "arr.len", "arr.sum", "arr.mean", "arr.median", "arr.min", "arr.max", "arr.std", "arr.var", "arr.get", "arr.join", "arr.sort", "arr.to_list", "arr.arg_min", "arr.arg_max",
    "struct.field", "cat.get_categories", "cat.len_chars", "cat.len_bytes",
];

/// The functions of `pl` read.
pub const FUNCTIONS: &[&str] = &["col", "lit", "when", "len", "sum", "mean", "median", "min", "max", "first", "last", "count", "n_unique", "concat_str", "coalesce", "max_horizontal", "min_horizontal", "sum_horizontal", "mean_horizontal", "struct", "concat_list", "int_range", "all_horizontal", "any_horizontal"];

fn like<'a>(name: &str, among: impl Iterator<Item = &'a str>) -> String {
    let near: Vec<&str> = among.filter(|m| m.contains(name) || name.contains(m.trim_start_matches('.')) || m.chars().zip(name.chars()).take_while(|(a, b)| a == b).count() >= 4).take(8).collect();
    if near.is_empty() { String::new() } else { format!("; like it there are {}", near.join(", ")) }
}

fn function(name: &str, a: &Args) -> R<V> {
    let one = |f: fn(Expr) -> Expr| -> R<Expr> { Ok(f(col(a.text(0, "name")?))) };
    let e = match name {
        "col" => col(a.text(0, "name")?),
        "lit" => expr(a.need(0, "value")?)?,
        "when" => return Ok(V::When(Vec::new(), Some(a.expr(0, "predicate")?))),
        "len" | "count" if a.place.is_empty() => len(),
        "sum" => one(Expr::sum)?,
        "mean" => one(Expr::mean)?,
        "median" => one(Expr::median)?,
        "min" => one(Expr::min)?,
        "max" => one(Expr::max)?,
        "first" => one(Expr::first)?,
        "last" => one(Expr::last)?,
        "count" => one(Expr::count)?,
        "n_unique" => one(Expr::n_unique)?,
        "concat_str" => {
            let (sep, ignore) = (a.text_or(9, "separator", "")?, a.bool(9, "ignore_nulls", false)?);
            concat_str(a.exprs()?, &sep, ignore)
        }
        "coalesce" => coalesce(&a.exprs()?),
        "max_horizontal" => polars::lazy::dsl::max_horizontal(a.exprs()?).map_err(|e| e.to_string())?,
        "min_horizontal" => polars::lazy::dsl::min_horizontal(a.exprs()?).map_err(|e| e.to_string())?,
        "sum_horizontal" => polars::lazy::dsl::sum_horizontal(a.exprs()?, true).map_err(|e| e.to_string())?,
        "mean_horizontal" => polars::lazy::dsl::mean_horizontal(a.exprs()?, true).map_err(|e| e.to_string())?,
        "all_horizontal" => polars::lazy::dsl::all_horizontal(a.exprs()?).map_err(|e| e.to_string())?,
        "any_horizontal" => polars::lazy::dsl::any_horizontal(a.exprs()?).map_err(|e| e.to_string())?,
        "struct" => as_struct(a.exprs()?),
        "concat_list" => concat_list(a.exprs()?).map_err(|e| e.to_string())?,
        "int_range" => {
            let (first, second) = (a.expr(0, "start")?, a.take(1, "end"));
            let (start, end) = match second {
                Some(end) => (first, expr(end)?),
                None => (lit(0), first),
            };
            int_range(start, end, a.int(2, "step", Some(1))?, DataType::Int64)
        }
        other => return Err(format!("pl.{other} is not read here{}", like(other, FUNCTIONS.iter().copied()))),
    };
    a.done()?;
    Ok(V::Expr(e))
}

fn method(x: Expr, space: &'static str, name: &str, a: &Args) -> R<V> {
    let s = |e: PolarsError| e.to_string();
    let every = || lit("1d");
    let e = match (space, name) {
        ("", "alias") => x.alias(a.text(0, "name")?),
        ("", "cast") => {
            let to = a.dtype(0, "dtype")?;
            if a.bool(1, "strict", true)? { x.strict_cast(to) } else { x.cast(to) }
        }
        ("", "sum") => x.sum(),
        ("", "mean") => x.mean(),
        ("", "median") => x.median(),
        ("", "min") => x.min(),
        ("", "max") => x.max(),
        ("", "std") => x.std(a.int(0, "ddof", Some(1))? as u8),
        ("", "var") => x.var(a.int(0, "ddof", Some(1))? as u8),
        ("", "count") => x.count(),
        ("", "len") => x.len(),
        ("", "n_unique") => x.n_unique(),
        ("", "null_count") => x.null_count(),
        ("", "first") => x.first(),
        ("", "last") => x.last(),
        ("", "product") => x.product(),
        ("", "quantile") => x.quantile(a.expr(0, "quantile")?, QuantileMethod::Linear),
        ("", "mode") => x.mode(true),
        ("", "any") => x.any(a.bool(0, "ignore_nulls", true)?),
        ("", "all") => x.all(a.bool(0, "ignore_nulls", true)?),
        ("", "abs") => x.abs(),
        ("", "sqrt") => x.sqrt(),
        ("", "cbrt") => x.cbrt(),
        ("", "exp") => x.exp(),
        ("", "log") => x.log(a.expr_or(0, "base", lit(std::f64::consts::E))?),
        ("", "log10") => x.log(lit(10.0)),
        ("", "log1p") => x.log1p(),
        ("", "pow") => x.pow(a.expr(0, "exponent")?),
        ("", "sign") => x.sign(),
        ("", "round") => x.round(a.int(0, "decimals", Some(0))? as u32, RoundMode::default()),
        ("", "round_sig_figs") => x.round_sig_figs(a.int(0, "digits", None)? as i32),
        ("", "floor") => x.floor(),
        ("", "ceil") => x.ceil(),
        ("", "clip") => {
            let (lo, hi) = (a.take(0, "lower_bound"), a.take(1, "upper_bound"));
            match (lo, hi) {
                (Some(lo), Some(hi)) => x.clip(expr(lo)?, expr(hi)?),
                (Some(lo), None) => x.clip_min(expr(lo)?),
                (None, Some(hi)) => x.clip_max(expr(hi)?),
                (None, None) => x,
            }
        }
        ("", "sin") => x.sin(),
        ("", "cos") => x.cos(),
        ("", "tan") => x.tan(),
        ("", "arcsin") => x.arcsin(),
        ("", "arccos") => x.arccos(),
        ("", "arctan") => x.arctan(),
        ("", "sinh") => x.sinh(),
        ("", "cosh") => x.cosh(),
        ("", "tanh") => x.tanh(),
        ("", "degrees") => x.degrees(),
        ("", "radians") => x.radians(),
        ("", "is_null") => x.is_null(),
        ("", "is_not_null") => x.is_not_null(),
        ("", "is_nan") => x.is_nan(),
        ("", "is_not_nan") => x.is_not_nan(),
        ("", "is_finite") => x.is_finite(),
        ("", "is_infinite") => x.is_infinite(),
        ("", "is_in") => {
            // A list of values is one collection to look in (not a value per row).
            let other = match a.need(0, "other")? {
                V::List(items) => lit(series(&items)?).implode(false),
                other => expr(other)?,
            };
            x.is_in(other, a.bool(1, "nulls_equal", false)?)
        }
        ("", "is_between") => {
            let closed = match a.text_or(2, "closed", "both")?.as_str() {
                "both" => ClosedInterval::Both,
                "left" => ClosedInterval::Left,
                "right" => ClosedInterval::Right,
                "none" => ClosedInterval::None,
                other => return Err(format!("closed is both, left, right or none, not {other:?}")),
            };
            x.is_between(a.expr(0, "lower_bound")?, a.expr(1, "upper_bound")?, closed)
        }
        ("", "is_duplicated") => x.is_duplicated(),
        ("", "is_unique") => x.is_unique(),
        ("", "is_first_distinct") => x.is_first_distinct(),
        ("", "is_last_distinct") => x.is_last_distinct(),
        ("", "not_") => x.not(),
        ("", "eq") => x.eq(a.expr(0, "other")?),
        ("", "ne") => x.neq(a.expr(0, "other")?),
        ("", "lt") => x.lt(a.expr(0, "other")?),
        ("", "le") => x.lt_eq(a.expr(0, "other")?),
        ("", "gt") => x.gt(a.expr(0, "other")?),
        ("", "ge") => x.gt_eq(a.expr(0, "other")?),
        ("", "and_") => x.and(a.expr(0, "other")?),
        ("", "or_") => x.or(a.expr(0, "other")?),
        ("", "xor") => x.xor(a.expr(0, "other")?),
        ("", "add") => x + a.expr(0, "other")?,
        ("", "sub") => x - a.expr(0, "other")?,
        ("", "mul") => x * a.expr(0, "other")?,
        ("", "truediv") => x.true_div(a.expr(0, "other")?),
        ("", "floordiv") => x.floor_div(a.expr(0, "other")?),
        ("", "mod") => x % a.expr(0, "other")?,
        ("", "neg") => lit(0) - x,
        ("", "fill_null") => match a.take(1, "strategy") {
            Some(V::Text(how)) => x.fill_null_with_strategy(match how.as_str() {
                "forward" => FillNullStrategy::Forward(None),
                "backward" => FillNullStrategy::Backward(None),
                "mean" => FillNullStrategy::Mean,
                "min" => FillNullStrategy::Min,
                "max" => FillNullStrategy::Max,
                "zero" => FillNullStrategy::Zero,
                "one" => FillNullStrategy::One,
                other => return Err(format!("the strategy is forward, backward, mean, min, max, zero or one, not {other:?}")),
            }),
            _ => x.fill_null(a.expr(0, "value")?),
        },
        ("", "fill_nan") => x.fill_nan(a.expr(0, "value")?),
        ("", "forward_fill") => x.fill_null_with_strategy(FillNullStrategy::Forward(None)),
        ("", "backward_fill") => x.fill_null_with_strategy(FillNullStrategy::Backward(None)),
        ("", "interpolate") => x.interpolate(InterpolationMethod::Linear),
        ("", "replace") => x.replace(a.expr(0, "old")?, a.expr(1, "new")?),
        ("", "replace_strict") => {
            let (old, new) = (a.expr(0, "old")?, a.expr(1, "new")?);
            let default = a.take(2, "default").map(expr).transpose()?;
            let to = match a.take(3, "return_dtype") {
                Some(V::Type(d)) => Some(d),
                _ => None,
            };
            x.replace_strict(old, new, default, to)
        }
        ("", "shift") => match a.take(1, "fill_value") {
            Some(fill) => x.shift_and_fill(a.expr_or(0, "n", lit(1))?, expr(fill)?),
            None => x.shift(a.expr_or(0, "n", lit(1))?),
        },
        ("", "diff") => x.diff(a.expr_or(0, "n", lit(1))?, polars::series::ops::NullBehavior::Ignore),
        ("", "pct_change") => x.pct_change(a.expr_or(0, "n", lit(1))?),
        ("", "cum_sum") => x.cum_sum(a.bool(0, "reverse", false)?),
        ("", "cum_prod") => x.cum_prod(a.bool(0, "reverse", false)?),
        ("", "cum_min") => x.cum_min(a.bool(0, "reverse", false)?),
        ("", "cum_max") => x.cum_max(a.bool(0, "reverse", false)?),
        ("", "cum_count") => x.cum_count(a.bool(0, "reverse", false)?),
        ("", "rolling_mean") => x.rolling_mean(window(a)?),
        ("", "rolling_sum") => x.rolling_sum(window(a)?),
        ("", "rolling_min") => x.rolling_min(window(a)?),
        ("", "rolling_max") => x.rolling_max(window(a)?),
        ("", "rolling_std") => x.rolling_std(window(a)?),
        ("", "rolling_var") => x.rolling_var(window(a)?),
        ("", "rolling_median") => x.rolling_median(window(a)?),
        ("", "ewm_mean") => {
            let o = EWMOptions::default();
            let o = match (a.take(9, "span"), a.take(9, "alpha"), a.take(9, "com"), a.take(9, "half_life")) {
                (Some(V::Int(n)), ..) => o.and_span(n as usize),
                (Some(V::Float(n)), ..) => o.and_span(n as usize),
                (_, Some(V::Float(x)), ..) => EWMOptions { alpha: x, ..o },
                (_, _, Some(V::Float(x)), _) => o.and_com(x),
                (_, _, Some(V::Int(x)), _) => o.and_com(x as f64),
                (_, _, _, Some(V::Float(x))) => o.and_half_life(x),
                (_, _, _, Some(V::Int(x))) => o.and_half_life(x as f64),
                _ => return Err("ewm_mean needs one of span, alpha, com, half_life (by name)".into()),
            };
            x.ewm_mean(o)
        }
        ("", "rank") => {
            let how = match a.text_or(0, "method", "average")?.as_str() {
                "average" => RankMethod::Average,
                "min" => RankMethod::Min,
                "max" => RankMethod::Max,
                "dense" => RankMethod::Dense,
                "ordinal" => RankMethod::Ordinal,
                other => return Err(format!("the method of a rank is average, min, max, dense or ordinal, not {other:?}")),
            };
            x.rank(RankOptions { method: how, descending: a.bool(1, "descending", false)? }, None)
        }
        ("", "over") => x.over(a.exprs()?).map_err(s)?,
        ("", "sort") => x.sort(sorted(a)?),
        ("", "reverse") => x.reverse(),
        ("", "skew") => x.skew(a.bool(0, "bias", true)?),
        ("", "kurtosis") => x.kurtosis(a.bool(0, "fisher", true)?, a.bool(1, "bias", true)?),
        ("", "rle_id") => x.rle_id(),

        ("str", "len_chars") => x.str().len_chars(),
        ("str", "len_bytes") => x.str().len_bytes(),
        ("str", "to_uppercase") => x.str().to_uppercase(),
        ("str", "to_lowercase") => x.str().to_lowercase(),
        ("str", "strip_chars") => x.str().strip_chars(a.expr_or(0, "characters", lit(NULL))?),
        ("str", "strip_chars_start") => x.str().strip_chars_start(a.expr_or(0, "characters", lit(NULL))?),
        ("str", "strip_chars_end") => x.str().strip_chars_end(a.expr_or(0, "characters", lit(NULL))?),
        ("str", "strip_prefix") => x.str().strip_prefix(a.expr(0, "prefix")?),
        ("str", "strip_suffix") => x.str().strip_suffix(a.expr(0, "suffix")?),
        ("str", "starts_with") => x.str().starts_with(a.expr(0, "prefix")?),
        ("str", "ends_with") => x.str().ends_with(a.expr(0, "suffix")?),
        ("str", "contains") => {
            let pattern = a.expr(0, "pattern")?;
            if a.bool(1, "literal", false)? { x.str().contains_literal(pattern) } else { x.str().contains(pattern, a.bool(2, "strict", true)?) }
        }
        ("str", "find") => {
            let pattern = a.expr(0, "pattern")?;
            if a.bool(1, "literal", false)? { x.str().find_literal(pattern) } else { x.str().find(pattern, a.bool(2, "strict", true)?) }
        }
        ("str", "replace") => x.str().replace(a.expr(0, "pattern")?, a.expr(1, "value")?, a.bool(2, "literal", false)?),
        ("str", "replace_all") => x.str().replace_all(a.expr(0, "pattern")?, a.expr(1, "value")?, a.bool(2, "literal", false)?),
        ("str", "slice") => x.str().slice(a.expr(0, "offset")?, a.expr_or(1, "length", lit(NULL))?),
        ("str", "head") => x.str().head(a.expr(0, "n")?),
        ("str", "tail") => x.str().tail(a.expr(0, "n")?),
        ("str", "split") => x.str().split(a.expr(0, "by")?),
        ("str", "zfill") => x.str().zfill(a.expr(0, "length")?),
        ("str", "pad_start") => x.str().pad_start(a.expr(0, "length")?, a.text_or(1, "fill_char", " ")?.chars().next().unwrap_or(' ')),
        ("str", "pad_end") => x.str().pad_end(a.expr(0, "length")?, a.text_or(1, "fill_char", " ")?.chars().next().unwrap_or(' ')),
        ("str", "extract") => x.str().extract(a.expr(0, "pattern")?, a.int(1, "group_index", Some(1))? as usize),
        ("str", "extract_all") => x.str().extract_all(a.expr(0, "pattern")?),
        ("str", "count_matches") => x.str().count_matches(a.expr(0, "pattern")?, a.bool(1, "literal", false)?),
        ("str", "reverse") => x.str().reverse(),
        ("str", "to_integer") => x.str().to_integer(a.expr_or(9, "base", lit(10))?, None, a.bool(9, "strict", true)?),
        ("str", "to_date") => x.str().to_date(parsing(a, 0)?),
        ("str", "to_datetime") => {
            let tu = match a.take(9, "time_unit") {
                Some(V::Text(u)) => Some(unit(&u)?),
                _ => None,
            };
            let tz = match a.take(9, "time_zone") {
                Some(V::Text(z)) => TimeZone::opt_try_new(Some(z)).map_err(s)?,
                _ => None,
            };
            x.str().to_datetime(tu, tz, parsing(a, 0)?, lit("raise"))
        }
        ("str", "to_time") => x.str().to_time(parsing(a, 0)?),
        ("str", "strptime") => x.str().strptime(a.dtype(0, "dtype")?, parsing(a, 1)?, lit("raise")),
        ("str", "to_decimal") => x.str().to_decimal(a.int(9, "scale", Some(2))? as usize),
        ("str", "join") => x.str().join(&a.text_or(0, "delimiter", "")?, a.bool(1, "ignore_nulls", true)?),
        ("str", "json_decode") => x.str().json_decode(a.dtype(0, "dtype")?),

        ("dt", "year") => x.dt().year(),
        ("dt", "month") => x.dt().month(),
        ("dt", "day") => x.dt().day(),
        ("dt", "hour") => x.dt().hour(),
        ("dt", "minute") => x.dt().minute(),
        ("dt", "second") => x.dt().second(),
        ("dt", "millisecond") => x.dt().millisecond(),
        ("dt", "microsecond") => x.dt().microsecond(),
        ("dt", "nanosecond") => x.dt().nanosecond(),
        ("dt", "weekday") => x.dt().weekday(),
        ("dt", "week") => x.dt().week(),
        ("dt", "ordinal_day") => x.dt().ordinal_day(),
        ("dt", "quarter") => x.dt().quarter(),
        ("dt", "iso_year") => x.dt().iso_year(),
        ("dt", "is_leap_year") => x.dt().is_leap_year(),
        ("dt", "days_in_month") => x.dt().days_in_month(),
        ("dt", "date") => x.dt().date(),
        ("dt", "time") => x.dt().time(),
        ("dt", "to_string") | ("dt", "strftime") => x.dt().to_string(&a.text_or(0, "format", "iso")?),
        ("dt", "truncate") => x.dt().truncate(a.expr_or(0, "every", every())?),
        ("dt", "round") => x.dt().round(a.expr_or(0, "every", every())?),
        ("dt", "offset_by") => x.dt().offset_by(a.expr(0, "by")?),
        ("dt", "month_start") => x.dt().month_start(),
        ("dt", "month_end") => x.dt().month_end(),
        ("dt", "total_days") => x.dt().total_days(a.bool(9, "fractional", false)?),
        ("dt", "total_hours") => x.dt().total_hours(a.bool(9, "fractional", false)?),
        ("dt", "total_minutes") => x.dt().total_minutes(a.bool(9, "fractional", false)?),
        ("dt", "total_seconds") => x.dt().total_seconds(a.bool(9, "fractional", false)?),
        ("dt", "total_milliseconds") => x.dt().total_milliseconds(a.bool(9, "fractional", false)?),
        ("dt", "timestamp") | ("dt", "epoch") => x.dt().timestamp(unit(&a.text_or(0, "time_unit", "us")?)?),
        ("dt", "cast_time_unit") => x.dt().cast_time_unit(unit(&a.text(0, "time_unit")?)?),
        ("dt", "replace_time_zone") => {
            let tz = match a.take(0, "time_zone") {
                Some(V::Text(z)) => TimeZone::opt_try_new(Some(z)).map_err(s)?,
                _ => None,
            };
            x.dt().replace_time_zone(tz, lit("raise"), NonExistent::Raise)
        }
        ("dt", "convert_time_zone") => x.dt().convert_time_zone(TimeZone::opt_try_new(Some(a.text(0, "time_zone")?)).map_err(s)?.ok_or("convert_time_zone needs a time zone")?),

        ("list", "len") => x.list().len(),
        ("list", "sum") => x.list().sum(),
        ("list", "mean") => x.list().mean(),
        ("list", "median") => x.list().median(),
        ("list", "min") => x.list().min(),
        ("list", "max") => x.list().max(),
        ("list", "std") => x.list().std(a.int(0, "ddof", Some(1))? as u8),
        ("list", "var") => x.list().var(a.int(0, "ddof", Some(1))? as u8),
        ("list", "get") => x.list().get(a.expr(0, "index")?, a.bool(1, "null_on_oob", true)?),
        ("list", "first") => x.list().first(),
        ("list", "last") => x.list().last(),
        ("list", "join") => x.list().join(a.expr_or(0, "separator", lit(""))?, a.bool(1, "ignore_nulls", true)?),
        ("list", "sort") => x.list().sort(sorted(a)?),
        ("list", "slice") => x.list().slice(a.expr(0, "offset")?, a.expr_or(1, "length", lit(NULL))?),
        ("list", "head") => x.list().head(a.expr_or(0, "n", lit(5))?),
        ("list", "tail") => x.list().tail(a.expr_or(0, "n", lit(5))?),
        ("list", "contains") => x.list().contains(a.expr(0, "item")?, a.bool(1, "nulls_equal", true)?),
        ("list", "arg_min") => x.list().arg_min(),
        ("list", "arg_max") => x.list().arg_max(),
        ("list", "to_array") => x.list().to_array(a.int(0, "width", None)? as usize),

        ("arr", "len") => x.arr().len(),
        ("arr", "sum") => x.arr().sum(),
        ("arr", "mean") => x.arr().mean(),
        ("arr", "median") => x.arr().median(),
        ("arr", "min") => x.arr().min(),
        ("arr", "max") => x.arr().max(),
        ("arr", "std") => x.arr().std(a.int(0, "ddof", Some(1))? as u8),
        ("arr", "var") => x.arr().var(a.int(0, "ddof", Some(1))? as u8),
        ("arr", "get") => x.arr().get(a.expr(0, "index")?, a.bool(1, "null_on_oob", true)?),
        ("arr", "join") => x.arr().join(a.expr_or(0, "separator", lit(""))?, a.bool(1, "ignore_nulls", true)?),
        ("arr", "sort") => x.arr().sort(sorted(a)?),
        ("arr", "to_list") => x.arr().to_list(),
        ("arr", "arg_min") => x.arr().arg_min(),
        ("arr", "arg_max") => x.arr().arg_max(),

        ("struct", "field") => x.struct_().field_by_name(&a.text(0, "name")?),
        ("cat", "get_categories") => x.cat().get_categories(),
        ("cat", "len_chars") => x.cat().len_chars(),
        ("cat", "len_bytes") => x.cat().len_bytes(),

        _ => {
            let full = format!("{space}.{name}");
            return Err(format!("the method {} is not read here{}", if space.is_empty() { format!(".{name}") } else { full.clone() }, like(&full, METHODS.iter().copied())));
        }
    };
    a.done()?;
    Ok(V::Expr(e))
}

/// A type as `pl` names it (`pl.Int64`, `pl.Utf8`), or with arguments (`pl.List(pl.Int64)`).
fn dtype(name: &str, a: Option<&Args>) -> Option<R<DataType>> {
    let simple = match name {
        "Utf8" | "String" => "String",
        "Boolean" | "Int8" | "Int16" | "Int32" | "Int64" | "Int128" | "UInt8" | "UInt16" | "UInt32" | "UInt64" | "Float32" | "Float64" | "Binary" | "Date" | "Time" | "Null" | "Categorical" | "Datetime" | "Duration" | "Decimal" | "List" | "Array" | "Struct" | "Enum" => name,
        _ => return None,
    };
    let Some(a) = a else { return Some(crate::types::type_of(if simple == "Decimal" { "Decimal(38, 2)" } else { simple })) };
    let text = |v: &V| match v {
        V::Text(s) => Ok(s.clone()),
        V::Int(x) => Ok(x.to_string()),
        V::Type(d) => Ok(crate::types::type_text(d)),
        V::List(items) => Ok(items.iter().filter_map(|v| if let V::Text(s) = v { Some(s.clone()) } else { None }).collect::<Vec<_>>().join(", ")),
        _ => Err(format!("pl.{name} takes units, zones, numbers and types")),
    };
    Some((|| {
        let mut parts: Vec<String> = a.place.iter().map(text).collect::<R<_>>()?;
        parts.extend(a.named.iter().map(|(_, v)| text(v)).collect::<R<Vec<_>>>()?);
        crate::types::type_of(&format!("{simple}({})", parts.join(", ")))
    })())
}

#[derive(Clone, Debug, PartialEq)]
enum Tok {
    Name(String),
    Int(i64),
    Float(f64),
    Text(String),
    Sym(&'static str),
}

const SYMBOLS: &[&str] = &["**", "//", "==", "!=", "<=", ">=", "(", ")", "[", "]", ",", ".", "+", "-", "*", "/", "%", "<", ">", "&", "|", "^", "~", "="];

fn tokens(text: &str) -> R<Vec<(Tok, usize)>> {
    let c: Vec<char> = text.chars().collect();
    let (mut out, mut i) = (Vec::new(), 0);
    while i < c.len() {
        let at = i;
        if c[i].is_whitespace() {
            i += 1;
        } else if matches!(c[i], 'r' | 'R') && matches!(c.get(i + 1), Some('"') | Some('\'')) {
            // A raw text (r'\d+'): what stands between the quotes, as it stands.
            let quote = c[i + 1];
            let end = (i + 2..c.len()).find(|&k| c[k] == quote).ok_or_else(|| format!("the text that begins at character {} does not end", at + 1))?;
            out.push((Tok::Text(c[i + 2..end].iter().collect()), at));
            i = end + 1;
        } else if c[i].is_alphabetic() || c[i] == '_' {
            while i < c.len() && (c[i].is_alphanumeric() || c[i] == '_') {
                i += 1;
            }
            out.push((Tok::Name(c[at..i].iter().collect()), at));
        } else if c[i].is_ascii_digit() || (c[i] == '.' && c.get(i + 1).is_some_and(|d| d.is_ascii_digit())) {
            while i < c.len() && (c[i].is_ascii_digit() || c[i] == '_' || c[i] == '.' || c[i] == 'e' || c[i] == 'E' || ((c[i] == '-' || c[i] == '+') && matches!(c[i - 1], 'e' | 'E'))) {
                i += 1;
            }
            let t: String = c[at..i].iter().filter(|x| **x != '_').collect();
            out.push((if t.contains(['.', 'e', 'E']) { Tok::Float(t.parse().map_err(|_| format!("{t:?} is no number"))?) } else { Tok::Int(t.parse().map_err(|_| format!("{t:?} is no whole number"))?) }, at));
        } else if c[i] == '"' || c[i] == '\'' {
            let (quote, mut s) = (c[i], String::new());
            i += 1;
            loop {
                match c.get(i) {
                    None => return Err(format!("the text that begins at character {} does not end", at + 1)),
                    Some(&q) if q == quote => break,
                    Some('\\') => {
                        i += 1;
                        s.push(match c.get(i) {
                            Some('n') => '\n',
                            Some('t') => '\t',
                            Some(&other) => other,
                            None => '\\',
                        });
                    }
                    Some(&other) => s.push(other),
                }
                i += 1;
            }
            i += 1;
            out.push((Tok::Text(s), at));
        } else {
            let rest: String = c[i..].iter().take(2).collect();
            let sym = SYMBOLS.iter().find(|s| rest.starts_with(**s)).ok_or_else(|| format!("{:?} at character {} is not understood", c[i], at + 1))?;
            i += sym.len();
            out.push((Tok::Sym(sym), at));
        }
    }
    Ok(out)
}

/// How deep an expression may nest, and how many parts it may have: more than anyone writes,
/// and little enough for the stack of a thread (reading, running and dropping it recurse).
const MAX_DEPTH: usize = 100;
const MAX_PARTS: usize = 5_000;

struct Parser {
    t: Vec<(Tok, usize)>,
    i: usize,
    depth: usize,
}

impl Parser {
    fn peek(&self) -> Option<&Tok> {
        self.t.get(self.i).map(|t| &t.0)
    }
    fn at(&self) -> String {
        match self.t.get(self.i) {
            Some((_, k)) => format!("at character {}", k + 1),
            None => "at the end".into(),
        }
    }
    fn sym(&mut self, s: &str) -> bool {
        if self.peek() == Some(&Tok::Sym(SYMBOLS.iter().find(|x| **x == s).copied().unwrap_or(""))) {
            self.i += 1;
            return true;
        }
        false
    }
    fn expect(&mut self, s: &str) -> R<()> {
        if self.sym(s) { Ok(()) } else { Err(format!("a {s:?} is missing {}", self.at())) }
    }

    /// Operators of one rank, joined from the left.
    fn rank(&mut self, ops: &[&str], next: fn(&mut Parser) -> R<V>) -> R<V> {
        let mut left = next(self)?;
        while let Some(op) = ops.iter().find(|o| self.peek() == Some(&Tok::Sym(SYMBOLS.iter().find(|x| x == o).copied().unwrap_or("")))).copied() {
            self.i += 1;
            let (a, b) = (expr(left)?, expr(next(self)?)?);
            left = V::Expr(match op {
                "==" => a.eq(b),
                "!=" => a.neq(b),
                "<" => a.lt(b),
                "<=" => a.lt_eq(b),
                ">" => a.gt(b),
                ">=" => a.gt_eq(b),
                "|" => a.or(b),
                "^" => a.xor(b),
                "&" => a.and(b),
                "+" => a + b,
                "-" => a - b,
                "*" => a * b,
                // As in Python: a division of whole numbers gives a fraction.
                "/" => a.true_div(b),
                "//" => a.floor_div(b),
                _ => a % b,
            });
        }
        Ok(left)
    }
    // As Python ranks them: a comparison binds less than `|`, `^`, `&`.
    fn compare(&mut self) -> R<V> {
        self.rank(&["==", "!=", "<=", ">=", "<", ">"], Parser::or)
    }
    fn or(&mut self) -> R<V> {
        self.rank(&["|"], Parser::xor)
    }
    fn xor(&mut self) -> R<V> {
        self.rank(&["^"], Parser::and)
    }
    fn and(&mut self) -> R<V> {
        self.rank(&["&"], Parser::sum)
    }
    fn sum(&mut self) -> R<V> {
        self.rank(&["+", "-"], Parser::product)
    }
    fn product(&mut self) -> R<V> {
        self.rank(&["//", "*", "/", "%"], Parser::unary)
    }
    /// (Every way an expression nests comes through here.)
    fn unary(&mut self) -> R<V> {
        if self.depth >= MAX_DEPTH {
            return Err(format!("the expression is nested more than {MAX_DEPTH} deep {}", self.at()));
        }
        self.depth += 1;
        let out = self.signed();
        self.depth -= 1;
        out
    }
    fn signed(&mut self) -> R<V> {
        if self.sym("-") {
            return Ok(match self.unary()? {
                V::Int(x) => V::Int(-x),
                V::Float(x) => V::Float(-x),
                other => V::Expr(lit(0) - expr(other)?),
            });
        }
        if self.sym("+") {
            return self.unary();
        }
        if self.sym("~") {
            return Ok(V::Expr(expr(self.unary()?)?.not()));
        }
        let base = self.postfix()?;
        if self.sym("**") {
            return Ok(V::Expr(expr(base)?.pow(expr(self.unary()?)?)));
        }
        Ok(base)
    }

    fn args(&mut self, what: &str) -> R<Args> {
        let (mut place, mut named) = (Vec::new(), Vec::new());
        while !self.sym(")") {
            if let (Some(Tok::Name(n)), Some((Tok::Sym("="), _))) = (self.peek().cloned(), self.t.get(self.i + 1)) {
                self.i += 2;
                named.push((n, self.compare()?));
            } else {
                place.push(self.compare()?);
            }
            if !self.sym(",") {
                self.expect(")")?;
                break;
            }
        }
        Ok(Args { what: what.to_string(), place, named, used: Default::default(), seen: Default::default() })
    }

    fn postfix(&mut self) -> R<V> {
        let mut v = match self.peek().cloned() {
            Some(Tok::Int(x)) => { self.i += 1; V::Int(x) }
            Some(Tok::Float(x)) => { self.i += 1; V::Float(x) }
            Some(Tok::Text(s)) => { self.i += 1; V::Text(s) }
            Some(Tok::Name(n)) => {
                self.i += 1;
                match n.as_str() {
                    "pl" | "polars" => V::Pl,
                    "True" => V::Bool(true),
                    "False" => V::Bool(false),
                    "None" => V::None,
                    other => return Err(format!("{other:?} is not understood: a column is written pl.col({other:?})")),
                }
            }
            Some(Tok::Sym("(")) => {
                self.i += 1;
                let inner = self.compare()?;
                self.expect(")")?;
                inner
            }
            Some(Tok::Sym("[")) => {
                self.i += 1;
                let mut items = Vec::new();
                while !self.sym("]") {
                    items.push(self.compare()?);
                    if !self.sym(",") {
                        self.expect("]")?;
                        break;
                    }
                }
                V::List(items)
            }
            _ => return Err(format!("an expression is missing {}", self.at())),
        };
        while self.sym(".") {
            let Some(Tok::Name(name)) = self.peek().cloned() else { return Err(format!("a name is missing after the point {}", self.at())) };
            self.i += 1;
            let call = self.sym("(");
            v = match (v, call) {
                (V::Pl, false) => match dtype(&name, None) {
                    Some(d) => V::Type(d?),
                    None => return Err(format!("pl.{name} is no type; a function is called: pl.{name}(…)")),
                },
                (V::Pl, true) => {
                    let a = self.args(&format!("pl.{name}"))?;
                    match dtype(&name, Some(&a)) {
                        Some(d) => V::Type(d?),
                        None => function(&name, &a)?,
                    }
                }
                (V::Expr(e), false) => match name.as_str() {
                    "str" => V::Space(e, "str"),
                    "dt" => V::Space(e, "dt"),
                    "list" => V::Space(e, "list"),
                    "arr" => V::Space(e, "arr"),
                    "struct" => V::Space(e, "struct"),
                    "cat" => V::Space(e, "cat"),
                    other => return Err(format!(".{other} is called with brackets: .{other}(…)")),
                },
                (V::Expr(e), true) => {
                    let a = self.args(&format!(".{name}"))?;
                    method(e, "", &name, &a)?
                }
                (V::Space(e, space), true) => {
                    let a = self.args(&format!(".{space}.{name}"))?;
                    method(e, space, &name, &a)?
                }
                (V::When(mut done, waiting), true) => {
                    let a = self.args(&format!(".{name}"))?;
                    match (name.as_str(), waiting) {
                        ("then", Some(c)) => {
                            done.push((c, a.expr(0, "statement")?));
                            V::When(done, None)
                        }
                        ("when", None) => V::When(done, Some(a.expr(0, "predicate")?)),
                        ("otherwise", None) => V::Expr(done.into_iter().rev().fold(a.expr(0, "statement")?, |rest, (c, t)| when(c).then(t).otherwise(rest))),
                        // Any other method is one of the expression the `when` is so far.
                        (_, None) => method(expr(V::When(done, None))?, "", &name, &a)?,
                        (other, Some(_)) => return Err(format!("after pl.when(…) comes .then(…), not .{other}")),
                    }
                }
                (_, _) => return Err(format!(".{name} {} has nothing it is a method of", self.at())),
            };
        }
        Ok(v)
    }
}

/// The expression a text writes (see the module).
pub fn parse(text: &str) -> Result<Expr, String> {
    let mut p = Parser { t: tokens(text)?, i: 0, depth: 0 };
    if p.t.len() > MAX_PARTS {
        return Err(format!("the expression has more than {MAX_PARTS} parts"));
    }
    let v = p.compare()?;
    if p.i < p.t.len() {
        return Err(format!("what stands {} is not understood", p.at()));
    }
    expr(v)
}
