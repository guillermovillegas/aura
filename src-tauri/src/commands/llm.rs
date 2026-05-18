use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct LlmRequest {
    pub api_key: String,
    pub system: String,
    pub messages: Vec<LlmMessage>,
    pub tools: serde_json::Value,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LlmMessage {
    pub role: String,    // "user" | "assistant"
    pub content: serde_json::Value,
}

#[derive(Debug, Serialize)]
pub struct LlmResponse {
    pub content: serde_json::Value,
    pub stop_reason: Option<String>,
    /// Anthropic usage block — passed through verbatim so the frontend
    /// can log token counts to chat_traces without re-parsing.
    pub usage: Option<serde_json::Value>,
    pub model: Option<String>,
}

#[tauri::command]
pub async fn llm_call(req: LlmRequest) -> AuraResult<LlmResponse> {
    if req.api_key.is_empty() {
        return Err(AuraError::Config("missing api key".into()));
    }
    let client = reqwest::Client::new();
    let body = serde_json::json!({
        "model": "claude-opus-4-7",
        "max_tokens": 2048,
        "system": [
            { "type": "text", "text": req.system, "cache_control": { "type": "ephemeral" } }
        ],
        "messages": req.messages,
        "tools": req.tools,
    });
    let resp = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", &req.api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .json(&body)
        .send()
        .await?;

    if !resp.status().is_success() {
        let status = resp.status();
        let text = resp.text().await.unwrap_or_default();
        return Err(AuraError::Api(format!("{}: {}", status, text)));
    }
    let v: serde_json::Value = resp.json().await?;
    Ok(LlmResponse {
        content: v["content"].clone(),
        stop_reason: v["stop_reason"].as_str().map(|s| s.to_string()),
        usage: if v["usage"].is_null() {
            None
        } else {
            Some(v["usage"].clone())
        },
        model: v["model"].as_str().map(|s| s.to_string()),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn missing_key_errors() {
        let req = LlmRequest { api_key: "".into(), system: "x".into(), messages: vec![], tools: serde_json::json!([]) };
        let r = llm_call(req).await;
        assert!(r.is_err());
    }
}
