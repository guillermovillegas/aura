use crate::error::{AuraError, AuraResult};
use serde::Serialize;
use std::path::{Path, PathBuf};

/// Resolve `~/Music/Ableton`, the cross-platform directory where the Aura
/// Max device writes every probe file. Centralised so tests can target an
/// arbitrary directory without mutating the process-global `HOME` env var
/// (which leaks across parallel tests).
fn ableton_dir() -> AuraResult<PathBuf> {
    let home = dirs::home_dir().ok_or_else(|| AuraError::Config("no home dir".into()))?;
    Ok(home.join("Music").join("Ableton"))
}

/// Generic probe reader. Returns `(parsed_json, source_path)` or a Config
/// error with `<missing_msg>` if the file is absent, or an Api error with
/// `<read_err_label>` / `<parse_err_label>` when IO/JSON fails.
fn read_probe_json(
    dir: &Path,
    name: &str,
    missing_msg: &str,
    read_err_label: &str,
    parse_err_label: &str,
) -> AuraResult<(serde_json::Value, String)> {
    let path = dir.join(name);
    if !path.exists() {
        return Err(AuraError::Config(format!(
            "{missing_msg}; expected at {}",
            path.display()
        )));
    }
    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("{read_err_label}: {e}")))?;
    let value: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| AuraError::Api(format!("{parse_err_label}: {e}")))?;
    Ok((value, path.to_string_lossy().to_string()))
}

#[derive(Debug, Serialize)]
pub struct ProbeResult {
    pub devices: serde_json::Value,
    pub source_path: String,
}

fn read_param_probe_in(dir: &Path) -> AuraResult<ProbeResult> {
    let (devices, source_path) = read_probe_json(
        dir,
        "aura-probe.json",
        "param probe not yet run",
        "read probe",
        "parse probe",
    )?;
    Ok(ProbeResult { devices, source_path })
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
    read_param_probe_in(&ableton_dir()?)
}

#[derive(Debug, Serialize)]
pub struct TracksProbeResult {
    pub tracks: serde_json::Value,
    pub source_path: String,
}

const ALLOWED_PROBE_NAMES: &[&str] = &[
    "aura-tracks.json",
    "aura-track-info.json",
    "aura-probe.json",
    "aura-session-state.json",
    "aura-health.json",
    "aura-max.log",
    "aura-max.log.1",
    "aura-drum-pads.json",
    "aura-device-introspect.json",
    "aura-acks.ndjson",
    "aura-acks.ndjson.1",
];

fn clear_probe_file_in(dir: &Path, name: &str) -> AuraResult<()> {
    if !ALLOWED_PROBE_NAMES.contains(&name) {
        return Err(AuraError::Config(format!("disallowed probe name: {name}")));
    }
    let path = dir.join(name);
    if path.exists() {
        std::fs::remove_file(&path)
            .map_err(|e| AuraError::Api(format!("remove probe: {e}")))?;
    }
    Ok(())
}

/// Delete a probe file by basename so the next probe read can only succeed
/// if the Max device has written a fresh file. Prevents stale probe data
/// from a prior session bleeding into the new session.
///
/// Restricted to known probe basenames in `~/Music/Ableton/` so this command
/// cannot be abused to delete arbitrary files. Silent no-op if file is absent.
#[tauri::command]
pub async fn clear_probe_file(name: String) -> AuraResult<()> {
    clear_probe_file_in(&ableton_dir()?, &name)
}

fn read_tracks_probe_in(dir: &Path) -> AuraResult<TracksProbeResult> {
    let (tracks, source_path) = read_probe_json(
        dir,
        "aura-tracks.json",
        "tracks probe not yet run",
        "read tracks probe",
        "parse tracks probe",
    )?;
    Ok(TracksProbeResult { tracks, source_path })
}

/// Read the track list JSON produced by `listTracks()` running inside the
/// Aura Max device. The file lives at `~/Music/Ableton/aura-tracks.json`.
#[tauri::command]
pub async fn read_tracks_probe() -> AuraResult<TracksProbeResult> {
    read_tracks_probe_in(&ableton_dir()?)
}

