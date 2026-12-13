//! `editor_time [ROWS] [--tsv FILE]`: gate P6 of the editor's plan, »Groß bleibt schnell«,
//! driven through the server's calls as the app makes them.
//!
//! Data without a workbook of ROWS rows (default 1 000 000) is opened from a CSV file:
//! nr, region, ort, plz, menge, preis. Timed (each page the middle of three):
//!
//! - `page_plain`: a page of 100 rows in the middle, as the table is opened;
//! - `page_dressed`: the same with a number format, rules of conditional formatting (bar,
//!   scale, top, a formula), a rule of rows, checks (among, min, a formula) and a measure;
//!   the gate: at most 0.1 s more than `page_plain`;
//! - `page_struct`: with ort and plz made into a struct `adresse`, shown opened;
//! - `page_plain_first`, `page_dressed_first`, `page_struct_first`: the first page after
//!   opening or the change, which
//!   works out what a page needs of all rows (kept for the pages after it);
//! - `step_preview`: the preview of a query of three steps on its first 1 000 rows
//!   (`query_preview`, which previews on the first 1 000 rows of the source); the gate:
//!   under 0.5 s;
//! - informative: `open`, `dress` (the properties set), `nest`, `derive` (a PivotTable
//!   with the measure over all rows), `server_peak_mb`.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a measuring program: it stops loudly where something is not as expected")]
use serde_json::{json, Value as J};
use std::io::{BufRead, BufReader, Read, Write};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Arc;
use std::time::Instant;

const REGIONS: [&str; 5] = ["Nord", "Süd", "Ost", "West", "Mitte"];
const ORTE: [&str; 7] = ["Köln", "Bonn", "Essen", "Kiel", "Ulm", "Jena", "Trier"];

fn http(addr: &str, op: &str, body: &J) -> J {
    let body = body.to_string();
    let mut s = std::net::TcpStream::connect(addr).unwrap();
    write!(s, "POST /api/local/{op} HTTP/1.1\r\nHost: {addr}\r\nConnection: close\r\nContent-Length: {}\r\n\r\n{body}", body.len()).unwrap();
    let mut raw = Vec::new();
    s.read_to_end(&mut raw).unwrap();
    let split = raw.windows(4).position(|w| w == b"\r\n\r\n").unwrap();
    let head = String::from_utf8_lossy(&raw[..split]).to_string();
    let mut data = raw[split + 4..].to_vec();
    if head.to_ascii_lowercase().contains("transfer-encoding: chunked") {
        let (mut out, mut rest) = (Vec::new(), &data[..]);
        while let Some(end) = rest.windows(2).position(|w| w == b"\r\n") {
            let n = usize::from_str_radix(String::from_utf8_lossy(&rest[..end]).trim(), 16).unwrap_or(0);
            if n == 0 {
                break;
            }
            out.extend_from_slice(&rest[end + 2..end + 2 + n]);
            rest = &rest[end + 2 + n + 2..];
        }
        data = out;
    }
    let answer: J = serde_json::from_slice(&data).unwrap_or_else(|_| panic!("{op}: {}", String::from_utf8_lossy(&data)));
    assert!(head.contains(" 200 "), "{op}: {answer}");
    answer
}

fn rss(pid: u32) -> u64 {
    let out = Command::new("ps").args(["-o", "rss=", "-p", &pid.to_string()]).output().ok();
    out.and_then(|o| String::from_utf8_lossy(&o.stdout).trim().parse::<u64>().ok()).unwrap_or(0) * 1024
}

