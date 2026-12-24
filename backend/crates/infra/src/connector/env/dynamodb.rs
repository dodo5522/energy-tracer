use super::traits::EnvReader;
use crate::errors::InfraError;

#[derive(Debug, Clone)]
pub struct DynamoDbEnvConnector {
    pub url: String,
    pub port: u16,
    pub region: Option<String>,
}

impl EnvReader for DynamoDbEnvConnector {}
impl DynamoDbEnvConnector {
    pub fn new() -> Result<Self, InfraError> {
        Ok(Self {
            url: Self::read_env("DB_NOSQL_URL")?,
            port: Self::read_env("DB_NOSQL_PORT")?,
            region: Self::read_optional_env("REGION")?,
        })
    }
}
