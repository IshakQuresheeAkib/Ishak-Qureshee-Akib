# Footer Intro Video Preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a compact `16:9` intro video preview card inside the portfolio's global footer that opens an accessible Video Lightbox Modal on click.

**Architecture:** Extract intro video configuration and URL resolution into `lib/introVideo.ts` + `lib/constants.ts`, build a dedicated `IntroVideoModal` mirroring `ContactModal`'s glass dialog and keyboard/Lenis ergonomics, wrap the trigger button + modal state in `IntroVideoPreview`, and mount it in `Footer`'s top-left column beneath `akib-logo.svg`.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5.6, Tailwind CSS v4, Lucide React, Node built-in test runner (`node:test`).

**Spec:** [docs/superpowers/specs/2026-12-29-footer-intro-video-design.md](../specs/2026-12-29-footer-intro-video-design.md)

## Global Constraints
- Follow existing dark glass + teal palette (`#060807`, `#0c100e`, `#0F1412`, `#0dc6c5` / `brand-accent`, `bg-brand-gradient`) and typography (`Host Grotesk` + `DM Mono`).
- No emojis as UI icons; use `lucide-react` SVGs (`Play`, `ArrowUpRight`) with `aria-hidden="true"`.
- Click-to-play only: zero video/iframe network requests until the user clicks the preview card; unmounting the modal must immediately stop playback/audio.
- Respect `prefers-reduced-motion`, include `cursor-pointer` on all interactive controls, maintain `>= 4.5:1` text contrast, and keep `:focus-visible` outlines intact.
- Preserve `Footer.tsx`'s GSAP scroll reveal and Lenis smooth-scroll safety (`data-lenis-prevent` on modal).

## Review Focus
- **Non-standard or unsafe Drive URLs:** `resolveIntroVideoSource` must normalize `/file/d/<id>/view?...` to `/file/d/<id>/preview`, leave already-`/preview` or direct `.mp4`/`.webm` URLs valid, and reject non-http(s) schemes (e.g. `javascript:`) cleanly.
- **Audio leak on close:** Closing the modal via `Escape`, backdrop click, or the `X` button must unmount the `<iframe>` / `<video>` so audio stops immediately.
- **Focus management:** Opening the modal must move focus into the dialog (close button), trap `Tab` / `Shift+Tab` inside the dialog, and restore focus to the footer preview button on close.
- **Third-party Drive iframe blocked:** Strict browser privacy settings can block Drive embeds; the modal footer must always expose a working `"Open in Google Drive"` external link (`target="_blank" rel="noopener noreferrer"`).
- **Lenis scroll bleed & mobile viewport fit:** Scrolling inside or over the open modal must not scroll the background page (`data-lenis-prevent`), and the `16:9` player must fit cleanly at `375px` width without horizontal overflow.

---

### Task 1: Intro video source helper and config

**Files:**
- Create: `lib/introVideo.ts`
- Create: `lib/introVideo.test.mjs`
- Modify: `lib/constants.ts:44-50`

**Interfaces:**
- Produces in `lib/introVideo.ts`:
  - `export interface ResolvedVideoSource { kind: "iframe" | "video" | "invalid"; src: string; }`
  - `export function resolveIntroVideoSource(url: string): ResolvedVideoSource`
- Produces in `lib/constants.ts`:
  - `export const INTRO_VIDEO` with `title`, `badge`, `caption`, `posterSrc`, `driveUrl`

- [ ] **Step 1: Write the failing test in `lib/introVideo.test.mjs`**

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `./introVideo.ts`.

- [ ] **Step 3: Implement `resolveIntroVideoSource` in `lib/introVideo.ts` and add `INTRO_VIDEO` to `lib/constants.ts`**

- In `lib/introVideo.ts`, export `ResolvedVideoSource` and `resolveIntroVideoSource(url: string): ResolvedVideoSource`:
  - Trim input; return `{ kind: "invalid", src: "" }` if empty.
  - Allow relative `/...` paths ending in `.mp4`, `.webm`, or `.mov` as `{ kind: "video", src }`.
  - Parse absolute URLs with `new URL(trimmed)` and reject protocols other than `https:` / `http:`.
  - Match `drive.google.com` paths `/file/d/<id>/...` and return `{ kind: "iframe", src: "https://drive.google.com/file/d/<id>/preview" }`.
  - Match `.mp4` / `.webm` / `.mov` pathname suffixes as `{ kind: "video", src: parsed.toString() }`.
  - Otherwise return `{ kind: "iframe", src: parsed.toString() }`.
