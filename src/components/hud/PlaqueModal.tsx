import React from 'react';
import { X, BookOpen } from 'lucide-react';
import { useGameStore } from '../../stores/useGameStore';
import { useBibleStore } from '../../stores/useBibleStore';
import { parseScriptureReference } from '../../services/bibleApi';

export const PlaqueModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const activePlaque = useGameStore((s) => s.activePlaque);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const openBookReader = useBibleStore((s) => s.openBookReader);

  if (activePanel !== 'plaque' || !activePlaque) return null;

  const parsedRef = parseScriptureReference(activePlaque.reference);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg border border-[#c9a252]/40 bg-[#19120e] p-8 shadow-2xl">
        <button
          type="button"
          onClick={() => setActivePanel('none')}
          className="absolute right-4 top-4 p-1.5 text-[#b9a37d] hover:text-[#f6efe2]"
          aria-label="Close inscription"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
          {activePlaque.reference}
        </div>
        <h2 className="mt-2 font-serif-scripture text-2xl font-semibold text-[#f6efe2]">
          {activePlaque.title}
        </h2>
        <div className="my-5 h-px bg-[#c9a252]/25" />
        <p className="whitespace-pre-line font-serif-scripture text-xl leading-relaxed text-[#ece0c9]">
          {activePlaque.body}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          {parsedRef && (
            <button
              type="button"
              onClick={() =>
                openBookReader(
                  parsedRef.osis,
                  parsedRef.chapter,
                  parsedRef.verseStart,
                )
              }
              className="flex items-center gap-2 border border-[#c9a252]/55 bg-[#c9a252]/15 px-4 py-2 text-xs font-medium text-[#f6efe2] hover:bg-[#c9a252]/25"
            >
              <BookOpen className="h-4 w-4 text-[#c9a252]" />
              Open Full Chapter
            </button>
          )}
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="border border-[#c9a252]/25 px-4 py-2 text-xs text-[#cbbba0] hover:bg-white/5"
          >
            Return to Library
          </button>
        </div>
      </div>
    </div>
  );
};
