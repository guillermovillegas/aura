use crate::error::{AuraError, AuraResult};
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct ProbeResult {
    pub devices: serde_json::Value,
    pub source_path: String,
}

/// Read the parameter probe JSON produced by `probe-params.js` running
/// inside the Aura Max device. The file lives at
/// `~/Music/Ableton/aura-probe.json` (cross-platform via `dirs::home_dir`).
///
/// Returns an `AuraError::Config` if the probe has not yet been run so the
/// frontend can fall back to its hard-coded param table without surfacing
/// the error as a user-visible failure.
#[tauri::command]
pub async fn read_param_probe() -> AuraResult<ProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-probe.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "param probe not yet run; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read probe: {e}")))?;
    let devices: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse probe: {e}")))?;

    Ok(ProbeResult {
        devices,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[derive(Debug, Serialize)]
pub struct TracksProbeResult {
    pub tracks: serde_json::Value,
    pub source_path: String,
}

/// Delete a probe file by basename so the next probe read can only succeed
/// if the Max device has written a fresh file. Prevents stale probe data
/// from a prior session bleeding into the new session.
///
/// Restricted to known probe basenames in `~/Music/Ableton/` so this command
/// cannot be abused to delete arbitrary files. Silent no-op if file is absent.
#[tauri::command]
pub async fn clear_probe_file(name: String) -> AuraResult<()> {
    const ALLOWED: &[&str] = &[
        "aura-tracks.json",
        "aura-track-info.json",
        "aura-probe.json",
        "aura-session-state.json",
        "aura-health.json",
        "aura-max.log",
        "aura-max.log.1",
        "aura-drum-pads.json",
        "aura-device-introspect.json",
    ];
    if !ALLOWED.contains(&name.as_str()) {
        return Err(AuraError::Config(format!("disallowed probe name: {name}")));
    }
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join(&name);
    if path.exists() {
        std::fs::remove_file(&path)
            .map_err(|e| AuraError::Api(format!("remove probe: {e}")))?;
    }
    Ok(())
}

/// Read the track list JSON produced by `listTracks()` running inside the
/// Aura Max device. The file lives at `~/Music/Ableton/aura-tracks.json`.
#[tauri::command]
pub async fn read_tracks_probe() -> AuraResult<TracksProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-tracks.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "tracks probe not yet run; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read tracks probe: {e}")))?;
    let tracks: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse tracks probe: {e}")))?;

    Ok(TracksProbeResult {
        tracks,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[derive(Debug, Serialize)]
pub struct TrackInfoProbeResult {
    pub track: serde_json::Value,
    pub source_path: String,
}

/// Read the verify-track JSON produced by `verifyTrack()` running inside the
/// Aura Max device. The file lives at `~/Music/Ableton/aura-track-info.json`.
///
/// Mirrors `read_tracks_probe`: the Max side writes a single JSON blob
/// describing one track (name, type, hasMidiInput, isArmed, outputRouting,
/// devices[], clipSlots[]) and the companion reads it back here to confirm
/// the actual LOM state after a write operation.
#[tauri::command]
pub async fn read_track_info_probe() -> AuraResult<TrackInfoProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-track-info.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "track info probe not yet run; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read track info probe: {e}")))?;
    let track: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse track info probe: {e}")))?;

    Ok(TrackInfoProbeResult {
        track,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[derive(Debug, Serialize)]
pub struct HealthProbeResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

/// Read the healthcheck probe JSON written by `helper.healthcheck()` in the
/// Max device. The companion clears `aura-health.json` then sends
/// `/aura/healthcheck <requestId>`; the device writes the file with the
/// echoed requestId + a timestamp + LiveAPI availability + version. The
/// companion polls this command until success or a short timeout.
///
/// If the file doesn't appear, the Aura.amxd device is not loaded on any
/// track in Live (or the v8 script crashed). The TS layer treats that as a
/// definitive "not loaded" signal and refuses to issue further state-
/// changing OSC until the user drops the device.
#[tauri::command]
pub async fn read_health_probe() -> AuraResult<HealthProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-health.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "health probe not yet written; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read health probe: {e}")))?;
    let data: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse health probe: {e}")))?;

    Ok(HealthProbeResult {
        data,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[derive(Debug, Serialize)]
pub struct DrumPadsProbeResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

/// Read the drum-pads inspection JSON written by `helper.listDrumPads()`.
/// Shape: `{ trackIdx, deviceIdx, totalPadsScanned, populated: [{midi,
/// name, role?, hasSample}] }`. The companion clears `aura-drum-pads.json`,
/// sends `/aura/listDrumPads <trackIdx> <deviceIdx?>`, polls this command.
#[tauri::command]
pub async fn read_drum_pads_probe() -> AuraResult<DrumPadsProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-drum-pads.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "drum-pads probe not yet written; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read drum-pads probe: {e}")))?;
    let data: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse drum-pads probe: {e}")))?;

    Ok(DrumPadsProbeResult {
        data,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[derive(Debug, Serialize)]
pub struct DeviceIntrospectProbeResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

/// Read the device-introspection JSON written by
/// `helper.introspectDevice()`. Shape:
/// `{ trackIdx, deviceIdx, className, name, parameterCount,
///   parameters: [{index, name, min, max, defaultValue, isQuantized,
///                 valueItems?}] }`. Used to recover the authoritative
/// LOM parameter names per device class so recipes can stop guessing.
#[tauri::command]
pub async fn read_device_introspect_probe() -> AuraResult<DeviceIntrospectProbeResult> {
    let path = dirs::home_dir()
        .ok_or_else(|| AuraError::Config("no home dir".into()))?
        .join("Music")
        .join("Ableton")
        .join("aura-device-introspect.json");

    if !path.exists() {
        return Err(AuraError::Config(format!(
            "device-introspect probe not yet written; expected at {}",
            path.display()
        )));
    }

    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read device-introspect probe: {e}")))?;
    let data: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("parse device-introspect probe: {e}")))?;

    Ok(DeviceIntrospectProbeResult {
        data,
        source_path: path.to_string_lossy().to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn missing_probe_returns_config_error() {
        // Point HOME at an empty tempdir so the probe file cannot exist.
        let tmp = tempfile::tempdir().expect("tempdir");
        let prev_home = std::env::var_os("HOME");
        // SAFETY: tests in this module run serially because they each
        // mutate the process-wide HOME env var.
        std::env::set_var("HOME", tmp.path());

        let res = read_param_probe().await;

        // restore HOME before asserting so a panic doesn't leak state
        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        match res {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("param probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[tokio::test]
    async fn missing_tracks_probe_returns_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_tracks_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        match res {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("tracks probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[tokio::test]
    async fn reads_and_parses_tracks_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let ableton_dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&ableton_dir).expect("mkdir");
        let probe = ableton_dir.join("aura-tracks.json");
        std::fs::write(
            &probe,
            r#"[{"index":0,"name":"Drums","type":"midi","hasMidiInput":true,"isArmed":false,"isVisible":true}]"#,
        )
        .expect("write");

        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_tracks_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        let ok = res.expect("tracks probe should parse");
        assert!(ok.source_path.ends_with("aura-tracks.json"));
        assert_eq!(ok.tracks[0]["name"].as_str().expect("name string"), "Drums");
    }

    #[tokio::test]
    async fn missing_track_info_probe_returns_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_track_info_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        match res {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("track info probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[tokio::test]
    async fn reads_and_parses_track_info_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let ableton_dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&ableton_dir).expect("mkdir");
        let probe = ableton_dir.join("aura-track-info.json");
        std::fs::write(
            &probe,
            r#"{"index":2,"name":"Bass","type":"midi","hasMidiInput":true,"isArmed":false,"outputRouting":"Main","deviceCount":1,"devices":[{"index":0,"name":"Operator","className":"Operator","isInstrument":true}],"clipSlots":[{"sceneIndex":0,"hasClip":true,"lengthBeats":16,"noteCount":8,"isLooping":true}]}"#,
        )
        .expect("write");

        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_track_info_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        let ok = res.expect("track info probe should parse");
        assert!(ok.source_path.ends_with("aura-track-info.json"));
        assert_eq!(ok.track["name"].as_str().expect("name string"), "Bass");
        assert_eq!(ok.track["outputRouting"].as_str().expect("routing"), "Main");
        assert_eq!(
            ok.track["devices"][0]["name"].as_str().expect("device name"),
            "Operator"
        );
        assert_eq!(
            ok.track["clipSlots"][0]["hasClip"].as_bool().expect("hasClip"),
            true
        );
    }

    #[tokio::test]
    async fn reads_and_parses_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let ableton_dir = tmp.path().join("Music").join("Ableton");
        std::fs::create_dir_all(&ableton_dir).expect("mkdir");
        let probe = ableton_dir.join("aura-probe.json");
        std::fs::write(
            &probe,
            r#"{"Saturator":[{"name":"Drive","min":-36,"max":36,"default":0}]}"#,
        )
        .expect("write");

        let prev_home = std::env::var_os("HOME");
        std::env::set_var("HOME", tmp.path());

        let res = read_param_probe().await;

        match prev_home {
            Some(v) => std::env::set_var("HOME", v),
            None => std::env::remove_var("HOME"),
        }

        let ok = res.expect("probe should parse");
        assert!(ok.source_path.ends_with("aura-probe.json"));
        assert_eq!(
            ok.devices["Saturator"][0]["name"]
                .as_str()
                .expect("name string"),
            "Drive"
        );
    }
}
