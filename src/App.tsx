import React from 'react';
import { PlaqueModal } from './components/hud/PlaqueModal';
import { TouchControls } from './components/hud/TouchControls';
import { WorldHud } from './components/hud/WorldHud';
import { EntryOverlay } from './components/navigation/EntryOverlay';
import { ProfileModal } from './components/navigation/ProfileModal';
import { SettingsModal } from './components/navigation/SettingsModal';
import { ShareReviewModal } from './components/navigation/ShareReviewModal';
import { BibleQuizModal } from './components/quests/BibleQuizModal';
import { QuestsModal } from './components/quests/QuestsModal';
import { BibleReaderModal } from './components/reader/BibleReaderModal';
import { BooksCatalogModal } from './components/reader/BooksCatalogModal';
import { FavoritesModal } from './components/reader/FavoritesModal';
import { ScriptureSearchModal } from './components/reader/ScriptureSearchModal';
import { BookWorldsModal } from './components/worlds/BookWorldsModal';
import { BookWorldTransition } from './components/worlds/BookWorldTransition';
import { useQuestSync } from './hooks/useQuestSync';
import { WorldCanvas } from './scene/WorldCanvas';
import { useSettingsStore } from './stores/useSettingsStore';

export const App: React.FC = () => {
  useQuestSync();
  const uiScale = useSettingsStore((s) => s.uiScale);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#130e0b] text-[#f3ebd9]">
      {/* 3D Interactive Library & Biblical Worlds */}
      <WorldCanvas />

      {/* UI Layer (respecting user UI Scale) */}
      <div
        className="pointer-events-none fixed inset-0 z-20"
        style={{
          fontSize: `${uiScale * 100}%`,
        }}
      >
        <div className="pointer-events-auto">
          <WorldHud />
          <TouchControls />
          <EntryOverlay />
          <BibleReaderModal />
          <ScriptureSearchModal />
          <BooksCatalogModal />
          <BookWorldsModal />
          <FavoritesModal />
          <QuestsModal />
          <BibleQuizModal />
          <SettingsModal />
          <ProfileModal />
          <ShareReviewModal />
          <PlaqueModal />
          <BookWorldTransition />
        </div>
      </div>
    </main>
  );
};

export default App;