- In `lib/constants.ts`, export `INTRO_VIDEO`:
  - `title: "Quick Intro — Ishak Qureshee Akib"`
  - `badge: "INTRO"`
  - `caption: "Watch intro"`
  - `posterSrc: "/images/intro-video-poster.jpg"`
  - `driveUrl: "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/view?usp=drivesdk"`

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS (all `motionConfig.test.mjs` and `introVideo.test.mjs` tests passing).

- [ ] **Step 5: Commit**

```bash
git add lib/introVideo.ts lib/introVideo.test.mjs lib/constants.ts
git commit -m "feat: add intro video config and Drive source resolver"
```

---

### Task 2: Accessible Video Lightbox Modal (`IntroVideoModal`)

**Files:**
- Create: `components/ui/IntroVideoModal.tsx`

**Interfaces:**
- Consumes: `resolveIntroVideoSource` from `@/lib/introVideo`
- Produces:
  - `export interface IntroVideoModalProps { isOpen: boolean; onClose: () => void; title: string; videoUrl: string; externalUrl: string; triggerRef?: React.RefObject<HTMLButtonElement | null>; }`
  - `export default function IntroVideoModal(props: IntroVideoModalProps): React.ReactElement | null`

- [ ] **Step 1: Implement `IntroVideoModal` in `components/ui/IntroVideoModal.tsx`**

- `"use client"` component mirroring `components/ui/ContactModal.tsx`:
  - Manage `shouldRender` / `isVisible` with a `180ms` close transition (instant when `prefers-reduced-motion: reduce`), and return `null` when `!shouldRender` so the `<iframe>` / `<video>` is completely unmounted when closed (stopping audio immediately).
  - Lock focus on open to `closeButtonRef.current?.focus()`, handle `Escape` to call `onClose`, trap `Tab` / `Shift+Tab` inside `dialogRef`, and restore focus to `triggerRef?.current?.focus()` on close.
  - Lock body scroll via `overflow: hidden` while open (restoring previous value on cleanup) and add `data-lenis-prevent` on the outer `fixed inset-0 z-[999]` wrapper.
  - Render blurred backdrop (`bg-[#060807]/80 backdrop-blur-xl`, click to close), dark glass dialog (`max-w-4xl w-full rounded-3xl sm:rounded-[2rem] border border-white/15 bg-[#0F1412]/95 p-4 sm:p-6`), top bar with `id="intro-video-modal-title"` and rotating gradient `X` close button (`aria-label="Close intro video"`).
  - Render `aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#060807]` media frame:
    - If `source.kind === "iframe"`: `<iframe src={source.src} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="h-full w-full border-0" />`
    - If `source.kind === "video"`: `<video src={source.src} controls autoPlay playsInline className="h-full w-full object-contain" />`
  - Render quiet bottom bar with `Open in Google Drive` link (`externalUrl`, `target="_blank" rel="noopener noreferrer"`, `ArrowUpRight` icon).

- [ ] **Step 2: Verify TypeScript and ESLint pass**

Run: `npm run lint`
Expected: PASS with 0 errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/IntroVideoModal.tsx
git commit -m "feat: add accessible IntroVideoModal lightbox component"
```

---

### Task 3: Compact Preview Card (`IntroVideoPreview`) & Footer Integration

**Files:**
- Create: `components/ui/IntroVideoPreview.tsx`
- Modify: `components/ui/Footer.tsx:68-82`

**Interfaces:**
- Consumes: `INTRO_VIDEO` from `@/lib/constants`, `IntroVideoModal` from `@/components/ui/IntroVideoModal`
- Produces:
  - `export default function IntroVideoPreview(): React.ReactElement`

- [ ] **Step 1: Implement `IntroVideoPreview` in `components/ui/IntroVideoPreview.tsx`**

- `"use client"` component holding `isOpen` state and `triggerRef = useRef<HTMLButtonElement>(null)`.
- Render a semantic `<button ref={triggerRef} type="button" onClick={() => setIsOpen(true)} aria-label="Play intro video" aria-haspopup="dialog">` with:
  - `group relative block aspect-video w-full max-w-[260px] cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#0c100e] text-left transition-colors duration-200 hover:border-brand-accent/55 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-accent`
  - `<Image src={INTRO_VIDEO.posterSrc} alt="Ishak Qureshee Akib intro video thumbnail" fill sizes="260px" className="object-cover object-top transition-opacity duration-200 group-hover:opacity-90" />`
  - Subtle dark scrim overlay (`bg-gradient-to-t from-[#060807]/90 via-[#060807]/35 to-transparent`) for `>= 4.5:1` label contrast.
  - Centered frosted play button (`h-11 w-11 rounded-full border border-white/25 bg-[#060807]/65 backdrop-blur-md text-white transition-colors duration-200 group-hover:border-brand-accent/70 group-hover:bg-brand-primary/80`) with Lucide `<Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />`.
  - Bottom-left metadata row: `DM Mono` pill (`INTRO`, `font-mono text-[10px] tracking-[0.14em] uppercase text-brand-accent`) + `Watch intro` (`text-xs font-medium text-white`).
