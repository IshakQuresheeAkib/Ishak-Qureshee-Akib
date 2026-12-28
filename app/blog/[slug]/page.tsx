import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Layers } from "lucide-react";
import ReadingProgressBar from "@/components/blog/ReadingProgressBar";
import BkashBookReader from "@/components/blog/BkashBookReader";
import ArticleTocReader from "@/components/blog/ArticleTocReader";
import {
  BLOG_POSTS,
  getBkashBookData,
  getBlogPostMeta,
  getMetaPixelGuideContent,
} from "@/lib/blog";
import { PERSONAL_INFO } from "@/lib/constants";

const SITE_URL = "https://ishak-qureshee-akib.netlify.app";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostMeta(slug);
  if (!post) return {};

  const url = `${SITE_URL}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.cardSummary,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: `${post.title} — ${PERSONAL_INFO.fullName}`,
      description: post.cardSummary,
      url,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [PERSONAL_INFO.fullName],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.cardSummary,
    },
  };
}

export default async function BlogPostPage({
  params,
}: BlogPostPageProps): Promise<React.ReactElement> {
  const { slug } = await params;
  const post = getBlogPostMeta(slug);
  if (!post) notFound();

  const otherPost = BLOG_POSTS.find((p) => p.slug !== post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.cardSummary,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: PERSONAL_INFO.fullName,
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`,
    },
    keywords: post.tags.join(", "),
  };

  let bkashChapters = null;
  let metaPixelData = null;

  if (post.slug === "bkash-payment-gateway") {
    const data = await getBkashBookData();
    bkashChapters = data.chapters;
  } else {
    metaPixelData = await getMetaPixelGuideContent();
  }

  return (
    <div className="min-h-screen w-full bg-[#060807] px-[4vw] pt-28 pb-20 sm:pt-32 lg:pt-36 max-lg:px-[5vw]">
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs tracking-[0.08em] text-white/60 uppercase">
          <Link
            href="/#blog"
            className="under-multi inline-flex items-center gap-1.5 hover:text-brand-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Portfolio</span>
          </Link>
          <span aria-hidden="true" className="text-white/25">
            /
          </span>
          <Link href="/blog" className="under-multi hover:text-brand-accent">
            Personal Blog
          </Link>
        </div>

        <header className="mt-8 border-b border-white/10 pb-9">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-accent/35 bg-brand-accent/10 px-3 py-1 text-brand-accent">
              {post.hasDualTrack ? (
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {post.scopeLabel}
            </span>
            <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-white/75">
              {post.readTimeLabel}
            </span>
            {post.caseStudyBadge ? (
              <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-white/85">
                {post.caseStudyBadge}
              </span>
            ) : null}
          </div>

          <h1 className="mt-5 max-w-5xl text-[clamp(2rem,4.8vw,3.9rem)] leading-[1.1] font-medium tracking-[-0.03em] text-white">
            {post.title}
          </h1>

          <p className="mt-5 max-w-3xl text-[clamp(0.98rem,2.3vw,1.16rem)] leading-[1.68] text-white/75">
            {post.leadSummary}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-white/55">
            <span>By {PERSONAL_INFO.fullName}</span>
            <span>Updated {post.updatedAt}</span>
            <span>{post.category}</span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/65"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        {bkashChapters ? (
          <Suspense
            fallback={
              <div className="mt-10 rounded-2xl border border-white/10 bg-[#0c100e] p-8 font-mono text-xs text-white/60">
                Loading handbook reader...
              </div>
            }
          >
            <BkashBookReader chapters={bkashChapters} />
          </Suspense>
        ) : metaPixelData ? (
          <ArticleTocReader html={metaPixelData.html} headings={metaPixelData.headings} />
        ) : null}

        {/* Read Next card */}
        {otherPost ? (
          <section
            aria-label="Read next"
            className="mt-16 border-t border-white/10 pt-10"
          >
            <p className="font-mono text-xs tracking-[0.12em] text-white/50 uppercase">
              Read next
            </p>
            <Link
              href={`/blog/${otherPost.slug}`}
              className="group mt-4 flex flex-col justify-between gap-4 rounded-[1.5rem] border border-white/10 bg-[#0c100e] p-6 transition-colors duration-300 hover:border-brand-accent/45 sm:flex-row sm:items-center sm:p-8"
            >
              <div>
                <p className="font-mono text-[11px] text-brand-accent uppercase">
                  {otherPost.scopeLabel} · {otherPost.readTimeLabel}
                </p>
                <h2 className="mt-2 text-xl font-medium text-white group-hover:text-brand-accent sm:text-2xl">
                  {otherPost.title}
                </h2>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors group-hover:border-brand-accent/60 group-hover:text-brand-accent">
                <span>Open</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </section>
        ) : null}
      </div>
    </div>
  );
}
