import { useState } from 'react';
import { useIRStore } from '@/ir/store';
import { FxRack } from './FxRack';
import { SynthView } from './SynthView';

export function Inspector({ selectedTrackId }: { selectedTrackId: string | null }) {
  const project = useIRStore((s) => s.project);
  const track = selectedTrackId ? project.tracks.find((t) => t.id === selectedTrackId) : null;
  const [tab, setTab] = useState<'synth' | 'fx' | 'notes'>('fx');

  if (!track) {
    return (
      <div className="p-3 text-2xs text-text-3 border-t border-line bg-bg-1">
        Select a track to inspect.
      </div>
    );
  }

  return (
    <div className="border-t border-line bg-bg-1 p-2">
      <div className="flex gap-1 mb-2">
        {(['synth', 'fx', 'notes'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`text-2xs px-2 py-1 rounded ${
              tab === k ? 'bg-bg-3 text-text-0 border border-line-strong' : 'text-text-3'
            }`}
          >
            {k.toUpperCase()}
          </button>
        ))}
      </div>
      {tab === 'synth' && <SynthView track={track} />}
      {tab === 'fx' && <FxRack track={track} />}
      {tab === 'notes' && (
        <div className="text-2xs text-text-3">Notes pane — to be implemented.</div>
      )}
    </div>
  );
}
