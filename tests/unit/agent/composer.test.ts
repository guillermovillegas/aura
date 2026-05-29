import { describe, it, expect } from 'vitest';
import {
  gapFill,
  callAndResponseSplit,
  harmonizeChordRoots,
  voiceLeading,
  rhythmicComplement,
  pitchRangeForRole,
  tensionRelease,
  composeWithContext,
  composeFullArrangement,
  generateProgression,
  progressionSlugs,
  CHORD_INTERVALS,
  PROGRESSIONS,
  type ComposerContext,
} from '@/agent/composer';
import type { KeyOf } from '@/agent/camelot';
import type { MidiNote } from '@/ableton/tools';

const A_MINOR: KeyOf = { root: 'A', mode: 'minor' };
const C_MAJOR: KeyOf = { root: 'C', mode: 'major' };

function emptyCtx(extra: Partial<ComposerContext> = {}): ComposerContext {
  return {
    bpm: 120,
    key: A_MINOR,
    section: 'drop',
    existingTracks: [],
    ...extra,
  };
}

function kickEveryBeat(bars: number): MidiNote[] {
  const notes: MidiNote[] = [];
  for (let b = 0; b < bars * 4; b++) {
    notes.push({ pitch: 36, startBeat: b, durationBeats: 0.25, velocity: 100 });
  }
  return notes;
}

describe('gapFill', () => {
  it('returns empty 8th slots when kick is on every beat', () => {
    const attacks = [0, 1, 2, 3];
    const empty = gapFill(attacks, 4, 0.5);
    expect(empty).toEqual([0.5, 1.5, 2.5, 3.5]);
  });

  it('returns the whole grid when there are no attacks', () => {
    const empty = gapFill([], 1, 0.25);
    expect(empty).toEqual([0, 0.25, 0.5, 0.75]);
  });

  it('honours snapped attack positions (16th alignment)', () => {
    // Attack at 0.49 ≈ 0.5 on a 16th grid -> the 0.5 slot is occupied.
    const empty = gapFill([0.49], 1, 0.25);
    expect(empty).toContain(0);
    expect(empty).not.toContain(0.5);
  });

  it('throws on non-positive gridDivision', () => {
    expect(() => gapFill([], 1, 0)).toThrow();
  });
});

describe('callAndResponseSplit', () => {
  it('4-bar split: call=bars 1-2 (beats 0..7), response=bars 3-4 (beats 8..15)', () => {
    const { callBeats, responseBeats } = callAndResponseSplit(4);
    expect(callBeats).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(responseBeats).toEqual([8, 9, 10, 11, 12, 13, 14, 15]);
  });

  it('2-bar split: call=bar 1, response=bar 2', () => {
    const { callBeats, responseBeats } = callAndResponseSplit(2);
    expect(callBeats).toEqual([0, 1, 2, 3]);
    expect(responseBeats).toEqual([4, 5, 6, 7]);
  });
});

describe('harmonizeChordRoots', () => {
  it('A minor i-vi-iv-v: roots are in [A, F, D, E] pitch classes near octave 2', () => {
    const roots = harmonizeChordRoots(A_MINOR, 4, 'i-vi-iv-v');
    // tonic A in octave 2 = MIDI 33; expect roots one each: A, F, D, E pc.
    const expectedPcs = [9, 5, 2, 4]; // A, F, D, E
    expect(roots.map((r) => r.rootMidi % 12)).toEqual(expectedPcs);
    // i bar is the tonic itself.
    expect(roots[0].rootMidi).toBe(33);
    // Each non-tonic root sits within an octave of the tonic — minimum motion.
    for (const r of roots) {
      expect(Math.abs(r.rootMidi - 33)).toBeLessThanOrEqual(12);
    }
  });

  it('static scheme stays on tonic', () => {
    const roots = harmonizeChordRoots(C_MAJOR, 4, 'static');
    const tonic = roots[0].rootMidi;
    for (const r of roots) expect(r.rootMidi).toBe(tonic);
  });

  it('C major i-iv-v-i: pitch classes are [C, F, G, C]', () => {
    const roots = harmonizeChordRoots(C_MAJOR, 4, 'i-iv-v-i');
    expect(roots.map((r) => r.rootMidi % 12)).toEqual([0, 5, 7, 0]);
    expect(roots[0].rootMidi).toBe(24);
    expect(roots[3].rootMidi).toBe(24);
  });
});

