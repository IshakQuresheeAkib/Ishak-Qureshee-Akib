import Image from "next/image";
import { HiOutlineExternalLink } from "react-icons/hi";
import { FaGithub } from "react-icons/fa";
import type { Project } from "@/lib/projects";
import type { ProjectStackStyle } from "@/lib/projectStack";
import type { CSSProperties } from "react";
import TechIconList from "./TechIconList";

type ProjectCardCssProperties = CSSProperties & {
  "--project-card-top-offset": string;
  "--project-card-z-index": number;
};

interface ProjectCardProps {
  project: Project;
  index: number;
  stackStyle: ProjectStackStyle;
}

export default function ProjectCard({
  project,
  index,
  stackStyle,
}: ProjectCardProps): React.ReactElement {
  const titleId = `project-${project.id}-title`;
  const cssVariables: ProjectCardCssProperties = {
    "--project-card-top-offset": `${stackStyle.topOffset}px`,
    "--project-card-z-index": stackStyle.zIndex,
  };

  return (
    <div
      data-project-stage={index}
      className="project-card-stage relative flex w-full items-start justify-center"
      style={cssVariables}
    >
      <article
        aria-labelledby={titleId}
        data-project-card={project.id}
        className="project-card-stack-surface relative isolate grid w-full origin-top grid-cols-1 overflow-hidden rounded-3xl border border-blue-300/20 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 shadow-[0_28px_80px_rgba(2,8,23,0.45)] lg:grid-cols-2"
      >
          <div className="project-card-image-wrapper relative mt-3 aspect-[16/10] w-[calc(100%-1.5rem)] max-w-[640px] justify-self-center overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 shadow-xl sm:mt-5 sm:w-[calc(100%-2.5rem)] lg:my-6 lg:ml-6 lg:mr-0 lg:w-[calc(100%-1.5rem)]">
            <div className="absolute inset-0">
              <Image
                src={project.image}
                alt={`Screenshot of the ${project.title} project`}
                fill
                sizes="(max-width: 1023px) min(640px, calc(100vw - 4rem)), 552px"
                loading="lazy"
                className="project-card-image object-cover object-top"
                quality={75}
              />
            </div>
          </div>

          <div className="relative z-10 flex min-w-0 flex-col p-5 sm:p-7 lg:p-10">
            <header className="mb-7">
              <div className="mb-3 flex items-center gap-4">
                <h3
                  id={titleId}
                  className="text-2xl font-extrabold tracking-tight text-white drop-shadow-md sm:text-3xl lg:text-4xl"
                >
                  {project.title}
                </h3>
                <div aria-hidden="true" className="h-px flex-1 bg-blue-300/50" />
              </div>
              <p className="text-sm font-light leading-7 text-slate-200 sm:text-base">
                {project.description}
              </p>
            </header>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-300 sm:text-sm">
                Core features
              </h4>
              <ul className="flex flex-col gap-2.5">
                {project.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm leading-6 text-slate-100">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300 shadow-[0_0_8px_rgba(147,197,253,0.8)]"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
              {project.techStack.frontend.length > 0 && (
                <TechIconList techs={project.techStack.frontend} label="Frontend" />
              )}
              {project.techStack.backend.length > 0 && (
                <TechIconList techs={project.techStack.backend} label="Backend" />
              )}
              {project.techStack.database.length > 0 && (
                <TechIconList techs={project.techStack.database} label="Database" />
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card-link inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                aria-label={`View live site for ${project.title}`}
              >
                <HiOutlineExternalLink aria-hidden="true" className="text-lg" />
                Live site
              </a>
              {project.clientRepo && (
                <a
                  href={project.clientRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-card-link inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-slate-400 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  aria-label={`View client repository for ${project.title}`}
                >
                  <FaGithub aria-hidden="true" className="text-lg" />
                  Client repo
                </a>
              )}
              {project.serverRepo && (
                <a
                  href={project.serverRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-card-link inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-slate-400 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  aria-label={`View server repository for ${project.title}`}
                >
                  <FaGithub aria-hidden="true" className="text-lg" />
                  Server repo
                </a>
              )}
            </div>
          </div>
      </article>
    </div>
  );
}
