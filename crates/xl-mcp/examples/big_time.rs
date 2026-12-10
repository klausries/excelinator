//! `big_time [ROWS ...] [--tsv FILE]`: how a large workbook fares in the server, driven
//! through the same calls as the app.
//!
//! For each number of rows a workbook is built: a table `Sales` of nine columns, four of
//! them calculated (an amount, a rate looked up with VLOOKUP in a second sheet, a net
//! and a gross amount), and a small table of rates with the sum of each region (SUMIF).
//! The server program (`XL_MCP`, else `target/quick/xl-mcp`) is started on a fresh
//! folder; then timed: open, the list of tables, the first run (the file is built here,
//! without values), one changed cell with its recalculation from the notes, a run of the
//! workbook (`run`), and a page of rows. Besides, at 10 000 rows: the sum of the region in
//! every row (`SUMIF` over the whole column), which the workbook calculates cell by cell
//! (`per_row_sumif_*`; `NO_PER_ROW=1` leaves it out). The largest memory of the
//! server process is read with `ps` while it works. Last: the sums of the calculated
//! columns after the recalculation from the notes and after the run must agree (the
//! data calculates as the workbook does).
//!
//! The server is started with `XL_PROFILE=1`; its lines on stderr (the steps inside a
//! run) are printed as they come.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a measuring program: it stops loudly where something is not as expected")]
use serde_json::{json, Value as J};
use std::io::{BufRead, BufReader, Read, Write};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Arc;
use std::time::Instant;
use xl_cells::{Sheet, Value, Workbook};

const REGIONS: [&str; 5] = ["North", "South", "East", "West", "Centre"];

/// The workbook of `rows` rows. `per_row`: the sum of the region in every row
/// (`SUMIF` over the whole column, as region_sum), else the sums of the regions in the
/// rates sheet and a gross amount as the fourth calculated column.
fn workbook(rows: usize, per_row: bool) -> Workbook {
    let mut wb = Workbook::default();
    wb.sheets.push(Sheet { name: "Sales".into(), ..Default::default() });
    wb.sheets.push(Sheet { name: "Rates".into(), ..Default::default() });
    let c = &mut wb.cells;
    let fourth = if per_row { "region_sum" } else { "gross" };
    for (k, h) in ["id", "region", "product", "qty", "price", "amount", "rate", "net", fourth].iter().enumerate() {
        c.push(0, 0, k as u32, Value::Text(h.to_string()), None, 0);
    }
    let last = rows + 1;
    for i in 0..rows {
        let r = (i + 1) as u32;
        let n = r + 1;
        c.push(0, r, 0, Value::Number(i as f64 + 1.0), None, 0);
        c.push(0, r, 1, Value::Text(REGIONS[i % 5].into()), None, 0);
        c.push(0, r, 2, Value::Text(format!("P{}", i % 97)), None, 0);
        c.push(0, r, 3, Value::Number((i % 13 + 1) as f64), None, 0);
        c.push(0, r, 4, Value::Number(((i * 7) % 1000) as f64 / 10.0 + 1.0), None, 0);
        c.push(0, r, 5, Value::Blank, Some(format!("D{n}*E{n}")), 0);
        c.push(0, r, 6, Value::Blank, Some(format!("VLOOKUP(B{n},Rates!$A$2:$B$6,2,FALSE)")), 0);
        c.push(0, r, 7, Value::Blank, Some(format!("F{n}*G{n}")), 0);
        let f = if per_row { format!("SUMIF($B$2:$B${last},B{n},$F$2:$F${last})") } else { format!("H{n}*1.19") };
        c.push(0, r, 8, Value::Blank, Some(f), 0);
    }
    c.push(1, 0, 0, Value::Text("region".into()), None, 0);
    c.push(1, 0, 1, Value::Text("rate".into()), None, 0);
    c.push(1, 0, 2, Value::Text("total".into()), None, 0);
    for (k, name) in REGIONS.iter().enumerate() {
        let r = k as u32 + 1;
        c.push(1, r, 0, Value::Text(name.to_string()), None, 0);
        c.push(1, r, 1, Value::Number(1.0 + k as f64 / 10.0), None, 0);
        c.push(1, r, 2, Value::Blank, Some(format!("SUMIF(Sales!$B$2:$B${last},A{},Sales!$F$2:$F${last})", r + 1)), 0);
    }
    // A criterion with a wildcard (stage 26): the plan holds for every row but this one,
    // which keeps the workbook's value.
    let r = REGIONS.len() as u32 + 1;
    c.push(1, r, 0, Value::Text("N*".into()), None, 0);
    c.push(1, r, 1, Value::Number(1.0), None, 0);
    c.push(1, r, 2, Value::Blank, Some(format!("SUMIF(Sales!$B$2:$B${last},A{},Sales!$F$2:$F${last})", r + 1)), 0);
    wb
}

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

