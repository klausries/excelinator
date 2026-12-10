//! Plans of the formula engine run without Polars: every node does what the Polars
//! operation of the same name does (`xl-polars` is the measure; where the two differ,
//! this one is wrong). For where there is no Polars: a browser.
//!
//! A value is a column or one value that stands for every row (a literal, an aggregate).
//! What is not done yet says so by name: [`Exec::run`] gives it as its error.

use std::collections::HashMap;
use std::rc::Rc;
use std::sync::Arc;
use xl_engine::ir::{DataType, Executor, Expr, Lit, Node, Op, Plan, SearchSortedSide, Table, Values, F};

type Text = Arc<str>;

#[derive(Clone, Debug)]
enum D {
    /// No type yet: nothing but nulls.
    Null(usize),
    Bool(Vec<Option<bool>>),
    Int(Vec<Option<i64>>),
    Float(Vec<Option<f64>>),
    Str(Vec<Option<Text>>),
    List(Vec<Option<Vec<Text>>>),
}

#[derive(Clone, Debug)]
struct Col {
    d: D,
    /// One value for every row.
    one: bool,
}

type R<T> = Result<T, String>;

impl D {
    fn len(&self) -> usize {
        match self {
            D::Null(n) => *n,
            D::Bool(v) => v.len(),
            D::Int(v) => v.len(),
            D::Float(v) => v.len(),
            D::Str(v) => v.len(),
            D::List(v) => v.len(),
        }
    }

    fn name(&self) -> &'static str {
        match self {
            D::Null(_) => "null",
            D::Bool(_) => "bool",
            D::Int(_) => "int",
            D::Float(_) => "float",
            D::Str(_) => "str",
            D::List(_) => "list",
        }
    }

    fn is_number(&self) -> bool {
        matches!(self, D::Null(_) | D::Bool(_) | D::Int(_) | D::Float(_))
    }

    fn is_null(&self, k: usize) -> bool {
        match self {
            D::Null(_) => true,
            D::Bool(v) => v[k].is_none(),
            D::Int(v) => v[k].is_none(),
            D::Float(v) => v[k].is_none(),
            D::Str(v) => v[k].is_none(),
            D::List(v) => v[k].is_none(),
        }
    }

    fn num(&self, k: usize) -> Option<f64> {
        match self {
            D::Bool(v) => v[k].map(|b| b as u8 as f64),
            D::Int(v) => v[k].map(|x| x as f64),
            D::Float(v) => v[k],
            _ => None,
        }
    }

    fn int(&self, k: usize) -> Option<i64> {
        match self {
            D::Bool(v) => v[k].map(|b| b as i64),
            D::Int(v) => v[k],
            D::Float(v) => v[k].filter(|x| x.is_finite()).map(|x| x as i64),
            _ => None,
        }
    }

    fn text(&self, k: usize) -> Option<&Text> {
        match self {
            D::Str(v) => v[k].as_ref(),
            _ => None,
        }
    }

    fn bool(&self, k: usize) -> Option<bool> {
        match self {
            D::Bool(v) => v[k],
            _ => None,
        }
    }

    /// The rows `rows` (`None`: a null).
    fn take(&self, rows: &[Option<usize>]) -> D {
        fn of<T: Clone>(v: &[Option<T>], rows: &[Option<usize>]) -> Vec<Option<T>> {
            rows.iter().map(|r| r.and_then(|r| v.get(r).cloned().flatten())).collect()
        }
        match self {
            D::Null(_) => D::Null(rows.len()),
            D::Bool(v) => D::Bool(of(v, rows)),
            D::Int(v) => D::Int(of(v, rows)),
            D::Float(v) => D::Float(of(v, rows)),
            D::Str(v) => D::Str(of(v, rows)),
            D::List(v) => D::List(of(v, rows)),
        }
    }
}

impl Col {
    fn all(d: D) -> Col {
        Col { d, one: false }
    }

    fn one(d: D) -> Col {
        Col { d, one: true }
    }

    /// The row of the data for row `k` of the table.
    fn at(&self, k: usize) -> usize {
        if self.one {
            0
        } else {
            k
        }
    }

    fn num(&self, k: usize) -> Option<f64> {
        self.d.num(self.at(k))
    }

