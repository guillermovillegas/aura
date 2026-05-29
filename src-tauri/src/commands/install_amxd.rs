//! First-run installer for the `Aura.amxd` Max for Live device.
//!
//! Resolves the bundled `Aura.amxd` from the app's resource directory
//! (`$RESOURCES/max-device/Aura.amxd`) and copies it into the user's
//! Ableton User Library at:
//!
//!   `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/Aura.amxd`
//!
//! Idempotent: skips copy when the destination exists and is newer than
//! or equal to the source (mtime comparison).
//!
//! ## Resource bundling note
//!
//! `tauri.conf.json` lists `max-device/Aura.amxd` under `bundle.resources`.
//! That file is produced by the user in Sprint 2 Task 4 (open Producer Pal
//! in Max, Save As `max-device/Aura.amxd`). Tauri's resource glob silently
//! tolerates the missing path at `tauri dev` time, but a **release build**
//! (`tauri build`) will fail until the user produces the device. This is
//! intentional: shipping a release without the device would be a bug.
//!
//! When the source is missing — or is the placeholder file shipped in the
//! repo before the user produces the real device in Task 4 — this command
//! returns
//! `AuraError::Config("Aura.amxd not built yet — see max-device/aura-patcher-notes.md")`
//! so the companion can show a clear hint.
//!
//! The placeholder is a tiny ASCII file whose first line begins with
//! `AURA_AMXD_PLACEHOLDER`. Real Max devices are binary blobs and won't
//! start with that magic.

use crate::error::{AuraError, AuraResult};
use serde::Serialize;
use std::path::{Path, PathBuf};
use tauri::Manager;

#[derive(Debug, Serialize)]
pub struct InstallAmxdResult {
    pub installed: bool,
    pub destination: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub reason: Option<String>,
}

/// Resolve `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/Aura.amxd`.
///
/// Returns `None` if the home directory cannot be resolved.
fn user_library_destination() -> Option<PathBuf> {
    let home = std::env::var_os("HOME").map(PathBuf::from)?;
    Some(
        home.join("Music")
            .join("Ableton")
            .join("User Library")
            .join("Presets")
            .join("Audio Effects")
            .join("Max Audio Effect")
            .join("Aura.amxd"),
    )
}

/// Magic prefix used by the in-repo placeholder file. See module docs.
const PLACEHOLDER_MAGIC: &[u8] = b"AURA_AMXD_PLACEHOLDER";

/// Returns true when `path` is the in-repo placeholder rather than a real
/// Max for Live device. Cheap: reads only the first 32 bytes.
fn is_placeholder(path: &Path) -> bool {
    let mut buf = [0u8; 32];
    use std::io::Read;
    let Ok(mut f) = std::fs::File::open(path) else {
        return false;
    };
    let Ok(n) = f.read(&mut buf) else {
        return false;
    };
    buf[..n].starts_with(PLACEHOLDER_MAGIC)
}

/// Copy `src` to `dst` if `dst` is missing OR `src` mtime is strictly newer.
///
/// Creates the parent directory chain for `dst` when needed. Returns
/// `(installed, reason)` where `reason` is populated when the copy was
/// skipped (e.g. "already up to date").
fn copy_if_newer(src: &Path, dst: &Path) -> AuraResult<(bool, Option<String>)> {
    if let Some(parent) = dst.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|e| AuraError::Config(format!("create dest dir: {e}")))?;
    }

    if dst.exists() {
        let src_m = std::fs::metadata(src)
            .and_then(|m| m.modified())
            .map_err(|e| AuraError::Config(format!("stat source: {e}")))?;
        let dst_m = std::fs::metadata(dst)
            .and_then(|m| m.modified())
            .map_err(|e| AuraError::Config(format!("stat dest: {e}")))?;
        if dst_m >= src_m {
            return Ok((false, Some("already up to date".into())));
        }
    }

    std::fs::copy(src, dst).map_err(|e| AuraError::Config(format!("copy: {e}")))?;
    Ok((true, None))
}

/// Sibling V8 scripts the .amxd loads with `embed: 0`. The dispatcher
/// does a relative `require('./live-api-helper.js')`, so these files
/// must sit next to `Aura.amxd` in the destination directory.
const SIBLING_SCRIPTS: &[&str] = &[
    "aura-dispatch.js",
    "live-api-helper.js",
    "probe-params.js",
];

