//! Saving onto the original file: what the model says arrives, everything else stays.
#![allow(clippy::unwrap_used, clippy::expect_used, clippy::panic, clippy::float_cmp, clippy::indexing_slicing, reason = "a test: a failed unwrap is how it fails")]
use xl_cells::*;

fn book() -> Vec<u8> {
    let mut wb = Workbook::default();
    for name in ["A", "B", "C"] {
        wb.sheets.push(Sheet { name: name.into(), ..Sheet::default() });
    }
    wb.sheets[1].visibility = Visibility::Hidden;
    wb.cells.push(0, 0, 0, Value::Number(1.0), None, 0);
    write_bytes(&wb).unwrap()
}

fn part(bytes: &[u8], name: &str) -> String {
    String::from_utf8(xl_opc::Package::open(bytes.to_vec()).unwrap().read(name).unwrap()).unwrap()
}

/// A file with one part changed as text.
fn with(bytes: &[u8], name: &str, change: impl Fn(String) -> String) -> Vec<u8> {
    let mut pkg = xl_opc::Package::open(bytes.to_vec()).unwrap();
    let xml = change(String::from_utf8(pkg.read(name).unwrap()).unwrap());
    pkg.set(name, xml.into_bytes());
    pkg.to_bytes().unwrap()
}

const SHEET: &str = "xl/worksheets/sheet1.xml";

#[test]
fn sheets_are_hidden_and_shown_on_the_original() {
    let original = book();
    let mut wb = read_bytes(original.clone()).unwrap();
    // Untouched: the same bytes of the part.
    assert_eq!(part(&update_bytes(original.clone(), &wb).unwrap(), "xl/workbook.xml"), part(&original, "xl/workbook.xml"));
    wb.sheets[1].visibility = Visibility::Visible;
    wb.sheets[2].visibility = Visibility::VeryHidden;
    let back = read_bytes(update_bytes(original.clone(), &wb).unwrap()).unwrap();
    assert_eq!(back.sheets.iter().map(|s| s.visibility).collect::<Vec<_>>(), [Visibility::Visible, Visibility::Visible, Visibility::VeryHidden]);
    // Another name, the state as it was.
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.sheets[1].name = "B2".into();
    let back = read_bytes(update_bytes(original.clone(), &wb).unwrap()).unwrap();
    assert_eq!((back.sheets[1].name.as_str(), back.sheets[1].visibility), ("B2", Visibility::Hidden));
    // Excel does not open a workbook without a sheet to show.
    for s in &mut wb.sheets {
        s.visibility = Visibility::Hidden;
    }
    assert!(update_bytes(original, &wb).is_err());
}

#[test]
fn a_new_name_with_a_quote_fits_an_attribute_in_single_quotes() {
    let original = with(&book(), "xl/workbook.xml", |x| x.replace("name=\"A\"", "name='A'"));
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.sheets[0].name = "it's <1>".into();
    assert_eq!(read_bytes(update_bytes(original, &wb).unwrap()).unwrap().sheets[0].name, "it's <1>");
}

#[test]
fn panes_are_frozen_and_freed_on_the_original() {
    let original = book();
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.sheets[0].freeze = Some((2, 1));
    let frozen = update_bytes(original, &wb).unwrap();
    let mut wb = read_bytes(frozen.clone()).unwrap();
    assert_eq!(wb.sheets[0].freeze, Some((2, 1)));
    wb.sheets[0].freeze = None;
    wb.sheets[0].extra.retain(|e| e.0 != "sheetViews");
    assert_eq!(read_bytes(update_bytes(frozen, &wb).unwrap()).unwrap().sheets[0].freeze, None);
}

#[test]
fn the_panes_of_a_custom_view_are_not_the_sheets() {
    let custom = "<customSheetViews><customSheetView guid=\"{A}\"><pane ySplit=\"3\" topLeftCell=\"A4\" state=\"frozen\"/></customSheetView></customSheetViews></worksheet>";
    let file = with(&book(), SHEET, |x| x.replace("</worksheet>", custom));
    assert_eq!(read_bytes(file).unwrap().sheets[0].freeze, None);
}

#[test]
fn a_formula_without_its_value_makes_excel_calculate() {
    let original = book();
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.cells.push(0, 1, 0, Value::Blank, Some("A1+1".into()), 0);
    let xml = part(&update_bytes(original.clone(), &wb).unwrap(), "xl/workbook.xml");
    assert!(xml.contains("fullCalcOnLoad=\"1\""), "{xml}");
    // With its value there is nothing to ask for.
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.cells.push(0, 1, 0, Value::Number(2.0), Some("A1+1".into()), 0);
    let xml = part(&update_bytes(original, &wb).unwrap(), "xl/workbook.xml");
    assert!(!xml.contains("fullCalcOnLoad"), "{xml}");
}

#[test]
fn a_part_cut_off_is_an_error_and_a_missing_text_part_is_not() {
    let file = with(&book(), SHEET, |x| x[..x.find("</sheetData>").unwrap()].to_string());
    assert!(read_bytes(file).is_err());
    let mut wb = Workbook::default();
    wb.sheets.push(Sheet { name: "A".into(), ..Sheet::default() });
    wb.cells.push(0, 0, 0, Value::Text("x".into()), None, 0);
    wb.cells.push(0, 1, 0, Value::Number(2.0), None, 0);
    // A cell that asks for a text that is nowhere is an error; without one, the part is not missed.
    let without = |file: Vec<u8>| {
        let mut pkg = xl_opc::Package::open(file).unwrap();
        assert!(pkg.remove("xl/sharedStrings.xml"));
        pkg.to_bytes().unwrap()
    };
    let file = write_bytes(&wb).unwrap();
    assert!(read_bytes(without(file.clone())).is_err());
    let back = read_bytes(without(with(&file, SHEET, |x| x.replace(" t=\"s\"", "")))).unwrap();
    let two = (0..back.cells.len()).find(|&i| back.cells.row[i] == 1).unwrap();
    assert_eq!(back.cells.value(two), Value::Number(2.0));
}

