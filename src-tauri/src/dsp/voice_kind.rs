use rustfft::{num_complex::Complex32, FftPlanner};

#[derive(Debug, Clone, Copy)]
pub enum VoiceKind {
    Hum,
    Sing,
    Beatbox,
    Unknown,
}

pub fn classify(audio_22050: &[f32], onset_count: usize) -> VoiceKind {
    if audio_22050.is_empty() {
        return VoiceKind::Unknown;
    }
    // Zero-crossing rate & spectral centroid heuristic
    let mut zc = 0usize;
    for w in audio_22050.windows(2) {
        if w[0].signum() != w[1].signum() {
            zc += 1;
        }
    }
    let zcr = zc as f32 / audio_22050.len() as f32;

    let frame = 4096.min(audio_22050.len());
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(frame);
    let mut buf: Vec<Complex32> = audio_22050[..frame]
        .iter()
        .map(|&s| Complex32::new(s, 0.0))
        .collect();
    fft.process(&mut buf);
    let mags: Vec<f32> = buf[..frame / 2].iter().map(|c| c.norm()).collect();
    let total: f32 = mags.iter().sum();
    let weighted: f32 = mags.iter().enumerate().map(|(i, m)| i as f32 * m).sum();
    let centroid = if total > 0.0 { weighted / total } else { 0.0 };
    let centroid_hz = centroid * (22050.0 / frame as f32);

    let density = onset_count as f32 / (audio_22050.len() as f32 / 22050.0);
    if zcr > 0.18 && density > 3.0 {
        VoiceKind::Beatbox
    } else if centroid_hz > 1500.0 {
        VoiceKind::Sing
    } else if zcr < 0.06 {
        VoiceKind::Hum
    } else {
        VoiceKind::Unknown
    }
}
