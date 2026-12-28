"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import BlogProse from "@/components/blog/BlogProse";
import type { SectionHeading } from "@/lib/blog";

interface ArticleTocReaderProps {
  html: string;
  headings: SectionHeading[];
}

export default function ArticleTocReader({
  html,
  headings,
}: ArticleTocReaderProps): React.ReactElement {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (headings.length === 0) return;

    const handleScroll = (): void => {
      const offset = 130;
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = h.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headings]);

  const jumpTo = (id: string): void => {
    setActiveId(id);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
      {/* Mobile collapsible section nav */}
      {headings.length > 0 ? (
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-[#0c100e] px-4 py-3.5 text-sm font-medium text-white"
          >
            <span>Jump to section</span>
            <ChevronDown
              className={`h-4 w-4 text-brand-accent transition-transform duration-200 ${
                mobileOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {mobileOpen ? (
            <nav
              aria-label="Article sections"
              className="mt-2 rounded-2xl border border-white/12 bg-[#0c100e] p-3"
            >
              <ul className="space-y-1">
                {headings.map((h) => (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => jumpTo(h.id)}
                      className={`w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        activeId === h.id
                          ? "bg-brand-accent/15 font-medium text-brand-accent"
                          : "text-white/70 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      {h.title}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      ) : null}

      {/* Desktop sticky section nav */}
      {headings.length > 0 ? (
        <aside aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#0c100e]/90 p-4 backdrop-blur-md">
            <p className="mb-3 px-2 font-mono text-[10px] tracking-[0.12em] text-white/45 uppercase">
              On this page
            </p>
            <ul className="space-y-1">
              {headings.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(h.id)}
                    className={`w-full cursor-pointer rounded-lg px-2 py-1.5 text-left text-xs leading-snug transition-colors duration-150 ${
                      activeId === h.id
                        ? "bg-brand-accent/15 font-medium text-brand-accent"
                        : "text-white/65 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {h.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      ) : null}

      {/* Article prose */}
      <article className="min-w-0 max-w-[74ch]">
        <BlogProse html={html} />
      </article>
    </div>
  );
}
