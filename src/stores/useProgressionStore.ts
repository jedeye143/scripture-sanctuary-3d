import { create } from 'zustand';
import type {
  QuestRuntimeState,
  QuizAttemptSummary,
  WorldId,
} from '../types';
import { QUEST_DEFINITIONS } from '../data/quests';
import {
  loadPersistedState,
  loadSyncFromLocalStorage,
  savePersistedState,
} from '../services/storageService';

const PROGRESSION_KEY = 'progression';

export interface PersistedProgression {
  quests: Record<string, QuestRuntimeState>;
  activeQuestId: string | null;
  points: number;
  badges: string[];
  titles: string[];
  unlockedWorlds: WorldId[];
  visitedWorlds: WorldId[];
  discoveredHiddenIds: string[];
  quizAttempts: QuizAttemptSummary[];
}

function buildInitialQuests(): Record<string, QuestRuntimeState> {
  const out: Record<string, QuestRuntimeState> = {};
  for (const def of QUEST_DEFINITIONS) {
    out[def.id] = {
      id: def.id,
      status: def.prerequisiteIds.length === 0 ? 'available' : 'locked',
      progress: 0,
    };
  }
  return out;
}

const DEFAULT_PROGRESSION: PersistedProgression = {
  quests: buildInitialQuests(),
  activeQuestId: 'discover-genesis',
  points: 0,
  badges: [],
  titles: ['Library Pilgrim'],
  unlockedWorlds: ['library', 'eden', 'galilee', 'ark', 'calvary'],
  visitedWorlds: ['library'],
  discoveredHiddenIds: [],
  quizAttempts: [],
};

interface ProgressionState extends PersistedProgression {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  startQuest: (questId: string) => void;
  recordHiddenDiscovery: (discoveryId: string) => boolean;
  recordWorldVisit: (worldId: WorldId) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttemptSummary, 'id' | 'timestamp'>) => void;
  applyEvaluatedState: (next: Partial<PersistedProgression>) => void;
  replaceAllProgression: (data: Partial<PersistedProgression>) => void;
}

const syncSeed = loadSyncFromLocalStorage<PersistedProgression>(
  PROGRESSION_KEY,
  DEFAULT_PROGRESSION,
);

function saveProgression(state: ProgressionState): void {
  const payload: PersistedProgression = {
    quests: state.quests,
    activeQuestId: state.activeQuestId,
    points: state.points,
    badges: state.badges,
    titles: state.titles,
    unlockedWorlds: state.unlockedWorlds,
    visitedWorlds: state.visitedWorlds,
    discoveredHiddenIds: state.discoveredHiddenIds,
    quizAttempts: state.quizAttempts,
  };
  void savePersistedState(PROGRESSION_KEY, payload);
}

export const useProgressionStore = create<ProgressionState>((set, get) => ({
  ...DEFAULT_PROGRESSION,
  ...syncSeed,
  quests: { ...buildInitialQuests(), ...(syncSeed.quests || {}) },
  unlockedWorlds: Array.from(
    new Set<WorldId>([
      'library',
      'eden',
      'galilee',
      'ark',
      'calvary',
      ...(syncSeed.unlockedWorlds ?? []),
    ]),
  ),
  hydrated: false,

  hydrate: async () => {
    const data = await loadPersistedState<PersistedProgression>(
      PROGRESSION_KEY,
      DEFAULT_PROGRESSION,
    );
    set({
      ...DEFAULT_PROGRESSION,
      ...data,
      quests: { ...buildInitialQuests(), ...(data.quests || {}) },
      unlockedWorlds: Array.from(
        new Set<WorldId>([
          'library',
          'eden',
          'galilee',
          'ark',
          'calvary',
          ...(data.unlockedWorlds ?? []),
        ]),
      ),
      hydrated: true,
    });
  },

  startQuest: (questId) => {
    const current = get().quests[questId];
    if (!current || current.status === 'locked' || current.status === 'completed') {
      return;
    }
    set((state) => ({
      activeQuestId: questId,
      quests: {
        ...state.quests,
        [questId]: {
          ...current,
          status: 'in_progress',
        },
      },
    }));
    saveProgression(get());
  },

  recordHiddenDiscovery: (discoveryId) => {
    const existing = get().discoveredHiddenIds;
    if (existing.includes(discoveryId)) return false;
    set({ discoveredHiddenIds: [...existing, discoveryId] });
    saveProgression(get());
    return true;
  },

  recordWorldVisit: (worldId) => {
    const existing = get().visitedWorlds;
    if (existing.includes(worldId)) return;
    set({ visitedWorlds: [...existing, worldId] });
    saveProgression(get());
  },

  recordQuizAttempt: (attempt) => {
    const summary: QuizAttemptSummary = {
      ...attempt,
      id: `${Date.now()}`,
      timestamp: Date.now(),
    };
    set((state) => ({
      quizAttempts: [summary, ...state.quizAttempts].slice(0, 30),
    }));
    saveProgression(get());
  },

  applyEvaluatedState: (next) => {
    set((state) => ({ ...state, ...next }));
    saveProgression(get());
  },

  replaceAllProgression: (data) => {
    set((state) => ({
      ...state,
      ...data,
      quests: { ...buildInitialQuests(), ...(data.quests || state.quests) },
    }));
    saveProgression(get());
  },
}));
