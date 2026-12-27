"use client";

import { useEffect } from "react";
import PillButton from "@/components/ui/PillButton";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps): React.ReactElement {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#060807] px-6 text-center text-white">
      <div className="max-w-md space-y-5">
        <p className="text-xs font-medium tracking-[0.18em] text-brand-accent uppercase">Error</p>
        <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Something went wrong</h1>
        <p className="text-base text-white/70">
          An unexpected error occurred while rendering this view.
        </p>
        {error.digest && <p className="text-xs text-white/45">Error ID: {error.digest}</p>}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <PillButton variant="gradient" onClick={reset} label="Try Again" />
          <PillButton variant="light" href="/" label="Go Home" />
        </div>
      </div>
    </div>
  );
}
