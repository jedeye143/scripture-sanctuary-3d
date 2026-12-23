import type { GraphicsQuality } from '../types';

export type ResolvedGraphicsQuality = 'low' | 'medium' | 'high';

/**
 * Detects a sensible quality tier for the current device.
 * Touch devices get 'medium' (or 'low' on very constrained hardware);
 * desktops get 'full' unless the browser reports weak specs.
 */
function detectAutoQuality(): ResolvedGraphicsQuality {
  if (typeof navigator === 'undefined') return 'high';

  const touch =
    (navigator.maxTouchPoints ?? 0) > 0 ||
    window.matchMedia?.('(pointer: coarse)').matches === true;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const smallScreen =
    typeof screen !== 'undefined' &&
    Math.min(screen.width, screen.height) < 820;

  if (!touch) {
    if (cores <= 4 || memory <= 4) return 'medium';
    return 'high';
  }

  // Phones & tablets: start conservative — smoothness beats fidelity.
  if (cores <= 4 || memory <= 3 || smallScreen) return 'low';
  return 'medium';
}

/** Resolves the 'auto' preset to a concrete tier. */
export function resolveGraphicsQuality(
  quality: GraphicsQuality,
): ResolvedGraphicsQuality {
  if (quality !== 'auto') return quality;
  return detectAutoQuality();
}
