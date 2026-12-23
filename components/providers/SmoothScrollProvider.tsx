"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
}

interface SmoothScrollContextValue {
  lenis: Lenis | null;
  reducedMotion: boolean;
  stopScroll: () => void;
  startScroll: () => void;
  scrollToTarget: (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  reducedMotion: false,
  stopScroll: () => {},
  startScroll: () => {},
  scrollToTarget: () => {},
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = (): void => {
      setReducedMotion(mediaQuery.matches);
    };
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    if (mediaQuery.matches) {
      return () => {
        mediaQuery.removeEventListener("change", updatePreference);
      };
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    const onScroll = (): void => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onScroll);

    const onTick = (time: number): void => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Handle direct hash navigation cleanly on initial load
    if (window.location.hash) {
      const target = document.querySelector<HTMLElement>(window.location.hash);
      if (target) {
        requestAnimationFrame(() => {
          lenis.scrollTo(target, { immediate: true });
        });
      }
    }

    return () => {
      mediaQuery.removeEventListener("change", updatePreference);
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, []);

  const stopScroll = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.classList.add("lenis-stopped");
  }, []);

  const startScroll = useCallback(() => {
    lenisRef.current?.start();
    document.documentElement.classList.remove("lenis-stopped");
  }, []);

  const scrollToTarget = useCallback(
    (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          immediate: options?.immediate ?? false,
        });
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: options?.immediate ? "auto" : "smooth" });
      } else if (typeof target === "string") {
        const el = document.querySelector<HTMLElement>(target);
        el?.scrollIntoView({ behavior: options?.immediate ? "auto" : "smooth" });
      } else {
        target.scrollIntoView({ behavior: options?.immediate ? "auto" : "smooth" });
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      lenis: lenisInstance,
      reducedMotion,
      stopScroll,
      startScroll,
      scrollToTarget,
    }),
    [lenisInstance, reducedMotion, stopScroll, startScroll, scrollToTarget],
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}
