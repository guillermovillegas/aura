// Per-project session reference store. Task 5 of the compatibility-mesh
// v1 plan. References are pinned by Live project path (.als); each project
// keeps its own aesthetic slate. LRU eviction at cap 5: a new insert
// trims oldest rows so the post-insert count is at most 5.
//
// Embeddings are stored as raw little-endian f32 bytes (same encoding as
// the `sample_vec` virtual table in storage/db.rs). 512 dims × 4 bytes =
// 2048-byte blobs.
//
// `project_path` of "" / null is folded to the literal "__unsaved__" so
// callers never need to special-case the unsaved-Live-set situation. v1.5
// can add an "import unsaved refs into current project" command.

use crate::commands::library::LibState;
use crate::error::{AuraError, AuraResult};
use rusqlite::params;
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};
use uuid::Uuid;

const CAP: usize = 5;
const EMB_DIMS: usize = 512;
const ALLOWED_SOURCES: &[&str] = &["sample", "preset", "description"];

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReferenceRow {
    pub id: String,
    pub project_path: String,
    pub source: String,
    pub label: String,
    pub embedding: Vec<f32>,
    pub added_at: i64,
}

fn normalize_project(project_path: &str) -> String {
    let trimmed = project_path.trim();
    if trimmed.is_empty() {
        "__unsaved__".to_string()
    } else {
        trimmed.to_string()
    }
}

fn encode_embedding(emb: &[f32]) -> Vec<u8> {
    emb.iter().flat_map(|f| f.to_le_bytes()).collect()
}

fn decode_embedding(blob: &[u8]) -> AuraResult<Vec<f32>> {
    if blob.len() % 4 != 0 {
        return Err(AuraError::Api(format!(
            "embedding blob length {} not a multiple of 4",
            blob.len()
        )));
    }
    let mut out = Vec::with_capacity(blob.len() / 4);
    for chunk in blob.chunks_exact(4) {
        let arr: [u8; 4] = [chunk[0], chunk[1], chunk[2], chunk[3]];
        out.push(f32::from_le_bytes(arr));
    }
    Ok(out)
}

fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

/// How many rows to evict to land at `cap - 1` BEFORE inserting one more
/// (so the post-insert count is exactly `cap`). Returns 0 if the project
/// has headroom.
pub fn evict_count(current: usize, cap: usize) -> usize {
    if current + 1 <= cap {
        0
    } else {
        // We're about to insert one. We want at most `cap` post-insert.
        // So evict (current + 1) - cap.
        current + 1 - cap
    }
}

#[tauri::command]
pub async fn add_session_reference(
    state: tauri::State<'_, LibState>,
    project_path: String,
    source: String,
    label: String,
    embedding: Vec<f32>,
) -> AuraResult<ReferenceRow> {
    if !ALLOWED_SOURCES.contains(&source.as_str()) {
        return Err(AuraError::Api(format!(
            "invalid source '{}' — expected one of sample|preset|description",
            source
        )));
    }
    if embedding.len() != EMB_DIMS {
        return Err(AuraError::Api(format!(
            "embedding must be {} dims, got {}",
            EMB_DIMS,
            embedding.len()
        )));
    }
    if label.trim().is_empty() {
        return Err(AuraError::Api("label must not be empty".into()));
    }

    let proj = normalize_project(&project_path);
    let id = Uuid::new_v4().to_string();
    let added_at = now_ms();
    let blob = encode_embedding(&embedding);

    let mut conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let tx = conn
        .transaction()
        .map_err(|e| AuraError::Api(format!("tx: {e}")))?;

    let count: i64 = tx
        .query_row(
            "SELECT COUNT(*) FROM session_references WHERE project_path = ?",
            params![proj],
            |row| row.get(0),
        )
        .map_err(|e| AuraError::Api(format!("count: {e}")))?;

    let to_evict = evict_count(count as usize, CAP);
    if to_evict > 0 {
        tx.execute(
            "DELETE FROM session_references
               WHERE id IN (
                 SELECT id FROM session_references
                   WHERE project_path = ?
                   ORDER BY added_at ASC
                   LIMIT ?
               )",
            params![proj, to_evict as i64],
        )
        .map_err(|e| AuraError::Api(format!("evict: {e}")))?;
    }

    tx.execute(
        "INSERT INTO session_references (id, project_path, source, label, embedding, added_at) VALUES (?, ?, ?, ?, ?, ?)",
        params![id, proj, source, label, blob, added_at],
    )
    .map_err(|e| AuraError::Api(format!("insert: {e}")))?;

    tx.commit()
        .map_err(|e| AuraError::Api(format!("commit: {e}")))?;

    Ok(ReferenceRow {
        id,
        project_path: proj,
        source,
        label,
        embedding,
        added_at,
    })
}

