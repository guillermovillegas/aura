// Live preset indexer + searcher.
//
// Walks the Live 12 Suite stock library and the user's User Library, and
// records every .adg / .adv / .alc file's name + parent-dir category in
// live_presets + live_preset_fts. The .adg/.adv files are gzipped binary-ish
// XML so we don't try to introspect them — filename + parent dir is enough
// for v1 routing decisions ("load a tech-house drum kit", "find a sub bass
// preset").

use crate::commands::library::LibState;
use crate::error::{AuraError, AuraResult};
use rusqlite::params;
use serde::Serialize;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::State;
use walkdir::WalkDir;

#[derive(Debug, Serialize, Clone)]
pub struct PresetRow {
    pub path: String,
    pub name: String,
    pub file_type: String,
    pub category: Option<String>,
    pub source: String,
}

#[derive(Debug, Serialize)]
pub struct IndexPresetsResult {
    pub stock: usize,
    pub user: usize,
    pub errors: usize,
}

/// Candidate stock-library roots. Live 12 Suite typically installs under
/// `/Applications/Ableton Live 12 Suite.app/Contents/App-Resources/Core Library`
/// but older layouts use `App Resources/Core Library`. Try both.
fn stock_library_roots() -> Vec<PathBuf> {
    let bases = [
        "/Applications/Ableton Live 12 Suite.app/Contents/App-Resources/Core Library",
        "/Applications/Ableton Live 12 Suite.app/Contents/App Resources/Core Library",
        "/Applications/Ableton Live 12 Standard.app/Contents/App-Resources/Core Library",
        "/Applications/Ableton Live 12 Standard.app/Contents/App Resources/Core Library",
    ];
    bases.iter().map(PathBuf::from).collect()
}

fn user_library_root() -> Option<PathBuf> {
    dirs::home_dir().map(|h| h.join("Music").join("Ableton").join("User Library"))
}

fn classify_extension(ext: &str) -> Option<&'static str> {
    match ext.to_lowercase().as_str() {
        "adg" => Some("adg"),
        "adv" => Some("adv"),
        "alc" => Some("alc"),
        _ => None,
    }
}

/// Walk a root and call `cb` for each indexable preset file.
fn walk_presets<F: FnMut(&Path, &str, Option<String>)>(root: &Path, mut cb: F) {
    for entry in WalkDir::new(root).into_iter().filter_map(Result::ok) {
        if !entry.file_type().is_file() {
            continue;
        }
        let p = entry.path();
        let ext = match p.extension().and_then(|s| s.to_str()) {
            Some(e) => e,
            None => continue,
        };
        let ft = match classify_extension(ext) {
            Some(ft) => ft,
            None => continue,
        };
        let category = p
            .parent()
            .and_then(|d| d.file_name())
            .and_then(|s| s.to_str())
            .map(String::from);
        cb(p, ft, category);
    }
}

fn now_secs() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

fn upsert_preset(
    conn: &rusqlite::Connection,
    path: &str,
    name: &str,
    file_type: &str,
    category: Option<&str>,
    source: &str,
    indexed_at: i64,
) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT OR REPLACE INTO live_presets (path, name, file_type, category, source, indexed_at) VALUES (?,?,?,?,?,?)",
        params![path, name, file_type, category, source, indexed_at],
    )?;
    // FTS5 — delete-then-insert is the safe upsert pattern.
    conn.execute(
        "DELETE FROM live_preset_fts WHERE path = ?",
        params![path],
    )?;
    conn.execute(
        "INSERT INTO live_preset_fts (path, name, category) VALUES (?,?,?)",
        params![path, name, category.unwrap_or("")],
    )?;
    Ok(())
}

/// Shared core for `index_live_presets`. Takes optional override roots so the
/// unit tests can point at a tempdir instead of the system stock library.
pub fn index_live_presets_with_roots(
    state: &LibState,
    stock_roots: &[PathBuf],
    user_root: Option<&Path>,
) -> AuraResult<IndexPresetsResult> {
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let mut stock = 0usize;
    let mut user = 0usize;
    let mut errors = 0usize;
    let now = now_secs();

    for root in stock_roots {
        if !root.exists() {
            continue;
        }
        walk_presets(root, |p, ft, cat| {
            let name = p
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("")
                .to_string();
            let path_str = p.to_string_lossy().to_string();
            match upsert_preset(&conn, &path_str, &name, ft, cat.as_deref(), "stock", now) {
                Ok(_) => stock += 1,
                Err(_) => errors += 1,
            }
        });
    }

    if let Some(root) = user_root {
        if root.exists() {
            walk_presets(root, |p, ft, cat| {
                let name = p
                    .file_stem()
                    .and_then(|s| s.to_str())
                    .unwrap_or("")
                    .to_string();
                let path_str = p.to_string_lossy().to_string();
                match upsert_preset(&conn, &path_str, &name, ft, cat.as_deref(), "user", now) {
                    Ok(_) => user += 1,
                    Err(_) => errors += 1,
                }
            });
        }
    }

    Ok(IndexPresetsResult {
        stock,
        user,
        errors,
    })
}

