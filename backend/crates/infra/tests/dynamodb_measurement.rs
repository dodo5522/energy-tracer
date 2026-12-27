use aws_sdk_dynamodb::Client;
use chrono::{TimeZone, Utc};
use layer_domain::entity::{NewMeasurementEntity, NewMeasurementFetchingOptionEntity};
use layer_infra::{
    DynamoDbConnector, DynamoDbEnvConnector, repository::measurement_new::MeasurementRepository,
};
use layer_use_case::interface::MeasurementRepositoryTrait;
use std::error::Error;

async fn client() -> Result<Client, Box<dyn Error>> {
    let env = DynamoDbEnvConnector::new()?;
    let db = DynamoDbConnector::new(env);
    Ok(db.get_client().await)
}

#[tokio::test]
async fn test_dynamodb() -> Result<(), Box<dyn Error>> {
    let client = client().await?;
    let repo = MeasurementRepository {};
    let entities: Vec<NewMeasurementEntity> = vec![
        NewMeasurementEntity {
            value: 123.4,
            unit_id: 1,
            equipment_id: 2,
            system_id: 3,
            label_id: 4,
            measured_at: Utc.with_ymd_and_hms(2026, 12, 10, 0, 0, 1).unwrap(),
        },
        NewMeasurementEntity {
            value: 234.5,
            unit_id: 1,
            equipment_id: 2,
            system_id: 3,
            label_id: 4,
            measured_at: Utc.with_ymd_and_hms(2026, 12, 10, 0, 0, 2).unwrap(),
        },
    ];

    repo.add(&client, entities).await?;

    let got = repo
        .fetch(
            &client,
            Utc.with_ymd_and_hms(2026, 12, 1, 0, 0, 0).unwrap(),
            Utc.with_ymd_and_hms(2026, 12, 30, 0, 0, 0).unwrap(),
            Some(NewMeasurementFetchingOptionEntity {
                equipment_id: 2,
                system_id: 3,
                label_id: 4,
            }),
        )
        .await?;

    println!("{:?}", got);

    Ok(())
}
