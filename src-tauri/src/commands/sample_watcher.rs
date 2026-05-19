// Filesystem watcher for Splice and other sample-library roots.
//
// Watches the paths returned by `detect_sample_libraries` (primarily
// `~/Library/Caches/SpliceAbletonLive`) and triggers a re-index of the
// affected folder when the user drops in a new sample via Live's native
// Splice browser. Debounced so a single drag-drop (which often produces
// several Create/Modify events) coalesces into one re-index pass.

use crate::commands::library::{index_folders_inner, LibState};
use crate::error::{AuraError, AuraResult};
use notify::{Event, EventKind, RecommendedWatcher, RecursiveMode, Watcher};
use serde::Serialize;
use std::collections::HashSet;
use std::path::PathBuf;
use std::sync::mpsc::channel;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager, State};

/// Holds the active watcher so re-calling `start_sample_watcher` replaces
/// the previous one rather than stacking duplicates. The watcher is kept
/// alive by holding it in state; dropping it stops the OS subscription.
pub struct WatcherState(pub Mutex<Option<RecommendedWatcher>>);

#[derive(Debug, Clone, Serialize)]
struct SampleLibraryUpdated {
    folder: String,
    added: usize,
    removed: usize,
}

/// Audio extensions we care about; anything else is ignored so editor
/// dotfiles, JSON manifests, etc. don't trigger re-indexing.
const AUDIO_EXTS: &[&str] = &["wav", "aif", "aiff", "mp3", "flac"];

fn is_audio(p: &std::path::Path) -> bool {
    p.extension()
        .and_then(|s| s.to_str())
        .map(|s| s.to_lowercase())
        .map(|s| AUDIO_EXTS.contains(&s.as_str()))
        .unwrap_or(false)
}

/// Start (or restart) the filesystem watcher for the given root paths.
/// Idempotent: any prior watcher held in state is dropped before the new
/// one is installed.
#[tauri::command]
pub async fn start_sample_watcher(
    app: AppHandle,
    state: State<'_, WatcherState>,
    paths: Vec<String>,
) -> AuraResult<()> {
    // Drop any existing watcher first so we don't double-subscribe.
    {
        let mut slot = state
            .0
            .lock()
            .map_err(|_| AuraError::Api("watcher lock".into()))?;
        *slot = None;
    }

    let roots: Vec<PathBuf> = paths
        .into_iter()
        .map(PathBuf::from)
        .filter(|p| p.exists())
        .collect();

    if roots.is_empty() {
        println!("[aura] watching splice cache for new downloads (no roots present)");
        return Ok(());
    }

    let (tx, rx) = channel::<notify::Result<Event>>();
    let mut watcher: RecommendedWatcher =
        notify::recommended_watcher(move |res: notify::Result<Event>| {
            let _ = tx.send(res);
        })
        .map_err(|e| AuraError::Api(format!("notify init: {e}")))?;

    for root in &roots {
        if let Err(e) = watcher.watch(root, RecursiveMode::Recursive) {
            eprintln!("[aura] watcher subscribe failed for {}: {e}", root.display());
        }
    }

    println!("[aura] watching splice cache for new downloads");

    // Roots for matching event paths back to their library root.
    let roots_for_thread = roots.clone();
    let app_handle = app.clone();

    thread::spawn(move || {
        // Debounce buffer: keyed by root path string, contents are the set
        // of changed file paths. Flushed after DEBOUNCE_MS of quiet.
        let debounce = Duration::from_millis(1_500);
        let mut pending: std::collections::HashMap<PathBuf, HashSet<PathBuf>> =
            std::collections::HashMap::new();
        let mut last_event: Option<Instant> = None;

        loop {
            // Block up to `debounce` for the next event; on timeout, flush.
            let recv = rx.recv_timeout(debounce);
            match recv {
                Ok(Ok(event)) => {
                    if !matches!(
                        event.kind,
                        EventKind::Create(_) | EventKind::Modify(_) | EventKind::Remove(_)
                    ) {
                        continue;
                    }
                    for path in event.paths {
                        if !is_audio(&path) {
                            continue;
                        }
                        // Match this changed path to whichever watched root
                        // contains it so re-indexing stays scoped.
                        if let Some(root) = roots_for_thread
                            .iter()
                            .find(|r| path.starts_with(r))
                            .cloned()
                        {
                            pending.entry(root).or_default().insert(path);
                            last_event = Some(Instant::now());
                        }
                    }
                }
                Ok(Err(e)) => {
                    eprintln!("[aura] watcher event error: {e}");
                }
                Err(_timeout) => {
                    // No event in `debounce`; if we have pending work that
                    // has settled long enough, flush.
                    if let Some(ts) = last_event {
                        if ts.elapsed() >= debounce && !pending.is_empty() {
                            flush(&app_handle, &mut pending);
                            last_event = None;
                        }
                    }
                }
            }
        }
    });

    // Park the watcher in state so it isn't dropped at end of scope. The
    // event loop above owns its own clone of the receiver via the channel.
    let mut slot = state
        .0
        .lock()
        .map_err(|_| AuraError::Api("watcher lock".into()))?;
    *slot = Some(watcher);

    Ok(())
}

/// Re-index any roots that have pending changes and emit a Tauri event
/// per root so the frontend can refresh `listIndexedFolders`. Counts
/// reported are best-effort: `added` comes from the indexer's `indexed`
/// counter, `removed` is the size of any Remove events we observed (we
/// don't currently prune the DB — the indexer is additive — but the
/// frontend can still surface activity).
fn flush(
    app: &AppHandle,
    pending: &mut std::collections::HashMap<PathBuf, HashSet<PathBuf>>,
) {
    let state = app.state::<LibState>();
    let drained: Vec<(PathBuf, HashSet<PathBuf>)> = pending.drain().collect();
    for (root, paths) in drained {
        let folder = root.to_string_lossy().to_string();
        let res = index_folders_inner(&state, &[folder.clone()]);
        let (added, removed) = match res {
            Ok(p) => (p.indexed, paths.iter().filter(|p| !p.exists()).count()),
            Err(e) => {
                eprintln!("[aura] re-index failed for {folder}: {e}");
                (0, 0)
            }
        };
        let payload = SampleLibraryUpdated {
            folder,
            added,
            removed,
        };
        if let Err(e) = app.emit("sample-library-updated", payload) {
            eprintln!("[aura] emit sample-library-updated failed: {e}");
        }
    }
}

/// Helper for constructing the initial state at app setup time.
pub fn new_state() -> WatcherState {
    WatcherState(Mutex::new(None))
}

// Keep `Arc` import used so non-macOS feature gating remains compatible;
// `Arc` may be useful if the watcher needs to be shared across multiple
// emit sources in the future.
#[allow(dead_code)]
fn _arc_marker() -> Arc<()> {
    Arc::new(())
}
