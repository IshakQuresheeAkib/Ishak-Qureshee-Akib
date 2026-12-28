"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import SocialLinks from "@/components/ui/SocialLinks";
import PillButton from "@/components/ui/PillButton";
import IntroVideoPreview from "@/components/ui/IntroVideoPreview";
import { useContactModal } from "@/components/providers/ContactModalProvider";
import { EXTERNAL_URLS, PERSONAL_INFO } from "@/lib/constants";
import { isDesktopStickyEligible } from "@/lib/motionConfig";

export default function Footer(): React.ReactElement {
  const footerRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { openModal } = useContactModal();
  const currentYear = new Date().getFullYear();

  useGSAP(
    () => {
      const footer = footerRef.current;
      const card = cardRef.current;
      if (!footer || !card) return;

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced || !isDesktopStickyEligible(window.innerWidth, window.innerHeight)) {
        return;
      }

      gsap.fromTo(
        card,
        { yPercent: 14 },
        {
          yPercent: 0,
          ease: "power1.out",
          scrollTrigger: {
            trigger: footer,
            start: "top 75%",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
    },
    { scope: footerRef },
  );

  return (
    <footer
      id="contactUs"
      ref={footerRef}
      className="relative overflow-hidden bg-[#060807] px-[4vw] pt-20 pb-8 sm:pt-24 lg:pt-[8vw] lg:pb-10 max-lg:px-[5vw]"
    >
      {/* Glowing teal-cyan wave backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] w-full bg-[url('/images/footer-wave.svg')] bg-cover bg-bottom bg-no-repeat opacity-95 sm:h-[70%] lg:h-[75%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] w-full bg-[radial-gradient(95%_58%_at_50%_100%,rgba(13,198,197,0.34)_0%,rgba(13,135,134,0.28)_42%,transparent_76%)] lg:hidden"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div
          ref={cardRef}
          className="rounded-[1.75rem] border border-white/20 bg-[#060807]/65 px-6 py-10 backdrop-blur-2xl sm:rounded-[2rem] sm:px-8 sm:py-12 lg:p-16"
        >
          {/* Top CTA row — Elena Voss pattern: CTA & button above centered logo on mobile/tablet; logo left & right-aligned CTA on desktop */}
          <div className="flex flex-col-reverse items-center justify-between gap-8 border-b border-white/15 pb-8 text-center sm:gap-10 sm:pb-10 lg:flex-row lg:items-start lg:text-right">
            <div className="flex w-full shrink-0 flex-col items-center gap-5 lg:w-auto lg:items-start lg:gap-6 lg:pt-1">
              <Image
                src="/images/akib-logo.svg"
                width={1862}
                height={845}
                alt="Akib — Ishak Qureshee Akib"
                sizes="(min-width: 768px) 160px, 144px"
                className="h-auto w-36 md:w-40"
              />
              <IntroVideoPreview />
            </div>

            <div className="flex flex-col items-center gap-6 lg:w-[70%] lg:items-end lg:gap-7">
              <h2 className="max-w-2xl text-[clamp(1.75rem,7.4vw,2.35rem)] leading-[1.15] font-medium tracking-tight text-white md:text-[clamp(2.25rem,5vw,3rem)] lg:text-[clamp(2.5rem,3.4vw,3.4rem)]">
                Let's build something.
              </h2>
              <p>
                Open for cool builds and interesting problems. The fastest way
                to reach me is email, I answer all of them.
              </p>
              <PillButton
                label="Get in Touch"
                variant="gradient"
                onClick={openModal}
              />
            </div>
          </div>

          {/* Bottom reach-out row — centered stack on mobile/tablet, horizontal split on desktop */}
          <div className="mt-8 flex flex-col items-center justify-between gap-8 text-center sm:mt-10 sm:gap-10 lg:flex-row lg:items-end lg:text-left">
            <div className="space-y-3.5 sm:space-y-4">
              <p className="text-xs font-medium tracking-[0.18em] text-white/60 uppercase">
                Thanks for scrolling all the way down :)
              </p>
              <div className="flex flex-col items-center gap-2.5 text-[clamp(1rem,4.1vw,1.15rem)] text-white sm:text-xl lg:items-start">
                <a
                  href={`mailto:${PERSONAL_INFO.email}`}
                  className="under-multi w-fit break-all font-normal text-white sm:break-normal"
                >
                  {PERSONAL_INFO.email}
                </a>
                <a
                  href={EXTERNAL_URLS.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="under-multi inline-flex w-fit items-center gap-1.5 text-sm text-white/80 hover:text-white sm:text-base"
                >
                  <span>Résumé (PDF)</span>
                  <ArrowUpRight
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </a>
                <p className="text-xs text-white/60 sm:text-sm">
                  {PERSONAL_INFO.location} · {PERSONAL_INFO.availability}
                </p>
              </div>
            </div>

            <SocialLinks />
          </div>
        </div>

        {/* Footer legal bar — centered stacked on mobile, split horizontal on tablet/desktop */}
        <div className="mt-7 flex flex-col items-center justify-between gap-2 text-center text-xs text-white/65 md:mt-8 md:flex-row md:text-left md:text-sm">
          <p>
            Copyright © {PERSONAL_INFO.fullName} {currentYear}
          </p>
          <p>Crafted with Next.js, TypeScript &amp; GSAP</p>
        </div>
      </div>
    </footer>
  );
}
