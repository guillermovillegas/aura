mod commands;
mod dsp;
mod error;
mod storage;

use commands::freesound::freesound_search;
use commands::library::{find_sample, index_folders, LibState};
use commands::llm::llm_call;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let app_dir = app
                .path()
                .app_data_dir()
                .expect("app data dir");
            std::fs::create_dir_all(&app_dir).ok();
            let db = storage::db::Db::open(&app_dir.join("aura.db")).expect("open db");

            // CLAP model is optional — if the bundled ONNX is absent, indexing
            // still records metadata and find_sample falls back to filename
            // search.
            let clap = match app
                .path()
                .resolve("resources/models/clap-audio.onnx", tauri::path::BaseDirectory::Resource)
            {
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
            index_folders,
            find_sample,
            freesound_search
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
