import { create } from 'zustand';
import type {
  ReadingHistoryEntry,
  VerseBookmark,
  VerseHighlight,
} from '../types';
import { BOOK_BY_OSIS } from '../data/bibleBooks';
import {
  loadPersistedState,
  loadSyncFromLocalStorage,
  savePersistedState,
} from '../services/storageService';
import { useGameStore } from './useGameStore';
import { useSettingsStore } from './useSettingsStore';

const BIBLE_PERSIST_KEY = 'bible_progress';

export interface PersistedBibleProgress {
  discoveredBooks: string[];
  readChapters: string[]; // `${osis}:${chapter}`
  bookmarks: VerseBookmark[];
  highlights: Record<string, VerseHighlight>;
  readingHistory: ReadingHistoryEntry[];
  searchedKeywords: string[];
  selectedOsis: string;
  selectedChapter: number;
}

const DEFAULT_PROGRESS: PersistedBibleProgress = {
  discoveredBooks: [],
  readChapters: [],
  bookmarks: [],
  highlights: {},
  readingHistory: [],
  searchedKeywords: [],
  selectedOsis: 'Gen',
  selectedChapter: 1,
};

interface BibleState extends PersistedBibleProgress {
  selectedVerse: number | null;
  translation: string;
  hydrated: boolean;
  /** Incremented whenever a book should present its closed leather cover before opening. */
  coverPromptNonce: number;

  hydrate: () => Promise<void>;
  setTranslation: (slug: string) => void;
  openBookReader: (
    osis: string,
    chapter?: number,
    verse?: number,
    translationSlug?: string,
    options?: { showCoverFirst?: boolean; skipCover?: boolean },
  ) => void;
  markChapterRead: (osis: string, chapter: number) => void;
  toggleBookmark: (
    osis: string,
    chapter: number,
    verse: number,
    text: string,
  ) => void;
  setHighlight: (
    osis: string,
    chapter: number,
    verse: number,
    color: VerseHighlight['color'] | null,
  ) => void;
  recordSearchKeyword: (keyword: string) => void;
  replaceAllProgress: (data: Partial<PersistedBibleProgress>) => void;
}

const syncSeed = loadSyncFromLocalStorage<PersistedBibleProgress>(
  BIBLE_PERSIST_KEY,
  DEFAULT_PROGRESS,
);

function persistBibleState(state: BibleState): void {
  const payload: PersistedBibleProgress = {
    discoveredBooks: state.discoveredBooks,
    readChapters: state.readChapters,
    bookmarks: state.bookmarks,
    highlights: state.highlights,
    readingHistory: state.readingHistory,
    searchedKeywords: state.searchedKeywords,
    selectedOsis: state.selectedOsis,
    selectedChapter: state.selectedChapter,
  };
  void savePersistedState(BIBLE_PERSIST_KEY, payload);
}

export const useBibleStore = create<BibleState>((set, get) => ({
  ...DEFAULT_PROGRESS,
  ...syncSeed,
  selectedVerse: null,
  translation: useSettingsStore.getState().preferredTranslation || 'kjv',
  hydrated: false,
  coverPromptNonce: 0,

  hydrate: async () => {
    const data = await loadPersistedState<PersistedBibleProgress>(
      BIBLE_PERSIST_KEY,
      DEFAULT_PROGRESS,
    );
    set({
      ...DEFAULT_PROGRESS,
      ...data,
      translation: useSettingsStore.getState().preferredTranslation || 'kjv',
      hydrated: true,
    });
  },

  setTranslation: (slug) => {
    useSettingsStore.getState().updateSettings({ preferredTranslation: slug });
    set({ translation: slug });
  },

  openBookReader: (osis, chapter = 1, verse, translationSlug, options) => {
    const meta = BOOK_BY_OSIS[osis];
    const safeChapter = meta
      ? Math.min(Math.max(1, chapter), meta.chapters)
      : chapter;

    const activeTranslation = translationSlug || get().translation;
    if (translationSlug && translationSlug !== get().translation) {
      useSettingsStore
        .getState()
        .updateSettings({ preferredTranslation: translationSlug });
    }

    const prevDiscovered = get().discoveredBooks;
    const isNewDiscovery = meta && !prevDiscovered.includes(osis);
    const nextDiscovered = isNewDiscovery
      ? [...prevDiscovered, osis]
      : prevDiscovered;

    const historyEntry: ReadingHistoryEntry = {
      osis,
      bookName: meta?.name ?? osis,
      chapter: safeChapter,
      translation: activeTranslation,
      timestamp: Date.now(),
    };

    const nextHistory = [
      historyEntry,
      ...get().readingHistory.filter(
        (h) => !(h.osis === osis && h.chapter === safeChapter),
      ),
    ].slice(0, 40);

    const shouldShowCover =
      options?.showCoverFirst === true
        ? true
        : options?.skipCover === true
          ? false
          : verse == null;

    set((state) => ({
      selectedOsis: osis,
      selectedChapter: safeChapter,
      selectedVerse: verse ?? null,
      translation: activeTranslation,
      discoveredBooks: nextDiscovered,
      readingHistory: nextHistory,
      coverPromptNonce: shouldShowCover
        ? state.coverPromptNonce + 1
        : state.coverPromptNonce,
    }));

    persistBibleState(get());

    if (isNewDiscovery && meta) {
      useGameStore.getState().pushNotification({
        kind: 'book',
        title: `Discovered ${meta.name}`,
        subtitle: `${meta.testament === 'OT' ? 'Old' : 'New'} Testament · ${meta.category}`,
      });
    }

    useGameStore.getState().setActivePanel('reader');
  },

  markChapterRead: (osis, chapter) => {
    const key = `${osis}:${chapter}`;
    const existing = get().readChapters;
    if (existing.includes(key)) return;
    set({ readChapters: [...existing, key] });
    persistBibleState(get());
  },

  toggleBookmark: (osis, chapter, verse, text) => {
    const id = `${osis}:${chapter}:${verse}`;
    const meta = BOOK_BY_OSIS[osis];
    const current = get().bookmarks;
    const exists = current.some((b) => b.id === id);
    const next = exists
      ? current.filter((b) => b.id !== id)
      : [
          {
            id,
            osis,
            bookName: meta?.name ?? osis,
            chapter,
            verse,
            text,
            translation: get().translation,
            createdAt: Date.now(),
          },
          ...current,
        ];
    set({ bookmarks: next });
    persistBibleState(get());
  },

  setHighlight: (osis, chapter, verse, color) => {
    const id = `${osis}:${chapter}:${verse}`;
    const next = { ...get().highlights };
    if (color === null) {
      delete next[id];
    } else {
      next[id] = { id, color, updatedAt: Date.now() };
    }
    set({ highlights: next });
    persistBibleState(get());
  },

  recordSearchKeyword: (keyword) => {
    const normalized = keyword.trim().toLowerCase();
    if (!normalized) return;
    const current = get().searchedKeywords;
    if (current.includes(normalized)) return;
    set({ searchedKeywords: [normalized, ...current].slice(0, 50) });
    persistBibleState(get());
  },

  replaceAllProgress: (data) => {
    set((state) => ({
      ...state,
      ...data,
    }));
    persistBibleState(get());
  },
}));
