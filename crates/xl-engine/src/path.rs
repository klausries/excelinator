//! Places inside a value of a cell that holds lists and structs (written as JSON).
//!
//! A path is written as a field is reached in Python: `adresse.ort`, `posten[2].menge`,
//! `[0]`. A field whose name has a dot, a bracket or a quote in it is written in quotes:
//! `"a.b".c`, `"say \"hi\""`. The empty path is the whole value.

use serde_json::Value as J;

/// One step of a path: into a field of a struct, or to an element of a list.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Step {
    Field(String),
    At(usize),
}

/// The steps a path is written with (see the module).
pub fn parse(text: &str) -> Result<Vec<Step>, String> {
    let mut steps = Vec::new();
    let mut chars = text.trim().chars().peekable();
    let mut first = true;
    while let Some(&c) = chars.peek() {
        match c {
            '[' => {
                chars.next();
                let digits: String = std::iter::from_fn(|| chars.next_if(char::is_ascii_digit)).collect();
                if chars.next() != Some(']') || digits.is_empty() {
                    return Err(format!("{text:?}: an element of a list is written [number]"));
                }
                steps.push(Step::At(digits.parse().map_err(|_| format!("{text:?}: {digits} is too large for a place in a list"))?));
            }
            '.' if !first => {
                chars.next();
                steps.push(Step::Field(field(&mut chars, text)?));
            }
            _ if first => steps.push(Step::Field(field(&mut chars, text)?)),
            _ => return Err(format!("{text:?}: after a field comes `.field` or `[number]`, not {c:?}")),
        }
        first = false;
    }
    Ok(steps)
}

/// A field's name: up to the next `.` or `[`, or in quotes.
fn field(chars: &mut std::iter::Peekable<std::str::Chars<'_>>, text: &str) -> Result<String, String> {
    let mut name = String::new();
    if chars.peek() == Some(&'"') {
        chars.next();
        loop {
            match chars.next() {
                Some('\\') => name.extend(chars.next()),
                Some('"') => return Ok(name),
                Some(c) => name.push(c),
                None => return Err(format!("{text:?}: a quoted field lacks its closing quote")),
            }
        }
    }
    while let Some(c) = chars.next_if(|c| *c != '.' && *c != '[') {
        name.push(c);
    }
    if name.is_empty() {
        return Err(format!("{text:?}: a field without a name"));
    }
    Ok(name)
}

/// A path as text again (the inverse of [`parse`]).
pub fn text(steps: &[Step]) -> String {
    let mut out = String::new();
    for s in steps {
        match s {
            Step::At(k) => out.push_str(&format!("[{k}]")),
            Step::Field(f) => {
                if !out.is_empty() {
                    out.push('.');
                }
                if f.is_empty() || f.trim() != f || f.contains(['.', '[', ']', '"', '\\']) {
                    out.push('"');
                    out.push_str(&f.replace('\\', "\\\\").replace('"', "\\\""));
                    out.push('"');
                } else {
                    out.push_str(f);
                }
            }
        }
    }
    out
}

fn said(steps: &[Step]) -> String {
    if steps.is_empty() { "the value".into() } else { format!("{:?}", text(steps)) }
}

/// The value at a path, if there is one.
pub fn get<'a>(value: &'a J, steps: &[Step]) -> Option<&'a J> {
    steps.iter().try_fold(value, |v, s| match s {
        Step::Field(f) => v.as_object()?.get(f),
        Step::At(k) => v.as_array()?.get(*k),
    })
}

fn get_mut<'a>(value: &'a mut J, steps: &[Step]) -> Result<&'a mut J, String> {
    let mut v = value;
    for (k, s) in steps.iter().enumerate() {
        let here = &steps[..k];
        v = match s {
            Step::Field(f) => v.as_object_mut().ok_or_else(|| format!("{} is no struct: it has no field {f:?}", said(here)))?.get_mut(f).ok_or_else(|| format!("{} has no field {f:?}", said(here)))?,
            Step::At(i) => {
                let list = v.as_array_mut().ok_or_else(|| format!("{} is no list", said(here)))?;
                let n = list.len();
                list.get_mut(*i).ok_or_else(|| format!("{} has {n} elements: there is no [{i}]", said(here)))?
            }
        };
    }
    Ok(v)
}

/// The value with what is at `steps` replaced by `new`. The place must be there.
pub fn set(value: &J, steps: &[Step], new: J) -> Result<J, String> {
    let mut out = value.clone();
    *get_mut(&mut out, steps)? = new;
    Ok(out)
}

/// The value with `new` put into the list at `steps` before its element `at` (`at` as
/// long as the list: at its end).
pub fn insert(value: &J, steps: &[Step], at: usize, new: J) -> Result<J, String> {
    let mut out = value.clone();
    let target = get_mut(&mut out, steps)?;
    if target.is_null() {
        *target = J::Array(Vec::new());
    }
    let list = target.as_array_mut().ok_or_else(|| format!("{} is no list: nothing can be put into it", said(steps)))?;
    if at > list.len() {
        return Err(format!("{} has {} elements: a new one goes at 0 to {}", said(steps), list.len(), list.len()));
    }
    list.insert(at, new);
    Ok(out)
}

