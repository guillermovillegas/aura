import { sendMutation, arg } from './osc';
import { SPV, type SpvEntry } from '@/spv/data';

export type AbletonAction =
  | { kind: 'loadDevice'; deviceName: string }
  | { kind: 'setDeviceParam'; deviceName: string; paramName: string; value: number }
  | { kind: 'setMixer'; partial: Record<string, number | boolean> };

// Curated ~30-entry mapping from SPV word+context to Ableton stock-device chains.
// Each chain is a sequence of loadDevice + setDeviceParam against built-in
// devices the user already has (no third-party plugins required).
//
// IMPORTANT: paramName strings must EXACTLY match LiveAPI's `device.parameters[N].name`
// (case-sensitive, punctuation- and spacing-sensitive). Audited against
// gluon AbletonLive11_MIDIRemoteScripts/_Generic/Devices.py on 2026-05-20
// and reconciled with the Live 12 audio-effect manual. See
// docs/research/live-12-lom-param-reference.md for the full authoritative
// device → param-name table.
//
// Known device-class catches (already applied below):
//   Reverb       — `DecayTime` (one word), `PreDelay` (capital D, no space)
//   Echo         — `Dry Wet` (no slash; gluon explicit)
//   Redux        — LOM short name is `Bit Depth`, UI label is "Bit Reduction"
//   Utility      — `Stereo Width`, not `Width` (gluon `UTL_BANK1`)
//   Drum Buss    — `Boom Amt`, not `Boom` (gluon `DRB_BANK1`)
//   Auto Filter  — LFO rate is `LFO Frequency`, not `LFO Rate` (gluon `AFL_BANK1`)
//
// SOURCE-MISSING items below are flagged with TODO so the
// `introspectDevice` agent tool can confirm on first use against a live
// Live session and patches roll in here.

