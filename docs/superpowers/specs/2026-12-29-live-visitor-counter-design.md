# Live Visitor Counter & Scroll-to-Top Progress Ring — Design Spec

**Date:** 2026-12-29
**Status:** Draft (pending approval)
**Repository:** `Ishak-Qureshee-Akib` (Next.js 16 App Router, React 19, Tailwind CSS v4, Netlify)

---

## 1. Intent & Why

Add a branded **Live Visitor Count** card to the portfolio footer paired with a floating **Scroll-to-Top Progress Ring** button that tracks scroll progress across the page and visually docks over the card's bottom-right corner at the bottom of the site.

The feature gives visitors real social proof ("unique visitors since launch" + live active viewer count) using the portfolio's existing teal-cyan dark-surface aesthetic instead of generic neon styling, while keeping visitor data privacy-safe and Netlify serverless-compatible.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Track **unique visitors** privacy-safely in Upstash Redis using HyperLogLog (`PFADD` / `PFCOUNT`) with a salted SHA-256 fingerprint of `IP + User-Agent` (never storing raw IPs).
- Track **active live viewers** in real time using a Redis sorted set (`ZADD` / `ZREMRANGEBYSCORE` / `ZCARD`) with a `150s` sliding TTL window and a `60s` client heartbeat that pauses when the tab is hidden (`visibilityState !== "visible"`).
- Display `• N Live` inside the pulsing status pill (falling back to `• Live` when active count is unavailable).
- Start the unique visitor count strictly at `0`, with an optional `VISITOR_COUNT_OFFSET` env var (default `0`) for future seeding.
- Match the portfolio's exact visual system (`#060807`, `#101513`, `#0d8786`, `#15abaa`, `#0dc6c5`, `Host Grotesk`, `DM Mono`, `lucide-react`).
- Integrate the floating `ScrollToTopRing` button with the existing `useSmoothScroll()` (Lenis) provider and honor `prefers-reduced-motion`.
- Respect live footer spacing constraints measured on `https://ishak-qureshee-akib.netlify.app` (`1280x800` desktop and `390x844` mobile) so no legal text, social links, or card content are obscured.

### Non-Goals
- Full analytics dashboard, geo-mapping, referrers, or page-by-page breakdown.
- User-facing cookies/consent banner (no tracking cookies are set).
- Fixing the pre-existing React hydration error `#418` observed on the live deployed site (kept out of scope; logged separately).
- Custom cursor circle seen in the reference screenshot.

### Anti-Goals
- Storing raw IP addresses or PII in Redis.
- Blocking or crashing SSR/footer rendering when Upstash Redis is down or unconfigured locally.
- Using continuous SSE / aggressive polling that exhausts Netlify serverless execution limits or Upstash command quota.
- Introducing neon lime or off-brand colors.

---

## 3. Constraints

- **Hosting:** Netlify serverless runtime — local filesystem writes do not persist across invocations.
- **Framework:** Next.js 16 App Router (`next: ^16.1.4`), React 19, TypeScript 5.6, Tailwind CSS v4 (`@theme` tokens in `app/globals.css`).
- **Scroll layer:** Lenis managed by `components/providers/SmoothScrollProvider.tsx` (`useSmoothScroll()`).
- **Existing tests:** `node --test lib/*.test.mjs` (native Node test runner; zero test-framework additions needed).
- **Live footer layout constraints (verified via browser inspection on 2026-12-29):**
  - Desktop (`1280x800`): `#contactUs` footer card spans `x: 51.2–1223.2`, legal bar sits `32px` below (`y: 739.9–759.9`) with `"Crafted with Next.js, TypeScript & GSAP"` occupying the bottom-right (`x: 966.0–1223.2`) and only `40px` bottom padding (`lg:pb-10`). Right gutter is only `51.2px`.
  - Mobile (`390x844`): Footer card spans `x: 19.5–365.3` (`345.8px` wide), stacked centered legal text sits `28px` below (`y: 772.8–812.7`) with `32px` bottom padding (`pb-8`) and `~82px` right margin next to the legal lines.
  - No other fixed/floating widgets exist at bottom-right.

---

## 4. Approaches Considered

