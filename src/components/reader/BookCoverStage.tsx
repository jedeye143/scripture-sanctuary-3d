import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

export interface EmbossedCoverArtProps {
  bookName: string;
  testament: 'OT' | 'NT';
  category: string;
  chapters: number;
  selectedChapter: number;
  description?: string;
  translationLabel: string;
  leatherColor: string;
  /** Optional subtle specular gloss angle (0..100%) when user tilts closed book. */
  glossPos?: { x: number; y: number } | null;
  /** Show interactive "Open Book" seal when waiting for user to choose opening. */
  interactivePrompt?: boolean;
  onOpenClick?: () => void;
}

/**
 * Shared museum-grade embossed leather front cover face used identically by BOTH
 * the Interactive Closed Book Cover preview and CodexDomOpening swing animation.
 */
export const EmbossedLeatherCoverFace: React.FC<EmbossedCoverArtProps> = ({
  bookName,
  testament,
  category,
  chapters,
  selectedChapter,
  description,
  translationLabel,
  leatherColor,
  glossPos = null,
  interactivePrompt = false,
  onOpenClick,
}) => (
  <div
    style={{
      background: `linear-gradient(138deg, ${leatherColor} 0%, #24120c 58%, #160a06 100%)`,
      border: '2px solid #966e30',
      boxShadow:
        'inset 0 0 46px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,224,155,0.22), 14px 24px 48px rgba(0,0,0,0.82)',
    }}
    className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-7 py-8 sm:px-10 sm:py-10 text-center select-none"
  >
    {/* Subtle leather grain & dynamic light sweep */}
    <div
      className="pointer-events-none absolute inset-0 opacity-30"
      style={{
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,220,160,0.03) 0px, rgba(0,0,0,0.06) 2px, transparent 4px)',
      }}
    />
    {glossPos && (
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          background: `radial-gradient(circle at ${glossPos.x}% ${glossPos.y}%, rgba(255,226,154,0.18) 0%, rgba(212,175,92,0.05) 32%, transparent 62%)`,
        }}
      />
    )}

    {/* Left Spine Hinge & 5 Raised Leather Cords */}
    <div className="pointer-events-none absolute inset-y-0 left-0 w-7 sm:w-8 bg-gradient-to-r from-black/60 via-[#5c3622]/25 to-transparent border-r border-[#d4af5c]/25" />
    {[13, 31, 50, 69, 87].map((topPct) => (
      <div
        key={topPct}
        className="pointer-events-none absolute left-0 h-2.5 w-7 sm:w-8 border-y border-[#c9a252]/45 bg-[#1b0e09]/80 shadow-sm"
        style={{ top: `${topPct}%`, transform: 'translateY(-50%)' }}
      />
    ))}

    {/* Gold-Foil Ornamental Frames & Brass Corner Clasps */}
    <div className="pointer-events-none absolute inset-4 sm:inset-5 border-2 border-[#d4af5c]/68" />
    <div className="pointer-events-none absolute inset-6 sm:inset-7 border border-[#d4af5c]/28" />
    <div className="pointer-events-none absolute left-3.5 top-3.5 sm:left-4 sm:top-4 h-5 w-5 border-l-2 border-t-2 border-[#e7c774]" />
    <div className="pointer-events-none absolute right-3.5 top-3.5 sm:right-4 sm:top-4 h-5 w-5 border-r-2 border-t-2 border-[#e7c774]" />
    <div className="pointer-events-none absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 h-5 w-5 border-b-2 border-l-2 border-[#e7c774]" />
    <div className="pointer-events-none absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 h-5 w-5 border-b-2 border-r-2 border-[#e7c774]" />

    {/* Right Fore-Edge Brass Latch Indication */}
    <div className="pointer-events-none absolute right-0 top-1/2 h-14 w-2.5 -translate-y-1/2 border-y border-l border-[#d4af5c]/65 bg-gradient-to-b from-[#9c7333] via-[#d9b45e] to-[#876026] shadow" />

    {/* Top Edition Stamp */}
    <div className="relative z-10 flex flex-col items-center pt-2">
      <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#dec077]/85">
        Sacred Scripture · {translationLabel}
      </span>
      <span className="mt-1.5 text-[10px] uppercase tracking-[0.24em] text-[#cfa857]/60">
        {testament === 'OT' ? 'Old Testament' : 'New Testament'} · {category}
      </span>
    </div>

    {/* Center Gold-Foil Medallion & Embossed Title */}
    <div className="relative z-10 flex max-w-sm flex-col items-center px-3">
      <div className="mb-4 flex items-center gap-3">
        <span className="h-px w-10 bg-[#d4af5c]/50" />
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af5c]/60 bg-[#2b150e]/70 text-sm text-[#ebd088] shadow-inner">
          ✠
        </span>
        <span className="h-px w-10 bg-[#d4af5c]/50" />
      </div>

      <span className="text-[10px] uppercase tracking-[0.28em] text-[#cfa857]/75">
        The Book Of
      </span>
      <h1 className="mt-1.5 font-serif-scripture text-3xl sm:text-5xl font-semibold tracking-[0.12em] text-[#f5dfab] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
        {bookName.toUpperCase()}
      </h1>

      <div className="mt-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#d4af5c]/80">
        <span>Chapter {selectedChapter}</span>
        <span className="opacity-45">·</span>
        <span>
          {chapters} {chapters === 1 ? 'Chapter' : 'Chapters'}
        </span>
      </div>

      {description && (
        <p className="mt-4 max-w-[17rem] font-serif-scripture text-xs sm:text-sm italic leading-relaxed text-[#e6d5b2]/75">
          {description}
        </p>
      )}
    </div>

    {/* Lower Clasp CTA (only active while holding closed cover before opening) */}
    <div className="relative z-10 pb-1">
      {interactivePrompt ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenClick?.();
          }}
          className="group/btn inline-flex items-center gap-2 border border-[#d4af5c]/70 bg-gradient-to-b from-[#6b4820]/70 to-[#3d2511]/85 px-5 py-2.5 text-xs uppercase tracking-[0.22em] text-[#f9e7be] shadow-[0_6px_22px_rgba(0,0,0,0.65)] transition hover:border-[#f0d07a] hover:bg-[#7b5526]/85 hover:text-white cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#ebd088] transition-transform group-hover/btn:scale-110" />
          Open Book
        </button>
      ) : (
        <div className="h-6 text-[10px] uppercase tracking-[0.28em] text-[#cfa857]/55">
          Sanctuary Edition
        </div>
      )}
    </div>
  </div>
);

