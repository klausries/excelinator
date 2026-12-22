//! `xl-mcp`: a Model Context Protocol server through which an agent moves an Excel
//! workbook into a store of tables and logic, works on it and brings it back, without
//! Python.
//!
//! A workbook is opened into a *store* (see `xl_polars::store`): a directory with the
//! data of its regions as Parquet files, a model document and the workbook. The tools
//! read and write the regions as rows, change the logic of calculated columns and
//! cells, run the store (everything recalculated by the formula engine) and give the
//! workbook back in its old layout.
//!
//! Three ways to run it:
//!
//! * `xl-mcp`: JSON-RPC over stdin and stdout, one message per line, for an agent on
//!   the same machine. Paths are paths of that machine.
//! * `xl-mcp --http ADDR --workspace DIR --token SECRET [--public-url URL]`: the
//!   Streamable HTTP transport, for an agent elsewhere (Microsoft Copilot Studio,
//!   ChatGPT). `POST /mcp/SECRET` takes one JSON-RPC message and answers with JSON.
//!   Such an agent sees no files of this machine: workbooks live in the workspace
//!   directory and are named, not addressed by path; they come in and go out through
//!   `/files/SECRET` (a page to upload and download) and `/files/SECRET/<name>` (PUT
//!   and GET). Nothing outside the workspace can be named.
//!   `/app/SECRET/` is the app (see `web/`), `POST /api/SECRET/<call>` its interface
//!   (see `api.rs`).
//! * `xl-mcp --app DIR [--port N]`: the same server for this machine only
//!   (`127.0.0.1`, port 8787), with the app at `http://127.0.0.1:8787/`.
//! * In a chat that shows apps (MCP Apps) the same app appears inside the conversation:
//!   the tool `show_app` names it as a resource (`ui://excelinator/app.html`, one page
//!   with all it needs), and the app's calls come back as the tool `app_call`.
//!   `/app/SECRET/chat.html?store=NAME.store` shows it the way such a chat does.
//! * `--log FILE` (all ways): every tool call (and the client's `initialize`, and each
//!   `resources/read`) is appended to FILE as a line of JSON
//!   (tool, arguments, answer, error or not, milliseconds).
// (The list of tools is one long `json!`.)
#![recursion_limit = "256"]

mod api;
pub mod engine;
mod http;
mod tools;

pub use engine::{set_backend, set_paths, set_port_check, MakeBackend, Paths, PortCheck};
pub use http::{admit, banner, handle, Reply, Who, MAX_BODY};

use serde_json::{json, Value as J};
use std::io::Write;
#[cfg(feature = "native")]
use std::io::BufRead;
use std::path::{Path, PathBuf};
use tools::{call, tools, INSTRUCTIONS};

/// Where the server works: anywhere (stdio), or inside a workspace (HTTP).
#[derive(Clone)]
pub struct Config {
    pub(crate) workspace: Option<PathBuf>,
    /// The address agents and people reach the server at, with the secret: the base of
    /// download links (`https://host/files/SECRET`).
    pub(crate) files_url: Option<String>,
    /// A file every tool call is appended to (`--log FILE`): a line of JSON with the
    /// tool, its arguments, the answer and how long it took.
    log: Option<PathBuf>,
    /// The files of the app are read from here, not from the program (`--web-dir DIR`).
    pub(crate) web_dir: Option<PathBuf>,
    /// Who may come in, by their key (`--access FILE`); empty: whoever has the token.
    pub(crate) access: Vec<Person>,
    /// The origin pages of the server come from (`--public-url`): what `Origin` must say.
    pub(crate) origin: Option<String>,
}

/// What someone may do with the stores of a server.
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Debug)]
pub enum Role {
    /// Read: look at data, formulas, workbooks; lay out tables on one's own screen.
    Read,
    /// Change data and formulas; not what touches a store as a whole.
    Change,
    /// Everything: also open a file over a store there is, let the workbook go, bring a
    /// version back.
    Manage,
}

impl Role {
    pub fn word(self) -> &'static str {
        match self {
            Role::Read => "read",
            Role::Change => "change",
            Role::Manage => "manage",
        }
    }
}

/// One who may come in (a line of the file of `--access`).
#[derive(Clone, Debug)]
pub struct Person {
    pub key: String,
    pub name: String,
    pub role: Role,
}