/// The resident memory of a process in bytes, as `ps` sees it.
fn rss(pid: u32) -> u64 {
    let out = Command::new("ps").args(["-o", "rss=", "-p", &pid.to_string()]).output().ok();
    out.and_then(|o| String::from_utf8_lossy(&o.stdout).trim().parse::<u64>().ok()).unwrap_or(0) * 1024
}

fn sums(addr: &str, store: &str) -> Vec<f64> {
    let v = http(addr, "rows", &json!({ "store": store, "region": "Sales", "summary": true, "limit": 1 }));
    let mut out: Vec<f64> = ["amount", "rate", "net", "gross", "region_sum"].iter().filter_map(|c| v["summary"][c]["sum"].as_f64()).collect();
    let rates = http(addr, "rows", &json!({ "store": store, "region": "Rates", "summary": true, "limit": 1 }));
    out.extend(rates["summary"]["total"]["sum"].as_f64());
    out
}

fn one(program: &str, rows: usize, per_row: bool) -> Vec<(String, String)> {
    let dir = std::env::temp_dir().join(format!("xl-big-time-{}-{rows}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let t = Instant::now();
    std::fs::write(dir.join("big.xlsx"), xl_cells::write_bytes(&workbook(rows, per_row)).unwrap()).unwrap();
    let mut out = vec![("rows".to_string(), rows.to_string()), ("build_file_s".into(), format!("{:.2}", t.elapsed().as_secs_f64()))];
    let mut child = Command::new(program).args(["--app", dir.to_str().unwrap(), "--port", "0"]).env("XL_PROFILE", "1").stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().expect("the server program");
    let mut line = String::new();
    BufReader::new(child.stdout.take().unwrap()).read_line(&mut line).unwrap();
    let addr = line.trim().strip_prefix("listening on http://").expect("the address").to_string();
    let stderr = child.stderr.take().unwrap();
    std::thread::spawn(move || {
        for l in BufReader::new(stderr).lines().map_while(Result::ok) {
            eprintln!("    {l}");
        }
    });
    let (pid, peak, stop) = (child.id(), Arc::new(AtomicU64::new(0)), Arc::new(AtomicBool::new(false)));
    let watch = {
        let (peak, stop) = (peak.clone(), stop.clone());
        std::thread::spawn(move || {
            while !stop.load(Ordering::Relaxed) {
                peak.fetch_max(rss(pid), Ordering::Relaxed);
                std::thread::sleep(std::time::Duration::from_millis(100));
            }
        })
    };
    let mut timed = |what: &str, f: &mut dyn FnMut() -> J| -> J {
        let t = Instant::now();
        let r = f();
        let s = t.elapsed().as_secs_f64();
        eprintln!("  {rows} rows: {what} {s:.2} s");
        out.push((format!("{what}_s"), format!("{s:.2}")));
        r
    };
    let store = timed("open", &mut || http(&addr, "open", &json!({ "file": "big.xlsx" })))["store"].as_str().unwrap().to_string();
    let s = store.as_str();
    timed("tables", &mut || http(&addr, "tables", &json!({ "store": s })));
    // The file was never calculated (it is built here): the first run gives it its values.
    timed("first_run", &mut || http(&addr, "run", &json!({ "store": s })));
    if per_row {
        let _ = child.kill();
        let _ = child.wait();
        let _ = std::fs::remove_dir_all(&dir);
        stop.store(true, Ordering::Relaxed);
        return out;
    }
    let patch = json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 3, "column": "qty", "value": 99 }] } });
    timed("change", &mut || http(&addr, "patch", &patch));
    let from_notes = sums(&addr, s);
    timed("run", &mut || http(&addr, "run", &json!({ "store": s })));
    let from_workbook = sums(&addr, s);
    timed("page", &mut || http(&addr, "rows", &json!({ "store": s, "region": "Sales", "offset": rows / 2, "limit": 100 })));
    // Another person pages while one runs the workbook: the page comes from the last whole
    // state at once, not after the run.
    http(&addr, "patch", &json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 4, "column": "qty", "value": 98 }] } }));
    let running = {
        let (addr, s) = (addr.clone(), s.to_string());
        std::thread::spawn(move || http(&addr, "run", &json!({ "store": s })))
    };
    std::thread::sleep(std::time::Duration::from_millis(1000));
    timed("page_while_run", &mut || http(&addr, "rows", &json!({ "store": s, "region": "Sales", "offset": rows / 3, "limit": 100 })));
    let _ = running.join();
    // New data of a file as large as the table, added below: what it would do.
    let file = http(&addr, "export", &json!({ "store": s, "what": "csv", "region": "Sales" }))["file"].as_str().unwrap_or_default().to_string();
    timed("refresh_preview", &mut || http(&addr, "refresh_preview", &json!({ "store": s, "file": file, "how": "append" })));
    stop.store(true, Ordering::Relaxed);
    let _ = watch.join();
    out.push(("server_peak_mb".into(), format!("{}", peak.load(Ordering::Relaxed) / 1_000_000)));
    let same = from_notes.iter().zip(&from_workbook).all(|(a, b)| (a - b).abs() <= 1e-9 * a.abs().max(b.abs()).max(1.0));
    out.push(("same_as_workbook".into(), same.to_string()));
    if !same {
        eprintln!("  DIFFERENT: from the notes {from_notes:?}, from the workbook {from_workbook:?}");
    }
    let _ = child.kill();
    let _ = child.wait();
    let _ = std::fs::remove_dir_all(&dir);
    out
}

