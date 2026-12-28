# Modern Portfolio Blog Section & Reader — Design Specification

Date: 2026-12-29  
Status: Draft — awaiting approval before implementation  
Project: Ishak Qureshee Akib Portfolio (`Next.js 16` App Router, `Tailwind CSS v4`, `GSAP`, `Lenis`, `motion/react`)

---

## 1. Intent & Why This Design Works

You are launching with two deep technical engineering guides rather than a batch of short filler posts:

1. **bKash Payment Gateway from Zero** (`4,928 lines`, `38 chapters`, `7 parts`) — a production handbook covering payment state machines, tokenized checkout, callbacks, execution, reconciliation, TypeScript implementation, failure injection, and 40 edge cases.
2. **Meta Pixel and Conversions API (CAPI) Integration Guide** (`382 lines`, `9 sections`) — a real-world Next.js + Express.js deduplication and server-side tracking blueprint built around the **MINAN** commerce platform (`minanclothing.com`).

Most portfolio blogs fail recruiters in one of two ways: either they show a generic 3-column grid of thin articles, or they dump a massive wall of markdown onto a single scrolling page. This design avoids both:

- **Homepage stays focused and visual.** Only a tight, asymmetric editorial bento sits between `HighlightsSection` and `FaqSection`. Recruiters grasp your engineering depth in 3 seconds without leaving the portfolio flow.
- **Full articles live on dedicated routes (`/blog` and `/blog/[slug]`).** Each guide has its own URL, SEO metadata, `BlogPosting` JSON-LD, Open Graph preview, and distraction-free reading layout.
- **Dual-track reader for the 38-chapter bKash guide.** Recruiters and hiring managers rarely read 4,900 lines in one sitting. A **Fast Path (TL;DR)** toggle gives them the architecture, state machine, key failure modes, and core lessons in ~5 minutes, while engineers can dive into any of the 38 chapters through a sticky, searchable/collapsible chapter TOC.

---

## 2. Approaches Considered

| Approach | Trade-offs | Decision |
|---|---|---|
| **A. Separate `/blog` + `/blog/[slug]` with Asymmetric 7/5 Bento & Dual-Track Reader** | Clean separation between portfolio pitch and deep writing. Slightly more routing/content-pipeline work, but massive UX and SEO payoff. | **Selected** |
| **B. Horizontal Expanding Accordion Slices on Homepage** | Dramatic desktop hover interaction, but less scannable on touch/mobile and hides the architecture previews until hovered. | Rejected |
| **C. Minimal Typographic Ledger Rows** | Very clean and fast to build, but under-sells two flagship engineering guides compared to a visual 7/5 editorial bento with mini flow diagrams. | Rejected |
| **D. Single-Page Collapsible Chapters (no Fast Path)** | Simpler reader logic, but still intimidating for recruiters who only have 2 minutes to verify engineering depth. | Rejected |

---

## 3. Portfolio Homepage Section (`components/sections/BlogSection.tsx`)

### Placement
Inserted in `app/page.tsx` directly between `<HighlightsSection />` and `<FaqSection />`:

```text
HeroSection
PortfolioSection
AboutSection
ExperienceSection
HighlightsSection
BlogSection          <-- NEW (#blog)
FaqSection
```

### Visual Architecture (Asymmetric 7/5 Gapless Bento)
Matches the existing portfolio palette and typography verbatim:
- Ground: `#060807`
- Cards: `#0c100e` / `#101513` with `border-white/10`, subtle radial ambient glow on hover, `rounded-[1.75rem]` / `lg:rounded-[2rem]`
- Accent: brand teal-cyan gradient (`#0d8786` -> `#15abaa` -> `#0dc6c5`)
- Typography: `Host Grotesk` (display & prose) + `DM Mono` (chapter counts, metadata, code snippets, tags)
- Grid: `grid grid-cols-1 lg:grid-cols-12 grid-flow-dense gap-5 lg:gap-6`
  - **Card 1 — Featured (7 cols, `lg:col-span-7`):** *bKash Payment Gateway from Zero*
    - Clean mini visual: simplified **Payment State Machine** strip (`CREATED -> EXECUTED -> COMPLETED` with `TIMEOUT -> QUERY` recovery branch) rendered in crisp SVG/CSS matching `#0dc6c5` accent tones.
    - Metadata row (`DM Mono`): `38 Chapters` · `7 Parts` · `TypeScript` · `~5 min Fast Path`
    - Humanized 2-sentence hook focusing on what actually breaks in production (timeouts, duplicate callbacks, reconciliation).
    - Primary action pill (`Read Guide ->`) linking to `/blog/bkash-payment-gateway`, plus a secondary subtle link (`Fast Path TL;DR ->` to `/blog/bkash-payment-gateway?mode=fast-path`).
  - **Card 2 — Companion (5 cols, `lg:col-span-5`):** *Meta Pixel & Conversions API (CAPI)*
    - Clean mini visual: simplified **Browser + Server Deduplication** flow (`Pixel + CAPI -> shared event_id -> Events Manager`).
    - Metadata row (`DM Mono`): `9 Sections` · `Next.js + Express` · `MINAN Case Study`
    - Humanized 2-sentence hook highlighting ad-blocker signal loss, SHA-256 hashing rules, and live deduplication.
    - Action pill (`Read Guide ->`) linking to `/blog/meta-pixel-and-capi`.
