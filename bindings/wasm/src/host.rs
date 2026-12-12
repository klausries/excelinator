//! What the host does for the module: the Polars of its Python runs the engine's plans
//! and reads and writes Parquet files (with their notes).
//!
//! The host gives two functions in the import module `xl`: `host_call(ptr, len) -> n`
//! takes a message (see `rpc`) and answers with `n` bytes, which `host_take(ptr)` then
//! copies into the module. Paths in messages are written as the host writes them.

use crate::rpc::Msg;
use serde_json::{json, Value as J};
use std::cell::RefCell;
use std::path::Path;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Weak};
use xl_engine::data::Frame;
use xl_engine::ir::{Executor, Plan, Table};
use xl_engine::store::Backend;

#[cfg(target_family = "wasm")]
#[link(wasm_import_module = "xl")]
#[allow(unsafe_code, reason = "the functions the host gives the module")]
unsafe extern "C" {
    fn host_call(ptr: *const u8, len: u32) -> u32;
    fn host_take(ptr: *mut u8);
}

/// The host's answer to a message, as bytes.
#[cfg(target_family = "wasm")]
#[allow(unsafe_code, reason = "the host's two functions are imports of the module")]
fn exchange(request: &[u8]) -> Result<Vec<u8>, String> {
    // SAFETY: host_call reads the `len` bytes at `ptr`, which `request` holds during the call.
    let n = unsafe { host_call(request.as_ptr(), request.len() as u32) };
    let mut answer = vec![0u8; n as usize];
    // SAFETY: host_take writes the `n` bytes of the answer just announced, for which
    // `answer` has room.
    unsafe { host_take(answer.as_mut_ptr()) };
    Ok(answer)
}

/// (Outside WebAssembly there is no host.)
#[cfg(not(target_family = "wasm"))]
fn exchange(_: &[u8]) -> Result<Vec<u8>, String> {
    Err("the host is there only in WebAssembly".into())
}

/// A call of the host: its name, its arguments, attachments.
pub fn call(name: &str, args: J, blobs: Vec<Vec<u8>>) -> Result<Msg, String> {
    let request = Msg { json: json!({ "fn": name, "args": args }), blobs }.encode();
    let answer = exchange(&request)?;
    let m = Msg::decode(&answer)?;
    match m.json.get("err").and_then(J::as_str) {
        Some(e) => Err(e.to_string()),
        None => Ok(m),
    }
}

/// Whether this module only reads (a browser tab beside the one that changes the folder).
pub static READ_ONLY: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// A store held for a call (see `xl_engine::store::hold`): by the host, which holds the
/// files. In a browser (Polars built in) there is no other program at the files; a tab
/// that is not the one changing the folder reads only.
pub fn hold(dir: &Path, alone: bool, on: bool) -> Result<bool, String> {
    if cfg!(feature = "polars") {
        if alone && on && READ_ONLY.load(std::sync::atomic::Ordering::Relaxed) {
            return Err(xl_engine::said::said("other_tab", &[], "this folder is open in another tab of the browser, which changes it: here it can only be read"));
        }
        return Ok(false);
    }
    let m = call("hold", json!([path(dir), alone, on]), Vec::new())?;
    Ok(m.json["ok"].as_bool().unwrap_or(false))
}

/// Paths go to the host as it writes them.
fn path(p: &Path) -> String {
    outbound(p)
}

/// Keys of plans as the host knows them: one for every plan sent.
static KEYS: AtomicU64 = AtomicU64::new(1);

/// Runs plans on the host's Polars. A plan run again (the rounds of a formula that
/// reads its own column) is sent once.
#[derive(Default)]
pub struct HostExecutor {
    last: RefCell<Option<(Weak<Plan>, u64)>>,
}

impl Executor for HostExecutor {
    fn run(&self, plan: &Arc<Plan>, input: &Table) -> Result<Table, String> {
        let mut last = self.last.borrow_mut();
        let known = last.as_ref().filter(|(p, _)| p.upgrade().is_some_and(|q| Arc::ptr_eq(&q, plan))).map(|(_, k)| *k);
        let (key, spec) = match known {
            Some(k) => (k, J::Null),
            None => {
                let k = KEYS.fetch_add(1, Ordering::Relaxed);
                *last = Some((Arc::downgrade(plan), k));
                (k, J::String(xl_engine::ir::wire::plan_json(plan)))
            }
        };
        let done = call("run_plan", json!([key, spec]), vec![xl_arrow::ipc::table_to_ipc(input)?]).and_then(|m| xl_arrow::ipc::table_from_ipc(m.blobs.first().ok_or("the host gave no table")?));
        if done.is_err() {
            // The plan is sent again after a failure (the host may not have kept it).
            *last = None;
        }
        done
    }
}