fn main() {
    let mut args: Vec<String> = std::env::args().skip(1).collect();
    let tsv = args.iter().position(|a| a == "--tsv").map(|i| {
        let f = args[i + 1].clone();
        args.drain(i..i + 2);
        f
    });
    let sizes: Vec<usize> = if args.is_empty() { vec![100_000, 500_000] } else { args.iter().map(|a| a.replace('_', "").parse().expect("a number of rows")).collect() };
    let program = std::env::var("XL_MCP").unwrap_or_else(|_| concat!(env!("CARGO_MANIFEST_DIR"), "/../../target/quick/xl-mcp").to_string());
    let machine = Command::new("sysctl").args(["-n", "machdep.cpu.brand_string"]).output().map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string()).unwrap_or_default();
    // (The program by its name only: the folder it is in says whose machine this is.)
    let shown = std::path::Path::new(&program).file_name().map_or(program.clone(), |n| n.to_string_lossy().into_owned());
    let mut text = format!("# big_time {}  (server {shown}; machine {machine})\n", sizes.iter().map(|n| n.to_string()).collect::<Vec<_>>().join(" "));
    let mut ok = true;
    // The sum of the region in every row, over the whole column: calculated cell by cell
    // in the workbook (time grows with the square of the rows), so only 10 000 rows.
    if std::env::var_os("NO_PER_ROW").is_none() {
        for (k, v) in one(&program, 10_000, true) {
            text += &format!("10000\tper_row_sumif_{k}\t{v}\n");
        }
    }
    for n in sizes {
        let r = one(&program, n, false);
        ok &= r.iter().any(|(k, v)| k == "same_as_workbook" && v == "true");
        for (k, v) in &r {
            text += &format!("{n}\t{k}\t{v}\n");
        }
    }
    print!("{text}");
    if let Some(f) = tsv {
        std::fs::write(f, &text).unwrap();
    }
    if !ok {
        std::process::exit(1);
    }
}
