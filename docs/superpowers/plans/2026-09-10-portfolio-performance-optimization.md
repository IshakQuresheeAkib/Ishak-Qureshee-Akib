# Portfolio Performance Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reduce the portfolio's mobile main-thread work and LCP by removing unnecessary client runtime and expensive visual effects while preserving content, navigation, responsive layout, contact submission, and accessibility.

**Architecture:** Render all static portfolio content as React Server Components and retain narrowly scoped Client Components only for navigation state, the mobile menu, the contact form, and the error boundary. Replace continuous or scroll-linked JavaScript effects with static presentation or bounded CSS transitions, optimize the hero LCP image, and verify the result against the recorded production Lighthouse baseline.

**Tech Stack:** Next.js 16.1.4 App Router, React 19.2.3, TypeScript, Tailwind CSS 4, Node test runner, Lighthouse 13.4.1, EmailJS loaded dynamically on submission.

**Spec:** `docs/superpowers/specs/2026-09-10-portfolio-performance-optimization-design.md`

## Global Constraints

- Preserve all portfolio content, public URLs, metadata, navigation targets, project links, responsive layout, and contact behavior.
- Preserve the current Projects layout, semantics, responsive improvements, and accessibility changes while replacing scroll-linked Framer Motion with a CSS-only stack.
- Keep Client Components only where browser APIs, state, or event handlers are required.
- Keep EmailJS out of the initial bundle by using `await import("@emailjs/browser")` inside submission handling.
- Do not change EmailJS credentials, public project data, deployment provider, or dependency versions unrelated to removing unused packages.
- Do not deploy, push, or commit. Review checkpoints replace commit steps because the approved spec explicitly withholds those actions unless separately requested.
- Preserve unrelated user-owned working-tree changes and inspect each scoped diff before moving to the next task.
- Performance targets under the same production localhost Lighthouse setup: mobile score at least 95, mobile LCP at most 2.5 seconds, mobile TBT below 200 ms, CLS at most 0.1, desktop score at least 98, and lower transferred bytes and main-thread work than baseline.

## Scope Check

This remains one cohesive performance program rather than independent subsystem work: every implementation task reduces the same initial client graph or rendering workload, and Task 6 measures the integrated `/` route against one baseline. Splitting the navigation, contact, Projects, and hero changes into separate plans would leave removed dependencies or client boundaries shared across incomplete plans and would prevent a meaningful before/after page measurement.

## Spec Coverage

| Approved requirement | Implemented by | Verified by |
| --- | --- | --- |
| Narrow Client Components | Tasks 1-5 | Architecture tests, client-boundary search, production build |
| Remove animation and notification runtimes | Tasks 1-4 | Manifest/source tests and no-match search |
| Optimize hero LCP and responsive images | Tasks 1 and 3 | Lighthouse image/LCP metrics and browser inspection |
| Reduce paint, scroll, and layout work | Tasks 1, 2, 3, and 5 | Source checks, browser behavior, main-thread comparison |
| Preserve navigation and mobile menu | Task 5 | Mobile and desktop interaction checks |
| Preserve EmailJS submission contract | Task 4 | Build, source contract test, configuration-error interaction check |
| Preserve accessibility and reduced motion | Tasks 1-5 | Keyboard, semantics, and media-emulation checks |
| Preserve user-owned Projects work | Task 3 | Scoped diff review and responsive browser checks |
| Meet measurable budgets | Task 6 | Same-environment Lighthouse before/after comparison |

## File Structure

- `lib/performanceArchitecture.test.mjs`: source-and-manifest regression checks that prevent removed runtime systems and broad client boundaries from returning.
- `app/layout.tsx`: server-rendered root shell, fonts, navigation provider, page chrome, and LCP-independent global structure.
- `app/globals.css`: native scrolling, CSS-only project stacking, lightweight interaction transitions, reduced-motion rules, and below-fold containment.
- `components/sections/Banner/Banner.tsx`: server-rendered hero with static role copy.
- `components/sections/Banner/AnimatedAvatar/AnimatedAvatar.tsx`: server-rendered optimized hero portrait.
- `components/sections/Banner/AnimatedAvatar/AnimatedAvatar.css`: static portrait border and shadow.
- `components/sections/Banner/ScrollDown/ScrollDown.tsx`: native anchor navigation without client JavaScript.
- `components/sections/Banner/SocialIconButton/SocialIconButton.tsx`: server-rendered social link presentation.
- `components/providers/SmoothScroll.tsx`: removed after native scrolling replaces Lenis and GSAP.
- `components/ui/CustomButton/CustomButton.tsx`: shared server-compatible link/button markup with bounded CSS interaction styling.
- `components/ui/Title/Title.tsx`: server-rendered static section heading.
- `components/ui/squiggly-underline.tsx`: lightweight active-navigation underline without Framer Motion.
- `components/sections/About/About.tsx`, `Experience/Experience.tsx`, `Education/Education.tsx`, `MySkills/MySkills.tsx`, `MySkills/BadgeTitle.tsx`, `MySkills/NeoSkillCircle.tsx`: server-rendered static sections.
- `components/sections/Projects/Projects.tsx`: server-rendered project list and stack configuration.
- `components/ui/ProjectCard/ProjectCard.tsx`: server-rendered project card and optimized project image.
- `lib/projectStack.ts`: deterministic CSS stack style configuration.
- `lib/projectStack.test.mjs`: unit coverage for the CSS stack configuration.
- `components/sections/ContactUs/ContactUs.tsx`: server-rendered contact section shell and lightweight decorative content.
- `components/sections/ContactUs/ContactForm.tsx`: focused Client Component for EmailJS submission and accessible status messages.
- `context/ScrollSnapContext.tsx`: active-section IntersectionObserver and navigation actions without frame-by-frame scroll progress.
- `components/ui/Navbar/Navbar.tsx`: navbar state derived from active section without a second scroll listener.
- `components/ui/SectionIndicator/SectionIndicator.tsx`: active section controls without redundant callback wrappers.
- `components/ui/Navbar/Navbar.css`, `components/ui/SectionIndicator/SectionIndicator.css`, `components/ui/Navbar/BurgerMenu/burgerMenu.css`, `components/sections/MySkills/skills.css`: bounded transitions without persistent paint hints or costly fixed-element blur.
- `package.json`, `package-lock.json`: removal of unused animation and notification packages while retaining existing scripts.
- `public/lottie/contactlottie.json`: removed after the Lottie contact illustration is replaced.

