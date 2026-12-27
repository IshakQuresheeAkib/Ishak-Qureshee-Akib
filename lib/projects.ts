export interface ProjectGalleryItem {
  src: string;
  alt: string;
  label: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  overview: string;
  features: string[];
  image: string;
  gallery: ProjectGalleryItem[];
  liveUrl?: string;
  liveLabel?: string;
  clientRepo?: string;
  serverRepo?: string;
  statusNote?: string;
  techStack: {
    frontend: string[];
    backend: string[];
    database: string[];
    infrastructure?: string[];
  };
}

export const PROJECTS_DATA: Project[] = [
  {
    id: 1,
    slug: "minan",
    title: "MINAN",
    category: "Nationwide Apparel Commerce · Next.js 16 & PostgreSQL",
    shortDescription:
      "Built directly with the brand owner in Sylhet to convert a physical clothing retail store into a live nationwide platform shipping to all 64 districts. Covering requirement analysis, user journey design, full-stack engineering, technical SEO, web performance, and Linux VPS deployment.",
    overview:
      "Built directly with the brand owner in Sylhet to convert a physical clothing retail concept into a live nationwide commerce platform—covering requirement analysis, user journey design, full-stack engineering, technical SEO, web performance, and Linux VPS deployment.",
    features: [
      "Migrated backend persistence from MongoDB/Mongoose to PostgreSQL with Drizzle ORM for strict relational inventory and order integrity.",
      "Integrated tokenized bKash checkout requiring advance delivery-fee verification to curb return fraud on cash-on-delivery orders.",
      "Optimized mobile speed with Speculation Rules API prerendering, anti-CLS layout skeletons, and responsive Cloudinary media.",
      "Implemented Schema.org JSON-LD, dynamic metadata, public llms.txt discovery, and server-side Meta Conversions API (CAPI) with event deduplication.",
      "Built an internal staff dashboard for real-time inventory management, order processing, and invoice printing.",
    ],
    image: "/images/projects/minan-showcase.png",
    gallery: [
      {
        src: "/images/projects/minan-showcase.png",
        alt: "MINAN multi-device showcase displaying storefront, admin dashboard, and mobile product view",
        label: "Multi-Device Overview",
      },
      {
        src: "/images/projects/minan-dashboard.png",
        alt: "MINAN staff analytics dashboard showing order overview chart and sample test orders",
        label: "Staff Dashboard",
      },
      {
        src: "/images/projects/minan-catalog.png",
        alt: "MINAN featured categories storefront with apparel grid and pricing",
        label: "Storefront Catalog",
      },
    ],
    liveUrl: "https://www.minanclothing.com/",
    liveLabel: "Explore",
    statusNote:
      "Sanitized Case Study · Private Repository (Live storefront undergoing maintenance)",
    techStack: {
      frontend: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS",
        "Zustand",
      ],
      backend: ["Express.js", "Drizzle ORM", "bKash API", "Meta CAPI"],
      database: ["PostgreSQL"],
      infrastructure: ["Cloudinary", "Linux VPS"],
    },
  },
  {
    id: 2,
    slug: "salt-and-ember",
    title: "Salt & Ember",
    category: "Restaurant COD Ordering Platform.",
    shortDescription:
      "A full-stack restaurant ordering platform, real-time menu management, and kitchen order operations platform in Sylhet.",
    overview:
      "A full-stack restaurant ordering platform and dining showcase for Salt & Ember in Sylhet, Bangladesh. Pairs the custom Next.js 16 with an Express.js, PostgreSQL 16, and Drizzle ORM backend packaged via Docker Compose behind Nginx and Certbot.",
    features: [
      "Staff dashboard controls prices, portion sizes, availability, and signed Cloudinary dish uploads while refreshing storefront cache automatically.",
      "Server-enforced store hours, minimum order rules, authoritative fee calculations, Cloudflare Turnstile bot protection, and idempotent request keys preventing duplicate orders.",
      "Customer order tracking via order code and phone number, paired with instant Telegram alerts for kitchen staff and separate cash-collection logging.",
      "Dashboard analytics for revenue, Sylhet delivery zones, and top-selling dishes, backed by scheduled nightly PostgreSQL backups to Cloudflare R2.",
    ],
    image: "/images/projects/salt-ember-showcase.png",
    gallery: [
      {
        src: "/images/projects/salt-ember-showcase.png",
        alt: "Salt & Ember storefront, mobile menu, and tablet kitchen operations dashboard",
        label: "Platform Overview",
      },
      {
        src: "/images/projects/salt-ember-hero.jpg",
        alt: "Salt & Ember dark homepage hero with category rail",
        label: "Storefront Hero",
      },
      {
        src: "/images/projects/salt-ember-menu.jpg",
        alt: "Salt & Ember interactive dish catalog with search and category filters",
        label: "Dish Catalog",
      },
      {
        src: "/images/projects/salt-ember-flipbook.jpg",
        alt: "Salt & Ember fanned interactive menu showcase",
        label: "Interactive Menu",
      },
    ],
    liveUrl: "https://salt-ember.vercel.app/",
    liveLabel: "Explore",
    statusNote: "Public Storefront Live · Dashboard shown with sample records",
    techStack: {
      frontend: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS"],
      backend: [
        "Express.js",
        "Drizzle ORM",
        "Cloudflare Turnstile",
        "Telegram Alerts",
      ],
      database: ["PostgreSQL 16"],
      infrastructure: [
        "Docker Compose",
        "Nginx",
        "Cloudinary",
        "Cloudflare R2",
      ],
    },
  },
  {
    id: 3,
    slug: "concord",
    title: "Concord",
    category: "Full-Stack MERN Platform · RBAC & Stripe",
    shortDescription:
      "Responsive matrimony platform with JWT-secured role-based dashboards, multi-criteria filtering, and Stripe checkout.",
    overview:
      "A full-stack MERN application built around secure role separation between administrators and registered members, featuring advanced profile filtering and monetized contact-request workflows via Stripe.",
    features: [
      "Stripe payment integration handling verified contact-request unlocks.",
      "JWT-protected Role-Based Access Control (RBAC) powering distinct Admin and User dashboards.",
      "Advanced multi-parameter filtering across location, age range, and gender.",
    ],
    image: "/images/projects/concord-showcase.jpg",
    gallery: [
      {
        src: "/images/projects/concord-showcase.jpg",
        alt: "Concord matrimony web platform showcase screenshot",
        label: "Platform Preview",
      },
    ],
    liveUrl: "https://concord-matrimony.web.app/",
    liveLabel: "Live Demo",
    clientRepo: "https://github.com/IshakQuresheeAkib/concord",
    serverRepo: "https://github.com/IshakQuresheeAkib/concord-server",
    techStack: {
      frontend: ["React", "Tailwind CSS"],
      backend: ["Node.js", "Express.js", "JWT", "Stripe"],
      database: ["MongoDB"],
    },
  },
];

export const HERO_MARQUEE_MEDIA = {
  columnOne: [
    {
      src: "/images/projects/minan-showcase.png",
      alt: "MINAN commerce platform preview",
    },
    {
      src: "/images/projects/salt-ember-hero.jpg",
      alt: "Salt & Ember storefront hero preview",
    },
    {
      src: "/images/projects/minan-dashboard.png",
      alt: "MINAN admin analytics dashboard",
    },
    {
      src: "/images/projects/salt-ember-flipbook.jpg",
      alt: "Salt & Ember interactive menu showcase",
    },
  ],
  columnTwo: [
    {
      src: "/images/projects/salt-ember-showcase.png",
      alt: "Salt & Ember multi-device showcase",
    },
    {
      src: "/images/projects/minan-catalog.png",
      alt: "MINAN apparel storefront catalog",
    },
    {
      src: "/images/projects/salt-ember-menu.jpg",
      alt: "Salt & Ember dish catalog interface",
    },
    {
      src: "/images/projects/concord-showcase.jpg",
      alt: "Concord MERN platform preview",
    },
  ],
} as const;
