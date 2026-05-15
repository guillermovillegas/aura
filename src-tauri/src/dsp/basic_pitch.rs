use crate::error::{AuraError, AuraResult};
use ort::{session::Session, value::TensorRef};
use ndarray::Array4;
use std::path::Path;

pub struct BasicPitch {
    session: Session,
}

#[derive(Debug, Clone)]
pub struct PitchNote {
    pub pitch_midi: u8,
    pub start_sec: f32,
    pub end_sec: f32,
    pub velocity: f32,
}

impl BasicPitch {
    /// Load the Basic Pitch ONNX model from disk.
    ///
    /// If the file does not exist, returns `AuraError::Config("model file missing")` —
    /// callers should handle this gracefully (analyze_capture returns kind="unknown" + empty notes).
    pub fn load(model_path: &Path) -> AuraResult<Self> {
        if !model_path.exists() {
            return Err(AuraError::Config(format!(
                "model file missing: {}",
                model_path.display()
            )));
        }
        // Reject the bundled placeholder so we don't try to parse a non-ONNX file.
        if let Ok(meta) = std::fs::metadata(model_path) {
            if meta.len() < 1024 {
                return Err(AuraError::Config(format!(
                    "model file missing (placeholder only): {}",
                    model_path.display()
                )));
            }
        }
        let session = Session::builder()
            .map_err(|e| AuraError::Api(format!("ort builder: {e}")))?
            .commit_from_file(model_path)
            .map_err(|e| AuraError::Api(format!("ort load: {e}")))?;
        Ok(Self { session })
    }

    pub fn infer(&mut self, audio_22050: &[f32]) -> AuraResult<Vec<PitchNote>> {
        let n = audio_22050.len();
        if n < 22050 {
            return Ok(vec![]);
        }
        let input = Array4::from_shape_vec((1, 1, 1, n), audio_22050.to_vec())
            .map_err(|e| AuraError::Api(format!("shape: {e}")))?;
        let tensor = TensorRef::from_array_view(&input)
            .map_err(|e| AuraError::Api(format!("tensor: {e}")))?;
        let outputs = self
            .session
            .run(ort::inputs![tensor])
            .map_err(|e| AuraError::Api(format!("run: {e}")))?;
        let (shape, data) = outputs[0]
            .try_extract_tensor::<f32>()
            .map_err(|e| AuraError::Api(format!("extract: {e}")))?;
        let dims = shape.as_ref();
        if dims.len() < 4 {
            return Ok(vec![]);
        }
        let t_frames = dims[2] as usize;
        let p_bins = dims[3] as usize;

        // Frame hop: Basic Pitch standard ~ 11.6ms
        let hop_sec = (n as f32 / 22050.0) / t_frames as f32;
        let mut notes = Vec::new();
        let threshold = 0.5;
        for p in 0..p_bins {
            let mut start: Option<usize> = None;
            let mut max_act = 0f32;
            for t in 0..t_frames {
                let v = data[t * p_bins + p];
                if v > threshold && start.is_none() {
                    start = Some(t);
                    max_act = v;
                } else if v > threshold && start.is_some() {
                    max_act = max_act.max(v);
                } else if v <= threshold && start.is_some() {
                    let s = start.unwrap();
                    let dur = (t - s) as f32 * hop_sec;
                    if dur > 0.04 {
                        notes.push(PitchNote {
                            pitch_midi: (21 + p) as u8, // basic-pitch midi offset = 21 (A0)
                            start_sec: s as f32 * hop_sec,
                            end_sec: t as f32 * hop_sec,
                            velocity: max_act.min(1.0),
                        });
                    }
                    start = None;
                    max_act = 0.0;
                }
            }
        }
        notes.sort_by(|a, b| {
            a.start_sec
                .partial_cmp(&b.start_sec)
                .unwrap_or(std::cmp::Ordering::Equal)
        });
        Ok(notes)
    }
}