#[derive(Debug, Serialize)]
pub struct TrackInfoProbeResult {
    pub track: serde_json::Value,
    pub source_path: String,
}

fn read_track_info_probe_in(dir: &Path) -> AuraResult<TrackInfoProbeResult> {
    let (track, source_path) = read_probe_json(
        dir,
        "aura-track-info.json",
        "track info probe not yet run",
        "read track info probe",
        "parse track info probe",
    )?;
    Ok(TrackInfoProbeResult { track, source_path })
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
    read_track_info_probe_in(&ableton_dir()?)
}

#[derive(Debug, Serialize)]
pub struct HealthProbeResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

fn read_health_probe_in(dir: &Path) -> AuraResult<HealthProbeResult> {
    let (data, source_path) = read_probe_json(
        dir,
        "aura-health.json",
        "health probe not yet written",
        "read health probe",
        "parse health probe",
    )?;
    Ok(HealthProbeResult { data, source_path })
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
    read_health_probe_in(&ableton_dir()?)
}

#[derive(Debug, Serialize)]
pub struct DrumPadsProbeResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

fn read_drum_pads_probe_in(dir: &Path) -> AuraResult<DrumPadsProbeResult> {
    let (data, source_path) = read_probe_json(
        dir,
        "aura-drum-pads.json",
        "drum-pads probe not yet written",
        "read drum-pads probe",
        "parse drum-pads probe",
    )?;
    Ok(DrumPadsProbeResult { data, source_path })
}

/// Read the drum-pads inspection JSON written by `helper.listDrumPads()`.
/// Shape: `{ trackIdx, deviceIdx, totalPadsScanned, populated: [{midi,
/// name, role?, hasSample}] }`. The companion clears `aura-drum-pads.json`,
/// sends `/aura/listDrumPads <trackIdx> <deviceIdx?>`, polls this command.
#[tauri::command]
pub async fn read_drum_pads_probe() -> AuraResult<DrumPadsProbeResult> {
    read_drum_pads_probe_in(&ableton_dir()?)
}

#[derive(Debug, Serialize)]
pub struct DeviceIntrospectProbeResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

fn read_device_introspect_probe_in(dir: &Path) -> AuraResult<DeviceIntrospectProbeResult> {
    let (data, source_path) = read_probe_json(
        dir,
        "aura-device-introspect.json",
        "device-introspect probe not yet written",
        "read device-introspect probe",
        "parse device-introspect probe",
    )?;
    Ok(DeviceIntrospectProbeResult { data, source_path })
}

/// Read the device-introspection JSON written by
/// `helper.introspectDevice()`. Shape:
/// `{ trackIdx, deviceIdx, className, name, parameterCount,
///   parameters: [{index, name, min, max, defaultValue, isQuantized,
///                 valueItems?}] }`. Used to recover the authoritative
/// LOM parameter names per device class so recipes can stop guessing.
#[tauri::command]
pub async fn read_device_introspect_probe() -> AuraResult<DeviceIntrospectProbeResult> {
    read_device_introspect_probe_in(&ableton_dir()?)
}

#[derive(Debug, Serialize)]
pub struct AckResult {
    pub data: serde_json::Value,
    pub source_path: String,
}

