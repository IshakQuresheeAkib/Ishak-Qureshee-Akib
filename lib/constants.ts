export interface ExperienceItem {
  id: string;
  title: string;
  organization: string;
  location?: string;
  period: string;
  summary?: string;
  highlights: string[];
}

export interface EngineeringHighlight {
  id: string;
  label: string;
  projectAttribution: string;
  roleContext: string;
  quote: string;
  metricBadge: string;
  iconKey: "layers" | "database" | "shield" | "gauge" | "globe";
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const INTRO_SEEN_STORAGE_KEY = "akib_intro_seen_v1";

export const PERSONAL_INFO = {
  fullName: "Ishak Qureshee Akib",
  wordmarkFirst: "ISHAK",
  wordmarkSecond: "QURESHEE",
  heroLines: ["Ishak", "Qureshee", "Akib"] as const,
  heroSubtitles: ["", "Full stack Software Developer"] as const,
  email: "Akibqureshee11@gmail.com",
  location: "Sylhet, Bangladesh",
  availability: "Remote Worldwide",
  passion: "Traveling & Hiking",
  aboutHeadline: "Turning product concepts into fast, dependable web software.",
  aboutBio:
    "I am a full stack software engineer with 3+ years of experience building scalable applications and modern full-stack architectures. For around two years, I worked remotely with Lexaeon, a software agency of New York, shipping production web interfaces.",
} as const;

export const SOCIAL_LINKS = {
  github: "https://github.com/IshakQuresheeAkib",
  linkedin: "https://linkedin.com/in/ishak-qureshee-akib",
  facebook: "https://www.facebook.com/AkibIshak",
} as const;

export const EXTERNAL_URLS = {
  resume:
    "https://www.dropbox.com/scl/fi/5t5b4xapf2ktardww479f/Akib_software_developer.pdf?rlkey=3o3kso6hfme7fjj8oio7dcroo&st=3seeh8rm&dl=1",
} as const;

export const INTRO_VIDEO = {
  title: "Quick Intro — Ishak Qureshee Akib",
  badge: "INTRO",
  caption: "Watch intro",
  posterSrc: "/images/intro-video-poster.jpg",
  driveUrl:
    "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/view?usp=drivesdk",
  embedUrl:
    "https://drive.google.com/file/d/1eGGuQ9661jpD8x-7YZ-ZsP9JEddmcKRM/preview",
} as const;

export const getEmailJSConfig = () => ({
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "",
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "",
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "",
});

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "freelance",
    title: "Freelance Web Developer and Business Development",
    organization: "Freelance",
    period: "Jan 2026 – Present",
    highlights: [
      "Found web app leads through referrals, LinkedIn, and walk-ins, and gave demos to 5+ prospective clients.",
      "Prepared 10+ proposals and negotiated scope, pricing, and terms. Four became paid projects, including MINAN and Salt & Ember.",
    ],
  },
  {
    id: "lexaeon",
    title: "Front-End Developer",
    organization: "Lexaeon",
    location: "NY, USA (Remote)",
    period: "June 2024 – Jan 2026",
    summary:
      "Built responsive Next.js, TypeScript, and custom WordPress applications remotely with NY design and backend teams.",
    highlights: [
      "Converted Figma designs into responsive, pixel-perfect, production-ready web applications using Next.js and TypeScript.",
      "Built and maintained scalable front-end features with a strong focus on performance, maintainability, and cross-browser compatibility.",
      "Collaborated remotely with design and backend engineers, participating actively in code reviews and quality standards.",
      "Created custom WordPress themes engineered around accessibility and SEO best practices.",
    ],
  },
  {
    id: "community-care-worker",
    title: "Customer Service Advisor",
    organization: "Community Care Worker Limited",
    location: "Staffordshire, England (Remote, UK time zone)",
    period: "Nov 2022 – Aug 2023",
    highlights: [
      "Served as the main contact for UK clients, families, and care workers, handling service queries and missed visits.",
      "Coordinated daily shifts and transport for about 15 care workers serving around 40 patients.",
      "Monitored daily care and checked records of medication, bowel movements, and patient health in the internal care-chart system.",
      "Escalated health concerns to the NHS and worked with pharmacies to arrange medication refills and deliveries.",
      "Tracked visits, patient conditions, operational updates, and follow-ups in Google Sheets.",
    ],
  },
];

