import { z } from 'zod';

export const FX_REGISTRY = {
  eq: z.object({
    lpf: z.number().min(20).max(20000).default(20000),
    hpf: z.number().min(0).max(20000).default(0),
  }),
  comp: z.object({
    threshold: z.number().min(-60).max(0).default(-18),
    ratio: z.number().min(1).max(20).default(4),
    attack: z.number().min(0).max(1).default(0.003),
    release: z.number().min(0).max(2).default(0.25),
    knee: z.number().min(0).max(12).default(6),
    makeup: z.number().min(0).max(12).default(0),
  }),
  saturate: z.object({
    drive: z.number().min(0).max(24).default(4),
    mix: z.number().min(0).max(1).default(0.5),
  }),
  reverb: z.object({
    wet: z.number().min(0).max(1).default(0.25),
    size: z.number().min(0).max(1).default(0.6),
    damp: z.number().min(0).max(1).default(0.4),
    preDelay: z.number().min(0).max(0.2).default(0),
  }),
  delay: z.object({
    wet: z.number().min(0).max(1).default(0.25),
    time: z.number().min(0).max(2).default(0.375),
    feedback: z.number().min(0).max(0.95).default(0.3),
    pingPong: z.boolean().default(false),
  }),
  filter: z.object({
    cutoff: z.number().min(20).max(20000).default(1200),
    resonance: z.number().min(0).max(20).default(0.4),
  }),
  distort: z.object({
    amount: z.number().min(0).max(1).default(0.4),
  }),
  chorus: z.object({
    rate: z.number().min(0).max(10).default(1),
    depth: z.number().min(0).max(1).default(0.5),
  }),
  pitch: z.object({
    semitones: z.number().min(-24).max(24).default(0),
  }),
  transient: z.object({
    attack: z.number().min(-1).max(1).default(0),
    sustain: z.number().min(0).max(2).default(1),
  }),
  spread: z.object({
    width: z.number().min(0).max(1).default(0.5),
  }),
  bitcrush: z.object({
    bits: z.number().int().min(1).max(16).default(8),
    sampleRate: z.number().min(1000).max(44100).default(22050),
    mix: z.number().min(0).max(1).default(0.5),
  }),
  flanger: z.object({
    rate: z.number().min(0).max(10).default(0.5),
    depth: z.number().min(0).max(1).default(0.4),
    feedback: z.number().min(0).max(0.95).default(0.4),
    mix: z.number().min(0).max(1).default(0.5),
  }),
  phaser: z.object({
    rate: z.number().min(0).max(10).default(0.5),
    depth: z.number().min(0).max(1).default(0.5),
    stages: z.number().int().min(2).max(12).default(4),
    mix: z.number().min(0).max(1).default(0.5),
  }),
  gate: z.object({
    threshold: z.number().min(-60).max(0).default(-40),
    attack: z.number().min(0).max(0.5).default(0.001),
    release: z.number().min(0).max(2).default(0.1),
    hold: z.number().min(0).max(1).default(0.01),
  }),
} as const;

export type FxType = keyof typeof FX_REGISTRY;

/**
 * FX parameter values may be numeric (most) or boolean (e.g. delay.pingPong).
 */
export type FxParamValue = number | boolean;
export type FxParams = Record<string, FxParamValue>;

export function defaultParams(type: FxType): FxParams {
  const schema = FX_REGISTRY[type];
  const parsed = schema.parse({});
  return parsed as FxParams;
}

export function validateFxParams(type: FxType, params: FxParams): FxParams {
  return FX_REGISTRY[type].parse(params) as FxParams;
}
