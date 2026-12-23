"use client";

import { useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

interface StringLineProps {
  className?: string;
}

const DEFAULT_PATH = "M 0 50 Q 500 50 1000 50";

export default function StringLine({ className = "" }: StringLineProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        gsap.set(el, { scaleX: 1 });
        return;
      }

      gsap.fromTo(
        el,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.8,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );
    },
    { scope: containerRef },
  );

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>): void => {
    const el = containerRef.current;
    const path = pathRef.current;
    if (!el || !path) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const relY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));

    const cx = Number((relX * 1000).toFixed(1));
    const cy = Number((50 + relY * 44).toFixed(1));

    gsap.to(path, {
      attr: { d: `M 0 50 Q ${cx} ${cy} 1000 50` },
      duration: 0.25,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const handleMouseLeave = (): void => {
    const path = pathRef.current;
    if (!path) return;

    gsap.to(path, {
      attr: { d: DEFAULT_PATH },
      duration: 1.4,
      ease: "elastic.out(1, 0.2)",
      overwrite: "auto",
    });
  };

  return (
    <div
      ref={containerRef}
      className={`relative h-[1px] w-full ${className}`}
      aria-hidden="true"
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group absolute -top-5 left-0 z-10 h-10 w-full cursor-pointer transition-[height,top] duration-200 hover:-top-[60px] hover:h-[120px] max-lg:pointer-events-none"
      >
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="pointer-events-none h-full w-full overflow-visible"
        >
          <path
            ref={pathRef}
            d={DEFAULT_PATH}
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}
