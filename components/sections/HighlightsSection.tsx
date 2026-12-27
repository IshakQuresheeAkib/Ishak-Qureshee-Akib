"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Gauge,
  Globe,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { ENGINEERING_HIGHLIGHTS, type EngineeringHighlight } from "@/lib/constants";
import { getCarouselOrder, shouldTriggerSwipe } from "@/lib/motionConfig";

const HIGHLIGHT_ICONS: Record<EngineeringHighlight["iconKey"], typeof Layers> = {
  layers: Layers,
  database: Database,
  shield: ShieldCheck,
  gauge: Gauge,
  globe: Globe,
};

export default function HighlightsSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const avatarStripRef = useRef<HTMLDivElement>(null);
  const quoteCardRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const dragStartX = useRef(0);
  const dragStartTime = useRef(0);
  const isDragging = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);

  const total = ENGINEERING_HIGHLIGHTS.length;
  const activeItem = ENGINEERING_HIGHLIGHTS[activeIndex];

  // Scroll-triggered entrance
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        ".highlight-fade",
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        },
      );
    },
    { scope: sectionRef },
  );

  // Single-engine GSAP Flip reordering when activeIndex changes
  useLayoutEffect(() => {
    if (!flipStateRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      Flip.from(flipStateRef.current, {
        duration: 0.55,
        ease: "power3.out",
        scale: true,
        absolute: false,
      });
    }
    flipStateRef.current = null;
  }, [activeIndex]);

  // Quote crossfade micro-entrance
  useLayoutEffect(() => {
    const card = quoteCardRef.current;
    if (!card) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.fromTo(
      card,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", overwrite: "auto" },
    );
  }, [activeIndex]);

  const selectIndex = (nextIdx: number): void => {
    const normalized = ((nextIdx % total) + total) % total;
    if (normalized === activeIndex) return;

    if (avatarStripRef.current) {
      const items = avatarStripRef.current.querySelectorAll(".flip-badge");
      flipStateRef.current = Flip.getState(items);
    }
    setActiveIndex(normalized);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (isDragging.current) return;
    isDragging.current = true;
    dragStartX.current = event.clientX;
    dragStartTime.current = performance.now();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (!isDragging.current) return;
    const delta = event.clientX - dragStartX.current;
    // Soft damping so drag feels physical
    setDragOffset(delta * 0.45);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>): void => {
    if (!isDragging.current) return;
    isDragging.current = false;

    const rawDelta = event.clientX - dragStartX.current;
    const elapsed = performance.now() - dragStartTime.current;
    setDragOffset(0);

    if (shouldTriggerSwipe(rawDelta, elapsed)) {
      if (rawDelta < 0) {
        selectIndex(activeIndex + 1);
      } else {
        selectIndex(activeIndex - 1);
      }
    }
  };

  return (
    <section
      id="highlights"
      ref={sectionRef}
      className="relative w-full bg-[#060807] px-[4vw] py-20 sm:py-24 lg:py-[7vw] max-lg:px-[5vw]"
      aria-labelledby="highlights-heading"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="highlight-fade mx-auto w-full text-center lg:w-[70%]">
          <h2
            id="highlights-heading"
            className="text-[clamp(2.1rem,8.8vw,2.85rem)] leading-[1.15] font-medium tracking-[-0.03em] text-white md:text-[clamp(2.9rem,6.8vw,4.2rem)] lg:text-[clamp(3.2rem,4.6vw,4.8rem)]"
          >
            Engineering Craft &amp; Impact Highlights
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.95rem,3.9vw,1.1rem)] leading-relaxed text-white/70 sm:text-lg">
            Key architectural decisions and production deliveries across Lexaeon, MINAN, Salt &amp;
            Ember, and Concord.
          </p>
        </div>

        {/* Glassmorphic FLIP carousel matching Elena Voss #testimonials */}
        <div className="highlight-fade relative mx-auto mt-14 max-w-4xl sm:mt-16 lg:w-3/5 lg:max-w-none">
          {/* Top overlapping FLIP emblem strip */}
          <div
            ref={avatarStripRef}
            role="tablist"
            aria-label="Engineering highlights selector"
            className="relative z-20 -mb-[5.5vw] flex items-center justify-center gap-[3.5vw] sm:-mb-7 sm:gap-5"
          >
            {ENGINEERING_HIGHLIGHTS.map((item, idx) => {
              const Icon = HIGHLIGHT_ICONS[item.iconKey];
              const isActive = idx === activeIndex;
              const order = getCarouselOrder(idx, activeIndex, total);

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={item.label}
                  onClick={() => selectIndex(idx)}
                  style={{ order, zIndex: isActive ? 10 : 5 - Math.abs(order) }}
                  className={`flip-badge pressable flex h-[11vw] w-[11vw] min-h-[42px] min-w-[42px] max-h-[56px] max-w-[56px] cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 ${
                    isActive
                      ? "scale-[1.24] border-brand-accent/60 bg-brand-gradient-br text-[#060807] shadow-[0_8px_28px_rgba(13,198,197,0.38)] sm:scale-[1.32]"
                      : "scale-100 border-white/20 bg-[#101513] text-white/70 hover:border-brand-primary/60 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {/* Swipeable Glass Card */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            style={{
              transform: dragOffset !== 0 ? `translate3d(${dragOffset}px, 0, 0)` : undefined,
              transition: dragOffset === 0 ? "transform 280ms cubic-bezier(0.23, 1, 0.32, 1)" : "none",
            }}
            className="relative flex min-h-[340px] cursor-grab touch-pan-y flex-col justify-center rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-5 pt-14 pb-8 text-center backdrop-blur-md active:cursor-grabbing sm:min-h-[360px] sm:rounded-[2.25rem] sm:px-10 sm:pt-20 sm:pb-12 lg:rounded-[2rem] lg:px-14"
          >
            <div ref={quoteCardRef} className="mx-auto w-full lg:w-[86%]">
              <span className="inline-block rounded-full border border-brand-accent/45 bg-brand-gradient px-3.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-[#060807] uppercase sm:text-xs">
                {activeItem.metricBadge}
              </span>

              <h3 className="mt-4 text-[clamp(1.3rem,5.8vw,1.75rem)] leading-tight font-medium tracking-tight text-white sm:text-3xl">
                {activeItem.label}
              </h3>

              <p className="mt-4 text-[clamp(0.9rem,3.6vw,1.05rem)] leading-[1.6] text-white/85 sm:mt-5 sm:text-lg">
                {activeItem.quote}
              </p>

              <div className="mt-6 space-y-1 sm:mt-7">
                <p className="text-sm font-medium text-brand-accent sm:text-base">
                  {activeItem.projectAttribution}
                </p>
                <p className="text-xs text-white/60 sm:text-sm">{activeItem.roleContext}</p>
              </div>
            </div>
          </div>

          {/* Prev / Next Gradient Fill Buttons */}
          <div className="mt-7 flex items-center justify-center gap-4 sm:mt-8">
            <button
              type="button"
              onClick={() => selectIndex(activeIndex - 1)}
              aria-label="Previous engineering highlight"
              className="pressable group relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/[0.04] text-white sm:h-12 sm:w-12"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 scale-0 rounded-full bg-brand-gradient transition-transform duration-300 ease-in-out group-hover:scale-100"
              />
              <ChevronLeft className="relative z-10 h-5 w-5 transition-colors duration-300 group-hover:text-[#060807]" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <span className="text-xs font-medium tracking-[0.14em] text-white/60">
              0{activeIndex + 1} / 0{total}
            </span>

            <button
              type="button"
              onClick={() => selectIndex(activeIndex + 1)}
              aria-label="Next engineering highlight"
              className="pressable group relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/[0.04] text-white sm:h-12 sm:w-12"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 scale-0 rounded-full bg-brand-gradient transition-transform duration-300 ease-in-out group-hover:scale-100"
              />
              <ChevronRight className="relative z-10 h-5 w-5 transition-colors duration-300 group-hover:text-[#060807]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