/// The people of a file of `--access`: a line each, `key<TAB>name<TAB>role` (role:
/// `read`/`lesen`, `change`/`ändern`, `manage`/`verwalten`); `#` begins a comment.
pub fn read_access(text: &str) -> Result<Vec<Person>, String> {
    let mut out = Vec::new();
    for (k, line) in text.lines().enumerate().map(|(k, l)| (k + 1, l.trim())).filter(|(_, l)| !l.is_empty() && !l.starts_with('#')) {
        let parts: Vec<&str> = line.split('\t').map(str::trim).collect();
        let [key, name, role] = parts.as_slice() else { return Err(format!("line {k} of the access file: key, name and role, separated by tabs")) };
        if key.len() < 16 || !key.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_') {
            return Err(format!("line {k} of the access file: a key is at least 16 letters, digits, - or _"));
        }
        let role = match role.to_lowercase().as_str() {
            "read" | "lesen" => Role::Read,
            "change" | "ändern" => Role::Change,
            "manage" | "verwalten" => Role::Manage,
            other => return Err(format!("line {k} of the access file: {other:?} is no role; there are read, change, manage")),
        };
        out.push(Person { key: key.to_string(), name: name.to_string(), role });
    }
    Ok(out)
}

/// Append a tool call to the log, if one is kept. Failing to write is not an error of
/// the call.
pub(crate) fn log_call(cfg: &Config, tool: &str, arguments: &J, answer: &Result<String, String>, took: std::time::Duration) {
    let Some(path) = &cfg.log else { return };
    let time = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    let (text, error) = match answer {
        Ok(t) => (t, false),
        Err(t) => (t, true),
    };
    let mut line = json!({ "time": time, "tool": tool, "arguments": arguments, "error": error, "ms": took.as_millis() as u64, "answer": text }).to_string();
    // (No key of the access file in the log.)
    for p in &cfg.access {
        line = line.replace(&p.key, "***");
    }
    // (Nor the token, which the links to files hold.)
    if let Some((_, token)) = cfg.files_url.as_deref().and_then(|u| u.rsplit_once('/')).filter(|(_, t)| !t.is_empty() && *t != http::LOCAL) {
        line = line.replace(token, "***");
    }
    line.push('\n');
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(path) {
        // (In one go: several calls write at the same time.)
        let _ = f.write_all(line.as_bytes());
    }
}

/// A name of the workspace: one path component, nothing that leads elsewhere.
pub(crate) fn plain_name(name: &str) -> Result<&str, String> {
    let bad = name.is_empty() || name.starts_with('.') || name.contains(['/', '\\', '\0']) || name == ".." || name.contains("..") || (cfg!(windows) && name.contains(':'));
    if bad {
        return Err(format!("{name:?} is not a name of the workspace: give the file's name only, without folders"));
    }
    Ok(name)
}

impl Config {
    /// The same server, on paths of the machine (no workspace): what reads a state kept
    /// in the history of a store of the workspace (see `api::call`).
    pub(crate) fn on_paths(&self) -> Config {
        Config { workspace: None, files_url: self.files_url.clone(), log: None, web_dir: self.web_dir.clone(), access: Vec::new(), origin: None }
    }

    /// The place a file or store argument names.
    pub(crate) fn place(&self, arg: &str) -> Result<PathBuf, String> {
        match &self.workspace {
            Some(w) => Ok(w.join(plain_name(arg)?)),
            None => Ok(engine::inbound(arg)),
        }
    }

    /// A store as the agent names it.
    pub(crate) fn shown(&self, dir: &Path) -> String {
        match &self.workspace {
            Some(_) => dir.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default(),
            None => engine::outbound(dir),
        }
    }

    /// The Excel, Parquet and CSV files of the workspace, each with whether it has its
    /// store (the data taken from it, with or without the workbook by now).
    pub(crate) fn workbooks(&self) -> Result<Vec<(String, bool)>, String> {
        let Some(w) = &self.workspace else {
            return Err("this server works on paths of its machine: name the Excel file by its path in open_workbook".into());
        };
        let mut out = Vec::new();
        for e in std::fs::read_dir(w).map_err(|e| format!("cannot read the workspace: {e}"))?.flatten() {
            let name = e.file_name().to_string_lossy().into_owned();
            let ext = name.rsplit('.').next().unwrap_or("").to_ascii_lowercase();
            if e.path().is_file() && matches!(ext.as_str(), "xlsx" | "xlsm" | "xls") && !name.starts_with(['.', '~']) {
                out.push((name.clone(), is_store(&w.join(format!("{name}.store")))));
            }
            // A Parquet or CSV file is data to open as it is: its store is a folder that holds its table.
            if e.path().is_file() && matches!(ext.as_str(), "parquet" | "csv" | "tsv") && !name.starts_with('.') {
                out.push((name.clone(), w.join(format!("{name}.store")).is_dir()));
            }
        }
        out.sort();
        Ok(out)
    }
}

