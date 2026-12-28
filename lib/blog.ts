import fs from "node:fs";
import path from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeShiki from "@shikijs/rehype";
import rehypeStringify from "rehype-stringify";
import {
  BLOG_POSTS,
  BKASH_FAST_PATH_POINTS,
  getBlogPostMeta,
  type BlogPostMeta,
  type BlogSlug,
  type FastPathPoint,
} from "@/lib/blog-meta";

export {
  BLOG_POSTS,
  BKASH_FAST_PATH_POINTS,
  getBlogPostMeta,
  type BlogPostMeta,
  type BlogSlug,
  type FastPathPoint,
};

export interface BookChapter {
  id: string;
  slug: string;
  partTitle: string;
  title: string;
  shortLabel: string;
  isFastPath: boolean;
  html: string;
  readMinutes: number;
}

export interface BookChapterIndexItem {
  id: string;
  slug: string;
  partTitle: string;
  title: string;
  shortLabel: string;
  isFastPath: boolean;
  readMinutes: number;
}

export interface SectionHeading {
  id: string;
  title: string;
}

const FAST_PATH_CHAPTER_NUMBERS = new Set([1, 2, 14, 15, 17, 18, 19, 29, 31]);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function estimateReadMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function getContentPath(sourceFile: string): string {
  return path.join(process.cwd(), "content", "blog", sourceFile);
}

const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeSlug)
  .use(rehypeShiki, {
    theme: "ayu-dark",
    fallbackLanguage: "text",
    addLanguageClass: true,
    transformers: [
      {
        pre(node) {
          node.properties["data-language"] = this.options.lang;
        },
      },
    ],
  })
  .use(rehypeStringify);

export async function renderMarkdownToHtml(markdown: string): Promise<string> {
  const result = await markdownProcessor.process(markdown);
  return String(result);
}

export function extractH2Headings(markdown: string): SectionHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: SectionHeading[] = [];
  let inFence = false;

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^##\s+(.+)$/);
    if (match) {
      const title = match[1].trim();
      headings.push({
        id: slugify(title),
        title,
      });
    }
  }

  return headings;
}

interface RawChapter {
  id: string;
  slug: string;
  partTitle: string;
  title: string;
  shortLabel: string;
  isFastPath: boolean;
  rawMarkdown: string;
  readMinutes: number;
}

function parseRawBkashChapters(): RawChapter[] {
  const meta = getBlogPostMeta("bkash-payment-gateway");
  if (!meta) return [];

  const raw = fs.readFileSync(getContentPath(meta.sourceFile), "utf8");
  const lines = raw.split(/\r?\n/);

  const chapters: RawChapter[] = [];
  let currentPart = "Overview";
  let currentTitle: string | null = null;
  let currentLines: string[] = [];
  let inFence = false;

  const flushChapter = (): void => {
    if (!currentTitle) return;
    const content = currentLines.join("\n").trim();
    const chapterMatch = currentTitle.match(/^Chapter\s+(\d+)\./);
    const appendixMatch = currentTitle.match(/^Appendix\s+([A-F])\./);
    const chapterNumber = chapterMatch ? Number(chapterMatch[1]) : null;
    const shortLabel = chapterMatch
      ? `Ch. ${chapterMatch[1]}`
      : appendixMatch
        ? `App. ${appendixMatch[1]}`
        : "Overview";

    const slug = slugify(currentTitle);
    chapters.push({
      id: slug,
      slug,
      partTitle: currentPart,
      title: currentTitle,
      shortLabel,
      isFastPath: chapterNumber !== null && FAST_PATH_CHAPTER_NUMBERS.has(chapterNumber),
      rawMarkdown: `## ${currentTitle}\n\n${content}`,
      readMinutes: estimateReadMinutes(content),
    });
  };

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      if (currentTitle) currentLines.push(line);
      continue;
    }

    if (!inFence) {
      const h1Match = line.match(/^#\s+(Part\s+\d+\..+|Appendices)$/);
      if (h1Match) {
        flushChapter();
        currentTitle = null;
        currentLines = [];
        currentPart = h1Match[1].trim();
        continue;
      }

      const h2Match = line.match(/^##\s+(Chapter\s+\d+\..+|Appendix\s+[A-F]\..+)$/);
      if (h2Match) {
        flushChapter();
        currentTitle = h2Match[1].trim();
        currentLines = [];
        continue;
      }
    }

    if (currentTitle) {
      currentLines.push(line);
    }
  }

  flushChapter();
  return chapters;
}

export async function getBkashBookData(): Promise<{
  chapters: BookChapter[];
  chapterIndex: BookChapterIndexItem[];
}> {
  const rawChapters = parseRawBkashChapters();
  const chapters = await Promise.all(
    rawChapters.map(async (ch) => ({
      id: ch.id,
      slug: ch.slug,
      partTitle: ch.partTitle,
      title: ch.title,
      shortLabel: ch.shortLabel,
      isFastPath: ch.isFastPath,
      readMinutes: ch.readMinutes,
      html: await renderMarkdownToHtml(ch.rawMarkdown),
    })),
  );

  const chapterIndex: BookChapterIndexItem[] = chapters.map(
    ({ id, slug, partTitle, title, shortLabel, isFastPath, readMinutes }) => ({
      id,
      slug,
      partTitle,
      title,
      shortLabel,
      isFastPath,
      readMinutes,
    }),
  );

  return { chapters, chapterIndex };
}

export async function getMetaPixelGuideContent(): Promise<{
  html: string;
  headings: SectionHeading[];
}> {
  const meta = getBlogPostMeta("meta-pixel-and-capi");
  if (!meta) {
    return { html: "", headings: [] };
  }

  const raw = fs.readFileSync(getContentPath(meta.sourceFile), "utf8");
  const withoutH1 = raw.replace(/^#\s+.+\r?\n/, "");
  const headings = extractH2Headings(withoutH1);
  const html = await renderMarkdownToHtml(withoutH1);

  return { html, headings };
}