/// Scan `aura-acks.ndjson` for the newest record whose `requestId` matches
/// `request_id`. The Aura device appends one JSON line per acknowledged
/// mutation; the companion polls this command after `sendMutation` to learn
/// whether Live actually executed the op (vs. the old "OSC sent == success"
/// lie). Newest-first scan so a rotated/duplicate id resolves to the latest.
///
/// Returns `AuraError::Config` (not `Api`) when the file is missing or the
/// id is not present yet, so the TS poller can treat it as "keep waiting"
/// rather than a hard failure.
fn read_ack_in(dir: &Path, request_id: &str) -> AuraResult<AckResult> {
    let path = dir.join("aura-acks.ndjson");
    if !path.exists() {
        return Err(AuraError::Config(
            "ack log not yet written".into(),
        ));
    }
    let text = std::fs::read_to_string(&path)
        .map_err(|e| AuraError::Api(format!("read ack log: {e}")))?;
    // Newest record wins: iterate lines in reverse, return the first whose
    // requestId matches. Malformed lines are skipped silently.
    for line in text.lines().rev() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let Ok(value) = serde_json::from_str::<serde_json::Value>(trimmed) else {
            continue;
        };
        if value.get("requestId").and_then(|v| v.as_str()) == Some(request_id) {
            return Ok(AckResult {
                data: value,
                source_path: path.to_string_lossy().to_string(),
            });
        }
    }
    Err(AuraError::Config(format!(
        "no ack yet for request {request_id}"
    )))
}

/// Tauri entry point for `read_ack_in`. See that fn for behavior.
#[tauri::command]
pub async fn read_ack(request_id: String) -> AuraResult<AckResult> {
    read_ack_in(&ableton_dir()?, &request_id)
}

#[cfg(test)]
mod tests {
    //! These tests target the `_in(dir)` helpers directly with a per-test
    //! tempdir, so they never mutate the process-global `HOME` env var.
    //! That means `cargo test` can run them in parallel without one test
    //! reading another test's (or the real user's) probe files.

    use super::*;

    #[test]
    fn missing_probe_returns_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        match read_param_probe_in(tmp.path()) {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("param probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[test]
    fn missing_tracks_probe_returns_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        match read_tracks_probe_in(tmp.path()) {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("tracks probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[test]
    fn reads_and_parses_tracks_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let probe = tmp.path().join("aura-tracks.json");
        std::fs::write(
            &probe,
            r#"[{"index":0,"name":"Drums","type":"midi","hasMidiInput":true,"isArmed":false,"isVisible":true}]"#,
        )
        .expect("write");

        let ok = read_tracks_probe_in(tmp.path()).expect("tracks probe should parse");
        assert!(ok.source_path.ends_with("aura-tracks.json"));
        assert_eq!(ok.tracks[0]["name"].as_str().expect("name string"), "Drums");
    }

    #[test]
    fn missing_track_info_probe_returns_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        match read_track_info_probe_in(tmp.path()) {
            Err(AuraError::Config(msg)) => {
                assert!(msg.contains("track info probe not yet run"), "got: {msg}");
            }
            other => panic!("expected Config error, got {other:?}"),
        }
    }

    #[test]
    fn reads_and_parses_track_info_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let probe = tmp.path().join("aura-track-info.json");
        std::fs::write(
            &probe,
            r#"{"index":2,"name":"Bass","type":"midi","hasMidiInput":true,"isArmed":false,"outputRouting":"Main","deviceCount":1,"devices":[{"index":0,"name":"Operator","className":"Operator","isInstrument":true}],"clipSlots":[{"sceneIndex":0,"hasClip":true,"lengthBeats":16,"noteCount":8,"isLooping":true}]}"#,
        )
        .expect("write");

        let ok = read_track_info_probe_in(tmp.path()).expect("track info probe should parse");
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

    #[test]
    fn reads_and_parses_probe_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let probe = tmp.path().join("aura-probe.json");
        std::fs::write(
            &probe,
            r#"{"Saturator":[{"name":"Drive","min":-36,"max":36,"default":0}]}"#,
        )
        .expect("write");

        let ok = read_param_probe_in(tmp.path()).expect("probe should parse");
        assert!(ok.source_path.ends_with("aura-probe.json"));
        assert_eq!(
            ok.devices["Saturator"][0]["name"]
                .as_str()
                .expect("name string"),
            "Drive"
        );
    }

    #[test]
    fn clear_probe_file_rejects_unknown_names() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let res = clear_probe_file_in(tmp.path(), "../etc/passwd");
        assert!(matches!(res, Err(AuraError::Config(_))));
    }

