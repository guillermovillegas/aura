import type { SpvEntry } from './types';

export type { SpvEntry, SpvAction } from './types';

export const SPV: SpvEntry[] = [
  { word: 'warm', context: ['bass'], rationale: 'Tape sat + low-shelf around 120Hz', actions: [
    { kind: 'addFx', fxType: 'saturate', params: { drive: 4, mix: 0.5 } },
    { kind: 'addFx', fxType: 'eq', params: { lpf: 8000, hpf: 0 } },
  ] },
  { word: 'warm', context: ['vocal', 'keys'], rationale: 'Take edge off the top + soft sat', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 9000, hpf: 0 } },
    { kind: 'addFx', fxType: 'saturate', params: { drive: 2, mix: 0.3 } },
  ] },
  { word: 'punchy', context: ['drums'], rationale: 'Transient + tight comp', actions: [
    { kind: 'addFx', fxType: 'transient', params: { attack: 0.4, sustain: 1 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -14, ratio: 4 } },
  ] },
  { word: 'punchy', context: ['bass'], rationale: 'Transient + parallel comp', actions: [
    { kind: 'addFx', fxType: 'transient', params: { attack: 0.3, sustain: 1 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -16, ratio: 6 } },
  ] },
  { word: 'wide', context: ['*'], rationale: 'Stereo spread + width', actions: [
    { kind: 'addFx', fxType: 'spread', params: { width: 0.7 } },
  ] },
  { word: 'narrow', context: ['*'], rationale: 'Pull stereo image in', actions: [
    { kind: 'addFx', fxType: 'spread', params: { width: 0.25 } },
  ] },
  { word: 'shimmery', context: ['synth', 'pads', 'keys'], rationale: 'Detune + slow LFO on cutoff + reverb send', actions: [
    { kind: 'setSynthPatch', patch: { detune: 18, lfoRate: 0.4, lfoDepth: 0.3 } },
    { kind: 'setSend', returnId: 'r-reverb', amount: 0.28 },
  ] },
  { word: 'grit', context: ['*'], rationale: 'Saturation + soft clip', actions: [
    { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.35 } },
  ] },
  { word: 'gritty', context: ['*'], rationale: 'Saturation + soft clip', actions: [
    { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.35 } },
  ] },
  { word: 'dark', context: ['*'], rationale: 'Low-pass filter', actions: [
    { kind: 'addFx', fxType: 'filter', params: { cutoff: 1200, resonance: 0.3 } },
  ] },
  { word: 'bright', context: ['*'], rationale: 'High-shelf via EQ', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 200 } },
  ] },
  { word: 'lo-fi', context: ['*'], rationale: 'Bitcrush + saturation + filter', actions: [
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.5 } },
    { kind: 'addFx', fxType: 'filter', params: { cutoff: 6000, resonance: 0.2 } },
  ] },
  { word: 'roomy', context: ['drums', 'vocal'], rationale: 'Short reverb', actions: [
    { kind: 'addFx', fxType: 'reverb', params: { wet: 0.18, size: 0.35 } },
  ] },
  { word: 'spacey', context: ['*'], rationale: 'Long reverb + delay', actions: [
    { kind: 'addFx', fxType: 'reverb', params: { wet: 0.4, size: 0.8 } },
    { kind: 'addFx', fxType: 'delay', params: { wet: 0.3, time: 0.5, feedback: 0.4 } },
  ] },
  { word: 'tight', context: ['drums'], rationale: 'Short room + cut low rumble', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 60 } },
    { kind: 'addFx', fxType: 'reverb', params: { wet: 0.08, size: 0.2 } },
  ] },
  { word: 'fat', context: ['bass', 'synth'], rationale: 'Detune + saturation', actions: [
    { kind: 'setSynthPatch', patch: { detune: 22 } },
    { kind: 'addFx', fxType: 'saturate', params: { drive: 6, mix: 0.5 } },
  ] },
  { word: 'thin', context: ['*'], rationale: 'High-pass low-mids', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 250 } },
  ] },
  { word: 'aggressive', context: ['*'], rationale: 'Distort + compression', actions: [
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.6 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -12, ratio: 8 } },
  ] },
  { word: 'subtle', context: ['*'], rationale: 'Light comp only', actions: [
    { kind: 'addFx', fxType: 'comp', params: { threshold: -22, ratio: 2 } },
  ] },
  { word: 'bouncy', context: ['*'], rationale: 'LFO on amplitude or sidechain ducker', actions: [
    { kind: 'setSynthPatch', patch: { lfoRate: 2, lfoDepth: 0.5 } },
  ] },
  { word: 'shimmery', context: ['vocal'], rationale: 'High shelf + chorus', actions: [
    { kind: 'addFx', fxType: 'chorus', params: { rate: 1.2, depth: 0.4 } },
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 100 } },
  ] },
];

export function findEntries(query: string): SpvEntry[] {
  const q = query.toLowerCase();
  if (!q) return SPV;
  return SPV.filter((e) => q.includes(e.word) || e.context.some((c) => q.includes(c)));
}