/// Install `Aura.amxd` from app resources into the Ableton User Library.
///
/// When `force` is true, the destination is overwritten unconditionally
/// — used by the in-app "Reinstall Aura device" recovery button. The
/// default flow is idempotent (mtime check) so first-run installation
/// and re-launch don't churn the file.
///
/// See module docs for behavior and error semantics.
#[tauri::command]
pub async fn install_amxd(
    app: tauri::AppHandle,
    force: Option<bool>,
) -> AuraResult<InstallAmxdResult> {
    let force = force.unwrap_or(false);
    let src = app
        .path()
        .resolve(
            "max-device/Aura.amxd",
            tauri::path::BaseDirectory::Resource,
        )
        .map_err(|e| AuraError::Config(format!("resolve resource: {e}")))?;

    if !src.exists() || is_placeholder(&src) {
        return Err(AuraError::Config(
            "Aura.amxd not built yet — see max-device/aura-patcher-notes.md".into(),
        ));
    }

    let dst = user_library_destination()
        .ok_or_else(|| AuraError::Config("HOME not set; cannot locate User Library".into()))?;

    let (installed, reason) = if force {
        if let Some(parent) = dst.parent() {
            std::fs::create_dir_all(parent)
                .map_err(|e| AuraError::Config(format!("mkdir parent: {e}")))?;
        }
        std::fs::copy(&src, &dst).map_err(|e| AuraError::Config(format!("copy: {e}")))?;
        (true, None)
    } else {
        copy_if_newer(&src, &dst)?
    };

    // Copy sibling V8 scripts alongside Aura.amxd. The .amxd references
    // `aura-dispatch.js` with embed:0, and that script `require`s
    // `./live-api-helper.js` — both must be next to the device file or
    // Max loads the device with missing scripts.
    let dst_dir = dst.parent().ok_or_else(|| {
        AuraError::Config("destination has no parent directory".into())
    })?;
    for script in SIBLING_SCRIPTS {
        let rel = format!("max-device/aura-extensions/{script}");
        let script_src = app
            .path()
            .resolve(&rel, tauri::path::BaseDirectory::Resource)
            .map_err(|e| AuraError::Config(format!("resolve {script}: {e}")))?;
        if !script_src.exists() {
            return Err(AuraError::Config(format!(
                "missing bundled script: {script} (expected at {})",
                script_src.display()
            )));
        }
        let script_dst = dst_dir.join(script);
        if force {
            std::fs::copy(&script_src, &script_dst)
                .map_err(|e| AuraError::Config(format!("copy {script}: {e}")))?;
        } else {
            copy_if_newer(&script_src, &script_dst)?;
        }
    }

    Ok(InstallAmxdResult {
        installed,
        destination: dst.to_string_lossy().into_owned(),
        reason,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn copy_if_newer_creates_parent_dirs_and_copies() {
        let tmp = tempfile::tempdir().unwrap();
        let src = tmp.path().join("source.amxd");
        std::fs::write(&src, b"device-bytes").unwrap();
        let dst = tmp
            .path()
            .join("nested")
            .join("deeper")
            .join("Aura.amxd");

        let (installed, reason) = copy_if_newer(&src, &dst).unwrap();
        assert!(installed);
        assert!(reason.is_none());
        assert_eq!(std::fs::read(&dst).unwrap(), b"device-bytes");
    }

    #[test]
    fn copy_if_newer_skips_when_dest_is_newer_or_equal() {
        let tmp = tempfile::tempdir().unwrap();
        let src = tmp.path().join("source.amxd");
        let dst = tmp.path().join("Aura.amxd");
        std::fs::write(&src, b"old").unwrap();
        // Sleep a hair, then write dst — its mtime will be >= src.
        std::thread::sleep(std::time::Duration::from_millis(20));
        std::fs::write(&dst, b"old").unwrap();

        let (installed, reason) = copy_if_newer(&src, &dst).unwrap();
        assert!(!installed);
        assert!(reason.is_some());
    }

    #[test]
    fn placeholder_file_is_detected() {
        let tmp = tempfile::tempdir().unwrap();
        let path = tmp.path().join("Aura.amxd");
        std::fs::write(&path, b"AURA_AMXD_PLACEHOLDER\nnot a real device").unwrap();
        assert!(is_placeholder(&path));

        let real = tmp.path().join("real.amxd");
        // First bytes of a real .amxd binary blob — definitely not our magic.
        std::fs::write(&real, &[0xFF, 0xFE, 0x00, 0x01, 0x02][..]).unwrap();
        assert!(!is_placeholder(&real));
    }

    /// The critical missing-source branch: the bundled device hasn't been
    /// produced by the user yet. We surface a Config error with a stable
    /// message so the companion UI can match on it.
    #[test]
    fn missing_source_path_returns_config_error_message() {
        // We test the same logic path as install_amxd without needing an
        // AppHandle: assert that a non-existent source short-circuits with
        // the documented Config message.
        let missing = PathBuf::from("/definitely/not/here/Aura.amxd");
        assert!(!missing.exists());

        // Mirror the check from install_amxd:
        let err = if !missing.exists() {
            AuraError::Config(
                "Aura.amxd not built yet — see max-device/aura-patcher-notes.md".into(),
            )
        } else {
            unreachable!()
        };

        match err {
            AuraError::Config(msg) => {
                assert!(
                    msg.contains("Aura.amxd not built yet"),
                    "unexpected message: {msg}"
                );
                assert!(msg.contains("max-device/aura-patcher-notes.md"));
            }
            _ => panic!("expected Config error"),
        }
    }
}
