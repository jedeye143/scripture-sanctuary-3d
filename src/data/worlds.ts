import type { WorldId } from '../types';

export interface BiblicalWorldInfo {
  id: WorldId;
  name: string;
  subtitle: string;
  description: string;
  scriptureRef: string;
  accentColor: string;
  portalPosition: [number, number, number];
  spawnPosition: [number, number, number];
  spawnYaw: number;
}

export const BIBLICAL_WORLDS: Record<WorldId, BiblicalWorldInfo> = {
  library: {
    id: 'library',
    name: 'The Grand Scripture Library',
    subtitle: 'Central Sanctuary of the Sixty-Six Books',
    description:
      'A peaceful architectural hall housing all 39 Old Testament and 27 New Testament books across twin gallery wings and an upper mezzanine.',
    scriptureRef: 'Psalm 119:105',
    accentColor: '#c9a252',
    portalPosition: [0, 0, 0],
    spawnPosition: [0, 1.7, 19.5],
    spawnYaw: 0,
  },
  eden: {
    id: 'eden',
    name: 'The Garden of Eden',
    subtitle: 'Genesis 2 · River, Trees & Dawn Light',
    description:
      'An educational biblical environment inspired by Genesis 2:8–15, featuring lush fruit trees, the central Tree of Life, a flowing river, and Scripture markers.',
    scriptureRef: 'Genesis 2:8-9',
    accentColor: '#7ca96b',
    portalPosition: [-4.35, 4.26, -29.0],
    spawnPosition: [0, 1.7, 13.5],
    spawnYaw: 0,
  },
  galilee: {
    id: 'galilee',
    name: 'Shores of Galilee',
    subtitle: 'Gospels · Wooden Pier & Calm Waters',
    description:
      'A tranquil shoreline environment evoking the Sea of Galilee where Jesus taught from the boat and called His first disciples.',
    scriptureRef: 'Matthew 4:18-19; Mark 4:39',
    accentColor: '#5c93b5',
    portalPosition: [4.35, 4.26, -29.0],
    spawnPosition: [0, 1.7, 13.5],
    spawnYaw: 0,
  },
  ark: {
    id: 'ark',
    name: "Noah's Ark",
    subtitle: 'Genesis 6–9 · Storm, Rainbow & Dove',
    description:
      'A dramatic post-flood world of calm silver waters, a beached cedar ark, a seven-colored covenant rainbow, a returning dove, and pairs of animals — an educational recreation of the Genesis flood narrative.',
    scriptureRef: 'Genesis 9:12-17',
    accentColor: '#d9a05b',
    portalPosition: [-8.5, 0, 24.0],
    spawnPosition: [0, 1.7, 15],
    spawnYaw: 0,
  },
  calvary: {
    id: 'calvary',
    name: 'Golgotha & Empty Tomb',
    subtitle: 'Gospels · The Cross & Resurrection',
    description:
      'A reverent hill of three timber crosses silhouetted against breaking dawn beside the carved limestone Garden Tomb, olive groves, and all five public-domain translations of John 19.',
    scriptureRef: 'John 19:30; Luke 24:6',
    accentColor: '#e0a960',
    portalPosition: [8.5, 0, 24.0],
    spawnPosition: [0, 1.7, 14.5],
    spawnYaw: 0,
  },
};
