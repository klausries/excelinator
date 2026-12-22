//! A small element tree over quick-xml, for the fragments this crate reads (fonts, fills,
//! borders, differential formats, theme colour schemes, table parts).

use quick_xml::events::{BytesStart, Event};
use quick_xml::{Reader, XmlVersion};

#[derive(Debug, Clone, Default)]
pub struct Node {
    /// Local name (`color` for `a:color`).
    pub name: String,
    pub attrs: Vec<(String, String)>,
    pub children: Vec<Node>,
    pub text: String,
}

impl Node {
    pub fn get(&self, k: &str) -> Option<&str> {
        self.attrs.iter().find(|(a, _)| a == k).map(|(_, v)| v.as_str())
    }

    pub fn child(&self, name: &str) -> Option<&Node> {
        self.children.iter().find(|c| c.name == name)
    }

    pub fn all<'a>(&'a self, name: &'a str) -> impl Iterator<Item = &'a Node> + 'a {
        self.children.iter().filter(move |c| c.name == name)
    }

    /// The first element of this name anywhere below, depth first.
    pub fn find(&self, name: &str) -> Option<&Node> {
        for c in &self.children {
            if c.name == name {
                return Some(c);
            }
            if let Some(n) = c.find(name) {
                return Some(n);
            }
        }
        None
    }

    /// ST_Boolean with the element-present default of true (`<b/>`, `<b val="0"/>`).
    pub fn flag(&self) -> bool {
        !matches!(self.get("val"), Some("0") | Some("false"))
    }

    /// An optional ST_Boolean attribute.
    pub fn bool_attr(&self, k: &str) -> Option<bool> {
        self.get(k).map(|v| matches!(v, "1" | "true"))
    }
}

fn local(s: &str) -> String {
    match s.rfind(':') {
        Some(i) => s[i + 1..].to_string(),
        None => s.to_string(),
    }
}

fn node_of(e: &BytesStart) -> Node {
    let mut n = Node { name: local(e.name().as_ref()), ..Node::default() };
    for a in e.attributes().flatten() {
        let key = local(a.key.as_ref());
        let value = a.normalized_value(XmlVersion::Implicit1_0).map(|v| v.into_owned()).unwrap_or_default();
        n.attrs.push((key, value));
    }
    n
}

/// The innermost open element; the root stays on the stack while parsing.
fn top(stack: &mut [Node]) -> Result<&mut Node, String> {
    stack.last_mut().ok_or_else(|| "unbalanced XML".to_string())
}

/// The elements of an XML document or fragment, under a root named `#root`.
pub fn parse(xml: &str) -> Result<Node, String> {
    let mut reader = Reader::from_str(xml);
    let mut stack = vec![Node { name: "#root".into(), ..Node::default() }];
    loop {
        match reader.read_event().map_err(|e| e.to_string())? {
            // (Themes and formats nest a few levels; dropping the tree recurses.)
            Event::Start(_) if stack.len() > 200 => return Err("XML nested too deeply".into()),
            Event::Start(e) => stack.push(node_of(&e)),
            Event::Empty(e) => {
                let n = node_of(&e);
                top(&mut stack)?.children.push(n);
            }
            Event::End(_) => {
                if stack.len() < 2 {
                    return Err("unbalanced XML".into());
                }
                let n = stack.pop().ok_or("unbalanced XML")?;
                top(&mut stack)?.children.push(n);
            }
            Event::Text(t) => top(&mut stack)?.text.push_str(&t.xml_content(XmlVersion::Implicit1_0)),
            Event::CData(t) => top(&mut stack)?.text.push_str(&t.xml_content(XmlVersion::Implicit1_0)),
            Event::GeneralRef(r) => {
                if let Some(c) = r.resolve_char_ref().map_err(|e| e.to_string())? {
                    top(&mut stack)?.text.push(c);
                } else {
                    let name: &str = &r;
                    let text = quick_xml::escape::resolve_predefined_entity(name).ok_or_else(|| format!("unknown entity &{name};"))?;
                    top(&mut stack)?.text.push_str(text);
                }
            }
            Event::DocType(_) => return Err("DOCTYPE is not allowed".into()),
            Event::Eof => break,
            _ => {}
        }
    }
    match (stack.pop(), stack.is_empty()) {
        (Some(root), true) => Ok(root),
        _ => Err("unclosed element".into()),
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn endless_nesting_is_an_error() {
        let deep = |n: usize| super::parse(&format!("{}{}", "<a>".repeat(n), "</a>".repeat(n)));
        assert!(deep(50).is_ok());
        assert!(deep(100_000).is_err());
    }
}
