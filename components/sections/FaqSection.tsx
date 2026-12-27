"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FAQ_DATA } from "@/lib/constants";

export default function FaqSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string>(FAQ_DATA[0]?.id ?? "");

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        ".faq-row",
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative w-full bg-[#060807] px-[10vw] py-16 sm:py-20 lg:py-[6vw] max-lg:px-[5vw]"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-5xl">
        <h2
          id="faq-heading"
          className="text-center text-[clamp(2.1rem,8.8vw,2.85rem)] leading-[1.12] font-medium tracking-[-0.03em] text-white md:text-[clamp(2.9rem,6.8vw,4.2rem)] lg:text-[clamp(3.3rem,4.8vw,5rem)]"
        >
          Frequently Asked Questions
        </h2>

        <div className="mt-10 border-t border-white/10 sm:mt-14">
          {FAQ_DATA.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="faq-row border-b border-white/10 py-5 sm:py-7 lg:py-8">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? "" : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 text-left sm:gap-6"
                >
                  <span className="text-[clamp(1rem,4.2vw,1.22rem)] leading-[1.35] font-medium text-white transition-colors duration-200 group-hover:text-white/90 md:text-[clamp(1.2rem,2.6vw,1.45rem)] lg:text-[clamp(1.25rem,1.5vw,1.55rem)]">
                    {item.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className="pressable relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 text-white sm:h-11 sm:w-11 lg:h-13 lg:w-13"
                  >
                    <span
                      className={`pointer-events-none absolute inset-0 rounded-full bg-brand-gradient transition-transform duration-300 ease-in-out ${
                        isOpen ? "scale-100" : "scale-0 group-hover:scale-100"
                      }`}
                    />
                    {/* Horizontal bar */}
                    <span
                      className={`relative z-10 h-[1.5px] w-3.5 transition-colors duration-300 sm:w-4 ${
                        isOpen ? "bg-[#060807]" : "bg-white group-hover:bg-[#060807]"
                      }`}
                    />
                    {/* Vertical bar rotating flat when open */}
                    <span
                      className={`absolute z-10 h-[1.5px] w-3.5 transition-[transform,background-color] duration-300 ease-out sm:w-4 ${
                        isOpen ? "rotate-0 bg-[#060807]" : "rotate-90 bg-white group-hover:bg-[#060807]"
                      }`}
                    />
                  </span>
                </button>

                <div
                  id={`faq-answer-${item.id}`}
                  className="faq-panel"
                  data-open={isOpen ? "true" : "false"}
                >
                  <div className="faq-panel-inner">
                    <p className="w-full pt-3.5 pr-0 text-[clamp(0.92rem,3.8vw,1.05rem)] leading-[1.6] text-white/80 sm:pt-4 lg:w-[82%] lg:pr-10 lg:text-base">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
