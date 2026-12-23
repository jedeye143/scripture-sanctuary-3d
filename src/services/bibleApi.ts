import { BIBLE_BOOKS, BOOK_BY_OSIS } from '../data/bibleBooks';
import type {
  BibleBookData,
  BibleChapter,
  SearchResult,
  TranslationMeta,
} from '../types';

interface WholeBibleFile {
  version: string;
  name: string;
  language: string;
  license: string;
  books: Array<{
    book: string;
    bookId: number;
    englishName: string;
    testament: 'OT' | 'NT';
    chapters: BibleChapter[];
  }>;
}

const manifestCache: { data: TranslationMeta[] | null } = { data: null };
const bookCache = new Map<string, BibleBookData>();
const wholeBibleCache = new Map<string, WholeBibleFile>();

const FALLBACK_TRANSLATIONS: TranslationMeta[] = [
  {
    slug: 'kjv',
    shortName: 'KJV',
    name: 'King James Version',
    language: 'en',
    year: 1769,
    license: 'public-domain',
    licenseNote: 'Public domain worldwide (1611, Oxford 1769 standard text).',
    attribution: null,
    stats: { books: 66, chapters: 1189, verses: 31102 },
  },
];

export async function getAvailableTranslations(): Promise<TranslationMeta[]> {
  if (manifestCache.data) return manifestCache.data;
  try {
    const res = await fetch('/bible/manifest.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as TranslationMeta[];
    manifestCache.data = data;
    return data;
  } catch {
    return FALLBACK_TRANSLATIONS;
  }
}

export async function fetchBibleBook(
  translation: string,
  osis: string,
): Promise<BibleBookData> {
  const key = `${translation}:${osis}`;
  const cached = bookCache.get(key);
  if (cached) return cached;

  const url = `/bible/${encodeURIComponent(translation)}/books/${encodeURIComponent(osis)}.json`;
  const res = await fetch(url);
  if (res.ok) {
    const data = (await res.json()) as BibleBookData;
    bookCache.set(key, data);
    return data;
  }

  // Optional configured external API fallback (only if explicitly provided)
  const externalBase = import.meta.env.VITE_EXTERNAL_BIBLE_API_URL as string | undefined;
  if (externalBase) {
    throw new Error(
      `Local dataset for ${translation.toUpperCase()} (${osis}) was not found (HTTP ${res.status}), and external single-book streaming requires a reference query.`,
    );
  }

  throw new Error(
    `Unable to load ${BOOK_BY_OSIS[osis]?.name ?? osis} (${translation.toUpperCase()}). Please ensure the Bible dataset is synced (HTTP ${res.status}).`,
  );
}

export async function fetchBibleChapter(
  translation: string,
  osis: string,
  chapterNum: number,
): Promise<{ book: BibleBookData; chapter: BibleChapter }> {
  const book = await fetchBibleBook(translation, osis);
  const chapter = book.chapters.find((c) => c.chapter === chapterNum);
  if (!chapter) {
    throw new Error(
      `${book.englishName} chapter ${chapterNum} is not present in the ${translation.toUpperCase()} edition.`,
    );
  }
  return { book, chapter };
}

async function loadWholeBible(translation: string): Promise<WholeBibleFile> {
  const cached = wholeBibleCache.get(translation);
  if (cached) return cached;

  const res = await fetch(`/bible/${encodeURIComponent(translation)}/${encodeURIComponent(translation)}.json`);
  if (!res.ok) {
    throw new Error(
      `Full-text Bible dataset for ${translation.toUpperCase()} could not be loaded (HTTP ${res.status}).`,
    );
  }
  const data = (await res.json()) as WholeBibleFile;
  wholeBibleCache.set(translation, data);
  return data;
}

const BOOK_ALIASES: Record<string, string> = {
  gen: 'Gen', genesis: 'Gen',
  ex: 'Exod', exo: 'Exod', exod: 'Exod', exodus: 'Exod',
  lev: 'Lev', leviticus: 'Lev',
  num: 'Num', numbers: 'Num',
  deut: 'Deut', dt: 'Deut', deuteronomy: 'Deut',
  josh: 'Josh', joshua: 'Josh',
  judg: 'Judg', jdg: 'Judg', judges: 'Judg',
  ruth: 'Ruth',
  '1sam': '1Sam', '1 sam': '1Sam', '1 samuel': '1Sam',
  '2sam': '2Sam', '2 sam': '2Sam', '2 samuel': '2Sam',
  '1kgs': '1Kgs', '1 kgs': '1Kgs', '1 kings': '1Kgs',
  '2kgs': '2Kgs', '2 kgs': '2Kgs', '2 kings': '2Kgs',
  '1chr': '1Chr', '1 chr': '1Chr', '1 chronicles': '1Chr',
  '2chr': '2Chr', '2 chr': '2Chr', '2 chronicles': '2Chr',
  ezra: 'Ezra',
  neh: 'Neh', nehemiah: 'Neh',
  esth: 'Esth', esther: 'Esth',
  job: 'Job',
  ps: 'Ps', psa: 'Ps', psalm: 'Ps', psalms: 'Ps',
  prov: 'Prov', pro: 'Prov', proverbs: 'Prov',
  eccl: 'Eccl', ecclesiastes: 'Eccl',
  song: 'Song', 'song of solomon': 'Song', 'song of songs': 'Song',
  isa: 'Isa', isaiah: 'Isa',
  jer: 'Jer', jeremiah: 'Jer',
  lam: 'Lam', lamentations: 'Lam',
  ezek: 'Ezek', ezekiel: 'Ezek',
  dan: 'Dan', daniel: 'Dan',
  hos: 'Hos', hosea: 'Hos',
  joel: 'Joel',
  amos: 'Amos',
  obad: 'Obad', obadiah: 'Obad',
  jonah: 'Jonah',
  mic: 'Mic', micah: 'Mic',
  nah: 'Nah', nahum: 'Nah',
  hab: 'Hab', habakkuk: 'Hab',
  zeph: 'Zeph', zephaniah: 'Zeph',
  hag: 'Hag', haggai: 'Hag',
  zech: 'Zech', zechariah: 'Zech',
  mal: 'Mal', malachi: 'Mal',
  matt: 'Matt', mt: 'Matt', matthew: 'Matt',
  mark: 'Mark', mk: 'Mark',
  luke: 'Luke', lk: 'Luke',
  john: 'John', jn: 'John',
  acts: 'Acts',
  rom: 'Rom', romans: 'Rom',
  '1cor': '1Cor', '1 cor': '1Cor', '1 corinthians': '1Cor',
  '2cor': '2Cor', '2 cor': '2Cor', '2 corinthians': '2Cor',
  gal: 'Gal', galatians: 'Gal',
  eph: 'Eph', ephesians: 'Eph',
  phil: 'Phil', php: 'Phil', philippians: 'Phil',
  col: 'Col', colossians: 'Col',
  '1thess': '1Thess', '1 thess': '1Thess', '1 thessalonians': '1Thess',
  '2thess': '2Thess', '2 thess': '2Thess', '2 thessalonians': '2Thess',
  '1tim': '1Tim', '1 tim': '1Tim', '1 timothy': '1Tim',
  '2tim': '2Tim', '2 tim': '2Tim', '2 timothy': '2Tim',
  titus: 'Titus',
  phlm: 'Phlm', philemon: 'Phlm',
  heb: 'Heb', hebrews: 'Heb',
  jas: 'Jas', james: 'Jas',
  '1pet': '1Pet', '1 pet': '1Pet', '1 peter': '1Pet',
  '2pet': '2Pet', '2 pet': '2Pet', '2 peter': '2Pet',
  '1john': '1John', '1 john': '1John', '1 jn': '1John',
  '2john': '2John', '2 john': '2John', '2 jn': '2John',
  '3john': '3John', '3 john': '3John', '3 jn': '3John',
  jude: 'Jude',
  rev: 'Rev', revelation: 'Rev',
};

export interface ParsedReference {
  osis: string;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
}

export function parseScriptureReference(query: string): ParsedReference | null {
  const cleaned = query.trim().replace(/\s+/g, ' ');
  const match = /^([1-3]?\s*[A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/i.exec(
    cleaned,
  );
  if (!match) {
    // Check bare book name e.g. "Genesis" or "John"
    const bare = BOOK_ALIASES[cleaned.toLowerCase()];
    if (bare) {
      return { osis: bare, chapter: 1 };
    }
    return null;
  }

  const bookRaw = match[1].toLowerCase().trim();
  let osis = BOOK_ALIASES[bookRaw];
  if (!osis) {
    const found = BIBLE_BOOKS.find(
      (b) =>
        b.name.toLowerCase() === bookRaw ||
        b.name.toLowerCase().startsWith(bookRaw),
    );
    if (found) osis = found.osis;
  }
  if (!osis) return null;

  const chapter = Math.max(1, Number.parseInt(match[2], 10));
  const verseStart = match[3] ? Number.parseInt(match[3], 10) : undefined;
  const verseEnd = match[4] ? Number.parseInt(match[4], 10) : undefined;

  return { osis, chapter, verseStart, verseEnd };
}

export async function searchScripture(
  query: string,
  translation: string,
  limit = 60,
): Promise<{ results: SearchResult[]; isReferenceMatch: boolean }> {
  const trimmed = query.trim();
  if (!trimmed) return { results: [], isReferenceMatch: false };

  const ref = parseScriptureReference(trimmed);
  if (ref) {
    const bookMeta = BOOK_BY_OSIS[ref.osis];
    if (bookMeta && ref.chapter <= bookMeta.chapters) {
      const { book, chapter } = await fetchBibleChapter(
        translation,
        ref.osis,
        ref.chapter,
      );
      const verses = ref.verseStart
        ? chapter.verses.filter(
            (v) =>
              v.number >= ref.verseStart! &&
              v.number <= (ref.verseEnd ?? ref.verseStart!),
          )
        : chapter.verses.slice(0, 12);

      return {
        isReferenceMatch: true,
        results: verses.map((v) => ({
          osis: book.book,
          bookId: book.bookId,
          bookName: book.englishName,
          chapter: chapter.chapter,
          verse: v.number,
          text: v.text,
          translation,
        })),
      };
    }
  }

  const whole = await loadWholeBible(translation);
  const needle = trimmed.toLowerCase();
  const results: SearchResult[] = [];

  for (const book of whole.books) {
    for (const ch of book.chapters) {
      for (const v of ch.verses) {
        if (v.text.toLowerCase().includes(needle)) {
          results.push({
            osis: book.book,
            bookId: book.bookId,
            bookName: book.englishName,
            chapter: ch.chapter,
            verse: v.number,
            text: v.text,
            translation,
          });
          if (results.length >= limit) {
            return { results, isReferenceMatch: false };
          }
        }
      }
    }
  }

  return { results, isReferenceMatch: false };
}
