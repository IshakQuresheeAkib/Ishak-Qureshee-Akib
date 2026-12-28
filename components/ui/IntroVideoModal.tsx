"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { resolveIntroVideoSource } from "@/lib/introVideo";

export interface IntroVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  videoUrl: string;
  externalUrl: string;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}

export default function IntroVideoModal({
  isOpen,
  onClose,
  title,
  videoUrl,
  externalUrl,
  triggerRef,
}: IntroVideoModalProps): React.ReactElement | null {
  const { stopScroll, startScroll, reducedMotion } = useSmoothScroll();
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const source = resolveIntroVideoSource(videoUrl);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setShouldRender(true);
      return;
    }

    setIsVisible(false);
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      (triggerRef?.current ?? previousFocusRef.current)?.focus();
      previousFocusRef.current = null;
    }

    if (reducedMotion) {
      setShouldRender(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion, triggerRef]);

  // Focus close button and start enter transition after the portal mounts
  useEffect(() => {
    if (!isOpen || !shouldRender) return;
    closeButtonRef.current?.focus();
    const frame = requestAnimationFrame(() => {
      setIsVisible(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, shouldRender]);

  // Lock Lenis + document scroll while dialog is mounted
  useEffect(() => {
    if (!shouldRender) return;
    stopScroll();
    const previousHtmlOverflow = document.documentElement.style.overflow;
    if (reducedMotion) {
      document.documentElement.style.overflow = "hidden";
    }
    return () => {
      startScroll();
      if (reducedMotion) {
        document.documentElement.style.overflow = previousHtmlOverflow;
      }
    };
  }, [shouldRender, stopScroll, startScroll, reducedMotion]);

  // Keyboard Escape + complete focus trap while dialog is open
  useEffect(() => {
    if (!isOpen || !shouldRender) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), iframe, video, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, shouldRender, onClose]);

  if (!shouldRender || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-6 transition-opacity motion-reduce:transition-none ${
        isVisible ? "opacity-100 duration-[280ms]" : "opacity-0 duration-[180ms]"
      }`}
      style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
      data-lenis-prevent
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#060807]/80 backdrop-blur-xl"
      />

      {/* Dialog surface */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 max-h-[92dvh] w-full max-w-[min(56rem,calc((92dvh-11rem)*16/9))] overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-[#0F1412]/95 p-4 sm:rounded-[2rem] sm:p-6 transition-[transform,opacity] motion-reduce:transition-none ${
          isVisible
            ? "scale-100 opacity-100 duration-[280ms]"
            : "scale-[0.96] opacity-0 duration-[180ms]"
        }`}
        style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
      >
        {/* Top bar */}
        <div className="mb-3.5 flex items-center justify-between gap-4 sm:mb-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] tracking-[0.16em] text-brand-accent uppercase">
              Intro
            </p>
            <h2
              id={titleId}
              className="truncate text-base font-medium tracking-tight text-white sm:text-lg"
            >
              {title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close intro video"
            className="pressable group relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-gradient text-[#060807] sm:h-11 sm:w-11"
          >
            <span
              aria-hidden="true"
              className="absolute h-[1.5px] w-4 rotate-45 bg-[#060807] transition-transform duration-500 ease-in-out group-hover:rotate-[225deg] motion-reduce:transition-none sm:w-5"
            />
            <span
              aria-hidden="true"
              className="absolute h-[1.5px] w-4 -rotate-45 bg-[#060807] transition-transform duration-500 ease-in-out group-hover:rotate-[135deg] motion-reduce:transition-none sm:w-5"
            />
          </button>
        </div>

        {/* 16:9 media frame — unmounts player immediately when isOpen becomes false */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#060807]">
          {isOpen && source.kind === "iframe" && (
            <iframe
              src={source.src}
              title={title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}

          {isOpen && source.kind === "video" && (
            <video
              src={source.src}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
          )}

          {isOpen && source.kind === "invalid" && (
            <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-white/75">
              Video preview is unavailable right now.
            </div>
          )}
        </div>

        {/* Quiet fallback bar */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-white/60 sm:mt-4">
          <span className="sm:hidden">Tap outside to close</span>
          <span className="hidden sm:inline">Press Esc or click outside to close</span>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="under-multi inline-flex shrink-0 cursor-pointer items-center gap-1 text-white/80 transition-colors duration-200 hover:text-white"
          >
            <span>Open in Google Drive</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}