    fn text(&self, k: usize) -> Option<&Text> {
        self.d.text(self.at(k))
    }
}

/// The rows two (or more) values have together, and whether that is one for every row.
fn together(cols: &[&Col]) -> R<(usize, bool)> {
    let mut n = None;
    for c in cols.iter().filter(|c| !c.one) {
        match n {
            None => n = Some(c.d.len()),
            Some(m) if m != c.d.len() => return Err(format!("columns of {m} and {} rows", c.d.len())),
            _ => {}
        }
    }
    Ok((n.unwrap_or(1), n.is_none()))
}

fn made(d: D, one: bool) -> Col {
    Col { d, one }
}

/// As Polars orders floats: NaN is the largest, and equal to itself.
fn order(a: f64, b: f64) -> std::cmp::Ordering {
    a.partial_cmp(&b).unwrap_or_else(|| a.is_nan().cmp(&b.is_nan()))
}

fn binary(a: &Col, op: Op, b: &Col) -> R<Col> {
    let (n, one) = together(&[a, b])?;
    let rows = 0..n;
    match op {
        Op::And | Op::Or => {
            let get = |c: &Col, k: usize| match &c.d {
                D::Bool(v) => Ok(v[c.at(k)]),
                D::Null(_) => Ok(None),
                other => Err(format!("and/or of {}", other.name())),
            };
            let mut out = Vec::with_capacity(n);
            for k in rows {
                let (x, y) = (get(a, k)?, get(b, k)?);
                out.push(match (op, x, y) {
                    (Op::And, Some(false), _) | (Op::And, _, Some(false)) => Some(false),
                    (Op::And, Some(true), Some(true)) => Some(true),
                    (Op::Or, Some(true), _) | (Op::Or, _, Some(true)) => Some(true),
                    (Op::Or, Some(false), Some(false)) => Some(false),
                    _ => None,
                });
            }
            Ok(made(D::Bool(out), one))
        }
        Op::Eq | Op::NotEq | Op::Lt | Op::LtEq | Op::Gt | Op::GtEq => {
            use std::cmp::Ordering::*;
            let holds = |o: std::cmp::Ordering| match op {
                Op::Eq => o == Equal,
                Op::NotEq => o != Equal,
                Op::Lt => o == Less,
                Op::LtEq => o != Greater,
                Op::Gt => o == Greater,
                _ => o != Less,
            };
            let out: Vec<Option<bool>> = if a.d.is_number() && b.d.is_number() {
                rows.map(|k| Some(holds(order(a.num(k)?, b.num(k)?)))).collect()
            } else if matches!(a.d, D::Str(_) | D::Null(_)) && matches!(b.d, D::Str(_) | D::Null(_)) {
                rows.map(|k| Some(holds(a.text(k)?.as_bytes().cmp(b.text(k)?.as_bytes())))).collect()
            } else {
                return Err(format!("comparison of {} with {}", a.d.name(), b.d.name()));
            };
            Ok(made(D::Bool(out), one))
        }
        Op::Plus if matches!(a.d, D::Str(_)) && matches!(b.d, D::Str(_)) => Ok(made(D::Str(rows.map(|k| Some(Arc::from(format!("{}{}", a.text(k)?, b.text(k)?)))).collect()), one)),
        _ => {
            if !(a.d.is_number() && b.d.is_number()) {
                return Err(format!("arithmetic of {} with {}", a.d.name(), b.d.name()));
            }
            let ints = !matches!(a.d, D::Float(_)) && !matches!(b.d, D::Float(_)) && op != Op::TrueDivide && !(matches!(a.d, D::Null(_)) && matches!(b.d, D::Null(_)));
            if ints {
                let f = |x: i64, y: i64| match op {
                    Op::Plus => x.checked_add(y),
                    Op::Minus => x.checked_sub(y),
                    Op::Multiply => x.checked_mul(y),
                    // As Polars: the sign of the divisor.
                    _ => (y != 0).then(|| ((x % y) + y) % y),
                };
                return Ok(made(D::Int(rows.map(|k| f(a.d.int(a.at(k))?, b.d.int(b.at(k))?)).collect()), one));
            }
            let f = |x: f64, y: f64| match op {
                Op::Plus => x + y,
                Op::Minus => x - y,
                Op::Multiply => x * y,
                Op::TrueDivide => x / y,
                // As Polars: the sign of the divisor.
                _ => x - y * (x / y).floor(),
            };
            Ok(made(D::Float(rows.map(|k| Some(f(a.num(k)?, b.num(k)?))).collect()), one))
        }
    }
}

