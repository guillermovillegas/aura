import { describe, it, expect } from 'vitest';
import { notesToPattern } from '@/audio/notes-to-pattern';

describe('notesToPattern', () => {
  it('builds a 4-step pattern from 4 quarter-note notes at 120bpm', () => {
    const notes = [
      { pitch_midi: 60, start: 0, length: 0.5, velocity: 1 },
      { pitch_midi: 62, start: 0.5, length: 0.5, velocity: 1 },
      { pitch_midi: 64, start: 1.0, length: 0.5, velocity: 1 },
      { pitch_midi: 65, start: 1.5, length: 0.5, velocity: 1 },
    ];
    // 120 BPM, 1/16 grid → step = 0.125s; notes at 0, 0.5, 1.0, 1.5 land at
    // indices 0, 4, 8, 12 — needs at least 16 steps to fit all four.
    const p = notesToPattern(notes, 120, 16, 16);
    expect(p).toContain('c4');
    expect(p).toContain('d4');
    expect(p).toContain('e4');
    expect(p).toContain('f4');
  });
  it('emits beatbox triggers', () => {
    const p = notesToPattern([], 120, 16, 4, ['kick', 'hat', 'snare', 'hat']);
    expect(p).toContain('bd');
    expect(p).toContain('sd');
  });
});
