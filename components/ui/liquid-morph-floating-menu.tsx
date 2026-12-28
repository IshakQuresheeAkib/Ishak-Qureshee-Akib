"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

const items = [
  { label: "About Me", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Personal Blog", href: "#blog" },
];
const ease = [0.22, 1, 0.36, 1] as const;

function rollLabel(link: HTMLAnchorElement): void {
  const letters = Array.from(link.querySelectorAll(".pill-btn-char"));
  if (letters.at(-1)?.getAnimations().length) return;

  letters.forEach((letter, index) => {
    letter.animate(
      { transform: ["translateY(0)", "translateY(-1.3em)"] },
      { duration: 800, delay: index * 30, easing: `cubic-bezier(${ease.join(",")})` },
    );
  });
}

// Adapted from Aayush Duhan's Liquid Morph Floating Menu on 21st.dev.
export default function LiquidMorphFloatingMenu(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navId = useId();
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const { reducedMotion, scrollToTarget } = useSmoothScroll();
  const iconTransition = { duration: reducedMotion ? 0 : 0.4, ease };

  useEffect(() => {
    if (!isOpen) return;

    const dismiss = (event: PointerEvent): void => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [isOpen]);

  function closeAndFocusTrigger(): void {
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function selectSection(event: MouseEvent<HTMLAnchorElement>, href: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();
    closeAndFocusTrigger();
    if (!isHome) {
      router.push(`/${href}`);
      return;
    }
    window.history.replaceState(null, "", href);
    scrollToTarget(href, { immediate: reducedMotion });
  }

  return (
    <div
      ref={rootRef}
      className="relative h-(--trigger-height) w-11 [--menu-height:15.5rem] [--menu-width:min(13.5rem,90vw)] [--trigger-height:2.75rem] min-[400px]:w-26 md:[--menu-height:19.25rem] md:[--menu-width:18rem] md:[--trigger-height:3rem]"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (isOpen && event.key === "Escape") {
          event.stopPropagation();
          closeAndFocusTrigger();
        }
      }}
    >
      <motion.div
        className={`absolute top-0 right-0 isolate overflow-hidden bg-brand-gradient transition-[width,height,border-radius] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isOpen
            ? "h-(--menu-height) w-(--menu-width) rounded-4xl shadow-lg duration-800"
            : "h-full w-full rounded-[4.5rem] [transition-duration:800ms,150ms,800ms]"
        }`}
        whileHover={isOpen || reducedMotion ? undefined : { scale: 1.05 }}
        transition={{ duration: 0.25, ease }}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 h-[200%] w-[200%] -translate-x-1/2 rounded-[50%] bg-[#0F1412]"
          initial={false}
          animate={{ top: isOpen ? "-20%" : "-200%" }}
          transition={{
            duration: reducedMotion ? 0 : 0.8,
            delay: isOpen && !reducedMotion ? 0.1 : 0,
            ease,
          }}
        />
        <motion.button
          ref={triggerRef}
          type="button"
          aria-label="Menu"
          aria-expanded={isOpen}
          aria-controls={navId}
          onClick={() => setIsOpen((open) => !open)}
          className="relative flex h-(--trigger-height) w-full cursor-pointer items-center rounded-[inherit] text-sm font-medium focus-visible:-outline-offset-4! focus-visible:outline-current!"
          initial={false}
          animate={{ color: isOpen ? "#F4F7F5" : "#060807" }}
          transition={{ duration: reducedMotion ? 0 : 0.3, ease }}
        >
          <span className="pl-5 max-[399px]:hidden">Menu</span>
          <motion.span
            aria-hidden="true"
            className="absolute grid size-6 place-items-center"
            initial={false}
            animate={{ right: isOpen ? 20 : 10 }}
            transition={iconTransition}
          >
            <motion.span
              className="absolute h-0.5 w-[18px] rounded-full bg-current"
              initial={false}
              animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 0 : -3 }}
              transition={iconTransition}
            />
            <motion.span
              className="absolute h-0.5 w-[18px] rounded-full bg-current"
              initial={false}
              animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? 0 : 3 }}
              transition={iconTransition}
            />
          </motion.span>
        </motion.button>
        <nav
          id={navId}
          aria-label="Explore portfolio sections"
          aria-hidden={!isOpen}
          inert={!isOpen}
          className="absolute top-(--trigger-height) right-0 flex h-[calc(var(--menu-height)-var(--trigger-height))] w-(--menu-width) flex-col items-center justify-center gap-1 text-[#F4F7F5]"
        >
          {items.map(({ label, href }, index) => (
            <motion.a
              key={href}
              href={isHome ? href : `/${href}`}
              aria-label={label}
              onClick={(event) => selectSection(event, href)}
              className="flex min-h-11 items-center rounded-md px-3 text-lg font-medium uppercase tracking-tight focus-visible:opacity-100! focus-visible:outline-white! md:text-2xl"
              onPointerEnter={(event) => {
                if (!reducedMotion && event.pointerType !== "touch") rollLabel(event.currentTarget);
              }}
              onFocus={(event) => {
                if (!reducedMotion && event.currentTarget.matches(":focus-visible")) {
                  rollLabel(event.currentTarget);
                }
              }}
              initial={false}
              animate={{ opacity: isOpen ? 1 : 0 }}
              transition={{
                duration: reducedMotion ? 0 : isOpen ? 0.4 : 0.12,
                delay: isOpen && !reducedMotion ? 0.4 + 0.08 * index : 0,
                ease,
              }}
            >
              <span aria-hidden="true" className="inline-flex overflow-hidden leading-[1.3]">
                {Array.from(label, (char, index) => (
                  <span key={index} className="pill-btn-char">
                    {char === " " ? "\u00a0" : char}
                  </span>
                ))}
              </span>
            </motion.a>
          ))}
        </nav>
      </motion.div>
    </div>
  );
}
