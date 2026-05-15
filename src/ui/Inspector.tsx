import { useEffect, useState } from 'react';
import { useIRStore } from '@/ir/store';
import { FxRack } from './FxRack';
import { SynthView } from './SynthView';
import { ClipDetail } from './ClipDetail';

type Tab = 'synth' | 'fx' | 'clip' | 'notes';

/**
 * Bottom detail panel — Ableton-style. The displayed tabs and default tab
 * depend on what is selected:
 *
 *   nothing                 → empty-state hint
 *   track (synth/drumKit)   → Synth, FX, Notes
 *   track (sample/audio)    → FX, Notes
 *   clip                    → Clip, FX (track of the clip)
 */
export function Inspector({
  selectedTrackId,
  selectedClipId,
  onClearClipSelection,
}: {
  selectedTrackId: string | null;
  selectedClipId: string | null;
  onClearClipSelection?: () => void;
}) {
  const project = useIRStore((s) => s.project);
  const track = selectedTrackId ? project.tracks.find((t) => t.id === selectedTrackId) : null;
  const clip = selectedClipId
    ? project.tracks.flatMap((t) => t.clips).find((c) => c.id === selectedClipId)
    : null;
  const clipTrack = selectedClipId
    ? project.tracks.find((t) => t.clips.some((c) => c.id === selectedClipId))
    : null;

  const showSynth =
    !!track && (track.instrument.engine === 'subtractive' || track.instrument.engine === 'drumKit');

  const [tab, setTab] = useState<Tab>('fx');
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- auto-pick the right tab when selection changes (track→synth/fx, clip→clip)
    if (selectedClipId) setTab('clip');
    else if (selectedTrackId && showSynth) setTab('synth');
    else if (selectedTrackId) setTab('fx');
  }, [selectedClipId, selectedTrackId, showSynth]);

  if (!track && !clip) {
    return (
      <div className="h-[260px] border-t border-line bg-bg-1 flex items-center justify-center text-text-4 text-xs">
        Select a track or click a clip to inspect.
      </div>
    );
  }

  const targetTrack = clipTrack ?? track;
  const tabs: Array<{ key: Tab; label: string; visible: boolean }> = [
    { key: 'clip', label: 'CLIP', visible: !!clip },
    { key: 'synth', label: 'SYNTH', visible: showSynth && !clip },
    { key: 'fx', label: 'FX', visible: !!targetTrack },
    { key: 'notes', label: 'NOTES', visible: !!targetTrack },
  ];

  return (
    <div className="h-[260px] border-t border-line bg-bg-1 flex flex-col">
      <div className="flex items-center gap-1 px-3 pt-2 pb-2 border-b border-line">
        {tabs
          .filter((t) => t.visible)
          .map((t) => (
            <button
              type="button"
              key={t.key}
              onClick={() => setTab(t.key)}
              className={
                'text-2xs px-3 py-1.5 rounded font-semibold tracking-wider transition-colors ' +
                (tab === t.key
                  ? 'bg-bg-3 text-text-0 border border-line-strong'
                  : 'text-text-3 hover:text-text-1')
              }
            >
              {t.label}
            </button>
          ))}
        <div className="flex-1" />
        {clip && (
          <button
            type="button"
            onClick={() => onClearClipSelection?.()}
            className="text-2xs text-text-4 hover:text-text-1 px-2"
            title="Close clip view"
          >
            ✕ clip
          </button>
        )}
        <div className="text-2xs text-text-4 px-1">
          {clip
            ? `clip · ${clipTrack?.name ?? '?'} · ${clip.id}`
            : track
              ? `track · ${track.name}`
              : ''}
        </div>
      </div>
      <div className="flex-1 overflow-auto p-3">
        {tab === 'synth' && track && <SynthView track={track} />}
        {tab === 'fx' && targetTrack && <FxRack track={targetTrack} />}
        {tab === 'clip' && clip && clipTrack && <ClipDetail clip={clip} track={clipTrack} />}
        {tab === 'notes' && (
          <div className="text-2xs text-text-3">
            Notes pane is a v1.1 placeholder. The clip pattern is the source of truth for now —
            edit it in the Clip tab.
          </div>
        )}
      </div>
    </div>
  );
}
