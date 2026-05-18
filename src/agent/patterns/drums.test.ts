import { describe, it, expect } from 'vitest';
import { fourOnFloor, houseHatPattern, breakbeat, trapHats } from './drums';
import type { Note } from './types';

const inRange = (n: Note): boolean =>
  n.pitch >= 0 &&
  n.pitch <= 127 &&
  n.velocity >= 1 &&
  n.velocity <= 127 &&
  n.startBeat >= 0 &&
  n.durationBeats > 0;

describe('fourOnFloor', () => {
  it('emits exactly bars*4 kicks on every beat', () => {
    const notes = fourOnFloor(4);
    expect(notes).toHaveLength(16);
    notes.forEach((n, i) => {
      expect(n.pitch).toBe(36);
      expect(n.startBeat).toBe(i);
      expect(n.velocity).toBe(100);
    });
  });

  it('respects bar count', () => {
    expect(fourOnFloor(1)).toHaveLength(4);
    expect(fourOnFloor(8)).toHaveLength(32);
  });

  it('produces in-range notes', () => {
    expect(fourOnFloor(2).every(inRange)).toBe(true);
  });
});

describe('houseHatPattern', () => {
  it('places closed hats on off-8ths and respects ranges', () => {
    const notes = houseHatPattern(2);
    const closed = notes.filter((n) => n.pitch === 42);
    expect(closed).toHaveLength(8); // 4 per bar
    closed.forEach((n) => {
      expect(n.startBeat % 1).toBeCloseTo(0.5, 5);
    });
    expect(notes.every(inRange)).toBe(true);
  });

  it('adds open hats only on odd-indexed bars', () => {
    const notes = houseHatPattern(4);
    const open = notes.filter((n) => n.pitch === 46);
    expect(open).toHaveLength(2);
  });
});

describe('breakbeat', () => {
  it('contains kicks, snares, and hats per bar', () => {
    const notes = breakbeat(2);
    const kicks = notes.filter((n) => n.pitch === 36);
    const snares = notes.filter((n) => n.pitch === 38);
    const hats = notes.filter((n) => n.pitch === 42);
    expect(kicks).toHaveLength(6); // 3 per bar
    expect(snares).toHaveLength(4); // 2 per bar
    expect(hats).toHaveLength(16); // 8 per bar
    expect(notes.every(inRange)).toBe(true);
  });

  it('keeps startBeats inside the requested bar span', () => {
    const bars = 3;
    const notes = breakbeat(bars);
    notes.forEach((n) => expect(n.startBeat).toBeLessThan(bars * 4));
  });
});

describe('trapHats', () => {
  it('emits hats only and stays in range', () => {
    const notes = trapHats(2);
    expect(notes.length).toBeGreaterThan(0);
    notes.forEach((n) => expect(n.pitch).toBe(42));
    expect(notes.every(inRange)).toBe(true);
  });

  it('scales with bar count', () => {
    const a = trapHats(1).length;
    const b = trapHats(2).length;
    expect(b).toBe(a * 2);
  });
});
