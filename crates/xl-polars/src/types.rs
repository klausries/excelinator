//! Every data type of Polars, for cells.
//!
//! The engine's frames hold nine kinds of values. A column of another type is held as
//! the nearest of them, and its own type is written beside it, as text ([`type_text`],
//! read by [`type_of`]): whole numbers of any width as `Int64`, `Float32` as `Float64`,
//! date times of any unit and time zone in milliseconds; and as text what has no kind of
//! its own: decimals (exactly), categories, bytes (hexadecimal), lists, arrays and
//! structs (as JSON), whole numbers beyond 64 bits.
//!
//! [`series_of`] makes the column of its own type again. What is typed into a cell is
//! checked there: a text that is no number of the type, no category of the enum, no
//! JSON of the list's form is refused with the reason.

use polars::prelude::*;
use serde_json::{json, Value as J};
use xl_engine::data::Data;

/// The type of a column as text: `Int8`, `Decimal(10, 2)`, `Datetime(us, Europe/Berlin)`,
/// `List(Int64)`, `Array(Float64, 3)`, `Struct(a: Int64, b: String)`, `Enum(low, high)`.
pub fn type_text(d: &DataType) -> String {
    let unit = |u: &TimeUnit| match u {
        TimeUnit::Nanoseconds => "ns",
        TimeUnit::Microseconds => "us",
        TimeUnit::Milliseconds => "ms",
    };
    match d {
        DataType::Decimal(p, s) => format!("Decimal({p}, {s})"),
        DataType::Datetime(u, None) => format!("Datetime({})", unit(u)),
        DataType::Datetime(u, Some(tz)) => format!("Datetime({}, {tz})", unit(u)),
        DataType::Duration(u) => format!("Duration({})", unit(u)),
        DataType::List(inner) => format!("List({})", type_text(inner)),
        DataType::Array(inner, n) => format!("Array({}, {n})", type_text(inner)),
        DataType::Struct(fields) => format!("Struct({})", fields.iter().map(|f| format!("{}: {}", f.name(), type_text(f.dtype()))).collect::<Vec<_>>().join(", ")),
        DataType::Categorical(_, _) => "Categorical".into(),
        DataType::Enum(_, mapping) => format!("Enum({})", (0..mapping.num_cats_upper_bound()).filter_map(|k| mapping.cat_to_str(k as CatSize)).collect::<Vec<_>>().join(", ")),
        DataType::Boolean => "Boolean".into(),
        DataType::String => "String".into(),
        DataType::Binary | DataType::BinaryOffset => "Binary".into(),
        DataType::Date => "Date".into(),
        DataType::Time => "Time".into(),
        DataType::Null => "Null".into(),
        other => format!("{other:?}"),
    }
}

/// The parts of `a, b(c, d), e` at its commas, not those inside brackets.
fn parts(text: &str) -> Vec<&str> {
    let (mut out, mut depth, mut from) = (Vec::new(), 0, 0);
    for (k, c) in text.char_indices() {
        match c {
            '(' => depth += 1,
            ')' => depth -= 1,
            ',' if depth == 0 => {
                out.push(text[from..k].trim());
                from = k + 1;
            }
            _ => {}
        }
    }
    if !text[from..].trim().is_empty() {
        out.push(text[from..].trim());
    }
    out
}

