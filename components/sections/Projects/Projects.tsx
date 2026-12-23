import Title from "@/components/ui/Title/Title";
import { PROJECTS_DATA } from "@/lib/projects";
import ProjectCard from "@/components/ui/ProjectCard/ProjectCard";
import { getProjectStackStyle } from "@/lib/projectStack";

export default function Projects(): React.ReactElement {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative mx-auto max-w-6xl scroll-mt-20 py-16 sm:py-24 lg:py-32"
    >
      <div className="mb-10 flex justify-center sm:mb-14 lg:mb-16">
        <Title id="projects-heading">Projects</Title>
      </div>

      <div className="project-card-list relative flex w-full flex-col items-center gap-10 px-2 sm:gap-14 sm:px-4 lg:gap-20 lg:px-0">
        {PROJECTS_DATA.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            stackStyle={getProjectStackStyle(index)}
          />
        ))}
      </div>
    </section>
  );
}
