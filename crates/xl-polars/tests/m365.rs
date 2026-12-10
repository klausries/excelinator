//! The workbooks of tests/m365, made as with Microsoft 365 today and calculated and saved
//! by Excel itself (tools/make_m365.py): their formula values removed and calculated
//! again must be what Excel stored. Unlike the corpus they are in the repository, so this
//! runs everywhere (also in CI).
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]

use std::path::Path;

mod golden;

#[test]
fn workbooks_of_today_calculate_as_excel_stored_them() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/m365");
    let mut files: Vec<_> = golden::walk(&root).into_iter().filter(|p| p.extension().is_some_and(|e| e == "xlsx")).collect();
    files.sort();
    assert!(files.len() >= 20, "tests/m365 holds {} workbooks", files.len());
    let mut g = golden::Golden::new(golden::Reference::Excel);
    for path in &files {
        let stored = xl_cells::read_bytes(std::fs::read(path).unwrap()).unwrap();
        g.file(path, &stored);
    }
    // No cell may differ; what is not calculated is listed by reason.
    g.check(1, 0);
}