| Approach | Summary | Tradeoff | Decision |
| --- | --- | --- | --- |
| **A. `@upstash/redis` SDK + modular `lib/visitorStore.ts` + `app/api/visitors/route.ts`** | Uses official Upstash HTTP SDK with `pipeline()` to run HLL + sorted-set commands in a single HTTP round-trip, strongly typed with clean dev fallback. | Adds one lightweight runtime dependency (`@upstash/redis`). Requires 3 env vars + 1 optional offset. | **Selected** |
| **B. Raw `fetch()` to Upstash REST `/pipeline`** | Same Redis commands via manual HTTP requests without adding a dependency. | Zero new dependency, but adds manual tuple parsing and loses SDK ergonomics/type safety. | Rejected |
| **C. Continuous SSE / aggressive short polling** | Persistent stream or rapid polling to push live counts continuously. | Poor fit for Netlify serverless limits and wastes Upstash command quota for portfolio traffic. | Rejected |

---

## 5. Architecture & Backend Design

### Environment Variables
| Variable | Required | Purpose |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Prod | Upstash Redis REST endpoint (read automatically by `Redis.fromEnv()`) |
| `UPSTASH_REDIS_REST_TOKEN` | Prod | Upstash Redis REST token (read automatically by `Redis.fromEnv()`) |
| `VISITOR_HASH_SALT` | Prod | Server-only random secret for HMAC/SHA-256 visitor fingerprinting |
| `VISITOR_COUNT_OFFSET` | Optional | Non-negative integer baseline added to HLL count (default `0`) |

A `.env.example` documenting these names (no secrets) will be added/updated if helpful.

### Redis Key Schema
| Key | Type | Operations | Notes |
| --- | --- | --- | --- |
| `portfolio:visitors:hll` | HyperLogLog | `PFADD`, `PFCOUNT` | Constant ~12 KB memory. Members are `sha256(salt + ":" + ip + ":" + ua).slice(0, 32)` (hex). |
| `portfolio:visitors:active` | Sorted Set | `ZREMRANGEBYSCORE`, `ZADD`, `ZCARD` | Member = visitor hash, score = Unix ms timestamp. Pruned for `< now - 150_000`. |
| `portfolio:visitors:rl:<hash>` | String (counter) | `INCR`, `EXPIRE` | Fixed-window rate limit key (60s TTL, max 20 `POST` requests/min per fingerprint). |

### Backend Module Boundaries
- `lib/visitorUtils.ts` (pure, unit-tested in `lib/visitorUtils.test.mjs`):
  - `parseVisitorOffset(raw?: string): number` — parses non-negative finite integer, falls back to `0`.
  - `hashVisitorFingerprint(ip: string, userAgent: string, salt: string): string` — deterministic SHA-256 hex digest (truncated to 32 chars).
  - `isLikelyBot(userAgent: string): boolean` — lightweight regex check for crawlers/bots (`bot`, `crawl`, `spider`, `slurp`, `lighthouse`, `headless`, `curl`, `wget`, etc.).
  - `isAllowedOrigin(origin: string | null, host: string | null): boolean` — enforces same-origin check on `POST` (allows missing `Origin` only in non-production dev/test).
  - `computeScrollProgress(scrollY: number, scrollHeight: number, innerHeight: number): number` — clamped `0..1` progress value for `ScrollToTopRing`.
- `lib/visitorStore.ts` (server-only data layer):
  - Exports `getVisitorCounts()` and `recordVisitorActivity(fingerprint: string, mode: "visit" | "heartbeat")`.
  - Uses `Redis.fromEnv()` when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set.
  - Batches commands with `redis.pipeline()` so each `POST` executes in **1 HTTP round-trip** (`ZREMRANGEBYSCORE` → `ZADD` → `ZCARD` → optional `PFADD` → `PFCOUNT`).
  - Checks rate limit before mutating Redis.
  - **Development fallback:** Only when `NODE_ENV === "development"` and Upstash env vars are missing, uses an in-memory `Set`/`Map` store so `npm run dev` renders real interactive counts before provisioning Upstash.
  - **Production failure mode:** Never throws to the client; returns `{ ok: false, uniqueCount: null, activeCount: null }` on error so the API responds gracefully and the UI shows `"—"` + `• Live` (muted/non-pulsing).

### API Contract: `app/api/visitors/route.ts`
Export `export const dynamic = "force-dynamic";` and set `Cache-Control: no-store, max-age=0`.

- **`GET /api/visitors`** (read-only)
  - `200 OK`: `{ "uniqueCount": 265, "activeCount": 3, "live": true }`
  - `503 Service Unavailable` (Redis unreachable): `{ "uniqueCount": null, "activeCount": null, "live": false }`
