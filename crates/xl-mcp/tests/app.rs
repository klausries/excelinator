//! The app's interface, used as the app uses it: an Excel tool is moved into data, seen
//! and changed there on all three levels, and given back as the workbook it was.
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
        let mut child = Command::new(program()).args(["--app", dir.to_str().unwrap(), "--port", "0"]).stdout(Stdio::piped()).spawn().unwrap();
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
    assert_eq!(part["cells"], json!([[5, 0, "d", null, 0], [5, 1, "4", null, 0], [5, 2, "5", null, 0], [5, 3, "40", "=B6*C6*'Rates'!$B$1*2", 0], [6, 0, "Total", null, 0], [6, 3, "100", "=SUM(D3:D6)", 0]]));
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
    // What needs the workbook says so.
    for (op, args) in [("sheets", json!({})), ("export", json!({}))] {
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

    // The workbook leaves; the formulas stay, written with names.
    let done = app.call("detach", json!({ "store": s }));
    assert_eq!(done["recalculate"]["kept"].as_array().unwrap().iter().filter(|k| k["name"] != "Stamp").count(), 0, "{done}");
    let tables = app.call("tables", json!({ "store": s }));
    assert_eq!(tables["workbook"], false);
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
