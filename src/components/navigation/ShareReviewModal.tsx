import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Share2, Star, X } from 'lucide-react';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import { audioService } from '../../services/audioService';
import {
  generateShareCard,
  ratingHeadline,
  shareCardToBlob,
  type ShareCardData,
} from '../../utils/shareCard';

const PRAISE_VERSES: Array<[string, string]> = [
  ['Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105'],
  ['In the beginning God created the heaven and the earth.', 'Genesis 1:1'],
  ['For God so loved the world, that he gave his only begotten Son.', 'John 3:16'],
  ['The statutes of the LORD are right, rejoicing the heart.', 'Psalm 19:8'],
  ['And this is life eternal, that they might know thee.', 'John 17:3'],
];

export const ShareReviewModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const pushNotification = useGameStore((s) => s.pushNotification);

  const discoveredBooks = useBibleStore((s) => s.discoveredBooks);
  const readChapters = useBibleStore((s) => s.readChapters);
  const visitedWorlds = useProgressionStore((s) => s.visitedWorlds);
  const points = useProgressionStore((s) => s.points);
  const titles = useProgressionStore((s) => s.titles);

  const [rating, setRating] = useState(() => {
    const saved = Number(localStorage.getItem('bibleverse-share-rating') ?? '5');
    return saved >= 1 && saved <= 5 ? saved : 5;
  });
  const [nameInput, setNameInput] = useState(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('bibleverse-display-name') ?? '';
  });
  const [customNote, setCustomNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (activePanel !== 'share' || bgImage) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setBgImage(img);
    img.src = '/og-preview.jpg';
  }, [activePanel, bgImage]);

  const reviewerName =
    nameInput.trim() ||
    titles[titles.length - 1] ||
    'Reader';

  const versePick = useMemo(() => {
    const seed =
      (discoveredBooks.length * 7 + readChapters.length * 13) %
      PRAISE_VERSES.length;
    return PRAISE_VERSES[seed];
  }, [discoveredBooks.length, readChapters.length]);

  const cardData: ShareCardData = useMemo(
    () => ({
      rating,
      reviewerName,
      customNote,
      verse: versePick[0],
      verseRef: versePick[1],
      booksExplored: discoveredBooks.length,
      chaptersRead: readChapters.length,
      worldsVisited: visitedWorlds.length,
      points,
      bgImage,
    }),
    [
      rating,
      reviewerName,
      customNote,
      versePick,
      discoveredBooks.length,
      readChapters.length,
      visitedWorlds.length,
      points,
      bgImage,
    ],
  );

  const cardUrl = useMemo(() => {
    if (typeof document === 'undefined' || activePanel !== 'share') return '';
    return generateShareCard(cardData).toDataURL('image/png');
  }, [cardData, activePanel]);

  if (activePanel !== 'share') return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareText = `${customNote.trim() || ratingHeadline(rating)} — BibleVerse World (${discoveredBooks.length}/66 books, ${visitedWorlds.length} worlds). “${versePick[0]}” (${versePick[1]})`;

  const handleRate = (r: number) => {
    setRating(r);
    localStorage.setItem('bibleverse-share-rating', String(r));
    audioService.playInteract();
  };

  const handleNameChange = (val: string) => {
    setNameInput(val);
    if (val.trim()) {
      localStorage.setItem('bibleverse-display-name', val.trim());
    }
  };

  const handleDownload = async () => {
    const canvas = generateShareCard(cardData);
    const blob = await shareCardToBlob(canvas);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibleverse-world-${rating}star.png`;
    a.click();
    URL.revokeObjectURL(url);
    pushNotification({
      kind: 'info',
      title: 'Card Saved',
      subtitle: 'Your high-resolution PNG card was downloaded.',
    });
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const canvas = generateShareCard(cardData);
      const blob = await shareCardToBlob(canvas);
      const file = blob
        ? new File([blob], 'bibleverse-world.png', { type: 'image/png' })
        : null;
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
        share?: (data: ShareData) => Promise<void>;
      };
      if (file && nav.canShare?.({ files: [file] })) {
        await nav.share!({
          files: [file],
          title: 'BibleVerse World',
          text: shareText,
        });
      } else if (nav.share) {
        await nav.share({
          title: 'BibleVerse World',
          text: shareText,
          url: appUrl,
        });
      } else {
        await navigator.clipboard.writeText(`${shareText} ${appUrl}`);
        pushNotification({
          kind: 'info',
          title: 'Copied',
          subtitle: 'Your review note was copied to clipboard.',
        });
      }
    } catch {
      // User dismissed share sheet
    } finally {
      setSharing(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      pushNotification({
        kind: 'info',
        title: 'Link Copied',
        subtitle: 'Share BibleVerse World with friends.',
      });
    } catch {
      pushNotification({
        kind: 'info',
        title: 'Copy Failed',
        subtitle: 'Copy the URL directly from your address bar.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-3 sm:p-6 backdrop-blur-sm">
      <div className="flex max-h-[94dvh] w-full max-w-3xl flex-col border border-[#d4af62]/30 bg-[#120d09] text-[#f5ede0] shadow-[0_32px_90px_rgba(0,0,0,0.8)]">
        {/* Clean Editorial Header */}
        <div className="flex items-center justify-between border-b border-[#d4af62]/18 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#d4af62]">
              Share &amp; Review
            </p>
            <h2 className="mt-0.5 font-serif-scripture text-2xl sm:text-3xl font-medium text-[#faf3e4]">
              Create a Share Card
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#b8a586] transition hover:text-[#faf3e4] cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {/* Live High-Res Editorial Card Preview */}
          <div className="overflow-hidden border border-[#d4af62]/22 bg-[#0c0805] shadow-xl">
            <img
              src={cardUrl}
              alt="BibleVerse World share card preview"
              className="block w-full aspect-[1200/630] object-cover"
              draggable={false}
            />
          </div>

          {/* Controls: Rating + Name + Optional Reflection */}
          <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#b4a07e] mb-1.5">
                Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRate(r)}
                    className="p-1 transition hover:scale-110 cursor-pointer"
                    aria-label={`${r} star${r > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        r <= rating
                          ? 'fill-[#e6c26e] text-[#e6c26e]'
                          : 'text-[#d4af62]/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#b4a07e] mb-1.5">
                Your Name (Optional)
              </label>
              <input
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder={titles[titles.length - 1] || 'Reader'}
                className="w-full border border-[#d4af62]/22 bg-[#1a130e] px-3 py-2 text-xs text-[#f5ede0] placeholder-[#7d6e56] outline-none focus:border-[#d4af62]/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#b4a07e] mb-1.5">
              Personal Note (Optional)
            </label>
            <input
              type="text"
              maxLength={110}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder={ratingHeadline(rating)}
              className="w-full border border-[#d4af62]/22 bg-[#1a130e] px-3 py-2 text-xs text-[#f5ede0] placeholder-[#7d6e56] outline-none focus:border-[#d4af62]/60"
            />
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleDownload()}
              className="flex flex-1 items-center justify-center gap-2 bg-[#d4af62] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#140e09] transition hover:bg-[#e5c478] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              disabled={sharing}
              className="flex flex-1 items-center justify-center gap-2 border border-[#d4af62]/45 bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#f3e6cb] transition hover:bg-[#d4af62]/12 disabled:opacity-50 cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-[#d4af62]" />
              {sharing ? 'Sharing…' : 'Share'}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="flex items-center justify-center gap-2 border border-[#d4af62]/25 px-4 py-2.5 text-xs text-[#cbb899] transition hover:border-[#d4af62]/50 hover:text-[#faf3e4] cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4 text-[#d4af62]" />
              )}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
