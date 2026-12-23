import React, { useEffect, useRef } from 'react';

const STRIP_COUNT = 12;

function easeInOutSine(t: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * t));
}

export function computeCurvedStripAngles(
  progress: number,
  dir: 'next' | 'prev',
  anglesOut: number[],
): void {
  const s = dir === 'next' ? progress : 1 - progress;
  const wave = Math.sin(Math.PI * s);
  const archSkew = 0.34 * wave * (0.9 - 1.72 * s);

  for (let i = 0; i < STRIP_COUNT; i++) {
    const u = i / (STRIP_COUNT - 1);
    const eff = Math.max(0, Math.min(1, s + archSkew * (u - 0.5)));
    anglesOut[i] = -180 * easeInOutSine(eff);
  }
}

export interface CurvedDomPageFlipProps {
  nonce: number;
  dir: 'next' | 'prev';
  isTwoPage: boolean;
  isLight: boolean;
  frontFace: React.ReactNode;
  backFace: React.ReactNode;
  parchmentBgStyle: React.CSSProperties;
  width: number;
  height: number;
  durationMs?: number;
  onComplete: (nonce: number) => void;
}

/**
 * Hardware-composited 12-strip articulated 3D DOM page-turn leaf.
 * Each bone sits at exact `i * sliceW` (zero cumulative pixel drift) while leaf faces
 * overlap symmetrically inside the clip boundary so anti-aliased strip seams vanish
 * and text pixels align 1:1 with the resting spread.
 */
