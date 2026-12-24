use crate::DynamoDbEnvConnector;
use aws_sdk_dynamodb::Client;

#[derive(Debug, Clone)]
pub struct DynamoDbConnector {
    pub endpoint: String,
    pub region: String,
}

impl DynamoDbConnector {
    pub fn new(env: DynamoDbEnvConnector) -> Self {
        Self {
            endpoint: format!("{}:{}", env.url, env.port),
            region: env.region.unwrap_or_else(|| "ap-northeast-1".to_string()),
        }
    }

    ///　Get a DynamoDB client configured with the specified endpoint URL and port.
    ///
    /// # Returns
    /// A `Client` instance that can be used to interact with DynamoDB.
    pub async fn get_client(&self) -> Client {
        let config = aws_config::defaults(aws_config::BehaviorVersion::v2026_12_14())
            .region(aws_config::Region::new(self.region.to_owned()))
            .test_credentials()
            .endpoint_url(self.endpoint.to_owned())
            .load()
            .await;
        Client::new(&config)
    }
}
