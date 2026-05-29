// Cross-track-aware composer.
//
// The existing pattern generators in src/agent/patterns/ emit musically
// independent loops — when the agent stacks bass + melody + drums, the
// three tracks don't know about each other and end up clashing. This
// module reasons over a snapshot of what is already on adjacent tracks
// (kicks on 1/2/3/4, snare on 2/4, bass roots from a I-vi-IV-V scheme)
// and emits a new pattern whose rhythmic + harmonic choices COMPLEMENT
// the existing material:
//
//   - hat fills the gaps left by kick+snare attacks
//   - bass leaves room for the kick (no attacks on the same 16th slots)
//   - melody answers the bass with a call-and-response split
//   - chord pads voice-lead between roots from harmonizeChordRoots
//
// Everything is pure-functional. No LiveAPI. No I/O. composeFullArrangement
// runs a single negotiated pass so each track is composed AGAINST the
// previously-composed tracks in the same call — drums first, then bass,
// then chordal, then lead.

import type { KeyOf } from './camelot';
import type { MidiNote } from '@/ableton/tools';

export type Section = 'intro' | 'build' | 'drop' | 'breakdown' | 'outro' | 'unknown';

export type TrackRole =
  | 'kick'
  | 'snare'
  | 'hat'
  | 'perc'
  | 'bass'
  | 'lead'
  | 'pad'
  | 'vocal'
  | 'unknown';

// A "composable" subset — roles the composer can actually emit.
export type ComposableRole = 'kick' | 'snare' | 'hat' | 'bass' | 'lead' | 'pad' | 'perc';

export type ExistingTrack = {
  trackIndex: number;
  role: TrackRole;
  notes: MidiNote[];
  lengthBeats: number;
};

export type ComposerContext = {
  bpm: number | null;
  key: KeyOf | null;
  section: Section;
  existingTracks: ExistingTrack[];
};

export type ComposerOutput = {
  trackIndex: number;
  role: string;
  notes: MidiNote[];
  reasoning: string[];
};

export type ComposeOptions = {
  bars: number;
  complexity: number; // 0..1
  // Optional groove. 0 (or omitted) = dead-straight grid. ~0.5 = light
  // swing, ~0.66 = hard triplet swing — applied to off-grid 8ths/16ths.
  // Off by default so existing callers stay deterministic; the agent opts
  // in per request ("add some swing", genre defaults).
  swing?: number;
};

const BEATS_PER_BAR = 4;

// Delay off-grid 8ths/16ths to create swing. straight positions (downbeats,
// on-beats) are untouched; the "and" (x.5) is pushed toward the triplet, the
// "e"/"a" 16ths (x.25 / x.75) get half that push. swing 0 → no change.
function swingDelay(startBeat: number, swing: number): number {
  if (!swing || swing <= 0) return startBeat;
  const frac = startBeat - Math.floor(startBeat);
  if (Math.abs(frac - 0.5) < 1e-6) return startBeat + swing * (1 / 6);
  if (Math.abs(frac - 0.25) < 1e-6 || Math.abs(frac - 0.75) < 1e-6) {
    return startBeat + swing * (1 / 12);
  }
  return startBeat;
}

// Metric velocity accent so hats/perc don't read as a flat machine-gun line:
// downbeat loudest, on-beats strong, off-8ths ghosted, 16ths ghostier. A
// tiny index-seeded jitter (deterministic) adds human-feeling variation.
function metricAccent(startBeat: number, index: number): number {
  const inBar = ((startBeat % BEATS_PER_BAR) + BEATS_PER_BAR) % BEATS_PER_BAR;
  const frac = inBar - Math.floor(inBar);
  let a: number;
  if (frac < 1e-6) a = inBar < 1e-6 ? 14 : 8;
  else if (Math.abs(frac - 0.5) < 1e-6) a = -8;
  else a = -14;
  const jitter = ((index * 7) % 5) - 2; // -2..2, deterministic
  return a + jitter;
}

function clampVel(v: number): number {
  return Math.max(1, Math.min(127, Math.round(v)));
}

// ---------------------------------------------------------------------------
// 1. gapFill — return the BEAT SLOTS that are currently empty across the grid.

/**
 * Given already-attacked beat positions on adjacent tracks, return the grid
 * slots that are currently empty. Slots are aligned to `gridDivision`
 * (in beats — e.g. 0.5 for 8ths, 0.25 for 16ths).
 *
 * Example:
 *   gapFill(kickOnEveryBeat, 4, 0.5)
 *     -> [0.5, 1.5, 2.5, 3.5]   (the off-8ths)
 */
