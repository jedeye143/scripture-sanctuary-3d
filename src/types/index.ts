export type Testament = 'OT' | 'NT';

export type BookCategory =
  | 'Law'
  | 'History'
  | 'Wisdom & Poetry'
  | 'Major Prophets'
  | 'Minor Prophets'
  | 'Gospels'
  | 'Early Church'
  | 'Pauline Epistles'
  | 'General Epistles'
  | 'Prophecy';

export type WorldId = 'library' | 'eden' | 'galilee' | 'ark' | 'calvary';

export interface BibleBookMeta {
  id: number; // 1..66
  osis: string;
  name: string;
  testament: Testament;
  category: BookCategory;
  chapters: number;
  verses: number;
  description: string;
  keyVerseRef: string;
  shelfLabel: string;
  /** World-space position of the physical 3D interactive book */
  position: [number, number, number];
  /** Y rotation in radians so the spine/cover faces the aisle */
  rotationY: number;
  /** Spine accent color */
  color: string;
  /** Whether the book also rests on an angled showcase pedestal */
  onPedestal?: boolean;
}

export interface BibleVerse {
  number: number;
  text: string;
}

export interface BibleChapter {
  chapter: number;
  verses: BibleVerse[];
}

export interface BibleBookData {
  version: string;
  book: string;
  bookId: number;
  englishName: string;
  testament: Testament;
  chapters: BibleChapter[];
}

export interface TranslationMeta {
  slug: string;
  shortName: string;
  name: string;
  language: string;
  year: number;
  license: string;
  licenseNote: string;
  attribution: string | null;
  stats: {
    books: number;
    chapters: number;
    verses: number;
  };
}

export interface VerseBookmark {
  id: string; // `${osis}:${chapter}:${verse}`
  osis: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  translation: string;
  createdAt: number;
}

export interface VerseHighlight {
  id: string; // `${osis}:${chapter}:${verse}`
  color: 'gold' | 'amber' | 'sage' | 'crimson';
  updatedAt: number;
}

export interface ReadingHistoryEntry {
  osis: string;
  bookName: string;
  chapter: number;
  translation: string;
  timestamp: number;
}

export interface SearchResult {
  osis: string;
  bookId: number;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  translation: string;
}

export type QuestStatus = 'locked' | 'available' | 'in_progress' | 'completed';

export type QuestConditionType =
  | 'discover_book'
  | 'read_chapter'
  | 'discover_testament'
  | 'search_keyword'
  | 'complete_quiz'
  | 'discover_hidden'
  | 'visit_world'
  | 'discover_all_books'
  | 'bookmark_verse';

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  objective: string;
  hint: string;
  conditionType: QuestConditionType;
  targetValue: string | number;
  requiredCount: number;
  prerequisiteIds: string[];
  rewardPoints: number;
  rewardBadge: string;
  rewardTitle?: string;
  unlocksWorld?: WorldId;
}

export interface QuestRuntimeState {
  id: string;
  status: QuestStatus;
  progress: number;
  completedAt?: number;
}

export type QuizDifficulty = 'Beginner' | 'Intermediate' | 'Scholar';

export type QuizCategory =
  | 'Old Testament'
  | 'New Testament'
  | 'Bible Characters'
  | 'Bible History'
  | 'Scripture Knowledge'
  | 'Teachings of Jesus';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
}

export interface QuizAttemptSummary {
  id: string;
  category: QuizCategory | 'All';
  score: number;
  total: number;
  timestamp: number;
}

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'auto';

export interface UserSettings {
  graphicsQuality: GraphicsQuality;
  ambientVolume: number;
  sfxVolume: number;
  muted: boolean;
  mouseSensitivity: number;
  movementSpeed: number;
  invertMouse: boolean;
  reducedMotion: boolean;
  uiScale: number;
  readerFontSize: number;
  readerTheme: 'light' | 'dark';
  showHud: boolean;
  showFps: boolean;
  preferredTranslation: string;
}

export type InteractableType =
  | 'book'
  | 'lectern'
  | 'quiz'
  | 'hidden_scroll'
  | 'portal'
  | 'world_plaque'
  | 'worlds_catalog';

export interface InteractableTarget {
  id: string;
  type: InteractableType;
  title: string;
  prompt: string;
  subtitle?: string;
  priority: number;
  osis?: string;
  chapter?: number;
  translation?: string;
  worldPos?: [number, number, number];
  worldRotationY?: number;
  bookColor?: string;
  bookKind?: 'shelf' | 'pedestal' | 'upright' | 'lectern';
  worldId?: WorldId;
  plaqueTitle?: string;
  plaqueBody?: string;
  plaqueRef?: string;
  discoveryId?: string;
}

export type ActivePanel =
  | 'none'
  | 'home'
  | 'reader'
  | 'books'
  | 'worlds'
  | 'quests'
  | 'quiz'
  | 'favorites'
  | 'search'
  | 'settings'
  | 'profile'
  | 'share'
  | 'plaque';

export interface UserAccount {
  id: string;
  username: string;
  displayName: string;
  token: string;
}
