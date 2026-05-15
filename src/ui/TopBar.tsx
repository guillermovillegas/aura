import { useIRStore } from '@/ir/store';
import { Play, Pause, Undo2, Redo2, Download, Settings } from 'lucide-react';

export function TopBar({ playing, onTogglePlay }: { playing: boolean; onTogglePlay: () => void }) {
  const project = useIRStore((s) => s.project);
  const { tempo, key, timeSig } = project.meta;

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-bg-3 border-b border-line">
      <div className="font-bold text-sm tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">AURA</div>
      <div className="text-xs text-text-3">
        untitled session · <span className="text-text-1">{key.root}{key.mode === 'minor' ? 'm' : ''}</span> · <span className="text-text-1">{tempo}</span> · <span className="text-text-1">{timeSig[0]}/{timeSig[1]}</span>
      </div>
      <div className="flex-1" />
      <button
        onClick={onTogglePlay}
        className="w-7 h-7 rounded-full bg-bg-3 border border-line-strong flex items-center justify-center text-text-0"
        aria-label={playing ? 'Stop' : 'Play'}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <div className="flex-1" />
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Undo2 size={12} /></button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Redo2 size={12} /></button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Download size={12} /></button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Settings size={12} /></button>
    </div>
  );
}