export function gapFill(
  existingAttacks: number[],
  lengthBeats: number,
  gridDivision: number,
): number[] {
  if (gridDivision <= 0) throw new Error('gapFill: gridDivision must be > 0');
  const occupied = new Set<number>();
  const eps = 1e-4;
  for (const t of existingAttacks) {
    // Snap to grid
    const snapped = Math.round(t / gridDivision) * gridDivision;
    occupied.add(Number(snapped.toFixed(6)));
  }
  const slots: number[] = [];
  const total = Math.round(lengthBeats / gridDivision);
  for (let i = 0; i < total; i++) {
    const slot = Number((i * gridDivision).toFixed(6));
    let hit = false;
    for (const o of occupied) {
      if (Math.abs(o - slot) < eps) {
        hit = true;
        break;
      }
    }
    if (!hit) slots.push(slot);
  }
  return slots;
}

// ---------------------------------------------------------------------------
// 2. callAndResponseSplit — 4-bar A/B grid.

/**
 * Split `bars` bars into a "call" range and a "response" range. We split at
 * the halfway point of the requested span — bass plays the call, melody
 * answers in the response (or vice versa). Returns the BEAT BOUNDARIES
 * each half occupies as a set of bar-aligned attack slots (downbeats of
 * each beat in that half).
 */
export function callAndResponseSplit(bars: number): {
  callBeats: number[];
  responseBeats: number[];
} {
  const total = Math.max(1, Math.floor(bars)) * BEATS_PER_BAR;
  const mid = total / 2;
  const callBeats: number[] = [];
  const responseBeats: number[] = [];
  for (let b = 0; b < total; b++) {
    if (b < mid) callBeats.push(b);
    else responseBeats.push(b);
  }
  return { callBeats, responseBeats };
}

// ---------------------------------------------------------------------------
// 3. harmonizeChordRoots — root motion for a diatonic chord scheme.

type Scheme = 'i-vi-iv-v' | 'i-iv-v-i' | 'i-bvii-iv-i' | 'static';

// Pitch class for each natural root, sharps used for the sharps side.
const PITCH_CLASS: Record<KeyOf['root'], number> = {
  C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6,
  G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
};

// Scale degree intervals (semitones) for a given mode.
function scaleDegrees(mode: KeyOf['mode']): number[] {
  // Natural minor: W H W W H W W -> 0 2 3 5 7 8 10
  // Major:         W W H W W W H -> 0 2 4 5 7 9 11
  return mode === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
}

// Map of scheme -> diatonic scale-degree indices per bar (0-indexed: i=0, ii=1, iii=2, iv=3, v=4, vi=5, vii=6).
// For 'i-bvii-iv-i' we use minor's degree 6 which IS bVII in natural minor.
const SCHEMES: Record<Scheme, number[]> = {
  'i-vi-iv-v': [0, 5, 3, 4],
  'i-iv-v-i': [0, 3, 4, 0],
  'i-bvii-iv-i': [0, 6, 3, 0],
  'static': [0, 0, 0, 0],
};

/**
 * Emit harmonic root motion that bass / chord / lead tracks should follow.
 * Output: an entry per bar with { rootMidi, bar }. rootMidi is the absolute
 * MIDI note for a bass-register root (octave 2: MIDI 24..36 range).
 */