fn cast(c: &Col, to: DataType) -> R<Col> {
    let n = c.d.len();
    let d = match to {
        DataType::Float64 => match &c.d {
            // (What does not read as a number is null: the cast is not strict.)
            D::Str(v) => D::Float(v.iter().map(|t| t.as_ref().and_then(|t| t.parse::<f64>().ok())).collect()),
            D::List(_) => return Err("cast of a list".into()),
            d => D::Float((0..n).map(|k| d.num(k)).collect()),
        },
        DataType::Int64 | DataType::UInt32 => match &c.d {
            D::Str(v) => D::Int(v.iter().map(|t| t.as_ref().and_then(|t| t.parse::<i64>().ok())).collect()),
            D::List(_) => return Err("cast of a list".into()),
            d => D::Int((0..n).map(|k| d.int(k)).collect()),
        },
        DataType::Boolean => match &c.d {
            D::Str(_) | D::List(_) => return Err(format!("cast of {} to a truth value", c.d.name())),
            D::Bool(v) => D::Bool(v.clone()),
            d => D::Bool((0..n).map(|k| d.num(k).map(|x| x != 0.0)).collect()),
        },
        DataType::String => match &c.d {
            D::Str(v) => D::Str(v.clone()),
            D::Null(n) => D::Str(vec![None; *n]),
            D::Bool(v) => D::Str(v.iter().map(|b| b.map(|b| Arc::from(if b { "true" } else { "false" }))).collect()),
            D::Int(v) => D::Str(v.iter().map(|x| x.map(|x| Arc::from(x.to_string()))).collect()),
            D::Float(v) => D::Str(v.iter().map(|x| x.map(|x| Arc::from(xl_engine::data::float_text(x)))).collect()),
            D::List(_) => return Err("cast of a list".into()),
        },
    };
    Ok(made(d, c.one))
}

/// Two values as one type (as `when` and `fill_null` need them).
fn alike(a: &Col, b: &Col) -> R<(Col, Col)> {
    let to = match (&a.d, &b.d) {
        (D::Str(_), _) | (_, D::Str(_)) => DataType::String,
        (D::Float(_), _) | (_, D::Float(_)) => DataType::Float64,
        (D::Int(_), _) | (_, D::Int(_)) => DataType::Int64,
        (D::Bool(_), _) | (_, D::Bool(_)) => DataType::Boolean,
        (D::List(_), _) | (_, D::List(_)) => return Err("lists as values".into()),
        (D::Null(_), D::Null(_)) => return Ok((a.clone(), b.clone())),
    };
    Ok((cast(a, to)?, cast(b, to)?))
}

/// For each row, the value of `a` or of `b` (`pick`: true takes `a`).
fn choose(a: &Col, b: &Col, n: usize, one: bool, pick: impl Fn(usize) -> bool) -> R<Col> {
    let (a, b) = alike(a, b)?;
    fn of<T: Clone>(x: &[Option<T>], y: &[Option<T>], a: &Col, b: &Col, n: usize, pick: impl Fn(usize) -> bool) -> Vec<Option<T>> {
        (0..n).map(|k| if pick(k) { x[a.at(k)].clone() } else { y[b.at(k)].clone() }).collect()
    }
    let d = match (&a.d, &b.d) {
        (D::Bool(x), D::Bool(y)) => D::Bool(of(x, y, &a, &b, n, pick)),
        (D::Int(x), D::Int(y)) => D::Int(of(x, y, &a, &b, n, pick)),
        (D::Float(x), D::Float(y)) => D::Float(of(x, y, &a, &b, n, pick)),
        (D::Str(x), D::Str(y)) => D::Str(of(x, y, &a, &b, n, pick)),
        _ => D::Null(n),
    };
    Ok(made(d, one))
}

