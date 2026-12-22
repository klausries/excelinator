//! The app's interface, used as the app uses it: an Excel tool is moved into data, seen
//! and changed there on all three levels, and given back as the workbook it was.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use serde_json::{json, Value as J};
use std::io::{BufRead, BufReader};
use std::process::{Command, Stdio};
use xl_cells::Workbook;

mod common;
use common::{cell, http, sheet};

/// The server program: `XL_MCP` (another build of it, such as `tools/xl-mcp-wasm`, the
/// server on the WebAssembly module), else the one cargo built.
fn program() -> String {
    std::env::var("XL_MCP").unwrap_or_else(|_| env!("CARGO_BIN_EXE_xl-mcp").to_string())
}


/// A report: orders with an amount and a total below them, a note, shares that read
/// the orders, and a second sheet that reads the first.
fn report() -> Workbook {
    let mut wb = Workbook::default();
    sheet(
        &mut wb,
        "Report",
        &[
            "Orders",
            "item | qty | price | amount",
            "a | 1 | 2 | =B3*C3*Rates!$B$1",
            "b | 2 | 2 | =B4*C4*Rates!$B$1",
            "c | 3 | 2 | =B5*C5*Rates!$B$1",
            "Total | - | - | =SUM(D3:D5)",
            "",
            "Prices in EUR",
        ],
    );
    sheet(&mut wb, "Rates", &["Factor | 1", "Gross | =Report!D6*2", "Stamp | =NOW()"]);
    wb
}

struct App {
    child: std::process::Child,
    addr: String,
    dir: std::path::PathBuf,
}

impl App {
    fn start(name: &str) -> App {
        let dir = std::env::temp_dir().join(format!("xl-app-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        App::at(dir, &[])
    }

    /// A server on a folder that is there (another server may work on it too).
    fn at(dir: std::path::PathBuf, env: &[(&str, &str)]) -> App {
        let mut child = Command::new(program()).args(["--app", dir.to_str().unwrap(), "--port", "0"]).envs(env.iter().copied()).stdout(Stdio::piped()).spawn().unwrap();
        let mut line = String::new();
        BufReader::new(child.stdout.take().unwrap()).read_line(&mut line).unwrap();
        App { child, addr: line.trim().strip_prefix("listening on http://").expect("the address").to_string(), dir }
    }

    /// A call that is expected to work.
    fn call(&self, op: &str, args: J) -> J {
        let (status, answer) = self.ask(op, args);
        assert_eq!(status, 200, "{op}: {answer}");
        answer
    }

    fn ask(&self, op: &str, args: J) -> (u16, J) {
        let (status, body) = http(&self.addr, "POST", &format!("/api/local/{op}"), args.to_string().as_bytes());
        (status, serde_json::from_slice(&body).unwrap_or_else(|_| panic!("{op}: {}", String::from_utf8_lossy(&body))))
    }

    fn rows(&self, store: &str, region: &str) -> J {
        self.call("rows", json!({ "store": store, "region": region }))["rows"].clone()
    }

    /// A single cell of a region, by name.
    fn value(&self, store: &str, region: &str, name: &str) -> J {
        self.rows(store, region).as_array().unwrap().iter().find(|r| r["name"] == name).unwrap_or_else(|| panic!("no cell {name}"))["value"].clone()
    }

    fn column(&self, store: &str, region: &str, name: &str) -> Vec<J> {
        self.rows(store, region).as_array().unwrap().iter().map(|r| r[name].clone()).collect()
    }
}

impl Drop for App {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
        let _ = std::fs::remove_dir_all(&self.dir);
    }
}

#[test]
fn an_excel_tool_is_moved_into_data_worked_on_and_given_back() {
    let app = App::start("flow");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();

    // The app is served, and the workspace lists the file.
    assert_eq!(http(&app.addr, "GET", "/", b"").0, 302);
    let (status, page) = http(&app.addr, "GET", "/app/local/", b"");
    assert!(status == 200 && String::from_utf8_lossy(&page).contains("main.client.dart.js"));
    assert_eq!(http(&app.addr, "GET", "/app/local/main.client.dart.js", b"").0, 200);
    assert_eq!(http(&app.addr, "GET", "/app/local/nope.js", b"").0, 404);
    // A page of another site, open in a browser of this machine, gets no answer.
    let foreign = format!("POST /api/local/workspace HTTP/1.1\r\nHost: {}\r\nOrigin: http://example.com\r\nConnection: close\r\nContent-Length: 2\r\n\r\n{{}}", app.addr);
    assert!(common::raw(&app.addr, &foreign).starts_with("HTTP/1.1 403"));
    assert_eq!(app.call("workspace", json!({}))["files"], json!([{ "name": "report.xlsx", "store": null }]));
    let store = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    assert_eq!(app.call("workspace", json!({}))["stores"], json!([{ "name": store, "workbook": true }]));
    let s = store.as_str();
    // The file was never calculated: the first run gives its formulas their values.
    assert_eq!(app.call("run", json!({ "store": s }))["run"]["computed"], 5);

    // The data level: tables with their logic, as the notes of the files have it.
    let t = app.call("tables", json!({ "store": s }));
    let names: Vec<&str> = t["tables"].as_array().unwrap().iter().map(|x| x["name"].as_str().unwrap()).collect();
    assert_eq!(names, vec!["Orders", "Orders totals", "Rates"]);
    let amount = &t["tables"][0]["columns"][3];
    assert_eq!((amount["logic"].as_str(), amount["state"].as_str()), (Some("[@qty]*[@price]*Factor"), Some("calculated")));
    assert_eq!(amount["reads"], json!(["qty", "price", "Rates.Factor"]));
    let stamp = t["tables"][2]["columns"].as_array().unwrap().iter().find(|c| c["name"] == "Stamp").unwrap();
    assert!(stamp["state"] == "kept" && stamp["why"].as_str().unwrap().starts_with("volatile function"), "{stamp}");
    assert_eq!((t["workbook"].as_bool(), t["pending"].as_bool(), &t["undo"]), (Some(true), Some(false), &json!(["run"])));

    // A view: filtered, sorted, summed.
    let view = json!({ "filter": [{ "column": "qty", "op": ">", "value": 1 }], "sort": [{ "column": "qty", "desc": true }] });
    let v = app.call("rows", json!({ "store": s, "region": "Orders", "view": view, "summary": true }));
    assert_eq!((v["total"].as_u64(), v["all"].as_u64(), &v["index"]), (Some(2), Some(3), &json!([2, 1])));
    assert_eq!(v["rows"][0], json!({ "item": "c", "qty": 3, "price": 2, "amount": 6 }));
    assert_eq!(v["summary"]["amount"]["sum"], 10.0);

    // Rows changed in the data: calculated again from the notes alone, the total too.
    let patch = json!({ "set": [{ "row": 0, "column": "qty", "value": 10 }], "insert": { "rows": [{ "item": "d", "qty": 4, "price": 5 }] } });
    let done = app.call("patch", json!({ "store": s, "region": "Orders", "patch": patch }));
    assert_eq!(done["rows"], 4);
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(20), json!(4), json!(6), json!(20)]);
    assert_eq!(app.value(s, "Orders totals", "Total"), json!(50));
    assert_eq!(app.value(s, "Rates", "Gross"), json!(100));
    assert_eq!(app.call("tables", json!({ "store": s }))["pending"], true);
    // A single cell, by name.
    app.call("patch", json!({ "store": s, "region": "Rates", "patch": { "set": [{ "name": "Factor", "value": 2 }] } }));
    assert_eq!(app.value(s, "Orders totals", "Total"), json!(100));

    // Undone step by step; a change that cannot be made leaves everything as it is.
    assert_eq!(app.call("tables", json!({ "store": s }))["undo"], json!(["rows of Rates", "rows of Orders", "run"]));
    assert_eq!(app.call("undo", json!({ "store": s }))["undone"], "rows of Rates");
    assert_eq!(app.value(s, "Orders totals", "Total"), json!(50));
    let (status, why) = app.ask("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "nope", "value": 1 }] } }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("the columns are"), "{why}");
    assert_eq!(app.call("tables", json!({ "store": s }))["undo"], json!(["rows of Orders", "run"]));

    // Back to Excel: the workbook as it was built, with the new rows in it.
    let out = app.call("export", json!({ "store": s }));
    assert_eq!((out["file"].as_str(), out["url"].as_str().map(|u| u.ends_with("/files/local/report.new.xlsx"))), (Some("report.new.xlsx"), Some(true)));
    let back = xl_cells::read_bytes(std::fs::read(app.dir.join("report.new.xlsx")).unwrap()).unwrap();
    assert_eq!(cell(&back, "Report", "D6"), "20 =B6*C6*Rates!$B$1");
    assert_eq!(cell(&back, "Report", "D7"), "50 =SUM(D3:D6)");
    assert_eq!(cell(&back, "Report", "A9"), "Prices in EUR");
    assert_eq!(cell(&back, "Rates", "B2"), "100 =Report!D7*2");
    assert_eq!(app.call("tables", json!({ "store": s }))["pending"], false);

    // The model level: new logic, checked, and worked out by the workbook's engine.
    let (status, why) = app.ask("set_logic", json!({ "store": s, "region": "Orders", "name": "amount", "logic": "[@quantity]*2" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("its columns are"), "{why}");
    let done = app.call("set_logic", json!({ "store": s, "region": "Orders", "name": "amount", "logic": "[@qty]*[@price]*Factor*2" }));
    assert_eq!(done["run"]["logic_changed"], json!([["Orders", "amount"]]));
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(40), json!(8), json!(12), json!(40)]);
    assert!(app.call("verify", json!({ "store": s }))["text"].as_str().unwrap().starts_with("Data and workbook agree."));

    // A region gets a name that says what it is; what reads it says the new name.
    let (status, why) = app.ask("rename", json!({ "store": s, "region": "Orders totals", "name": "rates" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("already"), "{why}");
    app.call("rename", json!({ "store": s, "region": "Orders totals", "name": "Sums" }));
    let t = app.call("tables", json!({ "store": s }));
    assert_eq!(t["tables"].as_array().unwrap().iter().map(|x| x["name"].as_str().unwrap()).collect::<Vec<_>>(), vec!["Orders", "Sums", "Rates"]);
    let gross = t["tables"][2]["columns"].as_array().unwrap().iter().find(|c| c["name"] == "Gross").unwrap().clone();
    assert_eq!(gross["reads"], json!(["Sums.Total"]));
    assert_eq!(app.value(s, "Sums", "Total"), json!(100));
    assert!(!app.dir.join(s).join("data/Orders totals.parquet").exists());
    assert_eq!(app.call("undo", json!({ "store": s }))["undone"], "name of Orders totals");
    assert_eq!(app.value(s, "Orders totals", "Total"), json!(100));
    // A table that others name in their logic: they name it by its new name.
    app.call("rename", json!({ "store": s, "region": "Orders", "name": "Positions" }));
    let t = app.call("tables", json!({ "store": s }));
    assert_eq!(t["tables"][1]["columns"][0]["logic"], "SUM(Positions[amount])");
    assert_eq!(app.column(s, "Positions", "amount"), vec![json!(40), json!(8), json!(12), json!(40)]);
    assert_eq!(app.call("undo", json!({ "store": s }))["undone"], "name of Orders");

    // The Excel level: the sheet as it lies, and a cell typed into.
    let sheets = app.call("sheets", json!({ "store": s }));
    assert_eq!(sheets["sheets"][0]["regions"][0], json!({ "name": "Orders", "kind": "table", "ref": "A2:D6" }));
    let part = app.call("cells", json!({ "store": s, "sheet": "Report", "top": 5, "rows": 2 }));
    assert_eq!(part["cells"], json!([[5, 0, "d", null, 0, null], [5, 1, "4", null, 0, 4.0], [5, 2, "5", null, 0, 5.0], [5, 3, "40", "=B6*C6*'Rates'!$B$1*2", 0, 40.0], [6, 0, "Total", null, 0, null], [6, 3, "100", "=SUM(D3:D6)", 0, 100.0]]));
    app.call("set_cells", json!({ "store": s, "sheet": "Report", "cells": [{ "cell": "B3", "value": 1 }, { "cell": "D4", "value": "=B4*100" }] }));
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(4), json!(200), json!(12), json!(40)]);
    // The row with a formula of its own is an exception of its column.
    let t = app.call("tables", json!({ "store": s }));
    assert_eq!(t["tables"][0]["columns"][3]["exceptions"], json!([{ "row": 1, "logic": "[@qty]*100" }]));

    // Cells typed in beside the table are a region of their own; emptied again, it is gone
    // with its file.
    app.call("set_cells", json!({ "store": s, "sheet": "Report", "cells": [{ "cell": "H2", "value": "Limit" }, { "cell": "I2", "value": 500 }] }));
    let names = |t: J| t["tables"].as_array().unwrap().iter().map(|x| x["name"].as_str().unwrap().to_string()).collect::<Vec<_>>();
    assert_eq!(names(app.call("tables", json!({ "store": s }))), vec!["Orders", "Orders totals", "Report", "Rates"]);
    assert_eq!(app.value(s, "Report", "Limit"), json!(500));
    let done = app.call("set_cells", json!({ "store": s, "sheet": "Report", "cells": [{ "cell": "H2", "value": null }, { "cell": "I2", "value": null }] }));
    assert_eq!(done["run"]["regions_gone"], json!(["Report"]));
    assert!(!app.dir.join(s).join("data/Report.parquet").exists());
    assert_eq!(names(app.call("tables", json!({ "store": s }))), vec!["Orders", "Orders totals", "Rates"]);

    // Views are kept by name; a region leaves as CSV (a view of it) or as its Parquet file.
    app.call("save_view", json!({ "store": s, "name": "big", "region": "Orders", "view": { "filter": [{ "column": "amount", "op": ">=", "value": 40 }] } }));
    assert_eq!(app.call("tables", json!({ "store": s }))["views"]["big"]["region"], "Orders");
    // Taking a change back leaves the views.
    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "delete": [0] }, "then": "nothing" }));
    app.call("undo", json!({ "store": s }));
    assert_eq!(app.call("tables", json!({ "store": s }))["views"]["big"]["region"], "Orders");
    let out = app.call("export", json!({ "store": s, "what": "csv", "region": "Orders", "view": { "filter": [{ "column": "amount", "op": ">=", "value": 40 }] } }));
    assert_eq!(std::fs::read_to_string(app.dir.join(out["file"].as_str().unwrap())).unwrap(), "item,qty,price,amount\nb,2,2,200\nd,4,5,40\n");
    let out = app.call("export", json!({ "store": s, "what": "parquet", "region": "Orders" }));
    assert!(std::fs::metadata(app.dir.join(out["file"].as_str().unwrap())).unwrap().len() > 0);
}

