import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Landmark,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BIBLE_BOOKS } from '../../data/bibleBooks';
import { BOOK_WORLD_CONFIGS } from '../../data/bookWorlds';
import { useBibleStore } from '../../stores/useBibleStore';
import { useBookWorldStore } from '../../stores/useBookWorldStore';
import { useGameStore } from '../../stores/useGameStore';
import type { WorldId } from '../../types';

interface SacredPlaceInfo {
  id: WorldId;
  name: string;
  tagline: string;
  description: string;
  includedBooks: string[];
  gradient: string;
  accent: string;
  defaultOsis: string;
  defaultChapter?: number;
}

const SACRED_PLACES: SacredPlaceInfo[] = [
  {
    id: 'library',
    name: 'The Grand Scripture Library',
    tagline: 'Central Sanctuary & Archival Hub',
    description:
      'Towering walnut bookshelves, illuminated vaulted dome, marble compass floor, central polyglot lectern, and portals to every biblical realm.',
    includedBooks: ['All 66 Books', 'Old Testament (39)', 'New Testament (27)', '5 Translations'],
    gradient: 'linear-gradient(135deg, #2d1d12 0%, #563a21 55%, #1c130d 100%)',
    accent: '#d4af62',
    defaultOsis: 'John',
    defaultChapter: 1,
  },
  {
    id: 'eden',
    name: 'Garden of Eden',
    tagline: 'Genesis 2 · Tree of Life & Four Rivers',
    description:
      'Dawn mist, sculpted Tree of Life, flowering almond grove, flowing river, carved Scripture stelae, and sanctuary book pedestals.',
    includedBooks: ['Genesis', 'Psalms', 'Proverbs', 'Song of Solomon', 'Revelation'],
    gradient: 'linear-gradient(180deg, #4b7da8 0%, #99c4d6 45%, #e8c78b 78%, #3f6b36 100%)',
    accent: '#90c878',
    defaultOsis: 'Gen',
    defaultChapter: 2,
  },
  {
    id: 'galilee',
    name: 'Shores of Galilee',
    tagline: 'First-Century Harbor, Pier & Boat',
    description:
      'Morning light across the Sea of Galilee, weathered fishing pier, wooden sailboat, carved shoreline monuments, and the four Gospels.',
    includedBooks: ['Matthew', 'Mark', 'Luke', 'John'],
    gradient: 'linear-gradient(180deg, #3c6d99 0%, #7aaec4 48%, #f2d59a 78%, #3b7c8e 100%)',
    accent: '#78bdd4',
    defaultOsis: 'Mark',
    defaultChapter: 4,
  },
  {
    id: 'ark',
    name: "Noah's Ark",
    tagline: 'Post-Flood Shoreline, Animals & Covenant',
    description:
      'Curved planked gopher-wood vessel with walkable boarding ramp, sculpted elephants, giraffes, deer, returning dove, Mount Ararat, and rainbow.',
    includedBooks: ['Genesis 6–9'],
    gradient: 'linear-gradient(180deg, #355078 0%, #7b93ad 44%, #f4c886 76%, #596950 100%)',
    accent: '#e2a961',
    defaultOsis: 'Gen',
    defaultChapter: 6,
  },
  {
    id: 'calvary',
    name: 'Calvary & Empty Tomb',
    tagline: 'Golgotha, Three Crosses & Resurrection',
    description:
      'Breaking dawn behind the three wooden crosses, rock-cut empty tomb with rolled stone, Isaiah 53 prophecy stele, and all five translations of John 19.',
    includedBooks: ['Matthew 27–28', 'Mark 15–16', 'Luke 23–24', 'John 19–20', 'Isaiah 53'],
    gradient: 'linear-gradient(180deg, #3d2c36 0%, #8a5648 48%, #e8b074 82%, #594b3e 100%)',
    accent: '#e0a070',
    defaultOsis: 'John',
    defaultChapter: 19,
  },
];

const CHAPTER_BY_OSIS = Object.fromEntries(
  BIBLE_BOOKS.map((b) => [b.osis, b.chapters]),
);

type FilterTab = 'ALL' | 'PLACES' | 'OT' | 'NT';