#[tauri::command]
pub fn index_live_presets(state: State<LibState>) -> AuraResult<IndexPresetsResult> {
    let stock = stock_library_roots();
    let user = user_library_root();
    index_live_presets_with_roots(&state, &stock, user.as_deref())
}

#[tauri::command]
pub fn search_live_presets(
    query: String,
    k: Option<usize>,
    category: Option<String>,
    file_type: Option<String>,
    state: State<LibState>,
) -> AuraResult<Vec<PresetRow>> {
    let k = k.unwrap_or(8).clamp(1, 100);
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;

    let sanitized = sanitize_fts(&query);
    // If there are no usable tokens, just return rows filtered by category/file_type.
    if sanitized.is_empty() {
        let mut sql = String::from(
            "SELECT path, name, file_type, category, source FROM live_presets WHERE 1=1",
        );
        let mut binds: Vec<String> = Vec::new();
        if let Some(c) = category.as_ref() {
            sql.push_str(" AND category = ?");
            binds.push(c.clone());
        }
        if let Some(ft) = file_type.as_ref() {
            sql.push_str(" AND file_type = ?");
            binds.push(ft.clone());
        }
        sql.push_str(" LIMIT ?");
        let mut stmt = conn
            .prepare(&sql)
            .map_err(|e| AuraError::Api(format!("prep: {e}")))?;
        let k_bind = k as i64;
        let params_iter: Vec<&dyn rusqlite::ToSql> = binds
            .iter()
            .map(|s| s as &dyn rusqlite::ToSql)
            .chain(std::iter::once(&k_bind as &dyn rusqlite::ToSql))
            .collect();
        let rows = stmt
            .query_map(params_iter.as_slice(), |r| {
                Ok(PresetRow {
                    path: r.get(0)?,
                    name: r.get(1)?,
                    file_type: r.get(2)?,
                    category: r.get(3)?,
                    source: r.get(4)?,
                })
            })
            .map_err(|e| AuraError::Api(format!("query: {e}")))?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| AuraError::Api(format!("row: {e}")))?;
        return Ok(rows);
    }

    let mut sql = String::from(
        "SELECT p.path, p.name, p.file_type, p.category, p.source
         FROM live_preset_fts f
         JOIN live_presets p ON p.path = f.path
         WHERE live_preset_fts MATCH ?",
    );
    let mut binds: Vec<String> = vec![sanitized];
    if let Some(c) = category.as_ref() {
        sql.push_str(" AND p.category = ?");
        binds.push(c.clone());
    }
    if let Some(ft) = file_type.as_ref() {
        sql.push_str(" AND p.file_type = ?");
        binds.push(ft.clone());
    }
    sql.push_str(" ORDER BY rank LIMIT ?");

    let mut stmt = conn
        .prepare(&sql)
        .map_err(|e| AuraError::Api(format!("prep: {e}")))?;
    let k_bind = k as i64;
    let params_iter: Vec<&dyn rusqlite::ToSql> = binds
        .iter()
        .map(|s| s as &dyn rusqlite::ToSql)
        .chain(std::iter::once(&k_bind as &dyn rusqlite::ToSql))
        .collect();
    let rows = stmt
        .query_map(params_iter.as_slice(), |r| {
            Ok(PresetRow {
                path: r.get(0)?,
                name: r.get(1)?,
                file_type: r.get(2)?,
                category: r.get(3)?,
                source: r.get(4)?,
            })
        })
        .map_err(|e| AuraError::Api(format!("query: {e}")))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| AuraError::Api(format!("row: {e}")))?;
    Ok(rows)
}

