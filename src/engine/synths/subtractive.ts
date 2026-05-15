// Subtractive synth: 2 detuned saw oscillators → biquad lowpass → amp envelope.
// Optional LFO modulating filter cutoff.
//
// Registered against @strudel/web via `registerSound`. The Strudel surface API
// names are version-dependent; we soft-fail if `registerSound` is unavailable
// so non-browser environments (tests, SSR) don't blow up.

type StrudelLike = {
  registerSound?: (
    name: string,
    onTrigger: (
      time: number,
      value: Record<string, number>,
      onended: () => void,
    ) => { stop: () => void } | void,
  ) => void;
};

export function registerSubtractive(strudel: unknown): void {
  if (typeof window === 'undefined') return;
  const mod = strudel as StrudelLike;
  if (typeof mod.registerSound !== 'function') return;

  mod.registerSound('sub', (time, value, onended) => {
    const w = window as unknown as { __auraCtx?: AudioContext };
    const ac = w.__auraCtx ?? new AudioContext();
    w.__auraCtx = ac;
    const dest = ac.destination;
    const freq = value.freq ?? 220;
    const detune = value.detune ?? 12;
    const cutoff = value.cutoff ?? 1500;
    const resonance = value.resonance ?? 1;
    const attack = value.attack ?? 0.01;
    const release = value.release ?? 0.3;
    const lfoRate = value.lfoRate ?? 0;
    const lfoDepth = value.lfoDepth ?? 0;

    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq;
    osc1.detune.value = -detune;
    osc2.detune.value = detune;

    const mix = ac.createGain();
    mix.gain.value = 0.4;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = resonance;

    const amp = ac.createGain();
    amp.gain.value = 0;

    osc1.connect(mix);
    osc2.connect(mix);
    mix.connect(filter);
    filter.connect(amp);
    amp.connect(dest);

    let lfo: OscillatorNode | null = null;
    let lfoGain: GainNode | null = null;
    if (lfoRate > 0 && lfoDepth > 0) {
      lfo = ac.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = lfoRate;
      lfoGain = ac.createGain();
      lfoGain.gain.value = lfoDepth * cutoff * 0.5;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(time);
    }

    osc1.start(time);
    osc2.start(time);
    amp.gain.linearRampToValueAtTime(0.4, time + attack);
    amp.gain.linearRampToValueAtTime(0, time + attack + release);

    const stop = time + attack + release + 0.05;
    osc1.stop(stop);
    osc2.stop(stop);
    if (lfo) lfo.stop(stop);
    setTimeout(onended, (stop - ac.currentTime) * 1000);

    return { stop: () => {} };
  });
}
