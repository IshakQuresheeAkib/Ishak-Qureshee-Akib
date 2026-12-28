# Live Visitor Counter & Scroll-to-Top Progress Ring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a privacy-safe, Upstash Redis-backed Live Visitor Count card in the portfolio footer paired with a fixed floating Scroll-to-Top Progress Ring button that tracks scroll progress and docks over the card's bottom-right corner.

**Architecture:** Pure erasable-TypeScript helper utilities (`lib/visitorUtils.ts`) handle fingerprinting, bot checks, origin validation, offset parsing, request mode parsing, and scroll progress math, unit-tested via Node's native test runner. A server-only Upstash Redis store (`lib/visitorStore.ts`) batches HyperLogLog (`PFADD`/`PFCOUNT`) and active sorted-set (`ZREMRANGEBYSCORE`/`ZADD`/`ZCARD`) operations in a single HTTP pipeline round-trip with a dev-only in-memory fallback, exposed through `app/api/visitors/route.ts`. Two client components (`VisitorCountCard.tsx` and `ScrollToTopRing.tsx`) integrate into `Footer.tsx` and `app/layout.tsx` using existing teal-cyan tokens and Lenis smooth scrolling.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.6, Tailwind CSS v4, `@upstash/redis`, `lucide-react`, Lenis (`useSmoothScroll`), `node:test`.

**Spec:** [2026-12-29-live-visitor-counter-design.md](../specs/2026-12-29-live-visitor-counter-design.md)

## Global Constraints

- Hosting is Netlify serverless (`next.config.ts` / `netlify.toml`); no local filesystem persistence in production.
- Palette strictly from `app/globals.css`: `#060807`, `#101513`, `#0d8786`, `#15abaa`, `#0dc6c5`, `#0b4646`; fonts `Host Grotesk` (`font-sans`) and `DM Mono` (`font-mono`). No neon lime.
- Privacy: never persist raw IP addresses; store only `sha256(salt + ":" + ip + ":" + ua).slice(0, 32)`.
- Redis keys: `portfolio:visitors:hll` (HyperLogLog), `portfolio:visitors:active` (Sorted Set, `150_000 ms` TTL), `portfolio:visitors:rl:<hash>` (fixed-window `20 POST/min`, `60s` TTL).
- Client heartbeat runs every `60_000 ms` **only when `document.visibilityState === "visible"`**; initial visit guarded with a `useRef` against React Strict Mode double-mount.
- `VISITOR_COUNT_OFFSET` env var defaults to `0`.
- `lib/*.ts` files imported by `node --test lib/*.test.mjs` must use erasable TypeScript syntax only (no enums, no parameter properties).
- Pre-existing React hydration error `#418` observed on live site is out of scope — do not modify unrelated components.

## Review Focus

- Multi-hop `x-forwarded-for` headers (`"203.0.113.5, 10.0.0.1"`) and missing headers → `extractClientIp` prefers `x-nf-client-connection-ip`, then trimmed first `x-forwarded-for` IP, else `"unknown"`.
- Invalid/negative/decimal `VISITOR_COUNT_OFFSET` values (`"-50"`, `"abc"`, `"12.9"`) → `parseVisitorOffset` returns `0` without `NaN` or negative counts.
- Spoofed cross-origin `Origin` header (`"https://example.com.evil.com"` when `Host` is `"example.com"`) → `isAllowedOrigin` compares exact parsed `URL.host`, rejecting prefix matches.
- Invalid `POST` JSON bodies (`{"mode":"delete"}`, `[]`, `"visit"`, malformed JSON) → `parseVisitorRequestMode` returns `null` so the route returns `400 Bad Request` (empty body defaults to `"visit"`).
- Non-scrollable short pages (`scrollHeight <= innerHeight`) or negative elastic overscroll (`scrollY < 0`) → `computeScrollProgress` returns `0` (clamped `[0, 1]`, never `NaN`/`Infinity`).

---

### Task 1: Pure Visitor & Scroll Utilities

**Files:**
- Create: `lib/visitorUtils.ts`
- Test: `lib/visitorUtils.test.mjs`

