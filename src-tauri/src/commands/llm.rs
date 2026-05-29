use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct LlmRequest {
    pub api_key: String,
    /// Anthropic model id. Optional for back-compat with older callers;
    /// defaults to the latest Opus when omitted.
    #[serde(default)]
    pub model: Option<String>,
    pub system: String,
    pub messages: Vec<LlmMessage>,
    pub tools: serde_json::Value,
}

/// Allowlist of Anthropic model ids the companion will forward. Keeps a
/// typo in the Settings store from punching through to the API and lets
/// us fall back to a known-good default instead of getting a 404.
const ALLOWED_MODELS: &[&str] = &[
    "claude-opus-4-8",
    // Kept for back-compat with persisted Settings that selected 4-7 before
    // 4-8 shipped; resolve_model still forwards it rather than 404-ing.
    "claude-opus-4-7",
    "claude-sonnet-4-6",
    "claude-haiku-4-5-20251001",
];
// Opus 4.8 is the current default: it fixed the 4.7 tool-calling regressions,
// and Aura is an agentic tool-use app whose hot path is exactly that.
const DEFAULT_MODEL: &str = "claude-opus-4-8";

fn resolve_model(requested: Option<&str>) -> &str {
    match requested {
        Some(m) if ALLOWED_MODELS.contains(&m) => m,
        _ => DEFAULT_MODEL,
    }
}

/// Attach an ephemeral cache breakpoint to the LAST tool so Anthropic caches
/// the large, static tool-schema array as a prefix and re-reads it at a
/// fraction of the cost every turn instead of re-billing all 70+ schemas in
/// full. Combined with the `system` breakpoint below this is the recommended
/// 2-breakpoint tools→system layout. No-op when `tools` isn't a non-empty
/// array (e.g. tests pass `[]`).
fn with_tools_cache(mut tools: serde_json::Value) -> serde_json::Value {
    if let Some(arr) = tools.as_array_mut() {
        if let Some(last) = arr.last_mut() {
            if let Some(obj) = last.as_object_mut() {
                obj.insert(
                    "cache_control".to_string(),
                    serde_json::json!({ "type": "ephemeral" }),
                );
            }
        }
    }
    tools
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
    let model = resolve_model(req.model.as_deref());
    let tools = with_tools_cache(req.tools.clone());
    let body = serde_json::json!({
        "model": model,
        // 2048 truncated multi-track builds mid-tool-call. 8192 gives the
        // agent room to plan + emit several tool calls in one response.
        "max_tokens": 8192,
        "system": [
            { "type": "text", "text": req.system, "cache_control": { "type": "ephemeral" } }
        ],
        "messages": req.messages,
        "tools": tools,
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
        // The raw provider body can be large and is mostly noise; truncate it
        // and map the common status codes to short, actionable messages so the
        // chat UI shows something useful instead of a wall of JSON.
        let raw = resp.text().await.unwrap_or_default();
        let snippet: String = raw.chars().take(300).collect();
        let msg = match status.as_u16() {
            401 => "Anthropic rejected the API key (401). Check your key in Settings.".to_string(),
            429 => "Anthropic rate limit reached (429). Wait a moment and retry.".to_string(),
            529 => "Anthropic is temporarily overloaded (529). Retry shortly.".to_string(),
            500..=599 => format!("Anthropic server error ({status}). Retry shortly. {snippet}"),
            _ => format!("Anthropic request failed ({status}): {snippet}"),
        };
        return Err(AuraError::Api(msg));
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
        let req = LlmRequest {
            api_key: "".into(),
            model: None,
            system: "x".into(),
            messages: vec![],
            tools: serde_json::json!([]),
        };
        let r = llm_call(req).await;
        assert!(r.is_err());
    }

    #[test]
    fn resolve_model_passes_allowed_ids() {
        assert_eq!(resolve_model(Some("claude-opus-4-8")), "claude-opus-4-8");
        assert_eq!(resolve_model(Some("claude-opus-4-7")), "claude-opus-4-7");
        assert_eq!(resolve_model(Some("claude-sonnet-4-6")), "claude-sonnet-4-6");
        assert_eq!(
            resolve_model(Some("claude-haiku-4-5-20251001")),
            "claude-haiku-4-5-20251001"
        );
    }

    #[test]
    fn resolve_model_falls_back_for_unknown_or_missing() {
        assert_eq!(resolve_model(None), DEFAULT_MODEL);
        assert_eq!(resolve_model(None), "claude-opus-4-8");
        assert_eq!(resolve_model(Some("gpt-4")), DEFAULT_MODEL);
        assert_eq!(resolve_model(Some("")), DEFAULT_MODEL);
    }

    #[test]
    fn with_tools_cache_marks_last_tool() {
        let tools = serde_json::json!([
            { "name": "a" },
            { "name": "b" },
        ]);
        let out = with_tools_cache(tools);
        let arr = out.as_array().unwrap();
        // Only the LAST tool gets the breakpoint (caches the whole prefix).
        assert!(arr[0].get("cache_control").is_none());
        assert_eq!(
            arr[1]["cache_control"]["type"].as_str(),
            Some("ephemeral")
        );
    }

    #[test]
    fn with_tools_cache_is_noop_on_empty_or_nonarray() {
        assert_eq!(with_tools_cache(serde_json::json!([])), serde_json::json!([]));
        assert_eq!(
            with_tools_cache(serde_json::json!({"k": 1})),
            serde_json::json!({"k": 1})
        );
    }
}
