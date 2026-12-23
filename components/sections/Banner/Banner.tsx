import { FaCloudDownloadAlt, FaGithub, FaLinkedin, FaFacebook } from "react-icons/fa";
import CustomButton from "@/components/ui/CustomButton/CustomButton";
import AnimatedAvatar from "@/components/sections/Banner/AnimatedAvatar/AnimatedAvatar";
import SocialIconButton from "@/components/sections/Banner/SocialIconButton/SocialIconButton";
import { SOCIAL_LINKS, EXTERNAL_URLS } from "@/lib/constants";
import ScrollDown from "./ScrollDown/ScrollDown";

const HERO_ROLE = "Front-End Developer";

const SOCIAL_ICONS = [
  {
    icon: FaGithub,
    href: SOCIAL_LINKS.github,
    variant: "github" as const,
    ariaLabel: "Visit GitHub Profile",
  },
  {
    icon: FaLinkedin,
    href: SOCIAL_LINKS.linkedin,
    variant: "linkedin" as const,
    ariaLabel: "Visit LinkedIn Profile",
  },
  {
    icon: FaFacebook,
    href: SOCIAL_LINKS.facebook,
    variant: "facebook" as const,
    ariaLabel: "Visit Facebook Profile",
  },
];

export default function Banner(): React.ReactElement {
  return (
    <section
      id="banner"
      className="scroll-section relative flex min-h-svh flex-col items-center justify-center gap-5 pt-14 pb-10 sm:gap-8 sm:pt-24 sm:pb-12 lg:min-h-screen lg:flex-row lg:gap-0 lg:pt-[calc(200px-15vh)] lg:pb-0 max-w-[96%] lg:max-w-[90%] xl:max-w-[88%] 2xl:max-w-9/12 3xl:max-w-9/12 mx-auto mb-14 lg:mb-0"
    >
      <div>
        <p className="text-3xl 3xl:text-5xl font-bold text-white"> Hi! I&apos;m </p>
        <h1 className="my-4 text-3xl font-auto_wide font-extrabold uppercase text-white sm:text-4xl xl:my-5 xl:text-5xl 3xl:text-6xl"
          style={{ textShadow: "0 .2ch 10px oklch(10% .2 320), 0 -2px 0 oklch(98% .05 320)" }}>
          Ishak Qureshee Akib
        </h1>
        <div className="flex items-center gap-2 3xl:gap-4 xl:mt-9 3xl:mt-11">
          <p className="whitespace-nowrap text-xl font-bold text-white sm:text-3xl 3xl:text-5xl">I&apos;m a</p>
          <span className="text-xl font-bold text-[#65c1ff] sm:text-3xl 3xl:text-5xl">
            {HERO_ROLE}
          </span>
        </div>
          <p className="mt-2 text-sm text-white/80 sm:max-w-4/5 2xl:text-lg 3xl:mt-5 3xl:text-2xl 3xl:leading-10">I build scalable, high-performance web applications with the MERN stack. I focus on accessible interfaces, thoughtful user experiences, and maintainable front-end architecture.</p>
          <ul className="my-6 flex w-fit gap-3 sm:my-7 sm:gap-5">
            {SOCIAL_ICONS.map((social) => (
              <SocialIconButton
                key={social.variant}
                icon={social.icon}
                href={social.href}
                variant={social.variant}
                ariaLabel={social.ariaLabel}
              />
            ))}
          </ul>
          <CustomButton
            before={<FaCloudDownloadAlt className="text-base sm:text-xl 3xl:text-4xl" aria-hidden="true" />}
            content="Download Resume"
            href={EXTERNAL_URLS.resume}
            target="_blank"
            rel="noopener noreferrer"
          />
      </div>

      <div className="flex justify-center items-center shrink-0">
        <AnimatedAvatar src="/profile_small.png" alt="Portrait of Ishak Qureshee Akib" priority />
      </div>
      <ScrollDown />
    </section>
  );
}
