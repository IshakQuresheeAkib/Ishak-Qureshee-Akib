"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, BookOpen, GitBranch, Layers, ShieldCheck } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-meta";

export default function BlogSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const bkash = BLOG_POSTS[0];
  const metaPixel = BLOG_POSTS[1];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        ".blog-reveal",
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="blog"
      ref={sectionRef}
      className="relative w-full bg-[#060807] px-[4vw] py-20 sm:py-24 lg:py-[7vw] max-lg:px-[5vw]"
      aria-labelledby="blog-heading"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="blog-reveal mx-auto max-w-4xl text-center">
          <h2
            id="blog-heading"
            className="text-[clamp(2.1rem,8.8vw,2.85rem)] leading-[1.12] font-medium tracking-[-0.03em] text-white md:text-[clamp(2.9rem,6.8vw,4.2rem)] lg:text-[clamp(3.2rem,4.6vw,4.8rem)]"
          >
            Engineering Writing
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.95rem,3.9vw,1.1rem)] leading-relaxed text-white/70 sm:text-lg">
            Production field guides written from real payment, tracking, and full-stack work.
          </p>
        </div>

        {/* Gapless 7/5 asymmetric bento on desktop, clean stack on mobile */}
        <div className="mt-12 grid grid-cols-1 grid-flow-dense gap-5 sm:mt-14 lg:grid-cols-12 lg:gap-6">
          {/* Featured Card: bKash Payment Gateway Handbook (7 cols) */}
          <article className="blog-reveal group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0c100e] p-6 transition-colors duration-300 hover:border-brand-accent/40 sm:p-8 lg:col-span-7 lg:rounded-[2rem] lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(13,198,197,0.16)_0%,transparent_70%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
            />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-brand-accent uppercase sm:text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-accent/35 bg-brand-accent/10 px-3 py-1">
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {bkash.scopeLabel}
                </span>
                <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-white/75">
                  {bkash.readTimeLabel}
                </span>
              </div>

              <h3 className="mt-6 max-w-2xl text-[clamp(1.55rem,5.4vw,2.2rem)] leading-[1.15] font-medium tracking-[-0.025em] text-white lg:text-[clamp(1.9rem,2.4vw,2.45rem)]">
                {bkash.title}
              </h3>

              <p className="mt-4 max-w-2xl text-[clamp(0.95rem,3.6vw,1.05rem)] leading-[1.68] text-white/75">
                {bkash.cardSummary}
              </p>

              {/* Inline payment state-machine visual */}
              <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-[#060807]/80 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] text-white/50 uppercase">
                  <span>Payment State Machine</span>
                  <span className="text-brand-accent/90">Idempotent Recovery</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] sm:text-xs">
                  <span className="rounded-md border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-white/90">
                    CREATED
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/35" aria-hidden="true" />
                  <span className="rounded-md border border-brand-primary/40 bg-brand-primary/10 px-2.5 py-1.5 text-white">
                    CALLBACK
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/35" aria-hidden="true" />
                  <span className="rounded-md border border-brand-accent/45 bg-brand-accent/15 px-2.5 py-1.5 text-brand-accent">
                    EXECUTE
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/35" aria-hidden="true" />
                  <span className="rounded-md border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-1.5 text-emerald-300">
                    COMPLETED
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 font-mono text-[11px] text-white/55">
                  <GitBranch className="h-3.5 w-3.5 shrink-0 text-amber-300/80" aria-hidden="true" />
                  <span>Timeout or unknown response routes through QUERY before any retry.</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap gap-2">
                {bkash.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/65"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/blog/${bkash.slug}?mode=fast-path`}
                  className="under-multi font-mono text-xs tracking-[0.04em] text-white/75 transition-colors hover:text-brand-accent"
                >
                  Fast Path TL;DR
                </Link>
                <Link
                  href={`/blog/${bkash.slug}`}
                  className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-medium text-[#060807] transition-opacity duration-200 hover:opacity-90"
                >
                  <span>Read Guide</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          {/* Companion Card: Meta Pixel & CAPI Blueprint (5 cols) */}
          <article className="blog-reveal group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#101513] p-6 transition-colors duration-300 hover:border-brand-accent/40 sm:p-8 lg:col-span-5 lg:rounded-[2rem] lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(13,135,134,0.22)_0%,transparent_70%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
            />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase sm:text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-white/85">
                  <Layers className="h-3.5 w-3.5 text-brand-accent" strokeWidth={1.75} aria-hidden="true" />
                  {metaPixel.scopeLabel}
                </span>
                {metaPixel.caseStudyBadge ? (
                  <span className="rounded-full border border-brand-accent/35 bg-brand-accent/10 px-3 py-1 text-brand-accent">
                    {metaPixel.caseStudyBadge}
                  </span>
                ) : null}
              </div>

              <h3 className="mt-6 text-[clamp(1.4rem,4.8vw,1.9rem)] leading-[1.18] font-medium tracking-[-0.025em] text-white lg:text-[clamp(1.6rem,2vw,2rem)]">
                {metaPixel.shortTitle} Integration Blueprint
              </h3>

              <p className="mt-4 text-[clamp(0.94rem,3.6vw,1.02rem)] leading-[1.68] text-white/75">
                {metaPixel.cardSummary}
              </p>

              {/* Inline deduplication diagram */}
              <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-[#060807]/80 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] text-white/50 uppercase">
                  <span>Hybrid Deduplication</span>
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-accent/90" aria-hidden="true" />
                </div>
                <div className="space-y-2 font-mono text-[11px] sm:text-xs">
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                    <span className="text-white/85">Browser Pixel</span>
                    <span className="text-white/45">eventID</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-brand-primary/35 bg-brand-primary/10 px-3 py-2">
                    <span className="text-white">Express CAPI (SHA-256)</span>
                    <span className="text-brand-accent">event_id</span>
                  </div>
                  <div className="flex items-center justify-center rounded-lg border border-brand-accent/40 bg-brand-accent/10 px-3 py-2 text-brand-accent">
                    Events Manager merges to 1 event
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap gap-2">
                {metaPixel.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/65"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <Link
                href={`/blog/${metaPixel.slug}`}
                className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:border-brand-accent/60 hover:bg-brand-accent/10 hover:text-brand-accent"
              >
                <span>Read Guide</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        <div className="blog-reveal mt-8 flex justify-center sm:mt-10">
          <Link
            href="/blog"
            className="under-multi inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-white/70 uppercase transition-colors hover:text-brand-accent sm:text-sm"
          >
            <span>Open full writing index</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
