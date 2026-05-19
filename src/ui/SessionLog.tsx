// Session log viewer: a local-only read-out of chat_traces. Lives
// behind the Settings dialog's "Session log" tab. No network — every
// row stays on the user's machine.

import { useEffect, useMemo, useState } from 'react';
import {
  clearChatTraces,
  listChatTraces,
  type ChatTraceRow,
  type ChatTraceToolCall,
} from '@/lib/bridge';
import type {
  CompatTraceData,
  CompatSearch,
  CompatCandidateSnapshot,
} from '@/agent/trace';

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return `${Math.max(0, Math.floor(diff / 1000))}s ago`;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function truncateForList(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n) + '…';
}

export function SessionLog() {
  const [rows, setRows] = useState<ChatTraceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  async function reload() {
    setLoading(true);
    setLoadError('');
    try {
      const next = await listChatTraces(50);
      setRows(next);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Defer to a microtask so React's set-state-in-effect lint rule is
    // satisfied: the first setLoading(true) inside reload() happens after
    // the effect body returns.
    void Promise.resolve().then(() => {
      void reload();
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      if (r.user_text.toLowerCase().includes(q)) return true;
      return r.tool_calls.some((t) => t.name.toLowerCase().includes(q));
    });
  }, [rows, query]);

  async function onClearAll() {
    const ok = window.confirm(
      'Delete every locally-stored chat trace? This cannot be undone.',
    );
    if (!ok) return;
    try {
      await clearChatTraces();
      setRows([]);
      setExpanded(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    }
  }

  function onCopyJson(row: ChatTraceRow) {
    const json = JSON.stringify(row, null, 2);
    // Clipboard API isn't always available in non-secure Tauri webview
    // contexts; fall back to a temporary textarea selection.
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).catch(() => fallbackCopy(json));
    } else {
      fallbackCopy(json);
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
      // Best-effort — give up silently if the webview blocks it.
    }
    document.body.removeChild(ta);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by user text or tool name…"
          className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1 placeholder:text-text-5"
        />
        <button
          onClick={reload}
          className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded text-text-2"
          title="Reload from disk"
        >
          refresh
        </button>
      </div>

      {loading && <div className="text-2xs text-text-3">Loading…</div>}
      {loadError && (
        <div className="text-2xs text-accent-bad">Failed to load traces: {loadError}</div>
      )}
      {!loading && !loadError && filtered.length === 0 && (
        <div className="text-2xs text-text-4">
          {rows.length === 0
            ? 'No chat turns logged yet. Run a conversation and they will appear here.'
            : 'No traces match the filter.'}
        </div>
      )}

      <div className="flex flex-col gap-1.5 max-h-[420px] overflow-y-auto pr-1">
        {filtered.map((row) => {
          const isOpen = expanded === row.id;
          return (
            <div
              key={row.id}
              className="border border-line rounded bg-bg-3"
            >
              <button
                onClick={() => setExpanded(isOpen ? null : row.id)}
                className="w-full text-left px-2.5 py-1.5 flex items-center gap-2"
              >
                <span className="text-2xs text-text-4 w-16 shrink-0 tabular-nums">
                  {relativeTime(row.started_at)}
                </span>
                <span className="text-xs text-text-1 flex-1 truncate">
                  {truncateForList(row.user_text, 120)}
                </span>
                {row.tool_calls.length > 0 && (
                  <span className="text-2xs text-text-3 px-1.5 py-0.5 rounded border border-line">
                    {row.tool_calls.length} tool{row.tool_calls.length === 1 ? '' : 's'}
                  </span>
                )}
                {row.error && (
                  <span
                    className="text-2xs text-accent-bad"
                    title={row.error}
                  >
                    ● error
                  </span>
                )}
              </button>
              {isOpen && <TraceDetail row={row} onCopyJson={() => onCopyJson(row)} />}
            </div>
          );
        })}
      </div>

      {rows.length > 0 && (
        <div className="flex justify-end pt-2 border-t border-line">
          <button
            onClick={onClearAll}
            className="text-2xs text-text-4 hover:text-accent-bad"
            title="Delete every locally-stored trace"
          >
            clear all
          </button>
        </div>
      )}
    </div>
  );
}

