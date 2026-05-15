use rustfft::{num_complex::Complex32, FftPlanner};

const FRAME: usize = 2048;
const HOP: usize = 512;

pub fn detect_onsets(samples: &[f32], sample_rate: u32) -> Vec<f32> {
    if samples.len() < FRAME {
        return vec![];
    }
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(FRAME);
    let mut prev_mag = vec![0f32; FRAME / 2];
    let mut flux = Vec::<f32>::new();
    let mut buf = vec![Complex32::default(); FRAME];

    let n_frames = (samples.len() - FRAME) / HOP;
    for i in 0..n_frames {
        let start = i * HOP;
        for j in 0..FRAME {
            let w = 0.5
                - 0.5
                    * ((2.0 * std::f32::consts::PI * j as f32) / (FRAME as f32 - 1.0)).cos();
            buf[j] = Complex32::new(samples[start + j] * w, 0.0);
        }
        fft.process(&mut buf);
        let mag: Vec<f32> = buf[..FRAME / 2].iter().map(|c| c.norm()).collect();
        let f: f32 = mag
            .iter()
            .zip(prev_mag.iter())
            .map(|(m, p)| (m - p).max(0.0))
            .sum();
        flux.push(f);
        prev_mag = mag;
    }

    let mean = flux.iter().sum::<f32>() / flux.len().max(1) as f32;
    let std = (flux.iter().map(|v| (v - mean).powi(2)).sum::<f32>() / flux.len().max(1) as f32)
        .sqrt();
    let threshold = mean + 1.2 * std;

    let mut onsets = Vec::new();
    let mut last = -10i32;
    for (i, &v) in flux.iter().enumerate() {
        if v > threshold && (i as i32 - last) > (sample_rate as i32 / HOP as i32 / 20).max(2) {
            onsets.push((i * HOP) as f32 / sample_rate as f32);
            last = i as i32;
        }
    }
    onsets
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn empty_input_yields_no_onsets() {
        assert!(detect_onsets(&[], 22050).is_empty());
    }
    #[test]
    fn detects_a_burst() {
        let mut s = vec![0f32; 22050];
        for i in 5000..5500 {
            s[i] = 0.9;
        }
        for i in 12000..12500 {
            s[i] = 0.9;
        }
        let onsets = detect_onsets(&s, 22050);
        assert!(!onsets.is_empty());
    }
}
