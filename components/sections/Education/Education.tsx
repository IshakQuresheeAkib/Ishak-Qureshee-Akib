import Title from "@/components/ui/Title/Title";
import { EDUCATION_DATA, EducationItem } from "@/lib/constants";

export default function Education(): React.ReactElement {
  return (
    <section className="deferred-section scroll-section max-w-6xl mx-auto py-12 sm:py-9 lg:py-12 px-4 sm:px-6 lg:px-8" id="education">
      <div className="mx-auto w-fit pb-8 sm:pb-12 lg:pb-16">
        <Title>Education</Title>
      </div>
      <div className="flex flex-wrap gap-6 sm:gap-10 lg:gap-16 xl:gap-20 justify-center text-white">
        {EDUCATION_DATA.map((item) => (
          <EducationCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

interface EducationCardProps {
  item: EducationItem;
}

function EducationCard({ item }: EducationCardProps): React.ReactElement {
  return (
    <div className={`border-b border-white/30 pb-3 sm:pb-4 lg:w-[45%] xl:w-1/3 md:w-3/4 w-full ${
        item.id === 4 ? "self-start" : "" }`}>
      <small className="text-white/60 text-xs sm:text-sm 3xl:text-base">{item.period}</small>
      <h3 className="text-base sm:text-lg lg:text-xl 3xl:text-2xl font-bold leading-snug">{item.title}</h3>
      <p className="text-white/80 text-sm sm:text-base 3xl:text-lg">- {item.institution}</p>
    </div>
  );
}
