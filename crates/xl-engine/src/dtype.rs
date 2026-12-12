//! The types of Polars as a tree, without Polars: what the editor needs to show and
//! change a value of any type (a list in a struct in a list …).
//!
//! The text of a type is that of the note's `polars` (`crates/xl-polars/src/types.rs`
//! writes it): `Int64`, `Decimal(10, 2)`, `List(Int64)`, `Array(Float64, 3)`,
//! `Struct(ort: String, plz: Int64)`, `Enum(niedrig, hoch)`. A value of a list, array or
//! struct is JSON in its cell.

use serde_json::{json, Value as J};

/// A type of Polars.
#[derive(Debug, Clone, PartialEq)]
pub enum Type {
    /// A type with no parts: `Int64`, `String`, `Date`, `Decimal(10, 2)` …
    Plain(String),
    List(Box<Type>),
    Array(Box<Type>, usize),
    Struct(Vec<(String, Type)>),
    Enum(Vec<String>),
}

/// The parts of `a, b(c, d), e` at its commas, not those inside brackets.
fn parts(text: &str) -> Vec<&str> {
    let (mut out, mut depth, mut from) = (Vec::new(), 0i32, 0);
    for (k, c) in text.char_indices() {
        match c {
            '(' => depth += 1,
            ')' => depth -= 1,
            ',' if depth == 0 => {
                out.push(text[from..k].trim());
                from = k + 1;
            }
            _ => {}
        }
    }
    if !text[from..].trim().is_empty() {
        out.push(text[from..].trim());
    }
    out
}

impl Type {
    /// The type a text names.
    pub fn parse(text: &str) -> Result<Type, String> {
        let text = text.trim();
        let (name, inner) = match text.split_once('(') {
            Some((name, rest)) => (name.trim(), Some(rest.strip_suffix(')').ok_or_else(|| format!("the type {text:?} lacks its closing bracket"))?)),
            None => (text, None),
        };
        let args = inner.map(parts).unwrap_or_default();
        Ok(match (name, args.as_slice()) {
            ("List", [inner]) => Type::List(Box::new(Type::parse(inner)?)),
            ("Array", [inner, n]) => Type::Array(Box::new(Type::parse(inner)?), n.parse().map_err(|_| format!("{n:?} is no length of an array"))?),
            ("Struct", fields) if !fields.is_empty() => Type::Struct(
                fields
                    .iter()
                    .map(|f| {
                        let (name, t) = f.split_once(':').ok_or_else(|| format!("a field of a struct is written `name: Type`, not {f:?}"))?;
                        Ok((name.trim().to_string(), Type::parse(t)?))
                    })
                    .collect::<Result<_, String>>()?,
            ),
            ("Enum", cats) if !cats.is_empty() => Type::Enum(cats.iter().map(|c| c.to_string()).collect()),
            ("", _) => return Err("a type has a name".into()),
            _ => Type::Plain(text.to_string()),
        })
    }

    /// The type as text again.
    pub fn text(&self) -> String {
        match self {
            Type::Plain(t) => t.clone(),
            Type::List(t) => format!("List({})", t.text()),
            Type::Array(t, n) => format!("Array({}, {n})", t.text()),
            Type::Struct(fields) => format!("Struct({})", fields.iter().map(|(n, t)| format!("{n}: {}", t.text())).collect::<Vec<_>>().join(", ")),
            Type::Enum(cats) => format!("Enum({})", cats.join(", ")),
        }
    }

    /// Whether a value of the type has parts (and is JSON in its cell).
    pub fn nested(&self) -> bool {
        matches!(self, Type::List(_) | Type::Array(..) | Type::Struct(_))
    }

    /// The type at a path into a value of this type.
    pub fn at(&self, steps: &[crate::path::Step]) -> Option<&Type> {
        use crate::path::Step;
        steps.iter().try_fold(self, |t, s| match (t, s) {
            (Type::List(inner) | Type::Array(inner, _), Step::At(_)) => Some(&**inner),
            (Type::Struct(fields), Step::Field(f)) => fields.iter().find(|(n, _)| n == f).map(|(_, t)| t),
            _ => None,
        })
    }

    /// A new, empty value of the type: what a new element of a list starts as. A list
    /// is empty, an array has its length of empty values, a struct each field empty.
    pub fn empty(&self) -> J {
        match self {
            Type::Plain(_) | Type::Enum(_) => J::Null,
            Type::List(_) => json!([]),
            Type::Array(inner, n) => J::Array(vec![inner.empty(); *n]),
            Type::Struct(fields) => J::Object(fields.iter().map(|(n, t)| (n.clone(), t.empty())).collect()),
        }
    }

