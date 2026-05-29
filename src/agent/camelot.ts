// Camelot wheel — harmonic mixing math.
//
// Score values:
//   same         1.0   exact match
//   fifth-up     0.85  +1 around the wheel, same letter (adjacent fifth)
//   fifth-down   0.85  -1 around the wheel, same letter
//   relative     0.8   A <-> B at same number (relative major/minor; shared notes)
//   parallel     0.5   same root, different mode (e.g. C maj <-> C min);
//                       Camelot: (N-3) mod 12 with letter flip
//   energy-boost 0.3   +1 number AND letter flip (audible modulation; advanced)
//   incompatible 0     anything else
//
// Score values are heuristic — chosen to monotonically reflect DJ-mixing
// difficulty rather than absolute consonance. Tunable in Task 4.

export type KeyOf = {
  root: 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';
  mode: 'major' | 'minor';
};

export type CamelotCode = `${number}${'A' | 'B'}`;

export type TransitionLabel =
  | 'same'
  | 'fifth-up'
  | 'fifth-down'
  | 'relative'
  | 'parallel'
  | 'energy-boost'
  | 'incompatible';

const KEY_TO_CAMELOT: Record<string, CamelotCode> = {
  // A-side: minor keys
  'G#-minor': '1A',
  'D#-minor': '2A',
  'A#-minor': '3A',
  'F-minor': '4A',
  'C-minor': '5A',
  'G-minor': '6A',
  'D-minor': '7A',
  'A-minor': '8A',
  'E-minor': '9A',
  'B-minor': '10A',
  'F#-minor': '11A',
  'C#-minor': '12A',
  // B-side: major keys
  'B-major': '1B',
  'F#-major': '2B',
  'C#-major': '3B',
  'G#-major': '4B',
  'D#-major': '5B',
  'A#-major': '6B',
  'F-major': '7B',
  'C-major': '8B',
  'G-major': '9B',
  'D-major': '10B',
  'A-major': '11B',
  'E-major': '12B',
};

export function keyToCamelot(key: KeyOf): CamelotCode {
  const code = KEY_TO_CAMELOT[`${key.root}-${key.mode}`];
  if (!code) {
    throw new Error(`No Camelot mapping for key ${key.root} ${key.mode}`);
  }
  return code;
}

export function keyToString(key: KeyOf): string {
  return `${key.root} ${key.mode}`;
}

type Parsed = { n: number; letter: 'A' | 'B' };

function parseCode(code: CamelotCode): Parsed {
  const letter = code.slice(-1) as 'A' | 'B';
  const n = Number(code.slice(0, -1));
  return { n, letter };
}

function modWheel(n: number): number {
  // Camelot numbers are 1..12 with mod-12 arithmetic.
  const m = ((n - 1) % 12 + 12) % 12;
  return m + 1;
}

export function camelotTransition(
  from: KeyOf,
  to: KeyOf,
): { label: TransitionLabel; score: number } {
  const a = parseCode(keyToCamelot(from));
  const b = parseCode(keyToCamelot(to));

  if (a.n === b.n && a.letter === b.letter) {
    return { label: 'same', score: 1.0 };
  }

  const sameLetter = a.letter === b.letter;

  if (sameLetter && modWheel(a.n + 1) === b.n) {
    return { label: 'fifth-up', score: 0.85 };
  }
  if (sameLetter && modWheel(a.n - 1) === b.n) {
    return { label: 'fifth-down', score: 0.85 };
  }
  if (a.n === b.n && !sameLetter) {
    return { label: 'relative', score: 0.8 };
  }
  // Parallel: same root, different mode (e.g. C maj <-> C min). The wheel
  // offset is direction-dependent: a major (B-side) key's parallel minor sits
  // at (N - 3); a minor (A-side) key's parallel major sits at (N + 3). Both
  // flip the letter. Using a fixed (N - 3) for both broke the symmetry —
  // it mislabeled minor->parallel-major as incompatible and a minor->tritone
  // jump as parallel. Branch on the source letter so the relationship is
  // symmetric (8B C-maj <-> 5A C-min; 8A A-min <-> 11B A-maj).
  const parallelN = a.letter === 'B' ? modWheel(a.n - 3) : modWheel(a.n + 3);
  if (!sameLetter && b.n === parallelN) {
    return { label: 'parallel', score: 0.5 };
  }
  if (!sameLetter && modWheel(a.n + 1) === b.n) {
    return { label: 'energy-boost', score: 0.3 };
  }
  return { label: 'incompatible', score: 0 };
}
