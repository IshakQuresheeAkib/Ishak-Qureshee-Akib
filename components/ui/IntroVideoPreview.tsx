"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import IntroVideoModal from "@/components/ui/IntroVideoModal";
import { INTRO_VIDEO } from "@/lib/constants";

export default function IntroVideoPreview(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`${INTRO_VIDEO.caption} — ${INTRO_VIDEO.title}`}
        aria-haspopup="dialog"
        className="group relative block aspect-video w-full max-w-[260px] lg:w-[260px] cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#0c100e] text-left transition-[transform,border-color] duration-200 hover:border-brand-accent/55 active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand-accent"
      >
        <Image
          src={INTRO_VIDEO.posterSrc}
          alt=""
          fill
          sizes="260px"
          className="object-cover object-center transition-opacity duration-200 group-hover:opacity-95 motion-reduce:transition-none"
        />

        {/* Subtle bottom scrim keeps portrait unobstructed while ensuring crisp bar contrast */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060807]/85 via-[#060807]/15 to-transparent"
        />

        {/* Bottom metadata + off-portrait play trigger */}
        <span className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 rounded-full border border-brand-accent/40 bg-[#060807]/80 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-brand-accent uppercase backdrop-blur-sm">
              {INTRO_VIDEO.badge}
            </span>
            <span className="truncate text-xs font-medium text-white">
              {INTRO_VIDEO.caption}
            </span>
          </span>

          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#060807]/75 text-white backdrop-blur-md transition-colors duration-200 group-hover:border-brand-accent group-hover:bg-brand-accent group-hover:text-[#060807] motion-reduce:transition-none"
          >
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </span>
      </button>

      <IntroVideoModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={INTRO_VIDEO.title}
        videoUrl={INTRO_VIDEO.driveUrl}
        externalUrl={INTRO_VIDEO.driveUrl}
        triggerRef={triggerRef}
      />
    </>
  );
}