fn floats(c: &Col, what: &str, f: impl Fn(f64) -> f64) -> R<Col> {
    if !c.d.is_number() {
        return Err(format!("{what} of {}", c.d.name()));
    }
    Ok(made(D::Float((0..c.d.len()).map(|k| c.d.num(k).map(&f)).collect()), c.one))
}

fn texts(c: &Col, what: &str) -> R<Vec<Option<Text>>> {
    match &c.d {
        D::Str(v) => Ok(v.clone()),
        D::Null(n) => Ok(vec![None; *n]),
        other => Err(format!("{what} of {}", other.name())),
    }
}

/// A key of a lookup: numbers by their value, texts as they are.
#[derive(PartialEq, Eq, Hash)]
enum Key {
    Num(u64),
    Text(Text),
}

fn key(d: &D, k: usize) -> Option<Key> {
    match d {
        D::Str(v) => v[k].clone().map(Key::Text),
        d => d.num(k).map(|x| Key::Num(if x == 0.0 { 0 } else { x.to_bits() })),
    }
}

fn function(f: &F, a: &[Rc<Col>]) -> R<Col> {
    let x = &*a[0];
    let arg = |k: usize| a.get(k).map(|c| &**c).ok_or_else(|| "an argument is missing".to_string());
    let n = x.d.len();
    let whole = |c: &Col| -> R<()> {
        if c.one && c.d.len() != 1 {
            return Err("a value for every row that is more than one".into());
        }
        Ok(())
    };
    whole(x)?;
    Ok(match f {
        F::Not => match &x.d {
            D::Bool(v) => made(D::Bool(v.iter().map(|b| b.map(|b| !b)).collect()), x.one),
            D::Null(n) => made(D::Bool(vec![None; *n]), x.one),
            other => return Err(format!("not of {}", other.name())),
        },
        F::IsNull => made(D::Bool((0..n).map(|k| Some(x.d.is_null(k))).collect()), x.one),
        F::IsNotNull => made(D::Bool((0..n).map(|k| Some(!x.d.is_null(k))).collect()), x.one),
        F::IsNan => made(D::Bool((0..n).map(|k| x.d.num(k).map(f64::is_nan)).collect()), x.one),
        F::IsFinite => made(D::Bool((0..n).map(|k| x.d.num(k).map(f64::is_finite)).collect()), x.one),
        F::FillNull => {
            let v = arg(1)?;
            let (n, one) = together(&[x, v])?;
            choose(x, v, n, one, |k| !x.d.is_null(x.at(k)))?
        }
        F::Abs => match &x.d {
            D::Int(v) => made(D::Int(v.iter().map(|x| x.map(i64::abs)).collect()), x.one),
            _ => floats(x, "abs", f64::abs)?,
        },
        F::Floor | F::Ceil if matches!(x.d, D::Int(_)) => x.clone(),
        F::Floor => floats(x, "floor", f64::floor)?,
        F::Ceil => floats(x, "ceil", f64::ceil)?,
        F::Sqrt => floats(x, "sqrt", f64::sqrt)?,
        F::Exp => floats(x, "exp", f64::exp)?,
        F::Log | F::Pow => {
            let y = arg(1)?;
            let (n, one) = together(&[x, y])?;
            if !(x.d.is_number() && y.d.is_number()) {
                return Err(format!("log or pow of {} and {}", x.d.name(), y.d.name()));
            }
            made(D::Float((0..n).map(|k| Some(if matches!(f, F::Log) { x.num(k)?.ln() / y.num(k)?.ln() } else { x.num(k)?.powf(y.num(k)?) })).collect()), one)
        }
        F::Sum | F::Product => {
            if !x.d.is_number() {
                return Err(format!("sum of {}", x.d.name()));
            }
            let values = (0..n).filter_map(|k| x.d.num(k));
            let total = if matches!(f, F::Sum) { values.sum::<f64>() } else { values.product::<f64>() };
            Col::one(match x.d {
                D::Float(_) => D::Float(vec![Some(total)]),
                _ => D::Int(vec![Some(total as i64)]),
            })
        }
        F::Min | F::Max => {
            let pick = |o: std::cmp::Ordering| if matches!(f, F::Min) { o == std::cmp::Ordering::Less } else { o == std::cmp::Ordering::Greater };
            let mut best: Option<usize> = None;
            for k in (0..n).filter(|k| !x.d.is_null(*k)) {
                let better = match best {
                    None => true,
                    Some(b) => match &x.d {
                        D::Str(v) => {
                            let (Some(p), Some(q)) = (v[k].as_ref(), v[b].as_ref()) else { return Err(format!("min or max of {}", x.d.name())) };
                            pick(p.as_bytes().cmp(q.as_bytes()))
                        }
                        // (Polars leaves NaN out where there is anything else.)
                        d => {
                            let (Some(p), Some(q)) = (d.num(k), d.num(b)) else { return Err(format!("min or max of {}", x.d.name())) };
                            !p.is_nan() && (q.is_nan() || pick(order(p, q)))
                        }
                    },
                };
                if better {
                    best = Some(k);
                }
            }
            Col::one(x.d.take(&[best]))
        }
        F::Count => Col::one(D::Int(vec![Some((0..n).filter(|k| !x.d.is_null(*k)).count() as i64)])),
        F::First => Col::one(x.d.take(&[(n > 0).then_some(0)])),
        F::Last => Col::one(x.d.take(&[n.checked_sub(1)])),
        F::Reverse => made(x.d.take(&(0..n).rev().map(Some).collect::<Vec<_>>()), x.one),
        F::Any(_) | F::All(_) => {
            let D::Bool(v) = &x.d else { return Err(format!("any or all of {}", x.d.name())) };
            let known = v.iter().flatten();
            Col::one(D::Bool(vec![Some(if matches!(f, F::Any(_)) { known.clone().any(|b| *b) } else { known.clone().all(|b| *b) })]))
        }
        F::CumSum(reverse) | F::CumProd(reverse) | F::CumMin(reverse) | F::CumMax(reverse) => {
            if !x.d.is_number() {
                return Err(format!("a running value of {}", x.d.name()));
            }
            let mut out = vec![None; n];
            let mut so_far: Option<f64> = None;
            let rows: Vec<usize> = if *reverse { (0..n).rev().collect() } else { (0..n).collect() };
            for k in rows {
                if let Some(v) = x.d.num(k) {
                    so_far = Some(match (so_far, f) {
                        (None, _) => v,
                        (Some(s), F::CumSum(_)) => s + v,
                        (Some(s), F::CumProd(_)) => s * v,
                        (Some(s), F::CumMin(_)) => s.min(v),
                        (Some(s), _) => s.max(v),
                    });
                    out[k] = so_far;
                }
            }
            match x.d {
                D::Float(_) => made(D::Float(out), x.one),
                _ => made(D::Int(out.into_iter().map(|v| v.map(|v| v as i64)).collect()), x.one),
            }
        }
        F::Shift => {
            let by = arg(1)?.d.int(0).ok_or("shift by nothing")?;
            made(x.d.take(&(0..n as i64).map(|k| Some(k - by).filter(|r| *r >= 0 && *r < n as i64).map(|r| r as usize)).collect::<Vec<_>>()), x.one)
        }
        F::ReplaceStrict { default, dtype } => {
            let (old, new) = (arg(1)?, arg(2)?);
            if old.d.len() != new.d.len() {
                return Err("replace: as many old values as new ones".into());
            }
            let mut place: HashMap<Key, usize> = HashMap::new();
            for k in 0..old.d.len() {
                if let Some(key) = key(&old.d, k) {
                    place.entry(key).or_insert(k);
                }
            }
            let found: Vec<Option<usize>> = (0..n).map(|k| key(&x.d, k).and_then(|key| place.get(&key).copied())).collect();
            let hit = made(new.d.take(&found), x.one);
            let out = if *default {
                let other = arg(3)?;
                let (rows, one) = together(&[&hit, other])?;
                choose(&hit, other, rows, one, |k| found[hit.at(k)].is_some())?
            } else {
                if let Some(k) = (0..n).find(|k| found[*k].is_none() && !x.d.is_null(*k)) {
                    return Err(format!("replace: a value (row {}) that is not among the old ones", k + 1));
                }
                hit
            };
            match dtype {
                Some(d) => cast(&out, *d)?,
                None => out,
            }
        }
        F::SearchSorted(side, descending) => {
            let v = arg(1)?;
            if *descending {
                return Err("search in descending order".into());
            }
            let place = |less: &dyn Fn(usize) -> bool| -> i64 {
                // The first row for which `less` does not hold (they are sorted).
                let (mut lo, mut hi) = (0, n);
                while lo < hi {
                    let mid = (lo + hi) / 2;
                    if less(mid) {
                        lo = mid + 1;
                    } else {
                        hi = mid;
                    }
                }
                lo as i64
            };
            let right = *side == SearchSortedSide::Right;
            if !(matches!((&x.d, &v.d), (D::Str(_), D::Str(_))) || x.d.is_number() && v.d.is_number()) {
                return Err(format!("search of {} in {}", v.d.name(), x.d.name()));
            }
            // (A null is looked for at the start, as nulls come first.)
            let out: Vec<Option<i64>> = (0..v.d.len())
                .map(|k| match (&x.d, &v.d) {
                    (D::Str(s), D::Str(t)) => t[k].as_ref().map_or(0, |t| place(&|m| s[m].as_ref().is_none_or(|s| if right { s.as_bytes() <= t.as_bytes() } else { s.as_bytes() < t.as_bytes() }))),
                    (s, t) => t.num(k).map_or(0, |t| place(&|m| s.num(m).is_none_or(|s| if right { order(s, t) != std::cmp::Ordering::Greater } else { order(s, t) == std::cmp::Ordering::Less }))),
                })
                .map(Some)
                .collect();
            made(D::Int(out), v.one)
        }
        F::Gather(_) | F::Get(_) => {
            let at = arg(1)?;
            let rows: Vec<Option<usize>> = (0..at.d.len()).map(|k| at.d.int(k).map(|r| if r < 0 { r + n as i64 } else { r }).filter(|r| *r >= 0 && *r < n as i64).map(|r| r as usize)).collect();
            made(x.d.take(&rows), at.one || matches!(f, F::Get(_)) && at.d.len() == 1)
        }
        F::Filter => {
            let keep = arg(1)?;
            let (rows, _) = together(&[x, keep])?;
            Col::all(x.d.take(&(0..rows).filter(|k| keep.d.bool(keep.at(*k)) == Some(true)).map(|k| Some(x.at(k))).collect::<Vec<_>>()))
        }
        F::Slice => {
            let (from, len) = (arg(1)?.d.int(0).unwrap_or(0), arg(2)?.d.int(0));
            let first = if from < 0 { (n as i64 + from).max(0) } else { from.min(n as i64) } as usize;
            let last = len.map_or(n, |l| (first + l.max(0) as usize).min(n));
            Col::all(x.d.take(&(first..last).map(Some).collect::<Vec<_>>()))
        }
        F::StrToLowercase | F::StrToUppercase => {
            let lower = matches!(f, F::StrToLowercase);
            made(D::Str(texts(x, "case")?.iter().map(|t| t.as_ref().map(|t| Arc::from(if lower { t.to_lowercase() } else { t.to_uppercase() }))).collect()), x.one)
        }
        F::StrLenChars => made(D::Int(texts(x, "length")?.iter().map(|t| t.as_ref().map(|t| t.chars().count() as i64)).collect()), x.one),
        F::StrHead | F::StrTail | F::StrSlice => {
            let (p, q) = (arg(1)?, a.get(2).map(|c| &**c));
            let mut all = vec![x, p];
            all.extend(q);
            let (rows, one) = together(&all)?;
            let t = texts(x, "a part of a text")?;
            let out = (0..rows)
                .map(|k| {
                    let text: Vec<char> = t[x.at(k)].as_ref()?.chars().collect();
                    let len = text.len() as i64;
                    let clamp = |v: i64| if v < 0 { (len + v).max(0) } else { v.min(len) } as usize;
                    let p = p.d.int(p.at(k));
                    let (from, to) = match f {
                        F::StrHead => (0, clamp(p?)),
                        F::StrTail => (if p? < 0 { (-p?).min(len) as usize } else { (len - p?).max(0) as usize }, len as usize),
                        _ => {
                            let from = clamp(p?);
                            (from, q.and_then(|q| q.d.int(q.at(k))).map_or(len as usize, |l| (from + l.max(0) as usize).min(len as usize)))
                        }
                    };
                    Some(Arc::from(text[from..to.max(from)].iter().collect::<String>()))
                })
                .collect();
            made(D::Str(out), one)
        }
        F::StrContains(_) | F::StrExtract(_) | F::StrFindLiteral | F::StrSplit | F::StrStripChars | F::StrReplaceAll(_) => {
            let p = arg(1)?;
            let t = texts(x, "a search in a text")?;
            let pattern = p.d.text(0).cloned();
            let literal = matches!(f, F::StrFindLiteral | F::StrSplit | F::StrStripChars | F::StrReplaceAll(true));
            if !p.one && p.d.len() != 1 {
                return Err("a pattern for each row".into());
            }
            let re = match (&pattern, literal) {
                (Some(p), false) => Some(regex::Regex::new(p).map_err(|e| e.to_string())?),
                _ => None,
            };
            match f {
                F::StrContains(_) => made(D::Bool(t.iter().map(|t| Some(re.as_ref()?.is_match(t.as_ref()?))).collect()), x.one),
                F::StrExtract(group) => made(D::Str(t.iter().map(|t| re.as_ref()?.captures(t.as_ref()?)?.get(*group).map(|m| Arc::from(m.as_str()))).collect()), x.one),
                F::StrFindLiteral => made(D::Int(t.iter().map(|t| t.as_ref()?.find(&**pattern.as_ref()?).map(|at| at as i64)).collect()), x.one),
                F::StrSplit => made(D::List(t.iter().map(|t| Some(t.as_ref()?.split(&**pattern.as_ref()?).map(Arc::from).collect())).collect()), x.one),
                F::StrStripChars => made(D::Str(t.iter().map(|t| Some(Arc::from(match &pattern { Some(p) => t.as_ref()?.trim_matches(|c| p.contains(c)), None => t.as_ref()?.trim() }))).collect()), x.one),
                _ => {
                    let with = arg(2)?.d.text(0).cloned().ok_or("replace by nothing")?;
                    made(D::Str(t.iter().map(|t| Some(Arc::from(match &re { Some(re) => re.replace_all(t.as_ref()?, &*with).into_owned(), None => t.as_ref()?.replace(&**pattern.as_ref()?, &with) }))).collect()), x.one)
                }
            }
        }
        F::ListFirst => match &x.d {
            D::List(v) => made(D::Str(v.iter().map(|l| l.as_ref()?.first().cloned()).collect()), x.one),
            other => return Err(format!("the first of {}", other.name())),
        },
        F::MinHorizontal | F::MaxHorizontal => {
            let all: Vec<&Col> = a.iter().map(|c| &**c).collect();
            let (rows, one) = together(&all)?;
            if all.iter().any(|c| !c.d.is_number()) {
                return Err("the smallest or largest of what is no number".into());
            }
            let least = matches!(f, F::MinHorizontal);
            let out = (0..rows).map(|k| all.iter().filter_map(|c| c.num(k)).reduce(|p, q| if (order(p, q) == std::cmp::Ordering::Less) == least { p } else { q })).collect();
            made(D::Float(out), one)
        }
    })
}