**Interfaces:**
- Consumes: `node:crypto` (`createHash`)
- Produces:
  - `export type VisitorMode = "visit" | "heartbeat";`
  - `export function parseVisitorOffset(raw?: string): number`
  - `export function hashVisitorFingerprint(ip: string, userAgent: string, salt: string): string`
  - `export function isLikelyBot(userAgent: string): boolean`
  - `export function extractClientIp(headers: { get(name: string): string | null }): string`
  - `export function isAllowedOrigin(origin: string | null, host: string | null, isProduction?: boolean): boolean`
  - `export function parseVisitorRequestMode(rawBody: string): VisitorMode | null`
  - `export function computeScrollProgress(scrollY: number, scrollHeight: number, innerHeight: number): number`

- [ ] **Step 1: Write the failing unit tests in `lib/visitorUtils.test.mjs`**

```js
import assert from "node:assert/strict";
import test from "node:test";

const {
  parseVisitorOffset,
  hashVisitorFingerprint,
  isLikelyBot,
  extractClientIp,
  isAllowedOrigin,
  parseVisitorRequestMode,
  computeScrollProgress,
} = await import("./visitorUtils.ts");

test("parseVisitorOffset accepts non-negative integers and rejects invalid inputs", () => {
  assert.equal(parseVisitorOffset(undefined), 0);
  assert.equal(parseVisitorOffset(""), 0);
  assert.equal(parseVisitorOffset("265"), 265);
  assert.equal(parseVisitorOffset(" 42 "), 42);
  assert.equal(parseVisitorOffset("-50"), 0);
  assert.equal(parseVisitorOffset("abc"), 0);
  assert.equal(parseVisitorOffset("12.9"), 0);
});

test("hashVisitorFingerprint is deterministic, salted, and 32 hex chars", () => {
  const a1 = hashVisitorFingerprint("203.0.113.5", "Mozilla/5.0", "secret-a");
  const a2 = hashVisitorFingerprint("203.0.113.5", "Mozilla/5.0", "secret-a");
  const b1 = hashVisitorFingerprint("203.0.113.5", "Mozilla/5.0", "secret-b");
  assert.equal(a1, a2);
  assert.notEqual(a1, b1);
  assert.match(a1, /^[0-9a-f]{32}$/);
});

test("isLikelyBot flags common crawlers and headless clients without blocking real browsers", () => {
  assert.equal(isLikelyBot("Googlebot/2.1 (+http://www.google.com/bot.html)"), true);
  assert.equal(isLikelyBot("curl/8.4.0"), true);
  assert.equal(isLikelyBot("Mozilla/5.0 HeadlessChrome/120.0"), true);
  assert.equal(isLikelyBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0"), false);
  assert.equal(isLikelyBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1"), false);
});

test("extractClientIp prefers Netlify IP header then first x-forwarded-for hop", () => {
  const makeHeaders = (map) => ({ get: (k) => map[k.toLowerCase()] ?? null });
  assert.equal(
    extractClientIp(makeHeaders({ "x-nf-client-connection-ip": " 198.51.100.2 ", "x-forwarded-for": "203.0.113.5, 10.0.0.1" })),
    "198.51.100.2",
  );
  assert.equal(
    extractClientIp(makeHeaders({ "x-forwarded-for": " 203.0.113.5 , 10.0.0.1" })),
    "203.0.113.5",
  );
  assert.equal(extractClientIp(makeHeaders({})), "unknown");
});

test("isAllowedOrigin compares exact URL host and blocks spoofed suffixes", () => {
  assert.equal(isAllowedOrigin("https://ishak-qureshee-akib.netlify.app", "ishak-qureshee-akib.netlify.app", true), true);
  assert.equal(isAllowedOrigin("https://ishak-qureshee-akib.netlify.app.evil.com", "ishak-qureshee-akib.netlify.app", true), false);
  assert.equal(isAllowedOrigin("not-a-url", "ishak-qureshee-akib.netlify.app", true), false);
  assert.equal(isAllowedOrigin(null, "ishak-qureshee-akib.netlify.app", true), false);
  assert.equal(isAllowedOrigin(null, "localhost:3000", false), true);
});

test("parseVisitorRequestMode accepts empty, visit, heartbeat and rejects invalid JSON/modes", () => {
  assert.equal(parseVisitorRequestMode(""), "visit");
  assert.equal(parseVisitorRequestMode("   "), "visit");
  assert.equal(parseVisitorRequestMode('{"mode":"visit"}'), "visit");
  assert.equal(parseVisitorRequestMode('{"mode":"heartbeat"}'), "heartbeat");
  assert.equal(parseVisitorRequestMode('{"mode":"delete"}'), null);
  assert.equal(parseVisitorRequestMode("[]"), null);
  assert.equal(parseVisitorRequestMode('"visit"'), null);
  assert.equal(parseVisitorRequestMode("{bad-json"), null);
});

test("computeScrollProgress clamps safely across short, top, mid, bottom, and overscroll", () => {
  assert.equal(computeScrollProgress(0, 800, 800), 0);
  assert.equal(computeScrollProgress(200, 600, 800), 0);
  assert.equal(computeScrollProgress(-40, 2000, 800), 0);
  assert.equal(computeScrollProgress(0, 2000, 800), 0);
  assert.equal(computeScrollProgress(600, 2000, 800), 0.5);
  assert.equal(computeScrollProgress(1500, 2000, 800), 1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test lib/visitorUtils.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `./visitorUtils.ts`).

- [ ] **Step 3: Implement `lib/visitorUtils.ts`**

Create `lib/visitorUtils.ts` with the exact exported functions above using `createHash("sha256")` from `"node:crypto"`, regex `/bot|crawl|spider|slurp|lighthouse|headless|curl|wget|python-requests|go-http-client|facebookexternalhit|preview|uptime|pingdom/i` for `isLikelyBot`, strict `/^\d+$/` check inside `parseVisitorOffset`, `new URL(origin).host === host` (case-insensitive) inside `isAllowedOrigin`, strict JSON object check inside `parseVisitorRequestMode`, and clamped ratio inside `computeScrollProgress`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS (both `lib/motionConfig.test.mjs` and `lib/visitorUtils.test.mjs` pass).

- [ ] **Step 5: Commit**

```bash
git add lib/visitorUtils.ts lib/visitorUtils.test.mjs
git commit -m "feat: add visitor fingerprinting, validation, and scroll progress utilities"
```

---

### Task 2: Upstash Redis Store Layer & Dependency Setup

**Files:**
- Modify: `package.json` (add `@upstash/redis`)
- Create: `lib/visitorStore.ts`
- Create: `.env.example`

**Interfaces:**
- Consumes: `@upstash/redis` (`Redis.fromEnv()`), `parseVisitorOffset`, `type VisitorMode` from `./visitorUtils`
- Produces:
  - `export const VISITOR_KEYS = { hll: "portfolio:visitors:hll", active: "portfolio:visitors:active", rateLimitPrefix: "portfolio:visitors:rl:" } as const;`
  - `export const ACTIVE_WINDOW_MS = 150_000;`
  - `export const RATE_LIMIT_MAX_PER_MIN = 20;`
  - `export const RATE_LIMIT_WINDOW_SEC = 60;`
  - `export interface VisitorCountsResult { ok: boolean; uniqueCount: number | null; activeCount: number | null; rateLimited?: boolean; }`
  - `export async function getVisitorCounts(): Promise<VisitorCountsResult>`
  - `export async function recordVisitorActivity(fingerprint: string, mode: VisitorMode): Promise<VisitorCountsResult>`

- [ ] **Step 1: Install `@upstash/redis`**

Run: `npm install @upstash/redis`
Expected: Succeeds and adds `@upstash/redis` to `dependencies` in `package.json` and `package-lock.json`.

- [ ] **Step 2: Create `.env.example`**

Document required and optional env var names with empty placeholders (no secrets):
- `UPSTASH_REDIS_REST_URL=`
- `UPSTASH_REDIS_REST_TOKEN=`
- `VISITOR_HASH_SALT=`
- `VISITOR_COUNT_OFFSET=0`

(Also check `.gitignore` ignores `.env.local` and does NOT ignore `.env.example`.)

- [ ] **Step 3: Implement `lib/visitorStore.ts`**

Rules:
- Read offset via `parseVisitorOffset(process.env.VISITOR_COUNT_OFFSET)`.
- `hasRedisConfig()` checks both `process.env.UPSTASH_REDIS_REST_URL` and `process.env.UPSTASH_REDIS_REST_TOKEN` are non-empty.
- Lazy singleton `getRedisClient()` calls `Redis.fromEnv()` only when configured.
- `getVisitorCounts()`:
  - If Redis configured: single `redis.pipeline()` with `zremrangebyscore(VISITOR_KEYS.active, 0, now - ACTIVE_WINDOW_MS)`, `zcard(VISITOR_KEYS.active)`, `pfcount(VISITOR_KEYS.hll)` → returns `{ ok: true, uniqueCount: hllCount + offset, activeCount }`.
  - If not configured and `process.env.NODE_ENV === "development"`: reads from module-level `globalThis.__akibDevVisitorStore` (`Set<string>` for unique hashes, `Map<string, number>` for active timestamps, `Map<string, { count: number; resetAt: number }>` for rate limiting).
  - Otherwise (prod unconfigured or Redis throws): logs error message (without tokens/secrets) and returns `{ ok: false, uniqueCount: null, activeCount: null }`.
- `recordVisitorActivity(fingerprint, mode)`:
  - Rate limit check first: `rlKey = `${VISITOR_KEYS.rateLimitPrefix}${fingerprint}`` via `redis.incr(rlKey)` (setting `redis.expire(rlKey, RATE_LIMIT_WINDOW_SEC)` when count is `1`); if count > `RATE_LIMIT_MAX_PER_MIN`, return `{ ok: true, uniqueCount: null, activeCount: null, rateLimited: true }`.
  - Note: Combine the rate-limit `incr` or keep it cleanly inside the pipeline; execute mutation pipeline (`zremrangebyscore`, `zadd(VISITOR_KEYS.active, { score: now, member: fingerprint })`, `zcard`, if `mode === "visit"` then `pfadd(VISITOR_KEYS.hll, fingerprint)`, `pfcount(VISITOR_KEYS.hll)`).
  - Return `{ ok: true, uniqueCount: hllCount + offset, activeCount: Math.max(1, activeCount) }`.
  - Catch errors and return `{ ok: false, uniqueCount: null, activeCount: null }`.

- [ ] **Step 4: Type-check and verify build compiles cleanly**

Run: `npx tsc --noEmit`
Expected: PASS (zero errors).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json lib/visitorStore.ts .env.example
git commit -m "feat: add Upstash Redis visitor store with dev fallback"
```

