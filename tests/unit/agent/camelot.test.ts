import { describe, it, expect } from 'vitest';
import {
  keyToCamelot,
  keyToString,
  camelotTransition,
  type KeyOf,
} from '@/agent/camelot';

describe('keyToCamelot — canonical 24-entry table', () => {
  const cases: Array<[KeyOf, string]> = [
    // A-side minor keys
    [{ root: 'G#', mode: 'minor' }, '1A'],
    [{ root: 'D#', mode: 'minor' }, '2A'],
    [{ root: 'A#', mode: 'minor' }, '3A'],
    [{ root: 'F', mode: 'minor' }, '4A'],
    [{ root: 'C', mode: 'minor' }, '5A'],
    [{ root: 'G', mode: 'minor' }, '6A'],
    [{ root: 'D', mode: 'minor' }, '7A'],
    [{ root: 'A', mode: 'minor' }, '8A'],
    [{ root: 'E', mode: 'minor' }, '9A'],
    [{ root: 'B', mode: 'minor' }, '10A'],
    [{ root: 'F#', mode: 'minor' }, '11A'],
    [{ root: 'C#', mode: 'minor' }, '12A'],
    // B-side major keys
    [{ root: 'B', mode: 'major' }, '1B'],
    [{ root: 'F#', mode: 'major' }, '2B'],
    [{ root: 'C#', mode: 'major' }, '3B'],
    [{ root: 'G#', mode: 'major' }, '4B'],
    [{ root: 'D#', mode: 'major' }, '5B'],
    [{ root: 'A#', mode: 'major' }, '6B'],
    [{ root: 'F', mode: 'major' }, '7B'],
    [{ root: 'C', mode: 'major' }, '8B'],
    [{ root: 'G', mode: 'major' }, '9B'],
    [{ root: 'D', mode: 'major' }, '10B'],
    [{ root: 'A', mode: 'major' }, '11B'],
    [{ root: 'E', mode: 'major' }, '12B'],
  ];

  for (const [key, code] of cases) {
    it(`${key.root} ${key.mode} -> ${code}`, () => {
      expect(keyToCamelot(key)).toBe(code);
    });
  }
});

describe('keyToString', () => {
  it('formats sharp-major as "G# major"', () => {
    expect(keyToString({ root: 'G#', mode: 'major' })).toBe('G# major');
  });
  it('formats natural-minor as "A minor"', () => {
    expect(keyToString({ root: 'A', mode: 'minor' })).toBe('A minor');
  });
  it('formats C major', () => {
    expect(keyToString({ root: 'C', mode: 'major' })).toBe('C major');
  });
});

describe('camelotTransition — labels and scores', () => {
  it('same key: C major -> C major', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'C', mode: 'major' },
      ),
    ).toEqual({ label: 'same', score: 1.0 });
  });

  it('same key: A minor -> A minor', () => {
    expect(
      camelotTransition(
        { root: 'A', mode: 'minor' },
        { root: 'A', mode: 'minor' },
      ),
    ).toEqual({ label: 'same', score: 1.0 });
  });

  it('fifth-up: C major -> G major (8B -> 9B)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'G', mode: 'major' },
      ),
    ).toEqual({ label: 'fifth-up', score: 0.85 });
  });

  it('fifth-up wraps mod 12: E major -> B major (12B -> 1B)', () => {
    expect(
      camelotTransition(
        { root: 'E', mode: 'major' },
        { root: 'B', mode: 'major' },
      ),
    ).toEqual({ label: 'fifth-up', score: 0.85 });
  });

  it('fifth-down: A minor -> D minor (8A -> 7A)', () => {
    expect(
      camelotTransition(
        { root: 'A', mode: 'minor' },
        { root: 'D', mode: 'minor' },
      ),
    ).toEqual({ label: 'fifth-down', score: 0.85 });
  });

  it('fifth-down wraps mod 12: B major -> E major (1B -> 12B)', () => {
    expect(
      camelotTransition(
        { root: 'B', mode: 'major' },
        { root: 'E', mode: 'major' },
      ),
    ).toEqual({ label: 'fifth-down', score: 0.85 });
  });

  it('relative: C major <-> A minor (8B <-> 8A)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'A', mode: 'minor' },
      ),
    ).toEqual({ label: 'relative', score: 0.8 });
    expect(
      camelotTransition(
        { root: 'A', mode: 'minor' },
        { root: 'C', mode: 'major' },
      ),
    ).toEqual({ label: 'relative', score: 0.8 });
  });

  it('parallel: C major <-> C minor (8B <-> 5A)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'C', mode: 'minor' },
      ),
    ).toEqual({ label: 'parallel', score: 0.5 });
  });

  it('parallel: G major <-> G minor (9B <-> 6A)', () => {
    expect(
      camelotTransition(
        { root: 'G', mode: 'major' },
        { root: 'G', mode: 'minor' },
      ),
    ).toEqual({ label: 'parallel', score: 0.5 });
  });

  // Parallel is a symmetric musical relationship (shared tonic). The minor->major
  // direction must score identically to major->minor.
  it('parallel is symmetric: C minor -> C major (5A -> 8B)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'minor' },
        { root: 'C', mode: 'major' },
      ),
    ).toEqual({ label: 'parallel', score: 0.5 });
  });

  it('parallel is symmetric: A minor -> A major (8A -> 11B)', () => {
    expect(
      camelotTransition(
        { root: 'A', mode: 'minor' },
        { root: 'A', mode: 'major' },
      ),
    ).toEqual({ label: 'parallel', score: 0.5 });
  });

  // Regression: a minor source must NOT mislabel a tritone-away major as parallel.
  it('incompatible: C minor -> F# major (5A -> 2B, tritone)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'minor' },
        { root: 'F#', mode: 'major' },
      ),
    ).toEqual({ label: 'incompatible', score: 0 });
  });

  it('energy-boost: C major -> E minor (8B -> 9A)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'E', mode: 'minor' },
      ),
    ).toEqual({ label: 'energy-boost', score: 0.3 });
  });

  it('energy-boost wraps: E major -> G# minor (12B -> 1A)', () => {
    expect(
      camelotTransition(
        { root: 'E', mode: 'major' },
        { root: 'G#', mode: 'minor' },
      ),
    ).toEqual({ label: 'energy-boost', score: 0.3 });
  });

  it('incompatible: C major -> F# minor (8B -> 11A)', () => {
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'F#', mode: 'minor' },
      ),
    ).toEqual({ label: 'incompatible', score: 0 });
  });

  it('incompatible: C major -> D major (whole step, not defined)', () => {
    // 8B -> 10B: dN=2 same letter, not in our defined rules
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'D', mode: 'major' },
      ),
    ).toEqual({ label: 'incompatible', score: 0 });
  });

  it('incompatible: C major -> F# major (tritone, halfway around)', () => {
    // 8B -> 2B: dN=6 same letter
    expect(
      camelotTransition(
        { root: 'C', mode: 'major' },
        { root: 'F#', mode: 'major' },
      ),
    ).toEqual({ label: 'incompatible', score: 0 });
  });
});