#[test]
fn parquet_files_with_their_notes_are_data_to_work_on_without_a_workbook() {
    let app = App::start("plain");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let store = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": store }));
    // The files alone, somewhere else.
    std::fs::create_dir_all(app.dir.join("plain")).unwrap();
    for e in std::fs::read_dir(app.dir.join(&store).join("data")).unwrap().flatten() {
        std::fs::copy(e.path(), app.dir.join("plain").join(e.file_name())).unwrap();
    }
    let stores = app.call("workspace", json!({}))["stores"].clone();
    assert_eq!(stores, json!([{ "name": "plain", "workbook": false }, { "name": store, "workbook": true }]));
    let t = app.call("tables", json!({ "store": "plain" }));
    assert_eq!((t["workbook"].as_bool(), t["tables"].as_array().map(Vec::len)), (Some(false), Some(3)));

    // Changed and calculated again, as in a store.
    app.call("patch", json!({ "store": "plain", "region": "Orders", "patch": { "delete": [0], "set": [{ "row": 2, "column": "price", "value": 10 }] } }));
    assert_eq!(app.column("plain", "Orders", "amount"), vec![json!(4), json!(30)]);
    assert_eq!(app.value("plain", "Orders totals", "Total"), json!(34));
    assert_eq!(app.call("undo", json!({ "store": "plain" }))["undone"], "rows of Orders");
    assert_eq!(app.value("plain", "Orders totals", "Total"), json!(12));
    // What needs the workbook says so (saved as Excel, it is a workbook of its own).
    for (op, args) in [("sheets", json!({}))] {
        let mut args = args;
        args["store"] = json!("plain");
        let (status, why) = app.ask(op, args);
        assert!(status == 400 && why["error"].as_str().unwrap().contains("data alone"), "{op}: {why}");
    }
    // A formula does not: it is written with names and translated for the data.
    app.call("set_logic", json!({ "store": "plain", "region": "Orders", "name": "amount", "logic": "=qty*price*10" }));
    assert_eq!(app.column("plain", "Orders", "amount"), vec![json!(20), json!(40), json!(60)]);
    // The store it came from is as it was.
    assert_eq!(app.value(&store, "Orders totals", "Total"), json!(12));
}

