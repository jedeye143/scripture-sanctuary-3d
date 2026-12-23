import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Compass, Map, Search, X } from 'lucide-react';
import { BIBLE_BOOKS } from '../../data/bibleBooks';
import { useBibleStore } from '../../stores/useBibleStore';
import { useBookWorldStore } from '../../stores/useBookWorldStore';
import { useGameStore } from '../../stores/useGameStore';
import type { BookCategory, Testament } from '../../types';

export const BooksCatalogModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const teleportInLibrary = useGameStore((s) => s.teleportInLibrary);

  const discoveredBooks = useBibleStore((s) => s.discoveredBooks);
  const readChapters = useBibleStore((s) => s.readChapters);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const enterBookWorld = useBookWorldStore((s) => s.enterBookWorld);

  const [testamentFilter, setTestamentFilter] = useState<'ALL' | Testament>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | BookCategory>('ALL');
  const [searchText, setSearchText] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(BIBLE_BOOKS.map((b) => b.category))),
    [],
  );

  const filteredBooks = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return BIBLE_BOOKS.filter((b) => {
      if (testamentFilter !== 'ALL' && b.testament !== testamentFilter) return false;
      if (categoryFilter !== 'ALL' && b.category !== categoryFilter) return false;
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !b.category.toLowerCase().includes(q) &&
        !b.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [testamentFilter, categoryFilter, searchText]);

  if (activePanel !== 'books') return null;

  const handleWalkToShelf = (
    pos: [number, number, number],
    rotY: number,
  ) => {
    // Stand cleanly 2.1m in front of the book facing it
    const forwardX = Math.sin(rotY);
    const forwardZ = Math.cos(rotY);
    const standX = pos[0] + forwardX * 2.1;
    const standZ = pos[2] + forwardZ * 2.1;
    // Yaw to look back toward the book (-forward)
    const lookYaw = Math.atan2(forwardX, forwardZ);
    teleportInLibrary([standX, 1.7, standZ], lookYaw);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-full max-h-[90vh] w-full max-w-5xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              The Canonical Archive · {discoveredBooks.length} of 66 Discovered
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              The 66 Books of the Bible
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Books Catalog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[#c9a252]/15 bg-[#1d1510] px-6 py-3">
          <div className="flex border border-[#c9a252]/25 text-xs">
            {(
              [
                { key: 'ALL', label: 'All (66)' },
                { key: 'OT', label: 'Old Testament (39)' },
                { key: 'NT', label: 'New Testament (27)' },
              ] as const
            ).map((tab, idx) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setTestamentFilter(tab.key);
                  setCategoryFilter('ALL');
                }}
                className={`px-3 py-1.5 ${
                  idx > 0 ? 'border-l border-[#c9a252]/20' : ''
                } ${
                  testamentFilter === tab.key
                    ? 'bg-[#c9a252]/20 text-[#fbf6ec]'
                    : 'text-[#cbbba0] hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'ALL' | BookCategory)
            }
            className="border border-[#c9a252]/25 bg-[#130e0b] px-2.5 py-1.5 text-xs text-[#f3ebd9] outline-none"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="relative ml-auto min-w-[180px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#c9a252]" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter book..."
              className="w-full border border-[#c9a252]/25 bg-[#130e0b] py-1.5 pl-8 pr-3 text-xs text-[#f3ebd9] placeholder:text-[#8c7b60] outline-none"
            />
          </div>
        </div>

        {/* Table / Archive List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#c9a252]/12 px-6 py-2">
          {filteredBooks.map((book) => {
            const isDiscovered = discoveredBooks.includes(book.osis);
            const chaptersDone = readChapters.filter((rc) =>
              rc.startsWith(`${book.osis}:`),
            ).length;

            return (
              <div
                key={book.osis}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-[#c9a252]">
                      #{book.id.toString().padStart(2, '0')}
                    </span>
                    <h3 className="font-serif-scripture text-lg font-semibold text-[#f6efe2]">
                      {book.name}
                    </h3>
                    <span className="border border-[#c9a252]/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[#cbbba0]">
                      {book.testament} · {book.category}
                    </span>
                    {isDiscovered && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#8ec198]">
                        <Check className="h-3 w-3" />
                        Discovered
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#b9a37d]">
                    {book.description}
                  </p>
                  <div className="mt-1 text-[11px] text-[#8e7d60]">
                    {book.shelfLabel} · {book.chapters} chapters · {chaptersDone}/
                    {book.chapters} read · Key verse: {book.keyVerseRef}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => enterBookWorld(book.osis)}
                    className="flex items-center gap-1.5 border border-[#c9a252]/40 bg-[#c9a252]/10 px-3 py-1.5 text-xs text-[#f2dfb0] hover:bg-[#c9a252]/22 cursor-pointer"
                  >
                    <Map className="h-3.5 w-3.5 text-[#c9a252]" />
                    Enter World
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      useBookWorldStore.getState().clearActiveBookWorld();
                      handleWalkToShelf(book.position, book.rotationY);
                    }}
                    className="flex items-center gap-1.5 border border-[#c9a252]/30 px-3 py-1.5 text-xs text-[#dfd3bc] hover:bg-white/5 cursor-pointer"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#c9a252]" />
                    Walk to Shelf
                  </button>
                  <button
                    type="button"
                    onClick={() => openBookReader(book.osis, 1)}
                    className="flex items-center gap-1.5 border border-[#c9a252]/55 bg-[#c9a252]/15 px-3 py-1.5 text-xs font-medium text-[#fbf6ec] hover:bg-[#c9a252]/25"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#c9a252]" />
                    Read
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
