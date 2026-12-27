"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { PROJECTS_DATA, type Project } from "@/lib/projects";
import { getPortfolioSnapStep } from "@/lib/motionConfig";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import ProjectCaseStudyModal from "@/components/ui/ProjectCaseStudyModal";
import PillButton from "@/components/ui/PillButton";

export default function PortfolioSection(): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const deckStageRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const deckTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { scrollToTarget } = useSmoothScroll();

  useGSAP(
    () => {
      const section = sectionRef.current;
      const clip = clipRef.current;
      const stage = deckStageRef.current;
      const progressLine = progressLineRef.current;
      if (!section || !clip || !stage) return;

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // 1. Separate curved ellipse transition ScrollTrigger
      if (!prefersReduced) {
        gsap.fromTo(
          clip,
          {
            yPercent: -55,
            clipPath: "ellipse(150% 100% at 50% 100%)",
          },
          {
            yPercent: 0,
            clipPath: "ellipse(60% 100% at 50% 100%)",
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "top 15%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      // 2. Responsive 3-project snapped deck ScrollTrigger across mobile, tablet, and desktop
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 320px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)",
        () => {
          const count = PROJECTS_DATA.length;
          const snapStep = getPortfolioSnapStep(count);

          cardRefs.current.forEach((card, idx) => {
            if (!card) return;
            gsap.set(card, {
              yPercent: idx === 0 ? 0 : 105,
              filter: "brightness(1)",
            });
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
              snap: {
                snapTo: snapStep,
                duration: { min: 0.2, max: 0.55 },
                ease: "power1.inOut",
              },
              onUpdate: (self) => {
                const nextIdx = Math.min(
                  count - 1,
                  Math.max(0, Math.round(self.progress * (count - 1))),
                );
                setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
              },
            },
          });

          deckTriggerRef.current = tl.scrollTrigger ?? null;

          if (progressLine) {
            tl.fromTo(
              progressLine,
              { scaleY: 0 },
              { scaleY: 1, duration: count - 1, ease: "none" },
              0,
            );
          }

          for (let i = 0; i < count - 1; i += 1) {
            const outgoing = cardRefs.current[i];
            const incoming = cardRefs.current[i + 1];
            if (outgoing) {
              tl.to(outgoing, { filter: "brightness(0.32)", duration: 1, ease: "power2.inOut" }, i);
            }
            if (incoming) {
              tl.to(incoming, { yPercent: 0, duration: 1, ease: "power2.inOut" }, i);
            }
          }

          return () => {
            deckTriggerRef.current = null;
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  const jumpToProject = (index: number): void => {
    const trigger = deckTriggerRef.current;
    if (trigger) {
      const ratio = PROJECTS_DATA.length > 1 ? index / (PROJECTS_DATA.length - 1) : 0;
      const targetScroll = trigger.start + (trigger.end - trigger.start) * ratio;
      scrollToTarget(targetScroll, { immediate: true });
      requestAnimationFrame(() => {
        ScrollTrigger.update();
      });
    }
    setActiveIndex(index);
  };

  const activeProject = PROJECTS_DATA[activeIndex] ?? PROJECTS_DATA[0];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full bg-[#060807]"
      aria-labelledby="projects-heading"
    >
      {/* Curved horizon wipe into primary teal showcase */}
      <div
        ref={clipRef}
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mb-px h-[14vh] w-full bg-brand-primary sm:h-[20vh] lg:h-[30vh]"
        style={{ clipPath: "ellipse(150% 100% at 50% 100%)" }}
      />

      {/* Responsive Sticky Pinned Showcase across Mobile, Tablet, and Desktop */}
      <div
        ref={deckStageRef}
        className="sticky-stage-active relative h-[260vh] bg-brand-primary lg:h-[250vh]"
      >
        <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between px-[5vw] pt-16 pb-5 sm:pt-20 sm:pb-8 lg:px-[4vw] lg:py-10">
          <div className="flex items-end justify-between gap-4">
            <h2
              id="projects-heading"
              className="text-[clamp(1.85rem,8vw,2.65rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-white md:text-[clamp(2.5rem,6vw,3.8rem)] lg:text-[clamp(2.8rem,4.8vw,5.2rem)]"
            >
              Selected Work
            </h2>
            <p className="shrink-0 rounded-full border border-white/25 bg-brand-deep/75 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] text-[#E6FAF9] uppercase shadow-sm backdrop-blur-md sm:px-4 sm:text-xs">
              0{activeIndex + 1} / 0{PROJECTS_DATA.length}
            </p>
          </div>

          <div className="my-auto flex w-full flex-col gap-4 sm:gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-[3.5vw]">
            {/* Compact Project Index (stacked above preview on mobile/tablet, left rail on desktop) */}
            <div className="flex flex-col gap-4 lg:col-span-4 lg:gap-6">
              <div className="relative pl-6 sm:pl-7">
                {/* Vertical progress rail */}
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[4px] w-[2px] rounded-full bg-white/25"
                >
                  <div
                    ref={progressLineRef}
                    className="h-full w-full origin-top rounded-full bg-white"
                    style={{ transform: "scaleY(0)" }}
                  />
                </div>

                <div className="flex flex-col gap-2.5 sm:gap-4 lg:gap-8">
                  {PROJECTS_DATA.map((project, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={project.slug}
                        type="button"
                        onClick={() => jumpToProject(idx)}
                        aria-current={isActive ? "step" : undefined}
                        className="group relative flex cursor-pointer flex-col items-start rounded-lg text-left transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute top-1.5 -left-6 h-2.5 w-2.5 rounded-full border-2 transition-all duration-200 sm:top-2 sm:-left-7 ${
                            isActive
                              ? "scale-125 border-white bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.24)]"
                              : "border-white/60 bg-brand-primary group-hover:border-white"
                          }`}
                        />
                        <span
                          className={`text-[clamp(1.05rem,4.6vw,1.35rem)] leading-tight tracking-tight transition-all duration-200 md:text-[clamp(1.35rem,3.2vw,1.75rem)] lg:text-2xl xl:text-[1.9vw] ${
                            isActive
                              ? "font-semibold text-white"
                              : "font-normal text-white/75 group-hover:translate-x-0.5 group-hover:text-white group-hover:underline group-hover:decoration-white/55 group-hover:underline-offset-4"
                          }`}
                        >
                          {project.title}
                        </span>
                        <span
                          className={`mt-1 text-[11px] leading-tight transition-colors duration-200 sm:text-xs ${
                            isActive
                              ? "rounded-full bg-white/95 px-2.5 py-0.5 font-semibold text-brand-deep shadow-xs"
                              : "font-medium text-[#D8FAF9]/85"
                          }`}
                        >
                          {project.category}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop high-contrast dark info dock */}
              <div className="hidden rounded-2xl border border-white/12 bg-[#060807]/92 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.32)] backdrop-blur-md lg:block">
                <p className="text-sm leading-relaxed text-white/90">
                  {activeProject.shortDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <PillButton
                    label="View Case Study"
                    variant="gradient"
                    onClick={() => setSelectedProject(activeProject)}
                    className="min-h-0! gap-2! px-4! py-2! text-xs!"
                  />

                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-brand-accent hover:text-brand-accent"
                    >
                      <span>{activeProject.liveLabel ?? "Live Demo"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}

                  {activeProject.clientRepo && (
                    <a
                      href={activeProject.clientRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${activeProject.title} GitHub repository`}
                      className="pressable inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-brand-accent hover:text-brand-accent"
                    >
                      <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Stacked showcase deck (full-width below index on mobile/tablet, col-span-8 right on desktop) */}
            <div className="relative aspect-[16/10] max-h-[34dvh] w-full overflow-hidden rounded-xl sm:max-h-[42dvh] sm:rounded-2xl lg:col-span-8 lg:max-h-[74dvh]">
              {PROJECTS_DATA.map((project, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={project.slug}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    aria-hidden={!isActive}
                    style={{ zIndex: idx + 1 }}
                    className={`absolute inset-0 overflow-hidden rounded-xl border border-white/12 bg-[#060807] p-1.5 shadow-[0_24px_70px_rgba(0,0,0,0.48)] sm:rounded-2xl sm:p-2.5 ${
                      isActive ? "pointer-events-auto" : "pointer-events-none"
                    }`}
                  >
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setSelectedProject(project)}
                      aria-label={`Open ${project.title} case study and screenshots`}
                      className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-lg bg-[#060807] text-left sm:rounded-xl"
                    >
                      <Image
                        src={project.image}
                        alt={project.gallery[0]?.alt ?? project.title}
                        fill
                        sizes="(max-width: 1023px) 92vw, 62vw"
                        priority={idx === 0}
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#060807]/90 px-3 py-1.5 text-[11px] font-medium text-brand-accent backdrop-blur-md sm:right-4 sm:bottom-4 sm:px-4 sm:py-2 sm:text-xs">
                        <span>
                          Explore {project.gallery.length}{" "}
                          {project.gallery.length === 1 ? "view" : "screens"}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Mobile & Tablet compact high-contrast action dock directly under preview */}
            <div className="rounded-2xl border border-white/12 bg-[#060807]/92 p-3.5 shadow-[0_18px_45px_rgba(0,0,0,0.32)] backdrop-blur-md sm:p-4 lg:hidden">
              <p className="line-clamp-2 text-xs leading-relaxed text-white/90 sm:text-sm">
                {activeProject.shortDescription}
              </p>

              <div className="mt-3 flex flex-nowrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProject(activeProject)}
                  className="pressable inline-flex min-h-[38px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-brand-gradient px-1.5 py-1.5 text-xs font-semibold text-[#060807] transition-[filter] hover:brightness-110"
                >
                  <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Case Study</span>
                </button>

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex min-h-[38px] min-w-0 flex-1 items-center justify-center gap-1 rounded-full border border-white/25 px-2 py-1.5 text-xs font-medium text-white transition-colors hover:border-brand-accent hover:text-brand-accent"
                  >
                    <span>{activeProject.liveLabel ?? "Live Demo"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}

                {activeProject.clientRepo && (
                  <a
                    href={activeProject.clientRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${activeProject.title} GitHub repository`}
                    className="pressable inline-flex min-h-[38px] min-w-0 flex-1 items-center justify-center gap-1 rounded-full border border-white/25 px-2 py-1.5 text-xs font-medium text-white transition-colors hover:border-brand-accent hover:text-brand-accent"
                  >
                    <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Code</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet / Short-Viewport / Reduced-Motion Clean Flowing Layout */}
      <div className="flow-fallback-only bg-brand-primary px-[5vw] py-14">
        <h2 className="text-4xl leading-[1.1] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
          Selected Work
        </h2>

        <div className="mt-10 flex flex-col gap-8">
          {PROJECTS_DATA.map((project, idx) => (
            <article
              key={project.slug}
              className="overflow-hidden rounded-3xl border border-white/12 bg-[#060807]/95 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.32)] backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#0C1211]"
                aria-label={`Open ${project.title} case study`}
              >
                <Image
                  src={project.image}
                  alt={project.gallery[0]?.alt ?? project.title}
                  fill
                  sizes="92vw"
                  className="object-cover"
                />
              </button>

              <div className="mt-5 px-1">
                <p className="text-xs font-medium tracking-[0.12em] text-brand-accent uppercase">
                  0{idx + 1} · {project.category}
                </p>
                <h3 className="mt-1.5 text-2xl font-medium text-white">{project.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  {project.shortDescription}
                </p>

                <div className="mt-4 flex flex-nowrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="pressable inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-brand-gradient px-2 py-2 text-xs font-semibold text-[#060807] transition-[filter] hover:brightness-110"
                  >
                    <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Case Study</span>
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded-full border border-white/20 px-2 py-2 text-xs font-medium text-white"
                    >
                      <span>{project.liveLabel ?? "Live Demo"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}

                  {project.clientRepo && (
                    <a
                      href={project.clientRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded-full border border-white/20 px-2 py-2 text-xs font-medium text-white"
                    >
                      <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none -mt-px h-[22vh] bg-brand-primary [mask-image:linear-gradient(black_45%,#000e_65%,#0008_77%,#0002_89%,transparent)] lg:h-[27vh] lg:[mask-image:linear-gradient(black,#000f_20%,#000d_40%,#0008_55%,#0003_70%,#0001_85%,transparent)]"
      />

      <ProjectCaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
