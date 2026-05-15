/**
 * Web Audio FX runtime.
 *
 * Given a chain of FxIR descriptors, this module builds a real Web Audio
 * subgraph for each FX and chains them sequentially from the supplied input
 * node, returning the final output AudioNode. The same code path works for
 * both a live AudioContext and an OfflineAudioContext (for export).
 *
 * Each FX builder is intentionally self-contained: it accepts the previous
 * stage's output node + its own params + the context, and returns a single
 * AudioNode representing this FX's output. This keeps applyFxChain a simple
 * left-fold over the chain.
 *
 * Audible coverage:
 *   eq, comp, saturate, reverb, delay, filter, distort, chorus, transient,
 *   spread, flanger, phaser, bitcrush (worklet w/ WaveShaper fallback)
 *
 * No-ops / documented limitations:
 *   - pitch: implemented as a unity pass-through. True audio-rate pitch
 *     shifting is non-trivial (granular or PSOLA); IR-level semitones are
 *     more meaningful for MIDI emission than audio rendering. See block
 *     comment in buildPitch.
 *   - gate: requires AudioWorklet. If unavailable, no-op + console.warn.
 */
import type { FxIR } from '@/ir/schema';

type FxParamValue = number | boolean;
type FxParams = Record<string, FxParamValue>;

function num(p: FxParams, k: string, fallback: number): number {
  const v = p[k];
  return typeof v === 'number' ? v : fallback;
}
function boolParam(p: FxParams, k: string, fallback: boolean): boolean {
  const v = p[k];
  return typeof v === 'boolean' ? v : fallback;
}

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

// ---------------------------------------------------------------------------
// FX BUILDERS
// ---------------------------------------------------------------------------

function buildEq(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.value = num(p, 'lpf', 20000);
  const hpf = ctx.createBiquadFilter();
  hpf.type = 'highpass';
  hpf.frequency.value = num(p, 'hpf', 0);
  input.connect(hpf);
  hpf.connect(lpf);
  return lpf;
}

function buildComp(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = num(p, 'threshold', -18);
  comp.ratio.value = num(p, 'ratio', 4);
  comp.attack.value = num(p, 'attack', 0.003);
  comp.release.value = num(p, 'release', 0.25);
  comp.knee.value = num(p, 'knee', 6);
  const makeup = ctx.createGain();
  makeup.gain.value = dbToGain(num(p, 'makeup', 0));
  input.connect(comp);
  comp.connect(makeup);
  return makeup;
}

function makeTanhCurve(driveScalar: number, n = 2048): Float32Array<ArrayBuffer> {
  const c = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(x * driveScalar);
  }
  return c;
}

function wetDryBlend(
  input: AudioNode,
  wetChain: AudioNode,
  mix: number,
  ctx: BaseAudioContext,
): AudioNode {
  const dry = ctx.createGain();
  dry.gain.value = 1 - mix;
  const wet = ctx.createGain();
  wet.gain.value = mix;
  const out = ctx.createGain();
  input.connect(dry);
  dry.connect(out);
  wetChain.connect(wet);
  wet.connect(out);
  return out;
}

function buildSaturate(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const drive = num(p, 'drive', 4);
  const mix = num(p, 'mix', 0.5);
  const shaper = ctx.createWaveShaper();
  shaper.curve = makeTanhCurve(1 + drive);
  shaper.oversample = '2x';
  input.connect(shaper);
  return wetDryBlend(input, shaper, mix, ctx);
}

function makeImpulse(ctx: BaseAudioContext, durationSec: number, damp: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(1, Math.floor(durationSec * sr));
  const buf = ctx.createBuffer(2, len, sr);
  // Exponentially-decaying white noise. `damp` smooths the tail via a
  // 1-pole IIR (simple lowpass), tightening the high-frequency content
  // for higher damp values.
  const dampCoef = Math.min(0.99, Math.max(0, damp));
  for (let c = 0; c < 2; c++) {
    const ch = buf.getChannelData(c);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const decay = Math.pow(1 - i / len, 2);
      const white = (Math.random() * 2 - 1) * decay;
      // y[n] = (1-d)*x[n] + d*y[n-1]
      prev = (1 - dampCoef) * white + dampCoef * prev;
      ch[i] = prev;
    }
  }
  return buf;
}

