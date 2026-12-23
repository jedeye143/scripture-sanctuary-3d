import React, { useEffect, useState } from 'react';
import { Search, X, BookOpen, AlertCircle } from 'lucide-react';
import {
  getAvailableTranslations,
  searchScripture,
} from '../../services/bibleApi';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import type { SearchResult, TranslationMeta } from '../../types';

export const ScriptureSearchModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const translation = useBibleStore((s) => s.translation);
  const setTranslation = useBibleStore((s) => s.setTranslation);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const recordSearchKeyword = useBibleStore((s) => s.recordSearchKeyword);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isRefMatch, setIsRefMatch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [translations, setTranslations] = useState<TranslationMeta[]>([]);

  useEffect(() => {
    void getAvailableTranslations().then(setTranslations);
  }, []);

  if (activePanel !== 'search') return null;

  const runSearch = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const { results: found, isReferenceMatch } = await searchScripture(
        trimmed,
        translation,
      );
      setResults(found);
      setIsRefMatch(isReferenceMatch);
      recordSearchKeyword(trimmed);
    } catch (err) {
      setResults([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to search Scripture right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-full max-h-[88vh] w-full max-w-3xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              Full Canon Concordance
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              Search Scripture
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch(query);
          }}
          className="flex flex-wrap items-center gap-2 border-b border-[#c9a252]/15 bg-[#1d1510] px-6 py-4"
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c9a252]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "John 3:16", "Psalm 23", or "faith"...'
              autoFocus
              className="w-full border border-[#c9a252]/30 bg-[#130e0b] py-2.5 pl-9 pr-3 text-sm text-[#f6efe2] placeholder:text-[#8c7b60] focus:border-[#c9a252] outline-none"
            />
          </div>

          <select
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            className="border border-[#c9a252]/30 bg-[#130e0b] px-3 py-2.5 text-xs text-[#f3ebd9] outline-none"
          >
            {translations.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.shortName}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="border border-[#c9a252] bg-[#c9a252]/20 px-5 py-2.5 text-xs font-medium tracking-wide text-[#fbf6ec] hover:bg-[#c9a252]/30 disabled:opacity-45"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Suggested Queries */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#c9a252]/10 px-6 py-2.5 text-[11px] text-[#b9a37d]">
          <span>Examples:</span>
          {['John 3:16', 'Psalm 23:1', 'Faith', 'Shepherd', 'Peace'].map(
            (sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  void runSearch(sample);
                }}
                className="border border-[#c9a252]/20 px-2 py-0.5 hover:border-[#c9a252]/60 hover:text-[#f3ebd9]"
              >
                {sample}
              </button>
            ),
          )}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {error && (
            <div className="flex items-center gap-2 border border-red-400/40 bg-red-950/20 p-4 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {!hasSearched && !loading && (
            <p className="py-12 text-center text-sm text-[#9e8c6e]">
              Enter a Scripture reference (e.g., Romans 8:28) or any keyword to
              search across all 66 books in {translation.toUpperCase()}.
            </p>
          )}

          {hasSearched && !loading && !error && results.length === 0 && (
            <p className="py-12 text-center text-sm text-[#9e8c6e]">
              No verses matched &ldquo;{query}&rdquo; in {translation.toUpperCase()}.
            </p>
          )}

          {results.length > 0 && (
            <div className="text-[11px] uppercase tracking-wider text-[#b9a37d]">
              {isRefMatch
                ? `Scripture Reference Match (${results.length})`
                : `Showing ${results.length} matching verses in ${translation.toUpperCase()}`}
            </div>
          )}

          {results.map((r) => (
            <div
              key={`${r.osis}-${r.chapter}-${r.verse}`}
              className="border border-[#c9a252]/20 bg-[#1d1510]/80 p-4 transition hover:border-[#c9a252]/45"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-medium tracking-wide text-[#e1c685]">
                  {r.bookName} {r.chapter}:{r.verse}{' '}
                  <span className="ml-1.5 text-[10px] text-[#9e8c6e]">
                    {r.translation.toUpperCase()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openBookReader(r.osis, r.chapter, r.verse)}
                  className="flex items-center gap-1 border border-[#c9a252]/35 px-2.5 py-1 text-[11px] text-[#f3ebd9] hover:bg-[#c9a252]/20"
                >
                  <BookOpen className="h-3 w-3 text-[#c9a252]" />
                  Open Verse
                </button>
              </div>
              <p className="mt-2 font-serif-scripture text-lg leading-relaxed text-[#ece0c9]">
                {r.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