export const CurvedDomPageFlip: React.FC<CurvedDomPageFlipProps> = ({
  nonce,
  dir,
  isTwoPage,
  isLight,
  frontFace,
  backFace,
  parchmentBgStyle,
  width,
  height,
  durationMs = 680,
  onComplete,
}) => {
  const sliceRefs = useRef<Array<HTMLDivElement | null>>([]);
  const frontShadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const backShadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const frontLeafRefs = useRef<Array<HTMLDivElement | null>>([]);
  const backLeafRefs = useRef<Array<HTMLDivElement | null>>([]);
  const underShadowRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const sliceW = width / STRIP_COUNT;
  const bleed = 0.4;

  useEffect(() => {
    const dur = isTwoPage ? durationMs : Math.round(durationMs * 0.8);
    const angles = new Array<number>(STRIP_COUNT).fill(0);
    let rafId = 0;
    const startTs = performance.now();

    const applyFrame = (p: number) => {
      if (isTwoPage) {
        computeCurvedStripAngles(p, dir, angles);

        for (let i = 0; i < STRIP_COUNT; i++) {
          const bone = sliceRefs.current[i];
          if (bone) {
            const delta = i === 0 ? angles[0] : angles[i] - angles[i - 1];
            bone.style.transform = `rotateY(${delta.toFixed(3)}deg)`;
          }

          const absDeg = -angles[i];
          const midLift = Math.sin((absDeg / 180) * Math.PI);
          const normAngle = absDeg / 180;
          const u = i / (STRIP_COUNT - 1);

          const fShade = frontShadeRefs.current[i];
          if (fShade) {
            const dark = Math.max(
              0,
              0.24 * Math.pow(normAngle, 1.32) + (1 - u) * 0.08 * midLift,
            );
            const sheen = 0.09 * Math.sin(u * Math.PI) * midLift;
            fShade.style.background = `linear-gradient(to right, rgba(16,9,4,${dark.toFixed(3)}) 0%, rgba(255,244,218,${sheen.toFixed(3)}) 55%, rgba(16,9,4,${(dark * 0.4).toFixed(3)}) 100%)`;
          }

          const bShade = backShadeRefs.current[i];
          if (bShade) {
            const dark = Math.max(
              0,
              0.24 * Math.pow(1 - normAngle, 1.32) + (1 - u) * 0.08 * midLift,
            );
            const sheen = 0.09 * Math.sin(u * Math.PI) * midLift;
            bShade.style.background = `linear-gradient(to left, rgba(16,9,4,${dark.toFixed(3)}) 0%, rgba(255,244,218,${sheen.toFixed(3)}) 55%, rgba(16,9,4,${(dark * 0.4).toFixed(3)}) 100%)`;
          }
        }

        const under = underShadowRef.current;
        if (under) {
          const midDeg = -angles[Math.floor(STRIP_COUNT / 2)];
          const liftSin = Math.sin((midDeg / 180) * Math.PI);
          const sweepX = 50 + Math.cos((midDeg / 180) * Math.PI) * 34;
          const opacity = Math.min(0.46, liftSin * 0.46);
          under.style.opacity = opacity.toFixed(3);
          under.style.background = `linear-gradient(to right, rgba(0,0,0,0) ${Math.max(0, sweepX - 18).toFixed(1)}%, rgba(14,8,4,${(isLight ? 0.34 : 0.7).toFixed(2)}) ${sweepX.toFixed(1)}%, rgba(0,0,0,0) ${Math.min(100, sweepX + 18).toFixed(1)}%)`;
        }
      } else {
        const s = dir === 'next' ? p : 1 - p;
        const wave = Math.sin(Math.PI * s);
        const archSkew = 0.3 * wave * (0.88 - 1.55 * s);
        for (let i = 0; i < STRIP_COUNT; i++) {
          const u = i / (STRIP_COUNT - 1);
          const eff = Math.max(0, Math.min(1, s + archSkew * (u - 0.5)));
          angles[i] = -108 * easeInOutSine(eff);
          const bone = sliceRefs.current[i];
          if (bone) {
            const delta = i === 0 ? angles[0] : angles[i] - angles[i - 1];
            bone.style.transform = `rotateY(${delta.toFixed(3)}deg)`;
          }
          const leafOpacity =
            s < 0.42 ? 1 : Math.max(0, 1 - (s - 0.42) / 0.52);
          const fLeaf = frontLeafRefs.current[i];
          if (fLeaf) fLeaf.style.opacity = leafOpacity.toFixed(3);
          const bLeaf = backLeafRefs.current[i];
          if (bLeaf) bLeaf.style.opacity = leafOpacity.toFixed(3);
        }
      }
    };

    applyFrame(0);

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTs) / dur);
      applyFrame(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        onCompleteRef.current(nonce);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [nonce, dir, isTwoPage, isLight, durationMs]);

  const leafW = sliceW + bleed * 2;

  const renderStripNode = (i: number): React.ReactNode => {
    const frontOffset = -(i * sliceW);
    const backOffset = -((STRIP_COUNT - 1 - i) * sliceW);

    return (
      <div
        key={i}
        ref={(el) => {
          sliceRefs.current[i] = el;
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
        {/* Front Face Leaf (symmetric bleed around bone center keeps text at exact 0.0px) */}
        <div
          ref={(el) => {
            frontLeafRefs.current[i] = el;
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
            transform: 'translateZ(0.4px)',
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
            {frontFace}
          </div>
          <div
            ref={(el) => {
              frontShadeRefs.current[i] = el;
            }}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          />
        </div>

        {/* Back Face Leaf */}
        <div
          ref={(el) => {
            backLeafRefs.current[i] = el;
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
            transform: 'rotateY(180deg) translateZ(0.4px)',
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
            {backFace}
          </div>
          <div
            ref={(el) => {
              backShadeRefs.current[i] = el;
            }}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          />
        </div>

        {i + 1 < STRIP_COUNT && renderStripNode(i + 1)}
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 30,
        pointerEvents: 'none',
        perspective: '2200px',
        perspectiveOrigin: '50% 48%',
        transformStyle: 'preserve-3d',
      }}
    >
      <div
        ref={underShadowRef}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0,
        }}
      />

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
        {renderStripNode(0)}
      </div>
    </div>
  );
};
