use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct AnalyzeRequest {
    pub wav_bytes: Vec<u8>,
    pub session_tempo: f32,
    pub session_key_root: String,
    pub session_mode: String,
}

#[derive(Debug, Serialize)]
pub struct AnalyzeResult {
    pub kind: String, // hum | sing | beatbox | unknown
    pub notes: Vec<NoteEvent>,
    pub onsets: Vec<f32>, // seconds
}

#[derive(Debug, Serialize)]
pub struct NoteEvent {
    pub pitch_midi: u8,
    pub start: f32, // seconds
    pub length: f32,
    pub velocity: f32,
}

#[tauri::command]
pub async fn analyze_capture(req: AnalyzeRequest) -> AuraResult<AnalyzeResult> {
    if req.wav_bytes.is_empty() {
        return Err(AuraError::Api("empty wav".into()));
    }
    // Stub: real implementation in Task 8 (Basic Pitch + pipeline).
    Ok(AnalyzeResult {
        kind: "unknown".into(),
        notes: vec![],
        onsets: vec![],
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn rejects_empty() {
        let r = analyze_capture(AnalyzeRequest {
            wav_bytes: vec![],
            session_tempo: 120.0,
            session_key_root: "C".into(),
            session_mode: "minor".into(),
        })
        .await;
        assert!(r.is_err());
    }
}
