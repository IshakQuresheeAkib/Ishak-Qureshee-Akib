"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { TreeNav, type TreeNavItem } from "@/components/ui/tree-nav";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const HERO_NAV_ITEMS: TreeNavItem[] = [
  { label: "About Me", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
];

/** The rail leaves the hero frame before the ScrollTrigger shrink gets busy. */
function getHideDistance(): number {
  return Math.min(window.innerHeight * 0.38, 420);
}

export default function HeroTreeNav(): React.ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [activeHref, setActiveHref] = useState<string | undefined>(undefined);
  const [inHero, setInHero] = useState(true);
  const { scrollToTarget, reducedMotion } = useSmoothScroll();

  useEffect(() => {
    const sections = HERO_NAV_ITEMS.map(({ href }) => ({
      href,
      element: document.getElementById(href.slice(1)),
    }));

    const updateNav = (): void => {
      setInHero(window.scrollY < getHideDistance());
      const readingLine = window.innerHeight * 0.35;
      const current = sections.find(({ element }) => {
        const bounds = element?.getBoundingClientRect();
        return bounds && bounds.top <= readingLine && bounds.bottom > readingLine;
      });
      setActiveHref(current?.href);
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);

    return () => {
      window.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
    };
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const panel = panelRef.current;
      const section = root?.closest("section");
      if (!root || !panel || !section) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Entrance: a quiet rise after the hero headline and portrait settle in.
      if (reduced) {
        gsap.set(panel, { autoAlpha: 1, y: 0 });
      } else {
        gsap.to(panel, {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          delay: 0.85,
          ease: "power3.out",
          clearProps: "transform",
        });
      }

      // Confined to the hero: scrub the rail out as the hero frame starts to
      // scale away. Hidden rows are also marked inert via the scroll listener.
      const hideTween = gsap.to(root, {
        autoAlpha: 0,
        y: reduced ? 0 : -12,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getHideDistance()}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        hideTween.scrollTrigger?.kill();
        hideTween.kill();
      };
    },
    { scope: rootRef },
  );

  const handleSelect = (item: TreeNavItem, event: MouseEvent<HTMLAnchorElement>): void => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();
    window.history.replaceState(null, "", item.href);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollToTarget(item.href, { immediate: reducedMotion || prefersReduced });
  };

  return (
    <div
      ref={rootRef}
      inert={!inHero}
      className="pointer-events-none absolute inset-0 z-30 [@media(max-height:639px)]:hidden"
    >
      <div
        ref={panelRef}
        style={{ opacity: 0, visibility: "hidden" }}
        className="pointer-events-auto absolute bottom-[max(1rem,2.5svh)] left-0 w-[168px] sm:w-[188px] xl:top-1/2 xl:-right-2 xl:bottom-auto xl:left-auto xl:w-max xl:-translate-y-1/2"
      >
        <nav
          aria-label="Explore portfolio sections"
          className="relative bg-transparent p-2 text-shadow-sm text-shadow-black/75 xl:pr-0"
        >
          <TreeNav
            className="relative w-full xl:[&_a]:justify-end xl:[&_a]:pr-2"
            items={HERO_NAV_ITEMS}
            activeHref={activeHref}
            onSelect={handleSelect}
          />
        </nav>
      </div>
    </div>
  );
}