---

### Task 1: Remove the global animation shell and optimize the hero LCP path

**Files:**
- Create: `lib/performanceArchitecture.test.mjs`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `components/sections/Banner/Banner.tsx`
- Modify: `components/sections/Banner/AnimatedAvatar/AnimatedAvatar.tsx`
- Modify: `components/sections/Banner/AnimatedAvatar/AnimatedAvatar.css`
- Modify: `components/sections/Banner/ScrollDown/ScrollDown.tsx`
- Modify: `components/sections/Banner/SocialIconButton/SocialIconButton.tsx`
- Modify: `components/ui/CustomButton/CustomButton.tsx`
- Delete: `components/providers/SmoothScroll.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `SOCIAL_LINKS`, `EXTERNAL_URLS`, and existing `AnimatedAvatarProps`.
- Produces: a server-rendered hero; `AnimatedAvatar({ src, alt, priority? })`; native `#projects` navigation; server-rendered social links; no GSAP, ScrollTrigger, Lenis, or Split Text dependency.

- [ ] **Step 1: Write the failing global-runtime regression test**

Create `lib/performanceArchitecture.test.mjs` with these concrete checks:

```js
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const repositoryRoot = new URL("../", import.meta.url);

async function readSource(path) {
  return readFile(new URL(path, repositoryRoot), "utf8");
}

test("the global shell does not ship smooth-scroll or hero animation runtimes", async () => {
  const packageJson = JSON.parse(await readSource("package.json"));
  const removedPackages = ["gsap", "lenis", "split-text-js"];

  for (const packageName of removedPackages) {
    assert.equal(
      packageJson.dependencies?.[packageName],
      undefined,
      `${packageName} must not be an application dependency`,
    );
  }

  const shellSources = await Promise.all([
    readSource("app/layout.tsx"),
    readSource("components/sections/Banner/Banner.tsx"),
    readSource("components/sections/Banner/AnimatedAvatar/AnimatedAvatar.tsx"),
    readSource("components/sections/Banner/SocialIconButton/SocialIconButton.tsx"),
  ]);
  const combinedSource = shellSources.join("\n");

  assert.doesNotMatch(combinedSource, /SmoothScroll/);
  assert.doesNotMatch(combinedSource, /\bgsap\b|ScrollTrigger|split-text-js|\bLenis\b/);
  assert.doesNotMatch(combinedSource, /^["']use client["'];/m);
});
```

- [ ] **Step 2: Run the focused test and verify the current architecture fails it**

Run:

```powershell
node --test --test-name-pattern="global shell" lib/performanceArchitecture.test.mjs
```

Expected: FAIL because the current manifest and shell still contain the listed packages and imports.

- [ ] **Step 3: Replace the global client shell with the server-rendered structure**

In `app/layout.tsx`, remove `SmoothScroll`, keep `ToastContainer` until Task 4 replaces contact feedback, keep the navigation provider around the server-rendered children, and remove fixed background attachment:

```tsx
<body className={`${recursive.className} ${auto_wide.variable} antialiased bg-[#0E3576]`}>
  <ScrollSnapProvider>
    <main className="min-h-screen w-full bg-[url('/pattern.svg')] bg-cover bg-scroll">
      <Navbar />
      {children}
      <Footer />
    </main>
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      closeOnClick
      pauseOnHover
      theme="dark"
    />
  </ScrollSnapProvider>
</body>
```

Delete `components/providers/SmoothScroll.tsx` after confirming it has no remaining consumers with:

```powershell
rg -n "SmoothScroll" app components context lib
```

- [ ] **Step 4: Make the hero static and server-rendered**

In `Banner.tsx`, remove `"use client"`, React effect/state/ref imports, GSAP, Split Text, the rotating `ROLES` array, and all animation setup. Render one stable role:

```tsx
const HERO_ROLE = "Front-End Developer";

<div className="flex items-center gap-2 3xl:gap-4 xl:mt-9 3xl:mt-11">
  <p className="whitespace-nowrap text-xl font-bold text-white sm:text-3xl 3xl:text-5xl">
    I&apos;m a
  </p>
  <span className="text-xl font-bold text-[#65c1ff] sm:text-3xl 3xl:text-5xl">
    {HERO_ROLE}
  </span>
</div>
```

Keep all existing biography copy, social links, resume link, responsive spacing, and the avatar.

Remove `"use client"` and `memo` from `SocialIconButton.tsx`, and export the same semantic link directly so icon components never cross a server-to-client serialization boundary:

```tsx
export default function SocialIconButton({
  icon: Icon,
  href,
  variant,
  ariaLabel,
}: SocialIconButtonProps): React.ReactElement {
  const colors = variantStyles[variant];

  return (
    <li className="group/icon relative flex-[0_0_clamp(2.75rem,3vw,3rem)] list-none">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className="group/link relative flex aspect-square w-[clamp(2.75rem,3vw,3rem)] cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-(--social-accent) text-(--social-accent) no-underline transition-colors duration-300 hover:border-(--social-fill) hover:text-white focus-visible:border-(--social-fill) focus-visible:text-white focus-visible:outline-2 focus-visible:outline-[#65c1ff] focus-visible:outline-offset-4"
        style={{
          "--social-accent": colors.iconColor,
          "--social-fill": colors.fillBg,
          WebkitTapHighlightColor: "rgba(0, 0, 0, 0)",
        } as React.CSSProperties}
      >
        <span className="pointer-events-none absolute inset-0 top-full z-0 bg-(--social-fill) transition-[top] duration-300 group-hover/link:top-0 group-focus-visible/link:top-0" />
        <Icon aria-hidden="true" className="relative z-2 h-full max-h-[clamp(1.7rem,1vw,2.5rem)] w-full max-w-[clamp(1.7rem,1vw,2.5rem)] rounded-3xl" />
      </a>
    </li>
  );
}
```

- [ ] **Step 5: Optimize the portrait and remove its continuous filter animation**

In `AnimatedAvatar.tsx`, remove `"use client"`, `memo`, and `GlowFilterSVG`. Keep the component interface and use explicit eager/high-priority delivery only for the hero:

```tsx
export default function AnimatedAvatar({
  src,
  alt,
  priority = false,
}: AnimatedAvatarProps): React.ReactElement {
  return (
    <div className="animated-avatar-wrapper flex shrink-0 items-center justify-center">
      <div className="animated-avatar relative h-[clamp(13rem,62vw,17.5rem)] w-[clamp(13rem,62vw,17.5rem)] overflow-hidden rounded-full sm:h-80 sm:w-80 xl:h-96 xl:w-96 3xl:h-112.5 3xl:w-112.5">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 335px) 208px, (max-width: 639px) 62vw, (max-width: 1279px) 320px, (max-width: 1935px) 384px, 450px"
          className="object-cover"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          quality={75}
        />
      </div>
    </div>
  );
}
```

Replace `AnimatedAvatar.css` with a static border and compositor-friendly shadow:

```css
.animated-avatar {
  border: 6px solid rgba(101, 193, 255, 0.72);
  background: #0b2f52;
  box-shadow: 0 0 0 8px rgba(35, 150, 251, 0.12), 0 18px 50px rgba(2, 8, 23, 0.38);
}
```

- [ ] **Step 6: Replace click-only scroll and continuous button effects**

Change `ScrollDown.tsx` to a server-rendered native anchor:

```tsx
export default function ScrollDown(): React.ReactElement {
  return (
    <a
      href="#projects"
      aria-label="Scroll to Projects section"
      className="absolute bottom-1 left-1/2 hidden -translate-x-1/2 flex-col items-center justify-center opacity-80 transition-opacity hover:opacity-100 lg:flex"
    >
      <span className="relative h-15 w-7.5 rounded-2xl border-2 border-white" aria-hidden="true">
        <span className="absolute left-1/2 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white" />
      </span>
    </a>
  );
}
```

Remove `"use client"` from `CustomButton.tsx`; keep it server-compatible when imported by Server Components and client-bundled only when imported by a Client Component. Delete `liquidSizeClasses`, remove `--liquid-bg` and `--liquid-bg-transparent` from `VariantStyles` and every `VARIANTS` entry, and replace the liquid-effect markup with one static gradient layer:

```tsx
<span
  className="absolute inset-0 bg-(--liquid-bg-gradient) opacity-90 transition-opacity duration-200 group-hover:opacity-100"
  aria-hidden="true"
