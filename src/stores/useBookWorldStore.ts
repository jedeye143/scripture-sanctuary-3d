import { create } from 'zustand';
import { BOOK_WORLD_BY_OSIS } from '../data/bookWorlds';
import { audioService } from '../services/audioService';
import {
  loadPersistedState,
  loadSyncFromLocalStorage,
  savePersistedState,
} from '../services/storageService';
import { useGameStore } from './useGameStore';

const STORAGE_KEY = 'book_world_progress';

export interface PersistedBookWorldProgress {
  discoveredWorlds: string[];
  completedDiscoveries: Record<string, string[]>;
}

const DEFAULT_PERSISTED: PersistedBookWorldProgress = {
  discoveredWorlds: [],
  completedDiscoveries: {},
};

const syncSeed = loadSyncFromLocalStorage<PersistedBookWorldProgress>(
  STORAGE_KEY,
  DEFAULT_PERSISTED,
);

function persist(state: BookWorldState): void {
  const payload: PersistedBookWorldProgress = {
    discoveredWorlds: state.discoveredWorlds,
    completedDiscoveries: state.completedDiscoveries,
  };
  void savePersistedState(STORAGE_KEY, payload);
}

export interface WorldTransitionState {
  osis: string;
  name: string;
  worldTitle: string;
  accentColor: string;
  phase: 'entering' | 'returning';
}

interface BookWorldState extends PersistedBookWorldProgress {
  activeBookWorldOsis: string | null;
  transition: WorldTransitionState | null;
  hydrated: boolean;

  hydrate: () => Promise<void>;
  enterBookWorld: (osis: string) => void;
  exitBookWorldToLibrary: () => void;
  clearActiveBookWorld: () => void;
  markDiscoveryComplete: (osis: string, discoveryId: string) => boolean;
  getWorldProgress: (osis: string) => {
    discovered: boolean;
    done: number;
    total: number;
    pct: number;
  };
}

let transitionTimerA: number | null = null;
let transitionTimerB: number | null = null;

function clearTransitionTimers(): void {
  if (transitionTimerA !== null) {
    window.clearTimeout(transitionTimerA);
    transitionTimerA = null;
  }
  if (transitionTimerB !== null) {
    window.clearTimeout(transitionTimerB);
    transitionTimerB = null;
  }
}

export const useBookWorldStore = create<BookWorldState>((set, get) => ({
  ...DEFAULT_PERSISTED,
  ...syncSeed,
  activeBookWorldOsis: null,
  transition: null,
  hydrated: false,

  hydrate: async () => {
    const data = await loadPersistedState<PersistedBookWorldProgress>(
      STORAGE_KEY,
      DEFAULT_PERSISTED,
    );
    set({
      ...DEFAULT_PERSISTED,
      ...data,
      hydrated: true,
    });
  },

  enterBookWorld: (osis) => {
    const cfg = BOOK_WORLD_BY_OSIS[osis];
    if (!cfg) return;
    clearTransitionTimers();

    audioService.unlockAndStartAmbient();
    audioService.playInteract();

    set({
      transition: {
        osis: cfg.osis,
        name: cfg.name,
        worldTitle: cfg.worldTitle,
        accentColor: cfg.palette.accentColor,
        phase: 'entering',
      },
    });

    const game = useGameStore.getState();
    game.setHasEnteredWorld(true);
    game.setActivePanel('none');

    // Swap 3D world under smooth fade veil
    transitionTimerA = window.setTimeout(() => {
      const prevDiscovered = get().discoveredWorlds;
      const isNew = !prevDiscovered.includes(osis);
      const nextDiscovered = isNew ? [...prevDiscovered, osis] : prevDiscovered;

      set({
        activeBookWorldOsis: osis,
        discoveredWorlds: nextDiscovered,
      });
      persist(get());

      // Spawn cleanly facing the center landmark
      useGameStore.getState().teleportInLibrary([0, 1.7, 13.5], 0);
      if (isNew) {
        useGameStore.getState().pushNotification({
          kind: 'world',
          title: `Entered ${cfg.name} World`,
          subtitle: cfg.worldTitle,
        });
      }

      transitionTimerB = window.setTimeout(() => {
        set({ transition: null });
      }, 420);
    }, 320);
  },

  exitBookWorldToLibrary: () => {
    clearTransitionTimers();
    audioService.playInteract();

    set({
      transition: {
        osis: 'library',
        name: 'Grand Scripture Library',
        worldTitle: 'Returning to the Central Sanctuary Hub',
        accentColor: '#c9a252',
        phase: 'returning',
      },
    });

    useGameStore.getState().setActivePanel('none');

    transitionTimerA = window.setTimeout(() => {
      set({ activeBookWorldOsis: null });
      useGameStore.getState().enterWorld('library', false);

      transitionTimerB = window.setTimeout(() => {
        set({ transition: null });
      }, 380);
    }, 280);
  },

  clearActiveBookWorld: () => set({ activeBookWorldOsis: null }),

  markDiscoveryComplete: (osis, discoveryId) => {
    const cur = get().completedDiscoveries[osis] ?? [];
    if (cur.includes(discoveryId)) return false;

    const nextMap = {
      ...get().completedDiscoveries,
      [osis]: [...cur, discoveryId],
    };
    set({ completedDiscoveries: nextMap });
    persist(get());
    return true;
  },

  getWorldProgress: (osis) => {
    const cfg = BOOK_WORLD_BY_OSIS[osis];
    const total = cfg?.discoveries.length ?? 3;
    const done = (get().completedDiscoveries[osis] ?? []).length;
    const discovered = get().discoveredWorlds.includes(osis);
    const pct = total > 0 ? Math.round((Math.min(done, total) / total) * 100) : 0;
    return { discovered, done, total, pct };
  },
}));
