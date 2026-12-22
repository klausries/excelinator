//! A Polars expression as an Excel formula, where Excel has what it says: a column of the
//! table written `pl.col("menge") * pl.col("preis")` is `=[@menge]*[@preis]` in Excel.
//!
//! Read: `pl.col`, `pl.lit`, numbers, texts, `True`/`False`, `+ - * / ** %`, comparisons,
//! `& | ~`, `pl.when(…).then(…).otherwise(…)`, and the methods `abs`, `round`, `sqrt`,
//! `log`, `exp`, `floor`, `is_null`, `is_not_null`, `fill_null`, `str.to_uppercase`,
//! `str.to_lowercase`, `str.len_chars`, `str.strip_chars`, `str.contains` (a plain text),
//! `dt.year`, `dt.month`, `dt.day`; of a whole column `sum`, `mean`, `min`, `max`,
//! `count`, `len`, `median`; and these `.over("group")` (by the group of the row:
//! `SUMIFS`, `AVERAGEIFS`, `MINIFS`, `MAXIFS`, `COUNTIFS`). What else is said by name.

#[derive(Debug, Clone, PartialEq)]
enum Tok {
    Name(String),
    Num(String),
    Text(String),
    Op(String),
}

fn tokens(text: &str) -> Result<Vec<Tok>, String> {
    let mut out = Vec::new();
    let cs: Vec<char> = text.chars().collect();
    let mut k = 0;
    while let Some(&c) = cs.get(k) {
        if c.is_whitespace() {
            k += 1;
        } else if c.is_ascii_alphabetic() || c == '_' {
            let s: String = cs[k..].iter().take_while(|c| c.is_ascii_alphanumeric() || **c == '_').collect();
            k += s.chars().count();
            out.push(Tok::Name(s));
        } else if c.is_ascii_digit() || (c == '.' && cs.get(k + 1).is_some_and(char::is_ascii_digit)) {
            let s: String = cs[k..].iter().take_while(|c| c.is_ascii_digit() || **c == '.' || **c == '_').filter(|c| **c != '_').collect();
            k += cs[k..].iter().take_while(|c| c.is_ascii_digit() || **c == '.' || **c == '_').count();
            out.push(Tok::Num(s));
        } else if c == '"' || c == '\'' {
            let mut s = String::new();
            k += 1;
            loop {
                match cs.get(k) {
                    Some('\\') => {
                        s.extend(cs.get(k + 1));
                        k += 2;
                    }
                    Some(&q) if q == c => {
                        k += 1;
                        break;
                    }
                    Some(&x) => {
                        s.push(x);
                        k += 1;
                    }
                    None => return Err("a text lacks its closing quote".into()),
                }
            }
            out.push(Tok::Text(s));
        } else {
            let two: String = cs[k..].iter().take(2).collect();
            let op = if ["**", "==", "!=", "<=", ">="].contains(&two.as_str()) { two } else { c.to_string() };
            if !["**", "==", "!=", "<=", ">=", "+", "-", "*", "/", "%", "<", ">", "&", "|", "~", "(", ")", ",", ".", "=", "[", "]"].contains(&op.as_str()) {
                return Err(format!("{op:?} is not read in an expression"));
            }
            k += op.chars().count();
            out.push(Tok::Op(op));
        }
    }
    Ok(out)
}

/// What an expression is, as far as it is read.
#[derive(Debug, Clone)]
enum E {
    /// An Excel formula of the row.
    Row(String),
    /// A column of the table (`pl.col("x")`), before anything is done with it.
    Col(String),
    /// The pieces of `pl.when(c).then(a)…`: the conditions with their values, and the rest.
    When(Vec<(String, String)>, Option<String>),
    /// `pl` itself or a namespace (`str`, `dt`) of something.
    Space(&'static str, Option<Box<E>>),
    /// A method looked up, not called yet.
    Method(Box<E>, String),
    /// An aggregation of a column, before `.over`: Excel's function and the column.
    Whole(&'static str, String),
}

struct P<'a> {
    t: &'a [Tok],
    k: usize,
    table: &'a str,
}

fn quoted(s: &str) -> String {
    format!("\"{}\"", s.replace('"', "\"\""))
}

impl P<'_> {
    fn peek(&self) -> Option<&Tok> {
        self.t.get(self.k)
    }

    fn op(&mut self, o: &str) -> bool {
        if self.peek() == Some(&Tok::Op(o.to_string())) {
            self.k += 1;
            true
        } else {
            false
        }
    }

