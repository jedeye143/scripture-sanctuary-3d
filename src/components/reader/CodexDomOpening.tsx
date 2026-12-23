import React, { useEffect, useMemo, useRef } from 'react';
import { EmbossedLeatherCoverFace } from './BookCoverStage';
import { computeCurvedStripAngles } from './CurvedDomPageFlip';

const STRIP_COUNT = 12;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export interface CodexDomOpeningProps {
  nonce: number;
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
  parchmentBgStyle: React.CSSProperties;
  leftPageNode: React.ReactNode;
  containerRef: React.RefObject<HTMLDivElement | null>;
  leatherFrameRef: React.RefObject<HTMLDivElement | null>;
  leftPageSlotRef: React.RefObject<HTMLDivElement | null>;
  width: number;
  height: number;
  /** Initial scale so opening directly from the interactive cover starts with zero snap. */
  startScale?: number;
  onComplete: (nonce: number) => void;
}

/**
 * Orchestrates the grand codex opening choreography directly over the live DOM spread:
 * 1) The embossed leather hardcover swings -180deg around its spine, revealing the
 *    crimson-and-gold marbled Ex Libris endpaper on the inside front board while the
 *    book smoothly glides into full two-page spread alignment.
 * 2) Curved 12-strip illuminated Vellum Title Flyleaf peels across the spine onto the
 *    left half, landing the pixel-identical HTML Page 1 Verse Drop Cap with 0.0px shift.
 */