/// Stores whose Parquet files the host's Polars writes and reads.
#[derive(Default)]
pub struct HostBackend {
    executor: HostExecutor,
}

impl Backend for HostBackend {
    #[cfg(not(feature = "own"))]
    fn executor(&self) -> &dyn Executor {
        &self.executor
    }

    #[cfg(feature = "own")]
    fn executor(&self) -> &dyn Executor {
        &xl_exec::Exec
    }

    fn write_parquet(&self, p: &Path, frame: &Frame, note: Option<&str>) -> Result<(), String> {
        call("write_parquet", json!([path(p), xl_engine::store::NOTE_KEY, note]), vec![xl_arrow::ipc::frame_to_ipc(frame)?]).map(|_| ())
    }

    fn read_parquet(&self, p: &Path) -> Result<Frame, String> {
        let m = call("read_parquet", json!([path(p)]), Vec::new())?;
        xl_arrow::ipc::frame_from_ipc(m.blobs.first().ok_or("the host gave no frame")?)
    }

    fn read_note(&self, p: &Path) -> Result<Option<String>, String> {
        let m = call("read_note", json!([path(p), xl_engine::store::NOTE_KEY]), Vec::new())?;
        Ok(m.json.get("ok").and_then(J::as_str).map(str::to_string))
    }

    // Types of Polars beyond the engine's kinds, and expressions of Polars: the host's.

    fn types(&self, p: &Path) -> Result<Vec<(String, String)>, String> {
        let m = call("types", json!([path(p)]), Vec::new())?;
        Ok(m.json["ok"].as_array().into_iter().flatten().filter_map(|c| Some((c.get(0)?.as_str()?.to_string(), c.get(1)?.as_str()?.to_string()))).collect())
    }

    fn kind_of(&self, dtype: &str) -> Result<String, String> {
        let m = call("kind_of", json!([dtype]), Vec::new())?;
        m.json["ok"].as_str().map(str::to_string).ok_or_else(|| "the host named no kind".to_string())
    }

    fn retype(&self, p: &Path, column: &str, dtype: &str, note: &str) -> Result<(), String> {
        call("retype", json!([path(p), column, dtype, xl_engine::store::NOTE_KEY, note]), Vec::new()).map(|_| ())
    }

    fn reshape(&self, p: &Path, spec: &str, note: &str) -> Result<(), String> {
        call("reshape", json!([path(p), spec, xl_engine::store::NOTE_KEY, note]), Vec::new()).map(|_| ())
    }

    fn misfits(&self, p: &Path, column: &str, dtype: &str, _data: &xl_engine::data::Data) -> Result<Vec<usize>, String> {
        let m = call("misfits", json!([dtype, path(p), column]), Vec::new())?;
        Ok(m.json["ok"].as_array().into_iter().flatten().filter_map(|k| k.as_u64().map(|k| k as usize)).collect())
    }

    fn derive(&self, spec: &str, sources: &[(String, std::path::PathBuf)], p: &Path, note: &str) -> Result<(bool, String), String> {
        let sources: Vec<(String, String)> = sources.iter().map(|(n, s)| (n.clone(), path(s))).collect();
        let m = call("derive", json!([spec, sources, path(p), xl_engine::store::NOTE_KEY, note]), Vec::new())?;
        Ok((m.json["ok"][0].as_bool().unwrap_or(false), m.json["ok"][1].as_str().ok_or("the host gave no note")?.to_string()))
    }

    fn expressions(&self, p: &Path, columns: &[(String, String)], note: &str) -> Result<(bool, String), String> {
        let m = call("expressions", json!([path(p), columns, xl_engine::store::NOTE_KEY, note]), Vec::new())?;
        Ok((m.json["ok"][0].as_bool().unwrap_or(false), m.json["ok"][1].as_str().ok_or("the host gave no note")?.to_string()))
    }
}

#[cfg(not(feature = "polars"))]
pub fn backend() -> Box<dyn Backend> {
    Box::new(HostBackend::default())
}

/// With Polars in the module the host is asked for nothing of this.
#[cfg(feature = "polars")]
pub fn backend() -> Box<dyn Backend> {
    Box::new(xl_polars::Polars::default())
}

