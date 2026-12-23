# Portfolio Performance Optimization Design

## Context

The portfolio is a statically generated Next.js 16 single-page site. Its server and build baseline are healthy, but most visible sections are Client Components because they use animation libraries. This makes the browser download, parse, hydrate, and continuously execute substantially more JavaScript than the interactive behavior requires.

Baseline measurements taken from the current working tree on 2026-09-10 with a production build served locally:

| Metric | Mobile | Desktop |
| --- | ---: | ---: |
| Lighthouse performance | 87 | 99 |
| Largest Contentful Paint | 4.0 s | 1.0 s |
| Total Blocking Time | 100 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Main-thread work | 6.0 s | 1.2 s |
| Initial transfer | 560 KiB | 560 KiB |

The mobile LCP element is the hero portrait. Lighthouse also reports about 65 KiB of unused JavaScript, oversized portrait delivery, and forced reflow work. Source inspection attributes the avoidable runtime cost to GSAP, ScrollTrigger, Lenis, Framer Motion, Split Text, Lottie, React Toastify, frequent Client Component boundaries, fixed background painting, backdrop filters, and continuous decorative animations.

## Goal

Make the portfolio materially faster on mobile while preserving its content, visual identity, navigation, responsive layout, project links, contact form, and accessibility. Animation fidelity is secondary to a measurable performance improvement.

## Non-goals

- No content rewrite or visual redesign.
- No change to public URLs, deployment provider, EmailJS credentials, project data, or metadata strategy.
- No dependency-version upgrades unless a required compatibility issue is discovered.
- No deployment, push, or commit as part of implementation unless separately requested.
- No unrelated cleanup of existing user-owned changes.

## Architecture

### 1. Minimize the client runtime

Static sections and presentational components will become Server Components. Client Components will remain only where browser behavior is required: section tracking and navigation, the mobile menu, the contact form, and the error boundary.

The section-navigation context will stop calculating unused global scroll progress and stop causing provider updates on every animation frame. Its IntersectionObserver will remain responsible for the active section. The navbar will derive its scrolled appearance from the active section instead of installing another scroll listener.

This follows Next.js guidance to keep `use client` boundaries close to interactive elements so static UI is not included in the client module graph.

### 2. Remove high-cost animation systems

The implementation will remove GSAP, ScrollTrigger, Lenis, Split Text, Framer Motion, Lottie, and React Toastify from the application and dependency manifest when no imports remain.

- The hero role will become static text.
- Native CSS smooth scrolling will replace Lenis.
- The portrait will use a static ring/shadow instead of an animated SVG filter.
- Section entrance animations will be removed instead of hydrated.
- The Projects section will keep its card layout and desktop sticky stacking with CSS, but remove scroll-linked scaling and image parallax.
- Skill, title, navbar, button, and indicator effects will use bounded CSS transitions on transform, opacity, or color. Continuous decorative animation and expensive backdrop filtering will be removed.
- The contact Lottie illustration will be replaced with lightweight static decorative markup that does not require a media payload or client library.
- Contact results will appear as an accessible inline status message rather than a toast system loaded for the whole page.

All reduced-motion behavior will remain valid, although fewer overrides should be necessary after the motion systems are removed.

### 3. Improve LCP and media delivery

The hero portrait will use the Next.js 16 Image API's current high-priority mechanism, an accurate responsive `sizes` value, and the default optimized quality unless visual inspection shows an unacceptable regression. Project images will use accurate sizes, lazy loading, and quality 75.

The original portrait may remain in `public` for metadata sharing, but the page must not transfer an unnecessarily large responsive variant. Remote project images and the lazy About image must retain explicit dimensions or aspect ratios to preserve CLS at zero.

### 4. Reduce rendering and painting work

- Remove the fixed page background attachment.
- Remove fixed-element backdrop filters and permanent `will-change` declarations.
- Replace `transition: all` with property-specific transitions.
- Remove continuous liquid-button and portrait animations.
- Apply `content-visibility: auto` with intrinsic-size containment to below-fold, non-sticky sections where browser testing confirms navigation and observation still work.
- Keep the Projects sticky layout outside containment rules that would interfere with sticky positioning.

### 5. Interaction and data flow

Initial HTML will contain all portfolio content and non-interactive presentation. Hydration will attach only the small interaction islands.

Navigation flow remains `NAV_SECTIONS -> IntersectionObserver -> activeSection -> navbar and section indicator`. Clicking a navigation control continues to call `scrollIntoView`.

Contact flow remains `submit -> validate public EmailJS configuration -> dynamically import EmailJS -> sendForm -> render success or error status`. EmailJS stays absent from the initial bundle and is loaded only after submission.

### 6. Error handling and accessibility

- Contact submission retains disabled-state protection and always restores the enabled state in `finally`.
- Configuration, provider, and network failures produce an inline `aria-live` message without exposing sensitive configuration values.
- Native links and buttons retain focus visibility, labels, keyboard behavior, and reduced-motion support.
- Image dimensions/aspect ratios remain reserved to prevent layout shift.
- Removing animation must never leave content hidden through stale opacity or transform styles.

## Current user-owned work

The working tree already contains edits to Projects, ProjectCard, TechIconList, Title, global CSS, and package configuration, plus new project-stack helper files. Implementation may modify these files only where required by the approved CSS-only Projects replacement and performance architecture. Their layout, semantics, responsive improvements, and accessibility changes must be preserved. The obsolete scroll-motion helper and its test may be removed only if the final CSS-only implementation no longer consumes that contract.

## Verification

Verification will use the same production-build and localhost Lighthouse setup as the baseline.

Required checks:

1. `npm test`
2. `npm run lint`
3. `npm run build`
4. Search confirming removed runtime packages have no application imports.
5. Browser checks at mobile and desktop widths for navigation, mobile menu, project links, contact form states, responsive layout, and reduced motion.
6. Repeat mobile and desktop Lighthouse runs against the optimized production build.

Performance acceptance targets under the same local Lighthouse configuration:

- Mobile performance score at least 95.
- Mobile LCP at most 2.5 seconds.
- Mobile TBT below 200 ms and CLS at most 0.1.
- Desktop performance remains at least 98.
- Initial transferred bytes and main-thread work are both lower than the recorded baseline.
- If Lighthouse variance prevents a single run from meeting a threshold, compare the median of three before/after runs and report the raw values.

Functional acceptance targets:

- All portfolio content remains present in initial HTML.
- Desktop and mobile navigation reach every configured section.
- The mobile menu opens, closes, locks page scrolling while open, and restores scrolling afterward.
- Project cards remain responsive and retain live/repository links.
- The contact form still submits through EmailJS and exposes submitting, success, configuration-error, and provider-error states.
- `prefers-reduced-motion: reduce` produces no continuous or scroll-linked motion.

## Risks and mitigations

- **Visual regression from removing motion:** preserve layout, colors, typography, hierarchy, and short interaction feedback; compare rendered mobile and desktop screenshots.
- **Sticky layout breakage:** keep sticky Projects outside content containment and test tall and short desktop viewports plus mobile fallback.
- **Client/server boundary errors:** move one section at a time and run TypeScript/build checks after each coherent slice.
- **Remote image variability:** judge page-generated responsive requests rather than origin file sizes, and retain the current remote host allowlist.
- **Lighthouse variance:** use identical build, port, throttling preset, and Chrome installation; use repeated medians when necessary.