#[test]
fn data_goes_on_without_its_workbook_and_new_tables_are_made() {
    let app = App::start("alone");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let store = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = store.as_str();
    app.call("run", json!({ "store": s }));
    // With its workbook, the workbook says what the tables are.
    let (status, why) = app.ask("add_column", json!({ "store": s, "region": "Orders", "name": "note", "dtype": "String" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("detach"), "{why}");

    // What that would do is said before it is done, and nothing is changed by asking.
    let would = app.call("detach_preview", json!({ "store": s }));
    assert_eq!(app.call("tables", json!({ "store": s }))["workbook"], true);

    // The workbook leaves; the formulas stay, written with names.
    let done = app.call("detach", json!({ "store": s }));
    assert_eq!(would, done["recalculate"]);
    assert_eq!(done["recalculate"]["kept"].as_array().unwrap().iter().filter(|k| k["name"] != "Stamp").count(), 0, "{done}");
    let tables = app.call("tables", json!({ "store": s }));
    assert_eq!(tables["workbook"], false);
    // The data is still found: among the stores, and at the workbook it came from.
    let ws = app.call("workspace", json!({}));
    assert!(ws["stores"].as_array().unwrap().contains(&json!({ "name": s, "workbook": false })), "{ws}");
    assert!(ws["files"].as_array().unwrap().contains(&json!({ "name": "report.xlsx", "store": s })), "{ws}");
    // (A folder that only has data in it, as a program has, is none of them.)
    std::fs::create_dir_all(app.dir.join("report-port/data")).unwrap();
    std::fs::copy(app.dir.join(s).join("data/Orders.parquet"), app.dir.join("report-port/data/Orders.parquet")).unwrap();
    assert!(!app.call("workspace", json!({}))["stores"].as_array().unwrap().iter().any(|d| d["name"] == "report-port"));
    let orders = tables["tables"].as_array().unwrap().iter().find(|t| t["name"] == "Orders").unwrap().clone();
    assert_eq!(orders["columns"][3]["logic"], "[@qty]*[@price]*Factor");
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(2), json!(4), json!(6)]);

    // A value and a formula changed: calculated without a workbook.
    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 5 }] } }));
    assert_eq!(app.column(s, "Orders", "amount")[0], json!(10));
    app.call("set_logic", json!({ "store": s, "region": "Orders", "name": "amount", "logic": "=qty*price*Factor*10" }));
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(100), json!(40), json!(60)]);
    let (status, why) = app.ask("set_logic", json!({ "store": s, "region": "Orders", "name": "amount", "logic": "=qty*prize" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("prize"), "{why}");
    assert_eq!(app.column(s, "Orders", "amount")[0], json!(100), "what failed changed nothing");

    // Columns: a new one with a formula, another name, taken away; and taken back.
    app.call("add_column", json!({ "store": s, "region": "Orders", "name": "double", "logic": "=amount*2" }));
    assert_eq!(app.column(s, "Orders", "double")[0], json!(200));
    app.call("rename_column", json!({ "store": s, "region": "Orders", "name": "amount", "to": "net" }));
    let tables = app.call("tables", json!({ "store": s }));
    let orders = tables["tables"].as_array().unwrap().iter().find(|t| t["name"] == "Orders").unwrap().clone();
    assert_eq!(orders["columns"].as_array().unwrap().iter().find(|c| c["name"] == "double").unwrap()["logic"], "net*2");
    assert_eq!(app.ask("drop_column", json!({ "store": s, "region": "Orders", "name": "net" })).0, 400);
    app.call("drop_column", json!({ "store": s, "region": "Orders", "name": "double" }));
    app.call("undo", json!({ "store": s }));
    assert_eq!(app.column(s, "Orders", "double")[0], json!(200));

    // A new set of data, with a table made here.
    app.call("new_table", json!({ "store": "plan", "name": "Budget", "columns": [{ "name": "month", "dtype": "String" }, { "name": "units", "dtype": "Int64" }, { "name": "price", "dtype": "Float64" }] }));
    app.call("patch", json!({ "store": "plan", "region": "Budget", "patch": { "set": [{ "row": 0, "column": "month", "value": "Jan" }, { "row": 0, "column": "units", "value": 3 }, { "row": 0, "column": "price", "value": 2.5 }], "insert": { "rows": [{ "month": "Feb", "units": 4, "price": 2.5 }] } } }));
    app.call("add_column", json!({ "store": "plan", "region": "Budget", "name": "revenue", "logic": "=units*price" }));
    assert_eq!(app.column("plan", "Budget", "revenue").iter().map(|v| v.as_f64().unwrap()).collect::<Vec<_>>(), vec![7.5, 10.0]);
    assert!(app.call("workspace", json!({}))["stores"].as_array().unwrap().iter().any(|d| d["name"] == "plan" && d["workbook"] == false));
}

#[test]
fn columns_of_any_polars_type_and_columns_that_are_polars_expressions() {
    let app = App::start("types");
    app.call("new_table", json!({ "store": "shop", "name": "Sales", "columns": [{ "name": "region", "dtype": "Categorical" }, { "name": "qty", "dtype": "Int16" }, { "name": "price", "dtype": "Decimal(10, 2)" }, { "name": "tags", "dtype": "List(String)" }, { "name": "at", "dtype": "Datetime(us, UTC)" }] }));
    let s = "shop";
    let typed = |name: &str| {
        let tables = app.call("tables", json!({ "store": s }));
        let c = tables["tables"][0]["columns"].as_array().unwrap().iter().find(|c| c["name"] == name).unwrap_or_else(|| panic!("no column {name}")).clone();
        (c["dtype"].as_str().unwrap().to_string(), c["polars"].as_str().unwrap_or("").to_string())
    };
    assert_eq!(typed("qty"), ("Int64".into(), "Int16".into()));
    assert_eq!(typed("price"), ("String".into(), "Decimal(10, 2)".into()));
    assert_eq!(typed("tags"), ("String".into(), "List(String)".into()));

    // Values of each type, typed as a person types them; what is none of the type is refused.
    app.call("patch", json!({ "store": s, "region": "Sales", "patch": {
        "set": [{ "row": 0, "column": "region", "value": "north" }, { "row": 0, "column": "qty", "value": 3 }, { "row": 0, "column": "price", "value": "19.90" }, { "row": 0, "column": "tags", "value": "[\"a\", \"b\"]" }, { "row": 0, "column": "at", "value": "2026-01-31 12:00:00" }],
        "insert": { "rows": [{ "region": "north", "qty": 2, "price": "5.00", "tags": "[]" }, { "region": "south", "qty": 10, "price": "1.25", "tags": "[\"c\"]" }] } } }));
    assert_eq!(app.column(s, "Sales", "price"), vec![json!("19.90"), json!("5.00"), json!("1.25")]);
    let (status, why) = app.ask("patch", json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 0, "column": "qty", "value": 70000 }] } }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("Int16"), "{why}");
    let (status, why) = app.ask("patch", json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 0, "column": "tags", "value": "[1, 2]" }] } }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("String"), "{why}");
    assert_eq!(app.column(s, "Sales", "qty"), vec![json!(3), json!(2), json!(10)], "a refused value changes nothing");

    // Columns that are Polars expressions, of the types Polars gives them.
    app.call("add_column", json!({ "store": s, "region": "Sales", "name": "amount", "logic": "pl.col(\"qty\") * pl.col(\"price\")" }));
    app.call("add_column", json!({ "store": s, "region": "Sales", "name": "share", "logic": "(pl.col('qty') / pl.col('qty').sum().over('region')).round(2)" }));
    app.call("add_column", json!({ "store": s, "region": "Sales", "name": "n_tags", "logic": "pl.col('tags').list.len()" }));
    app.call("add_column", json!({ "store": s, "region": "Sales", "name": "month", "logic": "pl.col('at').dt.strftime('%Y-%m')" }));
    assert_eq!(app.column(s, "Sales", "amount"), vec![json!("59.70"), json!("10.00"), json!("12.50")]);
    assert!(typed("amount").1.starts_with("Decimal("), "{:?}", typed("amount"));
    assert_eq!(app.column(s, "Sales", "share"), vec![json!(0.6), json!(0.4), json!(1.0)]);
    assert_eq!(app.column(s, "Sales", "n_tags"), vec![json!(2), json!(0), json!(1)]);
    assert_eq!(app.column(s, "Sales", "month"), vec![json!("2026-01"), json!(null), json!(null)]);
    // A value changed: the expressions follow. An expression that cannot be is said.
    app.call("patch", json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 1, "column": "qty", "value": 7 }] } }));
    assert_eq!(app.column(s, "Sales", "share"), vec![json!(0.3), json!(0.7), json!(1.0)]);
    let (status, why) = app.ask("set_logic", json!({ "store": s, "region": "Sales", "name": "share", "logic": "pl.col('qty').rolling_meen(2)" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("rolling_mean"), "{why}");
    assert_eq!(app.column(s, "Sales", "share"), vec![json!(0.3), json!(0.7), json!(1.0)]);

    // Another type for a column; a Parquet file of the workspace opens as data of its own.
    app.call("set_type", json!({ "store": s, "region": "Sales", "name": "qty", "dtype": "UInt8" }));
    assert_eq!(typed("qty").1, "UInt8");
    assert_eq!(app.ask("set_type", json!({ "store": s, "region": "Sales", "name": "region", "dtype": "Int64" })).0, 400);
    std::fs::copy(app.dir.join("shop/Sales.parquet"), app.dir.join("copy of sales.parquet")).unwrap();
    assert!(app.call("workspace", json!({}))["files"].as_array().unwrap().iter().any(|f| f["name"] == "copy of sales.parquet"));
    let opened = app.call("open", json!({ "file": "copy of sales.parquet" }))["store"].as_str().unwrap().to_string();
    assert_eq!(app.column(&opened, "Sales", "share"), vec![json!(0.3), json!(0.7), json!(1.0)]);
}

#[test]
fn a_csv_file_opens_as_data_with_its_columns_typed() {
    let app = App::start("csv");
    // As a German Excel writes it: semicolons, decimal commas, a quoted value with one in it.
    std::fs::write(app.dir.join("Umsatz 2026.csv"), "\u{feff}Monat;Region;Menge;Preis;Aktiv;Tag;Notiz\r\nJan;Nord;120;19,90;wahr;2026-01-31;\"a; b\"\r\nFeb;Süd;45;1.049,00;falsch;2026-02-28;\r\n").unwrap();
    assert!(app.call("workspace", json!({}))["files"].as_array().unwrap().iter().any(|f| f["name"] == "Umsatz 2026.csv"));
    let store = app.call("open", json!({ "file": "Umsatz 2026.csv" }))["store"].as_str().unwrap().to_string();
    let tables = app.call("tables", json!({ "store": store }));
    let columns: Vec<(String, String)> = tables["tables"][0]["columns"].as_array().unwrap().iter().map(|c| (c["name"].as_str().unwrap().to_string(), c["dtype"].as_str().unwrap().to_string())).collect();
    assert_eq!(tables["tables"][0]["name"], "Umsatz_2026");
    assert_eq!(columns.iter().map(|c| c.1.as_str()).collect::<Vec<_>>(), vec!["String", "String", "Int64", "Float64", "Boolean", "Date", "String"]);
    assert_eq!(app.rows(&store, "Umsatz_2026")[1], json!({ "Monat": "Feb", "Region": "Süd", "Menge": 45, "Preis": 1049.0, "Aktiv": false, "Tag": "2026-02-28", "Notiz": null }));
    assert_eq!(app.rows(&store, "Umsatz_2026")[0]["Notiz"], "a; b");
    // It is data like any other: a formula on it.
    app.call("add_column", json!({ "store": store, "region": "Umsatz_2026", "name": "Betrag", "logic": "=Menge*Preis" }));
    assert_eq!(app.column(&store, "Umsatz_2026", "Betrag"), vec![json!(2388), json!(47205)]);
    // What is no table is said.
    std::fs::write(app.dir.join("bad.csv"), "a,b\n1,2,3\n").unwrap();
    let (status, why) = app.ask("open", json!({ "file": "bad.csv" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("line 2 has 3 values"), "{why}");
}

#[test]
fn pasted_cells_are_a_table_with_previews_profiles_and_a_history_to_look_at() {
    let app = App::start("paste");
    let s = "Eingefügt";
    // As a German Excel copies cells: tabs between, decimal commas; the first line names.
    let made = app.call("new_table", json!({ "store": s, "name": "Verkauf", "text": "region\tmenge\tpreis\nnord\t2\t1,5\nsüd\t3\t2,5\nnord\t5\t1,5\n" }));
    assert_eq!((made["rows"].clone(), made["columns"].clone()), (json!(3), json!(3)));
    assert_eq!(app.rows(s, "Verkauf")[1], json!({ "region": "süd", "menge": 3, "preis": 2.5 }));
    // Without names in the first line the columns get some.
    app.call("new_table", json!({ "store": s, "name": "Zahlen", "text": "1\t2\n3\t4\n" }));
    assert_eq!(app.rows(s, "Zahlen")[0], json!({ "spalte1": 1, "spalte2": 2 }));

    // What a formula would give is seen before it is taken; the table stays as it is.
    let seen = app.call("preview", json!({ "store": s, "region": "Verkauf", "name": "betrag", "logic": "menge*preis", "rows": [2, 0] }));
    assert_eq!(seen["values"], json!([7.5, 3.0]));
    assert_eq!(app.rows(s, "Verkauf")[0], json!({ "region": "nord", "menge": 2, "preis": 1.5 }));
    let (status, why) = app.ask("preview", json!({ "store": s, "region": "Verkauf", "name": "betrag", "logic": "menge*nichts", "rows": [0] }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("nichts"), "{why}");
    assert!(!app.dir.join(s).join(".undo/try").exists());

    // What a column holds: its values with how many there are of each; of many numbers, ranges.
    let p = app.call("profile", json!({ "store": s, "region": "Verkauf", "column": "region" }));
    assert_eq!((p["kind"].clone(), p["distinct"].clone(), p["top"].clone()), (json!("text"), json!(2), json!([{ "value": "nord", "n": 2 }, { "value": "süd", "n": 1 }])));
    let p = app.call("profile", json!({ "store": s, "region": "Verkauf", "column": "menge", "view": { "filter": [{ "column": "region", "op": "=", "value": "nord" }] } }));
    assert_eq!((p["rows"].clone(), p["min"].clone(), p["max"].clone(), p["mean"].clone()), (json!(2), json!(2.0), json!(5.0), json!(3.5)));
    let many: Vec<J> = (0..40).map(|k| json!({ "region": "ost", "menge": k, "preis": 1 })).collect();
    app.call("patch", json!({ "store": s, "region": "Verkauf", "patch": { "insert": { "rows": many } } }));
    let p = app.call("profile", json!({ "store": s, "region": "Verkauf", "column": "menge" }));
    assert_eq!(p["bins"].as_array().unwrap().len(), 8);
    assert_eq!(p["bins"][0], json!({ "from": 0.0, "to": 4.875, "n": 7 }));

    // The history: what a change did, and the table as it was after it.
    app.call("add_column", json!({ "store": s, "region": "Verkauf", "name": "betrag", "logic": "menge*preis" }));
    app.call("patch", json!({ "store": s, "region": "Verkauf", "patch": { "set": [{ "row": 0, "column": "menge", "value": 10 }] } }));
    app.call("patch", json!({ "store": s, "region": "Verkauf", "patch": { "delete": [1] } }));
    let last = app.call("step", json!({ "store": s, "back": 1 }));
    assert_eq!((last["tables"][0]["name"].clone(), last["tables"][0]["before"].clone(), last["tables"][0]["after"].clone()), (json!("Verkauf"), json!(43), json!(42)));
    let set = app.call("step", json!({ "store": s, "back": 2 }));
    assert_eq!(set["tables"][0]["cells"], json!([{ "row": 0, "column": "menge", "was": "2" }, { "row": 0, "column": "betrag", "was": "3.0" }]));
    assert_eq!((set["region"].clone(), set["rows"]["total"].clone(), set["rows"]["rows"][0]["betrag"].clone()), (json!("Verkauf"), json!(43), json!(15.0)));
    let added = app.call("step", json!({ "store": s, "back": 3 }));
    assert_eq!(added["tables"][0]["added"], json!(["betrag"]));
    // Several of the last changes are taken back at once, and done again.
    assert_eq!(app.call("undo", json!({ "store": s, "steps": 2 }))["undone"], "rows of Verkauf");
    assert_eq!((app.rows(s, "Verkauf").as_array().unwrap().len(), app.rows(s, "Verkauf")[0]["menge"].clone()), (43, json!(2)));
    app.call("redo", json!({ "store": s, "steps": 2 }));
    assert_eq!(app.rows(s, "Verkauf").as_array().unwrap().len(), 42);
}

#[test]
fn several_work_on_the_same_data_and_the_history_says_who_and_when() {
    let dir = std::env::temp_dir().join(format!("xl-app-several-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let call = |op: &str, args: J| xl_mcp::app_call(&dir, op, &args.to_string()).map(|a| serde_json::from_str::<J>(&a).unwrap());
    let s = "Team";
    call("new_table", json!({ "store": s, "name": "Liste", "text": "wer\tzahl\na\t1\nb\t2\nc\t3\n", "by": "Anna" })).unwrap();
    let seen = call("tables", json!({ "store": s })).unwrap();
    let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs();
    assert_eq!(seen["steps"][0]["by"], "Anna");
    assert!(seen["steps"][0]["at"].as_u64().is_some_and(|at| at <= now && at + 60 > now), "{seen}");

    // Ben takes the first row away; what Anna still sees as row 2 is another row by now:
    // her change is refused and says who was there, and goes through once she has looked.
    call("patch", json!({ "store": s, "region": "Liste", "patch": { "delete": [0] }, "by": "Ben", "seen": seen["version"] })).unwrap();
    let set = |seen: &J| call("patch", json!({ "store": s, "region": "Liste", "patch": { "set": [{ "row": 2, "column": "zahl", "value": 30 }] }, "by": "Anna", "seen": seen }));
    assert_eq!(set(&seen["version"]).unwrap_err(), "changed_meanwhile(Ben|rows of Liste): changed meanwhile by Ben: rows of Liste");
    let state = call("state", json!({ "store": s })).unwrap();
    assert_eq!((state["by"].clone(), state["what"].clone()), (json!("Ben"), json!("rows of Liste")));
    assert!(state["version"].as_u64() > seen["version"].as_u64());
    let seen = call("tables", json!({ "store": s })).unwrap();
    assert_eq!(seen["version"], state["version"]);
    let set = |row: u64| call("patch", json!({ "store": s, "region": "Liste", "patch": { "set": [{ "row": row, "column": "zahl", "value": 30 }] }, "by": "Anna", "seen": seen["version"] }));
    assert_eq!(set(1).unwrap()["rows"], 2);
    let steps = call("tables", json!({ "store": s })).unwrap()["steps"].clone();
    assert_eq!(steps.as_array().unwrap().iter().map(|s| s["by"].as_str().unwrap()).collect::<Vec<_>>(), ["Anna", "Ben", "Anna"]);
    // Undone and done again, a change is whose it was.
    call("undo", json!({ "store": s, "by": "Ben" })).unwrap();
    assert_eq!(call("state", json!({ "store": s })).unwrap()["by"], "Ben");
    call("redo", json!({ "store": s, "by": "Ben" })).unwrap();
    assert_eq!(call("state", json!({ "store": s })).unwrap()["by"], "Ben");

    // Four at once, ten rows each: every row arrives (a change reads the table, changes
    // it and writes it; one at a time).
    std::thread::scope(|scope| {
        for who in 0..4 {
            let dir = &dir;
            scope.spawn(move || {
                for k in 0..10 {
                    let args = json!({ "store": s, "region": "Liste", "patch": { "insert": { "rows": [{ "wer": format!("t{who}"), "zahl": k }] } }, "then": "nothing" });
                    xl_mcp::app_call(dir, "patch", &args.to_string()).unwrap();
                }
            });
        }
    });
    assert_eq!(call("rows", json!({ "store": s, "region": "Liste", "limit": 100 })).unwrap()["rows"].as_array().unwrap().len(), 42);
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn the_data_of_a_new_file_built_alike_comes_into_what_the_store_has_become() {
    let app = App::start("refresh");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let store = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = store.as_str();
    app.call("run", json!({ "store": s }));
    // What was done here since: another factor, another formula.
    app.call("patch", json!({ "store": s, "region": "Rates", "patch": { "set": [{ "name": "Factor", "value": 2 }] }, "then": "run" }));
    app.call("set_logic", json!({ "store": s, "region": "Orders", "name": "amount", "logic": "=[@qty]*[@price]*Factor+1" }));
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(5), json!(9), json!(13)]);

    // Next month's file: built alike, four orders, the factor as it ever was.
    let mut next = Workbook::default();
    sheet(&mut next, "Report", &["Orders", "item | qty | price | amount", "k | 5 | 1 | =B3*C3*Rates!$B$1", "l | 6 | 1 | =B4*C4*Rates!$B$1", "m | 7 | 1 | =B5*C5*Rates!$B$1", "n | 8 | 1 | =B6*C6*Rates!$B$1", "Total | - | - | =SUM(D3:D6)"]);
    sheet(&mut next, "Rates", &["Factor | 1", "Gross | =Report!D7*2", "Stamp | =NOW()"]);
    std::fs::write(app.dir.join("report-02.xlsx"), xl_cells::write_bytes(&next).unwrap()).unwrap();

    // What it would do is seen first; the store stays as it is.
    let seen = app.call("refresh_preview", json!({ "store": s, "file": "report-02.xlsx" }));
    assert_eq!(seen["tables"], json!([{ "name": "Orders", "found": true, "before": 3, "after": 4, "new": 4, "changed": 0, "same": 0, "here": 3, "more": [], "lost": [] }]));
    assert_eq!(app.column(s, "Orders", "item"), vec![json!("a"), json!("b"), json!("c")]);
    // Then it is done: the rows are the file's, factor and formula are the store's.
    let done = app.call("refresh", json!({ "store": s, "file": "report-02.xlsx" }));
    assert_eq!(done["tables"][0]["after"], 4);
    assert_eq!(app.column(s, "Orders", "item"), vec![json!("k"), json!("l"), json!("m"), json!("n")]);
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(11), json!(13), json!(15), json!(17)]);
    assert_eq!(app.value(s, "Rates", "Factor"), json!(2));
    assert_eq!(app.value(s, "Orders totals", "Total"), json!(56));
    assert_eq!(app.call("tables", json!({ "store": s }))["undo"][0], "data from report-02.xlsx");
    // The workbook that goes back to Excel has the new rows in the old build.
    let file = app.call("export", json!({ "store": s }))["file"].as_str().unwrap().to_string();
    let wb = xl_compat::read_any(std::fs::read(app.dir.join(file)).unwrap()).unwrap();
    assert_eq!((cell(&wb, "Report", "A6"), cell(&wb, "Report", "D6"), cell(&wb, "Report", "D7")), ("n".to_string(), "17 =B6*C6*'Rates'!$B$1+1".to_string(), "56 =SUM(D3:D6)".to_string()));
    app.call("undo", json!({ "store": s }));
    assert_eq!(app.column(s, "Orders", "item"), vec![json!("a"), json!("b"), json!("c")]);

    // Data that went on without its workbook takes a CSV file with its columns; a file
    // that lacks one is refused, with the column named, and nothing changes.
    app.call("detach", json!({ "store": s }));
    std::fs::write(app.dir.join("march.csv"), "item;qty;price;note\nx;2;3;new\ny;4;5;\n").unwrap();
    let done = app.call("refresh", json!({ "store": s, "file": "march.csv" }));
    assert_eq!(done["tables"], json!([{ "name": "Orders", "found": true, "before": 3, "after": 2, "new": 2, "changed": 0, "same": 0, "here": 3, "more": ["note"], "lost": [] }]));
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(13), json!(41)]);
    std::fs::write(app.dir.join("short.csv"), "item;qty\nx;2\n").unwrap();
    let (status, why) = app.ask("refresh", json!({ "store": s, "file": "short.csv" }));
    assert_eq!((status, why["error"].as_str().unwrap()), (400, "not_alike(short.csv|\"Orders\": the file has no column \"price\"): short.csv is not built like this data (\"Orders\": the file has no column \"price\")"));
    assert_eq!(app.column(s, "Orders", "item"), vec![json!("x"), json!("y")]);
}

#[test]
fn what_looks_something_up_calculates_from_the_data_as_long_as_it_agrees_with_the_workbook() {
    let app = App::start("lookup");
    let mut wb = Workbook::default();
    sheet(
        &mut wb,
        "Sales",
        &[
            "product | region | units | list | amount",
            "basic | north | 2 | =VLOOKUP(A2,Prices!$A$2:$B$3,2,FALSE) | =C2*D2",
            "pro | south | 3 | =VLOOKUP(A3,Prices!$A$2:$B$3,2,FALSE) | =C3*D3",
            "basic | north | 5 | =VLOOKUP(A4,Prices!$A$2:$B$3,2,FALSE) | =C4*D4",
        ],
    );
    sheet(&mut wb, "Prices", &["product | list", "basic | 10", "pro | 40"]);
    sheet(&mut wb, "Model", &["North | =SUMIF(Sales!B2:B4,\"north\",Sales!E2:E4)", "Best | =INDEX(Sales!A2:A4,MATCH(MAX(Sales!E2:E4),Sales!E2:E4,0))", "Stamp | =NOW()"]);
    std::fs::write(app.dir.join("sales.xlsx"), xl_cells::write_bytes(&wb).unwrap()).unwrap();
    let store = app.call("open", json!({ "file": "sales.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = store.as_str();
    let states = |app: &App| -> Vec<(String, String)> {
        let t = app.call("tables", json!({ "store": s }));
        let all = t["tables"].as_array().unwrap().iter().flat_map(|t| t["columns"].as_array().unwrap().clone());
        all.filter(|c| c["logic"].is_string()).map(|c| (c["name"].as_str().unwrap().to_string(), c["state"].as_str().unwrap().to_string())).collect()
    };
    // The file was never calculated: there is nothing yet to agree with.
    assert!(states(&app).iter().any(|(n, state)| n == "list" && state == "kept"), "{:?}", states(&app));
    app.call("run", json!({ "store": s }));
    // Once the workbook has calculated, all but the moment of now is worked out from the data.
    let calculated = |n: &str| (n.to_string(), "calculated".to_string());
    assert_eq!(states(&app), vec![calculated("list"), calculated("amount"), calculated("North"), calculated("Best"), ("Stamp".to_string(), "kept".to_string())]);
    assert_eq!((app.value(s, "Model", "North"), app.value(s, "Model", "Best")), (json!(70), json!("pro")));

    // A change of the data, and of the table looked up in: everything follows at once …
    let patch = json!({ "set": [{ "row": 0, "column": "product", "value": "pro" }, { "row": 1, "column": "region", "value": "north" }], "insert": { "rows": [{ "product": "basic", "region": "north", "units": 100 }] } });
    let done = app.call("patch", json!({ "store": s, "region": "Sales", "patch": patch }));
    assert_eq!(done["then"]["recalculate"]["kept"].as_array().unwrap().len(), 1, "{done}");
    app.call("patch", json!({ "store": s, "region": "Prices", "patch": { "set": [{ "row": 1, "column": "list", "value": 50 }] } }));
    let now = |app: &App| (app.column(s, "Sales", "list"), app.column(s, "Sales", "amount"), app.value(s, "Model", "North"), app.value(s, "Model", "Best"));
    let quick = now(&app);
    assert_eq!(quick, (vec![json!(50), json!(50), json!(10), json!(10)], vec![json!(100), json!(150), json!(50), json!(1000)], json!(1300), json!("basic")));
    // … and is what the workbook itself works out.
    app.call("run", json!({ "store": s }));
    assert_eq!(now(&app), quick);
    assert_eq!(states(&app).iter().filter(|(_, state)| state == "kept").count(), 1);
    // A key that Excel reads as a pattern is not what the plan holds for: that row keeps its
    // value, the others are calculated, and why is said (the workbook's own calculation
    // says the same).
    let done = app.call("patch", json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 0, "column": "product", "value": "b*" }] } }));
    let partly = done["then"]["recalculate"]["partly"].as_array().unwrap();
    assert!(partly.iter().any(|k| k["name"] == "list" && k["rows"] == 1 && k["why"].as_str().unwrap().starts_with("wildcard in a lookup key (row 1")), "{done}");
    let ran = app.call("run", json!({ "store": s }));
    assert!(ran["run"]["uncomputed"].as_array().unwrap().iter().any(|u| u["cell"] == "Sales!D2" && u["why"].as_str().unwrap().contains("wildcard")), "{ran}");
}