---

### Task 3: Next.js App Router API Route (`app/api/visitors/route.ts`)

**Files:**
- Create: `app/api/visitors/route.ts`

**Interfaces:**
- Consumes: `getVisitorCounts`, `recordVisitorActivity` from `@/lib/visitorStore`; `extractClientIp`, `hashVisitorFingerprint`, `isAllowedOrigin`, `isLikelyBot`, `parseVisitorRequestMode` from `@/lib/visitorUtils`.
- Produces:
  - `GET /api/visitors` → `200` `{ uniqueCount, activeCount, live: true }` or `503` `{ uniqueCount: null, activeCount: null, live: false }`
  - `POST /api/visitors` →
    - `403` on disallowed origin
    - `400` on invalid JSON / invalid `mode`
    - `200` `{ uniqueCount, activeCount, live: true, tracked: false }` for bots
    - `429` (with `Retry-After: 60`) when rate-limited
    - `200` `{ uniqueCount, activeCount, live: true, tracked: true }` on success
    - `503` `{ uniqueCount: null, activeCount: null, live: false, tracked: false }` on store outage
  - Every response sets header `Cache-Control: no-store, max-age=0`.

- [ ] **Step 1: Implement `app/api/visitors/route.ts`**

- Export `export const dynamic = "force-dynamic";`.
- Use `NextResponse.json(..., { status, headers: { "Cache-Control": "no-store, max-age=0" } })`.
- In `POST`:
  1. Check `isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NODE_ENV === "production")`.
  2. Read raw body text with `await req.text()` and parse via `parseVisitorRequestMode(rawBody)`; return `400` if `null`.
  3. Extract IP with `extractClientIp(req.headers)` and `userAgent = req.headers.get("user-agent") ?? ""`.
  4. If `isLikelyBot(userAgent)`: call `getVisitorCounts()` and return `tracked: false`.
  5. Compute `salt = process.env.VISITOR_HASH_SALT ?? ""`; if empty in production, log a single warning (never log IP/salt) and continue safely so counter still functions.
  6. Call `recordVisitorActivity(hashVisitorFingerprint(ip, userAgent, salt), mode)` and map `rateLimited` → `429`, `!ok` → `503`, else `200`.

