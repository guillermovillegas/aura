import type { RawNote } from './quantize';

const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];

function midiToName(m: number): string {
  const oct = Math.floor(m / 12) - 1;
  const pc = NAMES[m % 12];
  return `${pc}${oct}`;
}

export function notesToPattern(
  notes: RawNote[],
  bpm: number,
  division: number,
  steps: number,
  beatboxHits?: ('kick' | 'snare' | 'hat')[],
): string {
  const beatSec = 60 / bpm;
  const stepSec = beatSec / (division / 4);
  const slots: string[] = Array(steps).fill('~');

  if (beatboxHits) {
    for (let i = 0; i < Math.min(beatboxHits.length, steps); i++) {
      slots[i] =
        beatboxHits[i] === 'kick' ? 'bd' : beatboxHits[i] === 'snare' ? 'sd' : 'hh';
    }
    return slots.join(' ');
  }

  for (const n of notes) {
    const idx = Math.round(n.start / stepSec);
    if (idx >= 0 && idx < steps) slots[idx] = midiToName(n.pitch_midi);
  }
  return slots.join(' ');
}