export interface InteractiveClosedBookCoverProps {
  isTwoPage: boolean;
  isLight: boolean;
  bookName: string;
  testament: 'OT' | 'NT';
  category: string;
  chapters: number;
  selectedChapter: number;
  description: string;
  translationLabel: string;
  leatherColor: string;
  width: number;
  height: number;
  onOpen: () => void;
}

/**
 * Tactile closed tome stage presented after picking up a book or selecting it,
 * letting the user inspect the cover with real mouse parallax and click to open it.
 */
export const InteractiveClosedBookCover: React.FC<
  InteractiveClosedBookCoverProps
> = ({
  isTwoPage,
  isLight,
  bookName,
  testament,
  category,
  chapters,
  selectedChapter,
  description,
  translationLabel,
  leatherColor,
  width,
  height,
  onOpen,
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 1.5,
    ry: -3,
    gx: 45,
    gy: 35,
  });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 9,
      ry: nx * 11,
      gx: (nx + 0.5) * 100,
      gy: (ny + 0.5) * 100,
    });
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: '-6px',
        left: isTwoPage ? `${width}px` : '0px',
        width: `${width + 6}px`,
        height: `${height + 12}px`,
        transformStyle: 'preserve-3d',
        zIndex: 45,
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open the Book of ${bookName}`}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setTilt({ rx: 1.5, ry: -3, gx: 45, gy: 35 });
        }}
        onMouseMove={handleMouseMove}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          cursor: 'pointer',
          transition: hovered
            ? 'transform 120ms ease-out'
            : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${hovered ? 1.018 : 1})`,
          outline: 'none',
        }}
      >
        {/* Protruding Stacked Gilt Page Fore-Edge on Right */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            bottom: '8px',
            right: '-8px',
            width: '9px',
            transform: 'rotateY(68deg)',
            transformOrigin: 'left center',
            background: isLight
              ? 'repeating-linear-gradient(to right, #cbb27c 0px, #f2e4c7 1px, #bda370 2px)'
              : 'repeating-linear-gradient(to right, #6b5230 0px, #b8914e 1px, #422e19 2px)',
            borderRight: '1px solid rgba(212,175,92,0.5)',
          }}
        />

        {/* Back Leather Board Edge Shadow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'translateZ(-14px) translateX(6px) translateY(6px)',
            background: '#120805',
            border: '1px solid #4e341c',
            boxShadow: '0 24px 56px rgba(0,0,0,0.85)',
          }}
        />

        {/* Front Embossed Cover Board */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'translateZ(2px)',
          }}
        >
          <EmbossedLeatherCoverFace
            bookName={bookName}
            testament={testament}
            category={category}
            chapters={chapters}
            selectedChapter={selectedChapter}
            description={description}
            translationLabel={translationLabel}
            leatherColor={leatherColor}
            glossPos={{ x: tilt.gx, y: tilt.gy }}
            interactivePrompt
            onOpenClick={onOpen}
          />
        </div>
      </div>
    </div>
  );
};