describe('voiceLeading', () => {
  it('C major triad -> A minor: each voice moves to nearest A-minor chord tone', () => {
    // C maj voicing in middle register: C4=60, E4=64, G4=67
    const prev = [60, 64, 67];
    // currentRoot = A3 (57), key minor
    const next = voiceLeading(prev, 57, { root: 'A', mode: 'minor' });
    // A minor candidates near these voices: A (57/69), C (60/72), E (64/76)
    // Nearest to 60 -> 60 (C), to 64 -> 64 (E), to 67 -> 69 (A) — minimum motion.
    expect(next).toEqual([60, 64, 69]);
  });

  it('preserves chord-tone correctness — every output is in the new chord', () => {
    const prev = [60, 64, 67];
    const next = voiceLeading(prev, 57, { root: 'A', mode: 'minor' });
    const aMinorPcs = new Set([57 % 12, (57 + 3) % 12, (57 + 7) % 12]); // A, C, E
    for (const n of next) {
      expect(aMinorPcs.has(n % 12)).toBe(true);
    }
  });
});

describe('rhythmicComplement', () => {
  it('kick on 1/2/3/4 → returns offbeat 8ths at full density', () => {
    const attacks = [0, 1, 2, 3];
    const out = rhythmicComplement(attacks, 4, 0.7);
    // Should include the off-8ths and no on-beats.
    for (const t of [0.5, 1.5, 2.5, 3.5]) expect(out).toContain(t);
    for (const t of [0, 1, 2, 3]) expect(out).not.toContain(t);
  });

  it('returns an ascending-sorted list', () => {
    const out = rhythmicComplement([0, 2], 4, 1);
    const sorted = [...out].sort((a, b) => a - b);
    expect(out).toEqual(sorted);
  });
});

describe('pitchRangeForRole', () => {
  it('bass range covers MIDI 33-48', () => {
    expect(pitchRangeForRole('bass')).toEqual({ low: 33, high: 48 });
  });
  it('lead sits in the mid register', () => {
    const r = pitchRangeForRole('lead');
    expect(r.low).toBeGreaterThanOrEqual(48);
    expect(r.high).toBeLessThanOrEqual(96);
  });
});

describe('tensionRelease', () => {
  it('drop returns 1.0', () => {
    expect(tensionRelease('drop', 0.5)).toBe(1.0);
  });
  it('intro is low', () => {
    expect(tensionRelease('intro', 0.5)).toBeLessThan(0.7);
  });
  it('build rises with complexity', () => {
    const lo = tensionRelease('build', 0);
    const hi = tensionRelease('build', 1);
    expect(hi).toBeGreaterThan(lo);
  });
});

describe('composeWithContext — single track', () => {
  it('bass avoids same-16th attacks as kick', () => {
    const existing = {
      trackIndex: 0,
      role: 'kick' as const,
      notes: kickEveryBeat(4),
      lengthBeats: 16,
    };
    const ctx = emptyCtx({ existingTracks: [existing] });
    const out = composeWithContext('bass', ctx, { bars: 4, complexity: 0.3 });
    const kickSet = new Set(existing.notes.map((n) => Math.round(n.startBeat * 4)));
    for (const n of out.notes) {
      expect(kickSet.has(Math.round(n.startBeat * 4))).toBe(false);
    }
    // Sanity: bass actually emitted notes.
    expect(out.notes.length).toBeGreaterThan(0);
    expect(out.role).toBe('bass');
    expect(out.reasoning.length).toBeGreaterThan(0);
  });

  it('hat fills the gaps left by kick+snare', () => {
    const kick: MidiNote[] = [0, 1, 2, 3].map((b) => ({
      pitch: 36, startBeat: b, durationBeats: 0.25, velocity: 100,
    }));
    const snare: MidiNote[] = [1, 3].map((b) => ({
      pitch: 38, startBeat: b, durationBeats: 0.25, velocity: 110,
    }));
    const ctx = emptyCtx({
      existingTracks: [
        { trackIndex: 0, role: 'kick', notes: kick, lengthBeats: 4 },
        { trackIndex: 1, role: 'snare', notes: snare, lengthBeats: 4 },
      ],
    });
    const out = composeWithContext('hat', ctx, { bars: 1, complexity: 0.5 });
    // All hat attacks should be on offbeats (none on integer beats already
    // taken by kick).
    for (const n of out.notes) {
      expect(Number.isInteger(n.startBeat)).toBe(false);
    }
    expect(out.notes.length).toBeGreaterThan(0);
  });

  it('every bass pitch sits inside the bass register (33-48)', () => {
    const out = composeWithContext('bass', emptyCtx(), { bars: 4, complexity: 0.3 });
    const { low, high } = pitchRangeForRole('bass');
    for (const n of out.notes) {
      expect(n.pitch).toBeGreaterThanOrEqual(low);
      expect(n.pitch).toBeLessThanOrEqual(high);
    }
  });
});

