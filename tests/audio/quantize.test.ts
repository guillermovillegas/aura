import { describe, it, expect } from 'vitest';
import { quantizeNotes, keySnapNotes } from '@/audio/quantize';

describe('quantize/keysnap', () => {
  it('snaps onset times to 1/16 grid at strength 1', () => {
    const notes = [{ pitch_midi: 60, start: 0.05, length: 0.5, velocity: 0.8 }];
    const q = quantizeNotes(notes, 120, 16, 1);
    expect(q[0].start).toBeCloseTo(0);
  });
  it('half-snaps at strength 0.5', () => {
    const notes = [{ pitch_midi: 60, start: 0.05, length: 0.5, velocity: 0.8 }];
    const q = quantizeNotes(notes, 120, 16, 0.5);
    expect(q[0].start).toBeGreaterThan(0);
    expect(q[0].start).toBeLessThan(0.05);
  });
  it('key-snaps to C minor at strength 1', () => {
    const notes = [{ pitch_midi: 61 /* C# */, start: 0, length: 0.5, velocity: 1 }];
    const q = keySnapNotes(notes, 'C', 'minor', 1);
    expect([60, 62].includes(q[0].pitch_midi)).toBe(true);
  });
});
