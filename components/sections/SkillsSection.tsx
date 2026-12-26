"use client";

import { useRef, useState, type UIEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { SKILL_CAPABILITIES, type SkillEntry } from "@/lib/skills";
import { computeHorizontalTravel } from "@/lib/motionConfig";

function SkillIcons({ skills }: { skills: SkillEntry[] }): React.ReactElement {
  return (
    <ul className="relative z-10 mt-6 grid list-none grid-cols-4 gap-x-1 gap-y-4 sm:gap-x-2">
      {skills.map((skill) => (
        <li key={skill.name} className="flex min-w-0 flex-col items-center gap-2 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-[#0A1914] text-2xl text-white shadow-[-3px_-3px_8px_rgba(255,255,255,0.08),4px_4px_12px_rgba(0,0,0,0.45)] sm:size-16 sm:text-3xl">
            <span className="grid size-[84%] place-items-center rounded-full shadow-[inset_-3px_-3px_8px_rgba(255,255,255,0.06),inset_4px_4px_12px_rgba(0,0,0,0.5)]">
              {skill.icon}
            </span>
          </span>
          <span className="max-w-full text-xs leading-tight font-semibold text-white [overflow-wrap:anywhere]">
            {skill.name}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function SkillsSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const media = gsap.matchMedia();
      media.add("(min-height: 540px) and (prefers-reduced-motion: no-preference)", () => {
        let travel = 0;
        const updateTrack = ({ progress }: ScrollTrigger): void => {
          if (travel > 0) track.scrollLeft = progress * travel;
        };

        ScrollTrigger.create({
          trigger: track,
          pin: section,
          start: "center center",
          end: () => {
            travel = computeHorizontalTravel(track.scrollWidth, track.clientWidth);
            return `+=${travel}`;
          },
          onUpdate: updateTrack,
          onRefresh: updateTrack,
        });
      });

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  const handleScroll = ({ currentTarget: track }: UIEvent<HTMLDivElement>): void => {
    const travel = computeHorizontalTravel(track.scrollWidth, track.clientWidth);
    if (travel === 0) return;

    const progress = Math.min(1, Math.max(0, track.scrollLeft / travel));
    setActiveCard(Math.round(progress * (SKILL_CAPABILITIES.length - 1)));
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative mt-12 w-full sm:mt-16 lg:mt-20"
      aria-labelledby="skills-heading"
    >
      <div className="mx-auto max-w-[1440px] px-[4vw] max-lg:px-[5vw]">
        <h3
          id="skills-heading"
          className="text-[clamp(1.65rem,6vw,2.1rem)] leading-tight font-medium tracking-tight text-white lg:text-[clamp(2.1rem,3vw,3.2rem)]"
        >
          Skills &amp; Technical Capabilities
        </h3>
      </div>

      <div
        ref={trackRef}
        data-lenis-prevent-horizontal
        onScroll={handleScroll}
        className="mt-4 flex items-stretch gap-[5vw] overflow-x-auto px-[5vw] [scrollbar-width:none] md:gap-[3vw] lg:mt-6 lg:gap-[2vw] lg:pl-[8vw] lg:pr-[18vw]"
      >
        {SKILL_CAPABILITIES.map((card, idx) => {
          const isActive = idx === activeCard;
          return (
            <article
              key={card.id}
              tabIndex={0}
              onClick={() => setActiveCard(idx)}
              onPointerMove={(event) => {
                if (event.pointerType === "mouse") setActiveCard(idx);
              }}
              onFocus={() => setActiveCard(idx)}
              className="relative flex w-[78vw] min-w-[272px] max-w-[340px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#101513] p-4 transition-colors duration-300 focus-visible:-outline-offset-4 motion-reduce:transition-none sm:p-5 md:w-[56vw] md:min-w-[380px] md:max-w-[440px] md:p-7 lg:w-[29vw] lg:min-w-[350px] lg:max-w-[460px] lg:p-8"
            >
              <div
                data-active={isActive}
                aria-hidden="true"
                className="skill-card-radial-mask pointer-events-none absolute inset-0 bg-gradient-to-br from-[#10B981] via-[#059669] to-[#1B4A49] brightness-75"
              />

              <div className="relative z-10 flex flex-1 items-start justify-between gap-3 sm:gap-4">
                <h4 className="text-[clamp(1.35rem,6vw,1.7rem)] leading-tight font-medium tracking-tight text-white md:text-[clamp(1.65rem,4vw,2.1rem)] lg:text-2xl xl:text-[1.9vw]">
                  {card.title}
                </h4>

                <span
                  aria-hidden="true"
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-colors duration-300 motion-reduce:transition-none sm:h-11 sm:w-11 ${
                    isActive
                      ? "border-[#34D399] bg-[#10B981] text-[#060807]"
                      : "border-white/25 bg-white/5 text-white"
                  }`}
                >
                  <ArrowUpRight
                    strokeWidth={1.75}
                    className={`h-4 w-4 transition-transform duration-300 ease-out motion-reduce:transition-none sm:h-5 sm:w-5 ${
                      isActive ? "translate-x-[150%] -translate-y-[150%]" : "translate-x-0 translate-y-0"
                    }`}
                  />
                  <ArrowUpRight
                    strokeWidth={1.75}
                    className={`absolute h-4 w-4 transition-transform duration-300 ease-out motion-reduce:transition-none sm:h-5 sm:w-5 ${
                      isActive ? "translate-x-0 translate-y-0" : "-translate-x-[150%] translate-y-[150%]"
                    }`}
                  />
                </span>
              </div>

              <SkillIcons skills={card.skills} />
            </article>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 px-[5vw] text-xs font-medium tracking-[0.12em] text-white/60 uppercase lg:hidden">
        <span className="text-white">
          0{activeCard + 1} / 0{SKILL_CAPABILITIES.length}
        </span>
      </div>
    </section>
  );
}