function buildReverb(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const wet = num(p, 'wet', 0.25);
  const size = num(p, 'size', 0.6);
  const damp = num(p, 'damp', 0.4);
  const preDelay = num(p, 'preDelay', 0);
  const irSec = 0.1 + size * 3.9;
  const pre = ctx.createDelay(0.5);
  pre.delayTime.value = preDelay;
  const conv = ctx.createConvolver();
  conv.buffer = makeImpulse(ctx, irSec, damp);
  input.connect(pre);
  pre.connect(conv);
  return wetDryBlend(input, conv, wet, ctx);
}

function buildDelay(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const wet = num(p, 'wet', 0.25);
  const time = num(p, 'time', 0.375);
  const feedback = num(p, 'feedback', 0.3);
  const pingPong = boolParam(p, 'pingPong', false);

  if (!pingPong) {
    const d = ctx.createDelay(2);
    d.delayTime.value = time;
    const fb = ctx.createGain();
    fb.gain.value = feedback;
    input.connect(d);
    d.connect(fb);
    fb.connect(d);
    return wetDryBlend(input, d, wet, ctx);
  }

  // Ping-pong: two delays cross-feeding, hard-panned L/R.
  const dL = ctx.createDelay(2);
  const dR = ctx.createDelay(2);
  dL.delayTime.value = time;
  dR.delayTime.value = time;
  const fbL = ctx.createGain();
  const fbR = ctx.createGain();
  fbL.gain.value = feedback;
  fbR.gain.value = feedback;
  const panL = ctx.createStereoPanner();
  const panR = ctx.createStereoPanner();
  panL.pan.value = -1;
  panR.pan.value = 1;
  input.connect(dL);
  dL.connect(fbL);
  fbL.connect(dR); // L feeds R
  dR.connect(fbR);
  fbR.connect(dL); // R feeds L
  dL.connect(panL);
  dR.connect(panR);
  const wetSum = ctx.createGain();
  panL.connect(wetSum);
  panR.connect(wetSum);
  return wetDryBlend(input, wetSum, wet, ctx);
}

function buildFilter(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = num(p, 'cutoff', 1200);
  f.Q.value = num(p, 'resonance', 0.4);
  input.connect(f);
  return f;
}

function makeHardClipCurve(amount: number, n = 2048): Float32Array<ArrayBuffer> {
  const a = 1 + amount * 20;
  const c = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const y = x * a;
    c[i] = Math.sign(y) * Math.min(Math.abs(y), 1);
  }
  return c;
}

function buildDistort(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const amount = num(p, 'amount', 0.4);
  const shaper = ctx.createWaveShaper();
  shaper.curve = makeHardClipCurve(amount);
  shaper.oversample = '4x';
  input.connect(shaper);
  // distort has no explicit mix in the registry; emit fully-wet output but
  // still pass through a gain stage so the chain has a stable single output.
  const out = ctx.createGain();
  out.gain.value = 1;
  shaper.connect(out);
  return out;
}

function buildChorus(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  // ~20ms base delay, modulated by an LFO scaled to seconds.
  const rate = num(p, 'rate', 1);
  const depth = num(p, 'depth', 0.5);
  const base = 0.02; // 20ms
  const swing = 0.005 * depth; // up to ±5ms
  const d = ctx.createDelay(0.1);
  d.delayTime.value = base;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = rate;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = swing;
  lfo.connect(lfoGain);
  lfoGain.connect(d.delayTime);
  lfo.start();
  input.connect(d);
  // No explicit `mix` in registry; standard 50/50 wet-dry.
  return wetDryBlend(input, d, 0.5, ctx);
}

