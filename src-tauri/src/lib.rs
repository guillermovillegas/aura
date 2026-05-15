mod commands;
mod error;

use commands::llm::llm_call;
use commands::project::{export_midi, export_stems, load_project, save_project};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            llm_call,
            save_project,
            load_project,
            export_stems,
            export_midi
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