/// The app as a resource a chat can show (MCP Apps), and the type such a page has.
pub(crate) const APP_URI: &str = "ui://excelinator/app.html";
const APP_MIME: &str = "text/html;profile=mcp-app";

/// One call of the app's interface (see `api.rs`) on a workspace directory, without a
/// server: the name of the call and its arguments as JSON, the answer as JSON. This is
/// what a program that has the engine built in (the desktop app) calls.
pub fn app_call(workspace: &Path, op: &str, args: &str) -> Result<String, String> {
    let cfg = Config { workspace: Some(workspace.to_path_buf()), files_url: None, log: None, web_dir: None, access: Vec::new(), origin: None };
    let args: J = if args.trim().is_empty() { json!({}) } else { serde_json::from_str(args).map_err(|e| format!("not JSON: {e}"))? };
    guarded(|| api::call(&cfg, op, &args)).map(|v| v.to_string())
}

/// A call that does not take the program down with it.
pub(crate) fn guarded<T>(f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    std::panic::catch_unwind(std::panic::AssertUnwindSafe(f)).unwrap_or_else(|_| Err("the call failed unexpectedly (a bug in xl-mcp)".to_string()))
}

/// The versions of the protocol the server speaks (they do not differ in what it uses).
const PROTOCOLS: &[&str] = &["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"];

/// The answer to one message; `None` for a notification.
pub(crate) fn answer(cfg: &Config, msg: &J) -> Option<J> {
    let id = msg.get("id")?.clone();
    let method = msg["method"].as_str().unwrap_or("");
    // Who the client is and what it can (an MCP App needs the extension
    // `io.modelcontextprotocol/ui`): kept in the log with the calls.
    if method == "initialize" || method == "resources/read" {
        log_call(cfg, method, &msg["params"], &Ok(String::new()), std::time::Duration::ZERO);
    }
    let result = match method {
        "initialize" => Ok(json!({
            // (The version asked for where it is one we know, else the last one we do.)
            "protocolVersion": msg["params"]["protocolVersion"].as_str().filter(|v| PROTOCOLS.contains(v)).unwrap_or("2025-06-18"),
            "capabilities": { "tools": {}, "resources": {}, "prompts": {} },
            "serverInfo": { "name": "xl-mcp", "version": env!("CARGO_PKG_VERSION") },
            "instructions": INSTRUCTIONS,
        })),
        "ping" => Ok(json!({})),
        // The way to port a workbook, for clients that offer prompts to the person.
        "prompts/list" => Ok(json!({ "prompts": [{ "name": "port_workbook", "title": "Port a workbook to Python", "description": "Port an Excel workbook to a Python project on Polars, checked against the workbook, and build the application around it.", "arguments": [{ "name": "workbook", "description": "The Excel file (a path, or its name in the workspace).", "required": true }, { "name": "goal", "description": "What the program is for (what data comes in, what goes out).", "required": false }] }] })),
        "prompts/get" => match msg["params"]["name"].as_str() {
            Some("port_workbook") => {
                let a = &msg["params"]["arguments"];
                let goal = a["goal"].as_str().map(|g| format!(" The application is for: {g}.")).unwrap_or_default();
                let text = format!("Port the workbook {} to Python and Polars with the tools of this server, following this guide; report at the end what check.py says.{goal}\n\n{}", a["workbook"].as_str().unwrap_or("(name it)"), tools::GUIDE);
                Ok(json!({ "description": "Port a workbook to Python", "messages": [{ "role": "user", "content": { "type": "text", "text": text } }] }))
            }
            other => Err(json!({ "code": -32602, "message": format!("no prompt {other:?}") })),
        },
        "tools/list" => Ok(json!({ "tools": tools(cfg.workspace.is_some()) })),
        // The app as a chat shows it (an MCP App): one page, with all it needs inside.
        "resources/list" => Ok(json!({ "resources": [{ "uri": APP_URI, "name": "excelinator", "description": "The app: a store as tables, logic and sheets.", "mimeType": APP_MIME }] })),
        "resources/templates/list" => Ok(json!({ "resourceTemplates": [] })),
        "resources/read" if msg["params"]["uri"] == APP_URI => Ok(json!({ "contents": [{ "uri": APP_URI, "mimeType": APP_MIME, "text": http::app_page(cfg), "_meta": { "ui": { "prefersBorder": true } } }] })),
        "resources/read" => Err(json!({ "code": -32002, "message": format!("no resource {}", msg["params"]["uri"]) })),
        "tools/call" => {
            let name = msg["params"]["name"].as_str().unwrap_or("");
            let start = std::time::Instant::now();
            let done = guarded(|| call(cfg, name, &msg["params"]["arguments"]));
            log_call(cfg, name, &msg["params"]["arguments"], &done, start.elapsed());
            Ok(match done {
                Ok(text) => json!({ "content": [{ "type": "text", "text": text }], "isError": false }),
                Err(why) => json!({ "content": [{ "type": "text", "text": why }], "isError": true }),
            })
        }
        other => Err(json!({ "code": -32601, "message": format!("method {other:?} not found") })),
    };
    Some(match result {
        Ok(r) => json!({ "jsonrpc": "2.0", "id": id, "result": r }),
        Err(e) => json!({ "jsonrpc": "2.0", "id": id, "error": e }),
    })
}

