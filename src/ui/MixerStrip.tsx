import type { TrackIR } from '@/ir/schema';
import { cn } from '@/lib/utils';

export function MixerStrip({ track }: { track: TrackIR }) {
  return (
    <div className="w-16 flex flex-col items-center gap-1.5 p-2 bg-bg-3 border border-line rounded">
      <div className="text-2xs font-semibold text-text-1 truncate w-full text-center">
        {track.name.toUpperCase()}
      </div>
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-bg-3 to-bg-2 border-2 border-text-5 relative">
        <div
          className="absolute top-1 left-1/2 w-0.5 h-2 bg-accent"
          style={{
            transformOrigin: 'center 10px',
            transform: `translateX(-50%) rotate(${track.mixer.pan * 45}deg)`,
          }}
        />
      </div>
      <div className="text-2xs text-text-4">PAN</div>
      <div className="flex gap-0.5 items-stretch h-12 flex-1">
        <div className="w-2 bg-black rounded-sm relative overflow-hidden">
          <div
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-accent-good to-accent"
            style={{ height: '40%' }}
          />
        </div>
      </div>
      <div className="flex gap-0.5">
        <button
          className={cn(
            'w-4 h-3.5 text-[8px] font-bold rounded-sm border',
            track.mixer.mute
              ? 'bg-accent-warm text-white border-accent-warm'
              : 'bg-bg-3 text-text-4 border-line',
          )}
        >
          M
        </button>
        <button
          className={cn(
            'w-4 h-3.5 text-[8px] font-bold rounded-sm border',
            track.mixer.solo
              ? 'bg-yellow-400 text-black border-yellow-400'
              : 'bg-bg-3 text-text-4 border-line',
          )}
        >
          S
        </button>
      </div>
    </div>
  );
}
