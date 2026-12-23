import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  HelpCircle,
  Library,
  Map,
  MapPin,
  Search,
  Settings,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { BIBLICAL_WORLDS } from '../../data/worlds';
import { audioService } from '../../services/audioService';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import type { WorldId } from '../../types';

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
    <div className="fixed inset-0 z-30 flex items-start sm:items-center justify-center overflow-y-auto bg-gradient-to-b from-[#130e0b]/85 via-[#130e0b]/72 to-[#130e0b]/92 p-3 sm:p-6 safe-pad backdrop-blur-[2px]">
      <div className="my-auto w-full max-w-3xl border border-[#c9a252]/35 bg-[#16100c]/94 p-5 sm:p-10 shadow-2xl">
        <div className="text-[11px] uppercase tracking-[0.26em] text-[#c9a252]">
          Interactive 3D Scripture Sanctuary
        </div>

        <h1 className="mt-2.5 font-serif-scripture text-4xl sm:text-5xl font-semibold tracking-tight text-[#f6efe2]">
          BibleVerse World
        </h1>

        <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#cbbba0]">
          Walk through the Grand Library of Scripture, explore all sixty-six
          books across the Old and New Testament halls, read public-domain
          translations, and visit scenic biblical places.
        </p>

        {/* Choose Place to Explore */}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#b9a176]">
            <MapPin className="h-3 w-3 text-[#c9a252]" />
            Choose Place to Explore
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {availablePlaces.map((wid) => {
              const info = BIBLICAL_WORLDS[wid];
              const isSelected = selectedPlace === wid;
              return (
                <button
                  key={wid}
                  type="button"
                  onClick={() => setSelectedPlace(wid)}
                  className={`border px-3.5 py-2.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#c9a252] bg-[#c9a252]/16 text-[#fbf6ec]'
                      : 'border-[#c9a252]/22 bg-[#1c140f]/75 text-[#d4c4a8] hover:border-[#c9a252]/55 hover:bg-[#231912]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-serif-scripture text-base font-semibold tracking-wide">
                      {wid === 'eden'
                        ? 'Garden of Eden'
                        : wid === 'library'
                          ? 'Grand Library'
                          : wid === 'galilee'
                            ? 'Shores of Galilee'
                            : wid === 'ark'
                              ? "Noah's Ark"
                              : 'Golgotha & Tomb'}
                    </span>
                    {wid === 'eden' && (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#9fc98d]" />
                    )}
                    {wid === 'galilee' && (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#7bb5cc]" />
                    )}
                    {wid === 'ark' && (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d9a05b]" />
                    )}
                    {wid === 'calvary' && (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#e0a960]" />
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-[#b09d7e]">
                    {info.subtitle}
                  </div>
                </button>
              );
            })}

            {/* Direct Gateway to All 66 Unique Book Worlds */}
            <button
              type="button"
              onClick={() => {
                audioService.unlockAndStartAmbient();
                setHasEnteredWorld(true);
                setActivePanel('worlds');
              }}
              className="border border-[#c9a252]/45 bg-gradient-to-br from-[#2a1d13] via-[#1c1614] to-[#1a2230] px-3.5 py-2.5 text-left transition hover:border-[#e6c46d] hover:brightness-110 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-serif-scripture text-base font-semibold tracking-wide text-[#f7e7be]">
                  All 66 Worlds
                </span>
                <Map className="h-3.5 w-3.5 shrink-0 text-[#e6c46d]" />
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-[#c7b38e]">
                Sinai, Babylon, Psalms, Rome & New Jerusalem
              </div>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-6 border-y border-[#c9a252]/20 py-3 text-xs text-[#cbbba0]">
          <div>
            <span className="text-[#e1c685] font-medium">{discoveredCount} / 66</span>{' '}
            Books Discovered
          </div>
          <div>
            <span className="text-[#e1c685] font-medium">{points}</span>{' '}
            Exploration Points
          </div>
          <div>
            <span className="text-[#e1c685] font-medium">5</span>{' '}
            Verified Translations
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleEnterPlace(selectedPlace)}
            className="flex items-center gap-2.5 border border-[#c9a252] bg-[#c9a252]/20 px-6 py-3 text-sm font-medium tracking-wide text-[#fbf6ec] transition hover:bg-[#c9a252]/32 cursor-pointer"
          >
            {hasEnteredWorld && selectedPlace === currentWorld
              ? `Resume ${selectedPlace === 'eden' ? 'Garden of Eden' : 'Exploring'}`
              : `Enter ${selectedPlace === 'eden' ? 'Garden of Eden' : selectedInfo.name}`}
            <ArrowRight className="h-4 w-4 text-[#e1c685]" />
          </button>

          {latestReading && (
            <button
              type="button"
              onClick={() => {
                setHasEnteredWorld(true);
                openBookReader(latestReading.osis, latestReading.chapter);
              }}
              className="flex items-center gap-2 border border-[#c9a252]/35 px-4 py-3 text-sm text-[#e7dcc5] transition hover:bg-white/5 cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#c9a252]" />
              Continue {latestReading.bookName} {latestReading.chapter}
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-6 gap-2 border-t border-[#c9a252]/20 pt-5">
          {[
            { label: '66 Books', panel: 'books' as const, icon: <Library className="h-4 w-4" /> },
            { label: '66 Worlds', panel: 'worlds' as const, icon: <Map className="h-4 w-4" /> },
            { label: 'Bible Reader', panel: 'reader' as const, icon: <BookOpen className="h-4 w-4" /> },
            { label: 'Search', panel: 'search' as const, icon: <Search className="h-4 w-4" /> },
            { label: 'Quests', panel: 'quests' as const, icon: <Compass className="h-4 w-4" /> },
            { label: 'Quiz', panel: 'quiz' as const, icon: <HelpCircle className="h-4 w-4" /> },
          ].map((item) => (
            <button
              key={item.panel}
              type="button"
              onClick={() => {
                audioService.unlockAndStartAmbient();
                setHasEnteredWorld(true);
                setActivePanel(item.panel);
              }}
              className="flex items-center justify-center gap-1.5 whitespace-nowrap border border-[#c9a252]/20 bg-[#1c140f]/75 px-2.5 py-2.5 text-xs text-[#dfd3bc] transition hover:border-[#c9a252]/50 hover:text-[#fbf6ec] cursor-pointer"
            >
              <span className="text-[#c9a252]">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[11px] text-[#9e8c6e]">
          <span className="hidden sm:inline">WASD Move · Mouse Look · Space Jump · Shift Sprint · E Interact</span>
          <span className="sm:hidden">Joystick Move · Drag Look · Tap Interact</span>
          <button
            type="button"
            onClick={() => {
              setHasEnteredWorld(true);
              setActivePanel('settings');
            }}
            className="flex items-center gap-1 self-start sm:self-auto hover:text-[#e1c685]"
          >
            <Settings className="h-3.5 w-3.5" />
            Settings
          </button>
        </div>
      </div>
    </div>
  );
};
