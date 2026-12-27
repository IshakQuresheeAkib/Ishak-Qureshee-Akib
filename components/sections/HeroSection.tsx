"use client";

import { useEffect, useRef, useState } from "react";
import { useContactModal } from "@/components/providers/ContactModalProvider";
import { useIntroPreloader } from "@/components/providers/IntroPreloaderProvider";
import PillButton from "@/components/ui/PillButton";
import SocialLinks from "@/components/ui/SocialLinks";
import { ShaderBackground } from "@/components/ui/waves-shader";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Pause, Play } from "lucide-react";
import { PERSONAL_INFO } from "@/lib/constants";
import { HERO_MARQUEE_MEDIA } from "@/lib/projects";
import { computeParallaxOffset } from "@/lib/motionConfig";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

export default function HeroSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subtitleTopRef = useRef<HTMLParagraphElement>(null);
  const subtitleBottomRef = useRef<HTMLParagraphElement>(null);
  const actionsWrapRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitMaskRef = useRef<HTMLDivElement>(null);
  const marqueeLayerRef = useRef<HTMLDivElement>(null);

  const [marqueePaused, setMarqueePaused] = useState(false);
  const { openModal } = useContactModal();
  const { isIntroRevealing, skipIntro } = useIntroPreloader();

  // Entrance choreography synchronized with the preloader logo Flip reveal
  useGSAP(
    () => {
      const heading = headingRef.current;
      const subTop = subtitleTopRef.current;
      const subBottom = subtitleBottomRef.current;
      const actionsWrap = actionsWrapRef.current;
      const socialEl = sectionRef.current?.querySelector<HTMLElement>(".hero-social-links") ?? null;
      const portraitMask = portraitMaskRef.current;
      if (!heading || !subTop || !subBottom || !portraitMask) {
        return;
      }

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const revealNodes = [heading, subTop, subBottom, actionsWrap, socialEl].filter(
        (node): node is HTMLElement => Boolean(node),
      );

      if (prefersReduced) {
        gsap.set(portraitMask, { "--reveal": "125%", opacity: 1 });
        gsap.set(revealNodes, { opacity: 1 });
        return;
      }

      if (!isIntroRevealing) {
        gsap.set(portraitMask, { "--reveal": "-40%", opacity: 0 });
        gsap.set(revealNodes, { opacity: 0 });
        return;
      }

      const baseDelay = skipIntro ? 0.08 : 0.22;

      // 1. Portrait diagonal mask sweep + fade
      const maskProxy = { reveal: -40 };
      gsap.set(portraitMask, { "--reveal": "-40%", opacity: 0 });
      gsap.to(maskProxy, {
        reveal: 125,
        duration: 2.1,
        ease: "power2.out",
        delay: baseDelay,
        onUpdate: () => {
          portraitMask.style.setProperty("--reveal", `${maskProxy.reveal}%`);
        },
      });
      gsap.to(portraitMask, {
        opacity: 1,
        duration: 1.05,
        ease: "power2.out",
        delay: baseDelay,
      });

      // 2. Hero H1 SplitText chars with smartWrap & autoSplit
      gsap.set(heading, { opacity: 1 });
      const splitHeading = SplitText.create(heading, {
        type: "chars",
        mask: "chars",
        smartWrap: true,
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.chars, {
            yPercent: 110,
            stagger: 0.016,
            duration: 0.85,
            ease: "power3.out",
            delay: baseDelay + 0.14,
          });
        },
      });

      // 3. Social links + CTA fade-up synced with headline (without altering mobile portrait positioning)
      if (socialEl) {
        gsap.fromTo(
          socialEl,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            delay: baseDelay + 0.28,
            clearProps: "transform",
          },
        );
      }

      if (actionsWrap) {
        gsap.fromTo(
          actionsWrap,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            delay: baseDelay + 0.34,
            clearProps: "transform",
          },
        );
      }

      // 3. Split-corner subtitles SplitText lines
      gsap.set([subTop, subBottom], { opacity: 1 });
      const splitSubs = SplitText.create([subTop, subBottom], {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 105,
            opacity: 0,
            stagger: 0.08,
            duration: 0.7,
            ease: "power3.out",
            delay: baseDelay + 0.42,
          });
        },
      });

      return () => {
        splitHeading.revert();
        splitSubs.revert();
      };
    },
    { scope: sectionRef, dependencies: [isIntroRevealing, skipIntro] },
  );

  // Scroll-scrubbed shrink exposing 2-column project marquee across mobile, tablet, and desktop
  useGSAP(
    () => {
      const section = sectionRef.current;
      const heroCard = heroCardRef.current;
      const marqueeLayer = marqueeLayerRef.current;
      if (!section || !heroCard || !marqueeLayer) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 320px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.set(heroCard, {
            scale: 1,
            transformOrigin: "center center",
            willChange: "transform",
          });
          gsap.set(marqueeLayer, {
            opacity: 0.3,
            scale: 1.04,
            willChange: "transform, opacity",
          });

          const scrubTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });

          scrubTl.to(
            heroCard,
            {
              scale: 0.5,
              ease: "power2.inOut",
              duration: 1,
            },
            0,
          );

          scrubTl.to(
            marqueeLayer,
            {
              opacity: 1,
              scale: 1,
              ease: "power2.out",
              duration: 0.35,
            },
            0.18,
          );

          ScrollTrigger.refresh();
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  // Desktop fine-pointer mouse parallax with 0.08 exponential lerp
  useEffect(() => {
    const portrait = portraitWrapRef.current;
    const textLayer = textLayerRef.current;
    if (!portrait || !textLayer) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReduced || !isFinePointer || window.innerWidth < 1024) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const onMouseMove = (event: MouseEvent): void => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = (): void => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      const px = computeParallaxOffset(currentX, 24);
      const py = computeParallaxOffset(currentY, 20);
      const tx = computeParallaxOffset(currentX, 10);
      const ty = computeParallaxOffset(currentY, 8);

      portrait.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      textLayer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId);
      portrait.style.transform = "";
      textLayer.style.transform = "";
    };
  }, []);

  const colOneItems = [...HERO_MARQUEE_MEDIA.columnOne, ...HERO_MARQUEE_MEDIA.columnOne];
  const colTwoItems = [...HERO_MARQUEE_MEDIA.columnTwo, ...HERO_MARQUEE_MEDIA.columnTwo];

  return (
    <section
      id="banner"
      ref={sectionRef}
      className="hero-scroll-track relative w-full bg-[#060807]"
      aria-label="Introduction"
    >
      {/* Behind-hero 2-column vertical marquee (scroll reveal) */}
      <div
        className={`hero-marquee-backdrop pointer-events-none absolute inset-0 hidden ${
          marqueePaused ? "marquee-paused" : ""
        }`}
      >
        <div
          ref={marqueeLayerRef}
          className="sticky top-0 h-[100dvh] w-full overflow-hidden px-[4vw] py-4 max-lg:px-[5vw]"
        >
          <div className="grid h-full grid-cols-2 gap-[2.5vw] max-md:gap-[3vw]">
            <div className="overflow-hidden">
              <div className="marquee-col-1 flex flex-col gap-[2.5vw] max-md:gap-[3vw]">
                {colOneItems.map((item, idx) => (
                  <div
                    key={`col1-${item.src}-${idx}`}
                    className="relative h-[54vw] w-full overflow-hidden rounded-lg border border-white/10 bg-[#101513] md:h-[42vw] lg:aspect-[16/10] lg:h-auto"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 767px) 46vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-hidden">
              <div className="marquee-col-2 flex flex-col gap-[2.5vw] max-md:gap-[3vw]">
                {colTwoItems.map((item, idx) => (
                  <div
                    key={`col2-${item.src}-${idx}`}
                    className="relative h-[54vw] w-full overflow-hidden rounded-lg border border-white/10 bg-[#101513] md:h-[42vw] lg:aspect-[16/10] lg:h-auto"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 767px) 46vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* WCAG 2.2.2 Pause/Play toggle for persistent marquee motion */}
          <button
            type="button"
            onClick={() => setMarqueePaused((prev) => !prev)}
            aria-label={marqueePaused ? "Resume background marquee" : "Pause background marquee"}
            className="pressable pointer-events-auto absolute right-[5vw] bottom-5 z-30 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-brand-primary/45 bg-[#060807]/85 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-brand-accent/70 hover:bg-brand-gradient hover:text-[#060807] lg:right-[2.5vw] lg:bottom-6"
          >
            {marqueePaused ? (
              <>
                <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Play reel</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Pause reel</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Foreground sticky Hero composition with live Waves WebGL shader background */}
      <div
        ref={heroCardRef}
        className="hero-mesh-bg hero-sticky-frame relative z-20 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-[4vw] pt-[max(5rem,12svh)] pb-0 shadow-[0_30px_90px_rgba(0,0,0,0.65)] md:pt-[max(6.5rem,12svh)] [@media(max-height:32rem)_and_(orientation:landscape)]:pt-20 xl:pt-28 max-xl:px-[5vw]"
      >
        <ShaderBackground className="pointer-events-none absolute inset-0 h-full w-full" />

        {/* Subtle bottom atmospheric vignette + mobile left-edge text legibility wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_50%_at_78%_96%,rgba(4,9,7,0.8)_0%,transparent_70%)] max-xl:bg-[linear-gradient(125deg,rgba(4,9,7,0.34)_0%,transparent_52%,rgba(4,9,7,0.8)_100%)]"
        />

        {/* Editorial text layer (z-20 on mobile/tablet over bottom-right portrait, z-10 behind center portrait on desktop) */}
        <div
          ref={textLayerRef}
          className="relative z-20 flex w-full flex-1 flex-col justify-start gap-[3svh] max-md:portrait:gap-[2svh] xl:gap-8 xl:z-10 xl:flex-row xl:items-stretch xl:justify-between xl:pb-14"
        >
          <div className="flex w-full flex-col items-start gap-[2svh] xl:w-[46%] xl:justify-center xl:gap-6">
            <h1
              ref={headingRef}
              className="text-[min(15vw,8.5svh)] max-md:portrait:text-[min(19vw,9.5svh)] leading-[1.04] font-medium tracking-[-0.03em] text-white max-lg:landscape:text-[min(8vw,9svh)] lg:text-[min(18vw,9.5svh)] lg:max-xl:landscape:text-[min(10vw,11svh)] xl:text-[clamp(3.8rem,7.2vw,7.8rem)]"
            >
              {PERSONAL_INFO.heroLines[0]}
              <br />
              {PERSONAL_INFO.heroLines[1]}
              <br />
              {PERSONAL_INFO.heroLines[2]}
            </h1>
            <SocialLinks hero />
            <div ref={actionsWrapRef}>
              <PillButton
                label="Get in Touch"
                variant="gradient"
                onClick={openModal}
                className="max-lg:min-h-11! max-lg:gap-2! max-lg:px-3! max-lg:py-2! max-lg:text-xs! max-md:portrait:min-h-[clamp(2.75rem,6svh,3.25rem)]! max-md:portrait:px-4! max-md:portrait:text-[clamp(0.875rem,4vw,1rem)]!"
              />
            </div>
          </div>

          <div className="flex w-fit flex-col items-start gap-2.5 lg:gap-[2svh] [@media(max-height:32rem)_and_(orientation:landscape)]:flex-row [@media(max-height:32rem)_and_(orientation:landscape)]:gap-[4vw] text-left text-[clamp(0.875rem,3.6vw,1.125rem)] max-md:portrait:text-[clamp(0.875rem,min(4.5vw,2.2svh),1.375rem)] leading-[1.28] font-normal text-white/95 lg:text-[clamp(1rem,min(4.8vw,2.7svh),2rem)] xl:relative xl:w-[15rem] xl:flex-col xl:items-end xl:justify-between xl:gap-6 xl:py-4 xl:text-right xl:text-[clamp(0.95rem,1.2vw,1.25rem)]">
            <p ref={subtitleTopRef} className="max-md:portrait:empty:hidden max-w-[12ch] max-xl:text-balance">
              {PERSONAL_INFO.heroSubtitles[0]}
            </p>
            <p ref={subtitleBottomRef} className="max-w-[12ch] max-xl:text-balance">
              {PERSONAL_INFO.heroSubtitles[1]}
            </p>
          </div>
        </div>

        {/* Keep the lower quarter below the frame so parallax never exposes the image edge. */}
        <div
          ref={portraitWrapRef}
          className="hero-portrait pointer-events-none absolute bottom-0 left-[69%] z-10 w-[min(84vw,48dvh)] max-md:portrait:w-[min(105vw,52dvh)] -translate-x-1/2 translate-y-1/4 max-lg:landscape:w-[64dvh] max-xl:landscape:left-[71%] lg:w-[min(107vw,60dvh)] lg:max-xl:landscape:w-[82dvh] xl:left-[55%] xl:z-20 xl:w-[min(56vw,86dvh)]"
        >
          <div ref={portraitMaskRef} className="hero-mask-reveal">
            <Image
              src="/images/ishak-hero-teal.png"
              alt="Portrait of Ishak Qureshee Akib"
              width={1062}
              height={1481}
              quality={90}
              priority
              sizes="(min-width: 1280px) min(56vw, 86dvh), (min-width: 1024px) and (orientation: landscape) 82dvh, (min-width: 1024px) min(107vw, 60dvh), (orientation: landscape) 64dvh, (max-width: 47.99rem) min(105vw, 52dvh), min(84vw, 48dvh)"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
