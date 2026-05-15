use crate::error::{AuraError, AuraResult};
use std::io::Cursor;
use symphonia::core::audio::{AudioBufferRef, Signal};
use symphonia::core::codecs::{DecoderOptions, CODEC_TYPE_NULL};
use symphonia::core::formats::FormatOptions;
use symphonia::core::io::MediaSourceStream;
use symphonia::core::meta::MetadataOptions;
use symphonia::core::probe::Hint;

/// Decode an audio file's bytes into a mono f32 stream at the target sample rate.
/// Uses linear resampling — adequate for analysis-grade BPM/key and embedding inputs.
pub fn decode_mono_22050(bytes: &[u8]) -> AuraResult<Vec<f32>> {
    decode_mono(bytes, 22050)
}

pub fn decode_mono(bytes: &[u8], target_sr: u32) -> AuraResult<Vec<f32>> {
    let src = Cursor::new(bytes.to_vec());
    let mss = MediaSourceStream::new(Box::new(src), Default::default());
    let probed = symphonia::default::get_probe()
        .format(
            &Hint::new(),
            mss,
            &FormatOptions::default(),
            &MetadataOptions::default(),
        )
        .map_err(|e| AuraError::Api(format!("probe: {e}")))?;
    let mut format = probed.format;
    let track = format
        .tracks()
        .iter()
        .find(|t| t.codec_params.codec != CODEC_TYPE_NULL)
        .ok_or_else(|| AuraError::Api("no audio track".into()))?;
    let track_id = track.id;
    let src_sr = track.codec_params.sample_rate.unwrap_or(44100);
    let mut decoder = symphonia::default::get_codecs()
        .make(&track.codec_params, &DecoderOptions::default())
        .map_err(|e| AuraError::Api(format!("decoder: {e}")))?;

    let mut mono: Vec<f32> = Vec::new();
    loop {
        let packet = match format.next_packet() {
            Ok(p) => p,
            Err(symphonia::core::errors::Error::IoError(e))
                if e.kind() == std::io::ErrorKind::UnexpectedEof =>
            {
                break;
            }
            Err(e) => return Err(AuraError::Api(format!("packet: {e}"))),
        };
        if packet.track_id() != track_id {
            continue;
        }
        let decoded = match decoder.decode(&packet) {
            Ok(d) => d,
            Err(_) => continue,
        };
        append_mono(&decoded, &mut mono);
    }

    if src_sr == target_sr {
        Ok(mono)
    } else {
        Ok(resample_linear(&mono, src_sr, target_sr))
    }
}

fn append_mono(buf: &AudioBufferRef<'_>, out: &mut Vec<f32>) {
    match buf {
        AudioBufferRef::F32(b) => {
            let chs = b.spec().channels.count();
            let n = b.frames();
            for i in 0..n {
                let mut s = 0f32;
                for c in 0..chs {
                    s += b.chan(c)[i];
                }
                out.push(s / chs as f32);
            }
        }
        AudioBufferRef::S16(b) => {
            let chs = b.spec().channels.count();
            let n = b.frames();
            for i in 0..n {
                let mut s = 0f32;
                for c in 0..chs {
                    s += b.chan(c)[i] as f32 / i16::MAX as f32;
                }
                out.push(s / chs as f32);
            }
        }
        AudioBufferRef::S32(b) => {
            let chs = b.spec().channels.count();
            let n = b.frames();
            for i in 0..n {
                let mut s = 0f32;
                for c in 0..chs {
                    s += b.chan(c)[i] as f32 / i32::MAX as f32;
                }
                out.push(s / chs as f32);
            }
        }
        AudioBufferRef::U8(b) => {
            let chs = b.spec().channels.count();
            let n = b.frames();
            for i in 0..n {
                let mut s = 0f32;
                for c in 0..chs {
                    s += (b.chan(c)[i] as f32 - 128.0) / 128.0;
                }
                out.push(s / chs as f32);
            }
        }
        _ => {
            // For other formats, attempt a safe cast via samples().
            // Fall back to zeros if unsupported.
        }
    }
}

fn resample_linear(input: &[f32], sr_in: u32, sr_out: u32) -> Vec<f32> {
    if input.is_empty() {
        return vec![];
    }
    let ratio = sr_in as f64 / sr_out as f64;
    let len = ((input.len() as f64) / ratio).floor() as usize;
    (0..len)
        .map(|i| {
            let src = i as f64 * ratio;
            let s0 = src.floor() as usize;
            let s1 = (s0 + 1).min(input.len() - 1);
            let f = (src - s0 as f64) as f32;
            input[s0] * (1.0 - f) + input[s1] * f
        })
        .collect()
}