- [ ] **Step 2: Run lint and type-check**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS (zero errors).

- [ ] **Step 3: Commit**

```bash
git add app/api/visitors/route.ts
git commit -m "feat: add /api/visitors GET and POST route handler"
```

---

### Task 4: Branded UI Components (`VisitorCountCard` & `ScrollToTopRing`)

**Files:**
- Create: `components/ui/VisitorCountCard.tsx`
- Create: `components/ui/ScrollToTopRing.tsx`

**Interfaces:**
- Consumes: `useSmoothScroll` from `@/components/providers/SmoothScrollProvider`, `computeScrollProgress` from `@/lib/visitorUtils`, `Eye` & `ArrowUp` from `lucide-react`.
- Produces:
  - `export default function VisitorCountCard(): React.ReactElement`
  - `export default function ScrollToTopRing(): React.ReactElement`

- [ ] **Step 1: Implement `components/ui/VisitorCountCard.tsx`**

Exact visual & behavioral specs:
- `"use client";`
- Surface & borders: `rounded-2xl border border-white/15 bg-[#101513]/85 px-5 py-4 backdrop-blur-xl sm:px-6 sm:py-5` (brand `surface-card` glass look, slightly wider right clearance `pr-12 sm:pr-14` on bottom area or wrapper spacing handled cleanly with `Footer.tsx` so the overlapping `ScrollToTopRing` button sits crisply on the corner without covering text).
- Top row (`flex items-center justify-between gap-4`):
  - Left group (`flex items-center gap-3`):
    - `<Eye className="h-5 w-5 shrink-0 text-brand-accent" strokeWidth={1.75} aria-hidden="true" />`
    - Count (`font-sans text-[1.9rem] leading-none font-bold tracking-tight text-white tabular-nums sm:text-[2.1rem]`): formatted via `Intl.NumberFormat("en-US")`; shows pulsing skeleton bar while initial fetch is pending, `"—"` on error.
    - Stacked labels (`font-mono leading-tight`): `Visitor Count` (`text-xs font-normal text-white/90 sm:text-[0.8rem]`) over `Since launch` (`mt-0.5 text-[0.7rem] text-white/55`).
  - Right Live pill (`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.7rem] font-normal`):
    - When `live`: `border-brand-accent/35 bg-brand-deep/45 text-brand-accent`; pulsing dot `h-1.5 w-1.5 rounded-full bg-brand-accent animate-pulse motion-reduce:animate-none`.
    - When offline/error: `border-white/15 bg-white/5 text-white/50`; static muted dot `bg-white/40`.
    - Text: `activeCount !== null && live ? `${activeCount} Live` : "Live"`.
