"use client";

import { useEffect, useRef } from "react";
import { MARQUEE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type MarqueeProps = {
  children: React.ReactNode; // one set of items
  label: string; // aria-label of the region
  durationSec?: number; // one full loop, default MARQUEE.durationSec
  className?: string;
};

// Plain CSS (the `marquee` keyframes live in globals.css), so the strip runs and pauses
// without JavaScript. The track holds the set twice; moving it by half its width loops
// seamlessly. Paused on hover, on focus inside, while idle (off screen or hidden tab) and
// when the visitor has paused motion. Reduced motion: no animation, the single set wraps.
const TRACK_CLASS = cn(
  "flex w-max min-w-[200%] animate-[marquee_var(--marquee-duration)_linear_infinite]",
  "group-hover/marquee:[animation-play-state:paused]",
  "group-focus-within/marquee:[animation-play-state:paused]",
  "group-data-[idle]/marquee:[animation-play-state:paused]",
  "[html[data-motion-paused]_&]:[animation-play-state:paused]",
  "motion-reduce:w-full motion-reduce:min-w-0 motion-reduce:animate-none",
);

// min-w-[200%] on the track with growing sets: a short set still fills the strip, so no gap shows.
const SET_CLASS = "flex shrink-0 grow items-center justify-around";

export function Marquee({
  children,
  label,
  durationSec = MARQUEE.durationSec,
  className,
}: MarqueeProps): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);

  // Stops the loop while it cannot be seen: off screen or in a hidden tab.
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let inView = true;
    const sync = () => element.toggleAttribute("data-idle", !inView || document.hidden);
    const observer = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      element.removeAttribute("data-idle");
    };
  }, []);

  return (
    <div ref={ref} role="region" aria-label={label} className={cn("group/marquee overflow-hidden", className)}>
      <div className={TRACK_CLASS} style={{ "--marquee-duration": `${durationSec}s` } as React.CSSProperties}>
        <div className={cn(SET_CLASS, "motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-start")}>
          {children}
        </div>
        <div aria-hidden="true" inert className={cn(SET_CLASS, "motion-reduce:hidden")}>
          {children}
        </div>
      </div>
    </div>
  );
}
