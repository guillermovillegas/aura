// Max Log panel — tails ~/Music/Ableton/aura-max.log on a 1.5s interval
// while mounted. The Max-side device tees every post() line into that
// file (see live-api-helper.js), so this panel removes the need to open
// Live's Max Console + copy-paste.

import { useEffect, useMemo, useRef, useState } from 'react';
import { clearMaxLog, readMaxLog, type MaxLogChunk } from '@/lib/bridge';

const POLL_MS = 1500;
const TAIL_KB = 128;

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function MaxLogPanel() {
  const [chunk, setChunk] = useState<MaxLogChunk | null>(null);
  const [loadError, setLoadError] = useState<string>('');
  const [query, setQuery] = useState('');
  const [paused, setPaused] = useState(false);
  const preRef = useRef<HTMLPreElement | null>(null);
  // Track whether the user is "pinned to bottom" so new lines autoscroll
  // but a scroll-up to inspect older lines doesn't fight them.
  const stickyRef = useRef(true);

  async function reload() {
    try {
      const next = await readMaxLog(TAIL_KB);
      setChunk(next);
      setLoadError('');
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    // reload() is async — its setState calls run after the awaited fetch, not
    // synchronously in the effect body, so this is not a cascading-render risk.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    if (paused) return;
    const id = window.setInterval(() => {
      void reload();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const filteredText = useMemo(() => {
    if (!chunk) return '';
    const q = query.trim().toLowerCase();
    if (!q) return chunk.content;
    return chunk.content
      .split('\n')
      .filter((line) => line.toLowerCase().includes(q))
      .join('\n');
  }, [chunk, query]);

  // Sticky-bottom autoscroll: after content changes, scroll only if the
  // user was already at the bottom before this render.
  useEffect(() => {
    const el = preRef.current;
    if (!el) return;
    if (stickyRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [filteredText]);

  function onScroll() {
    const el = preRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    stickyRef.current = atBottom;
  }

  function onCopyAll() {
    const text = chunk?.content ?? '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text: string) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // best-effort
    }
    document.body.removeChild(ta);
  }

  async function onClear() {
    const ok = window.confirm(
      'Truncate the Max log file? Existing lines cannot be recovered.',
    );
    if (!ok) return;
    try {
      await clearMaxLog();
      await reload();
      stickyRef.current = true;
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    }
  }

  const totalKb = chunk ? chunk.totalBytes : 0;
  const shownBytes = chunk
    ? chunk.truncated
      ? Math.min(chunk.content.length, TAIL_KB * 1024)
      : chunk.content.length
    : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter lines (substring, case-insensitive)…"
          className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1 placeholder:text-text-5"
        />
        <button
          onClick={() => setPaused((v) => !v)}
          className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded text-text-2"
          title={paused ? 'Resume polling' : 'Pause polling'}
        >
          {paused ? 'resume' : 'pause'}
        </button>
        <button
          onClick={onCopyAll}
          className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded text-text-2"
          title="Copy the full visible buffer"
        >
          copy all
        </button>
        <button
          onClick={() => {
            void onClear();
          }}
          className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded text-accent-bad"
          title="Truncate the on-disk log file"
        >
          clear
        </button>
      </div>

      <div className="text-2xs text-text-4 flex items-center gap-2">
        <span>
          showing {formatKb(shownBytes)} of {formatKb(totalKb)} total
          {chunk?.truncated ? ' (tailed)' : ''}
        </span>
        {paused && <span className="text-text-3">● paused</span>}
        {chunk?.sourcePath && (
          <span className="ml-auto text-text-5 truncate">{chunk.sourcePath}</span>
        )}
      </div>

      {loadError && (
        <div className="text-2xs text-accent-bad">Failed to read log: {loadError}</div>
      )}

      <pre
        ref={preRef}
        onScroll={onScroll}
        className="bg-bg-3 border border-line rounded text-2xs text-text-1 font-mono p-2 h-[420px] overflow-y-auto whitespace-pre-wrap break-words"
      >
        {filteredText ||
          (chunk
            ? query
              ? 'No lines match the filter.'
              : 'Log is empty. Trigger an Aura action in Live to populate it.'
            : 'Loading…')}
      </pre>
    </div>
  );
}