export const CodexDomOpening: React.FC<CodexDomOpeningProps> = ({
  nonce,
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
  parchmentBgStyle,
  leftPageNode,
  containerRef,
  leatherFrameRef,
  leftPageSlotRef,
  width,
  height,
  startScale = 0.96,
  onComplete,
}) => {
  const coverHingeRef = useRef<HTMLDivElement | null>(null);
  const flySliceRefs = useRef<Array<HTMLDivElement | null>>([]);
  const flyFrontShadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const flyBackShadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const flyFrontLeafRefs = useRef<Array<HTMLDivElement | null>>([]);
  const flyBackLeafRefs = useRef<Array<HTMLDivElement | null>>([]);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const sliceW = width / STRIP_COUNT;
  const bleed = 0.4;
  const leafW = sliceW + bleed * 2;

  const titleFlyleafNode = useMemo(
    () => (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center px-8 text-center ${
          isLight ? 'text-[#2a1d13]' : 'text-[#f5ead4]'
        }`}
      >
        <div className="pointer-events-none absolute inset-4 border border-[#c9a252]/35" />
        <div className="pointer-events-none absolute inset-6 border border-[#c9a252]/18" />
        <span className="text-[11px] uppercase tracking-[0.28em] text-[#b88d3a]">
          {testament === 'OT' ? 'Old Testament' : 'New Testament'} · {category}
        </span>
        <span className="mt-4 text-xs uppercase tracking-[0.24em] opacity-65">
          The Book Of
        </span>
        <h2 className="mt-1 font-serif-scripture text-4xl sm:text-5xl font-semibold tracking-wide text-[#d4af5c]">
          {bookName}
        </h2>
        <div className="my-5 flex items-center gap-3">
          <span className="h-px w-12 bg-[#c9a252]/45" />
          <span className="text-[#c9a252] text-xs">✦</span>
          <span className="h-px w-12 bg-[#c9a252]/45" />
        </div>
        <p className="max-w-xs font-serif-scripture text-sm sm:text-base italic leading-relaxed opacity-80">
          {description}
        </p>
        <div className="mt-6 text-[11px] uppercase tracking-[0.2em] opacity-60">
          Chapter {selectedChapter} · {translationLabel}
        </div>
      </div>
    ),
    [
      bookName,
      testament,
      category,
      description,
      selectedChapter,
      translationLabel,
      isLight,
    ],
  );

  useEffect(() => {
    const DURATION_MS = isTwoPage ? 980 : 680;
    const angles = new Array<number>(STRIP_COUNT).fill(0);
    const startTs = performance.now();
    let rafId = 0;

    const applyFrame = (p: number) => {
      const container = containerRef.current;
      const leather = leatherFrameRef.current;
      const leftSlot = leftPageSlotRef.current;

      const slideEase = easeOutCubic(Math.min(1, p / 0.68));
      if (container) {
        const shiftX = isTwoPage ? -25 * (1 - slideEase) : 0;
        const sc = startScale + (1 - startScale) * slideEase;
        const tiltX = 1.5 * (1 - slideEase);
        container.style.transform = `translate3d(${shiftX.toFixed(2)}%, 0, 0) scale(${sc.toFixed(4)}) rotateX(${tiltX.toFixed(2)}deg)`;
      }

      if (leather) {
        leather.style.clipPath =
          isTwoPage && p < 0.28 ? 'inset(-28px -28px -28px 50%)' : '';
      }

      if (isTwoPage) {
        const coverP = easeInOutCubic(Math.min(1, p / 0.58));
        const coverDeg = -180 * coverP;
        if (coverHingeRef.current) {
          coverHingeRef.current.style.transform = `rotateY(${coverDeg.toFixed(2)}deg)`;
        }

        if (leftSlot) {
          leftSlot.style.opacity = '0';
        }

        const flyP = Math.max(0, Math.min(1, (p - 0.34) / 0.66));
        computeCurvedStripAngles(flyP, 'next', angles);
        for (let i = 0; i < STRIP_COUNT; i++) {
          const bone = flySliceRefs.current[i];
          if (bone) {
            const delta = i === 0 ? angles[0] : angles[i] - angles[i - 1];
            bone.style.transform = `rotateY(${delta.toFixed(3)}deg)`;
          }

          const absDeg = -angles[i];
          const midLift = Math.sin((absDeg / 180) * Math.PI);
          const normAngle = absDeg / 180;
          const u = i / (STRIP_COUNT - 1);

          const fShade = flyFrontShadeRefs.current[i];
          if (fShade) {
            const dark = Math.max(
              0,
              0.24 * Math.pow(normAngle, 1.32) + (1 - u) * 0.08 * midLift,
            );
            const sheen = 0.09 * Math.sin(u * Math.PI) * midLift;
            fShade.style.background = `linear-gradient(to right, rgba(16,9,4,${dark.toFixed(3)}) 0%, rgba(255,244,218,${sheen.toFixed(3)}) 55%, rgba(16,9,4,${(dark * 0.4).toFixed(3)}) 100%)`;
          }

          const bShade = flyBackShadeRefs.current[i];
          if (bShade) {
            const dark = Math.max(
              0,
              0.24 * Math.pow(1 - normAngle, 1.32) + (1 - u) * 0.08 * midLift,
            );
            const sheen = 0.09 * Math.sin(u * Math.PI) * midLift;
            bShade.style.background = `linear-gradient(to left, rgba(16,9,4,${dark.toFixed(3)}) 0%, rgba(255,244,218,${sheen.toFixed(3)}) 55%, rgba(16,9,4,${(dark * 0.4).toFixed(3)}) 100%)`;
          }
        }
      } else {
        const coverP = easeInOutCubic(Math.min(1, p / 0.5));
        if (coverHingeRef.current) {
          coverHingeRef.current.style.transform = `rotateY(${(-114 * coverP).toFixed(2)}deg)`;
          coverHingeRef.current.style.opacity =
            coverP < 0.46 ? '1' : Math.max(0, 1 - (coverP - 0.46) / 0.48).toFixed(3);
        }

        const flyP = Math.max(0, Math.min(1, (p - 0.34) / 0.66));
        const wave = Math.sin(Math.PI * flyP);
        const archSkew = 0.28 * wave * (0.85 - 1.55 * flyP);
        const leafOp =
          flyP < 0.45 ? '1' : Math.max(0, 1 - (flyP - 0.45) / 0.5).toFixed(3);
        for (let i = 0; i < STRIP_COUNT; i++) {
          const u = i / (STRIP_COUNT - 1);
          const eff = Math.max(0, Math.min(1, flyP + archSkew * (u - 0.5)));
          angles[i] = -108 * 0.5 * (1 - Math.cos(Math.PI * eff));
          const bone = flySliceRefs.current[i];
          if (bone) {
            const delta = i === 0 ? angles[0] : angles[i] - angles[i - 1];
            bone.style.transform = `rotateY(${delta.toFixed(3)}deg)`;
          }
          const fLeaf = flyFrontLeafRefs.current[i];
          if (fLeaf) fLeaf.style.opacity = leafOp;
          const bLeaf = flyBackLeafRefs.current[i];
          if (bLeaf) bLeaf.style.opacity = leafOp;
        }
      }
    };

    applyFrame(0);

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTs) / DURATION_MS);
      applyFrame(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (containerRef.current) {
          containerRef.current.style.transform = '';
        }
        if (leatherFrameRef.current) {
          leatherFrameRef.current.style.clipPath = '';
        }
        if (leftPageSlotRef.current) {
          leftPageSlotRef.current.style.opacity = '1';
        }
        onCompleteRef.current(nonce);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (containerRef.current) {
        containerRef.current.style.transform = '';
      }
      if (leatherFrameRef.current) {
        leatherFrameRef.current.style.clipPath = '';
      }
      if (leftPageSlotRef.current) {
        leftPageSlotRef.current.style.opacity = '1';
      }
    };
  }, [nonce, isTwoPage, startScale, containerRef, leatherFrameRef, leftPageSlotRef]);

  const renderFlyleafStrip = (i: number): React.ReactNode => {
    const frontOffset = -(i * sliceW);
    const backOffset = -((STRIP_COUNT - 1 - i) * sliceW);

    return (
      <div
        key={i}
        ref={(el) => {
          flySliceRefs.current[i] = el;
        }}
        style={{
          position: 'absolute',
          top: 0,
          left: i === 0 ? 0 : `${sliceW}px`,
          width: `${sliceW}px`,
          height: `${height}px`,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        <div
          ref={(el) => {
            flyFrontLeafRefs.current[i] = el;
          }}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `-${bleed}px`,
            width: `${leafW}px`,
            height: `${height}px`,
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'translateZ(1.6px)',
          }}
        >
          <div
            style={{
              width: `${width}px`,
              height: `${height}px`,
              marginLeft: `${bleed}px`,
              transform: `translateX(${frontOffset}px)`,
              ...parchmentBgStyle,
            }}
          >
            {titleFlyleafNode}
          </div>
          <div
            ref={(el) => {
              flyFrontShadeRefs.current[i] = el;
            }}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          />
        </div>

        <div
          ref={(el) => {
            flyBackLeafRefs.current[i] = el;
          }}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `-${bleed}px`,
            width: `${leafW}px`,
            height: `${height}px`,
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transformOrigin: 'center center',
            transform: 'rotateY(180deg) translateZ(1.8px)',
          }}
        >
          <div
            style={{
              width: `${width}px`,
              height: `${height}px`,
              marginLeft: `${bleed}px`,
              transform: `translateX(${backOffset}px)`,
              ...parchmentBgStyle,
            }}
          >
            {leftPageNode}
          </div>
          <div
            ref={(el) => {
              flyBackShadeRefs.current[i] = el;
            }}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          />
        </div>

        {i + 1 < STRIP_COUNT && renderFlyleafStrip(i + 1)}
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 35,
        pointerEvents: 'none',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* 1. Curved Vellum Title Flyleaf (sits below cover, carries real HTML Left Page on reverse) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: isTwoPage ? `${width}px` : '0px',
          width: `${width}px`,
          height: `${height}px`,
          transformStyle: 'preserve-3d',
        }}
      >
        {renderFlyleafStrip(0)}
      </div>

      {/* 2. Heavy Gold-Tooled Leather Front Cover + Marbled Ex Libris Endpaper */}
      <div
        ref={coverHingeRef}
        style={{
          position: 'absolute',
          top: '-6px',
          left: isTwoPage ? `${width}px` : '0px',
          width: `${width + 6}px`,
          height: `${height + 12}px`,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'translateZ(3px)',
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
          />
        </div>

        {/* Inside Front Cover: Classical Marbled EX LIBRIS Endpaper */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg) translateZ(1px)',
            background:
              'radial-gradient(ellipse at center, #462018 0%, #2a130e 65%, #170a07 100%)',
            border: '2px solid #755324',
          }}
          className="flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="pointer-events-none absolute inset-6 border border-[#cfa857]/45" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#cfa857]">
            Ex Libris
          </span>
          <p className="mt-2 font-serif-scripture text-2xl sm:text-3xl italic text-[#f3e4c3]">
            BibleVerse World
          </p>
          <div className="mt-3 h-px w-20 bg-[#cfa857]/40" />
          <p className="mt-3 text-[11px] tracking-[0.2em] text-[#cfa857]/75 uppercase">
            Sanctuary of Scripture
          </p>
        </div>
      </div>
    </div>
  );
};