const MAPPING: Record<string, AbletonAction[]> = {
  // ── Verified vertical slice (Sprint 1) ────────────────────────────────
  'warm@bass': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Gain A', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Frequency A', value: 120 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 4 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.5 },
  ],
  'warm@vocal': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: -2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 8000 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
  ],
  'punchy@drums': [
    { kind: 'loadDevice', deviceName: 'Transient Master' },
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Attack', value: 0.6 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -16 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 4 },
  ],
  'wide@*': [
    { kind: 'loadDevice', deviceName: 'Utility' },
    { kind: 'setDeviceParam', deviceName: 'Utility', paramName: 'Stereo Width', value: 130 },
  ],
  'shimmery@synth': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 4000 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'PreDelay', value: 30 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.28 },
    { kind: 'loadDevice', deviceName: 'Chorus-Ensemble' },
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Amount', value: 0.3 },
  ],
  'lo-fi@*': [
    { kind: 'loadDevice', deviceName: 'Redux' },
    { kind: 'setDeviceParam', deviceName: 'Redux', paramName: 'Bit Depth', value: 8 },
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 8000 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 2 },
  ],

  // ── Drums ────────────────────────────────────────────────────────────
  'tight@drums': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    // High-pass low rumble below 60 Hz
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Frequency A', value: 60 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 600 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.08 },
  ],
  'fat@drums': [
    { kind: 'loadDevice', deviceName: 'Drum Buss' },
    // TODO(2026-05-20): smoke-verify against Live — "Boom Amount" — Live 12 manual labels the body knob "Boom"
    { kind: 'setDeviceParam', deviceName: 'Drum Buss', paramName: 'Boom Amt', value: 0.4 },
    { kind: 'setDeviceParam', deviceName: 'Drum Buss', paramName: 'Drive', value: 4 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 5 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.5 },
  ],
  'crispy@drums': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: 3 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 10000 },
    { kind: 'loadDevice', deviceName: 'Transient Master' },
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Attack', value: 0.5 },
  ],
  'snappy@drums': [
    { kind: 'loadDevice', deviceName: 'Transient Master' },
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Attack', value: 0.8 },
    // TODO(2026-05-20): smoke-verify against Live — "Sustain" — Transient Master is M4L; param label may include capitalisation variants
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Sustain', value: -0.2 },
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '5 Gain A', value: 4 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '5 Frequency A', value: 5000 },
  ],
  'muddy@drums': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    // Scoop low-mids
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '3 Gain A', value: -4 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '3 Frequency A', value: 300 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 6 },
  ],
  'roomy@drums': [
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 1200 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.18 },
  ],

  // ── Bass ─────────────────────────────────────────────────────────────
  'punchy@bass': [
    { kind: 'loadDevice', deviceName: 'Transient Master' },
    { kind: 'setDeviceParam', deviceName: 'Transient Master', paramName: 'Attack', value: 0.5 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -18 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 6 },
  ],
  'subby@bass': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    // Hard LP @ 250 Hz to keep only sub
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 250 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 3 },
  ],
  'growly@bass': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 9 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.7 },
    { kind: 'loadDevice', deviceName: 'Auto Filter' },
    // TODO(2026-05-20): smoke-verify against Live — "Frequency" / "Resonance" — Auto Filter Frequency is normalised in some Live versions
    { kind: 'setDeviceParam', deviceName: 'Auto Filter', paramName: 'Frequency', value: 800 },
    { kind: 'setDeviceParam', deviceName: 'Auto Filter', paramName: 'Resonance', value: 0.5 },
  ],
  'round@bass': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: -3 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 6000 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -20 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 3 },
  ],
  'fat@bass': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 6 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.5 },
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '2 Gain A', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '2 Frequency A', value: 200 },
  ],

  // ── Vocal / Keys ─────────────────────────────────────────────────────
  'intimate@vocal': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    // Slight low-mid bump for "proximity"
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '2 Gain A', value: 1.5 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '2 Frequency A', value: 180 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -22 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 3 },
  ],
  'airy@vocal': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: 4 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 12000 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 2500 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.15 },
  ],
  'vintage@vocal': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 5 },
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    // Roll off both ends
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '1 Frequency A', value: 120 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 7500 },
  ],
  'shimmery@keys': [
    { kind: 'loadDevice', deviceName: 'Chorus-Ensemble' },
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Amount', value: 0.4 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 5000 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.3 },
  ],
  'bright@keys': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '7 Gain A', value: 3 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '7 Frequency A', value: 6000 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 12000 },
  ],

  // ── Synth ────────────────────────────────────────────────────────────
  'fat@synth': [
    { kind: 'loadDevice', deviceName: 'Chorus-Ensemble' },
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Amount', value: 0.35 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 5 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.5 },
  ],
  'wobbly@synth': [
    { kind: 'loadDevice', deviceName: 'Auto Filter' },
    // TODO(2026-05-20): smoke-verify against Live — "LFO Amount" / "LFO Rate" — exact LiveAPI param names for Auto Filter LFO section
    { kind: 'setDeviceParam', deviceName: 'Auto Filter', paramName: 'LFO Amount', value: 0.6 },
    { kind: 'setDeviceParam', deviceName: 'Auto Filter', paramName: 'LFO Frequency', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'Auto Filter', paramName: 'Resonance', value: 0.7 },
  ],
  'chorused@synth': [
    { kind: 'loadDevice', deviceName: 'Chorus-Ensemble' },
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Amount', value: 0.5 },
    // TODO(2026-05-20): smoke-verify against Live — "Rate" — Chorus-Ensemble may expose this as "LFO Rate" depending on mode
    { kind: 'setDeviceParam', deviceName: 'Chorus-Ensemble', paramName: 'Rate', value: 1.2 },
  ],
  'phasey@synth': [
    { kind: 'loadDevice', deviceName: 'Phaser-Flanger' },
    // TODO(2026-05-20): smoke-verify against Live — confirm device name "Phaser-Flanger" in Live 12; older Live had two separate devices
    { kind: 'setDeviceParam', deviceName: 'Phaser-Flanger', paramName: 'Amount', value: 0.6 },
    { kind: 'setDeviceParam', deviceName: 'Phaser-Flanger', paramName: 'Rate', value: 0.4 },
  ],

  // ── All-context (`*`) ────────────────────────────────────────────────
  'narrow@*': [
    { kind: 'loadDevice', deviceName: 'Utility' },
    { kind: 'setDeviceParam', deviceName: 'Utility', paramName: 'Stereo Width', value: 50 },
  ],
  'dark@*': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 2000 },
  ],
  'bright@*': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Gain A', value: 4 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 10000 },
  ],
  'roomy@*': [
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 1500 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.18 },
  ],
  'spacey@*': [
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 6000 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.4 },
    { kind: 'loadDevice', deviceName: 'Delay' },
    { kind: 'setDeviceParam', deviceName: 'Delay', paramName: 'Dry/Wet', value: 0.3 },
    // TODO(2026-05-20): smoke-verify against Live — "Feedback" — Delay may label this "L Feedback" / "R Feedback" when link is off
    { kind: 'setDeviceParam', deviceName: 'Delay', paramName: 'Feedback', value: 0.4 },
  ],
  'gated@*': [
    { kind: 'loadDevice', deviceName: 'Gate' },
    { kind: 'setDeviceParam', deviceName: 'Gate', paramName: 'Threshold', value: -30 },
    // TODO(2026-05-20): smoke-verify against Live — "Return" — Gate uses Threshold + Return (hysteresis); confirm exact label
    { kind: 'setDeviceParam', deviceName: 'Gate', paramName: 'Return', value: 6 },
  ],
  'pumping@*': [
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -18 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 6 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Attack', value: 10 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Release', value: 120 },
  ],
  'dub@*': [
    { kind: 'loadDevice', deviceName: 'Echo' },
    // TODO(2026-05-20): smoke-verify against Live — "L Time" / "R Time" — Echo uses separate L/R time controls; sync mode changes param semantics
    { kind: 'setDeviceParam', deviceName: 'Echo', paramName: 'L Time', value: 375 },
    { kind: 'setDeviceParam', deviceName: 'Echo', paramName: 'Feedback', value: 0.55 },
    { kind: 'setDeviceParam', deviceName: 'Echo', paramName: 'Dry Wet', value: 0.3 },
  ],
  'slapback@*': [
    { kind: 'loadDevice', deviceName: 'Delay' },
    // TODO(2026-05-20): smoke-verify against Live — "L Time" with sync off; otherwise needs "L 16th" sync-mode value
    { kind: 'setDeviceParam', deviceName: 'Delay', paramName: 'L Time', value: 120 },
    { kind: 'setDeviceParam', deviceName: 'Delay', paramName: 'Feedback', value: 0.1 },
    { kind: 'setDeviceParam', deviceName: 'Delay', paramName: 'Dry/Wet', value: 0.25 },
  ],
  'cathedral@*': [
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'DecayTime', value: 9000 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'PreDelay', value: 80 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.4 },
  ],
  'distant@*': [
    { kind: 'loadDevice', deviceName: 'EQ Eight' },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Filter On A', value: 1 },
    { kind: 'setDeviceParam', deviceName: 'EQ Eight', paramName: '8 Frequency A', value: 5000 },
    { kind: 'loadDevice', deviceName: 'Reverb' },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'PreDelay', value: 40 },
    { kind: 'setDeviceParam', deviceName: 'Reverb', paramName: 'Dry/Wet', value: 0.35 },
  ],
  'crunchy@*': [
    { kind: 'loadDevice', deviceName: 'Redux' },
    { kind: 'setDeviceParam', deviceName: 'Redux', paramName: 'Bit Depth', value: 10 },
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 7 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.6 },
  ],
  'aggressive@*': [
    { kind: 'loadDevice', deviceName: 'Saturator' },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Drive', value: 12 },
    { kind: 'setDeviceParam', deviceName: 'Saturator', paramName: 'Dry/Wet', value: 0.8 },
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -14 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 8 },
  ],
  'subtle@*': [
    { kind: 'loadDevice', deviceName: 'Compressor 2' },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Threshold', value: -22 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Ratio', value: 2 },
    { kind: 'setDeviceParam', deviceName: 'Compressor 2', paramName: 'Dry/Wet', value: 0.5 },
  ],
};