fn main() {
    let mut args: Vec<String> = std::env::args().skip(1).collect();
    let tsv = args.iter().position(|a| a == "--tsv").map(|i| {
        let f = args[i + 1].clone();
        args.drain(i..i + 2);
        f
    });
    let rows: usize = args.first().map_or(1_000_000, |a| a.replace('_', "").parse().expect("a number of rows"));
    let program = std::env::var("XL_MCP").unwrap_or_else(|_| concat!(env!("CARGO_MANIFEST_DIR"), "/../../target/quick/xl-mcp").to_string());
    let dir = std::env::temp_dir().join(format!("xl-editor-time-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let mut csv = String::from("nr,region,ort,plz,menge,preis\n");
    for i in 0..rows {
        csv += &format!("{},{},{},{},{},{:.2}\n", i + 1, REGIONS[i % 5], ORTE[i % 7], 10000 + i % 89999, (i % 13) as i64 - 1, ((i * 7) % 1000) as f64 / 10.0 + 1.0);
    }
    std::fs::write(dir.join("Bestellungen.csv"), csv).unwrap();

    /// The server goes with this program, also when it stops on a failed expectation.
    struct Server(std::process::Child);
    impl Drop for Server {
        fn drop(&mut self) {
            let _ = self.0.kill();
            let _ = self.0.wait();
        }
    }
    let mut child = Command::new(&program).args(["--app", dir.to_str().unwrap(), "--port", "0"]).stdout(Stdio::piped()).stderr(Stdio::inherit()).spawn().expect("the server program");
    let mut line = String::new();
    BufReader::new(child.stdout.take().unwrap()).read_line(&mut line).unwrap();
    let addr = line.trim().strip_prefix("listening on http://").expect("the address").to_string();
    let pid = child.id();
    let child = Server(child);
    let (peak, stop) = (Arc::new(AtomicU64::new(0)), Arc::new(AtomicBool::new(false)));
    let watch = {
        let (peak, stop) = (peak.clone(), stop.clone());
        std::thread::spawn(move || {
            while !stop.load(Ordering::Relaxed) {
                peak.fetch_max(rss(pid), Ordering::Relaxed);
                std::thread::sleep(std::time::Duration::from_millis(100));
            }
        })
    };
    let mut out: Vec<(String, String)> = vec![("rows".into(), rows.to_string())];
    let once = |f: &mut dyn FnMut() -> J| -> (J, f64) {
        let t = Instant::now();
        let r = f();
        (r, t.elapsed().as_secs_f64())
    };
    let put = |out: &mut Vec<(String, String)>, what: &str, s: f64| {
        eprintln!("  {rows} rows: {what} {s:.3} s");
        out.push((format!("{what}_s"), format!("{s:.3}")));
    };
    let (opened, s) = once(&mut || http(&addr, "open", &json!({ "file": "Bestellungen.csv" })));
    put(&mut out, "open", s);
    let store = opened["store"].as_str().unwrap().to_string();
    let t = "Bestellungen";
    // A page in the middle, the middle of three.
    let first = |extra: J| -> f64 {
        let mut body = json!({ "store": store, "region": t, "offset": rows / 2, "limit": 100 });
        for (k, v) in extra.as_object().into_iter().flatten() {
            body[k] = v.clone();
        }
        let t0 = Instant::now();
        http(&addr, "rows", &body);
        t0.elapsed().as_secs_f64()
    };
    let page = |extra: J| -> f64 {
        let mut times: Vec<f64> = (0..3)
            .map(|_| {
                let mut body = json!({ "store": store, "region": t, "offset": rows / 2, "limit": 100 });
                for (k, v) in extra.as_object().into_iter().flatten() {
                    body[k] = v.clone();
                }
                let t0 = Instant::now();
                let r = http(&addr, "rows", &body);
                assert!(r["rows"].as_array().is_some_and(|a| a.len() == 100), "{r}");
                t0.elapsed().as_secs_f64()
            })
            .collect();
        times.sort_by(f64::total_cmp);
        times[1]
    };
    put(&mut out, "page_plain_first", first(json!({})));
    let plain = page(json!({}));
    put(&mut out, "page_plain", plain);

    let (_, s) = once(&mut || {
        http(&addr, "set_format", &json!({ "store": store, "region": t, "name": "preis", "format": "#,##0.00 \"€\"" }));
        http(&addr, "set_column", &json!({ "store": store, "region": t, "name": "menge", "set": { "check": { "min": 0 }, "rules": [{ "kind": "bar", "fill": "#9ecae1" }, { "kind": "top", "n": 10, "fill": "#ffeb9c" }] } }));
        http(&addr, "set_column", &json!({ "store": store, "region": t, "name": "preis", "set": { "check": { "when": "=preis<100" }, "rules": [{ "kind": "scale", "colors": ["#f8696b", "#ffeb84", "#63be7b"] }, { "kind": "when", "when": "=preis>90", "fill": "#ffc7ce", "bold": true }] } }));
        http(&addr, "set_column", &json!({ "store": store, "region": t, "name": "region", "set": { "check": { "among": REGIONS[..4] } } }));
        http(&addr, "set_table", &json!({ "store": store, "region": t, "set": { "row_rules": [{ "when": "=menge>10", "color": "#9c0006" }] } }));
        http(&addr, "set_measure", &json!({ "store": store, "region": t, "name": "Umsatz", "formula": "=SUMME(menge*preis)", "format": "#,##0.00" }))
    });
    put(&mut out, "dress", s);
    put(&mut out, "page_dressed_first", first(json!({})));
    let dressed = page(json!({}));
    put(&mut out, "page_dressed", dressed);
    let marked = http(&addr, "rows", &json!({ "store": store, "region": t, "offset": rows / 2, "limit": 100 }));
    assert!(marked["marks"].as_object().is_some_and(|m| !m.is_empty()) || marked["marks"].as_array().is_some_and(|m| !m.is_empty()), "the page has marks: {}", marked["marks"]);

    let (_, s) = once(&mut || http(&addr, "reshape", &json!({ "store": store, "region": t, "spec": { "op": "nest", "columns": ["ort", "plz"], "into": "adresse" } })));
    put(&mut out, "nest", s);
    put(&mut out, "page_struct_first", first(json!({ "expand": ["adresse"] })));
    let opened_struct = page(json!({ "expand": ["adresse"] }));
    put(&mut out, "page_struct", opened_struct);

    let spec = json!({ "steps": [{ "op": "source", "table": t }, { "op": "filter", "when": "pl.col(\"menge\") > 2" }, { "op": "group", "by": ["region"], "values": [{ "measure": "Umsatz" }] }] });
    let (preview, s) = once(&mut || http(&addr, "query_preview", &json!({ "store": store, "name": "Vorschau", "spec": spec })));
    assert!(preview["steps"].as_array().is_some_and(|a| a.iter().all(|x| x["error"].is_null())), "{preview}");
    assert_eq!(preview["sample"], 1000, "{preview}");
    put(&mut out, "step_preview", s);
    let pivot = json!({ "steps": [{ "op": "source", "table": t }, { "op": "group", "by": ["region"], "values": [{ "measure": "Umsatz" }] }] });
    let (_, s) = once(&mut || http(&addr, "derive", &json!({ "store": store, "name": "JeRegion", "spec": pivot })));
    put(&mut out, "derive", s);

    stop.store(true, Ordering::Relaxed);
    let _ = watch.join();
    out.push(("server_peak_mb".into(), format!("{}", peak.load(Ordering::Relaxed) / 1_000_000)));
    drop(child);
    let _ = std::fs::remove_dir_all(&dir);

    let machine = Command::new("sysctl").args(["-n", "machdep.cpu.brand_string"]).output().map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string()).unwrap_or_default();
    let mut text = format!("# editor_time {rows}  (gate P6; machine {machine})\n");
    for (k, v) in &out {
        text += &format!("{rows}\t{k}\t{v}\n");
    }
    print!("{text}");
    if let Some(f) = tsv {
        std::fs::write(f, &text).unwrap();
    }
    let mut ok = true;
    if dressed - plain > 0.1 {
        eprintln!("P6: a dressed page is {:.3} s slower than a plain one (at most 0.1 s)", dressed - plain);
        ok = false;
    }
    if out.iter().any(|(k, v)| k == "step_preview_s" && v.parse::<f64>().unwrap() >= 0.5) {
        eprintln!("P6: the preview of a step takes 0.5 s or more");
        ok = false;
    }
    if !ok {
        std::process::exit(1);
    }
}