/// The Python of the repository's environment, with xlcells (`uv sync`), if it is there.
fn python() -> Option<std::path::PathBuf> {
    let p = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../.venv/bin/python");
    p.exists().then_some(p)
}

#[test]
fn every_change_goes_through_one_door_whoever_makes_it() {
    let one = App::start("door");
    std::fs::write(one.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = one.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    one.call("run", json!({ "store": s }));

    // Two server programs on one folder: a change of the one is seen by the other, and a
    // change on an old state is refused there.
    let two = App::at(one.dir.clone(), &[("XL_LOCK_WAIT", "1")]);
    let seen = two.call("tables", json!({ "store": s }))["version"].clone();
    one.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 7 }] }, "by": "Anna" }));
    let (status, why) = two.ask("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 8 }] }, "by": "Ben", "seen": seen }));
    assert_eq!((status, why["error"].as_str().unwrap()), (400, "changed_meanwhile(Anna|rows of Orders): changed meanwhile by Anna: rows of Orders"));
    assert_eq!(two.column(s, "Orders", "qty"), vec![json!(7), json!(2), json!(3)]);

    // Every call that changes the store, refused alike on an old state (before it reads
    // its arguments).
    let old = two.call("tables", json!({ "store": s }))["version"].as_u64().unwrap() - 1;
    let changing = ["patch", "recalculate", "run", "set_logic", "rename", "add_sheet", "new_table", "add_column", "move_column", "rename_table", "derive", "set_type", "rename_column", "drop_column", "drop_table", "detach", "refresh", "undo", "redo", "set_cells", "replace", "save_view"];
    for op in changing {
        let (status, why) = two.ask(op, json!({ "store": s, "seen": old }));
        assert!(status == 400 && why["error"].as_str().unwrap().starts_with("changed_meanwhile("), "{op}: {why}");
    }

    // Another program holds the store (as the Python package and the server do: a lock
    // of the operating system on .undo/.lock, its name in .undo/.holder): a change waits,
    // and says who holds it.
    let lock = std::fs::OpenOptions::new().read(true).write(true).open(one.dir.join(s).join(".undo/.lock")).unwrap();
    lock.lock().unwrap();
    std::fs::write(one.dir.join(s).join(".undo/.holder"), "Tester\t0").unwrap();
    let (status, why) = two.ask("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 9 }] } }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("held by Tester for "), "{why}");
    lock.unlock().unwrap();
    drop(lock);

    // A change that fails leaves nothing behind: no step, nothing to redo, the version.
    let before = two.call("tables", json!({ "store": s }));
    let (status, _) = two.ask("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "nope", "value": 1 }] } }));
    assert_eq!(status, 400);
    let after = two.call("tables", json!({ "store": s }));
    assert_eq!((&after["version"], &after["undo"], &after["redo"]), (&before["version"], &before["undo"], &before["redo"]));

    // Opening the file again is a change of its own: the history stays, and it can be
    // taken back.
    let n = after["undo"].as_array().unwrap().len();
    two.call("open", json!({ "file": "report.xlsx", "by": "Ben" }));
    let again = two.call("tables", json!({ "store": s }));
    assert_eq!(again["undo"][0], "open report.xlsx");
    assert_eq!(again["undo"].as_array().unwrap().len(), n + 1);
    assert_eq!(again["steps"][0]["by"], "Ben");
    assert_eq!(two.column(s, "Orders", "qty"), vec![json!(1), json!(2), json!(3)]);
    two.call("undo", json!({ "store": s }));
    assert_eq!(two.column(s, "Orders", "qty"), vec![json!(7), json!(2), json!(3)]);

    // The Python package on the same folder goes through the same door: its change is
    // signed, waits for the lock, and is refused on an old state.
    let Some(py) = python() else { return };
    let script = r#"
import sys, xlcells.openpyxl as xo
a = xo.open_store(sys.argv[1]); b = xo.open_store(sys.argv[1])
a.patch("Orders", set=[{"row": 1, "column": "qty", "value": 20}])
try:
    b.patch("Orders", set=[{"row": 1, "column": "qty", "value": 21}])
    print("not refused")
except Exception as e:
    print("refused:", e)
b.reload().patch("Orders", set=[{"row": 2, "column": "qty", "value": 30}])
print("done")
"#;
    for engine in ["", "wasm"] {
        let out = Command::new(&py).args(["-c", script, one.dir.join(s).to_str().unwrap()]).env("XLCELLS_ENGINE", engine).output().unwrap();
        let said = String::from_utf8_lossy(&out.stdout);
        assert!(said.contains("refused: changed_meanwhile(") && said.contains("done"), "{engine}: {said} {}", String::from_utf8_lossy(&out.stderr));
        let t = two.call("tables", json!({ "store": s }));
        assert!(t["steps"][0]["by"].as_str().unwrap().ends_with("(Python)"), "{engine}: {}", t["steps"]);
        assert_eq!(two.column(s, "Orders", "qty"), vec![json!(7), json!(20), json!(30)]);
        two.call("undo", json!({ "store": s, "steps": 2 }));
    }
}

#[test]
fn a_reading_changes_nothing_and_a_folder_that_cannot_be_written_is_read() {
    let app = App::start("reading");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    app.call("run", json!({ "store": s }));
    let listing = |dir: &std::path::Path| -> Vec<(String, u64)> {
        let mut out = Vec::new();
        for e in walk(dir) {
            let m = std::fs::metadata(&e).unwrap();
            out.push((e.strip_prefix(dir).unwrap().to_string_lossy().into_owned(), m.len()));
        }
        out.sort();
        out
    };
    let store = app.dir.join(s);
    let before = listing(&store);
    for (op, args) in [
        ("tables", json!({ "store": s })),
        ("rows", json!({ "store": s, "region": "Orders" })),
        ("profile", json!({ "store": s, "region": "Orders", "column": "qty" })),
        ("state", json!({ "store": s })),
        ("step", json!({ "store": s })),
        ("sheets", json!({ "store": s })),
        ("cells", json!({ "store": s, "sheet": "Report" })),
    ] {
        app.call(op, args);
    }
    assert_eq!(listing(&store), before, "a reading changed the store");
    // A folder that cannot be written: read without a lock; a change is refused.
    #[cfg(unix)]
    read_only(&app, s, &store);
}

#[cfg(unix)]
fn read_only(app: &App, s: &str, store: &std::path::Path) {
    let lock = store.join(".undo/.lock");
    let _ = std::fs::remove_file(&lock);
    set_writable(&store, false);
    let rows = app.ask("rows", json!({ "store": s, "region": "Orders" }));
    let changed = app.ask("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 5 }] } }));
    set_writable(&store, true);
    assert_eq!(rows.0, 200, "{}", rows.1);
    assert_eq!(changed.0, 400, "{}", changed.1);
}

fn walk(dir: &std::path::Path) -> Vec<std::path::PathBuf> {
    let mut out = Vec::new();
    for e in std::fs::read_dir(dir).unwrap().flatten() {
        let p = e.path();
        if p.is_dir() {
            out.extend(walk(&p));
        } else {
            out.push(p);
        }
    }
    out
}

/// Every folder of a store writable or not (its files stay as they are).
#[cfg(unix)]
fn set_writable(dir: &std::path::Path, yes: bool) {
    use std::os::unix::fs::PermissionsExt;
    let mut dirs = vec![dir.to_path_buf()];
    dirs.extend(walk(dir).iter().filter_map(|p| p.parent().map(|p| p.to_path_buf())));
    dirs.sort();
    dirs.dedup();
    for d in dirs {
        let _ = std::fs::set_permissions(&d, std::fs::Permissions::from_mode(if yes { 0o755 } else { 0o555 }));
    }
}

#[test]
fn what_another_program_writes_into_the_files_in_place_does_not_go_unnoticed() {
    // A program that writes a file of the data in place (not beside it, then in its
    // place): where the file system keeps copies of its own (clones), undo brings back
    // what was there; where it keeps only links, undo says it cannot.
    for clone in [true, false] {
        let env: &[(&str, &str)] = if clone { &[] } else { &[("XL_NO_CLONE", "1")] };
        let dir = std::env::temp_dir().join(format!("xl-app-inplace-{clone}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let app = App::at(dir.clone(), env);
        app.call("new_table", json!({ "store": "D", "name": "T", "text": "a\tb\n1\t2\n3\t4\n" }));
        app.call("new_table", json!({ "store": "D", "name": "U", "text": "c\n5\n6\n" }));
        // A change of T: the file of U is kept with it as it is (shared, or a clone).
        app.call("patch", json!({ "store": "D", "region": "T", "patch": { "set": [{ "row": 0, "column": "a", "value": 10 }] } }));
        let file = walk(&dir.join("D")).into_iter().find(|p| p.file_name().is_some_and(|n| n == "U.parquet") && !p.to_string_lossy().contains(".undo")).unwrap();
        // In place: the same file, opened for writing.
        let bytes = std::fs::read(&file).unwrap();
        let mut f = std::fs::OpenOptions::new().write(true).open(&file).unwrap();
        use std::io::Write;
        f.write_all(&bytes).unwrap();
        f.write_all(b"  ").unwrap();
        drop(f);
        let (status, answer) = app.ask("undo", json!({ "store": "D" }));
        // (Clones are made by the program itself on macOS; the WebAssembly module links.)
        match clone && cfg!(target_os = "macos") && std::env::var_os("XL_MCP").is_none() {
            true => assert_eq!((status, app.column("D", "T", "a"), app.column("D", "U", "c")), (200, vec![json!(1), json!(3)], vec![json!(5), json!(6)]), "{answer}"),
            false => assert!(status == 400 && answer["error"].as_str().unwrap().contains("another program wrote into the files"), "{answer}"),
        }
        drop(app);
        let _ = std::fs::remove_dir_all(&dir);
    }
}

#[test]
fn a_folder_of_data_is_checked_against_its_format() {
    let app = App::start("format");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": &s }));
    app.call("new_table", json!({ "store": "Alone", "name": "T", "text": "a\tb\n1\t2\n" }));
    app.call("set_logic", json!({ "store": "Alone", "region": "T", "name": "c", "logic": "a+b" }));
    // (The program itself: a server on the WebAssembly module has no such command.)
    let check = |dir: &std::path::Path| {
        let out = Command::new(env!("CARGO_BIN_EXE_xl-mcp")).args(["check", dir.to_str().unwrap()]).output().unwrap();
        (out.status.success(), String::from_utf8_lossy(&out.stdout).into_owned())
    };
    let (ok, said) = check(&app.dir.join(&s));
    assert!(ok && said.ends_with("format 1: yes\n"), "{said}");
    assert!(said.contains("Orders: table, 4 columns, 3 rows; 1 calculated, 1 of them without the workbook"), "{said}");
    assert!(said.contains("Rates: cells, 3 values"), "{said}");
    let (ok, said) = check(&app.dir.join("Alone"));
    assert!(ok && said.contains("T: table, 3 columns, 1 rows; 1 calculated, 1 of them without the workbook"), "{said}");
    // A Parquet file another program put there, without a note: no table yet.
    use xl_engine::store::Backend;
    let b = xl_polars::Polars::default();
    let df = b.read_parquet(&app.dir.join("Alone/T.parquet")).unwrap();
    b.write_parquet(&app.dir.join("Alone/plain.parquet"), &df, None).unwrap();
    let (ok, said) = check(&app.dir.join("Alone"));
    assert!(!ok && said.contains("plain: NO NOTE") && said.ends_with("format 1: no\n"), "{said}");
}

/// Copies a folder (a store kept as a test file) to work on.
fn copied(from: &std::path::Path, to: &std::path::Path) {
    std::fs::create_dir_all(to).unwrap();
    for e in std::fs::read_dir(from).unwrap().flatten() {
        let p = e.path();
        if p.is_dir() {
            copied(&p, &to.join(e.file_name()));
        } else {
            std::fs::copy(&p, to.join(e.file_name())).unwrap();
        }
    }
}

#[test]
fn stores_written_by_an_earlier_version_are_read_and_worked_on() {
    // tests/stores-1067b71: written by the program as it was at commit 1067b71 (a store of
    // tests/m365/formats.xlsx, run, a value changed; and data alone with a formula).
    // (Its tables use table references, which the workbook's calculation does not do yet.)
    let app = App::start("old");
    copied(&std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/stores-1067b71"), &app.dir);
    let s = "formats.xlsx.store";
    let t = app.call("tables", json!({ "store": s }));
    let names: Vec<&str> = t["tables"].as_array().unwrap().iter().map(|x| x["name"].as_str().unwrap()).collect();
    assert!(names.contains(&"Prices") && names.contains(&"Parameters"), "{names:?}");
    assert_eq!(t["undo"][0], "rows of Prices", "its history is read");
    // Worked on: a value, the workbook's calculation, undo (back to what it wrote).
    let net = |app: &App| app.column(s, "Prices", "net");
    let was = net(&app);
    assert_eq!(was[1], json!(500.0));
    app.call("patch", json!({ "store": s, "region": "Prices", "patch": { "set": [{ "row": 0, "column": "net", "value": 100 }] } }));
    app.call("run", json!({ "store": s }));
    assert_eq!(net(&app)[0], json!(100.0));
    app.call("undo", json!({ "store": s, "steps": 2 }));
    assert_eq!(net(&app), was);
    let alone = app.call("tables", json!({ "store": "Alone" }));
    assert_eq!(alone["tables"][0]["columns"][2]["state"], "calculated");
    app.call("patch", json!({ "store": "Alone", "region": "T", "patch": { "set": [{ "row": 0, "column": "a", "value": 10 }] } }));
    assert_eq!(app.column("Alone", "T", "c"), vec![json!(12), json!(7)]);
    // And they are of the format other programs read.
    for dir in [s, "Alone"] {
        let out = Command::new(env!("CARGO_BIN_EXE_xl-mcp")).args(["check", app.dir.join(dir).to_str().unwrap()]).output().unwrap();
        assert!(out.status.success(), "{}", String::from_utf8_lossy(&out.stdout));
    }
}

#[test]
fn a_plan_takes_the_place_of_the_workbooks_values_only_where_it_gives_them() {
    let app = App::start("honest");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();

    // The file was never calculated: its formula cells hold nothing. Letting the workbook
    // go now would put the plans' numbers where the workbook has none: it does not, and
    // says why.
    let preview = app.call("detach_preview", json!({ "store": s }));
    let kept = preview["kept"].as_array().unwrap_or_else(|| panic!("{preview}"));
    let amount = kept.iter().find(|k| k["name"] == "amount").unwrap_or_else(|| panic!("{preview}"));
    assert!(amount["why"].as_str().unwrap().starts_with("its translation gives other values than the workbook (row 1: 2,"), "{amount}");

    // Calculated, changed, calculated from the notes (the workbook is behind now), and
    // let go: the workbook is calculated first, and what was right stays calculated.
    app.call("run", json!({ "store": s }));
    let files = |app: &App| -> Vec<(String, std::time::SystemTime)> {
        let mut v: Vec<_> = walk(&app.dir.join(s)).into_iter().filter(|p| !p.to_string_lossy().contains(".undo")).map(|p| (p.to_string_lossy().into_owned(), std::fs::metadata(&p).unwrap().modified().unwrap())).collect();
        v.sort();
        v
    };
    // A run without a change writes nothing anew (the states kept share their files).
    let before = files(&app);
    for _ in 0..5 {
        app.call("run", json!({ "store": s }));
    }
    assert_eq!(files(&app), before, "runs without a change wrote files anew");

    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 10 }] } }));
    assert_eq!(app.call("tables", json!({ "store": s }))["pending"], true);
    app.call("detach", json!({ "store": s }));
    let t = app.call("tables", json!({ "store": s }));
    let amount = t["tables"].as_array().unwrap().iter().find(|x| x["name"] == "Orders").unwrap()["columns"].as_array().unwrap().iter().find(|c| c["name"] == "amount").unwrap().clone();
    assert_eq!(amount["state"], "calculated", "{amount}");
    assert_eq!(app.column(s, "Orders", "amount"), vec![json!(20), json!(4), json!(6)]);

    // Data alone: a formula that reads a cell by its address gets no plan.
    app.call("new_table", json!({ "store": "Alone", "name": "T", "text": "a\tb\n1\t2\n" }));
    let (status, why) = app.ask("set_logic", json!({ "store": "Alone", "region": "T", "name": "c", "logic": "C7*2" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("reads cells by address (C7)"), "{why}");
}

#[test]
fn on_arrival_the_store_says_whether_it_calculates_as_excel_and_what_stays_in_the_workbook() {
    let app = App::start("arrival");
    let m365 = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/m365");
    // A workbook as Excel saved it, with one stored value made wrong.
    let mut wb = xl_cells::read_bytes(std::fs::read(m365.join("cross_sheet.xlsx")).unwrap()).unwrap();
    let c = &mut wb.cells;
    let calc = (0..c.len()).find(|&i| c.formula[i].as_deref() == Some("Input!B1*Input!B2")).expect("the net");
    c.num[calc] += 1.0;
    std::fs::write(app.dir.join("off.xlsx"), xl_cells::write_bytes(&wb).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "off.xlsx" }))["store"].as_str().unwrap().to_string();
    assert!(app.call("tables", json!({ "store": &s }))["arrival"].is_null(), "not yet: the first run compares");
    app.call("run", json!({ "store": &s }));
    let a = app.call("tables", json!({ "store": &s }))["arrival"].clone();
    assert_eq!((a["different"].as_u64(), a["first_different"][0]["cell"].as_str()), (Some(1), Some("Calc!B1")), "{a}");
    assert_eq!((a["first_different"][0]["excel"].as_f64(), a["first_different"][0]["here"].as_f64()), (Some(101.0), Some(100.0)));
    assert!(a["same"].as_u64().unwrap() >= 4, "{a}");

    // A workbook with a chart, a pivot table and macros in its file: said, and kept on the way back.
    let mut bytes = std::fs::read(m365.join("chart.xlsx")).unwrap();
    {
        use std::io::Write;
        let mut zip = zip::ZipWriter::new_append(std::io::Cursor::new(&mut bytes)).unwrap();
        for part in ["xl/pivotTables/pivotTable1.xml", "xl/vbaProject.bin"] {
            zip.start_file(part, zip::write::SimpleFileOptions::default()).unwrap();
            zip.write_all(b"<x/>").unwrap();
        }
        zip.finish().unwrap();
    }
    std::fs::write(app.dir.join("rich.xlsx"), &bytes).unwrap();
    let s = app.call("open", json!({ "file": "rich.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": &s }));
    let a = app.call("tables", json!({ "store": &s }))["arrival"].clone();
    assert_eq!((a["charts"].as_u64(), a["pivots"].as_u64(), a["macros"].as_bool()), (Some(1), Some(1), Some(true)), "{a}");
    assert!(a["functions"].is_array());

    // Saved as an Excel file under a name of its own: the file it was opened from stays as it was.
    let before = std::fs::read(app.dir.join("rich.xlsx")).unwrap();
    app.call("patch", json!({ "store": &s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 9 }] }, "then": "run" }));
    let out = app.call("export", json!({ "store": &s, "path": "rich (bearbeitet).xlsx" }));
    assert_eq!(out["file"], "rich (bearbeitet).xlsx");
    assert_eq!(std::fs::read(app.dir.join("rich.xlsx")).unwrap(), before, "the original is untouched");
    let written = xl_cells::read_bytes(std::fs::read(app.dir.join("rich (bearbeitet).xlsx")).unwrap()).unwrap();
    assert!(!written.sheets[0].drawings.is_empty(), "the chart came back");

    // The first start: a workbook to try.
    assert_eq!(app.call("sample", json!({}))["file"], "Beispiel.xlsx");
    assert!(app.dir.join("Beispiel.xlsx").exists());
}