- Divider: `my-3.5 border-t border-white/10`.
- Bottom copy: `Thanks for visiting my portfolio.` (`font-mono text-xs text-white/60 pr-8`).
- Client fetch lifecycle:
  - `hasRecordedRef = useRef(false)` guards initial `POST /api/visitors` (`{ mode: "visit" }`) against Strict Mode double-mount.
  - Tracks `lastPingAtRef = useRef(0)`.
  - Heartbeat `setInterval(..., 60_000)` calls `POST /api/visitors` (`{ mode: "heartbeat" }`) **only if `document.visibilityState === "visible"`**.
  - `visibilitychange` listener triggers a heartbeat when returning to visible if `Date.now() - lastPingAtRef.current >= 60_000`.
  - Cleans up interval, listener, and `AbortController` on unmount.
  - `aria-live="polite"` on the count readout region; `aria-hidden="true"` on decorative icons/dots.

- [ ] **Step 2: Implement `components/ui/ScrollToTopRing.tsx`**

Exact visual & behavioral specs:
- `"use client";`
- Uses `const { scrollToTarget } = useSmoothScroll();`.
- Fixed button: `fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#060807]/90 text-white shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 ease-out hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#060807] sm:right-6 sm:bottom-6`.
- Hidden when `scrollY < 240`: `pointer-events-none translate-y-2 scale-90 opacity-0`; visible when scrolled: `pointer-events-auto translate-y-0 scale-100 opacity-100`.
- SVG progress ring (`viewBox="0 0 48 48"`, `className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"`, `aria-hidden="true"`):
  - Radius `21`, circumference `2 * Math.PI * 21`.
  - Track circle: `stroke="rgba(255,255,255,0.14)"`, `strokeWidth="2.5"`, `fill="none"`.
  - Progress circle: `stroke="url(#scrollRingGradient)"` (`#0d8786` → `#15abaa` → `#0dc6c5`), `strokeWidth="2.5"`, `strokeLinecap="round"`, `strokeDasharray={circumference}`, `strokeDashoffset={circumference * (1 - progress)}`.
