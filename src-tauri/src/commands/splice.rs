//! Splice catalog search — anonymous GraphQL passthrough.
//!
//! Hits Splice's public-but-undocumented surfaces-graphql endpoint that the
//! splice.com web app uses for sample search. No auth, no API key. Returns
//! catalog metadata only: name, BPM, key, duration, tags, and a sample-page
//! URL the user can open in Live's Splice browser.
//!
//! **ToS-safe surface.** The endpoint also returns presigned S3 audition
//! preview URLs (`files[].url`); we intentionally do NOT request that field
//! and do NOT surface anything beyond the catalog metadata. Splice's preview
//! audio is the paid-product audition tier — re-exposing it via Aura would
//! re-distribute paid content. Users grab samples through Live's native
//! Splice browser; the filesystem watcher auto-indexes downloads.
//!
//! Endpoint research: `docs/research/splice-catalog-access.md`.

use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};
use std::time::Duration;

const ENDPOINT: &str = "https://surfaces-graphql.splice.com/graphql";
const USER_AGENT: &str = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) \
    AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const DEFAULT_PAGE_SIZE: u32 = 20;
const MAX_PAGE_SIZE: u32 = 50;

/// Catalog hit surfaced to the agent. Metadata + link-out only.
/// Notable omissions: no preview audio URL, no S3 download path. See the
/// module-level ToS note.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct SpliceHit {
    pub name: String,
    pub bpm: Option<f32>,
    pub key: Option<String>,
    pub duration_ms: Option<u32>,
    pub tags: Vec<String>,
    pub sample_url: String,
    pub provider: String,
}

#[tauri::command]
pub async fn splice_search(
    query: String,
    page_size: Option<u32>,
) -> AuraResult<Vec<SpliceHit>> {
    let size = page_size
        .unwrap_or(DEFAULT_PAGE_SIZE)
        .clamp(1, MAX_PAGE_SIZE);
    let body = build_query(&query, size);

    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|e| AuraError::Network(e.to_string()))?;

    let resp = client
        .post(ENDPOINT)
        .header("Content-Type", "application/json")
        .header("Origin", "https://splice.com")
        .header("User-Agent", USER_AGENT)
        .body(body)
        .send()
        .await?;

    if !resp.status().is_success() {
        return Err(AuraError::Api(format!("splice: HTTP {}", resp.status())));
    }

    let text = resp
        .text()
        .await
        .map_err(|e| AuraError::Network(e.to_string()))?;

    parse_response(&text)
}

/// Build the GraphQL request body. Kept narrow on purpose: we ask only for
/// catalog metadata fields. Even though `files{url}` would return presigned
/// preview URLs, we don't request it — ToS-safe surface only.
fn build_query(query: &str, page_size: u32) -> String {
    // GraphQL query as a single-line string. The escaped quotes inline the
    // query slug into the filter literal; the page_size goes into pagination.
    let escaped = query.replace('\\', "\\\\").replace('"', "\\\"");
    let gql = format!(
        "{{ assetsSearch(filter: {{ asset_type_slug: sample, query: \"{escaped}\" }}, \
         pagination: {{ limit: {page_size} }}) {{ \
         items {{ ... on SampleAsset {{ uuid name bpm key duration tags {{ label }} }} }} \
         response_metadata {{ records }} }} }}"
    );
    let payload = serde_json::json!({ "query": gql });
    payload.to_string()
}

#[derive(Debug, Deserialize)]
struct GqlEnvelope {
    data: Option<GqlData>,
    #[serde(default)]
    errors: Vec<serde_json::Value>,
}

#[derive(Debug, Deserialize)]
struct GqlData {
    #[serde(rename = "assetsSearch")]
    assets_search: Option<AssetsSearch>,
}

#[derive(Debug, Deserialize)]
struct AssetsSearch {
    #[serde(default)]
    items: Vec<RawItem>,
}

#[derive(Debug, Deserialize)]
struct RawItem {
    // uuid drives the sample-page URL; missing means we can't link out so we
    // drop the row.
    uuid: Option<String>,
    name: Option<String>,
    bpm: Option<serde_json::Value>,
    key: Option<String>,
    duration: Option<serde_json::Value>,
    #[serde(default)]
    tags: Vec<RawTag>,
    // NOTE: we deliberately do NOT deserialize `files` here. Splice's API
    // returns presigned S3 preview URLs in that field; pulling them into our
    // struct (even transiently) makes accidental surfacing too easy. See the
    // module-level ToS note.
}

#[derive(Debug, Deserialize)]
struct RawTag {
    label: Option<String>,
}

fn parse_response(text: &str) -> AuraResult<Vec<SpliceHit>> {
    let env: GqlEnvelope = serde_json::from_str(text)
        .map_err(|e| AuraError::Api(format!("splice: parse: {e}")))?;

    if !env.errors.is_empty() {
        return Err(AuraError::Api(format!("splice: graphql errors: {:?}", env.errors)));
    }

    let items = env
        .data
        .and_then(|d| d.assets_search)
        .map(|a| a.items)
        .unwrap_or_default();

    Ok(items.into_iter().filter_map(item_to_hit).collect())
}

fn item_to_hit(raw: RawItem) -> Option<SpliceHit> {
    let uuid = raw.uuid?;
    let name = raw.name?;
    let bpm = raw.bpm.and_then(json_num_to_f32);
    let duration_ms = raw.duration.and_then(json_num_to_u32);
    let key = raw.key.and_then(format_key);
    let tags = raw
        .tags
        .into_iter()
        .filter_map(|t| t.label)
        .collect::<Vec<_>>();
    let sample_url = format!("https://splice.com/sounds/sample/{uuid}");
    Some(SpliceHit {
        name,
        bpm,
        key,
        duration_ms,
        tags,
        sample_url,
        provider: "splice".to_string(),
    })
}

