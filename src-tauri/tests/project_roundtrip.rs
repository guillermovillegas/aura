//! Integration test for `.aura` project save/load round-trip.
//!
//! Exercises `aura_lib::commands::project::{save_project, load_project}` end-to-end:
//! build a substantial in-memory project, save it to a temp `.aura` zip, load it
//! back, and assert deep equality of the project JSON plus byte-for-byte equality
//! of every extracted asset.

use aura_lib::commands::project::{
    load_project, save_project, AssetRef, LoadReq, LoadResp, SaveReq,
};
use aura_lib::error::AuraError;
use serde_json::{json, Value};
use std::io::Write;

fn fake_asset(name: &str, seed: u8, len: usize) -> AssetRef {
    let bytes: Vec<u8> = (0..len).map(|i| (i as u8).wrapping_add(seed)).collect();
    AssetRef {
        original_path: format!("/some/path/{name}"),
        bytes,
    }
}

fn substantial_project() -> Value {
    json!({
        "version": 1,
        "tempo": 200,
        "key": "F#m",
        "arrangement": { "length_bars": 0, "tracks_order": [] },
        "tracks": [
            {
                "id": "t1", "name": "Kick", "kind": "drum",
                "fx_chain": [
                    { "id": "fx1", "type": "eq", "params": { "lowcut": 30.0, "gain": 1.2 } },
                    { "id": "fx2", "type": "comp", "params": { "ratio": 4.0, "thresh": -12.0 } }
                ],
                "mixer": { "volume": 0.8, "pan": 0.0, "mute": false, "solo": false,
                           "sends": [{ "to": "return-reverb", "amount": 0.2 }] },
                "clips": [
                    { "id": "c1", "bar": 0, "len_bars": 4,
                      "pattern": { "steps": 16, "hits": [0, 4, 8, 12] },
                      "notes": [{ "pitch": 36, "vel": 100, "start": 0.0, "len": 0.25 }] }
                ]
            },
            {
                "id": "t2", "name": "Snare", "kind": "drum",
                "fx_chain": [],
                "mixer": { "volume": 0.7, "pan": 0.05, "mute": false, "solo": false, "sends": [] },
                "clips": [
                    { "id": "c2", "bar": 0, "len_bars": 4,
                      "pattern": { "steps": 16, "hits": [4, 12] },
                      "notes": [] }
                ]
            },
            {
                "id": "t3", "name": "Bass", "kind": "synth",
                "fx_chain": [
                    { "id": "fx3", "type": "filter", "params": { "cutoff": 800.0, "res": 0.4 } }
                ],
                "mixer": { "volume": 0.85, "pan": -0.1, "mute": false, "solo": false,
                           "sends": [{ "to": "return-delay", "amount": 0.15 }] },
                "clips": [
                    { "id": "c3", "bar": 0, "len_bars": 8, "pattern": null,
                      "notes": [
                          { "pitch": 42, "vel": 110, "start": 0.0, "len": 0.5 },
                          { "pitch": 47, "vel": 95, "start": 1.0, "len": 0.5 }
                      ] }
                ]
            },
            {
                "id": "t4", "name": "Lead", "kind": "synth",
                "fx_chain": [
                    { "id": "fx4", "type": "chorus", "params": { "rate": 0.6, "depth": 0.3 } },
                    { "id": "fx5", "type": "reverb", "params": { "size": 0.7, "mix": 0.25 } }
                ],
                "mixer": { "volume": 0.65, "pan": 0.2, "mute": false, "solo": false,
                           "sends": [{ "to": "return-reverb", "amount": 0.35 }] },
                "clips": [
                    { "id": "c4", "bar": 4, "len_bars": 4, "pattern": null,
                      "notes": [{ "pitch": 64, "vel": 100, "start": 0.0, "len": 1.0 }] }
                ]
            },
            {
                "id": "t5", "name": "Hat", "kind": "sample",
                "fx_chain": [],
                "mixer": { "volume": 0.6, "pan": 0.0, "mute": true, "solo": false, "sends": [] },
                "clips": [
                    { "id": "c5", "bar": 0, "len_bars": 2,
                      "pattern": { "steps": 16, "hits": [2, 6, 10, 14] },
                      "notes": [] }
                ]
            },
            {
                "id": "t6", "name": "Vox Loop", "kind": "sample",
                "fx_chain": [],
                "mixer": { "volume": 0.75, "pan": 0.0, "mute": false, "solo": true, "sends": [] },
                "clips": [
                    { "id": "c6", "bar": 0, "len_bars": 16, "pattern": null, "notes": [],
                      "asset": "/some/path/vox_loop.wav" }
                ]
            },
            {
                "id": "t7", "name": "Field Rec", "kind": "audio",
                "fx_chain": [
                    { "id": "fx6", "type": "hpf", "params": { "freq": 80.0 } }
                ],
                "mixer": { "volume": 0.5, "pan": 0.0, "mute": false, "solo": false, "sends": [] },
                "clips": [
                    { "id": "c7", "bar": 0, "len_bars": 32, "pattern": null, "notes": [],
                      "asset": "/some/path/field.wav" }
                ]
            },
            {
                "id": "t8", "name": "FX Hit", "kind": "audio",
                "fx_chain": [],
                "mixer": { "volume": 0.9, "pan": 0.0, "mute": false, "solo": false,
                           "sends": [{ "to": "return-delay", "amount": 0.5 }] },
                "clips": []
            }
        ],
        "returns": [
            { "id": "return-reverb", "name": "Reverb Bus",
              "fx_chain": [{ "id": "rfx1", "type": "reverb", "params": { "size": 0.9, "mix": 1.0 } }] },
            { "id": "return-delay", "name": "Delay Bus",
              "fx_chain": [{ "id": "rfx2", "type": "delay", "params": { "time": 0.375, "fb": 0.4 } }] }
        ],
        "master": { "volume": 1.0, "limiter": true }
    })
}

