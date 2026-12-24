"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BriefcaseBusiness, ChevronDown, ChevronUp } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import type { ExperienceItem } from "@/lib/constants";
import { cn } from "@/lib/utils";

// Arc and counter-rotation adapted from the Avara Timeline Dial by @algorizetech.
const STEP = 16;
const TICKS = Array.from({ length: 41 }, (_, index) => (index - 16) * (STEP / 4));
const SCROLL_PER_ROLE = 220;
const MANUAL_TURN =
  "motion-safe:group-data-[turn=manual]/dial:transition-transform motion-safe:group-data-[turn=manual]/dial:duration-[240ms] motion-safe:group-data-[turn=manual]/dial:ease-(--ease-out-snappy)";
const CONTROL =
  "grid size-11 place-items-center rounded-full border border-white/20 text-white aria-disabled:opacity-40 aria-disabled:hover:bg-transparent hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange";

export function TimelineDial({ items }: { items: ExperienceItem[] }) {
  const id = useId();
  const stage = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const labels = useRef<Array<HTMLDivElement | null>>([]);
  const angle = useRef(0);
  const scrollTrigger = useRef<ScrollTrigger | null>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const { scrollToTarget } = useSmoothScroll();
  const count = items.length;
  const [{ index: active, animate }, setSelection] = useState({ index: 0, animate: false });
  const tabId = (index: number) => `${id}-tab-${index}`;
  const panelId = (index: number) => `${id}-panel-${index}`;

  function turnTo(position: number, byPointer: boolean) {
    const degrees = Math.round(position * STEP * 100) / 100;
    if (!dial.current || !rotor.current || degrees === angle.current) return;
    angle.current = degrees;
    dial.current.dataset.turn = byPointer ? "manual" : "scroll";
    rotor.current.style.transform = `rotate(${-degrees}deg)`;
    labels.current.forEach((label, index) => {
      if (label) label.style.transform = `translateX(var(--dial-radius)) rotate(${degrees - index * STEP}deg)`;
    });
  }

  useGSAP(() => {
    const card = stage.current;
    if (!card || count < 2) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const header = document.getElementById("header");
      const topInset = () => (header?.offsetHeight ?? 0) + 16;

      function syncRole({ progress }: ScrollTrigger, animate: boolean) {
        const position = Math.max(0, Math.min(count - 1, progress * count - 0.5));
        const index = Math.round(position);
        turnTo(position, false);
        setSelection((current) => current.index === index ? current : { index, animate });
      }

      function unpin() {
        if (!scrollTrigger.current) return;
        turnTo(Math.round(angle.current / STEP), false);
        scrollTrigger.current.kill();
        scrollTrigger.current = null;
      }

      const syncPin = () => {
        const fits = card.offsetHeight + topInset() + 16 <= window.innerHeight;
        if (!fits && scrollTrigger.current) {
          unpin();
          ScrollTrigger.refresh();
        } else if (fits && !scrollTrigger.current) {
          scrollTrigger.current = ScrollTrigger.create({
            trigger: card,
            pin: true,
            start: () => `top ${topInset()}px`,
            end: `+=${count * SCROLL_PER_ROLE}`,
            onUpdate: (trigger) => syncRole(trigger, true),
            onRefresh: (trigger) => syncRole(trigger, false),
          });
          ScrollTrigger.refresh();
        }
      };

      const observer = new ResizeObserver(syncPin);
      observer.observe(card);
      if (header) observer.observe(header);
      window.addEventListener("resize", syncPin);
      syncPin();

      return () => {
        observer.disconnect();
        window.removeEventListener("resize", syncPin);
        unpin();
      };
    });

    return () => media.revert();
  }, { scope: stage, dependencies: [count], revertOnUpdate: true });

  function select(index: number, byPointer: boolean) {
    if (index >= 0 && index < count && index !== active) {
      turnTo(index, byPointer);
      setSelection({ index, animate: byPointer });
      const trigger = scrollTrigger.current;
      if (trigger) {
        const progress = (index + 0.5) / count;
        scrollToTarget(trigger.start + (trigger.end - trigger.start) * progress, { immediate: true });
      }
    }
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const last = items.length - 1;
    const next = {
      ArrowUp: Math.max(0, active - 1),
      ArrowDown: Math.min(last, active + 1),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, false);
    tabs.current[next]?.focus({ preventScroll: true });
  }

  if (!items.length) return null;

  return (
    <div ref={stage} className="grid overflow-hidden rounded-3xl border border-white/12 bg-surface-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative grid content-center border-b border-white/10 bg-[radial-gradient(ellipse_at_32%_48%,color-mix(in_srgb,var(--brand-orange)_11%,transparent),transparent_68%)] lg:col-start-2 lg:row-start-1 lg:border-b-0 lg:border-l">
        <div
          ref={dial}
          role="tablist"
          aria-label="Choose an experience"
          aria-orientation="vertical"
          onKeyDown={moveFocus}
          className="group/dial @container relative h-64 overflow-clip [--dial-focus:3.5rem] [--dial-radius:11.5rem] sm:[--dial-focus:clamp(4rem,20%,8rem)] lg:h-[26rem] lg:[--dial-focus:30%] lg:[--dial-radius:21rem]"
        >
          <div
            ref={rotor}
            className={cn("absolute top-1/2 size-0", MANUAL_TURN)}
            style={{ left: "calc(var(--dial-focus) - var(--dial-radius))" }}
          >
            {TICKS.map((tick) => (
              <span
                key={tick}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute left-0 top-0 h-px origin-left rounded-full",
                  tick % STEP === 0 ? "w-3.5 bg-white/45" : "w-2 bg-white/25",
                )}
                style={{ transform: `rotate(${tick}deg) translateX(calc(var(--dial-radius) - 1.8rem))` }}
              />
            ))}

            {items.map((item, index) => {
              const offset = index * STEP;
              const current = index === active;
              return (
                <div
                  key={item.id}
                  className="pointer-events-none absolute left-0 top-0 size-0"
                  style={{ transform: `rotate(${offset}deg)` }}
                >
                  <div
                    ref={(node) => { labels.current[index] = node; }}
                    className={cn("absolute left-0 top-0 origin-top-left", MANUAL_TURN)}
                    style={{ transform: `translateX(var(--dial-radius)) rotate(${-offset}deg)` }}
                  >
                    <button
                      ref={(node) => { tabs.current[index] = node; }}
                      id={tabId(index)}
                      type="button"
                      role="tab"
                      tabIndex={current ? 0 : -1}
                      aria-selected={current}
                      aria-controls={panelId(index)}
                      onClick={(event) => select(index, event.detail > 0)}
                      className={cn(
                        "pointer-events-auto flex min-h-12 w-max max-w-[calc(100cqw-4.25rem)] -translate-y-1/2 items-center gap-2.5 rounded-full border py-1.5 pr-3.5 pl-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange sm:max-w-72",
                        current ? "border-brand-orange/65 bg-surface-dark shadow-lg" : "border-white/15 bg-surface-dark hover:border-white/55",
                      )}
                    >
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", current ? "bg-brand-orange text-surface-dark" : "bg-white/10 text-white/70")}>
                        <BriefcaseBusiness aria-hidden="true" size={14} />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className={cn("font-mono text-xs leading-tight", current ? "text-brand-orange" : "text-white/65")}>{item.period}</span>
                        <span className="text-xs leading-tight font-medium text-white">{item.organization}</span>
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-0.5 w-5 rounded-full bg-brand-orange shadow-[0_0_12px_var(--brand-orange)]"
            style={{ left: "calc(var(--dial-focus) - 1.8rem)" }}
          />
        </div>

        <div className="flex items-center justify-end gap-2 px-4 pb-4 sm:px-6">
          <span className="mr-2 font-mono text-sm text-white/65" aria-hidden="true">{active + 1} / {items.length}</span>
          <button type="button" aria-label="Previous role" aria-disabled={active === 0} onClick={(event) => select(active - 1, event.detail > 0)} className={CONTROL}>
            <ChevronUp aria-hidden="true" size={18} />
          </button>
          <button type="button" aria-label="Next role" aria-disabled={active === items.length - 1} onClick={(event) => select(active + 1, event.detail > 0)} className={CONTROL}>
            <ChevronDown aria-hidden="true" size={18} />
          </button>
          <span role="status" className="sr-only">
            {items[active].title}, role {active + 1} of {items.length}
          </span>
        </div>
      </div>

      <div className="grid p-5 sm:p-8 lg:col-start-1 lg:row-start-1 lg:p-12">
        {items.map((item, index) => (
          <div
            key={item.id}
            id={panelId(index)}
            role="tabpanel"
            aria-labelledby={tabId(index)}
            aria-hidden={index !== active}
            inert={index !== active}
            tabIndex={index === active ? 0 : -1}
            className={cn(
              "col-start-1 row-start-1 self-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-orange",
              animate && "motion-safe:transition-[opacity,visibility] motion-safe:duration-150 motion-safe:ease-(--ease-out-snappy)",
              index !== active && "invisible opacity-0",
            )}
          >
            <p className="font-mono text-xs font-semibold tracking-wide text-brand-orange">{item.period}</p>
            <h3 className="mt-3 text-[clamp(1.75rem,3vw,3.25rem)] leading-[1.08] font-medium tracking-tight text-balance text-white">{item.title}</h3>
            <p className="mt-3 text-base font-medium text-white/90">{item.organization}</p>
            {item.location && <p className="mt-0.5 text-sm text-white/65">{item.location}</p>}
            {item.summary && <p className="mt-4 text-sm leading-relaxed text-white/80">{item.summary}</p>}
            <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/80 marker:text-brand-orange sm:text-base">
              {item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
