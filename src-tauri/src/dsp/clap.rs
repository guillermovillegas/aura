// CLAP audio embedding (LAION-CLAP via ONNX).
//
// v0.1 scaffolding: the LAION-CLAP ONNX export is not yet bundled in
// `resources/models/clap-audio.onnx`. Until the model is added (and the `ort`
// / `ndarray` deps are pulled in), `Clap::load` returns a Config error and
// `index_one` skips embedding while still persisting metadata. `find_sample`
// falls back to filename-LIKE search (documented in the plan).
//
// When wiring the real inference path, restore the ort-backed implementation
// from `docs/superpowers/plans/2026-05-15-aura-sample-library.md` (Task 3).
use crate::error::{AuraError, AuraResult};
use std::path::Path;

pub struct Clap {
    _private: (),
}

impl Clap {
    pub fn load(model: &Path) -> AuraResult<Self> {
        if !model.exists() {
            return Err(AuraError::Config("clap model missing".into()));
        }
        // Model file is present, but ORT inference is not yet wired up.
        Err(AuraError::Config(
            "clap inference not yet implemented".into(),
        ))
    }

    pub fn embed(&mut self, _audio_48000: &[f32]) -> AuraResult<Vec<f32>> {
        Err(AuraError::Config(
            "clap inference not yet implemented".into(),
        ))
    }
}
