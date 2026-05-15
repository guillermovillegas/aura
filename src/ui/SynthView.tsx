import type { TrackIR } from '@/ir/schema';
import { KnobControl } from './KnobControl';
import { useIRStore } from '@/ir/store';

function sawPath(detune: number): string {
  const w = 100,
    h = 30;
  let d = `M 0 ${h / 2}`;
  for (let i = 0; i < 8; i++) {
    const x = ((i + 0.5) * w) / 8 + detune / 30;
    d += ` L ${x} 0 L ${x} ${h}`;
  }
  d += ` L ${w} ${h / 2}`;
  return d;
}

function filterCurve(cutoff: number, res: number): string {
  const w = 100,
    h = 30;
  const cutNorm = Math.log10(cutoff / 20) / Math.log10(20000 / 20);
  const cx = cutNorm * w;
  const peak = Math.min(8, res);
  return `M 0 ${h - 8} Q ${cx * 0.7} ${h - 8} ${cx} ${h - 4 - peak} Q ${Math.min(cx + 8, w)} ${h - 4} ${w} ${h}`;
}

function lfoCurve(rate: number): string {
  const w = 100,
    h = 30;
  const cycles = Math.max(0.5, rate);
  let d = `M 0 ${h / 2}`;
  for (let x = 0; x <= w; x += 2) {
    const y = h / 2 + Math.sin((x / w) * cycles * 2 * Math.PI) * (h / 2 - 2);
    d += ` L ${x} ${y}`;
  }
  return d;
}

export function SynthView({ track }: { track: TrackIR }) {
  if (track.instrument.engine !== 'subtractive') return null;
  const patch = track.instrument.patch as Record<string, number>;

  function set(key: string, v: number) {
    const project = useIRStore.getState().project;
    const tracks = project.tracks.map((t) =>
      t.id === track.id && t.instrument.engine === 'subtractive'
        ? {
            ...t,
            instrument: {
              engine: 'subtractive' as const,
              patch: { ...t.instrument.patch, [key]: v },
            },
          }
        : t,
    );
    useIRStore.setState({ project: { ...project, tracks } });
  }

  return (
    <div className="p-3 bg-bg-1 border border-line rounded grid grid-cols-4 gap-2">
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">OSC 1+2</div>
        <svg viewBox="0 0 100 30" className="w-full h-8">
          <path d={sawPath(patch.detune ?? 12)} fill="none" stroke="#ffae00" strokeWidth="1.2" />
        </svg>
        <div className="flex gap-1 mt-1">
          <KnobControl
            label="detune"
            min={0}
            max={50}
            defaultValue={12}
            value={patch.detune ?? 12}
            onChange={(v) => set('detune', v)}
          />
        </div>
      </div>
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">FILTER</div>
        <svg viewBox="0 0 100 30" className="w-full h-8">
          <path
            d={filterCurve(patch.cutoff ?? 1500, patch.resonance ?? 1)}
            fill="none"
            stroke="#8cd"
            strokeWidth="1.2"
          />
        </svg>
        <div className="flex gap-1 mt-1">
          <KnobControl
            label="cutoff"
            min={20}
            max={20000}
            defaultValue={1500}
            value={patch.cutoff ?? 1500}
            onChange={(v) => set('cutoff', v)}
          />
          <KnobControl
            label="res"
            min={0}
            max={20}
            defaultValue={1}
            value={patch.resonance ?? 1}
            onChange={(v) => set('resonance', v)}
          />
        </div>
      </div>
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">ENVELOPE</div>
        <div className="flex gap-1">
          <KnobControl
            label="atk"
            min={0}
            max={2}
            defaultValue={0.01}
            value={patch.attack ?? 0.01}
            onChange={(v) => set('attack', v)}
          />
          <KnobControl
            label="rel"
            min={0}
            max={2}
            defaultValue={0.3}
            value={patch.release ?? 0.3}
            onChange={(v) => set('release', v)}
          />
        </div>
      </div>
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">LFO</div>
        <svg viewBox="0 0 100 30" className="w-full h-8">
          <path d={lfoCurve(patch.lfoRate ?? 0.5)} fill="none" stroke="#9b5fff" strokeWidth="1.2" />
        </svg>
        <div className="flex gap-1 mt-1">
          <KnobControl
            label="rate"
            min={0}
            max={10}
            defaultValue={0.5}
            value={patch.lfoRate ?? 0.5}
            onChange={(v) => set('lfoRate', v)}
          />
          <KnobControl
            label="depth"
            min={0}
            max={1}
            defaultValue={0}
            value={patch.lfoDepth ?? 0}
            onChange={(v) => set('lfoDepth', v)}
          />
        </div>
      </div>
    </div>
  );
}