    fn need(&mut self, o: &str) -> Result<(), String> {
        if self.op(o) { Ok(()) } else { Err(format!("{o:?} is missing")) }
    }

    fn row(&self, e: E) -> Result<String, String> {
        match e {
            E::Row(s) => Ok(s),
            E::Col(c) => Ok(format!("[@{c}]")),
            E::Whole(f, c) => Ok(format!("{f}({}[{c}])", self.table)),
            E::When(arms, rest) => {
                let mut out = rest.unwrap_or_else(|| "\"\"".into());
                for (c, v) in arms.into_iter().rev() {
                    out = format!("IF({c},{v},{out})");
                }
                Ok(out)
            }
            E::Space(..) | E::Method(..) => Err("an expression stops half-way".into()),
        }
    }

    fn expr(&mut self) -> Result<String, String> {
        let e = self.or()?;
        self.row(e)
    }

    fn binary(&mut self, ops: &[&str], next: fn(&mut Self) -> Result<E, String>, made: fn(&str, String, String) -> String) -> Result<E, String> {
        let mut left = next(self)?;
        loop {
            let Some(o) = ops.iter().find(|o| self.peek() == Some(&Tok::Op((**o).to_string()))).copied() else { return Ok(left) };
            self.k += 1;
            let right = next(self)?;
            left = E::Row(made(o, self.row(left)?, self.row(right)?));
        }
    }

    fn or(&mut self) -> Result<E, String> {
        self.binary(&["|"], Self::and, |_, a, b| format!("OR({a},{b})"))
    }

    fn and(&mut self) -> Result<E, String> {
        self.binary(&["&"], Self::compare, |_, a, b| format!("AND({a},{b})"))
    }

    fn compare(&mut self) -> Result<E, String> {
        self.binary(&["==", "!=", "<=", ">=", "<", ">"], Self::sum, |o, a, b| format!("{a}{}{b}", match o {
            "==" => "=",
            "!=" => "<>",
            other => other,
        }))
    }

    fn sum(&mut self) -> Result<E, String> {
        self.binary(&["+", "-"], Self::product, |o, a, b| format!("{a}{o}{b}"))
    }

    fn product(&mut self) -> Result<E, String> {
        self.binary(&["*", "/", "%"], Self::unary, |o, a, b| if o == "%" { format!("MOD({a},{b})") } else { format!("{a}{o}{}", if o == "/" && b.contains(['+', '-', '*', '/']) { format!("({b})") } else { b }) })
    }

    fn unary(&mut self) -> Result<E, String> {
        if self.op("-") {
            let e = self.unary()?;
            let x = self.row(e)?;
            // (The sign binds before a power in Excel.)
            return Ok(E::Row(if x.contains('^') { format!("-({x})") } else { format!("-{x}") }));
        }
        if self.op("~") {
            let e = self.unary()?;
            return Ok(E::Row(format!("NOT({})", self.row(e)?)));
        }
        self.power()
    }

    fn power(&mut self) -> Result<E, String> {
        let base = self.postfix()?;
        if self.op("**") {
            let exp = self.unary()?;
            let (base, exp) = (self.row(base)?, self.row(exp)?);
            // (Powers are taken from the left in Excel, from the right in Python.)
            return Ok(E::Row(if exp.contains('^') { format!("{base}^({exp})") } else { format!("{base}^{exp}") }));
        }
        Ok(base)
    }

    fn args(&mut self) -> Result<Vec<(Option<String>, String)>, String> {
        let mut out = Vec::new();
        if self.op(")") {
            return Ok(out);
        }
        loop {
            let named = match (self.t.get(self.k), self.t.get(self.k + 1)) {
                (Some(Tok::Name(n)), Some(Tok::Op(eq))) if eq == "=" => {
                    self.k += 2;
                    Some(n.clone())
                }
                _ => None,
            };
            let e = self.expr()?;
            out.push((named, e));
            if self.op(")") {
                return Ok(out);
            }
            self.need(",")?;
        }
    }