struct Run<'a> {
    columns: HashMap<&'a str, Rc<Col>>,
    done: HashMap<usize, Rc<Col>>,
}

impl Run<'_> {
    fn value(&mut self, e: &Expr) -> R<Rc<Col>> {
        if let Some(c) = self.done.get(&e.id()) {
            return Ok(c.clone());
        }
        let c = match e.node() {
            Node::Column(n) => self.columns.get(n.as_str()).cloned().ok_or_else(|| format!("no column {n:?}"))?,
            Node::Literal(l) => Rc::new(match l {
                Lit::Null => Col::one(D::Null(1)),
                Lit::Bool(b) => Col::one(D::Bool(vec![Some(*b)])),
                Lit::I32(v) => Col::one(D::Int(vec![Some(*v as i64)])),
                Lit::I64(v) => Col::one(D::Int(vec![Some(*v)])),
                Lit::U32(v) => Col::one(D::Int(vec![Some(*v as i64)])),
                Lit::U64(v) => Col::one(D::Int(vec![Some(*v as i64)])),
                Lit::F64(v) => Col::one(D::Float(vec![Some(*v)])),
                Lit::Str(s) => Col::one(D::Str(vec![Some(Arc::from(s.as_str()))])),
                Lit::Series(s) => Col::all(data(&s.values)),
            }),
            Node::Binary(a, op, b) => {
                let (a, b) = (self.value(a)?, self.value(b)?);
                Rc::new(binary(&a, *op, &b)?)
            }
            Node::Ternary(c, a, b) => {
                let (c, a, b) = (self.value(c)?, self.value(a)?, self.value(b)?);
                let (n, one) = together(&[&c, &a, &b])?;
                if !matches!(c.d, D::Bool(_) | D::Null(_)) {
                    return Err(format!("a condition that is {}", c.d.name()));
                }
                Rc::new(choose(&a, &b, n, one, |k| c.d.bool(c.at(k)) == Some(true))?)
            }
            Node::Cast(a, to) => Rc::new(cast(&*self.value(a)?, *to)?),
            Node::Function(f, args) => {
                let args: Vec<Rc<Col>> = args.iter().map(|a| self.value(a)).collect::<R<_>>()?;
                Rc::new(function(f, &args)?)
            }
        };
        self.done.insert(e.id(), c.clone());
        Ok(c)
    }
}

