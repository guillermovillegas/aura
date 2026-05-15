use crate::dsp::wav::decode_mono;
use crate::error::{AuraError, AuraResult};
use std::sync::Mutex;
use whisper_rs::{FullParams, SamplingStrategy, WhisperContext};

/// Optional global Whisper context state.
///
/// Wraps `Option<WhisperContext>` because the GGML model may not be bundled
/// in dev/early builds. When `None`, `transcribe_audio` returns a
/// `Config` error so the UI can surface a graceful "model missing" message.
pub struct WhisperState(pub Mutex<Option<WhisperContext>>);

#[tauri::command]
pub async fn transcribe_audio(
    state: tauri::State<'_, WhisperState>,
    wav_bytes: Vec<u8>,
) -> AuraResult<String> {
    if wav_bytes.is_empty() {
        return Err(AuraError::Api("empty wav".into()));
    }

    let samples = decode_mono(&wav_bytes, 16_000)?;

    let mut guard = state
        .0
        .lock()
        .map_err(|_| AuraError::Api("whisper lock poisoned".into()))?;

    let ctx = guard
        .as_mut()
        .ok_or_else(|| AuraError::Config("whisper model missing".into()))?;

    let mut whisper_state = ctx
        .create_state()
        .map_err(|e| AuraError::Api(format!("whisper create_state: {e}")))?;

    let params = FullParams::new(SamplingStrategy::Greedy { best_of: 1 });

    whisper_state
        .full(params, &samples)
        .map_err(|e| AuraError::Api(format!("whisper full: {e}")))?;

    let n_segments = whisper_state.full_n_segments();

    let mut out = String::new();
    for i in 0..n_segments {
        let segment = whisper_state
            .get_segment(i)
            .ok_or_else(|| AuraError::Api(format!("whisper segment {i} missing")))?;
        let text = segment
            .to_str_lossy()
            .map_err(|e| AuraError::Api(format!("whisper segment text: {e}")))?;
        out.push_str(&text);
    }

    Ok(out.trim().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn missing_model_returns_config_error() {
        // Simulate the inner branch: when state is None, we expect a Config error.
        let state: Mutex<Option<WhisperContext>> = Mutex::new(None);
        let mut guard = state.lock().unwrap();
        let result: AuraResult<&mut WhisperContext> = guard
            .as_mut()
            .ok_or_else(|| AuraError::Config("whisper model missing".into()));
        match result {
            Err(AuraError::Config(msg)) => assert!(msg.contains("whisper model missing")),
            _ => panic!("expected Config error when model is missing"),
        }
    }
}