#[test]
fn todays_excel_functions_calculate_as_excel_and_without_the_workbook() {
    let app = App::start("modern");
    let m365 = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/m365");
    for file in ["ifs_switch.xlsx", "ifna_vlookup.xlsx", "let.xlsx", "xlookup.xlsx", "xmatch_index.xlsx"] {
        std::fs::copy(m365.join(file), app.dir.join(file)).unwrap();
        let s = app.call("open", json!({ "file": file }))["store"].as_str().unwrap().to_string();
        app.call("run", json!({ "store": &s }));
        let t = app.call("tables", json!({ "store": &s }));
        assert_eq!(t["arrival"]["different"], 0, "{file}: {}", t["arrival"]);
        let columns: Vec<J> = t["tables"].as_array().unwrap().iter().flat_map(|t| t["columns"].as_array().cloned().unwrap_or_default()).filter(|c| c["logic"].is_string()).collect();
        // Each is translated: what keeps a column with the workbook is not the function
        // (an exact lookup of text keeps it for what Excel reads as a pattern).
        assert!(columns.len() >= 2, "{file}: {t}");
        for c in columns.iter().filter(|c| c["state"] == "kept") {
            assert!(c["why"].as_str().unwrap().contains("wildcard in a lookup key"), "{file}: {c}");
        }
        assert!(t["arrival"]["functions"].as_array().unwrap().is_empty(), "{file}: {}", t["arrival"]);
    }
}

