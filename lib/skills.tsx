import type { ReactElement } from "react";
import {
  SiCloudinary,
  SiCloudflare,
  SiDocker,
  SiDrizzle,
  SiExpress,
  SiFigma,
  SiFirebase,
  SiGit,
  SiGithub,
  SiGreensock,
  SiJavascript,
  SiMongodb,
  SiNextdotjs,
  SiNginx,
  SiNodedotjs,
  SiPostgresql,
  SiReact,
  SiStripe,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiWordpress,
} from "react-icons/si";
import { FaUserShield } from "react-icons/fa";

export interface SkillEntry {
  name: string;
  icon: ReactElement;
}

export interface SkillCapabilityCard {
  id: string;
  title: string;
  skills: SkillEntry[];
}

export interface TechCrestItem {
  id: string;
  name: string;
  icon: ReactElement;
}

export const SKILL_CAPABILITIES: SkillCapabilityCard[] = [
  {
    id: "frontend",
    title: "Frontend & UI Systems",
    skills: [
      { name: "Next.js 16", icon: <SiNextdotjs aria-hidden="true" /> },
      { name: "React 19", icon: <SiReact aria-hidden="true" /> },
      { name: "TypeScript", icon: <SiTypescript aria-hidden="true" /> },
      { name: "JavaScript", icon: <SiJavascript aria-hidden="true" /> },
      { name: "Tailwind CSS", icon: <SiTailwindcss aria-hidden="true" /> },
      { name: "GSAP", icon: <SiGreensock aria-hidden="true" /> },
      { name: "Zustand", icon: <SiReact aria-hidden="true" /> },
    ],
  },
  {
    id: "backend-data",
    title: "Backend & Databases",
    skills: [
      { name: "Node.js", icon: <SiNodedotjs aria-hidden="true" /> },
      { name: "Express.js", icon: <SiExpress aria-hidden="true" /> },
      { name: "PostgreSQL", icon: <SiPostgresql aria-hidden="true" /> },
      { name: "Drizzle ORM", icon: <SiDrizzle aria-hidden="true" /> },
      { name: "MongoDB", icon: <SiMongodb aria-hidden="true" /> },
      { name: "Supabase", icon: <SiSupabase aria-hidden="true" /> },
    ],
  },
  {
    id: "commerce-auth",
    title: "Payments, Auth & Security",
    skills: [
      { name: "Stripe", icon: <SiStripe aria-hidden="true" /> },
      { name: "bKash API", icon: <FaUserShield aria-hidden="true" /> },
      { name: "JWT & RBAC", icon: <FaUserShield aria-hidden="true" /> },
      { name: "NextAuth", icon: <FaUserShield aria-hidden="true" /> },
      { name: "Turnstile", icon: <SiCloudflare aria-hidden="true" /> },
      { name: "Firebase", icon: <SiFirebase aria-hidden="true" /> },
    ],
  },
  {
    id: "devops-cms",
    title: "Infrastructure, Media & CMS",
    skills: [
      { name: "Docker", icon: <SiDocker aria-hidden="true" /> },
      { name: "Nginx", icon: <SiNginx aria-hidden="true" /> },
      { name: "Cloudinary", icon: <SiCloudinary aria-hidden="true" /> },
      { name: "Cloudflare R2", icon: <SiCloudflare aria-hidden="true" /> },
      { name: "WordPress", icon: <SiWordpress aria-hidden="true" /> },
      { name: "Git & GitHub", icon: <SiGithub aria-hidden="true" /> },
      { name: "Figma", icon: <SiFigma aria-hidden="true" /> },
    ],
  },
];

export const CORE_TECH_CRESTS: TechCrestItem[] = [
  { id: "nextjs", name: "Next.js", icon: <SiNextdotjs aria-hidden="true" /> },
  { id: "react", name: "React", icon: <SiReact aria-hidden="true" /> },
  { id: "typescript", name: "TypeScript", icon: <SiTypescript aria-hidden="true" /> },
  { id: "tailwind", name: "Tailwind CSS", icon: <SiTailwindcss aria-hidden="true" /> },
  { id: "nodejs", name: "Node.js", icon: <SiNodedotjs aria-hidden="true" /> },
  { id: "express", name: "Express.js", icon: <SiExpress aria-hidden="true" /> },
  { id: "postgresql", name: "PostgreSQL", icon: <SiPostgresql aria-hidden="true" /> },
  { id: "drizzle", name: "Drizzle ORM", icon: <SiDrizzle aria-hidden="true" /> },
  { id: "mongodb", name: "MongoDB", icon: <SiMongodb aria-hidden="true" /> },
  { id: "docker", name: "Docker", icon: <SiDocker aria-hidden="true" /> },
  { id: "gsap", name: "GSAP", icon: <SiGreensock aria-hidden="true" /> },
  { id: "git", name: "Git", icon: <SiGit aria-hidden="true" /> },
];