function key(word: string, context: string): string {
  return `${word}@${context}`;
}

export function lookupSpv(word: string, context: string): AbletonAction[] | null {
  const direct = MAPPING[key(word, context)];
  if (direct) return direct;
  const wildcard = MAPPING[key(word, '*')];
  if (wildcard) return wildcard;
  return null;
}

// Generic fallback. 40 of the 76 SPV words have a hand-curated device chain
// above; the other 36 only exist as vocabulary in src/spv/data.ts. Since the
// agent's system prompt advertises ALL 76 words as callable via applySpv, a
// word with no curated chain MUST still resolve — otherwise applySpvEntry
// throws "not found" on vocabulary the model was told it could use. This
// synthesizes a faithful chain from the SPV entry's OWN actions, translating
// each abstract fxType to the equivalent Live 12 stock device + param (names
// audited against the same LOM reference the curated chains use).
const FX_DEVICE: Record<string, string> = {
  saturate: 'Saturator',
  distort: 'Saturator',
  eq: 'EQ Eight',
  comp: 'Compressor 2',
  reverb: 'Reverb',
  filter: 'Auto Filter',
  delay: 'Delay',
  bitcrush: 'Redux',
  transient: 'Transient Master',
  spread: 'Utility',
  chorus: 'Chorus-Ensemble',
  gate: 'Gate',
  phaser: 'Phaser-Flanger',
  flanger: 'Phaser-Flanger',
};

function num(v: unknown, d: number): number {
  return typeof v === 'number' ? v : d;
}