/// The answer to one line of the stdio transport (a JSON-RPC message), if it has one.
pub fn answer_line(cfg: &Config, line: &str) -> Option<String> {
    if line.trim().is_empty() {
        return None;
    }
    let reply = match serde_json::from_str::<J>(line) {
        Ok(J::Array(batch)) => Some(batch.iter().filter_map(|m| answer(cfg, m)).collect::<Vec<J>>()).filter(|r| !r.is_empty()).map(J::Array),
        Ok(msg) => answer(cfg, &msg),
        Err(e) => Some(json!({ "jsonrpc": "2.0", "id": null, "error": { "code": -32700, "message": format!("not JSON: {e}") } })),
    };
    reply.map(|r| r.to_string())
}

#[cfg(feature = "native")]
fn stdio(cfg: &Config) {
    let stdin = std::io::stdin();
    let mut out = std::io::stdout().lock();
    // (Bytes, not `lines`: a line that is no UTF-8 gets an answer, too.)
    for line in stdin.lock().split(b'\n') {
        let Ok(line) = line else { break };
        if let Some(reply) = answer_line(cfg, &String::from_utf8_lossy(&line)) {
            if writeln!(out, "{reply}").and_then(|_| out.flush()).is_err() {
                break;
            }
        }
    }
}

pub const USAGE: &str = "usage: xl-mcp [--log FILE]                                              (an agent on this machine, over stdin and stdout)
       xl-mcp --app DIR [--port N] [--log FILE]                             (the app in the browser, for this machine only)
       xl-mcp --http ADDR --workspace DIR --token SECRET [--public-url URL] [--access FILE] [--log FILE]   (agents and people elsewhere)";

/// How the server runs, as its arguments say.
pub enum Launch {
    /// JSON-RPC over stdin and stdout.
    Stdio(Config),
    /// HTTP on an address; `token` is part of every address.
    Http { cfg: Config, addr: String, token: String },
}

