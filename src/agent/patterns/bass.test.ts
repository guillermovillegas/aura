import { describe, it, expect } from 'vitest';
import { offBeat8ths, walking, subPulse } from './bass';
import type { Note } from './types';

const inRange = (n: Note): boolean =>
  n.pitch >= 0 &&
  n.pitch <= 127 &&
  n.velocity >= 1 &&
  n.velocity <= 127 &&
  n.startBeat >= 0 &&
  n.durationBeats > 0;

const MINOR = [0, 2, 3, 5, 7, 8, 10];

describe('offBeat8ths', () => {
  it('places root on every "+"', () => {
    const notes = offBeat8ths(40, 2);
    expect(notes).toHaveLength(8);
    notes.forEach((n, i) => {
      expect(n.pitch).toBe(40);
      expect(n.startBeat % 1).toBeCloseTo(0.5, 5);
      expect(n.startBeat).toBeCloseTo(Math.floor(i) + 0.5, 5);
    });
    expect(notes.every(inRange)).toBe(true);
  });
});

describe('walking', () => {
  it('emits one note per beat', () => {
    const notes = walking(36, MINOR, 2);
    expect(notes).toHaveLength(8);
    notes.forEach((n, i) => expect(n.startBeat).toBe(i));
    expect(notes.every(inRange)).toBe(true);
  });

  it('every pitch is rootMidi + a scale interval', () => {
    const notes = walking(50, MINOR, 1);
    notes.forEach((n) => {
      const interval = n.pitch - 50;
      expect(MINOR).toContain(interval);
    });
  });

  it('throws on empty scale', () => {
    expect(() => walking(60, [], 1)).toThrow();
  });
});

describe('subPulse', () => {
  it('emits one held note per bar', () => {
    const notes = subPulse(28, 4);
    expect(notes).toHaveLength(4);
    notes.forEach((n, i) => {
      expect(n.pitch).toBe(28);
      expect(n.startBeat).toBe(i * 4);
      expect(n.durationBeats).toBe(4);
    });
    expect(notes.every(inRange)).toBe(true);
  });
});
