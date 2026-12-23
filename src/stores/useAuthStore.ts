import { create } from 'zustand';
import type { UserAccount } from '../types';
import {
  loadSyncFromLocalStorage,
  saveSyncToLocalStorage,
} from '../services/storageService';
import { useBibleStore, type PersistedBibleProgress } from './useBibleStore';
import {
  useProgressionStore,
  type PersistedProgression,
} from './useProgressionStore';

const AUTH_KEY = 'auth_user';

interface AuthState {
  user: UserAccount | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  lastError: string | null;

  register: (username: string, password: string, displayName: string) => Promise<boolean>;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  syncProgressToServer: () => Promise<void>;
  pullProgressFromServer: () => Promise<void>;
}

const storedUser = loadSyncFromLocalStorage<UserAccount | null>(AUTH_KEY, null);

export const useAuthStore = create<AuthState>((set, get) => ({
  user: storedUser,
  syncStatus: 'idle',
  lastError: null,

  register: async (username, password, displayName) => {
    set({ lastError: null, syncStatus: 'syncing' });
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, displayName }),
      });
      const data = (await res.json()) as {
        user?: { id: string; username: string; displayName: string };
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.user || !data.token) {
        set({
          lastError: data.error || 'Unable to register account.',
          syncStatus: 'idle',
        });
        return false;
      }
      const account: UserAccount = { ...data.user, token: data.token };
      saveSyncToLocalStorage(AUTH_KEY, account);
      set({ user: account, syncStatus: 'synced' });
      await get().syncProgressToServer();
      return true;
    } catch {
      set({
        lastError:
          'Backend sync server is offline. Your progress continues saving locally in this browser.',
        syncStatus: 'offline',
      });
      return false;
    }
  },

  login: async (username, password) => {
    set({ lastError: null, syncStatus: 'syncing' });
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        user?: { id: string; username: string; displayName: string };
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.user || !data.token) {
        set({
          lastError: data.error || 'Invalid credentials.',
          syncStatus: 'idle',
        });
        return false;
      }
      const account: UserAccount = { ...data.user, token: data.token };
      saveSyncToLocalStorage(AUTH_KEY, account);
      set({ user: account, syncStatus: 'synced' });
      await get().pullProgressFromServer();
      return true;
    } catch {
      set({
        lastError:
          'Backend sync server is offline. Guest mode remains fully active.',
        syncStatus: 'offline',
      });
      return false;
    }
  },

  logout: () => {
    saveSyncToLocalStorage(AUTH_KEY, null);
    set({ user: null, syncStatus: 'idle', lastError: null });
  },

  syncProgressToServer: async () => {
    const user = get().user;
    if (!user) return;
    set({ syncStatus: 'syncing' });
    try {
      const bible = useBibleStore.getState();
      const prog = useProgressionStore.getState();
      const res = await fetch('/api/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          bible: {
            discoveredBooks: bible.discoveredBooks,
            readChapters: bible.readChapters,
            bookmarks: bible.bookmarks,
            highlights: bible.highlights,
            readingHistory: bible.readingHistory,
            searchedKeywords: bible.searchedKeywords,
            selectedOsis: bible.selectedOsis,
            selectedChapter: bible.selectedChapter,
          },
          progression: {
            quests: prog.quests,
            activeQuestId: prog.activeQuestId,
            points: prog.points,
            badges: prog.badges,
            titles: prog.titles,
            unlockedWorlds: prog.unlockedWorlds,
            visitedWorlds: prog.visitedWorlds,
            discoveredHiddenIds: prog.discoveredHiddenIds,
            quizAttempts: prog.quizAttempts,
          },
        }),
      });
      set({ syncStatus: res.ok ? 'synced' : 'offline' });
    } catch {
      set({ syncStatus: 'offline' });
    }
  },

  pullProgressFromServer: async () => {
    const user = get().user;
    if (!user) return;
    try {
      const res = await fetch('/api/progress', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        bible?: Partial<PersistedBibleProgress>;
        progression?: Partial<PersistedProgression>;
      };
      if (data.bible) {
        useBibleStore.getState().replaceAllProgress(data.bible);
      }
      if (data.progression) {
        useProgressionStore.getState().replaceAllProgression(data.progression);
      }
      set({ syncStatus: 'synced' });
    } catch {
      set({ syncStatus: 'offline' });
    }
  },
}));