export function harmonizeChordRoots(
  key: KeyOf,
  bars: number,
  scheme: Scheme,
): Array<{ rootMidi: number; bar: number }> {
  const tonicPc = PITCH_CLASS[key.root];
  const degrees = scaleDegrees(key.mode);
  const schemeDegrees = SCHEMES[scheme];
  // Bass-register tonic: octave 2. Tonic MIDI = 24 + pc.
  const tonicMidi = 24 + tonicPc;
  const out: Array<{ rootMidi: number; bar: number }> = [];
  for (let bar = 0; bar < bars; bar++) {
    const degIdx = schemeDegrees[bar % schemeDegrees.length];
    const semis = degrees[degIdx % degrees.length];
    let root = tonicMidi + semis;
    // Voice each non-tonic root by SHORTEST distance from tonic (pick the
    // octave where |root - tonicMidi| is smallest). Bass walks by a 5th
    // or smaller rather than leaping an octave. Tonic itself stays put.
    if (semis !== 0) {
      let best = root;
      let bestDist = Math.abs(root - tonicMidi);
      for (const shift of [-12, 12]) {
        const cand = root + shift;
        const d = Math.abs(cand - tonicMidi);
        if (d < bestDist) {
          best = cand;
          bestDist = d;
        }
      }
      root = best;
    }
    out.push({ rootMidi: root, bar });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 4. voiceLeading — minimal-motion next voicing.

/**
 * Given the previous chord voicing (MIDI note array, typically 3 notes for a
 * triad) and the target chord's root, return the next voicing that minimises
 * total semitone motion. Voice each note to its nearest chord tone.
 *
 * Simple v1: build a major or minor triad on the new root (mode inferred
 * from `key.mode`) and for each voice in prevChord choose the chord tone
 * (root, third, fifth, or +12 octave variants) closest to that voice.
 */
export function voiceLeading(
  prevChord: number[],
  currentRoot: number,
  key: KeyOf,
): number[] {
  // Build candidate chord tones — root/3rd/5th over multiple octaves.
  const thirdSemis = key.mode === 'minor' ? 3 : 4;
  const fifthSemis = 7;
  const candidates: number[] = [];
  for (let octShift = -12; octShift <= 24; octShift += 12) {
    candidates.push(currentRoot + octShift);
    candidates.push(currentRoot + thirdSemis + octShift);
    candidates.push(currentRoot + fifthSemis + octShift);
  }
  // For each prev voice, pick the chord tone with smallest |delta|.
  const next: number[] = [];
  for (const v of prevChord) {
    let best = candidates[0];
    let bestDist = Math.abs(best - v);
    for (const c of candidates) {
      const d = Math.abs(c - v);
      if (d < bestDist) {
        best = c;
        bestDist = d;
      }
    }
    next.push(best);
  }
  return next;
}

// ---------------------------------------------------------------------------
// 5. rhythmicComplement — emit attacks where existing tracks are quiet.

/**
 * Given existing-attack times on adjacent tracks, return a complementary
 * rhythm. `density` 0..1 controls how many of the empty slots get filled.
 * The result is sorted ascending.
 */
export function rhythmicComplement(
  existingAttacks: number[],
  lengthBeats: number,
  density: number,
): number[] {
  const sixteenths = gapFill(existingAttacks, lengthBeats, 0.25);
  // Prefer the 8th-note grid slots first (they sound more musical), then
  // pull in 16ths as density rises. We bucket each slot by whether it sits
  // on an 8th boundary; offbeat 8ths get filled first, then syncopated 16ths.
  const offbeat8ths: number[] = [];
  const syncopated16ths: number[] = [];
  for (const s of sixteenths) {
    const eighth = Math.abs((s * 2) % 1) < 1e-4;
    if (eighth) offbeat8ths.push(s);
    else syncopated16ths.push(s);
  }
  const clamped = Math.min(1, Math.max(0, density));
  const take8 = Math.ceil(offbeat8ths.length * Math.min(1, clamped * 1.5));
  const take16 = Math.ceil(syncopated16ths.length * Math.max(0, clamped - 0.5) * 2);
  const out = [...offbeat8ths.slice(0, take8), ...syncopated16ths.slice(0, take16)];
  out.sort((a, b) => a - b);
  return out;
}

// ---------------------------------------------------------------------------
// 6. pitchRangeForRole — clamp output pitches to musically-appropriate band.

export function pitchRangeForRole(role: ComposableRole): { low: number; high: number } {
  switch (role) {
    case 'kick': return { low: 36, high: 36 };
    case 'snare': return { low: 38, high: 40 };
    case 'hat': return { low: 42, high: 46 };
    case 'perc': return { low: 50, high: 75 };
    case 'bass': return { low: 33, high: 48 };
    case 'lead': return { low: 60, high: 84 };
    case 'pad': return { low: 55, high: 79 };
  }
}

// ---------------------------------------------------------------------------
// 7. tensionRelease — velocity scaling 0..1 driven by section + complexity.

export function tensionRelease(section: Section, complexity: number): number {
  const c = Math.min(1, Math.max(0, complexity));
  switch (section) {
    case 'intro': return 0.5 + c * 0.05;
    case 'build': return 0.7 + c * 0.25; // 0.7..0.95
    case 'drop': return 1.0;
    case 'breakdown': return 0.3 + c * 0.05;
    case 'outro': return 0.4;
    case 'unknown':
    default:
      return 0.75 + c * 0.1;
  }
}

// ---------------------------------------------------------------------------
// Composition entry points.

function clampPitch(p: number, range: { low: number; high: number }): number {
  let out = p;
  while (out < range.low) out += 12;
  while (out > range.high) out -= 12;
  // Final clamp in case the band is < 1 octave wide.
  return Math.max(0, Math.min(127, Math.round(out)));
}

function getAttacks(tracks: ExistingTrack[], filter: (t: ExistingTrack) => boolean): number[] {
  const out: number[] = [];
  for (const t of tracks) {
    if (!filter(t)) continue;
    for (const n of t.notes) out.push(n.startBeat);
  }
  return out;
}

function defaultKey(key: KeyOf | null): KeyOf {
  return key ?? { root: 'A', mode: 'minor' };
}

// Drum role helpers.
function composeKick(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const totalBeats = opts.bars * BEATS_PER_BAR;
  const baseVel = Math.round(105 * tensionRelease(ctx.section, opts.complexity));
  const notes: MidiNote[] = [];
  // Four-on-the-floor when section feels drop / unknown; otherwise sparse.
  if (ctx.section === 'breakdown' || ctx.section === 'intro') {
    // Sparse: kick on 1 of each bar.
    for (let b = 0; b < opts.bars; b++) {
      notes.push({ pitch: 36, startBeat: b * BEATS_PER_BAR, durationBeats: 0.25, velocity: baseVel });
    }
    reasoning.push(`section=${ctx.section} → sparse downbeat-only kick`);
  } else {
    for (let beat = 0; beat < totalBeats; beat++) {
      notes.push({ pitch: 36, startBeat: beat, durationBeats: 0.25, velocity: baseVel });
    }
    reasoning.push('four-on-the-floor kick on every beat');
  }
  reasoning.push(`velocity ${baseVel} from tensionRelease(${ctx.section}, ${opts.complexity})`);
  return { trackIndex, role: 'kick', notes, reasoning };
}

function composeSnare(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const baseVel = Math.round(110 * tensionRelease(ctx.section, opts.complexity));
  const notes: MidiNote[] = [];
  // Backbeat: snare on 2 and 4 of each bar.
  for (let b = 0; b < opts.bars; b++) {
    notes.push({ pitch: 38, startBeat: b * BEATS_PER_BAR + 1, durationBeats: 0.25, velocity: baseVel });
    notes.push({ pitch: 38, startBeat: b * BEATS_PER_BAR + 3, durationBeats: 0.25, velocity: baseVel });
  }
  reasoning.push('backbeat snare on beats 2 and 4');
  return { trackIndex, role: 'snare', notes, reasoning };
}

function composeHat(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const totalBeats = opts.bars * BEATS_PER_BAR;
  const drumAttacks = getAttacks(ctx.existingTracks, (t) =>
    t.role === 'kick' || t.role === 'snare',
  );
  reasoning.push(`gap-filling around ${drumAttacks.length} kick/snare attack(s)`);
  const slots = gapFill(drumAttacks, totalBeats, 0.5); // 8th-note grid
  const baseVel = Math.round(80 * tensionRelease(ctx.section, opts.complexity));
  const notes: MidiNote[] = slots.map((s, i) => ({
    pitch: 42,
    startBeat: swingDelay(s, opts.swing ?? 0),
    durationBeats: 0.125,
    // Metric accent + jitter so the hat line breathes instead of reading as
    // a flat sequence of identical velocities.
    velocity: clampVel(baseVel + metricAccent(s, i)),
  }));
  reasoning.push(
    `emitted ${notes.length} closed-hat note(s) on the empty 8th grid` +
      (opts.swing ? ` with ${Math.round((opts.swing ?? 0) * 100)}% swing` : '') +
      ' + metric velocity accents',
  );
  return { trackIndex, role: 'hat', notes, reasoning };
}

function composePerc(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const totalBeats = opts.bars * BEATS_PER_BAR;
  const allDrumAttacks = getAttacks(ctx.existingTracks, (t) =>
    t.role === 'kick' || t.role === 'snare' || t.role === 'hat',
  );
  const slots = rhythmicComplement(allDrumAttacks, totalBeats, 0.3 + opts.complexity * 0.4);
  reasoning.push(`rhythmicComplement filled ${slots.length} syncopated slot(s)`);
  const baseVel = Math.round(70 * tensionRelease(ctx.section, opts.complexity));
  const notes: MidiNote[] = slots.map((s, i) => ({
    pitch: 50,
    startBeat: swingDelay(s, opts.swing ?? 0),
    durationBeats: 0.125,
    velocity: clampVel(baseVel + metricAccent(s, i)),
  }));
  return { trackIndex, role: 'perc', notes, reasoning };
}

function composeBass(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const key = defaultKey(ctx.key);
  reasoning.push(`key=${key.root} ${key.mode}`);
  const range = pitchRangeForRole('bass');
  const roots = harmonizeChordRoots(key, opts.bars, 'i-vi-iv-v');
  reasoning.push(`harmonic scheme i-vi-iv-v → roots [${roots.map((r) => r.rootMidi).join(', ')}]`);

  // Find kick attacks — bass must NOT collide on the same 16th.
  const kickAttacks = getAttacks(ctx.existingTracks, (t) => t.role === 'kick');
  const kickSet = new Set(kickAttacks.map((t) => Math.round(t * 4))); // 16th index
  reasoning.push(`avoiding ${kickSet.size} kick 16th-slot(s)`);

  // Off-beat 8ths on the bar's chord root, skipping anything that hits kick.
  const baseVel = Math.round(95 * tensionRelease(ctx.section, opts.complexity));
  const notes: MidiNote[] = [];
  for (let bar = 0; bar < opts.bars; bar++) {
    const root = roots[bar].rootMidi;
    for (let beat = 0; beat < BEATS_PER_BAR; beat++) {
      // off-8ths: beat + 0.5
      const t = bar * BEATS_PER_BAR + beat + 0.5;
      if (kickSet.has(Math.round(t * 4))) continue;
      notes.push({
        pitch: clampPitch(root, range),
        startBeat: swingDelay(t, opts.swing ?? 0),
        durationBeats: 0.5,
        velocity: baseVel,
      });
    }
    // Add a downbeat root if no kick is on bar:0 in this measure — gives
    // the bassline a clear chord anchor.
    const downbeat = bar * BEATS_PER_BAR;
    if (!kickSet.has(Math.round(downbeat * 4))) {
      // No kick on the 1 of this bar — the bass can land there.
      notes.push({
        pitch: clampPitch(root, range),
        startBeat: downbeat,
        durationBeats: 0.5,
        velocity: baseVel,
      });
    }
  }
  // Sort by startBeat so the OSC payload stays in time order.
  notes.sort((a, b) => a.startBeat - b.startBeat);
  reasoning.push(`emitted ${notes.length} bass note(s) on off-8ths avoiding kick collisions`);
  // Apply complexity-driven octave variation at bar boundaries for energy.
  if (opts.complexity > 0.5 && opts.bars >= 4) {
    // Move the last bar up an octave for a build feel.
    const lastBarStart = (opts.bars - 1) * BEATS_PER_BAR;
    for (const n of notes) {
      if (n.startBeat >= lastBarStart && n.pitch + 12 <= range.high) n.pitch += 12;
    }
    reasoning.push('complexity > 0.5 → last bar transposed up an octave for build');
  }
  return { trackIndex, role: 'bass', notes, reasoning };
}

function composeLead(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const key = defaultKey(ctx.key);
  const totalBeats = opts.bars * BEATS_PER_BAR;
  const range = pitchRangeForRole('lead');
  const degrees = scaleDegrees(key.mode);
  const tonicPc = PITCH_CLASS[key.root];
  const tonicMidi = 60 + tonicPc; // start near MIDI 60 octave
  // Follow the SAME i-vi-iv-v chord motion the bass/pad use so the lead is
  // harmony-aware: strong beats land on the active bar's chord tones (the
  // diatonic triad stacked from that scale degree), weak beats pass through
  // diatonic scale tones. Previously the motif was anchored to the tonic only,
  // so leads sat on non-chord-tones over every non-tonic chord. Using the
  // chord's DIATONIC triad (stacked thirds) — not a fixed major/minor third —
  // keeps every note in key (e.g. the VI chord in A-minor is F major, third A,
  // not the G# a fixed minor third would give).
  const SCHEME_DEGREES = [0, 5, 3, 4]; // i-vi-iv-v scale-degree indices
  reasoning.push(`key=${key.root} ${key.mode}; lead targets i-vi-iv-v chord tones`);

  // Use call-and-response with the bass: melody answers the bass.
  const { callBeats, responseBeats } = callAndResponseSplit(opts.bars);
  reasoning.push(
    `call/response split: bass occupies call (${callBeats.length} beat-slots), lead answers in response (${responseBeats.length} beat-slots)`,
  );

  const baseVel = Math.round(90 * tensionRelease(ctx.section, opts.complexity));

  // Resolve a scale-degree index (may exceed scale length → octave up) to an
  // absolute MIDI pitch above the tonic.
  const degreeToPitch = (di: number): number => {
    const oct = Math.floor(di / degrees.length) * 12;
    return tonicMidi + degrees[((di % degrees.length) + degrees.length) % degrees.length] + oct;
  };

  const notes: MidiNote[] = [];
  for (let i = 0; i < responseBeats.length; i++) {
    const beat = responseBeats[i];
    const bar = Math.floor(beat / BEATS_PER_BAR);
    const degIdx = SCHEME_DEGREES[bar % SCHEME_DEGREES.length];
    // Diatonic triad of this bar's chord: degrees degIdx, +2, +4 (stacked 3rds).
    const triad = [degIdx, degIdx + 2, degIdx + 4];
    let pitch: number;
    if (i % 2 === 0) {
      // strong beat → chord tone (root/3rd/5th, cycled for melodic interest)
      pitch = degreeToPitch(triad[Math.floor(i / 2) % triad.length]);
    } else {
      // weak beat → diatonic passing tone
      pitch = degreeToPitch(i % degrees.length);
    }
    notes.push({
      pitch: clampPitch(pitch, range),
      startBeat: beat,
      durationBeats: 1,
      velocity: baseVel,
    });
  }
  // Sparse interjection during the call: tonic note once at the start so the
  // melody isn't completely silent for the first half.
  if (callBeats.length > 0) {
    notes.unshift({
      pitch: clampPitch(tonicMidi, range),
      startBeat: callBeats[0],
      durationBeats: 0.5,
      velocity: Math.max(1, baseVel - 20),
    });
    reasoning.push('soft tonic pickup on bar 1 to establish key before the response');
  }
  // Filter out anything that drifted past the clip end.
  const cleaned = notes.filter((n) => n.startBeat + n.durationBeats <= totalBeats + 1e-6);
  reasoning.push(`emitted ${cleaned.length} lead note(s) — strong beats on chord tones`);
  return { trackIndex, role: 'lead', notes: cleaned, reasoning };
}

function composePad(
  ctx: ComposerContext,
  opts: ComposeOptions,
  trackIndex: number,
): ComposerOutput {
  const reasoning: string[] = [];
  const key = defaultKey(ctx.key);
  const range = pitchRangeForRole('pad');
  const roots = harmonizeChordRoots(key, opts.bars, 'i-vi-iv-v');
  reasoning.push(`pad voicings follow i-vi-iv-v root motion in ${key.root} ${key.mode}`);

  const thirdSemis = key.mode === 'minor' ? 3 : 4;
  // Build the initial voicing (root, third, fifth) in the pad register.
  let voicing = [
    clampPitch(roots[0].rootMidi + 12, range),
    clampPitch(roots[0].rootMidi + 12 + thirdSemis, range),
    clampPitch(roots[0].rootMidi + 12 + 7, range),
  ];
  const baseVel = Math.round(75 * tensionRelease(ctx.section, opts.complexity));
  const notes: MidiNote[] = [];
  for (let bar = 0; bar < opts.bars; bar++) {
    if (bar > 0) {
      voicing = voiceLeading(voicing, roots[bar].rootMidi + 12, key);
      voicing = voicing.map((p) => clampPitch(p, range));
    }
    for (const p of voicing) {
      notes.push({
        pitch: p,
        startBeat: bar * BEATS_PER_BAR,
        durationBeats: BEATS_PER_BAR,
        velocity: baseVel,
      });
    }
  }
  reasoning.push(`voice-led ${opts.bars} chord(s); ${notes.length} sustained pad note(s)`);
  return { trackIndex, role: 'pad', notes, reasoning };
}

/**
 * Compose a single new pattern aware of context.
 */
export function composeWithContext(
  targetRole: ComposableRole,
  context: ComposerContext,
  options: ComposeOptions,
): ComposerOutput {
  // Fabricate a placeholder trackIndex of -1 if caller doesn't have one;
  // the chat-handler caller fills in the real index.
  const trackIndex = -1;
  switch (targetRole) {
    case 'kick': return composeKick(context, options, trackIndex);
    case 'snare': return composeSnare(context, options, trackIndex);
    case 'hat': return composeHat(context, options, trackIndex);
    case 'perc': return composePerc(context, options, trackIndex);
    case 'bass': return composeBass(context, options, trackIndex);
    case 'lead': return composeLead(context, options, trackIndex);
    case 'pad': return composePad(context, options, trackIndex);
  }
}

/**
 * Compose multiple tracks in one negotiated pass.
 *
 * Sequenced so each later track sees the earlier tracks via a synthetic
 * "existingTracks" snapshot extended on each iteration. Order: drums first
 * (kick → snare → hat → perc), then bass, then pad, then lead. This is
 * the order where each track has the most information to react to.
 */
export function composeFullArrangement(
  roles: Array<{ role: ComposableRole; trackIndex: number }>,
  context: ComposerContext,
  options: ComposeOptions,
): ComposerOutput[] {
  const PRIORITY: ComposableRole[] = ['kick', 'snare', 'hat', 'perc', 'bass', 'pad', 'lead'];
  const ordered = [...roles].sort((a, b) => PRIORITY.indexOf(a.role) - PRIORITY.indexOf(b.role));
  const totalBeats = options.bars * BEATS_PER_BAR;
  const workingCtx: ComposerContext = {
    ...context,
    existingTracks: [...context.existingTracks],
  };
  const out: ComposerOutput[] = [];
  for (const { role, trackIndex } of ordered) {
    const single = (() => {
      switch (role) {
        case 'kick': return composeKick(workingCtx, options, trackIndex);
        case 'snare': return composeSnare(workingCtx, options, trackIndex);
        case 'hat': return composeHat(workingCtx, options, trackIndex);
        case 'perc': return composePerc(workingCtx, options, trackIndex);
        case 'bass': return composeBass(workingCtx, options, trackIndex);
        case 'pad': return composePad(workingCtx, options, trackIndex);
        case 'lead': return composeLead(workingCtx, options, trackIndex);
      }
    })();
    out.push(single);
    // Inject the just-composed track into the working snapshot so later
    // roles can react to it.
    workingCtx.existingTracks.push({
      trackIndex,
      role,
      notes: single.notes,
      lengthBeats: totalBeats,
    });
  }
  // Restore the original input order for the return value.
  const byTrackIndex = new Map<number, ComposerOutput>();
  for (const o of out) byTrackIndex.set(o.trackIndex, o);
  return roles
    .map(({ trackIndex }) => byTrackIndex.get(trackIndex))
    .filter((o): o is ComposerOutput => o != null);
}

// ---------------------------------------------------------------------------
// 8. Chord progressions — the writeChordProgression engine.
//
// The composer above writes single-note roots / triads inline. This section
// adds named, voice-led chord progressions with 7ths/9ths so the agent can
// turn "give me a lofi chord progression in F minor" into real, musically
// correct MIDI. Each progression is encoded as absolute SEMITONE OFFSETS from
// the tonic plus a chord quality per step — this avoids any major-vs-minor
// scale-degree ambiguity (the offset already bakes in the chord's tonality).

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'sus2'
  | 'sus4'
  | 'maj7'
  | 'min7'
  | 'dom7'
  | 'maj9'
  | 'min9'
  | 'dom9'
  | 'min7b5'
  | 'dim7';

// Semitone intervals from the chord root for each quality.
export const CHORD_INTERVALS: Record<ChordQuality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  maj9: [0, 4, 7, 11, 14],
  min9: [0, 3, 7, 10, 14],
  dom9: [0, 4, 7, 10, 14],
  min7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
};

export type ProgressionSpec = {
  name: string;
  // Roman-numeral sketch for the chat to cite.
  roman: string;
  // One {offset-from-tonic, quality} pair per chord, cycled across bars.
  offsets: number[];
  qualities: ChordQuality[];
};

// Curated, genre-anchored progressions. Offsets are semitones above the tonic
// pitch class; qualities give each chord its tonality. Minor-key progressions
// start on a `min` tonic, major-key on `maj` — so the slug carries the
// tonality and the caller only supplies the tonic note.
export const PROGRESSIONS: Record<string, ProgressionSpec> = {
  'pop-axis': { name: 'Pop axis', roman: 'I–V–vi–IV', offsets: [0, 7, 9, 5], qualities: ['maj', 'maj', 'min', 'maj'] },
  'pop-minor': { name: 'Pop (minor start)', roman: 'vi–IV–I–V', offsets: [9, 5, 0, 7], qualities: ['min', 'maj', 'maj', 'maj'] },
  '50s': { name: '50s doo-wop', roman: 'I–vi–IV–V', offsets: [0, 9, 5, 7], qualities: ['maj', 'min', 'maj', 'maj'] },
  'edm-minor': { name: 'EDM minor', roman: 'i–VI–III–VII', offsets: [0, 8, 3, 10], qualities: ['min', 'maj', 'maj', 'maj'] },
  trap: { name: 'Trap', roman: 'i–VI–VII', offsets: [0, 8, 10], qualities: ['min', 'maj', 'maj'] },
  lofi: { name: 'Lo-fi ii–V–I–vi', roman: 'ii7–V7–Imaj7–vi7', offsets: [2, 7, 0, 9], qualities: ['min7', 'dom7', 'maj7', 'min7'] },
  neosoul: { name: 'Neo-soul', roman: 'Imaj9–IVmaj9', offsets: [0, 5], qualities: ['maj9', 'maj9'] },
  'jazz-251': { name: 'Jazz ii–V–I', roman: 'ii7–V7–Imaj7', offsets: [2, 7, 0], qualities: ['min7', 'dom7', 'maj7'] },
  'minor-251': { name: 'Minor ii–V–i', roman: 'iiø7–V7–i7', offsets: [2, 7, 0], qualities: ['min7b5', 'dom7', 'min7'] },
  'rock-mixo': { name: 'Rock mixolydian', roman: 'I–bVII–IV', offsets: [0, 10, 5], qualities: ['maj', 'maj', 'maj'] },
  andalusian: { name: 'Andalusian cadence', roman: 'i–VII–VI–V', offsets: [0, 10, 8, 7], qualities: ['min', 'maj', 'maj', 'maj'] },
  canon: { name: 'Pachelbel canon', roman: 'I–V–vi–iii–IV–I–IV–V', offsets: [0, 7, 9, 4, 5, 0, 5, 7], qualities: ['maj', 'maj', 'min', 'min', 'maj', 'maj', 'maj', 'maj'] },
};

export function progressionSlugs(): Array<{ slug: string; name: string; roman: string }> {
  return Object.keys(PROGRESSIONS).map((slug) => ({
    slug,
    name: PROGRESSIONS[slug].name,
    roman: PROGRESSIONS[slug].roman,
  }));
}

// Voice a chord with minimal motion from the previous voicing. The first
// chord is laid out in close position; each later chord places every tone in
// the octave nearest the previous voicing's centroid, then clamps to range.
function voiceChord(
  rootMidi: number,
  quality: ChordQuality,
  prevVoicing: number[] | null,
  range: { low: number; high: number },
): number[] {
  const tones = CHORD_INTERVALS[quality].map((s) => rootMidi + s);
  if (!prevVoicing || prevVoicing.length === 0) {
    return tones.map((t) => clampPitch(t, range));
  }
  const centroid = prevVoicing.reduce((a, b) => a + b, 0) / prevVoicing.length;
  return tones.map((t) => {
    let best = t;
    let bestD = Math.abs(t - centroid);
    for (const sh of [-24, -12, 12, 24]) {
      const c = t + sh;
      const d = Math.abs(c - centroid);
      if (d < bestD) {
        best = c;
        bestD = d;
      }
    }
    return clampPitch(best, range);
  });
}

export type ProgressionResult = { notes: MidiNote[]; reasoning: string[] };

/**
 * Generate a voice-led chord progression as sustained MIDI chords — one chord
 * per bar, cycling the named progression across `bars`. Pure-functional; the
 * caller writes the notes via the existing writeMidiNotes OSC path.
 *
 * `voicing`: 'close' stacks the chord tones tightly; 'open' applies a drop-2
 * (lowers the second-from-top voice an octave) for a wider, lusher spread.
 */
export function generateProgression(
  root: KeyOf['root'],
  progressionSlug: string,
  bars: number,
  voicing: 'close' | 'open' = 'close',
): ProgressionResult {
  const prog = PROGRESSIONS[progressionSlug];
  if (!prog) {
    throw new Error(
      `unknown progression "${progressionSlug}". Available: ${Object.keys(PROGRESSIONS).join(', ')}`,
    );
  }
  const tonicPc = PITCH_CLASS[root];
  const range = pitchRangeForRole('pad');
  // Anchor chords around octave 3 (MIDI 48) so voice-leading lands in the pad
  // register after clamping.
  const baseTonic = 48 + tonicPc;
  const totalBars = Math.max(1, Math.floor(bars));
  const notes: MidiNote[] = [];
  const reasoning: string[] = [
    `${prog.name} (${prog.roman}) in ${root} — ${totalBars} bar(s), ${voicing} voicing`,
  ];
  let prevVoicing: number[] | null = null;
  for (let bar = 0; bar < totalBars; bar++) {
    const idx = bar % prog.offsets.length;
    const rootMidi = baseTonic + prog.offsets[idx];
    const quality = prog.qualities[idx];
    let voiced = voiceChord(rootMidi, quality, prevVoicing, range);
    if (voicing === 'open' && voiced.length >= 3) {
      const sorted = [...voiced].sort((a, b) => a - b);
      // drop-2: lower the second-highest voice an octave.
      sorted[sorted.length - 2] = clampPitch(sorted[sorted.length - 2] - 12, range);
      voiced = sorted;
    }
    prevVoicing = voiced;
    for (const p of voiced) {
      notes.push({
        pitch: p,
        startBeat: bar * BEATS_PER_BAR,
        durationBeats: BEATS_PER_BAR,
        velocity: 80,
      });
    }
  }
  reasoning.push(`emitted ${notes.length} chord note(s)`);
  return { notes, reasoning };
}