function TraceDetail({
  row,
  onCopyJson,
}: {
  row: ChatTraceRow;
  onCopyJson: () => void;
}) {
  return (
    <div className="border-t border-line px-2.5 py-2 flex flex-col gap-2 text-xs text-text-2">
      <Section title="User">
        <pre className="whitespace-pre-wrap break-words text-text-1">{row.user_text}</pre>
      </Section>
      {row.assistant_text && (
        <Section title="Assistant">
          <pre className="whitespace-pre-wrap break-words text-text-1">
            {row.assistant_text}
          </pre>
        </Section>
      )}
      {row.tool_calls.length > 0 && (
        <Section title={`Tool calls (${row.tool_calls.length})`}>
          <ToolCallTable calls={row.tool_calls} />
        </Section>
      )}
      {row.compat_data && <CompatibilityPanel data={row.compat_data} />}
      {row.token_usage && (
        <Section title="Token usage">
          <TokenUsage usage={row.token_usage} />
        </Section>
      )}
      {row.rag_snippet_ids.length > 0 && (
        <Section title="RAG snippets">
          <div className="flex flex-wrap gap-1">
            {row.rag_snippet_ids.map((id) => (
              <span
                key={id}
                className="text-2xs text-text-3 px-1.5 py-0.5 rounded border border-line"
              >
                {id}
              </span>
            ))}
          </div>
        </Section>
      )}
      {row.error && (
        <Section title="Error">
          <pre className="whitespace-pre-wrap break-words text-accent-bad">{row.error}</pre>
        </Section>
      )}
      <div className="flex items-center justify-between pt-1 border-t border-line text-2xs text-text-4">
        <span>
          {row.model ?? 'model unknown'} ·{' '}
          {row.duration_ms !== null ? `${row.duration_ms}ms` : '—'} ·{' '}
          {row.system_prompt_hash ?? '—'}
        </span>
        <button
          onClick={onCopyJson}
          className="text-2xs px-2 py-1 bg-bg-1 border border-line rounded text-text-2"
          title="Copy the full trace as JSON"
        >
          copy as JSON
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-2xs uppercase tracking-wider text-text-3">{title}</span>
      {children}
    </div>
  );
}

