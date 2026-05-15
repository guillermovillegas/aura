use crate::error::{AuraError, AuraResult};
use serde::Deserialize;
use std::io::Write;
use std::path::PathBuf;
use zip::{write::SimpleFileOptions, ZipWriter};

#[derive(Debug, Deserialize)]
pub struct SaveReq {
    pub path: String,
    pub project_json: String,
    pub assets: Vec<AssetRef>,
}

#[derive(Debug, Deserialize)]
pub struct AssetRef {
    pub original_path: String,
    pub bytes: Vec<u8>,
}

#[tauri::command]
pub async fn save_project(req: SaveReq) -> AuraResult<String> {
    let path = PathBuf::from(&req.path);
    let f = std::fs::File::create(&path).map_err(|e| AuraError::Api(format!("create: {e}")))?;
    let mut zip = ZipWriter::new(f);
    let opts = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
    zip.start_file("manifest.json", opts)
        .map_err(|e| AuraError::Api(format!("zip: {e}")))?;
    zip.write_all(br#"{"format":"aura","version":1}"#).ok();
    zip.start_file("project.json", opts)
        .map_err(|e| AuraError::Api(format!("zip: {e}")))?;
    zip.write_all(req.project_json.as_bytes()).ok();
    for (i, a) in req.assets.iter().enumerate() {
        let fname = format!(
            "samples/{:04}_{}",
            i,
            std::path::Path::new(&a.original_path)
                .file_name()
                .and_then(|s| s.to_str())
                .unwrap_or("sample.bin")
        );
        zip.start_file(&fname, opts)
            .map_err(|e| AuraError::Api(format!("zip: {e}")))?;
        zip.write_all(&a.bytes)
            .map_err(|e| AuraError::Api(format!("write: {e}")))?;
    }
    zip.finish()
        .map_err(|e| AuraError::Api(format!("finish: {e}")))?;
    Ok(req.path)
}

#[derive(Debug, Deserialize)]
pub struct LoadReq {
    pub path: String,
}

#[derive(Debug, serde::Serialize)]
pub struct LoadResp {
    pub project_json: String,
    pub asset_paths: Vec<String>,
}

#[tauri::command]
pub async fn load_project(req: LoadReq) -> AuraResult<LoadResp> {
    let f = std::fs::File::open(&req.path).map_err(|e| AuraError::Api(format!("open: {e}")))?;
    let mut zip = zip::ZipArchive::new(f).map_err(|e| AuraError::Api(format!("zip: {e}")))?;
    let mut project_json = String::new();
    let mut asset_paths = Vec::new();
    for i in 0..zip.len() {
        let mut entry = zip
            .by_index(i)
            .map_err(|e| AuraError::Api(format!("entry: {e}")))?;
        let name = entry.name().to_string();
        if name == "project.json" {
            std::io::Read::read_to_string(&mut entry, &mut project_json).ok();
        } else if name.starts_with("samples/") {
            let tmp = std::env::temp_dir().join("aura-loaded").join(&name);
            if let Some(parent) = tmp.parent() {
                std::fs::create_dir_all(parent).ok();
            }
            let mut out = std::fs::File::create(&tmp)
                .map_err(|e| AuraError::Api(format!("create: {e}")))?;
            std::io::copy(&mut entry, &mut out).ok();
            asset_paths.push(tmp.to_string_lossy().to_string());
        }
    }
    if project_json.is_empty() {
        return Err(AuraError::Api("no project.json in archive".into()));
    }
    Ok(LoadResp {
        project_json,
        asset_paths,
    })
}

#[derive(Debug, Deserialize)]
pub struct ExportStemsReq {
    pub dir: String,
    pub stems: Vec<Stem>,
}

#[derive(Debug, Deserialize)]
pub struct Stem {
    pub track_id: String,
    pub wav_bytes: Vec<u8>,
}

#[tauri::command]
pub async fn export_stems(req: ExportStemsReq) -> AuraResult<Vec<String>> {
    let dir = PathBuf::from(&req.dir);
    std::fs::create_dir_all(&dir).map_err(|e| AuraError::Api(format!("mkdir: {e}")))?;
    let mut paths = Vec::new();
    for s in req.stems {
        let p = dir.join(format!("{}.wav", s.track_id));
        std::fs::write(&p, &s.wav_bytes).map_err(|e| AuraError::Api(format!("write: {e}")))?;
        paths.push(p.to_string_lossy().to_string());
    }
    Ok(paths)
}

#[derive(Debug, Deserialize)]
pub struct ExportMidiReq {
    pub path: String,
    pub bytes: Vec<u8>,
}

#[tauri::command]
pub async fn export_midi(req: ExportMidiReq) -> AuraResult<String> {
    std::fs::write(&req.path, &req.bytes).map_err(|e| AuraError::Api(format!("write: {e}")))?;
    Ok(req.path)
}