/// The type a text names (see [`type_text`]).
pub fn type_of(text: &str) -> Result<DataType, String> {
    let text = text.trim();
    let (name, inner) = match text.split_once('(') {
        Some((name, rest)) => (name.trim(), Some(rest.strip_suffix(')').ok_or_else(|| format!("the type {text:?} lacks its closing bracket"))?)),
        None => (text, None),
    };
    let unit = |u: &str| match u {
        "ns" => Ok(TimeUnit::Nanoseconds),
        "us" | "μs" => Ok(TimeUnit::Microseconds),
        "ms" => Ok(TimeUnit::Milliseconds),
        other => Err(format!("{other:?} is no unit of time; there are ns, us and ms")),
    };
    let args = inner.map(parts).unwrap_or_default();
    Ok(match (name, args.as_slice()) {
        ("Boolean", []) => DataType::Boolean,
        ("Int8", []) => DataType::Int8,
        ("Int16", []) => DataType::Int16,
        ("Int32", []) => DataType::Int32,
        ("Int64", []) => DataType::Int64,
        ("Int128", []) => DataType::Int128,
        ("UInt8", []) => DataType::UInt8,
        ("UInt16", []) => DataType::UInt16,
        ("UInt32", []) => DataType::UInt32,
        ("UInt64", []) => DataType::UInt64,
        ("UInt128", []) => DataType::UInt128,
        ("Float32", []) => DataType::Float32,
        ("Float64", []) => DataType::Float64,
        ("String", []) => DataType::String,
        ("Binary", []) => DataType::Binary,
        ("Date", []) => DataType::Date,
        ("Time", []) => DataType::Time,
        ("Null", []) => DataType::Null,
        ("Categorical", []) => DataType::from_categories(Categories::global()),
        ("Decimal", [p, s]) => DataType::Decimal(p.parse().map_err(|_| format!("{p:?} is no precision"))?, s.parse().map_err(|_| format!("{s:?} is no scale"))?),
        ("Datetime", []) => DataType::Datetime(TimeUnit::Microseconds, None),
        ("Datetime", [u]) => DataType::Datetime(unit(u)?, None),
        ("Datetime", [u, tz]) => DataType::Datetime(unit(u)?, TimeZone::opt_try_new(Some(*tz)).map_err(|e| e.to_string())?),
        ("Duration", []) => DataType::Duration(TimeUnit::Microseconds),
        ("Duration", [u]) => DataType::Duration(unit(u)?),
        ("List", [inner]) => DataType::List(Box::new(type_of(inner)?)),
        ("Array", [inner, n]) => DataType::Array(Box::new(type_of(inner)?), n.parse().map_err(|_| format!("{n:?} is no length of an array"))?),
        ("Struct", fields) if !fields.is_empty() => DataType::Struct(
            fields
                .iter()
                .map(|f| {
                    let (name, dtype) = f.split_once(':').ok_or_else(|| format!("a field of a struct is written `name: Type`, not {f:?}"))?;
                    Ok(Field::new(name.trim().into(), type_of(dtype)?))
                })
                .collect::<Result<_, String>>()?,
        ),
        ("Enum", cats) if !cats.is_empty() => DataType::from_frozen_categories(FrozenCategories::new(cats.iter().copied()).map_err(|e| e.to_string())?),
        _ => return Err(format!("{text:?} is no type; the types are Boolean, Int8 to Int128, UInt8 to UInt128, Float32, Float64, Decimal(precision, scale), String, Binary, Date, Time, Datetime(unit, zone), Duration(unit), Categorical, Enum(a, b, …), List(Type), Array(Type, length), Struct(name: Type, …)")),
    })
}

/// The kind of the engine that holds a type (what [`Data::type_name`] says of it).
pub fn kind_of(d: &DataType) -> &'static str {
    match d {
        DataType::Null => "Null",
        DataType::Boolean => "Boolean",
        DataType::Date => "Date",
        DataType::Datetime(_, _) => "Datetime",
        DataType::Time => "Time",
        DataType::Duration(_) => "Duration",
        DataType::Float32 | DataType::Float64 => "Float64",
        DataType::Int8 | DataType::Int16 | DataType::Int32 | DataType::Int64 | DataType::UInt8 | DataType::UInt16 | DataType::UInt32 => "Int64",
        _ => "String",
    }
}