- **`POST /api/visitors`**
  - Body (optional JSON): `{ "mode": "visit" | "heartbeat" }` (validated strictly; defaults to `"visit"` only if empty, rejects invalid values with `400`).
  - Checks `isAllowedOrigin()` → `403` on cross-origin abuse.
  - Extracts client IP from `x-nf-client-connection-ip`, then first value of `x-forwarded-for`, else `"unknown"`.
  - If `isLikelyBot(userAgent)` is true, skips `PFADD`/`ZADD` and returns current read-only counts (`200 OK`, `tracked: false`).
  - Computes salted hash (`VISITOR_HASH_SALT`, falling back to empty string only in dev — production logs warning if missing).
  - Enforces fixed-window rate limit (`20/min` per fingerprint) → `429 Too Many Requests` with `Retry-After: 60`.
  - Returns `200 OK`: `{ "uniqueCount": 266, "activeCount": 3, "live": true, "tracked": true }`.
  - Note: Returning `activeCount` as at least `1` when the caller was just added to the active set.

### Reliability & Security Targets (senior-backend)
- **Data sensitivity tier:** Public aggregate counts only; zero PII/raw IP persistence.
- **Read/write profile:** Portfolio scale (< 5 req/s p99); `POST` once on mount (`mode: "visit"`), then `POST` (`mode: "heartbeat"`) every `60s` **only while `document.visibilityState === "visible"`**.
- **Latency targets (Upstash pipeline over HTTPS):** p50 < 80 ms, p95 < 200 ms, p99 < 500 ms.
- **Availability / graceful degradation:** Portfolio page remains 100% functional if Redis is down (card displays `"—"` instead of crashing or blocking render).
- **RPO / RTO:** Approximate ephemeral telemetry (no SLA-critical business state); if Redis resets, counter resumes from `VISITOR_COUNT_OFFSET`.

---

## 6. Frontend Design & Integration

### Palette & Typography (strictly from `app/globals.css`)
- Card surface: `bg-[#101513]/85` with `backdrop-blur-xl` and `border border-white/15` (matches existing `surface-card` & footer glass language).
- Brand accents: `#0dc6c5` (`brand-accent`), `#15abaa` (`brand-mid`), `#0d8786` (`brand-primary`), `#0b4646` (`brand-deep`).
- Fonts: `font-sans` (`Host Grotesk`) for the large tabular count (`tabular-nums font-semibold tracking-tight text-white`), `font-mono` (`DM Mono`) for `"Visitor Count"`, `"Since launch"`, badge label, and `"Thanks for visiting my portfolio."`.

### Component 1: `components/ui/VisitorCountCard.tsx` (`"use client"`)
- Matches the reference card hierarchy in your portfolio's brand colors:
  - Top row:
    - Left cluster: `Eye` icon (`lucide-react`, `text-brand-accent`), large `tabular-nums` count (`265`, skeleton/shimmer while loading, `"—"` on error), stacked label (`Visitor Count` in white/90 + `Since launch` in muted white/55).
    - Right pill: Rounded full badge (`border-brand-accent/30 bg-brand-deep/45 text-brand-accent font-mono text-xs`): pulsing dot (`animate-pulse` disabled under `motion-reduce:animate-none`) + `{activeCount} Live` (falls back to `Live` when `activeCount === null`, muted styling when `live === false`).
  - Hairline divider: `border-t border-white/10`.
  - Bottom line: `Thanks for visiting my portfolio.` in `font-mono text-xs text-white/60`.
- Uses `Intl.NumberFormat()` for clean formatting (`1,265`).
- Client fetch lifecycle:
  - Guarded with a `useRef` flag so React Strict Mode double-mount in dev doesn't double-fire the initial visit request.
  - Fires `POST /api/visitors` with `{ mode: "visit" }` on mount.
  - Starts a `60_000 ms` `setInterval` sending `{ mode: "heartbeat" }` **only when `document.visibilityState === "visible"`**; attaches `visibilitychange` listener to send a fresh heartbeat when returning to the tab after > 60s.
  - Cancels pending requests via `AbortController` and clears interval on unmount.
  - Accessible markup: `aria-live="polite"` on the count container (with subtle `aria-label`), decorative eye icon & pulse dot marked `aria-hidden="true"`.

