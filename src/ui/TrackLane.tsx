import type { TrackIR } from '@/ir/schema';
import { Clip } from './Clip';
import { useIRStore } from '@/ir/store';
import { cn } from '@/lib/utils';

export function TrackLane({
  track,
  selected,
  selectedClipId,
  onSelectTrack,
  onSelectClip,
}: {
  track: TrackIR;
  selected?: boolean;
  selectedClipId?: string | null;
  onSelectTrack?: (id: string) => void;
  onSelectClip?: (clipId: string, trackId: string) => void;
}) {
  const totalBars = useIRStore((s) => s.project.arrangement.length);
  return (
    <div
      className={cn(
        'grid h-[60px] border-b border-line cursor-pointer',
        selected && 'bg-bg-2',
      )}
      style={{ gridTemplateColumns: '200px 1fr' }}
      onClick={() => onSelectTrack?.(track.id)}
    >
      <div
        className={cn(
          'flex items-center gap-2 px-3 border-r border-line transition-colors',
          selected ? 'bg-bg-2' : 'bg-bg-3 hover:bg-bg-2',
        )}
      >
        <div className="w-[3px] h-9 rounded" style={{ background: track.color }} />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-text-0 leading-tight truncate">
            {track.name}
          </div>
          <div className="text-2xs text-text-4 truncate">
            {track.kind}
            {track.instrument.engine === 'subtractive' && ' · sub'}
            {track.instrument.engine === 'drumKit' && ` · ${track.instrument.kitId}`}
            {track.fx.length > 0 && ` · ${track.fx.length} fx`}
          </div>
        </div>
      </div>
      <div className="relative bg-bg-1">
        {track.clips.map((c) => (
          <Clip
            key={c.id}
            clip={c}
            kind={track.kind}
            totalBars={totalBars}
            selected={selectedClipId === c.id}
            onClick={() => onSelectClip?.(c.id, track.id)}
          />
        ))}
      </div>
    </div>
  );
}
