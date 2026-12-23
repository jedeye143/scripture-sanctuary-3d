import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BOOK_WORLD_CONFIGS } from '../../data/bookWorlds';
import { useBibleStore } from '../../stores/useBibleStore';
import { useBookWorldStore } from '../../stores/useBookWorldStore';
import { useGameStore } from '../../stores/useGameStore';

export const BookWorldsModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const openBookReader = useBibleStore((s) => s.openBookReader);

  const discoveredWorlds = useBookWorldStore((s) => s.discoveredWorlds);
  const completedDiscoveries = useBookWorldStore((s) => s.completedDiscoveries);
  const enterBookWorld = useBookWorldStore((s) => s.enterBookWorld);
  const activeBookWorldOsis = useBookWorldStore((s) => s.activeBookWorldOsis);
  const exitBookWorldToLibrary = useBookWorldStore(
    (s) => s.exitBookWorldToLibrary,
  );

  const [filter, setFilter] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOOK_WORLD_CONFIGS.filter((w) => {
      if (filter !== 'ALL' && w.testament !== filter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.worldTitle.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.subtitle.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  if (activePanel !== 'worlds') return null;

  const totalDiscoveriesDone = Object.values(completedDiscoveries).reduce(
    (acc, list) => acc + list.length,
    0,
  );
  const totalPossibleDiscoveries = BOOK_WORLD_CONFIGS.reduce(
    (acc, w) => acc + w.discoveries.length,
    0,
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-0 sm:p-6 backdrop-blur-xs">
      <div className="flex h-[100dvh] sm:h-[90vh] w-full max-w-6xl flex-col border-0 sm:border border-[#c9a252]/35 bg-[#150f0b] shadow-2xl safe-pad">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#c9a252]/25 px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#c9a252]">
              <Compass className="h-3.5 w-3.5" />
              66 Interconnected Biblical Worlds
            </div>
            <h2 className="mt-1 font-serif-scripture text-2xl sm:text-3xl font-semibold text-[#f6efe2]">
              Explore Every Book of Scripture
            </h2>
            <p className="mt-0.5 text-xs text-[#b8a586]">
              {discoveredWorlds.length}/66 Worlds Visited ·{' '}
              {totalDiscoveriesDone}/{totalPossibleDiscoveries} Scripture Discoveries Completed
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeBookWorldOsis && (
              <button
                type="button"
                onClick={exitBookWorldToLibrary}
                className="border border-[#c9a252]/40 bg-[#c9a252]/12 px-3 py-1.5 text-xs text-[#f3e4bf] hover:bg-[#c9a252]/25 cursor-pointer"
              >
                Return to Grand Library
              </button>
            )}
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className="flex items-center gap-1 border border-[#c9a252]/30 px-3 py-1.5 text-xs text-[#e7dcc5] hover:bg-white/5 cursor-pointer"
            >
              <X className="h-4 w-4" />
              Close
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-[#c9a252]/20 bg-[#1a120d] px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center overflow-x-auto no-scrollbar border border-[#c9a252]/25 bg-[#120d09]">
            {(['ALL', 'OT', 'NT'] as const).map((tab, i) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs transition cursor-pointer ${
                  i > 0 ? 'border-l border-[#c9a252]/20' : ''
                } ${
                  filter === tab
                    ? 'bg-[#c9a252]/25 text-[#f7e9c4] font-medium'
                    : 'text-[#bba888] hover:bg-white/5 hover:text-[#f3ebd9]'
                }`}
              >
                {tab === 'ALL'
                  ? 'All 66 Books'
                  : tab === 'OT'
                    ? 'Old Testament (39)'
                    : 'New Testament (27)'}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[210px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#c9a252]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search book, landscape, or theme..."
              className="w-full border border-[#c9a252]/25 bg-[#120d09] py-1.5 pl-9 pr-3 text-xs text-[#f3ebd9] placeholder-[#8f7f65] outline-none focus:border-[#c9a252]/60"
            />
          </div>
        </div>

        {/* Grid of 66 Distinct Worlds */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((w) => {
              const done = (completedDiscoveries[w.osis] ?? []).length;
              const total = w.discoveries.length;
              const pct = Math.round((Math.min(done, total) / total) * 100);
              const visited = discoveredWorlds.includes(w.osis);
              const isCurrent = activeBookWorldOsis === w.osis;

              return (
                <div
                  key={w.osis}
                  className={`flex flex-col overflow-hidden border transition ${
                    isCurrent
                      ? 'border-[#e0bd68] bg-[#211710]'
                      : 'border-[#c9a252]/22 bg-[#1a130e] hover:border-[#c9a252]/55'
                  }`}
                >
                  {/* Procedural Sky & Landscape Preview Banner */}
                  <div
                    className="relative flex h-24 flex-col justify-between p-3"
                    style={{
                      background: `linear-gradient(180deg, ${w.palette.zenith} 0%, ${w.palette.mid} 55%, ${w.palette.horizon} 82%, ${w.palette.groundColor} 100%)`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em]">
                      <span className="bg-black/45 px-2 py-0.5 text-[#f6e8c3]">
                        {w.testament === 'OT' ? 'Old Testament' : 'New Testament'} · {w.category}
                      </span>
                      {visited && (
                        <span className="flex items-center gap-1 bg-black/50 px-1.5 py-0.5 text-[#a7dea9]">
                          <CheckCircle2 className="h-3 w-3" />
                          {pct}%
                        </span>
                      )}
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="font-serif-scripture text-xl font-semibold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                        {w.name}
                      </span>
                      {w.isSymbolicTheme && (
                        <span
                          title="Symbolic poetic/visionary environment"
                          className="flex items-center gap-1 bg-black/45 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#f3dca4]"
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          Symbolic
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <div className="text-xs font-medium text-[#e9d29c]">
                        {w.worldTitle}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#baa888]">
                        {w.description}
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-3 flex items-center justify-between text-[10px] text-[#9e8c6e]">
                        <span>
                          {done}/{total} Discovery Points
                        </span>
                        <span>{pct}% Explored</span>
                      </div>
                      <div className="mt-1 h-1 w-full bg-[#2a1e15]">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: w.palette.accentColor,
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => enterBookWorld(w.osis)}
                        className="flex flex-1 items-center justify-center gap-1.5 border border-[#c9a252]/60 bg-[#c9a252]/18 px-3 py-1.5 text-xs font-medium text-[#fbf4e4] transition hover:bg-[#c9a252]/32 cursor-pointer"
                      >
                        {isCurrent ? 'Explore Again' : 'Enter World'}
                        <ArrowRight className="h-3.5 w-3.5 text-[#ebd088]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openBookReader(w.osis, 1)}
                        title={`Read ${w.name} directly`}
                        className="flex items-center justify-center border border-[#c9a252]/25 px-2.5 py-1.5 text-xs text-[#d6c5a7] hover:bg-white/5 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#c9a252]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
