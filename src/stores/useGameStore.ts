import { create } from 'zustand';
import type { ActivePanel, InteractableTarget, WorldId } from '../types';
import { BIBLICAL_WORLDS } from '../data/worlds';

export interface ToastNotification {
  id: string;
  title: string;
  subtitle: string;
  kind: 'book' | 'quest' | 'verse' | 'world' | 'info';
  createdAt: number;
}

export interface PlaqueContent {
  title: string;
  body: string;
  reference: string;
}

export interface ReachingBookTarget {
  id: string;
  osis: string;
  bookName: string;
  color: string;
  chapter: number;
  verse?: number;
  translation?: string;
  worldPos: [number, number, number];
  rotationY: number;
  kind: 'shelf' | 'pedestal' | 'upright' | 'lectern';
}

interface PlayerTransformSnapshot {
  position: [number, number, number];
  yaw: number;
  pitch: number;
}

interface GameState {
  currentWorld: WorldId;
  hasEnteredWorld: boolean;
  activePanel: ActivePanel;
  pointerLocked: boolean;
  interactTarget: InteractableTarget | null;
  reachingBook: ReachingBookTarget | null;
  activePlaque: PlaqueContent | null;
  notifications: ToastNotification[];
  fps: number;

  // Preserved player position & camera orientation per world so opening/closing Reader never teleports
  worldSnapshots: Record<WorldId, PlayerTransformSnapshot>;
  teleportNonce: number;

  // Touch / mobile virtual controls state
  touchMove: { x: number; y: number };
  touchLookDelta: { x: number; y: number };
  touchSprint: boolean;
  touchJumpNonce: number;

  setHasEnteredWorld: (entered: boolean) => void;
  setActivePanel: (panel: ActivePanel) => void;
  setPointerLocked: (locked: boolean) => void;
  setInteractTarget: (target: InteractableTarget | null) => void;
  beginBookReach: (target: ReachingBookTarget) => void;
  clearBookReach: () => void;
  openPlaque: (plaque: PlaqueContent) => void;
  pushNotification: (
    n: Omit<ToastNotification, 'id' | 'createdAt'>,
  ) => void;
  dismissNotification: (id: string) => void;
  setFps: (fps: number) => void;

  savePlayerTransform: (
    world: WorldId,
    position: [number, number, number],
    yaw: number,
    pitch: number,
  ) => void;
  enterWorld: (world: WorldId, resetToSpawn?: boolean) => void;
  teleportInLibrary: (position: [number, number, number], yaw?: number) => void;

  setTouchMove: (x: number, y: number) => void;
  addTouchLookDelta: (dx: number, dy: number) => void;
  consumeTouchLookDelta: () => { x: number; y: number };
  setTouchSprint: (sprint: boolean) => void;
  triggerTouchJump: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentWorld: 'library',
  hasEnteredWorld: false,
  activePanel: 'none',
  pointerLocked: false,
  interactTarget: null,
  reachingBook: null,
  activePlaque: null,
  notifications: [],
  fps: 60,

  worldSnapshots: {
    library: {
      position: BIBLICAL_WORLDS.library.spawnPosition,
      yaw: BIBLICAL_WORLDS.library.spawnYaw,
      pitch: 0.04,
    },
    eden: {
      position: BIBLICAL_WORLDS.eden.spawnPosition,
      yaw: BIBLICAL_WORLDS.eden.spawnYaw,
      pitch: 0,
    },
    galilee: {
      position: BIBLICAL_WORLDS.galilee.spawnPosition,
      yaw: BIBLICAL_WORLDS.galilee.spawnYaw,
      pitch: 0,
    },
    ark: {
      position: BIBLICAL_WORLDS.ark.spawnPosition,
      yaw: BIBLICAL_WORLDS.ark.spawnYaw,
      pitch: 0,
    },
    calvary: {
      position: BIBLICAL_WORLDS.calvary.spawnPosition,
      yaw: BIBLICAL_WORLDS.calvary.spawnYaw,
      pitch: 0,
    },
  },
  teleportNonce: 0,

  touchMove: { x: 0, y: 0 },
  touchLookDelta: { x: 0, y: 0 },
  touchSprint: false,
  touchJumpNonce: 0,

  setHasEnteredWorld: (entered) => set({ hasEnteredWorld: entered }),

  setActivePanel: (panel) => {
    if (panel !== 'none' && typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({
      activePanel: panel,
      reachingBook:
        panel !== 'none' && panel !== 'reader' ? null : get().reachingBook,
    });
  },

  setPointerLocked: (locked) => set({ pointerLocked: locked }),

  setInteractTarget: (target) => {
    const prev = get().interactTarget;
    if (prev?.id === target?.id && prev?.prompt === target?.prompt) return;
    set({ interactTarget: target });
  },

  beginBookReach: (target) => {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ reachingBook: target, interactTarget: null });
  },

  clearBookReach: () => set({ reachingBook: null }),

  openPlaque: (plaque) => {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ activePlaque: plaque, activePanel: 'plaque', reachingBook: null });
  },

  pushNotification: (n) => {
    const item: ToastNotification = {
      ...n,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    set((state) => ({
      notifications: [item, ...state.notifications].slice(0, 4),
    }));
    window.setTimeout(() => {
      get().dismissNotification(item.id);
    }, 5200);
  },

  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  setFps: (fps) => set({ fps }),

  savePlayerTransform: (world, position, yaw, pitch) =>
    set((state) => ({
      worldSnapshots: {
        ...state.worldSnapshots,
        [world]: { position, yaw, pitch },
      },
    })),

  enterWorld: (world, resetToSpawn = true) => {
    const info = BIBLICAL_WORLDS[world];
    set((state) => ({
      currentWorld: world,
      activePanel: 'none',
      interactTarget: null,
      reachingBook: null,
      worldSnapshots: resetToSpawn
        ? {
            ...state.worldSnapshots,
            [world]: {
              position: info.spawnPosition,
              yaw: info.spawnYaw,
              pitch: 0,
            },
          }
        : state.worldSnapshots,
      teleportNonce: state.teleportNonce + 1,
    }));
  },

  teleportInLibrary: (position, yaw = 0) => {
    set((state) => ({
      currentWorld: 'library',
      activePanel: 'none',
      interactTarget: null,
      reachingBook: null,
      worldSnapshots: {
        ...state.worldSnapshots,
        library: { position, yaw, pitch: 0 },
      },
      teleportNonce: state.teleportNonce + 1,
    }));
  },

  setTouchMove: (x, y) => set({ touchMove: { x, y } }),

  addTouchLookDelta: (dx, dy) =>
    set((state) => ({
      touchLookDelta: {
        x: state.touchLookDelta.x + dx,
        y: state.touchLookDelta.y + dy,
      },
    })),

  consumeTouchLookDelta: () => {
    const delta = get().touchLookDelta;
    if (delta.x !== 0 || delta.y !== 0) {
      set({ touchLookDelta: { x: 0, y: 0 } });
    }
    return delta;
  },

  setTouchSprint: (sprint) => set({ touchSprint: sprint }),

  triggerTouchJump: () =>
    set((state) => ({ touchJumpNonce: state.touchJumpNonce + 1 })),
}));
