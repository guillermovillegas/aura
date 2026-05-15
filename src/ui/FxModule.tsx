import type { FxIR } from '@/ir/schema';
import { KnobControl } from './KnobControl';
import { useIRStore } from '@/ir/store';
import { FX_REGISTRY } from '@/engine/fx/registry';

const PARAM_RANGES: Record<string, [number, number, number]> = {
  // [min, max, default]
  lpf: [20, 20000, 20000],
  hpf: [0, 20000, 0],
  threshold: [-60, 0, -18],
  ratio: [1, 20, 4],
  drive: [0, 24, 4],
  mix: [0, 1, 0.5],
  wet: [0, 1, 0.25],
  size: [0, 1, 0.6],
  damp: [0, 1, 0.4],
  time: [0, 2, 0.375],
  feedback: [0, 0.95, 0.3],
  cutoff: [20, 20000, 1200],
  resonance: [0, 20, 0.4],
  amount: [0, 1, 0.4],
  rate: [0, 10, 1],
  depth: [0, 1, 0.5],
  semitones: [-24, 24, 0],
  attack: [-1, 1, 0],
  sustain: [0, 2, 1],
  width: [0, 1, 0.5],
};

export function FxModule({ trackId, fx }: { trackId: string; fx: FxIR }) {
  const setFxParam = useIRStore((s) => s.setFxParam);
  const removeFx = useIRStore((s) => s.removeFx);
  const knownParams = Object.keys(FX_REGISTRY[fx.type].shape);

  return (
    <div className="bg-bg-3 border border-line-strong rounded p-2 min-w-[120px] flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <div className="text-xs font-semibold text-text-0 uppercase">{fx.type}</div>
        <button onClick={() => removeFx(trackId, fx.id)} className="text-text-4 text-[10px]">
          ✕
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {knownParams.map((p) => {
          const range = PARAM_RANGES[p];
          if (!range) return null;
          const [min, max, def] = range;
          return (
            <KnobControl
              key={p}
              label={p}
              min={min}
              max={max}
              defaultValue={def}
              value={(fx.params[p] as number) ?? def}
              onChange={(v) => setFxParam(trackId, fx.id, p, v)}
            />
          );
        })}
      </div>
    </div>
  );
}