/// Whether a type is one of the engine's own: such a column needs no type written beside it.
pub fn is_plain(d: &DataType) -> bool {
    matches!(d, DataType::Null | DataType::Boolean | DataType::Int64 | DataType::Float64 | DataType::String | DataType::Date | DataType::Time | DataType::Datetime(TimeUnit::Milliseconds, None) | DataType::Duration(TimeUnit::Milliseconds))
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

fn unhex(text: &str) -> Result<Vec<u8>, String> {
    let t: Vec<char> = text.chars().filter(|c| !c.is_whitespace()).collect();
    if t.len() % 2 != 0 {
        return Err(format!("{text:?} is no bytes: two hexadecimal digits for each"));
    }
    t.chunks(2).map(|p| u8::from_str_radix(&p.iter().collect::<String>(), 16).map_err(|_| format!("{text:?} is no bytes: two hexadecimal digits for each"))).collect()
}

/// A value inside a list, an array or a struct, as JSON.
fn json_of(av: &AnyValue) -> J {
    match av {
        AnyValue::Null => J::Null,
        AnyValue::Boolean(b) => json!(b),
        AnyValue::String(s) => json!(s),
        AnyValue::StringOwned(s) => json!(s.as_str()),
        AnyValue::UInt8(x) => json!(x),
        AnyValue::UInt16(x) => json!(x),
        AnyValue::UInt32(x) => json!(x),
        AnyValue::UInt64(x) => json!(x),
        AnyValue::Int8(x) => json!(x),
        AnyValue::Int16(x) => json!(x),
        AnyValue::Int32(x) => json!(x),
        AnyValue::Int64(x) => json!(x),
        AnyValue::Float32(x) => json!(*x as f64),
        AnyValue::Float64(x) => json!(x),
        AnyValue::List(s) | AnyValue::Array(s, _) => J::Array(s.iter().map(|v| json_of(&v)).collect()),
        AnyValue::Struct(_, _, fields) => J::Object(fields.iter().zip(av._iter_struct_av()).map(|(f, v)| (f.name().to_string(), json_of(&v))).collect()),
        AnyValue::StructOwned(b) => J::Object(b.1.iter().zip(&b.0).map(|(f, v)| (f.name().to_string(), json_of(v))).collect()),
        AnyValue::Binary(b) => json!(hex(b)),
        AnyValue::BinaryOwned(b) => json!(hex(b)),
        // Dates, decimals, categories: as Polars writes them.
        other => json!(other.str_value()),
    }
}

/// The values of a column as JSON, a column at a time where it can (a struct by its
/// fields): the same as [`json_of`] of each, without going through each value's parts.
fn json_column(s: &Series) -> Result<Vec<J>, String> {
    let fail = |e: PolarsError| e.to_string();
    Ok(match s.dtype() {
        DataType::Struct(_) => {
            let fields = s.struct_().map_err(fail)?.fields_as_series();
            let parts: Vec<(String, Vec<J>)> = fields.iter().map(|f| Ok((f.name().to_string(), json_column(f)?))).collect::<Result<_, String>>()?;
            let missing = s.is_null();
            missing
                .iter()
                .enumerate()
                .map(|(k, null)| if null == Some(true) { J::Null } else { J::Object(parts.iter().map(|(n, v)| (n.clone(), v.get(k).cloned().unwrap_or(J::Null))).collect()) })
                .collect()
        }
        DataType::Boolean => s.bool().map_err(fail)?.iter().map(|v| v.map_or(J::Null, J::from)).collect(),
        DataType::String => s.str().map_err(fail)?.iter().map(|v| v.map_or(J::Null, J::from)).collect(),
        DataType::Float32 | DataType::Float64 => s.cast(&DataType::Float64).map_err(fail)?.f64().map_err(fail)?.iter().map(|v| v.map_or(J::Null, |x| json!(x))).collect(),
        d if d.is_signed_integer() => s.cast(&DataType::Int64).map_err(fail)?.i64().map_err(fail)?.iter().map(|v| v.map_or(J::Null, J::from)).collect(),
        d if d.is_unsigned_integer() => s.cast(&DataType::UInt64).map_err(fail)?.u64().map_err(fail)?.iter().map(|v| v.map_or(J::Null, J::from)).collect(),
        _ => s.iter().map(|v| json_of(&v)).collect(),
    })
}

/// A JSON value as a value of a type inside a list, an array or a struct.
fn any_of(v: &J, d: &DataType) -> Result<AnyValue<'static>, String> {
    let no = || format!("{v} is no {}", type_text(d));
    if v.is_null() {
        return Ok(AnyValue::Null);
    }
    Ok(match d {
        DataType::Boolean => AnyValue::Boolean(v.as_bool().ok_or_else(no)?),
        DataType::String => AnyValue::StringOwned(v.as_str().ok_or_else(no)?.into()),
        DataType::Float32 | DataType::Float64 => AnyValue::Float64(v.as_f64().ok_or_else(no)?),
        d if d.is_integer() => {
            let one = match (v.as_i64(), v.as_u64()) {
                (Some(x), _) => Series::new("".into(), [x]),
                (None, Some(x)) => Series::new("".into(), [x]),
                _ => return Err(no()),
            };
            // (One too large for the type is no value of it: never null without a word.)
            one.strict_cast(d).ok().and_then(|s| s.get(0).ok().map(AnyValue::into_static)).ok_or_else(no)?
        }
        DataType::List(inner) => AnyValue::List(nested(v.as_array().ok_or_else(no)?, inner)?),
        DataType::Array(inner, n) => {
            let items = v.as_array().filter(|a| a.len() == *n).ok_or_else(|| format!("{v} is no array of {n} values"))?;
            AnyValue::Array(nested(items, inner)?, *n)
        }
        DataType::Struct(fields) => {
            let o = v.as_object().ok_or_else(no)?;
            if let Some(other) = o.keys().find(|k| !fields.iter().any(|f| f.name().as_str() == k.as_str())) {
                return Err(format!("the struct has no field {other:?}; its fields are {:?}", fields.iter().map(|f| f.name().as_str()).collect::<Vec<_>>()));
            }
            AnyValue::StructOwned(Box::new((fields.iter().map(|f| any_of(o.get(f.name().as_str()).unwrap_or(&J::Null), f.dtype())).collect::<Result<_, _>>()?, fields.clone())))
        }
        // What is written as text in JSON is read as a column of its type would be (put into a
        // struct as text it would become null).
        _ => {
            let one = Data::String(vec![Some(v.as_str().ok_or_else(no)?.to_string())]);
            series_of("", &one, d).map_err(|_| no())?.get(0).map_err(|e| e.to_string())?.into_static()
        }
    })
}