    #[test]
    fn clear_probe_file_removes_existing_allowed_file() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let probe = tmp.path().join("aura-health.json");
        std::fs::write(&probe, "{}").unwrap();
        clear_probe_file_in(tmp.path(), "aura-health.json").expect("clear ok");
        assert!(!probe.exists());
    }

    #[test]
    fn clear_probe_file_is_idempotent_when_absent() {
        let tmp = tempfile::tempdir().expect("tempdir");
        clear_probe_file_in(tmp.path(), "aura-health.json").expect("absent file is ok");
    }

    #[test]
    fn read_ack_missing_log_is_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        assert!(matches!(
            read_ack_in(tmp.path(), "aura-x"),
            Err(AuraError::Config(_))
        ));
    }

    #[test]
    fn read_ack_unknown_id_is_config_error() {
        let tmp = tempfile::tempdir().expect("tempdir");
        std::fs::write(
            tmp.path().join("aura-acks.ndjson"),
            "{\"requestId\":\"aura-a\",\"verb\":\"setTempo\",\"status\":\"ok\"}\n",
        )
        .unwrap();
        assert!(matches!(
            read_ack_in(tmp.path(), "aura-missing"),
            Err(AuraError::Config(_))
        ));
    }

    #[test]
    fn read_ack_returns_matching_ok_record() {
        let tmp = tempfile::tempdir().expect("tempdir");
        std::fs::write(
            tmp.path().join("aura-acks.ndjson"),
            "{\"requestId\":\"aura-a\",\"verb\":\"setTempo\",\"status\":\"ok\"}\n\
             {\"requestId\":\"aura-b\",\"verb\":\"loadDevice\",\"status\":\"ok\"}\n",
        )
        .unwrap();
        let r = read_ack_in(tmp.path(), "aura-b").expect("found");
        assert_eq!(r.data["verb"].as_str().unwrap(), "loadDevice");
        assert_eq!(r.data["status"].as_str().unwrap(), "ok");
    }

    #[test]
    fn read_ack_returns_error_record_with_code() {
        let tmp = tempfile::tempdir().expect("tempdir");
        std::fs::write(
            tmp.path().join("aura-acks.ndjson"),
            "{\"requestId\":\"aura-c\",\"verb\":\"setDeviceParam\",\"status\":\"error\",\"error\":{\"code\":\"param_not_found\",\"message\":\"nope\"}}\n",
        )
        .unwrap();
        let r = read_ack_in(tmp.path(), "aura-c").expect("found");
        assert_eq!(r.data["status"].as_str().unwrap(), "error");
        assert_eq!(r.data["error"]["code"].as_str().unwrap(), "param_not_found");
    }

    #[test]
    fn read_ack_newest_record_wins_for_duplicate_id() {
        let tmp = tempfile::tempdir().expect("tempdir");
        std::fs::write(
            tmp.path().join("aura-acks.ndjson"),
            "{\"requestId\":\"aura-d\",\"verb\":\"setTempo\",\"status\":\"error\",\"error\":{\"code\":\"x\",\"message\":\"old\"}}\n\
             {\"requestId\":\"aura-d\",\"verb\":\"setTempo\",\"status\":\"ok\"}\n",
        )
        .unwrap();
        let r = read_ack_in(tmp.path(), "aura-d").expect("found");
        assert_eq!(r.data["status"].as_str().unwrap(), "ok");
    }

    #[test]
    fn read_ack_skips_malformed_lines() {
        let tmp = tempfile::tempdir().expect("tempdir");
        std::fs::write(
            tmp.path().join("aura-acks.ndjson"),
            "not json at all\n{\"requestId\":\"aura-e\",\"status\":\"ok\"}\n",
        )
        .unwrap();
        let r = read_ack_in(tmp.path(), "aura-e").expect("found");
        assert_eq!(r.data["status"].as_str().unwrap(), "ok");
    }
}
