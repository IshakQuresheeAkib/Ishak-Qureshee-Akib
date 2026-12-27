"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { INTRO_SEEN_STORAGE_KEY } from "@/lib/constants";

function hasSeenIntroInStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(INTRO_SEEN_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markIntroSeenInStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INTRO_SEEN_STORAGE_KEY, "1");
  } catch {
    // Ignore storage write errors in restricted privacy contexts
  }
}

export type IntroPhase = "staging" | "flipping" | "complete";

interface IntroPreloaderContextValue {
  introPhase: IntroPhase;
  skipIntro: boolean;
  isIntroRevealing: boolean;
  isIntroComplete: boolean;
  markFlipping: () => void;
  markComplete: () => void;
}

const IntroPreloaderContext = createContext<IntroPreloaderContextValue>({
  introPhase: "complete",
  skipIntro: true,
  isIntroRevealing: true,
  isIntroComplete: true,
  markFlipping: () => {},
  markComplete: () => {},
});

declare global {
  interface Window {
    posterReady?: Promise<void>;
    __resolvePosterReady?: () => void;
  }
}

export function useIntroPreloader(): IntroPreloaderContextValue {
  return useContext(IntroPreloaderContext);
}

export function resolvePosterReady(): void {
  if (typeof window !== "undefined") {
    window.__resolvePosterReady?.();
  }
}

export function IntroPreloaderProvider({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  const { stopScroll, startScroll, reducedMotion } = useSmoothScroll();
  const [introPhase, setIntroPhase] = useState<IntroPhase>("staging");
  const [skipIntro, setSkipIntro] = useState(false);

  // Sync skip-intro flag immediately on client mount (repeat visit, reduced motion, or deep hash navigation).
  useEffect(() => {
    const htmlFlag = document.documentElement.dataset.skipIntro === "true";
    const prefersReduced =
      reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasHash = Boolean(window.location.hash && window.location.hash.length > 1);
    const hasSeen = hasSeenIntroInStorage();

    if (htmlFlag || prefersReduced || hasHash || hasSeen) {
      document.documentElement.dataset.skipIntro = "true";
      setSkipIntro(true);
      setIntroPhase("complete");
      resolvePosterReady();
    }
  }, [reducedMotion]);

  // Lock Lenis smooth scrolling while the preloader stage is active; release once complete.
  useEffect(() => {
    if (skipIntro || introPhase === "complete") {
      startScroll();
      return;
    }

    stopScroll();
    return () => {
      startScroll();
    };
  }, [introPhase, skipIntro, startScroll, stopScroll]);

  const markFlipping = useCallback(() => {
    markIntroSeenInStorage();
    setIntroPhase((prev) => (prev === "complete" ? prev : "flipping"));
  }, []);

  const markComplete = useCallback(() => {
    markIntroSeenInStorage();
    if (typeof document !== "undefined") {
      document.documentElement.dataset.skipIntro = "true";
    }
    setIntroPhase("complete");
  }, []);

  const value = useMemo<IntroPreloaderContextValue>(
    () => ({
      introPhase,
      skipIntro,
      isIntroRevealing: skipIntro || introPhase === "flipping" || introPhase === "complete",
      isIntroComplete: skipIntro || introPhase === "complete",
      markFlipping,
      markComplete,
    }),
    [introPhase, skipIntro, markFlipping, markComplete],
  );

  return (
    <IntroPreloaderContext.Provider value={value}>
      {children}
    </IntroPreloaderContext.Provider>
  );
}