fn nested(items: &[J], inner: &DataType) -> Result<Series, String> {
    let values: Vec<AnyValue> = items.iter().map(|v| any_of(v, inner)).collect::<Result<_, _>>()?;
    let made = Series::from_any_values_and_dtype("".into(), &values, inner, false).map_err(|e| e.to_string())?;
    // A value that did not become one of the type is null now: that is no silent matter.
    if made.null_count() != items.iter().filter(|v| v.is_null()).count() {
        return Err(format!("{} holds what is no {}", J::Array(items.to_vec()), type_text(inner)));
    }
    Ok(made)
}

/// A column of date times with its zone taken away (`None`: the times of day stay), or
/// given one (the times of day are those of the zone; one that is there twice, when the
/// clocks go back, is the earlier, one that is not there is null).
fn zoned(s: &Series, zone: Option<TimeZone>) -> Result<Series, String> {
    let name = s.name().clone();
    let df = DataFrame::new(s.len(), vec![s.clone().into()]).map_err(|e| e.to_string())?;
    let out = df.lazy().select([col(name.clone()).dt().replace_time_zone(zone, lit("earliest"), NonExistent::Null)]).collect().map_err(|e| e.to_string())?;
    Ok(out.column(&name).map_err(|e| e.to_string())?.as_materialized_series().clone())
}

fn text_of(s: &Series) -> Result<Vec<Option<String>>, String> {
    Ok(s.cast(&DataType::String).map_err(|e| e.to_string())?.str().map_err(|e| e.to_string())?.iter().map(|v| v.map(str::to_string)).collect())
}

fn ints(s: &Series) -> Result<Vec<Option<i64>>, String> {
    Ok(s.cast(&DataType::Int64).map_err(|e| e.to_string())?.i64().map_err(|e| e.to_string())?.iter().collect())
}

/// A Polars column as the engine's values (see the module).
pub fn data_of(s: &Series) -> Result<Data, String> {
    let fail = |e: PolarsError| e.to_string();
    Ok(match s.dtype() {
        DataType::Null => Data::Null(s.len()),
        DataType::Boolean => Data::Bool(s.bool().map_err(fail)?.iter().collect()),
        DataType::String => Data::String(s.str().map_err(fail)?.iter().map(|v| v.map(str::to_string)).collect()),
        DataType::Date => Data::Date(ints(&s.to_physical_repr())?.into_iter().map(|v| v.map(|d| d as i32)).collect()),
        // A cell of a column with a time zone shows the time of day there.
        DataType::Datetime(_, Some(_)) => Data::Datetime(ints(&zoned(s, None)?.cast(&DataType::Datetime(TimeUnit::Milliseconds, None)).map_err(fail)?.to_physical_repr())?),
        DataType::Datetime(_, None) => Data::Datetime(ints(&s.cast(&DataType::Datetime(TimeUnit::Milliseconds, None)).map_err(fail)?.to_physical_repr())?),
        DataType::Time => Data::Time(ints(&s.to_physical_repr())?),
        DataType::Duration(_) => Data::Duration(ints(&s.cast(&DataType::Duration(TimeUnit::Milliseconds)).map_err(fail)?.to_physical_repr())?),
        DataType::Float32 | DataType::Float64 => Data::Float64(s.cast(&DataType::Float64).map_err(fail)?.f64().map_err(fail)?.iter().collect()),
        d if kind_of(d) == "Int64" => Data::Int64(ints(s)?),
        DataType::Binary | DataType::BinaryOffset => Data::String(s.cast(&DataType::Binary).map_err(fail)?.binary().map_err(fail)?.iter().map(|v| v.map(hex)).collect()),
        DataType::Struct(_) => Data::String(json_column(s)?.into_iter().map(|v| (!v.is_null()).then(|| v.to_string())).collect()),
        DataType::List(_) | DataType::Array(_, _) => Data::String(s.iter().map(|v| (!v.is_null()).then(|| json_of(&v).to_string())).collect()),
        // Decimals, categories, whole numbers beyond 64 bits: as Polars writes them.
        _ => Data::String(text_of(s)?),
    })
}