#[test]
fn a_pivot_table_of_a_table_opens_as_an_analysis_with_the_same_sums() {
    let app = App::start("pivot");
    let m365 = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/m365");
    // tests/m365/pivot.xlsx (tools/make_pivot.py): the table »Umsatz« and a pivot table over it.
    std::fs::copy(m365.join("pivot.xlsx"), app.dir.join("pivot.xlsx")).unwrap();
    let s = app.call("open", json!({ "file": "pivot.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": &s }));
    let a = app.call("tables", json!({ "store": &s }))["arrival"].clone();
    let p = a["pivot_tables"][0].clone();
    assert_eq!((p["name"].as_str(), p["sheet"].as_str(), p["table"].as_str()), (Some("Umsatz je Region"), Some("Pivot"), Some("Umsatz")), "{a}");
    assert!(p["why"].is_null(), "{p}");
    // Opened as an analysis: the sums the pivot table shows.
    assert_eq!(p["as"], "Umsatz_je_Region");
    app.call("derive", json!({ "store": &s, "name": p["as"], "spec": p["spec"] }));
    assert_eq!(app.column(&s, "Umsatz_je_Region", "region"), vec![json!("Nord"), json!("Ost"), json!("Süd")]);
    assert_eq!(app.column(&s, "Umsatz_je_Region", "Summe von amount"), vec![json!(15), json!(7), json!(23)]);
    assert_eq!(app.column(&s, "Umsatz_je_Region", "Anzahl von qty"), vec![json!(2), json!(1), json!(2)]);
    // What the pivot sheet holds says the same.
    let wb = xl_cells::read_bytes(std::fs::read(m365.join("pivot.xlsx")).unwrap()).unwrap();
    let c = &wb.cells;
    let shown: Vec<f64> = (0..c.len()).filter(|&i| wb.sheets[c.sheet[i] as usize].name == "Pivot" && c.col[i] == 1 && (1..4).contains(&c.row[i])).map(|i| c.num[i]).collect();
    assert_eq!(shown, vec![15.0, 7.0, 23.0]);

    // One with a column field stays in the workbook and says why.
    let mut bytes = Vec::new();
    {
        use std::io::{Read, Write};
        let mut from = zip::ZipArchive::new(std::fs::File::open(m365.join("pivot.xlsx")).unwrap()).unwrap();
        let mut to = zip::ZipWriter::new(std::io::Cursor::new(&mut bytes));
        for i in 0..from.len() {
            let mut f = from.by_index(i).unwrap();
            let name = f.name().unwrap().to_string();
            let mut data = Vec::new();
            f.read_to_end(&mut data).unwrap();
            if name == "xl/pivotTables/pivotTable1.xml" {
                data = String::from_utf8(data).unwrap().replace("<dataFields", "<colFields count=\"1\"><field x=\"1\"/></colFields><dataFields").into_bytes();
            }
            to.start_file(name, zip::write::SimpleFileOptions::default()).unwrap();
            to.write_all(&data).unwrap();
        }
        to.finish().unwrap();
    }
    std::fs::write(app.dir.join("wide.xlsx"), &bytes).unwrap();
    let s = app.call("open", json!({ "file": "wide.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": &s }));
    let p = app.call("tables", json!({ "store": &s }))["arrival"]["pivot_tables"][0].clone();
    assert_eq!((p["why"].as_str(), p["columns"][0].as_str()), (Some("columns"), Some("product")), "{p}");
    assert!(p["spec"].is_null());
}

#[test]
fn the_folder_says_its_tables_to_other_programs() {
    let app = App::start("outside");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": &s }));
    let dir = app.dir.join(&s);
    let catalog: J = serde_json::from_str(&std::fs::read_to_string(dir.join("catalog.json")).unwrap()).unwrap();
    let orders = catalog["tables"].as_array().unwrap().iter().find(|t| t["name"] == "Orders").cloned().unwrap_or_else(|| panic!("{catalog}"));
    assert_eq!((orders["kind"].as_str(), orders["file"].as_str()), (Some("table"), Some("data/Orders.parquet")));
    assert!(orders["columns"].as_array().unwrap().iter().any(|c| c["name"] == "amount"), "{orders}");
    let sql = std::fs::read_to_string(dir.join("connect.sql")).unwrap();
    assert!(sql.contains("CREATE OR REPLACE VIEW \"Orders\" AS SELECT * FROM read_parquet('data/Orders.parquet');"), "{sql}");
    // Single values: one row, a column for each.
    if let Some(cells) = catalog["tables"].as_array().unwrap().iter().find(|t| t["kind"] == "cells") {
        assert!(sql.contains(&format!("VIEW \"{}\" AS SELECT max(", cells["name"].as_str().unwrap())), "{sql}");
    }
    // An analysis made: named at once.
    let spec = json!({ "source": "Orders", "group": ["item"], "values": [{ "name": "amount", "column": "amount", "how": "sum" }] });
    app.call("derive", json!({ "store": &s, "name": "ByItem", "spec": spec }));
    assert!(std::fs::read_to_string(dir.join("connect.sql")).unwrap().contains("VIEW \"ByItem\" AS SELECT * FROM read_parquet('data/ByItem.parquet');"));
}

#[test]
fn an_analysis_stands_beside_the_workbook_and_follows_it() {
    let app = App::start("beside");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    app.call("run", json!({ "store": s }));
    let table = |name: &str| app.call("tables", json!({ "store": s }))["tables"].as_array().unwrap().iter().find(|t| t["name"] == name).cloned();

    // An analysis of the orders: made without letting the workbook go.
    let spec = json!({ "source": "Orders", "group": ["item"], "values": [{ "name": "amount", "column": "amount", "how": "sum" }] });
    app.call("derive", json!({ "store": s, "name": "ByItem", "spec": spec }));
    assert!(app.dir.join(s).join("workbook.xlsx").exists(), "the workbook stays");
    assert_eq!(app.column(s, "ByItem", "amount"), vec![json!(2), json!(4), json!(6)]);
    // A value of the workbook's table changes, the workbook is calculated: it follows.
    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 5 }] }, "then": "run" }));
    assert_eq!(app.column(s, "ByItem", "amount"), vec![json!(10), json!(4), json!(6)]);
    app.call("undo", json!({ "store": s }));
    assert_eq!(app.column(s, "ByItem", "amount"), vec![json!(2), json!(4), json!(6)]);

    // It is changed as data alone is, without a question: a formula column of its own,
    // its place, a type; they stay when it is made anew.
    app.call("add_column", json!({ "store": s, "region": "ByItem", "name": "double", "logic": "amount*2" }));
    app.call("move_column", json!({ "store": s, "region": "ByItem", "name": "double", "at": 0 }));
    app.call("set_type", json!({ "store": s, "region": "ByItem", "name": "amount", "dtype": "Float64" }));
    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 1, "column": "qty", "value": 4 }] }, "then": "run" }));
    let t = table("ByItem").unwrap();
    assert_eq!(t["columns"].as_array().unwrap().iter().map(|c| c["name"].as_str().unwrap()).collect::<Vec<_>>(), ["double", "item", "amount"]);
    assert_eq!((app.column(s, "ByItem", "amount"), app.column(s, "ByItem", "double")), (vec![json!(2.0), json!(8.0), json!(6.0)], vec![json!(4), json!(16), json!(12)]));
    // The workbook's tables stay the workbook's.
    let (status, why) = app.ask("add_column", json!({ "store": s, "region": "Orders", "name": "x", "logic": "qty*2" }));
    assert!(status == 400 && why["error"].as_str().unwrap().starts_with("has_workbook("), "{why}");
    let (status, why) = app.ask("new_table", json!({ "store": s, "name": "Plan", "columns": [{ "name": "a" }] }));
    assert!(status == 400 && why["error"].as_str().unwrap().starts_with("has_workbook("), "{why}");
    // Single values are no rows to be made into a table.
    let (status, why) = app.ask("derive", json!({ "store": s, "name": "Of", "spec": { "source": "Rates" } }));
    assert!(status == 400 && why["error"].as_str().unwrap().starts_with("derive_cells(Rates)"), "{why}");

    // The folder is of its format still; the port of the workbook is made beside it.
    let out = Command::new(env!("CARGO_BIN_EXE_xl-mcp")).args(["check", app.dir.join(s).to_str().unwrap()]).output().unwrap();
    let said = String::from_utf8_lossy(&out.stdout).to_string();
    assert!(out.status.success() && said.ends_with("format 1: yes\n"), "{said}");
    app.call("export_port", json!({ "store": s }));
    assert_eq!(app.column(s, "ByItem", "amount"), vec![json!(2.0), json!(8.0), json!(6.0)]);

    // One name for one thing: a region is not named as an analysis; a region named anew
    // is still what the analysis is made from.
    let (status, why) = app.ask("rename", json!({ "store": s, "region": "Orders", "name": "ByItem" }));
    assert!(status == 400 && why["error"].as_str().unwrap().starts_with("table_exists(ByItem)"), "{why}");
    app.call("rename", json!({ "store": s, "region": "Orders", "name": "Sales" }));
    assert_eq!(table("ByItem").unwrap()["derived"]["source"], "Sales");
    // (The port is checked by its regions' places, whatever the store calls them.)
    app.call("export_port", json!({ "store": s, "replace": true }));
    app.call("patch", json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 2, "column": "qty", "value": 1 }] }, "then": "run" }));
    assert_eq!(app.column(s, "ByItem", "amount"), vec![json!(2.0), json!(8.0), json!(2.0)]);

    // What it is made from is gone (a column named anew in the workbook): it keeps its
    // rows and says why; the rest is calculated on.
    app.call("set_cells", json!({ "store": s, "sheet": "Report", "cells": [{ "cell": "A2", "value": "name" }] }));
    app.call("run", json!({ "store": s }));
    let t = table("ByItem").unwrap();
    assert!(t["failed"].as_str().is_some_and(|w| w.contains("item")), "{t}");
    assert_eq!(app.column(s, "ByItem", "amount"), vec![json!(2.0), json!(8.0), json!(2.0)]);
    assert_eq!(app.value(s, "Rates", "Gross"), json!(24));
    app.call("undo", json!({ "store": s }));
    app.call("undo", json!({ "store": s }));
    assert!(table("ByItem").unwrap()["failed"].is_null());

    // Letting the workbook go keeps it; taken back, the workbook is there again.
    app.call("detach", json!({ "store": s }));
    assert_eq!(table("ByItem").unwrap()["derived"]["source"], "Sales");
    assert_eq!(app.column(s, "ByItem", "double"), vec![json!(4), json!(16), json!(4)]);
    app.call("undo", json!({ "store": s }));
    assert!(app.dir.join(s).join("workbook.xlsx").exists());
    assert!(table("ByItem").is_some());
}

