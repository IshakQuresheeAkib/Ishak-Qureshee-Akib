"use client";

import type { CSSProperties, RefObject } from "react";

const LOGO_W = 1862;
const LOGO_H = 845;

interface GlyphSlice {
  id: string;
  role: "letter" | "apex";
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Exact non-overlapping pixel bounding boxes measured from public/images/akib-logo.svg (1862×845).
 * Letters rise cleanly from their upright baseline masks; the #00dada apex triangle lands as the signature accent.
 */
const AKIB_GLYPH_SLICES: readonly GlyphSlice[] = [
  { id: "a", role: "letter", x: 0, y: 320, w: 570, h: 525 },
  { id: "k", role: "letter", x: 570, y: 330, w: 505, h: 515 },
  { id: "i", role: "letter", x: 1075, y: 330, w: 210, h: 515 },
  { id: "b", role: "letter", x: 1285, y: 0, w: 577, h: 845 },
  { id: "apex", role: "apex", x: 885, y: 0, w: 400, h: 325 },
];

function getMaskStyle(slice: GlyphSlice): CSSProperties {
  return {
    left: `${(slice.x / LOGO_W) * 100}%`,
    top: `${(slice.y / LOGO_H) * 100}%`,
    width: `${(slice.w / LOGO_W) * 100}%`,
    height: `${(slice.h / LOGO_H) * 100}%`,
  };
}

function getSliceImageStyle(slice: GlyphSlice): CSSProperties {
  return {
    width: `${(LOGO_W / slice.w) * 100}%`,
    height: `${(LOGO_H / slice.h) * 100}%`,
    left: `${(-slice.x / slice.w) * 100}%`,
    top: `${(-slice.y / slice.h) * 100}%`,
  };
}

interface AkibWordmarkProps {
  wordRef: RefObject<HTMLDivElement | null>;
  slicesWrapRef: RefObject<HTMLDivElement | null>;
  unifiedImgRef: RefObject<HTMLImageElement | null>;
  isStage: boolean;
  showUnifiedOnly: boolean;
}

export default function AkibWordmark({
  wordRef,
  slicesWrapRef,
  unifiedImgRef,
  isStage,
  showUnifiedOnly,
}: AkibWordmarkProps): React.ReactElement {
  return (
    <div
      ref={wordRef}
      className={isStage ? "akib-word--stage" : "akib-word--docked"}
    >
      <div className="relative h-full w-full">
        {/* Unified crisp wordmark (revealed seamlessly once glyph rise settles, before Flip zoom) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={unifiedImgRef}
          src="/images/akib-logo.svg"
          width={LOGO_W}
          height={LOGO_H}
          alt="Akib"
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className={`akib-word-img block h-full w-full select-none object-contain ${
            showUnifiedOnly ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Per-glyph double-clipped rise layers for the upright geometric preload reveal */}
        {!showUnifiedOnly && (
          <div
            ref={slicesWrapRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {AKIB_GLYPH_SLICES.map((slice) => (
              <span
                key={slice.id}
                className="absolute block overflow-hidden"
                style={getMaskStyle(slice)}
              >
                <span
                  data-akib-glyph={slice.id}
                  data-akib-role={slice.role}
                  className={
                    slice.role === "apex"
                      ? "akib-apex-inner relative block h-full w-full overflow-hidden"
                      : "akib-glyph-inner relative block h-full w-full overflow-hidden"
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/akib-logo.svg"
                    width={LOGO_W}
                    height={LOGO_H}
                    alt=""
                    draggable={false}
                    decoding="async"
                    className="absolute block max-w-none select-none"
                    style={getSliceImageStyle(slice)}
                  />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
