import { useState } from 'react';
import { findSample, indexFolders, type SampleRow } from '@/lib/bridge';
import { open } from '@tauri-apps/plugin-dialog';

type Props = { onPick: (s: SampleRow) => void };

export function SampleBrowser({ onPick }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SampleRow[]>([]);
  const [status, setStatus] = useState<string>('');
  const [busy, setBusy] = useState(false);

  async function pickFolder() {
    try {
      const dir = await open({ directory: true, multiple: false });
      if (typeof dir === 'string') {
        setBusy(true);
        setStatus('Indexing…');
        const r = await indexFolders([dir]);
        setStatus(`Indexed ${r.indexed}/${r.scanned} (${r.errors} errors)`);
      }
    } catch (e) {
      setStatus(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  async function search() {
    try {
      setBusy(true);
      const r = await findSample(query, 16);
      setResults(r);
      if (r.length === 0) setStatus('No matches.');
      else setStatus('');
    } catch (e) {
      setStatus(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p-3 bg-bg-1 border border-line rounded w-[320px] flex flex-col gap-2">
      <div className="flex gap-1">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void search();
          }}
          placeholder="search samples…"
          className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
        />
        <button
          onClick={() => void search()}
          disabled={busy}
          className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded text-text-1 disabled:opacity-50"
        >
          go
        </button>
      </div>
      <button
        onClick={() => void pickFolder()}
        disabled={busy}
        className="text-2xs px-2 py-1.5 bg-bg-3 border border-line-strong rounded text-text-1 text-left disabled:opacity-50"
      >
        + index folder…
      </button>
      {status && <div className="text-2xs text-text-4">{status}</div>}
      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
        {results.map((r) => (
          <button
            key={r.id}
            onClick={() => onPick(r)}
            className="text-left px-2 py-1.5 bg-bg-3 border border-line rounded text-text-1 text-2xs hover:bg-bg-2"
          >
            <div className="font-semibold truncate">{r.filename}</div>
            <div className="text-text-4">
              {r.bpm ? `${r.bpm.toFixed(0)} BPM · ` : ''}
              {r.key_root ?? ''} {r.key_mode ?? ''} · {r.duration.toFixed(1)}s
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
