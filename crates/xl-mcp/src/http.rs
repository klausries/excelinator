//! The server over HTTP: MCP messages, the files of the workspace, the app and its
//! interface.

use crate::{plain_name, Config};
use serde_json::{json, Value as J};
use std::path::Path;

/// Percent-encoding of a file name for a link.
pub(crate) fn encode(name: &str) -> String {
    name.bytes().map(|b| if b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~') { (b as char).to_string() } else { format!("%{b:02X}") }).collect()
}

fn decode(text: &str) -> String {
    let b = text.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        match (b[i], b.get(i + 1..i + 3).and_then(|h| std::str::from_utf8(h).ok()).and_then(|h| u8::from_str_radix(h, 16).ok())) {
            (b'%', Some(v)) => {
                out.push(v);
                i += 3;
            }
            (c, _) => {
                out.push(c);
                i += 1;
            }
        }
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn html(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

/// The page of the workspace: its files, and a way to add one.
fn files_page(cfg: &Config, w: &Path) -> String {
    let mut names: Vec<String> = std::fs::read_dir(w).into_iter().flatten().flatten().filter(|e| e.path().is_file()).map(|e| e.file_name().to_string_lossy().into_owned()).filter(|n| !n.starts_with(['.', '~'])).collect();
    names.sort();
    let base = cfg.files_url.clone().unwrap_or_default();
    let list: String = if names.is_empty() { "<li>(none yet)</li>".into() } else { names.iter().map(|n| format!("<li><a href=\"{base}/{}\">{}</a></li>", encode(n), html(n))).collect() };
    format!(
        "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>xl-mcp workspace</title>\
<style>body{{font:16px system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem}}li{{margin:.3rem 0}}</style>\
<h1>Workbooks</h1><p>Excel files here can be opened by the agent by name. Files it exports appear here too.</p>\
<p><input type=\"file\" id=\"f\" accept=\".xlsx,.xlsm,.xls\"> <button id=\"b\">Upload</button> <span id=\"s\"></span></p><ul>{list}</ul>\
<script>document.getElementById('b').onclick=async()=>{{const f=document.getElementById('f').files[0];const s=document.getElementById('s');if(!f){{s.textContent='Choose a file first.';return}}\
s.textContent='Uploading…';const r=await fetch(location.pathname.replace(/\\/$/,'')+'/'+encodeURIComponent(f.name),{{method:'PUT',body:f}});s.textContent=r.ok?'Done.':'Failed: '+await r.text();if(r.ok)location.reload()}}</script>"
    )
}

const MAX_UPLOAD: u64 = 300 << 20;

/// The token of a server that runs for its own machine only (`--app`).
pub(crate) const LOCAL: &str = "local";

/// A file of the app: its type and content. The app is built from `app/web`
/// (`tools/build_app.sh`); its files are part of the program. With `--web-dir DIR` they
/// are read from there instead (for work on the app: `app/web/build/jaspr`).
fn page(cfg: &Config, name: &str) -> Option<(&'static str, String)> {
    let (file, kind, built_in) = match name {
        "" | "index.html" => ("index.html", "text/html; charset=utf-8", include_str!("../web/index.html")),
        "main.client.dart.js" => ("main.client.dart.js", "text/javascript; charset=utf-8", include_str!("../web/main.client.dart.js")),
        // A page that shows the app as a chat does (see `app_page`), to try that out.
        "chat.html" => ("chat.html", "text/html; charset=utf-8", include_str!("../web/chat.html")),
        "app.css" => ("app.css", "text/css; charset=utf-8", include_str!("../web/app.css")),
        _ => return None,
    };
    let from_disk = cfg.web_dir.as_ref().and_then(|d| std::fs::read_to_string(d.join(file)).ok());
    Some((kind, from_disk.unwrap_or_else(|| built_in.to_string())))
}

/// The app as one page with its style and program inside: what a chat shows in a
/// frame that may load nothing else.
pub(crate) fn app_page(cfg: &Config) -> String {
    let part = |name: &str| page(cfg, name).map(|p| p.1).unwrap_or_default();
    format!("<!doctype html><html lang=\"de\"><head><meta charset=\"utf-8\"><title>excelinator</title><style>{}</style></head><body><script>{}</script></body></html>", part("app.css"), part("main.client.dart.js").replace("</script", "<\\/script"))
}

/// An answer to a request: its status, headers and body.
pub struct Reply {
    pub status: u16,
    pub headers: Vec<(String, String)>,
    pub body: Vec<u8>,
}

impl Reply {
    fn new(status: u16, kind: &str, body: impl Into<Vec<u8>>) -> Reply {
        Reply { status, headers: vec![("Content-Type".into(), kind.into())], body: body.into() }
    }

    fn text(status: u16, body: impl Into<String>) -> Reply {
        Reply::new(status, "text/plain; charset=utf-8", body.into())
    }

    fn json(status: u16, body: &J) -> Reply {
        Reply::new(status, "application/json", body.to_string())
    }

    fn with(mut self, name: &str, value: &str) -> Reply {
        self.headers.push((name.into(), value.into()));
        self
    }
}

/// The largest body a request may have.
pub const MAX_BODY: u64 = MAX_UPLOAD;

/// One request of the server (`token` is part of every address; [`LOCAL`] for the app
/// of this machine): its method, its address, a header by name, its body. The answer
/// is worked out here; who listens on the network and sends it is the caller's business
/// (the program: `tiny_http`; built for WebAssembly: the host's Python).
/// Who a request is from: a name where the access file gives one, and what they may do.
#[derive(Clone, Debug)]
pub struct Who {
    pub name: Option<String>,
    pub role: crate::Role,
    /// The key of the access file they came with.
    pub(crate) key: Option<String>,
}

/// The key a request comes with: in its address (`/api/KEY/...`); `me` there says to take
/// it from the cookie of the page or the `Authorization` header (`Bearer KEY`).
fn key_of(parts: &[String], header: &dyn Fn(&str) -> Option<String>) -> Option<String> {
    let given = parts.get(1).filter(|k| k.as_str() != "me").cloned();
    let bearer = header("Authorization").and_then(|a| a.strip_prefix("Bearer ").map(|k| k.trim().to_string()));
    let cookie = header("Cookie").and_then(|c| c.split(';').map(str::trim).find_map(|p| p.strip_prefix("xl=").map(str::to_string)));
    given.or(bearer).or(cookie)
}

/// Whether a `Host` header names this machine: the whole name, as `localhost.example.com` is someone else's.
fn of_this_machine(host: &str) -> bool {
    let name = host.split_once(':').map_or(host, |(name, _)| name);
    name == "127.0.0.1" || name.eq_ignore_ascii_case("localhost")
}

/// Whether a request may come in, before its body is read: who it is from, or the answer
/// that turns it away. The server of this machine (`--app`) takes its own pages only;
/// one for others (`--http`) takes the token or a key of the access file, and a page of
/// another origin is turned away (`Origin` against `--public-url`, else the host asked).
pub fn admit(cfg: &Config, token: &str, method: &str, url: &str, header: &dyn Fn(&str) -> Option<String>) -> Result<Who, Reply> {
    let url = url.split('?').next().unwrap_or("");
    let parts: Vec<String> = url.trim_matches('/').split('/').map(decode).collect();
    let host = header("Host").unwrap_or_default();
    let origin = cfg.origin.clone().unwrap_or_else(|| format!("http://{host}"));
    if token == LOCAL && !of_this_machine(&host) {
        return Err(Reply::text(403, "this server answers its own pages only"));
    }
    if header("Origin").is_some_and(|o| o != origin) {
        return Err(Reply::text(403, "this server answers its own pages only"));
    }
    if url == "/" && token == LOCAL {
        return Err(Reply::text(302, "").with("Location", &format!("/app/{LOCAL}/")));
    }
    if parts.len() < 2 || !matches!(parts[0].as_str(), "mcp" | "files" | "app" | "api") {
        return Err(Reply::text(404, "not found"));
    }
    if parts[0] == "api" && method != "POST" {
        return Err(Reply::text(405, "POST a call").with("Allow", "POST"));
    }
    let manage = Who { name: None, role: crate::Role::Manage, key: None };
    if token == LOCAL {
        return match parts[1].as_str() {
            LOCAL | "me" => Ok(manage),
            _ => Err(Reply::text(404, "not found")),
        };
    }
    let key = key_of(&parts, header).unwrap_or_default();
    if cfg.access.is_empty() {
        return if key == token { Ok(manage) } else { Err(Reply::text(404, "not found")) };
    }
    match cfg.access.iter().find(|p| p.key == key) {
        Some(p) => Ok(Who { name: Some(p.name.clone()), role: p.role, key: Some(p.key.clone()) }),
        None => Err(Reply::text(404, "not found")),
    }
}

/// The tools of an agent that only read (beside those the list of calls names).
const READING_TOOLS: &[&str] = &["describe", "read_region", "read_range", "verify", "port_guide", "show_app", "list_workbooks", "list_versions", "polars_code"];

/// Whether `who` may make the call `op` (with its arguments): refused with why if not.
pub(crate) fn may(cfg: &Config, who: &Who, op: &str, args: &J) -> Result<(), String> {
    use crate::api::Class;
    use crate::Role;
    let name = who.name.clone().unwrap_or_default();
    match who.role {
        Role::Manage => Ok(()),
        Role::Change => {
            // What touches a store as a whole: a file opened over it, the workbook let go, a
            // version brought back.
            let over = op == "open" && args["file"].as_str().or(args["path"].as_str()).and_then(|f| cfg.place(&format!("{f}.store")).ok()).is_some_and(|d| d.exists());
            match matches!(op, "detach" | "restore") || over {
                true => Err(xl_engine::said::said("may_not", &[&name, op], format!("{name} may change data, not the store as a whole ({op}): ask one who manages it"))),
                false => Ok(()),
            }
        }
        Role::Read => match crate::api::class(op) == Class::Read || matches!(op, "workspace" | "words" | "codes" | "state" | "ops") {
            true => Ok(()),
            false => Err(xl_engine::said::said("may_only_read", &[&name, op], format!("{name} may read, not change ({op})"))),
        },
    }
}

/// The call an MCP message makes, for [`may`]: (op, its arguments).
fn call_of(msg: &J) -> Option<(String, J)> {
    if msg["method"] != "tools/call" {
        return None;
    }
    let tool = msg["params"]["name"].as_str().unwrap_or("");
    let args = msg["params"]["arguments"].clone();
    if tool == "app_call" {
        return Some((args["op"].as_str().unwrap_or("").to_string(), args["args"].clone()));
    }
    let op = crate::api::op_of_tool(tool).map(str::to_string).unwrap_or_else(|| if READING_TOOLS.contains(&tool) { "rows".to_string() } else { tool.to_string() });
    Some((op, args))
}

pub fn handle(cfg: &Config, token: &str, method: &str, url: &str, header: &dyn Fn(&str) -> Option<String>, body: &[u8]) -> Reply {
    let who = match admit(cfg, token, method, url, header) {
        Ok(who) => who,
        Err(reply) => return reply,
    };
    let Some(workspace) = cfg.workspace.clone() else { return Reply::text(500, "the HTTP transport has no workspace") };
    // The links of an answer hold the key of the one who asked: the token opens nothing where there are keys.
    let own = who.key.as_ref().zip(cfg.files_url.as_ref()).map(|(key, url)| Config { files_url: url.rsplit_once('/').map(|(base, _)| format!("{base}/{key}")), ..cfg.clone() });
    let cfg = own.as_ref().unwrap_or(cfg);
    let url = url.split('?').next().unwrap_or("");
    let parts: Vec<String> = url.trim_matches('/').split('/').map(decode).collect();
    let text_body = || String::from_utf8_lossy(body).into_owned();
    // (Who a call is from is the server's to say, where it knows: not the caller's.)
    let signed = |mut args: J| {
        if let (Some(name), Some(o)) = (&who.name, args.as_object_mut()) {
            o.insert("by".into(), json!(name));
        }
        args
    };
    if parts[0] == "app" {
        match page(cfg, parts.get(2).map_or("", String::as_str)) {
            Some((kind, page)) => {
                let mut reply = Reply::new(200, kind, page).with("Cache-Control", "no-store");
                // The page asks with the key in a cookie, not in the addresses it calls.
                if let Some(key) = key_of(&parts, header).filter(|k| k != LOCAL) {
                    let secure = if cfg.origin.as_deref().is_some_and(|o| o.starts_with("https://")) { "; Secure" } else { "" };
                    reply = reply.with("Set-Cookie", &format!("xl={key}; Path=/; SameSite=Strict; HttpOnly{secure}"));
                }
                reply
            }
            None => Reply::text(404, "not found"),
        }
    } else if parts[0] == "api" {
        // One call of the app: its name in the address (`/api/KEY/op`, or `/api/me/op` with
        // the key in the cookie), its arguments as JSON.
        let body = text_body();
        let args = if body.trim().is_empty() { Ok(json!({})) } else { serde_json::from_str::<J>(&body).map_err(|e| format!("not JSON: {e}")) };
        let op = parts.get(2).map_or("", String::as_str);
        // How a table lies on the screen of one who may only read is not kept.
        if who.role == crate::Role::Read && crate::api::class(op) == crate::api::Class::Layout {
            return Reply::json(200, &json!({}));
        }
        let start = std::time::Instant::now();
        let done = args.map(signed).and_then(|args| {
            may(cfg, &who, op, &args)?;
            let mut done = crate::guarded(|| crate::api::call(cfg, op, &args));
            crate::log_call(cfg, op, &args, &done.as_ref().map(|v| v.to_string()).map_err(String::clone), start.elapsed());
            // The workspace says who one is here and what one may do.
            if let (Ok(out), "workspace") = (&mut done, op) {
                out["who"] = json!(who.name);
                out["role"] = json!(who.role.word());
            }
            done
        });
        match done {
            Ok(v) => Reply::json(200, &v),
            Err(why) => Reply::json(400, &json!({ "error": why })),
        }
    } else if parts[0] == "mcp" {
        if method != "POST" {
            return Reply::text(405, "POST one JSON-RPC message").with("Allow", "POST");
        }
        // A tool call: what the key may do, and who it is from.
        let one = |m: &J| -> Option<J> {
            let mut m = m.clone();
            if let Some((op, args)) = call_of(&m) {
                if let Err(why) = may(cfg, &who, &op, &args) {
                    return Some(json!({ "jsonrpc": "2.0", "id": m["id"], "result": { "content": [{ "type": "text", "text": why }], "isError": true } }));
                }
                let at = if m["params"]["name"] == "app_call" { "/params/arguments/args" } else { "/params/arguments" };
                if let Some(a) = m.pointer_mut(at) {
                    *a = signed(a.take());
                }
            }
            crate::answer(cfg, &m)
        };
        match serde_json::from_str::<J>(&text_body()) {
            Err(e) => Reply::json(400, &json!({ "jsonrpc": "2.0", "id": null, "error": { "code": -32700, "message": format!("not JSON: {e}") } })),
            Ok(J::Array(batch)) => {
                let replies: Vec<J> = batch.iter().filter_map(one).collect();
                if replies.is_empty() { Reply::text(202, "") } else { Reply::json(200, &J::Array(replies)) }
            }
            Ok(msg) => match one(&msg) {
                Some(reply) => Reply::json(200, &reply),
                None => Reply::text(202, ""),
            },
        }
    } else if parts.len() == 2 {
        Reply::new(200, "text/html; charset=utf-8", files_page(cfg, &workspace))
    } else {
        match (plain_name(&parts[2..].join("/")), method) {
            (Err(why), _) => Reply::text(400, why),
            (Ok(_), "PUT") if who.role == crate::Role::Read => Reply::text(403, "one who may only read puts no files here"),
            (Ok(_), "PUT") if body.len() as u64 > MAX_UPLOAD => Reply::text(413, "the file is larger than 300 MB"),
            (Ok(name), "PUT") => match xl_engine::store::put(&workspace.join(name), body) {
                Ok(()) => Reply::text(200, format!("stored: {name}")),
                Err(e) => Reply::text(500, format!("cannot store {name}: {e}")),
            },
            (Ok(name), "GET") => match std::fs::read(workspace.join(name)) {
                Ok(data) if workspace.join(name).is_file() => {
                    let kind = if name.to_ascii_lowercase().ends_with(".xlsx") { "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } else { "application/octet-stream" };
                    Reply::new(200, kind, data).with("Content-Disposition", &format!("attachment; filename*=UTF-8''{}", encode(name)))
                }
                _ => Reply::text(404, "not found"),
            },
            _ => Reply::text(405, "GET or PUT"),
        }
    }
}

/// What a server says when it starts to listen.
pub fn banner(addr: &str, token: &str) -> String {
    let mut out = format!("listening on http://{addr}");
    if token == LOCAL {
        out.push_str(&format!("\nthe app: http://{addr}/"));
    }
    out
}

/// Send an answer (a header that is not valid is left out).
#[cfg(feature = "native")]
fn respond(request: tiny_http::Request, reply: Reply) {
    let mut response = tiny_http::Response::from_data(reply.body).with_status_code(reply.status);
    for (k, v) in &reply.headers {
        if let Ok(h) = tiny_http::Header::from_bytes(k.as_bytes(), v.as_bytes()) {
            response.add_header(h);
        }
    }
    let _ = request.respond(response);
}

/// An answer to a request whose body was not read: what is left of it is read off on a
/// thread of its own, so that a client that sends it slowly, or never, holds up nobody else.
#[cfg(feature = "native")]
fn answer_apart(request: tiny_http::Request, reply: Reply) {
    std::thread::spawn(move || respond(request, reply));
}

#[cfg(feature = "native")]
pub(crate) fn serve(cfg: &Config, addr: &str, token: &str) -> Result<(), String> {
    use std::io::Read;
    use tiny_http::Server;
    let server = Server::http(addr).map_err(|e| format!("cannot listen on {addr}: {e}"))?;
    // Who started the server may stop reading after the first line: that is no reason to stop.
    {
        use std::io::Write;
        let mut out = std::io::stdout().lock();
        let _ = writeln!(out, "{}", banner(&server.server_addr().to_string(), token)).and_then(|_| out.flush());
    }
    // Some calls at a time (`XL_THREADS`, else 8): what reads a store goes along beside
    // other readings, what changes it waits for the store alone (the locks of the store
    // say which: see `store::guarded`).
    let threads = std::env::var("XL_THREADS").ok().and_then(|n| n.parse().ok()).unwrap_or(8usize).max(1);
    std::thread::scope(|scope| {
        for _ in 0..threads {
            scope.spawn(|| {
                while let Ok(mut request) = server.recv() {
                    // Turned away before the body is read.
                    {
                        let said = |name: &str| request.headers().iter().find(|h| h.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|h| h.value.as_str().to_string());
                        if let Err(reply) = admit(cfg, token, request.method().as_str(), request.url(), &said) {
                            if request.body_length() == Some(0) || request.method() == &tiny_http::Method::Get { respond(request, reply) } else { answer_apart(request, reply) }
                            continue;
                        }
                    }
                    let mut body = Vec::new();
                    let expected = request.body_length();
                    let read = request.as_reader().take(MAX_UPLOAD + 1).read_to_end(&mut body);
                    // A body broken off on the way is not taken for a whole one.
                    if read.is_err() || expected.is_some_and(|n| (body.len() as u64) < (n as u64).min(MAX_UPLOAD + 1)) {
                        answer_apart(request, Reply::text(400, "the request broke off"));
                        continue;
                    }
                    let said = |name: &str| request.headers().iter().find(|h| h.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|h| h.value.as_str().to_string());
                    let reply = handle(cfg, token, request.method().as_str(), request.url(), &said, &body);
                    let whole = body.len() as u64 <= MAX_UPLOAD;
                    if whole { respond(request, reply) } else { answer_apart(request, reply) }
                }
            });
        }
    });
    Ok(())
}
