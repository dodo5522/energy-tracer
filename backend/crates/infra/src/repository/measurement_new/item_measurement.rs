use chrono::{DateTime, Utc};
use layer_domain::entity::NewMeasurementEntity;
use layer_use_case::interface::GenerationError;
use serde::Deserialize;
use std::{fmt::Display, str::FromStr};

#[derive(Debug, Deserialize)]
pub(super) struct MeasurementItem {
    series_key: String,
    measured_at: DateTime<Utc>,
    value: f32,
    unit_id: i16,
}

fn parse_id<T>(s: &str, prefix: &str) -> Result<T, GenerationError>
where
    T: FromStr,
    T::Err: Display,
{
    s.strip_prefix(prefix)
        .ok_or_else(|| GenerationError::DbError(format!("Invalid key prefix: {prefix}")))?
        .parse::<T>()
        .map_err(|e| GenerationError::DbError(e.to_string()))
}

impl TryFrom<MeasurementItem> for NewMeasurementEntity {
    type Error = GenerationError;

    fn try_from(item: MeasurementItem) -> Result<Self, Self::Error> {
        let ids = item.series_key.split('#').collect::<Vec<&str>>();
        let [eq, sys, lbl] = ids.as_slice() else {
            return Err(GenerationError::DbError("Invalid key format".into()));
        };
        Ok(Self {
            value: item.value,
            unit_id: item.unit_id,
            equipment_id: parse_id(eq, "EQ=")?,
            system_id: parse_id(sys, "SYS=")?,
            label_id: parse_id(lbl, "LBL=")?,
            measured_at: item.measured_at,
        })
    }
}
