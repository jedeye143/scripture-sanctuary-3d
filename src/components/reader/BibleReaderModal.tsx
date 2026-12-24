import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Highlighter,
  Moon,
  Search,
  Share2,
  Sun,
  X,
} from 'lucide-react';
import { BIBLE_BOOKS, BOOK_BY_OSIS } from '../../data/bibleBooks';
import { audioService } from '../../services/audioService';
import {
  fetchBibleChapter,
  getAvailableTranslations,
} from '../../services/bibleApi';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import type {
  BibleBookData,
  BibleChapter,
  BibleVerse,
  TranslationMeta,
  VerseBookmark,
  VerseHighlight,
} from '../../types';
import { InteractiveClosedBookCover } from './BookCoverStage';
import { CodexDomOpening } from './CodexDomOpening';
import { CurvedDomPageFlip } from './CurvedDomPageFlip';

const HIGHLIGHT_STYLES: Record<
  VerseHighlight['color'],
  { dark: string; light: string; label: string; dot: string }
> = {
  gold: {
    dark: 'bg-[#c9a252]/18 border-l-2 border-[#c9a252]',
    light: 'bg-[#e6c473]/30 border-l-2 border-[#a87e28]',
    label: 'Gold',
    dot: 'bg-[#c9a252]',
  },
  amber: {
    dark: 'bg-[#b36a35]/20 border-l-2 border-[#c97e42]',
    light: 'bg-[#d69158]/25 border-l-2 border-[#9d5721]',
    label: 'Amber',
    dot: 'bg-[#c97e42]',
  },
  sage: {
    dark: 'bg-[#4f7a5a]/22 border-l-2 border-[#75a882]',
    light: 'bg-[#7ba886]/25 border-l-2 border-[#467252]',
    label: 'Sage',
    dot: 'bg-[#699c76]',
  },
  crimson: {
    dark: 'bg-[#8a3535]/22 border-l-2 border-[#b55555]',
    light: 'bg-[#b85a5a]/20 border-l-2 border-[#8c3636]',
    label: 'Crimson',
    dot: 'bg-[#a84949]',
  },
};

function estimateInitialSpreadMetrics(): {
  width: number;
  height: number;
  offsetLeft: number;
  offsetTop: number;
} {
  if (typeof window === 'undefined') {
    return { width: 960, height: 580, offsetLeft: 16, offsetTop: 12 };
  }
  const sm = window.innerWidth >= 640;
  const padX = sm ? 40 : 16;
  const containerW = Math.min(1152, Math.max(280, window.innerWidth - padX));
  const framePadX = sm ? 32 : 20;
  const frameBorder = 12;
  const width = Math.max(240, containerW - framePadX - frameBorder);
  const height = Math.max(320, window.innerHeight - (sm ? 148 : 132));
  return {
    width,
    height,
    offsetLeft: (sm ? 16 : 10) + 1,
    offsetTop: (sm ? 12 : 8) + 1,
  };
}

