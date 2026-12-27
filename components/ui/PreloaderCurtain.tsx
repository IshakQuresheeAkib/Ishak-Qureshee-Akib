"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useIntroPreloader } from "@/components/providers/IntroPreloaderProvider";
import { PERSONAL_INFO } from "@/lib/constants";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
}

function formatSylhetClock(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return date.toTimeString().slice(0, 8);
  }
}

export default function PreloaderCurtain(): React.ReactElement | null {
  const { introPhase, skipIntro } = useIntroPreloader();
  const curtainRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [clockText, setClockText] = useState<string>("");

  // Live ticking monospace clock in Sylhet (BDT) timezone while curtain is mounted.
  useEffect(() => {
    if (skipIntro || introPhase === "complete") return;

    const update = (): void => {
      setClockText(formatSylhetClock(new Date()));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [introPhase, skipIntro]);

  // Ambient cyan bloom (synced with apex triangle lock-in) + razor-thin progress sweep
  useEffect(() => {
    if (skipIntro || introPhase !== "staging") return;
    const bloom = bloomRef.current;
    const progress = progressRef.current;
    const meta = metaRef.current;
    if (!bloom || !progress || !meta) return;

    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const start = (): void => {
      if (cancelled) return;
      CustomEase.create("akibOut", "0.23, 1, 0.32, 1");

      ctx = gsap.context(() => {
        gsap.fromTo(
          meta,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.48, ease: "akibOut", delay: 0.08 },
        );

        // Localized teal-cyan ignition bloom arriving cleanly as the #00dada apex triangle lands
        gsap.fromTo(
          bloom,
          { opacity: 0, scale: 0.92 },
          {
            opacity: 1,
            scale: 1.04,
            duration: 0.68,
            ease: "akibOut",
            delay: 0.24,
          },
        );

        gsap.fromTo(
          progress,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.94, ease: "akibOut", delay: 0.04 },
        );
      });
    };

    const ready = window.posterReady ?? Promise.resolve();
    void ready.then(start);

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [introPhase, skipIntro]);

  // Upward editorial clip-path veil lift synchronized with the upward logo Flip glide
  useEffect(() => {
    if (skipIntro || introPhase !== "flipping") return;
    const curtain = curtainRef.current;
    const bloom = bloomRef.current;
    const meta = metaRef.current;
    if (!curtain) return;

    CustomEase.create("akibOut", "0.23, 1, 0.32, 1");
    CustomEase.create("akibCurtain", "0.32, 0.72, 0, 1");

    const tl = gsap.timeline();

    if (meta) {
      tl.to(meta, { opacity: 0, y: -6, duration: 0.24, ease: "akibOut" }, 0);
    }

    if (bloom) {
      tl.to(bloom, { opacity: 0, scale: 1.12, duration: 0.42, ease: "akibOut" }, 0);
    }

    // Lift the obsidian veil smoothly upward alongside the rising & shrinking logo
    tl.fromTo(
      curtain,
      { clipPath: "inset(0% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.82,
        ease: "akibCurtain",
      },
      0.08,
    );

    return () => {
      tl.kill();
    };
  }, [introPhase, skipIntro]);

  if (skipIntro || introPhase === "complete") {
    return null;
  }

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className={`akib-preloader-curtain fixed inset-0 z-[45] flex flex-col justify-end overflow-hidden bg-[#060807] ${
        introPhase === "flipping" ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Subtle base obsidian depth vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(64% 54% at 50% 50%, rgba(11, 70, 70, 0.16) 0%, rgba(6, 8, 7, 0) 70%)",
        }}
      />

      {/* Localized cyan-teal ignition bloom behind the upright wordmark */}
      <div
        ref={bloomRef}
        className="pointer-events-none absolute inset-0 m-auto h-[min(46svh,380px)] w-[min(82vw,840px)] rounded-full opacity-0 will-change-transform"
        style={{
          backgroundImage:
            "radial-gradient(closest-side, rgba(0, 218, 218, 0.17) 0%, rgba(13, 135, 134, 0.08) 46%, transparent 100%)",
        }}
      />

      {/* Minimal editorial monospace footer during staging */}
      <div
        ref={metaRef}
        className="relative z-10 flex w-full items-center justify-between px-[4vw] pb-6 font-mono text-[11px] font-light tracking-[0.16em] text-white/45 uppercase opacity-0 max-lg:px-[5vw]"
      >
        <span>{PERSONAL_INFO.fullName}</span>
        <span className="tabular-nums">
          Sylhet, BD{clockText ? ` · ${clockText}` : ""}
        </span>
      </div>

      {/* Razor-thin bottom progress hairline */}
      <div className="relative z-10 h-px w-full bg-white/10">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#0d8786] via-[#0dc6c5] to-[#00dada]"
        />
      </div>
    </div>
  );
}