describe('composeFullArrangement — negotiated multi-track', () => {
  it('returns one ComposerOutput per requested track, in input order', () => {
    const roles = [
      { role: 'kick' as const, trackIndex: 0 },
      { role: 'snare' as const, trackIndex: 1 },
      { role: 'bass' as const, trackIndex: 2 },
      { role: 'lead' as const, trackIndex: 3 },
    ];
    const outs = composeFullArrangement(roles, emptyCtx(), { bars: 4, complexity: 0.5 });
    expect(outs).toHaveLength(4);
    expect(outs.map((o) => o.trackIndex)).toEqual([0, 1, 2, 3]);
    expect(outs.map((o) => o.role)).toEqual(['kick', 'snare', 'bass', 'lead']);
  });

  it('bass avoids kick collisions when both composed in one pass', () => {
    const roles = [
      { role: 'kick' as const, trackIndex: 0 },
      { role: 'bass' as const, trackIndex: 1 },
    ];
    const outs = composeFullArrangement(roles, emptyCtx(), { bars: 4, complexity: 0.3 });
    const kick = outs.find((o) => o.role === 'kick')!;
    const bass = outs.find((o) => o.role === 'bass')!;
    const kickSet = new Set(kick.notes.map((n) => Math.round(n.startBeat * 4)));
    for (const n of bass.notes) {
      expect(kickSet.has(Math.round(n.startBeat * 4))).toBe(false);
    }
  });

  it('lead occupies the response half of the bar range', () => {
    const roles = [
      { role: 'bass' as const, trackIndex: 0 },
      { role: 'lead' as const, trackIndex: 1 },
    ];
    const outs = composeFullArrangement(roles, emptyCtx(), { bars: 4, complexity: 0.5 });
    const lead = outs.find((o) => o.role === 'lead')!;
    // Most lead notes should sit in the response half (beat >= 8 for 4 bars).
    const inResponse = lead.notes.filter((n) => n.startBeat >= 8).length;
    const inCall = lead.notes.filter((n) => n.startBeat < 8).length;
    expect(inResponse).toBeGreaterThan(inCall);
  });

  it('reasoning is populated for every track', () => {
    const roles = [
      { role: 'kick' as const, trackIndex: 0 },
      { role: 'snare' as const, trackIndex: 1 },
      { role: 'hat' as const, trackIndex: 2 },
      { role: 'bass' as const, trackIndex: 3 },
    ];
    const outs = composeFullArrangement(roles, emptyCtx(), { bars: 4, complexity: 0.5 });
    for (const o of outs) {
      expect(o.reasoning.length).toBeGreaterThan(0);
    }
  });
});

