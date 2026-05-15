// Minimal FX registry shim (full version comes from Synth/FX plan).
// Provides FxType-keyed parameter schemas, defaults, and validateFxParams.

import { z, type ZodNumber } from 'zod';

export type FxType =
  | 'eq'
  | 'comp'
  | 'saturate'
  | 'reverb'
  | 'delay'
  | 'filter'
  | 'distort'
  | 'chorus'
  | 'pitch'
  | 'transient'
  | 'spread';

const num = (min: number, max: number, def: number) =>
  z.number().min(min).max(max).default(def);

type FxSchemaDef = {
  defaults: Record<string, number>;
  schema: z.ZodObject<Record<string, ZodNumber | z.ZodDefault<ZodNumber>>>;
};

export const FX_REGISTRY: Record<FxType, FxSchemaDef> = {
  eq: {
    defaults: { lpf: 20000, hpf: 0, gain: 0 },
    schema: z.object({
      lpf: num(20, 20000, 20000),
      hpf: num(0, 20000, 0),
      gain: num(-24, 24, 0),
    }),
  },
  comp: {
    defaults: { threshold: -18, ratio: 4, attack: 0.01, release: 0.1, makeup: 0 },
    schema: z.object({
      threshold: num(-60, 0, -18),
      ratio: num(1, 20, 4),
      attack: num(0, 1, 0.01),
      release: num(0, 2, 0.1),
      makeup: num(-12, 24, 0),
    }),
  },
  saturate: {
    defaults: { drive: 2, mix: 0.5 },
    schema: z.object({
      drive: num(0, 24, 2),
      mix: num(0, 1, 0.5),
    }),
  },
  reverb: {
    defaults: { wet: 0.2, size: 0.5, damp: 0.5 },
    schema: z.object({
      wet: num(0, 1, 0.2),
      size: num(0, 1, 0.5),
      damp: num(0, 1, 0.5),
    }),
  },
  delay: {
    defaults: { wet: 0.2, time: 0.375, feedback: 0.35 },
    schema: z.object({
      wet: num(0, 1, 0.2),
      time: num(0, 4, 0.375),
      feedback: num(0, 0.95, 0.35),
    }),
  },
  filter: {
    defaults: { cutoff: 2000, resonance: 0.2, type: 0 },
    schema: z.object({
      cutoff: num(20, 20000, 2000),
      resonance: num(0, 1, 0.2),
      type: num(0, 2, 0),
    }),
  },
  distort: {
    defaults: { amount: 0.3, tone: 0.5 },
    schema: z.object({
      amount: num(0, 1, 0.3),
      tone: num(0, 1, 0.5),
    }),
  },
  chorus: {
    defaults: { rate: 1, depth: 0.3, mix: 0.5 },
    schema: z.object({
      rate: num(0, 10, 1),
      depth: num(0, 1, 0.3),
      mix: num(0, 1, 0.5),
    }),
  },
  pitch: {
    defaults: { semitones: 0, mix: 1 },
    schema: z.object({
      semitones: num(-24, 24, 0),
      mix: num(0, 1, 1),
    }),
  },
  transient: {
    defaults: { attack: 0, sustain: 0 },
    schema: z.object({
      attack: num(-1, 1, 0),
      sustain: num(-1, 1, 0),
    }),
  },
  spread: {
    defaults: { width: 0.5 },
    schema: z.object({
      width: num(0, 1, 0.5),
    }),
  },
};

export function validateFxParams(type: FxType, params: Record<string, number>): Record<string, number> {
  const entry = FX_REGISTRY[type];
  if (!entry) throw new Error(`Unknown fx type: ${type}`);
  // Merge with defaults so missing fields are filled in (Zod defaults handle this).
  const parsed = entry.schema.parse({ ...entry.defaults, ...params });
  return parsed as Record<string, number>;
}
