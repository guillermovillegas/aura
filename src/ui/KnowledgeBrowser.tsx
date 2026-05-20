import { useEffect, useMemo, useState } from 'react';
import { listKnowledge, searchKnowledge, type KnowledgeBrowseRow, type KnowledgeRow } from '@/lib/bridge';

export function KnowledgeBrowser({ onClose }: { onClose: () => void }) {
  const [entries, setEntries] = useState<KnowledgeBrowseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<KnowledgeRow[] | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const rows = await listKnowledge();
        setEntries(rows);
      } catch (e) {
        console.warn('[aura] listKnowledge failed:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Live search via the FTS5 index when the user types. Synchronously
  // clearing search results when the query is empty is the intended UX
  // (no results panel for empty query); the linter's preferred pattern
  // would be a derived value but the rest of the effect needs the timer.
  useEffect(() => {
    if (!query.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchResults(null);
      return;
    }
    const handle = window.setTimeout(async () => {
      try {
        const rows = await searchKnowledge(query, 20);
        setSearchResults(rows);
      } catch (e) {
        console.warn('[aura] searchKnowledge failed:', e);
        setSearchResults([]);
      }
    }, 180);
    return () => window.clearTimeout(handle);
  }, [query]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of entries) {
      counts.set(e.category, (counts.get(e.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [entries]);

  const visibleEntries = useMemo(() => {
    if (searchResults) {
      // Display search results in the order the FTS rank returned them; map
      // back through entries to recover category info.
      const byId = new Map(entries.map((e) => [e.id, e]));
      return searchResults
        .map((r) => byId.get(r.id))
        .filter((e): e is KnowledgeBrowseRow => Boolean(e));
    }
    if (activeCategory === 'all') return entries;
    return entries.filter((e) => e.category === activeCategory);
  }, [entries, searchResults, activeCategory]);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[920px] max-h-[80vh] bg-bg-1 border border-line rounded-lg flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-line">
          <div>
            <h3 className="text-sm font-semibold">Knowledge corpus</h3>
            <p className="text-2xs text-text-4 mt-0.5">
              {entries.length} entries · auto-retrieved on every chat turn
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-text-3 hover:text-text-1 text-sm"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-3 border-b border-line">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the corpus — try 'fatten the bass', 'muddy', 'sidechain'…"
            className="w-full bg-bg-3 border border-line text-xs px-3 py-2 rounded text-text-1 placeholder:text-text-5"
          />
        </div>

        <div className="flex flex-1 overflow-hidden">
          <aside className="w-44 border-r border-line py-2 overflow-y-auto shrink-0">
            <CategoryButton
              label="all"
              count={entries.length}
              active={activeCategory === 'all' && !searchResults}
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
            />
            {categories.map(([cat, count]) => (
              <CategoryButton
                key={cat}
                label={cat}
                count={count}
                active={activeCategory === cat && !searchResults}
                onClick={() => {
                  setQuery('');
                  setActiveCategory(cat);
                }}
              />
            ))}
          </aside>

          <div className="flex-1 overflow-y-auto px-3 py-2">
            {loading ? (
              <div className="text-xs text-text-4 px-2 py-3">Loading…</div>
            ) : visibleEntries.length === 0 ? (
              <div className="text-xs text-text-4 px-2 py-3">
                {searchResults
                  ? 'No matches.'
                  : 'No entries indexed. Re-run the indexer from App startup.'}
              </div>
            ) : (
              visibleEntries.map((e) => (
                <EntryCard
                  key={e.id}
                  entry={e}
                  expanded={expandedId === e.id}
                  onToggle={() => setExpandedId(expandedId === e.id ? null : e.id)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CategoryButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-1.5 text-2xs flex items-center justify-between ${
        active ? 'bg-bg-3 text-text-1' : 'text-text-3 hover:text-text-1 hover:bg-bg-2'
      }`}
    >
      <span className="capitalize">{label.replace(/-/g, ' ')}</span>
      <span className="text-text-5">{count}</span>
    </button>
  );
}

function EntryCard({
  entry,
  expanded,
  onToggle,
}: {
  entry: KnowledgeBrowseRow;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [fullBody, setFullBody] = useState<string | null>(null);

  useEffect(() => {
    if (!expanded || fullBody !== null) return;
    void (async () => {
      try {
        // Pull the body via searchKnowledge using the id as a single-token
        // query. FTS5 ranking surfaces the exact-id match at the top.
        const rows = await searchKnowledge(entry.id.replace(/-/g, ' '), 5);
        const match = rows.find((r) => r.id === entry.id);
        setFullBody(match?.body ?? '(body unavailable)');
      } catch {
        setFullBody('(body fetch failed)');
      }
    })();
  }, [expanded, entry.id, fullBody]);

  return (
    <div className="mb-2 rounded-md border border-line bg-bg-2">
      <button
        onClick={onToggle}
        className="w-full text-left px-3 py-2 flex items-center justify-between hover:bg-bg-3"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-2xs text-accent shrink-0">{entry.category}</span>
          <span className="text-xs text-text-1 truncate">{entry.title}</span>
        </div>
        <span className="text-2xs text-text-5 shrink-0">{expanded ? '−' : '+'}</span>
      </button>
      {entry.synonyms.length > 0 && (
        <div className="px-3 pb-2 text-2xs text-text-4 truncate">
          also: {entry.synonyms.slice(0, 8).join(', ')}
          {entry.synonyms.length > 8 ? '…' : ''}
        </div>
      )}
      {expanded && (
        <div className="border-t border-line px-3 py-2 text-xs text-text-2 whitespace-pre-wrap leading-relaxed">
          {fullBody ?? 'Loading…'}
          <div className="mt-2 flex gap-1 flex-wrap">
            {entry.tags.map((t) => (
              <span
                key={t}
                className="text-[10px] px-1.5 py-0.5 rounded bg-bg-3 text-text-3 border border-line"
              >
                #{t}
              </span>
            ))}
            {entry.spv.map((sp) => (
              <span
                key={sp}
                className="text-[10px] px-1.5 py-0.5 rounded bg-bg-3 text-accent border border-line"
              >
                spv:{sp}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
