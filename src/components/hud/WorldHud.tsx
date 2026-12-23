import React, { useMemo } from 'react';
import {
  BookOpen,
  Compass,
  Heart,
  HelpCircle,
  Home,
  Library,
  Search,
  Settings,
  Share2,
  User,
  Eye,
  EyeOff,
} from 'lucide-react';
import { QUEST_DEFINITIONS } from '../../data/quests';
import { BIBLICAL_WORLDS } from '../../data/worlds';
import { audioService } from '../../services/audioService';
import { interactWithWorldBook } from '../../utils/bookInteraction';
import { useBibleStore } from '../../stores/useBibleStore';
import { Map } from 'lucide-react';
import { BOOK_WORLD_BY_OSIS } from '../../data/bookWorlds';
import { useBookWorldStore } from '../../stores/useBookWorldStore';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import type { ActivePanel } from '../../types';

export const WorldHud: React.FC = () => {
  const hasEnteredWorld = useGameStore((s) => s.hasEnteredWorld);
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const pointerLocked = useGameStore((s) => s.pointerLocked);
  const interactTarget = useGameStore((s) => s.interactTarget);
  const notifications = useGameStore((s) => s.notifications);
  const currentWorld = useGameStore((s) => s.currentWorld);
  const fps = useGameStore((s) => s.fps);
  const enterWorld = useGameStore((s) => s.enterWorld);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const openPlaque = useGameStore((s) => s.openPlaque);
  const recordHiddenDiscovery = useProgressionStore((s) => s.recordHiddenDiscovery);
  const recordWorldVisit = useProgressionStore((s) => s.recordWorldVisit);
  const pushNotification = useGameStore((s) => s.pushNotification);
  const unlockedWorlds = useProgressionStore((s) => s.unlockedWorlds);
  const activeBookWorldOsis = useBookWorldStore((s) => s.activeBookWorldOsis);
  const exitBookWorldToLibrary = useBookWorldStore(
    (s) => s.exitBookWorldToLibrary,
  );
  const activeBookWorld = activeBookWorldOsis
    ? BOOK_WORLD_BY_OSIS[activeBookWorldOsis]
    : null;

  const activeQuestId = useProgressionStore((s) => s.activeQuestId);
  const quests = useProgressionStore((s) => s.quests);
  const discoveredCount = useBibleStore((s) => s.discoveredBooks.length);

  const showHud = useSettingsStore((s) => s.showHud);
  const showFps = useSettingsStore((s) => s.showFps);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const activeQuest = useMemo(
    () => QUEST_DEFINITIONS.find((q) => q.id === activeQuestId) ?? null,
    [activeQuestId],
  );
  const activeQuestState = activeQuest ? quests[activeQuest.id] : undefined;

  if (!hasEnteredWorld) return null;

  const navButtons: Array<{
    panel: ActivePanel;
    label: string;
    icon: React.ReactNode;
  }> = [
    { panel: 'home', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
    { panel: 'search', label: 'Search', icon: <Search className="h-3.5 w-3.5" /> },
    { panel: 'reader', label: 'Reader', icon: <BookOpen className="h-3.5 w-3.5" /> },
    { panel: 'books', label: '66 Books', icon: <Library className="h-3.5 w-3.5" /> },
    { panel: 'worlds', label: '66 Worlds', icon: <Map className="h-3.5 w-3.5" /> },
    { panel: 'quests', label: 'Quests', icon: <Compass className="h-3.5 w-3.5" /> },
    { panel: 'quiz', label: 'Quiz', icon: <HelpCircle className="h-3.5 w-3.5" /> },
    { panel: 'favorites', label: 'Favorites', icon: <Heart className="h-3.5 w-3.5" /> },
    { panel: 'share', label: 'Praise', icon: <Share2 className="h-3.5 w-3.5" /> },
    { panel: 'settings', label: 'Settings', icon: <Settings className="h-3.5 w-3.5" /> },
    { panel: 'profile', label: 'Profile', icon: <User className="h-3.5 w-3.5" /> },
  ];

  // Fallback click-to-interact handler for accessibility & touch users
  const handleManualInteract = () => {
    if (!interactTarget) return;
    audioService.unlockAndStartAmbient();
    audioService.playInteract();

    if (interactTarget.type === 'book' && interactTarget.osis) {
      if (interactTarget.worldPos) {
        interactWithWorldBook({
          id: interactTarget.id,
          osis: interactTarget.osis,
          bookName: interactTarget.title,
          color: interactTarget.bookColor ?? '#5b2a1e',
          chapter: interactTarget.chapter ?? 1,
          translation: interactTarget.translation,
          worldPos: interactTarget.worldPos,
          rotationY: interactTarget.worldRotationY ?? 0,
          kind: interactTarget.bookKind ?? 'shelf',
        });
      } else {
        openBookReader(
          interactTarget.osis,
          interactTarget.chapter ?? 1,
          undefined,
          interactTarget.translation,
        );
      }
      return;
    }
    if (interactTarget.type === 'lectern') {
      if (interactTarget.worldPos) {
        interactWithWorldBook({
          id: interactTarget.id,
          osis: 'John',
          bookName: 'Holy Bible',
          color: interactTarget.bookColor ?? '#4e2118',
          chapter: 1,
          verse: 1,
          worldPos: interactTarget.worldPos,
          rotationY: interactTarget.worldRotationY ?? 0,
          kind: 'lectern',
        });
      } else {
        openBookReader('John', 1, 1);
      }
      return;
    }
    if (interactTarget.type === 'quiz') {
      setActivePanel('quiz');
      return;
    }
    if (interactTarget.type === 'worlds_catalog') {
      setActivePanel('worlds');
      return;
    }
    if (interactTarget.type === 'hidden_scroll' && interactTarget.discoveryId) {
      recordHiddenDiscovery(interactTarget.discoveryId);
      openPlaque({
        title: interactTarget.title,
        reference: interactTarget.subtitle ?? 'Hidden Scripture',
        body: 'Thy word is a lamp unto my feet, and a light unto my path.',
      });
      return;
    }
    if (interactTarget.type === 'portal' && interactTarget.worldId) {
      const targetWorld = interactTarget.worldId;
      if (targetWorld !== 'library' && !unlockedWorlds.includes(targetWorld)) {
        pushNotification({
          kind: 'info',
          title: 'Portal Locked',
          subtitle: 'Complete prerequisite quests to unlock this world.',
        });
        return;
      }
      if (targetWorld !== 'library') {
        recordWorldVisit(targetWorld);
      }
      enterWorld(targetWorld, targetWorld !== 'library');
      return;
    }
    if (interactTarget.type === 'world_plaque') {
      openPlaque({
        title: interactTarget.plaqueTitle ?? interactTarget.title,
        reference: interactTarget.plaqueRef ?? interactTarget.subtitle ?? '',
        body:
          interactTarget.plaqueBody ??
          'Read the full passage in the Bible Reader to explore its context.',
      });
    }
  };

  if (!showHud && activePanel === 'none') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20">
        <button
          type="button"
          onClick={() => updateSettings({ showHud: true })}
          className="pointer-events-auto fixed top-4 right-4 flex items-center gap-1.5 border border-[#c9a252]/30 bg-[#16100c]/80 px-3 py-1.5 text-xs text-[#e7dcc5] transition hover:border-[#c9a252]/60"
        >
          <Eye className="h-3.5 w-3.5 text-[#c9a252]" />
          Show HUD
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-5 safe-pad">
      {/* TOP BAR (stacks cleanly on narrow phones, splits left/right on tablets & desktop) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        {/* Top-Left: Brand + World Switcher + Current Quest Objective */}
        <div className="pointer-events-auto flex flex-col gap-1.5 sm:gap-2 w-full sm:w-auto sm:max-w-sm">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 border border-[#c9a252]/25 bg-[#16100c]/88 px-3 py-1.5 sm:px-3.5 sm:py-2 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setActivePanel('home')}
              className="text-left group"
            >
              <div className="font-serif-scripture text-sm sm:text-base font-semibold tracking-wide text-[#f6efe2] group-hover:text-[#d7b973] transition">
                BibleVerse World
              </div>
              <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#b9a37d]">
                {activeBookWorld
                  ? `${activeBookWorld.name} · ${activeBookWorld.worldTitle}`
                  : `${BIBLICAL_WORLDS[currentWorld].name} · ${discoveredCount}/66`}
              </div>
            </button>

            <div className="flex max-w-full items-center overflow-x-auto no-scrollbar border border-[#c9a252]/25 bg-[#120d0a]/85 text-[10px] sm:text-[11px]">
              {(['library', 'eden', 'galilee', 'ark', 'calvary'] as const).map(
                (wid, idx) => {
                  const active = !activeBookWorld && currentWorld === wid;
                  const label =
                    wid === 'library'
                      ? 'Library'
                      : wid === 'eden'
                        ? 'Eden'
                        : wid === 'galilee'
                          ? 'Galilee'
                          : wid === 'ark'
                            ? 'Ark'
                            : 'Calvary';
                  return (
                    <button
                      key={wid}
                      type="button"
                      onClick={() => {
                        if (!activeBookWorld && currentWorld === wid) return;
                        audioService.unlockAndStartAmbient();
                        audioService.playInteract();
                        if (activeBookWorld) {
                          if (wid === 'library') {
                            exitBookWorldToLibrary();
                            return;
                          }
                          useBookWorldStore.getState().clearActiveBookWorld();
                        }
                        if (wid !== 'library') {
                          recordWorldVisit(wid);
                        }
                        enterWorld(wid, wid !== 'library');
                      }}
                    className={`px-2.5 py-1 transition cursor-pointer ${
                      idx > 0 ? 'border-l border-[#c9a252]/20' : ''
                    } ${
                      active
                        ? 'bg-[#c9a252]/25 text-[#f6e8c3] font-medium'
                        : 'text-[#bca988] hover:bg-white/5 hover:text-[#f6efe2]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeQuest && activePanel === 'none' && (
            <button
              type="button"
              onClick={() => setActivePanel('quests')}
              className="hidden sm:block border border-[#c9a252]/20 bg-[#16100c]/75 px-3.5 py-2 text-left transition hover:border-[#c9a252]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#c9a252]">
                  Active Quest
                </span>
                {activeQuestState && (
                  <span className="text-[11px] text-[#cbbba0]">
                    {activeQuestState.progress}/{activeQuest.requiredCount}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#f2e8d4]">
                {activeQuest.title}
              </div>
              <div className="text-[11px] leading-snug text-[#bca888]">
                {activeQuest.objective}
              </div>
            </button>
          )}
        </div>

        {/* Top-Right: Clean Navigation & Utilities (horizontally scrollable on small phones) */}
        <div className="pointer-events-auto flex w-full sm:w-auto flex-col items-stretch sm:items-end gap-1.5 sm:gap-2">
          <div className="flex items-center justify-start sm:justify-end overflow-x-auto no-scrollbar border border-[#c9a252]/25 bg-[#16100c]/88 backdrop-blur-sm">
            {navButtons.map((btn, idx) => (
              <button
                key={btn.panel}
                type="button"
                onClick={() => setActivePanel(btn.panel)}
                className={`flex shrink-0 items-center gap-1.5 px-2.5 py-2 text-xs transition ${
                  idx > 0 ? 'border-l border-[#c9a252]/15' : ''
                } ${
                  activePanel === btn.panel
                    ? 'bg-[#c9a252]/20 text-[#f8efd9]'
                    : 'text-[#d8cab0] hover:bg-white/5 hover:text-[#f8efd9]'
                }`}
                title={btn.label}
              >
                <span className="text-[#c9a252]">{btn.icon}</span>
                <span className="hidden md:inline">{btn.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => updateSettings({ showHud: false })}
              className="shrink-0 border-l border-[#c9a252]/15 px-2.5 py-2 text-[#a79578] hover:text-[#f6efe2]"
              title="Hide HUD"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
          </div>

          {showFps && (
            <div className="border border-[#c9a252]/20 bg-[#16100c]/80 px-2.5 py-0.5 text-[11px] font-mono text-[#c9a252]">
              {fps} FPS
            </div>
          )}
        </div>
      </div>

      {/* CENTER CROSSHAIR + CONTEXTUAL INTERACTION PROMPT */}
      {activePanel === 'none' && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          {/* Minimal crosshair */}
          <div
            className={`h-1.5 w-1.5 rounded-full transition-all duration-150 ${
              interactTarget
                ? 'scale-150 bg-[#e6c473] shadow-[0_0_8px_rgba(230,196,115,0.8)]'
                : 'bg-[#f6efe2]/75'
            }`}
          />

          {/* Contextual Prompt */}
          {interactTarget && (
            <button
              type="button"
              onClick={handleManualInteract}
              className="pointer-events-auto absolute top-[55%] flex flex-col items-center border border-[#c9a252]/45 bg-[#16100c]/90 px-4 py-2 text-center shadow-lg transition hover:border-[#c9a252]"
            >
              <span className="text-xs font-medium tracking-wide text-[#f6efe2]">
                {interactTarget.prompt}
              </span>
              {interactTarget.subtitle && (
                <span className="mt-0.5 text-[11px] text-[#c7b38f]">
                  {interactTarget.subtitle}
                </span>
              )}
            </button>
          )}

          {/* Pointer Lock Subtle Desktop Guidance */}
          {!pointerLocked && !interactTarget && (
            <div className="hidden md:block absolute top-[56%] border border-[#c9a252]/25 bg-[#16100c]/75 px-3.5 py-1.5 text-[11px] tracking-wide text-[#d8cab0]">
              Click inside the library to look around · Press <span className="text-[#e1c685]">ESC</span> to release cursor
            </div>
          )}
        </div>
      )}

      {/* BOTTOM BAR */}
      <div className="flex items-end justify-between gap-4">
        {/* Bottom-Left: Subtle Movement Hints (fades when pointer locked) */}
        <div
          className={`hidden sm:flex items-center gap-3 border border-[#c9a252]/20 bg-[#16100c]/75 px-3.5 py-2 text-[11px] text-[#cbbba0] transition-opacity duration-300 ${
            pointerLocked ? 'opacity-45' : 'opacity-95'
          }`}
        >
          <span>
            <strong className="text-[#e1c685] font-medium">WASD</strong> Move
          </span>
          <span className="text-[#c9a252]/35">|</span>
          <span>
            <strong className="text-[#e1c685] font-medium">Shift</strong> Sprint
          </span>
          <span className="text-[#c9a252]/35">|</span>
          <span>
            <strong className="text-[#e1c685] font-medium">Space</strong> Jump
          </span>
          <span className="text-[#c9a252]/35">|</span>
          <span>
            <strong className="text-[#e1c685] font-medium">E</strong> Interact
          </span>
          <span className="text-[#c9a252]/35">|</span>
          <span>
            <strong className="text-[#e1c685] font-medium">ESC</strong> Pause
          </span>
        </div>

        {/* Bottom-Right: Scripture / Quest / Book Notifications */}
        <div className="ml-auto flex flex-col items-end gap-2 max-w-xs sm:max-w-sm">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="pointer-events-auto border border-[#c9a252]/40 bg-[#19120e]/92 px-4 py-2.5 shadow-xl backdrop-blur-sm"
            >
              <div className="text-[10px] uppercase tracking-[0.16em] text-[#c9a252]">
                {n.kind === 'quest'
                  ? 'Quest Completed'
                  : n.kind === 'book'
                    ? 'Book Discovered'
                    : n.kind === 'world'
                      ? 'Biblical World'
                      : 'Scripture Notice'}
              </div>
              <div className="mt-0.5 font-serif-scripture text-sm font-semibold text-[#f6efe2]">
                {n.title}
              </div>
              <div className="text-xs text-[#cbbba0]">{n.subtitle}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