- Subtle section footer link: `View all writing ->` linking to `/blog`.
- **Anti-slop / no cheap labels:** No `SECTION 06`, no `BLOG 01` badges, no emojis, no narrow multi-line heading wraps (`max-w-4xl` centered display heading).

### Motion (GSAP + Respects `prefers-reduced-motion`)
- Scroll-triggered reveal (`opacity: 0, y: 28 -> opacity: 1, y: 0`) matching `HighlightsSection` and `FaqSection`.
- Crisp CSS hover lift/border highlight (`transition-colors duration-300`, subtle inner diagram glow, zero layout shift).
- All transitions disabled gracefully under `prefers-reduced-motion: reduce`.

---

## 4. Navigation Changes (`components/ui/liquid-morph-floating-menu.tsx` & `Header.tsx`)

Right now, `LiquidMorphFloatingMenu` serves both mobile and desktop with 3 anchor items:
1. `About Me` (`#about`)
2. `Projects` (`#projects`)
3. `Experience` (`#experience`)

Changes:
1. **Add 4th item at the bottom:** `Personal Blog` (`#blog`).
2. **Increase expanded menu height** to fit 4 comfortable `min-h-11` links cleanly:
   - Mobile: `--menu-height: 15.5rem` (up from `12.5rem`)
   - Desktop: `--menu-height: 19.25rem` (up from `16.25rem`)
3. **Cross-route awareness** using `usePathname()` from `next/navigation`:
   - On `/`: clicking any menu item smooth-scrolls via Lenis (`scrollToTarget(href)`) and updates URL hash.
   - On `/blog` or `/blog/[slug]`: clicking `About Me`, `Projects`, `Experience`, or `Personal Blog` navigates cleanly to `/#about`, `/#projects`, `/#experience`, or `/#blog` via Next.js router (`Link` / `router.push`).
4. **Header logo click on subpages:** When off `/`, clicking `#header-logo` navigates to `/` instead of calling `scrollToTarget(0)`. Also skip the intro preloader curtain automatically on non-home routes (`/blog`, `/blog/[slug]`) so article readers never wait on an animation.

---

## 5. Dedicated Routes & Reader Experience

### Route Map
- `/blog` (`app/blog/page.tsx`): Editorial writing index displaying both guides, topic tags, reading metadata, and quick links back to the portfolio (`/#blog`). Ready for future posts with zero layout rewrites.
- `/blog/[slug]` (`app/blog/[slug]/page.tsx`): Static-generated (`generateStaticParams`) article reader supporting:
  - `/blog/bkash-payment-gateway`
  - `/blog/meta-pixel-and-capi`
  - Support for `?mode=fast-path` on the bKash guide.

### Reader Layout (`/blog/[slug]`)
1. **Top Reading Progress Bar:** Thin 2px teal-cyan gradient bar fixed at the top edge showing scroll progress through the current view/chapter.
2. **Article Header:**
   - Back link (`<- Back to Portfolio` / `All Writing`)
   - Title (`Host Grotesk`, `clamp(2rem, 4.6vw, 3.8rem)`, wide measure so it wraps in 2-3 lines max)
   - Humanized summary lead
   - Compact metadata strip (`DM Mono`): Date, Author (`Ishak Qureshee Akib`), Scope (`38 Chapters` / `9 Sections`), Reading Time, Tags
   - **bKash-only Dual-Track Toggle:** `[ Fast Path · ~5 min ]` | `[ Full Guide · 38 Chapters ]` (persisted via URL query param `?mode=fast-path` or `?chapter=...`).
3. **3-Zone Desktop Reading Grid (`max-w-[1440px]`):**
   - **Left Sticky Sidebar (desktop) / Collapsible Drawer (mobile):**
     - For `bkash-payment-gateway`: Grouped by Part 1–7, clickable chapters (`1..38`) with active highlight and filter input. In **Full Guide** mode, renders **one chapter at a time** (with Previous/Next chapter buttons at the bottom) OR allows quick jumping so the DOM stays lightweight and blazing fast even for a 4,928-line book!
     - For `meta-pixel-and-capi`: Sticky section TOC (Sections 1–9) with scroll-spy active highlighting.
   - **Center Prose Column (`max-w-[72ch]`):**
     - High-contrast dark-mode typography (`text-white/85`, `leading-[1.78]`, clear heading scale, generous code/table spacing).
     - Styled **tables** inside `overflow-x-auto` containers with crisp borders.
     - Styled **callouts / warnings / Production Trap boxes** with teal or amber left border accents.
     - **Interactive Code Blocks** (`components/blog/CodeBlock.tsx`): language badge (`DM Mono`), one-click Copy button with visual confirmation (`Copied`), horizontal scroll for long lines without breaking mobile viewport.
     - **ASCII Diagrams / Architecture Blocks** rendered cleanly in monospace with subtle surface framing.