export const BookWorldsModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const activeWorld = useGameStore((s) => s.currentWorld);
  const setActiveWorld = useGameStore((s) => s.enterWorld);
  const openBookReader = useBibleStore((s) => s.openBookReader);

  const discoveredWorlds = useBookWorldStore((s) => s.discoveredWorlds);
  const completedDiscoveries = useBookWorldStore((s) => s.completedDiscoveries);
  const enterBookWorld = useBookWorldStore((s) => s.enterBookWorld);
  const activeBookWorldOsis = useBookWorldStore((s) => s.activeBookWorldOsis);
  const exitBookWorldToLibrary = useBookWorldStore(
    (s) => s.exitBookWorldToLibrary,
  );

  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredPlaces = useMemo(() => {
    if (filter === 'OT' || filter === 'NT') return [];
    return SACRED_PLACES.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.includedBooks.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [filter, q]);

  const filteredBooks = useMemo(() => {
    if (filter === 'PLACES') return [];
    return BOOK_WORLD_CONFIGS.filter((w) => {
      if (filter === 'OT' && w.testament !== 'OT') return false;
      if (filter === 'NT' && w.testament !== 'NT') return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.worldTitle.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.subtitle.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q)
      );
    });
  }, [filter, q]);

  if (activePanel !== 'worlds') return null;

  const totalDiscoveriesDone = Object.values(completedDiscoveries).reduce(
    (acc, list) => acc + list.length,
    0,
  );
  const totalPossibleDiscoveries = BOOK_WORLD_CONFIGS.reduce(
    (acc, w) => acc + w.discoveries.length,
    0,
  );

  const handleEnterPlace = (id: WorldId) => {
    if (id === 'library') {
      exitBookWorldToLibrary();
    } else {
      setActiveWorld(id);
    }
    setActivePanel('none');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-0 sm:p-5 backdrop-blur-sm">
      <div className="flex h-[100dvh] sm:h-[92vh] w-full max-w-6xl flex-col border-0 sm:border border-[#c9a252]/40 bg-[#120d09] shadow-[0_32px_90px_rgba(0,0,0,0.75)] safe-pad">
        {/* Refined Sanctuary Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c9a252]/25 bg-gradient-to-r from-[#1c140d] via-[#150f0a] to-[#1c140d] px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#d4af62]">
              <Compass className="h-3.5 w-3.5" />
              Atlas of Sacred Places &amp; 66 Biblical Worlds
            </div>
            <h2 className="mt-1 font-serif-scripture text-2xl sm:text-3xl font-semibold tracking-wide text-[#faf3e4]">
              Choose a Place or Book of Scripture
            </h2>
            <p className="mt-0.5 text-xs text-[#b8a586]">
              5 Featured Sacred Places · {discoveredWorlds.length}/66 Book Worlds Visited ·{' '}
              {totalDiscoveriesDone}/{totalPossibleDiscoveries} Scripture Discoveries
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeBookWorldOsis && (
              <button
                type="button"
                onClick={exitBookWorldToLibrary}
                className="border border-[#c9a252]/45 bg-[#c9a252]/12 px-3 py-1.5 text-xs text-[#f6e8c3] hover:bg-[#c9a252]/25 cursor-pointer"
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-[#c9a252]/20 bg-[#17110c] px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center overflow-x-auto no-scrollbar border border-[#c9a252]/25 bg-[#100b08]">
            {(
              [
                ['ALL', 'All Places & 66'],
                ['PLACES', 'Sacred Places (5)'],
                ['OT', 'Old Testament (39)'],
                ['NT', 'New Testament (27)'],
              ] as const
            ).map(([tab, label], i) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 text-xs transition cursor-pointer ${
                  i > 0 ? 'border-l border-[#c9a252]/20' : ''
                } ${
                  filter === tab
                    ? 'bg-[#c9a252]/28 text-[#fcf3da] font-medium'
                    : 'text-[#bba888] hover:bg-white/5 hover:text-[#f3ebd9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#c9a252]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search place, book included, or theme..."
              className="w-full border border-[#c9a252]/25 bg-[#100b08] py-1.5 pl-9 pr-3 text-xs text-[#f3ebd9] placeholder-[#8f7f65] outline-none focus:border-[#c9a252]/65"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-7">
          {/* SECTION 1: 5 Featured Sacred Places with Included Books */}
          {filteredPlaces.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2 border-b border-[#c9a252]/20 pb-2">
                <Landmark className="h-4 w-4 text-[#d4af62]" />
                <h3 className="font-serif-scripture text-lg font-semibold tracking-wide text-[#f6e8c3]">
                  Featured Sacred Places
                </h3>
                <span className="ml-auto text-[10px] uppercase tracking-[0.2em] text-[#9e8c6e]">
                  Curated 3D Sanctuaries
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredPlaces.map((place) => {
                  const isCurrent =
                    !activeBookWorldOsis && activeWorld === place.id;
                  return (
                    <div
                      key={place.id}
                      className={`group relative flex flex-col overflow-hidden border transition ${
                        isCurrent
                          ? 'border-[#e6c473] bg-[#21170f]'
                          : 'border-[#c9a252]/30 bg-[#19120d] hover:border-[#d4af62]/70'
                      }`}
                    >
                      {/* Atmospheric Banner */}
                      <div
                        className="relative flex h-24 flex-col justify-between p-3.5"
                        style={{ background: place.gradient }}
                      >
                        <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.22em]">
                          <span className="border border-white/20 bg-black/50 px-2 py-0.5 text-[#f7e9c4]">
                            Sacred Place
                          </span>
                          {isCurrent && (
                            <span className="bg-black/60 px-2 py-0.5 text-[#a7dea9]">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="font-serif-scripture text-xl font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                          {place.name}
                        </div>
                      </div>

                      {/* Details & Included Books */}
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <div
                            className="text-[11px] font-medium"
                            style={{ color: place.accent }}
                          >
                            {place.tagline}
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[#c2b092]">
                            {place.description}
                          </p>

                          <div className="mt-3">
                            <div className="text-[9px] uppercase tracking-[0.18em] text-[#9e8c6e]">
                              Books Included
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {place.includedBooks.map((bk) => (
                                <span
                                  key={bk}
                                  className="border border-[#c9a252]/30 bg-[#231911] px-2 py-0.5 text-[10px] text-[#f0dfba]"
                                >
                                  {bk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEnterPlace(place.id)}
                            className="flex flex-1 items-center justify-center gap-1.5 border border-[#c9a252]/65 bg-[#c9a252]/20 px-3 py-1.5 text-xs font-medium text-[#fcf4e3] transition hover:bg-[#c9a252]/35 cursor-pointer"
                          >
                            {isCurrent ? 'Return Here' : 'Enter Place'}
                            <ArrowRight className="h-3.5 w-3.5 text-[#f0d48a]" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openBookReader(
                                place.defaultOsis,
                                place.defaultChapter ?? 1,
                              )
                            }
                            title={`Open ${place.defaultOsis} in Bible Reader`}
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
            </section>
          )}

          {/* SECTION 2: All 66 Unique Biblical Book Worlds */}
          {filteredBooks.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2 border-b border-[#c9a252]/20 pb-2">
                <Sparkles className="h-4 w-4 text-[#d4af62]" />
                <h3 className="font-serif-scripture text-lg font-semibold tracking-wide text-[#f6e8c3]">
                  {filter === 'OT'
                    ? 'Old Testament Worlds (39 Books)'
                    : filter === 'NT'
                      ? 'New Testament Worlds (27 Books)'
                      : 'All 66 Bible Book Worlds'}
                </h3>
                <span className="ml-auto text-[10px] uppercase tracking-[0.2em] text-[#9e8c6e]">
                  {filteredBooks.length} Showing · Each Includes All 5 Translations
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBooks.map((w) => {
                  const done = (completedDiscoveries[w.osis] ?? []).length;
                  const total = w.discoveries.length;
                  const pct = Math.round((Math.min(done, total) / total) * 100);
                  const visited = discoveredWorlds.includes(w.osis);
                  const isCurrent = activeBookWorldOsis === w.osis;
                  const chapters = CHAPTER_BY_OSIS[w.osis];

                  return (
                    <div
                      key={w.osis}
                      className={`flex flex-col overflow-hidden border transition ${
                        isCurrent
                          ? 'border-[#e6c473] bg-[#211710]'
                          : 'border-[#c9a252]/22 bg-[#18110c] hover:border-[#c9a252]/60'
                      }`}
                    >
                      {/* Procedural Sky & Landscape Preview Banner */}
                      <div
                        className="relative flex h-24 flex-col justify-between p-3"
                        style={{
                          background: `linear-gradient(180deg, ${w.palette.zenith} 0%, ${w.palette.mid} 55%, ${w.palette.horizon} 82%, ${w.palette.groundColor} 100%)`,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.18em]">
                          <span className="bg-black/50 px-2 py-0.5 text-[#f6e8c3]">
                            {w.testament === 'OT' ? 'Old' : 'New'} · {w.category}
                          </span>
                          {visited ? (
                            <span className="flex items-center gap-1 bg-black/55 px-1.5 py-0.5 text-[#a7dea9]">
                              <CheckCircle2 className="h-3 w-3" />
                              {pct}%
                            </span>
                          ) : (
                            chapters && (
                              <span className="bg-black/45 px-1.5 py-0.5 text-[#e9dec4]">
                                {chapters} {chapters === 1 ? 'Ch' : 'Chs'}
                              </span>
                            )
                          )}
                        </div>
                        <div className="flex items-end justify-between">
                          <span className="font-serif-scripture text-xl font-semibold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                            {w.name}
                          </span>
                          {w.isSymbolicTheme && (
                            <span
                              title="Symbolic poetic/visionary environment"
                              className="flex items-center gap-1 bg-black/50 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#f3dca4]"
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
                          <div className="text-xs font-medium text-[#edd6a0]">
                            {w.worldTitle}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#baa888]">
                            {w.description}
                          </p>

                          {/* Included Book + Progress */}
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            <span className="border border-[#c9a252]/25 bg-[#211811] px-2 py-0.5 text-[10px] text-[#e7d6b0]">
                              {w.name} (All {chapters ?? ''} Chapters)
                            </span>
                            <span className="border border-[#c9a252]/18 bg-[#1d150f] px-2 py-0.5 text-[10px] text-[#bba888]">
                              5 Translations
                            </span>
                          </div>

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
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
