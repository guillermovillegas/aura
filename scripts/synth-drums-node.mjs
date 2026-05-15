#!/usr/bin/env node
// Pure-Node drum kit synthesizer.
// Generates basic 909 / 808 style drum samples without requiring sox or any
// network access. Writes 16-bit PCM mono WAV files at 44.1 kHz.
//
// Usage: node scripts/synth-drums-node.mjs

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 44100;
const BITS = 16;
const __filename = fileURLToPath(import.meta.url);
const ROOT = join(dirname(__filename), '..');

// === WAV writer ===
function writeWav(path, samples) {
  const len = samples.length;
  const blockAlign = 2; // mono * 16-bit
  const byteRate = SR * blockAlign;
  const dataSize = len * blockAlign;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(byteRate, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(BITS, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < len; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const int16 = s < 0 ? s * 0x8000 : s * 0x7fff;
    buf.writeInt16LE(int16 | 0, 44 + i * 2);
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, buf);
  return path;
}

// === Synth helpers ===
function ms(n) {
  return Math.floor((SR * n) / 1000);
}

function envelope(len, attackMs, decayMs, sustainLevel = 0, releaseMs = 0) {
  const a = ms(attackMs);
  const d = ms(decayMs);
  const r = ms(releaseMs);
  const env = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    if (i < a) env[i] = i / a;
    else if (i < a + d) env[i] = 1 - (1 - sustainLevel) * ((i - a) / d);
    else if (i > len - r) env[i] = sustainLevel * (1 - (i - (len - r)) / r);
    else env[i] = sustainLevel;
  }
  return env;
}

function kick(style /* '909' | '808' */) {
  const dur = style === '808' ? 800 : 350;
  const len = ms(dur);
  const out = new Float32Array(len);
  // Pitch sweep + sine
  const startHz = style === '808' ? 70 : 110;
  const endHz = style === '808' ? 35 : 50;
  let phase = 0;
  const env = envelope(len, 1, dur, 0, 0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const f = startHz * Math.pow(endHz / startHz, t);
    phase += (2 * Math.PI * f) / SR;
    // Light wave-shaping for body
    const s = Math.sin(phase);
    out[i] = Math.tanh(s * 1.4) * env[i] * 0.95;
  }
  // Subtle click on attack
  for (let i = 0; i < ms(4); i++) out[i] += (Math.random() * 2 - 1) * 0.35 * (1 - i / ms(4));
  return out;
}

function snare(style /* '909' | '808' */) {
  const dur = style === '808' ? 260 : 180;
  const len = ms(dur);
  const out = new Float32Array(len);
  const env = envelope(len, 1, dur, 0, 0);
  // Two tonal layers: a low-mid body + a high noise component
  let phase1 = 0;
  let phase2 = 0;
  const body1 = style === '808' ? 175 : 220;
  const body2 = style === '808' ? 250 : 330;
  // Simple high-pass for noise (subtract a smoothed copy)
  let lpf = 0;
  for (let i = 0; i < len; i++) {
    phase1 += (2 * Math.PI * body1) / SR;
    phase2 += (2 * Math.PI * body2) / SR;
    const tonal = (Math.sin(phase1) + Math.sin(phase2)) * 0.25;
    const rawNoise = Math.random() * 2 - 1;
    lpf = lpf * 0.6 + rawNoise * 0.4;
    const noise = rawNoise - lpf; // high-pass-ish
    out[i] = (tonal * 0.45 + noise * 0.85) * env[i];
  }
  return out;
}

function hat(style, open = false) {
  const dur = open ? 380 : 70;
  const len = ms(dur);
  const out = new Float32Array(len);
  const env = envelope(len, 1, dur, 0, 0);
  // Metallic shimmer: 6 detuned square-ish oscillators
  const freqs = [320, 540, 800, 1100, 1450, 2100].map((f) =>
    style === '909' ? f * 1.08 : f * 0.95,
  );
  const phases = new Array(freqs.length).fill(0);
  let hpf = 0;
  for (let i = 0; i < len; i++) {
    let s = 0;
    for (let k = 0; k < freqs.length; k++) {
      phases[k] += (2 * Math.PI * freqs[k]) / SR;
      s += Math.sign(Math.sin(phases[k]));
    }
    s /= freqs.length;
    const noise = Math.random() * 2 - 1;
    // Hi-pass via differencing
    hpf = hpf * 0.4 + noise * 0.6;
    const hp = noise - hpf;
    out[i] = (s * 0.45 + hp * 0.55) * env[i] * 0.7;
  }
  return out;
}

function clap() {
  const len = ms(190);
  const out = new Float32Array(len);
  // Four staggered bursts of band-passed noise
  const bursts = [0, 8, 18, 28].map(ms);
  const burstLen = ms(8);
  let lpf = 0;
  let hpf = 0;
  for (let i = 0; i < len; i++) {
    let env = 0;
    for (const b of bursts) {
      if (i >= b && i < b + burstLen) {
        env = Math.max(env, 1 - (i - b) / burstLen);
      }
    }
    // Decay tail after the last burst
    const tailStart = bursts[bursts.length - 1] + burstLen;
    if (i >= tailStart) {
      env = Math.max(env, Math.exp(-(i - tailStart) / ms(60)) * 0.5);
    }
    const noise = Math.random() * 2 - 1;
    lpf = lpf * 0.55 + noise * 0.45;
    hpf = hpf * 0.85 + (noise - lpf) * 0.15;
    const banded = noise - lpf - hpf;
    out[i] = banded * env * 0.9;
  }
  return out;
}

// === Build and write ===
const kits = [
  {
    dir: join(ROOT, 'public/assets/909'),
    style: '909',
    slots: {
      'bd.wav': () => kick('909'),
      'sd.wav': () => snare('909'),
      'hh.wav': () => hat('909', false),
      'oh.wav': () => hat('909', true),
      'cp.wav': () => clap(),
    },
  },
  {
    dir: join(ROOT, 'public/assets/808'),
    style: '808',
    slots: {
      'bd.wav': () => kick('808'),
      'sd.wav': () => snare('808'),
      'hh.wav': () => hat('808', false),
      'oh.wav': () => hat('808', true),
      'cp.wav': () => clap(),
    },
  },
];

const written = [];
for (const kit of kits) {
  for (const [name, gen] of Object.entries(kit.slots)) {
    const samples = gen();
    const path = writeWav(join(kit.dir, name), samples);
    written.push(path);
  }
}

console.log(`Wrote ${written.length} drum samples:`);
for (const p of written) console.log('  ' + p);
