# Footer Intro Video Preview — Design Spec

**Date:** 2026-12-29  
**Size:** Small change  
**Status:** Approved

## Intent & Why
Add `akib_intro_polished.mp4` as a quiet, optional human touch at the bottom of the portfolio. Visitors who scroll all the way to the footer can put a face and voice to the work with a single click—no forced CTA or conversion pitch after watching.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Integrate a compact `16:9` intro video preview card into the existing frosted-glass card in `components/ui/Footer.tsx`.
  - Open a clean, accessible Video Lightbox Modal on click (mirroring `components/ui/ContactModal.tsx`).
  - Zero initial network cost for the video (lazy-loaded only when the user clicks play).
  - Full compliance with Web Interface Guidelines and `ui-ux-pro-max` (keyboard navigation, focus trap, `prefers-reduced-motion`, crisp contrast, `cursor-pointer`, SVG icons only).
- **Non-Goals:**
  - No post-video CTA banner, form prompt, or autoplay/background loop.
  - No custom video hosting pipeline or backend proxy.
- **Anti-Goals:**
  - Do not increase footer vertical bloat or break the GSAP `yPercent` scrub reveal on desktop.
  - Do not auto-load Google Drive iframes on initial page load (hurts LCP/INP and wastes bandwidth).
  - Do not clash with the existing `#060807` / `#0dc6c5` / `Host Grotesk` / `DM Mono` visual system.

## Constraints
- **Video source:** Google Drive link (`1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM`). Drive does not support direct `<video src>` streaming, so playback inside the modal uses Google Drive's `/preview` iframe (`https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/preview`).
- **Scroll & Modal safety:** The site uses Lenis smooth scroll (`data-lenis-prevent` required on modal overlay) and GSAP ScrollTrigger on `Footer`.
- **Global Footer:** `Footer` is mounted in `app/layout.tsx`, so the preview card will appear cleanly on both `/` and `/blog` routes.

## Approaches Considered
1. **Approach A — Compact Preview Card Inside the Footer (Selected):** Places a `16:9` mini preview card beneath `akib-logo.svg` in the footer's left column, opening a Video Lightbox Modal on click. Zero added page height, balances the footer's top row naturally, and keeps the interaction optional.
2. **Approach B — Dedicated "Quick Intro" Band Above the Footer:** Separate bento strip between `FaqSection` and `Footer` (homepage-only). More breathing room, but adds another vertical section.
3. **Approach C — Inline Expandable Pill Inside the Footer:** Expands in-place without a modal. Minimal when collapsed, but causes layout shifts inside the GSAP-animated footer card and feels cramped on mobile.

## Design & Structure

### 1. Config (`lib/constants.ts`)
Add an `INTRO_VIDEO` constant holding:
- `title`: `"Quick Intro — Ishak Qureshee Akib"`
- `label`: `"INTRO"`
- `caption`: `"Say hello · Short intro"`
- `posterSrc`: `"/images/ishak-hero-teal.png"` *(my call — uses existing teal-lit portrait asset; easy to swap for a dedicated video frame later)*
- `embedUrl`: `"https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/preview"`
- `driveUrl`: `"https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/view?usp=drivesdk"` (fallback external link in modal footer if a browser blocks third-party Drive embeds)

### 2. Footer Layout (`components/ui/Footer.tsx`)
- Keep the existing frosted-glass card (`rounded-[1.75rem] sm:rounded-[2rem] border-white/20 bg-[#060807]/65 backdrop-blur-2xl`).
- In the top row's left column (`akib-logo.svg` block), stack the compact **Intro Video Preview Card** (`w-full max-w-[260px]`) directly beneath the logo (`mt-5 lg:mt-6`).
- On mobile/tablet (`flex-col-reverse` top row), the logo + preview card stay centered cleanly beneath the CTA without crowding `"Get in Touch"`.
- On desktop (`lg:flex-row lg:items-start`), the left column (`logo` + `preview card`) visually balances the right-aligned `"Let's build something."` + paragraph + `PillButton`.

### 3. Preview Card (`components/ui/IntroVideoPreview.tsx`)
- Rendered as a semantic `<button type="button">` with `cursor-pointer`, `aria-label="Play intro video"`, and visible `:focus-visible` ring.
- **Visual design:**
  - `aspect-video` (`16:9`) container, `rounded-2xl`, `border border-white/15`, `bg-[#0c100e]`, subtle hover border transition to `border-brand-accent/55` (`duration-200`, no layout-shifting scale).
  - `next/image` poster (`object-cover object-top`) with a subtle dark bottom scrim gradient for crisp text contrast (`>= 4.5:1`).
  - Centered frosted circular Play button (`Lucide Play` SVG, teal accent ring, smooth opacity/color shift on hover).
  - Bottom-left `DM Mono` micro-badge (`INTRO`) + concise 1-line label (`Watch intro`) so its purpose is unmistakable at a glance.

### 4. Video Lightbox Modal (`components/ui/IntroVideoModal.tsx`)
- Mirrors `ContactModal.tsx` interaction and styling:
  - Fixed overlay (`z-[999]`), `data-lenis-prevent`, blurred backdrop (`bg-[#060807]/80 backdrop-blur-xl`), click-outside to close.
  - `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` key handler, Tab focus trap, and focus restoration to the trigger button on close.
  - Rotating gradient `X` close button matching `ContactModal.tsx`.
  - Responsive `16:9` player container (`max-w-4xl w-full`) that mounts the Google Drive `<iframe>` (`allow="autoplay; fullscreen"`) **only while open** and unmounts on close (immediately stopping playback/audio).
  - Subtle bottom bar with the video title and a quiet `"Open in Google Drive ↗"` link in case an ad-blocker or strict browser policy blocks embedded Drive frames.
  - Respects `prefers-reduced-motion` (shortened/instant opacity transition, no motion jarring).

## My Calls (Easy to Override)
- **Playback source:** Google Drive `/preview` iframe inside the modal (zero repo bloat, instant setup). If you later add a local/CDN `.mp4`, we only swap the modal's inner player element.
- **Poster thumbnail:** Reusing `/images/ishak-hero-teal.png` (`object-cover object-top`) so it matches the teal-dark footer aesthetic without needing a new image export.
- **Scope:** Lives inside `Footer.tsx` so it is available site-wide (homepage + `/blog`).

## Left to the Builder
- Exact responsive spacing/padding tweaks inside `Footer.tsx` across `375px`, `768px`, `1024px`, and `1440px`.
- Verifying lint, TypeScript build, and modal keyboard/focus behavior.
