mod commands;
mod dsp;
mod error;

use commands::capture::{analyze_capture, ModelState};
use commands::llm::llm_call;
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Try to load the Basic Pitch ONNX model. Failure is non-fatal:
            // the renderer can still hit analyze_capture for onset/voice-kind
            // detection — only melodic transcription will be empty.
            let model = app
                .path()
                .resolve(
                    "resources/models/basic-pitch.onnx",
                    tauri::path::BaseDirectory::Resource,
                )
                .ok()
                .and_then(|path| match dsp::basic_pitch::BasicPitch::load(&path) {
                    Ok(bp) => Some(bp),
                    Err(e) => {
                        eprintln!(
                            "[aura] basic-pitch model not loaded ({e}); pitch inference disabled."
                        );
                        None
                    }
                });
            app.manage(ModelState(Mutex::new(model)));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![llm_call, analyze_capture])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
