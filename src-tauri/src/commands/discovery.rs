// Sample-library discovery.
//
// Detects well-known sample roots on disk (Splice cache, ~/Splice,
// Ableton User Library samples, Apple Loops, Native Instruments, Loopcloud)
// so the frontend can hand them to `index_folders` without making the user
// configure paths by hand. Splice cache (Live 12's native pane) is the
// primary motivator — it lives under `~/Library/Caches/SpliceAbletonLive`.

use crate::commands::library::LibState;
use crate::error::{AuraError, AuraResult};
use serde::Serialize;
use std::path::{Path, PathBuf};
use tauri::State;
use walkdir::WalkDir;

#[derive(Debug, Serialize)]
pub struct SampleLibrary {
    pub path: String,
    pub label: String,
    #[serde(rename = "sampleCount")]
    pub sample_count: usize,
    pub exists: bool,
}

#[derive(Debug, Serialize)]
pub struct IndexedFolder {
    pub folder: String,
    #[serde(rename = "sampleCount")]
    pub sample_count: usize,
    pub sources: Vec<String>,
}

fn home() -> Option<PathBuf> {
    dirs::home_dir()
}

/// Known sample-library candidates with human labels. Order matters for the
/// frontend's "first match wins" loops but each path is reported even when
/// absent so callers can show what's missing.
fn candidates() -> Vec<(PathBuf, &'static str)> {
    let mut out: Vec<(PathBuf, &'static str)> = Vec::new();
    if let Some(h) = home() {
        out.push((h.join("Library/Caches/SpliceAbletonLive"), "Splice (Live 12 cache)"));
        out.push((h.join("Splice"), "Splice (user folder)"));
        out.push((h.join("Documents/Splice"), "Splice (Documents)"));
        out.push((h.join("Music/Splice"), "Splice (Music)"));
        out.push((h.join("Music/Ableton/User Library/Samples"), "Ableton User Library Samples"));
        out.push((h.join("Documents/Native Instruments"), "Native Instruments (Komplete)"));
        out.push((h.join("Documents/Loopcloud"), "Loopcloud"));
    }
    out.push((PathBuf::from("/Library/Audio/Apple Loops"), "Apple Loops (system)"));
    out
}

/// Best-effort recursive count of common audio extensions up to a fixed
/// depth. Bounded so we never spend more than a few hundred ms on a giant
/// tree (Splice users sometimes have 100k+ files).
fn count_audio(root: &Path, max_depth: usize, cap: usize) -> usize {
    let exts = ["wav", "aif", "aiff", "mp3", "flac"];
    let mut n = 0usize;
    for entry in WalkDir::new(root)
        .max_depth(max_depth)
        .into_iter()
        .filter_map(Result::ok)
    {
        if !entry.file_type().is_file() {
            continue;
        }
        let ext = entry
            .path()
            .extension()
            .and_then(|s| s.to_str())
            .map(|s| s.to_lowercase())
            .unwrap_or_default();
        if exts.contains(&ext.as_str()) {
            n += 1;
            if n >= cap {
                break;
            }
        }
    }
    n
}

#[tauri::command]
pub async fn detect_sample_libraries() -> AuraResult<Vec<SampleLibrary>> {
    let mut out = Vec::new();
    for (path, label) in candidates() {
        let exists = path.exists();
        // Only count audio for paths that exist; bounded to depth-3 and 5000
        // hits so giant sample trees don't stall startup.
        let sample_count = if exists { count_audio(&path, 3, 5_000) } else { 0 };
        out.push(SampleLibrary {
            path: path.to_string_lossy().to_string(),
            label: label.to_string(),
            sample_count,
            exists,
        });
    }
    Ok(out)
}

/// Group indexed samples by their immediate parent directory so the agent
/// can see what's actually searchable without paging through every row.
/// `sources` lists distinct ancestor roots (best-effort: top-level segment
/// under the user's home) for quick provenance display.
#[tauri::command]
pub async fn list_indexed_folders(
    state: State<'_, LibState>,
) -> AuraResult<Vec<IndexedFolder>> {
    let c = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("lock".into()))?;
    let mut stmt = c
        .prepare("SELECT path FROM samples")
        .map_err(|e| AuraError::Api(e.to_string()))?;
    let rows = stmt
        .query_map([], |row| row.get::<_, String>(0))
        .map_err(|e| AuraError::Api(e.to_string()))?;

    use std::collections::HashMap;
    let mut groups: HashMap<String, (usize, std::collections::HashSet<String>)> = HashMap::new();
    for r in rows {
        let path = match r {
            Ok(p) => p,
            Err(_) => continue,
        };
        let pb = PathBuf::from(&path);
        let parent = pb
            .parent()
            .map(|p| p.to_string_lossy().to_string())
            .unwrap_or_else(|| "(unknown)".into());
        // Source = first directory segment after the home dir, when present;
        // otherwise the first absolute segment. Keeps the label short.
        let source = derive_source(&path);
        let entry = groups.entry(parent).or_insert((0, std::collections::HashSet::new()));
        entry.0 += 1;
        entry.1.insert(source);
    }

    let mut out: Vec<IndexedFolder> = groups
        .into_iter()
        .map(|(folder, (count, srcs))| IndexedFolder {
            folder,
            sample_count: count,
            sources: srcs.into_iter().collect(),
        })
        .collect();
    out.sort_by(|a, b| b.sample_count.cmp(&a.sample_count));
    Ok(out)
}

fn derive_source(path: &str) -> String {
    if let Some(h) = home() {
        let hs = h.to_string_lossy().to_string();
        if let Some(rest) = path.strip_prefix(&hs) {
            // rest looks like "/Library/Caches/SpliceAbletonLive/..."
            let rest = rest.trim_start_matches('/');
            // Heuristic source labels: walk a couple of segments deep for
            // well-known roots so we can distinguish "Splice" from a generic
            // "Library".
            if rest.starts_with("Library/Caches/SpliceAbletonLive") {
                return "Splice".into();
            }
            if rest.starts_with("Splice") || rest.starts_with("Music/Splice") || rest.starts_with("Documents/Splice") {
                return "Splice".into();
            }
            if rest.starts_with("Music/Ableton") {
                return "Ableton User Library".into();
            }
            if rest.starts_with("Documents/Native Instruments") {
                return "Native Instruments".into();
            }
            if rest.starts_with("Documents/Loopcloud") {
                return "Loopcloud".into();
            }
            // Fall back to first segment under home.
            return rest.split('/').next().unwrap_or("home").to_string();
        }
    }
    if path.starts_with("/Library/Audio/Apple Loops") {
        return "Apple Loops".into();
    }
    // Use first absolute path segment.
    path.trim_start_matches('/')
        .split('/')
        .next()
        .unwrap_or("root")
        .to_string()
}
