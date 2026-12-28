use super::series_key::SeriesKey;
use chrono::{DateTime, Utc};
use layer_domain::entity::NewMeasurementEntity;
use layer_use_case::interface::GenerationError;
use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub(super) struct MeasurementItem {
    series_key: String,
    measured_at: DateTime<Utc>,
    value: f32,
    unit_id: i16,
}

impl TryFrom<MeasurementItem> for NewMeasurementEntity {
    type Error = GenerationError;

    fn try_from(item: MeasurementItem) -> Result<Self, Self::Error> {
        let key = item
            .series_key
            .parse::<SeriesKey>()
            .map_err(GenerationError::DbError)?;
        Ok(Self {
            value: item.value,
            unit_id: item.unit_id,
            equipment_id: key.equipment_id,
            system_id: key.system_id,
            label_id: key.label_id,
            measured_at: item.measured_at,
        })
    }
}