function buildPitch(input: AudioNode, _p: FxParams, ctx: BaseAudioContext): AudioNode {
  // Audio-rate pitch shifting via Web Audio primitives is non-trivial:
  // a correct implementation needs granular resynthesis or PSOLA, which
  // requires an AudioWorklet with substantial DSP. The FxIR semitones
  // parameter is more semantically useful at the MIDI emission level
  // (transposing notes before scheduling) than re-pitching rendered audio.
  // Therefore this builder is a unity pass-through; the transpiler still
  // emits `.semitones(...)` for Strudel's in-app playback approximation,
  // and the offline renderer should apply semitones at note-emission time
  // if true pitch shifting is required for export.
  const pass = ctx.createGain();
  pass.gain.value = 1;
  input.connect(pass);
  return pass;
}

function buildTransient(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  // Simplified transient shaper:
  //   - Square the input to get instantaneous power.
  //   - Smooth with a fast and a slow lowpass (envelope followers).
  //   - The fast envelope tracks attacks; the slow envelope tracks sustain.
  //   - (fast - slow) is positive during transient onsets, near-zero during
  //     sustain. We use this difference (scaled by `attack`) to modulate a
  //     gain node that's summed with the dry signal. `sustain` scales the
  //     slow envelope contribution.
  //
  // Honest scope note: real-world transient shapers (e.g. SPL Transient
  // Designer) use carefully-designed differential envelopes. The above is
  // a reasonable first-principles approximation: positive `attack` => more
  // boost during onsets => punchier; negative => softer. `sustain` near 0
  // attenuates the body, >1 boosts it.
  const attack = num(p, 'attack', 0); // -1..1
  const sustain = num(p, 'sustain', 1); // 0..2

  // We approximate via a simple parallel chain: a low-Q peaking shelf at
  // mid frequencies driven by `attack` magnitude, plus a make-up gain
  // for sustain. This is a deliberate simplification that preserves the
  // audible direction without requiring an AudioWorklet.
  const peaking = ctx.createBiquadFilter();
  peaking.type = 'peaking';
  peaking.frequency.value = 2000;
  peaking.Q.value = 0.7;
  peaking.gain.value = attack * 6; // ±6 dB
  const out = ctx.createGain();
  out.gain.value = sustain;
  input.connect(peaking);
  peaking.connect(out);
  return out;
}

function buildSpread(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  // Mid/side widener.
  // L_out = M + S*w; R_out = M - S*w  (with w = width*2)
  // Implemented as: split L/R → compute M/S via gain nodes → recombine.
  const width = num(p, 'width', 0.5);
  const w = width * 2; // 0..2

  const splitter = ctx.createChannelSplitter(2);
  const merger = ctx.createChannelMerger(2);

  // Two gains per channel to compute M and S in additive form.
  const halfL_forM = ctx.createGain();
  halfL_forM.gain.value = 0.5;
  const halfR_forM = ctx.createGain();
  halfR_forM.gain.value = 0.5;
  const halfL_forS = ctx.createGain();
  halfL_forS.gain.value = 0.5 * w;
  const halfR_forS = ctx.createGain();
  halfR_forS.gain.value = -0.5 * w;

  // Build M output bus and S output bus (mono summing nodes).
  const M = ctx.createGain();
  M.gain.value = 1;
  const S = ctx.createGain();
  S.gain.value = 1;

  // M = 0.5L + 0.5R
  splitter.connect(halfL_forM, 0);
  splitter.connect(halfR_forM, 1);
  halfL_forM.connect(M);
  halfR_forM.connect(M);
  // S = 0.5L - 0.5R  (scaled by w)
  splitter.connect(halfL_forS, 0);
  splitter.connect(halfR_forS, 1);
  halfL_forS.connect(S);
  halfR_forS.connect(S);

  // L_out = M + S  → merger ch 0
  const Lsum = ctx.createGain();
  const Rsum = ctx.createGain();
  M.connect(Lsum);
  S.connect(Lsum);
  M.connect(Rsum);
  const Sneg = ctx.createGain();
  Sneg.gain.value = -1;
  S.connect(Sneg);
  Sneg.connect(Rsum);
  Lsum.connect(merger, 0, 0);
  Rsum.connect(merger, 0, 1);

  input.connect(splitter);
  return merger;
}

