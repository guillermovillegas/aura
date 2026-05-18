import type { Note } from './types';

const KICK = 36;
const SNARE = 38;
const CLOSED_HAT = 42;
const OPEN_HAT = 46;

const BEATS_PER_BAR = 4;

/**
 * Four-on-the-floor kick: one kick per beat, MIDI 36, velocity 100.
 */
export function fourOnFloor(bars: number): Note[] {
  const notes: Note[] = [];
  for (let bar = 0; bar < bars; bar++) {
    for (let beat = 0; beat < BEATS_PER_BAR; beat++) {
      notes.push({
        pitch: KICK,
        startBeat: bar * BEATS_PER_BAR + beat,
        durationBeats: 0.25,
        velocity: 100,
      });
    }
  }
  return notes;
}

/**
 * House hi-hat pattern: closed hats on off-8ths (the "+" between beats),
 * occasional open hat on the last 16th of every other bar.
 */
export function houseHatPattern(bars: number): Note[] {
  const notes: Note[] = [];
  for (let bar = 0; bar < bars; bar++) {
    for (let beat = 0; beat < BEATS_PER_BAR; beat++) {
      notes.push({
        pitch: CLOSED_HAT,
        startBeat: bar * BEATS_PER_BAR + beat + 0.5,
        durationBeats: 0.125,
        velocity: 80,
      });
    }
    if (bar % 2 === 1) {
      // open hat on last 16th of the bar
      notes.push({
        pitch: OPEN_HAT,
        startBeat: bar * BEATS_PER_BAR + BEATS_PER_BAR - 0.25,
        durationBeats: 0.25,
        velocity: 90,
      });
    }
  }
  return notes;
}

/**
 * Classic Amen-style breakbeat. Per bar:
 *   K . . . S . . K K . . . S . . .
 *   plus closed-hat 8ths
 */
export function breakbeat(bars: number): Note[] {
  const notes: Note[] = [];
  // 16th positions (in beats) for kicks and snares per bar
  const kicks = [0, 1.75, 2];
  const snares = [1, 3];
  for (let bar = 0; bar < bars; bar++) {
    const base = bar * BEATS_PER_BAR;
    for (const k of kicks) {
      notes.push({ pitch: KICK, startBeat: base + k, durationBeats: 0.25, velocity: 105 });
    }
    for (const s of snares) {
      notes.push({ pitch: SNARE, startBeat: base + s, durationBeats: 0.25, velocity: 110 });
    }
    // 8th-note hats
    for (let i = 0; i < BEATS_PER_BAR * 2; i++) {
      notes.push({
        pitch: CLOSED_HAT,
        startBeat: base + i * 0.5,
        durationBeats: 0.125,
        velocity: i % 2 === 0 ? 75 : 60,
      });
    }
  }
  return notes;
}

/**
 * Trap hat roll: mixed 8th/16th/32nd subdivisions for a rolling feel.
 * Pattern per beat: 8th, 8th, 16th-16th, 32nd-32nd-32nd-32nd
 */
export function trapHats(bars: number): Note[] {
  const notes: Note[] = [];
  // Subdivisions within a single beat (in beats):
  const subOffsets: { offset: number; dur: number; vel: number }[] = [
    { offset: 0, dur: 0.5, vel: 95 },
    { offset: 0.5, dur: 0.25, vel: 80 },
    { offset: 0.75, dur: 0.125, vel: 70 },
    { offset: 0.875, dur: 0.125, vel: 70 },
  ];
  // Every other beat replace last 16th with a 32nd-note roll
  const rollOffsets: { offset: number; dur: number; vel: number }[] = [
    { offset: 0, dur: 0.5, vel: 95 },
    { offset: 0.5, dur: 0.25, vel: 80 },
    { offset: 0.75, dur: 0.0625, vel: 70 },
    { offset: 0.8125, dur: 0.0625, vel: 72 },
    { offset: 0.875, dur: 0.0625, vel: 74 },
    { offset: 0.9375, dur: 0.0625, vel: 78 },
  ];
  for (let bar = 0; bar < bars; bar++) {
    for (let beat = 0; beat < BEATS_PER_BAR; beat++) {
      const useRoll = beat === 3;
      const subs = useRoll ? rollOffsets : subOffsets;
      const base = bar * BEATS_PER_BAR + beat;
      for (const s of subs) {
        notes.push({
          pitch: CLOSED_HAT,
          startBeat: base + s.offset,
          durationBeats: s.dur,
          velocity: s.vel,
        });
      }
    }
  }
  return notes;
}
