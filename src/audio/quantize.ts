export type RawNote = { pitch_midi: number; start: number; length: number; velocity: number };

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
const ROOT_INDEX: Record<string, number> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

export function quantizeNotes(
  notes: RawNote[],
  bpm: number,
  division: number,
  strength: number,
): RawNote[] {
  const beatSec = 60 / bpm;
  const stepSec = beatSec / (division / 4);
  return notes.map((n) => {
    const idx = Math.round(n.start / stepSec);
    const snapped = idx * stepSec;
    const blended = n.start + (snapped - n.start) * strength;
    return { ...n, start: blended };
  });
}

export function keySnapNotes(
  notes: RawNote[],
  root: string,
  mode: 'major' | 'minor',
  strength: number,
): RawNote[] {
  const r = ROOT_INDEX[root] ?? 0;
  const scale = (mode === 'major' ? MAJOR_SCALE : MINOR_SCALE).map((s) => (s + r) % 12);
  return notes.map((n) => {
    const oct = Math.floor(n.pitch_midi / 12);
    const pc = n.pitch_midi % 12;
    if (scale.includes(pc)) return n;
    let best = pc;
    let bestD = 99;
    for (const s of scale) {
      const d = Math.min((pc - s + 12) % 12, (s - pc + 12) % 12);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    const snapped_pc = (pc + (best - pc) * strength) | 0;
    return { ...n, pitch_midi: oct * 12 + ((snapped_pc + 12) % 12) };
  });
}