4. **Article Footer:**
   - Next/Previous chapter controls (for bKash handbook)
   - "Read Next" card pointing to the other guide
   - Compact CTA back to portfolio (`Get in Touch` button opening the existing `ContactModal`).

---

## 6. Content Pipeline & `/humanizer` Strategy

### File Placement
Copy both source markdown files into the repository so builds are self-contained on Netlify/CI:
- `content/blog/bkash-payment-gateway-guide.md`
- `content/blog/meta-pixel-and-capi-guide.md`

### Parsing & Data Layer (`lib/blog.ts`)
- Structured `BLOG_POSTS` registry holding metadata for both guides: slug, title, shortTitle, eyebrow/category, humanized summary, published date, updated date, tags, chapter/section counts, fast-path chapter IDs, and case-study attribution (`MINAN` for Meta Pixel + CAPI).
- Server-only markdown loader (`fs.readFile` from `content/blog/`) + chapter splitter for `bkash-payment-gateway-guide.md` splitting cleanly on `^## Chapter \d+`.
- Markdown-to-HTML pipeline (or `react-markdown` + `remark-gfm`) with lightweight syntax/formatting helpers. No runtime client parsing of the 4,928-line file.
- Dependency choice (to confirm/install on approval): `unified`, `remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-stringify`, `rehype-slug`, `rehype-autolink-headings` (or `marked` + `shiki`). Server-rendered HTML keeps the client JS bundle tiny.

### Humanizer Pass Rules (Applied to All New UI Copy, Cards, Intros & Fast Path TL;DR)
- Keep all technical code blocks, `curl` commands, endpoints, tables, and API field names verbatim.
- Preserve `minanclothing.com` in the Meta Pixel guide and frame it explicitly as a real production case study from the **MINAN** project.
- Apply plain-language, active-voice, non-AI phrasing across:
  - Homepage card hooks
  - `/blog` index intro
  - Fast Path TL;DR overview and per-chapter takeaways
  - Remove filler ("comprehensive", "robust", "seamless", "leverage", "crucial", "dive in", em-dash clutter, negation framing).

---

## 7. SEO, Performance & Accessibility

- **`app/sitemap.ts`**: Add `/blog`, `/blog/bkash-payment-gateway`, and `/blog/meta-pixel-and-capi`.
- **Metadata & JSON-LD**: Export `generateMetadata` on `/blog/[slug]` with canonical URL, description, Open Graph, Twitter Card, and `BlogPosting` structured data.
- **Performance**: Static generation (`generateStaticParams`), chapter-level rendering for bKash so the initial DOM never contains 4,928 lines of HTML at once, zero extra web fonts (reuses `Host Grotesk` + `DM Mono`).
- **Accessibility**:
  - Semantic `<article>`, `<nav aria-label="Table of contents">`, `<main>`.
  - Keyboard-navigable TOC drawer, Fast Path toggle, and Copy buttons with `aria-live="polite"` feedback.
  - WCAG AA contrast ratios on `#060807` / `#0c100e` surfaces.
  - `prefers-reduced-motion` honored for all entrances, progress bars, and menu transitions.

---

## 8. Implementation Order (After Approval)

1. Copy both markdown files into `content/blog/`.
2. Install lightweight server-side markdown dependencies.
3. Build `lib/blog.ts` (post registry, markdown parser, bKash chapter splitter, Fast Path summary data).
4. Create `components/sections/BlogSection.tsx` and mount it above `<FaqSection />` in `app/page.tsx`.
5. Update `components/ui/liquid-morph-floating-menu.tsx` (add `"Personal Blog"` at the bottom, bump heights, add cross-route handling) and `components/ui/Header.tsx` (off-home logo navigation + skip preloader on subroutes).
6. Build `/blog` index (`app/blog/page.tsx`) and `/blog/[slug]` reader (`app/blog/[slug]/page.tsx`) with reader client components (TOC, Fast Path toggle, reading progress, Copy code button).
7. Update `app/sitemap.ts`.
8. Run `npm run lint`, `npm run test`, and `npm run build` to verify zero TypeScript, ESLint, or build issues, then visually check desktop and mobile layouts.
