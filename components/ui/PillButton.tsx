"use client";

import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";

interface BaseProps {
  label: string;
  variant?: "light" | "gradient";
  className?: string;
}

type ButtonVariantProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
    href?: undefined;
  };

type AnchorVariantProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
    href: string;
  };

export type PillButtonProps = ButtonVariantProps | AnchorVariantProps;

export default function PillButton(props: PillButtonProps): React.ReactElement {
  const { label, variant = "light", className = "" } = props;
  const chars = Array.from(label);

  const isGradient = variant === "gradient";
  const baseStyles = [
    "pill-btn pressable group relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full min-h-[44px] px-4 py-2.5 text-[clamp(0.84rem,3.6vw,0.95rem)] font-medium tracking-tight transition-colors duration-300 select-none disabled:cursor-not-allowed disabled:opacity-60 md:min-h-[48px] md:gap-3 md:px-6 md:py-3 md:text-[clamp(0.95rem,2.2vw,1.1rem)] lg:min-h-[46px] lg:px-[1.85vw] lg:py-[0.78vw] lg:text-[clamp(0.875rem,1.08vw,1.02rem)]",
    isGradient
      ? "bg-gradient-to-r from-[#10B981] to-[#059669] text-[#04140D] font-semibold border border-[#34D399]/35 hover:text-white"
      : "bg-white text-[#060807] border border-white/25 hover:text-white",
    className,
  ].join(" ");

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className={`pill-btn-dot pointer-events-none h-2 w-2 shrink-0 rounded-full ${
          isGradient ? "bg-[#060807]" : "bg-[#10B981]"
        }`}
      />
      <span aria-hidden="true" className="relative z-10 inline-flex overflow-hidden leading-[1.3em]">
        {chars.map((char, index) => (
          <span
            key={`${char}-${index}`}
            className="pill-btn-char"
            style={{ transitionDelay: `${index * 12}ms` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </>
  );

  if ("href" in props && props.href) {
    const { href, label: _l, variant: _v, className: _c, ...anchorRest } = props;
    void _l;
    void _v;
    void _c;
    return (
      <a href={href} aria-label={label} className={baseStyles} {...anchorRest}>
        {innerContent}
      </a>
    );
  }

  const { label: _l, variant: _v, className: _c, type = "button", ...buttonRest } =
    props as ButtonVariantProps;
  void _l;
  void _v;
  void _c;

  return (
    <button type={type} aria-label={label} className={baseStyles} {...buttonRest}>
      {innerContent}
    </button>
  );
}