/>
```

Remove `liquidWave`, `.liquid-effect::before`, `.liquid-effect::after`, and their reduced-motion overrides from `globals.css`.

- [ ] **Step 7: Remove the unused global packages and update the lockfile**

Run:

```powershell
npm uninstall gsap lenis split-text-js
```

Inspect `package.json` to confirm the existing `test` script and all unrelated dependencies remain unchanged.

- [ ] **Step 8: Prove the slice and inspect its diff**

Run:

```powershell
node --test --test-name-pattern="global shell" lib/performanceArchitecture.test.mjs
npm test
npm run lint
git diff -- app/layout.tsx app/globals.css components/sections/Banner components/ui/CustomButton package.json package-lock.json lib/performanceArchitecture.test.mjs
```

Expected: tests and lint PASS; the diff contains only the global shell, hero, native-scroll, button, dependency, and regression-test changes. Do not commit.

---

### Task 2: Convert static content and presentation components to Server Components

**Files:**
- Modify: `lib/performanceArchitecture.test.mjs`
- Modify: `components/ui/Title/Title.tsx`
- Modify: `components/ui/squiggly-underline.tsx`
- Modify: `components/sections/About/About.tsx`
- Modify: `components/sections/Experience/Experience.tsx`
- Modify: `components/sections/Education/Education.tsx`
- Modify: `components/sections/MySkills/MySkills.tsx`
- Modify: `components/sections/MySkills/BadgeTitle.tsx`
- Modify: `components/sections/MySkills/NeoSkillCircle.tsx`
- Modify: `components/sections/MySkills/skills.css`
- Modify: `components/ui/Footer/Footer.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: existing `PERSONAL_INFO`, `EDUCATION_DATA`, `SKILL_CATEGORIES`, and section copy.
- Produces: static server-rendered section HTML with the existing visual hierarchy and no Framer Motion imports in these modules.

- [ ] **Step 1: Add the failing static-section boundary test**

Append to `performanceArchitecture.test.mjs`:

```js
test("static portfolio sections stay outside the client module graph", async () => {
  const staticFiles = [
    "components/ui/Title/Title.tsx",
    "components/ui/squiggly-underline.tsx",
    "components/ui/Footer/Footer.tsx",
    "components/sections/About/About.tsx",
    "components/sections/Experience/Experience.tsx",
    "components/sections/Education/Education.tsx",
    "components/sections/MySkills/MySkills.tsx",
    "components/sections/MySkills/BadgeTitle.tsx",
    "components/sections/MySkills/NeoSkillCircle.tsx",
  ];

  for (const path of staticFiles) {
    const source = await readSource(path);
    assert.doesNotMatch(source, /^["']use client["'];/, `${path} must render on the server`);
    assert.doesNotMatch(source, /from "framer-motion"/, `${path} must not import Framer Motion`);
  }
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```powershell
node --test --test-name-pattern="static portfolio" lib/performanceArchitecture.test.mjs
```

Expected: FAIL on the current `use client` directives and Framer Motion imports.

- [ ] **Step 3: Replace reveal wrappers with semantic static markup**

Apply these direct transformations without changing copy or layout classes:

```tsx
// Title.tsx
export default function Title({ children, id }: TitleProps): React.ReactElement {
  return (
    <div className="w-fit">
      <h2
        id={id}
        className="text-center text-[6vw] font-auto_wide font-medium uppercase text-white before:mb-2 before:block before:h-2 before:w-20.5 before:rounded-4xl before:bg-[#2282ff] before:content-[''] sm:text-left sm:text-3xl lg:text-4xl 3xl:text-5xl"
        style={{
          textShadow: "0 .2ch 10px oklch(10% .2 320), 0 -2px 0 oklch(98% .05 320)",
        }}
      >
        {children}
      </h2>
    </div>
  );
}
```

```tsx
// Education.tsx replacement wrapper and children
<div className="flex flex-wrap justify-center gap-6 text-white sm:gap-10 lg:gap-16 xl:gap-20">
  {EDUCATION_DATA.map((item) => <EducationCard key={item.id} item={item} />)}