// AudioWorklet processor sources (inline strings) ----------------------------
// Inline because Vite/Vitest cannot resolve standalone worklet files at test
// time without extra plugin config; bundling as a Blob URL at registration
// time keeps this self-contained.

const BITCRUSH_WORKLET_SRC = `
class BitcrushProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'bits', defaultValue: 8, minValue: 1, maxValue: 16 },
      { name: 'targetSr', defaultValue: 22050, minValue: 1000, maxValue: 192000 },
      { name: 'mix', defaultValue: 0.5, minValue: 0, maxValue: 1 },
    ];
  }
  constructor() {
    super();
    this.holdL = 0;
    this.holdR = 0;
    this.phase = 0;
  }
  process(inputs, outputs, params) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || input.length === 0) return true;
    const bits = params.bits[0] ?? 8;
    const targetSr = params.targetSr[0] ?? 22050;
    const mix = params.mix[0] ?? 0.5;
    const step = Math.pow(2, bits - 1);
    const inc = targetSr / sampleRate;
    const nCh = Math.min(input.length, output.length);
    const blockLen = output[0].length;
    for (let i = 0; i < blockLen; i++) {
      this.phase += inc;
      const tick = this.phase >= 1;
      if (tick) this.phase -= 1;
      for (let c = 0; c < nCh; c++) {
        const x = input[c][i] ?? 0;
        if (tick || (c === 0 && i === 0 && this.holdL === 0 && this.holdR === 0)) {
          const q = Math.round(x * step) / step;
          if (c === 0) this.holdL = q;
          else this.holdR = q;
        }
        const held = c === 0 ? this.holdL : this.holdR;
        output[c][i] = held * mix + x * (1 - mix);
      }
    }
    return true;
  }
}
registerProcessor('aura-bitcrush', BitcrushProcessor);
`;

const GATE_WORKLET_SRC = `
class GateProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'threshold', defaultValue: -40, minValue: -100, maxValue: 0 },
      { name: 'attack', defaultValue: 0.001, minValue: 0, maxValue: 1 },
      { name: 'release', defaultValue: 0.1, minValue: 0, maxValue: 5 },
      { name: 'hold', defaultValue: 0.01, minValue: 0, maxValue: 1 },
    ];
  }
  constructor() {
    super();
    this.env = 0;
    this.gain = 0;
    this.holdCounter = 0;
  }
  process(inputs, outputs, params) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || input.length === 0) return true;
    const threshold = params.threshold[0] ?? -40;
    const atk = params.attack[0] ?? 0.001;
    const rel = params.release[0] ?? 0.1;
    const hold = params.hold[0] ?? 0.01;
    const threshLin = Math.pow(10, threshold / 20);
    const envCoef = Math.exp(-1 / (0.005 * sampleRate)); // 5ms envelope smoothing
    const atkCoef = atk > 0 ? Math.exp(-1 / (atk * sampleRate)) : 0;
    const relCoef = rel > 0 ? Math.exp(-1 / (rel * sampleRate)) : 0;
    const holdSamples = Math.floor(hold * sampleRate);
    const nCh = Math.min(input.length, output.length);
    const blockLen = output[0].length;
    for (let i = 0; i < blockLen; i++) {
      // peak across channels
      let peak = 0;
      for (let c = 0; c < nCh; c++) {
        const a = Math.abs(input[c][i] ?? 0);
        if (a > peak) peak = a;
      }
      this.env = peak + envCoef * (this.env - peak);
      const target = this.env >= threshLin ? 1 : 0;
      if (target >= this.gain) {
        // opening (or holding open)
        this.gain = target + atkCoef * (this.gain - target);
        this.holdCounter = holdSamples;
      } else if (this.holdCounter > 0) {
        this.holdCounter--;
      } else {
        this.gain = target + relCoef * (this.gain - target);
      }
      for (let c = 0; c < nCh; c++) {
        output[c][i] = (input[c][i] ?? 0) * this.gain;
      }
    }
    return true;
  }
}
registerProcessor('aura-gate', GateProcessor);
`;

