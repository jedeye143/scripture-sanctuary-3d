import React, { useMemo, useState } from 'react';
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
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const reviewerName =
    (typeof window !== 'undefined' &&
      localStorage.getItem('bibleverse-display-name')) ||
    titles[titles.length - 1] ||
    'A Grateful Pilgrim';

  const versePick = useMemo(() => {
    const seed = (discoveredBooks.length * 7 + readChapters.length * 13) % PRAISE_VERSES.length;
    return PRAISE_VERSES[seed];
  }, [discoveredBooks.length, readChapters.length]);

  const cardData: ShareCardData = useMemo(
    () => ({
      rating,
      reviewerName,
      verse: versePick[0],
      verseRef: versePick[1],
      booksExplored: discoveredBooks.length,
      chaptersRead: readChapters.length,
      worldsVisited: visitedWorlds.length,
      points,
    }),
    [rating, reviewerName, versePick, discoveredBooks.length, readChapters.length, visitedWorlds.length, points],
  );

  const cardUrl = useMemo(() => {
    if (typeof document === 'undefined') return '';
    return generateShareCard(cardData).toDataURL('image/png');
  }, [cardData]);

  if (activePanel !== 'share') return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareText = `${ratingHeadline(rating)} — I explored the 3D BibleVerse World: ${discoveredBooks.length}/66 books, ${visitedWorlds.length} worlds, ${points} faith points. ${versePick[0]} (${versePick[1]})`;

  const handleRate = (r: number) => {
    setRating(r);
    localStorage.setItem('bibleverse-share-rating', String(r));
    audioService.playInteract();
  };

  const handleDownload = async () => {
    const canvas = generateShareCard(cardData);
    const blob = await shareCardToBlob(canvas);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibleverse-review-${rating}stars.png`;
    a.click();
    URL.revokeObjectURL(url);
    pushNotification({
      kind: 'info',
      title: 'Review Card Saved',
      subtitle: 'Your beautiful review image was downloaded.',
    });
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const canvas = generateShareCard(cardData);
      const blob = await shareCardToBlob(canvas);
      const file = blob
        ? new File([blob], 'bibleverse-review.png', { type: 'image/png' })
        : null;
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
        share?: (data: ShareData) => Promise<void>;
      };
      if (file && nav.canShare?.({ files: [file] })) {
        await nav.share!({
          files: [file],
          title: 'BibleVerse World Review',
          text: shareText,
        });
      } else if (nav.share) {
        await nav.share({ title: 'BibleVerse World', text: shareText, url: appUrl });
      } else {
        await navigator.clipboard.writeText(`${shareText} ${appUrl}`);
        pushNotification({
          kind: 'info',
          title: 'Review Copied',
          subtitle: 'Your review text was copied to the clipboard.',
        });
      }
    } catch {
      // User cancelled share sheet — no-op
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
        subtitle: 'Invite friends to explore the BibleVerse World.',
      });
    } catch {
      pushNotification({
        kind: 'info',
        title: 'Copy Failed',
        subtitle: 'Select and copy the address bar link manually.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              Praise & Share
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              Leave Your Review
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Star rating */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#b9a37d]">
              How was your pilgrimage?
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRate(r)}
                  className="p-1 transition hover:scale-110"
                  aria-label={`${r} star${r > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`h-8 w-8 ${
                      r <= rating
                        ? 'fill-[#e8c268] text-[#e8c268]'
                        : 'text-[#c9a252]/35'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="font-serif-scripture text-sm italic text-[#e1c685]">
              {ratingHeadline(rating)}
            </div>
          </div>

          {/* Generated card preview */}
          <div className="mt-5 border border-[#c9a252]/25 bg-[#100c08] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#c9a252]">
                Your Generated Review Card
              </span>
              <span className="text-[10px] text-[#8a7a5e]">
                1200 × 630 · PNG
              </span>
            </div>
            <img
              src={cardUrl}
              alt="Generated BibleVerse World review card"
              className="w-full border border-[#c9a252]/20"
              draggable={false}
            />
          </div>

          {/* Action buttons */}
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void handleDownload()}
              className="flex items-center justify-center gap-2 border border-[#c9a252] bg-[#c9a252]/20 px-4 py-2.5 text-sm font-medium text-[#fbf6ec] hover:bg-[#c9a252]/30"
            >
              <Download className="h-4 w-4 text-[#e8c268]" />
              Save Image
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              disabled={sharing}
              className="flex items-center justify-center gap-2 border border-[#c9a252]/50 bg-[#1d1510] px-4 py-2.5 text-sm font-medium text-[#f3ebd9] hover:bg-[#c9a252]/12 disabled:opacity-50"
            >
              <Share2 className="h-4 w-4 text-[#e8c268]" />
              {sharing ? 'Sharing…' : 'Share Card'}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="flex items-center justify-center gap-2 border border-[#c9a252]/35 bg-[#1d1510] px-4 py-2.5 text-sm text-[#d8cab0] hover:bg-white/5"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4 text-[#c9a252]" />
              )}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-[#8a7a5e]">
            Your review card is generated privately in your browser — no boring
            link required. Share the image anywhere: socials, messages, or
            reviews.
          </p>
        </div>
      </div>
    </div>
  );
};
