mod commands;
mod dsp;
mod error;
mod storage;

use commands::llm::llm_call;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![llm_call])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