function useIsTwoPageSpread(): boolean {
  // Portrait phones use a wide single page for comfortable reading;
  // landscape phones, tablets, and desktops show the full two-page open spread.
  const [twoPage, setTwoPage] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = () => setTwoPage(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return twoPage;
}

function paginateVerses(
  verses: BibleVerse[],
  fontSize: number,
  isTwoPage: boolean,
  spreadW: number,
  spreadH: number,
): BibleVerse[][] {
  if (verses.length === 0) return [[]];

  const pageW = isTwoPage ? spreadW / 2 : spreadW;
  const isMobileSingle = !isTwoPage;
  const isShortLaptop = isTwoPage && spreadH < 520;
  // Match actual rendered mobile CSS: clamp(14px, 4vw, fontSize)
  const effFont = isMobileSingle
    ? Math.min(fontSize, Math.max(14, (spreadW * 4) / 100))
    : fontSize;
  const horizPad = isMobileSingle ? 32 : pageW < 420 ? 44 : 74;
  const textW = Math.max(140, pageW - horizPad);
  // Cormorant Garamond is a condensed serif (~0.385em average glyph width)
  const charsPerLine = Math.max(22, Math.floor(textW / (effFont * 0.385)));
  const linePx = effFont * (isMobileSingle || isShortLaptop ? 1.46 : 1.6);
  // Match actual rendered header + footer + vertical padding with safe breathing room
  const chromeH = isMobileSingle ? 88 : isShortLaptop ? 96 : 114;
  const bodyHeight = Math.max(200, (spreadH - chromeH) * 0.94);
  const firstPageHeight = Math.max(
    140,
    bodyHeight - (isMobileSingle ? 64 : isShortLaptop ? 72 : 90),
  );
  // Actual vertical gap + py-1 between verses
  const verseGap = isMobileSingle || isShortLaptop ? 10 : 14;

  const pages: BibleVerse[][] = [];
  let current: BibleVerse[] = [];
  let used = 0;

  for (let i = 0; i < verses.length; i++) {
    const v = verses[i];
    const isDropCapVerse = pages.length === 0 && v.number === 1;
    const effectiveChars = v.text.length + (isDropCapVerse ? 12 : 4);
    const lines = Math.max(
      isDropCapVerse ? 2 : 1,
      Math.ceil(effectiveChars / charsPerLine),
    );
    const cost = lines * linePx + verseGap;
    const limit = pages.length === 0 ? firstPageHeight : bodyHeight;
    if (current.length > 0 && used + cost > limit) {
      pages.push(current);
      current = [v];
      used = cost;
    } else {
      current.push(v);
      used += cost;
    }
  }
  if (current.length > 0) {
    pages.push(current);
  }
  return pages;
}

interface PageSnapshot {
  osis: string;
  bookName: string;
  testament: 'OT' | 'NT';
  category: string;
  description: string;
  chapterNum: number;
  pageNumber: number;
  totalPages: number;
  verses: BibleVerse[];
  isFirstPageOfChapter: boolean;
  spreadNumber: number;
  totalSpreads: number;
}

interface FlipState {
  nonce: number;
  dir: 'next' | 'prev';
  fromLeft: PageSnapshot;
  fromRight: PageSnapshot | null;
  toLeft: PageSnapshot;
  toRight: PageSnapshot | null;
  commit: () => void;
}

interface PageSheetFaceProps {
  snapshot: PageSnapshot;
  side: 'left' | 'right';
  isTwoPage: boolean;
  isLight: boolean;
  fontSize: number;
  translationLabel: string;
  activeVerseNum: number | null;
  highlights: Record<string, VerseHighlight>;
  bookmarks: VerseBookmark[];
  onSelectVerse?: (vNum: number) => void;
  registerVerseRef?: (vNum: number, el: HTMLDivElement | null) => void;
  interactive?: boolean;
  onPrevClick?: () => void;
  onNextClick?: () => void;
  disablePrev?: boolean;
  disableNext?: boolean;
  prevLabel?: string;
  nextLabel?: string;
}

const PageSheetFace: React.FC<PageSheetFaceProps> = React.memo(
  ({
    snapshot,
    side,
    isTwoPage,
    isLight,
    fontSize,
    translationLabel,
    activeVerseNum,
    highlights,
    bookmarks,
    onSelectVerse,
    registerVerseRef,
    interactive = true,
    onPrevClick,
    onNextClick,
    disablePrev,
    disableNext,
    prevLabel = 'Prev Page',
    nextLabel = 'Next Page',
  }) => {
    const showFooterPrev = side === 'left';
    const showFooterNext = side === 'right' || !isTwoPage;

    return (
      <div
        className={`relative flex h-full min-h-0 flex-col justify-between px-2.5 sm:px-7 py-2.5 sm:py-4 [@media(max-height:740px)]:py-2.5 [@media(max-height:740px)]:sm:px-6 ${
          isTwoPage && side === 'left' ? 'border-r border-black/15' : ''
        }`}
      >
        {/* Subtle inner manuscript border rule */}
        <div className="pointer-events-none absolute inset-1.5 sm:inset-3 border border-[#c9a252]/18" />

        {/* Running Header */}
        <div className="relative z-10 mb-1.5 sm:mb-3 flex items-center justify-between gap-1 border-b border-[#c9a252]/25 pb-1.5 sm:pb-2 text-[8px] sm:text-[10px] uppercase tracking-[0.1em] sm:tracking-[0.2em] opacity-70 truncate">
          {side === 'left' ? (
            <>
              <span className="truncate">
                {snapshot.bookName} · Ch. {snapshot.chapterNum}
              </span>
              <span className="hidden sm:inline">
                {snapshot.testament === 'OT'
                  ? 'Old Testament'
                  : 'New Testament'}
              </span>
            </>
          ) : (
            <>
              <span className="truncate">{translationLabel}</span>
              <span className="shrink-0">
                {snapshot.spreadNumber}/{snapshot.totalSpreads}
              </span>
            </>
          )}
        </div>

        {/* Page Body — keyed per page so every turn resets scrollTop cleanly to 0 */}
        <div
          key={`${snapshot.osis}:${snapshot.chapterNum}:${snapshot.pageNumber}`}
          className="relative z-10 flex-1 min-h-0 overflow-y-auto pt-0.5 pr-0.5 sm:pr-2 [scrollbar-width:thin]"
        >
          {snapshot.isFirstPageOfChapter && (
            <header className="mb-2 sm:mb-3 [@media(max-height:740px)]:mb-2 border-b border-[#c9a252]/25 pb-1.5 sm:pb-2.5 [@media(max-height:740px)]:pb-1.5">
              <div className="text-[8px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#b88d3a]">
                {snapshot.category}
              </div>
              <h2 className="mt-0.5 font-serif-scripture text-base sm:text-3xl [@media(max-height:740px)]:sm:text-2xl font-semibold leading-tight">
                {snapshot.bookName} {snapshot.chapterNum}
              </h2>
              <p className="mt-0.5 hidden sm:block [@media(max-height:740px)]:hidden text-xs opacity-70">
                {snapshot.description}
              </p>
            </header>
          )}

          {snapshot.verses.length > 0 ? (
            <div className="space-y-1.5 sm:space-y-2 [@media(max-height:740px)]:sm:space-y-1.5 font-serif-scripture leading-[1.48] sm:leading-[1.64] [@media(max-height:740px)]:sm:leading-[1.48]">
              {snapshot.verses.map((v) => {
                const key = `${snapshot.osis}:${snapshot.chapterNum}:${v.number}`;
                const hl = highlights[key];
                const isSelected = interactive && activeVerseNum === v.number;
                const isBookmarkedRow = bookmarks.some((b) => b.id === key);
                const dropCapFirst =
                  snapshot.isFirstPageOfChapter &&
                  v.number === 1 &&
                  v.text.length > 1;

                return (
                  <div
                    key={v.number}
                    ref={
                      interactive && registerVerseRef
                        ? (el) => registerVerseRef(v.number, el)
                        : undefined
                    }
                    onClick={
                      interactive && onSelectVerse
                        ? () => onSelectVerse(v.number)
                        : undefined
                    }
                    style={{
                      fontSize: isTwoPage
                        ? `${fontSize}px`
                        : `clamp(14px, 4vw, ${fontSize}px)`,
                    }}
                    className={`rounded-xs px-1 sm:px-2.5 py-0.5 sm:py-1 transition ${
                      interactive ? 'cursor-pointer' : ''
                    } ${
                      hl
                        ? isLight
                          ? HIGHLIGHT_STYLES[hl.color].light
                          : HIGHLIGHT_STYLES[hl.color].dark
                        : ''
                    } ${
                      isSelected
                        ? isLight
                          ? 'bg-[#d9c59d]/55'
                          : 'bg-[#c9a252]/14'
                        : interactive
                          ? isLight
                            ? 'hover:bg-[#7d5e3a]/10'
                            : 'hover:bg-white/5'
                          : ''
                    }`}
                  >
                    {dropCapFirst ? (
                      <>
                        <span
                          className={`relative float-left mr-1.5 sm:mr-2 mt-0.5 sm:mt-1 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center border font-serif-scripture text-xl sm:text-2xl font-semibold shadow-sm ${
                            isLight
                              ? 'border-[#b48938] bg-[#782620] text-[#faeccb]'
                              : 'border-[#d4af5c]/80 bg-[#5c1d18] text-[#f9e7be]'
                          }`}
                        >
                          <span className="absolute -left-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center bg-[#c9a252] font-sans-ui text-[9px] font-bold leading-none text-[#16100c]">
                            1
                          </span>
                          {v.text[0]}
                        </span>
                        <span>{v.text.slice(1)}</span>
                      </>
                    ) : (
                      <>
                        <sup className="mr-1.5 font-sans-ui text-[0.62em] font-semibold text-[#b88d3a]">
                          {v.number}
                        </sup>
                        <span>{v.text}</span>
                      </>
                    )}
                    {isBookmarkedRow && (
                      <Bookmark className="ml-1.5 inline h-3.5 w-3.5 text-[#c9a252]" />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center opacity-55">
              <div className="h-px w-16 bg-[#c9a252]/40" />
              <p className="mt-4 font-serif-scripture text-lg italic">
                End of {snapshot.bookName} Chapter {snapshot.chapterNum}
              </p>
              <p className="mt-1 text-xs">
                Turn page to continue to the next chapter
              </p>
              <div className="mt-4 h-px w-16 bg-[#c9a252]/40" />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-10 mt-1.5 sm:mt-3 flex items-center justify-between gap-1 border-t border-[#c9a252]/20 pt-1.5 sm:pt-2.5 text-[10px] sm:text-xs">
          {showFooterPrev ? (
            <button
              type="button"
              onClick={interactive ? onPrevClick : undefined}
              disabled={!interactive || disablePrev}
              className="flex items-center gap-0.5 sm:gap-1 border border-[#c9a252]/30 px-1.5 sm:px-2.5 py-1 disabled:opacity-30 hover:bg-[#c9a252]/15"
            >
              <ChevronLeft className="h-3.5 w-3.5 text-[#c9a252]" />
              <span className="hidden sm:inline">{prevLabel}</span>
            </button>
          ) : (
            <span className="font-serif-scripture text-[10px] sm:text-xs opacity-70">
              <span className="hidden sm:inline">Page </span>
              {Math.min(snapshot.totalPages, snapshot.pageNumber)}/{snapshot.totalPages}
            </span>
          )}

          {showFooterPrev && (
            <span className="font-serif-scripture text-[10px] sm:text-xs opacity-70">
              <span className="hidden sm:inline">Page </span>
              {Math.min(snapshot.totalPages, snapshot.pageNumber)}/{snapshot.totalPages}
            </span>
          )}

          {showFooterNext && (
            <button
              type="button"
              onClick={interactive ? onNextClick : undefined}
              disabled={!interactive || disableNext}
              className="flex items-center gap-0.5 sm:gap-1 border border-[#c9a252]/30 px-1.5 sm:px-2.5 py-1 disabled:opacity-30 hover:bg-[#c9a252]/15"
            >
              <span className="hidden sm:inline">{nextLabel}</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#c9a252]" />
            </button>
          )}
        </div>
      </div>
    );
  },
);

export const BibleReaderModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);

  const selectedOsis = useBibleStore((s) => s.selectedOsis);
  const selectedChapter = useBibleStore((s) => s.selectedChapter);
  const selectedVerse = useBibleStore((s) => s.selectedVerse);
  const coverPromptNonce = useBibleStore((s) => s.coverPromptNonce);
  const translation = useBibleStore((s) => s.translation);
  const bookmarks = useBibleStore((s) => s.bookmarks);
  const highlights = useBibleStore((s) => s.highlights);
  const readChapters = useBibleStore((s) => s.readChapters);

  const setTranslation = useBibleStore((s) => s.setTranslation);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const markChapterRead = useBibleStore((s) => s.markChapterRead);
  const toggleBookmark = useBibleStore((s) => s.toggleBookmark);
  const setHighlight = useBibleStore((s) => s.setHighlight);

  const fontSize = useSettingsStore((s) => s.readerFontSize);
  const theme = useSettingsStore((s) => s.readerTheme);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const isTwoPage = useIsTwoPageSpread();

  const [translations, setTranslations] = useState<TranslationMeta[]>([]);
  const [chapterData, setChapterData] = useState<{
    book: BibleBookData;
    chapter: BibleChapter;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeVerseNum, setActiveVerseNum] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedFeedback, setSharedFeedback] = useState<string | null>(null);
  const [showHighlightPalette, setShowHighlightPalette] = useState(false);

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [openingPhase, setOpeningPhase] = useState<
    'idle' | 'cover' | 'waiting' | 'animating'
  >('idle');
  const [openingNonce, setOpeningNonce] = useState(0);
  const [flipState, setFlipState] = useState<FlipState | null>(null);
  const [spreadMetrics, setSpreadMetrics] = useState(() =>
    estimateInitialSpreadMetrics(),
  );

  const bookShellRef = useRef<HTMLDivElement>(null);
  const leatherFrameRef = useRef<HTMLDivElement>(null);
  const leftPageSlotRef = useRef<HTMLDivElement>(null);
  const parchmentRef = useRef<HTMLDivElement>(null);
  const prevBookOpenRef = useRef<{
    wasOpen: boolean;
    osis: string;
    coverNonce: number;
  }>({
    wasOpen: false,
    osis: '',
    coverNonce: 0,
  });
  const pendingSpreadTargetRef = useRef<'start' | 'end' | number>('start');
  const preloadedChapterKeyRef = useRef<string | null>(null);
  const verseRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const flipStateRef = useRef<FlipState | null>(null);
  flipStateRef.current = flipState;

  const navActionsRef = useRef<{
    next: () => void;
    prev: () => void;
    openCover: () => void;
  }>({
    next: () => {},
    prev: () => {},
    openCover: () => {},
  });

  useEffect(() => {
    void getAvailableTranslations().then(setTranslations);
  }, []);

  // Detect fresh book opening / book switching / presenting closed leather cover first
  useEffect(() => {
    if (activePanel !== 'reader') {
      prevBookOpenRef.current.wasOpen = false;
      setOpeningPhase('idle');
      setIsClosing(false);
      setFlipState(null);
      return;
    }

    const justOpened = !prevBookOpenRef.current.wasOpen;
    const switchedBook = prevBookOpenRef.current.osis !== selectedOsis;
    const shouldPresentCover =
      coverPromptNonce !== prevBookOpenRef.current.coverNonce;

    prevBookOpenRef.current = {
      wasOpen: true,
      osis: selectedOsis,
      coverNonce: coverPromptNonce,
    };

    if (justOpened || switchedBook || shouldPresentCover) {
      setIsClosing(false);
      setFlipState(null);
      if (selectedVerse == null) {
        setSpreadIndex(0);
      }
      if (shouldPresentCover) {
        setOpeningPhase('cover');
      } else {
        audioService.playBookOpen();
        if (!reducedMotion) {
          setOpeningPhase('waiting');
        }
      }
    }
  }, [
    activePanel,
    selectedOsis,
    selectedVerse,
    coverPromptNonce,
    reducedMotion,
  ]);

  // Measure live parchment interior (clientWidth/Height inside 1px border) so DOM flip aligns 1:1
  const syncSpreadMetrics = useCallback(() => {
    const el = parchmentRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w <= 0 || h <= 0) return;
    const offsetLeft = el.offsetLeft + el.clientLeft;
    const offsetTop = el.offsetTop + el.clientTop;
    setSpreadMetrics((prev) =>
      prev.width === w &&
      prev.height === h &&
      prev.offsetLeft === offsetLeft &&
      prev.offsetTop === offsetTop
        ? prev
        : { width: w, height: h, offsetLeft, offsetTop },
    );
  }, []);

  useLayoutEffect(() => {
    if (activePanel !== 'reader') return;
    syncSpreadMetrics();
    const el = parchmentRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncSpreadMetrics);
    ro.observe(el);
    window.addEventListener('resize', syncSpreadMetrics);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncSpreadMetrics);
    };
  }, [activePanel, isTwoPage, selectedVerse, activeVerseNum, syncSpreadMetrics]);

  // Fetch chapter text
  useEffect(() => {
    if (activePanel !== 'reader') return;
    const key = `${translation}:${selectedOsis}:${selectedChapter}`;
    if (preloadedChapterKeyRef.current === key) {
      preloadedChapterKeyRef.current = null;
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setShowHighlightPalette(false);

    fetchBibleChapter(translation, selectedOsis, selectedChapter)
      .then((res) => {
        if (cancelled) return;
        setChapterData(res);
        setLoading(false);
        setActiveVerseNum(selectedVerse ?? null);
        if (selectedVerse) {
          pendingSpreadTargetRef.current = selectedVerse;
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setChapterData(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load this Scripture chapter.',
        );
        setLoading(false);
        setOpeningPhase('idle');
      });

    return () => {
      cancelled = true;
    };
  }, [activePanel, translation, selectedOsis, selectedChapter, selectedVerse]);

  const pages = useMemo(() => {
    if (!chapterData) return [[]];
    return paginateVerses(
      chapterData.chapter.verses,
      fontSize,
      isTwoPage,
      spreadMetrics.width,
      spreadMetrics.height,
    );
  }, [chapterData, fontSize, isTwoPage, spreadMetrics.width, spreadMetrics.height]);

  const totalSpreads = useMemo(
    () => (isTwoPage ? Math.max(1, Math.ceil(pages.length / 2)) : pages.length),
    [pages.length, isTwoPage],
  );

  // Align spreadIndex when chapter or target verse loads
  useEffect(() => {
    if (!chapterData) return;
    const target = pendingSpreadTargetRef.current;
    if (typeof target === 'number') {
      const pageIdx = pages.findIndex((pg) =>
        pg.some((v) => v.number === target),
      );
      const safePage = pageIdx >= 0 ? pageIdx : 0;
      setSpreadIndex(isTwoPage ? Math.floor(safePage / 2) : safePage);
      pendingSpreadTargetRef.current = 'start';
      requestAnimationFrame(() => {
        verseRefs.current
          .get(target)
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } else if (target === 'end') {
      setSpreadIndex(Math.max(0, totalSpreads - 1));
      pendingSpreadTargetRef.current = 'start';
    } else {
      setSpreadIndex((prev) => Math.min(prev, Math.max(0, totalSpreads - 1)));
    }
  }, [chapterData, pages, isTwoPage, totalSpreads]);

  const bookMeta = BOOK_BY_OSIS[selectedOsis] ?? BIBLE_BOOKS[0];

  // Quietly pre-fetch adjacent chapters/books so Next/Prev Chapter flips start with 0ms wait
  useEffect(() => {
    if (activePanel !== 'reader' || !chapterData || loading) return;
    if (selectedChapter < bookMeta.chapters) {
      void fetchBibleChapter(translation, selectedOsis, selectedChapter + 1).catch(
        () => {},
      );
    } else {
      const nextBook = BIBLE_BOOKS.find((b) => b.id === bookMeta.id + 1);
      if (nextBook) {
        void fetchBibleChapter(translation, nextBook.osis, 1).catch(() => {});
      }
    }
    if (selectedChapter > 1) {
      void fetchBibleChapter(translation, selectedOsis, selectedChapter - 1).catch(
        () => {},
      );
    }
  }, [activePanel, chapterData, loading, translation, selectedOsis, selectedChapter, bookMeta]);
  const currentTranslationMeta = useMemo(
    () => translations.find((t) => t.slug === translation),
    [translations, translation],
  );
  const isLight = theme === 'light';
  const translationLabel =
    currentTranslationMeta?.shortName ?? translation.toUpperCase();

  const buildSpreadSnapshots = useCallback(
    (
      osis: string,
      chNum: number,
      chPages: BibleVerse[][],
      sIdx: number,
    ): { left: PageSnapshot; right: PageSnapshot | null } => {
      const meta = BOOK_BY_OSIS[osis] ?? BIBLE_BOOKS[0];
      const sTotal = isTwoPage
        ? Math.max(1, Math.ceil(chPages.length / 2))
        : chPages.length;
      const lIdx = isTwoPage ? sIdx * 2 : sIdx;
      const rIdx = isTwoPage ? sIdx * 2 + 1 : -1;

      const left: PageSnapshot = {
        osis,
        bookName: meta.name,
        testament: meta.testament,
        category: meta.category,
        description: meta.description,
        chapterNum: chNum,
        pageNumber: lIdx + 1,
        totalPages: chPages.length,
        verses: chPages[lIdx] ?? [],
        isFirstPageOfChapter: sIdx === 0,
        spreadNumber: sIdx + 1,
        totalSpreads: sTotal,
      };

      const right: PageSnapshot | null = isTwoPage
        ? {
            osis,
            bookName: meta.name,
            testament: meta.testament,
            category: meta.category,
            description: meta.description,
            chapterNum: chNum,
            pageNumber: Math.min(chPages.length, rIdx + 1),
            totalPages: chPages.length,
            verses: chPages[rIdx] ?? [],
            isFirstPageOfChapter: false,
            spreadNumber: sIdx + 1,
            totalSpreads: sTotal,
          }
        : null;

      return { left, right };
    },
    [isTwoPage],
  );

  // Trigger Codex DOM Opening the moment chapterData & parchment metrics are ready
  useEffect(() => {
    if (
      openingPhase !== 'waiting' ||
      loading ||
      !chapterData ||
      chapterData.book.book !== selectedOsis ||
      chapterData.chapter.chapter !== selectedChapter
    ) {
      return;
    }
    if (selectedVerse != null) {
      const pIdx = pages.findIndex((pg) =>
        pg.some((v) => v.number === selectedVerse),
      );
      const safePage = pIdx >= 0 ? pIdx : 0;
      const targetSpread = isTwoPage ? Math.floor(safePage / 2) : safePage;
      if (spreadIndex !== targetSpread) {
        setSpreadIndex(targetSpread);
        return;
      }
    }
    syncSpreadMetrics();
    setOpeningNonce(Date.now() + Math.random());
    setOpeningPhase('animating');
  }, [
    openingPhase,
    loading,
    chapterData,
    selectedOsis,
    selectedChapter,
    selectedVerse,
    pages,
    isTwoPage,
    spreadIndex,
    syncSpreadMetrics,
  ]);

  useEffect(() => {
    if (activePanel !== 'reader') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (openingPhase === 'cover') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') {
          e.preventDefault();
          navActionsRef.current.openCover();
        }
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'PageDown') {
        e.preventDefault();
        navActionsRef.current.next();
      } else if (e.code === 'ArrowLeft' || e.code === 'PageUp') {
        e.preventDefault();
        navActionsRef.current.prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePanel, openingPhase, reducedMotion]);

  const registerVerseRef = useCallback(
    (vNum: number, el: HTMLDivElement | null) => {
      if (el) verseRefs.current.set(vNum, el);
      else verseRefs.current.delete(vNum);
    },
    [],
  );

  if (activePanel !== 'reader') return null;

  const isChapterRead = readChapters.includes(`${selectedOsis}:${selectedChapter}`);
  const isCoverInspecting = openingPhase === 'cover';
  const isWaitingChapter = openingPhase === 'waiting';
  const isAnimatingOpening = openingPhase === 'animating';

  const handleOpenFromCover = () => {
    audioService.playBookOpen();
    syncSpreadMetrics();
    if (reducedMotion) {
      setOpeningPhase('idle');
      return;
    }
    const readyNow =
      !loading &&
      chapterData &&
      chapterData.book.book === selectedOsis &&
      chapterData.chapter.chapter === selectedChapter &&
      selectedVerse == null;
    if (readyNow) {
      setOpeningNonce(Date.now() + Math.random());
      setOpeningPhase('animating');
    } else {
      setOpeningPhase('waiting');
    }
  };
  navActionsRef.current.openCover = handleOpenFromCover;

  const getFooterButtonMeta = (snap: PageSnapshot) => {
    const meta = BOOK_BY_OSIS[snap.osis] ?? bookMeta;
    return {
      disablePrev: meta.id === 1 && snap.chapterNum === 1 && snap.spreadNumber <= 1,
      disableNext:
        meta.id === 66 &&
        snap.chapterNum === meta.chapters &&
        snap.spreadNumber >= snap.totalSpreads,
      prevLabel: snap.spreadNumber <= 1 ? 'Prev Chapter' : 'Prev Page',
      nextLabel:
        snap.spreadNumber >= snap.totalSpreads ? 'Next Chapter' : 'Next Page',
    };
  };

  const launchRealFlip = (
    dir: 'next' | 'prev',
    fromSnap: { left: PageSnapshot; right: PageSnapshot | null },
    toSnap: { left: PageSnapshot; right: PageSnapshot | null },
    commit: () => void,
  ) => {
    audioService.playPageTurn();
    if (reducedMotion) {
      commit();
      return;
    }

    syncSpreadMetrics();
    const nonce = Date.now() + Math.random();
    setFlipState({
      nonce,
      dir,
      fromLeft: fromSnap.left,
      fromRight: fromSnap.right,
      toLeft: toSnap.left,
      toRight: toSnap.right,
      commit,
    });
  };

  const turnToChapter = (
    targetCh: number,
    landing: 'start' | 'end' = 'start',
  ) => {
    if (loading || !chapterData || isWaitingChapter || isAnimatingOpening) return;
    if (targetCh === selectedChapter) return;
    const dir: 'next' | 'prev' = targetCh > selectedChapter ? 'next' : 'prev';
    const currentSnap = buildSpreadSnapshots(
      selectedOsis,
      selectedChapter,
      pages,
      spreadIndex,
    );

    void fetchBibleChapter(translation, selectedOsis, targetCh)
      .then((res) => {
        const nextChPages = paginateVerses(
          res.chapter.verses,
          fontSize,
          isTwoPage,
          spreadMetrics.width,
          spreadMetrics.height,
        );
        const nextTotalSpreads = isTwoPage
          ? Math.max(1, Math.ceil(nextChPages.length / 2))
          : nextChPages.length;
        const targetIdx =
          landing === 'end' ? Math.max(0, nextTotalSpreads - 1) : 0;
        const targetSnap = buildSpreadSnapshots(
          selectedOsis,
          targetCh,
          nextChPages,
          targetIdx,
        );
        launchRealFlip(dir, currentSnap, targetSnap, () => {
          preloadedChapterKeyRef.current = `${translation}:${selectedOsis}:${targetCh}`;
          pendingSpreadTargetRef.current = landing;
          setChapterData(res);
          setSpreadIndex(targetIdx);
          setActiveVerseNum(null);
          openBookReader(selectedOsis, targetCh, undefined, undefined, {
            skipCover: true,
          });
        });
      })
      .catch(() => {
        pendingSpreadTargetRef.current = landing;
        if (landing === 'start') setSpreadIndex(0);
        openBookReader(selectedOsis, targetCh, undefined, undefined, {
          skipCover: true,
        });
      });
  };

  const triggerNextPage = () => {
    if (loading || !chapterData || isCoverInspecting || isWaitingChapter || isAnimatingOpening) return;

    if (flipStateRef.current) {
      flipStateRef.current.commit();
      setFlipState(null);
      return;
    }

    const currentSnap = buildSpreadSnapshots(
      selectedOsis,
      selectedChapter,
      pages,
      spreadIndex,
    );

    if (spreadIndex + 1 < totalSpreads) {
      const nextIdx = spreadIndex + 1;
      const nextSnap = buildSpreadSnapshots(
        selectedOsis,
        selectedChapter,
        pages,
        nextIdx,
      );
      launchRealFlip('next', currentSnap, nextSnap, () => {
        setSpreadIndex(nextIdx);
      });
      return;
    }

    markChapterRead(selectedOsis, selectedChapter);

    if (selectedChapter < bookMeta.chapters) {
      turnToChapter(selectedChapter + 1, 'start');
      return;
    }

    const nextBook = BIBLE_BOOKS.find((b) => b.id === bookMeta.id + 1);
    if (nextBook) {
      pendingSpreadTargetRef.current = 'start';
      setSpreadIndex(0);
      openBookReader(nextBook.osis, 1, undefined, undefined, {
        skipCover: true,
      });
    }
  };

  const triggerPrevPage = () => {
    if (loading || !chapterData || isCoverInspecting || isWaitingChapter || isAnimatingOpening) return;

    if (flipStateRef.current) {
      flipStateRef.current.commit();
      setFlipState(null);
      return;
    }

    const currentSnap = buildSpreadSnapshots(
      selectedOsis,
      selectedChapter,
      pages,
      spreadIndex,
    );

    if (spreadIndex > 0) {
      const prevIdx = spreadIndex - 1;
      const prevSnap = buildSpreadSnapshots(
        selectedOsis,
        selectedChapter,
        pages,
        prevIdx,
      );
      launchRealFlip('prev', currentSnap, prevSnap, () => {
        setSpreadIndex(prevIdx);
      });
      return;
    }

    if (selectedChapter > 1) {
      turnToChapter(selectedChapter - 1, 'end');
      return;
    }

    const prevBook = BIBLE_BOOKS.find((b) => b.id === bookMeta.id - 1);
    if (prevBook) {
      pendingSpreadTargetRef.current = 'end';
      openBookReader(prevBook.osis, prevBook.chapters, undefined, undefined, {
        skipCover: true,
      });
    }
  };

  navActionsRef.current = {
    next: triggerNextPage,
    prev: triggerPrevPage,
    openCover: handleOpenFromCover,
  };

  const handleCloseBook = () => {
    setOpeningPhase('idle');
    setFlipState(null);
    useGameStore.getState().clearBookReach();
    if (reducedMotion) {
      setActivePanel('none');
      return;
    }
    setIsClosing(true);
    audioService.playPageTurn();
    window.setTimeout(() => {
      setIsClosing(false);
      setActivePanel('none');
    }, 260);
  };

  const handleCopyVerse = async (verseNum: number, text: string) => {
    const formatted = `"${text}" — ${bookMeta.name} ${selectedChapter}:${verseNum} (${translation.toUpperCase()})`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(`${selectedOsis}:${selectedChapter}:${verseNum}`);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  const handleShareVerse = async (verseNum: number, text: string) => {
    const title = `${bookMeta.name} ${selectedChapter}:${verseNum} (${translation.toUpperCase()})`;
    const body = `"${text}" — ${title}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: body });
        return;
      } catch {
        // User cancelled or share unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(body);
      setSharedFeedback('Copied verse text to clipboard');
      window.setTimeout(() => setSharedFeedback(null), 2200);
    } catch {
      // Ignore
    }
  };

  const currentSnap = buildSpreadSnapshots(
    selectedOsis,
    selectedChapter,
    pages,
    spreadIndex,
  );

  const baseLeftSnap = flipState
    ? isTwoPage
      ? flipState.dir === 'next'
        ? flipState.fromLeft
        : flipState.toLeft
      : flipState.dir === 'next'
        ? flipState.toLeft
        : flipState.fromLeft
    : currentSnap.left;

  const baseRightSnap = flipState
    ? flipState.dir === 'next'
      ? flipState.toRight
      : flipState.fromRight
    : currentSnap.right;

  const flipFrontSnap = flipState
    ? isTwoPage
      ? flipState.dir === 'next'
        ? flipState.fromRight!
        : flipState.toRight!
      : flipState.dir === 'next'
        ? flipState.fromLeft
        : flipState.toLeft
    : null;

  const flipBackSnap = flipState
    ? isTwoPage
      ? flipState.dir === 'next'
        ? flipState.toLeft
        : flipState.fromLeft
      : null
    : null;

  const singlePageW = isTwoPage
    ? spreadMetrics.width / 2
    : spreadMetrics.width;
  const pageH = spreadMetrics.height;

  const selectedVerseObj =
    activeVerseNum && chapterData
      ? chapterData.chapter.verses.find((v) => v.number === activeVerseNum)
      : undefined;
  const selectedVerseKey = selectedVerseObj
    ? `${selectedOsis}:${selectedChapter}:${selectedVerseObj.number}`
    : '';
  const isBookmarked = selectedVerseObj
    ? bookmarks.some((b) => b.id === selectedVerseKey)
    : false;

  const isFirstOfBible =
    bookMeta.id === 1 && selectedChapter === 1 && spreadIndex === 0;
  const isLastOfBible =
    bookMeta.id === 66 &&
    selectedChapter === bookMeta.chapters &&
    spreadIndex >= totalSpreads - 1;

  const parchmentBgStyle = {
    background: isLight
      ? 'radial-gradient(ellipse at 50% 42%, #fbf2dd 0%, #f1e2c0 68%, #e4cfa2 100%)'
      : 'radial-gradient(ellipse at 50% 42%, #2c2017 0%, #201610 68%, #160f0b 100%)',
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden p-1.5 sm:p-5 safe-pad">
      {/* Softly dimming sanctuary vignette so 3D reach crossfades without abrupt blink */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(28,18,11,0.84) 0%, rgba(7,5,3,0.97) 100%)',
        }}
      />

      {/* Golden Sanctuary Halo behind Book */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/2 h-[74vh] w-[74vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(201,162,82,0.18) 0%, rgba(201,162,82,0.05) 45%, transparent 72%)',
        }}
      />

      {/* FIXED-HEIGHT TOP SLOT ABOVE THE BOOK (0.0px vertical shift between Cover and Reading) */}
      <div className="relative z-20 mb-2.5 flex min-h-[50px] w-full max-w-6xl shrink-0 items-center">
        {isCoverInspecting ? (
          <div className="flex w-full items-center justify-between gap-2 px-2">
            <div className="text-[11px] uppercase tracking-[0.26em] text-[#cfa857]/85">
              Holding Volume · {bookMeta.name}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-[#c9a252]/25 bg-[#120d0a]/90">
                {translations.map((t, idx) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => setTranslation(t.slug)}
                    title={t.name}
                    className={`px-2 py-1 text-[11px] font-medium tracking-wider transition cursor-pointer ${
                      idx > 0 ? 'border-l border-[#c9a252]/20' : ''
                    } ${
                      translation === t.slug
                        ? 'bg-[#c9a252]/25 text-[#f6e8c3]'
                        : 'text-[#b5a282] hover:bg-white/5 hover:text-[#f3ebd9]'
                    }`}
                  >
                    {t.shortName}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCloseBook}
                className="flex items-center gap-1 border border-[#c9a252]/35 bg-[#17110d]/90 px-2.5 py-1 text-xs text-[#f6efe2] hover:bg-[#c9a252]/20 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Return to Shelf
              </button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="flex w-full flex-wrap items-center justify-between gap-2 border border-[#c9a252]/30 bg-[#17110d]/95 px-3.5 py-2 shadow-xl"
          >
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedOsis}
            onChange={(e) => {
              pendingSpreadTargetRef.current = 'start';
              setSpreadIndex(0);
              openBookReader(e.target.value, 1, undefined, undefined, {
                skipCover: true,
              });
            }}
            className="border border-[#c9a252]/30 bg-[#120d0a] px-2.5 py-1.5 text-xs font-medium text-[#f3ebd9] outline-none"
            aria-label="Select Bible Book"
          >
            <optgroup label="Old Testament">
              {BIBLE_BOOKS.filter((b) => b.testament === 'OT').map((b) => (
                <option key={b.osis} value={b.osis}>
                  {b.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="New Testament">
              {BIBLE_BOOKS.filter((b) => b.testament === 'NT').map((b) => (
                <option key={b.osis} value={b.osis}>
                  {b.name}
                </option>
              ))}
            </optgroup>
          </select>

          <select
            value={selectedChapter}
            onChange={(e) => {
              const targetCh = Number.parseInt(e.target.value, 10);
              if (chapterData && !loading && !reducedMotion && !isWaitingChapter && !isAnimatingOpening) {
                turnToChapter(targetCh, 'start');
              } else {
                pendingSpreadTargetRef.current = 'start';
                setSpreadIndex(0);
                openBookReader(selectedOsis, targetCh, undefined, undefined, {
                  skipCover: true,
                });
              }
            }}
            className="border border-[#c9a252]/30 bg-[#120d0a] px-2.5 py-1.5 text-xs font-medium text-[#f3ebd9] outline-none"
            aria-label="Select Chapter"
          >
            {Array.from({ length: bookMeta.chapters }, (_, i) => i + 1).map(
              (ch) => (
                <option key={ch} value={ch}>
                  Chapter {ch}
                </option>
              ),
            )}
          </select>

          <div className="hidden lg:flex items-center border border-[#c9a252]/25 bg-[#120d0a]">
            {translations.map((t, idx) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setTranslation(t.slug)}
                title={t.name}
                className={`px-2.5 py-1.5 text-[11px] font-medium tracking-wider transition ${
                  idx > 0 ? 'border-l border-[#c9a252]/20' : ''
                } ${
                  translation === t.slug
                    ? 'bg-[#c9a252]/25 text-[#f6e8c3]'
                    : 'text-[#b5a282] hover:bg-white/5 hover:text-[#f3ebd9]'
                }`}
              >
                {t.shortName}
              </button>
            ))}
          </div>

          <select
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            className="lg:hidden border border-[#c9a252]/30 bg-[#120d0a] px-2.5 py-1.5 text-xs font-medium text-[#f3ebd9] outline-none"
            aria-label="Select Translation"
          >
            {translations.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.shortName} — {t.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => markChapterRead(selectedOsis, selectedChapter)}
            className={`flex items-center gap-1 border px-2.5 py-1.5 text-xs transition ${
              isChapterRead
                ? 'border-[#7ba886]/60 bg-[#527c5d]/25 text-[#9fd4aa]'
                : 'border-[#c9a252]/30 text-[#d8cab0] hover:bg-[#c9a252]/15'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {isChapterRead ? 'Read' : 'Mark Read'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActivePanel('search')}
            className="flex items-center gap-1 border border-[#c9a252]/25 px-2.5 py-1.5 text-xs text-[#e1d4bc] hover:bg-white/5"
          >
            <Search className="h-3.5 w-3.5 text-[#c9a252]" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <div className="flex items-center border border-[#c9a252]/25 text-[#e1d4bc]">
            <button
              type="button"
              onClick={() =>
                updateSettings({ readerFontSize: Math.max(15, fontSize - 2) })
              }
              className="px-2 py-1 text-xs hover:bg-[#c9a252]/15"
              title="Decrease font size"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({ readerFontSize: Math.min(26, fontSize + 2) })
              }
              className="border-l border-[#c9a252]/20 px-2 py-1 text-xs hover:bg-[#c9a252]/15"
              title="Increase font size"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSettings({ readerTheme: isLight ? 'dark' : 'light' })
            }
            className="border border-[#c9a252]/25 p-1.5 text-[#e1d4bc] hover:bg-white/5"
            title={isLight ? 'Candlelit Dark Pages' : 'Warm Parchment Pages'}
          >
            {isLight ? (
              <Moon className="h-3.5 w-3.5 text-[#c9a252]" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[#c9a252]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleCloseBook}
            className="ml-1 flex items-center gap-1 border border-[#c9a252]/35 bg-[#c9a252]/10 px-2.5 py-1.5 text-xs text-[#f6efe2] hover:bg-[#c9a252]/20"
            aria-label="Close Bible Reader"
          >
            <X className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
          </motion.div>
        )}
      </div>

      {/* VERSE ACTION RIBBON */}
      {selectedVerseObj && !isCoverInspecting && !isWaitingChapter && !isAnimatingOpening && (
        <div className="relative z-20 mb-1.5 flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-between gap-2 border border-[#c9a252]/30 bg-[#1e1510]/95 px-3 py-1 text-xs text-[#f3ebd9]">
          <div className="font-medium">
            {bookMeta.name} {selectedChapter}:{selectedVerseObj.number}
            {sharedFeedback && (
              <span className="ml-3 text-[#c9a252]">{sharedFeedback}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                toggleBookmark(
                  selectedOsis,
                  selectedChapter,
                  selectedVerseObj.number,
                  selectedVerseObj.text,
                )
              }
              className={`flex items-center gap-1 border px-2.5 py-1 ${
                isBookmarked
                  ? 'border-[#c9a252] bg-[#c9a252]/25 text-[#e6c473]'
                  : 'border-[#c9a252]/30 hover:bg-[#c9a252]/10'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowHighlightPalette((p) => !p)}
                className="flex items-center gap-1 border border-[#c9a252]/30 px-2.5 py-1 hover:bg-[#c9a252]/10"
              >
                <Highlighter className="h-3.5 w-3.5" />
                Highlight
              </button>
              {showHighlightPalette && (
                <div className="absolute right-0 top-full z-30 mt-1 flex items-center gap-1.5 border border-[#c9a252]/40 bg-[#1c140f] p-2 shadow-lg">
                  {(
                    Object.keys(HIGHLIGHT_STYLES) as VerseHighlight['color'][]
                  ).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        setHighlight(
                          selectedOsis,
                          selectedChapter,
                          selectedVerseObj.number,
                          color,
                        );
                        setShowHighlightPalette(false);
                      }}
                      className={`h-5 w-5 rounded-full border border-white/25 ${HIGHLIGHT_STYLES[color].dot}`}
                      title={HIGHLIGHT_STYLES[color].label}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setHighlight(
                        selectedOsis,
                        selectedChapter,
                        selectedVerseObj.number,
                        null,
                      );
                      setShowHighlightPalette(false);
                    }}
                    className="px-1.5 text-[11px] opacity-80 hover:opacity-100"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                void handleCopyVerse(
                  selectedVerseObj.number,
                  selectedVerseObj.text,
                )
              }
              className="flex items-center gap-1 border border-[#c9a252]/30 px-2.5 py-1 hover:bg-[#c9a252]/10"
            >
              {copiedId === selectedVerseKey ? (
                <Check className="h-3.5 w-3.5 text-[#7ab87f]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedId === selectedVerseKey ? 'Copied' : 'Copy'}
            </button>

            <button
              type="button"
              onClick={() =>
                void handleShareVerse(
                  selectedVerseObj.number,
                  selectedVerseObj.text,
                )
              }
              className="flex items-center gap-1 border border-[#c9a252]/30 px-2.5 py-1 hover:bg-[#c9a252]/10"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          </div>
        </div>
      )}

      {/* OPEN LEATHER-BOUND BOOK CONTAINER */}
      <motion.div
        animate={
          isClosing
            ? { scale: 0.88, opacity: 0, y: 24 }
            : { opacity: 1 }
        }
        transition={{
          duration: isClosing ? 0.24 : 0.12,
          ease: 'easeOut',
        }}
        style={{
          perspective: '2400px',
          perspectiveOrigin: '50% 48%',
          transformStyle: 'preserve-3d',
        }}
        className="relative z-10 w-full max-w-6xl flex-1 min-h-0"
      >
        <div
          ref={bookShellRef}
          className="relative h-full w-full"
          style={{
            transformStyle: 'preserve-3d',
            transform:
              isCoverInspecting || isWaitingChapter
                ? isTwoPage
                  ? 'translate3d(-25%, 0, 0) scale(0.96)'
                  : 'translate3d(0, 0, 0) scale(0.96)'
                : undefined,
          }}
        >
          <div
            ref={leatherFrameRef}
            style={{
              opacity: isCoverInspecting || isWaitingChapter ? 0 : 1,
              pointerEvents:
                isCoverInspecting || isWaitingChapter ? 'none' : 'auto',
            }}
            className="relative flex h-full w-full flex-col rounded-sm border-[6px] border-[#361d14] bg-gradient-to-b from-[#2f1a12] via-[#26140e] to-[#1e100b] px-2.5 pt-2 pb-3.5 sm:px-4 sm:pt-3 sm:pb-4.5 shadow-[0_30px_75px_rgba(0,0,0,0.88)]"
          >
          {/* Brass Leather Corner Clasps */}
          <div className="pointer-events-none absolute -left-1.5 -top-1.5 h-5 w-5 border-l-2 border-t-2 border-[#d4af5c]/80" />
          <div className="pointer-events-none absolute -right-1.5 -top-1.5 h-5 w-5 border-r-2 border-t-2 border-[#d4af5c]/80" />
          <div className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-5 w-5 border-b-2 border-l-2 border-[#d4af5c]/80" />
          <div className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-5 w-5 border-b-2 border-r-2 border-[#d4af5c]/80" />

          {/* Stacked Gilt-Edged Paper Block */}
          <div
            className="pointer-events-none absolute inset-y-2 left-1 w-2 border-l border-[#c9a252]/40"
            style={{
              background: isLight
                ? 'repeating-linear-gradient(to right, #c9b07d 0px, #f2e4c7 1px, #bda370 2px)'
                : 'repeating-linear-gradient(to right, #5e4728 0px, #8f6e3e 1px, #3b2a19 2px)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-y-2 right-1 w-2 border-r border-[#c9a252]/40"
            style={{
              background: isLight
                ? 'repeating-linear-gradient(to right, #c9b07d 0px, #f2e4c7 1px, #bda370 2px)'
                : 'repeating-linear-gradient(to right, #5e4728 0px, #8f6e3e 1px, #3b2a19 2px)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-3 bottom-1 h-2.5 border-b border-[#c9a252]/35"
            style={{
              background: isLight
                ? 'repeating-linear-gradient(to bottom, #e8d8b5 0px, #cdb686 1px, #f2e4c7 2px)'
                : 'repeating-linear-gradient(to bottom, #4a3723 0px, #7a5c32 1px, #2b1e13 2px)',
            }}
          />

          {/* Parchment Pages Surface */}
          <div
            ref={parchmentRef}
            className={`relative grid h-full w-full flex-1 min-h-0 overflow-visible border ${
              isTwoPage ? 'grid-cols-2' : 'grid-cols-1'
            } ${
              isLight
                ? 'border-[#b99b63] text-[#2a1d13] shadow-[inset_10px_0_24px_rgba(90,62,30,0.14),inset_-10px_0_24px_rgba(90,62,30,0.14)]'
                : 'border-[#6d5033] text-[#f5ead4] shadow-[inset_12px_0_28px_rgba(0,0,0,0.55),inset_-12px_0_28px_rgba(0,0,0,0.55)]'
            }`}
            style={parchmentBgStyle}
          >
            {/* Center Cylindrical Spine Shading & Crimson Silk Bookmark Ribbon */}
            {isTwoPage && (
              <>
                <div
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-16 -translate-x-1/2"
                  style={{
                    background: isLight
                      ? 'linear-gradient(to right, rgba(60,40,18,0) 0%, rgba(255,250,235,0.28) 26%, rgba(60,40,18,0.18) 46%, rgba(35,20,8,0.38) 50%, rgba(60,40,18,0.18) 54%, rgba(255,250,235,0.28) 74%, rgba(60,40,18,0) 100%)'
                      : 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(220,180,115,0.06) 24%, rgba(0,0,0,0.42) 45%, rgba(0,0,0,0.78) 50%, rgba(0,0,0,0.42) 55%, rgba(220,180,115,0.06) 76%, rgba(0,0,0,0) 100%)',
                  }}
                />
                <div
                  className="pointer-events-none absolute left-1/2 top-0 z-10 h-24 w-3 -translate-x-1/2 bg-gradient-to-b from-[#7a2222] to-[#9b2f2f] shadow-lg"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
                  }}
                />
              </>
            )}

            {/* LEFT PAGE */}
            <div
              ref={leftPageSlotRef}
              className="relative h-full min-h-0 overflow-hidden"
            >
              {loading && !flipState && (
                <div className="flex h-full items-center justify-center text-sm opacity-75">
                  Opening {bookMeta.name} Chapter {selectedChapter}...
                </div>
              )}

              {error && !loading && !flipState && (
                <div className="m-8 border border-red-400/40 bg-red-950/20 p-5 text-sm">
                  <div className="flex items-center gap-2 font-medium text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    Scripture Unavailable
                  </div>
                  <p className="mt-2 leading-relaxed opacity-85">{error}</p>
                </div>
              )}

              {(chapterData || flipState) && !loading && !error && (() => {
                const leftMeta = getFooterButtonMeta(baseLeftSnap);
                return (
                  <PageSheetFace
                    snapshot={baseLeftSnap}
                    side="left"
                    isTwoPage={isTwoPage}
                    isLight={isLight}
                    fontSize={fontSize}
                    translationLabel={translationLabel}
                    activeVerseNum={activeVerseNum}
                    highlights={highlights}
                    bookmarks={bookmarks}
                    onSelectVerse={(vNum) =>
                      setActiveVerseNum(activeVerseNum === vNum ? null : vNum)
                    }
                    registerVerseRef={registerVerseRef}
                    interactive={!flipState && !isWaitingChapter && !isAnimatingOpening}
                    onPrevClick={triggerPrevPage}
                    onNextClick={triggerNextPage}
                    disablePrev={leftMeta.disablePrev}
                    disableNext={leftMeta.disableNext}
                    prevLabel={leftMeta.prevLabel}
                    nextLabel={leftMeta.nextLabel}
                  />
                );
              })()}

              {/* Interactive Bottom-Left Page Corner Curl */}
              {!isFirstOfBible &&
                !flipState &&
                !loading &&
                !isWaitingChapter &&
                !isAnimatingOpening && (
                  <button
                    type="button"
                    onClick={triggerPrevPage}
                    title="Turn to Previous Page"
                    aria-label="Turn to Previous Page"
                    className="group absolute bottom-0 left-0 z-20 h-11 w-11 cursor-pointer overflow-hidden focus:outline-none"
                  >
                    <span
                      className={`absolute bottom-0 left-0 h-0 w-0 border-b-[22px] border-r-[22px] border-r-transparent transition-all duration-200 group-hover:border-b-[32px] group-hover:border-r-[32px] ${
                        isLight ? 'border-b-[#dbc495]' : 'border-b-[#36261a]'
                      }`}
                    />
                    <span className="absolute bottom-0 left-0 h-0 w-0 border-t-[16px] border-l-[16px] border-t-transparent border-l-[#c9a252]/30 transition-all duration-200 group-hover:border-t-[24px] group-hover:border-l-[24px]" />
                  </button>
                )}
            </div>

            {/* RIGHT PAGE (DESKTOP TWO-PAGE SPREAD) */}
            {isTwoPage && (
              <div className="relative h-full min-h-0 overflow-hidden">
                {(chapterData || flipState) &&
                  !loading &&
                  !error &&
                  baseRightSnap && (() => {
                    const rightMeta = getFooterButtonMeta(baseRightSnap);
                    return (
                      <PageSheetFace
                        snapshot={baseRightSnap}
                        side="right"
                        isTwoPage={isTwoPage}
                        isLight={isLight}
                        fontSize={fontSize}
                        translationLabel={translationLabel}
                        activeVerseNum={activeVerseNum}
                        highlights={highlights}
                        bookmarks={bookmarks}
                        onSelectVerse={(vNum) =>
                          setActiveVerseNum(activeVerseNum === vNum ? null : vNum)
                        }
                        registerVerseRef={registerVerseRef}
                        interactive={!flipState && !isWaitingChapter && !isAnimatingOpening}
                        onNextClick={triggerNextPage}
                        disableNext={rightMeta.disableNext}
                        nextLabel={rightMeta.nextLabel}
                      />
                    );
                  })()}

                {/* Interactive Bottom-Right Page Corner Curl */}
                {!isLastOfBible &&
                  !flipState &&
                  !loading &&
                  !isWaitingChapter &&
                  !isAnimatingOpening && (
                    <button
                      type="button"
                      onClick={triggerNextPage}
                      title="Turn to Next Page"
                      aria-label="Turn to Next Page"
                      className="group absolute bottom-0 right-0 z-20 h-11 w-11 cursor-pointer overflow-hidden focus:outline-none"
                    >
                      <span
                        className={`absolute bottom-0 right-0 h-0 w-0 border-b-[22px] border-l-[22px] border-l-transparent transition-all duration-200 group-hover:border-b-[32px] group-hover:border-l-[32px] ${
                          isLight ? 'border-b-[#dbc495]' : 'border-b-[#36261a]'
                        }`}
                      />
                      <span className="absolute bottom-0 right-0 h-0 w-0 border-t-[16px] border-r-[16px] border-t-transparent border-r-[#c9a252]/30 transition-all duration-200 group-hover:border-t-[24px] group-hover:border-r-[24px]" />
                    </button>
                  )}
              </div>
            )}

            {/* ARTICULATED 10-STRIP CURVED DOM PAGE TURN (0px TEXT SHIFT) */}
            {flipState &&
              flipFrontSnap &&
              !loading &&
              !isWaitingChapter &&
              !isAnimatingOpening && (
                <CurvedDomPageFlip
                  nonce={flipState.nonce}
                  dir={flipState.dir}
                  isTwoPage={isTwoPage}
                  isLight={isLight}
                  parchmentBgStyle={parchmentBgStyle}
                  width={singlePageW}
                  height={pageH}
                  frontFace={(() => {
                    const fm = getFooterButtonMeta(flipFrontSnap);
                    return (
                      <PageSheetFace
                        snapshot={flipFrontSnap}
                        side={isTwoPage ? 'right' : 'left'}
                        isTwoPage={isTwoPage}
                        isLight={isLight}
                        fontSize={fontSize}
                        translationLabel={translationLabel}
                        activeVerseNum={null}
                        highlights={highlights}
                        bookmarks={bookmarks}
                        interactive={false}
                        disablePrev={fm.disablePrev}
                        disableNext={fm.disableNext}
                        prevLabel={fm.prevLabel}
                        nextLabel={fm.nextLabel}
                      />
                    );
                  })()}
                  backFace={
                    flipBackSnap
                      ? (() => {
                          const bm = getFooterButtonMeta(flipBackSnap);
                          return (
                            <PageSheetFace
                              snapshot={flipBackSnap}
                              side="left"
                              isTwoPage={isTwoPage}
                              isLight={isLight}
                              fontSize={fontSize}
                              translationLabel={translationLabel}
                              activeVerseNum={null}
                              highlights={highlights}
                              bookmarks={bookmarks}
                              interactive={false}
                              disablePrev={bm.disablePrev}
                              disableNext={bm.disableNext}
                              prevLabel={bm.prevLabel}
                              nextLabel={bm.nextLabel}
                            />
                          );
                        })()
                      : null
                  }
                  onComplete={(doneNonce) => {
                    const cur = flipStateRef.current;
                    if (!cur || cur.nonce !== doneNonce) return;
                    cur.commit();
                    setFlipState(null);
                  }}
                />
              )}
          </div>
          </div>

          {/* INTERACTIVE CLOSED BOOK COVER (USER CHOOSES WHEN TO OPEN) OR CODEX OPENING SWING */}
          {(isCoverInspecting ||
            isWaitingChapter ||
            (isAnimatingOpening && chapterData && !loading)) && (
            <div
              style={{
                position: 'absolute',
                left: `${spreadMetrics.offsetLeft}px`,
                top: `${spreadMetrics.offsetTop}px`,
                width: `${spreadMetrics.width}px`,
                height: `${spreadMetrics.height}px`,
                pointerEvents: isCoverInspecting ? 'auto' : 'none',
                zIndex: 40,
                transformStyle: 'preserve-3d',
              }}
            >
              {isCoverInspecting || isWaitingChapter ? (
                <InteractiveClosedBookCover
                  isTwoPage={isTwoPage}
                  isLight={isLight}
                  bookName={bookMeta.name}
                  testament={bookMeta.testament}
                  category={bookMeta.category}
                  chapters={bookMeta.chapters}
                  selectedChapter={selectedChapter}
                  description={bookMeta.description}
                  translationLabel={translationLabel}
                  leatherColor={bookMeta.color}
                  width={singlePageW}
                  height={pageH}
                  onOpen={handleOpenFromCover}
                />
              ) : (
                chapterData && (
                  <CodexDomOpening
                    nonce={openingNonce}
                    isTwoPage={isTwoPage}
                    isLight={isLight}
                    bookName={bookMeta.name}
                    testament={bookMeta.testament}
                    category={bookMeta.category}
                    chapters={bookMeta.chapters}
                    selectedChapter={selectedChapter}
                    description={bookMeta.description}
                    translationLabel={translationLabel}
                    leatherColor={bookMeta.color}
                    parchmentBgStyle={parchmentBgStyle}
                    containerRef={bookShellRef}
                    leatherFrameRef={leatherFrameRef}
                    leftPageSlotRef={leftPageSlotRef}
                    width={singlePageW}
                    height={pageH}
                    leftPageNode={(() => {
                      const lm = getFooterButtonMeta(currentSnap.left);
                      return (
                        <PageSheetFace
                          snapshot={currentSnap.left}
                          side="left"
                          isTwoPage={isTwoPage}
                          isLight={isLight}
                          fontSize={fontSize}
                          translationLabel={translationLabel}
                          activeVerseNum={activeVerseNum}
                          highlights={highlights}
                          bookmarks={bookmarks}
                          interactive={false}
                          disablePrev={lm.disablePrev}
                          disableNext={lm.disableNext}
                          prevLabel={lm.prevLabel}
                          nextLabel={lm.nextLabel}
                        />
                      );
                    })()}
                    onComplete={() => {
                      setOpeningPhase('idle');
                    }}
                  />
                )
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Subtle Attribution / Keyboard Hint Footer */}
      <div className="relative z-20 mt-2 flex w-full max-w-6xl items-center justify-between px-1 text-[11px] text-[#9e8c6e]">
        <span>
          {isCoverInspecting
            ? 'Click the embossed book cover or press Enter to open · Press Esc to return to the library'
            : 'Click any verse to bookmark, highlight, copy, or share · Click page corners or press Arrow keys to turn pages'}
        </span>
        <span>
          {currentTranslationMeta
            ? `${currentTranslationMeta.name} (${currentTranslationMeta.year}) · ${currentTranslationMeta.license}`
            : translation.toUpperCase()}
        </span>
      </div>
    </div>
  );
};
