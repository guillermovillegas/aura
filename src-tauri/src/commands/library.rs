use crate::dsp::{analysis::features, clap::Clap, wav::decode_mono_22050};
use crate::error::{AuraError, AuraResult};
use crate::storage::db::{Db, SampleRow};
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};
use uuid::Uuid;
use walkdir::WalkDir;

/// Shared library state: indexed-sample DB + an optional CLAP encoder.
/// The encoder is optional so the app boots without a bundled ONNX model;
/// `index_one` simply skips the embedding step when it's absent.
pub struct LibState {
    pub db: Db,
    pub clap: Mutex<Option<Clap>>,
}

#[derive(Debug, Deserialize)]
pub struct IndexFoldersReq {
    pub folders: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct IndexProgress {
    pub scanned: usize,
    pub indexed: usize,
    pub errors: usize,
}

#[tauri::command]
pub async fn index_folders(
    state: tauri::State<'_, LibState>,
    req: IndexFoldersReq,
) -> AuraResult<IndexProgress> {
    index_folders_inner(&state, &req.folders)
}

/// Synchronous indexer reusable from background tasks (e.g. the Splice
/// filesystem watcher). Takes a slice of folder roots and walks each one,
/// inserting any new audio file into the samples DB. Idempotent: the path
/// column is UNIQUE so re-indexing a folder is cheap.
pub fn index_folders_inner(
    state: &LibState,
    folders: &[String],
) -> AuraResult<IndexProgress> {
    let mut scanned = 0usize;
    let mut indexed = 0usize;
    let mut errors = 0usize;
    let exts = ["wav", "aiff", "aif", "mp3", "flac"];

    for folder in folders {
        for entry in WalkDir::new(folder).into_iter().filter_map(Result::ok) {
            if !entry.file_type().is_file() {
                continue;
            }
            let p = entry.path();
            let ext = p
                .extension()
                .and_then(|s| s.to_str())
                .map(|s| s.to_lowercase())
                .unwrap_or_default();
            if !exts.contains(&ext.as_str()) {
                continue;
            }
            scanned += 1;
            match index_one_sync(state, p) {
                Ok(_) => indexed += 1,
                Err(_) => errors += 1,
            }
        }
    }
    Ok(IndexProgress {
        scanned,
        indexed,
        errors,
    })
}

fn index_one_sync(state: &LibState, path: &Path) -> AuraResult<()> {
    let bytes = std::fs::read(path).map_err(|e| AuraError::Api(format!("read: {e}")))?;
    let mono = decode_mono_22050(&bytes)?;
    let feats = features(&mono, 22050);

    let id = Uuid::new_v4().to_string();
    let row = SampleRow {
        id: id.clone(),
        path: path.to_string_lossy().to_string(),
        filename: path
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("")
            .to_string(),
        duration: feats.duration,
        sample_rate: 22050,
        bpm: feats.bpm,
        key_root: feats.key_root,
        key_mode: feats.key_mode,
        kind: None,
        tags: None,
        hash: None,
        indexed_at: SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_secs() as i64)
            .unwrap_or(0),
    };
    state.db.insert_sample(&row)?;

    // Embedding step is best-effort: if CLAP isn't loaded (no ONNX model
    // bundled yet), the sample is still indexed and find_sample falls back
    // to filename-LIKE search.
    let mut clap_guard = state
        .clap
        .lock()
        .map_err(|_| AuraError::Api("clap lock".into()))?;
    if let Some(clap) = clap_guard.as_mut() {
        let mono_48k = resample(&mono, 22050, 48000);
        if let Ok(emb) = clap.embed(&mono_48k) {
            drop(clap_guard);
            state.db.insert_embedding(&id, &emb)?;
        }
    }

    Ok(())
}

fn resample(input: &[f32], sr_in: u32, sr_out: u32) -> Vec<f32> {
    if input.is_empty() {
        return vec![];
    }
    let ratio = sr_in as f64 / sr_out as f64;
    let len = ((input.len() as f64) / ratio).floor() as usize;
    (0..len)
        .map(|i| {
            let src = i as f64 * ratio;
            let s0 = src.floor() as usize;
            let s1 = (s0 + 1).min(input.len() - 1);
            let f = (src - s0 as f64) as f32;
            input[s0] * (1.0 - f) + input[s1] * f
        })
        .collect()
}

#[derive(Debug, Deserialize)]
pub struct FindSampleReq {
    pub query: String,
    pub k: usize,
}

#[tauri::command]
pub async fn find_sample(
    state: tauri::State<'_, LibState>,
    req: FindSampleReq,
) -> AuraResult<Vec<SampleRow>> {
    // v0.1 uses filename-LIKE search; semantic CLAP text-encoder lookup is
    // deferred until the audio + text ONNX exports are bundled.
    let c = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("lock".into()))?;
    let pat = format!("%{}%", req.query.to_lowercase());
    let mut stmt = c.prepare(
        "SELECT id, path, filename, duration, sample_rate, bpm, key_root, key_mode, kind, tags, hash, indexed_at FROM samples WHERE LOWER(filename) LIKE ? LIMIT ?",
    ).map_err(|e| AuraError::Api(e.to_string()))?;
    let rows = stmt
        .query_map(rusqlite::params![pat, req.k as i64], |row| {
            Ok(SampleRow {
                id: row.get(0)?,
                path: row.get(1)?,
                filename: row.get(2)?,
                duration: row.get(3)?,
                sample_rate: row.get(4)?,
                bpm: row.get(5)?,
                key_root: row.get(6)?,
                key_mode: row.get(7)?,
                kind: row.get(8)?,
                tags: row.get(9)?,
                hash: row.get(10)?,
                indexed_at: row.get(11)?,
            })
        })
        .map_err(|e| AuraError::Api(e.to_string()))?;
    rows.collect::<Result<Vec<_>, _>>()
        .map_err(|e| AuraError::Api(e.to_string()))
}

#[tauri::command]
pub async fn get_sample_embedding(
    state: tauri::State<'_, LibState>,
    path: String,
) -> AuraResult<Option<Vec<f32>>> {
    state.db.get_embedding_by_path(&path)
}