    fn atom(&mut self) -> Result<E, String> {
        match self.t.get(self.k).cloned() {
            Some(Tok::Num(n)) => {
                self.k += 1;
                Ok(E::Row(n))
            }
            Some(Tok::Text(s)) => {
                self.k += 1;
                Ok(E::Row(quoted(&s)))
            }
            Some(Tok::Name(n)) if n == "True" || n == "False" => {
                self.k += 1;
                Ok(E::Row(if n == "True" { "TRUE".into() } else { "FALSE".into() }))
            }
            Some(Tok::Name(n)) if n == "pl" || n == "polars" => {
                self.k += 1;
                Ok(E::Space("pl", None))
            }
            Some(Tok::Op(o)) if o == "(" => {
                self.k += 1;
                let e = self.or()?;
                self.need(")")?;
                Ok(E::Row(format!("({})", self.row(e)?)))
            }
            Some(other) => Err(format!("{other:?} is not read here")),
            None => Err("the expression ends too soon".into()),
        }
    }

    fn postfix(&mut self) -> Result<E, String> {
        let mut e = self.atom()?;
        loop {
            if self.op(".") {
                let Some(Tok::Name(n)) = self.t.get(self.k).cloned() else { return Err("a name is missing after the dot".into()) };
                self.k += 1;
                e = match (&e, n.as_str()) {
                    (E::Space(..) | E::When(..) | E::Row(_) | E::Col(_) | E::Whole(..), "str") if !matches!(e, E::Space("pl", None)) => E::Space("str", Some(Box::new(e))),
                    (E::Space(..) | E::When(..) | E::Row(_) | E::Col(_) | E::Whole(..), "dt") if !matches!(e, E::Space("pl", None)) => E::Space("dt", Some(Box::new(e))),
                    _ => E::Method(Box::new(e), n),
                };
            } else if self.op("(") {
                let args = self.args()?;
                let E::Method(of, name) = e else { return Err("only a function or method is called".into()) };
                e = self.call(*of, &name, args)?;
            } else {
                return Ok(e);
            }
        }
    }

    fn call(&mut self, of: E, name: &str, args: Vec<(Option<String>, String)>) -> Result<E, String> {
        let arg = |k: usize| args.get(k).map(|(_, v)| v.clone()).ok_or_else(|| format!(".{name} needs its argument"));
        let text = |k: usize| arg(k).ok().and_then(|v| v.strip_prefix('"').and_then(|v| v.strip_suffix('"')).map(|v| v.replace("\"\"", "\"")));
        match of {
            E::Space("pl", None) => match name {
                "col" => Ok(E::Col(text(0).ok_or("pl.col takes the name of a column, in quotes")?)),
                "lit" => Ok(E::Row(arg(0)?)),
                "when" => Ok(E::When(vec![(arg(0)?, String::new())], None)),
                other => Err(format!("pl.{other} has no formula in Excel")),
            },
            E::When(mut arms, None) => match name {
                "then" if arms.last().is_some_and(|a| a.1.is_empty()) => {
                    if let Some(last) = arms.last_mut() {
                        last.1 = arg(0)?;
                    }
                    Ok(E::When(arms, None))
                }
                "when" => {
                    arms.push((arg(0)?, String::new()));
                    Ok(E::When(arms, None))
                }
                "otherwise" => Ok(E::When(arms, Some(arg(0)?))),
                other => Err(format!(".{other} after pl.when is not read")),
            },
            E::Space("str", Some(x)) => {
                let x = self.row(*x)?;
                Ok(E::Row(match name {
                    "to_uppercase" => format!("UPPER({x})"),
                    "to_lowercase" => format!("LOWER({x})"),
                    "len_chars" => format!("LEN({x})"),
                    "strip_chars" => format!("TRIM({x})"),
                    "contains" if args.iter().any(|(k, v)| k.as_deref() == Some("literal") && v == "TRUE") || text(0).is_some_and(|t| !t.contains(['.', '*', '+', '?', '[', '(', '^', '$', '|', '\\'])) => format!("ISNUMBER(FIND({},{x}))", arg(0)?),
                    "starts_with" => format!("LEFT({x},LEN({a}))={a}", a = arg(0)?),
                    other => return Err(format!(".str.{other} has no formula in Excel")),
                }))
            }
            E::Space("dt", Some(x)) => {
                let x = self.row(*x)?;
                Ok(E::Row(match name {
                    "year" => format!("YEAR({x})"),
                    "month" => format!("MONTH({x})"),
                    "day" => format!("DAY({x})"),
                    other => return Err(format!(".dt.{other} has no formula in Excel")),
                }))
            }
            E::Whole(f, c) if name == "over" => {
                let g = text(0).ok_or(".over takes the name of a column, in quotes")?;
                let t = self.table;
                Ok(E::Row(match f {
                    "SUM" => format!("SUMIFS({t}[{c}],{t}[{g}],[@{g}])"),
                    "AVERAGE" => format!("AVERAGEIFS({t}[{c}],{t}[{g}],[@{g}])"),
                    "MIN" => format!("MINIFS({t}[{c}],{t}[{g}],[@{g}])"),
                    "MAX" => format!("MAXIFS({t}[{c}],{t}[{g}],[@{g}])"),
                    "COUNTA" | "ROWS" => format!("COUNTIFS({t}[{g}],[@{g}])"),
                    other => return Err(format!("{other} of a group has no formula in Excel")),
                }))
            }
            E::Col(c) if matches!(name, "sum" | "mean" | "min" | "max" | "count" | "len" | "median") => Ok(E::Whole(
                match name {
                    "sum" => "SUM",
                    "mean" => "AVERAGE",
                    "min" => "MIN",
                    "max" => "MAX",
                    "median" => "MEDIAN",
                    "count" => "COUNTA",
                    _ => "ROWS",
                },
                c,
            )),
            x => {
                let x = self.row(x)?;
                Ok(E::Row(match name {
                    "abs" => format!("ABS({x})"),
                    "round" => format!("ROUND({x},{})", arg(0).unwrap_or_else(|_| "0".into())),
                    "sqrt" => format!("SQRT({x})"),
                    "log" if args.is_empty() => format!("LN({x})"),
                    "log" => format!("LOG({x},{})", arg(0)?),
                    "exp" => format!("EXP({x})"),
                    "floor" => format!("INT({x})"),
                    "is_null" => format!("ISBLANK({x})"),
                    "is_not_null" => format!("NOT(ISBLANK({x}))"),
                    "fill_null" => format!("IF(ISBLANK({x}),{},{x})", arg(0)?),
                    "alias" => x,
                    other => return Err(format!(".{other} has no formula in Excel")),
                }))
            }
        }
    }
}