#[test]
fn the_data_goes_to_someone_who_has_only_excel() {
    let app = App::start("to-excel");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    app.call("run", json!({ "store": s }));
    let tables = |store: &str| app.call("tables", json!({ "store": store }))["tables"].as_array().unwrap().clone();

    // Beside the workbook: the workbook as it was, and an analysis as a file of its own.
    app.call("derive", json!({ "store": s, "name": "ByItem", "spec": { "source": "Orders", "group": ["item"], "values": [{ "name": "qty", "column": "qty", "how": "sum" }] } }));
    let done = app.call("export", json!({ "store": s }));
    assert_eq!((done["file"].as_str(), done["analyses"]["file"].as_str()), (Some("report.new.xlsx"), Some("report.new.Auswertungen.xlsx")));
    let analyses = xl_compat::read_any(std::fs::read(app.dir.join("report.new.Auswertungen.xlsx")).unwrap()).unwrap();
    assert_eq!((cell(&analyses, "ByItem", "A1"), cell(&analyses, "ByItem", "B4")), ("item".to_string(), "3".to_string()));

    // Data alone: its tables as a workbook, each a sheet with an Excel table, single values
    // as rows of name and value, formulas where Excel can have them.
    app.call("detach", json!({ "store": s }));
    app.call("set_logic", json!({ "store": s, "region": "Orders", "name": "amount", "logic": "qty*price*Factor+1" }));
    let done = app.call("export", json!({ "store": s }));
    let file = done["file"].as_str().unwrap();
    let wb = xl_compat::read_any(std::fs::read(app.dir.join(file)).unwrap()).unwrap();
    assert_eq!(wb.sheets.iter().map(|x| x.name.as_str()).collect::<Vec<_>>(), ["Orders", "Orders totals", "Rates", "ByItem"]);
    assert_eq!(cell(&wb, "Orders", "D2"), "3 =B2*C2*'Rates'!$B$1+1");
    assert_eq!(cell(&wb, "Rates", "A1"), "Factor");
    // (`Stamp` is empty: NOW() has no value in this file, and an empty value is no cell there.)
    assert_eq!(done["values"].as_array().unwrap().iter().map(|v| format!("{}[{}]", v["table"].as_str().unwrap(), v["column"].as_str().unwrap())).collect::<Vec<_>>(), ["Rates[Stamp]"]);
    // Read back, it is the same data with the same formulas.
    let back = app.call("open", json!({ "file": file }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": back }));
    let orders = tables(&back).into_iter().find(|t| t["name"] == "Orders").unwrap();
    assert_eq!(orders["columns"].as_array().unwrap().iter().map(|c| c["name"].as_str().unwrap()).collect::<Vec<_>>(), ["item", "qty", "price", "amount"]);
    assert_eq!(orders["columns"][3]["state"], "calculated");
    assert_eq!(app.column(&back, "Orders", "amount"), app.column(s, "Orders", "amount"));
    assert_eq!(app.value(&back, "Rates", "Factor"), json!(1));
    assert!(tables(&back).iter().any(|t| t["name"] == "ByItem"));

    // One table, the rows of a view; CSV as Excel in German opens it; the folder as Zip.
    let done = app.call("export", json!({ "store": s, "what": "xlsx", "region": "Orders", "view": { "filter": [{ "column": "qty", "op": ">", "value": 1 }] } }));
    let one = xl_compat::read_any(std::fs::read(app.dir.join(done["file"].as_str().unwrap())).unwrap()).unwrap();
    assert_eq!((one.sheets.len(), cell(&one, "Orders", "A2"), cell(&one, "Orders", "A4")), (1, "b".to_string(), String::new()));
    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "price", "value": 2.5 }] } }));
    let done = app.call("export", json!({ "store": s, "what": "csv_excel", "region": "Orders" }));
    let text = std::fs::read_to_string(app.dir.join(done["file"].as_str().unwrap())).unwrap();
    assert!(text.starts_with("\u{feff}item;qty;price;amount\r\na;1;2,5;3,5\r\n"), "{text}");
    let done = app.call("export", json!({ "store": s, "what": "zip" }));
    let zip = zip::ZipArchive::new(std::fs::File::open(app.dir.join(done["file"].as_str().unwrap())).unwrap()).unwrap();
    let names: Vec<String> = zip.file_names().map(|n| n.unwrap().to_string()).collect();
    assert!(names.iter().any(|n| n.ends_with("Orders.parquet")) && !names.iter().any(|n| n.starts_with(".undo")), "{names:?}");
}

#[test]
fn numbers_keep_the_format_of_the_workbook_on_every_way() {
    let app = App::start("formats");
    std::fs::copy(concat!(env!("CARGO_MANIFEST_DIR"), "/../../app/core/test/data/formats.xlsx"), app.dir.join("formats.xlsx")).unwrap();
    let s = app.call("open", json!({ "file": "formats.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    app.call("run", json!({ "store": s }));
    let format = |table: &str, name: &str| {
        let t = app.call("tables", json!({ "store": s }))["tables"].as_array().unwrap().iter().find(|t| t["name"] == table).cloned().unwrap();
        t["columns"].as_array().unwrap().iter().find(|c| c["name"] == name).map(|c| c["format"].clone()).unwrap_or(J::Null)
    };
    // Of a column the format of its cells; of single values each cell's.
    assert_eq!((format("Sales", "price"), format("Sales", "share"), format("Sales", "qty"), format("Sales", "item")), (json!("#,##0.00 \"€\""), json!("0.0%"), json!("#,##0"), J::Null));
    assert_eq!((format("Model", "Tax rate"), format("Model", "Fee"), format("Model", "Due")), (json!("0%"), json!("#,##0.00 \"€\""), json!("dd.mm.yyyy")));
    // A run, a new name, the data going on alone: the format stays.
    app.call("patch", json!({ "store": s, "region": "Sales", "patch": { "set": [{ "row": 0, "column": "price", "value": 20 }] }, "then": "run" }));
    app.call("rename", json!({ "store": s, "region": "Model", "name": "Inputs" }));
    app.call("detach", json!({ "store": s }));
    assert_eq!((format("Sales", "price"), format("Inputs", "Tax rate")), (json!("#,##0.00 \"€\""), json!("0%")));
    // Given here, and taken to Excel.
    app.call("set_format", json!({ "store": s, "region": "Sales", "name": "qty", "format": "0.00" }));
    app.call("set_logic", json!({ "store": s, "region": "Sales", "name": "total", "logic": "price*qty" }));
    assert_eq!((format("Sales", "qty"), format("Sales", "total")), (json!("0.00"), json!("#,##0.00 \"€\"")));
    let file = app.call("export", json!({ "store": s }))["file"].as_str().unwrap().to_string();
    let wb = xl_compat::read_any(std::fs::read(app.dir.join(file)).unwrap()).unwrap();
    let shown = |sheet: &str, at: &str| {
        let k = wb.sheets.iter().position(|x| x.name == sheet).unwrap() as u32;
        let r = xl_formula::parse_cell_ref(at).unwrap();
        let i = (0..wb.cells.len()).find(|&i| (wb.cells.sheet[i], wb.cells.row[i] + 1, wb.cells.col[i] + 1) == (k, r.row, r.col)).unwrap();
        wb.styles[wb.cells.style[i] as usize].num_format.clone()
    };
    assert_eq!((shown("Sales", "B2"), shown("Sales", "D2"), shown("Inputs", "B1")), ("#,##0.00 \"€\"".to_string(), "0.00".to_string(), "0%".to_string()));
}

#[test]
fn the_history_holds_who_did_what_versions_come_back_and_its_room_has_a_limit() {
    let dir = std::env::temp_dir().join(format!("xl-app-history-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let app = App::at(dir, &[("XL_UNDO_BYTES", "400000")]);
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    app.call("run", json!({ "store": s, "by": "Anna" }));
    let qty = |app: &App| app.column(s, "Orders", "qty")[0].clone();
    let set = |by: &str, v: i64| app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": v }] }, "by": by }));

    // A version under a name; 250 changes later it comes back, as a change undo takes back.
    set("Anna", 7);
    app.call("mark", json!({ "store": s, "name": "Monatsende", "by": "Anna" }));
    for v in 0..250 {
        set("Anna", 100 + v);
    }
    let t = app.call("tables", json!({ "store": s }));
    assert!(t["undo"].as_array().unwrap().len() <= 200);
    assert_eq!(t["versions"][0]["name"], "Monatsende");
    assert!(t["kept"].as_u64().unwrap() <= 400_000, "{}", t["kept"]);
    app.call("restore", json!({ "store": s, "name": "Monatsende", "by": "Ben" }));
    assert_eq!(qty(&app), json!(7));
    app.call("undo", json!({ "store": s, "by": "Ben" }));
    assert_eq!(qty(&app), json!(349));
    let (status, why) = app.ask("mark", json!({ "store": s, "name": "Monatsende" }));
    assert!(status == 400 && why["error"].as_str().unwrap().starts_with("version_exists(Monatsende)"), "{why}");

    // Ben takes back a change of Anna's: the journal says it was Ben; Anna's earlier
    // change stays hers.
    set("Anna", 1);
    app.call("undo", json!({ "store": s, "by": "Ben" }));
    let journal = app.call("journal", json!({ "store": s, "most": 4 }))["journal"].clone();
    assert_eq!((journal[0]["kind"].as_str(), journal[0]["by"].as_str(), journal[0]["what"].as_str()), (Some("undo"), Some("Ben"), Some("rows of Orders")));
    assert_eq!((journal[1]["kind"].as_str(), journal[1]["by"].as_str()), (Some("change"), Some("Anna")));
    assert_eq!((journal[2]["kind"].as_str(), journal[2]["by"].as_str()), (Some("undo"), Some("Ben")));
    assert_eq!((journal[3]["kind"].as_str(), journal[3]["by"].as_str(), journal[3]["what"].as_str()), (Some("restore"), Some("Ben"), Some("version Monatsende")));
    let state = app.call("state", json!({ "store": s }));
    assert_eq!((state["by"].as_str(), state["what"].as_str()), (Some("Ben"), Some("undo of rows of Orders")));
    assert_eq!(app.call("tables", json!({ "store": s }))["steps"][0]["by"], "Anna", "the step before stays Anna's");

    // 50 runs that change data stay under the limit of the room the history takes.
    for v in 0..50 {
        app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 1, "column": "price", "value": v }] }, "then": "run" }));
    }
    assert!(app.call("tables", json!({ "store": s }))["kept"].as_u64().unwrap() <= 400_000);
}

