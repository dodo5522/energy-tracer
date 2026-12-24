use aws_sdk_dynamodb::types::{
    AttributeDefinition, BillingMode, KeySchemaElement, KeyType, ScalarAttributeType,
};
use layer_infra::{DynamoDbConnector, DynamoDbEnvConnector};
use std::error::Error;

const MEASUREMENTS_TABLE: &str = "Measurements";
const SERIES_KEY: &str = "series_key";
const MEASURED_AT: &str = "measured_at";

#[cfg(feature = "setup")]
#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let env = DynamoDbEnvConnector::new()?;
    let con = DynamoDbConnector::new(env).get_client().await;
    let table = con
        .describe_table()
        .table_name(MEASUREMENTS_TABLE.to_string())
        .send()
        .await;

    match table {
        Ok(_) => {
            println!(
                "Table {} already exists, skipping creation.",
                MEASUREMENTS_TABLE
            );
            return Ok(());
        }
        Err(e)
            if e.as_service_error()
                .is_some_and(|err| err.is_resource_not_found_exception()) =>
        {
            println!("Creating table {}...", MEASUREMENTS_TABLE);
        }
        Err(e) => {
            return Err(e.into());
        }
    };

    let a_series_key = AttributeDefinition::builder()
        .attribute_name(SERIES_KEY)
        .attribute_type(ScalarAttributeType::S)
        .build()?;
    let a_measured_at = AttributeDefinition::builder()
        .attribute_name(MEASURED_AT)
        .attribute_type(ScalarAttributeType::S)
        .build()?;
    let k_series_key = KeySchemaElement::builder()
        .attribute_name(SERIES_KEY)
        .key_type(KeyType::Hash)
        .build()?;
    let k_measured_at = KeySchemaElement::builder()
        .attribute_name(MEASURED_AT)
        .key_type(KeyType::Range)
        .build()?;

    con.create_table()
        .table_name(MEASUREMENTS_TABLE)
        .attribute_definitions(a_series_key)
        .attribute_definitions(a_measured_at)
        .key_schema(k_series_key)
        .key_schema(k_measured_at)
        .billing_mode(BillingMode::PayPerRequest)
        .send()
        .await?;

    Ok(())
}
