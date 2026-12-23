"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { CheckCircle2, ChevronDown } from "lucide-react";
import StringLine from "@/components/ui/StringLine";
import { EXPERIENCE_AND_EDUCATION } from "@/lib/constants";

export default function ExperienceSection(): React.ReactElement {
  const listRef = useRef<HTMLDivElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<string>("lexaeon");

  const activePreview =
    hoveredIdx !== null ? EXPERIENCE_AND_EDUCATION[hoveredIdx] : EXPERIENCE_AND_EDUCATION[0];

  const handleRowHover = (idx: number): void => {
    setHoveredIdx(idx);

    const listEl = listRef.current;
    const cardEl = previewCardRef.current;
    const rowEl = rowRefs.current[idx];
    if (!listEl || !cardEl || !rowEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const listRect = listEl.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();
    const cardHeight = cardEl.offsetHeight || 280;
    const rawY = rowRect.top - listRect.top + rowRect.height / 2 - cardHeight / 2;
    const clampedY = Math.max(0, Math.min(listEl.offsetHeight - cardHeight, rawY));

    gsap.to(cardEl, {
      y: clampedY,
      duration: 0.6,
      ease: "back.out(1.6)",
      overwrite: "auto",
    });

    gsap.fromTo(
      cardEl.querySelector(".preview-content"),
      { opacity: 0, scale: 0.92 },
      { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" },
    );
  };

  const handleContainerEnter = (): void => {
    const cardEl = previewCardRef.current;
    if (!cardEl) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    gsap.to(cardEl, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
  };

  const handleContainerLeave = (): void => {
    const cardEl = previewCardRef.current;
    setHoveredIdx(null);
    if (!cardEl) return;
    gsap.to(cardEl, { opacity: 0, duration: 0.25, ease: "power2.out", overwrite: "auto" });
  };

  const firstEducationIndex = EXPERIENCE_AND_EDUCATION.findIndex((i) => i.kind === "education");

  return (
    <section
      id="experience"
      className="relative w-full bg-[#070707] px-[4vw] py-20 sm:py-24 lg:py-32 max-lg:px-[5vw]"
      aria-labelledby="experience-heading"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-3xl">
          <h2
            id="experience-heading"
            className="text-[clamp(2.1rem,8.8vw,2.85rem)] leading-[1.12] font-medium tracking-[-0.03em] text-white md:text-[clamp(2.9rem,6.8vw,4.2rem)] lg:text-[clamp(3.3rem,4.8vw,5rem)]"
          >
            Experience &amp; Education
          </h2>
          <p className="mt-4 text-[clamp(0.95rem,3.9vw,1.12rem)] leading-relaxed text-white/75 md:text-[clamp(1.08rem,2.4vw,1.25rem)]">
            Remote agency engineering in New York paired with structured full-stack training and
            academic foundation in Sylhet.
          </p>
        </div>

        <div
          ref={listRef}
          onMouseEnter={handleContainerEnter}
          onMouseLeave={handleContainerLeave}
          className="relative mt-10 sm:mt-14 lg:mt-20"
        >
          {/* Floating Spring Preview Card (desktop fine-pointer enhancement) */}
          <div
            ref={previewCardRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 z-20 hidden w-[36%] rounded-2xl border border-white/15 bg-[#121212]/95 p-6 opacity-0 shadow-2xl backdrop-blur-md lg:block"
          >
            <div className="preview-content">
              <p className="text-[11px] font-medium tracking-[0.16em] text-[#F16B0D] uppercase">
                {activePreview.badge} · {activePreview.period}
              </p>
              <h3 className="mt-2 text-xl font-medium text-white">
                {activePreview.organization}
              </h3>
              <p className="text-xs text-white/60">
                {activePreview.title} — {activePreview.location}
              </p>
              <ul className="mt-4 space-y-2.5">
                {activePreview.highlights.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2 text-xs leading-relaxed text-white/80">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F16B0D]"
                      strokeWidth={1.75}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <StringLine />

          {EXPERIENCE_AND_EDUCATION.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const isEducationAnchor = idx === firstEducationIndex;

            return (
              <div
                key={item.id}
                id={isEducationAnchor ? "education" : undefined}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onMouseEnter={() => handleRowHover(idx)}
                className="relative scroll-mt-24"
              >
                <div className="py-6 sm:py-8 lg:w-[60%] lg:py-9">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? "" : item.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`exp-panel-${item.id}`}
                    className="group flex w-full cursor-pointer items-start justify-between gap-4 text-left"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[clamp(0.72rem,3.2vw,0.82rem)] font-medium tracking-[0.12em] uppercase sm:gap-x-3 sm:text-xs">
                        <span className="text-[#F16B0D]">{item.period}</span>
                        <span className="text-white/40">·</span>
                        <span className="text-white/65">{item.location}</span>
                      </div>

                      <h3 className="text-[clamp(1.25rem,5.4vw,1.65rem)] leading-[1.2] font-medium tracking-tight text-white transition-colors duration-200 group-hover:text-[#F16B0D] md:text-[clamp(1.55rem,3.4vw,1.95rem)] lg:text-3xl">
                        {item.organization}
                        <span className="mt-0.5 block text-[clamp(0.9rem,3.8vw,1.05rem)] font-normal text-white/70 sm:mt-0 sm:ml-2.5 sm:inline sm:text-lg lg:text-xl">
                          <span className="hidden sm:inline">— </span>
                          {item.title}
                        </span>
                      </h3>

                      <p className="max-w-2xl text-[clamp(0.88rem,3.7vw,1rem)] leading-relaxed text-white/75 sm:text-base">
                        {item.summary}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`pressable mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors sm:h-11 sm:w-11 ${
                        isExpanded
                          ? "border-[#F16B0D] bg-gradient-to-r from-[#F16B0D] to-[#E61416] text-white"
                          : "border-white/20 text-white/80 group-hover:border-[#F16B0D] group-hover:text-white"
                      }`}
                    >
                      <ChevronDown
                        strokeWidth={1.75}
                        className={`h-4 w-4 transition-transform duration-300 ${
                          isExpanded ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </span>
                  </button>

                  {/* Accessible keyboard & touch expandable highlights */}
                  <div
                    id={`exp-panel-${item.id}`}
                    className="faq-panel"
                    data-open={isExpanded ? "true" : "false"}
                  >
                    <div className="faq-panel-inner">
                      <ul className="mt-5 space-y-2.5 border-l border-[#F16B0D]/40 pl-4">
                        {item.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-white/80"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#F16B0D]"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <StringLine />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
