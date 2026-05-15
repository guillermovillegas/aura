import { useIRStore } from '@/ir/store';
import {
  Play,
  Pause,
  Undo2,
  Redo2,
  Download,
  Settings,
  FolderOpen,
  Save,
  FileMusic,
} from 'lucide-react';
import { save as saveDialog, open as openDialog } from '@tauri-apps/plugin-dialog';
import { saveProject, loadProject, exportMidi } from '@/lib/bridge';
import { projectToSmf } from '@/audio/midi';

type Props = {
  playing: boolean;
  onTogglePlay: () => void;
  onExportStems?: () => void | Promise<void>;
  onOpenSettings?: () => void;
};

export function TopBar({ playing, onTogglePlay, onExportStems, onOpenSettings }: Props) {
  const project = useIRStore((s) => s.project);
  const replace = useIRStore((s) => s.replace);
  const { tempo, key, timeSig } = project.meta;

  async function onSave() {
    const path = await saveDialog({
      defaultPath: 'song.aura',
      filters: [{ name: 'Aura project', extensions: ['aura'] }],
    });
    if (!path) return;
    const current = useIRStore.getState().project;
    await saveProject(path, JSON.stringify(current, null, 2));
  }

  async function onOpen() {
    const sel = await openDialog({
      multiple: false,
      filters: [{ name: 'Aura project', extensions: ['aura'] }],
    });
    if (typeof sel !== 'string') return;
    const r = await loadProject(sel);
    const parsed = JSON.parse(r.project_json);
    replace(parsed);
  }

  async function onExportMidi() {
    const path = await saveDialog({
      defaultPath: 'song.mid',
      filters: [{ name: 'MIDI', extensions: ['mid', 'midi'] }],
    });
    if (!path) return;
    const bytes = projectToSmf(useIRStore.getState().project);
    await exportMidi(path, Array.from(bytes));
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-bg-3 border-b border-line">
      <div className="font-bold text-sm tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
        AURA
      </div>
      <div className="text-xs text-text-3">
        untitled session ·{' '}
        <span className="text-text-1">
          {key.root}
          {key.mode === 'minor' ? 'm' : ''}
        </span>{' '}
        · <span className="text-text-1">{tempo}</span> ·{' '}
        <span className="text-text-1">
          {timeSig[0]}/{timeSig[1]}
        </span>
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
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3">
        <Undo2 size={12} />
      </button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3">
        <Redo2 size={12} />
      </button>
      <button
        onClick={onOpen}
        aria-label="Open project"
        className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"
      >
        <FolderOpen size={12} />
      </button>
      <button
        onClick={onSave}
        aria-label="Save project"
        className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"
      >
        <Save size={12} />
      </button>
      <button
        onClick={() => onExportStems?.()}
        aria-label="Export stems"
        className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"
      >
        <Download size={12} />
      </button>
      <button
        onClick={onExportMidi}
        aria-label="Export MIDI"
        className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"
      >
        <FileMusic size={12} />
      </button>
      <button
        onClick={onOpenSettings}
        aria-label="Settings"
        className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"
      >
        <Settings size={12} />
      </button>
    </div>
  );
}
