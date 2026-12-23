import { create } from 'zustand';
import type { GraphicsQuality, UserSettings } from '../types';
import {
  loadPersistedState,
  loadSyncFromLocalStorage,
  savePersistedState,
} from '../services/storageService';
import { audioService } from '../services/audioService';

const SETTINGS_KEY = 'settings';

export const DEFAULT_SETTINGS: UserSettings = {
  graphicsQuality: 'auto',
  ambientVolume: 0.3,
  sfxVolume: 0.45,
  muted: false,
  mouseSensitivity: 1.0,
  movementSpeed: 1.0,
  invertMouse: false,
  reducedMotion: false,
  uiScale: 1.0,
  readerFontSize: 19,
  readerTheme: 'dark',
  showHud: true,
  showFps: false,
  preferredTranslation: 'kjv',
};

interface SettingsState extends UserSettings {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  resetSettings: () => void;
}

const initialSync = loadSyncFromLocalStorage<UserSettings>(
  SETTINGS_KEY,
  DEFAULT_SETTINGS,
);

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  ...initialSync,
  hydrated: false,

  hydrate: async () => {
    const persisted = await loadPersistedState<UserSettings>(
      SETTINGS_KEY,
      DEFAULT_SETTINGS,
    );
    const merged = { ...DEFAULT_SETTINGS, ...persisted };
    audioService.updateSettings({
      muted: merged.muted,
      ambientVolume: merged.ambientVolume,
      sfxVolume: merged.sfxVolume,
    });
    set({ ...merged, hydrated: true });
  },

  updateSettings: (partial) => {
    set((state) => {
      const next: UserSettings = {
        graphicsQuality: partial.graphicsQuality ?? state.graphicsQuality,
        ambientVolume: partial.ambientVolume ?? state.ambientVolume,
        sfxVolume: partial.sfxVolume ?? state.sfxVolume,
        muted: partial.muted ?? state.muted,
        mouseSensitivity: partial.mouseSensitivity ?? state.mouseSensitivity,
        movementSpeed: partial.movementSpeed ?? state.movementSpeed,
        invertMouse: partial.invertMouse ?? state.invertMouse,
        reducedMotion: partial.reducedMotion ?? state.reducedMotion,
        uiScale: partial.uiScale ?? state.uiScale,
        readerFontSize: partial.readerFontSize ?? state.readerFontSize,
        readerTheme: partial.readerTheme ?? state.readerTheme,
        showHud: partial.showHud ?? state.showHud,
        showFps: partial.showFps ?? state.showFps,
        preferredTranslation:
          partial.preferredTranslation ?? state.preferredTranslation,
      };
      audioService.updateSettings({
        muted: next.muted,
        ambientVolume: next.ambientVolume,
        sfxVolume: next.sfxVolume,
      });
      void savePersistedState(SETTINGS_KEY, next);
      return next;
    });
  },

  setGraphicsQuality: (quality) => {
    get().updateSettings({ graphicsQuality: quality });
  },

  resetSettings: () => {
    audioService.updateSettings({
      muted: DEFAULT_SETTINGS.muted,
      ambientVolume: DEFAULT_SETTINGS.ambientVolume,
      sfxVolume: DEFAULT_SETTINGS.sfxVolume,
    });
    void savePersistedState(SETTINGS_KEY, DEFAULT_SETTINGS);
    set({ ...DEFAULT_SETTINGS });
  },
}));
