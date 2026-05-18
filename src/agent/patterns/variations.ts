import type { Note } from './types';
import { generatePatternNotes, type PatternParams, type PatternName } from './index';

const KICK = 36;
const SNARE = 38;

/** Add quiet ghost notes a 16th after every note of the given pitch. */
function addGhosts(notes: Note[], pitch: number, after = 0.25): Note[] {
  const extras: Note[] = [];
  for (const n of notes) {
    if (n.pitch === pitch) {
      extras.push({
        pitch,
        startBeat: n.startBeat + after,
        durationBeats: 0.125,
        velocity: 40,
      });
    }
  }
  return [...notes, ...extras].sort((a, b) => a.startBeat - b.startBeat);
}

/** Drop every Nth note for a sparser variant. */
function sparser(notes: Note[], skipModulo: number): Note[] {
  return notes.filter((_, i) => i % skipModulo !== 0);
}

/** Bump every Nth note up an octave for melodic interest. */
function octaveUp(notes: Note[], everyN: number): Note[] {
  return notes.map((n, i) => (i % everyN === 0 && i > 0 ? { ...n, pitch: n.pitch + 12 } : n));
}

/** Push every off-index note forward by `offset` beats for syncopation. */
function syncopate(notes: Note[], offset: number): Note[] {
  return notes.map((n, i) => (i % 2 === 1 ? { ...n, startBeat: n.startBeat + offset } : n));
}

/**
 * Drum-pattern variants: base, ghost-noted, sparser. Deterministic — same
 * (pattern, params, index) always produces the same notes.
 */
function drumVariants(base: Note[]): Note[][] {
  const ghosts = addGhosts(addGhosts(base, KICK, 0.5), SNARE, 0.25);
  const sparseHat = sparser(base, 3);
  return [base, ghosts, sparseHat];
}

/**
 * Bass-pattern variants: base, octave-bumped, syncopated. Same determinism
 * guarantee as drums — pure functions.
 */
function bassVariants(base: Note[]): Note[][] {
  const o = octaveUp(base, 4);
  const s = syncopate(base, 0.125);
  return [base, o, s];
}

const DRUM_PATTERNS: ReadonlySet<PatternName> = new Set([
  'fourOnFloor',
  'houseHatPattern',
  'breakbeat',
  'trapHats',
]);

const BASS_PATTERNS: ReadonlySet<PatternName> = new Set([
  'offBeat8ths',
  'walking',
  'subPulse',
]);

const MAX_VARIATIONS = 3;

/**
 * Produce up to N variations of the named pattern. count is clamped to
 * [1, 3]. Variant 0 is always the base pattern; variants 1+ apply the
 * pattern-family's variation transforms.
 */
export function generateVariations(
  name: string,
  params: PatternParams,
  count: number,
): Note[][] {
  const clamped = Math.min(MAX_VARIATIONS, Math.max(1, Math.floor(count)));
  const base = generatePatternNotes(name, params);
  const pn = name as PatternName;
  const family = DRUM_PATTERNS.has(pn)
    ? drumVariants(base)
    : BASS_PATTERNS.has(pn)
      ? bassVariants(base)
      : [base, base, base];
  return family.slice(0, clamped);
}