const registeredWorklets = new WeakMap<BaseAudioContext, Set<string>>();

async function ensureWorklet(ctx: BaseAudioContext, name: string, src: string): Promise<boolean> {
  // AudioWorklet support detection: worklet property + addModule method.
  const worklet = (ctx as unknown as { audioWorklet?: { addModule: (u: string) => Promise<void> } })
    .audioWorklet;
  if (!worklet || typeof worklet.addModule !== 'function') return false;
  let set = registeredWorklets.get(ctx);
  if (!set) {
    set = new Set();
    registeredWorklets.set(ctx, set);
  }
  if (set.has(name)) return true;
  try {
    const blob = new Blob([src], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    await worklet.addModule(url);
    set.add(name);
    return true;
  } catch (err) {
    console.warn(`Aura FX worklet '${name}' failed to register:`, err);
    return false;
  }
}

// Synchronous fallback for bitcrush: WaveShaper quantization curve.
function makeBitcrushCurve(bits: number, n = 4096): Float32Array<ArrayBuffer> {
  const step = Math.pow(2, Math.max(1, bits) - 1);
  const c = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.round(x * step) / step;
  }
  return c;
}

function buildBitcrushFallback(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const bits = num(p, 'bits', 8);
  const mix = num(p, 'mix', 0.5);
  // Without an AudioWorklet we can quantize bit-depth but cannot truly
  // downsample inside the graph. Documented limitation; the audible
  // direction (bit-depth quantization) is preserved.
  const shaper = ctx.createWaveShaper();
  shaper.curve = makeBitcrushCurve(bits);
  input.connect(shaper);
  return wetDryBlend(input, shaper, mix, ctx);
}

function buildBitcrush(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  // Attempt to construct the worklet node synchronously. If the worklet
  // isn't registered yet (or AudioWorklet is unavailable) we fall back to
  // the WaveShaper-based quantizer immediately. Workletregistration is
  // scheduled (best-effort) for next time.
  const workletCtor = (globalThis as unknown as { AudioWorkletNode?: typeof AudioWorkletNode })
    .AudioWorkletNode;
  const set = registeredWorklets.get(ctx);
  const alreadyRegistered = set?.has('aura-bitcrush') ?? false;
  if (workletCtor && alreadyRegistered) {
    try {
      const node = new workletCtor(ctx as AudioContext, 'aura-bitcrush', {
        parameterData: {
          bits: num(p, 'bits', 8),
          targetSr: num(p, 'sampleRate', 22050),
          mix: num(p, 'mix', 0.5),
        },
      });
      input.connect(node);
      return node;
    } catch {
      // fall through
    }
  }
  // schedule registration for next call; ignore failures
  void ensureWorklet(ctx, 'aura-bitcrush', BITCRUSH_WORKLET_SRC);
  return buildBitcrushFallback(input, p, ctx);
}

function buildFlanger(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  // Chorus-like, but shorter base delay + feedback path.
  const rate = num(p, 'rate', 0.5);
  const depth = num(p, 'depth', 0.4);
  const feedback = num(p, 'feedback', 0.4);
  const mix = num(p, 'mix', 0.5);
  const base = 0.003; // 3ms
  const swing = 0.003 * depth; // up to ±3ms
  const d = ctx.createDelay(0.05);
  d.delayTime.value = base;
  const fb = ctx.createGain();
  fb.gain.value = feedback;
  d.connect(fb);
  fb.connect(d);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = rate;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = swing;
  lfo.connect(lfoGain);
  lfoGain.connect(d.delayTime);
  lfo.start();
  input.connect(d);
  return wetDryBlend(input, d, mix, ctx);
}

