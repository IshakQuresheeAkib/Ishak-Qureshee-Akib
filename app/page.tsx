import HeroSection from "@/components/sections/HeroSection";
import PortfolioSection from "@/components/sections/PortfolioSection";
import AboutSection from "@/components/sections/AboutSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import HighlightsSection from "@/components/sections/HighlightsSection";
import BlogSection from "@/components/sections/BlogSection";
import FaqSection from "@/components/sections/FaqSection";
import { PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/constants";

export default function HomePage(): React.ReactElement {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PERSONAL_INFO.fullName,
    alternateName: ["Akib", "Qureshee"],
    jobTitle: "Full stack Developer",
    email: `mailto:${PERSONAL_INFO.email}`,
    url: "https://ishak-qureshee-akib.netlify.app",
    image: {
      "@type": "ImageObject",
      url: "https://ishak-qureshee-akib.netlify.app/images/ishak-profile.png",
      width: 1024,
      height: 1024,
    },
    sameAs: [SOCIAL_LINKS.github, SOCIAL_LINKS.linkedin, SOCIAL_LINKS.facebook],
    knowsAbout: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Express.js",
      "PostgreSQL",
      "Drizzle ORM",
      "MongoDB",
      "Docker",
      "Front-End Development",
      "Full-Stack Web Development",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroSection />
      <PortfolioSection />
      <AboutSection />
      <ExperienceSection />
      <HighlightsSection />
      <BlogSection />
      <FaqSection />
    </>
  );
}
