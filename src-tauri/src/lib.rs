pub mod commands;
mod dsp;
pub mod error;
mod storage;

use commands::capture::{analyze_capture, ModelState};
use commands::freesound::freesound_search;
use commands::keychain::{keychain_delete, keychain_get, keychain_set};
use commands::library::{find_sample, get_sample_embedding, index_folders, LibState};
use commands::llm::llm_call;
use commands::osc::osc_send;
use commands::probe::{
    clear_probe_file, read_ack, read_device_introspect_probe, read_drum_pads_probe,
    read_health_probe, read_param_probe, read_track_info_probe, read_tracks_probe,
};
use commands::project::read_session_state_probe;
use commands::install_amxd::install_amxd;
use commands::knowledge::{index_knowledge, list_knowledge, search_knowledge};
use commands::chat_traces::{clear_chat_traces, list_chat_traces, log_chat_trace};
use commands::presets::{index_live_presets, search_live_presets};
use commands::discovery::{detect_sample_libraries, list_indexed_folders};
use commands::sample_watcher::{start_sample_watcher, new_state as new_watcher_state};
use commands::session_refs::{
    add_session_reference, clear_session_references, list_session_references,
};
use commands::splice::splice_search;
use commands::max_log::{clear_max_log, read_max_log};
use commands::transcribe::{transcribe_audio, WhisperState};
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .setup(|app| {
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

            let app_dir = app
                .path()
                .app_data_dir()
                .map_err(|e| format!("Aura could not resolve its app-data directory ({e})."))?;
            std::fs::create_dir_all(&app_dir).ok();
            let db_path = app_dir.join("aura.db");
            // Surface an actionable error instead of panicking the whole app:
            // a locked or unwritable DB shouldn't crash to a blank window.
            let db = storage::db::Db::open(&db_path).map_err(|e| {
                format!(
                    "Aura could not open its database at {} ({e}). \
                     Another Aura instance may be running, or the folder isn't writable.",
                    db_path.display()
                )
            })?;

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

            let whisper = app
                .path()
                .resolve(
                    "resources/models/whisper-base.en.bin",
                    tauri::path::BaseDirectory::Resource,
                )
                .ok()
                .and_then(|path| {
                    match whisper_rs::WhisperContext::new_with_params(
                        path.to_string_lossy().as_ref(),
                        whisper_rs::WhisperContextParameters::default(),
                    ) {
                        Ok(ctx) => Some(ctx),
                        Err(e) => {
                            eprintln!(
                                "[aura] whisper model not loaded ({e}); transcription disabled."
                            );
                            None
                        }
                    }
                });
            app.manage(WhisperState(Mutex::new(whisper)));

            app.manage(new_watcher_state());

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            llm_call,
            analyze_capture,
            index_folders,
            find_sample,
            get_sample_embedding,
            freesound_search,
            keychain_set,
            keychain_get,
            keychain_delete,
            transcribe_audio,
            osc_send,
            read_param_probe,
            read_tracks_probe,
            read_track_info_probe,
            read_health_probe,
            read_drum_pads_probe,
            read_device_introspect_probe,
            read_ack,
            clear_probe_file,
            install_amxd,
            index_knowledge,
            list_knowledge,
            search_knowledge,
            log_chat_trace,
            list_chat_traces,
            clear_chat_traces,
            index_live_presets,
            search_live_presets,
            detect_sample_libraries,
            list_indexed_folders,
            start_sample_watcher,
            splice_search,
            read_session_state_probe,
            add_session_reference,
            list_session_references,
            clear_session_references,
            read_max_log,
            clear_max_log
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
