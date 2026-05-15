use rustfft::{num_complex::Complex32, FftPlanner};

/// Detect onsets via spectral flux. Returns onset times in seconds.
pub fn detect_onsets(samples: &[f32], sample_rate: u32) -> Vec<f32> {
    let frame = 1024usize;
    let hop = 512usize;
    if samples.len() < frame {
        return vec![];
    }

    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(frame);

    // Hann window
    let win: Vec<f32> = (0..frame)
        .map(|i| 0.5 * (1.0 - (2.0 * std::f32::consts::PI * i as f32 / (frame - 1) as f32).cos()))
        .collect();

    let nframes = (samples.len() - frame) / hop + 1;
    let bins = frame / 2;
    let mut prev_mag = vec![0f32; bins];
    let mut flux = Vec::with_capacity(nframes);

    for f in 0..nframes {
        let off = f * hop;
        let mut buf: Vec<Complex32> = (0..frame)
            .map(|i| Complex32::new(samples[off + i] * win[i], 0.0))
            .collect();
        fft.process(&mut buf);
        let mut diff = 0f32;
        for b in 0..bins {
            let m = buf[b].norm();
            let d = m - prev_mag[b];
            if d > 0.0 {
                diff += d;
            }
            prev_mag[b] = m;
        }
        flux.push(diff);
    }

    if flux.is_empty() {
        return vec![];
    }

    // Adaptive threshold: local mean over a window
    let win_size = 7usize;
    let mut onsets = Vec::new();
    let hop_time = hop as f32 / sample_rate as f32;
    let min_gap = (0.06 / hop_time).ceil() as usize; // 60 ms minimum gap
    let mut last_onset = 0i32 - min_gap as i32;
    let mean: f32 = flux.iter().copied().sum::<f32>() / flux.len() as f32;

    for i in 1..flux.len() - 1 {
        let lo = i.saturating_sub(win_size);
        let hi = (i + win_size).min(flux.len());
        let local_mean: f32 = flux[lo..hi].iter().copied().sum::<f32>() / (hi - lo) as f32;
        let threshold = local_mean * 1.5 + mean * 0.1;
        if flux[i] > threshold
            && flux[i] > flux[i - 1]
            && flux[i] > flux[i + 1]
            && (i as i32 - last_onset) >= min_gap as i32
        {
            onsets.push(i as f32 * hop_time);
            last_onset = i as i32;
        }
    }
    onsets
}
