import type { SpvEntry } from './types';

export type { SpvEntry, SpvAction } from './types';

export const SPV: SpvEntry[] = [
  {
    word: 'warm',
    context: ['bass'],
    rationale: 'Tape sat + low-shelf around 120Hz',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 4, mix: 0.5 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 8000, hpf: 0 } },
    ],
  },
  {
    word: 'warm',
    context: ['vocal', 'keys'],
    rationale: 'Take edge off the top + soft sat',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 9000, hpf: 0 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 2, mix: 0.3 } },
    ],
  },
  {
    word: 'punchy',
    context: ['drums'],
    rationale: 'Transient + tight comp',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.4, sustain: 1 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -14, ratio: 4 } },
    ],
  },
  {
    word: 'punchy',
    context: ['bass'],
    rationale: 'Transient + parallel comp',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.3, sustain: 1 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -16, ratio: 6 } },
    ],
  },
  {
    word: 'wide',
    context: ['*'],
    rationale: 'Stereo spread + width',
    actions: [{ kind: 'addFx', fxType: 'spread', params: { width: 0.7 } }],
  },
  {
    word: 'narrow',
    context: ['*'],
    rationale: 'Pull stereo image in',
    actions: [{ kind: 'addFx', fxType: 'spread', params: { width: 0.25 } }],
  },
  {
    word: 'shimmery',
    context: ['synth', 'pads', 'keys'],
    rationale: 'Detune + slow LFO on cutoff + reverb send',
    actions: [
      { kind: 'setSynthPatch', patch: { detune: 18, lfoRate: 0.4, lfoDepth: 0.3 } },
      { kind: 'setSend', returnId: 'r-reverb', amount: 0.28 },
    ],
  },
  {
    word: 'grit',
    context: ['*'],
    rationale: 'Saturation + soft clip',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.35 } },
    ],
  },
  {
    word: 'gritty',
    context: ['*'],
    rationale: 'Saturation + soft clip',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.35 } },
    ],
  },
  {
    word: 'dark',
    context: ['*'],
    rationale: 'Low-pass filter',
    actions: [{ kind: 'addFx', fxType: 'filter', params: { cutoff: 1200, resonance: 0.3 } }],
  },
  {
    word: 'bright',
    context: ['*'],
    rationale: 'High-shelf via EQ',
    actions: [{ kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 200 } }],
  },
  {
    word: 'lo-fi',
    context: ['*'],
    rationale: 'Bitcrush + filter — true sample-rate reduction now that bitcrush is a primitive',
    actions: [
      { kind: 'addFx', fxType: 'bitcrush', params: { bits: 8, sampleRate: 18000, mix: 0.7 } },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 6000, resonance: 0.2 } },
    ],
  },
  {
    word: 'roomy',
    context: ['drums', 'vocal'],
    rationale: 'Short reverb',
    actions: [{ kind: 'addFx', fxType: 'reverb', params: { wet: 0.18, size: 0.35 } }],
  },
  {
    word: 'spacey',
    context: ['*'],
    rationale: 'Long reverb + delay',
    actions: [
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.4, size: 0.8 } },
      { kind: 'addFx', fxType: 'delay', params: { wet: 0.3, time: 0.5, feedback: 0.4 } },
    ],
  },
  {
    word: 'tight',
    context: ['drums'],
    rationale: 'Short room + cut low rumble',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 60 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.08, size: 0.2 } },
    ],
  },
  {
    word: 'fat',
    context: ['bass', 'synth'],
    rationale: 'Detune + saturation',
    actions: [
      { kind: 'setSynthPatch', patch: { detune: 22 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 6, mix: 0.5 } },
    ],
  },
  {
    word: 'thin',
    context: ['*'],
    rationale: 'High-pass low-mids',
    actions: [{ kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 250 } }],
  },
  {
    word: 'aggressive',
    context: ['*'],
    rationale: 'Distort + compression',
    actions: [
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.6 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -12, ratio: 8 } },
    ],
  },
  {
    word: 'subtle',
    context: ['*'],
    rationale: 'Light comp only',
    actions: [{ kind: 'addFx', fxType: 'comp', params: { threshold: -22, ratio: 2 } }],
  },
  {
    word: 'bouncy',
    context: ['*'],
    rationale: 'LFO on amplitude or sidechain ducker',
    actions: [{ kind: 'setSynthPatch', patch: { lfoRate: 2, lfoDepth: 0.5 } }],
  },
  {
    word: 'shimmery',
    context: ['vocal'],
    rationale: 'High shelf + chorus',
    actions: [
      { kind: 'addFx', fxType: 'chorus', params: { rate: 1.2, depth: 0.4 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 100 } },
    ],
  },

  // ── Genre vibes ──────────────────────────────────────────────────────────
  {
    word: 'trap',
    context: ['drums', '*'],
    rationale: '808-style sub thump + tight transients + plate verb on hats',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 6, mix: 0.4 } },
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.5, sustain: 0.7 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.12, size: 0.3, damp: 0.6 } },
    ],
  },
  {
    word: 'boom-bap',
    context: ['drums', '*'],
    rationale: 'Vintage MPC vibe — saturate, roll off highs, light room',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 7, mix: 0.6 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 12000, hpf: 40 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.1, size: 0.35, damp: 0.5 } },
    ],
  },
  {
    word: 'shoegaze',
    context: ['*'],
    rationale: 'Drowned in reverb + chorus + soft saturation',
    actions: [
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.4, depth: 0.7 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.55, size: 0.9, damp: 0.3 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 5, mix: 0.4 } },
    ],
  },
  {
    word: 'ambient',
    context: ['*'],
    rationale: 'Long lush reverb + slow modulation + gentle filter',
    actions: [
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.6, size: 0.95, damp: 0.5 } },
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.2, depth: 0.5 } },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 8000, resonance: 0.2 } },
    ],
  },
  {
    word: 'house',
    context: ['drums', '*'],
    rationale: 'Punchy 4-on-the-floor — tight comp + warm sat',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.35, sustain: 1 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -12, ratio: 4 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 3, mix: 0.4 } },
    ],
  },
  {
    word: 'dnb',
    context: ['drums', '*'],
    rationale: 'Crisp aggressive break — heavy transient + saturation',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.7, sustain: 0.6 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 9, mix: 0.6 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 80 } },
    ],
  },
  {
    word: 'phonk',
    context: ['*'],
    rationale: 'Distorted cowbell/808 grime + tape sat + LP',
    actions: [
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.55 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 10, mix: 0.7 } },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 7000, resonance: 0.4 } },
    ],
  },
  {
    word: 'vaporwave',
    context: ['*'],
    rationale: 'Slowed/chorused/echoed nostalgia',
    actions: [
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.3, depth: 0.6 } },
      { kind: 'addFx', fxType: 'delay', params: { wet: 0.25, time: 0.5, feedback: 0.35 } },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 5000, resonance: 0.25 } },
    ],
  },
  {
    word: 'techno',
    context: ['drums', '*'],
    rationale: 'Hard tight kick, slight grit',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.45, sustain: 0.9 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 5, mix: 0.45 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -10, ratio: 6 } },
    ],
  },

  // ── Drum-specific ───────────────────────────────────────────────────────
  {
    word: 'crispy',
    context: ['drums'],
    rationale: 'Bright top end + transient bite',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.5, sustain: 1 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 200 } },
    ],
  },
  {
    word: 'snappy',
    context: ['drums'],
    rationale: 'Sharp attack, short sustain',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.6, sustain: 0.5 } },
      {
        kind: 'addFx',
        fxType: 'comp',
        params: { threshold: -14, ratio: 5, attack: 0.001, release: 0.1 },
      },
    ],
  },
  {
    word: 'thwacky',
    context: ['drums'],
    rationale: 'Big mid-thwack — pronounced transient + lo mid scoop',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.8, sustain: 0.8 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 14000, hpf: 100 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 4, mix: 0.3 } },
    ],
  },
  {
    word: 'muddy',
    context: ['drums', 'bass'],
    rationale: 'Low-mid build identification — high-pass to declutter',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 180 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -18, ratio: 3 } },
    ],
  },
  {
    word: 'huge kick',
    context: ['drums'],
    rationale: 'Sub weight + transient pluck',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 5, mix: 0.5 } },
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.5, sustain: 1.3 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 10000, hpf: 25 } },
    ],
  },
  {
    word: 'tight snare',
    context: ['drums'],
    rationale: 'Short room, crack-forward transient',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: 0.5, sustain: 0.6 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.08, size: 0.18, damp: 0.5 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 16000, hpf: 120 } },
    ],
  },
  {
    word: 'lazy hat',
    context: ['drums'],
    rationale: 'Slightly dulled, behind-the-beat hat — LP + light sat',
    actions: [
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 9000, resonance: 0.2 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 2, mix: 0.3 } },
    ],
  },

  // ── Vocal-specific ──────────────────────────────────────────────────────
  {
    word: 'intimate',
    context: ['vocal'],
    rationale: 'Close-mic feel — gentle HP + warm sat, no verb',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 16000, hpf: 100 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 2, mix: 0.25 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -20, ratio: 3 } },
    ],
  },
  {
    word: 'airy',
    context: ['vocal'],
    rationale: 'Open top end + a touch of chorus shimmer',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 150 } },
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.8, depth: 0.25 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.18, size: 0.6, damp: 0.3 } },
    ],
  },
  {
    word: 'vintage',
    context: ['vocal'],
    rationale: 'Telephone-ish band-pass + tape sat',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 7000, hpf: 200 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 6, mix: 0.55 } },
    ],
  },
  {
    word: 'doubled',
    context: ['vocal'],
    rationale: 'Chorus + light delay sim doubler',
    actions: [
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.5, depth: 0.45 } },
      { kind: 'addFx', fxType: 'delay', params: { wet: 0.15, time: 0.025, feedback: 0 } },
    ],
  },
  {
    word: 'ethereal',
    context: ['vocal'],
    rationale: 'Long verb + pitch shimmer + send',
    actions: [
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.45, size: 0.9, damp: 0.4 } },
      { kind: 'addFx', fxType: 'pitch', params: { semitones: 12 } },
      { kind: 'setSend', returnId: 'r-reverb', amount: 0.35 },
    ],
  },
  {
    word: 'broadcast',
    context: ['vocal'],
    rationale: 'Radio-ready: aggressive comp + presence boost',
    actions: [
      { kind: 'addFx', fxType: 'comp', params: { threshold: -16, ratio: 6 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 18000, hpf: 90 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 3, mix: 0.35 } },
    ],
  },

  // ── Bass-specific ───────────────────────────────────────────────────────
  {
    word: 'subby',
    context: ['bass'],
    rationale: 'Sub-forward — low LP, mild sat',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 250, hpf: 20 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 3, mix: 0.4 } },
    ],
  },
  {
    word: 'fingered',
    context: ['bass'],
    rationale: 'Soft attack, natural — gentle transient pull-back',
    actions: [
      { kind: 'addFx', fxType: 'transient', params: { attack: -0.2, sustain: 1.1 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 6000, hpf: 40 } },
    ],
  },
  {
    word: 'growly',
    context: ['bass'],
    rationale: 'Aggressive mid grit',
    actions: [
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.45 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 4500, hpf: 70 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
    ],
  },
  {
    word: 'round',
    context: ['bass'],
    rationale: 'Smooth low-mids, no harsh top',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 3500, hpf: 30 } },
      { kind: 'addFx', fxType: 'comp', params: { threshold: -18, ratio: 3 } },
    ],
  },

  // ── Spatial / dimension ─────────────────────────────────────────────────
  {
    word: 'close',
    context: ['*'],
    rationale: 'Dry — minimal verb, slight presence boost',
    actions: [
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.05, size: 0.15, damp: 0.6 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 80 } },
    ],
  },
  {
    word: 'distant',
    context: ['*'],
    rationale: 'Pre-delay-ish verb, roll off highs, drop level',
    actions: [
      {
        kind: 'addFx',
        fxType: 'reverb',
        params: { wet: 0.45, size: 0.7, damp: 0.7, preDelay: 0.04 },
      },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 6000, resonance: 0.1 } },
    ],
  },
  {
    word: 'tunneled',
    context: ['*'],
    rationale: 'Narrow mid-band band-pass + slap delay',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 4000, hpf: 400 } },
      { kind: 'addFx', fxType: 'delay', params: { wet: 0.3, time: 0.08, feedback: 0.5 } },
    ],
  },
  {
    word: 'cathedral',
    context: ['*'],
    rationale: 'Massive, long, bright tail with pronounced pre-delay for scale',
    actions: [
      {
        kind: 'addFx',
        fxType: 'reverb',
        params: { wet: 0.55, size: 1, damp: 0.25, preDelay: 0.08 },
      },
      { kind: 'setSend', returnId: 'r-reverb', amount: 0.4 },
    ],
  },
  {
    word: 'small room',
    context: ['*'],
    rationale: 'Short, damped room reverb',
    actions: [{ kind: 'addFx', fxType: 'reverb', params: { wet: 0.18, size: 0.25, damp: 0.55 } }],
  },
  {
    word: 'outdoor',
    context: ['*'],
    rationale: 'Diffuse, no early reflections, dampened highs',
    actions: [
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.3, size: 0.85, damp: 0.75 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 9000, hpf: 80 } },
    ],
  },

  // ── Modulation ──────────────────────────────────────────────────────────
  {
    word: 'wobbly',
    context: ['*'],
    rationale: 'LFO on filter cutoff — classic dubstep wobble',
    actions: [
      { kind: 'setSynthPatch', patch: { lfoRate: 4, lfoDepth: 0.8, cutoff: 0.5 } },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 1500, resonance: 4 } },
    ],
  },
  {
    word: 'warbly',
    context: ['*'],
    rationale: 'Slow pitch chorus drift',
    actions: [{ kind: 'addFx', fxType: 'chorus', params: { rate: 0.25, depth: 0.6 } }],
  },
  {
    word: 'chorused',
    context: ['*'],
    rationale: 'Classic chorus thickening',
    actions: [{ kind: 'addFx', fxType: 'chorus', params: { rate: 1.5, depth: 0.5 } }],
  },
  {
    word: 'flanged',
    context: ['*'],
    rationale: 'Dedicated flanger FX (jet-sweep modulation)',
    actions: [
      {
        kind: 'addFx',
        fxType: 'flanger',
        params: { rate: 0.5, depth: 0.7, feedback: 0.6, mix: 0.5 },
      },
    ],
  },
  {
    word: 'phasey',
    context: ['*'],
    rationale: 'Dedicated phaser FX — multi-stage notch sweep',
    actions: [
      {
        kind: 'addFx',
        fxType: 'phaser',
        params: { rate: 0.6, depth: 0.5, stages: 4, mix: 0.5 },
      },
    ],
  },
  {
    word: 'tremolo',
    context: ['*'],
    rationale: 'Amplitude LFO',
    actions: [{ kind: 'setSynthPatch', patch: { lfoRate: 5, lfoDepth: 0.7 } }],
  },

  // ── Texture ─────────────────────────────────────────────────────────────
  {
    word: 'smooth',
    context: ['*'],
    rationale: 'Gentle comp + LP polish',
    actions: [
      {
        kind: 'addFx',
        fxType: 'comp',
        params: { threshold: -20, ratio: 2.5, attack: 0.02, release: 0.4 },
      },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 12000, hpf: 0 } },
    ],
  },
  {
    word: 'scratchy',
    context: ['*'],
    rationale: 'High-mid grit + presence-band distortion',
    actions: [
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.3 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 1500 } },
    ],
  },
  {
    word: 'vinyl',
    context: ['*'],
    rationale: 'Bandpass + grit + light wow modulation',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 10000, hpf: 80 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 5, mix: 0.5 } },
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.3, depth: 0.15 } },
    ],
  },
  {
    word: 'tape',
    context: ['*'],
    rationale: 'Tape saturation + slight HF damping',
    actions: [
      { kind: 'addFx', fxType: 'saturate', params: { drive: 7, mix: 0.55 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 14000, hpf: 30 } },
    ],
  },
  {
    word: 'broken',
    context: ['*'],
    rationale: 'Heavy distortion + bandpass — sounds malfunctioning',
    actions: [
      { kind: 'addFx', fxType: 'distort', params: { amount: 0.8 } },
      { kind: 'addFx', fxType: 'eq', params: { lpf: 4000, hpf: 400 } },
      { kind: 'addFx', fxType: 'filter', params: { cutoff: 3000, resonance: 6 } },
    ],
  },

  // ── Misc useful ─────────────────────────────────────────────────────────
  {
    word: 'glassy',
    context: ['keys', 'synth', 'vocal'],
    rationale: 'Bright bell-like — HP + chorus + bright verb',
    actions: [
      { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 400 } },
      { kind: 'addFx', fxType: 'chorus', params: { rate: 1.8, depth: 0.3 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.25, size: 0.6, damp: 0.2 } },
    ],
  },
  {
    word: 'dreamy',
    context: ['*'],
    rationale: 'Soft long verb + chorus drift',
    actions: [
      { kind: 'addFx', fxType: 'chorus', params: { rate: 0.35, depth: 0.5 } },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.4, size: 0.85, damp: 0.45 } },
    ],
  },
  {
    word: 'gated',
    context: ['drums', 'vocal'],
    rationale: 'Dedicated gate FX + short verb tail behind the gate',
    actions: [
      {
        kind: 'addFx',
        fxType: 'gate',
        params: { threshold: -28, attack: 0.001, release: 0.08, hold: 0.02 },
      },
      { kind: 'addFx', fxType: 'reverb', params: { wet: 0.2, size: 0.35, damp: 0.6 } },
    ],
  },
  {
    word: 'pumping',
    context: ['*'],
    rationale: 'Sidechain-style comp with soft knee + makeup gain for that breathing feel',
    actions: [
      {
        kind: 'addFx',
        fxType: 'comp',
        params: {
          threshold: -18,
          ratio: 8,
          attack: 0.005,
          release: 0.2,
          knee: 8,
          makeup: 4,
        },
      },
    ],
  },
  {
    word: 'crunchy',
    context: ['*'],
    rationale: 'Real bitcrush + saturate now that bitcrush is a primitive',
    actions: [
      { kind: 'addFx', fxType: 'bitcrush', params: { bits: 6, sampleRate: 16000, mix: 0.5 } },
      { kind: 'addFx', fxType: 'saturate', params: { drive: 7, mix: 0.6 } },
    ],
  },
  {
    word: 'plucky',
    context: ['synth', 'keys'],
    rationale: 'Fast envelope, short release',
    actions: [{ kind: 'setSynthPatch', patch: { attack: 0.001, release: 0.15, cutoff: 0.6 } }],
  },
  {
    word: 'pad-like',
    context: ['synth', 'keys'],
    rationale: 'Slow attack + long release + verb send',
    actions: [
      { kind: 'setSynthPatch', patch: { attack: 0.6, release: 1.5 } },
      { kind: 'setSend', returnId: 'r-reverb', amount: 0.3 },
    ],
  },
  {
    word: 'resonant',
    context: ['*'],
    rationale: 'High-Q filter sweep emphasis',
    actions: [{ kind: 'addFx', fxType: 'filter', params: { cutoff: 2200, resonance: 8 } }],
  },
  {
    word: 'octave up',
    context: ['*'],
    rationale: 'Pitch +12',
    actions: [{ kind: 'addFx', fxType: 'pitch', params: { semitones: 12 } }],
  },
  {
    word: 'octave down',
    context: ['*'],
    rationale: 'Pitch -12',
    actions: [{ kind: 'addFx', fxType: 'pitch', params: { semitones: -12 } }],
  },
  {
    word: 'slapback',
    context: ['vocal', 'keys'],
    rationale: 'Classic short single-tap delay with ping-pong for stereo width',
    actions: [
      {
        kind: 'addFx',
        fxType: 'delay',
        params: { wet: 0.25, time: 0.11, feedback: 0.1, pingPong: true },
      },
    ],
  },
  {
    word: 'dub',
    context: ['*'],
    rationale: 'Long feedback ping-pong delay + heavy verb send',
    actions: [
      {
        kind: 'addFx',
        fxType: 'delay',
        params: { wet: 0.45, time: 0.5, feedback: 0.7, pingPong: true },
      },
      { kind: 'setSend', returnId: 'r-reverb', amount: 0.35 },
    ],
  },
];

// Whole-word, case-insensitive match. Plain substring matching produced false
// positives — "around" matched the word "round", "within" matched "thin",
// "monkeys" matched the context "keys". The custom boundary (non-alphanumeric
// or string edge) is hyphen-safe so multi-part words like "lo-fi" still match.
function matchesTerm(query: string, term: string): boolean {
  const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, 'i').test(query);
}

export function findEntries(query: string): SpvEntry[] {
  const q = query.toLowerCase();
  if (!q) return SPV;
  return SPV.filter(
    (e) => matchesTerm(q, e.word) || e.context.some((c) => c !== '*' && matchesTerm(q, c)),
  );
}
