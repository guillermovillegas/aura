mod commands;
mod dsp;
mod error;
mod storage;

use commands::capture::{analyze_capture, ModelState};
use commands::freesound::freesound_search;
use commands::library::{find_sample, index_folders, LibState};
use commands::llm::llm_call;
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            // Basic Pitch model — optional, non-fatal if missing.
            let bp_model = app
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
            app.manage(ModelState(Mutex::new(bp_model)));

            // Library DB + CLAP model — DB required, CLAP optional.
            let app_dir = app.path().app_data_dir().expect("app data dir");
            std::fs::create_dir_all(&app_dir).ok();
            let db = storage::db::Db::open(&app_dir.join("aura.db")).expect("open db");

            let clap = match app.path().resolve(
                "resources/models/clap-audio.onnx",
                tauri::path::BaseDirectory::Resource,
            ) {
                Ok(p) => dsp::clap::Clap::load(&p).ok(),
                Err(_) => None,
            };

            app.manage(LibState {
                db,
                clap: std::sync::Mutex::new(clap),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            llm_call,
            analyze_capture,
            index_folders,
            find_sample,
            freesound_search
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