#[test]
fn attributes_kept_as_xml_go_through_letter_by_letter() {
    // `_x0041_` in a rule is that text, no escape of an A; an attribute of another
    // namespace (xr:uid) does not come back without its prefix.
    let cf = "</sheetData><conditionalFormatting sqref=\"A1\"><cfRule type=\"containsText\" priority=\"1\" operator=\"containsText\" text=\"_x0041_\"><formula>1</formula></cfRule></conditionalFormatting><dataValidations count=\"1\"><dataValidation type=\"whole\" sqref=\"A1\" xr:uid=\"{B}\" xmlns:xr=\"http://schemas.microsoft.com/office/spreadsheetml/2014/revision\"><formula1>1</formula1></dataValidation></dataValidations>";
    let original = with(&book(), SHEET, |x| x.replace("</sheetData>", cf));
    let mut wb = read_bytes(original.clone()).unwrap();
    assert!(wb.sheets[0].validations[0].attrs.iter().all(|(k, _)| k != "uid" && k != "xr:uid"));
    // Another range: both elements are written anew.
    wb.sheets[0].cond_formats[0].sqref = "A1:A2".into();
    let xml = part(&update_bytes(original, &wb).unwrap(), SHEET);
    assert!(xml.contains("text=\"_x0041_\""), "{xml}");
    assert!(xml.contains("sqref=\"A1:A2\""), "{xml}");
}

#[test]
fn a_comment_leaves_the_picture_of_the_header_alone() {
    // The header's picture lies in a VML part of its own, named before the comments' one.
    let mut wb = read_bytes(book()).unwrap();
    wb.sheets[0].comments.push(Comment { cell: "A1".into(), author: "x".into(), text: "one".into() });
    let bytes = write_bytes(&wb).unwrap();
    let mut pkg = xl_opc::Package::open(bytes).unwrap();
    let rels = pkg.relationships(SHEET).unwrap();
    let mut items = rels.items.clone();
    let mut header = items.iter().find(|r| r.rel_type.ends_with("/vmlDrawing")).unwrap().clone();
    header.id = "rIdHF".into();
    header.target = "../drawings/header.vml".into();
    items.insert(0, header);
    let mut rels = rels;
    rels.items = items;
    pkg.set_relationships(SHEET, &rels);
    pkg.set("xl/drawings/header.vml", b"<xml>the picture</xml>".to_vec());
    let xml = String::from_utf8(pkg.read(SHEET).unwrap()).unwrap();
    let end = xml.find("<legacyDrawing").unwrap();
    let close = end + xml[end..].find("/>").unwrap() + 2;
    let xml = format!("{}<legacyDrawingHF xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" r:id=\"rIdHF\"/>{}", &xml[..close], &xml[close..]);
    pkg.set(SHEET, xml.into_bytes());
    let original = pkg.to_bytes().unwrap();
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.sheets[0].comments[0].text = "two".into();
    let out = update_bytes(original, &wb).unwrap();
    assert_eq!(part(&out, "xl/drawings/header.vml"), "<xml>the picture</xml>");
    assert_eq!(read_bytes(out).unwrap().sheets[0].comments[0].text, "two");
}

#[test]
fn a_defined_name_left_alone_keeps_what_is_not_read() {
    let mut wb = read_bytes(book()).unwrap();
    for name in ["one", "two"] {
        wb.defined_names.push(DefinedName { name: name.into(), value: "A!$A$1".into(), ..DefinedName::default() });
    }
    let original = with(&update_bytes(book(), &wb).unwrap(), "xl/workbook.xml", |x| x.replace("name=\"one\"", "name=\"one\" comment=\"kept\" shortcutKey=\"k\""));
    let mut wb = read_bytes(original.clone()).unwrap();
    wb.defined_names[1].value = "A!$A$2".into();
    let xml = part(&update_bytes(original, &wb).unwrap(), "xl/workbook.xml");
    assert!(xml.contains("name=\"one\" comment=\"kept\" shortcutKey=\"k\"") && xml.contains("A!$A$2"), "{xml}");
}

#[test]
fn a_shared_formula_that_is_not_read_gives_its_cells_no_wrong_one() {
    let original = with(&book(), SHEET, |x| {
        let at = x.find("<sheetData>").unwrap();
        let end = x.find("</sheetData>").unwrap();
        let cells = r#"<sheetData><row r="1"><c r="A1"><f t="shared" ref="A1:A2" si="0">B1+(</f><v>1</v></c></row><row r="2"><c r="A2"><f t="shared" si="0"/><v>2</v></c></row>"#;
        format!("{}{cells}{}", &x[..at], &x[end..])
    });
    let wb = read_bytes(original).unwrap();
    let formulas: Vec<_> = (0..wb.cells.len()).map(|i| wb.cells.formula[i].clone()).collect();
    assert_eq!(formulas.iter().flatten().count(), 1, "{formulas:?}");
}