</div>

// Experience.tsx replacement wrapper and children
<div className="flex flex-wrap justify-center gap-6 text-white sm:gap-10 lg:gap-16 xl:gap-20">
  {experienceData.map((item) => <ExperienceCard key={item.id} item={item} />)}
</div>

// MySkills.tsx replacement category wrapper and children
<div key={category.id} className="flex flex-col items-center">
  <BadgeTitle title={category.title} />
  <div className="flex flex-wrap justify-center gap-10 2xl:gap-12 3xl:gap-y-20">
    {category.skills.map((skill) => <NeoSkillCircle key={skill.name} skill={skill} />)}
  </div>
</div>
```

For `About.tsx`, replace the first motion wrapper's opening tag with `<div className="mx-auto h-fit w-full max-w-75 shrink-0 sm:max-w-87.5 lg:max-w-100">` and its closing tag with `</div>`. Replace the second motion wrapper's opening tag with `<div className="mb-6 w-full px-2 text-white sm:px-4 lg:mb-0 lg:px-0">` and its closing tag with `</div>`. Leave every nested heading, biography paragraph, and `infoItems.map` line byte-for-byte unchanged.

For `ExperienceCard`, replace the motion wrapper's opening tag with `<div className="w-full border-b border-white/30 pb-3 sm:pb-4 md:w-7/12 lg:w-[45%] xl:w-1/2">` and its closing tag with `</div>`. Leave every nested period, location, role, company, icon, and `item.details.map` line byte-for-byte unchanged.

```tsx
// NeoSkillCircle.tsx
<div className={`group relative flex flex-col items-center justify-center transition-transform duration-200 motion-safe:hover:scale-105 ${isSm ? "m-1 gap-2" : "gap-5"}`}>
  <div
    className={`relative flex items-center justify-center rounded-full bg-[#0f2c4197] transition-shadow duration-300 ${
      isSm
        ? "h-8 w-8 shadow-[-2px_-2px_5px_rgba(255,255,255,0.05),2px_2px_5px_rgba(0,0,0,0.4)] sm:h-10 sm:w-10"
        : "h-15 w-15 shadow-[-5px_-5px_10px_rgba(255,255,255,0.05),5px_5px_15px_rgba(0,0,0,0.5)] 3xl:h-24 3xl:w-24"
    }`}
  >
    <div
      className={`flex h-[84%] w-[84%] items-center justify-center rounded-full bg-transparent ${
        isSm
          ? "shadow-[inset_-2px_-2px_5px_rgba(255,255,255,0.05),inset_2px_2px_5px_rgba(0,0,0,0.4)]"
          : "shadow-[inset_-5px_-5px_10px_rgba(255,255,255,0.05),inset_5px_5px_15px_rgba(0,0,0,0.5)]"
      }`}
    >
      <div className={isSm ? "text-sm sm:text-lg" : "text-xl sm:text-2xl 2xl:text-3xl 3xl:text-5xl"}>
        {skill.icon}
      </div>
    </div>
  </div>
  {!isSm && (
    <span className="absolute -bottom-6 whitespace-nowrap text-[12px] font-semibold text-gray-300 2xl:-bottom-7 3xl:text-lg">
      {skill.name}
    </span>
  )}
