"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import SkillsSection from "@/components/sections/SkillsSection";
import { PERSONAL_INFO } from "@/lib/constants";

export default function AboutSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const bioRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const bio = bioRef.current;
      if (!section || !bio) return;

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      // Scrubbed word-opacity reveal across the About bio
      const wordSpans = bio.querySelectorAll<HTMLElement>(".bio-word");
      if (wordSpans.length > 0) {
        gsap.fromTo(
          wordSpans,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: {
              trigger: bio,
              start: "top 82%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );
      }
    },
    { scope: sectionRef },
  );

  const bioWords = PERSONAL_INFO.aboutBio.split(" ");

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full bg-[#060807] pt-24 sm:pt-32 lg:pt-36"
      aria-labelledby="about-heading"
    >
      <div className="mx-auto max-w-[1440px] px-[5vw] lg:px-[4vw]">
        <div className="mx-auto max-w-4xl text-center">
          <h2
            id="about-heading"
            className="text-[clamp(2.2rem,9vw,3rem)] leading-[1.12] font-medium tracking-[-0.03em] text-white md:text-[clamp(3rem,6.8vw,4.2rem)] lg:text-[clamp(3.4rem,5vw,5.2rem)]"
          >
            About Me
          </h2>
          <p className="mt-3 text-[clamp(1rem,4.2vw,1.2rem)] text-brand-accent md:mt-4 md:text-[clamp(1.15rem,2.4vw,1.35rem)]">
            {PERSONAL_INFO.aboutHeadline}
          </p>
        </div>

        <p
          ref={bioRef}
          className="mx-auto mt-10 max-w-5xl text-center text-[clamp(1.05rem,4.1vw,1.32rem)] leading-[1.58] font-normal text-white/90 md:text-[clamp(1.3rem,2.6vw,1.7rem)] lg:mt-14 lg:text-left lg:text-[clamp(1.55rem,2.05vw,2.2rem)] lg:leading-[1.45]"
        >
          {bioWords.map((word, index) => (
            <span key={`${word}-${index}`} className="bio-word inline-block">
              {word}
              {index < bioWords.length - 1 ? "\u00A0" : ""}
            </span>
          ))}
        </p>
      </div>
      <SkillsSection />
    </section>
  );
}
