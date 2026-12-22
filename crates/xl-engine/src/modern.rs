//! Functions of today's Excel written with the classic ones the engine calculates and
//! translates (`IFS`, `SWITCH`, `IFNA`, `XMATCH`, `XLOOKUP`, `LET`, `CONCAT`), for the
//! working copy of a workbook (see [`crate::tablerefs`]): the formulas of the file stay.
//! A form they are not the same in (a match mode, a search mode, a result of several
//! columns) stays as it is.
use xl_formula::{BinaryOp, Expr, RefKind};

fn call(name: &str, args: Vec<Expr>) -> Expr {
    Expr::Call { name: name.into(), args }
}

fn na() -> Expr {
    Expr::Error("#N/A".into())
}

/// An argument left out (`XLOOKUP(a,b,c,,0)`), or not given.
fn missing(a: Option<&Expr>) -> bool {
    a.is_none_or(|e| matches!(e, Expr::Missing) || matches!(e, Expr::Spaced { expr, .. } if matches!(**expr, Expr::Missing)))
}

/// A number given as it is (`0`, `1`), for the modes of XLOOKUP and XMATCH.
fn number(a: Option<&Expr>) -> Option<f64> {
    match a? {
        Expr::Number(n) => n.parse().ok(),
        Expr::Spaced { expr, .. } | Expr::Paren(expr) => number(Some(expr)),
        Expr::Unary { op: '-', expr } => number(Some(expr)).map(|x| -x),
        _ => None,
    }
}

/// Whether a range is one column (or one row): what INDEX takes with one number.
fn one_line(e: &Expr) -> bool {
    match e {
        Expr::Binary { op: BinaryOp::Range, lhs, rhs, .. } => match (&**lhs, &**rhs) {
            (Expr::Ref { kind: RefKind::Cell, text: a, .. }, Expr::Ref { kind: RefKind::Cell, text: b, .. }) => {
                let col = |t: &str| t.chars().filter(|c| c.is_ascii_alphabetic()).collect::<String>().to_uppercase();
                let row = |t: &str| t.chars().filter(|c| c.is_ascii_digit()).collect::<String>();
                col(a) == col(b) || row(a) == row(b)
            }
            _ => false,
        },
        Expr::Ref { kind: RefKind::Cell, .. } => true,
        Expr::Paren(x) | Expr::Spaced { expr: x, .. } => one_line(x),
        _ => false,
    }
}

/// Whether an expression is one value, not (perhaps) the cells of a range.
fn single(e: &Expr) -> bool {
    match e {
        Expr::Paren(x) | Expr::Spaced { expr: x, .. } => single(x),
        Expr::Ref { kind, .. } => matches!(kind, RefKind::Cell),
        Expr::Binary { op, .. } => !matches!(op, BinaryOp::Range | BinaryOp::Union | BinaryOp::Intersect),
        Expr::Name { .. } | Expr::Structured { .. } => false,
        _ => true,
    }
}

/// The names of a function without the marks the file adds (`_xlfn.`, `_xlws.`).
fn plain(name: &str) -> String {
    let n = name.to_ascii_uppercase();
    n.trim_start_matches("_XLFN.").trim_start_matches("_XLWS.").to_string()
}

/// An expression as one side of a comparison: in brackets where its own operators would
/// be read with it.
fn whole(e: &Expr) -> Expr {
    match e {
        Expr::Ref { .. } | Expr::Name { .. } | Expr::Structured { .. } | Expr::Number(_) | Expr::Str(_) | Expr::Bool(_) | Expr::Call { .. } | Expr::Paren(_) => e.clone(),
        _ => Expr::Paren(Box::new(e.clone())),
    }
}

