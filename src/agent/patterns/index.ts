import type { Note } from './types';
import { fourOnFloor, houseHatPattern, breakbeat, trapHats } from './drums';
import { offBeat8ths, walking, subPulse } from './bass';

export type { Note } from './types';
export { fourOnFloor, houseHatPattern, breakbeat, trapHats } from './drums';
export { offBeat8ths, walking, subPulse } from './bass';
export { generateVariations } from './variations';

export type PatternName =
  | 'fourOnFloor'
  | 'houseHatPattern'
  | 'breakbeat'
  | 'trapHats'
  | 'offBeat8ths'
  | 'walking'
  | 'subPulse';

export type PatternParams = {
  bars: number;
  rootMidi?: number;
  scaleSemitones?: number[];
};

// Natural minor as a sensible default scale for walking basslines.
const DEFAULT_MINOR_SCALE: number[] = [0, 2, 3, 5, 7, 8, 10];

/**
 * Dispatch a named pattern with normalized params. Validates inputs at the
 * boundary so the OSC dispatch in tools.ts stays simple.
 */
export function generatePatternNotes(name: string, params: PatternParams): Note[] {
  const bars = Math.max(1, Math.floor(params.bars));
  switch (name) {
    case 'fourOnFloor':
      return fourOnFloor(bars);
    case 'houseHatPattern':
      return houseHatPattern(bars);
    case 'breakbeat':
      return breakbeat(bars);
    case 'trapHats':
      return trapHats(bars);
    case 'offBeat8ths': {
      if (typeof params.rootMidi !== 'number') {
        throw new Error('offBeat8ths requires rootMidi');
      }
      return offBeat8ths(params.rootMidi, bars);
    }
    case 'walking': {
      if (typeof params.rootMidi !== 'number') {
        throw new Error('walking requires rootMidi');
      }
      const scale = params.scaleSemitones ?? DEFAULT_MINOR_SCALE;
      return walking(params.rootMidi, scale, bars);
    }
    case 'subPulse': {
      if (typeof params.rootMidi !== 'number') {
        throw new Error('subPulse requires rootMidi');
      }
      return subPulse(params.rootMidi, bars);
    }
    default:
      throw new Error(`Unknown pattern: ${name}`);
  }
}
