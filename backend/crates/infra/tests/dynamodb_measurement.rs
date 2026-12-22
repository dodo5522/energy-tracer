use layer_infra::{DynamoDbConnector, DynamoDbEnvConnector};

#[tokio::test]
async fn test_dynamodb_connector() -> Result<(), String> {
    let env = DynamoDbEnvConnector::new().map_err(|e| format!("{}", e))?;
    let db = DynamoDbConnector::new(env.url, env.port, None);
    println!("endpoint: {}", db.endpoint);
    let client = db.get_client().await;
    let a = client
        .list_tables()
        .send()
        .await
        .map_err(|e| format!("{}", e))?;
    println!("got table list: {:?}", a);
    Ok(())
}