function buildPhaser(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  // N all-pass biquads in series, all modulated by a shared LFO.
  const rate = num(p, 'rate', 0.5);
  const depth = num(p, 'depth', 0.5);
  const stages = Math.max(2, Math.min(12, Math.round(num(p, 'stages', 4))));
  const mix = num(p, 'mix', 0.5);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = rate;
  const lfoGain = ctx.createGain();
  // Modulate ±(800 * depth) Hz around 1000 Hz.
  lfoGain.gain.value = 800 * depth;
  lfo.connect(lfoGain);
  lfo.start();

  let cursor: AudioNode = input;
  // We use the first stage's input to feed all subsequent allpass nodes
  // in series; LFO is connected to each frequency AudioParam.
  const stagesOut = ctx.createGain();
  for (let i = 0; i < stages; i++) {
    const ap = ctx.createBiquadFilter();
    ap.type = 'allpass';
    ap.frequency.value = 1000;
    ap.Q.value = 0.5;
    lfoGain.connect(ap.frequency);
    cursor.connect(ap);
    cursor = ap;
  }
  cursor.connect(stagesOut);
  return wetDryBlend(input, stagesOut, mix, ctx);
}

function buildGate(input: AudioNode, p: FxParams, ctx: BaseAudioContext): AudioNode {
  const workletCtor = (globalThis as unknown as { AudioWorkletNode?: typeof AudioWorkletNode })
    .AudioWorkletNode;
  const set = registeredWorklets.get(ctx);
  const alreadyRegistered = set?.has('aura-gate') ?? false;
  if (workletCtor && alreadyRegistered) {
    try {
      const node = new workletCtor(ctx as AudioContext, 'aura-gate', {
        parameterData: {
          threshold: num(p, 'threshold', -40),
          attack: num(p, 'attack', 0.001),
          release: num(p, 'release', 0.1),
          hold: num(p, 'hold', 0.01),
        },
      });
      input.connect(node);
      return node;
    } catch {
      // fall through
    }
  }
  // Schedule registration for next time, but per spec, gate has no
  // non-worklet fallback — emit a warning and pass through.
  void ensureWorklet(ctx, 'aura-gate', GATE_WORKLET_SRC).then((ok) => {
    if (!ok) console.warn('Aura gate FX: AudioWorklet unavailable; pass-through fallback in use.');
  });
  const pass = ctx.createGain();
  pass.gain.value = 1;
  input.connect(pass);
  return pass;
}

// ---------------------------------------------------------------------------
// PUBLIC API
// ---------------------------------------------------------------------------

type FxBuilder = (input: AudioNode, p: FxParams, ctx: BaseAudioContext) => AudioNode;

const BUILDERS: Record<FxIR['type'], FxBuilder> = {
  eq: buildEq,
  comp: buildComp,
  saturate: buildSaturate,
  reverb: buildReverb,
  delay: buildDelay,
  filter: buildFilter,
  distort: buildDistort,
  chorus: buildChorus,
  pitch: buildPitch,
  transient: buildTransient,
  spread: buildSpread,
  bitcrush: buildBitcrush,
  flanger: buildFlanger,
  phaser: buildPhaser,
  gate: buildGate,
};

/**
 * Build the FX chain. Returns the final output node. With an empty (or
 * fully-disabled) chain, returns the input node unchanged.
 */
export function applyFxChain(input: AudioNode, fx: FxIR[], ctx: BaseAudioContext): AudioNode {
  let cursor: AudioNode = input;
  for (const f of fx) {
    if (!f.enabled) continue;
    const builder = BUILDERS[f.type];
    if (!builder) continue;
    cursor = builder(cursor, f.params, ctx);
  }
  return cursor;
}

/**
 * Pre-register AudioWorklet processors on the given context. Safe to call
 * multiple times; subsequent calls are no-ops. Call once after creating
 * an AudioContext/OfflineAudioContext, before invoking applyFxChain, to
 * ensure bitcrush + gate use their worklet implementations.
 */
export async function registerFxWorklets(ctx: BaseAudioContext): Promise<void> {
  await ensureWorklet(ctx, 'aura-bitcrush', BITCRUSH_WORKLET_SRC);
  await ensureWorklet(ctx, 'aura-gate', GATE_WORKLET_SRC);
}