fn sanitize_fts(s: &str) -> String {
    let cleaned: String = s
        .chars()
        .map(|c| if c.is_alphanumeric() { c } else { ' ' })
        .collect();
    let tokens: Vec<&str> = cleaned.split_whitespace().collect();
    if tokens.is_empty() {
        return String::new();
    }
    tokens
        .iter()
        .map(|t| format!("\"{t}\""))
        .collect::<Vec<_>>()
        .join(" OR ")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::storage::db::Db;
    use std::fs;
    use std::sync::Mutex;
    use tempfile::TempDir;

    fn make_state(dbdir: &Path) -> LibState {
        let db = Db::open(&dbdir.join("test.db")).expect("open db");
        LibState {
            db,
            clap: Mutex::new(None),
        }
    }

    fn touch(p: &Path) {
        if let Some(parent) = p.parent() {
            fs::create_dir_all(parent).expect("mkdir");
        }
        fs::write(p, b"\x1f\x8b\x08\x00").expect("write");
    }

    #[test]
    fn indexes_stock_and_user_with_categories() {
        let dbdir = TempDir::new().unwrap();
        let state = make_state(dbdir.path());

        let stockdir = TempDir::new().unwrap();
        let userdir = TempDir::new().unwrap();
        let core = stockdir.path().to_path_buf();
        let user = userdir.path().to_path_buf();

        // stock-library-like fixture
        touch(&core.join("Instruments/Bass/Sub Bass.adv"));
        touch(&core.join("Instruments/Bass/House Bass.adv"));
        touch(&core.join("Drums/Tech House Kit.adg"));
        touch(&core.join("Drums/Snare One Shot.alc"));
        touch(&core.join("Random/Skip.txt"));
        // user-library-like fixture
        touch(&user.join("My Synths/Big Lead.adv"));

        let res = index_live_presets_with_roots(
            &state,
            &[core.clone(), PathBuf::from("/nonexistent")],
            Some(&user),
        )
        .expect("index");

        assert_eq!(res.stock, 4);
        assert_eq!(res.user, 1);
        assert_eq!(res.errors, 0);

        let hits = search_live_presets_inline(&state, "bass", None, None, 10);
        let names: Vec<String> = hits.iter().map(|p| p.name.clone()).collect();
        assert!(names.iter().any(|n| n == "Sub Bass"));
        assert!(names.iter().any(|n| n == "House Bass"));

        let kit_hits = search_live_presets_inline(&state, "tech house", None, None, 5);
        assert!(kit_hits.iter().any(|p| p.name == "Tech House Kit"));

        // Category filter
        let bass_only =
            search_live_presets_inline(&state, "bass", Some("Bass".into()), None, 10);
        assert!(bass_only.iter().all(|p| p.category.as_deref() == Some("Bass")));

        // file_type filter
        let adg_only =
            search_live_presets_inline(&state, "kit", None, Some("adg".into()), 10);
        assert!(adg_only.iter().all(|p| p.file_type == "adg"));
    }

    // Mirror of `search_live_presets` that takes &LibState directly so the
    // test doesn't have to construct a tauri::State<'_, T> handle.
    fn search_live_presets_inline(
        state: &LibState,
        query: &str,
        category: Option<String>,
        file_type: Option<String>,
        k: usize,
    ) -> Vec<PresetRow> {
        let conn = state.db.0.lock().unwrap();
        let sanitized = sanitize_fts(query);
        let mut sql = String::from(
            "SELECT p.path, p.name, p.file_type, p.category, p.source
             FROM live_preset_fts f
             JOIN live_presets p ON p.path = f.path
             WHERE live_preset_fts MATCH ?",
        );
        let mut binds: Vec<String> = vec![sanitized];
        if let Some(c) = category.as_ref() {
            sql.push_str(" AND p.category = ?");
            binds.push(c.clone());
        }
        if let Some(ft) = file_type.as_ref() {
            sql.push_str(" AND p.file_type = ?");
            binds.push(ft.clone());
        }
        sql.push_str(" ORDER BY rank LIMIT ?");
        let mut stmt = conn.prepare(&sql).unwrap();
        let k_bind = k as i64;
        let params_iter: Vec<&dyn rusqlite::ToSql> = binds
            .iter()
            .map(|s| s as &dyn rusqlite::ToSql)
            .chain(std::iter::once(&k_bind as &dyn rusqlite::ToSql))
            .collect();
        let rows = stmt
            .query_map(params_iter.as_slice(), |r| {
                Ok(PresetRow {
                    path: r.get(0)?,
                    name: r.get(1)?,
                    file_type: r.get(2)?,
                    category: r.get(3)?,
                    source: r.get(4)?,
                })
            })
            .unwrap()
            .collect::<Result<Vec<_>, _>>()
            .unwrap();
        rows
    }
}
