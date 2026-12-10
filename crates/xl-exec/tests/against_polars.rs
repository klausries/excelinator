//! This executor against Polars, the measure: the workbooks of the corpus calculated by
//! both must come out the same, cell by cell.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use std::path::{Path, PathBuf};
use xl_cells::Workbook;
use xl_engine::lift::calculate_with;

fn walk(dir: &Path, out: &mut Vec<PathBuf>) {
    for e in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        let p = e.path();
        if p.is_dir() {
            walk(&p, out);
        } else if p.extension().is_some_and(|x| x == "xlsx") {
            out.push(p);
        }
    }
}

/// (formula cells, calculated by Polars, by this one, cells that differ, reasons this one gave and Polars not).
fn compare(wb: &Workbook, seen: &mut std::collections::BTreeMap<String, u64>) -> (u64, u64, u64, u64) {
    let (a, ca) = calculate_with(&xl_polars::builtin::PolarsExecutor::default(), wb);
    let (b, cb) = calculate_with(&xl_exec::Exec, wb);
    let mut differ = 0;
    for i in 0..a.cells.len() {
        let same = a.cells.kind[i] == b.cells.kind[i] && a.cells.text[i] == b.cells.text[i] && {
            let (x, y) = (a.cells.num[i], b.cells.num[i]);
            x == y || (x - y).abs() <= 1e-12 * x.abs().max(y.abs())
        };
        if !same {
            differ += 1;
        }
    }
    for (why, n) in &cb.not_computed {
        let more = n.saturating_sub(ca.not_computed.get(why).copied().unwrap_or(0));
        if more > 0 {
            *seen.entry(why.clone()).or_default() += more;
        }
    }
    (ca.formula_cells, ca.computed, cb.computed, differ)
}

#[test]
fn workbooks_come_out_as_with_polars() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let mut files = Vec::new();
    for dir in ["app/core/test/data", "docs/demo", "tests/m365", "corpus/lo-enron", "corpus/src-poi", "corpus/src-calamine"] {
        walk(&root.join(dir), &mut files);
    }
    files.sort();
    // Every `XL_EVERY`th file of the corpus (all of the few others).
    let every: usize = std::env::var("XL_EVERY").ok().and_then(|v| v.parse().ok()).unwrap_or(40);
    let (mut cells, mut polars, mut own, mut differ, mut books) = (0, 0, 0, 0, 0);
    let mut reasons = std::collections::BTreeMap::new();
    let mut worst: Vec<(u64, String)> = Vec::new();
    for (k, path) in files.iter().enumerate() {
        if path.to_string_lossy().contains("corpus/") && k % every != 0 {
            continue;
        }
        let Ok(bytes) = std::fs::read(path) else { continue };
        if bytes.len() > 3_000_000 {
            continue;
        }
        let Ok(wb) = xl_cells::read_bytes(bytes) else { continue };
        let (f, p, o, d) = compare(&wb, &mut reasons);
        cells += f;
        polars += p;
        own += o;
        differ += d;
        books += 1;
        if d > 0 || o != p {
            worst.push((d + p.abs_diff(o), path.file_name().unwrap().to_string_lossy().into_owned()));
        }
    }
    worst.sort();
    eprintln!("{books} workbooks, {cells} formula cells: Polars calculated {polars}, this executor {own}; {differ} cells differ");
    eprintln!("reasons only this executor gave: {reasons:#?}");
    eprintln!("workbooks that differ: {:?}", worst.iter().rev().take(10).collect::<Vec<_>>());
    assert!(books > 3, "the workbooks of the repository are there");
    assert_eq!((differ, own), (0, polars), "as with Polars");
}
