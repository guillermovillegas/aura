// CLAP audio embedding (LAION-CLAP via ONNX).
//
// Real `ort`-based inference. When the ONNX file is absent or a tiny
// placeholder, `Clap::load` returns `AuraError::Config(...)` so the library
// indexer can soft-fail (persist metadata, skip embedding, fall back to
// filename-LIKE search). See `docs/research/scaffolding-notes.md` for the
// model-bundling story.
use crate::error::{AuraError, AuraResult};
use ndarray::Array2;
use ort::{session::Session, value::TensorRef};
use std::path::Path;

/// Fixed 10-second window at 48kHz mono.
const CLAP_SAMPLES: usize = 480_000;

pub struct Clap {
    session: Session,
}

impl Clap {
    /// Load the LAION-CLAP audio-encoder ONNX model from disk.
    ///
    /// If the file does not exist (or is a tiny placeholder), returns
    /// `AuraError::Config("clap model missing: <path>")` — callers handle
    /// this gracefully (library indexer skips embedding).
    pub fn load(model: &Path) -> AuraResult<Self> {
        if !model.exists() {
            return Err(AuraError::Config(format!(
                "clap model missing: {}",
                model.display()
            )));
        }
        if let Ok(meta) = std::fs::metadata(model) {
            if meta.len() < 1024 {
                return Err(AuraError::Config(format!(
                    "clap model missing (placeholder only): {}",
                    model.display()
                )));
            }
        }
        let session = Session::builder()
            .map_err(|e| AuraError::Api(format!("ort builder: {e}")))?
            .commit_from_file(model)
            .map_err(|e| AuraError::Api(format!("ort load: {e}")))?;
        Ok(Self { session })
    }

    /// Embed a mono 48kHz audio buffer into a 512-dim vector.
    ///
    /// Pads or truncates `audio_48000` to exactly 10 seconds (480_000 samples).
    pub fn embed(&mut self, audio_48000: &[f32]) -> AuraResult<Vec<f32>> {
        let mut buf = vec![0f32; CLAP_SAMPLES];
        let n = audio_48000.len().min(CLAP_SAMPLES);
        buf[..n].copy_from_slice(&audio_48000[..n]);

        let input = Array2::from_shape_vec((1, CLAP_SAMPLES), buf)
            .map_err(|e| AuraError::Api(format!("shape: {e}")))?;
        let tensor = TensorRef::from_array_view(&input)
            .map_err(|e| AuraError::Api(format!("tensor: {e}")))?;
        let outputs = self
            .session
            .run(ort::inputs![tensor])
            .map_err(|e| AuraError::Api(format!("run: {e}")))?;
        let (_shape, data) = outputs[0]
            .try_extract_tensor::<f32>()
            .map_err(|e| AuraError::Api(format!("extract: {e}")))?;
        Ok(data.to_vec())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn missing_file_returns_config_error() {
        let result = Clap::load(Path::new("/tmp/definitely_not_a_model.onnx"));
        match result {
            Err(AuraError::Config(_)) => {}
            Err(e) => panic!("expected Config error, got {:?}", e),
            Ok(_) => panic!("expected Config error, got Ok"),
        }
    }
}