### Component 2: `components/ui/ScrollToTopRing.tsx` (`"use client"`)
- Mounted globally in `app/layout.tsx` (so it works across the whole page, never clipped by `overflow-hidden` inside `<footer>`).
- Fixed position: `fixed right-5 bottom-5 z-40 sm:right-6 sm:bottom-6` (stays below `Header`'s `z-50` and modals' `z-[999]`).
- Size: `h-12 w-12` (`48x48px`) circular dark button (`bg-[#060807]/90 backdrop-blur-md text-white hover:text-brand-accent`).
- SVG progress ring (`viewBox="0 0 48 48"`, `strokeWidth="2.5"`):
  - Subtle background track (`stroke="rgba(255,255,255,0.12)"`).
  - Active arc using SVG `<linearGradient>` from `#0d8786` → `#15abaa` → `#0dc6c5` animated via `strokeDashoffset` driven by passive `scroll` listener + `requestAnimationFrame` (and synced with Lenis updates).
- Visibility: Hidden/non-interactive (`opacity-0 scale-90 pointer-events-none`) when `scrollY < 240`; smoothly transitions in (`opacity-100 scale-100`) when scrolled down.
- Interaction: Clicking calls `scrollToTarget(0)` from `useSmoothScroll()` (which uses Lenis when enabled, or native smooth scroll under reduced motion).
- Accessibility: `type="button"`, `aria-label="Scroll back to top"`, visible focus-visible teal ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#060807]`).

### Footer Placement (`components/ui/Footer.tsx`)
Based on the browser inspection measurements (`1280x800` and `390x844`):
- Place `<VisitorCountCard />` cleanly inside the footer's bottom area **between the main glass card and the legal bar** (inside `max-w-[1440px]`), aligned right on desktop (`flex flex-col items-center gap-6 lg:flex-row lg:items-end lg:justify-between`) with the legal lines on the left side on desktop (centered below the card on mobile).
- Give the footer bottom padding clearance (`pb-10 sm:pb-12 lg:pb-10`) and give `<VisitorCountCard />` subtle bottom-right breathing room (`pr-6 sm:pr-8`) so when scrolled all the way down, the fixed `48x48px` `ScrollToTopRing` button sits right at the card's bottom-right corner like the screenshot — **without covering** `"Crafted with Next.js, TypeScript & GSAP"`, email, résumé, or social icons on either desktop or mobile.
- Fine-tune the exact overlap offset in the browser once rendered so it aligns crisply at both `1280px`/`1440px` desktop and `390px` mobile.

---

## 7. Calls Made (for quick review)
- **Fingerprint window:** Lifetime HyperLogLog (`portfolio:visitors:hll`) for unique visitors since launch (matches "Since launch" copy).
- **Active window / heartbeat:** `150s` sliding TTL with `60s` visibility-aware heartbeat (prevents stale viewers while keeping Upstash usage very low).
- **Dev fallback:** Automatic in-memory store strictly when `NODE_ENV === "development"` and Upstash credentials are missing; production never silently fakes counts.
- **Rate limit:** `20 POST/min` per salted visitor fingerprint.
- **Overlap choreography:** Global fixed `ScrollToTopRing` at `bottom-5 right-5 sm:bottom-6 sm:right-6` paired with right-aligned `VisitorCountCard` inside `Footer.tsx`, keeping the card's footer text and legal lines completely unobstructed.

---

## 8. Testing & Verification Plan
1. **Unit tests (`node --test lib/*.test.mjs`):**
   - `lib/visitorUtils.test.mjs` covering `parseVisitorOffset`, `hashVisitorFingerprint` determinism & salting, `isLikelyBot`, `isAllowedOrigin`, and `computeScrollProgress` edge cases.
2. **Typecheck, lint & build:**
   - `npm run lint`
   - `npm test`
   - `npm run build`
3. **Browser verification (dev server with in-memory fallback):**
   - Verify `VisitorCountCard` renders count + `• 1 Live` pill on desktop (`1280x800` / `1440x900`) and mobile (`390x844`).
   - Verify `ScrollToTopRing` stays hidden at top, fills smoothly while scrolling, overlaps the card's bottom-right corner cleanly at max scroll with zero text collisions, and smoothly scrolls back to top when clicked.
   - Verify `POST /api/visitors` returns `200` and invalid body returns `400`.
4. **Post-deploy setup note:**
   - User adds `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `VISITOR_HASH_SALT` (and optional `VISITOR_COUNT_OFFSET`) in Netlify Environment Variables and redeploys.