/// The Excel formula (with `=`, columns of the row as `[@name]`, whole columns as
/// `Table[name]`) of a Polars expression of the table `table`.
pub fn formula(expr: &str, table: &str) -> Result<String, String> {
    let t = tokens(expr)?;
    let mut p = P { t: &t, k: 0, table };
    let out = p.expr()?;
    if p.k != t.len() {
        return Err(format!("the expression goes on after {out}"));
    }
    Ok(format!("={out}"))
}

#[cfg(test)]
mod tests {
    use super::formula;

    #[test]
    fn polars_as_excel() {
        let f = |e: &str| formula(e, "T").unwrap();
        assert_eq!(f(r#"pl.col("menge") * pl.col("preis")"#), "=[@menge]*[@preis]");
        assert_eq!(f(r#"(pl.col("a") + 1) / 2"#), "=([@a]+1)/2");
        assert_eq!(f(r#"pl.when(pl.col("a") > 2).then(pl.lit("viel")).otherwise(pl.lit("wenig"))"#), r#"=IF([@a]>2,"viel","wenig")"#);
        assert_eq!(f(r#"pl.when(pl.col("a") > 2).then(1).when(pl.col("a") > 1).then(2).otherwise(3)"#), "=IF([@a]>2,1,IF([@a]>1,2,3))");
        assert_eq!(f(r#"pl.col("betrag").round(2).abs()"#), "=ABS(ROUND([@betrag],2))");
        assert_eq!(f(r#"pl.col("name").str.to_uppercase()"#), "=UPPER([@name])");
        assert_eq!(f(r#"pl.col("betrag") / pl.col("betrag").sum()"#), "=[@betrag]/SUM(T[betrag])");
        assert_eq!(f(r#"pl.col("betrag").sum().over("region")"#), "=SUMIFS(T[betrag],T[region],[@region])");
        assert_eq!(f(r#"(pl.col("a") == 1) & ~(pl.col("b") != "x")"#), r#"=AND(([@a]=1),NOT(([@b]<>"x")))"#);
        assert_eq!(f(r#"pl.col("d").dt.year()"#), "=YEAR([@d])");
        assert_eq!(f("pl.col('a') ** 2 % 3"), "=MOD([@a]^2,3)");
    }

    #[test]
    fn what_excel_has_not_is_said() {
        assert!(formula(r#"pl.col("a").rolling_mean(3)"#, "T").unwrap_err().contains("rolling_mean"));
        assert!(formula(r#"pl.col("a").str.extract("x(\d)")"#, "T").unwrap_err().contains("extract"));
        assert!(formula(r#"pl.col("a") +"#, "T").is_err());
    }
}
