"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import AkibWordmark from "@/components/ui/AkibWordmark";
import LiquidMorphFloatingMenu from "@/components/ui/liquid-morph-floating-menu";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import {
  resolvePosterReady,
  useIntroPreloader,
} from "@/components/providers/IntroPreloaderProvider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(Flip, CustomEase);
}

export default function Header(): React.ReactElement {
  const headerRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const slicesWrapRef = useRef<HTMLDivElement>(null);
  const unifiedImgRef = useRef<HTMLImageElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);

  const lastScrollY = useRef(0);
  const isHiddenRef = useRef(false);
  const introPhaseRef = useRef<"staging" | "flipping" | "complete">("staging");

  const [isBlurred, setIsBlurred] = useState(false);

  const { scrollToTarget, reducedMotion } = useSmoothScroll();
  const { introPhase, skipIntro, isIntroComplete, markFlipping, markComplete } =
    useIntroPreloader();

  introPhaseRef.current = introPhase;

  // Modern upright preloader choreography:
  // 1) Crisp upright baseline rise (a, k, i, b) + soft-focus precision drop for the #00dada apex triangle
  // 2) Seamless 1:1 swap to unified full-res SVG
  // 3) Magnetic GSAP Flip glide into #header-logo slot with strong cubic-bezier deceleration
  useEffect(() => {
    const word = wordRef.current;
    const slicesWrap = slicesWrapRef.current;
    const unifiedImg = unifiedImgRef.current;
    const menuWrap = menuWrapRef.current;
    const rule = ruleRef.current;

    if (!word) return;

    const htmlSkip = document.documentElement.dataset.skipIntro === "true";
    const prefersReduced =
      reducedMotion ||
      htmlSkip ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasHash = Boolean(window.location.hash && window.location.hash.length > 1);

    if (skipIntro || prefersReduced || hasHash) {
      word.classList.remove("akib-word--stage");
      word.classList.add("akib-word--docked");
      if (unifiedImg) gsap.set(unifiedImg, { opacity: 1 });
      if (menuWrap) gsap.set(menuWrap, { opacity: 1, y: 0, scale: 1 });
      if (rule) gsap.set(rule, { scaleX: 1, opacity: 0.22 });
      resolvePosterReady();
      markComplete();
      return;
    }

    let cancelled = false;
    let masterTl: gsap.core.Timeline | null = null;
    let flipTween: gsap.core.Timeline | null = null;

    // Strong, intentional curves aligned with --ease-out-snappy and Emil Kowalski's easing tokens
    CustomEase.create("akibOut", "0.23, 1, 0.32, 1");
    CustomEase.create("akibGlide", "0.77, 0, 0.175, 1");

    const waitForAssets = async (): Promise<void> => {
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      const imgReady =
        !unifiedImg || (unifiedImg.complete && unifiedImg.naturalWidth > 0)
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              const done = (): void => resolve();
              unifiedImg.addEventListener("load", done, { once: true });
              unifiedImg.addEventListener("error", done, { once: true });
            });
      const timeout = new Promise<void>((resolve) => {
        window.setTimeout(resolve, 180);
      });
      await Promise.race([Promise.all([fontsReady, imgReady]), timeout]);
    };

    void waitForAssets().then(() => {
      if (cancelled) return;

      resolvePosterReady();

      const letterGlyphs = slicesWrap
        ? Array.from(slicesWrap.querySelectorAll<HTMLElement>('[data-akib-role="letter"]'))
        : [];
      const apexGlyph = slicesWrap
        ? slicesWrap.querySelector<HTMLElement>('[data-akib-role="apex"]')
        : null;

      masterTl = gsap.timeline();

      // 1a. Upright geometric letters (a, k, i, b) rise cleanly out of masked baselines.
      // Only clear willChange — never clear transform/opacity since the CSS class starts hidden.
      if (letterGlyphs.length > 0) {
        masterTl.fromTo(
          letterGlyphs,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.62,
            ease: "akibOut",
            stagger: 0.055,
            clearProps: "willChange",
          },
          0.04,
        );
      }

      // 1b. Signature #00dada apex triangle rises upward from its flat bottom baseline
      // so the sharp cyan tip emerges cleanly first without ever being clipped at the top edge.
      if (apexGlyph) {
        masterTl.fromTo(
          apexGlyph,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.56,
            ease: "akibOut",
            clearProps: "willChange",
          },
          0.26,
        );
      }

      // 2. Seamless 1:1 swap to unified full-res SVG once all 5 glyphs are settled at yPercent: 0
      masterTl.call(
        () => {
          if (cancelled) return;
          if (unifiedImg) unifiedImg.style.opacity = "1";
          if (slicesWrap) slicesWrap.style.opacity = "0";
        },
        [],
        0.9,
      );

      // 3. Magnetic GSAP Flip glide from centered stage into #header-logo .logo-slot
      masterTl.call(
        () => {
          if (cancelled) return;

          const state = Flip.getState(word);
          word.classList.remove("akib-word--stage");
          word.classList.add("akib-word--docked");
          markFlipping();

          flipTween = Flip.from(state, {
            duration: 0.88,
            ease: "akibGlide",
            scale: true,
            clearProps: "transform",
            onComplete: () => {
              if (cancelled) return;
              markComplete();
            },
          });

          // Sweep 1px cyan-to-white hairline under header (scaleX 0→1) as the logo docks
          if (rule) {
            gsap.fromTo(
              rule,
              { scaleX: 0, opacity: 0.8 },
              {
                scaleX: 1,
                opacity: 0.22,
                duration: 0.64,
                ease: "akibOut",
                delay: 0.28,
              },
            );
          }

          // Enter floating Menu pill cleanly with subtle scale (never from 0)
          if (menuWrap) {
            gsap.fromTo(
              menuWrap,
              { opacity: 0, y: 10, scale: 0.96 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.44,
                ease: "akibOut",
                delay: 0.36,
                clearProps: "transform,opacity",
              },
            );
          }
        },
        [],
        1.06,
      );
    });

    return () => {
      cancelled = true;
      masterTl?.kill();
      flipTween?.kill();
      if (word && introPhaseRef.current === "staging") {
        gsap.set(word, { clearProps: "transform" });
        word.classList.remove("akib-word--docked");
        word.classList.add("akib-word--stage");
      }
      if (unifiedImg && introPhaseRef.current === "staging") {
        unifiedImg.style.opacity = "";
      }
      if (slicesWrap && introPhaseRef.current === "staging") {
        slicesWrap.style.opacity = "";
      }
    };
  }, [markComplete, markFlipping, reducedMotion, skipIntro]);

  // Hide-on-scroll-down / show-on-scroll-up header behavior (active once intro completes)
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const handleScroll = (): void => {
      const currentY = window.scrollY;
      const threshold = window.innerHeight * 0.4;
      setIsBlurred(currentY > threshold);

      if (!isIntroComplete) {
        lastScrollY.current = currentY;
        return;
      }

      if (reducedMotion) {
        if (isHiddenRef.current) {
          gsap.set(header, { yPercent: 0 });
          isHiddenRef.current = false;
        }
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      const hasFocusInside = header.contains(document.activeElement);

      if (delta > 6 && currentY > 100 && !isHiddenRef.current && !hasFocusInside) {
        isHiddenRef.current = true;
        gsap.to(header, {
          yPercent: -100,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      } else if ((delta < -4 || currentY <= 40) && isHiddenRef.current) {
        isHiddenRef.current = false;
        gsap.to(header, {
          yPercent: 0,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isIntroComplete, reducedMotion]);

  const handleFocusCapture = (): void => {
    const header = headerRef.current;
    if (header && isHiddenRef.current) {
      isHiddenRef.current = false;
      gsap.to(header, { yPercent: 0, duration: 0.25, ease: "power3.out", overwrite: "auto" });
    }
  };

  const isStage = !skipIntro && introPhase === "staging";
  const showUnifiedOnly = skipIntro || isIntroComplete;

  return (
    <header
      id="header"
      ref={headerRef}
      onFocusCapture={handleFocusCapture}
      className={`fixed top-0 right-0 left-0 z-50 px-[4vw] py-[1.4vw] transition-[background-color,backdrop-filter,border-color] duration-500 ease-out max-lg:px-[5vw] max-lg:py-[2.6vw] max-md:py-2 ${
        isBlurred
          ? "border-b border-white/10 bg-[#060807]/65 backdrop-blur-lg"
          : "border-b border-transparent bg-transparent backdrop-blur-none"
      }`}
    >
      <div className="mx-auto flex w-full items-center justify-between gap-3 sm:gap-4">
        <a
          id="header-logo"
          href="#banner"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(0);
          }}
          className="akib-logo-link pressable inline-flex shrink-0 items-center"
          aria-label="Ishak Qureshee Akib — back to top"
        >
          <span className="logo-slot relative block aspect-[1862/845] w-24 md:w-28">
            <AkibWordmark
              wordRef={wordRef}
              slicesWrapRef={slicesWrapRef}
              unifiedImgRef={unifiedImgRef}
              isStage={isStage}
              showUnifiedOnly={showUnifiedOnly}
            />
          </span>
        </a>

        <div
          ref={menuWrapRef}
          className={isStage ? "akib-header-menu--staging" : undefined}
        >
          <LiquidMorphFloatingMenu />
        </div>
      </div>

      {/* 1px signature hairline rule under header — sweeps scaleX 0→1 as logo docks */}
      <div
        ref={ruleRef}
        aria-hidden="true"
        className={`akib-header-rule pointer-events-none absolute right-0 bottom-0 left-0 h-px origin-left bg-gradient-to-r from-[#00dada]/70 via-white/30 to-transparent ${
          isBlurred ? "invisible" : ""
        }`}
      />
    </header>
  );
}
