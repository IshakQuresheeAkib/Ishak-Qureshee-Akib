"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/lib/projects";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

interface ProjectCaseStudyModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectCaseStudyModal({
  project,
  onClose,
}: ProjectCaseStudyModalProps): React.ReactElement | null {
  const [activeSlide, setActiveSlide] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const { stopScroll, startScroll } = useSmoothScroll();

  useEffect(() => {
    if (!project) return;

    setActiveSlide(0);
    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    stopScroll();

    const frame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowRight" && project.gallery.length > 1) {
        setActiveSlide((prev) => (prev + 1) % project.gallery.length);
      } else if (event.key === "ArrowLeft" && project.gallery.length > 1) {
        setActiveSlide((prev) => (prev - 1 + project.gallery.length) % project.gallery.length);
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      startScroll();
      requestAnimationFrame(() => {
        previousFocusRef.current?.focus();
      });
    };
  }, [project, onClose, stopScroll, startScroll]);

  if (!project) return null;

  const currentMedia = project.gallery[activeSlide] ?? project.gallery[0];
  const allTech = [
    ...project.techStack.frontend,
    ...project.techStack.backend,
    ...project.techStack.database,
    ...(project.techStack.infrastructure ?? []),
  ];

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-6"
      data-lenis-prevent
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#060807]/80 backdrop-blur-xl"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        className="relative z-10 max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0F1412]/95 p-5 sm:rounded-[2rem] sm:p-8 lg:p-10"
      >
        {/* Close button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title} case study`}
          className="pressable group absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#10B981] to-[#059669] text-[#060807] sm:top-6 sm:right-6 sm:h-11 sm:w-11"
        >
          <span
            aria-hidden="true"
            className="absolute h-[1.5px] w-4 rotate-45 bg-[#060807] transition-transform duration-500 ease-in-out group-hover:rotate-[225deg] sm:w-5"
          />
          <span
            aria-hidden="true"
            className="absolute h-[1.5px] w-4 -rotate-45 bg-[#060807] transition-transform duration-500 ease-in-out group-hover:rotate-[135deg] sm:w-5"
          />
        </button>

        {/* Header */}
        <div className="pr-12 sm:pr-14">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#34D399] uppercase sm:text-xs">
            {project.category}
          </p>
          <h3
            id="case-study-title"
            className="mt-1.5 text-[clamp(1.6rem,7vw,2.2rem)] leading-tight font-medium tracking-tight text-white sm:mt-2 sm:text-4xl"
          >
            {project.title}
          </h3>
          {project.statusNote && (
            <p className="mt-2 text-xs text-white/60">{project.statusNote}</p>
          )}
        </div>

        {/* Interactive gallery */}
        <div className="mt-5 sm:mt-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#181818] sm:rounded-2xl">
            <Image
              src={currentMedia.src}
              alt={currentMedia.alt}
              fill
              sizes="(max-width: 1024px) 95vw, 960px"
              className="object-contain"
              priority
            />
          </div>

          {project.gallery.length > 1 && (
            <div
              className="mt-3 flex flex-wrap gap-2"
              role="tablist"
              aria-label={`${project.title} screenshots`}
            >
              {project.gallery.map((item, idx) => {
                const isSelected = idx === activeSlide;
                return (
                  <button
                    key={item.src}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveSlide(idx)}
                    className={`pressable min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 sm:px-4 sm:py-2 ${
                      isSelected
                        ? "border-[#10B981] bg-[#10B981]/20 text-white"
                        : "border-white/15 bg-white/5 text-white/70 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Details & Stack */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-base leading-relaxed text-white/85">{project.overview}</p>
            <ul className="space-y-3 pt-1">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-white/75">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-white/55 uppercase">
                Technology Stack
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {allTech.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {(project.liveUrl || project.clientRepo || project.serverRepo) && (
              <div className="flex flex-wrap gap-3 pt-1">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#10B981] to-[#059669] px-5 py-2.5 text-sm font-semibold text-[#060807]"
                  >
                    <span>{project.liveLabel ?? "Live Demo"}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                )}
                {project.clientRepo && (
                  <a
                    href={project.clientRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  >
                    <FaGithub className="h-4 w-4" aria-hidden="true" />
                    <span>Client Code</span>
                  </a>
                )}
                {project.serverRepo && (
                  <a
                    href={project.serverRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  >
                    <FaGithub className="h-4 w-4" aria-hidden="true" />
                    <span>Server Code</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