describe('generateProgression — voice-led chord progressions', () => {
  it('every progression spec has matching offsets and qualities lengths', () => {
    for (const [slug, spec] of Object.entries(PROGRESSIONS)) {
      expect(spec.offsets.length, `${slug} offsets/qualities mismatch`).toBe(
        spec.qualities.length,
      );
      expect(spec.offsets.length).toBeGreaterThan(0);
      // Each quality must be a known chord shape.
      for (const q of spec.qualities) {
        expect(CHORD_INTERVALS[q], `${slug} unknown quality ${q}`).toBeDefined();
      }
    }
  });

  it('progressionSlugs lists every progression with a roman sketch', () => {
    const slugs = progressionSlugs();
    expect(slugs.length).toBe(Object.keys(PROGRESSIONS).length);
    for (const s of slugs) {
      expect(s.roman.length).toBeGreaterThan(0);
    }
  });

  it('emits one chord per bar, cycling the progression', () => {
    // lofi has 4 chords; 8 bars -> 8 chords, each a min7/dom7/maj7 (4 tones)
    // or min7 (4 tones). Group notes by startBeat = one chord per bar.
    const { notes } = generateProgression('F', 'lofi', 8, 'close');
    const byBar = new Map<number, number>();
    for (const n of notes) byBar.set(n.startBeat, (byBar.get(n.startBeat) ?? 0) + 1);
    expect([...byBar.keys()].sort((a, b) => a - b)).toEqual([0, 4, 8, 12, 16, 20, 24, 28]);
    // every chord sustained for a full 4-beat bar
    for (const n of notes) expect(n.durationBeats).toBe(4);
  });

  it('first chord of pop-axis in C is a C major triad (pitch classes 0,4,7)', () => {
    const { notes } = generateProgression('C', 'pop-axis', 1, 'close');
    const pcs = notes.map((n) => ((n.pitch % 12) + 12) % 12).sort((a, b) => a - b);
    expect(pcs).toEqual([0, 4, 7]); // C E G
  });

  it('lofi chords carry 7ths (4-note voicings)', () => {
    const { notes } = generateProgression('A', 'lofi', 4, 'close');
    const firstBar = notes.filter((n) => n.startBeat === 0);
    expect(firstBar.length).toBe(4); // ii7 is a 4-note chord
  });

  it('clamps all chord pitches into the pad register', () => {
    const { low, high } = pitchRangeForRole('pad');
    for (const slug of Object.keys(PROGRESSIONS)) {
      const { notes } = generateProgression('G', slug, 4, 'open');
      for (const n of notes) {
        expect(n.pitch, `${slug} pitch ${n.pitch} out of range`).toBeGreaterThanOrEqual(low);
        expect(n.pitch).toBeLessThanOrEqual(high);
      }
    }
  });

  it('throws on an unknown progression slug', () => {
    expect(() => generateProgression('C', 'not-a-real-progression', 4)).toThrow(/unknown progression/);
  });
});

describe('groove & harmony refinements', () => {
  function drumCtx(): ComposerContext {
    const kick: MidiNote[] = [0, 1, 2, 3].map((b) => ({
      pitch: 36, startBeat: b, durationBeats: 0.25, velocity: 100,
    }));
    const snare: MidiNote[] = [1, 3].map((b) => ({
      pitch: 38, startBeat: b, durationBeats: 0.25, velocity: 110,
    }));
    return emptyCtx({
      existingTracks: [
        { trackIndex: 0, role: 'kick', notes: kick, lengthBeats: 4 },
        { trackIndex: 1, role: 'snare', notes: snare, lengthBeats: 4 },
      ],
    });
  }

  it('swing delays off-grid hats; straight leaves them on the grid', () => {
    const straight = composeWithContext('hat', drumCtx(), { bars: 1, complexity: 0.5 });
    for (const n of straight.notes) {
      expect(Math.abs((n.startBeat * 2) % 1) < 1e-6).toBe(true); // on the 8th grid
    }
    const swung = composeWithContext('hat', drumCtx(), { bars: 1, complexity: 0.5, swing: 0.6 });
    const delayed = swung.notes.filter((n) => Math.abs((n.startBeat * 2) % 1) > 1e-6);
    expect(delayed.length).toBeGreaterThan(0); // swing pushed offbeats off the grid
  });

  it('hat velocities are not all identical (metric accents + jitter)', () => {
    const hat = composeWithContext('hat', drumCtx(), { bars: 2, complexity: 0.5 });
    const vels = new Set(hat.notes.map((n) => n.velocity));
    expect(vels.size).toBeGreaterThan(1);
  });

  it('chord-aware lead stays diatonic in A minor (every note in the scale)', () => {
    // A natural minor pitch classes: A B C D E F G = 9 11 0 2 4 5 7
    const A_MINOR_PCS = new Set([9, 11, 0, 2, 4, 5, 7]);
    const out = composeWithContext('lead', emptyCtx({ key: A_MINOR }), { bars: 4, complexity: 0.5 });
    expect(out.notes.length).toBeGreaterThan(0);
    for (const n of out.notes) {
      expect(A_MINOR_PCS.has(((n.pitch % 12) + 12) % 12), `pitch ${n.pitch} not diatonic`).toBe(true);
    }
  });
});
