import { Mail } from "lucide-react";
import { FaFacebookF, FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/constants";

const SOCIAL_ITEMS = [
  { label: "GitHub", href: SOCIAL_LINKS.github, icon: FaGithub },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, icon: FaLinkedinIn },
  { label: "Facebook", href: SOCIAL_LINKS.facebook, icon: FaFacebookF },
];

const HERO_ITEMS = [
  ...SOCIAL_ITEMS,
  { label: "Email", href: `mailto:${PERSONAL_INFO.email}`, icon: Mail },
];

export default function SocialLinks({ hero = false }: { hero?: boolean }) {
  const items = hero ? HERO_ITEMS : SOCIAL_ITEMS;
  return (
    <div className={hero ? "hero-social-links grid w-fit grid-cols-4 gap-2 lg:gap-3.5" : "flex gap-3.5"}>
      {items.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={label}
          className={`pressable group relative flex items-center justify-center overflow-hidden rounded-full border border-white/25 text-white transition-transform duration-300 ${hero ? "size-10 lg:size-12" : "size-11 sm:size-12"}`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 scale-0 rounded-full bg-brand-gradient transition-transform duration-300 ease-in-out group-hover:scale-100"
          />
          <Icon
            className={`relative z-10 transition-colors duration-300 group-hover:text-[#060807] ${hero ? "size-3.5 lg:size-4" : "size-4"}`}
            aria-hidden="true"
          />
        </a>
      ))}
    </div>
  );
}
