import assert from "node:assert/strict";
import test from "node:test";

const { resolveIntroVideoSource } = await import("./introVideo.ts");

test("normalizes Google Drive view URLs to /preview iframe sources", () => {
  assert.deepEqual(
    resolveIntroVideoSource(
      "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/view?usp=drivesdk",
    ),
    {
      kind: "iframe",
      src: "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/preview",
    },
  );
});

test("preserves existing Google Drive /preview URLs", () => {
  assert.deepEqual(
    resolveIntroVideoSource(
      "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/preview",
    ),
    {
      kind: "iframe",
      src: "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/preview",
    },
  );
});

test("recognizes local or direct mp4/webm URLs as native video sources", () => {
  assert.deepEqual(resolveIntroVideoSource("/videos/akib_intro_polished.mp4"), {
    kind: "video",
    src: "/videos/akib_intro_polished.mp4",
  });
  assert.deepEqual(resolveIntroVideoSource("https://cdn.example.com/intro.webm"), {
    kind: "video",
    src: "https://cdn.example.com/intro.webm",
  });
});

test("rejects unsafe or empty URLs", () => {
  assert.deepEqual(resolveIntroVideoSource("javascript:alert(1)"), {
    kind: "invalid",
    src: "",
  });
  assert.deepEqual(resolveIntroVideoSource(""), {
    kind: "invalid",
    src: "",
  });
});