    /// The type as a tree for the app: `{"kind": "struct", "fields": [{"name", "type"}]}`,
    /// `{"kind": "list", "of": …}`, `{"kind": "array", "of": …, "size": 3}`,
    /// `{"kind": "enum", "values": [...]}`, `{"kind": "plain", "name": "Int64"}`; each
    /// with `text`, its type as text.
    pub fn tree(&self) -> J {
        let mut out = match self {
            Type::Plain(t) => json!({ "kind": "plain", "name": t }),
            Type::List(t) => json!({ "kind": "list", "of": t.tree() }),
            Type::Array(t, n) => json!({ "kind": "array", "of": t.tree(), "size": n }),
            Type::Struct(fields) => json!({ "kind": "struct", "fields": fields.iter().map(|(n, t)| json!({ "name": n, "type": t.tree() })).collect::<Vec<_>>() }),
            Type::Enum(cats) => json!({ "kind": "enum", "values": cats }),
        };
        out["text"] = json!(self.text());
        out
    }

    /// A value of the type, short, as a cell shows it: `3 Werte: 12, 15, 9`,
    /// `ort: Köln, plz: 50667`, at most about `room` characters.
    pub fn short(&self, value: &J, room: usize) -> String {
        let mut text = self.shown(value, 0);
        if text.chars().count() > room {
            text = text.chars().take(room.saturating_sub(1)).collect::<String>() + "…";
        }
        text
    }

    fn shown(&self, value: &J, depth: usize) -> String {
        let plain = |v: &J| match v {
            J::Null => String::new(),
            J::String(s) => s.clone(),
            other => other.to_string(),
        };
        match (self, value) {
            (_, J::Null) => String::new(),
            (Type::List(inner) | Type::Array(inner, _), J::Array(items)) => {
                let shown: Vec<String> = items.iter().take(6).map(|v| inner.shown(v, depth + 1)).collect();
                let more = if items.len() > 6 { ", …" } else { "" };
                if depth == 0 {
                    let n = items.len();
                    format!("{n} {}: {}{more}", if n == 1 { "Wert" } else { "Werte" }, shown.join(", "))
                } else {
                    format!("[{}{more}]", shown.join(", "))
                }
            }
            (Type::Struct(fields), J::Object(o)) => {
                let shown: Vec<String> = fields.iter().filter_map(|(n, t)| o.get(n).filter(|v| !v.is_null()).map(|v| format!("{n}: {}", t.shown(v, depth + 1)))).collect();
                if depth == 0 { shown.join(", ") } else { format!("{{{}}}", shown.join(", ")) }
            }
            (_, v) => plain(v),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::path::parse;

    #[test]
    fn types_read_and_write_alike() {
        for t in ["Int64", "Decimal(10, 2)", "List(Int64)", "Array(Float64, 3)", "Struct(ort: String, plz: Int64)", "List(Struct(a: List(String), b: Date))", "Enum(niedrig, hoch)", "Datetime(us, Europe/Berlin)"] {
            assert_eq!(Type::parse(t).unwrap().text(), t);
        }
    }

    #[test]
    fn empty_values_and_types_at_a_path() {
        let t = Type::parse("Struct(name: String, posten: List(Struct(menge: Int64, tags: Array(String, 2))))").unwrap();
        assert_eq!(t.empty(), json!({"name": null, "posten": []}));
        let element = t.at(&parse("posten[0]").unwrap()).unwrap();
        assert_eq!(element.empty(), json!({"menge": null, "tags": [null, null]}));
        assert_eq!(t.at(&parse("posten[3].menge").unwrap()), Some(&Type::Plain("Int64".into())));
        assert_eq!(t.at(&parse("posten.menge").unwrap()), None);
    }

    #[test]
    fn short_text_of_a_value() {
        let list = Type::parse("List(Int64)").unwrap();
        assert_eq!(list.short(&json!([12, 15, 9]), 40), "3 Werte: 12, 15, 9");
        let s = Type::parse("Struct(ort: String, plz: Int64)").unwrap();
        assert_eq!(s.short(&json!({"ort": "Köln", "plz": 50667}), 40), "ort: Köln, plz: 50667");
        assert_eq!(list.short(&json!([1, 2, 3, 4, 5, 6, 7, 8]), 14), "8 Werte: 1, 2…");
    }
}
