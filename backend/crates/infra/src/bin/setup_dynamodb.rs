use aws_sdk_dynamodb::{
    Client,
    types::{AttributeDefinition, BillingMode, KeySchemaElement, KeyType, ScalarAttributeType},
};
use layer_infra::repository::{allowed_units, measurement_new};
use layer_infra::{DynamoDbConnector, DynamoDbEnvConnector};
use std::error::Error;

#[cfg(feature = "setup")]
#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let env = DynamoDbEnvConnector::new()?;
    let client = DynamoDbConnector::new(env).get_client().await;

    delete_tables(&client).await?;
    create_table_measurements(&client).await?;
    create_table_allowed_units(&client).await?;
    Ok(())
}

#[cfg(feature = "setup")]
async fn delete_tables(client: &Client) -> Result<(), Box<dyn Error>> {
    for table in [
        measurement_new::MEASUREMENTS_TABLE,
        allowed_units::ALLOWED_UNITS_TABLE,
    ] {
        if let Ok(_) = client
            .describe_table()
            .table_name(measurement_new::MEASUREMENTS_TABLE)
            .send()
            .await
        {
            client.delete_table().table_name(table).send().await?;
        }
    }
    Ok(())
}

#[cfg(feature = "setup")]
async fn create_table_measurements(client: &Client) -> Result<(), Box<dyn Error>> {
    let table = client
        .describe_table()
        .table_name(measurement_new::MEASUREMENTS_TABLE)
        .send()
        .await;

    match table {
        Ok(_) => {
            println!(
                "Skipping creation table {}.",
                measurement_new::MEASUREMENTS_TABLE
            );
            return Ok(());
        }
        Err(e)
            if e.as_service_error()
                .is_some_and(|err| err.is_resource_not_found_exception()) =>
        {
            println!("Creating table {}...", measurement_new::MEASUREMENTS_TABLE);
        }
        Err(e) => {
            return Err(e.into());
        }
    };

    let a_series_key = AttributeDefinition::builder()
        .attribute_name(measurement_new::SERIES_KEY)
        .attribute_type(ScalarAttributeType::S)
        .build()?;
    let a_measured_at = AttributeDefinition::builder()
        .attribute_name(measurement_new::MEASURED_AT)
        .attribute_type(ScalarAttributeType::S)
        .build()?;
    let k_series_key = KeySchemaElement::builder()
        .attribute_name(measurement_new::SERIES_KEY)
        .key_type(KeyType::Hash)
        .build()?;
    let k_measured_at = KeySchemaElement::builder()
        .attribute_name(measurement_new::MEASURED_AT)
        .key_type(KeyType::Range)
        .build()?;

    client
        .create_table()
        .table_name(measurement_new::MEASUREMENTS_TABLE)
        .billing_mode(BillingMode::PayPerRequest)
        .attribute_definitions(a_series_key)
        .key_schema(k_series_key)
        .attribute_definitions(a_measured_at)
        .key_schema(k_measured_at)
        .send()
        .await?;

    Ok(())
}

#[cfg(feature = "setup")]
async fn create_table_allowed_units(client: &Client) -> Result<(), Box<dyn Error>> {
    let table_name = allowed_units::ALLOWED_UNITS_TABLE;
    let table = client.describe_table().table_name(table_name).send().await;

    match table {
        Ok(_) => {
            println!("Skipping creation table {}.", table_name);
            return Ok(());
        }
        Err(e)
            if e.as_service_error()
                .is_some_and(|err| err.is_resource_not_found_exception()) =>
        {
            println!("Creating table {}...", table_name);
        }
        Err(e) => {
            return Err(e.into());
        }
    }

    let a_series_key = AttributeDefinition::builder()
        .attribute_name(allowed_units::SERIES_KEY)
        .attribute_type(ScalarAttributeType::S)
        .build()?;
    let k_series_key = KeySchemaElement::builder()
        .attribute_name(allowed_units::SERIES_KEY)
        .key_type(KeyType::Hash)
        .build()?;

    client
        .create_table()
        .table_name(table_name)
        .billing_mode(BillingMode::PayPerRequest)
        .attribute_definitions(a_series_key)
        .key_schema(k_series_key)
        .send()
        .await?;

    Ok(())
}
