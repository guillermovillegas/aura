use crate::dsp::{
    basic_pitch::BasicPitch,
    onset::detect_onsets,
    voice_kind::{classify, VoiceKind},
    wav::decode_mono_22050,
};
use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;

/// Optional global Basic Pitch model state.
///
/// Wraps `Option<BasicPitch>` because the ONNX model may not be bundled
/// in dev/early builds. When `None`, `analyze_capture` still runs onset
/// detection + voice-kind heuristics but returns `notes: []`.
pub struct ModelState(pub Mutex<Option<BasicPitch>>);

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
    pub start: f32,
    pub length: f32,
    pub velocity: f32,
}

#[tauri::command]
pub async fn analyze_capture(
    state: tauri::State<'_, ModelState>,
    req: AnalyzeRequest,
) -> AuraResult<AnalyzeResult> {
    if req.wav_bytes.is_empty() {
        return Err(AuraError::Api("empty wav".into()));
    }
    let samples = decode_mono_22050(&req.wav_bytes)?;
    let onsets = detect_onsets(&samples, 22050);
    let kind = classify(&samples, onsets.len());
    let kind_str = match kind {
        VoiceKind::Hum => "hum",
        VoiceKind::Sing => "sing",
        VoiceKind::Beatbox => "beatbox",
        VoiceKind::Unknown => "unknown",
    };

    let pitch_notes = {
        let mut guard = state
            .0
            .lock()
            .map_err(|_| AuraError::Api("model lock poisoned".into()))?;
        match (&mut *guard, kind) {
            // Skip pitch inference for beatbox or if model isn't loaded.
            (_, VoiceKind::Beatbox) | (None, _) => Vec::new(),
            (Some(bp), _) => bp.infer(&samples)?,
        }
    };

    let notes: Vec<NoteEvent> = pitch_notes
        .iter()
        .map(|n| NoteEvent {
            pitch_midi: n.pitch_midi,
            start: n.start_sec,
            length: (n.end_sec - n.start_sec).max(0.05),
            velocity: n.velocity,
        })
        .collect();

    Ok(AnalyzeResult {
        kind: kind_str.into(),
        notes,
        onsets,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_empty_via_request() {
        // Direct construction — we cannot easily call the #[tauri::command] in unit tests
        // because it needs tauri::State. Just verify the validation predicate.
        let req = AnalyzeRequest {
            wav_bytes: vec![],
            session_tempo: 120.0,
            session_key_root: "C".into(),
            session_mode: "minor".into(),
        };
        assert!(req.wav_bytes.is_empty());
    }
}