/// The value without the element `at` of the list at `steps`.
pub fn remove(value: &J, steps: &[Step], at: usize) -> Result<J, String> {
    let mut out = value.clone();
    let list = get_mut(&mut out, steps)?.as_array_mut().ok_or_else(|| format!("{} is no list", said(steps)))?;
    if at >= list.len() {
        return Err(format!("{} has {} elements: there is no [{at}]", said(steps), list.len()));
    }
    list.remove(at);
    Ok(out)
}

/// The value with the element `from` of the list at `steps` moved to be its element `to`.
pub fn moved(value: &J, steps: &[Step], from: usize, to: usize) -> Result<J, String> {
    let element = get(value, steps).and_then(|l| l.as_array()).and_then(|l| l.get(from)).cloned().ok_or_else(|| format!("{} has no element [{from}]", said(steps)))?;
    let without = remove(value, steps, from)?;
    insert(&without, steps, to, element)
}

/// A change of a value at a path, as the app and the tools send it:
/// `{"path": "posten[1].menge", "value": 3}`, `{"path": "posten", "insert": 2, "value": {…}}`,
/// `{"path": "posten", "remove": 2}`, `{"path": "posten", "move": [2, 0]}`.
pub fn change(value: &J, change: &J) -> Result<J, String> {
    let steps = parse(change["path"].as_str().unwrap_or(""))?;
    if let Some(at) = change["insert"].as_u64() {
        return insert(value, &steps, at as usize, change["value"].clone());
    }
    if let Some(at) = change["remove"].as_u64() {
        return remove(value, &steps, at as usize);
    }
    if let Some([from, to]) = change["move"].as_array().map(Vec::as_slice) {
        let (Some(from), Some(to)) = (from.as_u64(), to.as_u64()) else {
            return Err("`move` is two places of the list: [from, to]".into());
        };
        return moved(value, &steps, from as usize, to as usize);
    }
    if change.get("value").is_none() {
        return Err("a change at a path has `value`, `insert` with `value`, `remove` or `move`".into());
    }
    set(value, &steps, change["value"].clone())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn paths_are_read_as_written() {
        assert_eq!(parse("posten[2].menge").unwrap(), vec![Step::Field("posten".into()), Step::At(2), Step::Field("menge".into())]);
        assert_eq!(parse("[0][1]").unwrap(), vec![Step::At(0), Step::At(1)]);
        assert_eq!(parse("\"a.b\".c").unwrap(), vec![Step::Field("a.b".into()), Step::Field("c".into())]);
        assert_eq!(parse("").unwrap(), vec![]);
        assert!(parse("a[x]").is_err());
        assert!(parse("a..b").is_err());
        assert!(parse("\"open").is_err());
    }

    #[test]
    fn changes_reach_deep_and_say_what_is_not_there() {
        let v = json!({"kunde": {"ort": "Köln"}, "posten": [{"menge": 1}, {"menge": 2}]});
        assert_eq!(change(&v, &json!({"path": "posten[1].menge", "value": 5})).unwrap()["posten"][1]["menge"], 5);
        let more = change(&v, &json!({"path": "posten", "insert": 0, "value": {"menge": 9}})).unwrap();
        assert_eq!(more["posten"][0]["menge"], 9);
        assert_eq!(change(&more, &json!({"path": "posten", "remove": 0})).unwrap(), v);
        assert_eq!(change(&v, &json!({"path": "posten", "move": [1, 0]})).unwrap()["posten"][0]["menge"], 2);
        let why = change(&v, &json!({"path": "posten[5].menge", "value": 1})).unwrap_err();
        assert!(why.contains("2 elements"), "{why}");
        assert!(change(&v, &json!({"path": "kunde.plz", "value": 1})).unwrap_err().contains("no field \"plz\""));
        // An empty list (null) takes its first element.
        assert_eq!(change(&json!({"l": null}), &json!({"path": "l", "insert": 0, "value": 1})).unwrap(), json!({"l": [1]}));
    }
}

#[cfg(test)]
mod properties {
    use super::*;
    use proptest::prelude::*;
    use serde_json::json;

    fn name() -> impl Strategy<Value = String> {
        prop_oneof!["[a-z]{1,6}", "[a-z.\\[\\]\" ]{0,6}"]
    }

    proptest! {
        #[test]
        fn text_and_parse_are_inverse(steps in prop::collection::vec(prop_oneof![name().prop_map(Step::Field), (0usize..50).prop_map(Step::At)], 0..6)) {
            // A path begins with a field or a place; one written by `text` reads back the same.
            prop_assert_eq!(parse(&text(&steps)).unwrap(), steps);
        }

        #[test]
        fn insert_then_remove_is_nothing(list in prop::collection::vec(any::<i32>(), 0..8), at in 0usize..9, x in any::<i32>()) {
            let v = json!({"l": list});
            let at = at.min(v["l"].as_array().map_or(0, Vec::len));
            let more = insert(&v, &parse("l").unwrap(), at, json!(x)).unwrap();
            prop_assert_eq!(remove(&more, &parse("l").unwrap(), at).unwrap(), v);
        }

        #[test]
        fn a_set_changes_only_its_place(a in any::<i32>(), b in any::<i32>(), c in any::<i32>()) {
            let v = json!({"x": {"y": a}, "z": [b]});
            let changed = set(&v, &parse("x.y").unwrap(), json!(c)).unwrap();
            prop_assert_eq!(&changed["z"], &v["z"]);
            prop_assert_eq!(&changed["x"]["y"], &json!(c));
        }
    }
}
