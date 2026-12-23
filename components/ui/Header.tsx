"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import PillButton from "@/components/ui/PillButton";
import { useContactModal } from "@/components/providers/ContactModalProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { PERSONAL_INFO } from "@/lib/constants";

export default function Header(): React.ReactElement {
  const headerRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  const isHiddenRef = useRef(false);
  const [isBlurred, setIsBlurred] = useState(false);
  const { openModal } = useContactModal();
  const { scrollToTarget, reducedMotion } = useSmoothScroll();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const handleScroll = (): void => {
      const currentY = window.scrollY;
      const threshold = window.innerHeight * 0.4;
      setIsBlurred(currentY > threshold);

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
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
      } else if ((delta < -4 || currentY <= 40) && isHiddenRef.current) {
        isHiddenRef.current = false;
        gsap.to(header, {
          yPercent: 0,
          duration: 0.45,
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
  }, [reducedMotion]);

  const handleFocusCapture = (): void => {
    const header = headerRef.current;
    if (header && isHiddenRef.current) {
      isHiddenRef.current = false;
      gsap.to(header, { yPercent: 0, duration: 0.25, ease: "power3.out", overwrite: "auto" });
    }
  };

  return (
    <header
      id="header"
      ref={headerRef}
      onFocusCapture={handleFocusCapture}
      className={`fixed top-0 right-0 left-0 z-50 px-[4vw] py-[1.4vw] transition-[background-color,backdrop-filter,border-color] duration-500 ease-out max-lg:px-[5vw] max-lg:py-[2.6vw] max-md:py-4 ${
        isBlurred
          ? "border-b border-white/10 bg-[#070707]/60 backdrop-blur-lg"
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
          className="inline-flex shrink-0 items-baseline whitespace-nowrap text-[clamp(0.9rem,4vw,1.125rem)] font-semibold tracking-[0.06em] uppercase md:text-[clamp(1.15rem,2.6vw,1.4rem)] lg:text-[clamp(1.15rem,1.45vw,1.5rem)]"
          aria-label="Ishak Qureshee Akib — back to top"
        >
          <span className="text-white">{PERSONAL_INFO.wordmarkFirst}</span>
          <span className="ml-1 text-white/55">{PERSONAL_INFO.wordmarkSecond}</span>
        </a>

        <PillButton label="Get in Touch" variant="light" onClick={openModal} />
      </div>
    </header>
  );
}