- Center icon: `<ArrowUp className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" strokeWidth={2} aria-hidden="true" />`.
- Updates progress inside `requestAnimationFrame` driven by passive `scroll` and `resize` listeners using `computeScrollProgress(window.scrollY, document.documentElement.scrollHeight, window.innerHeight)`.
- `onClick={() => scrollToTarget(0)}`, `type="button"`, `aria-label="Scroll back to top"`.

- [ ] **Step 3: Run type-check and lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS (zero errors).

- [ ] **Step 4: Commit**

```bash
git add components/ui/VisitorCountCard.tsx components/ui/ScrollToTopRing.tsx
git commit -m "feat: add branded VisitorCountCard and ScrollToTopRing components"
```

---

### Task 5: Integrate into Footer & Root Layout + End-to-End Verification

**Files:**
- Modify: `components/ui/Footer.tsx` (lines 1-145)
- Modify: `app/layout.tsx` (lines 150-166)

**Interfaces:**
- Consumes: `VisitorCountCard` in `Footer.tsx`, `ScrollToTopRing` in `app/layout.tsx`.
- Produces: Complete end-to-end feature rendered cleanly across desktop (`1280x800` / `1440x900`) and mobile (`390x844`).

- [ ] **Step 1: Mount `<ScrollToTopRing />` in `app/layout.tsx`**

Import `ScrollToTopRing` from `@/components/ui/ScrollToTopRing` and render it inside `<ContactModalProvider>` right after `<Footer />` (and before `<ContactModal />`) so it stays outside `footer`'s `overflow-hidden` and below `Header` (`z-50`) and modals (`z-[999]`).

- [ ] **Step 2: Integrate `<VisitorCountCard />` into `components/ui/Footer.tsx`**

Update the bottom section below the main glass card (still inside `max-w-[1440px]`):
- Replace the current two-column legal bar with a responsive row:
  - Container: `mt-8 flex flex-col-reverse items-center justify-between gap-6 md:mt-10 lg:flex-row lg:items-end lg:gap-8`
  - Left legal stack (on desktop) / centered below card (on mobile): `flex flex-col items-center gap-1.5 text-center text-xs text-white/65 lg:items-start lg:text-left md:text-sm` containing `Copyright © {PERSONAL_INFO.fullName} {currentYear}` and `Crafted with Next.js, TypeScript & GSAP`.
  - Right widget slot: `<div className="w-full max-w-[360px] lg:w-auto lg:min-w-[330px]"><VisitorCountCard /></div>`
- Adjust `footer#contactUs` bottom padding (`pb-10 sm:pb-12 lg:pb-10`) so when scrolled to max scroll, the fixed `ScrollToTopRing` (`right-5 bottom-5 sm:right-6 sm:bottom-6`) sits cleanly against the bottom-right corner of `<VisitorCountCard />` without covering any legal line, social icon, email, or thank-you text.

- [ ] **Step 3: Run full test, lint, and production build checks**

Run: `npm test && npm run lint && npm run build`
Expected: All tests pass, zero lint errors, Next.js build succeeds (including `/api/visitors` dynamic route).

- [ ] **Step 4: Live API & browser verification (desktop + mobile)**

1. Start local dev server (`npm run dev`, daemon) and verify:
   - `GET http://localhost:3000/api/visitors` returns `200` with `{ uniqueCount, activeCount, live: true }`.
   - `POST http://localhost:3000/api/visitors` with `{"mode":"visit"}` returns `200` and increments count (repeat with same fingerprint keeps `uniqueCount` idempotent while keeping `activeCount >= 1`).
   - `POST http://localhost:3000/api/visitors` with `{"mode":"invalid"}` returns `400`.
2. Open `http://localhost:3000` in the `browser` subagent:
   - Verify `ScrollToTopRing` is hidden at `scrollY = 0`, fades in & fills teal gradient ring while scrolling, and docks cleanly at the bottom-right corner of `VisitorCountCard` at max scroll on both desktop (`1280x800`) and mobile (`390x844`) with zero overlap over `"Crafted with Next.js, TypeScript & GSAP"`, email, résumé, social links, or `"Thanks for visiting my portfolio."`.
   - Click `ScrollToTopRing` and confirm smooth scroll back to top.
   - Check browser console for any errors introduced by the new components/API.
3. Fine-tune spacing if the overlap offset needs a few px adjustment on desktop or mobile, then stop the dev server.

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx components/ui/Footer.tsx
git commit -m "feat: integrate VisitorCountCard into footer and mount ScrollToTopRing globally"
```
