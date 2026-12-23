import React, { useState } from 'react';
import { BookOpen, Copy, Trash2, X } from 'lucide-react';
import { BOOK_BY_OSIS } from '../../data/bibleBooks';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';

export const FavoritesModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);

  const bookmarks = useBibleStore((s) => s.bookmarks);
  const highlights = useBibleStore((s) => s.highlights);
  const readingHistory = useBibleStore((s) => s.readingHistory);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const toggleBookmark = useBibleStore((s) => s.toggleBookmark);
  const setHighlight = useBibleStore((s) => s.setHighlight);

  const [tab, setTab] = useState<'bookmarks' | 'highlights' | 'history'>(
    'bookmarks',
  );

  if (activePanel !== 'favorites') return null;

  const highlightEntries = Object.values(highlights).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-full max-h-[88vh] w-full max-w-3xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              Personal Study Notebook
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              Favorites, Highlights &amp; History
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Favorites"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-[#c9a252]/15 bg-[#1d1510] px-6 text-xs">
          {(
            [
              { key: 'bookmarks', label: `Bookmarks (${bookmarks.length})` },
              { key: 'highlights', label: `Highlights (${highlightEntries.length})` },
              { key: 'history', label: `Reading History (${readingHistory.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`border-b-2 px-4 py-3 transition ${
                tab === item.key
                  ? 'border-[#c9a252] text-[#fbf6ec]'
                  : 'border-transparent text-[#b9a37d] hover:text-[#f3ebd9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {tab === 'bookmarks' && (
            <>
              {bookmarks.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#9e8c6e]">
                  No bookmarked verses yet. Click any verse in the Bible Reader
                  to bookmark it here.
                </p>
              ) : (
                bookmarks.map((b) => (
                  <div
                    key={b.id}
                    className="border border-[#c9a252]/20 bg-[#1d1510]/80 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#e1c685]">
                        {b.bookName} {b.chapter}:{b.verse} ({b.translation.toUpperCase()})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void navigator.clipboard.writeText(
                              `"${b.text}" — ${b.bookName} ${b.chapter}:${b.verse}`,
                            )
                          }
                          className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
                          title="Copy verse"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openBookReader(b.osis, b.chapter, b.verse)}
                          className="flex items-center gap-1 border border-[#c9a252]/30 px-2.5 py-1 text-[11px] hover:bg-[#c9a252]/15"
                        >
                          <BookOpen className="h-3 w-3 text-[#c9a252]" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark(b.osis, b.chapter, b.verse, b.text)
                          }
                          className="p-1.5 text-[#a87066] hover:text-red-300"
                          title="Remove bookmark"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 font-serif-scripture text-lg leading-relaxed text-[#ece0c9]">
                      {b.text}
                    </p>
                  </div>
                ))
              )}
            </>
          )}

          {tab === 'highlights' && (
            <>
              {highlightEntries.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#9e8c6e]">
                  No highlighted verses yet. Select any verse inside the Bible
                  Reader to add a highlight.
                </p>
              ) : (
                highlightEntries.map((hl) => {
                  const [osis, chStr, vStr] = hl.id.split(':');
                  const ch = Number.parseInt(chStr, 10);
                  const v = Number.parseInt(vStr, 10);
                  const meta = BOOK_BY_OSIS[osis];
                  return (
                    <div
                      key={hl.id}
                      className="flex items-center justify-between border border-[#c9a252]/20 bg-[#1d1510]/80 px-4 py-3"
                    >
                      <div>
                        <span className="text-sm font-medium text-[#f3ebd9]">
                          {meta?.name ?? osis} {ch}:{v}
                        </span>
                        <span className="ml-2 text-xs capitalize text-[#b9a37d]">
                          {hl.color} highlight
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openBookReader(osis, ch, v)}
                          className="border border-[#c9a252]/30 px-2.5 py-1 text-xs hover:bg-[#c9a252]/15"
                        >
                          Read
                        </button>
                        <button
                          type="button"
                          onClick={() => setHighlight(osis, ch, v, null)}
                          className="text-xs text-[#a87066] hover:text-red-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {tab === 'history' && (
            <>
              {readingHistory.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#9e8c6e]">
                  Your recent chapters will appear here as you read Scripture.
                </p>
              ) : (
                readingHistory.map((h) => (
                  <div
                    key={`${h.osis}-${h.chapter}-${h.timestamp}`}
                    className="flex items-center justify-between border border-[#c9a252]/20 bg-[#1d1510]/80 px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-[#f3ebd9]">
                        {h.bookName} Chapter {h.chapter}
                      </div>
                      <div className="text-[11px] text-[#9e8c6e]">
                        {h.translation.toUpperCase()} ·{' '}
                        {new Date(h.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBookReader(h.osis, h.chapter)}
                      className="border border-[#c9a252]/35 px-3 py-1 text-xs hover:bg-[#c9a252]/20"
                    >
                      Continue
                    </button>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