fn json_num_to_f32(v: serde_json::Value) -> Option<f32> {
    v.as_f64().map(|f| f as f32).or_else(|| v.as_i64().map(|i| i as f32))
}

fn json_num_to_u32(v: serde_json::Value) -> Option<u32> {
    v.as_u64()
        .map(|u| u as u32)
        .or_else(|| v.as_i64().and_then(|i| if i >= 0 { Some(i as u32) } else { None }))
        .or_else(|| v.as_f64().map(|f| f.max(0.0) as u32))
}

/// Splice returns single-letter root keys (lowercase) like "c" / "f#m" /
/// "cm". Normalize to a human-readable "C minor" / "F# minor" / "C major"
/// shape. If the input is empty or unrecognized, drop it.
fn format_key(raw: String) -> Option<String> {
    let s = raw.trim();
    if s.is_empty() {
        return None;
    }
    // Detect minor suffix ("m"). Splice uses "cm" for C minor, "c" for C
    // major in observed responses.
    let (root, is_minor) = if let Some(stripped) = s.strip_suffix('m') {
        (stripped, true)
    } else if let Some(stripped) = s.strip_suffix("min") {
        (stripped, true)
    } else if let Some(stripped) = s.strip_suffix("maj") {
        (stripped, false)
    } else {
        (s, false)
    };
    if root.is_empty() {
        return None;
    }
    let mut chars = root.chars();
    let first = chars.next()?.to_ascii_uppercase();
    let rest: String = chars.collect();
    let mode = if is_minor { "minor" } else { "major" };
    Some(format!("{first}{rest} {mode}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Recorded response from a real `query: "amapiano"` call. Trimmed to
    /// two items and stripped of any `files`/preview fields so the test
    /// fixture itself is ToS-safe (no preview URLs in source tree).
    const FIXTURE: &str = r#"{
      "data": {
        "assetsSearch": {
          "items": [
            {
              "uuid": "91bb3fd4-49b4-4fe1-bc0e-7a12e8a773c2",
              "name": "AudeoBox_-_Amapiano/Loops/Melodic_Loops/AB_AP_Fantastic_115_Melodic_Loop_Benoni_Cm.wav",
              "bpm": 115,
              "key": "cm",
              "duration": 16700,
              "tags": [{"label": "amapiano"}, {"label": "songstarters"}]
            },
            {
              "uuid": "00000000-0000-0000-0000-000000000002",
              "name": "Amapiano_Log_Drum_Am.wav",
              "bpm": 112,
              "key": "a",
              "duration": 4200,
              "tags": [{"label": "log drum"}]
            }
          ],
          "response_metadata": {"records": 14630}
        }
      }
    }"#;

    #[test]
    fn parses_recorded_fixture() {
        let hits = parse_response(FIXTURE).expect("fixture parses");
        assert_eq!(hits.len(), 2);
        let first = &hits[0];
        assert_eq!(first.provider, "splice");
        assert_eq!(
            first.sample_url,
            "https://splice.com/sounds/sample/91bb3fd4-49b4-4fe1-bc0e-7a12e8a773c2"
        );
        assert_eq!(first.bpm, Some(115.0));
        assert_eq!(first.key.as_deref(), Some("C minor"));
        assert_eq!(first.duration_ms, Some(16700));
        assert!(first.tags.iter().any(|t| t == "amapiano"));
        assert_eq!(hits[1].key.as_deref(), Some("A major"));
    }

    #[test]
    fn rejects_graphql_errors() {
        let body = r#"{"errors":[{"message":"bad query"}]}"#;
        let r = parse_response(body);
        assert!(matches!(r, Err(AuraError::Api(_))));
    }

    #[test]
    fn handles_missing_uuid() {
        let body = r#"{"data":{"assetsSearch":{"items":[{"name":"x","bpm":120,"tags":[]}]}}}"#;
        let hits = parse_response(body).unwrap();
        assert!(hits.is_empty(), "items without uuid are dropped");
    }

    #[test]
    fn builds_query_escapes_quotes() {
        let body = build_query("kick \"deep\"", 5);
        // Inner quotes around "deep" are escaped twice: once into the GQL
        // string literal (\\\"), once for JSON serialization (\\\\\\\").
        assert!(body.contains(r#"\"kick \\\"deep\\\"\""#), "body: {body}");
        assert!(body.contains("limit: 5"));
        assert!(body.contains("asset_type_slug: sample"));
        // Critical ToS check: we never request the files{url} field.
        assert!(!body.contains("files"), "must not request files/preview URLs");
    }

    #[test]
    fn clamps_page_size() {
        let body = build_query("x", 9999);
        // build_query itself doesn't clamp — the entrypoint does. Sanity:
        // confirm the entrypoint clamp constant matches expectations.
        assert_eq!(MAX_PAGE_SIZE, 50);
        assert!(body.contains("limit: 9999"));
    }

    #[tokio::test]
    #[ignore]
    async fn splice_live() {
        // Run with: `cargo test -p aura_lib -- --ignored splice_live`
        let hits = splice_search("amapiano".to_string(), Some(5))
            .await
            .expect("live splice call");
        assert!(!hits.is_empty(), "expected at least one hit for 'amapiano'");
        for h in &hits {
            assert_eq!(h.provider, "splice");
            assert!(h.sample_url.starts_with("https://splice.com/sounds/sample/"));
        }
    }
}
