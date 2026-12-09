//! Refusals with an id of their own: what a program that shows them to people (the app)
//! translates by, whatever the English words are, which agents read.
//!
//! A refusal is written `id(arg|arg): text`: the id, its arguments (a table, a column,
//! a person), and the text in English. [`of`] takes it apart again. The ids are the
//! ones of [`IDS`]; the app has a text in its own language for each (a test holds that).

/// The ids there are, with the arguments each takes.
pub const IDS: &[(&str, &[&str])] = &[
    ("changed_meanwhile", &["by", "what"]),
    ("held", &["by", "seconds"]),
    ("not_writable", &["folder"]),
    ("other_tab", &[]),
    ("has_workbook", &[]),
    ("no_table", &["table"]),
    ("no_column", &["table", "column"]),
    ("table_exists", &["table"]),
    ("table_name", &["name"]),
    ("not_alike", &["file", "why"]),
    ("not_utf8", &["file"]),
    ("by_address", &["at"]),
    ("regions_change", &[]),
    ("damaged_step", &["what"]),
    ("derive_cells", &["table"]),
    ("version_name", &["name"]),
    ("version_exists", &["name"]),
    ("no_version", &["name"]),
    ("may_not", &["who", "op"]),
    ("not_fitting", &["what"]),
    ("lost_state", &[]),
    ("header_empty", &["at"]),
    ("header_twice", &["name"]),
    ("table_rows", &["range"]),
    ("tables_overlap", &["range", "table"]),
    ("may_only_read", &["who", "op"]),
];

/// A refusal with its id and arguments (see the module).
pub fn said(id: &str, args: &[&str], text: impl std::fmt::Display) -> String {
    debug_assert!(IDS.iter().any(|(i, _)| *i == id), "no id {id}");
    format!("{id}({}): {text}", args.iter().map(|a| a.replace('|', " ").replace("): ", ") ")).collect::<Vec<_>>().join("|"))
}

/// A refusal taken apart: its id, its arguments and its text; `None` for one without an id.
pub fn of(text: &str) -> Option<(&str, Vec<&str>, &str)> {
    let open = text.find('(')?;
    let id = &text[..open];
    if !IDS.iter().any(|(i, _)| *i == id) {
        return None;
    }
    let close = text[open..].find("): ")? + open;
    let args = &text[open + 1..close];
    Some((id, if args.is_empty() { Vec::new() } else { args.split('|').collect() }, &text[close + 3..]))
}
