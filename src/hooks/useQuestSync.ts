import { useEffect } from 'react';
import { evaluateAllQuests } from '../services/questService';
import { useAuthStore } from '../stores/useAuthStore';
import { useBibleStore } from '../stores/useBibleStore';
import { useProgressionStore } from '../stores/useProgressionStore';
import { useSettingsStore } from '../stores/useSettingsStore';

export function useQuestSync(): void {
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateBible = useBibleStore((s) => s.hydrate);
  const hydrateProgression = useProgressionStore((s) => s.hydrate);

  const bibleHydrated = useBibleStore((s) => s.hydrated);
  const progHydrated = useProgressionStore((s) => s.hydrated);

  const discoveredLen = useBibleStore((s) => s.discoveredBooks.length);
  const readLen = useBibleStore((s) => s.readChapters.length);
  const bookmarksLen = useBibleStore((s) => s.bookmarks.length);
  const searchesLen = useBibleStore((s) => s.searchedKeywords.length);
  const hiddenLen = useProgressionStore((s) => s.discoveredHiddenIds.length);
  const visitsLen = useProgressionStore((s) => s.visitedWorlds.length);
  const quizLen = useProgressionStore((s) => s.quizAttempts.length);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    void Promise.all([
      hydrateSettings(),
      hydrateBible(),
      hydrateProgression(),
    ]);
  }, [hydrateSettings, hydrateBible, hydrateProgression]);

  useEffect(() => {
    if (!bibleHydrated || !progHydrated) return;
    evaluateAllQuests();
  }, [
    bibleHydrated,
    progHydrated,
    discoveredLen,
    readLen,
    bookmarksLen,
    searchesLen,
    hiddenLen,
    visitsLen,
    quizLen,
  ]);

  // Debounced optional backend sync when signed in
  useEffect(() => {
    if (!user || !bibleHydrated || !progHydrated) return;
    const timer = window.setTimeout(() => {
      void useAuthStore.getState().syncProgressToServer();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [
    user,
    bibleHydrated,
    progHydrated,
    discoveredLen,
    readLen,
    bookmarksLen,
    hiddenLen,
    visitsLen,
    quizLen,
  ]);
}