</div>
```

For the two content comments in the snippets above, preserve the literal JSX already present between the replaced wrapper tags; do not rewrite text, element names, list keys, icon accessibility attributes, or data mapping. The code change is limited to replacing the wrapper element and deleting its animation props.

Remove animation-only variant constants and Framer Motion imports. Remove `"use client"` from every static file listed by the test. Keep `AboutImage` lazy loading and explicit dimensions unchanged.

- [ ] **Step 4: Replace the animated navigation underline with static markup**

In `squiggly-underline.tsx`, remove Framer Motion and `useReducedMotion`; keep the SVG and render a plain `span`:

```tsx
export function SquigglyUnderline({ className = "" }: SquigglyUnderlineProps): React.ReactElement {
  return (
    <span
      className={`pointer-events-none absolute left-1/2 top-full mt-0.5 h-2 w-[calc(100%+0.5rem)] -translate-x-1/2 text-[#2da7ff] ${className}`}
      aria-hidden="true"
    >
      <svg
        className="block h-full w-full overflow-visible"
        viewBox="0 0 37 8"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          className="squiggly-underline-path"
          d="M1 5.39971C7.48565 -1.08593 6.44837 -0.12827 8.33643 6.47992C8.34809 6.52075 11.6019 2.72875 12.3422 2.33912C13.8991 1.5197 16.6594 2.96924 18.3734 2.96924C21.665 2.96924 23.1972 1.69759 26.745 2.78921C29.7551 3.71539 32.6954 3.7794 35.8368 3.7794"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
```

Remove the unused `layoutId` prop from the interface and call sites.

- [ ] **Step 5: Remove unnecessary presentation motion and containment hazards**

In `skills.css`, keep the sparkle appearance but remove `badgeSpin` and the hover animation rule. In `globals.css`, remove unused `sectionFadeIn`, `.scroll-section.revealed`, and Framer-specific reduced-motion selectors. Add a reusable below-fold class:

```css
.deferred-section {
  content-visibility: auto;
  contain-intrinsic-size: auto 900px;
}

@media print {
  .deferred-section {
    content-visibility: visible;
  }
}
```

Add `deferred-section` to About, MySkills, Experience, Education, and later ContactUs. Do not add it to Banner or Projects.

- [ ] **Step 6: Prove the slice and inspect its diff**

Run:

```powershell
node --test --test-name-pattern="static portfolio" lib/performanceArchitecture.test.mjs
npm test
npm run lint
git diff -- components/ui/Title components/ui/squiggly-underline.tsx components/ui/Footer components/sections/About components/sections/Experience components/sections/Education components/sections/MySkills app/globals.css lib/performanceArchitecture.test.mjs
```

Expected: focused and full tests plus lint PASS; content and CSS layout classes remain present. Do not commit.

---

### Task 3: Replace the Projects motion pipeline with a CSS-only sticky stack

**Files:**
- Modify: `lib/projectStack.ts`
- Modify: `lib/projectStack.test.mjs`
- Modify: `lib/performanceArchitecture.test.mjs`
- Modify: `components/sections/Projects/Projects.tsx`
- Modify: `components/ui/ProjectCard/ProjectCard.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `PROJECTS_DATA` and `Project`.
- Produces: `getProjectStackStyle(index: number): ProjectStackStyle`; `ProjectStackStyle { topOffset: number; zIndex: number }`; server-rendered `ProjectCard` with CSS variables for desktop sticky positioning.

- [ ] **Step 1: Rewrite the stack unit test for the CSS contract**

Replace `projectStack.test.mjs` with:

```js
import assert from "node:assert/strict";
import test from "node:test";

const projectStack = await import("./projectStack.ts").catch(() => ({}));

test("creates progressive CSS offsets for a three-card sticky stack", () => {
  const getProjectStackStyle = Reflect.get(projectStack, "getProjectStackStyle");
  assert.equal(typeof getProjectStackStyle, "function");

  const styles = [0, 1, 2].map((index) => getProjectStackStyle(index));
  assert.deepEqual(styles, [
    { topOffset: 0, zIndex: 1 },
    { topOffset: 20, zIndex: 2 },
    { topOffset: 40, zIndex: 3 },
  ]);
});
```

Append a Projects source check to `performanceArchitecture.test.mjs`:

```js
test("the Projects stack is server-rendered without scroll-linked JavaScript", async () => {
  const sources = await Promise.all([
    readSource("components/sections/Projects/Projects.tsx"),
    readSource("components/ui/ProjectCard/ProjectCard.tsx"),
  ]);
  const combinedSource = sources.join("\n");

  assert.doesNotMatch(combinedSource, /^["']use client["'];/m);
  assert.doesNotMatch(combinedSource, /framer-motion|useScroll|useTransform|MotionValue/);
});
```

- [ ] **Step 2: Run the focused tests and verify they fail for the intended reasons**

Run:

```powershell
node --test lib/projectStack.test.mjs
node --test --test-name-pattern="Projects stack" lib/performanceArchitecture.test.mjs
```

Expected: FAIL because `getProjectStackStyle` does not exist and Projects still imports Framer Motion.

- [ ] **Step 3: Implement the deterministic CSS stack configuration**

Replace `projectStack.ts` with:

```ts
export interface ProjectStackStyle {
  topOffset: number;
  zIndex: number;
}

export function getProjectStackStyle(index: number): ProjectStackStyle {
  const safeIndex = Math.max(index, 0);

  return {
    topOffset: safeIndex * 20,
    zIndex: safeIndex + 1,
  };
}
```

- [ ] **Step 4: Convert Projects and ProjectCard to Server Components**

Remove `"use client"`, refs, Framer Motion imports, `progress`, and motion values. In `Projects.tsx`, compute each card's style once during server rendering:

```tsx
{PROJECTS_DATA.map((project, index) => (
  <ProjectCard
    key={project.id}
    project={project}
    index={index}
    stackStyle={getProjectStackStyle(index)}
  />
))}
```

In `ProjectCard.tsx`, define the CSS variable style and keep the approved semantic article structure:

```tsx
type ProjectCardCssProperties = React.CSSProperties & {
  "--project-card-top-offset": string;
  "--project-card-z-index": number;
};

interface ProjectCardProps {
  project: Project;
  index: number;
  stackStyle: ProjectStackStyle;
}

const cssVariables: ProjectCardCssProperties = {
  "--project-card-top-offset": `${stackStyle.topOffset}px`,
  "--project-card-z-index": stackStyle.zIndex,
};

<div
  data-project-stage={index}
  className="project-card-stage relative flex w-full items-start justify-center"
  style={cssVariables}
>
  <article
    aria-labelledby={titleId}
    data-project-card={project.id}
    className="project-card-stack-surface relative isolate grid w-full origin-top grid-cols-1 overflow-hidden rounded-3xl border border-blue-300/20 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 shadow-[0_28px_80px_rgba(2,8,23,0.45)] lg:grid-cols-2"
  >
```

Replace only the opening `motion.article` tag with the plain `article` opening tag above, delete its animation props, and replace `</motion.article>` with `</article>`. The two literal children remain in place: the image column whose complete class begins `group relative mt-3 aspect-[16/10]` and the content column whose complete class begins `relative z-10 flex min-w-0 flex-col`. Do not change headings, descriptions, feature lists, `TechIconList` calls, link URLs, labels, focus styles, or responsive grid classes in this step.

Remove motion wrappers and image parallax. Set each project image to:

```tsx
<Image
  src={project.image}
  alt={`Screenshot of the ${project.title} project`}
  fill
  sizes="(max-width: 1023px) min(640px, calc(100vw - 4rem)), 552px"
  className="object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-[1.025] motion-reduce:transition-none"
  quality={75}
  loading="lazy"
/>
```

- [ ] **Step 5: Finish the CSS-only sticky behavior**

Use the approved responsive cutline in `globals.css`:

```css
@media (min-width: 1024px) and (min-height: 700px) {
  .project-card-list {
    gap: 0;
  }

  .project-card-stage {
    position: sticky;
    top: 0;
    z-index: var(--project-card-z-index);
    min-height: 100vh;
    pointer-events: none;
  }

  .project-card-stage:focus-within {
    z-index: 50;
  }

  .project-card-stack-surface {
    position: relative;
    top: calc(max(7vh, 4.5rem) + var(--project-card-top-offset));
    width: 100%;
    pointer-events: auto;
  }
}
```

Below 1024px or 700px viewport height, cards remain in normal flow with existing gaps and no transform overrides.

- [ ] **Step 6: Prove the slice and inspect its diff**

Run:

```powershell
node --test lib/projectStack.test.mjs
node --test --test-name-pattern="Projects stack" lib/performanceArchitecture.test.mjs
npm test
npm run lint
git diff -- components/sections/Projects components/ui/ProjectCard lib/projectStack.ts lib/projectStack.test.mjs lib/performanceArchitecture.test.mjs app/globals.css
```

Expected: tests and lint PASS; the current card semantics and links remain, with no Framer Motion imports. Do not commit.

---

### Task 4: Isolate contact submission and remove Lottie and the remaining animation runtime

**Files:**
- Create: `components/sections/ContactUs/ContactForm.tsx`
- Modify: `app/layout.tsx`
- Modify: `components/sections/ContactUs/ContactUs.tsx`
- Modify: `lib/performanceArchitecture.test.mjs`
- Modify: `package.json`
- Modify: `package-lock.json`
- Delete: `public/lottie/contactlottie.json`

**Interfaces:**
- Consumes: `getEmailJSConfig(): { serviceId: string; templateId: string; publicKey: string }`.
- Produces: `ContactForm` Client Component; submission status union `"idle" | "success" | "error"`; dynamically loaded EmailJS; no Framer Motion, Lottie, or React Toastify runtime.

- [ ] **Step 1: Extend the failing dependency and contact-island regression checks**

Update the first test's `removedPackages` to the final list:

```js
const removedPackages = [
  "framer-motion",
  "gsap",
  "lenis",
  "lottie-react",
  "react-toastify",
  "split-text-js",
];
```

Append:

```js
test("contact JavaScript is isolated to the submission form", async () => {
  const sectionSource = await readSource("components/sections/ContactUs/ContactUs.tsx");
  const formSource = await readSource("components/sections/ContactUs/ContactForm.tsx");

  assert.doesNotMatch(sectionSource, /^["']use client["'];/);
  assert.match(formSource, /^["']use client["'];/);
  assert.match(formSource, /await import\("@emailjs\/browser"\)/);
  assert.doesNotMatch(`${sectionSource}\n${formSource}`, /framer-motion|lottie-react|react-toastify/);
});
```

- [ ] **Step 2: Run the focused tests and verify they fail**

Run:

```powershell
node --test --test-name-pattern="global shell|contact JavaScript" lib/performanceArchitecture.test.mjs
```

Expected: FAIL because Framer Motion and Lottie remain and `ContactForm.tsx` does not exist.

- [ ] **Step 3: Create the focused ContactForm Client Component**

Create `ContactForm.tsx` with this state and submission contract:

```tsx
"use client";

import { FormEvent, useRef, useState } from "react";
import { RiSendPlaneFill } from "react-icons/ri";
import { getEmailJSConfig } from "@/lib/constants";

type SubmissionState = {
  kind: "idle" | "success" | "error";
  message: string;
};

const IDLE_STATE: SubmissionState = { kind: "idle", message: "" };

export default function ContactForm(): React.ReactElement {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submission, setSubmission] = useState<SubmissionState>(IDLE_STATE);

  const sendEmail = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const form = formRef.current;
    if (!form || isSubmitting) return;

    const emailConfig = getEmailJSConfig();
    if (!emailConfig.serviceId || !emailConfig.templateId || !emailConfig.publicKey) {
      setSubmission({ kind: "error", message: "Email configuration is unavailable. Please contact me directly by email." });
      return;
    }

    setIsSubmitting(true);
    setSubmission(IDLE_STATE);

    try {
      const { default: emailjs } = await import("@emailjs/browser");
      const result = await emailjs.sendForm(
        emailConfig.serviceId,
        emailConfig.templateId,
        form,
        emailConfig.publicKey,
      );

      if (result.text !== "OK") throw new Error("Email provider rejected the request");
      form.reset();
      setSubmission({ kind: "success", message: "Your message was sent successfully." });
    } catch (error) {
      console.error("Email submission failed", error);
      setSubmission({ kind: "error", message: "Your message could not be sent. Please try again or contact me directly by email." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={sendEmail} className="w-full space-y-5 sm:space-y-6 lg:space-y-8">
      <div>
        <label htmlFor="from_name" className="mb-1.5 mt-4 block px-1 text-base font-medium text-white sm:mb-2 sm:mt-6 sm:text-lg lg:mt-10 3xl:text-xl">
          Name
        </label>
        <input
          type="text"
          id="from_name"
          name="from_name"
          autoComplete="name"
          className="block w-full border-b border-white/90 bg-transparent px-1 py-2 text-sm text-white/80 outline-none focus:border-primary-500 focus:ring-primary-500 sm:py-2.5 sm:text-base 3xl:text-lg"
          placeholder="Name"
          required
        />
      </div>
      <div>
        <label htmlFor="from_email" className="mb-1.5 mt-4 block px-1 text-base font-medium text-white sm:mb-2 sm:mt-6 sm:text-lg lg:mt-10 3xl:text-xl">
          Your email
        </label>
        <input
          type="email"
          id="from_email"
          name="from_email"
          autoComplete="email"
          className="block w-full border-b border-white/90 bg-transparent px-1 py-2 text-sm text-white/80 outline-none focus:border-primary-500 focus:ring-primary-500 sm:py-2.5 sm:text-base 3xl:text-lg"
          placeholder="name@gmail.com"
          required
        />
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 mt-4 block px-1 text-base font-medium text-white sm:mb-2 sm:mt-6 sm:text-lg lg:mt-10 3xl:text-xl">
          Your message
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className="block w-full resize-none border-b border-white/90 bg-transparent px-1 py-2 text-sm text-white/80 outline-none focus:border-primary-500 focus:ring-primary-500 sm:py-2.5 sm:text-base 3xl:text-lg"
          placeholder="Leave a comment..."
          required
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RiSendPlaneFill aria-hidden="true" />
        {isSubmitting ? "Sending..." : "Send"}
      </button>
      {submission.kind !== "idle" && (
        <p
          role={submission.kind === "error" ? "alert" : "status"}
          aria-live="polite"
          className={submission.kind === "error" ? "text-red-200" : "text-emerald-200"}
        >
          {submission.message}
        </p>
      )}
    </form>
  );
}
```

- [ ] **Step 4: Make ContactUs a server-rendered shell**

Remove `"use client"`, hooks, dynamic Lottie import, Framer Motion, toast, and form logic from `ContactUs.tsx`. Import `ContactForm` and render the section with `deferred-section`. Replace the animation region with static decoration:

```tsx
<div className="flex w-full max-w-sm flex-1 items-center justify-center sm:max-w-md lg:max-w-xl" aria-hidden="true">
  <div className="grid aspect-square w-64 place-items-center rounded-full border border-blue-300/20 bg-blue-400/10 shadow-[0_24px_80px_rgba(2,8,23,0.35)] sm:w-80">
    <span className="text-7xl text-blue-200">@</span>
  </div>
</div>
<div className="w-full flex-1 md:w-3/4">
  <ContactForm />
</div>
```

In `app/layout.tsx`, delete the `ToastContainer` import, `react-toastify/dist/ReactToastify.css` import, and rendered `ToastContainer` now that submission feedback lives inside `ContactForm`.

- [ ] **Step 5: Remove obsolete packages and media**

Run:

```powershell
npm uninstall framer-motion lottie-react react-toastify
```

Delete `public/lottie/contactlottie.json` with `apply_patch` after confirming no references remain:

```powershell
rg -n "contactlottie|lottie-react|framer-motion" app components context lib package.json
```

Expected search result before deletion: no source references. After the dependency update, `package.json` contains none of the six removed packages.

- [ ] **Step 6: Prove the slice and inspect its diff**

Run:

```powershell
node --test --test-name-pattern="global shell|contact JavaScript" lib/performanceArchitecture.test.mjs
npm test
npm run lint
npm run build
git diff -- app/layout.tsx components/sections/ContactUs public/lottie package.json package-lock.json lib/performanceArchitecture.test.mjs
```

Expected: all checks PASS; build confirms the server/client composition and dynamic EmailJS import are valid. Do not commit.

---

### Task 5: Eliminate redundant navigation updates and expensive fixed-element painting

**Files:**
- Modify: `lib/performanceArchitecture.test.mjs`
- Modify: `context/ScrollSnapContext.tsx`
- Modify: `components/ui/Navbar/Navbar.tsx`
- Modify: `components/ui/SectionIndicator/SectionIndicator.tsx`
- Modify: `components/ui/Navbar/Navbar.css`
- Modify: `components/ui/SectionIndicator/SectionIndicator.css`
- Modify: `components/ui/Navbar/BurgerMenu/burgerMenu.css`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `NAV_SECTIONS` and browser `IntersectionObserver`.
- Produces: `ScrollSnapContextValue { activeSection; sections; scrollToSection(index) }`; navbar appearance derived from `activeSection`; no frame-by-frame global scroll state.

- [ ] **Step 1: Add the failing navigation-runtime regression test**

Append:

```js
test("section navigation does not publish frame-by-frame scroll progress", async () => {
  const contextSource = await readSource("context/ScrollSnapContext.tsx");
  const navbarSource = await readSource("components/ui/Navbar/Navbar.tsx");

  assert.doesNotMatch(contextSource, /scrollProgress|requestAnimationFrame|addEventListener\("scroll"/);
  assert.doesNotMatch(navbarSource, /addEventListener\("scroll"|window\.scrollY|SCROLL_THRESHOLD/);
  assert.match(contextSource, /IntersectionObserver/);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```powershell
node --test --test-name-pattern="section navigation" lib/performanceArchitecture.test.mjs
```

Expected: FAIL because the context publishes scroll progress and the navbar installs its own scroll listener.

- [ ] **Step 3: Narrow the navigation context**

Change the public context interface to:

```ts
interface ScrollSnapContextValue {
  activeSection: number;
  sections: readonly SectionConfig[];
  scrollToSection: (index: number) => void;
}
```

Delete `scrollProgress`, `setScrollProgress`, the requestAnimationFrame scroll effect, and public `setActiveSection`. Keep the existing `scrollToSection` callback and IntersectionObserver. Memoize only:

```ts
const value = useMemo(
  () => ({ activeSection, sections: NAV_SECTIONS, scrollToSection }),
  [activeSection, scrollToSection],
);
```

- [ ] **Step 4: Derive navbar presentation from active section**

In `Navbar.tsx`, remove `useState`, `useEffect`, `useCallback`, `SCROLL_THRESHOLD`, and the scroll handler. Keep memoization and use:

```tsx
const { activeSection, scrollToSection } = useScrollSnap();
const scrolled = activeSection > 0;
```

Keep the existing navigation labels, controls, active styling, and mobile menu.

In `SectionIndicator.tsx`, remove `useCallback` and call `scrollToSection(index)` directly from `onChange`.

- [ ] **Step 5: Reduce fixed-element repaint cost**

In `Navbar.css`, remove `backdrop-filter`, `will-change`, and the multi-layer inset shadow. Use a stable translucent background and one shadow:

```css
.navbar-container {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(11, 47, 82, 0.88);
  box-shadow: 0 8px 24px rgba(2, 8, 23, 0.24);
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.navbar-scrolled {
  background: rgba(8, 37, 70, 0.96);
  box-shadow: 0 10px 28px rgba(2, 8, 23, 0.34);
}
```

In `SectionIndicator.css` and `burgerMenu.css`, remove fixed-element backdrop filters and permanent `will-change`; replace `transition: all` with explicit `transform`, `opacity`, `background-color`, or `border-color` transitions matching each selector's changed properties.

- [ ] **Step 6: Prove the slice and inspect its diff**

Run:

```powershell
node --test --test-name-pattern="section navigation" lib/performanceArchitecture.test.mjs
npm test
npm run lint
npm run build
rg -n "backdrop-filter|will-change|transition: all" components app
git diff -- context/ScrollSnapContext.tsx components/ui/Navbar components/ui/SectionIndicator app/globals.css lib/performanceArchitecture.test.mjs
```

Expected: tests, lint, and build PASS. The final search must contain no fixed-navigation backdrop filters, permanent `will-change`, or `transition: all`; any unrelated remaining occurrence must be reported rather than silently changed. Do not commit.

---

### Task 6: Verify integrated behavior and quantify the improvement

**Files:**
- Inspect: every file changed by Tasks 1-5
- Generate outside repository: `%TEMP%\codex-portfolio-perf-audit\optimized-mobile.json`
- Generate outside repository: `%TEMP%\codex-portfolio-perf-audit\optimized-desktop.json`

**Interfaces:**
- Consumes: optimized production build and the baseline reports in `%TEMP%\codex-portfolio-perf-audit`.
- Produces: fresh test/build/browser evidence and an exact before/after metric table.

- [ ] **Step 1: Run the complete static verification suite**

Run:

```powershell
npm test
npm run lint
npm run build
```

Expected: every command exits 0. Record test counts and the Next.js route output.

- [ ] **Step 2: Prove dependency and client-boundary reduction**

Run:

```powershell
rg -n "framer-motion|from ['\"]gsap|from ['\"]lenis|lottie-react|react-toastify|split-text-js" app components context lib package.json
rg -l "^[\"']use client[\"'];?" app components context lib
```

Expected: the removed runtime search has no matches. The remaining client boundaries are limited to `app/error.tsx`, `context/ScrollSnapContext.tsx`, `components/ui/Navbar/Navbar.tsx`, `components/ui/Navbar/BurgerMenu/BurgerMenu.tsx`, `components/ui/SectionIndicator/SectionIndicator.tsx`, and `components/sections/ContactUs/ContactForm.tsx`, plus any component proven to require a client-only event handler.

- [ ] **Step 3: Start the optimized production server**

Terminate the old localhost session if it is still running, then run:

```powershell
npm run start -- -p 3100
```

Wait for `Ready`, then confirm the page returns 200:

```powershell
(Invoke-WebRequest -Uri "http://localhost:3100" -UseBasicParsing).StatusCode
```

- [ ] **Step 4: Verify initial HTML contains the complete portfolio**

Run:

```powershell
$html = (Invoke-WebRequest -Uri "http://localhost:3100" -UseBasicParsing).Content
@("Ishak Qureshee Akib", "Projects", "SkillSet", "Experience", "Education", "Contact Me") |
  ForEach-Object { if ($html -notmatch [regex]::Escape($_)) { throw "Missing initial HTML content: $_" } }
```

Expected: no exception. This proves static content is present before hydration.

- [ ] **Step 5: Run mobile and desktop browser behavior checks**

At a 390x844 viewport:

1. Load `/` with no console errors.
2. Open and close the burger menu; confirm background scrolling locks only while open.
3. Select Projects and Contact; confirm both sections scroll into view and the active indicator changes.
4. Confirm every project card is in normal flow, readable, and its live/repository links retain correct `href`, `target`, and `rel` values.
5. Submit with missing EmailJS configuration in an environment without those variables; confirm an inline alert appears and the button is enabled afterward.

At a 1440x900 viewport:

1. Confirm project cards use the CSS sticky stack with progressive 20px offsets.
2. Keyboard-tab through navbar, project links, and contact controls; confirm visible focus and no unreachable sticky-card controls.
3. Emulate `prefers-reduced-motion: reduce`; confirm there is no continuous or scroll-linked movement.

- [ ] **Step 6: Run fresh optimized Lighthouse audits**

Use the same Chrome installation, port, Lighthouse version, and presets as the baseline:

```powershell
$reportDir = Join-Path $env:TEMP "codex-portfolio-perf-audit"
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npx --yes lighthouse http://localhost:3100 --only-categories=performance --output=json --quiet --chrome-path="$chromePath" --output-path="$reportDir\optimized-mobile.json"
npx --yes lighthouse http://localhost:3100 --only-categories=performance --output=json --quiet --preset=desktop --chrome-path="$chromePath" --output-path="$reportDir\optimized-desktop.json"
```

Expected: both commands exit 0 and write reports outside the repository.

- [ ] **Step 7: Print and compare exact before/after metrics**

Run:

```powershell
$reportDir = Join-Path $env:TEMP "codex-portfolio-perf-audit"
foreach ($device in @("mobile", "desktop")) {
  foreach ($phase in @("baseline", "optimized")) {
    $report = Get-Content -Raw -LiteralPath "$reportDir\$phase-$device.json" | ConvertFrom-Json -Depth 100
    [pscustomobject]@{
      Device = $device
      Phase = $phase
      Score = [math]::Round($report.categories.performance.score * 100)
      LCPms = [math]::Round($report.audits."largest-contentful-paint".numericValue)
      TBTms = [math]::Round($report.audits."total-blocking-time".numericValue)
      CLS = $report.audits."cumulative-layout-shift".numericValue
      MainThreadMs = [math]::Round($report.audits."mainthread-work-breakdown".numericValue)
      TransferKB = [math]::Round($report.audits."total-byte-weight".numericValue / 1KB, 1)
    }
  }
} | Format-Table -AutoSize
```

Compare against the recorded baseline: mobile score 87, LCP 3950 ms, TBT 102 ms, CLS 0, main-thread work 5983 ms, transfer 560 KiB; desktop score 99, LCP 965 ms, TBT 0 ms, CLS 0, main-thread work 1249 ms, transfer 560 KiB.

If one score or LCP threshold misses while all code checks pass, run two additional audits for that device, retain all raw results, and compare the median rather than rerunning until a favorable result appears.

- [ ] **Step 8: Review the integrated diff and report the cutline**

Run:

```powershell
git status --short
git diff --check
git diff --stat
git diff -- app components context lib package.json package-lock.json public docs
```

Expected: no whitespace errors, no generated Lighthouse files in the repository, no secrets, and no unrelated edits. Report each acceptance criterion as confirmed, partial, unverified, or failed with its fresh command or browser evidence. Do not commit, push, or deploy.
