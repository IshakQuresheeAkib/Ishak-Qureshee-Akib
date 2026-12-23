import assert from "node:assert/strict";
import test from "node:test";

const {
  getPortfolioSnapStep,
  getCarouselOrder,
  computeParallaxOffset,
  shouldTriggerSwipe,
  computeHorizontalTravel,
  isStickyViewportEligible,
  isDesktopStickyEligible,
  createDeterministicCloudBatches,
} = await import("./motionConfig.ts");

test("computes exact snap step for 3 active projects", () => {
  assert.equal(getPortfolioSnapStep(3), 0.5);
  assert.equal(getPortfolioSnapStep(4), 1 / 3);
  assert.equal(getPortfolioSnapStep(1), 1);
});

test("computes balanced relative carousel order around active index", () => {
  const orders = [0, 1, 2, 3, 4].map((i) => getCarouselOrder(i, 2, 5));
  assert.deepEqual(orders, [-2, -1, 0, 1, 2]);

  const wrapped = [0, 1, 2, 3, 4].map((i) => getCarouselOrder(i, 0, 5));
  assert.deepEqual(wrapped, [0, 1, 2, -2, -1]);
});

test("clamps normalized parallax inputs safely", () => {
  assert.equal(computeParallaxOffset(1.8, 30), -30);
  assert.equal(computeParallaxOffset(-2.2, 30), 30);
  assert.equal(computeParallaxOffset(0.5, 12), -6);
});

test("triggers swipe by distance threshold or momentum velocity", () => {
  assert.equal(shouldTriggerSwipe(85, 800), true);
  assert.equal(shouldTriggerSwipe(36, 180), true); // 0.2 px/ms > 0.11
  assert.equal(shouldTriggerSwipe(15, 50), false); // too short (< 24px)
  assert.equal(shouldTriggerSwipe(40, 1000), false); // too slow and short
});

test("computes non-negative dynamic horizontal scroll travel", () => {
  assert.equal(computeHorizontalTravel(2400, 1280), 1120);
  assert.equal(computeHorizontalTravel(900, 1280), 0);
});

test("gates responsive sticky choreography to mobile, tablet, and desktop (>= 320x540) while falling back on cramped landscape screens", () => {
  assert.equal(isStickyViewportEligible(1440, 900), true);
  assert.equal(isStickyViewportEligible(768, 1024), true);
  assert.equal(isStickyViewportEligible(390, 844), true);
  assert.equal(isStickyViewportEligible(375, 667), true);
  assert.equal(isStickyViewportEligible(320, 568), true);
  assert.equal(isStickyViewportEligible(1280, 500), false);
  assert.equal(isStickyViewportEligible(667, 375), false);
  assert.equal(isStickyViewportEligible(280, 653), false);

  assert.equal(isDesktopStickyEligible(1440, 900), true);
  assert.equal(isDesktopStickyEligible(768, 1024), false);
});

test("covers every 3D cloud tile exactly once in deterministic batches", () => {
  const batches = createDeterministicCloudBatches(12);
  const flat = batches.flat();
  assert.equal(flat.length, 12);
  assert.deepEqual(flat, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});
