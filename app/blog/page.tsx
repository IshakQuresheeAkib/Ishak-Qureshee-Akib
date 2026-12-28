import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, Layers } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-meta";

export const metadata: Metadata = {
  title: "Personal Blog & Engineering Guides",
  description:
    "Production field guides on bKash payment gateway engineering, Meta Pixel and Conversions API deduplication, TypeScript, Next.js, and Express.js.",
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogIndexPage(): React.ReactElement {
  return (
    <div className="min-h-screen w-full bg-[#060807] px-[4vw] pt-32 pb-20 sm:pt-36 lg:pt-40 max-lg:px-[5vw]">
      <div className="mx-auto max-w-[1440px]">
        <Link
          href="/#blog"
          className="under-multi inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-white/65 uppercase transition-colors hover:text-brand-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        <header className="mt-8 max-w-4xl">
          <h1 className="text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.08] font-medium tracking-[-0.03em] text-white">
            Engineering Writing
          </h1>
          <p className="mt-5 max-w-2xl text-[clamp(1rem,2.4vw,1.2rem)] leading-relaxed text-white/75">
            Long-form notes and implementation blueprints written from shipping real commerce,
            payment, and analytics systems in Next.js, Express.js, TypeScript, and PostgreSQL.
          </p>
        </header>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0c100e] p-7 transition-colors duration-300 hover:border-brand-accent/45 sm:p-9 lg:rounded-[2rem]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(13,198,197,0.14)_0%,transparent_70%)] opacity-70 transition-opacity duration-500 group-hover:opacity-100"
              />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-accent/35 bg-brand-accent/10 px-3 py-1 text-brand-accent">
                    {post.hasDualTrack ? (
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {post.scopeLabel}
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-white/70">
                    {post.readTimeLabel}
                  </span>
                  {post.caseStudyBadge ? (
                    <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-white/85">
                      {post.caseStudyBadge}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-6 text-[clamp(1.5rem,3vw,2.1rem)] leading-[1.18] font-medium tracking-[-0.025em] text-white">
                  {post.title}
                </h2>

                <p className="mt-4 text-base leading-[1.68] text-white/75">{post.cardSummary}</p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/65"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <time
                  dateTime={post.publishedAt}
                  className="font-mono text-xs text-white/50"
                >
                  Updated {post.updatedAt}
                </time>

                <div className="flex flex-wrap items-center gap-4">
                  {post.hasDualTrack ? (
                    <Link
                      href={`/blog/${post.slug}?mode=fast-path`}
                      className="under-multi font-mono text-xs text-white/75 hover:text-brand-accent"
                    >
                      Fast Path TL;DR
                    </Link>
                  ) : null}
                  <Link
                    href={`/blog/${post.slug}`}
                    className="pressable inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-medium text-[#060807] transition-opacity hover:opacity-90"
                  >
                    <span>Read Guide</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
