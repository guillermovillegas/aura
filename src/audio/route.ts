export type RouteDecision = {
  targetKind: 'drum' | 'synth' | 'sample';
  suggestedName: string;
  createNew: boolean;
};

export function decideRouting(
  kind: string,
  _tracks: unknown[],
  avgPitchMidi: number,
): RouteDecision {
  if (kind === 'beatbox') return { targetKind: 'drum', suggestedName: 'Drums', createNew: true };
  if (kind === 'hum' || kind === 'sing') {
    if (avgPitchMidi > 0 && avgPitchMidi < 48) {
      return { targetKind: 'synth', suggestedName: 'Bass', createNew: true };
    }
    return { targetKind: 'synth', suggestedName: 'Synth A', createNew: true };
  }
  return { targetKind: 'sample', suggestedName: 'Audio', createNew: true };
}
