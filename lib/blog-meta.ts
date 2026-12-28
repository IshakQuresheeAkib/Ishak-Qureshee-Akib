export type BlogSlug = "bkash-payment-gateway" | "meta-pixel-and-capi";

export interface BlogPostMeta {
  slug: BlogSlug;
  title: string;
  shortTitle: string;
  category: string;
  cardSummary: string;
  leadSummary: string;
  publishedAt: string;
  updatedAt: string;
  readTimeLabel: string;
  scopeLabel: string;
  tags: string[];
  featured: boolean;
  hasDualTrack: boolean;
  caseStudyBadge?: string;
  sourceFile: string;
}

export interface FastPathPoint {
  chapterSlug: string;
  chapterLabel: string;
  title: string;
  takeaway: string;
}

export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: "bkash-payment-gateway",
    title: "bKash Payment Gateway from Zero",
    shortTitle: "bKash Payment Gateway",
    category: "Payments & Reliability",
    cardSummary:
      "A field manual on how bKash payments move through a state machine, how to build the flow in TypeScript, and how to survive timeouts, duplicate callbacks, and mismatched settlement reports.",
    leadSummary:
      "Most payment bugs appear after the happy path works. This handbook walks from basic money flow to a TypeScript integration, failure injection, idempotency, and production runbooks. Start with the 5-minute Fast Path or jump into any chapter.",
    publishedAt: "2026-11-05",
    updatedAt: "2026-11-05",
    readTimeLabel: "5 min Fast Path · Full Handbook",
    scopeLabel: "40 Chapters · 6 Appendices",
    tags: ["TypeScript", "Payments", "bKash", "Idempotency", "State Machines"],
    featured: true,
    hasDualTrack: true,
    sourceFile: "bkash-payment-gateway-guide.md",
  },
  {
    slug: "meta-pixel-and-capi",
    title: "Meta Pixel and Conversions API (CAPI) Integration Guide",
    shortTitle: "Meta Pixel & CAPI",
    category: "Analytics & Full-Stack",
    cardSummary:
      "How I wired browser Pixel tracking and server-side Conversions API together on Next.js and Express.js with shared event_id deduplication, SHA-256 hashing rules, and live verification.",
    leadSummary:
      "Ad blockers and browser privacy tools drop up to 40% of client events. This blueprint pairs Meta Pixel in Next.js with Express server-side CAPI requests so Events Manager merges both streams into one clean event.",
    publishedAt: "2026-11-12",
    updatedAt: "2026-11-12",
    readTimeLabel: "10 min read",
    scopeLabel: "9 Sections",
    tags: ["Next.js", "Express.js", "Meta CAPI", "SHA-256", "MINAN"],
    featured: false,
    hasDualTrack: false,
    caseStudyBadge: "MINAN Case Study",
    sourceFile: "meta-pixel-and-capi-guide.md",
  },
];

export const BKASH_FAST_PATH_POINTS: FastPathPoint[] = [
  {
    chapterSlug: "chapter-1-a-payment-is-a-state-machine",
    chapterLabel: "Ch. 1",
    title: "Treat every payment as a state machine",
    takeaway:
      "A boolean paid flag breaks the moment a network call times out. Track explicit transitions from created through authorized, completed, failed, cancelled, or refunded.",
  },
  {
    chapterSlug: "chapter-2-the-players-and-the-money-path",
    chapterLabel: "Ch. 2",
    title: "Map who holds the money at each step",
    takeaway:
      "Customer wallets, bKash, your backend, and bank settlement run on different clocks. Never confirm an order from a browser redirect alone.",
  },
  {
    chapterSlug: "chapter-14-grant-token-and-refresh-token",
    chapterLabel: "Ch. 14",
    title: "Keep token lifecycle strictly server-side",
    takeaway:
      "Cache your grant token and refresh before expiry behind a lock so parallel checkouts do not stampede bKash auth endpoints.",
  },
  {
    chapterSlug: "chapter-15-create-payment",
    chapterLabel: "Ch. 15",
    title: "Persist the attempt before redirecting",
    takeaway:
      "Write the pending payment row with your merchant invoice number before sending the user to the hosted bKash page.",
  },
  {
    chapterSlug: "chapter-17-callback",
    chapterLabel: "Ch. 17",
    title: "Verify every callback as untrusted input",
    takeaway:
      "Query parameters on the return URL can be replayed, dropped, or opened in a second tab. Look up the stored payment attempt on the server.",
  },
  {
    chapterSlug: "chapter-18-execute-payment",
    chapterLabel: "Ch. 18",
    title: "Execute once, handle ambiguous responses",
    takeaway:
      "If Execute Payment times out, do not blindly retry or mark it failed. Move directly to Query Payment to learn whether money actually moved.",
  },
  {
    chapterSlug: "chapter-19-query-payment-and-the-status-machine",
    chapterLabel: "Ch. 19",
    title: "Query Payment is your source of truth",
    takeaway:
      "Use the returned status and trxId to reconcile stuck attempts both inline after a timeout and in a background sweep job.",
  },
  {
    chapterSlug: "chapter-31-idempotency-races-and-duplicates",
    chapterLabel: "Ch. 31",
    title: "Lock transitions against double clicks and races",
    takeaway:
      "Combine unique constraints, idempotency keys, and atomic conditional updates so two callbacks never fulfill the same order twice.",
  },
];

export function getBlogPostMeta(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
