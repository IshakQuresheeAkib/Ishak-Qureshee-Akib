/**
 * Pure, framework-agnostic motion & layout math helpers.
 * Kept strictly side-effect-free for deterministic SSR and unit tests.
 */

export function getPortfolioSnapStep(projectCount: number): number {
  if (projectCount <= 1) return 1;
  return 1 / (projectCount - 1);
}

export function getCarouselOrder(index: number, activeIndex: number, total: number): number {
  if (total <= 0) return 0;
  const half = Math.floor(total / 2);
  let diff = (index - activeIndex) % total;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function computeParallaxOffset(normalizedCoord: number, maxShiftPx: number): number {
  const clamped = Math.max(-1, Math.min(1, normalizedCoord));
  return Number((-clamped * maxShiftPx).toFixed(2));
}

export function shouldTriggerSwipe(
  offsetX: number,
  elapsedMs: number,
  distanceThreshold = 80,
  velocityThresholdPxPerMs = 0.11,
): boolean {
  const absDist = Math.abs(offsetX);
  if (absDist >= distanceThreshold) return true;
  if (elapsedMs <= 0) return false;
  return absDist / elapsedMs >= velocityThresholdPxPerMs && absDist >= 24;
}

export function computeHorizontalTravel(trackScrollWidth: number, containerClientWidth: number): number {
  return Math.max(0, Math.round(trackScrollWidth - containerClientWidth));
}

export function isStickyViewportEligible(width: number, height: number): boolean {
  return width >= 320 && height >= 540;
}

export function isDesktopStickyEligible(width: number, height: number): boolean {
  return width >= 1024 && height >= 540;
}

export function createDeterministicCloudBatches(itemCount: number): number[][] {
  if (itemCount <= 0) return [];
  const pattern = [2, 3, 2, 3, 2];
  const batches: number[][] = [];
  let cursor = 0;
  let pIndex = 0;

  while (cursor < itemCount) {
    const size = Math.min(pattern[pIndex % pattern.length], itemCount - cursor);
    const batch: number[] = [];
    for (let i = 0; i < size; i += 1) {
      batch.push(cursor + i);
    }
    batches.push(batch);
    cursor += size;
    pIndex += 1;
  }

  return batches;
}
