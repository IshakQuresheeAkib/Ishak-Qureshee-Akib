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
      { name: "Next.js 16", icon: <SiNextdotjs color="#FFFFFF" aria-hidden="true" /> },
      { name: "React 19", icon: <SiReact color="#61DAFB" aria-hidden="true" /> },
      { name: "TypeScript", icon: <SiTypescript color="#3178C6" aria-hidden="true" /> },
      { name: "JavaScript", icon: <SiJavascript color="#F7DF1E" aria-hidden="true" /> },
      { name: "Tailwind CSS", icon: <SiTailwindcss color="#06B6D4" aria-hidden="true" /> },
      { name: "GSAP", icon: <SiGreensock color="#88CE02" aria-hidden="true" /> },
      { name: "Zustand", icon: <SiReact color="#A47764" aria-hidden="true" /> },
    ],
  },
  {
    id: "backend-data",
    title: "Backend & Databases",
    skills: [
      { name: "Node.js", icon: <SiNodedotjs color="#5FA04E" aria-hidden="true" /> },
      { name: "Express.js", icon: <SiExpress color="#FFFFFF" aria-hidden="true" /> },
      { name: "PostgreSQL", icon: <SiPostgresql color="#4169E1" aria-hidden="true" /> },
      { name: "Drizzle ORM", icon: <SiDrizzle color="#C5F74F" aria-hidden="true" /> },
      { name: "MongoDB", icon: <SiMongodb color="#47A248" aria-hidden="true" /> },
      { name: "Supabase", icon: <SiSupabase color="#3FCF8E" aria-hidden="true" /> },
    ],
  },
  {
    id: "commerce-auth",
    title: "Payments, Auth & Security",
    skills: [
      { name: "Stripe", icon: <SiStripe color="#635BFF" aria-hidden="true" /> },
      { name: "bKash API", icon: <FaUserShield color="#E2136E" aria-hidden="true" /> },
      { name: "JWT & RBAC", icon: <FaUserShield color="#FFFFFF" aria-hidden="true" /> },
      { name: "NextAuth", icon: <FaUserShield color="#8B5CF6" aria-hidden="true" /> },
      { name: "Turnstile", icon: <SiCloudflare color="#F38020" aria-hidden="true" /> },
      { name: "Firebase", icon: <SiFirebase color="#FFCA28" aria-hidden="true" /> },
    ],
  },
  {
    id: "devops-cms",
    title: "Infrastructure, Media & CMS",
    skills: [
      { name: "Docker", icon: <SiDocker color="#2496ED" aria-hidden="true" /> },
      { name: "Nginx", icon: <SiNginx color="#009639" aria-hidden="true" /> },
      { name: "Cloudinary", icon: <SiCloudinary color="#3448C5" aria-hidden="true" /> },
      { name: "Cloudflare R2", icon: <SiCloudflare color="#F38020" aria-hidden="true" /> },
      { name: "WordPress", icon: <SiWordpress color="#21759B" aria-hidden="true" /> },
      { name: "Git & GitHub", icon: <SiGithub color="#FFFFFF" aria-hidden="true" /> },
      { name: "Figma", icon: <SiFigma color="#F24E1E" aria-hidden="true" /> },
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