export const ENGINEERING_HIGHLIGHTS: EngineeringHighlight[] = [
  {
    id: "lexaeon-figma-nextjs",
    label: "Figma to Production Next.js",
    projectAttribution: "Lexaeon · NY Agency (Remote)",
    roleContext: "Front-End Developer · June 2024 – Jan 2026",
    quote:
      "Translated complex Figma systems into responsive Next.js and TypeScript applications across 1.5+ years of remote collaboration with US-based designers and backend engineers—maintaining code-review quality, cross-browser reliability, and accessible custom WordPress themes.",
    metricBadge: "1.5+ Yrs Remote",
    iconKey: "layers",
  },
  {
    id: "minan-pg-migration",
    label: "MongoDB to PostgreSQL / Drizzle",
    projectAttribution: "MINAN · Nationwide Apparel Commerce",
    roleContext: "Full-Stack Architecture & Migration",
    quote:
      "Migrated MINAN's data layer from MongoDB/Mongoose to PostgreSQL with Drizzle ORM to guarantee strict relational integrity across inventory, order status workflows, invoice printing, and tokenized bKash delivery-fee verification across 64 districts.",
    metricBadge: "Relational Integrity",
    iconKey: "database",
  },
  {
    id: "salt-ember-checkout",
    label: "Resilient COD Checkout & Operations",
    projectAttribution: "Salt & Ember · Restaurant Platform",
    roleContext: "Next.js 16 · Express · PostgreSQL 16 · Docker",
    quote:
      "Engineered server-verified store hours, minimum order rules, Cloudflare Turnstile bot protection, and idempotent request keys so retried checkouts never create duplicate kitchen orders—paired with Telegram order alerts and nightly R2 PostgreSQL backups.",
    metricBadge: "Idempotent Orders",
    iconKey: "shield",
  },
  {
    id: "minan-perf-seo",
    label: "Web Performance & Technical SEO",
    projectAttribution: "MINAN · Storefront Engineering",
    roleContext: "Core Web Vitals & Search Discovery",
    quote:
      "Paired Next.js 16 and React 19 with the Speculation Rules API for instant route prerendering, layout skeletons to prevent cumulative layout shift, responsive Cloudinary media transforms, Schema.org JSON-LD, dynamic metadata, and public llms.txt discovery.",
    metricBadge: "CLS & SEO Hardened",
    iconKey: "gauge",
  },
  {
    id: "concord-rbac-stripe",
    label: "Role-Based Dashboards & Stripe",
    projectAttribution: "Concord · Full-Stack MERN Platform",
    roleContext: "JWT Authentication & RBAC",
    quote:
      "Architected separate Admin and User dashboards protected by JWT-secured role-based access control, advanced multi-criteria filtering by location, age, and gender, and Stripe checkout for verified contact requests.",
    metricBadge: "JWT RBAC + Stripe",
    iconKey: "globe",
  },
];

export const FAQ_DATA: FaqItem[] = [
  {
    id: "faq-roles",
    question: "What kind of roles or projects are you currently open to?",
    answer:
      "I am open to onsite/remote for roles where i can provide technical solution and provide business solution with my expertise (Next.js, React, TypeScript, Node.js/Express, PostgreSQL) as well as end-to-end freelance commerce and web application builds.",
  },
  {
    id: "faq-remote",
    question: "Have you worked remotely with international teams before?",
    answer:
      "Yes. From June 2024 to January 2026, I worked remotely as a Front-End Developer for Lexaeon, a software agency based in New York, USA—collaborating asynchronously across time zones with designers, backend engineers, and PR code reviews.",
  },
  {
    id: "faq-stack",
    question: "What is your core production tech stack?",
    answer:
      "On the front end I build primarily with Next.js 16, React 19, TypeScript, Tailwind CSS, and Zustand. On the back end I use Node.js, Express.js, PostgreSQL with Drizzle ORM, MongoDB, and Supabase—deployed with Docker Compose, Nginx, Cloudinary, and Linux VPS infrastructure.",
  },
  {
    id: "faq-fullstack",
    question: "Do you handle both UI engineering and backend deployment?",
    answer:
      "Yes. Beyond pixel-accurate UI implementation and web performance, I have designed database schemas, integrated payment gateways (Stripe and tokenized bKash), built staff operations dashboards, configured Meta Conversions API, and managed Docker/VPS deployments with automated backups.",
  },
  {
    id: "faq-contact",
    question: "What is the fastest way to reach you?",
    answer:
      "You can use the Get in Touch button at the top or bottom of this page or email me directly at Akibqureshee11@gmail.com. I typically respond within 24 hours.",
  },
];