#[test]
fn many_read_while_some_write_nothing_is_lost_nothing_half_and_who_is_here_is_seen() {
    let dir = std::env::temp_dir().join(format!("xl-app-many-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let app = App::at(dir, &[("XL_HERE_SECONDS", "2")]);
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": s }));
    let call = |op: &str, args: J| -> J {
        let (status, body) = http(&app.addr, "POST", &format!("/api/local/{op}"), args.to_string().as_bytes());
        assert_eq!(status, 200, "{op}: {}", String::from_utf8_lossy(&body));
        serde_json::from_slice(&body).unwrap()
    };
    // Two write, eight read at the same time: every row read is whole (its amount is what
    // its quantity makes), and no change of either is lost.
    let done = std::sync::atomic::AtomicBool::new(false);
    std::thread::scope(|scope| {
        let writers: Vec<_> = [(0, 1), (1, 101)]
            .into_iter()
            .map(|(row, from)| {
                let (call, s) = (&call, &s);
                scope.spawn(move || {
                    for v in from..from + 15 {
                        call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": row, "column": "qty", "value": v }] } }));
                    }
                })
            })
            .collect();
        for _ in 0..8 {
            let (call, s, done) = (&call, &s, &done);
            scope.spawn(move || {
                let mut reads = 0;
                while !done.load(std::sync::atomic::Ordering::Relaxed) || reads == 0 {
                    for r in call("rows", json!({ "store": s, "region": "Orders" }))["rows"].as_array().unwrap() {
                        assert_eq!(r["amount"].as_f64(), Some(r["qty"].as_f64().unwrap() * r["price"].as_f64().unwrap()), "a row half changed: {r}");
                    }
                    reads += 1;
                }
            });
        }
        // (The readers stop also when a writer fails: its failure is told, not waited on.)
        let written: Vec<_> = writers.into_iter().map(|w| w.join()).collect();
        done.store(true, std::sync::atomic::Ordering::Relaxed);
        for w in written {
            if let Err(e) = w {
                std::panic::resume_unwind(e);
            }
        }
    });
    let qty: Vec<J> = app.column(&s, "Orders", "qty");
    assert_eq!((qty[0].clone(), qty[1].clone()), (json!(15), json!(115)));

    // Who is here: two names at the same store see each other; one alone sees itself; who
    // looks no more is gone after a while.
    let here = |by: &str| -> Vec<String> { call("state", json!({ "store": s, "by": by }))["here"].as_array().unwrap().iter().map(|h| h["name"].as_str().unwrap().to_string()).collect() };
    assert_eq!(here("Anna"), ["Anna"]);
    assert_eq!(here("Ben"), ["Ben", "Anna"]);
    std::thread::sleep(std::time::Duration::from_millis(2500));
    assert_eq!(here("Ben"), ["Ben"]);
}

#[test]
fn new_data_is_added_below_matched_by_a_key_checked_for_its_types_and_read_as_excel_writes_it() {
    let app = App::start("take-in");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    let s = s.as_str();
    app.call("run", json!({ "store": s }));
    let items = |app: &App| app.column(s, "Orders", "item");

    // Two orders more, added below: seen first (tried with the workbook, as far as its
    // run), then done; the total below the table follows.
    let mut next = Workbook::default();
    sheet(&mut next, "Report", &["Orders", "item | qty | price | amount", "k | 5 | 1 | =B3*C3", "l | 6 | 1 | =B4*C4", "Total | - | - | =SUM(D3:D4)"]);
    std::fs::write(app.dir.join("next.xlsx"), xl_cells::write_bytes(&next).unwrap()).unwrap();
    let seen = app.call("refresh_preview", json!({ "store": s, "file": "next.xlsx", "how": "append" }));
    assert_eq!((seen["tables"][0]["new"].as_u64(), seen["tables"][0]["after"].as_u64()), (Some(2), Some(5)));
    assert_eq!(items(&app).len(), 3, "a preview changes nothing");
    app.call("refresh", json!({ "store": s, "file": "next.xlsx", "how": "append" }));
    assert_eq!(items(&app), [json!("a"), json!("b"), json!("c"), json!("k"), json!("l")]);
    assert_eq!(app.value(s, "Orders totals", "Total"), json!(23));

    // A column that does not fit is named, and nothing is taken; one where some values
    // would be empty is said with how many.
    std::fs::write(app.dir.join("bad.csv"), "item;qty;price\nx;viele;1\ny;manche;2\n").unwrap();
    let (status, why) = app.ask("refresh", json!({ "store": s, "file": "bad.csv", "how": "append" }));
    assert!(status == 400 && why["error"].as_str().unwrap().contains("Orders[qty]: no value of the file is of type Int64"), "{why}");
    assert_eq!(items(&app).len(), 5);
    std::fs::write(app.dir.join("some.csv"), "item;qty;price\nx;7;1\ny;?;2\n").unwrap();
    let seen = app.call("refresh_preview", json!({ "store": s, "file": "some.csv", "how": "append" }));
    assert_eq!(seen["tables"][0]["lost"], json!([{ "column": "qty", "empty": 1 }]));

    // Matched by a key: a row found is replaced where it is, a new one added below, the
    // rest stays.
    std::fs::write(app.dir.join("update.csv"), "item;qty;price\nb;9;2\nz;1;1\n").unwrap();
    let done = app.call("refresh", json!({ "store": s, "file": "update.csv", "how": "upsert", "key": "item" }));
    assert_eq!((done["tables"][0]["changed"].as_u64(), done["tables"][0]["new"].as_u64(), done["tables"][0]["here"].as_u64()), (Some(1), Some(1), Some(4)));
    assert_eq!(items(&app), [json!("a"), json!("b"), json!("c"), json!("k"), json!("l"), json!("z")]);
    assert_eq!(app.column(s, "Orders", "qty")[1], json!(9));

    // As Excel writes CSV here: semicolons, a decimal comma, dates as 31.01.2026, points
    // between thousands, Windows-1252; there and back.
    app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "price", "value": 1234.5 }] }, "then": "run" }));
    let file = app.call("export", json!({ "store": s, "what": "csv_excel", "region": "Orders" }))["file"].as_str().unwrap().to_string();
    let before = app.rows(s, "Orders");
    app.call("refresh", json!({ "store": s, "file": file }));
    assert_eq!(app.rows(s, "Orders"), before);
    let mut latin = b"item;qty;price\nM".to_vec();
    latin.extend([0xFC]);
    latin.extend(b"ller;1.234;2,5\n");
    std::fs::write(app.dir.join("latin.csv"), latin).unwrap();
    app.call("refresh", json!({ "store": s, "file": "latin.csv" }));
    assert_eq!((items(&app), app.column(s, "Orders", "qty")), (vec![json!("Müller")], vec![json!(1234)]));

    // Single values come where asked for, each by its name; a folder of files built alike
    // is one file after the other.
    let mut inputs = Workbook::default();
    sheet(&mut inputs, "Rates", &["Factor | 3"]);
    std::fs::write(app.dir.join("inputs.xlsx"), xl_cells::write_bytes(&inputs).unwrap()).unwrap();
    std::fs::write(app.dir.join("only-orders.csv"), "item;qty;price\nq;1;1\n").unwrap();
    app.call("refresh", json!({ "store": s, "file": "inputs.xlsx", "values": true }));
    assert_eq!(app.value(s, "Rates", "Factor"), json!(3));
    std::fs::create_dir_all(app.dir.join("march")).unwrap();
    std::fs::write(app.dir.join("march/1.csv"), "item;qty;price\nm1;1;1\n").unwrap();
    std::fs::write(app.dir.join("march/2.csv"), "item;qty;price\nm2;2;1\n").unwrap();
    app.call("refresh", json!({ "store": s, "file": "march" }));
    assert_eq!(items(&app), [json!("m1"), json!("m2")]);
}

#[test]
fn a_newer_file_and_files_written_from_outside_are_said_and_taken_or_taken_back() {
    for linked in [false, true] {
        let dir = std::env::temp_dir().join(format!("xl-app-outside-{linked}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let app = App::at(dir, if linked { &[("XL_NO_CLONE", "1")] } else { &[] });
        std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
        let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
        let s = s.as_str();
        app.call("run", json!({ "store": s }));
        let state = || app.call("state", json!({ "store": s }));
        assert_eq!(state()["newer"], json!([]));

        // The file the data came from is newer: said, and taken in it is not any more.
        let mut next = report();
        sheet(&mut next, "Extra", &["x | 1"]);
        std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&next).unwrap()).unwrap();
        assert_eq!(state()["newer"][0]["file"], "report.xlsx");
        app.call("refresh", json!({ "store": s, "file": "report.xlsx" }));
        assert_eq!(state()["newer"], json!([]));

        // Another program writes the file of a table anew (beside it, then in its place).
        app.call("detach", json!({ "store": s }));
        let file = app.dir.join(s).join("data/Orders.parquet");
        app.call("patch", json!({ "store": s, "region": "Orders", "patch": { "set": [{ "row": 0, "column": "qty", "value": 77 }] } }));
        let theirs = std::fs::read(&file).unwrap();
        app.call("undo", json!({ "store": s }));
        assert_eq!(state()["outside"], J::Null);
        let write_beside = || {
            std::fs::write(file.with_extension("other"), &theirs).unwrap();
            std::fs::rename(file.with_extension("other"), &file).unwrap();
        };
        write_beside();
        assert_eq!(state()["outside"], json!({ "files": ["data/Orders.parquet"], "discard": true }));
        // Taken back: the rows of before.
        app.call("outside", json!({ "store": s, "keep": false }));
        assert_eq!((app.column(s, "Orders", "qty")[0].clone(), state()["outside"].clone()), (json!(1), J::Null));
        // Kept: a step of its own, which undo takes back.
        write_beside();
        app.call("outside", json!({ "store": s, "keep": true }));
        assert_eq!(app.column(s, "Orders", "qty")[0], json!(77));
        assert_eq!(app.call("journal", json!({ "store": s, "most": 1 }))["journal"][0]["kind"], "outside");
        app.call("undo", json!({ "store": s }));
        assert_eq!(app.column(s, "Orders", "qty")[0], json!(1));

        // Written into in place where the state kept is a link to the same file: kept, or
        // nothing; the state of before is lost (and so said).
        if linked {
            use std::io::Write;
            let mut f = std::fs::OpenOptions::new().write(true).truncate(true).open(&file).unwrap();
            f.write_all(&theirs).unwrap();
            drop(f);
            assert_eq!(state()["outside"]["discard"], false);
            let (status, why) = app.ask("outside", json!({ "store": s, "keep": false }));
            assert!(status == 400 && why["error"].as_str().unwrap().starts_with("lost_state()"), "{why}");
            app.call("outside", json!({ "store": s, "keep": true }));
            assert_eq!(state()["outside"], J::Null);
        }
    }
}

#[test]
fn a_plan_that_did_not_hold_is_said_at_its_column_also_after_the_store_is_read_anew() {
    let dir = std::env::temp_dir().join(format!("xl-app-held-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let s = "Shop";
    let total = |app: &App| -> J {
        let t = app.call("tables", json!({ "store": s }))["tables"].as_array().unwrap().iter().find(|t| t["name"] == "Items").cloned().unwrap();
        t["columns"].as_array().unwrap().iter().find(|c| c["name"] == "total").cloned().unwrap()
    };
    {
        let app = App::at(dir.clone(), &[]);
        app.call("new_table", json!({ "store": s, "name": "Sales", "text": "item\tn\na\t1\nb\t2\nab\t4\n" }));
        app.call("new_table", json!({ "store": s, "name": "Items", "text": "item\na\nb\n" }));
        app.call("add_column", json!({ "store": s, "region": "Items", "name": "total", "logic": "SUMIF(Sales[item], item, Sales[n])" }));
        assert_eq!((total(&app)["state"].clone(), app.column(s, "Items", "total")), (json!("calculated"), vec![json!(1), json!(2)]));
        // A criterion with a wildcard: the plan is not right for that row, which keeps its
        // value; the others are calculated, and the column says so.
        app.call("patch", json!({ "store": s, "region": "Items", "patch": { "set": [{ "row": 0, "column": "item", "value": "a*" }, { "row": 1, "column": "item", "value": "ab" }] } }));
        let t = total(&app);
        assert!(t["state"] == "calculated" && t["held_rows"] == 1 && t["held_why"].as_str().unwrap().contains("wildcard"), "{t}");
        assert_eq!(app.column(s, "Items", "total"), vec![json!(1), json!(4)]);
        // (The folder stays for the next server: this one leaves another behind it.)
        let mut app = app;
        app.dir = std::env::temp_dir().join("xl-app-held-none");
    }
    // Read anew by another server: still said.
    let app = App::at(dir, &[]);
    let t = total(&app);
    assert!(t["held_rows"] == 1 && t["held_why"].as_str().unwrap().contains("wildcard"), "{t}");
    app.call("patch", json!({ "store": s, "region": "Items", "patch": { "set": [{ "row": 0, "column": "item", "value": "a" }] } }));
    assert_eq!((total(&app)["state"].clone(), total(&app)["held_rows"].clone()), (json!("calculated"), J::Null));
}

#[test]
fn a_range_given_is_a_table_as_excel_makes_one_and_what_was_found_there_is_found_anew() {
    let app = App::start("define");
    std::fs::write(app.dir.join("report.xlsx"), xl_cells::write_bytes(&report()).unwrap()).unwrap();
    let s = app.call("open", json!({ "file": "report.xlsx" }))["store"].as_str().unwrap().to_string();
    app.call("run", json!({ "store": s }));
    let tables = |app: &App| -> Vec<(String, String)> {
        app.call("tables", json!({ "store": s }))["tables"].as_array().unwrap().iter().map(|t| (t["name"].as_str().unwrap().to_string(), format!("{}!{}", t["sheet"].as_str().unwrap_or(""), t["ref"].as_str().unwrap_or("")))).collect()
    };
    let before = tables(&app);
    assert!(before.iter().any(|(n, _)| n == "Orders"), "{before:?}");

    // The first three columns of the orders, as Excel's »Tabelle erstellen« makes a table.
    let made = app.call("define_table", json!({ "store": s, "sheet": "Report", "range": "A2:C5", "name": "Kern" }));
    assert!(made["regions"].as_array().unwrap().iter().any(|r| r["name"] == "Kern" && r["rows"] == 3), "{made}");
    let after = tables(&app);
    assert!(after.contains(&("Kern".to_string(), "Report!A2:C5".to_string())), "{after:?}");
    assert!(!after.iter().any(|(n, _)| n == "Orders"), "the table found before is cut where the new one lies: {after:?}");
    assert_eq!(app.column(&s, "Kern", "qty"), [json!(1), json!(2), json!(3)]);
    // It is an Excel table of the workbook now, as Excel writes one.
    let wb = xl_cells::read_bytes(std::fs::read(app.dir.join(&s).join("workbook.xlsx")).unwrap()).unwrap();
    let xml = wb.sheets[0].tables.iter().find(|t| t.contains("displayName=\"Kern\"")).expect("an Excel table Kern");
    assert!(xml.contains("ref=\"A2:C5\"") && xml.contains("<tableColumn id=\"2\" name=\"qty\"/>"), "{xml}");
    // The formulas beside it calculate as before.
    let gross = app.value(&s, before.iter().find(|(_, at)| at.starts_with("Rates!")).map(|(n, _)| n.as_str()).unwrap(), "Gross");
    assert_eq!(gross.as_f64(), Some(24.0));

    // Tables do not overlap; a header has a label in each column.
    let (status, why) = app.ask("define_table", json!({ "store": s, "sheet": "Report", "range": "B2:D5", "name": "Zwei" }));
    assert_eq!((status, why["error"].as_str().unwrap().starts_with("tables_overlap(B2:D5|Kern)")), (400, true), "{why}");
    let (status, why) = app.ask("define_table", json!({ "store": s, "sheet": "Report", "range": "A7:C9", "name": "Leer" }));
    assert_eq!(status, 400, "{why}");

    // The same name again: the table is given its range anew.
    app.call("define_table", json!({ "store": s, "sheet": "Report", "range": "A2:B5", "name": "Kern" }));
    assert!(tables(&app).contains(&("Kern".to_string(), "Report!A2:B5".to_string())));
    // Each is a step of the history: taken back, the tables are as they were found.
    app.call("undo", json!({ "store": s }));
    app.call("undo", json!({ "store": s }));
    assert_eq!(tables(&app), before);
}
