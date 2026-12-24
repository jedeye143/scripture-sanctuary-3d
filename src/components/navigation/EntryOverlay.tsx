import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  HelpCircle,
  Library,
  Map,
  Search,
  Settings,
} from 'lucide-react';
import { BIBLICAL_WORLDS } from '../../data/worlds';
import { audioService } from '../../services/audioService';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import type { WorldId } from '../../types';

const PLACE_LABELS: Record<WorldId, string> = {
  library: 'Grand Library',
  eden: 'Garden of Eden',
  galilee: 'Shores of Galilee',
  ark: "Noah's Ark",
  calvary: 'Calvary & Tomb',
};

const PLACE_VERSE: Record<WorldId, string> = {
  library: '“Thy word is a lamp unto my feet, and a light unto my path.” — Psalm 119:105',
  eden: '“And the Lord God planted a garden eastward in Eden.” — Genesis 2:8',
  galilee: '“Peace, be still. And the wind ceased, and there was a great calm.” — Mark 4:39',
  ark: '“I do set my bow in the cloud, and it shall be for a token of a covenant.” — Genesis 9:13',
  calvary: '“He is not here: for he is risen, as he said.” — Matthew 28:6',
};

export const EntryOverlay: React.FC = () => {
  const hasEnteredWorld = useGameStore((s) => s.hasEnteredWorld);
  const currentWorld = useGameStore((s) => s.currentWorld);
  const activePanel = useGameStore((s) => s.activePanel);
  const setHasEnteredWorld = useGameStore((s) => s.setHasEnteredWorld);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const enterWorld = useGameStore((s) => s.enterWorld);

  const discoveredCount = useBibleStore((s) => s.discoveredBooks.length);
  const readingHistory = useBibleStore((s) => s.readingHistory);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const points = useProgressionStore((s) => s.points);
  const recordWorldVisit = useProgressionStore((s) => s.recordWorldVisit);

  const [selectedPlace, setSelectedPlace] = useState<WorldId>(currentWorld);

  useEffect(() => {
    setSelectedPlace(currentWorld);
  }, [currentWorld]);

  const visible = !hasEnteredWorld || activePanel === 'home';
  if (!visible) return null;

  const availablePlaces: WorldId[] = ['library', 'eden', 'galilee', 'ark', 'calvary'];

  const handleEnterPlace = (targetWorld: WorldId) => {
    audioService.unlockAndStartAmbient();
    setHasEnteredWorld(true);
    if (targetWorld !== 'library') {
      recordWorldVisit(targetWorld);
    }
    if (targetWorld !== currentWorld) {
      enterWorld(targetWorld, true);
    } else {
      setActivePanel('none');
    }
  };

  const latestReading = readingHistory[0];
  const selectedInfo = BIBLICAL_WORLDS[selectedPlace];

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-t from-[#0f0a07]/95 via-[#0f0a07]/42 to-[#0f0a07]/72 px-5 py-6 sm:px-12 sm:py-9 safe-pad">
      {/* Top Minimal Masthead */}
      <header className="flex items-center justify-between gap-4 border-b border-[#e8cfa0]/18 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rotate-45 bg-[#d4af62]" />
          <span className="font-serif-scripture text-sm sm:text-base tracking-[0.26em] uppercase text-[#f3e6cb]">
            BibleVerse World
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 text-[11px] tracking-[0.14em] uppercase text-[#d2c0a1]">
          <span className="hidden sm:inline">
            <strong className="font-medium text-[#edd18a]">{discoveredCount}</strong> / 66 Books
          </span>
          <span className="hidden sm:inline">
            <strong className="font-medium text-[#edd18a]">{points}</strong> Pts
          </span>
          <button
            type="button"
            onClick={() => {
              setHasEnteredWorld(true);
              setActivePanel('settings');
            }}
            className="flex items-center gap-1.5 text-[#cbb899] transition hover:text-[#faf1df] cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Center-Left Editorial Hero floating freely over the live 3D Sanctuary */}
      <main className="my-auto max-w-2xl py-6">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#d4af62]">
          Interactive 3D Scripture Sanctuary
        </p>

        <h1 className="mt-3 font-serif-scripture text-5xl sm:text-7xl font-medium leading-[0.98] tracking-tight text-[#fbf5e9] drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
          {PLACE_LABELS[selectedPlace]}
        </h1>

        <p className="mt-4 max-w-xl font-serif-scripture text-lg sm:text-xl italic leading-relaxed text-[#e8d9bd]/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          {PLACE_VERSE[selectedPlace]}
        </p>

        <p className="mt-2.5 text-xs sm:text-sm tracking-wide text-[#c7b597]">
          {selectedInfo.subtitle} · 5 Public-Domain Translations
        </p>

        {/* Refined Action Row — zero heavy box spam */}
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => handleEnterPlace(selectedPlace)}
            className="group flex items-center gap-3 bg-[#d4af62] px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#140e09] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition hover:bg-[#e5c478] active:scale-[0.99] cursor-pointer"
          >
            {hasEnteredWorld && selectedPlace === currentWorld
              ? `Resume ${PLACE_LABELS[selectedPlace]}`
              : `Enter ${PLACE_LABELS[selectedPlace]}`}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          {latestReading && (
            <button
              type="button"
              onClick={() => {
                setHasEnteredWorld(true);
                openBookReader(latestReading.osis, latestReading.chapter);
              }}
              className="flex items-center gap-2 border-b border-[#d4af62]/55 pb-1 text-xs sm:text-sm tracking-wide text-[#f2e5cb] transition hover:border-[#f2e5cb] hover:text-white cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#d4af62]" />
              Continue {latestReading.bookName} {latestReading.chapter}
            </button>
          )}
        </div>
      </main>

      {/* Bottom Architectural Hairline Destination Rail + Quiet Utility Bar */}
      <footer className="space-y-4">
        {/* Destination Tabs (subtle right-edge fade hints at horizontal scroll on narrow screens) */}
        <div className="relative border-b border-[#e8cfa0]/18">
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0f0a07] to-transparent sm:hidden" />
          <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar pb-2.5 pr-8 sm:pr-0">
          {availablePlaces.map((wid) => {
            const active = selectedPlace === wid;
            return (
              <button
                key={wid}
                type="button"
                onClick={() => setSelectedPlace(wid)}
                className={`relative shrink-0 whitespace-nowrap pb-2 font-serif-scripture text-base sm:text-lg tracking-wide transition cursor-pointer ${
                  active
                    ? 'text-[#faf1de]'
                    : 'text-[#b5a385] hover:text-[#e8d9bd]'
                }`}
              >
                {PLACE_LABELS[wid]}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[11px] h-[2px] bg-[#d4af62]" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              audioService.unlockAndStartAmbient();
              setHasEnteredWorld(true);
              setActivePanel('worlds');
            }}
            className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap pb-2 font-serif-scripture text-base sm:text-lg tracking-wide text-[#e5c478] transition hover:text-[#fff2cf] cursor-pointer"
          >
            <Map className="h-4 w-4" />
            All 66 Worlds
          </button>
          </div>
        </div>

        {/* Quiet Navigation & Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] tracking-[0.12em] uppercase text-[#c4b191]">
          <nav className="flex flex-wrap items-center gap-4 sm:gap-6">
            {[
              { label: '66 Books', panel: 'books' as const, icon: <Library className="h-3.5 w-3.5" /> },
              { label: 'Reader', panel: 'reader' as const, icon: <BookOpen className="h-3.5 w-3.5" /> },
              { label: 'Search', panel: 'search' as const, icon: <Search className="h-3.5 w-3.5" /> },
              { label: 'Quests', panel: 'quests' as const, icon: <Compass className="h-3.5 w-3.5" /> },
              { label: 'Quiz', panel: 'quiz' as const, icon: <HelpCircle className="h-3.5 w-3.5" /> },
            ].map((item) => (
              <button
                key={item.panel}
                type="button"
                onClick={() => {
                  audioService.unlockAndStartAmbient();
                  setHasEnteredWorld(true);
                  setActivePanel(item.panel);
                }}
                className="flex items-center gap-1.5 transition hover:text-[#fbf3e2] cursor-pointer"
              >
                <span className="text-[#d4af62]">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <span className="hidden md:inline text-[#9b896d]">
            WASD Move · Mouse Look · Space Jump · Shift Sprint · E Interact
          </span>
        </div>
      </footer>
    </div>
  );
};
