use crate::error::{AuraError, AuraResult};
use std::io::Cursor;
use symphonia::core::{
    audio::{AudioBufferRef, Signal},
    codecs::DecoderOptions,
    formats::FormatOptions,
    io::MediaSourceStream,
    meta::MetadataOptions,
    probe::Hint,
};

pub fn decode_mono_22050(bytes: &[u8]) -> AuraResult<Vec<f32>> {
    let cursor = Cursor::new(bytes.to_vec());
    let mss = MediaSourceStream::new(Box::new(cursor), Default::default());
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
        .default_track()
        .ok_or_else(|| AuraError::Api("no track".into()))?;
    let codec_params = track.codec_params.clone();
    let mut decoder = symphonia::default::get_codecs()
        .make(&codec_params, &DecoderOptions::default())
        .map_err(|e| AuraError::Api(format!("decoder: {e}")))?;
    let sr_in = codec_params.sample_rate.unwrap_or(44100);
    let mut mono = Vec::<f32>::new();

    while let Ok(packet) = format.next_packet() {
        let decoded = decoder
            .decode(&packet)
            .map_err(|e| AuraError::Api(format!("decode: {e}")))?;
        match decoded {
            AudioBufferRef::F32(buf) => {
                let chans = buf.spec().channels.count();
                let frames = buf.frames();
                for f in 0..frames {
                    let mut acc = 0f32;
                    for c in 0..chans {
                        acc += buf.chan(c)[f];
                    }
                    mono.push(acc / chans as f32);
                }
            }
            other => {
                let spec = *other.spec();
                let chans = spec.channels.count();
                let mut sample_buf = symphonia::core::audio::SampleBuffer::<f32>::new(
                    other.capacity() as u64,
                    spec,
                );
                sample_buf.copy_interleaved_ref(other);
                let interleaved = sample_buf.samples();
                for chunk in interleaved.chunks(chans) {
                    mono.push(chunk.iter().sum::<f32>() / chans as f32);
                }
            }
        }
    }

    if sr_in == 22050 {
        return Ok(mono);
    }
    Ok(resample_linear(&mono, sr_in, 22050))
}

fn resample_linear(input: &[f32], sr_in: u32, sr_out: u32) -> Vec<f32> {
    if input.is_empty() {
        return vec![];
    }
    let ratio = sr_in as f64 / sr_out as f64;
    let out_len = ((input.len() as f64) / ratio).floor() as usize;
    let mut out = Vec::with_capacity(out_len);
    for i in 0..out_len {
        let src = i as f64 * ratio;
        let s0 = src.floor() as usize;
        let s1 = (s0 + 1).min(input.len() - 1);
        let frac = (src - s0 as f64) as f32;
        out.push(input[s0] * (1.0 - frac) + input[s1] * frac);
    }
    out
}