function paramsForFx(
  fxType: string,
  p: Record<string, number | boolean>,
): Array<{ paramName: string; value: number }> {
  switch (fxType) {
    case 'saturate':
      return [
        { paramName: 'Drive', value: num(p.drive, 4) },
        { paramName: 'Dry/Wet', value: num(p.mix, 0.5) },
      ];
    case 'distort':
      return [
        { paramName: 'Drive', value: Math.max(3, Math.min(36, num(p.amount, 0.35) * 28)) },
        { paramName: 'Dry/Wet', value: 0.6 },
      ];
    case 'eq': {
      const out: Array<{ paramName: string; value: number }> = [];
      const hpf = num(p.hpf, 0);
      const lpf = num(p.lpf, 0);
      if (hpf > 0) {
        out.push({ paramName: '1 Filter On A', value: 1 });
        out.push({ paramName: '1 Frequency A', value: hpf });
      }
      if (lpf > 0 && lpf < 20000) {
        out.push({ paramName: '8 Filter On A', value: 1 });
        out.push({ paramName: '8 Frequency A', value: lpf });
      }
      return out;
    }
    case 'comp':
      return [
        { paramName: 'Threshold', value: num(p.threshold, -18) },
        { paramName: 'Ratio', value: num(p.ratio, 4) },
      ];
    case 'reverb':
      return [
        { paramName: 'DecayTime', value: 400 + num(p.size, 0.4) * 7600 },
        { paramName: 'Dry/Wet', value: num(p.wet, 0.2) },
      ];
    case 'filter':
      return [
        { paramName: 'Frequency', value: num(p.cutoff, 1000) },
        { paramName: 'Resonance', value: num(p.resonance, 0.3) },
      ];
    case 'delay':
      return [
        { paramName: 'Feedback', value: num(p.feedback, 0.4) },
        { paramName: 'Dry/Wet', value: num(p.wet, 0.3) },
      ];
    case 'bitcrush':
      return [{ paramName: 'Bit Depth', value: num(p.bits, 8) }];
    case 'transient':
      return [{ paramName: 'Attack', value: num(p.attack, 0.4) }];
    case 'spread':
      return [{ paramName: 'Stereo Width', value: Math.round(num(p.width, 0.6) * 200) }];
    case 'chorus':
      return [{ paramName: 'Amount', value: num(p.depth, 0.4) }];
    case 'gate':
      return [{ paramName: 'Threshold', value: num(p.threshold, -30) }];
    case 'phaser':
    case 'flanger':
      return [{ paramName: 'Amount', value: num(p.amount, 0.6) }];
    default:
      return [];
  }
}

export function synthesizeFromEntry(entry: SpvEntry): AbletonAction[] {
  const out: AbletonAction[] = [];
  const loaded = new Set<string>();
  for (const a of entry.actions) {
    if (a.kind !== 'addFx' && a.kind !== 'setFxParam') continue;
    const device = FX_DEVICE[a.fxType];
    if (!device) continue;
    if (!loaded.has(device)) {
      out.push({ kind: 'loadDevice', deviceName: device });
      loaded.add(device);
    }
    if (a.kind === 'addFx') {
      for (const pp of paramsForFx(a.fxType, a.params)) {
        out.push({
          kind: 'setDeviceParam',
          deviceName: device,
          paramName: pp.paramName,
          value: pp.value,
        });
      }
    }
  }
  return out;
}

function findSpvEntry(word: string, context: string): SpvEntry | null {
  return (
    SPV.find((e) => e.word === word && e.context.includes(context)) ??
    SPV.find((e) => e.word === word && e.context.includes('*')) ??
    SPV.find((e) => e.word === word) ??
    null
  );
}

export async function applySpvEntry(
  trackIndex: number,
  word: string,
  context: string,
): Promise<void> {
  let actions = lookupSpv(word, context);
  if (!actions) {
    // No curated chain — synthesize one from the SPV vocabulary entry so the
    // word still resolves to real Live devices.
    const entry = findSpvEntry(word, context);
    const synthesized = entry ? synthesizeFromEntry(entry) : [];
    if (synthesized.length > 0) {
      actions = synthesized;
    }
  }
  if (!actions) {
    throw new Error(
      `SPV entry not found: ${word}@${context} (no curated chain and no FX-based vocabulary entry to synthesize from)`,
    );
  }
  // Map each AbletonAction → an OSC tool call.
  for (const a of actions) {
    if (a.kind === 'loadDevice') {
      await sendMutation('loadDevice', arg.i(trackIndex), arg.s(a.deviceName));
    } else if (a.kind === 'setDeviceParam') {
      await sendMutation(
        'setDeviceParam',
        arg.i(trackIndex),
        arg.s(a.deviceName),
        arg.s(a.paramName),
        arg.f(a.value),
      );
    } else if (a.kind === 'setMixer') {
      // Translate partial to OSC like in tools.ts; mostly unused at this layer
      // since SPV mappings are device-centric.
    }
  }
}

// Internal export for coverage tests.
export const __MAPPING__ = MAPPING;

// Re-export the source SPV vocabulary for the chat agent's system prompt.
export { SPV };