fn data(v: &Values) -> D {
    match v {
        Values::F64(x) => D::Float(x.iter().map(|x| Some(*x)).collect()),
        Values::OptF64(x) => D::Float(x.clone()),
        Values::I64(x) => D::Int(x.iter().map(|x| Some(*x)).collect()),
        Values::Str(x) => D::Str(x.iter().map(|s| Some(Arc::from(s.as_str()))).collect()),
        Values::OptStr(x) => D::Str(x.iter().map(|s| s.as_deref().map(Arc::from)).collect()),
        Values::OptBool(x) => D::Bool(x.clone()),
    }
}

/// Values as the Polars executor gives them: text and booleans as they are, all else as numbers.
fn values(c: &Col, n: usize) -> R<Values> {
    let at = |k: usize| c.at(k);
    Ok(match &c.d {
        D::Str(v) => Values::OptStr((0..n).map(|k| v[at(k)].as_ref().map(|t| t.to_string())).collect()),
        D::Bool(v) => Values::OptBool((0..n).map(|k| v[at(k)]).collect()),
        D::List(_) => return Err("a list as a result".into()),
        d => Values::OptF64((0..n).map(|k| d.num(at(k))).collect()),
    })
}

/// The executor of this crate.
#[derive(Default)]
pub struct Exec;