/// The engine's values as a Polars column of their plain type.
pub fn plain_series(name: &str, data: &Data) -> PolarsResult<Series> {
    let name: PlSmallStr = name.into();
    Ok(match data {
        Data::Null(n) => Series::new_null(name, *n),
        Data::Bool(v) => Series::new(name, v),
        Data::Int64(v) => Series::new(name, v),
        Data::Float64(v) => Series::new(name, v),
        Data::String(v) => Series::new(name, v),
        Data::Date(v) => Series::new(name, v).cast(&DataType::Date)?,
        Data::Datetime(v) => Series::new(name, v).cast(&DataType::Datetime(TimeUnit::Milliseconds, None))?,
        Data::Time(v) => Series::new(name, v).cast(&DataType::Time)?,
        Data::Duration(v) => Series::new(name, v).cast(&DataType::Duration(TimeUnit::Milliseconds))?,
    })
}

/// The rows of a new state of a column, each with the row of the state before it that holds
/// the same (to what `Data` holds of it): from the start, from the end, and where the
/// column is as long as it was, row by row. None where that is not certain.
pub fn kept_rows(old: &Data, new: &Data) -> Vec<Option<usize>> {
    let (o, n) = (old.len(), new.len());
    let same = |i: usize, j: usize| old.take(&[i]) == new.take(&[j]);
    if o == n {
        return (0..n).map(|k| same(k, k).then_some(k)).collect();
    }
    let most = o.min(n);
    let head = (0..most).take_while(|&k| same(k, k)).count();
    let tail = (0..most).take_while(|&k| same(o - 1 - k, n - 1 - k)).count();
    // Rows that could be either's: values that look alike beside the change.
    (0..n)
        .map(|k| match (k < head, k >= n - tail) {
            (true, false) => Some(k),
            (false, true) => (k + o).checked_sub(n),
            _ => None,
        })
        .collect()
}

/// The engine's values as a Polars column of the type `dtype`. A value that is none of
/// that type (a number too large for it, a text that is no decimal, no category, no
/// JSON of the form) is said, with the row.
pub fn series_of(name: &str, data: &Data, dtype: &DataType) -> Result<Series, String> {
    let fail = |e: PolarsError| format!("column {name:?} as {}: {e}", type_text(dtype));
    let plain = plain_series(name, data).map_err(fail)?;
    if plain.dtype() == dtype {
        return Ok(plain);
    }
    let texts = || match data {
        Data::String(v) => Ok(v.as_slice()),
        Data::Null(_) => Ok(&[][..]),
        other => Err(format!("column {name:?} is {} and holds {}", type_text(dtype), other.type_name())),
    };
    let row = |k: usize, why: String| format!("{name}, row {}: {why}", k + 1);
    let made = match dtype {
        DataType::Binary => {
            let bytes: Vec<Option<Vec<u8>>> = texts()?.iter().enumerate().map(|(k, t)| t.as_deref().map(unhex).transpose().map_err(|why| row(k, why))).collect::<Result<_, _>>()?;
            if bytes.is_empty() { plain.cast(dtype).map_err(fail)? } else { Series::new(name.into(), bytes) }
        }
        DataType::List(_) | DataType::Array(_, _) | DataType::Struct(_) if !texts()?.is_empty() => {
            let values: Vec<AnyValue> = (texts()?.iter().enumerate())
                .map(|(k, t)| match t {
                    None => Ok(AnyValue::Null),
                    Some(t) => serde_json::from_str::<J>(t).map_err(|e| format!("{t:?} is no JSON: {e}")).and_then(|v| any_of(&v, dtype)).map_err(|why| row(k, why)),
                })
                .collect::<Result<_, _>>()?;
            Series::from_any_values_and_dtype(name.into(), &values, dtype, false).map_err(fail)?
        }
        // What a cell holds is the time of day in the column's zone.
        DataType::Datetime(unit, Some(zone)) => zoned(&plain.cast(&DataType::Datetime(*unit, None)).map_err(fail)?, Some(zone.clone()))?,
        _ => plain.strict_cast(dtype).map_err(fail)?,
    };
    // A value that did not become one of the type must not be lost without a word.
    if made.null_count() != plain.null_count() {
        let k = (0..made.len()).find(|&k| made.get(k).is_ok_and(|v| v.is_null()) && plain.get(k).is_ok_and(|v| !v.is_null())).unwrap_or(0);
        return Err(row(k, format!("{} is no {}", plain.get(k).map(|v| v.str_value().to_string()).unwrap_or_default(), type_text(dtype))));
    }
    Ok(made)
}