/// The formula with today's functions written as the classic ones.
pub fn classic(e: &Expr) -> Expr {
    crate::regions::rewritten(e, &mut |x| {
        let Expr::Call { name, args } = x else { return None };
        let a: Vec<Expr> = args.iter().map(classic).collect();
        let at = |k: usize| a.get(k).cloned();
        match plain(name).as_str() {
            // IFS(c1, v1, c2, v2, …): the first that holds; none: #N/A.
            "IFS" if !a.is_empty() && a.len() % 2 == 0 => Some(a.chunks(2).rev().fold(na(), |rest, p| call("IF", vec![p[0].clone(), p[1].clone(), rest]))),
            // SWITCH(e, v1, r1, …, [else]).
            "SWITCH" if a.len() >= 3 => {
                let e = a[0].clone();
                let rest = &a[1..];
                let (pairs, otherwise) = if rest.len() % 2 == 1 { (&rest[..rest.len() - 1], rest.last().cloned()) } else { (rest, None) };
                Some(pairs.chunks(2).rev().fold(otherwise.unwrap_or_else(na), |r, p| {
                    call("IF", vec![Expr::Binary { op: BinaryOp::Eq, op_text: "=".into(), lhs: Box::new(whole(&e)), rhs: Box::new(whole(&p[0])) }, p[1].clone(), r])
                }))
            }
            // IFNA(x, y): y where x is #N/A.
            "IFNA" if a.len() == 2 => Some(call("IF", vec![call("ISNA", vec![a[0].clone()]), a[1].clone(), a[0].clone()])),
            // XMATCH(k, r): the first exact match.
            "XMATCH" if (2..=4).contains(&a.len()) && (missing(a.get(2)) || number(a.get(2)) == Some(0.0)) && (missing(a.get(3)) || number(a.get(3)) == Some(1.0)) => {
                Some(call("MATCH", vec![a[0].clone(), a[1].clone(), Expr::Number("0".into())]))
            }
            // XLOOKUP(k, keys, values, [not found]): the first exact match, from one column.
            "XLOOKUP" if (3..=6).contains(&a.len()) && one_line(&a[2]) && (missing(a.get(4)) || number(a.get(4)) == Some(0.0)) && (missing(a.get(5)) || number(a.get(5)) == Some(1.0)) => {
                let found = call("MATCH", vec![a[0].clone(), a[1].clone(), Expr::Number("0".into())]);
                let value = call("INDEX", vec![a[2].clone(), found.clone()]);
                Some(match at(3).filter(|x| !matches!(x, Expr::Missing)) {
                    Some(otherwise) => call("IF", vec![call("ISNA", vec![found]), otherwise, value]),
                    None => value,
                })
            }
            // RANK.EQ is RANK.
            "RANK.EQ" if (2..=3).contains(&a.len()) => Some(call("RANK", a)),
            // CONCAT of single values: CONCATENATE (a name may stand for a range).
            "CONCAT" if !a.is_empty() && a.iter().all(single) => Some(call("CONCATENATE", a)),
            // LET(n1, v1, …, calculation): the names by what they stand for.
            "LET" if a.len() >= 3 && a.len() % 2 == 1 => {
                let mut named: Vec<(String, Expr)> = Vec::new();
                let name_of = |x: &Expr| match x {
                    Expr::Name { prefix: None, text } => Some(text.to_ascii_lowercase().trim_start_matches("_xlpm.").to_string()),
                    _ => None,
                };
                let put = |e: &Expr, named: &[(String, Expr)]| {
                    crate::regions::rewritten(e, &mut |y| match y {
                        Expr::Name { prefix: None, text } => named.iter().rev().find(|(n, _)| *n == text.to_ascii_lowercase().trim_start_matches("_xlpm.")).map(|(_, v)| Expr::Paren(Box::new(v.clone()))),
                        _ => None,
                    })
                };
                for p in a[..a.len() - 1].chunks(2) {
                    let n = name_of(&p[0])?;
                    let v = put(&p[1], &named);
                    named.push((n, v));
                }
                // (What a name kept from being written so far can be now.)
                Some(classic(&put(a.last()?, &named)))
            }
            _ => None,
        }
    })
}

/// Whether a formula uses one of the functions [`classic`] writes otherwise.
pub fn has_modern(formula: &str) -> bool {
    let f = formula.to_ascii_uppercase();
    ["IFS(", "SWITCH(", "IFNA(", "XMATCH(", "XLOOKUP(", "CONCAT(", "LET(", "RANK.EQ("].iter().any(|n| f.contains(n))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn c(f: &str) -> String {
        classic(&xl_formula::parse(f).unwrap()).to_string()
    }

    #[test]
    fn todays_functions_as_the_classic_ones() {
        assert_eq!(c("_xlfn.IFNA(VLOOKUP(B2,A1:B4,2,FALSE),0)"), "IF(ISNA(VLOOKUP(B2,A1:B4,2,FALSE)),0,VLOOKUP(B2,A1:B4,2,FALSE))");
        assert_eq!(c("_xlfn.IFS(A1>2,\"a\",TRUE,\"b\")"), "IF(A1>2,\"a\",IF(TRUE,\"b\",#N/A))");
        assert_eq!(c("_xlfn.SWITCH(A1,1,\"x\",\"y\")"), "IF(A1=1,\"x\",\"y\")");
        assert_eq!(c("_xlfn.SWITCH(TRUE,A1>5,\"x\",\"y\")"), "IF(TRUE=(A1>5),\"x\",\"y\")");
        assert_eq!(c("_xlfn.XMATCH(A1,B1:B9)"), "MATCH(A1,B1:B9,0)");
        assert_eq!(c("_xlfn.XLOOKUP(A1,B1:B9,C1:C9)"), "INDEX(C1:C9,MATCH(A1,B1:B9,0))");
        assert!(c("_xlfn.XLOOKUP(A1,B1:B9,C1:C9,0)").starts_with("IF(ISNA(MATCH(A1,B1:B9,0)),0,"), "{}", c("_xlfn.XLOOKUP(A1,B1:B9,C1:C9,0)"));
        assert_eq!(c("_xlfn.LET(_xlpm.x,A1*2,_xlpm.x+1)"), "(A1*2)+1");
        // A form that is not the same stays: a search from the end, a result of two columns.
        assert!(c("_xlfn.XLOOKUP(A1,B1:B9,C1:C9,,0,-1)").contains("XLOOKUP"));
        assert!(c("_xlfn.XLOOKUP(A1,B1:B9,C1:D9)").contains("XLOOKUP"));
        assert!(has_modern("=_xlfn.IFS(A1,1)") && !has_modern("=IF(A1,1)"));
    }
}
