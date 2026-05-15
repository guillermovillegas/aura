import { z } from 'zod';

const NOTE_ROOT = z.enum(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']);
const MODE = z.enum(['major', 'minor']);

const Key = z.object({ root: NOTE_ROOT, mode: MODE });

const ClipIRSchema = z.object({
  id: z.string().min(1),
  start: z.number().nonnegative(),
  length: z.number().positive(),
  pattern: z.string().optional(),
  notes: z
    .array(
      z.object({
        pitch: z.number().int().min(0).max(127),
        velocity: z.number().min(0).max(1),
        start: z.number().nonnegative(),
        length: z.number().positive(),
      }),
    )
    .optional(),
  audioRef: z.string().optional(),
  meta: z.object({
    sourceTake: z.string().optional(),
    quantize: z.number().min(0).max(1).optional(),
    keySnap: z.number().min(0).max(1).optional(),
  }),
});

const FxIRSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    'eq',
    'comp',
    'saturate',
    'reverb',
    'delay',
    'filter',
    'distort',
    'chorus',
    'pitch',
    'transient',
    'spread',
    'bitcrush',
    'flanger',
    'phaser',
    'gate',
  ]),
  params: z.record(z.string(), z.union([z.number(), z.boolean()])),
  enabled: z.boolean(),
});

const InstrumentIRSchema = z.discriminatedUnion('engine', [
  z.object({ engine: z.literal('subtractive'), patch: z.record(z.string(), z.number()) }),
  z.object({ engine: z.literal('drumKit'), kitId: z.string() }),
]);

const TrackIRSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  color: z.string(),
  kind: z.enum(['synth', 'drum', 'sample', 'audio']),
  source: z.enum(['hummed', 'beatboxed', 'generated', 'sampled', 'recorded']).optional(),
  instrument: InstrumentIRSchema,
  clips: z.array(ClipIRSchema),
  mixer: z.object({
    volume: z.number(),
    pan: z.number().min(-1).max(1),
    sends: z.array(z.object({ id: z.string(), amount: z.number().min(0).max(1) })),
    mute: z.boolean(),
    solo: z.boolean(),
  }),
  fx: z.array(FxIRSchema),
});

const ReturnIRSchema = z.object({
  id: z.string(),
  name: z.string(),
  fx: z.array(FxIRSchema),
  mixer: z.object({
    volume: z.number(),
    pan: z.number().min(-1).max(1),
    mute: z.boolean(),
    solo: z.boolean(),
  }),
});

const BusIRSchema = z.object({
  volume: z.number(),
  pan: z.number().min(-1).max(1),
  mute: z.boolean(),
  solo: z.boolean(),
});

export const ProjectIRSchema = z.object({
  version: z.literal(1),
  meta: z.object({
    tempo: z.number().positive().max(400),
    key: Key,
    timeSig: z.tuple([z.number().int().positive(), z.number().int().positive()]),
  }),
  tracks: z.array(TrackIRSchema),
  returns: z.array(ReturnIRSchema),
  master: BusIRSchema,
  arrangement: z.object({ length: z.number().positive() }),
});

export type ProjectIR = z.infer<typeof ProjectIRSchema>;
export type TrackIR = z.infer<typeof TrackIRSchema>;
export type ClipIR = z.infer<typeof ClipIRSchema>;
export type FxIR = z.infer<typeof FxIRSchema>;
export type InstrumentIR = z.infer<typeof InstrumentIRSchema>;
export type ReturnIR = z.infer<typeof ReturnIRSchema>;

export const ClipIR = ClipIRSchema;
export const TrackIR = TrackIRSchema;

export function validateProject(p: unknown): ProjectIR {
  return ProjectIRSchema.parse(p);
}