impl Executor for Exec {
    fn run(&self, plan: &Arc<Plan>, input: &Table) -> Result<Table, String> {
        let mut run = Run { columns: input.columns.iter().map(|(n, v)| (n.as_str(), Rc::new(Col::all(data(v))))).collect(), done: HashMap::new() };
        let lengthen = |c: Rc<Col>| -> R<Rc<Col>> {
            if c.one || c.d.len() == input.height {
                Ok(c)
            } else {
                Err(format!("a column of {} rows in a table of {}", c.d.len(), input.height))
            }
        };
        for step in &plan.steps {
            let made: Vec<(&str, Rc<Col>)> = step.iter().map(|(n, e)| Ok((n.as_str(), lengthen(run.value(e)?)?))).collect::<R<_>>()?;
            run.columns.extend(made);
            // What a column of a step is called may be what an expression was made with before.
            run.done.clear();
        }
        let outputs: Vec<(&str, Rc<Col>)> = plan.outputs.iter().map(|(n, e)| Ok((n.as_str(), run.value(e)?))).collect::<R<_>>()?;
        let height = if plan.broadcast { input.height } else { outputs.iter().filter(|(_, c)| !c.one).map(|(_, c)| c.d.len()).max().unwrap_or(1) };
        let mut t = Table::new(height);
        for (name, c) in outputs {
            if !c.one && c.d.len() != height {
                return Err(format!("{name}: {} rows where the result has {height}", c.d.len()));
            }
            t.push(name, values(&c, height)?);
        }
        Ok(t)
    }
}
