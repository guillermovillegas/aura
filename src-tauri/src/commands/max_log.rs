// Companion-side reader for the Max-side post() tee log.
//
// The Aura device patches Max's global `post()` so every line is appended
// to `~/Music/Ableton/aura-max.log` (see `live-api-helper.js`). The
// companion's Settings > Max Log tab calls `read_max_log` on an interval
// and renders the tail. `clear_max_log` truncates the file in place so
// the device's open writer (if any) keeps working.

use crate::error::{AuraError, AuraResult};
use serde::Serialize;
use std::io::{Read, Seek, SeekFrom, Write};
use std::path::PathBuf;

const DEFAULT_TAIL_KB: u32 = 128;
const MAX_TAIL_KB: u32 = 4096;

#[derive(Debug, Serialize)]
pub struct MaxLogChunk {
    pub content: String,
    pub total_bytes: u64,
    pub truncated: bool,
    pub source_path: String,
}

fn log_path() -> AuraResult<PathBuf> {
    Ok(dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-max.log"))
}

/// Returns the last `tail_kb` KB of `~/Music/Ableton/aura-max.log`. If the
/// file is smaller, the whole thing is returned with `truncated=false`. A
/// missing file is not an error — the device may not have logged anything
/// yet — so callers see an empty payload instead.
#[tauri::command]
pub async fn read_max_log(tail_kb: Option<u32>) -> AuraResult<MaxLogChunk> {
    let path = log_path()?;
    let source_path = path.to_string_lossy().to_string();
    if !path.exists() {
        return Ok(MaxLogChunk {
            content: String::new(),
            total_bytes: 0,
            truncated: false,
            source_path,
        });
    }
    let tail_kb = tail_kb.unwrap_or(DEFAULT_TAIL_KB).clamp(1, MAX_TAIL_KB);
    let want = (tail_kb as u64) * 1024;

    let mut f = std::fs::File::open(&path)
        .map_err(|e| AuraError::Api(format!("open max log: {e}")))?;
    let total_bytes = f
        .metadata()
        .map_err(|e| AuraError::Api(format!("stat max log: {e}")))?
        .len();

    let (start, truncated) = if total_bytes > want {
        (total_bytes - want, true)
    } else {
        (0, false)
    };
    f.seek(SeekFrom::Start(start))
        .map_err(|e| AuraError::Api(format!("seek max log: {e}")))?;
    let mut bytes = Vec::with_capacity((total_bytes - start) as usize);
    f.read_to_end(&mut bytes)
        .map_err(|e| AuraError::Api(format!("read max log: {e}")))?;
    let content = String::from_utf8_lossy(&bytes).into_owned();
    // If we sliced mid-line, drop the partial first line so the UI shows
    // only complete entries.
    let content = if truncated {
        match content.find('\n') {
            Some(idx) => content[idx + 1..].to_string(),
            None => content,
        }
    } else {
        content
    };
    Ok(MaxLogChunk {
        content,
        total_bytes,
        truncated,
        source_path,
    })
}

/// Truncate the log to zero bytes. We don't unlink because the Max-side
/// File handle (if still open) would keep writing to the deleted inode.
/// Opening with `write` + immediate close achieves the same result safely.
#[tauri::command]
pub async fn clear_max_log() -> AuraResult<()> {
    let path = log_path()?;
    if !path.exists() {
        return Ok(());
    }
    let mut f = std::fs::OpenOptions::new()
        .write(true)
        .truncate(true)
        .open(&path)
        .map_err(|e| AuraError::Api(format!("truncate max log: {e}")))?;
    f.write_all(b"")
        .map_err(|e| AuraError::Api(format!("write max log: {e}")))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Mutex;

    // Serialize tests that mutate the process-wide HOME env var. Other test
    // modules in this crate (probe.rs) follow the same pattern.
    static HOME_LOCK: Mutex<()> = Mutex::new(());

    fn swap_home(tmp: &std::path::Path) -> Option<std::ffi::OsString> {
        let prev = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp);
        prev
    }

    fn restore_home(prev: Option<std::ffi::OsString>) {
        match prev {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }
    }

    #[tokio::test]
    async fn missing_log_returns_empty_chunk() {
        let _guard = HOME_LOCK.lock().unwrap();
        let tmp = tempfile::tempdir().unwrap();
        let prev = swap_home(tmp.path());
        let chunk = read_max_log(None).await.unwrap();
        restore_home(prev);

        assert_eq!(chunk.content, "");
        assert_eq!(chunk.total_bytes, 0);
        assert!(!chunk.truncated);
    }

    #[tokio::test]
    async fn reads_whole_small_file() {
        let _guard = HOME_LOCK.lock().unwrap();
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join("aura-max.log"), "line one\nline two\n").unwrap();

        let prev = swap_home(tmp.path());
        let chunk = read_max_log(None).await.unwrap();
        restore_home(prev);

        assert_eq!(chunk.content, "line one\nline two\n");
        assert!(!chunk.truncated);
        assert_eq!(chunk.total_bytes, 18);
    }

    #[tokio::test]
    async fn tails_large_file_dropping_partial_first_line() {
        let _guard = HOME_LOCK.lock().unwrap();
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&dir).unwrap();
        // Each line is 100 bytes; write 50 = 5000 bytes total.
        let mut content = String::new();
        for i in 0..50 {
            content.push_str(&format!("{:0>99}\n", i));
        }
        std::fs::write(dir.join("aura-max.log"), &content).unwrap();

        let prev = swap_home(tmp.path());
        let chunk = read_max_log(Some(1)).await.unwrap();
        restore_home(prev);

        assert!(chunk.truncated);
        assert_eq!(chunk.total_bytes, 5000);
        for line in chunk.content.lines() {
            assert_eq!(line.len(), 99);
        }
    }

    #[tokio::test]
    async fn clear_truncates_file() {
        let _guard = HOME_LOCK.lock().unwrap();
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join("aura-max.log"), "noise\n").unwrap();

        let prev = swap_home(tmp.path());
        clear_max_log().await.unwrap();
        restore_home(prev);

        let after = std::fs::read(dir.join("aura-max.log")).unwrap();
        assert!(after.is_empty());
    }
}
