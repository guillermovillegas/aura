use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Error, Serialize)]
#[serde(tag = "kind", content = "message")]
pub enum AuraError {
    #[error("network: {0}")]
    Network(String),
    #[error("api: {0}")]
    Api(String),
    #[error("config: {0}")]
    Config(String),
}

impl From<reqwest::Error> for AuraError {
    fn from(e: reqwest::Error) -> Self {
        AuraError::Network(e.to_string())
    }
}

pub type AuraResult<T> = Result<T, AuraError>;
