use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct FreesoundReq {
    pub api_key: String,
    pub query: String,
    pub limit: usize,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FreesoundResult {
    pub id: i64,
    pub name: String,
    pub preview_hq: String,
    pub duration: f64,
    pub license: String,
}

#[tauri::command]
pub async fn freesound_search(req: FreesoundReq) -> AuraResult<Vec<FreesoundResult>> {
    if req.api_key.is_empty() {
        return Err(AuraError::Config("no Freesound key".into()));
    }
    let client = reqwest::Client::new();
    let resp = client
        .get("https://freesound.org/apiv2/search/text/")
        .query(&[
            ("query", req.query.as_str()),
            ("page_size", &req.limit.to_string()),
            ("fields", "id,name,duration,license,previews"),
        ])
        .header("Authorization", format!("Token {}", req.api_key))
        .send()
        .await?;
    if !resp.status().is_success() {
        return Err(AuraError::Api(format!("freesound: {}", resp.status())));
    }
    let v: serde_json::Value = resp.json().await?;
    let arr = v
        .get("results")
        .and_then(|r| r.as_array())
        .cloned()
        .unwrap_or_default();
    Ok(arr
        .into_iter()
        .filter_map(|r| {
            let id = r.get("id")?.as_i64()?;
            let name = r.get("name")?.as_str()?.to_string();
            let duration = r.get("duration")?.as_f64()?;
            let license = r.get("license")?.as_str()?.to_string();
            let preview = r
                .get("previews")?
                .get("preview-hq-mp3")?
                .as_str()?
                .to_string();
            Some(FreesoundResult {
                id,
                name,
                duration,
                license,
                preview_hq: preview,
            })
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn missing_key_errors() {
        let r = freesound_search(FreesoundReq {
            api_key: "".into(),
            query: "kick".into(),
            limit: 5,
        })
        .await;
        assert!(matches!(r, Err(AuraError::Config(_))));
    }
}
