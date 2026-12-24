import { TimelineDial } from "@/components/ui/avara-timeline-dial";
import { EXPERIENCE } from "@/lib/constants";

export default function ExperienceSection(): React.ReactElement {
  return (
    <section
      id="experience"
      className="relative w-full bg-surface-dark px-[5vw] pt-10 pb-20 sm:py-24 lg:px-[4vw] lg:py-32"
      aria-labelledby="experience-heading"
    >
      <div className="mx-auto max-w-[1440px]">
        <h2
          id="experience-heading"
          className="text-[clamp(2.1rem,8.8vw,2.85rem)] leading-[1.12] font-medium tracking-[-0.03em] text-white md:text-[clamp(2.9rem,6.8vw,4.2rem)] lg:text-[clamp(3.3rem,4.8vw,5rem)]"
        >
          Experience
        </h2>
        <div className="mt-5 sm:mt-12 lg:mt-16">
          <TimelineDial items={EXPERIENCE} />
        </div>
      </div>
    </section>
  );
}
