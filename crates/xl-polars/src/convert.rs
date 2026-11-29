//! The engine's frames as Polars frames, and Polars frames as the engine's (see
//! [`crate::types`] for what a column of each type becomes).

use polars::prelude::*;
use xl_engine::data::{Column as XColumn, Frame};

pub use crate::types::data_of;

/// A frame of the engine as a Polars frame, every column of its plain type.
pub fn to_polars(f: &Frame) -> PolarsResult<DataFrame> {
    let columns: Vec<Column> = f.columns.iter().map(|c| crate::types::plain_series(&c.name, &c.data).map(Column::from)).collect::<PolarsResult<_>>()?;
    DataFrame::new(f.height, columns)
}

/// A Polars frame as a frame of the engine.
pub fn from_polars(df: &DataFrame) -> Result<Frame, String> {
    let columns = df.columns().iter().map(|c| Ok(XColumn::new(c.name().to_string(), data_of(c.as_materialized_series())?))).collect::<Result<Vec<_>, String>>()?;
    Frame::new(df.height(), columns)
}
