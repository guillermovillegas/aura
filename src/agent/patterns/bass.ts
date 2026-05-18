import type { Note } from './types';

const BEATS_PER_BAR = 4;

/**
 * Root on every "+" of the beat (off-beat 8ths). 8th-note duration.
 */
export function offBeat8ths(rootMidi: number, bars: number): Note[] {
  const notes: Note[] = [];
  for (let bar = 0; bar < bars; bar++) {
    for (let beat = 0; beat < BEATS_PER_BAR; beat++) {
      notes.push({
        pitch: rootMidi,
        startBeat: bar * BEATS_PER_BAR + beat + 0.5,
        durationBeats: 0.5,
        velocity: 95,
      });
    }
  }
  return notes;
}

/**
 * Walking bassline using scale tones: root, 3rd, 5th, 6th (up), then down.
 * scaleSemitones supplies the intervals from rootMidi. We pick indices that
 * exist in the array; for a typical minor/major scale of length >= 6 the
 * pattern is [0,2,4,5,7,5,4,2] per two beats (so 8 quarter notes ~ 2 bars).
 *
 * One quarter-note per beat for a "walking" feel.
 */
export function walking(rootMidi: number, scaleSemitones: number[], bars: number): Note[] {
  if (scaleSemitones.length === 0) {
    throw new Error('walking: scaleSemitones must not be empty');
  }
  const pickIdx = (i: number): number => {
    const len = scaleSemitones.length;
    return ((i % len) + len) % len;
  };
  // Step pattern across 8 quarter notes
  const stepPattern = [0, 2, 4, 5, 7 % scaleSemitones.length, 5, 4, 2];
  const notes: Note[] = [];
  const totalBeats = bars * BEATS_PER_BAR;
  for (let beat = 0; beat < totalBeats; beat++) {
    const step = stepPattern[beat % stepPattern.length];
    const semis = scaleSemitones[pickIdx(step)];
    notes.push({
      pitch: rootMidi + semis,
      startBeat: beat,
      durationBeats: 1,
      velocity: 85,
    });
  }
  return notes;
}

/**
 * Single sustained sub note held for the entire bar.
 */
export function subPulse(rootMidi: number, bars: number): Note[] {
  const notes: Note[] = [];
  for (let bar = 0; bar < bars; bar++) {
    notes.push({
      pitch: rootMidi,
      startBeat: bar * BEATS_PER_BAR,
      durationBeats: BEATS_PER_BAR,
      velocity: 100,
    });
  }
  return notes;
}