- Render `<IntroVideoModal isOpen={isOpen} onClose={() => setIsOpen(false)} title={INTRO_VIDEO.title} videoUrl={INTRO_VIDEO.driveUrl} externalUrl={INTRO_VIDEO.driveUrl} triggerRef={triggerRef} />`.

- [ ] **Step 2: Integrate `IntroVideoPreview` into `components/ui/Footer.tsx`**

- Import `IntroVideoPreview` in `components/ui/Footer.tsx`.
- In the top CTA row's left column (`<div className="shrink-0 lg:pt-1">`), convert to a clean vertical stack (`<div className="flex w-full shrink-0 flex-col items-center gap-5 lg:w-auto lg:items-start lg:gap-6 lg:pt-1">`) containing the existing `akib-logo.svg` `<Image />` followed by `<IntroVideoPreview />`.

- [ ] **Step 3: Run full verification suite**

Run: `npm test && npm run lint && npm run build`
Expected: All tests pass, ESLint reports 0 errors, and `next build` succeeds cleanly.

- [x] **Step 4: Commit**

```bash
git add components/ui/IntroVideoPreview.tsx components/ui/Footer.tsx
git commit -m "feat: add compact intro video preview card to footer"
```

---

### Task 4: Post-Review Fixes (Focus Lifecycle, Close-Fade Trap, Desktop Width)

**Files:**
- Modify: `components/ui/IntroVideoModal.tsx`
- Modify: `components/ui/IntroVideoPreview.tsx`
- Modify: `lib/constants.ts`

- [x] **Step 1: Move initial modal focus into a post-mount effect**
  - In `IntroVideoModal.tsx`, separate `setShouldRender(true)` from `closeButtonRef.current?.focus()` and `requestAnimationFrame(() => setIsVisible(true))` by gating focus + enter transition in a dedicated `useEffect` on `[isOpen, shouldRender]` so `closeButtonRef.current` is guaranteed mounted before `.focus()`.
- [x] **Step 2: Gate the keyboard focus trap on `isOpen && shouldRender`**
  - In `IntroVideoModal.tsx`, require `isOpen` in the keydown listener effect (`if (!isOpen || !shouldRender) return;`, deps `[isOpen, shouldRender, onClose]`) so pressing `Tab` during the 180ms close fade cannot pull focus back into the unmounting dialog.
- [x] **Step 3: Preserve 260px preview card width at `lg` viewports**
  - In `IntroVideoPreview.tsx`, add `lg:w-[260px]` to the `<button>` so `Footer`'s `lg:w-auto` left column does not collapse the preview to the 160px logo width and truncate `"Watch intro"`.
- [x] **Step 4: Remove unused `INTRO_VIDEO.embedUrl` config**
  - Remove the dead `embedUrl` property from `INTRO_VIDEO` in `lib/constants.ts` (the resolver derives `/preview` from `driveUrl`).
- [x] **Step 5: Verify via `npm test`, `npm run lint`, `npm run build`, and live browser checks**
  - Confirm initial focus lands on `"Close intro video"` after click.
  - Confirm `Escape` followed immediately by `Tab` does not pull focus back into the fading dialog or drop it to `<body>`.
  - Confirm preview card renders at `260×146` and `"Watch intro"` is not truncated at `1024px`, `1280px`, and `1440px`.
