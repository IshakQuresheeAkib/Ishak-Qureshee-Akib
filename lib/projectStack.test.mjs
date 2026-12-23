import assert from "node:assert/strict";
import test from "node:test";

const { getProjectStackStyle } = await import("./projectStack.ts");

test("assigns each project card a stable sticky offset and stacking order", () => {
  assert.deepEqual(
    [0, 1, 2].map((index) => getProjectStackStyle(index)),
    [
      { topOffset: 0, zIndex: 1 },
      { topOffset: 20, zIndex: 2 },
      { topOffset: 40, zIndex: 3 },
    ],
  );
});

test("clamps a negative project index to the first stack position", () => {
  assert.deepEqual(getProjectStackStyle(-1), {
    topOffset: 0,
    zIndex: 1,
  });
});
