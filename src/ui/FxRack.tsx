import type { TrackIR } from '@/ir/schema';
import { FxModule } from './FxModule';
import { useIRStore } from '@/ir/store';
import { FX_REGISTRY, defaultParams } from '@/engine/fx/registry';
import { Plus } from 'lucide-react';

export function FxRack({ track }: { track: TrackIR }) {
  const addFx = useIRStore((s) => s.addFx);
  const types = Object.keys(FX_REGISTRY) as (keyof typeof FX_REGISTRY)[];

  function add(type: keyof typeof FX_REGISTRY) {
    addFx(track.id, {
      // eslint-disable-next-line react-hooks/purity -- Date.now() runs inside the click handler, not during render
      id: `f${Date.now()}`,
      type,
      params: defaultParams(type),
      enabled: true,
    });
  }

  return (
    <div className="flex gap-2 items-stretch overflow-x-auto p-2">
      {track.fx.map((fx) => (
        <FxModule key={fx.id} trackId={track.id} fx={fx} />
      ))}
      <details className="self-stretch relative">
        <summary className="cursor-pointer min-w-[48px] border border-dashed border-line rounded flex items-center justify-center text-text-4 h-full">
          <Plus size={16} />
        </summary>
        <div className="absolute mt-1 bg-bg-3 border border-line rounded p-2 grid grid-cols-2 gap-1 z-10">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => add(t)}
              className="text-[10px] px-2 py-1 text-text-1 hover:bg-bg-2 rounded text-left"
            >
              {t}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