/// The arguments of the program (without its name) as the way it runs; an error is
/// what to tell the person (the usage, or what is wrong). Paths go through
/// [`engine::inbound`]; the workspace is made if it is not there.
pub fn launch(args: &[String]) -> Result<Launch, String> {
    let value = |flag: &str| args.iter().position(|a| a == flag).and_then(|i| args.get(i + 1)).cloned();
    // Every argument is a flag of these, or the value of one.
    let flags = ["--log", "--app", "--port", "--http", "--workspace", "--token", "--public-url", "--web-dir", "--access"];
    if args.iter().enumerate().any(|(i, a)| if flags.contains(&a.as_str()) { args.get(i + 1).is_none() } else { i == 0 || !flags.contains(&args[i - 1].as_str()) }) {
        return Err(USAGE.into());
    }
    let path = |flag: &str| value(flag).map(|v| engine::inbound(&v));
    let (log, web_dir) = (path("--log"), path("--web-dir"));
    let (addr, workspace, token) = match (value("--app"), value("--http")) {
        (None, None) => return Ok(Launch::Stdio(Config { workspace: None, files_url: None, log, web_dir, access: Vec::new(), origin: None })),
        // The app: this machine only, so the address needs no secret.
        (Some(dir), _) => (format!("127.0.0.1:{}", value("--port").unwrap_or_else(|| "8787".into())), dir, http::LOCAL.to_string()),
        (None, Some(addr)) => {
            let (Some(workspace), Some(token)) = (value("--workspace"), value("--token")) else {
                return Err("--http needs --workspace DIR (where the workbooks live) and --token SECRET (part of the address)".into());
            };
            if token.len() < 16 || !token.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_') {
                return Err("the token must be at least 16 letters, digits, - or _ (it is all that protects the server)".into());
            }
            (addr, workspace, token)
        }
    };
    let workspace = engine::inbound(&workspace);
    std::fs::create_dir_all(&workspace).map_err(|e| format!("cannot use the workspace {}: {e}", engine::outbound(&workspace)))?;
    let public = value("--public-url").unwrap_or_else(|| format!("http://{addr}"));
    // (The origin of the pages: scheme and host of the public address.)
    let origin = value("--public-url").map(|u| {
        let (scheme, rest) = u.split_once("://").unwrap_or(("http", u.as_str()));
        format!("{scheme}://{}", rest.split('/').next().unwrap_or(""))
    });
    let access = match path("--access") {
        Some(file) => read_access(&std::fs::read_to_string(&file).map_err(|e| format!("cannot read the access file {}: {e}", engine::outbound(&file)))?)?,
        None => Vec::new(),
    };
    let cfg = Config { workspace: Some(workspace), files_url: Some(format!("{}/files/{token}", public.trim_end_matches('/'))), log, web_dir, access, origin };
    Ok(Launch::Http { cfg, addr, token })
}

/// The program: its arguments say which of the three ways it runs.
#[cfg(feature = "native")]
pub fn cli() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    // `xl-mcp check DIR`: whether a folder is a store as other programs read it (docs/FORMAT.md).
    if args.first().map(String::as_str) == Some("check") {
        let Some(dir) = args.get(1) else {
            eprintln!("xl-mcp check DIR");
            std::process::exit(2)
        };
        let (lines, ok) = engine::store::check(&*engine::backend(), Path::new(dir));
        for line in lines {
            println!("{line}");
        }
        std::process::exit(if ok { 0 } else { 1 });
    }
    // `xl-mcp catalog DIR`: writes what the folder tells other programs (catalog.json,
    // connect.sql for DuckDB) and says which tables it names.
    if args.first().map(String::as_str) == Some("catalog") {
        let Some(dir) = args.get(1).map(Path::new) else {
            eprintln!("xl-mcp catalog DIR");
            std::process::exit(2)
        };
        match engine::store::catalog(&*engine::backend(), dir) {
            Ok(c) => {
                engine::store::write_outside(&*engine::backend(), dir);
                for t in c["tables"].as_array().into_iter().flatten() {
                    println!("{}\t{}\t{}", t["name"].as_str().unwrap_or_default(), t["kind"].as_str().unwrap_or_default(), t["file"].as_str().unwrap_or_default());
                }
            }
            Err(why) => {
                eprintln!("{why}");
                std::process::exit(1)
            }
        }
        std::process::exit(0);
    }
    match launch(&args) {
        Err(why) => {
            eprintln!("{why}");
            std::process::exit(2)
        }
        Ok(Launch::Stdio(cfg)) => stdio(&cfg),
        Ok(Launch::Http { cfg, addr, token }) => {
            if let Err(why) = http::serve(&cfg, &addr, &token) {
                eprintln!("{why}");
                std::process::exit(1);
            }
        }
    }
}

/// Whether a folder holds data of ours: a store with its workbook (`model.json`), or
/// Parquet files alone, beside each other or (a store whose workbook left: its name
/// says that it was one; a program has a folder `data` too) in `data`.
pub(crate) fn is_store(dir: &Path) -> bool {
    let parquet = |d: &Path| std::fs::read_dir(d).into_iter().flatten().flatten().any(|f| f.file_name().to_string_lossy().ends_with(".parquet"));
    let was_store = dir.file_name().is_some_and(|n| n.to_string_lossy().ends_with(".store"));
    dir.join("model.json").exists() || parquet(dir) || (was_store && parquet(&dir.join("data")))
}
