import type { TrackIR } from '@/ir/schema';
import { Clip } from './Clip';
import { useIRStore } from '@/ir/store';

export function TrackLane({
  track,
  onSelect,
}: {
  track: TrackIR;
  onSelect?: (id: string) => void;
}) {
  const totalBars = useIRStore((s) => s.project.arrangement.length);
  return (
    <div
      className="grid h-[60px] border-b border-line cursor-pointer"
      style={{ gridTemplateColumns: '200px 1fr' }}
      onClick={() => onSelect?.(track.id)}
    >
      <div className="flex items-center gap-2 px-3 bg-bg-3 border-r border-line">
        <div className="w-[3px] h-9 rounded" style={{ background: track.color }} />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-text-0 leading-tight truncate">
            {track.name}
          </div>
          <div className="text-2xs text-text-4 truncate">{track.kind}</div>
        </div>
      </div>
      <div className="relative bg-bg-1">
        {track.clips.map((c) => (
          <Clip key={c.id} clip={c} kind={track.kind} totalBars={totalBars} />
        ))}
      </div>
    </div>
  );
}
