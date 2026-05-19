// Project-level probe readers — session state (bpm/key/tuning/projectPath)
// written by readSessionState() inside live-api-helper.js.
//
// Mirrors the read_tracks_probe pattern in commands/probe.rs.

use crate::error::{AuraError, AuraResult};
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct SessionStateProbe {
    /// Raw payload as written by the Max device. Shape:
    /// { bpm, scaleRoot, scaleMode, tuning, projectPath }
    /// Pass-through serde_json::Value so we don't have to keep this struct
    /// in lock-step with the LOM property names (which differ between Live
    /// versions).
    pub state: serde_json::Value,
    pub source_path: String,
}

/// Read the session-state JSON produced by `readSessionState()` running
/// inside the Aura Max device. File lives at
/// `~/Music/Ableton/aura-session-state.json`.
///
/// Returns `AuraError::Config` if the probe has not yet been written so the
/// caller can degrade gracefully.
#[tauri::command]
pub async fn read_session_state_probe() -> AuraResult<SessionStateProbe> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-session-state.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "session state probe not yet run; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read session state probe: {e}")))?;
    let state: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse session state probe: {e}")))?;

    Ok(SessionStateProbe {
        state,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn missing_session_state_probe_returns_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_session_state_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        match res {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("session state probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[tokio::test]
    async fn reads_and_parses_session_state_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let ableton_dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&ableton_dir).expect("mkdir");
        let probe = ableton_dir.join("aura-session-state.json");
        std::fs::write(
            &probe,
            r#"{"bpm":124.0,"scaleRoot":0,"scaleMode":"minor","tuning":"12-TET","projectPath":"/Users/x/Music/Ableton/Demo.als"}"#,
        )
        .expect("write");

        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_session_state_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        let ok = res.expect("session state probe should parse");
        assert!(ok.source_path.ends_with("aura-session-state.json"));
        assert_eq!(ok.state["bpm"].as_f64().expect("bpm"), 124.0);
        assert_eq!(ok.state["scaleMode"].as_str().expect("mode"), "minor");
        assert_eq!(ok.state["tuning"].as_str().expect("tuning"), "12-TET");
    }
}