/// The check of a port, run by the host's Python (see `xl_engine::port::Check`).
pub fn check_port(dest: &Path) -> Result<Vec<(String, String, String)>, String> {
    let m = call("check_port", json!([path(dest)]), Vec::new())?;
    Ok(m.json["ok"].as_array().into_iter().flatten().filter_map(|i| Some((i.get(0)?.as_str()?.to_string(), i.get(1)?.as_str()?.to_string(), i.get(2)?.as_str()?.to_string()))).collect())
}

#[cfg(not(feature = "polars"))]
/// The version of the host's Polars.
pub fn polars_version() -> String {
    call("polars_version", json!([]), Vec::new()).ok().and_then(|m| m.json.get("ok").and_then(J::as_str).map(str::to_string)).unwrap_or_else(|| "unknown".into())
}

/// The version of the Polars in the module.
#[cfg(feature = "polars")]
pub fn polars_version() -> String {
    format!("{} (in the module)", xl_polars::POLARS_VERSION)
}

/// How the host names paths (set by it at the start, see `lib.rs`): where its drives
/// are, its way of writing a path, its working directory.
pub struct HostPaths {
    /// `windows`: the host's drive `C:` is `/c` here; otherwise its `/` is `/`.
    pub windows: bool,
    /// The host's working directory, as seen here.
    pub cwd: String,
}

thread_local! {
    pub static PATHS: RefCell<HostPaths> = const { RefCell::new(HostPaths { windows: false, cwd: String::new() }) };
}

/// A path as the host writes it (`C:\Users\x`, `./a.xlsx`), as seen here (`/c/Users/x`).
pub fn inbound(text: &str) -> std::path::PathBuf {
    PATHS.with(|p| {
        let p = p.borrow();
        let b = text.as_bytes();
        let seen = if p.windows && b.len() >= 2 && b[0].is_ascii_alphabetic() && b[1] == b':' {
            format!("/{}/{}", (b[0] as char).to_ascii_lowercase(), text[2..].replace('\\', "/").trim_start_matches('/'))
        } else if p.windows {
            text.replace('\\', "/")
        } else {
            text.to_string()
        };
        if seen.starts_with('/') || p.cwd.is_empty() {
            std::path::PathBuf::from(seen)
        } else {
            std::path::Path::new(&p.cwd).join(seen)
        }
    })
}

/// A path as seen here, as the host writes it.
pub fn outbound(path: &Path) -> String {
    let text = path.to_string_lossy().into_owned();
    PATHS.with(|p| {
        let b = text.as_bytes();
        if p.borrow().windows && b.len() >= 2 && b[0] == b'/' && b[1].is_ascii_alphabetic() && (b.len() == 2 || b[2] == b'/') {
            format!("{}:\\{}", (b[1] as char).to_ascii_uppercase(), text.get(3..).unwrap_or("").replace('/', "\\"))
        } else {
            text
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn host(windows: bool, cwd: &str) {
        PATHS.with(|p| *p.borrow_mut() = HostPaths { windows, cwd: cwd.into() });
    }

    #[test]
    fn windows_paths_go_in_and_come_out_as_windows_writes_them() {
        host(true, "/c/Users/me");
        assert_eq!(inbound(r"C:\Users\me\Plan.xlsx"), Path::new("/c/Users/me/Plan.xlsx"));
        assert_eq!(inbound(r"d:/data/a.xlsx"), Path::new("/d/data/a.xlsx"));
        assert_eq!(inbound(r"sub\a.xlsx"), Path::new("/c/Users/me/sub/a.xlsx"));
        assert_eq!(inbound("C:\\"), Path::new("/c/"));
        assert_eq!(outbound(Path::new("/c/Users/me/Plan.xlsx.store")), r"C:\Users\me\Plan.xlsx.store");
        assert_eq!(outbound(Path::new("/d")), r"D:\");
        assert_eq!(outbound(&inbound(r"E:\x\y.parquet")), r"E:\x\y.parquet");
    }

    #[test]
    fn other_paths_stay_as_they_are() {
        host(false, "/home/me");
        assert_eq!(inbound("/tmp/a.xlsx"), Path::new("/tmp/a.xlsx"));
        assert_eq!(inbound("a.xlsx"), Path::new("/home/me/a.xlsx"));
        assert_eq!(outbound(Path::new("/c/x")), "/c/x");
    }
}
