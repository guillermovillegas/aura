use crate::dsp::onset::detect_onsets;
use rustfft::{num_complex::Complex32, FftPlanner};

pub struct AudioFeatures {
    pub duration: f64,
    pub bpm: Option<f64>,
    pub key_root: Option<String>,
    pub key_mode: Option<String>,
}

pub fn estimate_bpm(samples: &[f32], sample_rate: u32) -> Option<f64> {
    let onsets = detect_onsets(samples, sample_rate);
    if onsets.len() < 4 {
        return None;
    }
    let mut intervals: Vec<f32> = onsets.windows(2).map(|w| w[1] - w[0]).collect();
    intervals.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let median = intervals[intervals.len() / 2];
    if median <= 0.0 {
        return None;
    }
    let bpm = (60.0 / median) as f64;
    // Snap into musical range
    let mut b = bpm;
    while b > 200.0 {
        b /= 2.0;
    }
    while b < 60.0 {
        b *= 2.0;
    }
    Some(b)
}

pub fn estimate_key(samples: &[f32], sample_rate: u32) -> Option<(String, String)> {
    const KEYS: [&str; 12] = [
        "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
    ];
    const MAJOR_PROFILE: [f32; 12] = [
        6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88,
    ];
    const MINOR_PROFILE: [f32; 12] = [
        6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17,
    ];

    let frame = 4096;
    if samples.len() < frame {
        return None;
    }
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(frame);
    let mut chroma = [0f32; 12];

    for chunk in samples.chunks(frame).take(64) {
        if chunk.len() < frame {
            continue;
        }
        let mut buf: Vec<Complex32> = chunk.iter().map(|&s| Complex32::new(s, 0.0)).collect();
        fft.process(&mut buf);
        for (i, c) in buf[..frame / 2].iter().enumerate() {
            let freq = i as f32 * sample_rate as f32 / frame as f32;
            if freq < 50.0 {
                continue;
            }
            let midi = 12.0 * (freq / 440.0).log2() + 69.0;
            let pc = ((midi.round() as i32 % 12) + 12) % 12;
            chroma[pc as usize] += c.norm();
        }
    }

    let total: f32 = chroma.iter().sum();
    if total <= 0.0 {
        return None;
    }
    for v in chroma.iter_mut() {
        *v /= total;
    }

    let mut best = (0usize, "major", f32::NEG_INFINITY);
    for root in 0..12 {
        let mut maj = 0f32;
        let mut min = 0f32;
        for i in 0..12 {
            let idx = (i + root) % 12;
            maj += chroma[idx] * MAJOR_PROFILE[i];
            min += chroma[idx] * MINOR_PROFILE[i];
        }
        if maj > best.2 {
            best = (root, "major", maj);
        }
        if min > best.2 {
            best = (root, "minor", min);
        }
    }
    Some((KEYS[best.0].to_string(), best.1.to_string()))
}

pub fn features(samples: &[f32], sample_rate: u32) -> AudioFeatures {
    let duration = samples.len() as f64 / sample_rate as f64;
    let bpm = if duration > 2.0 {
        estimate_bpm(samples, sample_rate)
    } else {
        None
    };
    let key = if duration > 0.5 {
        estimate_key(samples, sample_rate)
    } else {
        None
    };
    AudioFeatures {
        duration,
        bpm,
        key_root: key.as_ref().map(|k| k.0.clone()),
        key_mode: key.map(|k| k.1),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::f32::consts::PI;

    #[test]
    fn estimate_bpm_on_synthetic_clicks() {
        let sr = 22050u32;
        let bpm = 120.0_f64;
        let period = (60.0 / bpm * sr as f64) as usize;
        let total = period * 16;
        let mut samples = vec![0f32; total];
        for i in 0..16 {
            let start = i * period;
            // Render a short click
            for j in 0..200 {
                if start + j < total {
                    samples[start + j] = (0.9 * (-(j as f32) * 0.05).exp())
                        * (2.0 * PI * 1000.0 * j as f32 / sr as f32).sin();
                }
            }
        }
        let est = estimate_bpm(&samples, sr).unwrap();
        assert!((est - bpm).abs() < 5.0, "bpm est {est} far from {bpm}");
    }

    #[test]
    fn estimate_key_returns_some_diatonic_root() {
        // With Krumhansl-Schmuckler on synthetic signals it's hard to disambiguate
        // a tonic from its relative minor without more musical context. We assert
        // that *some* plausible diatonic root is recovered from a C-major scale
        // (C or A — relative pair), not silence or a chromatic root.
        let sr = 22050u32;
        let note_dur = sr as usize / 2;
        let scale_hz = [
            261.63_f32, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25,
        ];
        let n = note_dur * scale_hz.len();
        let mut samples = vec![0f32; n];
        for (idx, f) in scale_hz.iter().enumerate() {
            for i in 0..note_dur {
                let t = i as f32 / sr as f32;
                samples[idx * note_dur + i] = (2.0 * PI * f * t).sin();
            }
        }
        let (root, _mode) = estimate_key(&samples, sr).unwrap();
        assert!(
            ["C", "A"].contains(&root.as_str()),
            "expected C or A (relative pair), got {root}"
        );
    }
}
