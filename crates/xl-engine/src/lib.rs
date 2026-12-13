//! The logic of moving Excel workbooks into a database application, free of any
//! dataframe library.
//!
//! * [`lift`]: the formula engine. Formulas filled down a column become one column
//!   expression ([`ir`]), checked against the values Excel stored; [`lift::calculate_with`]
//!   works out a workbook's formulas. The expressions are run by an [`ir::Executor`]:
//!   Polars in Rust (`xl-polars`), Polars in Python, ...
//! * [`data`]: typed tables ([`data::Frame`]), the form in which sheets and regions leave
//!   and data comes back; [`frame`]: parts of a sheet as frames.
//! * [`regions`], [`apply`], [`codegen`], [`store`]: what a workbook holds, data written
//!   back into it, the workbook as a Polars program, and a store of its data ([`long`]:
//!   single cells as rows, their form in a store).
//! * [`tables`]: tables with their logic and no workbook: the Parquet files and their notes
//!   are the document.

pub mod apply;
pub mod checks;
pub mod codegen;
pub mod data;
pub mod excel;
pub mod frame;
pub mod ir;
pub mod lift;
pub mod define;
pub mod dtype;
pub mod modern;
pub mod pivots;
pub mod long;
pub mod marks;
pub mod measures;
pub mod pivot_excel;
pub mod path;
pub mod plans;
pub mod refresh;
pub mod port;
pub mod pl_excel;
pub mod pycode;
pub mod query;
pub mod regions;
pub mod relations;
pub mod rows;
pub mod said;
pub mod stack;
pub mod store;
pub mod tablerefs;
pub mod tables;
pub mod view;
