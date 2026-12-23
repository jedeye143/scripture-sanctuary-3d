import { audioService } from '../services/audioService';
import { fetchBibleChapter } from '../services/bibleApi';
import { useBibleStore } from '../stores/useBibleStore';
import { useGameStore, type ReachingBookTarget } from '../stores/useGameStore';
import { useSettingsStore } from '../stores/useSettingsStore';

/**
 * Triggers the real-life in-world 3D reach & pickup animation for any library book
 * or lectern, while pre-fetching the target Scripture chapter in parallel.
 */
export function interactWithWorldBook(target: ReachingBookTarget): void {
  const game = useGameStore.getState();
  if (game.reachingBook || game.activePanel !== 'none') return;

  audioService.unlockAndStartAmbient();
  audioService.playInteract();

  const translation = target.translation ?? useBibleStore.getState().translation;
  void fetchBibleChapter(translation, target.osis, target.chapter).catch(
    () => {},
  );

  if (useSettingsStore.getState().reducedMotion) {
    useBibleStore
      .getState()
      .openBookReader(
        target.osis,
        target.chapter,
        target.verse,
        target.translation,
      );
    return;
  }

  game.beginBookReach(target);
}