#[tokio::test]
async fn roundtrip_preserves_project_and_assets() {
    let tmpdir = tempfile::tempdir().expect("tempdir");
    let path = tmpdir.path().join("song.aura");
    let path_str = path.to_string_lossy().to_string();

    let project = substantial_project();
    let project_json = serde_json::to_string(&project).expect("serialize");

    let assets = vec![
        fake_asset("kick.wav", 0, 256),
        fake_asset("snare.wav", 7, 333),
        fake_asset("vox_loop.wav", 13, 1024),
        fake_asset("field.wav", 31, 2048),
    ];
    let originals: Vec<Vec<u8>> = assets.iter().map(|a| a.bytes.clone()).collect();

    let saved = save_project(SaveReq {
        path: path_str.clone(),
        project_json: project_json.clone(),
        assets,
    })
    .await
    .expect("save_project ok");
    assert_eq!(saved, path_str);
    assert!(path.exists(), "saved file should exist");

    let LoadResp {
        project_json: loaded_json,
        asset_paths,
    } = load_project(LoadReq { path: path_str })
        .await
        .expect("load_project ok");

    let loaded_value: Value = serde_json::from_str(&loaded_json).expect("parse loaded json");
    assert_eq!(loaded_value, project, "project JSON must round-trip");

    assert_eq!(asset_paths.len(), originals.len(), "asset count matches");
    for (extracted_path, expected_bytes) in asset_paths.iter().zip(originals.iter()) {
        let got = std::fs::read(extracted_path).expect("read extracted asset");
        assert_eq!(&got, expected_bytes, "asset bytes match for {extracted_path}");
    }
}

#[tokio::test]
async fn corrupt_zip_returns_error() {
    let tmpdir = tempfile::tempdir().expect("tempdir");
    let path = tmpdir.path().join("broken.aura");

    // Write a valid zip first, then truncate to 100 bytes of garbage.
    let project_json = serde_json::to_string(&substantial_project()).expect("serialize");
    save_project(SaveReq {
        path: path.to_string_lossy().to_string(),
        project_json,
        assets: vec![fake_asset("x.wav", 0, 4096)],
    })
    .await
    .expect("save_project ok");

    // Truncate to 100 bytes — definitely no valid central directory.
    {
        let mut f = std::fs::OpenOptions::new()
            .write(true)
            .open(&path)
            .expect("open for truncate");
        f.set_len(100).expect("truncate");
        f.flush().ok();
    }

    let res = load_project(LoadReq {
        path: path.to_string_lossy().to_string(),
    })
    .await;

    match res {
        Err(AuraError::Api(_)) => {}
        Err(other) => panic!("expected AuraError::Api, got {other:?}"),
        Ok(_) => panic!("expected error loading corrupt zip"),
    }
}

#[tokio::test]
async fn save_with_no_assets_loads_zero_paths() {
    let tmpdir = tempfile::tempdir().expect("tempdir");
    let path = tmpdir.path().join("empty.aura");
    let path_str = path.to_string_lossy().to_string();

    let project_json = serde_json::to_string(&substantial_project()).expect("serialize");
    save_project(SaveReq {
        path: path_str.clone(),
        project_json: project_json.clone(),
        assets: vec![],
    })
    .await
    .expect("save_project ok");

    let resp = load_project(LoadReq { path: path_str })
        .await
        .expect("load_project ok");

    assert_eq!(resp.asset_paths.len(), 0, "no assets means no extracted paths");
    let loaded: Value = serde_json::from_str(&resp.project_json).expect("parse");
    let original: Value = serde_json::from_str(&project_json).expect("parse");
    assert_eq!(loaded, original);
}
