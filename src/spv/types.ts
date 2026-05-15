export type SpvAction =
  | { kind: 'addFx'; fxType: string; params: Record<string, number | boolean> }
  | { kind: 'setFxParam'; fxType: string; param: string; value: number | boolean }
  | { kind: 'setSynthPatch'; patch: Record<string, number> }
  | {
      kind: 'setMixer';
      partial: Partial<{ volume: number; pan: number; mute: boolean; solo: boolean }>;
    }
  | { kind: 'setSend'; returnId: string; amount: number };

export type SpvEntry = {
  word: string;
  context: string[];
  actions: SpvAction[];
  rationale: string;
};
