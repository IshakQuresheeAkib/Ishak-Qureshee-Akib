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
    <div className={hero ? "grid w-fit grid-cols-4 gap-2 max-[540px]:portrait:grid-cols-2 sm:gap-3.5" : "flex gap-3.5"}>
      {items.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={label}
          className="pressable group relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/25 text-white transition-transform duration-300 sm:h-12 sm:w-12"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 scale-0 rounded-full bg-white transition-transform duration-300 ease-in-out group-hover:scale-100"
          />
          <Icon
            className="relative z-10 h-4 w-4 transition-colors duration-300 group-hover:text-[#070707]"
            aria-hidden="true"
          />
        </a>
      ))}
    </div>
  );
}