#[tauri::command]
pub async fn list_session_references(
    state: tauri::State<'_, LibState>,
    project_path: String,
) -> AuraResult<Vec<ReferenceRow>> {
    let proj = normalize_project(&project_path);
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let mut stmt = conn
        .prepare(
            "SELECT id, project_path, source, label, embedding, added_at
               FROM session_references
              WHERE project_path = ?
              ORDER BY added_at DESC",
        )
        .map_err(|e| AuraError::Api(format!("prep: {e}")))?;
    let rows = stmt
        .query_map(params![proj], |row| {
            let blob: Vec<u8> = row.get(4)?;
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, String>(2)?,
                row.get::<_, String>(3)?,
                blob,
                row.get::<_, i64>(5)?,
            ))
        })
        .map_err(|e| AuraError::Api(format!("query: {e}")))?;
    let mut out = Vec::new();
    for r in rows {
        let (id, project_path, source, label, blob, added_at) =
            r.map_err(|e| AuraError::Api(format!("row: {e}")))?;
        let embedding = decode_embedding(&blob)?;
        out.push(ReferenceRow {
            id,
            project_path,
            source,
            label,
            embedding,
            added_at,
        });
    }
    Ok(out)
}

#[tauri::command]
pub async fn clear_session_references(
    state: tauri::State<'_, LibState>,
    project_path: String,
) -> AuraResult<usize> {
    let proj = normalize_project(&project_path);
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let n = conn
        .execute(
            "DELETE FROM session_references WHERE project_path = ?",
            params![proj],
        )
        .map_err(|e| AuraError::Api(format!("clear: {e}")))?;
    Ok(n)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn evict_count_headroom() {
        // 0 rows + 1 insert => 1 total, no eviction
        assert_eq!(evict_count(0, 5), 0);
        // 4 rows + 1 insert => 5 total, no eviction
        assert_eq!(evict_count(4, 5), 0);
    }

    #[test]
    fn evict_count_at_cap() {
        // 5 rows + 1 insert => need to evict 1 (post-insert = 5)
        assert_eq!(evict_count(5, 5), 1);
    }

    #[test]
    fn evict_count_over_cap() {
        // Robustness: if the table somehow got over cap (manual edit),
        // an insert should trim back to cap.
        assert_eq!(evict_count(7, 5), 3);
    }

    #[test]
    fn round_trip_embedding() {
        let emb: Vec<f32> = (0..512).map(|i| (i as f32) * 0.001).collect();
        let blob = encode_embedding(&emb);
        assert_eq!(blob.len(), 2048);
        let back = decode_embedding(&blob).unwrap();
        assert_eq!(back.len(), 512);
        for (a, b) in emb.iter().zip(back.iter()) {
            assert!((a - b).abs() < 1e-7);
        }
    }

    #[test]
    fn normalize_project_unsaved() {
        assert_eq!(normalize_project(""), "__unsaved__");
        assert_eq!(normalize_project("   "), "__unsaved__");
        assert_eq!(normalize_project("/x/y.als"), "/x/y.als");
    }
}