function ToolCallTable({ calls }: { calls: ChatTraceToolCall[] }) {
  return (
    <div className="border border-line rounded overflow-hidden">
      <table className="w-full text-2xs">
        <thead className="bg-bg-1 text-text-3">
          <tr>
            <th className="text-left px-2 py-1 font-normal">name</th>
            <th className="text-left px-2 py-1 font-normal">latency</th>
            <th className="text-left px-2 py-1 font-normal">status</th>
          </tr>
        </thead>
        <tbody>
          {calls.map((c, i) => (
            <tr key={i} className="border-t border-line">
              <td className="px-2 py-1 text-text-1 font-mono">{c.name}</td>
              <td className="px-2 py-1 text-text-2 tabular-nums">{c.latency_ms}ms</td>
              <td className="px-2 py-1">
                {c.is_error ? (
                  <span className="text-accent-bad">error</span>
                ) : (
                  <span className="text-text-3">ok</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompatibilityPanel({ data }: { data: CompatTraceData }) {
  const [open, setOpen] = useState(false);
  const totalCandidates = data.searches.reduce(
    (s, search) => s + search.candidates.length,
    0,
  );
  const ctx = data.contextSnapshot;

  function onCopy() {
    const json = JSON.stringify(data, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).catch(() => {
        // Best-effort fallback
        const ta = document.createElement('textarea');
        ta.value = json;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } catch {
          // give up silently
        }
        document.body.removeChild(ta);
      });
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={() => setOpen((v) => !v)}
        className="text-2xs uppercase tracking-wider text-text-3 text-left hover:text-text-2"
      >
        Compatibility data ({data.searches.length} search
        {data.searches.length === 1 ? '' : 'es'}, {totalCandidates} candidate
        {totalCandidates === 1 ? '' : 's'} ranked) {open ? '▾' : '▸'}
      </button>
      {open && (
        <div className="flex flex-col gap-2 border border-line rounded p-2 bg-bg-1">
          <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-2xs text-text-2">
            <div>
              <span className="text-text-4">bpm:</span> {ctx.bpm ?? '—'}
            </div>
            <div>
              <span className="text-text-4">key:</span>{' '}
              {ctx.key ? `${ctx.key.root} ${ctx.key.mode}` : '—'}
            </div>
            <div>
              <span className="text-text-4">genre:</span> {ctx.genre ?? '—'}
            </div>
            <div>
              <span className="text-text-4">section:</span> {ctx.section}
            </div>
            <div>
              <span className="text-text-4">tuning:</span> {ctx.tuning}
            </div>
            <div>
              <span className="text-text-4">refs:</span> {ctx.referenceCount}
            </div>
          </div>
          {data.searches.map((search, i) => (
            <CompatSearchTable key={i} search={search} />
          ))}
          <div className="flex justify-end">
            <button
              onClick={onCopy}
              className="text-2xs px-2 py-1 bg-bg-3 border border-line rounded text-text-2"
              title="Copy compat_data as JSON"
            >
              copy as JSON
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CompatSearchTable({ search }: { search: CompatSearch }) {
  const [showAll, setShowAll] = useState(false);
  const VISIBLE = 5;
  const visible = showAll
    ? search.candidates
    : search.candidates.slice(0, VISIBLE);
  const hidden = search.candidates.length - visible.length;
  return (
    <div className="flex flex-col gap-1">
      <div className="text-2xs text-text-3">
        <span className="font-mono text-text-2">{search.tool}</span>{' '}
        <span className="text-text-4">query:</span>{' '}
        <span className="text-text-1">{search.query}</span>
      </div>
      <div className="border border-line rounded overflow-hidden">
        <table className="w-full text-2xs">
          <thead className="bg-bg-3 text-text-3">
            <tr>
              <th className="text-left px-2 py-1 font-normal">score</th>
              <th className="text-left px-2 py-1 font-normal">source</th>
              <th className="text-left px-2 py-1 font-normal">reasons</th>
              <th className="text-left px-2 py-1 font-normal">transition</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((c: CompatCandidateSnapshot, i) => (
              <tr key={i} className="border-t border-line">
                <td className="px-2 py-1 text-text-1 tabular-nums">
                  {c.score.toFixed(2)}
                </td>
                <td className="px-2 py-1 text-text-2">{c.source}</td>
                <td className="px-2 py-1 text-text-2 truncate max-w-[280px]">
                  {c.reasons.join('; ')}
                </td>
                <td className="px-2 py-1 text-text-3">
                  {c.transition ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hidden > 0 && (
        <button
          onClick={() => setShowAll(true)}
          className="text-2xs text-text-3 hover:text-text-2 self-start"
        >
          show all {search.candidates.length}
        </button>
      )}
    </div>
  );
}

function TokenUsage({ usage }: { usage: NonNullable<ChatTraceRow['token_usage']> }) {
  const entries: Array<[string, number | undefined]> = [
    ['input', usage.input_tokens],
    ['output', usage.output_tokens],
    ['cache read', usage.cache_read_tokens],
    ['cache create', usage.cache_creation_tokens],
  ];
  return (
    <div className="flex flex-wrap gap-3 text-2xs">
      {entries
        .filter(([, v]) => v !== undefined)
        .map(([label, v]) => (
          <span key={label} className="text-text-2">
            <span className="text-text-4">{label}:</span> {v}
          </span>
        ))}
    </div>
  );
}
