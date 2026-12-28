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
        className="group relative block aspect-video w-full max-w-[260px] cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#0c100e] text-left transition-[transform,border-color] duration-200 hover:border-brand-accent/55 active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand-accent"
      >
        <Image
          src={INTRO_VIDEO.posterSrc}
          alt=""
          fill
          sizes="260px"
          className="object-cover object-top transition-opacity duration-200 group-hover:opacity-90 motion-reduce:transition-none"
        />

        {/* Dark bottom scrim for crisp badge and label contrast */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060807]/90 via-[#060807]/35 to-transparent"
        />

        {/* Centered frosted play trigger */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#060807]/65 text-white backdrop-blur-md transition-colors duration-200 group-hover:border-brand-accent/70 group-hover:bg-brand-primary/80">
            <Play className="ml-0.5 h-4 w-4 fill-current" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </span>

        {/* Bottom-left metadata row */}
        <span className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center gap-2">
          <span className="rounded-full border border-brand-accent/35 bg-[#060807]/75 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-brand-accent uppercase backdrop-blur-sm">
            {INTRO_VIDEO.badge}
          </span>
          <span className="truncate text-xs font-medium text-white">
            {INTRO_VIDEO.caption}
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
