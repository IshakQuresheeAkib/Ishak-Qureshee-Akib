"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Search,
  Zap,
} from "lucide-react";
import BlogProse from "@/components/blog/BlogProse";
import { BKASH_FAST_PATH_POINTS } from "@/lib/blog-meta";
import type { BookChapter } from "@/lib/blog";

interface BkashBookReaderProps {
  chapters: BookChapter[];
}

export default function BkashBookReader({ chapters }: BkashBookReaderProps): React.ReactElement {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode = searchParams.get("mode") === "fast-path" ? "fast-path" : "full";
  const initialChapterSlug = searchParams.get("chapter") ?? chapters[0]?.slug ?? "";

  const [mode, setMode] = useState<"fast-path" | "full">(initialMode);
  const [activeSlug, setActiveSlug] = useState<string>(
    chapters.some((c) => c.slug === initialChapterSlug)
      ? initialChapterSlug
      : (chapters[0]?.slug ?? ""),
  );
  const [query, setQuery] = useState("");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  // Sync URL query params when navigated directly via Fast Path link
  useEffect(() => {
    const paramMode = searchParams.get("mode");
    const paramChapter = searchParams.get("chapter");
    if (paramMode === "fast-path") {
      setMode("fast-path");
    } else if (paramChapter && chapters.some((c) => c.slug === paramChapter)) {
      setMode("full");
      setActiveSlug(paramChapter);
    }
  }, [searchParams, chapters]);

  const activeIndex = Math.max(
    0,
    chapters.findIndex((c) => c.slug === activeSlug),
  );
  const activeChapter = chapters[activeIndex] ?? chapters[0];
  const prevChapter = activeIndex > 0 ? chapters[activeIndex - 1] : null;
  const nextChapter = activeIndex < chapters.length - 1 ? chapters[activeIndex + 1] : null;

  const groupedParts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? chapters.filter(
          (ch) =>
            ch.title.toLowerCase().includes(q) ||
            ch.partTitle.toLowerCase().includes(q) ||
            ch.shortLabel.toLowerCase().includes(q),
        )
      : chapters;

    const map = new Map<string, BookChapter[]>();
    for (const ch of filtered) {
      const list = map.get(ch.partTitle) ?? [];
      list.push(ch);
      map.set(ch.partTitle, list);
    }
    return Array.from(map.entries());
  }, [chapters, query]);

  const switchMode = (nextMode: "fast-path" | "full"): void => {
    setMode(nextMode);
    if (nextMode === "fast-path") {
      router.replace("?mode=fast-path", { scroll: false });
    } else {
      router.replace(`?chapter=${activeSlug}`, { scroll: false });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectChapter = (slug: string): void => {
    setActiveSlug(slug);
    setMode("full");
    setMobileTocOpen(false);
    router.replace(`?chapter=${slug}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mt-10">
      {/* Dual-Track Switcher */}
      <div
        role="tablist"
        aria-label="Reading mode"
        className="inline-flex w-full flex-col gap-2 rounded-2xl border border-white/10 bg-[#0c100e] p-1.5 sm:w-auto sm:flex-row"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "fast-path"}
          onClick={() => switchMode("fast-path")}
          className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
            mode === "fast-path"
              ? "bg-brand-gradient text-[#060807]"
              : "text-white/75 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <Zap className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Fast Path · ~5 min</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === "full"}
          onClick={() => switchMode("full")}
          className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
            mode === "full"
              ? "bg-brand-gradient text-[#060807]"
              : "text-white/75 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <BookOpen className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Full Guide · {chapters.length} Sections</span>
        </button>
      </div>

      {mode === "fast-path" ? (
        <div className="mt-8">
          <div className="rounded-[1.75rem] border border-brand-accent/25 bg-[#0c100e] p-6 sm:p-8 lg:p-10">
            <p className="font-mono text-xs tracking-[0.12em] text-brand-accent uppercase">
              Recruiter &amp; Engineering Lead Overview
            </p>
            <h2 className="mt-3 text-[clamp(1.5rem,3.6vw,2.2rem)] leading-tight font-medium tracking-[-0.025em] text-white">
              Eight core ideas behind a production bKash integration
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/75">
              If you have five minutes, start here. Each takeaway summarizes one failure-hardening
              rule and jumps straight into the matching chapter of the handbook.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {BKASH_FAST_PATH_POINTS.map((point) => (
                <button
                  key={point.chapterSlug}
                  type="button"
                  onClick={() => selectChapter(point.chapterSlug)}
                  className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#060807]/70 p-5 text-left transition-colors duration-200 hover:border-brand-accent/45"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-brand-accent/35 bg-brand-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-brand-accent">
                        {point.chapterLabel}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-white/35 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-accent"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-3 text-lg font-medium text-white group-hover:text-brand-accent">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/72">{point.takeaway}</p>
                  </div>
                  <span className="mt-4 font-mono text-[11px] tracking-[0.06em] text-white/50 uppercase group-hover:text-white/80">
                    Open chapter
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <p className="text-sm text-white/65">
                Ready for the TypeScript code, database schema, curl examples, and 40 edge cases?
              </p>
              <button
                type="button"
                onClick={() => selectChapter(chapters[0]?.slug ?? "")}
                className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-medium text-[#060807]"
              >
                <span>Start Chapter 1</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[290px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)]">
          {/* Mobile collapsible TOC */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((open) => !open)}
              aria-expanded={mobileTocOpen}
              className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-[#0c100e] px-4 py-3.5 text-sm font-medium text-white"
            >
              <span className="truncate">
                {activeChapter.shortLabel} — {activeChapter.title.replace(/^(Chapter\s+\d+|Appendix\s+[A-F])\.\s*/, "")}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-brand-accent transition-transform duration-200 ${
                  mobileTocOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {mobileTocOpen ? (
              <div className="mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#0c100e] p-4">
                <TocList
                  groupedParts={groupedParts}
                  activeSlug={activeSlug}
                  query={query}
                  setQuery={setQuery}
                  onSelect={selectChapter}
                />
              </div>
            ) : null}
          </div>

          {/* Desktop sticky sidebar TOC */}
          <aside
            aria-label="Chapter navigation"
            className="hidden lg:block"
          >
            <div className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#0c100e]/90 p-4 backdrop-blur-md">
              <TocList
                groupedParts={groupedParts}
                activeSlug={activeSlug}
                query={query}
                setQuery={setQuery}
                onSelect={selectChapter}
              />
            </div>
          </aside>

          {/* Active chapter reader */}
          <article className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-white/70">
                {activeChapter.partTitle}
              </span>
              <span className="rounded-full border border-brand-accent/35 bg-brand-accent/10 px-3 py-1 text-brand-accent">
                {activeChapter.readMinutes} min read
              </span>
              {activeChapter.isFastPath ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 text-emerald-300">
                  <Zap className="h-3 w-3" aria-hidden="true" />
                  Fast Path
                </span>
              ) : null}
            </div>

            <div className="max-w-[74ch]">
              <BlogProse html={activeChapter.html} />
            </div>

            {/* Previous / Next chapter navigation */}
            <nav
              aria-label="Chapter pagination"
              className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2"
            >
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => selectChapter(prevChapter.slug)}
                  className="group flex cursor-pointer flex-col items-start rounded-2xl border border-white/10 bg-[#0c100e] p-4 text-left transition-colors duration-200 hover:border-brand-accent/45"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-white/50 uppercase">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous
                  </span>
                  <span className="mt-1.5 text-sm font-medium text-white group-hover:text-brand-accent">
                    {prevChapter.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextChapter ? (
                <button
                  type="button"
                  onClick={() => selectChapter(nextChapter.slug)}
                  className="group flex cursor-pointer flex-col items-end rounded-2xl border border-white/10 bg-[#0c100e] p-4 text-right transition-colors duration-200 hover:border-brand-accent/45"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-white/50 uppercase">
                    Next
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 text-sm font-medium text-white group-hover:text-brand-accent">
                    {nextChapter.title}
                  </span>
                </button>
              ) : null}
            </nav>
          </article>
        </div>
      )}
    </div>
  );
}

interface TocListProps {
  groupedParts: Array<[string, BookChapter[]]>;
  activeSlug: string;
  query: string;
  setQuery: (value: string) => void;
  onSelect: (slug: string) => void;
}

function TocList({
  groupedParts,
  activeSlug,
  query,
  setQuery,
  onSelect,
}: TocListProps): React.ReactElement {
  return (
    <div>
      <label className="relative mb-4 block">
        <span className="sr-only">Filter chapters</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-white/40"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter chapters..."
          className="w-full rounded-xl border border-white/12 bg-[#060807] py-2 pr-3 pl-9 font-mono text-xs text-white placeholder:text-white/40 focus:border-brand-accent/60 focus:outline-none"
        />
      </label>

      <div className="space-y-5">
        {groupedParts.map(([partTitle, items]) => (
          <div key={partTitle}>
            <p className="mb-2 px-2 font-mono text-[10px] tracking-[0.12em] text-white/45 uppercase">
              {partTitle}
            </p>
            <ul className="space-y-0.5">
              {items.map((ch) => {
                const isActive = ch.slug === activeSlug;
                return (
                  <li key={ch.slug}>
                    <button
                      type="button"
                      onClick={() => onSelect(ch.slug)}
                      className={`flex w-full cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs leading-snug transition-colors duration-150 ${
                        isActive
                          ? "bg-brand-accent/15 font-medium text-brand-accent"
                          : "text-white/68 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <span className="shrink-0 font-mono text-[10px] opacity-75">
                        {ch.shortLabel}
                      </span>
                      <span className="min-w-0 flex-1">
                        {ch.title.replace(/^(Chapter\s+\d+|Appendix\s+[A-F])\.\s*/, "")}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {groupedParts.length === 0 ? (
          <p className="px-2 text-xs text-white/50">No chapters match &ldquo;{query}&rdquo;.</p>
        ) : null}
      </div>
    </div>
  );
}
