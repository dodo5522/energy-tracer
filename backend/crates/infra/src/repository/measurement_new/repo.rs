use super::item_measurement::MeasurementItem;
use aws_sdk_dynamodb::{Client, types::AttributeValue};
use chrono::{DateTime, SecondsFormat, Utc};
use layer_domain::entity::{NewMeasurementEntity, NewMeasurementFetchingOptionEntity};
use layer_use_case::interface::{GenerationError, MeasurementRepositoryTrait};
use serde_dynamo::from_items;

pub const MEASUREMENTS_TABLE: &str = "Measurements";
pub const SERIES_KEY: &str = "series_key";
pub const MEASURED_AT: &str = "measured_at";
pub const VALUE: &str = "value";
pub const UNIT_ID: &str = "unit_id";

pub struct MeasurementRepository {}

#[async_trait::async_trait]
impl MeasurementRepositoryTrait<Client, NewMeasurementEntity, NewMeasurementFetchingOptionEntity>
    for MeasurementRepository
{
    async fn add(
        &self,
        client: &Client,
        measurements: Vec<NewMeasurementEntity>,
    ) -> Result<(), GenerationError> {
        for m in measurements {
            let key = format!(
                "EQ={}#SYS={}#LBL={}",
                m.equipment_id, m.system_id, m.label_id
            );
            let measured_at = m.measured_at.to_rfc3339_opts(SecondsFormat::Millis, true);

            client
                .put_item()
                .table_name(MEASUREMENTS_TABLE)
                .item(SERIES_KEY, AttributeValue::S(key))
                .item(MEASURED_AT, AttributeValue::S(measured_at))
                .item(VALUE, AttributeValue::N(m.value.to_string()))
                .item(UNIT_ID, AttributeValue::N(m.unit_id.to_string()))
                .send()
                .await
                .map_err(|e| GenerationError::DbError(e.to_string()))?;
        }

        Ok(())
    }

    async fn fetch(
        &self,
        client: &Client,
        from: DateTime<Utc>,
        to: DateTime<Utc>,
        option: Option<NewMeasurementFetchingOptionEntity>,
    ) -> Result<Vec<NewMeasurementEntity>, GenerationError> {
        if let Some(o) = option {
            let key = format!(
                "EQ={}#SYS={}#LBL={}",
                o.equipment_id, o.system_id, o.label_id
            );
            let from = from.to_rfc3339_opts(SecondsFormat::Millis, true);
            let to = to.to_rfc3339_opts(SecondsFormat::Millis, true);
            let measurements = client
                .query()
                .table_name(MEASUREMENTS_TABLE)
                .key_condition_expression("#pk = :pk AND #sk BETWEEN :from AND :to")
                .expression_attribute_names("#pk", SERIES_KEY)
                .expression_attribute_values(":pk", AttributeValue::S(key))
                .expression_attribute_names("#sk", MEASURED_AT)
                .expression_attribute_values(":from", AttributeValue::S(from))
                .expression_attribute_values(":to", AttributeValue::S(to))
                .send()
                .await
                .map_err(|e| GenerationError::DbError(e.to_string()))?;
            let measurements: Vec<MeasurementItem> = from_items(measurements.items().to_vec())
                .map_err(|e| GenerationError::DbError(e.to_string()))?;
            measurements
                .into_iter()
                .map(|m| m.try_into())
                .collect::<Result<Vec<NewMeasurementEntity>, GenerationError>>()
        } else {
            return Ok(vec![]);
        }
    }

    async fn delete(&self, client: &Client, id: i64) -> Result<(), GenerationError> {
        Err(GenerationError::NotImplemented("".into()))
    }
}
